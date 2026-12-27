#!/usr/bin/env python3
"""Makes out/sfx/*.wav in code (no recordings): the bolt's crack, rolling thunder, the machine's hum, crackling sparks, the alarm bell (free and muffled), the snore, the ring of the switch.
    python videos/lightning-mushrooms/sounds.py"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(11); D = json.load(open(f'{V}/sound_data.json')); EV = D['EV']
T = lambda d: np.arange(int(d * SR)) / SR; N = lambda d: R.standard_normal(int(d * SR))
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) ** .5 / (1 + (f / hi) ** 6) ** .5; return np.fft.irfft(X, len(x))
def save(n, x, pk=0.85):
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * pk; w = wave.open(f'{O}/{n}.wav', 'wb'); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close(); print(f'{n}: {x.shape[1] / SR:.2f} s')
nz = lambda x: x / (np.abs(x).max() + 1e-9)
def wander(d, rate): n = int(d * rate) + 3; return np.clip(np.interp(np.arange(int(d * SR)) / SR * rate, np.arange(n), R.random(n)), 0, 1)
def crack(d, seed, body=1.0):
    """A close strike: a tearing burst of dozens of snaps, a hard slap, then the air closing."""
    global R; R = np.random.default_rng(seed); t = T(d); x = np.zeros(len(t))
    for i in range(46):                                              # tearing
        a = R.random() ** 1.6 * 0.10; k = int(a * SR); m = int(0.006 * SR); s = R.standard_normal(m) * np.exp(-np.arange(m) / (0.0009 * SR)); x[k:k + m] += s * (1.0 - 5 * a) * (0.5 + R.random())
    slap = band(N(d), 500, 9000) * np.exp(-np.maximum(0, t - 0.012) / 0.045) * (t > 0.012); mid = band(N(d), 180, 1600) * np.exp(-np.maximum(0, t - 0.015) / 0.16) * (t > 0.015); low = band(N(d), 60, 260) * np.exp(-np.maximum(0, t - 0.03) / 0.35) * (t > 0.03); fizz = band(N(d), 2500, 11000) * np.exp(-t / 0.22) * (wander(d, 60) > 0.72)
    return nz(nz(x) * 0.8 + nz(slap) * 1.0 + nz(mid) * 0.95 * body + nz(low) * 0.75 * body + nz(fizz) * 0.22)
def thunder(d, seed, near=0.5):
    """Rolling thunder with enough body above 180 Hz for a phone."""
    global R; R = np.random.default_rng(seed); t = T(d); e = np.zeros(len(t))
    for i in range(7): c = d * (0.05 + 0.62 * R.random() ** 1.3); e += (0.4 + R.random()) * np.exp(-np.maximum(0, t - c) / (0.25 + 0.4 * R.random())) / (1 + np.exp(-(t - c) * 40))
    e *= np.exp(-t / (d * 0.45)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.5); return nz(nz(band(N(d), 40, 220)) * e * 0.8 + nz(band(N(d), 160, 900)) * e * (0.7 + 0.3 * wander(d, 11)) + near * nz(band(N(d), 700, 3500)) * e ** 2 * 0.4)
save('crack_big', crack(1.6, 3, 1.2), 0.92); [save(f'crack{i}', crack(1.1, 20 + i, 0.9)) for i in range(4)]; save('thunder_roll', thunder(4.2, 5, 0.8)); save('thunder_far', thunder(3.6, 8, 0.15)); save('thunder_far2', thunder(3.0, 9, 0.15))
# after the big crack: its own thunder rolling away
save('aftermath', thunder(2.6, 14, 0.6))
def hum(d, f0, f1): t = T(d); f = np.interp(t, [0, d], [f0, f1]); p = 2 * np.pi * np.cumsum(f) / SR; return nz(sum(a * np.sin(k * p) for k, a in ((1, .5), (2, 1), (3, .8), (4, .5), (6, .35), (8, .2))) * (0.85 + 0.15 * np.sin(2 * np.pi * 7 * t)) + 0.25 * band(N(d), 1200, 5000) * (0.5 + 0.5 * np.sin(p * 2)))
save('hum_up', hum(3.2, 60, 128) * np.minimum(1, T(3.2) / 2.4) ** 1.5); save('hum', hum(5.0, 100, 100))
# the same hum an octave and more up, so that a phone can play it: it swells while the coils fill the picture and is gone before "and crack"
def hum_mid(d): t = T(d); f = np.interp(t, [0, d], [104, 126]); p = 2 * np.pi * np.cumsum(f) / SR; return nz(sum(a * np.sin(k * p + k) for k, a in ((2, .8), (3, 1), (4, .9), (5, .5), (6, .6), (8, .35), (10, .2))) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t))) * np.minimum(1, t / 0.35) * np.minimum(1, np.maximum(0, d - t) / 0.35)
save('hum_mid', hum_mid(1.9))
def sparks(d, rate, seed):
    global R; R = np.random.default_rng(seed); x = np.zeros(int(d * SR) + 4000); n = int(d * rate)
    for i in range(n): k = int(R.random() * d * SR); m = int((0.002 + 0.006 * R.random()) * SR); x[k:k + m] += R.standard_normal(m) * np.exp(-np.arange(m) / (m * 0.25)) * R.random() ** 1.5
    return nz(band(x[:int(d * SR)], 900, 12000) + 0.12 * band(N(d), 2500, 9000)[:int(d * SR)] * wander(d, 25) ** 2)
save('sparks', sparks(8.0, 42, 31)); save('sparks_fast', sparks(2.0, 170, 32))
def bell(d, seed=1):
    """A two-bell alarm clock: a hammer between two bright bells, 22 strokes a second."""
    t = T(d); x = np.zeros(len(t) + SR); g = T(0.35)
    for i in range(int(d * 22)): k = int(i / 22 * SR); f = 2050 if i % 2 else 2380; s = sum(a * np.sin(2 * np.pi * f * m * g + i) * np.exp(-g / td) for m, a, td in ((1, 1, .12), (1.504, .7, .08), (2.31, .5, .05), (3.17, .35, .03), (0.51, .3, .1))); x[k:k + len(g)] += s; x[k:k + 240] += R.standard_normal(240) * 0.5 * np.exp(-np.arange(240) / 40)
    x = x[:len(t)]; return nz(x * np.minimum(1, (d - t) / 0.05))
b = bell(3.4); save('alarm', b); save('alarm_muffled', band(b, 200, 1500) + 0.35 * band(N(3.4), 200, 1200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * T(3.4)))) * 0.15)
def snore(): d = 0.75; t = T(d); f = 78 + 20 * t; p = 2 * np.pi * np.cumsum(f) / SR; return nz(band((np.maximum(0, np.sin(p)) ** 6) * (0.6 + 0.4 * R.random(len(t))) + 0.15 * N(d), 120, 1800) * np.sin(np.pi * t / d) ** 0.7)
save('snore', snore())
def glassy(): d = 1.3; t = T(d); return nz(sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - s) / .35) * (t > s) for f, s in ((1320, 0), (1760, .09), (2350, .18), (2960, .27), (3520, .36))) + 0.12 * band(N(d), 4000, 12000) * np.exp(-t / .3))
save('glassy', glassy())
def popcorn(ts, d):
    x = np.zeros(int(d * SR) + SR)
    for a in ts: g = T(0.09); f = 320 + 380 * R.random(); s = np.sin(2 * np.pi * (f * g + 2600 * g * g)) * np.exp(-g / .022) + 0.5 * band(N(.09), 1200, 7000) * np.exp(-g / .008); k = int(a * SR); x[k:k + len(g)] += s * (0.5 + 0.5 * R.random())
    return nz(x[:int(d * SR)])
save('burst', popcorn(np.sort(R.random(74) ** 0.8 * 1.9), 2.3)); save('row8', popcorn([0.05 * 0.7 * (14 - i) + 0.05 * j for i in (13, 11, 10, 9, 7, 5, 0) for j in range(3)] + [0.02, .3], 1.0)); save('row15', popcorn([0.072 * (14 - i) + 0.05 * j for i in range(15) for j in range(3)], 1.6))
def tumble(): d = 1.3; return nz(popcorn(np.sort(R.random(60)) * 0.9, d) * 0.4 + nz(band(N(d), 120, 900)) * np.exp(-((T(d) - .4) / .3) ** 2))
save('tumble', tumble())
