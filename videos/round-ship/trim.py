#!/usr/bin/env python3
"""Shorten this take's pauses (never stretches speech): sentences to 0.20 s, inside to 0.10 s; a few held gaps for the big sounds.
Silence is measured on the waveform (half the kept pause stays on each side)."""
import json, sys, wave, numpy as np, os
V = os.path.dirname(os.path.abspath(__file__)); LINE, INNER, THR = 0.20, 0.10, -39
HOLD = {27: 0.34, 144: 0.42, 169: 0.50}      # after these words (index in words_take.json): the splash, the wreck, the lift
CUT = None                                  # (first, last word) of a line left out for length
if len(sys.argv) > 1: CUT = tuple(map(int, sys.argv[1].split(',')))
w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
ws = json.load(open(f'{V}/words_take.json')); ws = ws['words'] if isinstance(ws, dict) else ws
f = int(.005 * sr); n = len(x) // f; db = 20 * np.log10(np.sqrt((x[:n * f].reshape(n, f) ** 2).mean(1)) / 32768 + 1e-6)
q = db < THR; gaps = []; i = 0
while i < n:
    if not q[i]: i += 1; continue
    j = i
    while j < n and q[j]: j += 1
    gaps.append((i * f / sr, j * f / sr)); i = j
m = []
for g in gaps:
    if m and g[0] - m[-1][1] < 0.04: m[-1] = (m[-1][0], g[1])
    else: m.append(g)
between = lambda k: (ws[k]['end'] + ws[k + 1]['start']) / 2
ends = [between(k) for k in range(len(ws) - 1) if ws[k]['w'].rstrip('"')[-1] in '.!?:']; hold = {between(k): v for k, v in HOLD.items()}
GA = GB = (-1, -1)
if CUT:
    near = lambda e: min((g for g in m if g[1] - g[0] > 0.12), key=lambda g: abs((g[0] + g[1]) / 2 - e)); GA, GB = near(between(CUT[0] - 1)), near(between(CUT[1])); print('line cut between pauses', GA, GB)
out, t, log = [], 0.0, []
for a, b in m:
    if a < 0.3 or b > len(x) / sr - 0.06 or b - a < 0.06: continue
    mid = (a + b) / 2; h = [v for e, v in hold.items() if a - 0.12 < e < b + 0.12 and b - a > 0.15]; k = h[0] if h else LINE if min(abs(mid - e) for e in ends) < 0.45 and b - a > 0.15 else INNER
    if (a, b) == GA: out.append(x[int(t * sr):int((a + LINE / 2) * sr)]); t = GB[1] - LINE / 2; log.append((round(a + LINE / 2, 3), round(t, 3), 'line cut')); continue
    if CUT and GA[0] < a <= GB[0]: continue
    if b - a <= k + 0.02: continue
    out.append(x[int(t * sr):int((a + k / 2) * sr)]); t = b - k / 2; log.append((round(a + k / 2, 3), round(b - k / 2, 3), k))
out.append(x[int(t * sr):]); y = out[0]; xf = int(.008 * sr); r = np.linspace(0, 1, xf)
for s in out[1:]: y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + s[:xf] * r, s[xf:]])
print('peak', abs(x).max() / 32768); y = y * min(1, 0.86 * 32768 / abs(y).max())
o = wave.open(f'{V}/vo.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype('<i2').tobytes()); o.close()
json.dump({'line': LINE, 'inner': INNER, 'hold': HOLD, 'cut': CUT, 'cuts': log, 'before': len(x) / sr, 'after': len(y) / sr}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(log), 'pauses', round(len(x) / sr, 2), '->', round(len(y) / sr, 2))
for a,b in m:
    if b-a>.25: print(round(a,2),round(b-a,2),end=' | ')
