#!/usr/bin/env python3
"""The user's take -> vo.wav: pauses shortened (0.2 s between sentences, 0.1 s inside), no speed-up, no line cut unless OUT lists it.
/home/user/venv/bin/python videos/wrong-clap/trim.py   (then tools/asr_words.py)"""
import json, os, re, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32).reshape(-1, ch).mean(1)
W = json.load(open(f'{V}/words_take.json'))
SENT = [(W[i]['end'] + W[i + 1]['start']) / 2 for i in range(len(W) - 1) if re.search(r'[.?!]["”]?$', W[i]['w'])]
OUT = [(55.40, 60.27)]          # 'A seat creaks, someone coughs, and her chin begins to shake.': cut to stay under 76 s; the story does not need it
fr = int(0.005 * sr); n = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:n * fr].reshape(n, fr) ** 2, 1)) / 32768 + 1e-9); db = np.convolve(db, np.ones(3) / 3, 'same'); quiet = db < -36
cuts, i = [], 0
while i < n:
    if not quiet[i]: i += 1; continue
    j = i
    while j < n and quiet[j]: j += 1
    a, b = i * fr / sr, j * fr / sr; i = j
    if a < 0.05 or b > n * fr / sr - 0.05 or any(p - 0.05 < b and a < q + 0.05 for p, q in OUT): continue
    keep = 0.2 if any(a - 0.15 < t < b + 0.15 for t in SENT) else 0.1
    if b - a > keep + 0.05: cuts.append((round(a + keep * 0.45, 3), round(b - keep * 0.55, 3)))
segs, t = [], 0.0
cuts = sorted(cuts + [(OUT[0][0] - 0.2, OUT[0][1] + 0.2)])
for a, b in cuts: segs.append((t, a)); t = b
segs.append((t, len(x) / sr)); xf = int(0.01 * sr); out = np.zeros(0, np.float32)
for a, b in segs:
    s = x[int(a * sr):int(b * sr)].copy()
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + s[:xf] * r; s = s[xf:]
    out = np.concatenate([out, s])
o = wave.open(f'{V}/vo.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); o.close()
json.dump({'cuts': cuts, 'before': round(len(x) / sr, 2), 'after': round(len(out) / sr, 2)}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(cuts), 'cuts', round(len(x) / sr, 2), '->', round(len(out) / sr, 2))
