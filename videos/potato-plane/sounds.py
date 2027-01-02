#!/usr/bin/env python3
"""This film's own long sounds as files on film time: the Wi-Fi ring, the sacks on the slide, the cabin's air, the crunch. All code, no recordings.
    /home/user/venv/bin/python videos/potato-plane/sounds.py   -> out/sfx/*.wav (48 kHz, each as long as the film)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = V + '/out/sfx'; os.makedirs(O, exist_ok=True); D = json.load(open(V + '/sound_data.json')); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; LEN = D['LEN']; SR = 48000; N = int(LEN * SR); t = np.arange(N) / SR; R = np.random.default_rng(11)
W = lambda i, d=0.0: w[i]['start'] + d; E = lambda i, d=0.0: w[i]['end'] + d; K = lambda keys: np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
def sv(name, x, peak=0.89): x = x / (np.abs(x).max() + 1e-9) * peak; f = wave.open(f'{O}/{name}.wav', 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes()); f.close(); print(name)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6), len(x))
ph = lambda f: 2 * np.pi * np.cumsum(f) / SR
air = R.standard_normal(N)
# ---- 1: the ring of Wi-Fi: glass notes beating against each other, air round it; loudest over the lens in the breath after "cabin"
q = E(54); vol = K([[W(50), 0], [W(50, .06), .55], [W(51), .42], [W(54), .5], [q - .02, .62], [q + .08, 1], [q + .30, 1], [W(55, .05), .45], [W(57), .3], [W(57, .25), .0], [LEN, 0]])
f0 = K([[0, 300], [W(50), 300], [W(51), 330], [q, 392], [q + .2, 440], [W(57), 330], [W(57, .25), 180], [LEN, 180]]); p = ph(f0); tone = sum(a * np.sin(h * p + k) for k, (h, a) in enumerate(((1, .8), (1.008, .7), (2.0, .5), (2.99, .42), (4.02, .22), (5.4, .12)))); tone *= 0.75 + 0.25 * np.sin(2 * np.pi * 11 * t)
sv('ring', vol * (tone + 1.1 * bp(air, 900, 5200) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * t))))
# ---- small pings of the box whenever a ring leaves it, and wobbling rings through the curtain
x = np.zeros(N)
def ping(at, f, a, dur=.7, bend=0.0, wob=0.0):
    i = int(at * SR); n = min(int(dur * SR), N - i)
    if n > 0 and i >= 0: u = np.arange(n) / SR; x[i:i + n] += a * np.exp(-u * 6) * np.minimum(1, u * 300) * (np.sin(2 * np.pi * (f * u + bend * u * u + wob * np.sin(2 * np.pi * 9 * u) / 9)) + .4 * np.sin(4.02 * np.pi * f * u))
for k in range(3): ping(5.0 + .6 * k, 880, .35)
for k in range(5): ping(W(60, .25 + .85 * k), 880, .22)
for k in range(9): ping(W(127, -.45 + .26 * k), (660, 590, 700, 560)[k % 4], .4, wob=26)
for k in range(5): ping(W(172, .02 + .42 * k), 784, .45); ping(W(172, .57 + .42 * k), 1175, .4)
sv('pings', x)
# ---- 3: sacks down the slide: a rumbling hiss for each, loudest in the breath after "food bank"
x = np.zeros(N); t0 = W(210) + .10; b = bp(R.standard_normal(N), 180, 1500); c = bp(R.standard_normal(N), 1500, 5000)
for k in range(8):
    a = t0 + k * .40 + .34; u = (t - a) / 1.05; e = np.where((u > 0) & (u < 1), np.clip(u, 0, 1) ** .7 * (1 - np.clip(u, 0, 1) ** 9), 0); x += e * (b * (1 + .5 * np.sin(2 * np.pi * 23 * t)) + .55 * c) * (1.0 if abs(a + .6 - E(218, .15)) < .5 else .62)
sv('slide', x * K([[0, 0], [W(210), 0], [W(211), .35], [W(213), .6], [W(216), .7], [E(218), 1.0], [W(219), 1.0], [W(219, .35), .5], [W(221, .2), .08], [W(223), 0], [LEN, 0]]))
# ---- the cabin's air: a soft fan, outside almost nothing
inn = K([[0, 0], [4.5, 0], [5.4, 1], [W(212), 1], [W(213), .2], [W(219), .2], [W(221, .2), 1], [D['END'] + .6, 1], [D['END'] + 1, 0], [LEN, 0]]); sv('cabin', inn * (bp(R.standard_normal(N), 120, 900) + .25 * np.sin(ph(np.full(N, 118.0)))))
# ---- the last crunch: a potato chip, twelve sharp cracks close together
x = np.zeros(N); at = D['END'] + .46
for base, g in ((at, 1.0), (at + .24, .6), (at + .46, .42)):
    for k in range(13):
        i = int((base + .009 * k + .006 * R.random()) * SR); n = int((.006 + .018 * R.random()) * SR); n = min(n, N - i); x[i:i + n] += g * (.5 + .5 * R.random()) * R.standard_normal(n) * np.exp(-np.arange(n) / (n * .22))
sv('crunch', bp(x, 700, 9000))
# ---- the sneeze: breath in, in, and the burst, loudest after the word
x = np.zeros(N); s = W(117) + .29; e1 = K([[s - .95, 0], [s - .6, .35], [s - .52, .05], [s - .12, .6], [s - .03, 0], [LEN, 0]]); x += e1 * bp(R.standard_normal(N), 900, 3600) * .5
bu = K([[0, 0], [s - .005, 0], [s + .012, .7], [s + .12, .75], [s + .20, 1], [s + .42, .8], [s + .75, 0], [LEN, 0]]); fv = K([[0, 330], [s, 330], [s + .15, 300], [s + .7, 150], [LEN, 150]]); pv = ph(fv * (1 + .03 * np.sin(2 * np.pi * 31 * t))); voice = np.tanh(2.2 * (np.sin(pv) + .6 * np.sin(2 * pv) + .5 * np.sin(3 * pv) + .35 * np.sin(4 * pv + 1) + .2 * np.sin(6 * pv))); x += bu * (1.0 * voice + 1.25 * bp(R.standard_normal(N), 1400, 7500)); sv('sneeze', x)
