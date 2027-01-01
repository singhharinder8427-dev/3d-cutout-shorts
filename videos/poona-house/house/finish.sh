#!/bin/bash
# house/finish.sh ch2 pune-house-chapter-2 [seconds of fade in]: pictures + sound + captions
cd "$(dirname "$0")/../$1/out" && F="null"; [ -n "$3" ] && F="fade=in:st=0:d=$3"; ffmpeg -v error -y -i full.mp4 -i mix.wav -filter_complex "[0:v]$F,ass=../captions.ass:fontsdir=../../ch1/out/fonts,format=yuv420p[o]" -map "[o]" -map 1:a -r 30 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 256k -movflags +faststart $2.mp4
