#!/bin/bash
# bash videos/style-test-en/run.sh <film> <second> <day|dusk|night> <port> [--half]     three pictures -> videos/style-test-en/out/<film>/
set -e; cd "$(dirname "$0")/../.."; v=$1; T=videos/tmp-en-$v; E=videos/style-test-en; rm -rf $T; mkdir $T; cp videos/$v/*.js videos/$v/*.json $T/; cp videos/$v/*.bin $T/ 2>/dev/null || true
mv $T/scene.js $T/scene_film.js; cp $E/wrap.js $T/scene.js; cp $E/clothes.js $T/clothes_new.js; echo "{\"mood\":\"$3\",\"hide\":\"$([ $v = ice-warship ] && echo cap)\"}" > $T/mood.json
export CHROME=${CHROME:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)}
timeout 170 node tools/render-sw.mjs $T --stills $2,$(python3 -c "print(200+$2, 400+$2, sep=',')") --workers 1 --port $4 $5 2>&1 | grep -E "ERROR|frames in" || true
mkdir -p $E/out/$v; mv $T/out/stills/*.png $E/out/$v/; rm -rf $T
