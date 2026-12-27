#!/usr/bin/env python3
"""Turns the public-domain (CC0) recordings listed in sfx_sources.md into this film's sounds: python3 sound_prep.py (needs numpy, scipy)
Raw clips: out/raw/<id>.wav from the FSD50K collection (downloaded if missing). Results: out/sfx/*.wav (not committed).
The party song is our own tune: recorded tabla strokes, a reed and a small bell set, put together note by note and played through a cassette."""
import os, re, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); os.makedirs(f'{V}/out/raw', exist_ok=True)
rng = np.random.default_rng(12); LEN = 64.1; N = int(LEN * SR)
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{V}/sfx_sources.md').read(), re.M))
def raw(i):
    p = f'{V}/out/raw/{i}.wav'
    if not os.path.exists(p): subprocess.run(['curl', '-s', '-L', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{SRC[str(i)]}/{i}.wav'], check=True)
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def fade(y, fi=.005, fo=.03): y = y.copy(); a, b = min(len(y), int(fi * SR)), min(len(y), int(fo * SR)); y[:a] *= np.linspace(0, 1, a); y[len(y) - b:] *= np.linspace(1, 0, b); return y
def cut(x, a, b=None, fi=.005, fo=.03): return fade(x[int(a * SR):int(b * SR) if b else None], fi, fo)
def speed(x, k): f = Fraction(1 / k).limit_denominator(120); return resample_poly(x, f.numerator, f.denominator)          # slower = deeper, like tape
def hp(x, f): return sosfiltfilt(butter(3, f, 'hp', fs=SR, output='sos'), x)
def lp(x, f): return sosfiltfilt(butter(3, f, 'lp', fs=SR, output='sos'), x)
def norm(x, db=-3): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def rms(x, db): return x / (np.sqrt((x ** 2).mean()) + 1e-9) * 10 ** (db / 20)
def room(x, sec=.45, wet=.2, low=4500): n = int(sec * SR); ir = lp(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec), low); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir); y = np.zeros(len(w)); y[:len(x)] = x; return y + wet * w
def pad(*xs): n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def at(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def loop(x, sec, xf=.6): k = int(min(xf, len(x) / SR / 3) * SR); y = x[:len(x) - k].copy(); r = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(r) + x[len(x) - k:] * np.sqrt(1 - r); return np.tile(y, int(sec * SR / len(y)) + 2)[:int(sec * SR)]
def ring(x, sec, xf=1.5): k = int(xf * SR); y = loop(x, sec + xf); r = np.linspace(0, 1, k); z = y[:int(sec * SR)].copy(); z[:k] = z[:k] * np.sqrt(r) + y[int(sec * SR):int(sec * SR) + k] * np.sqrt(1 - r); return z
def save(name, x, db=-3): x = norm(x, db) if db is not None else x; w = wave.open(f'{O}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); return x
def onsets(x, n, gap=.18, dur=.3):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; out = []; e2 = e.copy()
    while len(out) < n and e2.max() > 0: i = int(e2.argmax()); out.append(i * 480 / SR); e2[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .035), t - .035 + dur, .004, .12) for t in sorted(out)]
def f0(x, lo=70, hi=2600): k = len(x) // 2; y = x[max(0, k - 6000):k + 6000]; s = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); a = (f > lo) & (f < hi); return f[a][s[a].argmax()]
def lowest(x, lo=70, hi=2600):      # the lowest strong partial
    k = min(len(x) // 2, SR); y = x[k - k // 2:k + k // 2]; s = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); a = (f > lo) & (f < hi); g = f[a]; q = s[a]; return g[np.argmax(q > .35 * q.max())]

# ---------------------------------------------------------------- the party song: keherwa on the tabla, our own tune in a five-note scale on a reed and small bells
BPM = 138; B = 60 / BPM / 2            # one step = an eighth
ghe, na, tun, te, tas = [norm(fade(raw(i)[:int(.8 * SR)], .001, .3)) for i in (130406, 130421, 130416, 130418, 130430)]
GROOVE = ['gn', 'g', 'n', 't', 'n', 'g', 'gn', 'n']       # dha ge na ti | na ka dhi na
def tabla(steps):
    y = np.zeros(int((steps * B + 1) * SR))
    for i in range(steps):
        for c in GROOVE[i % 8]: x = {'g': speed(ghe, 1.12) * .95, 'n': na * .7, 't': te * .8}[c]; p = int((i * B + (.012 if i % 2 else 0)) * SR); y[p:p + len(x)] += x[:len(y) - p]
        if i % 16 == 14: x = tun * .5; p = int(i * B * SR); y[p:p + len(x)] += x[:len(y) - p]
    return y
reed0 = hp(raw(116955), 200); k0 = int(1.0 * SR); reed0 = reed0[k0:k0 + int(1.6 * SR)]; FR = f0(reed0, 200, 1500)
bellR = {n: raw(i) for n, i in (('g', 348884), ('c', 348911), ('e', 348918), ('a', 348891))}; BF = {k: lowest(x, 300, 5000) for k, x in bellR.items()}
hz = lambda n: 261.63 * 2 ** (n / 12)
def reed(n, sec): x = speed(reed0, hz(n) / FR); x = loop(x, sec + .05, .12) if len(x) < (sec + .05) * SR else x[:int((sec + .05) * SR)]; return fade(norm(x), .012, .05)
def bell(n, sec=1.4, base='a'): return fade(norm(speed(bellR[base], hz(n) / BF[base]))[:int(sec * SR)], .001, .5)
C, D, E, G, A = 0, 2, 4, 7, 9; c = 12
TUNE = [(G, 1), (A, 1), (c, 2), (A, 1), (G, 1), (E, 2), (G, 1), (E, 1), (D, 2), (C, 2), (D, 2), (E, 1), (G, 1), (A, 2), (G, 1), (E, 1), (D, 2), (E, 1), (D, 1), (C, 2), (C, 4)]
def melody(voice, up=0, gain=1, minor=False):
    y = np.zeros(int((40 * B + 2) * SR)); i = 0
    for n, d in TUNE: m = {4: 3, 9: 8}.get(n, n) if minor else n; x = voice(m + up, d * B * .92 if voice is reed else 1.4) * gain; p = int(i * B * SR); y[p:p + len(x)] += x[:len(y) - p]; i += d
    return y, i
rd, S1 = melody(reed, 12, .42); bl, _ = melody(bell, 24, .3); S1 = int(np.ceil(S1 / 8) * 8); L1 = int(S1 * B * SR); drone = reed(-12, S1 * B) * .12 + reed(-5, S1 * B) * .1; tb = tabla(S1)
def wrap(y): z = y[:L1].copy() if len(y) >= L1 else np.pad(y, (0, L1 - len(y))); t = y[L1:]; z[:len(t)] += t; return z
song = wrap(rd) + wrap(bl) + wrap(tb) * .85 + wrap(drone); song = np.tile(song, int(40 / (S1 * B)) + 1)
def cassette(x):      # a small speaker, a worn tape: narrow, a little flutter, soft clipping, hiss
    t = np.arange(len(x)) / SR; j = np.arange(len(x)) + SR * (.00035 * np.sin(2 * np.pi * 6.3 * t) + .0011 * np.sin(2 * np.pi * .9 * t)); y = np.interp(j, np.arange(len(x)), x); y = np.tanh(norm(hp(lp(y, 5200), 230), 0) * 1.7); return y + .006 * hp(rng.standard_normal(len(x)), 2500)
tape = cassette(song); save('song', room(tape, .5, .16)[:len(tape)])
# the same tape starting by itself: it comes up to speed slowly
n = int(2.6 * SR); v = np.clip(np.arange(n) / SR / 1.5, 0, 1) ** .7 * .55 + .45; pos = np.cumsum(v); save('song_start', fade(room(np.interp(pos, np.arange(len(tape)), tape), .5, .16)[:n], .03, .004))
st = int(.22 * SR); v = np.linspace(1, 0, st) ** .8; save('song_stop', fade(np.interp(np.cumsum(v), np.arange(len(tape)), tape), .002, .03))
# her tune: the party tune, slow, in minor, on the small bells, far away
B2 = B; B = .36; gh, k = melody(lambda n, s: bell(n, 2.4), 12, .5, True); B = B2; gh = lp(room(gh, 2.2, .8, 3500), 4200); save('her_tune', gh); save('her_tune_back', fade(gh[:int(5 * SR)][::-1], .4, .02))

# ---------------------------------------------------------------- the switch, the keys of the player, chairs
sw = hp(raw(249931), 150); save('switch', pad(norm(cut(sw, .69, .86, .001, .05)), norm(speed(cut(raw(242866), .12, .3, .001, .05), .7)) * .6)); cl = raw(431448); bt = norm(cut(sw, 1.04, 1.2, .001, .05))
save('clunk', room(pad(norm(cut(cl, .18, .42, .001, .1)), bt * .5, at(norm(cut(raw(242866), .12, .3, .001, .05)) * .4, .03)), .2, .1)); save('playkey', room(pad(norm(speed(cut(cl, .18, .42, .001, .1), .85)), at(bt * .7, .05)), .5, .22))
dg = hp(raw(188204), 120); [save(f'drag{i}', room(cut(dg, a, a + 1.6, .06, .25), .4, .15)) for i, a in enumerate((4.0, 6.5, 18.35))]; wd = raw(406270)
for i in range(3): save(f'plop{i}', room(pad(norm(cut(wd, 0, .5, .001, .2)) * .7, norm(speed(cut(cl, .18, .42, .001, .1), .7 + .12 * i))), .3, .12))
save('sitwood', room(pad(norm(speed(cut(wd, 0, .6, .001, .2), .72)), at(norm(cut(hp(raw(104098), 70), .1, .8, .02, .2)) * .35, .06)), .4, .2)); save('creak', room(speed(cut(hp(raw(104098), 70), .1, 1.9, .02, .4), .7), .5, .25))
for i, x in enumerate(onsets(lp(raw(369638), 1500), 8, .22, .26)): save(f'step{i}', x)
for i, x in enumerate(onsets(hp(raw(422854), 120), 4, .3, .3)): save(f'dirt{i}', x)

# ---------------------------------------------------------------- glass bangles: many thin rings touching
gk = [norm(cut(hp(raw(i), 900), a, a + .5, .001, .3)) for i, a in ((404477, .125), (433721, .2), (339640, .0), (398496, .03))]; jw = hp(raw(431156), 1500)
def bangles(seed, hits, spread, base=1.0):
    r = np.random.default_rng(seed); y = np.zeros(int((spread + 1) * SR))
    for i in range(hits): x = speed(gk[int(r.integers(0, 3))], float(r.uniform(1.5, 2.6) * base)) * r.uniform(.3, 1) * (1 - .5 * i / hits); p = int(r.beta(1.2, 2.2) * spread * SR); y[p:p + len(x)] += x[:len(y) - p]
    return pad(y, norm(cut(jw, .95, .95 + min(1.2, spread + .3), .005, .3)) * .5)
save('bangle0', room(bangles(1, 5, .22), .3, .15)); save('bangle1', room(bangles(2, 8, .32), .35, .2)); save('bangle2', room(bangles(3, 4, .16), .3, .15)); save('bangle_big', room(bangles(4, 16, .6, .92), .5, .22)); save('bangle_tap', room(bangles(5, 2, .05), .25, .15))

# ---------------------------------------------------------------- the children
kl = hp(raw(416703), 160); save('laugh', cut(kl, .4, 6.6, .05, .4)); save('laugh_b', speed(cut(kl, 2.8, 5.6, .04, .3), 1.12)); sq = [hp(raw(i), 200) for i in (315828, 315833, 397317)]; save('squeal', pad(norm(cut(sq[0], .15, 1.7, .02, .3)), at(norm(cut(sq[1], .7, 1.8, .02, .3)) * .7, .12), at(norm(speed(cut(sq[0], .3, 1.2, .02, .3), .86)) * .5, .3)))
save('squeal_b', pad(norm(cut(sq[1], .7, 1.8, .02, .3)), at(norm(speed(cut(sq[0], .15, 1.2, .02, .3), 1.12)) * .7, .1))); save('woah', cut(sq[2], 2.4, 4.4, .1, .4)); kids = hp(raw(361400), 200); save('kids', loop(kids, 24)); save('giggle', cut(hp(raw(219769), 180), 1.3, 3.2, .03, .2)); save('giggle_low', room(speed(cut(hp(raw(219769), 180), 3.7, 5.5, .03, .2), .8), 1.2, .5))
g = raw(188209); [save(f'gasp{i}', x) for i, x in enumerate(onsets(g, 6, .8, 1.1))]; save('gasp_small', cut(raw(363586), 0, .75)); save('gasp_big', cut(raw(333397), .1, 1.6, .02, .4)); br = raw(434548); save('breath', speed(cut(br, .2, 9.4, .05, .3), 1.12)); save('breath_child', speed(cut(raw(235586), .1, 6.4, .05, .3), 1.16))
cp = pad(norm(cut(raw(411059), 0, 4, .01, .3)), norm(cut(raw(418897), .05, 4.6, .01, .4)) * .7, norm(speed(cut(raw(411059), .1, 3.9, .01, .3), 1.09)) * .8); save('claps', cp); save('claps_dull', lp(room(np.concatenate([cp, cp[:int(2 * SR)]]), .9, .5, 1200), 700)); save('scream', cut(hp(raw(220815), 200), 0, None, .01, .2))
hm = raw(434344); save('hum', loop(cut(hp(hm, 80), 2, 14), 12)); save('crickets', raw(129678)); save('train', fade(lp(raw(434714), 1600), 1.5, 3)); save('whistle', fade(lp(room(speed(cut(raw(188240), 0, 8, .3, 1), .9), 2.5, .8, 1500), 1600), .2, 1)); save('rustle', cut(raw(208689), 5.0, 6.0, .02, .3)); save('cloth', cut(raw(280205), 1.0, 2.0, .02, .3))

# ---------------------------------------------------------------- her whisper: the user's own take of her two lines, a breathy high copy and a low one, to lie under the clear voice
import json; WD = json.load(open(f'{V}/words.json'))
def take(a, b): r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(WD[a]['start'] - .04), '-t', str(WD[b]['end'] - WD[a]['start'] + .1), '-i', f'{V}/vo.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float)
def bend(x, r): open('/tmp/mcb.raw', 'wb').write(x.astype('<f4').tobytes()); return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/mcb.raw', '-af', f'rubberband=pitch={r}', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
for name, a, b in (('her1', 186, 190), ('her2', 213, 218)):
    x = take(a, b); hi = bend(x, 1.62); env = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); air = hp(rng.standard_normal(len(x)), 2600) * env; save(name, fade(room(pad(norm(hp(hi, 350)), norm(air) * .28), .5, .3, 6000), .01, .2)); save(name + '_low', fade(room(lp(bend(x, .72), 1500), .8, .4), .01, .2))

# ---------------------------------------------------------------- scares and the heart
imp, boom, thud = raw(430977), raw(255111), raw(332661); vio = hp(raw(119507), 180); vio2 = hp(raw(119506), 180); glass = raw(259949); bow = raw(396536)
save('hit', pad(norm(cut(imp, 0, 3.2, .002, 1.2)), norm(speed(cut(vio, 0, 2.3), .8)) * .55, norm(cut(boom, 0, 3, .002, 1)) * .5)); save('hit_low', pad(norm(cut(boom, 0, 4, .002, 1.5)), norm(speed(cut(imp, 0, 3, .002, 1), .7)) * .6)); save('stab', fade(pad(norm(cut(vio, 0, 2.2, .002, .6)), norm(speed(cut(vio2, 0, 2.6, .002, .6), 1.06)) * .8), .002, .6)); save('bowed', fade(room(speed(bow, .75), 1.5, .6), .3, .8))
tail = norm(cut(imp, 0, 4.2, .002, .5))[::-1]; vr = norm(cut(vio2, 0, 2.8))[::-1]; r = pad(tail * np.linspace(0, 1, len(tail)) ** 1.5, at(vr * np.linspace(0, 1, len(vr)) ** 2 * .7, len(tail) / SR - len(vr) / SR)); save('riser', fade(r, .5, .015))
lub = np.tanh(norm(lp(speed(cut(thud, 0, .4), .85), 300), 0) * 2.6); dub = speed(lub, 1.22) * .7
for name, bpm in (('heart_slow', 66), ('heart_mid', 88), ('heart_fast', 118)): b = 60 / bpm; beat = np.zeros(int(b * SR)); q = pad(lub, at(dub, min(.27, b * .42))); m = min(len(q), len(beat)); beat[:m] = q[:m]; save(name, np.tile(fade(beat, .001, .04), int(16 / b)))

# ---------------------------------------------------------------- the bed: recorded cellos, violins and a didgeridoo, following the story's tension from first to last frame
TEN = [(0, .2), (1.4, .22), (1.5, .42), (2.4, .4), (2.8, .22), (4.2, .13), (8.5, .15), (8.8, .3), (9.4, .22), (12.4, .28), (14.2, .42), (16.4, .56), (17.6, .4), (19.0, .5), (20.0, .3), (20.6, .15), (22.2, .15), (24.3, .3), (24.75, .5), (25.5, .24), (26.5, .28), (26.65, .68), (27.45, .66), (28.6, .5), (31.0, .62), (32.8, .5), (33.4, .5), (33.55, .85), (34.95, .85), (35.3, .6), (36.2, .6), (38.4, .5), (39.8, .32), (41.2, .36), (41.4, .6), (42.5, .55), (42.8, .04), (44.1, .04), (44.3, .7), (45.4, .8), (46.3, .95), (48, .9), (49.4, .75), (51.8, 1), (52.2, .5), (53.8, .5), (55.4, .72), (57.2, .85), (58, .95), (61.1, 1), (61.6, .55), (62.6, .4), (64.1, .2)]
t = np.arange(N) / SR; ten = np.interp(t, *zip(*TEN)); q = lambda lo, hi: np.clip((ten - lo) / (hi - lo), 0, 1); semi = lambda x, n: speed(x, 2 ** (n / 12)); mid = lambda x, a, b: cut(x, a, b, .01, .01)
didg = rms(lp(ring(speed(mid(raw(275272), 1, 6.8), .53), LEN), 600), -20); didg2 = rms(ring(speed(mid(raw(275278), .6, 4.8), .6), LEN, 1), -20); c2, e2, f3, v6, v5, harm = mid(raw(372817), 2.6, 8.6), mid(raw(372860), 1.0, 8.0), mid(raw(372862), 1.0, 6.3), mid(raw(373783), .6, 5.4), mid(raw(373785), .6, 4.6), raw(47429)
cel = rms(ring(semi(c2, 2), LEN), -21) + .8 * rms(ring(semi(c2, 3), LEN, 1.1), -21) + .5 * rms(ring(semi(c2, 8), LEN, .9), -23); trem = rms(ring(semi(e2, -2), LEN), -21) + .9 * rms(ring(semi(f3, -3), LEN, 1.2), -21) + .8 * rms(ring(semi(f3, 3), LEN, .8), -22); high = rms(ring(v6, LEN), -24) + .9 * rms(ring(semi(v6, -1), LEN, 1.1), -24) + .6 * rms(ring(semi(v5, 1), LEN, .7), -25); hrm = rms(lp(ring(mid(harm, 8, 20), LEN), 1800), -26); sw = .82 + .18 * np.sin(2 * np.pi * t * 8 / LEN)
mus = didg * (.35 + .65 * q(.1, .6)) * np.clip(ten / .1, 0, 1) + didg2 * .5 * q(.4, .9) + cel * (.25 + .9 * q(.12, .7)) * np.clip(ten / .1, 0, 1) * sw + trem * q(.32, .85) * 1.15 + high * q(.55, 1) * .95 + hrm * .7 * q(.05, .3)
mus = np.tanh(mus * 1.3) / 1.3; w = fftconvolve(np.concatenate([mus[-SR * 2:], mus]), np.exp(-np.arange(SR * 2) / SR * 3.4) * rng.standard_normal(SR * 2) * .012)[SR * 2:SR * 2 + N]; save('score', mus + lp(w, 5000) * np.clip(ten / .06, .15, 1), -3)
print('sounds:', len(os.listdir(O)), 'reed', round(FR), 'bells', {k: round(x) for k, x in BF.items()}, 'song bar loop', round(L1 / SR, 2))
