#!/usr/bin/env bash
# After render.py final: one encode with the mix, colours converted once from bt601 to bt709. Second file: the same film with voice and effects, no music.
cd "$(dirname "$0")/../.." && V=videos/barking-train && set -e
# two passes at 9.2 Mbit/s: the user wants light files (under 95 MB)
VF='colorspace=iall=bt601-6-525:all=bt709:fast=1,format=yuv420p'; X="-c:v libx264 -preset medium -b:v ${BR:-9200k} -maxrate 16M -bufsize 24M -passlogfile $V/out/x264"; T='-colorspace bt709 -color_primaries bt709 -color_trc bt709'
ffmpeg -v error -y -f concat -safe 0 -i $V/out/parts_final/list.txt -an -vf "$VF" $X -pass 1 $T -f null /dev/null
ffmpeg -v error -y -f concat -safe 0 -i $V/out/parts_final/list.txt -i $V/out/audio/mix.wav -map 0:v -map 1:a -vf "$VF" $X -pass 2 $T -c:a aac -b:a 192k -shortest -movflags +faststart $V/out/barking-train.mp4
[ -f $V/out/audio/mix_nomusic.wav ] && ffmpeg -v error -y -i $V/out/barking-train.mp4 -i $V/out/audio/mix_nomusic.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $V/out/barking-train_no-music.mp4
ls -la $V/out/*.mp4; ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,color_space,color_transfer,color_primaries,bit_rate,nb_frames -of csv $V/out/barking-train.mp4
