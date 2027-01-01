#!/bin/bash
# bash channels/hindi/long/setup.sh <slug> : once in every new container. Python tools, the caption font and the folders that are not on GitHub.
# After it:  PY=$HOME/.long-film/bin/python   and use $PY for sound.py, sheet.py, long.py and film/join.py
set -e; K="$(cd "$(dirname "$0")/../../.." && pwd)"; V=$HOME/.long-film; F=$K/videos/$1; [ -n "$1" ] && [ -d "$F" ] || { echo "which film? videos/$1 is not there"; exit 1; }
[ -x $V/bin/python ] || python3 -m venv $V; $V/bin/python -c "import numpy, scipy, PIL, fontTools, brotli, faster_whisper" 2>/dev/null || $V/bin/pip install -q numpy scipy pillow fonttools brotli faster-whisper
C=c1; [ -d "$F/ch1/people" ] && C=ch1; mkdir -p $F/$C/out/fonts $F/$C/out/raw $F/film/out; for d in $F/ch[0-9]*; do mkdir -p $d/out; done
$V/bin/python - "$K/fonts/baloo-2-devanagari-800-normal.woff2" "$F/$C/out/fonts/baloo.ttf" <<'P'
import sys; from fontTools.ttLib import TTFont; f = TTFont(sys.argv[1]); f.flavor = None; f.save(sys.argv[2])
P
[ -d $K/node_modules/three ] || (cd $K && npm install --silent); echo "ready: $V/bin/python"
