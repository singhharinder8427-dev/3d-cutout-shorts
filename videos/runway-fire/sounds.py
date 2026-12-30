#!/usr/bin/env python3
"""Makes out/sfx/*.wav for this film: sounds.py <folder with the CC0 recordings named <freesound id>.wav, see sfx_sources.md>
over = a four-engined bomber passes low overhead; engines_near / engines_far = steady; land = it comes down the channel, touches, thunders up and rolls out; wind = its wind on people and grass;
hiss_up = burners hissing harder and harder; roar = both lines catch and stand; fire = a line of flames near by; whoomp; jeep, trucks, bells, sizzle, chalk."""
import os, subprocess, sys, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(17); T = lambda d: np.arange(int(d * SR)) / SR
def load(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{i}.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def save(n, x, pk=0.8):
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * pk; w = wave.open(f'{O}/{n}.wav', 'wb'); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close(); print(f'{n}: {x.shape[1] / SR:.2f} s, rms {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):.1f} dB')
def band(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) ** 0.5 / (1 + (f / hi) ** 6) ** 0.5; return np.fft.irfft(X, len(x))
def fade(x, a=0.01, b=0.05): n, m = max(1, int(a * SR)), max(1, int(b * SR)); x = x.copy(); x[..., :n] *= np.linspace(0, 1, n); x[..., -m:] *= np.linspace(1, 0, m); return x
def warp(x, rate): p = np.cumsum(rate); return np.interp(p, np.arange(len(x)), x)
norm = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9); noise = lambda d: R.normal(size=int(d * SR)); key = lambda t, a, b: np.interp(t, a, b)
def loop(x, d, x0=0.4):                                                   # endless: overlapped copies with soft joins
    n = int(d * SR); f = int(x0 * SR); out = np.zeros(n + len(x)); i = 0; w = np.ones(len(x)); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)); w[-f:] = np.cos(np.linspace(0, np.pi / 2, f))
    while i < n: out[i:i + len(x)] += x * w; i += len(x) - f
    return out[:n]
eng, prop, b25 = norm(load('425268')), norm(load('184723')), load('329616'); wander = lambda d, r, lo, hi: np.interp(T(d), np.arange(0, d + 2 / r, 1 / r), R.uniform(lo, hi, len(np.arange(0, d + 2 / r, 1 / r))))
def four(d, k=1.0):                                                       # four engines a hair apart: the slow beating of a heavy bomber
    y = 0
    for i, q in enumerate((0.74, 0.755, 0.77, 0.732)): e = loop(eng[int(0.3 * i * SR):], d * 1.3 + 1); y = y + warp(e, np.full(int(d * SR), q * k))
    return norm(band(y, 60, 5200)) + 0.45 * norm(band(warp(loop(prop, d * 1.2 + 1), np.full(int(d * SR), 0.8 * k)), 200, 7000))
growl = lambda y: norm(np.tanh(0.55 * y) + 0.35 * band(np.abs(y), 180, 2400))          # overtones a phone can play
near = growl(four(8)); save('engines_near', fade(np.stack([near, np.roll(near, 400)]), 0.05, 0.2)); save('engines_far', fade(band(near, 90, 900), 0.2, 0.4))
h = int(0.05 * SR); e = np.array([(b25[i:i + h * 6] ** 2).mean() for i in range(0, len(b25) - h * 6, h)]); pk = int(e.argmax()) * h
def passby(d, t0, near_s, dop=0.12, pan=(-0.2, 0.2)):                      # loudest at t0; falls in pitch as it goes by
    t = T(d); s = (t - t0) / near_s; amp = 1 / (1 + s ** 2) ** 0.8; rate = 1 - dop * s / np.sqrt(1 + s * s); body = warp(growl(four(d * 1.3)), rate); r = b25[max(0, pk - int(t0 * SR)):pk + int((d - t0) * SR)]; r = np.pad(r, (0, len(t) - len(r))); r = r / np.abs(r).max() * 5
    air = norm(band(noise(d), 300, 4200)) * amp ** 1.6 * wander(d, 9, 0.6, 1.1); y = body * amp * 1.0 + growl(r) * amp ** 0.5 * 0.9 + 0.35 * air; p = key(t, [0, t0 - .4, t0 + .4, d], [pan[0], pan[0], pan[1], pan[1]]); return np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)])
save('over', fade(np.tanh(0.5 * passby(4.2, 1.7, 0.42)), 0.3, 0.6))
# landing: t = 0 is 3.4 s before the wheels touch
d = 7.6; t = T(d); touch = 3.4; amp = key(t, [0, 1.4, 2.8, 3.4, 4.0, 4.6, 5.6, 7.6], [.05, .16, .42, .62, .9, 1.0, .55, .16]); rate = key(t, [0, 3.2, 4.4, 7.6], [1.08, 1.05, .92, .62]); y = warp(growl(four(d * 1.3)), rate) * amp; roll = norm(band(noise(d), 70, 1500)) * wander(d, 24, 0.6, 1.2) * key(t, [touch - .01, touch + .05, 4.8, 7.4], [0, .7, .6, 0]); ch = np.zeros(len(t))
for q, f0 in ((touch, 1350), (touch + 0.11, 1180), (touch + 0.34, 1500)): i = int(q * SR); u = T(0.26); ch[i:i + len(u)] += (np.sin(2 * np.pi * np.cumsum(f0 * (1 - 0.35 * u / 0.26)) / SR) + 0.8 * norm(band(noise(0.26), 900, 4200))[:len(u)]) * np.exp(-u / 0.07)
save('land', fade(np.tanh(0.5 * np.stack([y + roll + 1.5 * ch, np.roll(y, 300) + roll + 1.3 * ch])), 0.4, 0.8))
d = 3.2; t = T(d); g = norm(band(noise(d), 260, 5200)) * wander(d, 11, .5, 1.2) * key(t, [0, .6, 1.3, 2.0, 3.2], [0, .5, 1, .5, 0]); fl = norm(band(noise(d), 700, 3000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t + 2 * np.sin(5 * t))) ** 3 * key(t, [.4, 1.2, 2.0, 2.9], [0, .8, .6, 0]); save('wind', fade(np.stack([g + .5 * fl, np.roll(g, 900) + .5 * np.roll(fl, 500)])))
torch, rocket, steam, siz = norm(load('177888')[int(1 * SR):int(11 * SR)]), norm(load('237974')[int(.5 * SR):int(7.5 * SR)]), load('398077'), load('405755'); st = norm(steam[int(1.1 * SR):int(2.0 * SR)])
def crack(d, n, lo=1500): y = np.zeros(int(d * SR) + SR); [y.__setitem__(slice(i, i + 700), y[i:i + 700] + R.uniform(.2, 1) ** 2 * R.normal(size=700) * np.exp(-np.arange(700) / R.uniform(40, 170))) for i in (R.uniform(0, d, n) * SR).astype(int)]; return band(y[:int(d * SR)], lo, 9000)
def flames(d, big): n = norm(band(noise(d), 90, 700 if big else 1100)) * wander(d, 7, .55, 1.25); return n + .55 * loop(torch, d) + (.8 if big else .15) * norm(band(loop(rocket, d), 90, 1400)) + .4 * norm(band(noise(d), 700, 4200)) * wander(d, 12, .4, 1.2) + .5 * norm(crack(d, int(60 * d)))
f = flames(8, False); save('fire', fade(np.stack([f, np.roll(f, 5000)]), 0.02, 0.3))
d = 3.1; t = T(d); n = key(t, [0, 1.6, 2.6, 3.05], [.08, .3, .9, 1]); hs = (.7 * loop(st, d, .2) + norm(band(noise(d), key(0, [0, 1], [2200, 2200]), 9500))) * n * wander(d, 30, .75, 1.1); lo = norm(band(noise(d), 120, 900)) * key(t, [1.2, 3.0], [0, .8]); save('hiss_up', fade(np.stack([hs + lo, np.roll(hs, 700) + lo]), 0.1, 0.06))
def whoomp(k=1): u = T(1.0); return norm(np.sin(2 * np.pi * np.cumsum(130 * k * np.exp(-u * 2.2) + 48) / SR) * np.exp(-u / .22) * np.minimum(1, u / .02) + .8 * band(noise(1.0), 150, 2600) * np.exp(-u / .2) * np.minimum(1, u / .03))
save('whoomp', fade(whoomp(), 0.002, 0.2)); save('whoomp_s', fade(whoomp(1.5)[:int(.5 * SR)], 0.002, 0.2))
d = 6.0; t = T(d); y = flames(d, True) * key(t, [0, .12, .5, .9, 1.4, 2.4, 6], [.1, .75, .95, 1.15, 1, .55, .42]); L, Q = y.copy(), np.roll(y, 9000)
for i, (q, p) in enumerate(((0, 0), (.14, 1), (.27, 0), (.4, 1), (.52, 0), (.62, 1))): w = whoomp(1.2 + .12 * i) * (1.3 - .1 * i); a = int(q * SR); L[a:a + len(w)] += w * (1 if p == 0 else .45); Q[a:a + len(w)] += w * (1 if p else .45)
save('roar', fade(np.tanh(.5 * np.stack([L, Q])), 0.004, 1.2))
car = norm(band(load('250009')[int(4.5 * SR):int(11 * SR)], 45, 9000)); d = 3.6; t = T(d); y = warp(loop(car, 14), key(t, [0, .5, .9, 1.1, 1.9, 2.1, 3.6], [1.3, 1.5, 2.5, 1.9, 2.9, 2.3, 3.0])); y = norm(np.tanh(.7 * y) + .5 * band(np.abs(y), 200, 3200)) + .22 * norm(band(noise(d), 400, 3500)) * wander(d, 20, .3, 1.1); save('jeep', fade(y * key(t, [0, .4, 1.6, 3.6], [.5, 1, .9, .15]), .02, .3)); y = warp(loop(car, 9), np.full(int(3 * SR), 1.25)); save('jeep_idle', fade(norm(np.tanh(.7 * y) + .5 * band(np.abs(y), 200, 2600)), .05, .2))
tr = norm(band(load('268526'), 80, 6000)); br = norm(load('54510')); d = 3.4; t = T(d); y = warp(loop(tr, 9), key(t, [0, 1.6, 2.3, 3.4], [1.35, 1.5, .95, .8])) + .7 * warp(loop(car, 12), key(t, [0, 1.6, 2.3, 3.4], [2.2, 2.4, 1.2, 1.0])); y = norm(np.tanh(.6 * y) + .45 * band(np.abs(y), 200, 2800)) * key(t, [0, .5, 1.5, 2.2, 3.4], [.2, .6, 1, .7, .22]); sq = band(br[int(5.5 * SR):int(7.4 * SR)], 900, 9000); i = int(1.75 * SR); y[i:i + min(len(sq), len(y) - i)] += .5 * norm(sq)[:len(y) - i] * np.exp(-T(len(sq) / SR)[:len(y) - i] / .5); save('trucks', fade(np.stack([y * key(t, [0, 1.8, 3.4], [1, .9, .8]), y * key(t, [0, 1.8, 3.4], [.4, .7, .8])]), .15, .5))
bl = load('397621')[:int(1.4 * SR)]; bl = np.interp(np.arange(0, len(bl) - 1, .52), np.arange(len(bl)), bl); hit = norm(fade(bl, .001, .3)); d = 3.2; y = np.zeros((2, int(d * SR) + 3 * SR)); q, k = 0.0, 0
while q < d: a = int(q * SR); p = (.25, .75, .5)[k % 3]; h2 = warp(hit, np.full(int(len(hit) / 1.12), (1, 1.09, .94)[k % 3])) * R.uniform(.7, 1); y[0, a:a + len(h2)] += h2 * (1 - p); y[1, a:a + len(h2)] += h2 * p; q += (.15, .13, .17)[k % 3]; k += 1
save('bells', fade(y[:, :int(d * SR)] * key(T(d), [0, .6, 1.6, 2.3, 3.2], [.25, .6, 1, .7, .1]), .05, .5))
save('sizzle_w', fade(norm(siz[int(1.0 * SR):int(3.2 * SR)]), .003, .5)); save('steam', fade(norm(steam[int(.8 * SR):int(2.6 * SR)]), .05, .4)); ck = load('398491'); e = np.array([(ck[i:i + int(.4 * SR)] ** 2).mean() for i in range(0, len(ck) - int(.4 * SR), h)]); i = int(e.argmax()) * h; save('chalk', fade(norm(band(ck[i:i + int(.4 * SR)], 400, 11000)), .005, .06))
