#!/usr/bin/env python3
"""The user's take -> vo.wav: line 4 taken out whole, pauses shortened (0.2 s between sentences, 0.1 s inside), breaths above -44 dB kept, no speed-up.
/home/user/venv/bin/python videos/ice-warship/trim.py   (then tools/asr_words.py)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
OUT = [(15.60, 18.74)]          # "The inventor just stacks on one more block." from the middle of the pause before it to the middle of the pause after it
SENT = [9.35, 13.45, 25.1, 33.55, 37.5, 39.15, 43.7, 50.15, 55.8, 60.75, 64.2, 69.4, 75.25, 81.2]       # pauses between sentences, seconds in the take
HOLD = {50.86: 0.16}           # after "Bang!"
fr = int(0.005 * sr); n = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:n * fr].reshape(n, fr) ** 2, 1)) / 32768 + 1e-9); db = np.convolve(db, np.ones(3) / 3, 'same'); quiet = db < -44
cuts, i = [], 0
while i < n:
    if not quiet[i]: i += 1; continue
    j = i
    while j < n and quiet[j]: j += 1
    a, b = i * fr / sr, j * fr / sr; i = j
    if a < 0.3 or b > n * fr / sr - 0.05 or any(p - 0.05 < b and a < q + 0.05 for p, q in OUT): continue
    keep = next((v for t, v in HOLD.items() if a - 0.1 < t < b + 0.1), 0.2 if any(a - 0.1 < t < b + 0.1 for t in SENT) else 0.1)
    if b - a > keep + 0.05: cuts.append((round(a + keep * 0.45, 3), round(b - keep * 0.55, 3)))
# the pause where the line was: keep 0.1 s on both sides of the join
cuts = sorted(cuts + [(15.60 - 0.12, 18.74 + 0.02)]); segs, t = [], 0.0
for a, b in cuts: segs.append((t, a)); t = b
segs.append((t, len(x) / sr)); xf = int(0.01 * sr); out = np.zeros(0, np.float32)
for a, b in segs:
    s = x[int(a * sr):int(b * sr)].copy()
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + s[:xf] * r; s = s[xf:]
    out = np.concatenate([out, s])
w = wave.open(f'{V}/vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
json.dump({'line_cut': 'The inventor just stacks on one more block.', 'cuts': cuts, 'before': round(len(x) / sr, 2), 'after': round(len(out) / sr, 2)}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(cuts), 'cuts', round(len(x) / sr, 2), '->', round(len(out) / sr, 2))
