#!/usr/bin/env python3
"""The user's take -> vo.wav: pauses shortened (0.2 s between sentences, 0.1 s inside), no speed-up. Line 9 ("Now the clay creeps straight for her pipes.") taken out whole: the picture shows it.
/home/user/venv/bin/python videos/frozen-hill/trim.py   (then tools/asr_words.py)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
SENT = [7.1, 11.65, 15.95, 18.0, 24.95, 30.55, 36.3, 40.45, 43.0, 46.9, 50.8, 54.1, 57.95, 64.35, 69.4, 72.9, 78.25]      # pauses between sentences, seconds in the take
HOLD = {53.0: 0.2, 39.35: 0.14}        # before "stops", before "snap"
fr = int(0.005 * sr); n = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:n * fr].reshape(n, fr) ** 2, 1)) / 32768 + 1e-9); db = np.convolve(db, np.ones(3) / 3, 'same'); quiet = db < -44
OUT = (40.50, 42.99)            # line 9; what stays of the pause before and after it is the gap for the slide, the film's hero sound
cuts, i = [OUT], 0
while i < n:
    if not quiet[i]: i += 1; continue
    j = i
    while j < n and quiet[j]: j += 1
    a, b = i * fr / sr, j * fr / sr; i = j
    if b > OUT[0] - 0.3 and a < OUT[1] + 0.2: continue
    if a < 0.3 or b > n * fr / sr - 0.05: continue
    keep = next((v for t, v in HOLD.items() if a - 0.1 < t < b + 0.1), 0.2 if any(a - 0.1 < t < b + 0.1 for t in SENT) else 0.1)
    if b - a > keep + 0.05: cuts.append((round(a + keep * 0.45, 3), round(b - keep * 0.55, 3)))
cuts.sort(); segs, t = [], 0.0
for a, b in cuts: segs.append((t, a)); t = b
segs.append((t, len(x) / sr)); xf = int(0.01 * sr); out = np.zeros(0, np.float32)
for a, b in segs:
    s = x[int(a * sr):int(b * sr)].copy()
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + s[:xf] * r; s = s[xf:]
    out = np.concatenate([out, s])
w = wave.open(f'{V}/vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
json.dump({'line_cut': 'Now the clay creeps straight for her pipes.', 'cuts': cuts, 'before': round(len(x) / sr, 2), 'after': round(len(out) / sr, 2)}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(cuts), 'cuts', round(len(x) / sr, 2), '->', round(len(out) / sr, 2))
