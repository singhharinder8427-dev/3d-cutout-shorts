#!/usr/bin/env python3
"""Shorten this take's pauses (never stretches speech): sentences to 0.20 s, inside to 0.11 s, one held gap of 0.85 s after "lands on the square." for the cheer (the hero sound).
Silence is measured on the waveform (under -41 dBFS, soft breaths included; half the kept pause stays on each side)."""
import json, wave, numpy as np, os
V = os.path.dirname(os.path.abspath(__file__)); LINE, INNER, HERO, THR = 0.20, 0.11, 0.85, -41
w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
ws = json.load(open(f'{V}/words_take.json')); ws = ws['words'] if isinstance(ws, dict) else ws
f = int(.005 * sr); n = len(x) // f; db = 20 * np.log10(np.sqrt((x[:n * f].reshape(n, f) ** 2).mean(1)) / 32768 + 1e-6)
q = db < THR; gaps = []; i = 0
while i < n:
    if not q[i]: i += 1; continue
    j = i
    while j < n and q[j]: j += 1
    gaps.append((i * f / sr, j * f / sr)); i = j
m = []                                                   # a breath or click under 40 ms does not split a pause
for g in gaps:
    if m and g[0] - m[-1][1] < 0.04: m[-1] = (m[-1][0], g[1])
    else: m.append(g)
ends = [(a['end'] + b['start']) / 2 for a, b in zip(ws, ws[1:]) if a['w'].rstrip('"')[-1] in '.!?:']; hero = ws[178]['end']
out, t, log = [], 0.0, []
for a, b in m:
    if a < 0.3 or b > len(x) / sr - 0.06 or b - a < 0.06: continue
    mid = (a + b) / 2; k = HERO if a - 0.4 < hero < b + 0.4 and b - a > 0.2 else LINE if min(abs(mid - e) for e in ends) < 0.45 and b - a > 0.15 else INNER
    if k == HERO:                                        # longer than the take's own pause: room tone from the take itself
        out.append(x[int(t * sr):int(b * sr)]); tone = x[int((a + .03) * sr):int((b - .03) * sr)]; need = int((HERO - (b - a)) * sr); loop = np.concatenate([tone, tone[::-1]] * 9)[:need]; out.append(loop); t = b; log.append((round(a, 3), round(b, 3), 'hero')); continue
    if b - a <= k + 0.02: continue
    out.append(x[int(t * sr):int((a + k / 2) * sr)]); t = b - k / 2; log.append((round(a + k / 2, 3), round(b - k / 2, 3), k))
out.append(x[int(t * sr):]); y = out[0]; xf = int(.008 * sr); r = np.linspace(0, 1, xf)
for s in out[1:]: y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + s[:xf] * r, s[xf:]])
o = wave.open(f'{V}/vo.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype('<i2').tobytes()); o.close()
json.dump({'line': LINE, 'inner': INNER, 'hero': HERO, 'cuts': log, 'before': len(x) / sr, 'after': len(y) / sr}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(log), 'pauses', round(len(x) / sr, 2), '->', round(len(y) / sr, 2))
