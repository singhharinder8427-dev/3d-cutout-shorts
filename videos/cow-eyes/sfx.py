# Code-made sound effects for "Why Farmers Paint Eyes on Cow Butts", each on its picture cue (chapter seconds from words.json,
# the same word times scene.js uses, so a re-timed voice re-times every sound). Writes sfx.wav (48 kHz mono) and mix.wav
# (narration + effects under it). Generators copied from the Ghost Army Short.
# Usage: python3 sfx.py [out.wav]
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = json.load(open(os.path.join(HERE, 'words.json')))
WORDS = WORDS['words'] if isinstance(WORDS, dict) else WORDS
SR, DUR = 48000, round(WORDS[-1]['end'] + 0.5, 3)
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

# ---------------------------------------------------------------- new generators for this Short
def moo(d=0.9, f0=115, up=1.25, bright=1.0):
    t = T(d); f = f0 * (1 + (up - 1) * np.sin(np.pi * np.clip(t / (0.7 * d), 0, 1)) ** 0.7); ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 14)); x = band(saw, 180, 900 * bright) + 0.15 * band(noise(d), 200, 800)
    return norm(x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6)
def bray(n=3, d=0.32):
    out_ = []
    for k in range(n):
        hi = k % 2 == 0; t = T(d); f = (520 if hi else 240) * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
        saw = sum(np.sin(j * ph) / j for j in range(1, 10)); out_.append(band(saw, 250, 2500) * np.sin(np.pi * t / d) ** 0.8)
    return norm(np.concatenate(out_))
def roar(d=1.1):
    t = T(d); f = 95 - 35 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
    x = band(noise(d), 70, 900) * (1 + 0.5 * np.sin(ph)) + 0.4 * np.sin(ph) * (1 + 0.3 * np.sin(2 * np.pi * 23 * t))
    return norm(x * env(len(t), 0.08, 0.6, 0.3, 0.35))
def growl(d=0.7, f=60):
    t = T(d); x = band(noise(d), 60, 500) * (1 + 0.6 * np.sin(2 * np.pi * 27 * t)) + 0.3 * np.sin(2 * np.pi * f * t)
    return norm(x * np.sin(np.pi * t / d))
def sigh(d=1.0):
    t = T(d); return norm(band(noise(d), 200, 1400) * np.exp(-t / 0.45) * np.minimum(1, t / 0.08))
def creak(d=0.7, f=140):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 1.3 * t))) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 12)); am = 0.5 + 0.5 * (np.sin(2 * np.pi * 38 * t) > 0)
    return norm(band(saw, 300, 2500) * am * np.sin(np.pi * t / d))
def knock(f=420, d=0.12):
    t = T(d); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.02) + 0.4 * band(noise(d), 600, 3000) * np.exp(-t / 0.008))
def swish(d=0.18):
    t = T(d); return norm(band(noise(d), 1200, 6000) * np.sin(np.pi * t / d) ** 2)
def plop(d=0.15):
    t = T(d); return norm(np.sin(2 * np.pi * (300 + 900 * t / d) * t) * np.exp(-t / 0.04))
def gulp(d=0.22):
    t = T(d); f = 420 - 300 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR; return norm(np.sin(ph) * np.sin(np.pi * t / d))
def crinkle(d=0.4):
    x = np.zeros(int(SR * d))
    for k in range(26): i = int(rng.random() * (len(x) - 400)); x[i:i + 400] += band(noise(400 / SR), 2500, 9000) * np.exp(-np.arange(400) / 60)
    return norm(x)
def yawn(d=1.0):
    t = T(d); f = 220 - 120 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR; return norm(band(sum(np.sin(k * ph) / k for k in range(1, 8)), 150, 900) * np.sin(np.pi * t / d) + 0.2 * band(noise(d), 300, 1200) * np.sin(np.pi * t / d))
def cicadas(d):
    t = T(d); return norm(band(noise(d), 4200, 6500) * (0.55 + 0.45 * np.sin(2 * np.pi * 31 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t)))
def wind(d, lo=120, hi=900):
    t = T(d); return norm(band(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1)))

W = lambda i: WORDS[i]['start']
S = [0] + [round(W(i) - 0.08, 3) for i in (19, 26, 39, 43, 63, 77, 90, 103, 118, 138, 155, 166)] + [DUR]   # beat starts (onWords, lead 0.08)

# beds: a soft breeze all through the valley; morning birds (beats 1–6); cicadas in the afternoon (7–13, not in the school)
put(wind(DUR) * env(int(SR * DUR), 0.5, 999, 1, 0.6), 0.0, 0.05)
for k in range(46): put(chirp(3300 + 900 * rng.random(), 0.05) * 0.8, 0.3 + rng.random() * (S[6] - 0.8), 0.035)
put(cicadas(S[10] - S[6]) * env(int(SR * (S[10] - S[6])), 1.2, 999, 1, 0.5), S[6] + 0.3, 0.035)
put(cicadas(DUR - S[11]) * env(int(SR * (DUR - S[11])), 0.6, 999, 1, 0.5), S[11], 0.035)
# camera moves between places: a whoosh into each join
for n in range(1, 13):
    put(whoosh(0.34, 300, 3200), S[n] - 0.34, 0.22 if n not in (5, 6, 12) else 0.3)
put(whoosh(0.9, 250, 2600), S[11] + 0.05, 0.3)                       # the long flight out of the school window
# 1 · brush strokes on the rump, the cow's puzzled moo on "backsides"
for k in range(5): put(swish(0.16), 0.15 + 0.3 * k, 0.12)
put(moo(0.8, 120, 1.35), W(8) + 0.05, 0.22)
# 2 · the donkey brays as he slides off; thud and dust on landing
put(bray(3, 0.28), W(21) + 0.05, 0.16)
put(thud(75, 0.3), W(25) + 0.02, 0.55); put(gravel(0.25), W(25) + 0.03, 0.22)
# 3 · claws on "lion": a quick swish
put(swish(0.2), W(36) - 0.12, 0.16)
# 4 · brush dip and stroke on "painting"
put(plop(), S[3] + 0.25, 0.2); put(swish(0.2), W(42) - 0.15, 0.14); put(swish(0.18), W(42) + 0.15, 0.1)
# 5 · two low growls in the grass on "lions"; the gate creaks a little on "best grass"; the stick taps the tally on "fewest"
put(growl(0.8, 55), W(45) + 0.05, 0.16); put(growl(0.7, 62), W(45) + 0.25, 0.12)
put(creak(0.6, 150), W(55) - 0.2, 0.12)
put(knock(380), W(62) - 0.02, 0.35); put(knock(400), W(62) + 0.16, 0.3)
# 6 · a glint on "sunglasses"; the cow's tail swishes at them on "these"
put(chime(2600, 0.6) * 0.8, W(68) + 0.05, 0.12); put(chime(3900, 0.5) * 0.6, W(68) + 0.12, 0.08)
put(swish(0.16), W(75) + 0.02, 0.12); put(swish(0.16), W(75) + 0.24, 0.1)
# 7 · two soft growls on "two lions"; the tails twitch on "same second"
put(growl(0.6, 58), W(80) + 0.05, 0.16); put(growl(0.6, 66), W(81) + 0.05, 0.14)
put(swish(0.14), W(88) - 0.05, 0.08)
# 8 · creeping paws, the roar as it bursts out, hoof thunder, panicked moos, the cup lands
for k in range(5): put(thud(55, 0.15), S[7] + 0.4 + 0.33 * k, 0.08)
put(roar(1.1), W(96) - 0.05, 0.42)
for k in range(34): put(thud(60 + 30 * rng.random(), 0.14), W(96) + 0.2 + 1.9 * rng.random(), 0.12)
for k, f in enumerate((140, 170, 125)): put(moo(0.55, f, 1.5, 1.4), W(96) + 0.25 + 0.18 * k, 0.12)
put(clank(0.12), W(96) + 0.55, 0.22)
# 9 · creeping paws; a gulp as it freezes on "staring"; a whimpery growl as it slinks away
for k in range(6): put(thud(50, 0.14), S[8] + 0.5 + 0.38 * k, 0.07)
put(gulp(), W(113) + 0.05, 0.3)
put(growl(0.5, 80) * 0.7, W(116) + 0.05, 0.1)
# 10 · stencil spray on "painted eyes", the counter clacks up to 683, the calendar flips four times, chalk on "none"
put(hiss(0.7, 2500, 9000, lambda u: np.sin(np.pi * u)), W(124) - 0.3, 0.16)
for k in range(18): put(knock(1500 + 200 * (k % 3), 0.05), W(127) - 0.35 + 0.045 * k, 0.07)
for k in range(4): put(band(noise(0.12), 2000, 8000) * env(int(SR * 0.12), 0.004, 0.04), W(131) - 0.1 + 0.25 * k, 0.22)
put(screech(0.4, 3100) * 0.5, W(137) - 0.1, 0.05)
# 11 · chalk taps as she writes; a blink on "head"; the paper plane crinkles on "throws"; a gulp
for k in range(8): put(knock(2200, 0.03), S[10] + 0.5 + 0.22 * k, 0.06)
put(chime(2000, 0.25), W(149) - 0.02, 0.12)
put(crinkle(0.4), W(151) - 0.3, 0.2); put(gulp(0.2), W(151) + 0.3, 0.22)
# 12 · an ambush growl; on "give up" a long sigh and a flump
put(growl(0.9, 52), W(158) - 0.1, 0.14)
put(sigh(1.0), W(164) - 0.15, 0.3); put(thud(60, 0.25), W(164) + 0.32, 0.3)
# 13 · the gate swings open; footsteps and hooves through it; a happy moo; branch creak; the lion yawns; sunglasses click
put(creak(0.9, 120), S[12] + 0.2, 0.18)
for k in range(9): put(gravel(0.1) * 0.6, S[12] + 0.25 + 0.34 * k, 0.07)
for k in range(10): put(thud(70, 0.12), S[12] + 0.7 + 0.28 * k, 0.06)
put(moo(0.8, 130, 1.2), W(171) + 0.1, 0.16)
put(creak(0.6, 210), W(181) - 0.15, 0.12)
put(yawn(1.0), W(181) + 0.05, 0.16)
put(knock(2600, 0.04), W(185) + 0.05, 0.25)

out = out[: int(SR * DUR)]
out = out / max(1e-9, np.max(np.abs(out))) * 0.7
def write(path, x):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
write(os.path.join(HERE, 'sfx.wav'), out)
# the mix: narration at full level, effects bus at 0.42 under it (the skill's level), as long as the film
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'vo.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32); mix = np.zeros_like(out); mix[: min(len(vo), len(mix))] += vo[: len(mix)]; mix += 0.42 * out
mix /= max(1.0, np.max(np.abs(mix)) / 0.89)
write(os.path.join(HERE, 'mix.wav'), mix)
print('sfx.wav + mix.wav', round(len(out) / SR, 2), 's; beat starts', S)
