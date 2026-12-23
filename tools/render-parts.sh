#!/usr/bin/env bash
# Render a Short in short parts, each in a fresh browser (big worlds fill the memory of one long run: a killed worker stalls the
# whole job), retry a part that stalls, then join them and add the voice. Finished parts are kept, so a stopped job can go on.
#   CHROME=... tools/render-parts.sh videos/<slug> <out-name> [--blur standard] [--crf 17] [--step 6] [--workers 4]
set -u; V=$1; NAME=$2; shift 2; BLUR=standard; CRF=17; STEP=6; WK=4
while [ $# -gt 0 ]; do case $1 in --blur) BLUR=$2;; --crf) CRF=$2;; --step) STEP=$2;; --workers) WK=$2;; esac; shift 2; done
cd "$(dirname "$0")/.."; O=$PWD/$V/out; P=$O/parts_$NAME; mkdir -p "$P"
DUR=$(node -e "const f=require('fs'),w=['scene.js','motion.js'].map(n=>'$V/'+n).filter(p=>f.existsSync(p)).map(p=>f.readFileSync(p,'utf8')).join('').match(/END = ([\d.]+)/);console.log(w?w[1]:'')"); [ -n "$DUR" ] || { echo "no END in scene.js"; exit 1; }
: > "$P/list.txt"; a=0
while [ "$(echo "$a < $DUR" | bc)" = 1 ]; do
  b=$(echo "x=$a+$STEP; if (x>$DUR-1) x=$DUR; x" | bc); f=$P/$(printf %03d $a).mp4; want=$(python3 -c "import math;print(math.ceil(round($b*30,3))-round($a*30))")
  for try in 1 2 3; do
    n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" 2>/dev/null | tr -d ,); [ "${n:-0}" = "$want" ] && break
    timeout -k 5 900 node tools/render-sw.mjs "$V" --video --blur $BLUR --crf $CRF --workers $WK --from $a --to $b --out "$f" > "$P/log.txt" 2>&1; tail -1 "$P/log.txt" | cut -c1-120
  done
  [ "${n:-0}" = "$want" ] || { n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,); [ "$n" = "$want" ] || { echo "PART $a FAILED ($n of $want frames)"; exit 1; }; }
  echo "file '$f'" >> "$P/list.txt"; echo "part $a-$b ok"; a=$b
done
ffmpeg -v error -y -f concat -safe 0 -i "$P/list.txt" -i "$V/vo.wav" -map 0:v -map 1:a -c:v copy -af "apad=whole_dur=$DUR" -c:a aac -b:a 192k -t $DUR -movflags +faststart "$O/$NAME.mp4" && echo "DONE $O/$NAME.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/$NAME.mp4")"
