#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 63.6; N = int(LEN * SR)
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
    k = int(min(xf, len(x) / SR / 3) * SR); y = x[:len(x) - k].copy(); r = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(r) + x[len(x) - k:] * np.sqrt(1 - r); return np.tile(y, int(sec * SR / len(y)) + 2)[:int(round(sec * SR))]
def ring(x, sec, xf=1.5):         # a bed exactly `sec` long whose end runs into its own start
    k = int(xf * SR); y = loop(x, sec + xf + .01); r = np.linspace(0, 1, k); z = y[:int(sec * SR)].copy(); z[:k] = z[:k] * np.sqrt(r) + y[int(sec * SR):int(sec * SR) + k] * np.sqrt(1 - r); return z
def save(name, x, db=-3): x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); return x
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]

# ---------------------------------------------------------------- the hero sound: one sip, always the same recording, always the same rhythm
sl = hp(raw(320139), 180); s0 = speed(cut(sl, 1.52, 2.12, .02, .1), .86); wet = cut(hp(raw(336541), 200), 6.15, 6.6, .03, .15); SIP = pad(norm(s0), norm(speed(wet, .8), -14)); SIP = SIP[:int(.78 * SR)]
save('sip', room(fade(SIP, .01, .12), .3, .12), -2); save('sip_far', lp(room(SIP, .5, .35), 3400), -3); save('sip_close', pad(fade(SIP.copy(), .005, .1), norm(lp(SIP, 700), -9)), -1); sw_ = hp(raw(418853), 90); save('swallow', speed(cut(sw_, .95, 1.3, .01, .1), .8)); gl_ = [cut(sw_, a, a + .36, .01, .1) for a in (0.02, 1.0, 1.9, 3.75)]; [save(f'gulp{i}', x) for i, x in enumerate(gl_)]
# ---------------------------------------------------------------- clay
a, b, c, d = hp(raw(172000), 160), hp(raw(214336), 160), hp(raw(127200), 120), hp(raw(194685), 160)
th = speed(cut(raw(332661), 0, .45), 1.25); save('smash', room(pad(norm(speed(cut(b, 0, 1.6, .001, .4), .74)), norm(speed(cut(a, .55, 2.4, .001, .4), .7), -5), norm(th, -5)), .35, .16), -1); save('smash_small', room(pad(norm(speed(cut(a, .55, 1.9, .001, .3), .8)), norm(th, -8)), .3, .12), -2); save('bits', fade(speed(cut(d, .64, 1.6, .005, .3), .75))); save('bits2', speed(cut(a, .95, 1.6, .005, .2), .8)); save('spin', fade(np.concatenate([norm(speed(cut(a, 1.0, 1.12, .003, .05), .8 + .02 * k), -8 - k) for k in range(9)]), .01, .2))
save('clink', speed(cut(raw(404477), .05, .6, .002, .3), .8)); save('glassdown', pad(norm(speed(cut(raw(418883), 5.45, 5.9, .002, .2), .95)), norm(speed(cut(raw(404477), .05, .4, .002, .2), .7), -12))); save('cupdown', speed(cut(raw(406270), 0, .4), 1.1))
# ---------------------------------------------------------------- the stall and the station
save('boil', loop(cut(raw(415893), .2, 17), 26)); save('pour', cut(raw(413280), 1.05, 2.3, .02, .3)); save('fire', loop(raw(394754), 26)); w9 = hp(raw(9923), 250); save('whistle_far', room(cut(w9, 2, 9, .4, 1.5), .9, .5)); save('whistle', room(cut(hp(raw(407394), 250), 4.7, 6.3, .01, .4), 1.1, .5)); tr = raw(434714); save('train', cut(tr, .6, 16.5, 1, 2)); save('wind', loop(raw(69509), 26)); save('crickets', raw(129678)); save('birds', cut(raw(414710), .55, 7.2, .3, .4)); save('bell', lp(cut(raw(405029), 1.3, 6, .02, 2), 5000)); save('snore', lp(cut(raw(432996), 4.8, 6.6, .1, .3), 2600))
# ---------------------------------------------------------------- the room
pc = hp(raw(391351), 300); [save(f'pen{i}', x) for i, x in enumerate(onsets(pc, 8, .35, .22))]; save('pens_in', cut(raw(390152), .25, .95, .01, .2)); lt = raw(249931); save('switch', pad(cut(lt, .66, .9, .001, .1), at(cut(lt, .97, 1.15, .001, .1) * .6, .09))); dr = raw(389695); save('door', room(pad(cut(dr, .45, 1.1), at(cut(dr, 1.3, 1.9), .3)), .4, .2)); save('doorslam', room(cut(raw(413274), .45, 1.1, .002, .3), .5, .3)); save('steam', cut(raw(398077), .8, 2.3, .15, .6)); save('drop', norm(cut(raw(386440), .55, .8, .002, .1))); save('rustle', cut(raw(208689), 4.3, 5.5, .05, .3)); save('rustle2', cut(raw(208689), 10.2, 11.3, .05, .3)); save('cloth', cut(raw(280205), 6.3, 7.3, .03, .3)); ch = hp(raw(159645), 90); save('bed', speed(cut(ch, .55, 1.15), .8)); save('bed2', speed(cut(ch, 3.6, 4.3), .72)); save('woodstep', room(speed(cut(raw(406270), 0, .4), .7), .5, .4))
for i, x in enumerate(onsets(hp(raw(272540), 80), 8, .25, .26)): save(f'step{i}', x)
# ---------------------------------------------------------------- people (a man)
save('yawn', cut(raw(240139), 1.5, 3.0, .05, .3)); save('sigh', cut(raw(429326), 1.5, 2.2, .05, .2)); save('exhale', cut(raw(399641), 1.1, 2.0, .02, .3)); [save(f'gasp{i}', cut(raw(n), a, b, .01, .12)) for i, (n, a, b) in enumerate(((344415, .08, .6), (344416, .15, .65), (344407, .1, .6), (344417, 0, None), (401333, .25, .85)))]; sc = raw(345450); save('scream', room(cut(sc, .05, 1.25, .01, .3), .35, .16)); save('scream2', room(cut(raw(222589), 0, 1.5, .01, .4), .4, .2)); br = raw(434548); save('breath', speed(cut(br, .3, 9.4, .05, .3), .94)); save('ouch', speed(cut(raw(171942), 1.45, 1.8, .01, .1), 1.05)); save('whisper', hp(raw(316797), 250))
# ---------------------------------------------------------------- hits, heart
bm = raw(255111); im = raw(430977); gg = raw(389783); nv, nw = raw(119506), raw(119507)
save('hit', pad(norm(cut(im, 0, 3.2, .002, 1.2)), norm(cut(bm, 0, 3, .002, 1.2), -4), norm(speed(cut(gg, 0, 3, .002, 1.5), 1.3), -10)), -1); save('hit_low', pad(norm(speed(cut(bm, 0, 3, .002, 1.2), .8)), norm(speed(cut(gg, 0, 3, .01, 1.5), .8), -8)), -2); save('stab', pad(norm(cut(nv, 0, 2.2, .002, .9)), norm(speed(cut(nw, 0, 2.2, .002, .9), 1.12), -2)), -2); r_ = speed(cut(gg, 0, 3.4, .01, .3), .7)[::-1]; save('riser', fade(r_[-int(3 * SR):], .8, .01))
lub = lp(speed(cut(raw(332661), 0, .4), .85), 260); lub = np.tanh(norm(lub, 0) * 2.2); dub = speed(lub, 1.22) * .7
for name, bpm in (('heart_slow', 66), ('heart_fast', 124)): b = 60 / bpm; beat = np.zeros(int(b * SR)); q = pad(lub, at(dub, min(.27, b * .42))); m = min(len(q), len(beat)); beat[:m] = q[:m]; save(name, np.tile(fade(beat, .001, .04), int(16 / b)))
# ---------------------------------------------------------------- the music: recorded cellos, violins and a didgeridoo, following the story's tension (ends where it begins)
TEN = [(0, .34), (2.0, .4), (3.4, .24), (6.0, .16), (8.2, .22), (10.3, .42), (11.4, .24), (13.4, .26), (14.4, .4), (15.05, .12), (16.0, .3), (17.2, .5), (18.2, .3), (19.8, .2), (20.6, .12), (22.2, .16), (24.0, .22), (25.0, .12), (27.5, .12), (29.6, .2), (30.5, .5), (32.2, .7), (33.6, .8), (34.1, .1), (35.0, .5), (37.2, .62), (39.4, .8), (40.7, 1), (41.05, .7), (42.0, .4), (43.3, .1), (44.6, .1), (47.3, .06), (47.9, .015), (49.4, .02), (49.9, .55), (51.5, .95), (53.4, 1), (54.9, .7), (55.4, .42), (57.6, .5), (58.35, .1), (58.5, 1), (59.2, .9), (60.2, .4), (61.0, .42), (62.4, .3), (63.6, .34)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275278), .6, 4.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275272), 1, 6.8), .6), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429); bow = raw(330136)
cel = rms(ring(semi(c2, 2), LEN), -21) + .8 * rms(ring(semi(c2, 3), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 8), LEN, .9), -23)                       # D, E flat, B flat
trem = rms(ring(semi(e2, -2), LEN), -21) + .9 * rms(ring(semi(f3, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 4), LEN, .8), -22)
high = rms(ring(semi(v6, 1), LEN), -24) + .9 * rms(ring(v6, LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 3), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26); bl = rms(lp(ring(mid(bow, .5, min(9, len(bow) / SR - .3)), LEN), 2500), -27)
sw = .82 + .18 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + (hrm + bl) * .7 * q(.05, .3)
mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; save('score', mus + lp(w, 5000) * np.clip(ten / .06, .15, 1), -3)
print('sounds:', len(os.listdir(O)))
