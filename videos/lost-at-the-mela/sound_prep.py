#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 60.8; N = int(LEN * SR)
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

# ---------------------------------------------------------------- the fair: people, laughter, rides; and two memories in a warmer key
pr, ch, cr = hp(raw(320469), 120), hp(raw(340962), 200), hp(raw(340928), 150)
save('fair', ring(pad(rms(ring(pr, LEN, 1.2), -20), rms(ring(ch, LEN), -25), rms(ring(speed(cr, .92), LEN, 1.2), -25)), LEN))
save('harp', fade(raw(415435), .02, 1.5)); save('harp2', cut(raw(415439), .3, 6.5, .1, 2)); gg = raw(367493); save('giggle', cut(hp(gg, 200), 1.2, 1.95, .02, .15)); save('giggle_low', room(speed(cut(hp(gg, 200), 1.2, 1.95, .02, .15), .78), 1.0, .5))
# ---------------------------------------------------------------- the hero sound: the horn. A feedback squeal, its hum, and a child's sob through it
tone = raw(22410); sq = pad(fade(speed(tone, .92), .12, .3), fade(speed(tone, 1.38) * .25, .3, .5)); horn = lambda x: np.tanh(norm(lp(hp(x, 700), 3600), 0) * 2.2)
save('squeal', room(horn(sq[:int(.95 * SR)] * np.interp(np.arange(int(.95 * SR)) / SR, [0, .1, .4, .95], [.1, 1, .5, 0])), .5, .3)); save('click', room(horn(cut(raw(406071), 0, .25, .001, .1)), .3, .3))
wh = raw(318078); sob1 = speed(cut(wh, .35, .97, .04, .1), 1.24); sob2 = speed(cut(wh, .35, .97, .04, .1), 1.36); sobs = pad(sob1, at(sob2 * .8, .62), at(sob1 * .9, 1.25)); save('sob', room(sobs, .3, .15)); save('sob_horn', room(horn(sobs), .5, .3))
# ---------------------------------------------------------------- ice, syrup, hands, steps
ic, sp, sl = raw(406071), raw(402402), raw(365844); save('gola', room(pad(norm(ic), at(norm(sp) * .8, .02), at(norm(speed(sp, .7)) * .5, .05), at(norm(speed(ic, 1.5)) * .35, .09)), .3, .15)); O6 = onsets(hp(sl, 150), 6, .5, .5); [save(f'stick{i}', x) for i, x in enumerate(O6)]
dt = pad(lp(hp(raw(397332), 70), 2600), 0 * raw(397332)); [save(f'step{i}', x) for i, x in enumerate(onsets(dt, 8, .3, .28))]; bf = onsets(hp(raw(397332), 90), 5, .5, .3); [save(f'drag{i}', speed(x, .6)) for i, x in enumerate(bf)]
rs = raw(208689); [save(f'cloth{i}', cut(rs, a, b, .04, .25)) for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1)))]; save('grip', pad(norm(cut(rs, 8.0, 8.7, .01, .2)), norm(speed(O6[2], .6)) * .8)); save('bangles', cut(hp(raw(171037), 800), .1, 1.0, .01, .4)); save('swoosh', raw(402204)); save('tear', pad(norm(raw(402204)), at(norm(O6[0]) * .9, .02), at(norm(cut(rs, 4.2, 4.8, .01, .2)) * .8, .03)))
save('drop', room(speed(norm(onsets(hp(sp, 300), 1, .3, .3)[0]), 1.7), .4, .3))
# ---------------------------------------------------------------- people
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(318077), 0, 1.2, .01, .2)); save('gasp_child', cut(speed(raw(333412), 1.2), .1, 1.0, .02, .2)); save('breath', cut(raw(434548), .2, 9.4, .05, .3)); save('sigh', cut(raw(434549), .7, 2.3, .05, .4)); save('child_breath', room(raw(353154), .8, .35)); save('kids', cut(hp(raw(416703), 200), 0, 1.6, .05, .4))
# ---------------------------------------------------------------- the wheel's motor runs down, and starts again
go = hp(raw(182328), 60); save('motor_down', fade(speed(go, 1.5), .02, .8)); save('motor_up', fade(speed(go, 3.2)[::-1], .05, .05))
# ---------------------------------------------------------------- its voice: the take's own last line, seven semitones deeper, breathy
vw = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '57.40', '-t', '2.45', '-i', f'{V}/vo.wav', '-ac', '1', '-af', 'asetrate=48000*0.6674,aresample=48000,atempo=1.4983', '-f', 'f32le', '-ar', '48000', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64); save('double', room(fade(vw[:int(2.4 * SR)], .01, .1), 1.1, .5, 3000))
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); bell = raw(330136)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('shimmer', cut(bell, .2, 2.4, .05, 1))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.6); dub = speed(lub, 1.22) * .7; q = pad(lub, at(dub, .2))
def heart(sec, a, b):
    y = np.zeros(int((sec + 1) * SR)); tt = 0
    while tt < sec - .3: k = int(tt * SR); y[k:k + len(q)] += q[:len(y) - k]; tt += 60 / (a + (b - a) * tt / sec)
    return y[:int(sec * SR)]
save('heart1', heart(6.6, 66, 82)); save('heart2', heart(13.8, 72, 142)); save('heart3', heart(3.0, 70, 96))
# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo on the story's tension; silent once, after "ठंडा था!"
TEN = [(0, .3), (2.4, .28), (4.5, .24), (5.4, .3), (8.4, .3), (9.5, .5), (11.2, .66), (12.9, .6), (14.8, .7), (16.6, .74), (19.2, .82), (19.7, .6), (20.2, .26), (21.6, .36), (22.7, .72), (23.9, .5), (24.7, .64), (25.4, .3), (26.5, .24), (27.9, .3), (28.6, .66), (31, .7), (32.6, .76), (33.3, .95), (35.8, .82), (38.2, .8), (39.7, .92), (42.1, 1), (43.9, .82), (45, .5), (46.8, .3), (49.3, .32), (50, .6), (51.8, .72), (53.3, .85), (53.8, .5), (53.95, .02), (54.38, .02), (55, .5), (56.4, .7), (57.4, .78), (59.4, .95), (59.9, .8), (60.3, .5), (60.8, .3)]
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
FLOOR = .72 * env.max(); keep = np.clip((ten - .04) / .08, 0, 1); mus = mus * (1 + keep * (np.maximum(1, FLOOR / env) - 1)); save('score', mus, -3)
print('sounds:', len(os.listdir(O)))
