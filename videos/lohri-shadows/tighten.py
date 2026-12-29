#!/usr/bin/env python3
"""take_original.wav + tighten_cuts.json -> vo.wav, keeping a longer breath at the scare pause (KEEP: time in the take -> seconds left there)."""
import json, os, wave, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); KEEP = {51.2: 0.36, 74.9: 0.3}
w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32); w.close()
d = json.load(open(f'{V}/tighten_cuts.json')); cuts = [(a, b) for a, b in (d['cuts'] if isinstance(d, dict) else d) if b - a >= 0.1]      # cuts under 0.1 s clip consonants: left alone
out, t0, xf = np.zeros(0, np.float32), 0.0, int(.01 * sr)
def add(seg):
    global out
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])
for a, b in cuts:
    for m, k in KEEP.items():
        if a - .3 < m < b + .3: extra = min(k - .13, b - a - .02); a, b = a + extra / 2, b - extra / 2; print('kept a longer breath at', m, round(b - a, 2), 's cut')
    add(x[int(t0 * sr):int(a * sr)].copy()); t0 = b
add(x[int(t0 * sr):].copy())
p = f'{V}/vo_raw.wav'; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', 'volume=3dB,aresample=192000,alimiter=limit=0.86:attack=2:release=60:level=disabled', '-ar', '48000', f'{V}/vo.wav'], check=True); os.remove(p); print(len(out) / sr, 's')
# word times: the clean timings of the untouched take (words_take.json), carried through the same cuts
used = []
for a, b in cuts:
    for m, k in KEEP.items():
        if a - .3 < m < b + .3: extra = min(k - .13, b - a - .02); a, b = a + extra / 2, b - extra / 2
    used.append((a, b))
def new(t): return round(t - sum(min(max(t - a, 0), b - a) + .01 * (t > b) for a, b in used), 3)
W = [dict(o, start=new(o['start']), end=new(o['end'])) for o in json.load(open(f'{V}/words_take.json'))]
for p, q in zip(W, W[1:]): p['end'] = min(p['end'], q['start']) if q['start'] > p['start'] + .05 else p['end']; q['start'] = max(q['start'], p['end'])
for o in W: o['end'] = max(o['end'], round(o['start'] + .03, 3))
for p, q in zip(W, W[1:]): q['start'] = max(q['start'], p['end']); q['end'] = max(q['end'], round(q['start'] + .03, 3))
assert all(o['end'] > o['start'] for o in W) and all(p['end'] <= q['start'] + 1e-6 for p, q in zip(W, W[1:])), 'word order'
assert ' '.join(o['w'] for o in W).split() == open(f'{V}/script.txt', encoding='utf-8').read().split(), 'captions differ from the script'
json.dump(W, open(f'{V}/words.json', 'w'), indent=0)
open(f'{V}/words.js', 'w').write("// Word timings of the voice (seconds). Made by tighten.py from words_take.json.\nconst WORDS = " + json.dumps(W) + ";\nWORDS.lang = 'hi';\nexport default WORDS;\n")
