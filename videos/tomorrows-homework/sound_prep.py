#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, subprocess, time, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(23); LEN = 65.0; N = int(round(LEN * SR))
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{V}/sfx_sources.md').read(), re.M)) if os.path.exists(f'{V}/sfx_sources.md') else {}
USED = []
def raw(i):
    p = f'{V}/out/raw/{i}.wav'; USED.append(str(i))
    for wait in (2, 30, 60, 120):          # one at a time, slowly: the archive limits how fast it is read
        if os.path.exists(p) and open(p, 'rb').read(4) == b'RIFF': break
        time.sleep(wait); subprocess.run(['curl', '-s', '-L', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{SRC[str(i)]}/{i}.wav'], check=True)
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

# ---------------------------------------------------------------- hero sounds: pens and pencils, the two slashes, shoes on brick
pw = hp(raw(347150), 300); save('nib', cut(pw, .15, 1.45, .01, .1)); save('nib2', cut(pw, 1.9, 3.1, .01, .1)); save('underline', cut(hp(raw(428338), 250), .15, .65, .005, .08)); ul = hp(raw(428338), 200); sl = cut(ul, 1.35, 1.9, .003, .12)
save('slash1', room(pad(norm(speed(sl, .8)), norm(cut(raw(389170), 0, .4, .002, .2)) * .5), .5, .3)); save('slash2', room(pad(norm(speed(sl, .68)), norm(cut(raw(389170), 0, .5, .002, .2)) * .6), .6, .35))
wp = hp(raw(392153), 250); beat = pad(norm(cut(wp, 5.5, 5.95, .01, .08)), at(norm(cut(wp, 5.95, 6.4, .01, .08)) * .8, .52)); beat = np.pad(beat, (0, max(0, int(1.0 * SR) - len(beat))))[:int(1.0 * SR)]
three = pad(beat, at(speed(beat, 1.07) * .8, .012)[:len(beat)], at(speed(beat, .94) * .7, .02)[:len(beat)]); save('three', np.tile(three, 14)); save('pencil', cut(wp, 5.4, 6.9, .02, .1))
pr = raw(426815); save('paper', cut(pr, .2, .95, .02, .25)); save('paper2', cut(pr, 2.6, 3.2, .02, .2)); save('slap', pad(cut(raw(389170), 0, .5, .002, .2), norm(cut(raw(332661), 0, .4)) * .35))
rn = onsets(raw(389658), 10, .2, .24); [save(f'run{i}', hp(x, 90)) for i, x in enumerate(rn)]; [save(f'step{i}', x) for i, x in enumerate(onsets(lp(raw(369638), 1800), 8, .22, .26))]
# ---------------------------------------------------------------- the lane, the class, the home
kd = raw(422153); save('kids', cut(kd, 1.2, 6.4, .3, .8)); save('kids_far', room(lp(cut(kd, 5.2, 10.4, .4, 1.4), 1700), 1.4, .7)); save('street', loop(lp(raw(260124), 1500), 12)); save('birds', cut(raw(414710), .55, 7.2, .3, .6)); save('crows', cut(raw(391841), 3, 7.5, .1, .8)); save('wind', loop(raw(69509), 20)); save('crickets', loop(raw(129678), 14)); save('clock', loop(raw(417593), 24))
ck = raw(383368); save('cooker', room(lp(cut(ck, 2.45, 5.2, .05, 1.2), 5000), .8, .4)); st = raw(425046); save('steam', cut(st, 1.6, 2.7, .03, .5)); save('steam2', cut(st, 6.3, 7.4, .02, .6)); save('iron', cut(raw(406270), 0, .5)); ch = raw(431156); ky = raw(422262); save('padlock', pad(cut(hp(ky, 200), .8, 1.7, .003, .2), at(cut(ch, .95, 1.6) * .9, .05), at(norm(cut(raw(125343), .3, .8)) * .7, .02), at(norm(cut(raw(125343), .3, .8)) * .6, .26)))
save('padlock2', cut(hp(ky, 200), 4.35, 5.3, .01, .3)); hb = raw(200318); save('school_bell', room(speed(cut(hb, .1, 2.0, .003, .06), .8), 1.8, .8)); save('door', room(speed(cut(raw(104098), .1, 1.9, .03, .2), .72), .6, .3)); save('creak', room(speed(cut(raw(159645), 3.6, 5.0), .7), .4, .25)); save('creak2', room(speed(cut(raw(159645), .55, 1.6), .6), .5, .3)); save('stool', cut(raw(406270), 0, .5)); save('bell', cut(raw(271626), 0, 5, .003, 2))
for i, a in enumerate((.95, 1.4, 3.3, 4.4)): save(f'bangle{i}', cut(ch, a, a + .55, .01, .2))
cl = raw(280205); save('cloth', cut(cl, 1.2, 2.0, .03, .3)); ru = raw(208689); save('rustle', cut(ru, 9.0, 10.0, .05, .3)); save('rustle2', cut(ru, 12.0, 13.0, .05, .3)); save('thread', room(hp(speed(cut(raw(396536), .5, 3.5, .3, .8), 1.6), 500), 1.6, .6))
# ---------------------------------------------------------------- people
gs = onsets(raw(188209), 6, .8, 1.1); [save(f'gasp{i}', x) for i, x in enumerate(gs)]; save('gasp_you', cut(raw(363586), 0, .75)); save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); save('whimper', cut(raw(318078), .38, .95)); save('sigh', cut(raw(399642), 1.3, 2.6, .05, .3)); save('breath', raw(434548)); save('breath2', raw(434549)); save('sniff', cut(raw(412537), 0, min(1.2, len(raw(412537)) / SR))); save('cold_breath', room(speed(cut(raw(398944), .2, 1.65, .05, .3), .62), 1.4, .5)); save('whisper', room(speed(raw(316797), .85), 1.2, .4)); wl = raw(433921); save('laugh_maa', cut(wl, *(lambda k: (max(0, k - .2), k + 1.3))(float(np.convolve(np.abs(wl), np.ones(4800), 'same').argmax() / SR)), .05, .4))

# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bb = raw(330136); gong = raw(389783); bowl = raw(271370)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); hl = (pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .6)) * .6)); save('hit_low', hl - .55 * lp(hl, 90)); save('stab', norm(cut(vio2, 0, 2.2, .002, .6))); save('stab2', norm(speed(cut(vio, 0, 2.2, .002, .6), 1.12)))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; save('riser', pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)))
save('bellbow', room(cut(bb, 0, None, .05, 1.5), 2, .5)); save('gong', cut(speed(gong, .8), 0, 8, .003, 3)); save('ice', room(speed(cut(glass, 0, 3, .01, 1), .5), 2, .6)); save('bowl', cut(bowl, 0, min(6, len(bowl) / SR), .003, 2)); gl = raw(396536); save('glassbow', room(cut(gl, 0, min(5, len(gl) / SR), .3, 1), 1.5, .4))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7; lb = pad(lub, at(dub, .24)); save('lub', lb - .5 * lp(lb, 80))

# ---------------------------------------------------------------- the music: recorded cellos, violins, bowed glass and a didgeridoo, following the story's tension
TEN = [(0, .34), (3, .3), (5.5, .42), (8.8, .56), (10.2, .4), (11.6, .55), (12.6, .85), (13.6, .92), (14.1, .5), (15.6, .5), (16.6, .66), (17.8, .55), (18.5, .22), (19.2, .5), (20.4, .3), (22.3, .36), (23.4, .26), (25.4, .36), (26.4, .5), (28, .36), (29.8, .55), (31, .7), (32.6, .8), (33.3, .95), (34.4, .8), (35.2, .42), (36.6, .46), (37.6, .6), (39, .7), (40.6, .9), (41.4, .75), (42.4, .66), (43.4, .72), (45, .8), (46.6, .66), (48.4, .74), (49.3, .5), (49.95, .25), (50.6, .5), (51.6, .85), (53, .9), (54.4, .5), (54.55, 1), (56.2, .82), (57.4, .9), (58.3, .6), (59.4, .34), (61, .4), (62.6, .66), (63.8, .56), (LEN, .34)]
LIFT = [(0, 9.5), (5, 8.5), (9, 6), (12, 2.5), (13.5, -1), (15, 4), (18, 5.5), (19, 6), (22, 7.5), (24, 9), (27, 7), (30, 4), (33, -1), (34.5, 0), (35.5, 7), (37, 6), (40, 2), (41.5, 2), (45, 2), (48, 3), (49.5, 5), (50.5, 4), (52, -.5), (54.6, -2), (57, 1), (59, 8.5), (61, 9), (62.6, 4), (LEN, 9.5)]          # keeps the bed in reach of the voice all the way (HI-F5)
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
d3, b2, f3s = (mid(raw(i), .8, min(6, len(raw(i)) / SR - .6)) for i in (372819, 372815, 372824)); e2 = mid(raw(372860), 1.0, 7.5); ft = mid(raw(372862), .8, 6); v6, v5 = mid(raw(373783), .6, 5.6), mid(raw(373785), .6, 4.8)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); harm = rms(lp(ring(mid(raw(47429), 8, 20), LEN), 1800), -26)
low = rms(ring(speed(d3, .5), LEN), -20) + .8 * rms(ring(d3, LEN, 1.1), -22) + .45 * rms(ring(semi(d3, 1), LEN, .9), -23)                   # D, D and E flat: home, and the note that will not leave
trem = rms(ring(semi(e2, -2), LEN), -21) + .8 * rms(ring(semi(ft, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(ft, -2), LEN, .8), -22)
high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -2), LEN, .7), -25); sw = .84 + .16 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.3 + .7 * q(.1, .6)) * np.clip(ten / .12, .35, 1) + low * (.3 + .8 * q(.12, .7)) * np.clip(ten / .12, .3, 1) * sw + trem * q(.34, .88) * 1.1 + high * q(.58, 1) * .85 + harm * .7 * q(.02, .1)
# Ma'am's tune: six notes like a nursery song on the solo cello when she says it kindly; the same six, an octave down and dragging, when she says it in your home
c5 = norm(cut(raw(372820), .02, min(4.5, len(raw(372820)) / SR), .03, .4)); tune = np.zeros(N + SR * 6)
def note(when, n, dur, g): y = fade(semi(c5, n), .06, .25)[:int(dur * SR)]; y = fade(y, .06, min(.5, dur * .4)) * g; i = int(when * SR); tune[i:i + len(y)] += y
for w_, n, l in ((19.6, 0, .6), (20.1, 0, .6), (20.6, 3, .7), (21.2, 2, .6), (21.7, 0, .7), (22.3, -2, 1.2)): note(w_, n, l, .24)
for w_, n, l in ((42.6, -12, .9), (43.35, -12, .9), (44.1, -9, 1.0), (44.95, -10, .8), (45.6, -12, .9), (46.4, -14, 1.5)): note(w_, n, l, .3)
for w_, n, l in ((58.9, -5, .9), (59.6, -5, .9), (60.3, -2, .9), (61.0, -3, .8), (61.7, -5, .9), (62.5, -7, 1.6)): note(w_, n, l, .2)
tune = tune[:N]; k = int(2.2 * SR); ir = lp(rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 3.1), 5000); ir /= np.sqrt((ir ** 2).sum()); tune = tune + .35 * fftconvolve(tune, ir)[:N]
mus = np.tanh((mus + tune) * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000); mus = mus - .62 * lp(mus, 125) + .35 * hp(mus, 350); lift = np.interp(t, *zip(*LIFT)); save('score', mus * 10 ** (lift / 20))          # less rumble, more of what a phone can play
print('sounds:', len(os.listdir(O)), 'from', len(set(USED)), 'recordings'); open(f'{V}/out/used.txt', 'w').write(' '.join(sorted(set(USED), key=int)))
