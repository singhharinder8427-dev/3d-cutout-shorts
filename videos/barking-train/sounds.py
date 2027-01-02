#!/usr/bin/env python3
"""This film's own sounds as files on film time. Barks, snort, squeal, laugh, hooves and crickets come from public-domain (CC0) recordings (sfx_sources.md; fetched by sounds_fetch.sh into out/src), the rest is made here.
    /home/user/venv/bin/python videos/barking-train/sounds.py   -> out/sfx/*.wav (48 kHz, each as long as the film)"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); O = V + '/out/sfx'; os.makedirs(O, exist_ok=True); D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; SR = 48000; N = int(LEN * SR); t = np.arange(N) / SR; R = np.random.default_rng(5)
w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; W = lambda i: w[i]['start']; E = lambda i: w[i]['end']
K = lambda k: np.interp(t, [a for a, _ in k], [b for _, b in k]); G = lambda k: np.interp(t, D['T'], D[k])
def load(i, a=0, b=None):
    f = wave.open(f'{V}/out/src/{i}.wav'); sr = f.getframerate(); x = np.frombuffer(f.readframes(-1), '<i2').astype(float) / 32768
    if f.getnchannels() > 1: x = x.reshape(-1, f.getnchannels()).mean(1)
    x = x[int(a * sr):int(b * sr) if b else None]; return np.interp(np.arange(0, len(x) / sr, 1 / SR), np.arange(len(x)) / sr, x)
def pitch(x, k): return np.interp(np.arange(0, len(x), k), np.arange(len(x)), x)          # k > 1 = higher and shorter
def bp(x, lo, hi, n=4): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** n) / (1 + (f / hi) ** n), len(x))
def fade(x, a=.004, b=.03): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def put(out, x, at, g=1.0): i = int(at * SR); a = max(0, -i); i = max(0, i); n = min(len(x) - a, N - i); (n > 0) and out.__setitem__(slice(i, i + n), out[i:i + n] + g * x[a:a + n])
def sv(name, x, peak=.89): x = x / (np.abs(x).max() + 1e-9) * peak; f = wave.open(f'{O}/{name}.wav', 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes()); f.close()
def room(x, sec=.5, g=.25, lo=300, hi=5000): n = int(sec * SR); ir = bp(R.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / SR * 6.9 / sec); ir /= np.sqrt((ir ** 2).sum()); m = len(x) + n; return np.pad(x, (0, n)) + g * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)
near = lambda d, r: np.minimum(1, r / np.maximum(d, .5)); at = lambda k, T: float(np.interp(T, D['T'], D[k]))
# ---- the train's bark: a big dog through a brass horn (a little lower, a little hard, with the horn's ring)
big = [fade(norm(load(220904, 0.0, 0.34)), .002, .06), fade(norm(load(220904, 0.355, 0.72)), .002, .06)]
horn = lambda x: norm(np.tanh(2.2 * (bp(x, 260, 4200) + .55 * bp(x, 620, 1500))))
o = np.zeros(N)
for i, T in enumerate(EV['bark']): x = room(horn(pitch(big[i % 2], .86)), .45, .22); put(o, x, T - .01, near(at('dist', T), 7) * {0: .5, 4: .6, 5: .55, 6: .55, 7: .5, 8: .8, 9: .8, 10: .5}.get(i, 1.0))
sv('bark_train', o)
# ---- the old dog: one retriever, slightly deeper; the same voice quietly in the microphone
r0 = load(146343); olds = [fade(norm(r0[int(a * SR):int((a + .26) * SR)]), .003, .07) for a in (.085, .405, .725, 1.045)]
o = np.zeros(N); put(o, room(pitch(olds[1], .84), .35, .2), EV['yap'] - .01, 1.0)
for i, T in enumerate((EV['dogBack'][0], EV['dogBack'][1] + .02, EV['dogBack'][2] + .02)): put(o, room(pitch(olds[i], .88), .35, .18), T - .01, .9)
for i in range(5): put(o, pitch(olds[i % 4], .86), EV['s20'][0] + .06 + .22 * i, .34)
sv('dog', o)
# ---- the snort: a horse's blow, a deer's short shrill alarm (about 2,090 Hz and its overtones, source A) and a push of air
hs = fade(norm(load(397236, .50, 1.25)), .003, .15); hb = fade(norm(load(400702, 1.93, 2.75)), .003, .2)
def alarm(sec=.34, f0=2090): n = int(sec * SR); u = np.arange(n) / SR; f = f0 * (1 + .10 * np.exp(-u * 26) - .16 * (u / sec) ** 2); p = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(p) + .42 * np.sin(2 * p + 1) + .18 * np.sin(3 * p); e = np.minimum(1, u / .012) * np.exp(-u * 7.5); return x * e * (1 + .35 * bp(R.standard_normal(n), 300, 4000) / .3 * .2)
def snort(big=1.0):
    n = int(1.15 * SR); u = np.arange(n) / SR; air = bp(R.standard_normal(n), 380, 5200, 2); air /= air.std() * 3; flut = .62 + .38 * np.sin(2 * np.pi * (31 - 9 * u) * u); e = np.minimum(1, u / .018) * np.exp(-np.maximum(0, u - .16) * 4.2); x = .85 * air * flut * e
    for s, g in ((pitch(hs, .82), .95), (pitch(hb, .8), .5)): x[:min(n, len(s))] += g * s[:n]
    a = alarm(); x[int(.01 * SR):int(.01 * SR) + len(a)] += .55 * a; return norm(np.tanh(1.5 * x)) * big
o = np.zeros(N)
for i, T in enumerate(EV['snort']): put(o, room(snort(), .4, .2), T, near(at('dist', T), 6.5) * (1.15 if i == 1 else 1))
sv('snort', o)
o = np.zeros(N); put(o, room(norm(alarm(.26, 2350) + .5 * np.pad(fade(pitch(hs, 1.25)), (0, SR))[:int(.26 * SR)]), .5, .3), EV['doe']); put(o, fade(pitch(hs, 1.5)), EV['stop'] + 1.45, .5); sv('doe', o)
# ---- the train rolls: a low diesel, rail joints that follow its speed, wind of the ride
sp, d = G('speed'), G('dist'); rl = load(402074); rl = np.tile(rl, int(N / len(rl)) + 2)[:N]; ph = np.cumsum(np.clip(sp / 5.5, 0, 1.25)); roll = np.interp(ph, np.arange(N), rl); jo = np.zeros(N); pos = np.cumsum(sp) / SR
for off in (0, 1.6, 6.0, 7.6):
    k = np.floor((pos + off) / 11.0); [put(jo, norm(bp(R.standard_normal(int(.09 * SR)), 90, 900)) * np.exp(-np.arange(int(.09 * SR)) / SR * 45), i / SR, .9) for i in np.nonzero(np.diff(k) > 0)[0]]
f = 34 + 5.5 * sp; p = 2 * np.pi * np.cumsum(f) / SR; dz = np.tanh(1.5 * (np.sin(p) + .6 * np.sin(2 * p + .4) + .5 * np.sin(3 * p) + .35 * np.sin(5 * p + 1) + .22 * np.sin(8 * p))) * (.8 + .2 * np.sin(p / 2)) + .25 * bp(R.standard_normal(N), 200, 2500)
mv = np.clip(sp / 4, 0, 1); idle = K([[0, .16], [25, .16], [30, .22], [38.6, .30], [52, .22], [62, .2], [64, 0], [67.5, 0], [68.4, .14], [LEN, .16]]); sv('roll', (dz * .30 * np.maximum(idle, mv) + roll * 1.1 * mv + jo * .9 * np.minimum(1, mv * 2)) * near(d, 5))
# ---- the brakes: a tram's real squeal, held as long as the wheels slide
sq = load(417658, 6.5, 11.5); s2 = bp(sq, 1500, 6500); h = int(.1 * SR); en = np.array([np.sqrt((s2[i:i + h] ** 2).mean()) for i in range(0, len(s2) - h, h)]); n = 15; a = int(np.argmax(np.convolve(en, np.ones(n), 'valid'))) * h; q = s2[a:a + int(1.62 * SR)]; u = np.arange(len(q)) / SR; eq = np.sqrt(np.convolve(q ** 2, np.ones(2400) / 2400, 'same')) + .02 * np.abs(q).max(); q = q / eq; q = q * np.minimum(1, u / .07) * np.where(u > 1.35, np.exp(-(u - 1.35) * 14), 1) + .35 * np.sin(2 * np.pi * np.cumsum(2650 - 420 * (u / 1.6) ** 2) / SR) * np.minimum(1, u / .1) * np.where(u > 1.3, np.exp(-(u - 1.3) * 16), 1) * q.std()
o = np.zeros(N); put(o, room(fade(norm(q)), .5, .2), EV['brake']); sv('brakes', o)
# ---- the fire bell
o = np.zeros(N); n = int(.35 * SR); u = np.arange(n) / SR; hit = sum(g * np.sin(2 * np.pi * f0 * u) * np.exp(-u * k) for f0, g, k in ((1180, 1, 9), (2460, .7, 13), (3390, .55, 17), (4730, .35, 24), (6100, .2, 30))); T = EV['alarm']
while T < 62.4: put(o, hit, T, .8 + .2 * R.random()); T += .072
sv('bell', o * K([[0, 1], [W(185), 1], [W(189), .75], [61.9, .7], [62.5, 0], [LEN, 0]]))
# ---- hooves of a herd: a gallop laid over itself, near to far
hv = load(197212); o = np.zeros(N)
for T, g in ((EV['hop'], .45), (EV['run'] + .22, 1.0), (EV['bolt'] + .2, .8)):
    for k in range(3 if g > .5 else 1): x = pitch(hv, .95 + .09 * k); m = min(len(x), int(2.0 * SR)); x = x[:m] * np.exp(-np.arange(m) / SR * 1.25); put(o, fade(x), T + .05 * k + .03 * k * k, g)
sv('hooves', bp(o, 60, 5200))
# ---- his laugh, his fright
lf = load(401214); o = np.zeros(N)
def laugh(T, a, sec, g, k=.96): put(o, fade(norm(pitch(lf[int(a * SR):int((a + sec * k) * SR)], k)), .01, .12), T, g)
laugh(E(41) + .05, 2.60, 1.5, .75); laugh(W(121) + .1, 3.68, 2.0, .8); laugh(E(130) + .0, 4.5, .9, .5); laugh(E(89) + .02, 1.0, .7, .5)
sc = fade(norm(load(391362, .08, .95)), .01, .2); put(o, sc, EV['brake'] + .05, .35); put(o, pitch(sc, 1.25), EV['smoke'] + .12, .42); put(o, pitch(sc, 1.6)[:int(.35 * SR)], W(14) + .1, .35); put(o, pitch(sc, 1.1)[:int(.5 * SR)], EV['fall'] + .05, .4); sv('voices', bp(o, 120, 7000))
# ---- night: crickets
cr = norm(load(395222)); cr = np.tile(cr, 7)[:N] + .6 * np.tile(norm(load(428679)), 4)[:N]; sv('night', bp(cr, 1500, 9000) * K([[0, 0], [34, 0], [40, .25], [50, .45], [53.5, 1], [61.5, .8], [63, 0], [LEN, 0]]))
print('ok', sorted(os.listdir(O)))
