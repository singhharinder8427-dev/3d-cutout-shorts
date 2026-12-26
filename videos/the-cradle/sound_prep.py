#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 57.0; N = int(LEN * SR)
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
    k = int(xf * SR); y = loop(x, sec + xf); r = np.linspace(0, 1, k); z = y[:int(sec * SR)].copy(); z[:k] = z[:k] * np.sqrt(r) + y[int(sec * SR):int(sec * SR) + k] * np.sqrt(1 - r); return z
def save(name, x, db=-3): x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); return x
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]

# ---------------------------------------------------------------- the hero sound: rope and wood under a load, deeper every night
chair, door, tree = hp(raw(159645), 90), hp(raw(104098), 70), hp(raw(95264), 80); stairs = hp(raw(265754), 80)
takes = [cut(chair, .55, 1.15), cut(chair, 3.6, 4.35), cut(chair, 4.35, 5.0), cut(chair, 5.55, 6.3), cut(door, .1, 1.1), cut(door, 1.0, 2.0)]
grain = [cut(tree, t, t + .8, .05, .2) for t in (1.6, 3.0, 5.4, 6.8, 8.0, 14.2)]
for night, k in ((1, .8), (2, .64), (3, .5)):
    for j, x in enumerate(takes):
        y = speed(norm(x), k); y = y[:int(1.15 * SR)]; g = speed(norm(grain[j], -9), k)[:len(y)]; save(f'creak{night}_{j}', room(fade(pad(y, g), .03, .25), .45, .22 + .06 * night))
save('creak_long', room(fade(speed(cut(door, 0, 1.9), .42), .05, .5), .6, .3)); save('creak_day', room(fade(speed(cut(chair, 3.6, 5.0), .72), .03, .3), .35, .2))
fib = hp(raw(349847), 300); save('fibres', cut(fib, 7.4, 8.9, .02, .2)); save('gripsnd', room(speed(cut(fib, 10.4, 11.3, .01, .2), .8), .3, .2)); st = raw(82802); save('fray', cut(hp(st, 900), .7, 1.1)); save('ropesnap', room(pad(cut(st, .6, 1.4), speed(cut(raw(406272), 0, .5), .7) * .9, at(speed(norm(cut(door, .1, .9)), .6) * .5, .02)), .5, .3))

# ---------------------------------------------------------------- people
cry = hp(raw(151085), 200); save('cry', room(cry, .4, .16)); save('cry_deep', room(speed(cry, .8), .6, .3)); save('coo', cut(raw(371302), 0, 1.7, .02, .3)); lg = raw(433921); save('dadi_laugh', room(speed(cut(lg, .2, 2.05, .02, .15), .9), .35, .2))
g = raw(188209); gs = onsets(g, 6, .8, 1.1); [save(f'gasp{i}', x) for i, x in enumerate(gs)]; save('gasp_small', cut(raw(363586), 0, .75)); save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); br = raw(434548); save('breath', speed(cut(br, .2, 9.4, .05, .3), 1.12)); save('breath_child', cut(raw(235586), .1, 6.4, .05, .2)); rl = raw(434549); save('sigh', speed(cut(rl, .9, 1.9, .05, .3), 1.1)); save('whisper', hp(raw(316797), 250)); save('gasp_maa', room(cut(raw(318078), .35, 1.0), .4, .2))
for i, x in enumerate(onsets(lp(raw(369638), 1500), 8, .22, .26)): save(f'step{i}', x)
for i, x in enumerate(onsets(hp(raw(422854), 120), 4, .3, .3)): save(f'dirt{i}', x)

# ---------------------------------------------------------------- the house
save('birds', cut(raw(414710), .55, 7.2, .3, .4)); save('crickets', raw(129678)); save('wind', loop(raw(69509), 20)); wd = raw(386574); save('gust', cut(wd, 0, 7.9, .5, 1.2)); fl = raw(389170); flap = raw(280205); save('flap', pad(fl, at(speed(fl, .85), .28), at(speed(fl, 1.1) * .7, .55), at(speed(fl, .75) * .6, .85))); save('cloth', cut(flap, 6.3, 7.3, .03, .3)); save('rustle', cut(raw(208689), 4.3, 5.5, .05, .3)); save('rustle2', cut(raw(208689), 10.2, 11.3, .05, .3))
save('cup', cut(raw(406716), .4, 1.1)); save('spoon', cut(raw(418508), 1.95, 2.9)); jw = raw(431156); [save(f'bangle{i}', cut(jw, a, a + .55, .01, .2)) for i, a in enumerate((.95, 1.4, 3.3, 4.4))]; save('fire', loop(raw(394754), 24))
hw = raw(406270); save('knock', room(pad(speed(cut(hw, 0, .6), .72), speed(cut(raw(332661), 0, .45), 1.3) * .5), .4, .25)); dr = raw(364106); sl = raw(138084); save('slide', cut(dr, .02, .85)); a = [cut(sl, 0, None)]; o = onsets(sl, 6, 1.5, .8); save('slam', room(pad(o[1], speed(cut(raw(332661), 0, .45), 1.1) * .6), .5, .28)); lt = raw(125343); ol = onsets(lt, 2, 1.0, .45); save('bolt', room(pad(ol[0], speed(ol[0], .7) * .5), .3, .2))

# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bell = raw(330136); gong = raw(389783)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .6)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('shimmer', cut(bell, .2, 2.4, .05, 1)); save('stopthud', room(pad(speed(cut(thud, 0, .45), .8), speed(cut(hw, 0, .5), .6) * .7), .5, .3))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(pad(speed(cut(thud, 0, .4), .85), 0 * thud[:1]), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7
for name, bpm in (('heart_slow', 62), ('heart_fast', 112)): b = 60 / bpm; beat = np.zeros(int(b * SR)); q = pad(lub, at(dub, min(.27, b * .42))); m = min(len(q), len(beat)); beat[:m] = q[:m]; save(name, np.tile(fade(beat, .001, .04), int(16 / b)))

# ---------------------------------------------------------------- the music: recorded cellos, violins and a didgeridoo, following the story's tension
TEN = [(0, .5), (2.2, .45), (3.3, .2), (6.4, .17), (9.9, .17), (10.3, .3), (12.2, .2), (13.6, .22), (14.5, .36), (16.4, .5), (17.3, .2), (21.3, .22), (22.4, .3), (24.2, .4), (25.2, .6), (27.6, .66), (29.4, .85), (30.3, .7), (31.2, .3), (33.6, .24), (34.6, .34), (37.5, .4), (39.8, .4), (40.55, .3), (40.9, .03), (43.5, .03), (44.05, .5), (45.2, .42), (47.6, .5), (48.8, .7), (50.6, .86), (51.5, 1), (53.4, .95), (53.62, .9), (53.7, .02), (54.9, .05), (55.2, .6), (56.0, .85), (57, .5)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .56), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(c2, LEN), -21) + .8 * rms(ring(semi(c2, 1), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 7), LEN, .9), -23)                       # C, D flat, G: never at rest
trem = rms(ring(semi(e2, -4), LEN), -21) + .9 * rms(ring(semi(f3, -5), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 1), LEN, .8), -22)
high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
sw = .82 + .18 * np.sin(2 * np.pi * t * 7 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3)
b = 1.0; mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; save('score', mus + lp(w, 5000) * np.clip(ten / .06, .15, 1), -3)
print('sounds:', len(os.listdir(O)))
