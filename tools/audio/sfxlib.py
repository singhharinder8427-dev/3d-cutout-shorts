"""Code-made sound-effect library for the 3D cutout engine (numpy only, 48 kHz mono, deterministic).
Every generator returns a float array in -1..1 at its own peak level; mix.py scales it by the cue's gain.
Add a sound: write `def my_sound(p): ...` (p = the cue dict, so `dur`, `pitch`, `n` ... are tunable per cue) and list it in SFX."""
import numpy as np

SR = 48000
_rng = np.random.default_rng(7)
T = lambda d: np.arange(max(1, int(SR * d))) / SR
noise = lambda d: _rng.standard_normal(max(1, int(SR * d)))
norm = lambda x: x / (np.max(np.abs(x)) + 1e-9)

def band(x, lo, hi):
    n = len(x); f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(x)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4) * 1.0, n)

def lowpass(x, hi): return band(x, 1, hi)
def env(n, a, d, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
    if rel: e = e * np.clip((n / SR - t) / rel, 0, 1)
    return e
def sweep(f0, f1, d, shape=1.0):
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** shape; return np.sin(2 * np.pi * np.cumsum(f) / SR)

# ---- water
def splash(p):
    d = p.get('dur', 0.9); t = T(d); body = band(noise(d), 300, 6000) * np.exp(-t / 0.18)
    bub = sum(np.sin(2 * np.pi * (500 + 2500 * _rng.random()) * (T(d) - s) * (1 + 3 * (T(d) - s))) * np.exp(-np.maximum(0, T(d) - s) / 0.03) * (T(d) > s) for s in _rng.random(10) * d * 0.5)
    return norm(0.8 * norm(body) + 0.35 * norm(bub))
def water_rush(p):
    d = p.get('dur', 3.0); t = T(d); x = band(noise(d), 200, 3500); mod = 0.75 + 0.25 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.43 * t)
    return norm(x * mod * np.minimum(1, t / 0.25) * np.clip((d - t) / 0.4, 0, 1))
def drip(p): t = T(0.18); return norm(np.sin(2 * np.pi * (900 + 1800 * t / 0.18) * t) * np.exp(-t / 0.035))
def squelch(p):
    d = p.get('dur', 0.5); t = T(d); return norm(band(noise(d), 120, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t * (1 - t / d))) * np.exp(-t / 0.25))
# ---- motion and impacts
def whoosh(p):
    d = p.get('dur', 0.45); t = T(d); x = band(noise(d), p.get('lo', 300), p.get('hi', 3500)); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    if p.get('up', True): e = e * (t / d) ** 0.6
    return norm(x * e)
def thud(p):
    d = p.get('dur', 0.3); f = p.get('pitch', 70); t = T(d); return norm(np.sin(2 * np.pi * f * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.07) + 0.3 * band(noise(d), 80, 900) * np.exp(-t / 0.03))
def impact(p):
    d = p.get('dur', 1.2); t = T(d); return norm(np.sin(2 * np.pi * 45 * t * (1 - 0.25 * t / d)) * np.exp(-t / 0.35) + 0.7 * band(noise(d), 60, 2500) * np.exp(-t / 0.12))
def boom(p):
    d = p.get('dur', 1.8); t = T(d); return norm(lowpass(noise(d), 400) * np.exp(-t / 0.5) + 0.8 * np.sin(2 * np.pi * 38 * t) * np.exp(-t / 0.6) + 0.5 * band(noise(d), 800, 5000) * np.exp(-t / 0.04))
def clank(p):
    d = 0.5; t = T(d); return norm(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / (0.18 / k)) for k, (f, a) in enumerate([(820, 1), (1330, 0.7), (2110, 0.5), (3470, 0.3)], 1)) + 0.4 * band(noise(d), 2000, 8000) * np.exp(-t / 0.02))
def wood_scrape(p):
    d = p.get('dur', 0.9); t = T(d); return norm(band(noise(d), 150, 1600) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)) * np.clip(np.sin(np.pi * t / d), 0, 1))
def creak(p):
    d = p.get('dur', 0.9); t = T(d); f = 180 + 90 * np.sin(np.pi * t / d) + 6 * np.sin(2 * np.pi * 23 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.3 * np.sin(3.02 * ph)) * np.sin(np.pi * t / d) ** 1.5)
def winch(p):
    d = p.get('dur', 1.2); n = int(d * 9); out = np.zeros(int(SR * d))
    for k in range(n): s = int(SR * k / 9); c = clank({}) * 0.5; out[s:s + len(c)] += c[:len(out) - s]
    return norm(out)
def gulp(p): t = T(0.3); return norm(np.sin(2 * np.pi * (260 - 140 * t / 0.3) * t) * np.exp(-t / 0.07) * (1 + 0.5 * np.sin(2 * np.pi * 30 * t)))
# ---- animals and people
def hooves(p):
    n = p.get('n', 8); gap = p.get('gap', 0.17); out = np.zeros(int(SR * (n * gap + 0.3)))
    for k in range(n):
        s = int(SR * (k * gap + _rng.random() * 0.02)); t = T(0.12); h = (np.sin(2 * np.pi * (180 - 80 * t / 0.12) * t) * np.exp(-t / 0.025) + 0.5 * band(noise(0.12), 600, 3500) * np.exp(-t / 0.015)) * (0.7 + 0.3 * _rng.random())
        out[s:s + len(h)] += h
    return norm(out)
def snort(p): d = 0.5; t = T(d); return norm(band(noise(d), 300, 2500) * np.exp(-t / 0.12) * (1 + 0.5 * np.sin(2 * np.pi * 45 * t)))
def whinny(p):
    d = p.get('dur', 1.0); t = T(d); f = 600 + 500 * np.sin(np.pi * np.clip(t / d, 0, 1)) + 40 * np.sin(2 * np.pi * 22 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7)
def footsteps(p):
    n = p.get('n', 8); gap = p.get('gap', 0.34); out = np.zeros(int(SR * (n * gap + 0.3)))
    for k in range(n): s = int(SR * k * gap); t = T(0.14); h = (np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.03) + 0.6 * band(noise(0.14), 800, 4500) * np.exp(-t / 0.02)); out[s:s + len(h)] += h * (0.8 + 0.2 * _rng.random())
    return norm(out)
def crowd(p):
    d = p.get('dur', 4.0); t = T(d); return norm(band(noise(d), 250, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + 1)) * np.minimum(1, t / 0.6) * np.clip((d - t) / 0.6, 0, 1))
# ---- instruments and stingers
def drum_hit(p): t = T(0.5); return norm(np.sin(2 * np.pi * (140 - 70 * t / 0.5) * t) * np.exp(-t / 0.11) + 0.5 * band(noise(0.5), 200, 4000) * np.exp(-t / 0.05))
def drum_roll(p):
    d = p.get('dur', 2.0); n = int(d * 18); out = np.zeros(int(SR * d))
    for k in range(n): s = int(SR * k / 18); h = drum_hit({}) * (0.35 + 0.65 * k / n); out[s:s + len(h)] += h[:len(out) - s]
    return norm(out)
def horn(p):
    d = p.get('dur', 1.2); t = T(d); f = p.get('pitch', 233) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 9)); return norm(x * np.minimum(1, t / 0.12) * np.clip((d - t) / 0.2, 0, 1))
def bugle(p):
    notes = [(392, 0.25), (392, 0.25), (523, 0.25), (659, 0.55)]; out = []
    for f, d in notes: out.append(horn({'pitch': f, 'dur': d}) * np.clip(np.sin(np.pi * np.clip(T(d) / d, 0, 1)), 0, 1) ** 0.4)
    return norm(np.concatenate(out))
def bell(p): d = 1.2; t = T(d); return norm(sum(a * np.sin(2 * np.pi * p.get('pitch', 1900) * k * t) * np.exp(-t / (0.5 / k)) for k, a in [(1, 1), (2.0, 0.4), (3.01, 0.3), (4.2, 0.15)]))
def chime(p): t = T(0.7); return norm(sum(a * np.sin(2 * np.pi * 3200 * k * t) * np.exp(-t / (0.25 / k)) for k, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)]))
def tick(p): t = T(0.05); return norm(band(noise(0.05), 2500, 9000) * np.exp(-t / 0.008))
def riser(p):
    d = p.get('dur', 2.5); t = T(d); return norm((band(noise(d), 400, 6000) * (t / d) ** 2 + 0.4 * sweep(80, 700, d, 2)) * np.clip((d - t) / 0.05, 0, 1))
def downer(p):
    d = p.get('dur', 1.5); t = T(d); return norm((sweep(600, 50, d, 0.6) * np.exp(-t / 0.9) + 0.4 * band(noise(d), 100, 1500) * np.exp(-t / 0.4)))
def sting_dark(p): d = 1.6; t = T(d); return norm(sum(np.sin(2 * np.pi * f * t) * a for f, a in [(98, 1), (117, 0.8), (139, 0.6), (185, 0.4)]) * np.exp(-t / 0.7) + 0.5 * impact({'dur': d})[:len(t)])
def sting_win(p): d = 1.4; t = T(d); return norm(sum(np.sin(2 * np.pi * f * t) * a for f, a in [(392, 1), (494, 0.8), (587, 0.7), (784, 0.5)]) * np.exp(-t / 0.6) * np.minimum(1, t / 0.02))
def wind(p):
    d = p.get('dur', 6.0); t = T(d); return norm(band(noise(d), 120, 1400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.11 * t + 1)) * np.minimum(1, t / 1.0) * np.clip((d - t) / 1.0, 0, 1))

# ---- fire, lava, hoses, engines, sea (22 Dec 2026, Iceland Short)
fade = lambda d, a=0.15, r=0.25: np.minimum(1, T(d) / a) * np.clip((d - T(d)) / r, 0, 1)
def wander(d, rate, lo=0.0, hi=1.0):
    """Slow random curve between lo and hi, about `rate` changes per second."""
    k = max(4, int(d * rate) + 3); return np.interp(T(d) * rate, np.arange(k), lo + (hi - lo) * _rng.random(k))
def grains(d, per_s, lo, hi, decay=0.004, amp=2.0):
    """Random short clicks (crackle, pebbles): per_s a second, each band lo..hi."""
    n = int(SR * d); x = np.zeros(n)
    for _ in range(max(1, int(per_s * d))):
        i = int(_rng.random() * n * 0.98); g = T(decay * 8); h = _rng.standard_normal(len(g)) * np.exp(-g / (decay * (0.5 + _rng.random()))) * _rng.random() ** amp; j = min(n, i + len(h)); x[i:j] += h[: j - i]
    return band(x, lo, hi)
def jet(p):
    d = p.get('dur', 2.0); return norm((norm(band(noise(d), 700, 7000)) + 0.5 * norm(band(noise(d), 150, 700))) * wander(d, 14, 0.75, 1.0) * fade(d, p.get('a', 0.12), p.get('r', 0.3)))
def lava(p):
    d = p.get('dur', 4.0); low = norm(band(noise(d), 45, 170)) * wander(d, 3, 0.5, 1.0); return norm((low + 0.35 * norm(band(noise(d), 180, 600)) * wander(d, 5, 0.2, 1) + 0.45 * norm(grains(d, 14, 500, 4000))) * fade(d, 0.3, 0.5))
def fire(p):
    d = p.get('dur', 1.5); return norm((0.7 * norm(band(noise(d), 120, 900)) * wander(d, 11, 0.4, 1) + norm(grains(d, 38, 900, 7000, 0.003))) * fade(d, 0.08, 0.3))
def ignite(p):
    d = p.get('dur', 0.7); t = T(d); return norm(band(noise(d), 90, 1800) * np.minimum(1, t / 0.07) * np.exp(-np.maximum(0, t - 0.07) / 0.16) + 0.7 * np.sin(2 * np.pi * (110 - 60 * t / d) * t) * np.exp(-t / 0.13) * np.minimum(1, t / 0.03))
def sizzle(p):
    d = p.get('dur', 1.0); t = T(d); return norm(band(noise(d), 3200, 11000) * wander(d, 40, 0.45, 1) * np.minimum(1, t / 0.03) * np.exp(-t / (d * 0.45)) * np.clip((d - t) / 0.1, 0, 1) + 0.25 * grains(d, 30, 2500, 9000))
def engine(p):
    """Diesel pumps: two coughs, then a chug that speeds up and settles."""
    d = p.get('dur', 2.0); n = int(SR * d); out = np.zeros(n); t0 = 0.0; k = 0
    while t0 < d - 0.12:
        r = 5.5 + 13 * min(1, t0 / 0.55); g = T(0.11); f = 62 + 5 * (k % 3); a = (1.0 if k < 2 else 0.75) * (0.85 + 0.15 * _rng.random())
        h = (np.sin(2 * np.pi * f * g) * np.exp(-g / 0.035) + 0.55 * np.sin(2 * np.pi * 2.02 * f * g) * np.exp(-g / 0.025) + 0.5 * band(noise(0.11), 250, 2200) * np.exp(-g / 0.014)) * a
        i = int(t0 * SR); j = min(n, i + len(h)); out[i:j] += h[: j - i]; t0 += 1 / r; k += 1
    return norm(out * fade(d, 0.005, 0.35))
def rock_crack(p):
    d = p.get('dur', 0.9); t = T(d); x = 0.8 * np.sin(2 * np.pi * 58 * t) * np.exp(-t / 0.1)
    for s0, a in ((0, 1.0), (0.055, 0.7), (0.13, 0.85), (0.24, 0.45), (0.38, 0.3)):
        i = int(s0 * SR); g = T(min(0.2, d - s0)); h = band(_rng.standard_normal(len(g)), 500, 6500) * np.exp(-g / 0.013) * a; x[i:i + len(h)] += h
    return norm(x)
def rocks(p):
    d = p.get('dur', 1.4); n = int(SR * d); x = np.zeros(n)
    for _ in range(int(p.get('n', 11))):
        i = int(_rng.random() * (d - 0.12) * SR); g = T(0.1); f = 140 + 420 * _rng.random(); h = (np.sin(2 * np.pi * f * g) * np.exp(-g / 0.018) + 0.7 * band(noise(0.1), 500, 3800) * np.exp(-g / 0.009)) * (0.35 + 0.65 * _rng.random()); j = min(n, i + len(h)); x[i:j] += h[: j - i]
    return norm(x)
def timber(p):
    """A wooden house giving way: a groan, a run of splitting cracks, a heavy fall."""
    d = p.get('dur', 1.2); x = 0.35 * norm(creak({'dur': d})) + norm(grains(d, 26, 350, 4200, 0.007, 1.3)) * np.linspace(0.6, 1, int(SR * d)); th = thud({'pitch': 55, 'dur': 0.4}); i = int(SR * max(0, d * 0.62)); j = min(len(x), i + len(th)); x[i:j] += 0.9 * th[: j - i]
    return norm(x * fade(d, 0.01, 0.2))
def grind(p):
    d = p.get('dur', 1.4); return norm(norm(band(noise(d), 55, 420)) * wander(d, 24, 0.25, 1) * fade(d, 0.25, 0.4) + 0.3 * rocks({'dur': d, 'n': 9}))
def wave(p):
    """A storm wave: swells for `rise` seconds, breaks, then falls back as spray."""
    r = p.get('rise', 1.6); d = p.get('dur', r + 2.2); t = T(d); up = np.clip(t / r, 0, 1) ** 2.4; dn = np.exp(-np.maximum(0, t - r) / 0.65); hit = (t > r) * np.exp(-np.maximum(0, t - r) / 0.22)
    return norm(0.55 * norm(band(noise(d), 60, 500)) * up * dn + norm(band(noise(d), 350, 6500)) * (0.22 * up * dn + 0.75 * (t > r) * dn) + 0.8 * np.sin(2 * np.pi * 46 * t) * hit) * np.clip((d - t) / 0.4, 0, 1)
def sea(p):
    d = p.get('dur', 5.0); t = T(d); return norm(band(noise(d), 180, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.33 * t + 0.6)) * fade(d, 0.5, 0.7))
def gulls(p):
    n = p.get('n', 3); gap = p.get('gap', 0.3); out = np.zeros(int(SR * (n * gap + 0.35)))
    for k in range(n):
        d = 0.24 + 0.05 * _rng.random(); t = T(d); f = (1500 - 90 * k) * (1 + 0.35 * np.sin(np.pi * np.minimum(1, t / d * 1.4))) * (1 - 0.12 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
        h = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** 0.8 * (1 - 0.18 * k); i = int(SR * k * gap); out[i:i + len(h)] += h
    return norm(out)
def squeak(p):
    d = p.get('dur', 0.5); n = p.get('n', 2); out = np.zeros(int(SR * d)); e = d / n
    for k in range(n):
        t = T(e * 0.8); f = (780 + 120 * k) + 260 * np.sin(np.pi * t / t[-1]) + 14 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR; h = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph)) * np.sin(np.pi * t / t[-1]); i = int(SR * k * e); out[i:i + len(h)] += h
    return norm(out)
def pop(p): t = T(0.12); return norm(np.sin(2 * np.pi * (380 + 900 * t / 0.12) * t) * np.exp(-t / 0.03) * np.minimum(1, t / 0.003))
def flop(p): t = T(0.32); return norm(np.sin(2 * np.pi * (150 - 70 * t / 0.32) * t) * np.exp(-t / 0.05) + 0.8 * band(noise(0.32), 300, 2600) * np.exp(-t / 0.035) + 0.3 * band(noise(0.32), 900, 5000) * np.exp(-np.abs(t - 0.11) / 0.02))
def clicks(p):
    n = p.get('n', 6); gap = p.get('gap', 0.075); out = np.zeros(int(SR * (n * gap + 0.1)))
    for k in range(n): t = T(0.05); h = (np.sin(2 * np.pi * (1150 - 60 * k) * t) * np.exp(-t / 0.006) + 0.6 * band(noise(0.05), 1500, 7000) * np.exp(-t / 0.004)); i = int(SR * k * gap); out[i:i + len(h)] += h
    return norm(out)
def counter(p):
    """A drum counter spinning up: ticks that come faster and faster."""
    d = p.get('dur', 0.9); out = np.zeros(int(SR * (d + 0.06))); t0 = 0.0
    while t0 < d: h = tick({}) * (0.5 + 0.5 * t0 / d); i = int(t0 * SR); out[i:i + len(h)] += h[: len(out) - i]; t0 += 0.075 - 0.05 * t0 / d
    return norm(out)
# ---- people, jet engines, metal, paper (22 Dec 2026, jet tank Short)
def vocal(d, f0, formants=((750, 90, 1.0), (1250, 120, 0.6), (2600, 200, 0.3)), breath=0.12, rough=0.02, tilt=0.55):
    """A wordless voice: harmonics of the pitch curve f0 (points spread over d seconds) shaped by vowel formants, with breath and jitter."""
    t = T(d); f = np.interp(t / d, np.linspace(0, 1, len(f0)), f0) * (1 + rough * (np.interp(t * 28, np.arange(int(d * 28) + 3), _rng.standard_normal(int(d * 28) + 3)))); ph = 2 * np.pi * np.cumsum(f) / SR; m = float(np.mean(f0)); x = np.zeros(len(t))
    for k in range(1, int(6000 / m) + 1): fk = k * m; x += sum(g / (1 + ((fk - F) / B) ** 2) for F, B, g in formants) * np.sin(k * ph) / k ** tilt
    n = sum(g * norm(band(noise(d), F - B, F + B)) for F, B, g in formants); return norm(norm(x) + breath * norm(n))
UH = ((600, 100, 1.0), (1100, 130, 0.5), (2400, 220, 0.2)); AH = ((780, 110, 1.0), (1280, 140, 0.7), (2700, 240, 0.35))
swell = lambda d, a, r: np.minimum(1, T(d) / a) * np.clip((d - T(d)) / r, 0, 1) ** 0.8
def yell(p):
    """A short shout. pitch = the voice's base pitch (150 deep man .. 320 high)."""
    d = p.get('dur', 0.5); f = p.get('pitch', 200); return norm(vocal(d, [f * 1.1, f * 1.75, f * 1.6, f * 1.05], AH, 0.18, 0.025) * swell(d, 0.03, d * 0.45))
def scream(p):
    d = p.get('dur', 0.9); f = p.get('pitch', 330); v = [f * (1.2 + 0.55 * np.sin(np.pi * u) + 0.05 * np.sin(2 * np.pi * 7 * u * d)) for u in np.linspace(0, 1, 60)]; return norm(vocal(d, v, AH, 0.25, 0.035, 0.45) * swell(d, 0.03, d * 0.4))
def gasp(p):
    d = p.get('dur', 0.32); t = T(d); return norm(band(noise(d), 700, 5200) * (t / d) ** 1.3 * np.clip((d - t) / 0.05, 0, 1) + 0.5 * band(noise(d), 1100, 1700) * (t / d) ** 2 * np.clip((d - t) / 0.05, 0, 1))
def sob(p):
    n = p.get('n', 3); gap = p.get('gap', 0.24); f = p.get('pitch', 270); out = np.zeros(int(SR * (n * gap + 0.4)))
    for k in range(n):
        d = 0.17 if k < n - 1 else 0.36; h = vocal(d, [f * 1.05, f * 1.35, f * (1.0 - 0.06 * k)], UH, 0.35, 0.05) * swell(d, 0.02, d * 0.6) * (1 - 0.12 * k); i = int(SR * k * gap); out[i:i + len(h)] += h[: len(out) - i]
    return norm(out)
def laugh(p):
    n = p.get('n', 5); gap = p.get('gap', 0.15); f = p.get('pitch', 190); out = np.zeros(int(SR * (n * gap + 0.2)))
    for k in range(n):
        d = 0.12; h = vocal(d, [f * 1.5, f * 1.3, f * 1.05], AH, 0.4, 0.03) * swell(d, 0.012, 0.07) * (1 - 0.1 * k); i = int(SR * k * gap); out[i:i + len(h)] += h; b = band(noise(0.04), 900, 4500) * 0.25; out[i:i + len(b)] += b
    return norm(out)
def cheer(p):
    """A few people yelling at once over a little crowd noise."""
    d = p.get('dur', 1.3); out = 0.35 * norm(crowd({'dur': d})); 
    for k in range(int(p.get('n', 5))): h = yell({'dur': 0.45 + 0.35 * _rng.random(), 'pitch': 140 + 170 * _rng.random()}) * (0.5 + 0.5 * _rng.random()); i = int(SR * _rng.random() * max(0.05, d - 0.85)); j = min(len(out), i + len(h)); out[i:j] += h[: j - i]
    return norm(out * fade(d, 0.02, 0.4))
def cough(p):
    out = np.zeros(int(SR * 0.62))
    for k, s0 in enumerate((0.0, 0.27)): d = 0.2; h = (vocal(d, [170, 150, 120], UH, 0.9, 0.08) + 0.8 * norm(band(noise(d), 400, 3500)) * np.exp(-T(d) / 0.05)) * swell(d, 0.008, 0.14); i = int(SR * s0); out[i:i + len(h)] += h
    return norm(out)
def turbine(p):
    """A jet engine: the whine climbs for `up` seconds, holds, and falls over `down` seconds, with the roar under it."""
    d = p.get('dur', 2.0); up = p.get('up', 0.6); dn = p.get('down', 0.4); t = T(d); k = np.clip(t / up, 0, 1) ** 1.6 * np.clip((d - t) / dn, 0, 1) ** 0.7; f = 260 + p.get('top', 1900) * k; ph = 2 * np.pi * np.cumsum(f) / SR
    wh = np.sin(ph) + 0.6 * np.sin(1.503 * ph) + 0.35 * np.sin(2.01 * ph + 0.6 * np.sin(2 * np.pi * 9 * t)); roar = norm(band(noise(d), 60, 700)) * wander(d, 18, 0.7, 1) + 0.6 * norm(band(noise(d), 700, 5000)) * wander(d, 30, 0.6, 1); return norm((0.16 * wh * (0.3 + 0.7 * k) + roar * k ** 1.5) * np.clip((d - t) / 0.05, 0, 1))
def backfire(p):
    d = p.get('dur', 0.35); t = T(d); f = p.get('pitch', 75); return norm(np.sin(2 * np.pi * f * t * (1 - 0.4 * t / d)) * np.exp(-t / 0.06) + 0.9 * norm(band(noise(d), 90, 1500)) * np.exp(-t / 0.05) + 0.35 * norm(band(noise(d), 1500, 6000)) * np.exp(-t / 0.018))
def slam(p):
    """Tons of steel landing on steel."""
    d = p.get('dur', 1.3); t = T(d); ring = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, a, q in ((187, 1, 0.3), (413, 0.8, 0.26), (731, 0.6, 0.2), (1187, 0.4, 0.14), (2230, 0.25, 0.07))); return norm(0.55 * norm(ring) + 0.9 * impact({'dur': d}) + 0.4 * norm(band(noise(d), 1500, 7000)) * np.exp(-t / 0.02))
def ratchet(p):
    n = p.get('n', 5); gap = p.get('gap', 0.065); out = np.zeros(int(SR * (n * gap + 0.25)))
    for k in range(n): t = T(0.16); h = (np.sin(2 * np.pi * 2350 * t) + 0.6 * np.sin(2 * np.pi * 3710 * t)) * np.exp(-t / 0.018) + norm(band(noise(0.16), 1500, 8000)) * np.exp(-t / 0.005); i = int(SR * k * gap); out[i:i + len(h)] += h * (0.7 + 0.3 * k / n)
    return norm(out)
def tracks(p):
    """A tank creeping: link clanks over a low diesel."""
    d = p.get('dur', 2.0); out = 0.55 * norm(engine({'dur': d}))[: int(SR * d)]; out = np.pad(out, (0, max(0, int(SR * d) - len(out)))); s0 = 0.0
    while s0 < d - 0.2: h = clank({})[: int(SR * 0.16)] * np.exp(-T(0.16) / 0.04) * (0.18 + 0.2 * _rng.random()); i = int(SR * s0); out[i:i + len(h)] += h; s0 += 0.115 + 0.02 * _rng.random()
    return norm(out * fade(d, 0.1, 0.35))
def hairdryer(p):
    d = p.get('dur', 2.0); t = T(d); k = np.clip(t / 0.18, 0, 1); f = 60 + 150 * k; ph = 2 * np.pi * np.cumsum(f) / SR; return norm((0.35 * sum(np.sin(q * ph) / q ** 0.7 for q in range(1, 9)) + 1.0 * norm(band(noise(d), 500, 5200))) * k * np.clip((d - t) / 0.12, 0, 1))
def paper(p):
    d = p.get('dur', 0.8); t = T(d); return norm((norm(grains(d, 90, 1500, 9000, 0.003, 1.2)) + 0.5 * norm(band(noise(d), 1800, 8000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) ** 3) * fade(d, 0.01, d * 0.4))
def rip(p): d = p.get('dur', 0.3); t = T(d); return norm(band(noise(d), 1200, 9000) * (0.4 + 0.6 * (np.sin(2 * np.pi * (60 + 160 * t / d) * t) > 0)) * np.minimum(1, t / 0.01) * np.clip((d - t) / 0.05, 0, 1))
def boing(p):
    d = p.get('dur', 0.8); t = T(d); f = p.get('pitch', 210) * (1 + 0.42 * np.exp(-t / 0.3) * np.sin(2 * np.pi * 12 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph)) * np.exp(-t / 0.24) * np.minimum(1, t / 0.003))
def snuffs(p):
    """Fires going out one after another: soft low puffs, each a little lower."""
    n = p.get('n', 7); gap = p.get('gap', 0.1); out = np.zeros(int(SR * (n * gap + 0.35)))
    for k in range(n): d = 0.26; t = T(d); h = norm(band(noise(d), 120, 1500)) * np.exp(-t / 0.06) * np.minimum(1, t / 0.008) + 0.7 * np.sin(2 * np.pi * (210 - 12 * k) * t * (1 - 0.7 * t / d)) * np.exp(-t / 0.05); i = int(SR * k * gap); out[i:i + len(h)] += h
    return norm(out)
def spit(p): d = 0.5; t = T(d); return norm(norm(band(noise(d), 900, 7000)) * np.minimum(1, t / 0.006) * np.exp(-t / 0.07) + 0.6 * splash({'dur': d}))
# ---- cars (22 Dec 2026, Empty Crossroads Short)
def glass(p):
    """Broken glass: a bright burst, then pieces ringing and settling."""
    d = p.get('dur', 0.9); x = 0.7 * band(noise(d), 3000, 12000) * np.exp(-T(d) / 0.04); n = len(x)
    for _ in range(int(p.get('n', 22))):
        i = int(_rng.random() ** 1.7 * n * 0.85); g = T(0.12); f = 2300 + 5200 * _rng.random(); h = (np.sin(2 * np.pi * f * g) + 0.5 * np.sin(2 * np.pi * f * 1.53 * g)) * np.exp(-g / 0.02) * (0.15 + 0.45 * _rng.random()); j = min(n, i + len(h)); x[i:j] += h[: j - i]
    return norm(x * fade(d, 0.001, 0.15))
def crash(p):
    """Two cars meet: a low hit, crumpling metal, then glass."""
    d = p.get('dur', 1.5); t = T(d); x = 0.9 * np.sin(2 * np.pi * (72 - 22 * t / d) * t) * np.exp(-t / 0.13) + 0.9 * norm(band(noise(d), 180, 3200)) * np.exp(-t / 0.11)
    for f, a in ((310, 0.35), (487, 0.3), (743, 0.25), (1190, 0.18)): x += a * np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 31 * t)) * np.exp(-t / 0.16)
    x += 0.5 * norm(grains(d, 34, 300, 4000, 0.006)) * np.exp(-t / 0.35); g = glass({'dur': d - 0.05, 'n': 30}); x[-len(g):] += 0.45 * g[: len(x)]
    return norm(x * fade(d, 0.001, 0.25))
def screech(p):
    d = p.get('dur', 0.6); t = T(d); f = 1050 - 260 * (t / d) ** 2 + 45 * np.interp(t * 60, np.arange(int(d * 60) + 3), _rng.standard_normal(int(d * 60) + 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.6 * np.sin(1.5 * ph) + 0.4 * np.sin(2.02 * ph) + 0.35 * norm(band(noise(d), 900, 4200))) * fade(d, 0.04, 0.12))
def car(p):
    """A small car at speed: motor and tyre hiss, swelling as it comes; `up` False lets it drive away."""
    d = p.get('dur', 1.5); t = T(d); f = p.get('pitch', 82) * (1 + 0.22 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR; m = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 9)) * (0.85 + 0.15 * np.sin(ph / 2)); u = t / d if p.get('up', True) else 1 - t / d
    return norm((norm(m) + 0.6 * norm(band(noise(d), 300, 2600))) * (0.3 + 0.7 * u ** 1.5) * fade(d, p.get('a', 0.03), p.get('r', 0.1)))
def honk(p):
    d = p.get('dur', 0.3); t = T(d); f = p.get('pitch', 415); return norm(sum(sum(np.sin(2 * np.pi * f * q * k * t) / k for k in range(1, 8)) for q in (1, 1.26)) * fade(d, 0.012, 0.05))
def sweep_broom(p):
    n = p.get('n', 3); gap = p.get('gap', 0.436); out = np.zeros(int(SR * (n * gap + 0.4)))
    for k in range(n): h = norm(band(noise(0.32), 1500, 7500)) * np.sin(np.pi * T(0.32) / 0.32) ** 1.4 + 0.4 * glass({'dur': 0.32, 'n': 6}); i = int(SR * k * gap); out[i:i + len(h)] += h
    return norm(out)
def hubcap_roll(p):
    """A thin steel plate rolling: a wobbling ring that ticks once a turn."""
    d = p.get('dur', 0.9); t = T(d); w = 0.6 + 0.4 * np.sin(2 * np.pi * (7 + 5 * t / d) * t); return norm((0.5 * np.sin(2 * np.pi * 1240 * t) + 0.35 * np.sin(2 * np.pi * 2090 * t) + 0.6 * norm(band(noise(d), 700, 3800))) * w * fade(d, 0.05, 0.25))
# ---- trucks, lake ice, glass and people's voices (22 Dec 2026, ice trucker Short)
def truckhorn(p):
    """A row of air horns: a rough major-sixth chord that jumps on and sags off."""
    d = p.get('dur', 1.2); t = T(d); w = 1 + 0.012 * np.exp(-t / 0.05) - 0.03 * np.clip((t - d + 0.18) / 0.18, 0, 1); x = 0
    for f, a in ((185, 1), (233, 0.9), (277, 0.8), (370, 0.5)):
        ph = 2 * np.pi * np.cumsum(f * w) / SR; x = x + a * sum(np.sin(k * ph + 0.3 * k) / k ** 0.75 for k in range(1, 13))
    return norm(np.tanh(norm(x) * 2.2) * np.minimum(1, t / 0.025) * np.clip((d - t) / 0.12, 0, 1) + 0.05 * band(noise(d), 1500, 7000) * fade(d, 0.02, 0.1))
def rumble(p):
    """A heavy truck rolling: low diesel pulse and tyre hum. rate = pulses a second."""
    d = p.get('dur', 4.0); t = T(d); r = p.get('rate', 17) * wander(d, 2, 0.97, 1.03); ph = 2 * np.pi * np.cumsum(r) / SR; pulse = np.clip(np.sin(ph), 0, 1) ** 2
    return norm((norm(band(noise(d), 60, 260)) * (0.35 + 0.65 * pulse) + 0.6 * np.sin(4 * ph) * pulse + 0.25 * norm(band(noise(d), 300, 1300)) * wander(d, 6, 0.5, 1)) * fade(d, p.get('a', 0.4), p.get('r', 0.5)))
def ice_groan(p):
    """Lake ice under load: a whale-like groan falling in pitch, with the pings that race through a frozen lake."""
    d = p.get('dur', 1.8); t = T(d); f = 58 + 95 * np.exp(-t / 0.5) + 7 * np.sin(2 * np.pi * 3.1 * t); ph = 2 * np.pi * np.cumsum(f) / SR; x = (np.sin(ph) + 0.6 * np.sin(2.01 * ph) + 0.35 * np.sin(3.02 * ph)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    for s0 in np.sort(_rng.random(p.get('n', 3))) * d * 0.7:
        i = int(s0 * SR); h = ice_ping({}) * (0.3 + 0.35 * _rng.random()); j = min(len(x), i + len(h)); x[i:j] += h[: j - i]
    return norm(x)
def ice_ping(p):
    d = p.get('dur', 0.5); t = T(d); f = 300 + 2900 * np.exp(-t / 0.05); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) * np.minimum(1, t / 0.002))
def tinkle(p):
    """Icicles or glass breaking: many short high rings."""
    d = p.get('dur', 0.8); x = 0.35 * np.pad(band(noise(0.05), 3000, 12000) * np.exp(-T(0.05) / 0.01), (0, int(SR * d)))[: int(SR * d)]
    for _ in range(p.get('n', 16)):
        i = int(_rng.random() ** 1.7 * d * 0.7 * SR); g = T(0.22); f = 2300 + 5200 * _rng.random(); h = (np.sin(2 * np.pi * f * g) + 0.5 * np.sin(2 * np.pi * 2.71 * f * g)) * np.exp(-g / 0.035) * (0.3 + 0.7 * _rng.random()); j = min(len(x), i + len(h)); x[i:j] += h[: j - i]
    return norm(x)
def wobble(p):
    d = p.get('dur', 0.7); t = T(d); f = p.get('pitch', 190) * (1 + 0.28 * np.sin(2 * np.pi * 13 * t) * np.exp(-t / 0.25)); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.exp(-t / 0.2) * np.minimum(1, t / 0.004))
def _voice(f, formants, breath=0.06):
    """A sung vowel: a buzzing voice at pitch curve f (Hz) through three mouth resonances."""
    n = len(f); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 26)) + breath * _rng.standard_normal(n); return norm(sum(a * norm(band(x, c * 0.86, c * 1.16)) for c, a in formants))
V_AH = ((760, 1.0), (1250, 0.6), (2700, 0.25)); V_OH = ((480, 1.0), (880, 0.55), (2500, 0.15)); V_EH = ((560, 1.0), (1750, 0.5), (2600, 0.25))
def shout(p):
    """One wordless yell (pitch about 230 man, 380 child)."""
    d = p.get('dur', 0.5); t = T(d); f0 = p.get('pitch', 230); f = f0 * (0.85 + 0.35 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 + 0.012 * np.sin(2 * np.pi * 7 * t)); return norm(_voice(f, V_AH) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.12, 0, 1))
def howl(p):
    d = p.get('dur', 0.9); t = T(d); f = p.get('pitch', 330) * (0.8 + 0.5 * np.minimum(1, t / 0.12) - 0.2 * t / d + 0.03 * np.sin(2 * np.pi * 8.5 * t)); return norm(np.tanh(_voice(f, V_AH, 0.15) * 1.8) * np.minimum(1, t / 0.04) * np.clip((d - t) / 0.2, 0, 1))
def weep(p):
    """Crying: a run of falling 'uh-huh-huh' sobs."""
    n = p.get('n', 4); gap = p.get('gap', 0.2); f0 = p.get('pitch', 290); out = np.zeros(int(SR * (n * gap + 0.3)))
    for k in range(n): t = T(gap * 0.82); f = f0 * (1.12 - 0.05 * k - 0.22 * t / t[-1]); h = _voice(f, V_EH if k % 2 else V_AH, 0.2) * np.sin(np.pi * t / t[-1]) ** 0.7 * (1 - 0.1 * k); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def chuckle(p):
    n = p.get('n', 5); gap = p.get('gap', 0.15); f0 = p.get('pitch', 210); out = np.zeros(int(SR * (n * gap + 0.2)))
    for k in range(n): t = T(gap * 0.7); f = f0 * (1.25 - 0.05 * k - 0.15 * t / t[-1]); h = _voice(f, V_AH, 0.25) * np.sin(np.pi * t / t[-1]) ** 0.6; i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def slurp(p):
    d = p.get('dur', 0.5); t = T(d); c = 900 + 1700 * t / d; x = noise(d); y = sum(np.where((t >= a) & (t < a + d / 6), band(x, 700 + 280 * i, 1300 + 380 * i), 0) for i, a in enumerate(np.arange(6) * d / 6)); return norm(y * (0.55 + 0.45 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * t / d) + 0 * c)
WIDE = ('bees', 'crickets', 'propplane', 'fishrain', 'mower', 'rain', 'thunder', 'rumble', 'ice_groan', 'turbine', 'cheer', 'jet', 'lava', 'fire', 'sea', 'wave', 'water_rush', 'wind', 'crowd', 'engine', 'rocks', 'timber', 'grind')   # mixed wide: a second take fills the sides

def phone(p):
    """An old telephone bell: two gongs hit 22 times a second by one clapper."""
    d = p.get('dur', 0.8); t = T(d); f = p.get('pitch', 1380); out = np.zeros(len(t))
    for k in range(int(d * 22)):
        j = int(k * SR / 22); u = t[: len(t) - j]; q = f * (1 if k % 2 else 1.19); out[j:] += (np.sin(2 * np.pi * q * u) + 0.45 * np.sin(2 * np.pi * q * 2.41 * u)) * np.exp(-u / 0.09)
    return norm(out * np.clip((d - t) / 0.06, 0, 1))
def sprinkler(p):
    """A farm sprinkler: the rocker arm ticks (`rate` a second) over a pulsing hiss of water."""
    d = p.get('dur', 2.0); t = T(d); r = p.get('rate', 7.0); ph = (t * r) % 1.0
    hiss = norm(band(noise(d), 1800, 9000)) * (0.45 + 0.55 * np.exp(-ph * 3.0)); tick_ = norm(band(noise(d), 2200, 5200)) * np.exp(-ph / r / 0.006)
    ring = np.sin(2 * np.pi * 2650 * t) * np.exp(-ph / r / 0.012)
    return norm((0.5 * hiss + 0.9 * tick_ + 0.35 * ring) * np.minimum(1, t / p.get('a', 0.05)) * np.minimum(1, (d - t) / p.get('r', 0.25)))
def siren(p):
    """A police wail: one tone that climbs and falls."""
    d = p.get('dur', 1.6); t = T(d); r = p.get('rate', 1.1); f = p.get('pitch', 760) * (1 + 0.38 * np.sin(2 * np.pi * r * t - np.pi / 2)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)) * fade(d, p.get('a', 0.08), p.get('r', 0.3)))
def dialtone(p):
    """A dead telephone line: short beeps."""
    d = p.get('dur', 1.2); t = T(d); g = p.get('gap', 0.3); return norm((np.sin(2 * np.pi * 425 * t) + 0.3 * np.sin(2 * np.pi * 850 * t)) * ((t % g) < g * 0.55) * fade(d, 0.005, 0.02))
# ---- a quiet village (23 Dec 2026, Clasped graves)
def birds(p):
    d = p.get('dur', 3.0); g = np.random.default_rng(p.get('seed', 4)); x = np.zeros(int(SR * d)); at = 0.05
    while at < d - 0.4:
        f0 = 2600 + 1900 * g.random(); m = g.integers(2, 6); a = 0.35 + 0.65 * g.random()
        for q in range(m):
            t = T(0.055 + 0.05 * g.random()); f = f0 * (1 + 0.16 * np.sin(np.pi * t / t[-1] * (1 + q % 2)) + 0.05 * q); c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(np.sin(np.pi * t / t[-1]), 0, 1) ** 1.5 * a; i = int((at + q * 0.1) * SR); j = min(len(x), i + len(c)); x[i:j] += c[: j - i]
        at += 0.35 + 0.75 * g.random()
    return norm(x) * fade(d, 0.3, 0.5)
def snow_steps(p):
    n = int(p.get('n', 4)); gap = p.get('gap', 0.5); x = np.zeros(int(SR * (n * gap + 0.4)))
    for q in range(n):
        d = 0.26; c = grains(d, 420, 900, 6500, 0.0025, 1.2) * np.clip(np.sin(np.pi * T(d) / d), 0, 1) ** 0.7 + 0.5 * band(noise(d), 90, 320) * np.exp(-T(d) / 0.05); i = int(q * gap * SR); x[i:i + len(c)] += norm(c) * (0.85 + 0.15 * (q % 2))
    return norm(x)
def rustle(p): d = p.get('dur', 2.0); return norm(band(noise(d), 1400, 7000) * wander(d, 5, 0.1, 1.0) ** 1.6 + 0.35 * grains(d, 60, 2000, 8000, 0.003)) * fade(d, 0.4, 0.6)
def church_bell(p):
    d = p.get('dur', 2.8); f = p.get('pitch', 392); t = T(d); return norm(sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t / tau) for k, a, tau in [(0.5, 0.5, 1.9), (1, 1, 1.3), (1.19, 0.7, 1.0), (1.5, 0.45, 0.8), (2, 0.8, 0.7), (2.61, 0.35, 0.4), (3.0, 0.3, 0.35), (4.1, 0.2, 0.2)]) * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.4, 0, 1))
def whisper(p):
    d = p.get('dur', 1.4); t = T(d); syl = np.clip(np.sin(2 * np.pi * 5.6 * t + 1.3 * np.sin(2 * np.pi * 1.1 * t)), 0, 1) ** 0.7; return norm((band(noise(d), 900, 2600) * wander(d, 9, 0.2, 1) + 0.8 * band(noise(d), 3500, 8000) * wander(d, 8, 0, 1) ** 2) * syl) * fade(d, 0.08, 0.15)
def clock(p):
    d = p.get('dur', 4.0); x = np.zeros(int(SR * d))
    for q in range(int(d / 0.5)):
        t = T(0.09); c = (np.sin(2 * np.pi * (1500 if q % 2 else 1900) * t) + 0.6 * np.sin(2 * np.pi * 3400 * t)) * np.exp(-t / 0.011) + 0.6 * np.sin(2 * np.pi * 260 * t) * np.exp(-t / 0.02); i = int(q * 0.5 * SR); j = min(len(x), i + len(c)); x[i:j] += c[: j - i]
    return norm(x)
def stone_doors(p): d = p.get('dur', 1.0); return norm(band(noise(d), 45, 420) * wander(d, 14, 0.4, 1) + 0.3 * grains(d, 160, 500, 2600, 0.004)) * fade(d, 0.12, 0.2)
def key_drop(p):
    x = np.zeros(int(SR * 1.3))
    for at, a, f in [(0, 1, 2350), (0.17, 0.55, 2620), (0.29, 0.34, 2480), (0.38, 0.2, 2700), (0.45, 0.12, 2550)]:
        t = T(0.7); c = sum(b * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.16 / k)) for k, b in [(1, 1), (1.52, 0.7), (2.3, 0.5), (3.4, 0.35)]) + 0.8 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03); i = int(at * SR); j = min(len(x), i + len(c)); x[i:j] += a * c[: j - i]
    return norm(x)
def earth(p): d = p.get('dur', 0.6); t = T(d); return norm(np.sin(2 * np.pi * (95 - 30 * t / d) * t) * np.exp(-t / 0.06) + 0.9 * grains(d, 240, 200, 2400, 0.005) * np.exp(-t / 0.2))
# ---- a house at night (milk packet, 24 Dec 2026)
def plastic(p): d = p.get('dur', 0.22); t = T(d); return norm(grains(d, 520, 2200, 9500, 0.002) * np.exp(-t / 0.09))
def seal(p): d = 0.4; t = T(d); return norm(band(noise(d), 180, 1100) * np.sin(np.pi * np.clip(t / 0.22, 0, 1)) ** 2 * 0.7 + np.sin(2 * np.pi * (130 - 90 * t / d) * t) * np.exp(-np.maximum(0, t - 0.12) / 0.05) * (t > 0.12))
def hum(p):
    d = p.get('dur', 2.0); t = T(d); x = np.sin(2 * np.pi * 100 * t) + 0.55 * np.sin(2 * np.pi * 150 * t) + 0.25 * np.sin(2 * np.pi * 300 * t) + 0.6 * norm(band(noise(d), 60, 420)); return norm(x * np.minimum(1, t / 0.15) * np.clip((d - t) / 0.012, 0, 1))      # it stops dead
def tube(p):
    d = p.get('dur', 0.9); t = T(d); x = band(np.sign(np.sin(2 * np.pi * 100 * t)), 300, 5000) * (0.25 + 0.75 * (t > 0.34))
    for at in (0.0, 0.13, 0.22, 0.34): x += 3.0 * band(noise(d), 2500, 9000) * np.exp(-np.maximum(0, t - at) / 0.006) * (t >= at)
    return norm(x * np.clip((d - t) / 0.3, 0, 1))
def fan(p):
    d = p.get('dur', 4.0); t = T(d); return norm(band(noise(d), 120, 800) * (0.25 + 0.75 * np.sin(np.pi * 1.4 * t) ** 6) * fade(d, 0.6, 0.6))
def breath(p):
    d = p.get('dur', 1.1); t = T(d); e = np.sin(np.pi * np.clip(t / (d * 0.62), 0, 1)) ** 2 + 0.6 * np.sin(np.pi * np.clip((t - d * 0.66) / (d * 0.34), 0, 1)) ** 2; return norm(band(noise(d), 500, 2400) * e + 0.5 * grains(d, 45, 900, 4000, 0.003) * e)
def dog(p):
    d = 0.75; x = np.zeros(int(SR * d))
    for at, f in ((0.0, (470, 380)), (0.27, (430, 340))):
        v = vocal(0.16, f, ((650, 160, 1.0), (1150, 220, 0.8), (2400, 300, 0.3)), 0.55, 0.12); i = int(at * SR); j = min(len(x), i + len(v)); x[i:j] += v[: j - i]
    return norm(band(x, 250, 2200))
# ---- cherry helicopter (26 Dec 2026)
def _keys(p, d, k='vol'):
    v = p.get(k); t = T(d)
    return np.interp(t, [a for a, _ in v], [b for _, b in v]) if v else np.ones(len(t))
def heli(p):
    """A small piston helicopter: two-blade chop over an engine drone. rate = chops a second, vol = [[s, 0..1]] (distance), spin = [[s, 0..1]] (rotor speed)."""
    d = p.get('dur', 3.0); t = T(d); sp = _keys(p, d, 'spin'); ph = 2 * np.pi * np.cumsum(p.get('rate', 12.5) * sp) / SR
    chop = np.clip(np.sin(ph), 0, 1) ** 5; low = norm(band(noise(d), 45, 210)); mid = norm(band(noise(d), 250, 1500))
    blade = low * (0.18 + 1.0 * chop) + 0.42 * mid * (0.12 + chop); e = 2 * np.pi * np.cumsum(88 * (0.35 + 0.65 * sp)) / SR; motor = sum(np.sin(k * e + 0.3 * np.sin(ph)) / k ** 1.1 for k in range(1, 8))
    return norm(1.0 * norm(blade) + 0.17 * norm(motor)) * _keys(p, d) * (0.25 + 0.75 * sp) * fade(d, 0.05, 0.15)
def rain(p):
    d = p.get('dur', 3.0); return norm((norm(band(noise(d), 900, 9000)) * wander(d, 5, 0.8, 1) + 0.5 * norm(grains(d, 70, 1200, 7000, 0.003))) * fade(d, p.get('a', 0.4), p.get('r', 0.5)))
def thunder(p):
    d = p.get('dur', 2.6); t = T(d); crack = band(noise(d), 500, 7000) * np.exp(-t / 0.07) + 0.6 * band(noise(d), 300, 4000) * np.exp(-np.maximum(0, t - 0.13) / 0.09) * (t > 0.13); roll = norm(band(noise(d), 30, 190)) * wander(d, 5, 0.25, 1) * np.minimum(1, t / 0.05) * np.exp(-t / 0.9)
    return norm(0.8 * norm(crack) + 1.0 * norm(roll)) * np.clip((d - t) / 0.4, 0, 1)
def dogshake(p):
    """Wet fur and ears flapping, with drops flung off."""
    d = p.get('dur', 0.95); t = T(d); f = 15 + 5 * np.sin(np.pi * t / d); fl = np.clip(np.sin(2 * np.pi * np.cumsum(f) / SR), 0, 1) ** 2.2
    return norm((norm(band(noise(d), 180, 1300)) * fl + 0.45 * norm(band(noise(d), 1500, 7000)) * fl + 0.25 * norm(grains(d, 40, 1500, 6000, 0.004))) * np.sin(np.pi * t / d) ** 0.5)
def beep(p):
    n = p.get('n', 3); gap = p.get('gap', 0.42); f = p.get('pitch', 1180); out = np.zeros(int(SR * (n * gap + 0.05)))
    for k in range(n): d = 0.13; t = T(d); h = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * fade(d, 0.004, 0.02); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def glug(p):
    n = p.get('n', 4); gap = p.get('gap', 0.12); out = np.zeros(int(SR * (n * gap + 0.25)))
    for k in range(n): t = T(0.13); f = 210 + 40 * (k % 2) + 520 * (t / 0.13) ** 2; h = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045) * np.minimum(1, t / 0.006) + 0.12 * band(noise(0.13), 400, 2500) * np.exp(-t / 0.05); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
# ---- elephants, bees, night (26 Dec 2026, Elephant fence)
def _vol(p, d):
    """A loudness curve over the cue: vol = [[seconds, 0..1], ...]."""
    v = p.get('vol'); return np.ones(len(T(d))) if not v else np.interp(T(d), [q[0] for q in v], [q[1] for q in v])
def elesteps(p):
    """Heavy soft footfalls: hits = [[seconds, loudness 0..1], ...]. A deep pad, a knock small speakers can play, and a crunch of dry soil."""
    d = p.get('dur', 2.0); out = np.zeros(int(SR * (d + 0.6)))
    for t0, a in p.get('hits', [[0, 1]]):
        t = T(0.5); f = 58 + 8 * _rng.random(); h = np.sin(2 * np.pi * f * t * (1 - 0.25 * t)) * np.exp(-t / 0.13) + 0.95 * np.sin(2 * np.pi * (3.6 * f) * t * (1 - 0.6 * t)) * np.exp(-t / 0.06) + 1.0 * norm(band(noise(0.5), 180, 1300)) * np.exp(-t / 0.055) + 0.2 * norm(band(noise(0.5), 1500, 5000)) * np.exp(-((t - 0.05) / 0.05) ** 2)
        i = int(max(0, t0) * SR); j = min(len(out), i + len(h)); out[i:j] += h[: j - i] * a * (0.85 + 0.3 * _rng.random())
    return norm(out)
def bees(p):
    """A cloud of bees: many small buzzes, each drifting in pitch and loudness; vol = how near / how many; angry 0..1 raises and roughens it."""
    d = p.get('dur', 3.0); t = T(d); n = p.get('n', 26); ang = p.get('angry', 0.5); x = np.zeros(len(t))
    for k in range(n):
        f = (195 + 75 * _rng.random()) * (1 + 0.22 * ang) * (1 + 0.05 * (wander(d, 5, -1, 1)) + 0.012 * np.sin(2 * np.pi * (6 + 9 * _rng.random()) * t)); ph = np.cumsum(f) / SR + _rng.random(); saw = 2 * (ph % 1) - 1
        x += saw * wander(d, 4 + 5 * ang, 0.15, 1.0) ** 1.5
    return norm(band(x, 170, 3200) * (1 + 0.25 * ang * np.sin(2 * np.pi * 31 * t))) * _vol(p, d) * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.15, 0, 1)
def trumpet(p):
    """An elephant's trumpet: a brassy, tearing call that jumps up, holds and falls."""
    d = p.get('dur', 1.2); t = T(d); u = t / d; f0 = p.get('pitch', 430); f = f0 * (0.72 + 0.55 * np.clip(u / 0.16, 0, 1) ** 0.6 - 0.45 * np.clip((u - 0.62) / 0.38, 0, 1) ** 1.4) * (1 + 0.012 * np.sin(2 * np.pi * 27 * t) + 0.02 * wander(d, 22, -1, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph + 0.3 * k) / k ** 0.55 for k in range(1, 13)); x = np.tanh(1.6 * norm(x) * (1 + 0.35 * np.sin(2 * np.pi * 63 * t) * np.clip(u * 3, 0, 1)))
    return norm((x + 0.28 * norm(band(noise(d), 700, 5200)) * wander(d, 40, 0.4, 1)) * np.minimum(1, t / 0.035) * np.clip((1 - u) / 0.28, 0, 1) ** 0.8)
def elerumble(p):
    """The low growl elephants talk in, with enough overtones to be heard on a phone."""
    d = p.get('dur', 1.6); t = T(d); f = p.get('pitch', 31) * (1 + 0.10 * np.sin(np.pi * t / d) + 0.03 * wander(d, 6, -1, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) * np.exp(-((k - 5) / 5.0) ** 2) for k in range(1, 16)); return norm((x + 0.5 * norm(band(noise(d), 60, 420)) * (0.5 + 0.5 * np.sin(ph))) * fade(d, 0.18, 0.5))
def earclap(p): t = T(0.22); return norm(band(noise(0.22), 180, 2600) * np.exp(-t / 0.028) + 0.7 * np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.04))
def steelgroan(p):
    """Steel under a great load: a slow bending moan with ticks of metal."""
    d = p.get('dur', 1.2); t = T(d); f = 118 + 60 * (t / d) ** 2 + 5 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(r * ph) * a for r, a in [(1, 1), (2.76, 0.6), (5.4, 0.35), (8.9, 0.2)]); return norm((x * wander(d, 18, 0.35, 1) + 0.5 * norm(grains(d, 16, 1500, 7000, 0.006))) * fade(d, 0.12, 0.12))
def crickets(p):
    """Night: a few crickets, each with its own pitch and rhythm."""
    d = p.get('dur', 5.0); t = T(d); x = np.zeros(len(t))
    for k in range(5):
        f = 3900 + 700 * _rng.random(); r = 1.6 + 1.1 * _rng.random(); q = (t * r + _rng.random()) % 1; x += np.sin(2 * np.pi * f * t) * (q < 0.45) * np.clip(np.sin(2 * np.pi * 31 * t), 0, 1) ** 2 * (0.4 + 0.6 * _rng.random())
    return norm(band(x, 2500, 7000)) * _vol(p, d) * fade(d, 0.4, 0.4)

# ---- farm and body sounds, added by Cow magnets (26 Dec 2026)
def moo(p):
    """A cow: a nasal 'mmm' that opens into a long 'ooo' and falls. pitch about 150 (big cow, 95 = groan), strain 0..1 = a groan of pain, `open` = seconds until the mouth opens."""
    d = p.get('dur', 1.2); t = T(d); u = t / d; st = p.get('strain', 0.0); f0 = p.get('pitch', 150); op = np.clip(t / p.get('open', 0.28 * d), 0, 1)
    f = f0 * (0.86 + 0.3 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 0.8 - 0.16 * u + (0.012 + 0.03 * st) * np.sin(2 * np.pi * (5.5 + 2 * st) * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; buzz = sum(np.sin(k * ph + 0.3 * k) / k ** 0.75 for k in range(1, 30) if k * f0 < 6000) * (1 + (0.12 + 0.55 * st) * np.sin(ph / 2)) + (0.12 + 0.2 * st) * _rng.standard_normal(len(t))
    hum_ = norm(band(buzz, 90, 330)); ooo = norm(norm(band(buzz, 330, 560)) + 0.6 * norm(band(buzz, 700, 1050)) + 0.28 * norm(band(buzz, 2000, 2900)))
    return norm(np.tanh(1.5 * (hum_ * (1 - 0.65 * op) + ooo * op)) * np.minimum(1, t / 0.05) * np.clip((d - t) / min(0.28, d * 0.35), 0, 1))
def heartbeat(p):
    """lub-dub from inside the chest: rate = beats a second, t0 = film time of the cue (so it beats with the picture), vol = [[s, 0..1]]. Has mid thump and skin noise, so a phone speaker plays it."""
    d = p.get('dur', 3.0); r = p.get('rate', 1.55); t0 = p.get('t0', 0.0); n = int(SR * d); out = np.zeros(n + SR); k = int(np.ceil(t0 * r - 1e-6))
    while k / r - t0 < d:
        for dt, f, a in ((0.0, 58, 1.0), (0.24 / r, 74, 0.72)):
            i = int((k / r - t0 + dt) * SR); g = T(0.26); q = f * (1 + 1.1 * np.exp(-g / 0.02)); ph = 2 * np.pi * np.cumsum(q) / SR
            h = 0.75 * np.tanh(2.6 * np.sin(ph) * np.exp(-g / 0.065)) + 1.1 * np.sin(2 * np.pi * (3.1 * f + 60 * np.exp(-g / 0.03)) * g) * np.exp(-g / 0.05) + 0.5 * np.sin(2 * np.pi * 5.3 * f * g) * np.exp(-g / 0.03) + 0.5 * norm(band(noise(0.26), 200, 1100)) * np.exp(-g / 0.024)
            if i >= 0 and i < n: out[i:i + len(h)] += h * a * np.minimum(1, g / 0.004)
        k += 1
    return norm(out[:n]) * _keys(p, d) * fade(d, 0.02, 0.12)
def squeeze(p):
    """A stomach wall tightening round you: a wet, rubbery creak that rises, then lets go."""
    d = p.get('dur', 0.8); t = T(d); u = t / d; f = p.get('pitch', 85) * (1 + 0.9 * u) * (1 + 0.05 * np.sin(2 * np.pi * 11 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    rub = band(np.sign(np.sin(ph)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)), 150, 1300); wet = band(noise(d), 200, 1700) * (0.4 + 0.6 * np.clip(np.sin(2 * np.pi * (9 + 9 * u) * t), 0, 1) ** 2)
    return norm((0.8 * norm(rub) + 0.9 * norm(wet) + 0.5 * np.sin(0.5 * ph)) * np.sin(np.pi * u ** 0.75) ** 1.1)
def twang(p):
    """A tight fence wire snapping: a plucked steel string whose pitch drops as it goes slack."""
    d = p.get('dur', 0.8); t = T(d); f = p.get('pitch', 330) * (0.55 + 0.45 * np.exp(-t / 0.16)) * (1 + 0.012 * np.sin(2 * np.pi * 17 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(sum(np.sin(k * np.sqrt(1 + 0.004 * k * k) * ph) * np.exp(-t / (0.34 / k ** 0.6)) / k ** 0.6 for k in range(1, 14)) + 0.9 * norm(band(noise(d), 2500, 9000)) * np.exp(-t / 0.012))
def squirt(p):
    """A thin jet of milk: a sharp hiss with a wet pulse."""
    d = p.get('dur', 0.4); t = T(d); return norm((norm(band(noise(d), 1700, 7500)) * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t)) + 0.35 * norm(band(noise(d), 350, 1300))) * np.minimum(1, t / 0.012) * np.clip((d - t) / 0.09, 0, 1) * (1 - 0.35 * t / d))
def pail(p):
    """Milk filling a tin pail: a hiss whose ring climbs in pitch as the pail fills."""
    d = p.get('dur', 0.8); t = T(d); u = t / d; x = noise(d); n = 6; ring = sum(np.where((u >= i / n) & (u < (i + 1) / n), band(x, (420 + 240 * i) * 0.93, (420 + 240 * i) * 1.07), 0) for i in range(n))
    return norm((0.75 * norm(band(noise(d), 900, 6500)) + 0.9 * norm(ring)) * (0.85 + 0.15 * np.sin(2 * np.pi * 13 * t)) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.12, 0, 1))
def mower(p):
    """A tractor mower: steady diesel, whining blades and a clattering reel. vol = [[s, 0..1]] by distance, load = [[s, 0..1]] when it bites into something."""
    d = p.get('dur', 4.0); t = T(d); ld = _keys(p, d, 'load') if p.get('load') else np.zeros(len(t)); f = 27 * (1 - 0.16 * ld); ph = 2 * np.pi * np.cumsum(f) / SR; pulse_ = np.clip(np.sin(ph), 0, 1) ** 4
    die = norm(band(noise(d), 70, 420)) * (0.2 + pulse_) + 0.8 * sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 9)) / 2.2
    bl = 2 * np.pi * np.cumsum(310 * (1 - 0.13 * ld)) / SR; blade = sum(np.sin(k * bl + np.sin(ph)) / k for k in range(1, 7)) * (0.7 + 0.3 * np.sin(2 * np.pi * 8.5 * t)); reel = norm(band(noise(d), 1300, 5200)) * np.clip(np.sin(2 * np.pi * 8.5 * t), 0, 1) ** 6
    return norm(0.8 * norm(band(die, 95, 900)) + 0.42 * norm(blade) + 0.45 * reel + 0.7 * ld * norm(band(noise(d), 500, 4200)) * (0.5 + 0.5 * pulse_)) * _keys(p, d) * fade(d, 0.04, 0.2)
def clang(p):
    """Steel hitting a strong magnet: a hard clack, a bright uneven ring, and a short buzz as it settles."""
    d = p.get('dur', 1.5); t = T(d); f = p.get('pitch', 640); x = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / tau) for r, a, tau in ((1, 0.9, 0.42), (1.007, 0.6, 0.4), (2.32, 0.8, 0.3), (3.87, 0.6, 0.2), (5.41, 0.42, 0.13), (7.9, 0.3, 0.07)))
    x += 1.3 * norm(band(noise(d), 1500, 9000)) * np.exp(-t / 0.012) + 0.9 * np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.05); s0 = np.maximum(0, t - 0.06); x += 0.3 * np.sin(2 * np.pi * f * 2.32 * t) * (t > 0.06) * np.clip(np.sin(2 * np.pi * (34 + 60 * s0) * s0), 0, 1) ** 4 * np.exp(-s0 / 0.12)
    return norm(x * np.clip((d - t) / 0.2, 0, 1))
def chew(p):
    """A cow chewing hay: `rate` slow wet crunches a second."""
    d = p.get('dur', 1.0); r = p.get('rate', 2.6); t = T(d); q = (t * r) % 1.0; g = np.sin(np.pi * np.clip(q / 0.7, 0, 1)) ** 1.5
    return norm((norm(grains(d, 170, 900, 6500, 0.004)) + 0.45 * norm(band(noise(d), 250, 1500))) * g * fade(d, 0.02, 0.08))
def cowbell(p):
    """A small brass bell on a strap: n dull 'tonk's, gap apart."""
    n = p.get('n', 2); gap = p.get('gap', 0.2); f = p.get('pitch', 780); out = np.zeros(int(SR * (n * gap + 0.7)))
    for k in range(n): t = T(0.6); h = sum(a * np.sin(2 * np.pi * f * m * (1 + 0.01 * (k % 2)) * t) * np.exp(-t / tau) for m, a, tau in ((1, 1, 0.13), (1.51, 0.7, 0.09), (2.68, 0.45, 0.06), (4.1, 0.3, 0.03))) * (1 - 0.18 * (k % 3)); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
# ---- fish plane (26 Dec 2026)
def propplane(p):
    """A small propeller plane: a buzzing two-blade drone with exhaust bark and rushing air, strong enough above 300 Hz for a phone speaker. vol = [[s, 0..1]] (distance), rpm = [[s, 1 = cruise]], air = the share of wind."""
    d = p.get('dur', 3.0); t = T(d); r = _keys(p, d, 'rpm') * wander(d, 3, 0.985, 1.015); ph = 2 * np.pi * np.cumsum(78 * r) / SR
    tone = sum(np.sin(k * ph + 1.7 * k * k) / k ** 0.62 for k in range(1, 20)); beat = 0.72 + 0.28 * np.sin(ph / 2) ; bark = norm(band(noise(d), 260, 1900)) * np.clip(np.sin(ph), 0, 1) ** 3
    air = norm(band(noise(d), 500, 4200)) * wander(d, 6, 0.7, 1.0); return norm((0.85 * norm(tone * beat) + 0.75 * norm(bark) + p.get('air', 0.35) * air) * _keys(p, d) * np.clip(r, 0, 1) ** 0.7 * fade(d, 0.05, 0.12))
def _rasp(f, formants, rough=0.35):
    n = len(f); g = f * (1 + rough * 0.12 * np.interp(np.arange(n) / SR * 60, np.arange(int(n / SR * 60) + 3), _rng.standard_normal(int(n / SR * 60) + 3))); return np.tanh(_voice(g, formants, 0.5) * 2.2)
def bray(p):
    """A mule: hee (a squeal on the in-breath), haw (a deep rasp on the out-breath), n times."""
    n = p.get('n', 2); one = 0.62; out = np.zeros(int(SR * (one * n + 0.1)))
    for k in range(n):
        d = 0.24; t = T(d); hee = _rasp(620 + 520 * (t / d) ** 0.6, ((900, 1.0), (1900, 0.8), (3100, 0.4)), 0.5) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.06, 0, 1); d2 = 0.36; u = T(d2); haw = _rasp(300 - 110 * u / d2, ((620, 1.0), (1080, 0.7), (2300, 0.25)), 0.6) * np.minimum(1, u / 0.03) * np.clip((d2 - u) / 0.16, 0, 1)
        i = int(k * one * SR); out[i:i + len(hee)] += 0.8 * hee; i += int(0.25 * SR); out[i:i + len(haw)] += haw * (1 - 0.15 * k)
    return norm(out)
def bigyawn(p):
    """A huge lazy animal yawn that opens, sags and ends in a sigh."""
    d = p.get('dur', 1.1); t = T(d); u = t / d; f = p.get('pitch', 210) * (0.8 + 0.75 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 1.3 - 0.35 * u); v = _rasp(f, ((540, 1.0), (950, 0.7), (2200, 0.3)), 0.12); return norm((v * np.clip(1.15 - u, 0, 1) + 0.35 * norm(band(noise(d), 300, 2600)) * u) * np.minimum(1, t / 0.12) * np.clip((d - t) / 0.3, 0, 1))
def fishflap(p):
    """A small wet fish wriggling: quick slaps."""
    n = p.get('n', 5); gap = p.get('gap', 0.062); out = np.zeros(int(SR * (n * gap + 0.1)))
    for k in range(n): t = T(0.06); h = band(noise(0.06), 700, 5200) * np.exp(-t / 0.011) + 0.5 * np.sin(2 * np.pi * (420 + 160 * (k % 2)) * t) * np.exp(-t / 0.014); i = int((k * gap + 0.008 * _rng.random()) * SR); out[i:i + len(h)] += h * (0.7 + 0.3 * _rng.random())
    return norm(out)
def fishrain(p):
    """Hundreds of small fish landing in a lake: many little plips over a fizz of spray. vol = [[s, 0..1]]."""
    d = p.get('dur', 3.0); n = int(SR * d); out = np.zeros(n); v = _keys(p, d)
    for _ in range(int(p.get('rate', 90) * d)):
        a = _rng.random() * d * 0.97; t = T(0.07); f = 700 + 1900 * _rng.random(); h = np.sin(2 * np.pi * (f * t + 0.5 * f * 9 * t * t)) * np.exp(-t / (0.008 + 0.014 * _rng.random())) * (0.3 + 0.7 * _rng.random()); i = int(a * SR); j = min(n, i + len(h)); out[i:j] += h[: j - i] * v[min(n - 1, i)]
    return norm(norm(out) + 0.55 * norm(band(noise(d), 900, 7000) * v)) * fade(d, 0.05, 0.12)
def slidewhistle(p):
    """A soft falling whistle for something small dropping a long way."""
    d = p.get('dur', 2.0); t = T(d); f = p.get('from_hz', 1500) + (p.get('to_hz', 520) - p.get('from_hz', 1500)) * (t / d) ** 1.4 + 14 * np.sin(2 * np.pi * 6 * t); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.05 * band(noise(d), 900, 3000)) * np.minimum(1, t / 0.15) * np.clip((d - t) / 0.05, 0, 1))
# ---- buried underwear (26 Dec 2026)
def caw(p):
    """A crow: `n` rough falling calls, gap apart; pitch ~ 560."""
    n = p.get('n', 1); gap = p.get('gap', 0.3); f0 = p.get('pitch', 560); L = p.get('len', 0.27); out = np.zeros(int(SR * (n * gap + L + 0.1)))
    for k in range(n):
        t = T(L); u = t / L; f = f0 * (0.86 + 0.32 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) - 0.1 * u) * (1 + 0.02 * wander(L, 40, -1, 1)); ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1
        h = (band(saw, 900, 2600) * 1.3 + 0.6 * band(saw, 2600, 5200) + 0.4 * band(noise(L), 1100, 4200)) * (0.62 + 0.38 * np.sign(np.sin(2 * np.pi * 88 * t))) * np.minimum(1, t / 0.018) * np.clip((L - t) / 0.07, 0, 1)
        i = int(k * gap * SR); out[i:i + len(h)] += h * (1 - 0.12 * (k % 2))
    return norm(out)
def wingbeat(p):
    """Big feathered wings: `rate` soft beats a second; vol = how near."""
    d = p.get('dur', 1.0); r = p.get('rate', 5.2); t = T(d); q = (t * r + p.get('phase', 0)) % 1.0; g = np.exp(-((q - 0.3) / 0.13) ** 2) + 0.35 * np.exp(-((q - 0.78) / 0.1) ** 2)
    return norm((norm(band(noise(d), 160, 1500)) + 0.4 * norm(band(noise(d), 2000, 6000))) * g) * _vol(p, d) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.08, 0, 1)
def munch(p):
    """A crowd of tiny mouths: wet little bites and squeaks that swell; vol, rate (bites a second)."""
    d = p.get('dur', 2.0); n = int(d * p.get('rate', 90)); out = np.zeros(int(SR * (d + 0.2)))
    for k in range(n):
        L = 0.035 + 0.04 * _rng.random(); t = T(L); f = 420 + 1500 * _rng.random() ** 1.5; h = np.sin(2 * np.pi * (f * t + 0.5 * f * 0.9 * t * t / L)) * np.exp(-t / (L * 0.35)) * 0.6 + norm(band(noise(L), 700 + 900 * _rng.random(), 3800)) * np.exp(-((t - L * 0.3) / (L * 0.22)) ** 2) * (0.5 + 0.5 * _rng.random())
        i = int(_rng.random() * d * SR); out[i:i + len(h)] += h * (0.35 + 0.65 * _rng.random())
    x = norm(out[:len(T(d))]); return np.tanh(2.2 * x) * _vol(p, d) * np.clip((d - T(d)) / 0.05, 0, 1)
def rooster(p):
    """A far cock-a-doodle-doo."""
    d = 1.15; t = T(d); f = np.interp(t, [0, 0.12, 0.17, 0.3, 0.36, 0.5, 0.62, 0.95, 1.15], [520, 700, 640, 760, 700, 1020, 1080, 960, 560]); a = np.interp(t, [0, 0.03, 0.13, 0.17, 0.2, 0.31, 0.35, 0.4, 0.95, 1.15], [0, 1, 0.9, 0.1, 0.9, 0.8, 0.15, 1, 0.8, 0]); ph = np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 24 * t))) / SR; saw = 2 * (ph % 1) - 1
    return norm((band(saw, 700, 3000) + 0.25 * band(noise(d), 1500, 4500)) * a)
def knock(p):
    """n knocks on a small wooden door."""
    n = p.get('n', 2); gap = p.get('gap', 0.16); f = p.get('pitch', 420); out = np.zeros(int(SR * (n * gap + 0.3)))
    for k in range(n): t = T(0.2); h = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.022) + 0.7 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / 0.012) + 0.5 * band(noise(0.2), 600, 3500) * np.exp(-t / 0.006); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def handclap(p):
    """Two cupped palms: a hard slap, a second one a hair later, and a short room tail (Wrong clap, Jan 2027). `pitch` 1 = a man's hands."""
    d = p.get('dur', 0.45); t = T(d); k = p.get('pitch', 1.0); x = np.zeros(len(t))
    for at, a in ((0.0, 1.0), (0.011, 0.75)):
        u = np.maximum(0, t - at); x += a * band(noise(d), 800 * k, 3800 * k) * np.exp(-u / 0.014) * (t >= at)
    x += 0.5 * np.sin(2 * np.pi * 190 * k * t) * np.exp(-t / 0.025) + 0.16 * band(noise(d), 500, 2600) * np.exp(-t / 0.12) * np.minimum(1, t / 0.02)
    return norm(x)

SFX = {k: v for k, v in globals().items() if callable(v) and k in (
    'handclap',
    'caw', 'wingbeat', 'munch', 'rooster', 'knock',
    'elesteps', 'bees', 'trumpet', 'elerumble', 'earclap', 'steelgroan', 'crickets',
    'propplane', 'bray', 'bigyawn', 'fishflap', 'fishrain', 'slidewhistle',
    'heli', 'rain', 'thunder', 'dogshake', 'beep', 'glug',
    'moo', 'heartbeat', 'squeeze', 'twang', 'squirt', 'pail', 'mower', 'clang', 'chew', 'cowbell',
    'plastic', 'seal', 'hum', 'tube', 'fan', 'breath', 'dog',
    'sprinkler', 'siren', 'dialtone', 'phone', 'splash', 'water_rush', 'drip', 'squelch', 'whoosh', 'thud', 'impact', 'boom', 'clank', 'wood_scrape', 'creak', 'winch', 'gulp', 'hooves', 'snort',
    'whinny', 'footsteps', 'crowd', 'drum_hit', 'drum_roll', 'horn', 'bugle', 'bell', 'chime', 'tick', 'riser', 'downer', 'sting_dark', 'sting_win', 'wind',
    'jet', 'lava', 'fire', 'ignite', 'sizzle', 'engine', 'rock_crack', 'rocks', 'timber', 'grind', 'wave', 'sea', 'gulls', 'squeak', 'pop', 'flop', 'clicks', 'counter',
    'yell', 'scream', 'gasp', 'sob', 'laugh', 'cheer', 'cough', 'turbine', 'backfire', 'slam', 'ratchet', 'tracks', 'hairdryer', 'paper', 'rip', 'boing', 'snuffs', 'spit',
    'glass', 'crash', 'screech', 'car', 'honk', 'sweep_broom', 'hubcap_roll',
    'truckhorn', 'rumble', 'ice_groan', 'ice_ping', 'tinkle', 'wobble', 'shout', 'howl', 'weep', 'chuckle', 'slurp', 'birds', 'snow_steps', 'rustle', 'church_bell', 'whisper', 'clock', 'stone_doors', 'key_drop', 'earth')}
