#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 73.2; N = int(LEN * SR)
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
def room(x, sec=.5, wet=.25, low=4000):          # a narrow stone lane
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

# ---------------------------------------------------------------- the hero sound: shoes on wet stone, one by one, a crowd of them, and four hundred in one step
st = [cut(hp(raw(422756), 60), 0, .5, .002, .15), cut(hp(raw(422762), 60), 0, .45, .002, .15)] + onsets(hp(raw(431902), 70), 5, .4, .32) + onsets(hp(raw(138093), 90), 5, .4, .3) + onsets(hp(raw(62304), 60), 3, .5, .3); st = [norm(x) for x in st]
heel = [norm(x) for x in onsets(raw(153282), 6, .22, .24)]; knock = norm(cut(raw(406270), 0, .5, .002, .2)); low = lp(norm(cut(raw(332661), 0, .4, .002, .15)), 300)
for j in range(12): save(f'foot{j}', room(pad(st[j % len(st)], heel[j % len(heel)] * .55, low * .4), .35, .2, 5000))
hard = lambda x, k=2.2: np.tanh(1.6 * norm(x * .5 + k * hp(x, 500), 0))          # the knock of a sole on stone, which a phone can play
save('tap', room(pad(hard(pad(st[0], heel[1])), low * .3), .7, .34, 4500)); save('tap2', room(pad(hard(pad(st[1], heel[3])), low * .3), .7, .34, 4500))
bd = [norm(x) for x in onsets(hp(raw(405112), 60), 5, .6, .4)]
def rain(sec, n, spread, wood=0, seed=1, dry=.3):
    r = np.random.default_rng(seed); y = np.zeros(int((sec + 1) * SR))
    for b in range(int(sec / .4)):
        for q in range(n):
            t = b * .4 + (r.normal(0, spread) if spread < .1 else r.uniform(0, .4)); x = (bd[r.integers(len(bd))] if r.random() < wood else st[r.integers(len(st))]); x = speed(x, r.choice([.82, .9, 1, 1.1, 1.2])) * r.uniform(.25, 1) ; k = int(max(0, t % sec) * SR); y[k:k + len(x)] += x[:len(y) - k]
        if spread < .1: k = int(b * .4 * SR); y[k:k + len(low)] += low * 5
    e = int(sec * SR); y[:len(y) - e] += y[e:]; return room(y[:e], .8, dry, 4000)[:e]
save('many', rain(8, 14, 1, 0, 2)); save('many_big', rain(8, 34, 1, .3, 3)); u = rain(8, 30, .016, .45, 4, .5); save('unison', norm(u) + .9 * hp(norm(u), 500), -1); save('few', rain(8, 5, 1, 0, 5))
# ---------------------------------------------------------------- drum, shawm, sticks
dr = norm(cut(raw(375411), 0, .5, .001, .2)); tim = norm(cut(hp(raw(373935), 60), 0, .7, .002, .4))
for j, k in enumerate((.62, .66, .6, .64)): save(f'drum{j}', room(pad(norm(speed(dr, k)), speed(tim, .95 + .03 * j) * .45), .45, .25))
save('stick_fall', room(pad(norm(cut(raw(406272), 0, .4, .001, .15)), at(speed(norm(cut(raw(406272), 0, .3, .001, .15)), 1.3) * .5, .17), at(speed(norm(cut(raw(406270), 0, .3, .001, .15)), 1.6) * .4, .27), at(speed(norm(cut(raw(406272), 0, .3, .001, .15)), 1.5) * .25, .34)), .4, .3))
ob = {'A#3': raw(373647), 'A#4': raw(373639), 'F4': raw(373644), 'D4': raw(373599), 'D5': raw(373591)}
def note(k, sec, semi_=0): x = ob[k]; x = speed(hp(x, 150), 2 ** (semi_ / 12)); x = x[int(.05 * SR):]; x = x[:int(sec * SR)]; return fade(norm(x), .012, .06)
TUNE = [('F4', .4, -3), ('F4', .2, 0), ('F4', .2, -1), ('F4', .4, -3), ('A#4', .4, -1), ('F4', .4, 2), ('F4', .2, 0), ('F4', .2, -1), ('F4', .8, -3)]; y = np.zeros(int(3.3 * SR)); t0 = 0      # a small sad round dance in D minor
for k, d, q in TUNE: x = note(k, d * .95, q); a = int(t0 * SR); y[a:a + len(x)] += x; t0 += d
save('shawm', room(lp(y, 5200), .7, .3))
# ---------------------------------------------------------------- people
save('laugh_w', cut(hp(raw(433921), 150), 0, 2.0, .02, .3)); save('chatter', cut(hp(raw(118487), 150), .5, 3.4, .1, .4)); save('oldlaugh', hp(raw(166142), 100)); wc = hp(raw(238250), 140); save('sob_w', room(cut(wc, .3, 3.3, .04, .4), .5, .2)); save('sob_w2', room(cut(wc, 3.3, 6.6, .04, .4), .5, .2)); sf = hp(raw(368388), 140); save('sob_f', room(cut(sf, 2.9, 7.3, .1, .5), .5, .2)); save('sob_f2', room(cut(sf, 7.4, 12.9, .1, .6), .6, .25)); cm = hp(raw(343411), 90); save('sob_m', room(cut(cm, .5, 3.6, .05, .4), .5, .2)); save('sob_m2', room(cut(cm, 4.0, 7.2, .05, .5), .5, .2)); kc = hp(raw(237419), 200); save('kid', room(cut(kc, 1.0, 3.8, .05, .4), .5, .2))
save('scream_crowd', room(cut(hp(raw(124022), 120), 1.0, 13, .3, 1.2), .8, .3)); save('scream_w', room(cut(hp(raw(222537), 150), 0, 2.6, .01, .5), .8, .3)); save('scream_w2', room(cut(hp(raw(222584), 150), 0, None, .01, .4), .8, .3)); save('scream_m', room(cut(hp(raw(222589), 100), 0, None, .01, .4), .8, .3)); save('mob', room(cut(hp(raw(316640), 120), .2, 11.8, .5, 1.5), .9, .35)); save('crowd_gasp', room(cut(hp(raw(324895), 120), 3.2, 5.6, .05, .5), .5, .25))
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(363586), 0, 1.3, .01, .2)); save('gasp3', cut(raw(318078), 0, 1.0, .01, .2)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); save('sigh', cut(raw(434549), .7, 2.3, .05, .4)); wh = hp(raw(193815), 500); save('whisper', room(cut(wh, 3.4, 10.4, .3, .8), .9, .4)); save('whisper_all', room(norm(cut(hp(raw(144904), 400), .4, 9.4, .3, 1)), .9, .4))
save('silent_scream', room(fade(speed(norm(cut(hp(raw(222537), 150), 0, 2.6)), .62) * np.linspace(1, .4, len(speed(cut(raw(222537), 0, 2.6), .62))), .02, .8), 1.4, .6, 3000))
# ---------------------------------------------------------------- things
wr = hp(raw(235503), 700); save('quill', cut(wr, 6.0, 9.2, .03, .2)); [save(f'hammer{i}', room(x, .4, .3)) for i, x in enumerate(onsets(hp(raw(420105), 120), 4, .35, .3))]; cn = hp(raw(363089), 300); save('coins', cut(cn, 1.5, 2.6, .004, .3)); save('coin', norm(raw(400113))); bl = raw(76405); save('bell', cut(bl, 0, 4.3, .002, 1.5)); save('bell_low', speed(cut(bl, 0, 4.3, .002, 1.2), .72)); save('bell_far', lp(room(cut(raw(153580), 4.4, 12.0, .05, 1.5), 1.6, .6), 1800))
save('halberd', room(pad(norm(cut(hp(raw(326800), 200), 0, None, .001, .3)), norm(cut(raw(406270), 0, .5, .001, .2)) * .6, at(norm(cut(hp(raw(326848), 200), 0, None, .001, .3)) * .35, .05)), .9, .4)); rs = raw(208689); [save(f'cloth{i}', cut(rs, a, b, .04, .25)) for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1)))]; save('candle', cut(hp(raw(406645), 200), 2.7, 3.35, .02, .2)); save('crows', cut(hp(raw(414320), 200), 9.2, 13.4, .1, .8)); save('fall', room(pad(norm(cut(raw(332661), 0, None, .002, .1)), at(norm(cut(rs, 4.2, 5.0, .02, .2)) * .5, .02), at(norm(speed(cut(raw(332661), 0, None, .002, .1), .8)) * .6, .24)), .3, .2))
fl = hp(raw(280205), 120); save('flags', ring(fl, LEN)); save('wind', ring(lp(hp(raw(386574), 60), 1800), LEN)); save('splash', cut(hp(raw(249911), 400), 1.35, 1.75, .003, .2))
# ---------------------------------------------------------------- hits, heart
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); gong = raw(389783)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .72)) * .6, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_big', pad(norm(cut(imp, 0, 4, .002, 1.6)), norm(speed(cut(vio2, 0, 2.8), .66)) * .75, at(norm(speed(cut(vio, 0, 2.3), .95)) * .5, .03), norm(speed(cut(gong, 0, 6, .002, 2), .8)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.12)) * .7), .01, .6))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.8); save('heart', pad(lub, at(speed(lub, 1.22) * .7, .17)))
# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo, on the story's tension. A drone only while the voice says there is no music; nothing at all when the drum stops
TEN = [(0, .2), (1.4, .22), (3.4, .3), (5.2, .34), (6.3, .8), (7.6, .66), (9.5, .4), (12.5, .42), (13.6, .55), (16.8, .7), (18.2, .34), (19.6, .3), (20.4, .6), (20.75, .95), (21.6, .74), (22.8, .56), (24.5, .7), (25.5, .9), (27.5, 1), (30.6, .86), (31.6, .52), (33.4, .74), (34, .5), (36.2, .56), (38.5, .42), (40.8, .4), (42.6, .48), (44.2, .76), (46.5, .95), (48.3, .8), (49.7, .6), (50.4, .8), (51.4, .98), (51.5, .02), (54.45, .02), (55.0, .7), (55.6, .9), (57, 1), (58.2, .74), (59.4, .5), (61.7, .56), (62.5, .5), (63.9, .3), (65.2, .3), (67.5, .34), (69.6, .36), (70.6, .5), (71.2, .8), (72.4, .5), (73.2, .2)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .56), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .63), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(semi(c2, 2), LEN), -21) + .7 * rms(ring(semi(c2, 5), LEN, 1.1), -21) + .6 * rms(ring(semi(c2, 9), LEN, .9), -23); trem = rms(ring(semi(e2, -2), LEN), -21) + .9 * rms(ring(semi(f3, -2), LEN, 1.2), -21) + .8 * rms(ring(semi(e2, -1), LEN, .8), -22); high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
sw = .8 + .2 * np.sin(2 * np.pi * t / .8 / 4) ; pul = .72 + .28 * np.exp(-((t / .4) % 1) * 3.2); mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 * pul + high * q(.55, 1) * .9 + hrm * .7 * q(.05, .3)
mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000) * np.clip(ten / .06, .1, 1)
env = np.sqrt(np.maximum(1e-12, np.interp(t, np.arange(0, LEN, .25), [np.mean(np.take(mus, np.arange(int((q_ - 1) * SR), int((q_ + 1) * SR), 7), mode='wrap') ** 2) for q_ in np.arange(0, LEN, .25)]))); FLOOR = .8 * env.max(); keep = np.clip((ten - .06) / .1, 0, 1); mus = mus * (1 + keep * np.clip(FLOOR / env - 1, 0, 3)); save('score', mus, -3); print('sounds:', len(os.listdir(O)))
