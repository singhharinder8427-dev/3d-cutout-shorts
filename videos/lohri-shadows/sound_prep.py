#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import json, os, re, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
TM = json.load(open(f'{V}/out/times.json')); EV, MUTE, BEAT = TM['EV'], TM['MUTE'], TM['BEAT']          # node times.mjs
rng = np.random.default_rng(12); LEN = TM['END']; N = int(round(LEN * SR))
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


phone = lambda x, d=2.6, k=.7: (lambda z: z - k * lp(z, 150))(np.tanh(norm(x, 0) * d))          # what a phone speaker can play: overtones up, rumble down
# ---------------------------------------------------------------- the dhol: a low skin on every beat, a sharp one between, 130 beats to the film; cut dead at EV.hush
low_ = pad(norm(cut(raw(130408), 0, .75, .001, .4)), norm(cut(raw(73010), 0, .3, .001, .15)) * .8, norm(cut(raw(171505), 0, .2, .001, .1)) * .5); low_ = np.tanh(norm(low_, 0) * 2.4); low2 = norm(speed(low_, 1.12)) * .7
hi_ = pad(norm(cut(raw(422371), 0, .22, .001, .1)), norm(hp(cut(raw(130422), 0, .3, .001, .2), 250)) * .7, norm(cut(raw(422325), 0, .14, .001, .06)) * .7); hi2 = norm(speed(hi_, 1.1)) * .5
def dhol(a, b, ph=0):
    y = np.zeros(N + SR); k = int(np.ceil(a / BEAT - 1e-6))
    def hit(x, t, g):
        if a - 1e-6 <= t < b: i = int(t * SR); y[i:i + len(x)] += x[:len(y) - i] * g * (1 + .08 * rng.standard_normal())
    while k * BEAT < b:
        t, m = k * BEAT, (k + ph) % 4; hit(low_ if m != 1 else low2, t, 1); hit(hi_, t + BEAT * .5, .9); hit(hi2, t + BEAT * .68, .75)
        if m in (1, 3): hit(hi2, t + BEAT * .18, .6); hit(low2, t + BEAT * .68, .55)
        if m == 3: hit(hi_, t + BEAT * .84, .7)
        k += 1
    i = int(b * SR); y[i:i + 240] *= np.linspace(1, 0, 240); y[i + 240:] = 0; return y[:N]
d1 = dhol(0, EV['hush']); box_ = lambda x: hp(lp(x, 5200), 110)
mem = np.interp(np.arange(N) / SR, [0, 32.9, 33.8, 34.85, 35.0, 40.0, 41.1, 41.7, EV['hush']], [1, 1, .55, .55, .4, .3, .3, 1, 1.15]); save('dhol', room(phone(box_(d1), 1.8, .85), .25, .12)[:N] * mem * (np.arange(N) < EV['hush'] * SR + 240)); save('dhol_seam', room(phone(box_(dhol(63.75, LEN, 2)), 1.8, .85), .25, .12)[:N] * np.clip((np.arange(N) / SR - 63.7) / 1.3, 0, 1)); save('dhol1', room(phone(pad(low_, at(hi_ * .5, .01))), 1.8, .5)); save('dhol2', room(phone(low_), 2.2, .7))
# ---------------------------------------------------------------- the song: our own eight-beat tune on sung vowels, no words; every voice stops when its singer does
TUNE = [(0, .95, 0), (1, .5, 3), (1.5, .5, 5), (2, .95, 7), (3, .95, 5), (4, .5, 3), (4.5, .5, 5), (5, .5, 3), (5.5, .5, 0), (6, .9, -2), (7, .95, 0)]          # beat, length in beats, steps over D
men = {'o': (raw(401003), 5.2, 164.8), 'a': (raw(401002), 4.6, 164.0), 'e': (raw(401007), 3.6, 171.0)}; wom, boy = raw(394226), raw(388683); choir = raw(392172)
def steps(f): return 12 * np.log2(146.83 / f)
SING = {'dada': ('o', 0, -14, .8), 'papa': ('a', 0, 9, 1), 'chacha': ('e', 0, -5, 1.15), 'fufa': ('o', 0, 16, .9), 'you': ('a', 0, -10, .8), 'dadi': ('w', 12, -12, .8), 'mummy': ('w', 12, 6, 1), 'chachi': ('w', 12, 14, .9), 'bua': ('w', 12, -4, 1.15), 'guddi': ('b', 24, 8, .55), 'mini': ('b', 24, -10, .6)}
def singer(n, a, b, ph=0):
    src, oc, det, g = SING[n]; y = np.zeros(N + SR); dl = .012 * (sum(map(ord, n)) % 5); k = int(a / BEAT) - 8
    while k * BEAT < b:
        if (k + ph) % 8 == 0:
            for q, l, s in TUNE:
                t = (k + q) * BEAT + dl; d = l * BEAT * .97
                if t < a - .02 or t >= b: continue
                if src in men: x, i0, f = men[src]; st = steps(f) + s; x = x[int((i0 + rng.uniform(0, 1.6)) * SR):]
                elif src == 'w': x = wom[int((1.35 + rng.uniform(0, .3)) * SR):int(3.6 * SR)]; st = steps(221) + 12 + s
                else: x = boy[int(.12 * SR):int(1.02 * SR)]; st = steps(571) + 24 + s
                kk = 2 ** ((st + det / 100) / 12); z = speed(x[:int((d + .1) * kk * SR)], kk)[:int(d * SR)]; m = len(z); u = np.arange(m) / SR
                e = np.minimum(1, u / .035) * np.minimum(1, (m / SR - u) / .07) * (1 - .25 * u / d); i = int(t * SR); z = z / (np.sqrt((z ** 2).mean()) + 1e-9) * .1 * e * g; y[i:i + m] += z[:len(y) - i]
        k += 1
    i = int(b * SR); j = int(.09 * SR)
    if i + j < len(y): y[i:i + j] *= np.linspace(1, 0, j); y[i + j:] = 0
    return y[:N]
def crowd(a, b, ph=0, who=None): return sum(singer(n, a, min(b, (MUTE.get(n, 8.4) if a < 10 else 99)), ph) for n in (who or SING) if not (n == 'you' and a > 40))
s1 = crowd(0, 31); s2 = crowd(EV['sing'], LEN, 6); s3 = lp(crowd(33, 41.4), 900) * np.interp(np.arange(N) / SR, [33, 34, 40.8, 41.3], [0, 1, 1, 0])
save('song', room(hp(s1, 120), .5, .22)[:N]); save('song2', room(hp(s2, 120), .5, .22)[:N]); save('song_far', s3)
save('last_voice', room(singer('dada', 28, 30.65), 1.6, .5)[int(29 * SR):int(33 * SR)])
cl = onsets(raw(411059), 9, .2, .16) + onsets(raw(347118), 1, .3, .2); cl = [norm(hp(x, 350)) for x in cl]
def claps(a, b, off_=.5):
    y = np.zeros(N + SR); k = int(np.ceil(a / BEAT))
    while (k + off_) * BEAT < b:
        for j in range(4 if a > 40 or k * BEAT < 28.9 else 2): x = speed(cl[int(rng.integers(len(cl)))], rng.uniform(.88, 1.15)); i = int(((k + off_) * BEAT + rng.uniform(-.012, .022)) * SR); y[i:i + len(x)] += x * rng.uniform(.4, 1)
        k += 1
    return y[:N]
save('claps', room(claps(0, 30.4), .4, .2)[:N]); save('claps2', room(claps(EV['sing'] + .3, LEN), .4, .2)[:N])

# ---------------------------------------------------------------- the fire
cr, cr2 = hp(raw(422742), 300), hp(cut(raw(422851), .55, 1.1), 300); y = np.zeros(int(24 * SR)); 
for i in range(46): x = (cut(cr, *(lambda a: (a, a + .35))(rng.uniform(0, 1.9)), .004, .1) if i % 3 else cr2) * rng.uniform(.4, 1.2); x = speed(x, rng.uniform(.8, 1.25)); j = int(rng.uniform(0, 23.2) * SR); y[j:j + len(x)] += x / (np.abs(x).max() + .02)
save('fire', loop(pad(y * .3, rms(loop(hp(raw(234548)[int(1.5 * SR):int(12 * SR)], 90), 24), -24), rms(loop(hp(raw(400900), 900), 24), -34)), 23)); fl = raw(234548); save('flare', pad(norm(cut(lp(raw(280205), 2600), 7.0, 7.9, .02, .5)) * .8, norm(hp(cut(fl, 6.2, 7.4, .04, .7), 90)), at(norm(cr2), .08) * .7, at(norm(cr2), .22) * .5)); [save(f'pop{i}', x) for i, x in enumerate(onsets(pad(cr, raw(422851)), 4, .2, .22))]

# ---------------------------------------------------------------- people
c = raw(399627); save('cough', cut(c, .85, 1.65)); save('cough2', cut(c, 1.75, 2.1)); gs = onsets(raw(188209), 6, .8, 1.1); [save(f'gasp{i}', x) for i, x in enumerate(gs)]; save('gasp_all', room(pad(*[at(speed(x, k) * v, o) for x, k, v, o in zip(gs, (1, .8, .72, 1.1, .85, .92), (1, .9, .9, .7, .8, .8), (0, .03, .07, .1, .05, .12))]), .5, .2))
save('gasp_you', cut(raw(333412), .05, 1.5, .01, .4)); save('gasp_bua', cut(raw(414213), .45, .85)); save('gasp_man', cut(raw(344415), .1, .6)); save('gasp_kid', cut(raw(363586), 0, .6)); save('choke', cut(raw(318077), .38, 1.0)); save('whimper', speed(cut(raw(318077), .38, 1.0), .92))
br = raw(434548); save('breath', br); save('breath2', raw(434549)); save('sigh', cut(raw(399641), 1.05, 2.1, .05, .3)); ex = raw(398944); save('cold_breath', room(speed(cut(ex, .2, 1.65, .05, .3), .62), 1.4, .5)); wh = raw(193812); save('whisper', room(speed(cut(wh, .9, 8.6, .2, .3), .82), .8, .3)); save('ghosts', room(speed(raw(316797), .85), 1.2, .4))
save('kids', cut(raw(416703), 1.0, 3.2, .1, .5)); lg = raw(148915); save('laugh_old', room(lp(speed(cut(lg, .0, 2.4, .01, .4), .7), 3200), 1.1, .35)); save('laugh_last', room(speed(cut(lg, 2.55, 5.4, .01, .5), .62), 1.3, .45)); save('laugh_you', cut(raw(405613), 3.85, 6.0, .02, .5)); save('chuckle', cut(raw(191898), 4.35, 5.05, .01, .2)); save('scream', room(cut(raw(391362), 0, 1.0, .005, .3), 1.2, .35)); save('scream_all', room(cut(raw(169628), .1, 1.6, .005, .5), 1.0, .3))
for i, x in enumerate(onsets(hp(raw(422854), 100), 4, .3, .3) + onsets(hp(raw(353799), 100), 5, .4, .3)): save(f'step{i}', x)
jw = raw(431156); [save(f'bangle{i}', cut(jw, a, a + .4, .005, .2)) for i, a in enumerate((0, .28, .87, 1.17, 3.25, 3.88))]; ct = raw(280205); save('cloth', cut(ct, 7.0, 7.8, .03, .3)); save('cloth2', cut(ct, 3.6, 4.2, .03, .2)); ru = raw(208689); save('rustle', cut(ru, 9.0, 10.0, .05, .3)); pp = raw(382654); a = int(np.abs(hp(pp, 800)).argmax()) / SR; save('note', norm(hp(cut(pp, max(0, a - .15), a + .75, .02, .2), 500))); save('note2', norm(hp(cut(pp, 14.7, 15.9, .05, .3), 500)))
# ---------------------------------------------------------------- the yard, the gate, the wire
dr = raw(104098); save('gate', room(speed(cut(dr, .1, 1.9, .03, .2), .62), .6, .3)); sm_ = raw(138084); i = 1.8 + int(np.abs(sm_[int(1.8 * SR):int(3 * SR)]).argmax()) / SR; save('gate_shut', room(phone(pad(cut(sm_, i - .03, i + .9, .003, .4), at(cut(raw(125343), 2.1, 2.9) * .8, .12))), .7, .35)); save('latch', cut(raw(125343), 2.15, 2.9)); save('click', norm(hp(cut(raw(125343), 4.5, 4.75, .002, .1), 700)))
save('crickets', raw(129678)); save('wind', loop(raw(69509), 24))
# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); bowl = raw(271370); gl = raw(396536)
save('hit', phone(pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5), 3)); hl = (pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .6)) * .6)); save('hit_low', phone(hl, 3, .85)); save('stab', norm(cut(vio2, 0, 2.2, .002, .6))); save('stab2', norm(speed(cut(vio, 0, 2.2, .002, .6), 1.12)))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; save('riser', pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)))
save('glassbow', room(cut(gl, .3, None, .3, .5), 1.5, .4)); save('bowl', cut(bowl, 0, 6, .003, 2)); save('ice', room(speed(cut(gl, .3, None, .05, .6), .5), 2, .6)); sh = speed(cut(raw(373785), .6, 4.6, .3, 1), .84); save('tear_away', room(pad(norm(sh) * np.linspace(.2, 1, len(sh)) ** 2, at(norm(cut(ct, 7, 7.9)) * .6, len(sh) / SR - .5)), 1, .35))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7; lb = pad(lub, at(dub, .24)); save('lub', lb - .75 * lp(lb, 90))

# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo and a far choir, following the story's tension
E = EV; TEN = [(0, .34), (3.3, .36), (4.4, .62), (5.6, .4), (7.0, .5), (8.6, .46), (10.4, .34), (11.6, .42), (13.1, .6), (15.0, .72), (15.9, .52), (17.4, .72), (18.6, .56), (20.2, .72), (21.2, .8), (22.7, .84), (23.4, .56), (24.7, .5), (26.4, .55), (27.7, .8), (28.7, .6), (30.3, .72), (31.0, .5), (31.4, .85), (32.3, .8), (33.2, .16), (35.8, .16), (37.4, .28), (38.7, .2), (39.8, .34), (41.4, .5), (E['hush'] - .02, .6), (E['hush'], .06), (43.6, .12), (44.8, .75), (45.6, .58), (47.4, .7), (48.6, .85), (49.7, .95), (50.4, .42), (52.8, .3), (53.6, .22), (54.3, .75), (55.2, .6), (55.7, .8), (56.4, .95), (57.4, .8), (58.4, 1), (59.4, .5), (60.6, .55), (61.8, .75), (63.4, .7), (LEN, .34)]
LIFT = [(0, 4), (6, 4), (6.8, 6), (8.5, 6), (11, 3), (22, 2), (24, 4), (27, 2), (33, 2), (33.6, 9), (35.4, 9), (36, 11.5), (38, 11.5), (39, 9.5), (41.6, 3), (42.3, 0), (42.5, 8), (44.3, 5), (44.9, 1), (50, 3), (50.6, 9), (53.6, 9), (54.3, 1), (LEN, 3)]          # keeps the bed in reach of the voice (HI-F5)
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
d3, b2, f3s = (mid(raw(i), .8, min(6, len(raw(i)) / SR - .6)) for i in (372819, 372815, 372824)); e2 = mid(raw(372860), 1.0, 7.5); ft = mid(raw(372862), .8, 5.2); v6, v5 = mid(raw(373783), .6, 5.4), mid(raw(373785), .6, 4.4)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.6), .5), LEN), 500), -20); harm = rms(lp(ring(mid(raw(47429), 8, 20), LEN), 1800), -26); ch = rms(lp(ring(semi(mid(choir, .4, 2.8), -10), LEN, .8), 1500), -25)
low = rms(ring(speed(d3, .5), LEN), -20) + .8 * rms(ring(d3, LEN, 1.1), -22) + .45 * rms(ring(semi(d3, 1), LEN, .9), -23)
trem = rms(ring(semi(e2, -2), LEN), -21) + .8 * rms(ring(semi(ft, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(ft, -2), LEN, .8), -22); high = rms(ring(semi(v6, 2), LEN), -25) + .9 * rms(ring(semi(v6, 3), LEN, 1.1), -25) + .6 * rms(ring(semi(v5, -2), LEN, .7), -25); sw = .84 + .16 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.3 + .7 * q(.1, .6)) * np.clip(ten / .12, .35, 1) + low * (.3 + .8 * q(.12, .7)) * np.clip(ten / .12, .3, 1) * sw + trem * q(.34, .88) * 1.1 + high * q(.58, 1) * .85 + harm * .7 * q(.02, .1) + ch * q(.45, .95) * .5
# the song comes back wrong: the same eight beats on a lone cello, an octave down and half as fast, when the shadow stands behind you and when yours is gone
c5 = norm(cut(raw(372820), .3, 6.4, .03, .4)); tune = np.zeros(N + SR * 6)
def note(when, n, dur, g): y = semi(c5, n)[:int(dur * SR)]; y = fade(y, .06, min(.5, dur * .4)) * g; i = int(when * SR); tune[i:i + len(y)] += y
for a, k, g, o in ((43.0, 1.35, .26, -24), (54.4, 1.5, .24, -24), (59.4, 1.2, .24, -24), (34.0, 1, .16, -12)):
    for b, l, s in TUNE[:9 if a != 59.4 else 7]: note(a + b * BEAT * k, s + o - (1 if (s == 7 and o == -24) else 0), l * BEAT * k + .35, g)
tune = tune[:N]; k = int(2.2 * SR); ir = lp(rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 3.1), 5000); ir /= np.sqrt((ir ** 2).sum()); tune = tune + .35 * fftconvolve(tune, ir)[:N]
mus = np.tanh((mus + tune) * 1.3) / 1.3; mus = mus - .75 * lp(mus, 140) + .5 * hp(mus, 350); save('score', mus * 10 ** (np.interp(t, *zip(*LIFT)) / 20))
print('sounds:', len(os.listdir(O)), 'from', len(set(USED)), 'recordings'); open(f'{V}/out/used.txt', 'w').write(' '.join(sorted(set(USED), key=int)))
