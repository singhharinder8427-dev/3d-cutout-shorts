#!/usr/bin/env python3
"""Makes out/sfx/*.wav: the army's voice and feet from CC0 recordings (sfx_sources.md; put them in <folder> as <freesound id>.mp3) and from sound_data.json.
    python3 videos/duck-army/sounds.py <folder>
quack*.wav single quacks; flock.wav a bed of hundreds of ducks; roar.wav the whole army at the lens; feet.wav / run.wav thousands of webbed slaps; dive.wav one splash per duck that really lands; flap.wav; chorus.wav a startled gasp of quacks."""
import json, os, subprocess, sys, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; O = f'{V}/out/sfx'; os.makedirs(O, exist_ok=True); SR = 48000; R = np.random.default_rng(7); D = json.load(open(f'{V}/sound_data.json')); EV = D['EV']
def load(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{i}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def save(n, x, pk=0.8):
    x = np.atleast_2d(x); x = x / (np.abs(x).max() + 1e-9) * pk; w = wave.open(f'{O}/{n}.wav', 'wb'); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close(); r = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print(f'{n}: {x.shape[1] / SR:.2f} s, rms {r:.1f} dB')
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) ** 0.5 / (1 + (f / hi) ** 6) ** 0.5; return np.fft.irfft(X, len(x))
def fade(x, a=0.004, b=0.03): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def pitch(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
def onsets(x, up=8, gap=0.16):
    h = SR // 100; n = len(x) // h; r = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-6); m = np.median(r); out = []
    for i in range(4, n - 1):
        if r[i] > m + up and r[i] > r[i - 4] + 6 and (not out or i / 100 - out[-1] > gap): out.append(i / 100)
    return out
Q = []                                                              # clean single quacks, cut from the recordings
for i, ln in (('188375', 0.30), ('188376', 0.30), ('719115', 0.2), ('364639', 0.26), ('591702', 0.24)):
    x = band(load(i), 260, 9000)[: SR * 60]
    for t in onsets(x)[:26]:
        s = x[int((t - 0.02) * SR):int((t + ln) * SR)]
        if len(s) < 0.15 * SR: continue
        e = np.abs(s); lvl = np.sqrt((s ** 2).mean()); tail = np.sqrt((s[-int(0.05 * SR):] ** 2).mean()); head = np.sqrt((s[:int(0.015 * SR)] ** 2).mean())
        if lvl < 0.004 or head > 0.7 * lvl: continue
        Q.append(fade(s / (np.sqrt(np.mean(s ** 2)) * 6), 0.004, 0.06)); void = (e, tail)
Q.append(fade(load('791152') * 0.3)); print(len(Q), 'quacks'); best = sorted(range(len(Q)), key=lambda k: -np.abs(Q[k]).max())[:12]
for n, k in enumerate(best[:8]): save(f'quack{n}', Q[k])
def crowd(dur, rate, env=lambda t: 1.0, spread=(0.86, 1.22)):       # quacks at random moments, stereo
    L = np.zeros((2, int(dur * SR) + SR)); t = 0.0
    while t < dur:
        t += R.exponential(1 / rate); g = env(min(t, dur)) if t < dur else 0
        if g <= 0.01: continue
        q = pitch(Q[R.integers(len(Q))], R.uniform(*spread)) * g * R.uniform(0.25, 1.0) ** 1.6; p = R.uniform(0.15, 0.85); i = int(t * SR); L[0, i:i + len(q)] += q * np.cos(p * np.pi / 2); L[1, i:i + len(q)] += q * np.sin(p * np.pi / 2)
    return L[:, :int(dur * SR)]
real = band(load('591702'), 220, 9000); h = SR // 10; n = len(real) // h; r = np.sqrt((real[:n * h].reshape(n, h) ** 2).mean(1)); g = np.interp(np.arange(len(real)), np.arange(n) * h, np.minimum(1, 0.03 / (np.convolve(r, np.ones(5) / 5, 'same') + 0.004))); real = real * g      # the big real flock, its peaks evened out
bed = real[SR * 20: SR * 98]; w2 = real[SR * 101: SR * 179]; m = min(len(bed), len(w2)); c = crowd(m / SR, 9); save('flock', np.stack([bed[:m] + 0.5 * w2[:m], 0.5 * bed[:m] + w2[:m]]) * 1.0 + 0.10 * c)
def slaps(dur, rate, env=lambda t: 1.0, wet=0.3, f=(500, 3400)):    # webbed feet: a soft slap of skin on earth, a little body, sometimes wet
    L = np.zeros((2, int(dur * SR) + SR)); K = []
    for _ in range(24): m2 = int(0.05 * SR); t = np.arange(m2) / SR; z = band(R.normal(size=m2), R.uniform(*f) * 0.5, R.uniform(*f) * 1.6) * np.exp(-t / R.uniform(0.006, 0.013)); z += 0.5 * np.sin(2 * np.pi * R.uniform(170, 260) * t) * np.exp(-t / 0.012); K.append(fade(z / np.abs(z).max(), 0.001, 0.01))
    t = 0.0
    while t < dur:
        t += R.exponential(1 / rate); e = env(min(t, dur))
        if e <= 0.01 or t >= dur: continue
        q = K[R.integers(24)] * e * R.uniform(0.15, 1) ** 1.5; p = R.uniform(0.1, 0.9); i = int(t * SR); L[0, i:i + len(q)] += q * np.cos(p * np.pi / 2); L[1, i:i + len(q)] += q * np.sin(p * np.pi / 2)
    return L[:, :int(dur * SR)]
save('feet', slaps(36, 75)); save('run', slaps(6, 260, f=(400, 3000)))
near = lambda t: np.interp(t, [0, 0.35, 0.75, 1.15, 1.6, 2.4, 3.2], [0.12, 0.45, 0.9, 1.0, 0.8, 0.3, 0.0])       # 0 = "charges"; they reach the lens after about a second
a = crowd(3.2, 120, near); b = slaps(3.2, 330, near, f=(400, 2800)); fl = band(load('719107'), 90, 5000)[int(0.93 * SR):int(1.65 * SR)]; W3 = np.zeros_like(a)
for _ in range(46): t = R.uniform(0.0, 2.6); q = pitch(fl, R.uniform(0.85, 1.5)) * near(t) * R.uniform(0.3, 1); i = int(t * SR); q = q[: a.shape[1] - i]; p = R.uniform(0.1, 0.9); W3[0, i:i + len(q)] += q * np.cos(p * np.pi / 2); W3[1, i:i + len(q)] += q * np.sin(p * np.pi / 2)
norm = lambda x: x / (np.sqrt((x ** 2).mean()) + 1e-9); save('roar', np.tanh(0.55 * (1.0 * norm(a) + 0.75 * norm(b) + 0.55 * norm(W3)) * 0.5))
save('chorus', crowd(0.9, 75, lambda t: np.interp(t, [0, 0.05, 0.35, 0.9], [0.2, 1, 0.7, 0]), (0.95, 1.35)))
sp = []; x = band(load('207371'), 150, 9000); sp += [fade(x[int((t - 0.02) * SR):int((t + 0.42) * SR)], 0.003, 0.15) for t in onsets(x, 10, 0.3)[:22]]; y = band(load('398039'), 150, 9000); sp.append(fade(y[int(0.1 * SR):int(1.0 * SR)], 0.003, 0.3)); sp = [q / (np.sqrt((q ** 2).mean()) + 1e-9) for q in sp if len(q) > 0.3 * SR]
t0 = min(l[0] for l in D['lands']) - 0.1; dur = max(l[0] for l in D['lands']) - t0 + 1.0; Z = np.zeros((2, int(dur * SR) + SR))
for t, px, pz in D['lands']: q = pitch(sp[R.integers(len(sp))], R.uniform(0.8, 1.35)); d = np.hypot(px + 11.5, pz - 4.6); k = 1 / (1 + (d / 6) ** 1.6); i = int((t - t0) * SR); p = np.clip(0.5 + (px + 15.5) / 14, 0.1, 0.9); Z[0, i:i + len(q)] += q * k * np.cos(p * np.pi / 2); Z[1, i:i + len(q)] += q * k * np.sin(p * np.pi / 2)
save('dive', np.tanh(norm(Z[:, :int(dur * SR)]) * 0.6)); json.dump({'dive_t0': t0}, open(f'{O}/info.json', 'w')); save('flap', fl); save('splash', sp[0] * 0.1)
