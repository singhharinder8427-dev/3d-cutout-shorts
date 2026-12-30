#!/usr/bin/env bash
# After render.py final: one encode with the mix, colours converted once from bt601 to bt709. Second file: the same film with voice and effects, no music.
cd "$(dirname "$0")/../.." && V=videos/fan-car && set -e
enc() { ffmpeg -v error -y -f concat -safe 0 -i $V/out/parts_final/list.txt -i "$1" -map 0:v -map 1:a -vf 'colorspace=iall=bt601-6-525:all=bt709:fast=1,format=yuv420p' -c:v libx264 -preset medium -crf ${CRF:-21} -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart "$2"; }
enc $V/out/audio/mix.wav $V/out/fan-car.mp4
[ -f $V/out/audio/mix_nomusic.wav ] && ffmpeg -v error -y -i $V/out/fan-car.mp4 -i $V/out/audio/mix_nomusic.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $V/out/fan-car_no-music.mp4
ls -la $V/out/*.mp4; ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,color_space,color_transfer,color_primaries,bit_rate,nb_frames -of csv $V/out/fan-car.mp4
