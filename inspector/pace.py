#!/usr/bin/env python3
"""Is the camera lively enough? English channel (user, 27 Dec 2026: "the camera is too slow"; reference: Frozen fruit).
    node tools/qa.mjs camera videos/<slug>  &&  /home/user/venv/bin/python inspector/pace.py videos/<slug>
Calm limits only say how fast is too fast. This says how slow is too slow. Reads out/camera_path.json. Needs numpy. Exit 1 = too slow."""
import json, os, sys
import numpy as np
REF = dict(travel=3.29, turn=12.1, moves=37, still=37)      # videos/frozen-fruit
LIM = dict(travel=3.0, turn=11.5, moves=28, still=40)       # at least, at least, at least, at most. Raised 27 Dec 2026: Duck army (2.8, 11.1, 20, 31%) was "good" and "smooth" but "not fast enough"
V = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__); f = f'{V}/out/camera_path.json'
if os.path.exists(f'{V}/lang.txt') and open(f'{V}/lang.txt').read().strip() == 'hi': sys.exit(print('Hindi film: this rule is for the English channel only') or 0)
if not os.path.exists(f): sys.exit(f'{f} is missing: run tools/qa.mjs camera first')
P = np.array([r[:7] for r in json.load(open(f))], float); t = np.arange(0, P[-1, 0], 1 / 30); k = np.exp(-0.5 * (np.arange(-9, 10) / 3) ** 2); k /= k.sum()
G = np.stack([np.convolve(np.pad(np.interp(t, P[:, 0], P[:, i]), 9, mode='edge'), k, 'valid') for i in range(1, 7)], 1); D = G[:, 3:] / np.linalg.norm(G[:, 3:], axis=1, keepdims=True)
v = np.linalg.norm(np.diff(G[:, :3], axis=0), axis=1) * 30; w = np.degrees(np.arccos(np.clip((D[1:] * D[:-1]).sum(1), -1, 1))) * 30; e = 8 * v + w; on = e > 25; T = len(v) / 30
m = dict(travel=v.mean(), turn=w.mean(), moves=(on[1:] & ~on[:-1]).sum() / T * 60, still=(e < 8).mean() * 100); bad = 0
for key, name in (('travel', 'travel, metres a second'), ('turn', 'turning, degrees a second'), ('moves', 'clear moves a minute'), ('still', 'nearly still, % of the film')):
    ok = m[key] <= LIM[key] if key == 'still' else m[key] >= LIM[key]; bad += not ok; print(f"{'PASS' if ok else 'FAIL'}  {name}: {m[key]:.1f} ({'at most' if key == 'still' else 'at least'} {LIM[key]}; Frozen fruit {REF[key]})")
q, a = [], None
for i, s in enumerate(e < 8):
    if s and a is None: a = i
    if a is not None and (not s or i == len(e) - 1):
        if i - a > 45: q.append(f'{a / 30:.1f}-{i / 30:.1f}')
        a = None
print('slowest stretches (over 1.5 s): ' + (', '.join(q) or 'none')); sys.exit(1 if bad else 0)
