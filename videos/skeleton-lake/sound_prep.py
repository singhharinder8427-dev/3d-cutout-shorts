#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 72.8; N = int(LEN * SR)
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{V}/sfx_sources.md').read(), re.M)) if os.path.exists(f'{V}/sfx_sources.md') else {}
def raw(i):
    p = f'{V}/out/raw/{i}.wav'
    if not os.path.exists(p): subprocess.run(['curl', '-s', '-L', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{SRC[str(i)]}/{i}.wav'], check=True)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(np.float64)
def cut(x, a, b=None, fi=.005, fo=.03): y = x[int(a * SR):int(b * SR) if b else None].copy(); return fade(y, fi, fo)
def fade(y, fi=.005, fo=.03): a, b = min(len(y), int(fi * SR)), min(len(y), int(fo * SR)); y[:a] *= np.linspace(0, 1, a); y[len(y) - b:] *= np.linspace(1, 0, b); return y
def speed(x, k): f = Fraction(1 / k).limit_denominator(60); return resample_poly(x, f.numerator, f.denominator)          # slower = deeper, like tape
def hp(x, f): return sosfiltfilt(butter(3, f, 'hp', fs=SR, output='sos'), x)
def lp(x, f): return sosfiltfilt(butter(3, f, 'lp', fs=SR, output='sos'), x)
def norm(x, db=-3): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def rms(x, db): return x / (np.sqrt((x ** 2).mean()) + 1e-9) * 10 ** (db / 20)
def room(x, sec=.5, wet=.25, low=4000):          # a room, or a wide bowl of rock
    n = int(sec * SR); ir = lp(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec), low); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir); y = np.zeros(len(w)); y[:len(x)] = x; return y + wet * w
def pad(*xs): n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def at(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def loop(x, sec, xf=.6):          # seamless in itself, then laid end to end
    k = int(min(xf, len(x) / SR / 3) * SR); y = x[:len(x) - k].copy(); r = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(r) + x[len(x) - k:] * np.sqrt(1 - r); return np.tile(y, int(sec * SR / len(y)) + 2)[:int(sec * SR)]
def ring(x, sec, xf=1.5):         # a bed exactly `sec` long whose end runs into its own start
    k = int(xf * SR); y = loop(x, sec + xf + .01); r = np.linspace(0, 1, k); z = y[:int(sec * SR)].copy(); z[:k] = z[:k] * np.sqrt(r) + y[int(sec * SR):int(sec * SR) + k] * np.sqrt(1 - r); return z
def save(name, x, db=-3): x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); return x
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]

# ---------------------------------------------------------------- ice: the hero sound. Real ice breaking, and the same ice slowed until the whole lake groans
ice = hp(raw(329744), 120); ch = [hp(raw(i), 100) for i in (406071, 406073, 406074)]; cube = hp(raw(406251), 500)
for j, x in enumerate(onsets(ice, 7, .3, .5)): save(f'crack{j}', room(pad(norm(x), at(norm(speed(x, .6)) * .5, .02)), .9, .3, 7000))
for j, x in enumerate(ch): save(f'plate{j}', room(pad(norm(speed(x, .8)), norm(speed(x, .45)) * .8), 1.0, .3, 6000))
gr = lp(speed(ice, .16), 1500); e = np.convolve(np.abs(gr), np.ones(4800) / 4800, 'same'); k = int(max(SR, e[:len(gr) - 5 * SR].argmax() - SR)); save('groan', room(fade(norm(gr[k:k + 5 * SR]) , .6, 1.6), 1.6, .4, 3000))
fz = np.zeros(int(3.2 * SR)); tiny = onsets(ice, 7, .3, .25) + onsets(cube, 10, .08, .14)
for n in range(150): u = rng.random() ** .8; x = speed(norm(tiny[rng.integers(len(tiny))]), .9 + .9 * rng.random()) * (.15 + .5 * rng.random()); a = int(u * 2.8 * SR); fz[a:a + len(x)] += x[:len(fz) - a]
save('freeze', room(fade(np.tanh(fz * .8), .3, .5), 1.0, .35, 8000)); save('melt', room(fade(pad(norm(cut(speed(cube, .7), 0, 3)), norm(cut(raw(166955), 0, 2)) * .5), .1, .8), .7, .3))
# ---------------------------------------------------------------- the bowl: wind, a thin whistle, water, cloth, the shrine's bell
ww = raw(400992); wd = ring(hp(cut(ww, .8, 4.4), 90), LEN, 1.2) + .8 * ring(hp(speed(cut(ww, 1.2, 4.2), .8), 90), LEN, .9) + .5 * ring(hp(raw(393003), 300), LEN, 1.1); save('wind', norm(wd / (np.abs(wd).max())))
save('gust', fade(norm(cut(hp(ww, 80), .7, 4.6)), .7, 1.2)); save('whistle', room(fade(cut(hp(raw(422863), 250), .7, 4.3), .5, 1.2), 1.5, .5)); save('splash', raw(391948)); bw = raw(411487)
save('bell', room(cut(speed(bw, 1.75), 0, 3.2, .002, 1.2), 1.6, .3, 7000)); save('bells', room(cut(speed(raw(417116), 1.5), 0, 1.6, .002, .8) * .7, 1.2, .3)); fl = hp(raw(280205), 150); save('flap', cut(fl, 5.2, 7.6, .1, .4)); save('drip', room(onsets(hp(raw(166955), 250), 1, .3, .4)[0], 1.3, .5, 5000))
# ---------------------------------------------------------------- the king's procession, and the hail
d0 = raw(422316); save('drum', room(pad(norm(speed(d0, .62)), norm(speed(raw(405701)[:int(.4 * SR)], .7)) * .4), 1.4, .4, 3500)); hl = hp(raw(232288), 300); save('hail', fade(norm(cut(hl, 2, 5)), .25, .9)); th = raw(399326); e = np.convolve(np.abs(th), np.ones(4800) / 4800, 'same'); k = int(max(0, e.argmax() - .8 * SR)); save('thunder', room(fade(norm(lp(speed(th[k:k + 4 * SR], .7), 2500)), .15, 2.4), 1.8, .4, 2000))
# ---------------------------------------------------------------- people
far = lambda x: room(hp(lp(x, 3400), 320), 2.2, .9, 2600)
save('shout', far(norm(raw(400356)))); sc = hp(raw(169628), 110); save('shriek', room(pad(norm(cut(sc, .15, 1.45, .01, .3)), at(norm(cut(hp(raw(249791), 120), .5, 1.8, .02, .4)) * .5, .02)), 1.2, .3, 6000))
for i, x in enumerate(onsets(hp(raw(401346), 90), 9, .22, .3)): save(f'run{i}', norm(x))
for i, x in enumerate(onsets(hp(raw(262699), 90), 6, .4, .4)): save(f'snow{i}', norm(x))
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(318077), 0, 1.2, .01, .2)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); rl = raw(434549); save('sigh', cut(rl, .7, 2.3, .05, .4)); rs = raw(208689); [save(f'cloth{i}', cut(rs, a, b, .04, .25)) for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1)))]
w1, w2, w3 = (hp(raw(i), 400) for i in (193810, 193808, 193811)); q = pad(norm(speed(w1, .84)), at(norm(speed(w2, .78)), .7), at(norm(speed(w3, .9)), .2)); save('whispers', room(ring(cut(q, 3, 15, .3, .3), 20, 1.0), 1.4, .5, 7000)); ex = pad(norm(speed(cut(rl, .7, 2.3), .55)), at(norm(speed(cut(br, 1.0, 2.6), .5)), .2)); save('exhale', room(fade(lp(ex, 5000), .5, 1.2), 1.6, .6))
# ---------------------------------------------------------------- hits
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); bow = raw(330136)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('shimmer', cut(bow, .2, 2.4, .05, 1))
save('knock', room(pad(norm(cut(thud, 0, .5, .001, .2)), norm(speed(ch[1], .5)) * .9, norm(speed(onsets(ice, 1, .3, .4)[0], .7)) * .6), 1.8, .5, 3500)); save('touch', room(norm(speed(cut(thud, 0, .4, .001, .2), .8)), 1.0, .3, 900))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.6); dub = speed(lub, 1.22) * .7
def heart(name, dur, bpm):          # bpm: [(s, beats a minute)]
    q = pad(lub, at(dub, .2)); y = np.zeros(int((dur + 1) * SR)); tt = .05
    while tt < dur - .3: k = int(tt * SR); y[k:k + len(q)] += q[:len(y) - k]; tt += 60 / np.interp(tt, *zip(*bpm))
    save(name, y[:int(dur * SR)])
heart('heart1', 17.2, [(0, 56), (5, 62), (11, 74), (14, 100), (17, 128)]); heart('heart2', 26.6, [(0, 58), (8, 66), (15, 80), (19, 104), (23, 128), (26.6, 152)]); save('beat', pad(lub, at(dub, .2)))
# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo and singing voices, on the story's tension; it stops for the empty shore, before the shriek and for the knock
TEN = [(0, .52), (3, .42), (5, .3), (9, .3), (12.6, .42), (15.9, .58), (17.6, .4), (19.6, .34), (22, .5), (23.2, .72), (25, .56), (27, .7), (28.8, .92), (31.35, .8), (31.55, .02), (32.05, .02), (32.5, .3), (35, .32), (39, .46), (42, .56), (44.6, .5), (47, .46), (50, .54), (52.5, .74), (54.6, .96), (56.5, .9), (59.2, .95), (59.3, .02), (59.42, .02), (59.55, 1), (61.5, .84), (64, .6), (67, .46), (69.4, .5), (70.7, .6), (70.84, .03), (70.92, .05), (71.0, .7), (71.8, .56), (72.8, .52)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .56), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(c2, LEN), -21) + .8 * rms(ring(semi(c2, 3), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 7), LEN, .9), -23)               
trem = rms(ring(semi(e2, -4), LEN), -21) + .9 * rms(ring(semi(f3, -5), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 1), LEN, .8), -22)
high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
vox = rms(lp(ring(speed(mid(raw(401003), 2.4, 9.0), .5), LEN), 2600), -21) + .9 * rms(lp(ring(speed(mid(raw(392172), .6, 5.0), .42), LEN, 1.2), 2200), -22)          # low voices, slowed: the people in the water
sw = .82 + .18 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3) + vox * q(.36, .8) * 1.1
b = 1.0; mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000) * np.clip(ten / .06, .15, 1)
# the bed never sinks far under the voice (HI-F5): quiet stretches are lifted to a floor, except the three planned silences
env = np.sqrt(np.maximum(1e-12, np.interp(t, np.arange(0, LEN, .25), [np.mean(np.take(mus, np.arange(int((q_ - 1) * SR), int((q_ + 1) * SR), 7), mode='wrap') ** 2) for q_ in np.arange(0, LEN, .25)])))
FLOOR = .8 * env.max(); keep = np.clip((ten - .04) / .08, 0, 1); mus = mus * (1 + keep * (np.maximum(1, FLOOR / env) - 1)); save('score', mus, -3)
print('sounds:', len(os.listdir(O)))
