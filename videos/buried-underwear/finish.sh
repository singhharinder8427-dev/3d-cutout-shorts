#!/usr/bin/env bash
# After `render.py final` and tools/audio/mix.py: the delivery file (exact 1/30 s frames, light enough for YouTube).
#   finish.sh            -> final/why-farmers-bury-their-underwear.mp4 with the mix
#   finish.sh effects    -> out/...-effects-only.mp4 with the voice and effects but no music (needs out/audio/mix_effects.wav)
set -e; cd "$(dirname "$0")"; mkdir -p final; N=final/why-farmers-bury-their-underwear; F="$N.mp4"
if [ "$1" = effects ]; then
  ffmpeg -v error -y -i "$F" -i out/audio/mix_effects.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 76.08 -movflags +faststart out/why-farmers-bury-their-underwear-effects-only.mp4; F=out/why-farmers-bury-their-underwear-effects-only.mp4
else
  ffmpeg -v error -y -i out/final.mp4 -i out/audio/mix.wav -map 0:v -map 1:a -vf "setpts=N/30/TB" -r 30 -c:v libx264 -preset medium -crf ${CRF:-22} -maxrate 9M -bufsize 18M \
    -pix_fmt yuv420p -c:a aac -b:a 192k -t 76.08 -movflags +faststart "$F"
fi
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,start_time,duration,bit_rate -of csv=p=0 "$F"; ls -la "$F"
