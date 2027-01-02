#!/usr/bin/env python3
"""This film's own long sounds as files on film time: the rush in the pipe, every footfall, the spool, the swab, the steel rain, the ring's hum, the prairie. All code, no recordings.
    node sound_data.mjs && /home/user/venv/bin/python videos/lab-ferret/sounds.py   -> out/sfx/*.wav"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = V + '/out/sfx'; os.makedirs(O, exist_ok=True); D = json.load(open(V + '/sound_data.json')); e = D['EV']; LEN = D['LEN']; SR = 48000; N = int(LEN * SR); t = np.arange(N) / SR; R = np.random.default_rng(11)
K = lambda keys: np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
def sv(name, x, peak=0.89): x = x[:N]; x = x / (np.abs(x).max() + 1e-9) * peak; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(name)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6), len(x))
def res(x, f0, q): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (q * (f / f0 - f0 / np.maximum(f, 1))) ** 2), len(x))
def put(out, at, x, g=1.0): i = int(at * SR); n = min(len(x), len(out) - i); out[i:i + n] += g * x[:n] if n > 0 else 0
def sm(x, ms): n = int(ms * SR / 1000); c = np.cumsum(np.concatenate([np.zeros(n), x])); return (c[n:] - c[:-n]) / n
unit = lambda x: x / (x.std() + 1e-9)
def tube(x, wet=0.5, d=0.0094):            # a steel pipe round a sound: short echoes that go dull
    y = x.copy(); z = x
    for k in range(1, 9): z = bp(z, 200, 5200 - 380 * k); q = int(d * k * (1 + .07 * k) * SR); y[q:] += wet * 0.8 ** k * z[:-q]
    return y
L = np.array(D['lens']); v = np.interp(t, L[:, 0], L[:, 1]); inp = sm(np.interp(t, L[:, 0], L[:, 2]), 110); x0 = np.interp(t, L[:, 0], L[:, 3])
# ---- 1. the rush: air squeezed through a foot of steel, a beat at every weld ring (1.3 m apart), brighter with speed
n = R.standard_normal(N); sp = np.clip(v / 9, 0, 1.5); air = unit(res(n, 430, 3)) + .9 * unit(res(n, 860, 4)) + .7 * unit(res(n, 1500, 3)) + .5 * unit(bp(n, 1800, 7000)); weld = 0.55 + 0.45 * np.exp(-((((x0 / 1.3) % 1) - .5) / .17) ** 2)
fade = K([[0, 0], [2.2, .25], [3, .7], [4.2, .85], [4.34, 1.25], [4.56, 1.25], [4.68, 0], [46.98, 0], [47.06, .3], [47.5, 1.0], [48.08, 1.1], [48.12, 1.0], [48.44, .5], [48.9, 0], [57.0, 0], [57.1, .5], [57.9, .95], [58.0, 1.25], [58.2, 1.3], [58.34, .35], [59.0, 0], [LEN, 0]])
sv('pipe', tube(air * weld * (0.45 + .55 * np.clip(sp, 0, 1)) * (0.35 + .65 * np.maximum(inp, (t > 48) & (t < 49) )) * fade, .5))
# ---- 2. the footfalls: claws and pads on steel, soft on wood
P = np.zeros(N)
for T, what, g, i in D['steps']:
    d = np.arange(int(.14 * SR)) / SR; k = R.uniform(.9, 1.12)
    if what == 'steel': x = (np.sin(2 * np.pi * 1430 * k * d) + .6 * np.sin(2 * np.pi * 2710 * k * d) + .35 * np.sin(2 * np.pi * 4150 * k * d)) * np.exp(-d / .020) + 1.0 * bp(R.standard_normal(len(d)), 1500, 8000) * np.exp(-d / .004) + .8 * np.sin(2 * np.pi * 390 * k * d) * np.exp(-d / .03)
    else: x = .8 * bp(R.standard_normal(len(d)), 400, 3800) * np.exp(-d / .010) + .9 * np.sin(2 * np.pi * 300 * k * d * (1 - d)) * np.exp(-d / .022)
    put(P, T, x, g * (R.uniform(.7, 1)) * (.9 if what == 'steel' else .6))
sv('paws', np.tanh(1.3 * tube(P * 1.0, .28)))
# ---- 3. the spool: a wooden drum on an axle: a hum that climbs, a tick at every turn, and from one moment to the next nothing
w = e['whoosh']; s = e['stop']; f = K([[0, 20], [w, 24], [w + .5, 120], [48.2, 215], [49.4, 250], [s, 262], [LEN, 262]]); p = 2 * np.pi * np.cumsum(f) / SR; g = K([[0, 0], [w - .02, 0], [w + .15, .35], [47.9, .55], [48.1, 1], [48.44, 1], [48.6, .62], [50.0, .66], [50.10, .95], [50.20, .95], [50.25, .42], [50.37, .42], [s - .03, .8], [s, 0], [LEN, 0]])
x = np.tanh(1.5 * (np.sin(p) + .6 * np.sin(2 * p + .4) + .5 * np.sin(3 * p) + .35 * np.sin(5 * p) + .2 * np.sin(8 * p))) * .6; turn = (p / (2 * np.pi) / 9) % 1; tick = np.exp(-turn / .05) * unit(bp(R.standard_normal(N), 1200, 6000)); zip_ = unit(bp(R.standard_normal(N), 2200, 8000)) * (0.5 + .5 * np.sin(p / 3)); sv('spool', (x + .42 * tick + .22 * zip_) * g * (1 + .2 * np.sin(2 * np.pi * 9 * t)))
# ---- 4. the swab: wet cloth dragged through steel, and its burst into the light
n = R.standard_normal(N); drag = (unit(res(n, 620, 2)) + .7 * unit(bp(n, 900, 5000))) * (0.6 + .4 * np.sin(2 * np.pi * 13 * t) * np.sin(2 * np.pi * 5.3 * t)); sq = np.sin(2 * np.pi * np.cumsum(880 + 260 * np.sin(2 * np.pi * 6.1 * t)) / SR) * np.clip(np.sin(2 * np.pi * 3.1 * t), 0, 1) ** 3
sv('swab', tube((drag + .35 * sq) * K([[0, 0], [57.0, 0], [57.15, .5], [57.9, .7], [58.0, 1], [58.2, 1], [58.27, 0], [LEN, 0]]), .4))
B = np.zeros(N); b = e['burst']; d = np.arange(int(1.6 * SR)) / SR; puff = unit(bp(R.standard_normal(len(d)), 160, 2600)) * np.minimum(1, d / .006) * (np.exp(-d / .09) + .22 * np.exp(-d / .5)); pop = np.sin(2 * np.pi * (210 * d - 160 * d ** 2 * (d < .5))) * np.exp(-d / .07) * 2.2; clap = unit(bp(R.standard_normal(len(d)), 1200, 7500)) * np.exp(-d / .02) * 1.1; put(B, b - .005, puff + pop + clap); sv('burst', np.tanh(.55 * B))
# ---- 5. steel rain into a tin tray: single chips, each with its own note
C = np.zeros(N)
def chip(at, g): d = np.arange(int(.32 * SR)) / SR; a = R.uniform(2300, 6400); put(C, at, (np.sin(2 * np.pi * a * d) + .6 * np.sin(2 * np.pi * a * 1.53 * d) + .3 * np.sin(2 * np.pi * a * 2.3 * d)) * np.exp(-d / R.uniform(.02, .09)) + .5 * np.sin(2 * np.pi * R.uniform(700, 1150) * d) * np.exp(-d / .03), g)
for k in range(120): u = R.beta(1.5, 2.2); chip(b + .25 + 1.5 * u, R.uniform(.25, 1))
for k in range(16): chip(59.62 + .03 * k * R.uniform(.5, 1.3), R.uniform(.35, .95))
sv('steel', np.tanh(C * .8))
# ---- 6. rooms: a big magnet's hum, the black hole's breath, the wind on the prairie
hum = sum(a * np.sin(2 * np.pi * 60 * h * t + h) for h, a in ((2, 1), (3, .5), (4, .6), (6, .4), (8, .22), (10, .15))) * (1 + .1 * np.sin(2 * np.pi * .7 * t)); sv('hum', hum * K([[0, 0], [5.0, 0], [6.3, .5], [7.2, .2], [7.8, 0], [17.4, 0], [17.72, .5], [18.1, 1], [20.4, .8], [21.9, .6], [22.4, 0], [LEN, 0]]))
n = R.standard_normal(N); sv('hole', (unit(res(n, 205, 9)) + .55 * unit(res(n, 412, 10)) + .2 * unit(bp(n, 500, 1500))) * (.8 + .2 * np.sin(2 * np.pi * .6 * t)) * K([[0, 0], [34.3, 0], [35.3, .9], [36.1, 1], [36.7, .2], [37.3, .25], [37.9, .8], [38.3, .6], [38.9, 0], [LEN, 0]]))
n = R.standard_normal(N); gust = .65 + .35 * np.sin(2 * np.pi * .43 * t) * np.sin(2 * np.pi * .9 * t + 1); sv('prairie', (unit(res(n, 520, 1.4)) + .5 * unit(bp(n, 1800, 6000))) * gust * K([[0, 0], [36.1, 0], [36.8, .6], [37.5, 0], [41.6, 0], [42.1, .9], [43.4, 1], [44.4, .2], [44.9, 0], [73.5, 0], [74.2, .7], [LEN, .15]]))
n = R.standard_normal(N); cr = K([[0, 0], [5.9, 0], [6.4, .8], [7.2, .6], [7.7, 0], [LEN, 0]]); sv('crane', (np.sin(2 * np.pi * np.cumsum(118 + 10 * np.sin(2 * np.pi * .5 * t)) / SR * 2) * .6 + .6 * np.sign(np.sin(2 * np.pi * 27 * t)) * bp(n, 900, 3000) + .3 * np.sin(2 * np.pi * 708 * t)) * cr)
