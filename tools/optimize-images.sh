#!/usr/bin/env bash
#
# Regenerates the image derivatives that `src/assets` serves.
#
# Full-resolution originals live in `tools/masters/` and are never written to.
# Every file in `src/assets/` is a derivative of one of them, so this script is
# safe to re-run and is the only thing that should ever produce those files.
#
# Three candidate formats are encoded per image — AVIF, WebP, and the master's
# own format — and **only the ones that are actually smaller than the fallback
# are kept**. That check is not ceremony: `streamvault` is a flat-colour UI
# screenshot that PNG stores in 11 KB, while AVIF needs 30 KB for the same
# picture. Shipping the AVIF because "AVIF is smaller" would have tripled the
# cost of that image, and a browser preferring the first source it understands
# would have picked it every time.
#
# Losing candidates are deleted rather than left on disk, so a stale derivative
# cannot be imported by accident. If a data file imports a variant this script
# did not keep, the build fails loudly — which is the outcome we want.
#
# Requirements: ffmpeg (libaom-av1) for AVIF, ImageMagick 7 (`magick`) for the rest.
#
# Usage: ./tools/optimize-images.sh
#
set -euo pipefail

cd "$(dirname "$0")/.."

MASTERS="tools/masters"
OUT="src/assets"

command -v ffmpeg >/dev/null || { echo "ffmpeg is required for AVIF encoding" >&2; exit 1; }
command -v magick >/dev/null || { echo "ImageMagick 7 (magick) is required" >&2; exit 1; }

# name|master|avif-crf|webp-quality|jpeg-quality|resize-geometry
#
# CRF is per-image on purpose. A portrait is the one place mush is obvious, so
# `ace` gets the most generous budget. UI screenshots carry small text that
# smears before a photograph would, so they also stay low. The campus photos are
# large soft images where the codec has the easiest job.
#
# Only `ace` is resized: it renders in a 26rem (~416px) box but the master is
# 1157px wide, so ~2.8x more pixels than a 2x display can use. The screenshots
# are already close to 2x their rendered width and downscaling them would blur
# the interface text that makes them worth showing at all.
#
# The geometry is written out as an exact `WxH` rather than a width alone. Left to
# each encoder, 1157x1175 scaled to 832 wide lands on a height of 844.99, which
# ImageMagick rounds up to 845 and ffmpeg rounds down to 844 (AV1's 4:2:0 chroma
# layout cannot describe an odd dimension). Pinning both to 844 costs a 0.1%
# vertical squash nobody can see and keeps every variant byte-identical in size,
# so `width`/`height` in the markup describe all three rather than just one.
IMAGES=(
  "ace|ace.jpg|28|82|82|832x844"
  "optisched|optisched.png|26|88|90|"
  "streamvault|streamvault.png|26|88|90|"
  "plv-campus-background-image|plv-campus-background-image.jpg|30|82|82|"
  "global|global.jpg|30|82|82|"
)

total_master=0
total_shipped=0

for row in "${IMAGES[@]}"; do
  IFS='|' read -r name master crf webp_q jpeg_q geometry <<<"$row"

  src="$MASTERS/$master"
  ext="${master##*.}"
  [ -f "$src" ] || { echo "missing master: $src" >&2; exit 1; }

  # `!` forces the exact geometry instead of fitting inside it, which is what
  # keeps every format the same size. Unresized images are only nudged to even
  # dimensions, since AV1 cannot represent an odd one.
  if [ -n "$geometry" ]; then
    scale_avif="scale=${geometry/x/:}"
    resize=("-resize" "${geometry}!")
  else
    scale_avif="scale=trunc(iw/2)*2:trunc(ih/2)*2"
    resize=()
  fi

  # ── Fallback, in the master's own format ────────────────────────────────────
  # Re-encoding can *inflate* an already-optimised file, so the master is kept
  # whenever the re-encode fails to beat it. `-strip` drops EXIF, which on a
  # photograph can carry camera and GPS metadata that has no business on a
  # public site — so a resized image always takes the stripped re-encode.
  if [ "$ext" = "png" ]; then
    magick "$src" "${resize[@]}" -strip -define png:compression-level=9 "$OUT/$name.$ext"
  else
    magick "$src" "${resize[@]}" -strip -quality "$jpeg_q" -interlace JPEG "$OUT/$name.$ext"
  fi

  if [ -z "$geometry" ] && [ "$(wc -c <"$OUT/$name.$ext")" -gt "$(wc -c <"$src")" ]; then
    cp "$src" "$OUT/$name.$ext"
    fallback_note="master kept"
  else
    fallback_note="re-encoded"
  fi

  fallback_size=$(wc -c <"$OUT/$name.$ext")

  # ── Modern candidates, kept only if they beat the fallback ──────────────────
  ffmpeg -hide_banner -loglevel error -y \
    -i "$src" -vf "$scale_avif" \
    -c:v libaom-av1 -still-picture 1 -crf "$crf" -cpu-used 4 \
    "$OUT/$name.avif"

  magick "$src" "${resize[@]}" -strip -quality "$webp_q" "$OUT/$name.webp"

  avif_size=$(wc -c <"$OUT/$name.avif")
  webp_size=$(wc -c <"$OUT/$name.webp")

  avif_verdict="$avif_size"
  webp_verdict="$webp_size"

  if [ "$avif_size" -ge "$fallback_size" ]; then
    rm -f "$OUT/$name.avif"
    avif_verdict="dropped (${avif_size} ≥ fallback)"
  fi

  if [ "$webp_size" -ge "$fallback_size" ]; then
    rm -f "$OUT/$name.webp"
    webp_verdict="dropped (${webp_size} ≥ fallback)"
  fi

  # What a modern browser will actually download: the smallest surviving file.
  shipped=$fallback_size
  [ -f "$OUT/$name.webp" ] && [ "$webp_size" -lt "$shipped" ] && shipped=$webp_size
  [ -f "$OUT/$name.avif" ] && [ "$avif_size" -lt "$shipped" ] && shipped=$avif_size

  total_master=$((total_master + $(wc -c <"$src")))
  total_shipped=$((total_shipped + shipped))

  printf '%-30s master %7s   %s %7s (%s)\n' "$name" "$(wc -c <"$src")" "$ext" "$fallback_size" "$fallback_note"
  printf '%-30s   avif %s\n' "" "$avif_verdict"
  printf '%-30s   webp %s\n' "" "$webp_verdict"
done

printf '\nModern browser payload: %s → %s bytes (%s%% smaller)\n' \
  "$total_master" "$total_shipped" \
  "$(( 100 - (total_shipped * 100 / total_master) ))"

# Reminder rather than an automatic regeneration: the card embeds a portrait and
# a tagline, so it should be reviewed by eye, not silently rewritten.
printf 'If the portrait changed, regenerate public/og.jpg — see tools/og-card.html.\n'
