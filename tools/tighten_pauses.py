#!/usr/bin/env python3
"""Cut long pauses out of a voice take (never stretches speech): python3 tools/tighten_pauses.py videos/<slug>
Reads take_original.wav + words.json (timed on the original take), keeps `--line` s (default 0.15) of breath between sentences and
`--inner` s (default 0.12) inside a sentence where the gap is longer, cuts the middle of every longer gap with 10 ms crossfades,
writes vo.wav (the tightened take) and tighten_cuts.json. `--hold 119:0.7,174:0.3` keeps up to that many seconds after those words
(index in words.json), for pauses the story needs. Then re-time: python3 tools/asr_words.py videos/<slug>"""
import json, sys, os, wave, numpy as np
V = os.path.abspath(sys.argv[1]); a = sys.argv
line = float(a[a.index('--line') + 1]) if '--line' in a else 0.15
inner = float(a[a.index('--inner') + 1]) if '--inner' in a else 0.12
src = os.path.join(V, 'take_original.wav')
w = wave.open(src); sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels(); x = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32).reshape(-1, ch)[:, 0]; w.close()
d = json.load(open(os.path.join(V, 'words.json'))); ws = d['words'] if isinstance(d, dict) else d
# Silence from the waveform itself (word times from the recogniser can be off by a few tenths at names and quotes):
fr = int(0.005 * sr); nf = len(x) // fr
db = 20 * np.log10(np.sqrt(np.mean(x[:nf * fr].reshape(nf, fr) ** 2, axis=1)) / 32768 + 1e-9)
off = float(a[a.index('--thr') + 1]) if '--thr' in a else 8   # dB above the noise floor that still counts as pause/breath
thr = max(np.percentile(db, 5) + off, -52)
quiet = db < thr
ends = [(w_['end'], w_['w']) for w_ in ws if w_['w'].rstrip('"\u201d\u2019)')[-1:] in '.!?।']   # sentence ends from the script
holds = [(ws[int(k)]['end'], float(v)) for k, v in (h.split(':') for h in a[a.index('--hold') + 1].split(','))] if '--hold' in a else []
cuts = []; i = 0
while i < nf:
    if not quiet[i]: i += 1; continue
    j = i
    while j < nf and quiet[j]: j += 1
    r0, r1 = i * fr / sr, j * fr / sr; i = j
    if r0 < 0.3 or r1 > nf * fr / sr - 0.05: continue            # never touch the very start or end
    mid = (r0 + r1) / 2
    sent = any(abs(mid - e) < 0.9 for e, _ in ends)
    keep = line if sent else inner
    keep = next((v for e, v in holds if r0 - 0.25 < e < r1 + 0.05), keep)
    if r1 - r0 > keep + 0.04:
        cuts.append((round(r0 + keep / 2, 3), round(r1 - keep / 2, 3)))
keepsegs, t0 = [], 0.0
for c0, c1 in cuts: keepsegs.append((t0, c0)); t0 = c1
keepsegs.append((t0, len(x) / sr))
xf = int(0.010 * sr); out = np.zeros(0, dtype=np.float32)
for i, (s0, s1) in enumerate(keepsegs):
    seg = x[int(s0 * sr):int(s1 * sr)].copy()
    if i > 0 and len(seg) > xf and len(out) > xf:
        r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])
w = wave.open(os.path.join(V, 'vo.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
json.dump({'line': line, 'inner': inner, 'cuts': cuts, 'before': round(len(x) / sr, 2), 'after': round(len(out) / sr, 2)}, open(os.path.join(V, 'tighten_cuts.json'), 'w'), indent=1)
print(f'{len(cuts)} pauses cut, {len(x)/sr:.1f}s -> {len(out)/sr:.1f}s')
