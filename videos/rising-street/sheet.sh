#!/usr/bin/env bash
# small stills on one sheet: sheet.sh <seconds,seconds,...> [columns] [out.jpg]
cd "$(dirname "$0")/../.."; export CHROME=${CHROME:-$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)}
V=videos/rising-street; rm -f $V/out/stills/*; timeout 170 node tools/render-sw.mjs $V --stills "$1" --half --workers 4 2>&1 | grep -iE "error|fail|frames in" | head -8
montage $V/out/stills/f*.png -tile ${2:-6}x -geometry ${4:-330x587}+4+4 ${3:-/tmp/m.jpg}
