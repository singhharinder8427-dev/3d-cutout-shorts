#!/usr/bin/env python3
"""The user's take -> vo.wav: pauses shortened (0.2 s between sentences, 0.1 s inside), no speed-up. OUT = whole stretches taken out (seconds in the take).
/home/user/venv/bin/python videos/empty-letters/trim.py   (needs words_take.json: asr_words on the untrimmed take)"""
import json, os, re, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
OUT = []
W = json.load(open(f'{V}/words_take.json')); W = W if isinstance(W, list) else W['words']
ENDS = [q.get('e', q.get('end')) for q in W if re.search(r'[.!?]["”]?$', q.get('w', q.get('word', '')))]
fr = int(0.005 * sr); n = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:n * fr].reshape(n, fr) ** 2, 1)) / 32768 + 1e-9); db = np.convolve(db, np.ones(3) / 3, 'same'); quiet = db < -44
cuts, i = [], 0
while i < n:
    if not quiet[i]: i += 1; continue
    j = i
    while j < n and quiet[j]: j += 1
    a, b = i * fr / sr, j * fr / sr; i = j
    if b > n * fr / sr - 0.05 or any(p - 0.05 < b and a < q + 0.05 for p, q in OUT): continue
    if a < 0.05:
        if b > 0.12: cuts.append((0.0, round(b - 0.06, 3)))
        continue
    keep = 0.2 if any(a - 0.25 < t < b + 0.1 for t in ENDS) else 0.1
    if b - a > keep + 0.05: cuts.append((round(a + keep * 0.45, 3), round(b - keep * 0.55, 3)))
cuts = sorted(cuts + [tuple(o) for o in OUT]); segs, t = [], 0.0
for a, b in cuts: segs.append((t, a)); t = b
segs.append((t, len(x) / sr)); xf = int(0.01 * sr); out = np.zeros(0, np.float32)
for a, b in segs:
    s = x[int(a * sr):int(b * sr)].copy()
    if len(s) < xf: continue
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + s[:xf] * r; s = s[xf:]
    out = np.concatenate([out, s])
w = wave.open(f'{V}/vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
json.dump({'cuts': cuts, 'before': round(len(x) / sr, 2), 'after': round(len(out) / sr, 2)}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(cuts), 'cuts', round(len(x) / sr, 2), '->', round(len(out) / sr, 2))
