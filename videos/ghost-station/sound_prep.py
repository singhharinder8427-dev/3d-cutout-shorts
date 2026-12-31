#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed)."""
import os, re, sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(5); LEN = 71.7; N = int(LEN * SR)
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

# ---------------------------------------------------------------- the hero sound: a goods train of the steam age. One track on film time: far, near, over us, gone
T_ = np.arange(N) / SR; env = lambda *k: np.interp(T_, *zip(*k)); circ = lambda x: x[:N]
def lay(y, x, t, g=1.0): i = int(t * SR); n = min(len(x), len(y) - i); y[i:i + n] += g * x[:n]; return y
wheels, beat, chuff = hp(raw(346957), 45), hp(raw(402074), 40), hp(raw(203175), 60); wb = loop(wheels[int(.3 * SR):int(9 * SR)], LEN); bt = loop(speed(beat, .92), LEN, .25); ch = loop(chuff[int(.4 * SR):int(9.6 * SR)], LEN)
far = env((17.2, 0), (19.5, .10), (20.6, .34), (21.1, .9), (21.7, 1), (22.6, .82), (28.4, .8), (29.0, .62), (29.6, .3), (30.6, .12), (32.2, .03), (33.4, 0)); eng = env((17.6, 0), (19.6, .10), (20.7, .4), (21.1, 1), (22.2, 1), (22.9, .4), (24.5, .12), (27, .03), (28, 0)); gap = 1 - .35 * sum(np.exp(-((T_ - c) / .16) ** 2) for c in (23.36, 24.72, 26.07, 27.43))
near = env((19.8, 0), (21.1, 1), (28.9, 1), (29.7, 0)); dull = lambda x: lp(x, 700)
g_ = far * gap * (near * (wb * 1.0 + bt * .9) + (1 - near) * (dull(wb) * 1.3 + dull(bt))) + eng * 1.25 * (near * ch + (1 - near) * dull(ch) * 1.4); save('goods', g_[int(17 * SR):int(33.6 * SR)], -2)
wh = hp(raw(188240), 250); save('whistle', room(lp(cut(wh, 1.6, 4.1, .12, .9), 3800), 1.8, .5, 3000)); save('whistle_near', room(cut(wh, 1.6, 3.1, .05, .5), 1.2, .3, 4500))
# the evening's last train, laid so that the film's end runs into its beginning
v = np.concatenate([env((66.6, 0), (67.6, .25), (69.3, .8), (71.7, .85))]) + env((0, .85), (1.0, .8), (1.6, .5), (2.6, .22), (4.2, .07), (6, 0)); r2 = ring(cut(speed(wheels, .8), .3, 10), LEN, 1.0); r3 = ring(speed(beat, .62), LEN, .5); c3 = ring(cut(speed(chuff, .8), .4, 11), LEN, 1.0); save('lasttrain', v * (r2 + .9 * r3 + .5 * c3), -3)
ps = hp(raw(417660), 50); save('passing', fade(pad(cut(ps, 2.2, 8.6), at(cut(wheels, .2, 3.2, .3, 1) * .6, 1.0)), .4, 1.2))
# ---------------------------------------------------------------- night, wind, dawn, the closed years
save('crickets', ring(hp(raw(395222), 900), LEN)); save('wind', ring(hp(raw(256862), 90)[int(1 * SR):int(22 * SR)], LEN)); save('windhigh', ring(hp(raw(422863), 200)[int(.6 * SR):int(4 * SR)], LEN, .8)); ow = raw(398734); save('owl', room(cut(ow, 1.0, 3.3, .1, .4), 1.4, .5, 3000)); save('crows', room(hp(raw(414320), 300)[:int(9 * SR)], 1.2, .35)); save('crow', room(raw(54973), 1.2, .5)); rs = raw(208689); save('rustle', loop(hp(np.concatenate([cut(rs, 4.2, 5.1, .1, .1), cut(rs, 8.0, 8.7, .1, .1), cut(rs, 10.0, 10.9, .1, .1), cut(rs, 11.4, 12.1, .1, .1)]), 900), 5)); gate = hp(raw(394673), 150); save('tin', room(speed(cut(gate, 7.0, 9.6, .1, .5), .62), .9, .4)); save('dry', room(speed(cut(gate, .1, 1.5, .1, .4), .45), .8, .4))
for i, (a, b) in enumerate(((4.2, 5.1), (8.0, 8.7), (10.0, 10.9), (11.4, 12.1))): save(f'cloth{i}', cut(rs, a, b, .04, .25))
# ---------------------------------------------------------------- the brass bell, rung by nobody; the lamp; the door
b1 = raw(353233); b1 = b1[max(0, int(np.argmax(np.abs(b1) > .02)) - 200):]; save('bell', pad(norm(b1), norm(speed(b1, .5)) * .45)); save('bell_in', room(lp(pad(norm(b1), norm(speed(b1, .5)) * .5), 5200), .5, .35))
gl, gl2 = raw(203374), raw(389793); save('glass', room(pad(norm(gl), at(norm(cut(gl2, .05, .6)) * .7, .03), at(norm(speed(cut(raw(208696), 2.3, 3.2), 1.1)) * .5, .1), norm(speed(raw(332661), 1.3)) * .6), .4, .2)); save('whoosh', pad(norm(raw(386379)), at(fade(lp(raw(395883)[:int(2.2 * SR)], 2600), .05, 1.2) * .8, .05)))
dl = raw(413274); dl = dl[int(.42 * SR):]; save('slam', room(pad(norm(dl), norm(raw(421478)) * .8, norm(speed(raw(332661), .8)) * .8), .6, .35)); lt = raw(125343); save('latch', room(cut(lt, 4.3, 5.3, .01, .2), .3, .2)); save('creakdoor', room(speed(hp(raw(104098), 80), .8), .4, .2)); save('lock', cut(raw(164649), 0, None)); save('shutter', room(pad(norm(speed(cut(hp(raw(104098), 90), .1, 1.0), 1.5)), at(norm(raw(421478)) * .8, .42)), .3, .15))
# ---------------------------------------------------------------- feet
for i, x in enumerate(onsets(hp(raw(319225), 90), 8, .22, .24)): save(f'run{i}', pad(norm(x), norm(speed(raw(332661), 1.7)) * .5))
for i, x in enumerate(onsets(hp(raw(353799), 70), 6, .5, .3)): save(f'step{i}', x)
bk = raw(403893); save('bike', cut(hp(bk, 900), 2, 6.5, .3, 1.2)); save('thump', room(speed(raw(332661), 1.1), .3, .2))
# ---------------------------------------------------------------- people
save('gasp0', raw(344415)); save('gasp1', cut(raw(333412), .2, 1.3, .02, .2)); save('gasp2', cut(raw(318077), .3, None, .01, .15)); br = raw(434548); save('breath', cut(br, .2, 9.4, .05, .3)); save('panic', norm(speed(cut(br, .2, 5.4, .05, .3), 1.12)))
sg = raw(434549) if os.path.exists(f'{V}/out/raw/434549.wav') and os.path.getsize(f'{V}/out/raw/434549.wav') > 50000 else speed(raw(318084)[int(1.9 * SR):int(3.6 * SR)], .8); save('sigh', cut(sg, .0 if len(sg) < 2.5 * SR else .7, 2.3, .05, .4))
sc = raw(391362); save('scream', room(cut(sc, 2.55, 3.75, .02, .3), .7, .3)); save('sob', room(speed(cut(hp(raw(154427), 110), .1, 5.5, .05, .4), .86), .4, .25)); save('boylaugh', cut(hp(raw(434108), 200), .2, 4.8, .05, .5)); m1, m2 = hp(raw(389640), 90), hp(raw(119459), 90); save('laughA', cut(m1, 1.0, 2.6, .03, .3)); save('laughA2', cut(m1, 4.2, 5.4, .03, .3)); save('laughB', cut(m2, .3, 2.6, .03, .4)); save('laughB2', cut(m2, 2.9, 5.0, .03, .5))
hs = raw(193815); save('whispers', room(cut(hp(hs, 500), 3.0, 9.5, .6, 1.0), 1.2, .5)); save('ghostsing', room(lp(speed(cut(raw(238499), .8, 6.8, .3, 1.0), .8), 2400), 2.0, .6, 2600))
# her voice: the narrator's own words, an octave of breath under them and a cold hall behind them
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '34.40', '-t', '1.62', '-i', f'{V}/vo.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
dp = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', '34.40', '-t', '1.62', '-i', f'{V}/vo.wav', '-af', 'rubberband=pitch=0.72:formant=preserved', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
e_ = np.convolve(np.abs(vo), np.ones(720) / 720, 'same'); air = hp(rng.standard_normal(len(vo)), 1800) * e_; save('hervoice', room(pad(norm(dp) * .8, norm(air) * .35), 2.2, .7, 3000))
save('tear', cut(raw(397449), .3, .95, .01, .1)); save('book', raw(320456)); nb = raw(320456); save('claphands', pad(norm(hp(cut(nb, 0, .09, .001, .05), 500)), at(norm(hp(cut(nb, 0, .06, .001, .04), 900)) * .6, .008)))
# ---------------------------------------------------------------- hits
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); bw = raw(330136)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .6, norm(cut(boom, 0, 3, .002, 1)) * .5, norm(cut(vio2, 1.1, 2.8, .005, .8)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .7)); save('stab', fade(pad(norm(cut(vio2, 1.1, 2.8, .01, .8)), norm(speed(cut(vio, .9, 2.2, .01, .5), 1.06)) * .7), .01, .6)); save('shimmer', cut(bw, .2, 2.4, .05, 1)); tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
# ---------------------------------------------------------------- the heart, on film time and round the loop: slow, faster, dead, racing, slow again
lub = lp(speed(cut(thud, 0, .4), .85), 300); lub = np.tanh(norm(lub, 0) * 3.2); skin = lp(hp(cut(thud, 0, .1, .002, .05), 220), 1400); lub[:len(skin)] += norm(skin) * .5; dub = speed(lub, 1.22) * .7; pair = pad(lub, at(dub, .19)); y = np.zeros(N); BEATS = []
def run(a, b, rate):
    q = a
    while q < b: BEATS.append(q); q += 60 / np.interp(q, *zip(*rate))
run(15.9, 33.5, [(15.9, 62), (20, 78), (24, 96), (28, 118), (30.5, 92), (33.5, 126)]); run(36.42, 48.4, [(36, 164), (39, 156), (42, 120), (45, 88), (48.4, 72)]); run(60.3, 62.4, [(60, 74), (63, 74)]); K = END_ = LEN; step = .9; run(LEN - 3 * step + .05, LEN, [(0, 60 / step), (80, 60 / step)]); run(.05, 3.6, [(0, 60 / step), (4, 60 / step)])
amp = [(0, .8), (2.8, .75), (3.6, .3), (15.8, .55), (20, .7), (27.5, 1), (33.5, 1), (36.4, 1), (41.5, 1), (43, .6), (48, .35), (60.2, .5), (62.4, .5), (69, .5), (71.7, .8)]
for q in BEATS: k = int(q * SR); m = min(len(pair), N - k); y[k:k + m] += pair[:m] * np.interp(q, *zip(*amp))
save('heart', y); open(f'{V}/out/beats.txt', 'w').write(' '.join(f'{b:.2f}' for b in sorted(BEATS)))
# ---------------------------------------------------------------- the music: recorded cellos, violins, a didgeridoo, on the story's tension; silent before her question
TEN = [(0, .36), (2.6, .42), (3.4, .55), (4.4, .38), (7.8, .26), (11.8, .22), (15.7, .32), (17.2, .5), (19.4, .68), (21, .78), (24.3, .84), (27.4, .97), (28.6, .8), (30.2, .5), (31, .26), (32.1, .3), (33.3, .56), (33.66, .5), (33.76, .02), (34.42, .02), (35.8, .26), (35.95, 1), (37.5, .95), (38.9, .86), (39.3, .55), (40, .66), (41.7, .82), (42.6, .5), (44.5, .42), (47, .5), (48, .64), (50.7, .44), (53, .5), (54.6, .6), (56.7, .5), (57.9, .22), (59.8, .2), (60.3, .42), (62.4, .56), (63, .3), (65.5, .3), (67.8, .4), (69.6, .5), (71.7, .36)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1)
semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .5), LEN), 500), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .56), LEN, 1), -20); c2 = mid(raw(372817), 2.6, 8.6); e2 = mid(raw(372860), 1.0, 8.0); f3 = mid(raw(372862), 1.0, 6.3); v6 = mid(raw(373783), 1.0, 6.2); v5 = mid(raw(373785), .6, 4.4); harm = raw(47429)
cel = rms(ring(c2, LEN), -21) + .8 * rms(ring(semi(c2, 3), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 7), LEN, .9), -23)                       # C, E flat, G: a sad boat song that never lands
trem = rms(ring(semi(e2, -4), LEN), -21) + .9 * rms(ring(semi(f3, -5), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 1), LEN, .8), -22)
high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26)
sw = .82 + .18 * np.sin(2 * np.pi * t * 7 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3)
b = 1.0; mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; mus = mus + lp(w, 5000) * np.clip(ten / .06, .15, 1)
mus = .55 * mus + 1.25 * hp(mus, 190)          # a phone has no bass: the strings carry it
# the bed never sinks far under the voice (HI-F5): quiet stretches are lifted to a floor, except the two planned near silences
env = np.sqrt(np.maximum(1e-12, np.interp(t, np.arange(0, LEN, .25), [np.mean(np.take(mus, np.arange(int((q_ - 1) * SR), int((q_ + 1) * SR), 7), mode='wrap') ** 2) for q_ in np.arange(0, LEN, .25)])))
FLOOR = .95 * env.max(); keep = np.clip((ten - .04) / .08, 0, 1); mus = mus * (1 + keep * (np.maximum(1, FLOOR / env) - 1)); save('score', mus, -3)
print('sounds:', len(os.listdir(O)))
