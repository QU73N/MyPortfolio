#!/usr/bin/env bash
#
# Renders tools/resume.html to public/resume.pdf.
#
# The hero and contact card link to that PDF, gated on `site.resumeUrl` in
# src/config/identity.ts — so if you delete the file, set `resumeUrl` to
# `undefined` too, or the site will offer a download that 404s.
#
# Chromium's own print-to-PDF is used rather than a PDF library: the résumé is
# already an HTML document with a print stylesheet, and the browser that renders
# it is the same engine that decides where the page breaks fall.
#
# Usage: ./tools/build-resume.sh
#
set -euo pipefail

cd "$(dirname "$0")/.."

SRC="tools/resume.html"
OUT="public/resume.pdf"

# Whichever binary this machine calls it.
CHROME=""
for candidate in chromium-browser chromium google-chrome google-chrome-stable brave-browser; do
  if command -v "$candidate" >/dev/null; then
    CHROME="$candidate"
    break
  fi
done

[ -n "$CHROME" ] || { echo "No Chromium/Chrome binary found; cannot render the PDF." >&2; exit 1; }

# --virtual-time-budget gives the Google Fonts request time to land. Without it
# Chromium can snapshot the page before Inter has arrived and the PDF silently
# falls back to a system font — legible, but not the document you designed.
"$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-pdf-header-footer \
  --virtual-time-budget=10000 \
  --print-to-pdf="$OUT" \
  "file://$PWD/$SRC" 2>/dev/null

[ -s "$OUT" ] || { echo "Render produced no output at $OUT" >&2; exit 1; }

printf 'Wrote %s (%s bytes)\n' "$OUT" "$(wc -c <"$OUT")"

# One page is the whole point of the layout above, so a regression is worth
# reporting rather than discovering after somebody has already read it.
if command -v pdfinfo >/dev/null; then
  pages=$(pdfinfo "$OUT" | awk '/^Pages:/ {print $2}')
  printf 'Pages: %s\n' "$pages"
  [ "$pages" = "1" ] || echo "warning: résumé spilled onto $pages pages — trim tools/resume.html" >&2
fi
