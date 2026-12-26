#!/usr/bin/env bash
# After `render.py final`: make the delivery file. Frames are re-stamped at exact 1/30 s steps (the joined parts start one frame late, which would put
# the picture a frame behind the sound), then encoded light for YouTube (crf 21, at most 10 Mbit/s), with the mix (voice + effects) from tools/audio/mix.py.
set -e; cd "$(dirname "$0")"; mkdir -p final; OUT=final/why-elephants-wont-cross-this-fence.mp4
ffmpeg -v error -y -i out/final.mp4 -i out/audio/mix.wav -map 0:v -map 1:a -vf "setpts=N/30/TB" -r 30 -c:v libx264 -preset medium -crf 21 -maxrate 10M -bufsize 20M \
  -pix_fmt yuv420p -c:a aac -b:a 192k -t 73.05 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,start_time,duration,bit_rate -of csv=p=0 "$OUT"; ls -la "$OUT"
