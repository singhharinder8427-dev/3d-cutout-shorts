#!/usr/bin/env python3
"""take_original.wav + tighten_cuts.json -> vo.wav, keeping a longer breath at the scare pause (KEEP: time in the take -> seconds left there)."""
import json, os, wave, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); KEEP = {17.6: .3, 18.35: .34, 19.1: .4, 19.97: .3, 39.68: .3, 45.06: .25, 59.51: .5, 65.78: .24}
ADD = {65.78: .35}      # seconds of silence added after 'था।': the scare lives there
w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32); w.close()
d = json.load(open(f'{V}/tighten_cuts.json')); cuts = [c for c in d['cuts'] if c[1] - c[0] >= .1]
out, t0, xf = np.zeros(0, np.float32), 0.0, int(.01 * sr)
def add(seg):
    global out
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])
for a, b in cuts:
    for m, k in KEEP.items():
        if a - .3 < m < b + .3: extra = min(k - .1, b - a - .02); a, b = a + extra / 2, b - extra / 2; print('kept a longer breath at', m, round(b - a, 2), 's cut')
    add(x[int(t0 * sr):int(a * sr)].copy()); t0 = b
    for m, k in ADD.items():
        if a - .3 < m < b + .3: out = np.concatenate([out, np.zeros(int(k * sr), np.float32)])
add(x[int(t0 * sr):].copy())
# two words the take speaks softly and the story needs (final gate): lifted a little, with 30 ms ramps; no timing changes
for a, b, db in [(40.70, 41.06, 5.0), (32.50, 32.68, 4.0)]:
    n = np.arange(len(out)) / sr; r = np.clip(np.minimum((n - a) / .03 + 1, (b - n) / .03 + 1), 0, 1); out = out * 10 ** (db * r / 20)
p = f'{V}/vo_raw.wav'; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', 'volume=3dB,aresample=192000,alimiter=limit=0.86:attack=2:release=60:level=disabled', '-ar', '48000', f'{V}/vo.wav'], check=True); os.remove(p); print(len(out) / sr, 's')
# word times: the clean timings of the untouched take (words_take.json), carried through the same cuts
used = []
for a, b in cuts:
    for m, k in KEEP.items():
        if a - .3 < m < b + .3: extra = min(k - .1, b - a - .02); a, b = a + extra / 2, b - extra / 2
    used.append((a, b))
def new(t): return round(t - sum(min(max(t - a, 0), b - a) + .01 * (t > b) for a, b in used) + sum(k for m, k in ADD.items() if t > m), 3)
W = [dict(o, start=new(o['start']), end=new(o['end'])) for o in json.load(open(f'{V}/words_take.json'))]
assert all(o['end'] > o['start'] for o in W) and all(p['end'] <= q['start'] + 1e-6 for p, q in zip(W, W[1:])), 'word order'
assert ' '.join(o['w'] for o in W).split() == open(f'{V}/script.txt', encoding='utf-8').read().split(), 'captions differ from the script'
json.dump(W, open(f'{V}/words.json', 'w'), indent=0)
open(f'{V}/words.js', 'w').write("// Word timings of the voice (seconds). Made by tighten.py from words_take.json.\nconst WORDS = " + json.dumps(W) + ";\nWORDS.lang = 'hi';\nexport default WORDS;\n")
