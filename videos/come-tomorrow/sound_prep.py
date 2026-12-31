#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(11); LEN = 71.1; N = int(round(LEN * SR))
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
THICK = {'clockrun': 14, 'joints': 6, 'joint': 5, 'chalk': 2.5, 'bang': 1.8}      # clicks with little body: rounded off, so a phone speaker plays them
def save(name, x, db=-3):
    k = THICK.get(name) or THICK.get(name.rstrip('0123456789'))
    if k: x = np.tanh(x / (np.abs(x).max() + 1e-9) * k)

    x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]

# ---------------------------------------------------------------- the hero sound: her knock. Knuckles, the flat of the hand, a fist; heard from inside
a3, a4, bang = raw(412858), raw(412855), raw(412857); soft = onsets(a3, 3, .2, .34) + onsets(a4, 4, .2, .34); hard = onsets(bang, 9, .2, .34); body = lp(raw(332661), 220); body = norm(cut(body, 0, .5, .002, .3))
for i, x in enumerate(soft): save(f'knock{i}', room(pad(norm(x), body * .22), .35, .22))
for i, x in enumerate(hard): save(f'bang{i}', room(pad(norm(x), body * .5, norm(cut(raw(125343), 4.75, 5.15, .003, .2)) * .35), .4, .25))
lt = raw(125343); [save(f'latch{i}', room(cut(lt, a, a + .4, .004, .15), .3, .2)) for i, a in enumerate((2.25, 4.75, 7.6))]; save('rattle', cut(raw(421154), 4.4, 6.4, .02, .3))

# ---------------------------------------------------------------- rain and water
yard = raw(392830); yard = yard[int(9.4 * SR):int(16.6 * SR)]; tiles = raw(420469); tiles = tiles[int(12 * SR):int(25 * SR)]; g = raw(398737)
ro = pad(rms(loop(yard, 30, 1.5), -20), rms(loop(hp(tiles, 200), 30, 1.5), -23)); save('rain_out', ro); save('rain_ring', pad(rms(ring(hp(lp(tiles, 2600), 140), LEN), -20), rms(ring(hp(lp(yard, 1800), 140), LEN, 1.4), -24))); save('gutter', loop(g[int(8 * SR):int(20 * SR)], 14, 1)); dw = raw(395245); save('trickle', loop(hp(cut(dw, .5, min(8, len(dw) / SR - .2)), 250), 10, 1))
th = raw(434352); save('thunder_far', lp(cut(th, 4.4, 9.5, .15, 2.5), 900)); save('thunder', cut(raw(399326), 5.6, 12.5, .1, 3)); save('thunder2', cut(th, 16.6, 21, .1, 2)); d = [cut(raw(420220), 0, .32, .002, .2), cut(raw(420220), 1.38, 1.72, .003, .2), cut(raw(420220), 2.2, 2.6, .003, .2)]; [save(f'drip{i}', room(x, 1.2, .3)) for i, x in enumerate(d)]
for i, x in enumerate(onsets(hp(raw(249911), 150), 6, .4, .4)): save(f'splash{i}', x)

# ---------------------------------------------------------------- her: joints, laugh, hum, whisper
kn, bo = raw(269117), raw(249811); J = onsets(kn, 6, .16, .3) + onsets(bo, 5, .3, .4); [save(f'joint{i}', hp(room(speed(x, .82), .5, .3), 260)) for i, x in enumerate(J)]; save('joints', hp(room(speed(cut(bo, .55, 1.6, .01, .15), .8), .5, .3), 260))
lg = raw(385854); wl = raw(433921); save('laugh', room(pad(norm(cut(lg, 1.85, 4.6, .01, .4)), norm(speed(cut(wl, .28, 2.05, .01, .3), .8)) * .55), .9, .35)); save('laugh_low', room(speed(cut(lg, 1.85, 4.2, .01, .5), .62), 1.2, .5)); hm = raw(183565); save('hum', room(lp(speed(cut(hm, 5.0, 9.6, .3, .6), .8), 2400), 1.6, .7)); save('whisper', room(speed(raw(316797), .85), 1.2, .4)); wo = raw(271634); save('whisper2', room(speed(cut(wo, .6, 4.4, .05, .3), .9), 1.2, .4))

# ---------------------------------------------------------------- the user's own voice as hers: behind the door, and at the window. A second layer under the clear one
import json
WD = json.load(open(f'{V}/words.json')); vo = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{V}/vo.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; vo = np.frombuffer(vo, np.float32).astype(np.float64)
def say(a, b): return cut(vo, WD[a]['start'] - .02, WD[b]['end'] + .05, .01, .06)
def low(x, st):         # lower without changing the time
    p = f'{V}/out/tmp.wav'; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'rubberband=pitch={2 ** (st / 12)}', '-f', 'f32le', '-'], capture_output=True, check=True).stdout; os.remove(p); return np.frombuffer(r, np.float32).astype(np.float64)
for n, a, b in (('call1', 11, 16), ('call2', 108, 122)): x = say(a, b); save(n, room(lp(pad(x, low(x, -5) * .9), 1700), 1.1, .8))
x = say(226, 230); y = low(x, -7); hiss = hp(rng.standard_normal(len(x)), 1800) * np.convolve(np.abs(x), np.ones(960) / 960, 'same') * 1.2; save('answer', room(pad(y, at(low(x, -12)[:len(x)] * .7, .02), hiss), 1.3, .6))

# ---------------------------------------------------------------- people
gs = onsets(raw(188209), 6, .8, 1.1); [save(f'gasp{i}', x) for i, x in enumerate(gs)]; save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); save('gasp_you', cut(raw(363586), 0, .75)); wh = raw(318078); save('whimper', cut(wh, .38, .95)); br = raw(434548); save('breath', br); save('breath2', raw(434549)); save('shh', cut(raw(240381), .05, 1.0)); ex = raw(398944); save('cold_breath', room(speed(cut(ex, .2, 1.65, .05, .3), .62), 1.4, .5)); cr = raw(99499); save('sob', room(cut(cr, 2.2, 4.9, .05, .4), .4, .15)); kc = raw(237419); save('boysob', cut(kc, 4.2, 5.0, .02, .2)); bl = raw(428504); save('boylaugh', cut(bl, .1, min(1.6, len(bl) / SR), .02, .3))
for i, x in enumerate(onsets(lp(raw(369638), 1500), 8, .22, .26)): save(f'step{i}', x)
jw = raw(431156); [save(f'bangle{i}', cut(jw, a, a + .55, .01, .2)) for i, a in enumerate((.95, 1.4, 3.3, 4.4))]; cl = raw(280205); save('cloth', cut(cl, 1.2, 2.0, .03, .3)); ru = raw(208689); save('rustle', cut(ru, 9.0, 10.0, .05, .3)); save('rustle2', cut(ru, 12.0, 13.0, .05, .3))

# ---------------------------------------------------------------- chalk, slate, curtain, flame, door, clock, dog
ch = raw(398491); save('chalk', cut(hp(ch, 200), .4, 2.4, .01, .1)); save('chalk2', cut(hp(ch, 200), 2.8, 5.2, .01, .1)); cu = raw(345102); save('curtain', cut(cu, .75, 1.75, .02, .1)); save('blow', cut(raw(406646), 1.15, 1.7, .03, .2)); dr = raw(104098); save('door', room(speed(cut(dr, .1, 1.9, .03, .2), .72), .6, .3)); sm_ = raw(138084); i = int(np.abs(sm_[:int(3 * SR)]).argmax()) / SR; save('slam', room(cut(sm_, max(0, i - .03), i + .9, .003, .4), .6, .3)); save('creak', room(speed(cut(raw(159645), 3.6, 5.0), .7), .4, .25)); save('creak2', room(speed(cut(raw(159645), .55, 1.6), .6), .5, .3)); save('bolt', cut(raw(125343), 4.7, 5.6)); ckk = raw(417593); save('clock', loop(ckk, 24)); save('clockrun', speed(cut(loop(ckk, 12), 0, 9, .01, .1), 5.5)); save('dog', room(lp(cut(raw(159726), 1, 7, .2, .8), 2500), 1.6, .8)); save('wind', loop(raw(69509), 20)); save('slate', pad(norm(cut(raw(389798), 0, .22, .002, .12)), norm(cut(lt, 4.75, 5.0, .003, .1)) * .4))

# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bb = raw(330136); gong = raw(389783); bowl = raw(271370)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); hl = (pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .6)) * .6)); save('hit_low', hl - .55 * lp(hl, 90)); save('stab', norm(cut(vio2, 0, 2.2, .002, .6))); save('stab2', norm(speed(cut(vio, 0, 2.2, .002, .6), 1.12)))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; save('riser', pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)))
save('bellbow', room(cut(bb, 0, None, .05, 1.5), 2, .5)); save('gong', cut(speed(gong, .8), 0, 8, .003, 3)); save('ice', room(speed(cut(glass, 0, 3, .01, 1), .5), 2, .6)); save('bowl', cut(bowl, 0, min(6, len(bowl) / SR), .003, 2)); gl = raw(396536); save('glassbow', room(cut(gl, 0, min(5, len(gl) / SR), .3, 1), 1.5, .4))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7; lb = pad(lub, at(dub, .24)); save('lub', lb - .5 * lp(lb, 80))

# ---------------------------------------------------------------- the music: recorded cellos, violins, bowed glass and a didgeridoo, following the story's tension; it joins its own start
TEN = [(0, .5), (2.5, .45), (3.3, .34), (5.4, .45), (6.9, .7), (7.6, .5), (9.2, .6), (10.2, .92), (10.7, .6), (13.2, .55), (15, .72), (16.2, .6), (17, .42), (21, .36), (23, .5), (24.2, .72), (25.7, .6), (27.7, .88), (29, .7), (30.5, .5), (33, .6), (35.4, .62), (37.5, .82), (39, .6), (41.5, .66), (43.5, .82), (45.4, .92), (46.2, 1), (52.2, 1), (52.26, .03), (55.1, .05), (57.2, .4), (57.36, 1), (58.5, .5), (59.3, .36), (61.8, .7), (62.4, 1), (63.2, .72), (65.3, .62), (66.2, .2), (67.1, .22), (67.8, .72), (69.3, .88), (70.3, .6), (LEN, .5)]
LIFT = [(0, 3), (3.2, 4), (6, 3), (7.6, 3), (10, 0), (13, 3), (16.5, 3), (18, 5), (23, 4), (24.5, 2), (27.5, 0), (30, 3), (33, 2), (37, 0), (40, 2), (43, 0), (46, -2), (52.2, -2), (52.3, 0), (57.2, 2), (58.5, 2), (59.5, 5), (61.5, 2), (62.4, -1), (65, 1), (66, 6), (67.2, 6), (68, 1), (70, 1), (LEN, 3)]          # keeps the bed in reach of the voice all the way (HI-F5)
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
d3, b2, f3s = (mid(raw(i), .8, min(6, len(raw(i)) / SR - .6)) for i in (372819, 372815, 372824)); e2 = mid(raw(372860), 1.0, 7.5); ft = mid(raw(372862), .8, 6); v6, v5 = mid(raw(373783), .6, 5.6), mid(raw(373785), .6, 4.8)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); harm = rms(lp(ring(mid(raw(47429), 8, 20), LEN), 1800), -26)
lowS = rms(ring(speed(d3, .5), LEN), -20) + .8 * rms(ring(d3, LEN, 1.1), -22) + .45 * rms(ring(semi(d3, 1), LEN, .9), -23)                   # D, D and E flat: home, and the note that will not leave
trem = rms(ring(semi(e2, -2), LEN), -21) + .8 * rms(ring(semi(ft, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(ft, -2), LEN, .8), -22)
high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -2), LEN, .7), -25); sw = .84 + .16 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.3 + .7 * q(.1, .6)) * np.clip(ten / .12, .35, 1) + lowS * (.3 + .8 * q(.12, .7)) * np.clip(ten / .12, .3, 1) * sw + trem * q(.34, .88) * 1.1 + high * q(.58, 1) * .85 + harm * .7 * q(.02, .1)
# four low notes on the solo cello: they climb on "come tomorrow", and fall when you read it
c5 = norm(cut(raw(372820), .02, min(4.5, len(raw(372820)) / SR), .03, .4)); tune = np.zeros(N + SR * 6)
def note(when, n, dur, g): y = fade(semi(c5, n), .06, .25)[:int(dur * SR)]; y = fade(y, .06, min(.5, dur * .4)) * g; i = int(when * SR); tune[i:i + len(y)] += y
for w_, n, l in ((21.5, -12, .7), (22.0, -9, .7), (22.4, -7, 1.3), (23.3, -11, 1.2), (48.7, -12, .5), (49.2, -9, .5), (49.7, -7, 1.0), (67.8, -12, .7), (68.4, -9, .7), (68.9, -10, .7), (69.4, -11, 1.2)): note(w_, n, l, .24)
tune = tune[:N]; k = int(2.2 * SR); ir = lp(rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 3.1), 5000); ir /= np.sqrt((ir ** 2).sum()); tune = tune + .35 * fftconvolve(tune, ir)[:N]
mus = np.tanh((mus + tune) * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000); mus = mus - .62 * lp(mus, 125) + .35 * hp(mus, 350); lift = np.interp(t, *zip(*LIFT)); save('score', mus * 10 ** (lift / 20))          # less rumble, more of what a phone can play
print('sounds:', len(os.listdir(O)), 'from', len(set(USED)), 'recordings'); open(f'{V}/out/used.txt', 'w').write(' '.join(sorted(set(USED), key=int)))
