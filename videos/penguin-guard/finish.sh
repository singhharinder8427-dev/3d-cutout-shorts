#!/usr/bin/env bash
# After render.py final and sound.py: both sound versions, then the two delivery files (exact 1/30 s frames).
#   finish.sh   -> out/film/why-penguins-hired-a-chicken-farmers-dog.mp4 (music + effects) and ...-effects-only.mp4 (voice + effects, no music)
set -e; cd "$(dirname "$0")/../.."; PY=/home/user/venv/bin/python; V=videos/penguin-guard; O=$V/out; N=$O/film/why-penguins-hired-a-chicken-farmers-dog; mkdir -p $O/film
$PY tools/audio/mix.py $V --no-music > /dev/null; cp $O/audio/mix.wav $O/audio/mix_effects.wav; $PY tools/audio/mix.py $V | grep -E "PASS|FAIL"
D=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $O/final.mp4 | tr -d ,); T=$(awk "BEGIN{print $D/30}")
ffmpeg -v error -y -i $O/final.mp4 -i $O/audio/mix.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $T -movflags +faststart $N.mp4
ffmpeg -v error -y -i $O/final.mp4 -i $O/audio/mix_effects.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $T -movflags +faststart $N-effects-only.mp4
for F in $N.mp4 $N-effects-only.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $F; ls -la $F; done
