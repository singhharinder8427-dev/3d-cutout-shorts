#!/usr/bin/env python3
"""Word timings from speech recognition (more exact than words.mjs --align, and it checks the take says the script).

    pip install faster-whisper          (once; the small.en model downloads on first use, about 460 MB)
    python3 tools/asr_words.py videos/<slug>

Reads vo.wav (or vo.mp3 / vo.m4a) and script.txt, transcribes the voice with word timestamps, matches the heard words to the
script's words, and writes words.json and words.js with the script's spelling. Prints any place where the take and the
script differ: fix script.txt (or the take) until it reports none.
"""
import json, os, re, subprocess, sys, difflib
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
V = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit('usage: python3 tools/asr_words.py videos/<slug>')
vo = next((os.path.join(V, f) for f in ('vo.wav', 'vo.mp3', 'vo.m4a') if os.path.exists(os.path.join(V, f))), None) or sys.exit('no vo.wav / vo.mp3 / vo.m4a')
FF = os.environ.get('FFMPEG') or os.path.join(here, '..', 'node_modules', 'ffmpeg-static', 'ffmpeg')
if not os.path.exists(FF): FF = 'ffmpeg'
raw = subprocess.run([FF, '-v', 'error', '-i', vo, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
from faster_whisper import WhisperModel
model = WhisperModel(os.environ.get('ASR_MODEL', 'small.en'), device='cpu', compute_type='int8')
segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), word_timestamps=True, beam_size=5, language='en')
heard = []
for s in segs:
    for w in s.words:
        t = w.word.strip()
        if heard and ((re.match(r'^[,\-.]', t) and re.search(r'\d$', heard[-1]['w'])) or (re.match(r'^\.[A-Za-z]', t) and re.fullmatch(r'[A-Z](\.[A-Z])*', heard[-1]['w']))): heard[-1]['w'] += t; heard[-1]['end'] = w.end   # 1 ,100 -> 1,100; U .S. -> U.S.
        else: heard.append({'w': t, 'start': w.start, 'end': w.end})
NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}
def norm(s):
    k = re.sub(r'[^a-z0-9]', '', s.lower()); return NUM.get(k, k)
script = [t for t in open(os.path.join(V, 'script.txt'), encoding='utf-8').read().split() if re.search(r'[A-Za-z0-9]', t)]
a, b = [norm(t) for t in script], [norm(h['w']) for h in heard]
out, diffs = [None] * len(script), []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): out[i1 + k] = (heard[j1 + k]['start'], heard[j1 + k]['end'])
        continue
    diffs.append(f"script: {' '.join(script[i1:i2]) or '—'}  |  heard: {' '.join(h['w'] for h in heard[j1:j2]) or '—'}")
    if j2 > j1:
        s0, e0, n = heard[j1]['start'], heard[j2 - 1]['end'], max(1, i2 - i1)
        for k in range(i2 - i1): out[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
for k in range(len(out)):
    if out[k] is None:
        p = out[k - 1][1] if k else 0.0; nx = next((o[0] for o in out[k + 1:] if o), p + 0.2); out[k] = (p, max(p + 0.05, nx))
words = [{'i': i, 'w': w, 'start': round(s, 3), 'end': round(max(e, s + 0.05), 3)} for i, (w, (s, e)) in enumerate(zip(script, out))]
open(os.path.join(V, 'words.json'), 'w').write(json.dumps(words, separators=(',', ':')).replace('},', '},\n'))
open(os.path.join(V, 'words.js'), 'w').write('// Word timings of the voice (seconds). Made by tools/asr_words.py.\nexport default ' + json.dumps(words) + ';\n')
print(f'{len(words)} words, {words[0]["start"]:.2f}–{words[-1]["end"]:.2f} s -> words.json, words.js')
print('take matches the script' if not diffs else 'take and script differ:\n  ' + '\n  '.join(diffs))
