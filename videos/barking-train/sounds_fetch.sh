#!/usr/bin/env bash
# The public-domain recordings of sfx_sources.md -> out/src
cd "$(dirname "$0")" && mkdir -p out/src; for i in 220904 146343 397236 400702 417658 402074 401214 197212 428679 395222 391362; do [ -s out/src/$i.wav ] || curl -sSL -m 60 -o out/src/$i.wav "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/dev/$i.wav"; done; ls out/src
