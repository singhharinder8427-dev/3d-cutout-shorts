#!/usr/bin/env python3
"""Word timings from speech recognition (more exact than words.mjs --align, and it checks the take says the script).

    pip install faster-whisper          (once; the small.en model downloads on first use, about 460 MB)
    python3 tools/asr_words.py videos/<slug>

Reads vo.wav (or vo.mp3 / vo.m4a) and script.txt, transcribes the voice with word timestamps, matches the heard words to the
script's words, and writes words.json and words.js with the script's spelling. Prints any place where the take and the
script differ: fix script.txt (or the take) until it reports none.

Hindi (videos/<slug>/lang.txt holds `hi`): script.txt is Hinglish; the take is heard in Devanagari with a larger model (large-v3-turbo, about 1.6 GB), in short
pieces cut at its pauses (on a whole take the model can silently skip sentences),
and matched by sound (tools/hindi.py). When script_voice.txt (the same words in Devanagari) is there, it is what the take is checked against.
"""
import json, os, re, subprocess, sys, difflib
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
V = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit('usage: python3 tools/asr_words.py videos/<slug>')
vo = next((os.path.join(V, f) for f in ('vo.wav', 'vo.mp3', 'vo.m4a') if os.path.exists(os.path.join(V, f))), None) or sys.exit('no vo.wav / vo.mp3 / vo.m4a')
FF = os.environ.get('FFMPEG') or os.path.join(here, '..', 'node_modules', 'ffmpeg-static', 'ffmpeg')
if not os.path.exists(FF): FF = 'ffmpeg'
raw = subprocess.run([FF, '-v', 'error', '-i', vo, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
LANG = open(os.path.join(V, 'lang.txt'), encoding='utf-8').read().strip().lower() if os.path.exists(os.path.join(V, 'lang.txt')) else 'en'
from faster_whisper import WhisperModel
model = WhisperModel(os.environ.get('ASR_MODEL', 'large-v3-turbo' if LANG == 'hi' else 'small.en'), device='cpu', compute_type='int8')
def pieces(x, sr=16000, most=12.0, least=4.0):
    """[(first, last sample)] of at most `most` s, cut at the quietest moment after `least` s."""
    hop = sr // 100; e = np.array([np.mean(x[i:i + 8 * hop] ** 2) for i in range(0, max(1, len(x) - 8 * hop), hop)]); out, a = [], 0
    while len(x) - a > most * sr:
        lo, hi = (a + int(least * sr)) // hop, (a + int(most * sr)) // hop; b = (lo + int(np.argmin(e[lo:hi]))) * hop + 4 * hop; out.append((a, b)); a = b
    return out + [(a, len(x))]
audio = np.frombuffer(raw, dtype=np.float32)
heard = []
for a, b in (pieces(audio) if LANG == 'hi' else [(0, len(audio))]):
    segs, _ = model.transcribe(audio[a:b], word_timestamps=True, beam_size=5, language=LANG, condition_on_previous_text=LANG != 'hi')
    for w in (w for s in segs for w in s.words):
        start, end = w.start + a / 16000, w.end + a / 16000
        t = w.word.strip()
        if not t: continue
        if heard and ((re.match(r'^[,\-.]', t) and re.search(r'\d$', heard[-1]['w'])) or (re.match(r'^\.[A-Za-z]', t) and re.fullmatch(r'[A-Z](\.[A-Z])*', heard[-1]['w']))): heard[-1]['w'] += t; heard[-1]['end'] = end   # 1 ,100 -> 1,100; U .S. -> U.S.
        else: heard.append({'w': t, 'start': start, 'end': end})
def hindi():
    import hindi as H
    word = lambda t: re.search(r'[^\W_]', t)
    lines = lambda f: [[t for t in l.split() if word(t)] for l in open(os.path.join(V, f), encoding='utf-8').read().splitlines() if l.strip()]
    S, vf = lines('script.txt'), os.path.join(V, 'script_voice.txt'); script = [t for l in S for t in l]; say = script
    if os.path.exists(vf):
        D = lines('script_voice.txt')
        for k in range(max(len(S), len(D))):
            a, b = (S[k] if k < len(S) else []), (D[k] if k < len(D) else [])
            if len(a) != len(b): sys.exit(f'line {k + 1}: script.txt has {len(a)} words, script_voice.txt has {len(b)}. They must match word for word (join a number read as several words with hyphens).\n  {" ".join(a)}\n  {" ".join(b)}')
        say = [t for l in D for t in l]
    out, diffs, last = [None] * len(script), [], 0.0
    for i1, i2, j1, j2, c in H.align(say, [h['w'] for h in heard]):
        if i1 == i2 or j1 == j2 or c > 0.42: diffs.append(f"script: {' '.join(script[i1:i2]) or '—'}  |  heard: {' '.join(h['w'] for h in heard[j1:j2]) or '—'}")
        if i1 == i2 or j1 == j2: continue
        s0, e0 = heard[j1]['start'], heard[j2 - 1]['end']; w = [max(1, len(re.findall(r'[aeiou]+', t.lower()))) for t in script[i1:i2]]; at = 0
        for k in range(i2 - i1): out[i1 + k] = (s0 + (e0 - s0) * at / sum(w), s0 + (e0 - s0) * (at + w[k]) / sum(w)); at += w[k]
    return script, out, diffs
NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}
def norm(s):
    k = re.sub(r'[^a-z0-9]', '', s.lower()); return NUM.get(k, k)
if LANG != 'hi': script = [t for t in open(os.path.join(V, 'script.txt'), encoding='utf-8').read().split() if re.search(r'[A-Za-z0-9]', t)]
if LANG == 'hi': script, out, diffs = hindi()
else:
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
open(os.path.join(V, 'words.js'), 'w').write('// Word timings of the voice (seconds). Made by tools/asr_words.py.\n' + (f"const WORDS = {json.dumps(words)};\nWORDS.lang = 'hi';\nexport default WORDS;\n" if LANG == 'hi' else 'export default ' + json.dumps(words) + ';\n'))
print(f'{len(words)} words, {words[0]["start"]:.2f}–{words[-1]["end"]:.2f} s -> words.json, words.js')
print('take matches the script' if not diffs else 'take and script differ:\n  ' + '\n  '.join(diffs))
