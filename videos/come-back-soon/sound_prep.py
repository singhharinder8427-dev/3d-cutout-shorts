#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(23); LEN = 60.0; N = int(round(LEN * SR))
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

# ---------------------------------------------------------------- the hero sounds: two knocks, three bolts, the big door
kn = raw(389798); hits = [cut(kn, .03, .44, .002, .14), cut(kn, .47, .9, .002, .2)]; hw = raw(406270); th0 = raw(332661)
for i, h in enumerate(hits): save(f'knock{i}', room(pad(norm(h), norm(cut(hw, 0, .5, .002, .2)) * .75, norm(lp(cut(th0, 0, .5, .002, .3), 400)) * .5), .9, .28))
save('rattle', room(pad(cut(raw(125343), 2.32, 2.9), at(cut(raw(125343), 4.78, 5.3) * .5, .09)), .4, .2))
lt = raw(125343); gate = raw(394673); [save(f'bolt{i}', room(pad(norm(cut(gate, a, a + .3, .01, .05)) * .35, at(norm(cut(lt, b, b + .5, .002, .2)), .12), at(norm(cut(hw, 0, .4)) * .45, .12)), .5, .25)) for i, (a, b) in enumerate(((.72, 2.32), (7.82, 4.47), (.72, 4.78)))]
save('unbolt', room(pad(norm(cut(gate, 7.8, 8.25, .01, .08)) * .55, at(norm(cut(lt, 2.32, 2.8, .002, .2)), .16)), .7, .3))
bd = raw(273466); save('bigdoor', room(pad(norm(cut(bd, 3.6, 6.3, .03, .5)), norm(speed(cut(raw(104098), .1, 1.9, .03, .2), .55)) * .55), 1.1, .35)); save('cloth_off', pad(cut(raw(280205), .3, 1.4, .02, .3), at(cut(raw(389170), 0, .55) * .6, .28)))
sz = raw(341937); save('sizzle', loop(hp(cut(sz, .5, 9), 700), 10, 1)); save('ding', cut(raw(434627), 0, 1.15, .002, .4)); save('lift', speed(cut(raw(257908), .2, 4.4, .1, .6), 1.6)); fl = raw(274693); fx = norm(cut(fl, .03, .32, .01, .08)); save('moth', hp(pad(*[at(fx * (.55 + .45 * ((k * 7) % 5) / 4), k * .085) for k in range(17)]), 500)); save('moth_off', hp(pad(*[at(fx * (1 - k / 9), k * .07) for k in range(8)]), 500))
save('cowbell', room(pad(cut(raw(375613), 0, 1.2, .002, .7), at(cut(raw(375613), 0, .9, .002, .6) * .6, .38)), .8, .3)); ky = raw(416703); save('giggle', cut(ky, 1.0, 2.2, .04, .4)); save('shriek', room(cut(raw(315828), .02, 1.05, .004, .25), .6, .25)); pp = raw(208689); save('paper', hp(cut(pp, 9.2, 10.1, .02, .2), 1500)); save('websnap', hp(speed(cut(pp, 12.1, 12.5, .01, .1), 1.5), 1200))
for i, x in enumerate(onsets(hp(raw(394856), 120), 8, .22, .26)): save(f'grit{i}', x)

# ---------------------------------------------------------------- people
wh = raw(318078); save('whimper', cut(wh, .38, .95)); pass
gs = onsets(raw(188209), 6, .8, 1.1); [save(f'gasp{i}', x) for i, x in enumerate(gs)]; save('gasp_all', room(pad(*[at(speed(x, k) * v, o) for x, k, v, o in zip(gs, (1, .8, .72, 1.1, .85, .92), (1, .9, .9, .7, .8, .8), (0, .03, .07, .1, .05, .12))]), .5, .2))
save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); save('gasp_you', cut(raw(363586), 0, .75)); mg = raw(344415); save('gasp_man', cut(mg, .1, .6)); save('sigh', cut(raw(399642), 1.3, 2.6, .05, .3)); save('sigh2', cut(raw(399641), 1.05, 2.1, .05, .3)); br = raw(434548); save('breath', br); save('breath2', raw(434549))
save('sniff', cut(raw(412537), 0, min(1.2, len(raw(412537)) / SR))); ex = raw(398944); save('cold_breath', room(speed(cut(ex, .2, 1.65, .05, .3), .62), 1.4, .5)); save('whisper', room(speed(raw(316797), .85), 1.2, .4))
for i, x in enumerate(onsets(lp(raw(369638), 1500), 8, .22, .26)): save(f'step{i}', x)
for i, x in enumerate(onsets(hp(raw(422854), 120), 4, .3, .3)): save(f'dirt{i}', x)
jw = raw(431156); [save(f'bangle{i}', cut(jw, a, a + .55, .01, .2)) for i, a in enumerate((.95, 1.4, 3.3, 4.4))]; cl = raw(280205); save('cloth', cut(cl, 1.2, 2.0, .03, .3)); ru = raw(208689); save('rustle', cut(ru, 9.0, 10.0, .05, .3)); save('rustle2', cut(ru, 12.0, 13.0, .05, .3))

# ---------------------------------------------------------------- the house and the yard
save('birds', cut(raw(414710), .55, 7.2, .3, .4)); save('rooster', room(cut(raw(332063), .03, 2.35, .01, .2), .8, .3)); save('wind', loop(raw(69509), 20)); save('gust', cut(raw(386574), 0, 7.9, .5, 1.2)); save('clock', loop(raw(417593), 24)); save('bell', cut(raw(271626), 0, 5, .003, 2))
dr = raw(104098); save('door', room(speed(cut(dr, .1, 1.9, .03, .2), .72), .6, .3)); sm_ = raw(138084); i = int(np.abs(sm_[:int(3 * SR)]).argmax()) / SR; save('slam', room(cut(sm_, max(0, i - .03), i + .9, .003, .4), .6, .3)); save('creak', room(speed(cut(raw(159645), 3.6, 5.0), .7), .4, .25)); save('creak2', room(speed(cut(raw(159645), .55, 1.6), .6), .5, .3)); save('bolt', cut(raw(125343), .3, 1.4)); save('stool', cut(raw(406270), 0, .5)); save('chair_pull', cut(raw(364106), .02, .85))

# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bb = raw(330136); gong = raw(389783); bowl = raw(271370)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); hl = (pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .6)) * .6)); save('hit_low', hl - .55 * lp(hl, 90)); save('stab', norm(cut(vio2, 0, 2.2, .002, .6))); save('stab2', norm(speed(cut(vio, 0, 2.2, .002, .6), 1.12)))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; save('riser', pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)))
save('bellbow', room(cut(bb, 0, None, .05, 1.5), 2, .5)); save('gong', cut(speed(gong, .8), 0, 8, .003, 3)); save('ice', room(speed(cut(glass, 0, 3, .01, 1), .5), 2, .6)); save('bowl', cut(bowl, 0, min(6, len(bowl) / SR), .003, 2)); gl = raw(396536); save('glassbow', room(cut(gl, 0, min(5, len(gl) / SR), .3, 1), 1.5, .4))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7; lb = pad(lub, at(dub, .24)); save('lub', lb - .5 * lp(lb, 80))

# ---------------------------------------------------------------- the music: recorded cellos, violins, bowed glass and a didgeridoo, following the story's tension
TEN = [(0, .2), (1.6, .34), (3, .22), (4.8, .3), (6.3, .34), (8.4, .3), (9.6, .5), (10.1, .72), (11.2, .55), (12.5, .74), (13.2, .3), (13.7, .08), (17.2, .08), (17.9, .36), (18.8, .52), (21.3, .42), (23.4, .5), (23.7, .8), (24.6, .56), (26.2, .5), (28, .66), (29.5, .6), (30, .36), (31.2, .42), (32.6, .5), (32.85, .06), (33.7, .1), (34.4, .3), (35.6, .62), (36.3, .66), (37.2, .8), (38.9, .86), (39.05, .1), (39.9, .3), (40.1, 1), (41, .55), (42.4, .6), (42.7, 1), (44, .66), (45.7, .7), (46.9, .5), (49, .66), (50.8, .5), (51.5, .74), (53.2, .9), (53.9, .95), (55.5, .55), (57.2, .7), (58.4, .8), (59.3, .4), (LEN, .2)]
LIFT = [(0, 18), (1.6, 16), (4.8, 15), (6, 18), (9, 17), (9.6, 13), (10.1, 4), (12.2, 5), (13.0, 14), (13.8, 18), (17.2, 17), (18, 9), (21.3, 11), (23.4, 9), (23.8, 4), (25, 10), (27, 9), (29.8, 10), (32.6, 8), (32.9, 4), (34.6, 6), (36, 2), (38.9, -1), (39.3, 3), (40.1, -3), (41.2, 2), (42.4, 2), (42.8, 0), (44, 4), (46, 9), (47, 11), (50.8, 10), (52, 5), (54, 1), (55.8, 4), (57, 4), (58.4, 2), (59.4, 12), (LEN, 18)]          # keeps the bed in reach of the voice all the way (HI-F5)
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
d3, b2, f3s = (mid(raw(i), .8, min(6, len(raw(i)) / SR - .6)) for i in (372819, 372815, 372824)); e2 = mid(raw(372860), 1.0, 7.5); ft = mid(raw(372862), .8, 6); v6, v5 = mid(raw(373783), .6, 5.6), mid(raw(373785), .6, 4.8)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); harm = rms(lp(ring(mid(raw(47429), 8, 20), LEN), 1800), -26)
low = rms(ring(speed(d3, .5), LEN), -20) + .8 * rms(ring(d3, LEN, 1.1), -22) + .45 * rms(ring(semi(d3, 1), LEN, .9), -23)                   # D, D and E flat: home, and the note that will not leave
trem = rms(ring(semi(e2, -2), LEN), -21) + .8 * rms(ring(semi(ft, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(ft, -2), LEN, .8), -22)
high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -2), LEN, .7), -25); sw = .84 + .16 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.3 + .7 * q(.1, .6)) * np.clip(ten / .12, .35, 1) + low * (.3 + .8 * q(.12, .7)) * np.clip(ten / .12, .3, 1) * sw + trem * q(.34, .88) * 1.1 + high * q(.58, 1) * .85 + harm * .7 * q(.02, .1)
# "come back soon": four rising notes on the solo cello in the city; the same four, an octave down and dragging, at the bolted door; twisted by a half step when he waves at you
c5 = norm(cut(raw(372820), .02, min(4.5, len(raw(372820)) / SR), .03, .4)); tune = np.zeros(N + SR * 6)
def note(when, n, dur, g): y = fade(semi(c5, n), .06, .25)[:int(dur * SR)]; y = fade(y, .06, min(.5, dur * .4)) * g; i = int(when * SR); tune[i:i + len(y)] += y
for w_, n, l in ((13.7, -5, .7), (14.3, -1, .6), (14.8, 2, .9), (15.6, 7, 1.0), (16.35, 6, .6), (16.8, 2, 1.0)): note(w_, n, l, .3)
for w_, n, l in ((8.55, -17, .7), (9.05, -13, .9)): note(w_, n, l, .24)
for w_, n, l in ((34.5, -17, .8), (34.95, -13, .8), (35.4, -10, 1.2), (36.0, -5, 1.4)): note(w_, n, l, .32)
for w_, n, l in ((45.7, -17, .8), (46.2, -13, .9), (46.8, -11, 1.3)): note(w_, n, l, .3)
for w_, n, l in ((56.2, -17, .8), (57.2, -13, .8), (57.9, -11, .8), (58.5, -6, 1.3)): note(w_, n, l, .32)
tune = tune[:N]; k = int(2.2 * SR); ir = lp(rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 3.1), 5000); ir /= np.sqrt((ir ** 2).sum()); tune = tune + .35 * fftconvolve(tune, ir)[:N]
mus = np.tanh((mus + tune) * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000); mus = mus - .62 * lp(mus, 125) + .35 * hp(mus, 350); lift = np.interp(t, *zip(*LIFT)); save('score', mus * 10 ** (lift / 20))          # less rumble, more of what a phone can play
print('sounds:', len(os.listdir(O)), 'from', len(set(USED)), 'recordings'); open(f'{V}/out/used.txt', 'w').write(' '.join(sorted(set(USED), key=int)))
