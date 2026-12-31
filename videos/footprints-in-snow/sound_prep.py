#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(23); LEN = 69.35; N = int(round(LEN * SR))
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{V}/sfx_sources.md').read(), re.M)) if os.path.exists(f'{V}/sfx_sources.md') else {}
USED = []
def raw(i):
    p = f'{V}/out/raw/{i}.wav'; USED.append(str(i))
    if not os.path.exists(p): subprocess.run(['curl', '-s', '-L', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{SRC[str(i)]}/{i}.wav'], check=True)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(np.float64)
def fade(y, fi=.005, fo=.03): y = y.copy(); a, b = min(len(y), int(fi * SR)), min(len(y), int(fo * SR)); y[:a] *= np.linspace(0, 1, a); y[len(y) - b:] *= np.linspace(1, 0, b); return y
def cut(x, a, b=None, fi=.005, fo=.03): return fade(x[int(a * SR):int(b * SR) if b else None], fi, fo)
def speed(x, k): f = Fraction(1 / k).limit_denominator(60); return resample_poly(x, f.numerator, f.denominator)
def hp(x, f): return sosfiltfilt(butter(3, f, 'hp', fs=SR, output='sos'), x)
def lp(x, f): return sosfiltfilt(butter(3, f, 'lp', fs=SR, output='sos'), x)
def norm(x, db=-3): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def rms(x, db): return x / (np.sqrt((x ** 2).mean()) + 1e-9) * 10 ** (db / 20)
def room(x, sec=.5, wet=.25, low=4000):
    n = int(sec * SR); ir = lp(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec), low); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir); y = np.zeros(len(w)); y[:len(x)] = x; return y + wet * w
def pad(*xs): n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def at(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def loop(x, sec, xf=.6):
    k = int(min(xf, len(x) / SR / 3) * SR); y = x[:len(x) - k].copy(); r = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(r) + x[len(x) - k:] * np.sqrt(1 - r); return np.tile(y, int(sec * SR / len(y)) + 2)[:int(round(sec * SR))]
def ring(x, sec, xf=1.5):
    k = int(xf * SR); y = loop(x, sec + xf); r = np.linspace(0, 1, k); n = int(round(sec * SR)); z = y[:n].copy(); z[:k] = z[:k] * np.sqrt(r) + y[n:n + k] * np.sqrt(1 - r); return z
def save(name, x, db=-3):
    x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]

# ---------------------------------------------------------------- HERO: heavy steps on the boards overhead, heard from below
bo = onsets(raw(392483), 6, .25, .3); th0 = raw(332661); crk = raw(164494); wd = onsets(raw(106135), 5, .5, .5)
for i, (k, b) in enumerate(((.62, bo[1]), (.6, bo[3]), (.58, bo[4]))): save(f'over{i}', room(pad(norm(lp(speed(b, k), 1500)), norm(lp(cut(th0, 0, .5, .002, .2), 700)) * .95, at(norm(cut(crk, (.68, 1.2, .72)[i], (1.15, 1.7, 1.2)[i], .01, .25)) * .55, .05), norm(lp(speed(wd[i], .8), 1800)) * .6), .55, .34))
save('grit', hp(cut(raw(390849), 1, 2.1, .02, .8), 1200)); save('board', room(speed(cut(crk, .66, 1.75, .02, .3), .8), .4, .25))
st = raw(265754); [save(f'stair{i}', pad(cut(st, a, a + .55, .01, .25), norm(lp(cut(th0, 0, .3, .002, .15), 500)) * .12)) for i, a in enumerate((4.65, 5.9, 6.15, 8.75, 9.05))]
# ---------------------------------------------------------------- feet: snow and stone outside, boards inside
for i, x in enumerate(onsets(hp(raw(420552), 200), 8, .22, .3)): save(f'snow{i}', x)
for i, x in enumerate(onsets(hp(raw(379207), 200), 6, .3, .32)): save(f'snow{i + 8}', x)
for i, x in enumerate(onsets(hp(raw(392483), 180), 8, .16, .22)): save(f'stone{i}', x)
for i, x in enumerate(wd): save(f'wood{i}', x)
# ---------------------------------------------------------------- lock, keys, paper, straw, lantern, tiles, pencil
lk = raw(164649); save('lock', pad(lk, at(cut(raw(386213), 0, .5) * .5, .05))); save('lock2', speed(cut(lk, .05, .5), .9)); save('chain', room(cut(raw(386213), 0, .8, .003, .3), .8, .3)); save('key', room(raw(336198), .5, .25)); save('key2', raw(411179)); save('nailtap', norm(cut(raw(406270), 0, .3, .002, .15)))
nw = raw(332112); save('paper', cut(nw, .1, 1.0, .02, .2)); save('paper2', cut(nw, 1.95, 3.0, .03, .3)); np_ = raw(429508); save('paper3', cut(np_, 1.9, 2.8, .03, .3)); save('sheets', loop(cut(np_, 3.2, 6.6, .1, .3), 5))
lf = raw(390849); save('hay', hp(cut(lf, 2, 3.3, .08, .5), 500)); save('hay2', pad(hp(cut(lf, 4, 5.2, .1, .5), 500), at(norm(hp(cut(raw(208689), 9.0, 10.0, .05, .3), 600)) * np.abs(lf).max(), .1))); save('rake', pad(norm(hp(cut(lf, 5, 6.1, .06, .4), 700)), norm(hp(cut(raw(280205), 1.2, 2.0, .05, .3), 900)) * .6)); sq = raw(93782); save('bail', cut(sq, .3, .75)); save('bail2', cut(sq, 2.6, 3.0)); save('tile', room(pad(norm(cut(raw(418513), 2.05, 3.0, .02, .3)), norm(speed(cut(raw(418513), 2.3, 3.1, .02, .3), .7)) * .8), .4, .25))
pc = raw(426376); save('pencil', cut(pc, 0, .4, .01, .1)); save('cloth', cut(raw(280205), 1.2, 2.0, .03, .3)); save('rustle', cut(raw(208689), 9.0, 10.0, .05, .3)); save('rustle2', cut(raw(208689), 12.0, 13.0, .05, .3)); save('clock', loop(raw(417593), 24)); save('crows', cut(raw(391841), 3, 7.5, .1, .8)); save('crow1', cut(raw(391841), .3, 1.6, .05, .4)); save('birds', cut(raw(260124), 0, .1))
save('murmur', loop(lp(raw(260124), 1600), 12)); save('wind', loop(raw(69509), 24)); save('gust', cut(raw(386574), 0, 7.9, .5, 1.2)); wh = raw(422863); save('whistle', cut(wh, .6, 5.2, .6, 1.4)); save('drafts', loop(lp(cut(raw(69509), 0, None), 1400), 14))
# ---------------------------------------------------------------- doors
dr = raw(104098); save('door', room(speed(cut(dr, .1, 1.9, .03, .2), .72), .6, .3)); bd = raw(273466); save('barn', room(speed(cut(bd, 2.4, 4.6, .05, .5), .9), .6, .3)); save('hinge', room(speed(cut(raw(104096), .2, 2.0, .03, .5), .85), .7, .35)); sm_ = raw(138084); i = int(np.abs(sm_[:int(3 * SR)]).argmax()) / SR; save('slam', room(cut(sm_, max(0, i - .03), i + .9, .003, .4), .6, .3)); save('creak', room(speed(cut(raw(159645), 3.6, 5.0), .7), .4, .25)); save('creak2', room(speed(cut(raw(159645), .55, 1.6), .6), .5, .3)); lt = raw(125343); save('latch', cut(lt, 4.55, 5.1, .005, .15)); save('bolt', cut(lt, 7.45, 7.95, .005, .15))
# ---------------------------------------------------------------- people: breath, gasps, one breath close by in the dark
for i, (k, a, b) in enumerate(((344407, 0, .7), (344416, 0, .8), (344417, 0, .7), (344415, .1, .6))): save(f'gasp{i}', cut(raw(k), a, min(b, len(raw(k)) / SR), .01, .1))
save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); save('gasp_woman', cut(raw(318078), .35, 1.0, .02, .15)); save('sigh', cut(raw(399642), 1.3, 2.6, .05, .3)); save('sigh2', cut(raw(399641), 1.05, 2.1, .05, .3)); save('breath', raw(434548)); save('breath2', raw(434549)); save('pant', loop(raw(409743), 6, .3)); ex = raw(398944); save('cold_breath', room(speed(cut(ex, .2, 1.65, .05, .3), .62), 1.4, .5)); hb = raw(396048); save('his_breath', room(lp(speed(cut(hb, .3, 2.1, .1, .5), .78), 3200), .5, .15)); save('inhale', room(speed(cut(raw(394732), .5, 1.6, .1, .1), .8), .6, .25)); save('whisper', room(speed(raw(316797), .85), 1.2, .4)); ns = raw(432996) if '432996' in SRC else None
if ns is not None: save('snore', lp(loop(ns, 5, .3), 900))

# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bb = raw(330136); gong = raw(389783); bowl = raw(271370)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); hl = (pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .6)) * .6)); save('hit_low', hl - .55 * lp(hl, 90)); save('stab', norm(cut(vio2, 0, 2.2, .002, .6))); save('stab2', norm(speed(cut(vio, 0, 2.2, .002, .6), 1.12)))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; save('riser', pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)))
save('bellbow', room(cut(bb, 0, None, .05, 1.5), 2, .5)); save('gong', cut(speed(gong, .8), 0, 8, .003, 3)); save('ice', room(speed(cut(glass, 0, 3, .01, 1), .5), 2, .6)); save('bowl', cut(bowl, 0, min(6, len(bowl) / SR), .003, 2)); gl = raw(396536); save('glassbow', room(cut(gl, 0, min(5, len(gl) / SR), .3, 1), 1.5, .4))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7; lb = pad(lub, at(dub, .24)); save('lub', lb - .5 * lp(lb, 80))

# ---------------------------------------------------------------- the music: recorded cellos, violins and a didgeridoo, following the story's tension
TEN = [(0, .62), (1.2, .8), (2.2, .42), (3.6, .45), (5.0, .6), (6.4, .74), (7.3, .5), (8.9, .66), (10.2, .55), (10.9, .22), (12.6, .16), (13.6, .45), (14.85, .78), (15.98, .95), (16.5, .6), (18, .7), (19.6, .8), (20.9, .55), (21.6, .2), (24, .24), (26.4, .16), (27.4, .45), (28.3, .62), (29.2, .36), (31.6, .44), (32.6, .62), (33.4, .3), (35.6, .34), (36.8, .66), (37.4, .3), (39, .5), (40.4, .78), (41.2, .45), (42.6, .6), (44.7, .72), (46.8, .6), (49.4, .5), (50.8, .66), (52.35, .95), (52.45, .03), (55.12, .03), (55.18, 1), (56.0, .7), (57, .36), (59.8, .55), (61.2, .4), (63.7, .62), (65.4, .5), (66.4, .44), (67.6, .62), (LEN, .62)]
LIFT = [(0, 1), (2, 3), (5, 2.5), (7, 3), (10, 6), (11, 9.5), (12.8, 9.5), (14.4, 4), (14.9, 0), (16.2, -1), (18, 0), (20.6, 2), (21.8, 10.5), (26.6, 10.5), (27.6, 7), (29.4, 8.5), (31.8, 7), (32.4, 4), (33.6, 7), (36.4, 4), (37.4, 6), (39.6, 1), (41.2, 3), (44, 1), (49.6, 3), (52, -1), (52.5, 2), (55.1, 2), (55.2, -2), (56.4, 5), (58, 8), (60, 7), (61.6, 8), (64, 5.5), (66.4, 5.5), (68, 1), (LEN, 1)]          # keeps the bed in reach of the voice all the way (HI-F5)
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
d3, b2, f3s = (mid(raw(i), .8, min(6, len(raw(i)) / SR - .6)) for i in (372819, 372815, 372824)); e2 = mid(raw(372860), 1.0, 7.5); ft = mid(raw(372862), .8, 6); v6, v5 = mid(raw(373783), .6, 5.6), mid(raw(373785), .6, 4.8)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); harm = rms(lp(ring(mid(raw(47429), 8, 20), LEN), 1800), -26)
low = rms(ring(speed(d3, .5), LEN), -20) + .8 * rms(ring(d3, LEN, 1.1), -22) + .45 * rms(ring(semi(d3, 1), LEN, .9), -23)                   # D, D and E flat: home, and the note that will not leave
trem = rms(ring(semi(e2, -2), LEN), -21) + .8 * rms(ring(semi(ft, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(ft, -2), LEN, .8), -22)
high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -2), LEN, .7), -25); sw = .84 + .16 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.3 + .7 * q(.1, .6)) * np.clip(ten / .12, .35, 1) + low * (.3 + .8 * q(.12, .7)) * np.clip(ten / .12, .3, 1) * sw + trem * q(.34, .88) * 1.1 + high * q(.58, 1) * .85 + harm * .7 * q(.02, .1)
# a walking figure: four plucked-short cello notes that only ever come nearer, one line in, never answered
c5 = norm(cut(raw(372820), .02, min(4.5, len(raw(372820)) / SR), .03, .4)); tune = np.zeros(N + SR * 6)
def note(when, n, dur, g): y = fade(semi(c5, n), .02, .2)[:int(dur * SR)]; y = fade(y, .02, min(.5, dur * .6)) * g; i = int(when * SR); tune[i:i + len(y)] += y
for a, g in ((2.35, .24), (21.9, .2), (33.7, .26), (57.0, .24), (61.6, .2)):
    for j, n in enumerate((-24, -23, -21, -20)): note(a + j * .52, n + 7, .6 if j < 3 else 1.8, g * (1 + .12 * j))
for w_, n, l in ((37.6, -17, 2.2), (39.8, -18, 2.4), (44.3, -20, 1.8), (64.9, -17, 1.4)): note(w_, n, l, .26)
tune = tune[:N]; k = int(2.2 * SR); ir = lp(rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 3.1), 5000); ir /= np.sqrt((ir ** 2).sum()); tune = tune + .35 * fftconvolve(tune, ir)[:N]
mus = np.tanh((mus + tune) * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000); mus = mus - .62 * lp(mus, 125) + .35 * hp(mus, 350); lift = np.interp(t, *zip(*LIFT)); save('score', mus * 10 ** (lift / 20))          # less rumble, more of what a phone can play
print('sounds:', len(os.listdir(O)), 'from', len(set(USED)), 'recordings'); open(f'{V}/out/used.txt', 'w').write(' '.join(sorted(set(USED), key=int)))
