# Code-made sound effects for "Why Four Soldiers Could Lift a Tank", each placed on its picture cue (chapter seconds,
# from scene.js shot starts + the shot-local event times). Writes sfx.wav (48 kHz mono) the length of the film.
# Usage: python3 sfx.py [out.wav]
import sys, wave
import numpy as np

SR, DUR = 48000, 58.64
rng = np.random.default_rng(7)
out = np.zeros(int(SR * DUR) + SR)
T = lambda d: np.arange(int(SR * d)) / SR

def put(sig, t, gain=1.0):
    i = int(t * SR); j = min(len(out), i + len(sig)); out[i:j] += sig[: j - i] * gain

def band(x, lo, hi):
    """FFT band-pass (soft edges)."""
    n = len(x); f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(x)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, n)

def env(n, a, d, sustain=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (sustain + (1 - sustain) * np.exp(-np.maximum(0, t - a) / d))
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e

noise = lambda d: rng.standard_normal(int(SR * d))
norm = lambda x: x / (np.max(np.abs(x)) + 1e-9)

def whoosh(d=0.45, lo=300, hi=3000, up=True):
    n = noise(d); t = T(d); x = band(n, lo, hi)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    if up: e *= (t / d) ** 0.6
    return norm(x * e)

def thud(f=70, d=0.25):
    t = T(d); return norm(np.sin(2 * np.pi * f * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.06) + 0.3 * band(noise(d), 80, 900) * np.exp(-t / 0.03))

def gravel(d=0.2):
    t = T(d); return norm(band(noise(d), 1500, 7000) * np.exp(-t / 0.05) * (0.5 + 0.5 * (rng.random(len(t)) > 0.7)))

def hiss(d, lo=2500, hi=9000, shape=None):
    t = T(d); x = band(noise(d), lo, hi); e = shape(t / d) if shape else np.ones_like(t)
    return norm(x * e)

def squeak(f0=900, f1=1400, d=0.12):
    t = T(d); f = f0 + (f1 - f0) * np.sin(np.pi * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 1.5)

def ting(f=3200, d=0.6):
    t = T(d); return norm(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.25 / k)) for k, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)]))

def pop(d=0.12):
    t = T(d); return norm(np.sin(2 * np.pi * (500 - 3000 * t) * t) * np.exp(-t / 0.025) + 0.5 * band(noise(d), 500, 4000) * np.exp(-t / 0.01))

def bell(f=2100, d=1.0):
    t = T(d); return norm(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.5 / k)) for k, a in [(1, 1), (2.0, 0.4), (3.01, 0.3), (4.2, 0.15)]))

def screech(d=0.45, f=2600):
    t = T(d); fm = f + 120 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(fm) / SR
    return norm((np.sin(ph) + 0.4 * band(noise(d), 2000, 6000)) * np.sin(np.pi * t / d))

def boing(d=0.5, f=180):
    t = T(d); fm = f * (1 + 0.6 * np.exp(-t / 0.05)) * (1 + 0.08 * np.sin(2 * np.pi * 14 * t)); ph = 2 * np.pi * np.cumsum(fm) / SR
    return norm(np.sin(ph) * np.exp(-t / 0.18))

def rumble(d, f=42):
    t = T(d); x = band(noise(d), 25, 160) + 0.6 * np.sin(2 * np.pi * f * t) * (1 + 0.3 * np.sin(2 * np.pi * 7 * t))
    return norm(x)

def clank(d=0.15):
    t = T(d); return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.04) for f in (610, 1340, 2270)) + band(noise(d), 1000, 5000) * np.exp(-t / 0.015))

def ratchet(d, rate=22):
    x = np.zeros(int(SR * d))
    for k in range(int(d * rate)): s = clank(0.05) * 0.7; i = int(k / rate * SR); x[i:i + len(s)] += s[: len(x) - i]
    return norm(x + 0.3 * rumble(d, 60))

def chirp(f=4200, d=0.06):
    t = T(d); return np.sin(2 * np.pi * f * t * (1 + 0.15 * t / d)) * np.sin(np.pi * t / d)

def chime(f, d=0.8):
    t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)

S = [0, 4.58, 7.16, 11.32, 14.24, 17.68, 20.24, 22.42, 26.64, 29.38, 34.80, 38.16, 40.44, 45.10, 49.56, 53.14, 58.64]

# 1 · truck idles, the painter jumps off the tailgate and lands
put(rumble(1.4, 38) * env(int(SR * 1.4), 0.05, 9, 1, 0.6), 0.0, 0.22)
put(whoosh(0.35, 400, 2500), 0.85, 0.18)
put(thud(80), 1.35, 0.55); put(gravel(), 1.36, 0.25)
put(whoosh(0.32, 300, 4000), S[1] - 0.3, 0.35)                     # rush down to the bundle
# 2 · the rubber Sherman fills with air on "fake", rubber creaks
put(hiss(1.5, 1800, 8000, lambda u: np.sin(np.pi * np.clip(u * 1.1, 0, 1)) * (0.4 + u)), S[1] + 0.5, 0.32)
put(squeak(220, 160, 0.35), S[1] + 1.4, 0.25); put(squeak(260, 190, 0.3), S[1] + 1.75, 0.18)
put(whoosh(0.32, 300, 3500), S[2] - 0.3, 0.3)
# 3–5 · the foot pump: a squeak and a puff on every downstroke
for k in range(40):
    t = S[2] + 0.34 + 0.55 * k
    if t < S[4] - 0.3 or (S[4] + 2.14 <= t < S[5] - 0.3): put(squeak(950, 1250, 0.09), t, 0.1); put(hiss(0.12, 2000, 6000, lambda u: np.exp(-u * 5)), t, 0.06)
put(whoosh(0.3, 500, 5000), S[3] - 0.3, 0.3)                       # snap push into the sergeant
put(pop(), S[3] + 2.42, 0.45)                                       # the mock "pop"
put(whoosh(0.3, 1500, 7000), S[3] + 2.62, 0.25)                     # the pin flips through the air
put(ting(), S[4] + 0.62, 0.35)                                      # caught without looking
put(whoosh(0.32, 300, 3000), S[5] - 0.32, 0.35)                     # whip up
# 6 · map tent: drop in, the stick slides along the arrow
put(whoosh(0.3, 200, 2000, up=False), S[5], 0.25)
put(band(noise(1.6), 2500, 9000) * 0.25 * env(int(SR * 1.6), 0.1, 9, 1, 0.3), S[5] + 0.35, 0.35)
put(whoosh(0.3, 400, 4000), S[6] - 0.3, 0.3)
# 7 · wind at the watchtower; binoculars click on "look"
put(band(noise(2.2), 150, 1200) * env(int(SR * 2.2), 0.4, 9, 1, 0.5), S[6], 0.12)
put(clank(0.05), S[6] + 1.5, 0.3)
put(whoosh(0.3, 300, 3000), S[7] - 0.3, 0.3)
# 8 · bicycle bell, brakes, the lift (a rubbery boing), up with the tank
put(bell(), S[7] + 0.25, 0.25); put(bell(), S[7] + 0.45, 0.18)
put(screech(0.4), S[7] + 0.82, 0.12); put(screech(0.35, 2300), S[7] + 0.9, 0.1)
put(boing(), S[7] + 2.6, 0.4); put(thud(60, 0.3), S[7] + 2.62, 0.25)
put(whoosh(0.32, 300, 3000), S[8] - 0.32, 0.3)
# 9 · the balanced rubber tank squeaks on "shrugs"; whip into the night sky
put(squeak(300, 420, 0.25), S[8] + 1.34, 0.25); put(squeak(280, 380, 0.2), S[8] + 1.7, 0.15)
put(whoosh(0.32, 250, 2500), S[9] - 0.32, 0.35)
# 10 · night river: crickets, water; on "600" the row pops up, rolling away
for k in range(130): put(chirp(4000 + 600 * rng.random()) * 0.6, S[9] + rng.random() * (S[10] - S[9] - 0.1), 0.04)
put(band(noise(S[10] - S[9]), 200, 1500) * env(int(SR * (S[10] - S[9])), 0.5, 99, 1, 0.3), S[9], 0.06)
put(hiss(2.3, 1800, 7000, lambda u: np.sin(np.pi * u)), S[9] + 0.2, 0.12)
for k in range(28):
    u = k / 28; put(pop(0.1), 32.37 + 0.75 * u ** 1.4, 0.3 * (1 - 0.8 * u)); put(hiss(0.3, 2000, 7000, lambda v: np.exp(-v * 4)), 32.37 + 0.75 * u ** 1.4, 0.08 * (1 - u))
# 11 · (hard cut) the speakers blast tank noise: deep rumble, engines, clanking tracks, ring pulses
d = S[11] - (S[10] + 0.3)
put(rumble(d, 40) * env(int(SR * d), 0.06, 99, 1, 0.4), S[10] + 0.3, 0.55)
put(band(noise(d), 80, 600) * (1 + 0.4 * np.sin(2 * np.pi * 9 * T(d))) * env(int(SR * d), 0.06, 99, 1, 0.4), S[10] + 0.3, 0.25)
for k in range(int(d / 0.18)): put(clank(), S[10] + 0.35 + 0.18 * k, 0.1)
# 12 · the gun traverses with a grinding ratchet; the camera runs on
put(ratchet(1.0), S[11] + 0.7, 0.22)
put(whoosh(0.32, 300, 3000), S[12] - 0.32, 0.35)
# 13 · soft engines on the pontoon bridge, water lapping, the sentry snores
d = S[13] - S[12]
put(rumble(d, 55) * env(int(SR * d), 0.3, 99, 1, 0.4), S[12], 0.18)
put(band(noise(d), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * T(d))) * env(int(SR * d), 0.3, 99, 1, 0.4), S[12], 0.07)
for k in range(3):
    t0 = S[12] + 3.1 + 0.62 * k; s = band(noise(0.45), 80, 500) * np.sin(np.pi * T(0.45) / 0.45) ** 2 * (1 + 0.5 * np.sin(2 * np.pi * 34 * T(0.45))); put(norm(s), t0, 0.2)
put(whoosh(0.3, 200, 2000), S[13] - 0.3, 0.3)
# 14 · records room: drawer, stamp thud on "secret", calendar flick on "1985", drawer slam
put(band(noise(0.35), 300, 3000) * env(int(SR * 0.35), 0.02, 0.2), S[13], 0.18)
put(thud(90, 0.3), 47.82, 0.6); put(clank(0.06), 47.82, 0.12)
put(band(noise(0.15), 2000, 8000) * env(int(SR * 0.15), 0.005, 0.05), 48.52, 0.35)
put(thud(120, 0.2), 48.52 + 0.55, 0.35); put(clank(0.1), 48.52 + 0.55, 0.15)
# 15 · (hard cut) curtains swish open; sparkle chimes over the waving hand; a tiny clunk into the pocket
put(band(noise(0.7), 300, 4000) * np.sin(np.pi * T(0.7) / 0.7), S[14], 0.22)
for k in range(14): put(chime(1800 + 1400 * rng.random()), S[14] + 0.9 + 0.17 * k, 0.05)
put(clank(0.08), S[14] + 3.24, 0.2)
# 16 · (hard cut) dawn birdsong; the tank's worried squeak on "carefully"; the pin changes hands
for k in range(9):
    t0 = S[15] + 0.2 + 0.6 * k
    for j in range(3): put(chirp(3200 + 900 * rng.random(), 0.05) * 0.7, t0 + 0.07 * j, 0.05)
put(squeak(500, 700, 0.3), 57.62, 0.2); put(squeak(450, 620, 0.25), 58.0, 0.12)
put(ting(4200, 0.4), 53.14 + 5.5 - 0.85, 0.18)

out = out[: int(SR * DUR)]
out = out / max(1.0, np.max(np.abs(out)) / 0.9)
w = wave.open(sys.argv[1] if len(sys.argv) > 1 else 'sfx.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print('sfx.wav', len(out) / SR, 's, peak', float(np.max(np.abs(out))))
