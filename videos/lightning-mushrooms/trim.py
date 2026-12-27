#!/usr/bin/env python3
"""Shorten this take's pauses (never stretches speech): sentences to 0.20 s, inside to 0.10 s; two gaps are kept for the machine's crack (after "crack!") and for the last zaps (after "fifty times").
Silence is measured on the waveform (under -39 dBFS); half the kept pause stays on each side."""
import json, wave, numpy as np, os
V = os.path.dirname(os.path.abspath(__file__)); LINE, INNER, THR = 0.20, 0.10, -39; HOLD = {130: 0.62, 149: 0.55, 142: 0.30}
KEEP = [(10.35, 11.02), (24.5, 24.95), (43.80, 44.12)]      # quiet words of this take ("farmer, who", "for", "and"): never cut inside these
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
ends = [(a['end'] + b['start']) / 2 for a, b in zip(ws, ws[1:]) if a['w'].rstrip('"')[-1] in '.!?:']; hold = [((ws[k]['end'] + ws[k + 1]['start']) / 2, v) for k, v in HOLD.items()]
out, t, log = [], 0.0, []
for a, b in m:
    if any(a < q1 and b > q0 for q0, q1 in KEEP): continue
    if a < 0.3 or b > len(x) / sr - 0.06 or b - a < 0.06: continue
    mid = (a + b) / 2; k = next((v for h, v in hold if a - .1 < h < b + .1 and b - a > .2), None) or (LINE if min(abs(mid - e) for e in ends) < 0.45 and b - a > 0.15 else INNER)
    if b - a <= k + 0.10: continue                      # T4: a cut shorter than 0.1 s is not worth its risk
    out.append(x[int(t * sr):int((a + k / 2) * sr)]); t = b - k / 2; log.append((round(a + k / 2, 3), round(b - k / 2, 3), k))
end = min(len(x) / sr, max((j + 1) * f / sr for j in range(n) if db[j] > -45) + 0.1)
out.append(x[int(t * sr):int(end * sr)]); y = out[0]; xf = int(.008 * sr); r = np.linspace(0, 1, xf)
for s in out[1:]: y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + s[:xf] * r, s[xf:]])
o = wave.open(f'{V}/vo.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype('<i2').tobytes()); o.close()
json.dump({'line': LINE, 'inner': INNER, 'hold': HOLD, 'cuts': log, 'before': len(x) / sr, 'after': len(y) / sr}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(log), 'pauses', round(len(x) / sr, 2), '->', round(len(y) / sr, 2), 'peak', np.abs(x).max() / 32768, 'loud db p90', np.percentile(db, 90))
