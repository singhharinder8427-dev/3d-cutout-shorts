#!/usr/bin/env bash
# After render.py final and sound.py: one encode to HD colours (bt709), both sound versions, then the two delivery files.
#   finish.sh   -> out/film/why-fishermen-drilled-holes-in-their-own-boats.mp4 (music + effects) and ...-effects-only.mp4 (voice + effects, no music)
set -e; cd "$(dirname "$0")/../.."; PY=/home/user/venv/bin/python; V=videos/holes-in-boat; O=$V/out; N=$O/film/why-fishermen-drilled-holes-in-their-own-boats; mkdir -p $O/film
if [ ! -f $O/final709.mp4 ] || [ $O/final.mp4 -nt $O/final709.mp4 ]; then ffmpeg -v error -y -i $O/final.mp4 -an -vf "colorspace=iall=bt601-6-525:all=bt709:fast=1" -c:v libx264 -preset medium -crf ${CRF:-21} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 $O/final709.mp4; fi
$PY tools/audio/mix.py $V --no-music > /dev/null; cp $O/audio/mix.wav $O/audio/mix_effects.wav; $PY tools/audio/mix.py $V | grep -E "PASS|FAIL"
D=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $O/final709.mp4 | tr -d ,); T=$(awk "BEGIN{print $D/30}")
ffmpeg -v error -y -i $O/final709.mp4 -i $O/audio/mix.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $T -movflags +faststart $N.mp4
ffmpeg -v error -y -i $O/final709.mp4 -i $O/audio/mix_effects.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $T -movflags +faststart $N-effects-only.mp4
for F in $N.mp4 $N-effects-only.mp4; do ffprobe -v error -select_streams v -show_entries stream=codec_name,width,height,nb_frames,duration,color_space -of csv=p=0 $F; ls -la $F; done
