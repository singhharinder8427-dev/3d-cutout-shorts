#!/usr/bin/env bash
# shoot.sh <film> <port> "<stage list js>" "<LIT tweak js>" [--half]: borrow a film's world, draw one picture per entry into out/<film>_<n>.png
set -e; cd "$(dirname "$0")/.."; F=$1; D=lab-$F; mkdir -p $D character-lab/out
for f in $F/*; do b=$(basename $f); [ "$b" = out ] || [ "$b" = scene.js ] || ln -sfn ../$f $D/$b; done; ln -sfn ../$F/scene.js $D/film.js; ln -sfn ../character-lab $D/lab
echo "import F from './film.js'; import { stage } from './lab/stage.js'; export default stage(F, $3, (LIT) => { $4 });" > $D/scene.js
if [ -n "$CLIP" ]; then N=$CLIP; else N=$(node -e "console.log(($3).map((_, i) => i + 0.5).join(','))"); fi; cd ..; export CHROME=${CHROME:-$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)}
RENDER_PORT=$2 timeout 115 node tools/render-sw.mjs videos/$D --stills $N $5 --workers 1 2>&1 | tail -2 | cut -c1-200; i=0; for f in $(ls -t videos/$D/out/stills/*.png | head -$(echo $N | tr ',' '\n' | wc -l) | sort -t_ -k2); do cp $f videos/character-lab/out/${6:-$F}_$i.png; i=$((i+1)); done
