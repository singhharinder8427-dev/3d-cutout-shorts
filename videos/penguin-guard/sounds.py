#!/usr/bin/env python3
"""Makes out/sfx/*.wav from CC0 recordings (sfx_sources.md; put them in <folder> as <freesound id>.wav), from sound_data.json and from code.
    python3 videos/penguin-guard/sounds.py <folder>"""
import json, os, subprocess, sys, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(7); D = json.load(open(f'{V}/sound_data.json')); LEN = D['LEN']
def load(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{i}.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def save(n, x, pk=0.8):
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * pk; w = wave.open(f'{O}/{n}.wav', 'wb'); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close(); print(f'{n}: {x.shape[1] / SR:.2f} s, rms {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):.1f} dB')
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) ** 0.5 / (1 + (f / hi) ** 6) ** 0.5; return np.fft.irfft(X, len(x))
def fade(x, a=0.004, b=0.03): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def cut(x, a, b, fi=0.006, fo=0.06): return fade(x[int(a * SR):int(b * SR)], fi, fo)
def pitch(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
def even(x, w=0.5):                                                 # a bed with its peaks evened out
    h = SR // 20; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); k = max(1, int(w * 20)); r = np.convolve(np.pad(r, k, 'edge'), np.ones(2 * k + 1) / (2 * k + 1), 'valid'); return x[:n * h] / np.interp(np.arange(n * h), (np.arange(n) + .5) * h, r + 1e-5)
def stereo(x, lag): y = np.roll(x, int(lag * SR)); return np.stack([x + 0.45 * y, 0.45 * x + y])
norm = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9)
# ---- the bark: a big dog, close (a low body under it), and the echo off the water
big = band(load('332173'), 90, 9000); one = band(load('277058'), 90, 9000); far = band(load('180052'), 100, 5000)
def echo(x, d=1.2): y = np.concatenate([x, np.zeros(int(d * SR))]); z = y.copy(); [z.__setitem__(slice(int(t * SR), None), z[int(t * SR):] + g * band(y, 200, hi)[:len(y) - int(t * SR)]) for t, g, hi in ((0.19, 0.16, 2600), (0.37, 0.10, 1900), (0.61, 0.06, 1400))]; return z
b1 = pitch(cut(big, 0.40, 0.74, 0.004, 0.08), 0.86); b2 = pitch(cut(big, 4.26, 4.48, 0.004, 0.07), 0.86); save('bark', np.tanh(1.6 * echo(b1 / np.abs(b1).max()))); save('bark2', np.tanh(1.5 * echo(b2 / np.abs(b2).max()))); save('bark_one', echo(pitch(one, 0.84)))
pant = band(load('221496'), 250, 9000); save('pant', even(cut(pant, 0.2, 4.4), 0.8) * 0.2)
# ---- hens
h1 = band(load('155145'), 300, 9000); h2 = band(load('118960'), 250, 8000); save('hens', stereo(even(h2, 0.6), 0.031)); save('hen_alarm', band(load('316920'), 300, 9000))
for n, t in (('cluck0', 2.1), ('cluck1', 4.4), ('cluck2', 8.14), ('cluck3', 9.64)): save(n, cut(h1, t, t + 0.42, 0.004, 0.1))
# ---- the sea
cr = band(load('376799'), 60, 9000); st = band(load('82270'), 90, 7000); save('sea', stereo(even(cr, 1.6)[: SR * 22], 0.7)); save('storm', stereo(even(st, 1.2), 0.9))
w = cut(cr, 12.2, 15.6, 0.25, 1.0); w2 = cut(cr, 15.9, 18.2, 0.05, 0.9); t = np.arange(int(2.6 * SR)) / SR; hiss = band(R.normal(size=len(t)), 350, 6500) * np.interp(t, [0, 0.22, 0.42, 0.75, 2.6], [0, 0.35, 1, 0.55, 0]) ** 1.4; low = band(R.normal(size=len(t)), 70, 420) * np.interp(t, [0, 0.3, 0.46, 1.0, 2.6], [0, 0.4, 1, 0.3, 0])
m = min(len(w), len(t)); save('breaker', np.tanh(0.5 * (norm(w[:m]) * 0.7 + norm(hiss[:m]) * 1.0 + norm(low[:m]) * 0.8)))
wd = band(load('321594'), 180, 9000); save('wading', stereo(even(wd, 0.8), 0.05)); pud = band(load('249911'), 200, 10000); SP = [cut(pud, x - 0.03, x + 0.33, 0.004, 0.12) for x in (1.4, 3.92, 4.6, 5.26, 5.92, 6.58)] + [cut(wd, x - 0.02, x + 0.35, 0.004, 0.12) for x in (4.1, 6.34, 7.46, 8.8, 10.02)]; SP = [s / np.abs(s).max() for s in SP]
# ---- every paw, on its own footfall: wet sand slap, or water
def soft(heavy): u = np.arange(int(0.11 * SR)) / SR; x = band(R.normal(size=len(u)), 260, 3600) * np.exp(-u / 0.016) + 0.9 * np.sin(2 * np.pi * (165 if heavy else 260) * u * (1 - 0.8 * u)) * np.exp(-u / 0.022); return fade(x / np.abs(x).max(), 0.001, 0.02)
P = np.zeros((2, int((LEN + 1) * SR)))
for t0, who, wet, g in D['steps']:
    x = soft(who == 'dog') * (0.8 if who == 'dog' else 0.45)
    if wet: s = pitch(SP[R.integers(len(SP))], R.uniform(0.85, 1.25)); y = np.zeros(max(len(s), len(x))); y[:len(s)] += 0.9 * s; y[:len(x)] += 0.4 * x; x = y
    i = int(t0 * SR); p = R.uniform(0.35, 0.65); x = x * g * R.uniform(0.75, 1.0); x = x[: P.shape[1] - i]; P[0, i:i + len(x)] += x * np.cos(p * np.pi / 2); P[1, i:i + len(x)] += x * np.sin(p * np.pi / 2)
save('paws', np.tanh(P[:, :int(LEN * SR)] * 1.3))
# ---- little penguins: a rough purring bray that swells and breaks, and a short "hut"
def pen(d, f0, up=1.35, rough=31):
    u = np.arange(int(d * SR)) / SR; k = u / d; f = f0 * (1 + (up - 1) * np.sin(np.pi * k) ** 1.5) * (1 + 0.012 * np.sin(2 * np.pi * 9 * u)); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(h * ph) / h ** 0.55 for h in range(1, 14)); am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rough * u)) * np.abs(np.sin(2 * np.pi * rough * u)) ** 0.4
    x = band(s * (0.25 + 0.75 * am) + 0.5 * R.normal(size=len(u)) * am, 420, 5200); X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); X *= 0.3 + np.exp(-((q - 950) / 260) ** 2) + 0.8 * np.exp(-((q - 2100) / 420) ** 2) + 0.35 * np.exp(-((q - 3500) / 600) ** 2); x = np.fft.irfft(X, len(x)); return fade(x / np.abs(x).max() * 0.8, 0.02, 0.07) * np.minimum(1, 0.3 + k * 2.2)
B = [np.concatenate([pen(0.13, 330 + 40 * i, 1.1, 38), np.zeros(int(0.05 * SR)), pen(0.34 + 0.04 * (i % 3), 300 + 35 * i, 1.4 + 0.06 * (i % 4), 27 + 2 * i)]) for i in range(6)]
for i, b in enumerate(B[:4]): save(f'peng{i}', echo(b, 0.4))
save('hut', pen(0.12, 420, 1.15, 40)); save('tremble', np.concatenate([np.concatenate([pen(0.07, 560 - 12 * i, 1.05, 45) * (1 - 0.07 * i), np.zeros(int(0.045 * SR))]) for i in range(7)]))
C = np.zeros((2, 6 * SR)); t = 0.0
while t < 5.2:
    t += R.exponential(1 / 17); b = pitch(B[R.integers(6)], R.uniform(0.8, 1.35)) * R.uniform(0.15, 1) ** 1.7; i = int(t * SR); b = b[: C.shape[1] - i]; p = R.uniform(0.08, 0.92); C[0, i:i + len(b)] += b * np.cos(p * np.pi / 2); C[1, i:i + len(b)] += b * np.sin(p * np.pi / 2)
save('colony', np.tanh(norm(C) * 0.4))
# ---- the cage: a heavy cell door dropped, a long ring after it
g1 = band(load('214232'), 90, 9000); g2 = band(load('336888'), 90, 9000); a = cut(g1, 1.52, 2.5, 0.002, 0.5); b = cut(g2, 5.52, 6.6, 0.002, 0.6); m = min(len(a), len(b)); u = np.arange(m) / SR; ring = sum(np.sin(2 * np.pi * f * u) * np.exp(-u / d) * q for f, d, q in ((523, 0.5, 0.5), (871, 0.35, 0.5), (1430, 0.28, 0.4), (2210, 0.16, 0.3)))
save('gate', np.tanh(1.8 * (a[:m] / np.abs(a).max() + 0.8 * b[:m] / np.abs(b).max() + 0.25 * ring)))
# ---- the fox's one yelp
u = np.arange(int(0.24 * SR)) / SR; f = 900 + 700 * np.sin(np.pi * np.minimum(1, u / 0.16)); ph = 2 * np.pi * np.cumsum(f) / SR; save('yip', fade(band((np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph)) * (0.8 + 0.2 * R.normal(size=len(u))), 500, 6000), 0.008, 0.09))
