#!/usr/bin/env bash
# After `render.py final`: make the delivery file. Frames are re-stamped at exact 1/30 s steps (the joined parts start one frame late,
# which would put the picture a frame behind the voice), then encoded light for YouTube (crf 24, at most 8 Mbit/s).
set -e; cd "$(dirname "$0")"; mkdir -p final; OUT=final/why-elephants-wont-cross-this-fence.mp4
ffmpeg -v error -y -i out/final.mp4 -i vo.wav -map 0:v -map 1:a -vf "setpts=N/30/TB" -r 30 -c:v libx264 -preset slow -crf 24 -maxrate 8M -bufsize 16M \
  -pix_fmt yuv420p -af "apad=whole_dur=73.05" -c:a aac -b:a 192k -t 73.05 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,start_time,duration,bit_rate -of csv=p=0 "$OUT"; ls -la "$OUT"
