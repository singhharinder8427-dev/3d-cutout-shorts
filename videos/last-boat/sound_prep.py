#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 63.3; N = int(LEN * SR)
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
def room(x, sec=.5, wet=.25, low=4000):          # a small clay room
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

# ---------------------------------------------------------------- the hero sound: drops from hems and toes onto wet boards
dr = [onsets(hp(raw(i), 300), n, .22, .3) for i, n in ((166958, 2), (166955, 3), (166950, 2), (166951, 2), (138073, 3))]
for j, x in enumerate([y for l in dr for y in l]): save(f'drip{j}', room(norm(x), .28, .16, 6000))
solo = norm(onsets(hp(raw(166955), 250), 1, .3, .4)[0]); save('drip_solo', room(pad(solo, speed(solo, .62) * .7), 1.3, .5, 5000))
# ---------------------------------------------------------------- river, night, boat
save('river', ring(lp(hp(raw(411843), 90), 4200), LEN)); save('crickets', ring(hp(raw(395222), 900), LEN)); save('frogs', ring(hp(lp(raw(414659), 5000), 250), LEN))
pd = raw(316579); save('oar', fade(pad(speed(pd, .72), at(speed(cut(raw(104098), .1, .9), .7) * .25, .5)), .05, .4))
door, chair, st = hp(raw(104098), 70), hp(raw(159645), 90), hp(raw(265754), 80)
for j, (x, k) in enumerate(((cut(chair, .55, 1.15), .7), (cut(chair, 3.6, 4.35), .62), (cut(chair, 5.55, 6.3), .66), (cut(door, .1, 1.1), .55), (cut(st, 9.0, 10.0), .7), (hp(raw(323724), 80), .5))): save(f'creak{j}', room(fade(speed(norm(x), k), .03, .25), .3, .16))
save('groan', room(fade(pad(speed(cut(door, 0, 1.9), .36), at(speed(cut(chair, 3.6, 5.0), .4) * .8, .9)), .05, .8), .7, .35))
wd, wd2 = raw(406270), raw(406272); save('plank', room(pad(norm(speed(cut(wd2, 0, .6), .55)), at(norm(speed(cut(door, .2, 1.0), .5)) * .5, .12), at(norm(speed(cut(wd, 0, .6), .6)) * .6, .8)), .4, .2)); save('push', room(fade(pad(speed(cut(chair, 1.5, 2.1), .5), at(speed(pd, .6) * .9, .25)), .04, .5), .4, .2)); save('tap', room(speed(cut(wd, 0, .5), .75), .35, .25))
# ---------------------------------------------------------------- people
for i, x in enumerate(onsets(lp(raw(369638), 1700), 8, .22, .26)): save(f'step{i}', x)
for i, x in enumerate(onsets(hp(raw(397332), 90), 5, .5, .3)): save(f'sandal{i}', pad(norm(x), norm(speed(cut(wd2, 0, .3), .8)) * .5))
save('laugh', cut(hp(raw(148915), 90), 0, 2.4, .02, .25)); save('giggle', cut(hp(raw(416703), 200), 0, 1.6, .05, .4)); rs = raw(208689); [save(f'cloth{i}', cut(rs, a, b, .04, .25)) for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1)))]
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(318077), 0, 1.2, .01, .2)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); rl = raw(434549); save('sigh', cut(rl, .7, 2.3, .05, .4)); save('gasps', room(pad(norm(raw(344415)), at(norm(speed(raw(344415), .85)), .13), at(norm(cut(raw(333412), .2, 1.3)) * .9, .07), at(norm(cut(raw(318077), 0, 1.2)) * .8, .2)), .4, .25))
save('bangles', cut(raw(400113), 0, .6, .003, .2) * .5); save('coin', pad(norm(raw(400113)), at(speed(norm(raw(400113)), 1.2) * .35, .09))); save('coin_low', room(speed(norm(raw(400113)), .82), .6, .3))
# ---------------------------------------------------------------- the lantern, the match, the boat going over
save('strike', room(pad(norm(speed(raw(400113), .5)), norm(cut(wd, 0, .5)) * .8), .4, .2)); save('hiss', cut(hp(speed(raw(423809), .6), 1200), .3, 1.6, .02, .7) if len(raw(423809)) / SR / .6 > 1.6 else hp(speed(raw(423809), .6), 1200)); save('match', pad(norm(raw(423809)), at(norm(raw(386200)) * .5, .05)))
sp = raw(417752); wave_ = lp(speed(sp, .5), 2600); save('wave', fade(pad(norm(cut(wave_, 0, 6.5)), at(norm(lp(speed(sp, .38), 900)) * .8, .3)), .4, 1.6)); bub = lp(raw(239044), 1400); save('under', fade(pad(norm(cut(bub, 14.5, 18.5)), norm(lp(cut(wave_, 1, 5), 420)) * .9), .15, .9)); save('slop', cut(raw(391948), 0, None))
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); bell = raw(330136)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('shimmer', cut(bell, .2, 2.4, .05, 1))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.6); dub = speed(lub, 1.22) * .7
rates = np.interp(np.linspace(0, 1, 60), [0, .5, 1], [66, 88, 132]); q = pad(lub, at(dub, .2)); y = np.zeros(int(22 * SR)); tt = 0; i = 0
while tt < 19.3: k = int(tt * SR); y[k:k + len(q)] += q[:len(y) - k]; tt += 60 / np.interp(tt, [0, 10, 19], [64, 88, 138])
save('heart', y[:int(19.6 * SR)])
# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo, on the story's tension; silent in the dark and before you look down
TEN = [(0, .5), (3, .42), (4.5, .26), (9, .24), (10.5, .46), (12.9, .5), (14, .36), (18, .22), (20.6, .24), (21.5, .42), (25, .62), (26.6, .78), (28, .6), (31, .7), (33, .82), (35, .72), (36.3, .56), (38.5, .72), (39.4, .86), (41.3, 1), (42.5, .92), (43.68, .7), (43.78, .02), (44.3, .02), (45.4, .13), (47.5, .15), (50, .24), (51.6, .34), (51.85, .02), (52.4, .03), (53.0, .4), (53.95, .95), (54.6, .86), (56, .7), (57.5, .6), (58.5, .36), (60, .32), (62, .42), (63.3, .5)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .56), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(c2, LEN), -21) + .8 * rms(ring(semi(c2, 3), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 7), LEN, .9), -23)                       # C, E flat, G: a sad boat song that never lands
trem = rms(ring(semi(e2, -4), LEN), -21) + .9 * rms(ring(semi(f3, -5), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 1), LEN, .8), -22)
high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
sw = .82 + .18 * np.sin(2 * np.pi * t * 7 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3)
b = 1.0; mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000) * np.clip(ten / .06, .15, 1)
# the bed never sinks far under the voice (HI-F5): quiet stretches are lifted to a floor, except the two planned near silences
env = np.sqrt(np.maximum(1e-12, np.interp(t, np.arange(0, LEN, .25), [np.mean(np.take(mus, np.arange(int((q_ - 1) * SR), int((q_ + 1) * SR), 7), mode='wrap') ** 2) for q_ in np.arange(0, LEN, .25)])))
FLOOR = .62 * env.max(); keep = np.clip((ten - .04) / .08, 0, 1); mus = mus * (1 + keep * (np.maximum(1, FLOOR / env) - 1)); save('score', mus, -3)
print('sounds:', len(os.listdir(O)))
