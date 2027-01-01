"""Sound for chapters 2 and on: the recordings, tools and pieces of ch1/sound.py, and the new ones. In a chapter: from snd import *; start(len); put(...); finish(dir, plan, files)."""
import os, re, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
from fractions import Fraction
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW = f'{H}/ch1/out/raw'; SR = 48000; os.makedirs(RAW, exist_ok=True); rng = np.random.default_rng(5)
SRC = dict(re.findall(r'^\| (\d+) \| (dev|eval) ', open(f'{H}/ch1/sfx_sources.md').read(), re.M))
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def raw(i):
    p = f'{RAW}/{i}.wav'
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

class G: pass
g = G()
def start(sec): g.N = int(sec * SR); g.L, g.R = np.zeros(g.N), np.zeros(g.N); g.LOG = []
def put(name, x, t, db, pan=0):          # peak level in dB; pan -1 .. 1
    x = norm(x, db); i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, g.N - i)]; a = (pan + 1) * np.pi / 4; g.L[i:i + len(x)] += x * np.cos(a) * 1.414 * .75; g.R[i:i + len(x)] += x * np.sin(a) * 1.414 * .75; g.LOG.append((round(t, 2), name, db))
def cutoff(t, fade=.02):                 # everything so far stops dead here
    i, q = int(t * SR), int(fade * SR)
    for c in (g.L, g.R): c[i:] = 0; c[i - q:i] *= np.linspace(1, 0, q)
# ---------------------------------------------------------------- pieces
flap, flap2, scr = raw(280205), raw(381954), raw(188204); thud, body, hitw = raw(332661), raw(346693), raw(406271); boom = raw(255111); watch = raw(418216); squeak, creak, floorb = raw(159645), raw(264135), raw(164494); kid = raw(188209); scared, scared2 = raw(434548), raw(434549); gasp_m, gasp_m2 = raw(344415), raw(401333); wh = raw(318078); didg, didg2 = raw(275272), raw(275278); v1, v2 = raw(373783), raw(373785); bowed, glass = raw(330136), raw(396536); chain, chain2 = raw(340534), raw(386213); wind = raw(422974); rum = raw(156338); exh = raw(398944); steps = raw(119132); whisp = raw(316797); rustle = raw(208689); riser = raw(208824)
def ons(x, n, gap=.25, dur=.4):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same')[::480]; o = []
    while len(o) < n: i = int(e.argmax()); o.append(i / 100); e[max(0, i - int(gap * 100)):i + int(gap * 100)] = 0
    return [cut(x, max(0, t - .04), t - .04 + dur, .004, .12) for t in sorted(o)]
tick = [cut(hp(q, 900), 0, .16, .002, .06) for q in ons(watch, 6, .35, .2)]; child = ons(kid, 6, .8, 1.0); step = ons(lp(steps, 2500), 5, .3, .32)
def beat(v=1): a = lp(thud, 160); return add(a, at(lp(speed(thud, 1.25), 220) * .62, .19), hp(lp(speed(thud, .7), 420), 150) * .5) * v

rain, horse, clop, pige, chirp, chirp2, chalk, kids, hbell, paper, toy, flash1, flash2, loco, loco2, whistle, spoons, feet, scream, gaspw, gaspw2, clink, broll, clock, boyl, thunder, bottles, manl = (raw(q) for q in (398741, 388391, 182504, 207387, 411911, 266832, 378400, 416703, 200318, 410995, 16031, 410559, 382732, 9922, 203175, 71778, 406428, 388504, 169811, 232472, 346213, 401620, 235605, 414469, 434108, 434352, 419471, 154509))
pen, sign, crick, chuck, doorc, slam, latch, groan = raw(333027), raw(349703), raw(129678), raw(393342), raw(159729), raw(131876), raw(125343), raw(273466)
def drone(a, b, pts, db=-12, k=(.5, .75)): n = b - a; put('score, low drone', shape(add(norm(loop(lp(speed(didg, k[0]), 700), n, 2)) * .9, norm(loop(lp(speed(didg2, k[1]), 900), n, 1.5)) * .5, norm(loop(lp(speed(rum, .5), 240), n, 2)) * .5), [(t - a, v) for t, v in pts]), a, db); put('score, cold air', shape(loop(lp(speed(wind[:int(2.4 * SR)], .5), 900), n, 1.2), [(t - a, .3 + .6 * v if 0 < v else 0) for t, v in pts]), a, db - 11, .2)
def hit(t, db, big=1): put('low hit', add(norm(lp(cut(boom, 0, 5.5, .002, 2.5), 1200)), norm(lp(speed(thud, .6), 300)) * .8 * big), t, db)
def strings(t, sec, pts, db, pan=-.2, k=1): tr = add(loop(cut(speed(v1, .5), .4, 9.5, .3, .5), sec * k, 1.5), loop(cut(speed(v2, .53), .8, 9, .3, .5), sec * k, 1.5) * .8); put('high strings', shape(speed(tr, k)[:int(sec * SR)], pts), t, db, pan)
def ticks(t0, t1, db0, db1=None, step=.5, pan=.1, far=.35):
    n = int((t1 - t0) / step + 1e-6) + 1
    for k in range(n): put('tick', room(tick[k % len(tick)], .6, far), t0 + k * step, db0 + ((db1 if db1 is not None else db0) - db0) * k / max(1, n - 1), pan)
def breath(t, db, k=.5, pan=.25): put('something breathes, near', room(lp(shape(speed(exh, k), [(0, .2), (1, 1), (3.4, .1)]), 1700), 1.3, .5), t, db, pan)
def glassy(t, sec, db, k=.5, pan=.3): put('bowed glass', shape(room(speed(glass, k), 1.5, .5)[:int(sec * SR)], [(0, .1), (sec * .5, 1), (sec, 0)]), t, db, pan)
def fl(x, a, b): return flt(x, (a, b), 'bp')
def write(p, x): w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def soft(x, lim=.76): m = np.abs(x).max(0); g = np.minimum(1, lim / np.maximum(m, 1e-9)); k = int(.004 * SR); from_min = np.minimum.reduceat(g, np.arange(0, x.shape[1], k)); g2 = np.interp(np.arange(x.shape[1]), np.arange(len(from_min)) * k + k / 2, np.convolve(np.pad(np.minimum(np.minimum(from_min, np.roll(from_min, 1)), np.roll(from_min, -1)), 4, 'edge'), np.ones(9) / 9, 'valid')); return np.clip(x * g2, -lim, lim)

def finish(D, plan, files):              # files: {piece: recording}; the user's voice as he recorded it: no pitch, pace or tone change
    S = np.stack([hp(c, 32) for c in (g.L, g.R)]); write(f'{D}/out/sound.wav', soft(S * 1.7)); vo = np.zeros(g.N); T = {}
    for k in plan.SAY:
        f = files.get(k, files['*']); T.setdefault(f, load(f)); a, b = plan.TAKE[k]; d = min(a, .05); x = hp(cut(T[f], a - d, b + .06, .015, .05), 70); x = x / np.sqrt((T[f] ** 2).mean()) * .1; i = int((plan.SAY[k] - d) * SR); x = x[:g.N - i]; vo[i:i + len(x)] += x
    r = np.sqrt(np.maximum(0, fftconvolve(vo ** 2, np.ones(4800) / 4800, 'same'))); act = r > r.max() * .08; vo *= 10 ** (-15.5 / 20) / np.sqrt((vo[act] ** 2).mean()); q = fftconvolve(act.astype(float), np.hanning(12000) / np.hanning(12000).sum(), 'same'); write(f'{D}/out/mix.wav', soft(S * 1.45 * (1 - .66 * np.clip(q, 0, 1)) + vo)); open(f'{D}/out/cues.txt', 'w').write('\n'.join(f'{t:6.2f}  {db:6.1f}  {n}' for t, n, db in sorted(g.LOG))); np.save(f'{D}/out/vo.npy', vo[::6]); print(len(g.LOG), 'sounds')
def captions(D, plan, split={}):         # one caption a piece, as in chapter 1
    ts = lambda x: f'{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}'; P = []
    for k in plan.SAY:
        a, b = plan.TAKE[k]; o = plan.SAY[k] - a; cu = [a] + [t for t, _ in split.get(k, [])[1:]] + [b]; w = [x for _, x in split[k]] if k in split else [plan.TEXT[k]]
        for i, x in enumerate(w): P.append([cu[i] + o - .08, cu[i + 1] + o + (.28 if i == len(w) - 1 else -.02), x.rstrip(',')])
    nn = lambda s: re.sub(r'[\s,।]+', ' ', s).strip(); assert nn(' '.join(p[2] for p in P)) == nn(' '.join(plan.TEXT.values()))
    for x, y in zip(P, P[1:]): x[1] = min(x[1], y[0])
    h = open(f'{H}/ch1/captions.ass').read(); h = h[:h.index('Dialogue')]; open(f'{D}/captions.ass', 'w').write(h + ''.join(f'Dialogue: 0,{ts(a)},{ts(b)},A,{{\\fad(90,120)}}{t}\n' for a, b, t in P)); print(len(P), 'captions, longest', max(len(p[2]) for p in P), 'letters, shortest', round(min(p[1] - p[0] for p in P), 2), 's')
