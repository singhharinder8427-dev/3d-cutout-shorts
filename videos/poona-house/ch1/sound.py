#!/usr/bin/env python3
"""Sound for chapter 1 (90 s): python3 sound.py -> out/sound.wav (effects and score) and out/mix.wav (with the user's own recording, as it is)
The approved 30 s come first, in test seconds (OFF = 14); then everything round them, in chapter seconds (OFF = 0).
Recordings: sfx_sources.md, all CC0. Times are film seconds, the same ones as in act.js and scene.js."""
import os, re, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
from plan import TAKE, SAY
V = os.path.dirname(os.path.abspath(__file__)); SR = 48000; LEN = 30.0; N = 90 * SR; OFF = 14; os.makedirs(f'{V}/out/raw', exist_ok=True); rng = np.random.default_rng(5)
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{V}/sfx_sources.md').read(), re.M))
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    p = f'{V}/out/raw/{i}.wav'
    if not os.path.exists(p): subprocess.run(['curl', '-sL', '-o', p, f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{SRC[str(i)]}/{i}.wav'], check=True)
    return load(p)
def fade(y, a=.005, b=.03): y = y.copy(); a, b = min(len(y), int(a * SR)), min(len(y), int(b * SR)); y[:a] *= np.linspace(0, 1, a); y[len(y) - b:] *= np.linspace(1, 0, b); return y
def cut(x, a, b=None, fi=.005, fo=.03): return fade(x[int(a * SR):int(b * SR) if b else None], fi, fo)
def speed(x, k): f = Fraction(1 / k).limit_denominator(40); return resample_poly(x, f.numerator, f.denominator)
def flt(x, f, k): return sosfiltfilt(butter(3, f, k, fs=SR, output='sos'), x)
lp = lambda x, f: flt(x, f, 'lp'); hp = lambda x, f: flt(x, f, 'hp')
def norm(x, db=0): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def room(x, sec=.45, wet=.22, low=4500): n = int(sec * SR); ir = lp(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec), low); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir) * wet; w[:len(x)] += x; return fade(w, .001, .05)
def loop(x, sec, xf=.5): k = int(min(xf, len(x) / SR / 3) * SR); y = x[:len(x) - k].copy(); r = np.linspace(0, 1, k); y[:k] = y[:k] * np.sqrt(r) + x[len(x) - k:] * np.sqrt(1 - r); return np.tile(y, int(sec * SR / len(y)) + 2)[:int(sec * SR)]
def add(*xs): n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def at(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def shape(x, pts): t = np.arange(len(x)) / SR; return x * np.interp(t, *zip(*pts))
L, Rr = np.zeros(N), np.zeros(N); LOG = []
def put(name, x, t, db, pan=0):          # peak level in dB; pan -1 .. 1
    t += OFF; x = norm(x, db); i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); x = x[:N - i]; a = (pan + 1) * np.pi / 4; L[i:i + len(x)] += x * np.cos(a) * 1.414 * .75; Rr[i:i + len(x)] += x * np.sin(a) * 1.414 * .75; LOG.append((round(t, 2), name, db))
# ---------------------------------------------------------------- pieces
flap, flap2, scr = raw(280205), raw(381954), raw(188204); thud, body, hitw = raw(332661), raw(346693), raw(406271); boom = raw(255111); watch = raw(418216); squeak, creak, floorb = raw(159645), raw(264135), raw(164494); kid = raw(188209); scared, scared2 = raw(434548), raw(434549); gasp_m, gasp_m2 = raw(344415), raw(401333); wh = raw(318078); didg, didg2 = raw(275272), raw(275278); v1, v2 = raw(373783), raw(373785); bowed, glass = raw(330136), raw(396536); chain, chain2 = raw(340534), raw(386213); wind = raw(422974); rum = raw(156338); exh = raw(398944); steps = raw(119132); whisp = raw(316797); rustle = raw(208689); riser = raw(208824)
def ons(x, n, gap=.25, dur=.4):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; o = []
    while len(o) < n: i = int(e.argmax()); o.append(i / 100); e[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .04), t - .04 + dur, .004, .12) for t in sorted(o)]
tick = [cut(hp(q, 900), 0, .16, .002, .06) for q in ons(watch, 6, .35, .2)]; child = ons(kid, 6, .8, 1.0); step = ons(lp(steps, 2500), 5, .3, .32)
def beat(v=1): a = lp(thud, 160); return add(a, at(lp(speed(thud, 1.25), 220) * .62, .19), hp(lp(speed(thud, .7), 420), 150) * .5) * v
# ---------------------------------------------------------------- the score: one low breath that rises, stops dead twice, and comes back
low = loop(lp(speed(didg, .5), 700), LEN, 2); low2 = loop(lp(speed(didg2, .75), 900), LEN, 1.5); air = loop(lp(speed(wind[:int(2.4 * SR)], .5), 900), LEN, 1.2); gr = loop(lp(speed(rum, .5), 240), LEN, 2)
env = [(0, .5), (1.5, .8), (1.74, .8), (1.8, .16), (4.6, .22), (5.1, .5), (8, .7), (11.1, 1.0), (11.28, 1.0), (11.34, .0), (12.4, .08), (14.8, .3), (14.98, .3), (15.02, .05), (15.8, .12), (19.2, .85), (22.6, 1.0), (22.96, 1.0), (23.02, .42), (24.4, .5), (24.95, .2), (25.1, .4), (27.7, .5), (28.6, .16), (30, .05)]
put('score, low drone', shape(add(norm(low) * .9, norm(low2) * .5, norm(gr) * .5), env), 0, -12)
put('score, cold air', shape(air, [(t, .35 + .65 * v) for t, v in env]), 0, -23, .2)
trem = add(loop(cut(speed(v1, .5), .4, 9.5, .3, .5), 7.4, 1.5), loop(cut(speed(v2, .53), .8, 9, .3, .5), 7.4, 1.5) * .8)
put('high strings', shape(trem, [(0, 0), (2.5, .35), (5.6, 1), (7.0, 1), (7.25, 0), (7.4, 0)]), 15.7, -13.5, -.2); put('high strings, under the bed', shape(speed(trem, .75)[:int(6.2 * SR)], [(0, 0), (4.5, .5), (6.1, 1), (6.2, 0)]), 5.15, -23, .3)
put('bowed metal', room(speed(bowed, .5), 1.6, .5), 16.9, -12, -.3); put('bowed glass', room(speed(glass, .5), 1.5, .5), 19.5, -13, .4)
def hit(t, db, big=1): put('low hit', add(norm(lp(cut(boom, 0, 5.5, .002, 2.5), 1200)), norm(lp(speed(thud, .6), 300)) * .8 * big), t, db)
# ---------------------------------------------------------------- 0-5 the sheet
put('cloth, dragged', shape(loop(cut(speed(flap, .8), .3, 3.2, .05, .2), 1.75, .3), [(0, .55), (.5, .8), (1.5, 1), (1.75, .3)]), 0, -11, -.2); put('cloth, taut', cut(speed(rustle, .9), 4.5, 5.6, .02, .2), .55, -16, -.1); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], 1.05), .15, -20)
put('let go', cut(speed(flap2, 1.2), 3.8, 4.25, .002, .1), 1.62, -7, -.1); hit(1.7, -7); put('sheet falls', cut(flap, 4.0, 4.7, .01, .2), 1.8, -10, -.1); put('sheet lands', lp(speed(body, 1.1), 900)[int(.6 * SR):], 2.02, -11, -.1)
put('boy gasps', room(speed(child[0], .96), .4, .2), 1.76, -9, -.4)
for k in range(5): put('watch', room(tick[k % len(tick)], .5, .3), 2.65 + k * .5, -21 + (k > 2) * 1.5, .5)
put('boy breathes, fast', shape(speed(cut(scared, .2, 2.4, .05, .3), 1.28), [(0, .7), (1.7, 1)]), 3.15, -15, -.4)
# ---------------------------------------------------------------- 5-12 the bed. HERO: wood dragged over wood, in the same nine tugs as the picture; then nothing
hero = [(2.55, 3.35), (4.3, 5.1), (6.0, 6.8), (17.3, 18.1), (8.1, 8.9), (10.6, 11.4), (17.9, 18.7), (12.0, 12.8), (17.1, 18.2)]
for k in range(9):
    a, b = hero[k]; t = 5.15 + k * .6833; far = .55 if t > 8 else 1; s = norm(cut(scr, a, b, .03, .16)); s = add(s, norm(cut(speed(scr, .62), a / .62, a / .62 + .62, .03, .2)) * .75, norm(lp(cut(gr, k, k + .6, .04, .2), 200)) * .5); put('bed scrapes', room(s if far == 1 else lp(s, 3200), .6, .25), t, (-5.5 if k in (0, 8) else -8) - (2 if far < 1 else 0), -.25 + k * .05)
    if k % 2: put('bed creaks', room(speed(creak, .7 + .06 * k)), t + .3, -17, -.1)
put('man gasps', room(speed(gasp_m, 1.0)), 5.46, -11, .6); put('chair creaks', room(cut(squeak, .85, 1.3)), 5.62, -14, .6); put('foot pulled in', room(step[0]), 6.0, -15, .6); put('foot pulled in', room(step[2]), 6.38, -14, .65)
hit(11.3, -4.5); put('bed stops', room(hitw, .8, .4), 11.29, -8)
# ---------------------------------------------------------------- 12-15 nobody moves
for k in range(6): put('watch', room(tick[k % len(tick)], .6, .35), 12.1 + k * .5, -20, .45)
put('boy listens, breath held', cut(speed(scared2, 1.25), .95, 1.5, .02, .1), 12.6, -13, 0); put('boy, breath trembles', speed(cut(scared, 5.7, 8.2, .05, .3), 1.3), 13.15, -17, 0)
hp_ = [15.4, 16.35, 17.2, 17.95, 18.65, 19.3, 19.9, 20.48, 21.04, 21.58, 22.1, 22.6]
# ---------------------------------------------------------------- 15-23 he rises. Everything stops; a heart begins and will not slow down
for k, t in enumerate(hp_): put('heart', beat(), t, -11 + min(5, k * .55))
put('mattress lets go', room(speed(creak, .55)), 15.75, -15, -.4); put('cloth, lifted', cut(speed(flap, .6), 1.0, 2.3, .15, .5), 16.0, -19, -.4)
hit(16.93, -6.5); put('boy cries out', room(speed(child[3], .92), .7, .3), 16.95, -8, -.45); put('man gasps', room(gasp_m2, .5, .2), 17.03, -10, .55); put('boy whimpers', room(speed(wh, 1.02)[int(.25 * SR):], .6, .25), 17.95, -13, -.45)
put('step back', room(step[1], .5, .3), 17.74, -11, .55); put('step back', room(step[3], .5, .3), 18.28, -10, .6); put('chair, pushed', room(cut(scr, 4.4, 4.75, .01, .1)), 18.36, -15, .7)
put('something breathes', room(lp(shape(speed(exh, .45), [(0, .2), (1.2, 1), (4, .2)]), 1600), 1.4, .5), 19.75, -8.5, -.35); put('whispers', room(lp(cut(speed(whisp, .8), 5.6, 8.6, .8, 1), 2600), 1.2, .5), 19.9, -17, -.6); put('boy reaches out', room(speed(cut(wh, .35, .95), .94), .6, .25), 21.05, -11, -.45); put('man, one breath', cut(scared2, .95, 1.6, .02, .2), 21.6, -17, .55)
# ---------------------------------------------------------------- 23-25 his face; the watch slips
for k, t in enumerate((23.08, 23.56, 24.03, 24.5)): put('heart', beat(), t, -7)
put('man, trembling breath', speed(cut(scared, 1.2, 3.1, .03, .1), .92), 23.1, -13, .1); put('chain slips', cut(hp(chain2, 700), 0, .4, .003, .15), 24.44, -14, -.1); put('watch hits the floor', room(add(norm(chain), norm(lp(hitw, 2500)) * .8), .7, .35), 24.9, -5.5, -.1); put('watch, last ticks', room(tick[1], .7, .4), 25.35, -20, .3)
# ---------------------------------------------------------------- 25-30 put down, gently
for k, t in enumerate((25.3, 26.0, 26.75, 27.6, 28.55)): put('heart', beat(), t, -11 - k * 2)
put('air under him', shape(lp(cut(speed(wind, .6), .3, 4.0, .4, .8), 1300), [(0, .3), (1.6, 1), (3.6, 0)]), 25.0, -17, -.2); put('heels touch', room(step[4], .4, .2), 27.42, -17, .1); put('kurta on the floor', cut(rustle, 4.5, 5.2, .03, .3), 27.6, -17, -.1); put('head comes to rest', room(lp(thud, 500), .4, .2), 28.62, -12, -.3); put('board', room(cut(floorb, .75, 1.3)), 28.6, -17, .5); put('boy breathes out', room(speed(cut(exh, .25, 1.6, .04, .4), 1.12), .5, .2), 28.05, -12, -.3)
# ================================================================ the rest of the chapter, in chapter seconds
OFF = 0; pen, sign, crick, chuck, doorc, slam, latch, groan = raw(333027), raw(349703), raw(129678), raw(393342), raw(159729), raw(131876), raw(125343), raw(273466)
def drone(a, b, pts, db=-12, k=(.5, .75)): n = b - a; put('score, low drone', shape(add(norm(loop(lp(speed(didg, k[0]), 700), n, 2)) * .9, norm(loop(lp(speed(didg2, k[1]), 900), n, 1.5)) * .5, norm(loop(lp(speed(rum, .5), 240), n, 2)) * .5), [(t - a, v) for t, v in pts]), a, db); put('score, cold air', shape(loop(lp(speed(wind[:int(2.4 * SR)], .5), 900), n, 1.2), [(t - a, .3 + .6 * v if 0 < v else 0) for t, v in pts]), a, db - 11, .2)
# 0-14: a sheet moves by itself. One man, far away, one watch
drone(0, 14.4, [(0, .0), (.06, .7), (2.95, .95), (3.02, .25), (5.2, .4), (8.3, .5), (9.5, .75), (10.95, .8), (11.0, .2), (12.4, .35), (13.9, .5), (14.4, 0)])
hit(0.02, -10); put('cloth, dragged', shape(loop(cut(speed(flap, .8), .3, 3.2, .05, .2), 3.0, .3), [(0, .5), (1, .75), (2.8, 1), (3, .4)]), 0, -11, -.15); put('cloth, taut', cut(speed(rustle, .8), 4.5, 5.7, .02, .2), 1.5, -15, -.1); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], .8), .95, -19)
hit(3.0, -11, .5); put('boy breathes, fast', shape(speed(cut(scared, .2, 2.4, .05, .3), 1.15), [(0, .8), (1.9, 1)]), 3.05, -12, -.15); put('boy gasps', room(speed(child[2], 1.0), .4, .2), 3.62, -15, -.1)
for k in range(11): put('watch', room(tick[k % len(tick)], .6, .35), 5.35 + k * .5, (-22 if k < 6 else -15), .35)
put('old wood', room(speed(creak, .6), .9, .4), 6.55, -23, -.6); put('man, caught breath', cut(scared2, .95, 1.6, .02, .2), 9.62, -14, .1); put('chair creaks', room(cut(squeak, .85, 1.3)), 10.02, -13, .15); hit(9.55, -14, .5)
put('bolt, one knock', room(add(norm(lp(hitw, 1800)), norm(cut(hp(chain, 900), 0, .5)) * .35), .8, .4), 11.02, -8); put('shutters rattle', room(speed(cut(latch, 2.3, 3.1, .01, .2), .8), .8, .35), 12.44, -12, .4); put('wind in the slats', shape(flt(wind, (500, 2200), 'bp')[:int(2 * SR)], [(0, 0), (.5, 1), (1.6, .3)]), 12.4, -18, .5); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], 1.25), 12.7, -19)
# 44-54: he touches his side. What the dust shows
drone(43.6, 54.4, [(43.6, 0), (44.4, .2), (46.6, .28), (46.75, .55), (48.45, .7), (48.6, .5), (49.8, .95), (50.7, .95), (51.3, .2), (53.3, .3), (54.4, 0)])
put('boy sniffs', room(speed(cut(wh, .35, .8), 1.1), .4, .2), 46.3, -18, -.1); put('boy gasps', room(speed(child[5], .95), .6, .3), 46.74, -9, -.1)
for k, t in enumerate((46.9, 47.45, 48.0, 48.5, 49.0, 49.5, 50.0, 50.45)): put('heart', beat(), t, -14 + k * .7)
put('dust gathers', shape(hp(speed(wind[:int(3 * SR)], .9), 2200), [(0, 0), (.9, 1), (1.3, .2), (1.9, .9), (2.9, 0)]), 48.75, -19, .3); put('bowed glass', shape(room(speed(glass, .5), 1.5, .5)[:int(2.9 * SR)], [(0, .2), (1, 1), (2, 1), (2.9, 0)]), 48.9, -13, .3); put('whispers', shape(room(lp(cut(speed(whisp, .8), 5.6, 8.6, .5, .8), 2600), 1.2, .5), [(0, .4), (1, 1), (4, .5)]), 49.0, -17, -.4)
put('something breathes, near', room(lp(shape(speed(exh, .5), [(0, .2), (1, 1), (3.4, .1)]), 1700), 1.3, .5), 51.55, -10, .25)
# 54-63.4: a quiet night, years later. A pen
put('crickets', shape(loop(hp(crick, 1500), 9.6, 1), [(0, 0), (.9, 1), (6.2, 1), (9.5, 0)]), 54.0, -25, -.45); drone(53.9, 64.2, [(53.9, 0), (55, .22), (57.7, .25), (57.95, .45), (59.4, .3), (61.5, .4), (63.3, .6), (64.2, 0)], -14)
put('pen on paper', shape(room(hp(cut(pen, 5.6, 8.1, .05, .15), 300), .35, .15), [(0, .7), (1.2, 1), (2.3, .9), (2.45, 0), (2.9, 0)]), 54.25, -12, .1); put('floor above creaks', room(speed(creak, .62), 1.2, .5), 57.72, -13, -.5); put('heart', beat(), 58.0, -15)
put('he signs', room(hp(cut(pen, 9.0, 9.82, .01, .05), 300), .35, .15), 59.55, -9, .1); put('pen lifted', room(cut(rustle, 4.5, 4.9, .02, .15), .3, .1), 60.4, -18, .2); put('paper slides', cut(speed(rustle, .8), 4.6, 5.5, .05, .3), 60.75, -17, -.1)
for k in range(7): put('watch', room(tick[k % len(tick)], .5, .3), 61.3 + k * .5, -23 + k * 1.9)
# 63.4-71: that day. He laughs. The door
drone(64, 71.2, [(64, 0), (65, .25), (67.5, .4), (69.2, .7), (70.2, 1), (70.26, 0), (71.2, 0)], -14); put('he chuckles', room(cut(chuck, .05, 1.35, .02, .25), .6, .25), 66.84, -10, .1); put('pats the boy', lp(cut(flap2, 3.8, 4.1, .002, .1), 1500), 65.9, -19, .3); put('step', room(step[1], .5, .3), 67.55, -12, .1)
dc = shape(speed(cut(groan, 2.1, 4.1, .05, .1), 1.9), [(0, .4), (.8, 1), (1.05, 1)]); put('hinges', room(dc, .6, .3), 69.22, -9); put('door shuts', room(add(norm(slam), norm(lp(thud, 300)) * .7), 1.1, .45), 70.22, -3.5); hit(70.24, -7); put('bolt slides', room(cut(hp(scr, 500), 4.4, 4.62, .01, .04), .6, .3), 70.42, -11, .1); put('bolt drops', room(add(norm(lp(hitw, 2600)), norm(cut(hp(chain, 900), 0, .4)) * .4), .8, .4), 70.6, -7)
# 71-76.5: an empty chair
drone(71, 77, [(71, 0), (72, .18), (74, .3), (76.4, .5), (77, 0)], -14)
for k in range(11): put('watch', room(tick[k % len(tick)], .6, .35), 71.25 + k * .5, -21 + k * .5, .1)
put('chair creaks', room(cut(squeak, .85, 1.3), .9, .4), 74.6, -15, .2)
# 76.5-85.3: you are in it. HERO: almost nothing, then the watch stops
drone(76.4, 85.28, [(76.4, 0), (77, .22), (79.8, .2), (80.2, .1), (82.35, .08), (82.45, 0), (83.3, .15), (84.3, .7), (85.24, 1), (85.28, 0)]); put('your breath', shape(speed(cut(scared, 1.2, 4.4, .1, .4), .9), [(0, .6), (3.4, 1)]), 76.7, -17); put('your breath, held', cut(scared2, .95, 1.6, .02, .2), 82.62, -11)
for k in range(11): put('watch', room(tick[k % len(tick)], .5, .3), 76.9 + k * .5, -17 + k * .35, -.35)
for k, t in enumerate((80.0, 80.75, 81.5, 82.2)): put('heart', beat(), t, -15 + k)
put('cloth, taut', cut(speed(rustle, .75), 4.5, 5.9, .02, .2), 82.45, -11, -.25); put('boy gasps', room(speed(child[0], .98), .5, .25), 82.85, -9, .15); put('cloth rises', shape(loop(cut(speed(flap, .62), .3, 3.4, .1, .3), 2.0, .3), [(0, .2), (1.2, .8), (1.9, 1), (2, 1)])[:int(1.94 * SR)], 83.34, -8, -.25); put('bed creaks', room(speed(creak, .55)), 83.6, -14, .1)
put('high strings', shape(trem[:int(2.1 * SR)], [(0, 0), (1, .4), (2.0, 1), (2.06, 0)]), 83.2, -12, -.2); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], .85), 83.38, -11)
for k, t in enumerate((83.1, 83.55, 83.95, 84.3, 84.6, 84.87, 85.1)): put('heart', beat(), t, -11 + k * .7)
# 85.3-90: black. The title, and one hand too many
CUTOFF = int(85.28 * SR); q = int(.02 * SR)
for c in (L, Rr): c[CUTOFF:] = 0; c[CUTOFF - q:CUTOFF] *= np.linspace(1, 0, q)
hit(85.85, -4); drone(85.8, 90, [(85.8, 0), (85.9, .8), (87.1, .4), (88.0, .9), (89, .5), (90, 0)]); put('bowed metal', shape(room(speed(bowed, .5), 1.6, .5)[:int(4 * SR)], [(0, 1), (2.5, .5), (4, 0)]), 85.9, -15, -.3); put('a hand, sliding', shape(loop(cut(speed(flap, .7), .3, 3.2, .05, .2), 1.0, .2), [(0, .2), (.8, 1), (1, .2)]), 87.15, -14, .6); put('a hand, set down', room(add(norm(lp(body, 700)), norm(step[0]) * .6), .9, .45), 88.0, -7, .25); put('something breathes', room(lp(speed(exh, .55), 1700), 1.2, .5), 88.2, -13, .3)
S = np.stack([L, Rr]); S = np.stack([hp(c, 32) for c in S]); f = int(.9 * SR); S[:, -f:] *= np.linspace(1, 0, f)
def write(p, x): w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def soft(x, lim=.76): m = np.abs(x).max(0); g = np.minimum(1, lim / np.maximum(m, 1e-9)); k = int(.004 * SR); from_min = np.minimum.reduceat(g, np.arange(0, N, k)); g2 = np.interp(np.arange(N), np.arange(len(from_min)) * k + k / 2, np.convolve(np.pad(np.minimum(np.minimum(from_min, np.roll(from_min, 1)), np.roll(from_min, -1)), 4, 'edge'), np.ones(9) / 9, 'valid')); return np.clip(x * g2, -lim, lim)
write(f'{V}/out/sound.wav', soft(S * 1.7))
# ---------------------------------------------------------------- the voice, when it is there
# the user's take of the whole chapter (1 Jan 2027): where each piece is in it, and the film second it starts
T = f'{V}/take_original.wav'; got = SAY if os.path.exists(T) else {}; take = load(T) if got else None
if got:
    vo = np.zeros(N)
    for k in got: a, b = TAKE[k]; x = hp(cut(take, a - min(a, .06), b + .14, .02, .1), 70); i = int((SAY[k] - min(a, .06)) * SR); x = x[:N - i]; vo[i:i + len(x)] += x
    if '--warm' in sys.argv:      # NOT used: the user likes his recording as it is (1 Jan 2027). Warmer, closer, and in the same room as everything else: low body up, boxy middle down, evened out, a little room, longer on the hanging words
        b = lambda x, lo, hi: sosfiltfilt(butter(2, (lo, hi), 'bp', fs=SR, output='sos'), x)
        vo = vo + .55 * b(vo, 85, 190) - .28 * b(vo, 380, 750) + .22 * b(vo, 2600, 5200); e = np.sqrt(np.convolve(vo ** 2, np.ones(1440) / 1440, 'same')) + 1e-6; ref = np.percentile(e[e > e.max() * .1], 60); vo *= np.clip((ref / e) ** .38, .5, 1.7) * (e > e.max() * .004)
        n = int(1.5 * SR); ir = lp(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 5.2), 3200); ir[:int(.018 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); send = np.full(N, .10); [send.__setitem__(slice(int(a * SR), int(z * SR)), k) for a, z, k in ((15.3, 16.8, .16), (18.8, 19.9, .34), (26.3, 27.9, .16))]; vo = vo + fftconvolve(vo * send, ir)[:N]
    r = np.sqrt(np.maximum(0, fftconvolve(vo ** 2, np.ones(4800) / 4800, 'same'))); act = r > r.max() * .08; vo *= 10 ** (-15.5 / 20) / np.sqrt((vo[act] ** 2).mean()); g = fftconvolve(act.astype(float), np.hanning(12000) / np.hanning(12000).sum(), 'same'); write(f'{V}/out/mix.wav', soft(S * 1.45 * (1 - .66 * np.clip(g, 0, 1)) + vo * 1.0)); np.save(f'{V}/out/vo.npy', vo)
open(f'{V}/out/cues.txt', 'w').write('\n'.join(f'{t:6.2f}  {db:6.1f}  {n}' for t, n, db in sorted(LOG))); print(len(LOG), 'sounds')
