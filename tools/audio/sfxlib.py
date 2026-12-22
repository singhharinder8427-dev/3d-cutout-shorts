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
def boing(p):
    d = p.get('dur', 0.7); t = T(d); f = p.get('pitch', 190) * (1 + 0.28 * np.sin(2 * np.pi * 13 * t) * np.exp(-t / 0.25)); ph = 2 * np.pi * np.cumsum(f) / SR; return norm((np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.exp(-t / 0.2) * np.minimum(1, t / 0.004))
def _voice(f, formants, breath=0.06):
    """A sung vowel: a buzzing voice at pitch curve f (Hz) through three mouth resonances."""
    n = len(f); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 26)) + breath * _rng.standard_normal(n); return norm(sum(a * norm(band(x, c * 0.86, c * 1.16)) for c, a in formants))
AH = ((760, 1.0), (1250, 0.6), (2700, 0.25)); OH = ((480, 1.0), (880, 0.55), (2500, 0.15)); EH = ((560, 1.0), (1750, 0.5), (2600, 0.25))
def shout(p):
    """One wordless yell (pitch about 230 man, 380 child)."""
    d = p.get('dur', 0.5); t = T(d); f0 = p.get('pitch', 230); f = f0 * (0.85 + 0.35 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 + 0.012 * np.sin(2 * np.pi * 7 * t)); return norm(_voice(f, AH) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.12, 0, 1))
def scream(p):
    d = p.get('dur', 0.9); t = T(d); f = p.get('pitch', 330) * (0.8 + 0.5 * np.minimum(1, t / 0.12) - 0.2 * t / d + 0.03 * np.sin(2 * np.pi * 8.5 * t)); return norm(np.tanh(_voice(f, AH, 0.15) * 1.8) * np.minimum(1, t / 0.04) * np.clip((d - t) / 0.2, 0, 1))
def sob(p):
    """Crying: a run of falling 'uh-huh-huh' sobs."""
    n = p.get('n', 4); gap = p.get('gap', 0.2); f0 = p.get('pitch', 290); out = np.zeros(int(SR * (n * gap + 0.3)))
    for k in range(n): t = T(gap * 0.82); f = f0 * (1.12 - 0.05 * k - 0.22 * t / t[-1]); h = _voice(f, EH if k % 2 else AH, 0.2) * np.sin(np.pi * t / t[-1]) ** 0.7 * (1 - 0.1 * k); i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def laugh(p):
    n = p.get('n', 5); gap = p.get('gap', 0.15); f0 = p.get('pitch', 210); out = np.zeros(int(SR * (n * gap + 0.2)))
    for k in range(n): t = T(gap * 0.7); f = f0 * (1.25 - 0.05 * k - 0.15 * t / t[-1]); h = _voice(f, AH, 0.25) * np.sin(np.pi * t / t[-1]) ** 0.6; i = int(k * gap * SR); out[i:i + len(h)] += h
    return norm(out)
def slurp(p):
    d = p.get('dur', 0.5); t = T(d); c = 900 + 1700 * t / d; x = noise(d); y = sum(np.where((t >= a) & (t < a + d / 6), band(x, 700 + 280 * i, 1300 + 380 * i), 0) for i, a in enumerate(np.arange(6) * d / 6)); return norm(y * (0.55 + 0.45 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * t / d) + 0 * c)
WIDE = ('jet', 'lava', 'fire', 'sea', 'wave', 'water_rush', 'wind', 'crowd', 'engine', 'rocks', 'timber', 'grind', 'rumble', 'ice_groan')   # mixed wide: a second take fills the sides

SFX = {k: v for k, v in globals().items() if callable(v) and k in (
    'splash', 'water_rush', 'drip', 'squelch', 'whoosh', 'thud', 'impact', 'boom', 'clank', 'wood_scrape', 'creak', 'winch', 'gulp', 'hooves', 'snort',
    'whinny', 'footsteps', 'crowd', 'drum_hit', 'drum_roll', 'horn', 'bugle', 'bell', 'chime', 'tick', 'riser', 'downer', 'sting_dark', 'sting_win', 'wind',
    'jet', 'lava', 'fire', 'ignite', 'sizzle', 'engine', 'rock_crack', 'rocks', 'timber', 'grind', 'wave', 'sea', 'gulls', 'squeak', 'pop', 'flop', 'clicks', 'counter',
    'truckhorn', 'rumble', 'ice_groan', 'ice_ping', 'tinkle', 'boing', 'shout', 'scream', 'sob', 'laugh', 'slurp')}
