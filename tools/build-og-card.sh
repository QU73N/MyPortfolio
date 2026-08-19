#!/usr/bin/env bash
#
# Renders tools/og-card.html to public/og.jpg — the 1200×630 social-preview
# card referenced by the og:image and twitter:image tags in index.html.
#
# Two stages, because neither tool does the whole job well:
#   1. Headless Chromium screenshots the card at exactly 1200×630. It is the same
#      engine that renders the live site, so the mesh gradient, the gradient-clipped
#      role text, and the web fonts all come out identical to production.
#   2. ImageMagick re-encodes that PNG to a progressive JPEG. JPEG, not PNG: the
#      card contains a photograph, and palette-quantising it to a sane PNG budget
#      posterises the face.
#
# If you change your name, role, or tagline, edit tools/og-card.html and re-run
# this — the card does not read from src/config, so it will not update itself.
#
# Usage: ./tools/build-og-card.sh
#
set -euo pipefail

cd "$(dirname "$0")/.."

SRC="tools/og-card.html"
OUT="public/og.jpg"
TMP_PNG="$(mktemp --suffix=.png)"
trap 'rm -f "$TMP_PNG"' EXIT

# Whichever binary this machine calls it.
CHROME=""
for candidate in chromium-browser chromium google-chrome google-chrome-stable brave-browser; do
  if command -v "$candidate" >/dev/null; then
    CHROME="$candidate"
    break
  fi
done

[ -n "$CHROME" ] || { echo "No Chromium/Chrome binary found; cannot render the card." >&2; exit 1; }

command -v magick >/dev/null || { echo "ImageMagick (magick) not found; cannot encode the JPEG." >&2; exit 1; }

# --force-device-scale-factor=1 pins the output to 1200×630 exactly; without it a
# HiDPI default would double the dimensions. --virtual-time-budget gives the
# Google Fonts request time to land before the snapshot, the same way the resume
# build does — otherwise the card can render in a system font.
"$CHROME" \
  --headless=new \
  --disable-gpu \
  --hide-scrollbars \
  --force-device-scale-factor=1 \
  --window-size=1200,630 \
  --virtual-time-budget=10000 \
  --screenshot="$TMP_PNG" \
  "file://$PWD/$SRC" 2>/dev/null

[ -s "$TMP_PNG" ] || { echo "Chromium produced no screenshot." >&2; exit 1; }

# Fail loudly if the capture is not the exact size the meta tags promise — a
# crawler that is told 1200×630 and handed something else crops it badly.
dims=$(magick identify -format '%wx%h' "$TMP_PNG")
[ "$dims" = "1200x630" ] || { echo "Screenshot is $dims, expected 1200x630 — check the viewport." >&2; exit 1; }

# quality 86 is the knee of the curve for this card; progressive + stripped
# metadata for a smaller file that renders top-down in a slow preview.
magick "$TMP_PNG" -quality 86 -interlace Plane -strip "$OUT"

printf 'Wrote %s (%s bytes, %s)\n' "$OUT" "$(wc -c <"$OUT")" "$(magick identify -format '%wx%h' "$OUT")"
