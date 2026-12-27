#!/usr/bin/env python3
"""Makes out/sfx/*.wav for this film: python3 videos/rising-street/sounds.py <folder with the CC0 recordings named <freesound id>.wav, see sfx_sources.md>
screws*.wav hundreds of big wood-and-iron jackscrews turning one quarter together; groan.wav the whole row coming up; heave*.wav the men; whistle.wav / whistle_s.wav the builder's pea whistle;
sour.wav / peep.wav the boot seller's own whistle; suck*.wav a boot leaving or entering deep mud; murmur, laugh, gasp, cheer, runwood = crowds and boots."""
import os, subprocess, sys, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(11)
def load(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{i}.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def save(n, x, pk=0.8):
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * pk; w = wave.open(f'{O}/{n}.wav', 'wb'); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close(); print(f'{n}: {x.shape[1] / SR:.2f} s, rms {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):.1f} dB')
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) ** 0.5 / (1 + (f / hi) ** 6) ** 0.5; return np.fft.irfft(X, len(x))
def fade(x, a=0.004, b=0.03): n, m = max(1, int(a * SR)), max(1, int(b * SR)); x = x.copy(); x[..., :n] *= np.linspace(0, 1, n); x[..., -m:] *= np.linspace(1, 0, m); return x
def pitch(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
norm = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9); T = lambda d: np.arange(int(d * SR)) / SR
def loud(x, d, n):                                                   # the n loudest separate windows of d seconds
    h = int(0.05 * SR); e = np.array([(x[i:i + int(d * SR)] ** 2).mean() for i in range(0, max(1, len(x) - int(d * SR)), h)]); out = []
    for _ in range(n):
        k = int(e.argmax()); out.append(norm(fade(x[k * h:k * h + int(d * SR)], 0.02, 0.12))); a = int(d / 0.05 * 0.7); e[max(0, k - a):k + a] = 0
    return out
def spread(cl, dur, n, env, lo=0.8, hi=1.25, soft=1.3):              # many of them at once, left to right
    L = np.zeros((2, int(dur * SR) + 3 * SR))
    for _ in range(n):
        t = R.uniform(0, dur); q = pitch(cl[R.integers(len(cl))], R.uniform(lo, hi)) * env(t) * R.uniform(0.2, 1) ** soft; p = R.uniform(0.08, 0.92); i = int(t * SR); L[0, i:i + len(q)] += q * np.cos(p * np.pi / 2); L[1, i:i + len(q)] += q * np.sin(p * np.pi / 2)
    return L[:, :int(dur * SR)]
wood = loud(band(load('323559'), 150, 7000), 0.6, 4) + loud(band(load('260219'), 150, 7000), 0.6, 5) + loud(band(load('265754'), 150, 6000), 0.45, 6) + loud(band(load('248258'), 150, 6000), 0.5, 2)
iron = loud(band(load('395041'), 200, 7000), 0.6, 6) + loud(band(load('395042'), 200, 7000), 0.6, 5) + loud(band(load('172407'), 250, 5000), 0.6, 3); ship = band(load('73257'), 90, 4200); tick = loud(band(load('333613'), 300, 8000), 0.12, 6)
def ratch(d, r0, r1):                                                # square threads catching: ticks that slow down with the turn
    x = np.zeros(int(d * SR) + SR); t = 0.0
    while t < d: q = pitch(tick[R.integers(6)], R.uniform(0.55, 0.8)); i = int(t * SR); x[i:i + len(q)] += q * R.uniform(0.5, 1); t += 1 / np.interp(t, [0, d], [r0, r1]) * R.uniform(0.85, 1.15)
    return x[:int(d * SR)]
men = loud(band(load('319104'), 120, 5000), 0.42, 7) + loud(band(load('218894'), 120, 5000), 0.42, 6) + loud(band(load('218895'), 120, 5000), 0.42, 5)
def heave(d): return norm(spread(men, d, 42, lambda t: np.interp(t, [0, 0.03, 0.2, 0.3], [1, 1, 0.4, 0]), 0.8, 1.12, 1.0))
for n in range(3):
    d = 0.95; e = lambda t: np.interp(t, [0, 0.08, 0.45, 0.72, 0.95], [0.5, 1, 0.9, 0.35, 0]); a = spread(wood, d, 34, e, 0.62, 1.15); b = spread(iron, d, 26, e, 0.7, 1.2); s = pitch(ship[int((3 + 5 * n) * SR):int((3 + 5 * n + 1.6) * SR)], 1.5)[:int(d * SR)]; s = norm(np.pad(s, (0, int(d * SR) - len(s)))) * np.interp(T(d), [0, .1, .6, .95], [0, 1, .7, 0]); k = norm(ratch(d, 30, 13)) * np.interp(T(d), [0, .03, .5, .8], [.4, 1, .7, 0])
    save(f'screws{n}', fade(np.tanh(0.42 * (norm(a) + 0.8 * norm(b) + 0.8 * s + 0.6 * k + 0.55 * heave(d))), 0.003, 0.1))
d = 3.25; e = lambda t: np.interp(t, [0, 0.4, 2.0, 3.2], [0.3, 1, 0.8, 0]); s = norm(ship[int(6 * SR):int((6 + d) * SR)]); s2 = norm(ship[int(12 * SR):int((12 + d) * SR)]); g = np.interp(T(d), [0, .4, 2.0, 3.2], [.2, 1, .8, 0]); save('groan', fade(np.tanh(0.45 * (np.stack([s + .5 * s2, s2 + .5 * s]) * g + 0.7 * norm(spread(wood, d, 60, e, 0.5, 0.95)))), 0.05, 0.4))
save('heave0', fade(np.tanh(0.5 * heave(0.85)), 0.002, 0.2))
def pea(d):                                                          # a pea whistle: a high note chopped by the rolling pea, breath round it
    t = T(d); u = np.minimum(1, t / 0.05); f = 2780 * (0.93 + 0.07 * u) + 95 * np.sin(2 * np.pi * 34 * t) + 25 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR; am = 0.62 + 0.38 * np.sin(2 * np.pi * 34 * t + 0.8); y = (np.sin(ph) + 0.3 * np.sin(2.01 * ph) + 0.10 * np.sin(3.02 * ph)) * am + 0.30 * norm(band(R.normal(size=len(t)), 1800, 6500)) * am
    y = y * np.minimum(1, t / 0.015) * np.clip((d - t) / 0.06, 0, 1); z = np.zeros((2, len(y) + int(0.35 * SR))); z[:, :len(y)] = y
    for dl, gn, ch in ((0.071, .22, 0), (0.093, .20, 1), (0.151, .11, 0), (0.187, .09, 1)): i = int(dl * SR); z[ch, i:i + len(y)] += gn * y      # the fronts of the street answer
    return z
save('whistle', pea(0.98)); save('whistle_s', pea(0.40))
def sour(d, f0, keys, crack):                                        # a cheap tin whistle: the note wobbles, splits into a squeal and dies
    t = T(d); f = f0 * np.interp(t, *keys) * (1 + 0.028 * np.sin(2 * np.pi * 9.5 * t) + 0.01 * np.interp(t * 40, np.arange(int(d * 40) + 3), R.normal(size=int(d * 40) + 3))); ph = 2 * np.pi * np.cumsum(f) / SR; k = np.interp(t, *crack); y = (1 - 0.55 * k) * (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) + 0.75 * k * np.sin(2.72 * ph + 0.6 * np.sin(2 * np.pi * 61 * t)) + 0.38 * norm(band(R.normal(size=len(t)), 900, 7000)) * (0.5 + 0.8 * k)
    return y * np.minimum(1, t / 0.02) * np.clip((d - t) / 0.10, 0, 1)
save('sour', sour(1.0, 1120, ([0, .12, .35, .5, .62, .8, 1.0], [.86, 1, .97, 1.06, .9, .76, .55]), ([0, .3, .42, .55, .62, .8, 1.0], [0, 0, 1, .9, .1, .5, .9]))); save('peep', sour(0.42, 1050, ([0, .1, .42], [.9, 1, .5]), ([0, .12, .2, .42], [0, 0, .9, .7])))
mud = loud(band(load('30934'), 90, 6000), 0.35, 4) + loud(band(load('148972'), 120, 7000), 0.35, 1)
for n in range(3):                                                   # suck ... POP
    t = T(0.62); x = np.zeros(len(t)); q = pitch(mud[n], 0.8 + 0.1 * n); x[:len(q)] += q * 0.35; w = 0.30; u = np.clip(t / w, 0, 1); x += 0.5 * norm(band(R.normal(size=len(t)), 250, 1600)) * u ** 2 * (t < w) * (0.5 + 0.5 * np.sin(2 * np.pi * 27 * t)); v = np.clip(t - w, 0, None); x += (t >= w) * 3.4 * np.sin(2 * np.pi * (330 * v + 2600 * v * v)) * np.exp(-v / 0.08); i = int((w + 0.03) * SR); q = mud[(n + 1) % 4]; m = min(len(q), len(x) - i); x[i:i + m] += 0.5 * q[:m]; x += (t >= w) * 1.6 * norm(band(R.normal(size=len(t)), 300, 3000)) * np.exp(-v / 0.05); save(f'suck{n}', fade(np.tanh(1.3 * x), 0.02, 0.12))
def row(hits, d):                                                    # a small run of the same little sound, as one file
    x = np.zeros(int(d * SR))
    for t, q, g in hits: i = int(t * SR); q = q[:len(x) - i]; x[i:i + len(q)] += g * q
    return x
def pip(k): t = T(0.12); return np.sin(2 * np.pi * (380 * k * t + 3750 * k * t * t)) * np.exp(-t / 0.03) * np.minimum(1, t / 0.003)
def drip(k): t = T(0.18); return np.sin(2 * np.pi * (900 * k + 5000 * t) * t) * np.exp(-t / 0.035)
save('slides', row([(0.17 * i, pip(1 + .07 * i), 1) for i in range(5)], 0.95)); save('flags', row([(0.24 * i, pip(0.9 + .12 * i), 1) for i in range(5)], 1.2)); save('drops', row([(0.0, drip(1), 1), (0.36, drip(1.15), .8), (0.75, drip(.9), .7)], 1.1)); save('hands', row([(0.33 * i, mud[i % 4] / 6, 1 - .2 * (i % 2)) for i in range(6)], 2.2)); save('mudrun', row([(0.19 * i, mud[(i + 1) % 4] / 6, 1) for i in range(4)], 1.0))
save('murmur', fade(band(load('266191'), 160, 6000)[:int(13.4 * SR)], 0.05, 0.3)); save('laugh', fade(band(load('138112'), 150, 8000), 0.02, 0.3)); save('laugh2', fade(band(load('324894'), 150, 8000), 0.02, 0.3)); save('gasp', fade(band(load('264376'), 200, 7000), 0.01, 0.2)); save('cheer', fade(band(load('400590'), 200, 7000), 0.05, 0.5)); save('runwood', fade(band(load('273399'), 90, 7000)[SR:9 * SR], 0.01, 0.1)); save('crank', fade(band(load('155390'), 200, 7000)[:6 * SR], 0.01, 0.1))
