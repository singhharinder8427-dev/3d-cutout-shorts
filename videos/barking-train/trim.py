#!/usr/bin/env python3
"""Shorten this take's pauses (never stretches speech): sentences to 0.17 s, inside to 0.09 s; gaps kept or made for the snorts and barks.
Silence is measured on the waveform (soft breaths included; half the kept pause stays on each side)."""
import json, wave, numpy as np, os
V = os.path.dirname(os.path.abspath(__file__)); LINE, INNER, THR = 0.17, 0.09, -39
GAP = {27: 0.401, 151: 0.361, 182: 0.42, 189: 0.52, 228: 0.36}      # never less than this after a snort or a bark: the gap is filled with the take's own room tone
HOLD = {27: 0.45, 111: 0.45, 151: 0.45, 182: 0.7, 189: 0.9, 228: 0.5}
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

KEEP = ()
near = lambda e: min((g for g in m if g[1] - g[0] > 0.12), key=lambda g: abs((g[0] + g[1]) / 2 - e)); GA, GB = near(between(75)), near(between(88))      # the line "Railways tried fences ..." is cut: the take ran to 79 s
out, t, log, used = [], 0.0, [], set()
for a, b in m:
    if a < 0.3 or b > len(x) / sr - 0.06 or b - a < 0.06: continue
    mid = (a + b) / 2; h = [v for e, v in hold.items() if a - 0.12 < e < b + 0.12 and b - a > 0.15]; k = h[0] if h else LINE if min(abs(mid - e) for e in ends) < 0.45 and b - a > 0.15 else INNER
    if (a, b) == GA: out.append(x[int(t * sr):int((a + LINE / 2) * sr)]); t = GB[1] - LINE / 2; log.append((round(a + LINE / 2, 3), round(t, 3), 'line cut')); continue
    if GA[0] < a <= GB[0]: continue
    g = [v for e, v in ((between(q), v) for q, v in GAP.items()) if a - 0.12 < e < b + 0.12]
    if g and g[0] not in used and b - a < g[0]:
        used.add(g[0]);
        out.append(x[int(t * sr):int(b * sr)]); tone = x[int((a + .03) * sr):int((b - .03) * sr)]; need = int((g[0] - (b - a)) * sr); out.append(np.concatenate([tone, tone[::-1]] * 9)[:need]); t = b; log.append((round(a, 3), round(b, 3), 'room tone added')); continue
    if b - a <= k + 0.10 or any(a - 0.1 < q < b + 0.1 for q in KEEP): continue
    out.append(x[int(t * sr):int((a + k / 2) * sr)]); t = b - k / 2; log.append((round(a + k / 2, 3), round(b - k / 2, 3), k))
out.append(x[int(t * sr):]); y = out[0]; xf = int(.008 * sr); r = np.linspace(0, 1, xf)
for s in out[1:]: y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + s[:xf] * r, s[xf:]])
y = np.clip(y * 0.80, -32768, 32767)      # the take peaks over full scale between samples
o = wave.open(f'{V}/vo.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype('<i2').tobytes()); o.close()
json.dump({'line': LINE, 'inner': INNER, 'hold': HOLD, 'cuts': log, 'before': len(x) / sr, 'after': len(y) / sr}, open(f'{V}/tighten_cuts.json', 'w'), indent=1); print(len(log), 'pauses', round(len(x) / sr, 2), '->', round(len(y) / sr, 2))
