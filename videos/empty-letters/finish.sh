#!/usr/bin/env bash
# After `render.py final` and the sound: the two delivery files (exact 1/30 s frames, true colours, light enough for YouTube).
#   finish.sh   -> out/empty-letters.mp4 (music and effects) and out/empty-letters-effects-only.mp4 (voice and effects, no music)
set -e; cd "$(dirname "$0")"; P=${PY:-/home/user/venv/bin/python}; N=out/empty-letters; L=72.34
$P sound.py --fx; $P ../../tools/audio/mix.py . | grep -E "FAIL|over bed" || true; cp out/audio/mix.wav out/audio/mix_effects.wav
$P sound.py; $P ../../tools/audio/mix.py .
# the renderer writes the old standard's colours without a label: turn them into bt709 and say so, or reds and greens shift on a phone
ffmpeg -v error -y -i out/final.mp4 -i out/audio/mix.wav -map 0:v -map 1:a -vf "setpts=N/30/TB,colorspace=iall=bt601-6-525:all=bt709:fast=1" -r 30 -c:v libx264 -preset medium -crf ${CRF:-22} -maxrate 9M -bufsize 18M \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -t $L -movflags +faststart $N.mp4
ffmpeg -v error -y -i $N.mp4 -i out/audio/mix_effects.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t $L -movflags +faststart $N-effects-only.mp4
for f in $N.mp4 $N-effects-only.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,color_space -of csv=p=0 $f; ls -la $f; done
