#!/bin/bash
# house/wrap.sh 6 : joins picture, sound and captions of a chapter and measures the finished file
cd "$(dirname "$0")/.."; bash house/finish.sh ch$1 pune-house-chapter-$1 $2; F=ch$1/out/pune-house-chapter-$1.mp4; ls -la $F | awk '{print $5}'; ffprobe -v error -show_entries format=duration:stream=codec_type,nb_frames -of csv=p=0 $F; ffmpeg -hide_banner -i $F -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
