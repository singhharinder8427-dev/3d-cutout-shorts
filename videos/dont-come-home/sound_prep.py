#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 57.2; N = int(LEN * SR)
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


# ---------------------------------------------------------------- through the glass: a rush of air with a bowed bell in it, darker every time
sw = raw(402238); wb = raw(393955); bell = raw(330136); glassy = raw(259949)
for i, k in enumerate((1.0, .94, .88, .8, .72, .62)): a = speed(cut(sw, .18, 1.5, .02, .5), k); b = speed(cut(bell, .3, 1.8, .15, .7), k); c = speed(cut(wb, .05, .9, .05, .3), k * .8); save(f'glass{i}', fade(room(pad(norm(a), norm(b) * .5, norm(c) * (.25 + .08 * i)), .5, .3), .05, .5))
# ---------------------------------------------------------------- phones
r = raw(254186); save('ring', hp(cut(r, .58, 1.86, .004, .05), 300)); save('hangup', cut(raw(434124), .53, .85, .002, .05)); d = raw(249538); save('drop', room(pad(cut(d, .3, 1.0, .002, .1), speed(cut(raw(332661), 0, .45), 1.15) * .8), .4, .25)); vb = raw(369839); save('buzz', cut(vb, .42, 1.5, .02, .1))
# ---------------------------------------------------------------- the two rooms
tk = raw(403001); one = cut(tk, 0, .12, .001, .04); two = cut(tk, .97, 1.12, .001, .04); t2 = np.zeros(2 * SR); t2[:len(one)] += one; t2[SR:SR + len(two)] += two * 1.1; save('clock', np.tile(t2, 30)); save('clock_close', np.tile(room(t2 + lp(t2, 900) * .6, .7, .35)[:2 * SR], 30))
save('fan', loop(lp(raw(433874)[int(15 * SR):int(27 * SR)], 3000), 24)); save('night', raw(129678))
c1 = hp(raw(390800), 200); c2 = hp(raw(390801), 200); c3 = hp(raw(411170), 200); sl = [cut(c1, 5.25, 5.75, .02, .12), cut(c1, 6.35, 6.9, .02, .12), cut(c2, 5.15, 5.6, .02, .12), cut(c2, 6.0, 6.5, .02, .12), cut(c3, .02, .3, .01, .1), cut(c1, 3.9, 4.3, .02, .1)]
for i, x in enumerate(sl): save(f'chew{i}', pad(lp(norm(x), 5200), speed(lp(norm(x), 2500), .7) * .6))
cu = raw(419969); [save(f'clink{i}', cut(cu, a, a + .3, .003, .12)) for i, a in enumerate((1.05, 1.5, 1.95, 2.4))]; save('forkdown', cut(raw(418520), 1.98, 2.27, .002, .08)); fr = [cut(cu, a, a + .085, .002, .04) for a in (1.05, 1.32, 1.62, 1.86, 2.1, 2.45, 2.8)]; y = np.zeros(int(2.6 * SR))
for i in range(22): x = fr[i % 7] * (.55 + .45 * abs(np.sin(i * 1.7))); a = int((.02 + i * .112 + .018 * np.sin(i * 5)) * SR); y[a:a + len(x)] += x[:len(y) - a]
save('rattle', y); cp = raw(406716); save('cup', cut(cp, .4, 1.1)); save('cup_far', room(lp(cut(cp, .4, 1.1), 2200), .8, .6)); ch = raw(188204); save('chair', cut(ch, 18.4, 19.5, .03, .2)); jw = raw(431156); [save(f'bangle{i}', cut(jw, a, a + .5, .01, .2)) for i, a in enumerate((.95, 1.4, 3.3, 4.4))]
save('rustle', cut(raw(208689), 4.3, 5.5, .05, .3)); save('door', room(cut(raw(104096), 0, 1.75, .02, .3), .4, .2)); save('door_scare', room(speed(cut(raw(273466), 1.9, 4.45, .05, .3), .82), .7, .35)); br_ = raw(397332)
for i, x in enumerate(onsets(lp(hp(br_, 70), 4500), 8, .22, .26)): save(f'step{i}', pad(x, speed(lp(norm(x, -8), 500), .8)))
# ---------------------------------------------------------------- people. Through a phone's earpiece: no bass, no air
ear = lambda x: lp(hp(x, 520), 3300); lg = raw(405602); save('laugh', ear(cut(lg, .28, 2.2, .02, .25))); save('laugh_dry', cut(raw(241500), .1, 1.25, .01, .15)); save('gasp', cut(raw(333397), .1, 1.6, .02, .4)); g2 = raw(333397); save('gasp_small', speed(cut(g2, .1, .9, .02, .2), 1.08)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); b2 = raw(434549); save('sigh', cut(b2, .9, 1.9, .05, .3)); save('shout', room(cut(raw(222589), 0, 1.5, .02, .3), .35, .15)); save('whimper', room(cut(raw(318078), .3, .95, .02, .15), .4, .2)); save('hush', hp(cut(raw(234044), .35, 1.4, .1, .3), 250)); save('hisbreath', lp(speed(cut(br, 2.0, 6.5, .1, .3), .62), 2600))
# ---------------------------------------------------------------- his voice: your own take, with a low copy and a breath under it
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{V}/vo.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
import json; WD = json.load(open(f'{V}/words.json'))
for n, (a, b) in enumerate(((113, 115), (189, 198), (212, 225))):
    s0, e0 = WD[a]['start'] - .04, WD[b]['end'] + .08
    for nm, af in (('low', 'rubberband=pitch=0.72,lowpass=f=1900,aecho=0.8:0.5:40|85:0.35|0.2'), ('air', 'rubberband=pitch=1.1,highpass=f=2100,tremolo=f=11:d=0.5')): p = f'{O}/his{n}_{nm}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s0:.3f}', '-t', f'{e0 - s0:.3f}', '-i', f'{V}/vo.wav', '-af', af, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', p], check=True)
# ---------------------------------------------------------------- scares
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); gong = raw(389783)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .74)) * .6, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .6, norm(hp(cut(gong, 0, 4, .01, 2), 160)) * .35)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), .94)) * .7), .01, .6)); save('stopthud', room(pad(speed(cut(thud, 0, .45), .8), norm(speed(cut(imp, 0, .5, .002, .2), 1.2)) * .4), .5, .3)); save('toll', cut(speed(bell, .5), .3, 4.2, .02, 2))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = lp(speed(cut(thud, 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7
for name, bpm in (('heart_slow', 60), ('heart_mid', 88), ('heart_fast', 124)): b = 60 / bpm; beat = np.zeros(int(b * SR)); q = pad(lub, at(dub, min(.27, b * .42))); m = min(len(q), len(beat)); beat[:m] = q[:m]; save(name, np.tile(fade(beat, .001, .04), int(16 / b)))
# ---------------------------------------------------------------- the music: recorded cellos, violas, violins and a didgeridoo, following the story's tension; it stops dead twice
TEN = [(0, .36), (2.2, .62), (4, .7), (6.2, .66), (7.1, .8), (8.7, .76), (9.8, .6), (12.8, .62), (14.8, .74), (17.5, .66), (19.1, .64), (20.7, .62), (22, .66), (23.85, .72), (24.6, .5), (26.05, .58), (27.1, .5), (28.7, .48), (30.5, .62), (31.3, .55), (32.75, .7), (34.4, .5), (36.4, .66), (37.4, .42), (40.2, .55), (41.3, .95), (42.3, .6), (43, .4), (44.78, .5), (44.86, .01), (46.5, .02), (46.9, .3), (48.2, .55), (48.85, .8), (49.9, .82), (50.5, .74), (51.6, .84), (52.12, .8), (52.2, .02), (53.7, .06), (54.8, .3), (55.2, .8), (56.3, 1), (56.54, .9), (56.6, .06), (57.2, .36)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .46), LEN), 520), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.2), .52), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.4); e2 = mid(raw(372860), 1.0, 7.5); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); va = mid(raw(374462), 2, 11)
cel = rms(ring(semi(c2, -2), LEN), -21) + .8 * rms(ring(semi(c2, -1), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 5), LEN, .9), -23); trem = rms(ring(semi(e2, -6), LEN), -21) + .9 * rms(ring(semi(f3, -7), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, -1), LEN, .8), -22); high = rms(ring(semi(v6, -2), LEN), -24) + .9 * rms(ring(semi(v6, -3), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, -1), LEN, .7), -25)
love = np.zeros(N); 
for t0, n, dur in ((37.4, 0, 1.9), (39.2, 3, 1.6), (42.7, 0, 1.3), (43.9, -2, 1.0)): x = rms(fade(semi(va, n)[:int(dur * SR)], .35, .6), -19); a = int(t0 * SR); love[a:a + len(x)] += x[:N - a]
swl = .82 + .18 * np.sin(2 * np.pi * t * 7 / LEN); g = np.clip(ten / .1, 0, 1); mus = didg * (.35 + .65 * q(.1, .6)) * g + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * g * swl + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + love * .9
mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; save('score', mus + lp(w, 5000) * np.clip(ten / .06, .1, 1), -3)
print('sounds:', len(os.listdir(O)))
