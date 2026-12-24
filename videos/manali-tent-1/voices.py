#!/usr/bin/env python3
"""Turns the three dialogues of the user's take into other voices (WORLD vocoder), puts them back and re-times words.json.
    pip install pyworld scipy soundfile "setuptools<80"
    python videos/manali-tent-1/voices.py [--girl A|B|C]
Reads take_original.wav + words_take.json (never changed). Writes vo.wav (mono, for the mixer and captions), words.json/js,
out/voices/joined.wav (stereo: echo, walk round the tent) and out/voices/girl_options.wav."""
import json, os, sys
import numpy as np, pyworld as pw, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
V = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(V, 'out', 'voices'); os.makedirs(O, exist_ok=True)
GIRL = sys.argv[sys.argv.index('--girl') + 1] if '--girl' in sys.argv else 'A'
x, sr = sf.read(os.path.join(V, 'take_original.wav')); x = resample_poly(x, 2, 1); sr *= 2      # 48 kHz
rng = np.random.default_rng(7)
db = lambda d: 10 ** (d / 20)
rms = lambda y: np.sqrt(np.mean(y ** 2) + 1e-12)
cut = lambda a, b: x[int(a * sr):int(b * sr)].copy()
def filt(y, f, kind, n=2): return sosfilt(butter(n, f, kind, fs=sr, output='sos'), y)
def fade(y, a=.006, b=.02):
    y = y.copy(); i, j = int(a * sr), int(b * sr); y[:i] *= np.linspace(0, 1, i); y[-j:] *= np.linspace(1, 0, j); return y
def voice(y, hz, formant, slow=1., breath=0., lively=1.):
    """hz: new middle pitch · formant: >1 smaller body · slow: >1 longer · breath 0..1 (1 = whisper) · lively: how much the pitch moves"""
    f0, t = pw.harvest(y, sr, f0_floor=60, f0_ceil=420); sp = pw.cheaptrick(y, f0, t, sr); ap = pw.d4c(y, f0, t, sr)
    v = f0 > 0; mid = np.median(f0[v]); g = np.zeros_like(f0); g[v] = hz * (f0[v] / mid) ** lively
    n = sp.shape[1]; src = np.arange(n) / formant
    sp2 = np.array([np.exp(np.interp(src, np.arange(n), np.log(r + 1e-16))) for r in sp]); ap2 = np.array([np.interp(src, np.arange(n), r) for r in ap])
    ap2 = ap2 + (1 - ap2) * breath
    if breath >= .999: g[:] = 0
    k = np.linspace(0, len(g) - 1, int(len(g) * slow)); lo = np.floor(k).astype(int)
    out = pw.synthesize(np.ascontiguousarray(g[lo]), np.ascontiguousarray(sp2[lo]), np.ascontiguousarray(np.clip(ap2[lo], 1e-6, 1)), sr)
    return fade(out * rms(y) / rms(out))
def girl(y, hz, formant, slow, kind=GIRL):
    if kind == 'B': return voice(y, hz, formant, slow, 1.)
    a = voice(y, hz, formant, slow, .22, .8)
    if kind == 'C': b = voice(y, hz / 4, .86, slow, .5, .5); a = a + b[:len(a)] * db(-9); a = a / rms(a) * rms(y)
    return a
def room(y, secs, wet, lp):
    n = int(secs * sr); ir = rng.normal(size=n) * np.exp(-6.9 * np.arange(n) / n); ir = filt(ir, lp, 'low'); ir /= np.sqrt(np.sum(ir ** 2))
    N = len(y) + n; r = np.fft.irfft(np.fft.rfft(y, N) * np.fft.rfft(ir, N), N); return np.pad(y, (0, n)) + r * wet
ref = rms(cut(24, 32))                                               # the narrator's level: every dialogue is set against it
def level(y, d): return y / rms(y) * ref * db(d)
# --- new timeline: silence is added after "मुनिया!" (the echo needs air) and before the answer (the drop)
INS = [(8.45, .95), (49.89, .60)]
new = lambda t: t + sum(d for a, d in INS if t >= a)
names = [(38.27, 38.96), (39.31, 39.96), (40.31, 40.98)]; mun = (7.72, 8.24); ans = (49.89, 50.98)
D = len(x) / sr + sum(d for _, d in INS); N = int((D + .3) * sr); narr = np.zeros(N); dlg = np.zeros((N, 2))
src = x.copy()
for a, b in names + [mun, ans]:
    i, j = int(a * sr), int(b * sr); src[i:j] = 0                      # take his own voice out; edges sit in the pauses
    e = int(.008 * sr); src[i - e:i] *= np.linspace(1, 0, e); src[j:j + e] *= np.linspace(0, 1, e)
last = 0.
for a in [a for a, _ in INS] + [len(x) / sr]:
    seg = src[int(last * sr):int(a * sr)]; i = int(new(last) * sr); narr[i:i + len(seg)] += seg; last = a
def put(y, t, pan=0., d=0.):                                         # pan -1 left .. 1 right, equal power
    i = int(t * sr); y = y[:max(0, N - i)] * db(d); q = (pan + 1) * np.pi / 4; dlg[i:i + len(y), 0] += y * np.cos(q) * 1.414 * .8; dlg[i:i + len(y), 1] += y * np.sin(q) * 1.414 * .8
# 1. the fifth name in the echo: far away, thinner with every repeat
m = level(girl(cut(*mun), 320, 1.33, 1.45), -2); m = filt(m, 260, 'high')
for k, (dt, d, pan, lp) in enumerate([(0, 0, 0, 6500), (.42, -7, -.7, 3200), (.80, -13, .7, 2200), (1.16, -19, -.3, 1500)]): put(room(filt(m, lp, 'low'), 1.1, .35, 3500), 7.74 + dt, pan, d)
# 2. she walks round the tent: far left, behind on the right, then at the cloth beside your head
for (a, b), pan, lp, d, wet, lift in zip(names, (-.75, .7, .1), (2600, 3800, 9000), (-5, -2.5, 1), (.5, .3, .07), (0, 0, 0)):
    y = level(girl(cut(a, b), 300, 1.24, 1.08), 0); put(room(filt(y, lp, 'low'), .7, wet, 3000), new(a), pan, d)
# 3. the answer: another man, half asleep, inside the same tent (close, soft, muffled by the sleeping bag)
y = level(voice(cut(*ans), 138, 1.13, 1.12, .12, .75), -1); y = filt(y, 4200, 'low'); put(room(y, .12, .12, 2500), new(ans[0]), .25)
mix = narr[:, None] + dlg; peak = np.abs(mix).max(); g = min(1, .92 / peak); mix *= g
end = int(D * sr); sf.write(os.path.join(O, 'joined.wav'), mix[:end], sr); sf.write(os.path.join(V, 'vo.wav'), mix[:end].mean(1), sr)
gap = np.zeros(int(.7 * sr)); opt = []
for k in 'ABC':
    for (a, b) in names: opt += [level(girl(cut(a, b), 300, 1.24, 1.08, k), 0), gap[:int(.3 * sr)]]
    opt.append(gap)
o = np.concatenate(opt); sf.write(os.path.join(O, 'girl_options.wav'), o / np.abs(o).max() * .8, sr)
# words: shift by the added silence; the changed words take their new lengths
W = json.load(open(os.path.join(V, 'words_take.json')))
for w in W: w['start'], w['end'] = round(new(w['start']), 3), round(new(w['end'] - .001) + .001, 3)
W[23].update(start=7.76, end=8.45)
for i, s, e in ((172, 49.93, 50.21), (173, 50.32, 50.52), (174, 50.52, 50.582), (175, 50.582, 50.80)):
    q = lambda t: round(new(ans[0]) + (t - ans[0]) * 1.12, 3); W[i].update(start=q(s), end=q(e))
W[171]['end'] = 49.86 + .95
for a, b in zip(W, W[1:]): assert a['start'] < a['end'] <= b['start'] + .011, (a, b)
json.dump(W, open(os.path.join(V, 'words.json'), 'w'), ensure_ascii=False)
js = open(os.path.join(V, 'words.js')).read(); i = js.index('const WORDS = ') + 14; _, n = json.JSONDecoder().raw_decode(js[i:]); open(os.path.join(V, 'words.js'), 'w').write(js[:i] + json.dumps(W) + js[i + n:])
print(f'{D:.2f} s, peak before gain {peak:.2f}; girl {GIRL}')
