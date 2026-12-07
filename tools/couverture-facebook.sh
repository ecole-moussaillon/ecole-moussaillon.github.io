#!/bin/sh
# Couverture de la Page Facebook : design/com/facebook/couverture.html -> png/ (PNG 1640x624 + JPG).
# Sortie ignorée par git. Usage : sh tools/couverture-facebook.sh
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-C:/Program Files/Google/Chrome/Application/chrome.exe}"
ROOT="$(cygpath -m "$PWD" 2>/dev/null || pwd)"
OUT="design/com/facebook/png"; mkdir -p "$OUT"
PROFILE="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$PROFILE" \
  --window-size=1640,624 --virtual-time-budget=4000 --screenshot="$ROOT/$OUT/couverture-1640x624.png" \
  "file:///$ROOT/design/com/facebook/couverture.html" 2>/dev/null
ffmpeg -v error -y -i "$OUT/couverture-1640x624.png" -q:v 2 "$OUT/couverture-1640x624.jpg"
rm -rf "$PROFILE"
ls -l "$OUT"
