#!/usr/bin/env bash
# Once per cloud machine: node packages, speech recognition and the film checker's tools. About a minute.
set -e; cd "$(dirname "$0")/.."
git config core.hooksPath tools/hooks; python3 tools/channels.py all      # the wall between the two channels (Standing Order 32)
[ -d node_modules/three ] || npm install --no-fund --no-audit >/dev/null
V=/home/user/venv; [ -x $V/bin/python ] || python3 -m venv $V
$V/bin/python -c 'import cv2, numpy, PIL, faster_whisper' 2>/dev/null || $V/bin/pip -q install numpy opencv-python-headless pillow faster-whisper
C=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)
echo "ready. python: $V/bin/python   export CHROME=$C"
