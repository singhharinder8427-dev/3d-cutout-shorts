#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 57.9; N = int(LEN * SR)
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
def room(x, sec=.5, wet=.25, low=4000):          # open road, a short slap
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

# ---------------------------------------------------------------- engines, road, wind
def eq(x, lo, hi): return lp(hp(x, lo), hi)
save('jeep', ring(eq(pad(rms(ring(raw(149193), LEN), -20), .5 * rms(ring(raw(186936), LEN, 1), -22)), 110, 3400), LEN))
tk = rms(ring(speed(raw(125169)[int(2.4 * SR):], .74), LEN), -20) + .8 * rms(ring(speed(raw(186936), .6), LEN, 1.1), -21); save('truck', ring(eq(tk, 80, 2800), LEN))
rv = raw(256808); save('rev', fade(eq(speed(cut(rv, 1.2, 6.8), .95), 60, 4200), .5, .8)); save('strain', fade(np.concatenate([speed(cut(raw(162188), 3.2 + k * .16, 3.62 + k * .16, .02, .02), .8 + .07 * k) for k in range(9)]), .3, .5))
off = speed(cut(raw(125169), 3, 5.2, .02, .02), .74); n = len(off); y = np.concatenate([speed(off[k * n // 7:(k + 1) * n // 7], 1 - .11 * k) * (1 - .11 * k) for k in range(7)]); save('engine_off', fade(eq(y, 45, 2400), .05, .5))
save('wind', ring(eq(raw(69509), 90, 3000), LEN)); save('air', ring(lp(raw(386574), 1500), LEN)); save('crickets', ring(hp(raw(129678), 900), LEN)); rush = eq(pad(speed(raw(69509), .8), .6 * np.tile(raw(386574), 2)[:len(speed(raw(69509), .8))]), 120, 5200); save('pass', fade(cut(rush, 0, 3.4), 1.3, 1.4))
# ---------------------------------------------------------------- horns: the brass bulb horn (a short trumpet note squeezed through a small pipe) and the car behind
q = eq(cut(raw(374117), .02, .34, .01, .1), 260, 4200); mu = eq(cut(raw(374056), .3, .62, .012, .1), 500, 5200); pon = lambda k: norm(np.tanh(pad(norm(speed(q, k * 1.36)), .55 * norm(speed(mu, k * .71))) * 2.4)); save('bulb', room(pad(pon(1), at(pon(.8) * .85, .15)), .25, .14, 5000))
ch = raw(118070); ch2 = raw(433578); h = lambda d: pad(norm(cut(ch2, .1, .1 + d, .008, .06)), norm(speed(cut(ch2, .1, .1 + d * 1.2, .008, .06), 1.2)) * .7); save('car', room(h(.34), .3, .15, 5500)); save('car_far', lp(room(h(.5), 1.0, .6, 2000), 1700))
# ---------------------------------------------------------------- brakes, pedal, handbrake
ab = raw(388568); save('airbrake', fade(pad(norm(cut(ab, .05, 2.4, .004, .8)), at(norm(raw(367125)) * .8, .18), norm(eq(speed(raw(233557), .62), 300, 3500)[:int(1.1 * SR)]) * .35), .004, .7)); save('hiss', fade(hp(raw(367125), 500), .01, .6)); save('squeal', fade(eq(speed(raw(233557), .7), 300, 4200), .05, .5))
wd, wd2, thud = raw(406270), raw(406272), raw(332661); save('pedal', pad(norm(lp(speed(cut(thud, 0, .4), 1.1), 900)), norm(speed(cut(wd, 0, .4), .7)) * .7)); save('ratchet', pad(norm(raw(200974)), norm(raw(173007)) * .5)); save('knock', speed(cut(wd2, 0, .4), .8)); save('grab', norm(cut(raw(208689), 8.0, 8.7, .02, .2)))
rs = raw(208689); [save(f'cloth{i}', cut(rs, a, b, .04, .25)) for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1)))]
# ---------------------------------------------------------------- the paint: runs off, climbs, drips
vs, sl, sq = raw(315931), raw(365844), raw(148972); m = pad(norm(speed(vs, .55)), at(norm(eq(cut(sl, 4.2, 5.4, .03, .3), 150, 6000)) * .55, .05), at(norm(speed(sq, .7)) * .5, .28)); save('run', room(fade(m, .02, .3), .3, .2)); save('climb', room(fade(m[::-1].copy(), .06, .12), .3, .2)); m2 = pad(norm(speed(vs, .7)), at(norm(eq(cut(sl, 13.2, 14.3, .03, .3), 150, 6000)) * .55, .03), at(norm(speed(sq, .85)) * .45, .2)); save('climb2', room(fade(m2[::-1].copy(), .05, .1), .3, .2))
dr = [onsets(hp(raw(i), 300), n, .22, .3) for i, n in ((166958, 2), (166955, 3), (166950, 2), (138073, 2))]
for j, x in enumerate([y for l in dr for y in l]): save(f'drip{j}', room(pad(norm(x), norm(speed(x, .6)) * .5), .3, .2, 6000))
# ---------------------------------------------------------------- people
save('laugh', cut(hp(raw(336534), 90), 1.6, 3.6, .03, .3)); save('laugh2', cut(hp(raw(166139), 90), .3, None, .03, .15)); cr = raw(391362); save('sob', room(fade(speed(cut(cr, 0, 2.6), .93), .04, .5), .4, .15)); save('sob2', room(fade(speed(cut(cr, 2.4, 3.9), .9), .04, .4), .4, .15)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); save('pant', cut(raw(163383), 0, 4.2, .05, .3))
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(318077), 0, None, .01, .2)); save('noair', fade(hp(pad(norm(raw(318077)) * .7, norm(cut(br, .3, 1.5)) * .8), 900), .03, .3))
imp, boom = raw(430977), raw(255111); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('bell', cut(raw(330136), .2, 2.4, .05, 1))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.6); dub = speed(lub, 1.22) * .7; q = pad(lub, at(dub, .2))
def beat(name, sec, r0, r1):
    y = np.zeros(int((sec + 1) * SR)); tt = 0
    while tt < sec - .3: k = int(tt * SR); y[k:k + len(q)] += q[:len(y) - k]; tt += 60 / np.interp(tt, [0, sec], [r0, r1])
    save(name, y[:int(sec * SR)])
beat('heart1', 6.0, 66, 84); beat('heart2', 15.0, 78, 138); beat('heart3', 12.4, 96, 144)
# ---------------------------------------------------------------- the music: recorded cellos, violins and a didgeridoo on the story's tension; two half steps that never land
TEN = [(0, .6), (3, .5), (4.6, .36), (8.3, .42), (9.5, .7), (11.1, .82), (12, .5), (14, .5), (15.8, .62), (17.2, .74), (17.92, .6), (18.02, .05), (19.15, .05), (19.6, .3), (21.5, .34), (23.2, .58), (25.3, .62), (28.2, .66), (30.6, .7), (31.8, .84), (33, 1), (35, .95), (36.7, .9), (37.4, .34), (38.4, .3), (40.2, .34), (40.9, .6), (42.3, .88), (42.8, .5), (43.8, .5), (44.4, .85), (45.3, .7), (48.6, .85), (50.2, .74), (52.4, .95), (53.8, .95), (54.55, .7), (54.68, .03), (55.24, .03), (55.6, .5), (56.4, .85), (57.2, .8), (57.9, .6)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .56), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(semi(c2, -2), LEN), -21) + .7 * rms(ring(semi(c2, -1), LEN, 1.1), -23) + .6 * rms(ring(semi(c2, 4), LEN, .9), -23)                       # B flat, B, E: half steps that never land
trem = rms(ring(semi(e2, -6), LEN), -21) + .9 * rms(ring(semi(f3, -7), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, -1), LEN, .8), -22)
high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
sw = .74 + .26 * np.sin(2 * np.pi * t * 31 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3)
b = 1.0; mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000) * np.clip(ten / .06, .15, 1)
# the bed never sinks far under the voice (HI-F5): quiet stretches are lifted to a floor, except the two planned near silences
mus = hp(mus, 170) * 1.25 + .3 * mus          # weight where a phone plays it
env = np.sqrt(np.maximum(1e-12, np.interp(t, np.arange(0, LEN, .25), [np.mean(np.take(mus, np.arange(int((q_ - 1) * SR), int((q_ + 1) * SR), 7), mode='wrap') ** 2) for q_ in np.arange(0, LEN, .25)])))
FLOOR = .95 * env.max(); keep = np.clip((ten - .04) / .08, 0, 1); mus = mus * (1 + keep * (np.maximum(1, FLOOR / env) - 1)); save('score', mus, -3)
print('sounds:', len(os.listdir(O)))
