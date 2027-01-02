#!/usr/bin/env python3
"""This film's own sounds as files on film time: the howl (hero), its wind, the roar, the growl of the switch, the servos, the hum of the eyes, hooves running. All code, no recordings.
    /home/user/venv/bin/python videos/robot-wolf/sounds.py   -> out/sfx/*.wav (48 kHz, each as long as the film)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = V + '/out/sfx'; os.makedirs(O, exist_ok=True); D = json.load(open(V + '/sound_data.json')); E = D['EV']; LEN = D['LEN']; SR = 48000; N = int(LEN * SR); R = np.random.default_rng(7)
def sv(name, x, peak=0.89): x = x / (np.abs(x).max() + 1e-9) * peak; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(name)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6), len(x))
def place(parts):
    x = np.zeros(N + SR * 4)
    for t0, y in parts: i = int(t0 * SR); x[i:i + len(y)] += y
    return x[:N]
def room(x, d=1.5, wet=0.35):      # an open field at night: a few far echoes from the houses and the hills, and a soft tail
    n = int(d * SR); t = np.arange(n) / SR; ir = bp(R.standard_normal(n), 250, 3200) * np.exp(-t / 0.38) * (t > 0.03); ir /= np.sqrt((ir ** 2).sum()); m = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m) * wet; y[:len(x)] += x
    for dl, g in ((0.34, .26), (0.62, .16), (0.97, .09)): k = int(dl * SR); y[k:k + len(x)] += g * bp(x, 250, 1800)[:max(0, len(y) - k)]
    return y
def howl(d, keys, rough=.10, metal=.22, seed=1):
    """A wolf through a horn: one voice that climbs, holds and falls, with its own wobble, the overtones of an open throat, a little loudspeaker in it."""
    t = np.arange(int(d * SR)) / SR; f = np.interp(t, [k[0] for k in keys], [k[1] for k in keys]); f = np.convolve(np.pad(f, 2400, 'edge'), np.hanning(4801) / np.hanning(4801).sum(), 'valid'); f = f * (1 + .012 * np.sin(2 * np.pi * 5.3 * t + seed) * np.clip(t / .5, 0, 1) + .004 * np.sin(2 * np.pi * 13 * t)); p = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(len(t))
    for h in range(1, 14):
        q = f * h; a = (1 / h ** .85) * (np.exp(-((q - 620) / 420) ** 2) * 1.3 + np.exp(-((q - 1250) / 420) ** 2) * 1.0 + .45 * np.exp(-((q - 2700) / 600) ** 2) + .10); x += a * np.sin(h * p + .3 * h)
    x += .35 * np.sin(1.5 * p) * np.clip(.5 + .5 * np.sin(2 * np.pi * 2.1 * t), 0, 1) * rough * 4; x = np.tanh(1.5 * x / np.abs(x).max()); x += metal * bp(np.tanh(6 * x), 1400, 4200); x += .05 * bp(R.standard_normal(len(t)), 600, 4500)
    a = np.interp(t, [0, .07, .30, d * .80, d], [0, .45, 1, .85, 0]); return x * a
def roar(d, f0=95, hi=1.0, seed=2):
    t = np.arange(int(d * SR)) / SR; f = f0 * (1 + .9 * np.exp(-t / .10)) * (1 + .06 * np.sin(2 * np.pi * 27 * t)); p = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(h * p + h * h) / h ** .5 for h in range(1, 24)); x = np.tanh(2.2 * x / np.abs(x).max() * (1 + .7 * np.sin(2 * np.pi * 31 * t))); x = bp(x, 160, 2600 * hi) + .55 * bp(R.standard_normal(len(t)), 300, 3600 * hi) * (.6 + .4 * np.sin(2 * np.pi * 33 * t)); return x / np.abs(x).max() * np.interp(t, [0, .015, d * .5, d], [0, 1, .7, 0])
def servo(d, a, b, seed=0): t = np.arange(int(d * SR)) / SR; f = np.interp(t, [0, d * .25, d * .75, d], [a, b, b * .96, a * .8]); p = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(p)) * .5 + np.sin(2 * p) * .5 + .4 * np.sin(3.01 * p); return bp(x, 350, 3800) * np.interp(t, [0, .02, d - .05, d], [0, 1, .8, 0])
h0 = E['howl'] - .14; big = howl(2.15, [[0, 300], [.16, 420], [.42, 640], [.70, 690], [1.30, 665], [1.65, 560], [2.15, 380]]); sub = .5 * howl(1.95, [[0, 250], [.5, 480], [1.2, 505], [1.95, 300]], seed=4)
m = big.copy(); m[:len(sub)] += sub; sv('howl', room(place([(h0, m)]), 1.7, .42)[:N]); sv('howl2', room(place([(E['tried'] - .42, howl(.72, [[0, 340], [.16, 600], [.4, 680], [.72, 470]]))]), 1.0, .2)[:N])
sv('roar', room(place([(E['boo'], roar(.95, 100)), (E['boo'] + .02, .6 * howl(.8, [[0, 500], [.1, 760], [.8, 420]], seed=8))]), 1.0, .22)[:N]); sv('growl', place([(E['sw'] + .02, roar(.75, 62, .7))]))
t = np.arange(N) / SR; K = lambda k: np.interp(t, [q[0] for q in k], [q[1] for q in k]); H = E['howl']; w = bp(R.standard_normal(N), 180, 1700); w /= w.std(); l = bp(R.standard_normal(N), 1800, 8500); l /= l.std(); fl = .6 + .4 * np.sin(2 * np.pi * 9.3 * t) * np.sin(2 * np.pi * 3.1 * t); g = K([[0, 0], [H + .1, 0], [H + .5, 1], [H + 1.3, .95], [H + 2.1, 0], [E['boo'], 0], [E['boo'] + .12, .7], [E['boo'] + .9, 0], [LEN, 0]]); sv('wind', (w * .7 * fl + l * .55 * fl) * g)
S = E['swing']; sv('servo', place([(S - .04, servo(.34, 420, 900)), (S + .44, servo(.42, 900, 460)), (S + 1.0, servo(.36, 480, 760)), (E['sw'] + .02, .6 * servo(.5, 600, 950)), (16.75, .28 * servo(.5, 380, 520)), (74.2, .35 * servo(.7, 380, 560))]))
hum = np.tanh(1.4 * (np.sin(2 * np.pi * 116 * t) + .6 * np.sin(2 * np.pi * 233 * t) + .4 * np.sin(2 * np.pi * 467 * t) + .2 * np.sin(2 * np.pi * 1401 * t))) * K([[0, 0], [E['eyes'] - .05, 0], [E['eyes'], .7], [E['eyes'] + .45, .9], [7.4, .5], [7.7, 0], [E['eye2'] - .12, 0], [E['eye2'], .25], [40.08, .35], [40.2, 1], [42.6, .8], [43.2, .3], [43.4, 0], [LEN, 0]]); sv('hum', hum)
def hoof(f=170): n = int(.09 * SR); q = np.arange(n) / SR; return (np.sin(2 * np.pi * f * q * (1 - q * 2)) * np.exp(-q / .018) + .6 * bp(R.standard_normal(n), 300, 2200) * np.exp(-q / .010))
L = [];
for a, b, n, v in ((44.5, 46.9, 26, 1), (45.3, 47.0, 20, .9), (48.0, 49.4, 14, .5), (53.3, 54.5, 16, .35)): L += [(a + (b - a) * ((i + .5 * R.random()) / n), v * (.6 + .4 * R.random()) * hoof(150 + 60 * R.random())) for i in range(n)]
sv('run', place(L))
def shot(): n = int(.9 * SR); q = np.arange(n) / SR; z = R.standard_normal(n); return np.tanh(3 * (bp(z, 500, 7000) * np.exp(-q / .012) * 1.6 + bp(z, 120, 900) * np.exp(-q / .07) * 1.5 + .5 * np.sin(2 * np.pi * (150 * q - 60 * q * q)) * np.exp(-q / .09)))
sv('shots', room(place([(E['gun'] + .03, shot()), (E['gun'] + .49, .85 * shot())]), 1.2, .3)[:N])
