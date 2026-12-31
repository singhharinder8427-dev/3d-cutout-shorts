#!/usr/bin/env python3
"""take_original.wav + tighten_cuts.json -> vo.wav (pauses only, never the speed). KEEP: time in the take -> seconds of silence left there, for the pauses the story needs."""
import json, os, wave, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__))
KEEP = {8.7: 0.36, 65.3: 0.85, 70.75: 0.55, 75.85: 0.45, 37.7: 0.03, 80.3: 0.3}
w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32); w.close()
fr = int(.005 * sr); nf = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:nf * fr].reshape(nf, fr) ** 2, axis=1)) / 32768 + 1e-9)
cuts = []
for a, b in json.load(open(f'{V}/tighten_cuts.json'))['cuts']:
    k = next((k for m, k in KEEP.items() if a - .15 < m < b + .15), None)
    if k is None:
        if b - a < 0.1: continue                       # under a tenth: that is a consonant, not a pause
    else: m = (a + b) / 2; full = b - a + .12; cut = max(0.02, full - k); a, b = m - cut / 2, m + cut / 2; print('pause kept at', round(m, 2), k)
    cuts.append((a, b))
out, t0, xf = np.zeros(0, np.float32), 0.0, int(.01 * sr)
def add(seg):
    global out
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])
for a, b in cuts: add(x[int(t0 * sr):int(a * sr)].copy()); t0 = b
add(x[int(t0 * sr):].copy())
p = f'{V}/vo_raw.wav'; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', 'volume=3dB,aresample=192000,alimiter=limit=0.86:attack=2:release=60:level=disabled', '-ar', '48000', f'{V}/vo.wav'], check=True); os.remove(p); print(round(len(out) / sr, 2), 's')
def new(t): return round(t - sum(min(max(t - a, 0), b - a) + .01 * (t > b) for a, b in cuts), 3)
W = [dict(o, start=new(o['start']), end=new(o['end'])) for o in json.load(open(f'{V}/words_take.json'))]
assert all(o['end'] > o['start'] for o in W) and all(p['end'] <= q['start'] + 1e-6 for p, q in zip(W, W[1:])), 'word order'
assert ' '.join(o['w'] for o in W).split() == open(f'{V}/script.txt', encoding='utf-8').read().split(), 'captions differ from the script'
json.dump(W, open(f'{V}/words.json', 'w'), indent=0)
open(f'{V}/words.js', 'w').write("// Word timings of the voice (seconds). Made by tighten.py from words_take.json.\nconst WORDS = " + json.dumps(W) + ";\nWORDS.lang = 'hi';\nexport default WORDS;\n")
