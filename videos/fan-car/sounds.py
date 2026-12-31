#!/usr/bin/env python3
"""Makes this film's own long sounds as files, on film time: the twelve-cylinder engine, the fan's howl, its wind, the slow cars, the vacuum cleaner. All code, no recordings.
    /home/user/venv/bin/python videos/fan-car/sounds.py   -> out/sfx/*.wav (48 kHz, each as long as the film)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = V + '/out/sfx'; os.makedirs(O, exist_ok=True); D = json.load(open(V + '/sound_data.json')); E = D['EV']; LEN = D['LEN']; SR = 48000; N = int(LEN * SR); t = np.arange(N) / SR; R = np.random.default_rng(7)
K = lambda keys: np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
def sv(name, x, peak=0.89): x = x / (np.abs(x).max() + 1e-9) * peak; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(name)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6); return np.fft.irfft(X * g, len(x))
def phase(f): return 2 * np.pi * np.cumsum(f) / SR
def sm(x, ms): n = int(ms * SR / 1000); k = np.ones(n) / n; return np.convolve(x, k, 'same')
near = lambda d, r=2.6: np.minimum(1.0, (r / np.maximum(d, 0.5))) ** 1.15
fan_d = np.interp(t, [q[0] for q in D['fan']], [q[1] for q in D['fan']]); T = np.array([q[0] for q in D['fan']]); dist = lambda k: np.interp(t, T, D[k][:len(T)])
def v12(rpm, vol, bright, seed):
    """rpm (thousands), loudness and brightness over time: firing order of twelve cylinders with uneven pulses, driven hard, through two pipes."""
    f = rpm * 1000 / 60 * 6 * (1 + 0.004 * np.sin(2 * np.pi * 7.3 * t + seed)); p = phase(f); x = np.zeros(N)
    for h, a in ((0.5, .55), (1, 1), (1.5, .4), (2, .75), (2.5, .22), (3, .5), (4, .36), (5, .24), (6, .16), (7, .1)): x += a * np.sin(h * p + h * h * 1.7) * np.where(h * f < 9000, 1, 0) * (bright if h > 2 else 1)
    x = np.tanh(1.9 * x * (1 + 0.25 * np.sin(p / 6)) ) + 0.22 * bp(R.standard_normal(N), 700, 4200) * (0.5 + 0.5 * np.sin(p / 2)) * bright; return x * vol
dop = lambda d, k=0.055: 1 - np.clip(sm(np.gradient(d) * SR, 120) / 340 * 1.0, -k, k)      # pitch falls as it goes away
# ---- the fan car's engine
e = E; rpm = K([[0, 0.01], [e['rev'] - 0.12, 1.2], [e['rev'] - 0.02, 3], [e['rev'] + 0.32, 10.8], [e['rev'] + 0.55, 7.5], [e['rev'] + 0.85, 11.4], [e['squat'] + 0.1, 11.6], [e['cut'] - 0.35, 9.5], [e['cut'], 6], [e['cut'] + 0.5, 1.2], [e['cut'] + 0.55, 1.2], [28, 2.2], [33, 2.2], [33.8, 9.6], [35.2, 10.4], [36.3, 11.0], [36.7, 11.9], [37.9, 12.2], [39.4, 12.4], [45.2, 6.2], [46.6, 6.6], [e['gas'] - 0.02, 6.6], [e['gas'] + 0.12, 8.4], [e['gas'] + 0.75, 11.6], [49.0, 10.4], [e['stick'], 11.2], [51.6, 12.1], [54.0, 9.8], [55.5, 11.9], [56.3, 10.6], [56.6, 8.0], [57.1, 10.0], [57.5, 3.0], [58.4, 1.6], [59, 1.5], [LEN, 1.5]])
vol = K([[0, 0], [e['rev'] - 0.12, 0], [e['rev'], .6], [e['rev'] + 0.3, 1], [e['rev'] + 0.95, 1], [e['cut'] - 0.2, .6], [e['cut'] + 0.5, .02], [e['cut'] + 0.6, 0], [27.9, 0], [28.6, .16], [33.0, .16], [33.6, .5], [36, .9], [36.6, 1], [37.6, 1], [40.6, .5], [41, 0], [44.9, 0], [45.6, .5], [e['gas'], .62], [e['gas'] + 0.3, 1], [51.8, 1], [52.6, .5], [53.6, .06], [54.4, .25], [55.0, .9], [56.4, .8], [57.4, .5], [58.2, .05], [58.6, 0], [LEN, 0]])
d = fan_d.copy(); d[(t > 37.7) & (t < 41)] = np.interp(t[(t > 37.7) & (t < 41)], [37.7, 41], [4, 60]); eng = v12(rpm * dop(d), vol * near(d, 4.2), K([[0, .8], [45, .8], [47.5, 1.2], [60, .9]]), 1); eng = bp(eng, 90, 9000); sv('revs', eng * (t < 13)); sv('engine', eng * (t >= 13))
# ---- the crimson car, the broken car, the slow ones
L = dist('lead'); sv('leader', bp(v12(K([[0, 9], [33.5, 9.4], [35.2, 10.4], [35.5, 11.8], [36.2, 6], [37.5, 5], [39, 7.5], [LEN, 7]]) * dop(L), K([[0, 0], [33.4, 0], [34, .8], [35.4, 1], [36.4, .5], [38, .2], [39.5, 0], [LEN, 0]]) * near(L, 6), np.full(N, .7), 3), 90, 7000))
o = dist('oil'); mis = (np.sin(2 * np.pi * 5.1 * t) + 0.8 * np.sin(2 * np.pi * 8.3 * t + 1) > 0.1).astype(float); sv('broken', bp(v12(K([[0, 4], [39.8, 4.8], [42, 3.6], [44, 4.4], [LEN, 4]]) * (1 + .03 * np.sin(2 * np.pi * 3 * t)), (0.25 + 0.75 * sm(mis, 14)) * K([[0, 0], [40.5, 0], [40.9, .9], [43.4, .9], [44.6, .25], [46, 0], [LEN, 0]]) * near(o, 6), np.full(N, .5), 5), 80, 5000))
s = dist('slow'); sv('slow', bp(v12(3.1 + 0.5 * np.sin(2 * np.pi * .7 * t) + 0.3 * np.sin(2 * np.pi * 1.9 * t), K([[0, 0], [42.4, 0], [43, .8], [46, .7], [49, .4], [51, .5], [52, 0], [LEN, 0]]) * near(s, 5), np.full(N, .4), 9), 80, 4000))
# ---- the fan: seven blades, a whine that rises with them, and the air they throw
sp = K([[0, 0], [e['spin'] - 0.02, 0], [e['spin'] + 0.5, .82], [e['drop'], .9], [e['rev'] + 0.4, 1], [e['cut'], .95], [e['cut'] + 1.05, .05], [e['cut'] + 1.2, 0], [28, 0], [28.6, .22], [33, .22], [34, .9], [37, 1], [41, 1], [45, .7], [e['gas'], .74], [e['gas'] + 0.9, 1.0], [e['scream'] + 0.5, 1.12], [51.6, 1.08], [54, .9], [55.5, 1], [57.4, .7], [60, .62], [62, .5], [62.8, 0], [LEN, 0]]); g = K([[0, 0], [e['spin'], .0], [e['spin'] + 0.25, .85], [5, .42], [6.2, .5], [6.6, .8], [7.7, .7], [8.6, .75], [e['cut'], .7], [e['cut'] + 1.0, .1], [e['cut'] + 1.2, 0], [28, 0], [28.8, .3], [33.2, .3], [33.8, .6], [36.5, .9], [37.2, 1], [38.3, .9], [40.6, .3], [41.2, 0], [45, 0], [45.8, .4], [e['gas'], .5], [e['gas'] + 0.45, 1], [e['scream'] + 0.1, 1], [e['air'], .85], [51.0, .8], [52.2, .4], [53.5, 0], [54.4, .1], [55.2, .8], [56.4, .7], [57.4, .5], [58, .35], [61, .3], [62.6, .04], [62.9, 0], [LEN, 0]])
fb = 700 * sp * dop(d, .07); p = phase(np.maximum(fb, 1)); x = sum(a * np.sin(h * p + h) for h, a in ((1, 1), (2, .62), (3, .4), (4, .2), (.5, .35))); x = np.tanh(1.3 * x) * (0.75 + 0.25 * np.sin(phase(np.maximum(sp, .01) * 23)))
air = bp(R.standard_normal(N), 350, 2600) * 1.5 + bp(R.standard_normal(N), 2600, 7000) * .5; sv('fan', (x * .72 + air / air.std() * .34 * np.minimum(1, sp * 1.2)) * g * near(d, 3.8))
# ---- wind on its own: the passing car, the rug, the air under the car
w = bp(R.standard_normal(N), 160, 1500); w /= w.std(); h = bp(R.standard_normal(N), 1500, 8000); h /= h.std(); gust = 0.7 + 0.3 * np.sin(2 * np.pi * 6.1 * t) * np.sin(2 * np.pi * 2.3 * t)
sv('wind', (w * gust * K([[0, 0], [36.6, 0], [37.3, .9], [37.8, 1], [39.0, .8], [40.0, .4], [40.8, 0], [LEN, 0]]) + h * K([[0, 0], [6.2, 0], [6.5, .5], [7.5, .35], [7.9, 0], [e['air'] - 0.2, 0], [e['air'] + 0.2, .75], [50.3, .85], [51.0, .4], [51.6, 0], [LEN, 0]]) + 0.5 * h * K([[0, 0], [37, 0], [37.5, .7], [38.2, .2], [38.6, 0], [LEN, 0]])) * .3)
# ---- the vacuum cleaner: the same fan, small and tired
va = K([[0, 0], [70.6, 0], [71.0, .7], [71.9, 1], [LEN - 0.75, 1], [LEN - 0.2, 0], [LEN, 0]]); fv = 330 * (1 + .025 * np.sin((t - 71.5) * 4.4 + .6)); pv = phase(fv); sv('vacuum', (np.tanh(sum(a * np.sin(hh * pv) for hh, a in ((1, 1), (2, .5), (3, .35), (5, .15)))) * .5 + bp(R.standard_normal(N), 500, 4500) * 1.1) * va)
