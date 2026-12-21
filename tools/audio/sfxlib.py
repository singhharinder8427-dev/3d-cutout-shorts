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

# ---- casino (Monte Carlo, 21 Dec 2026)
def _click(f=4200, d=0.03, q=0.006):
    t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t / q) + 0.5 * band(noise(d), 2500, 9000) * np.exp(-t / (q * 0.6))
def roulette(p):
    """The wheel's low whir and the ball rolling round the track: seam ticks that slow down over `dur`."""
    d = p.get('dur', 3.0); t = T(d); out = 0.5 * band(noise(d), 60, 420) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t))
    out += 0.35 * band(noise(d), 900, 3800) * (0.6 + 0.4 * np.sin(2 * np.pi * (14 - 8 * t / d) * t) ** 2)
    k, tt = 0, 0.0
    while tt < d - 0.05:
        c = _click(3000 + 600 * _rng.random(), 0.025, 0.004) * 0.35; s0 = int(SR * tt); out[s0:s0 + len(c)] += c[:len(out) - s0]; tt += 0.045 + 0.09 * (tt / d) ** 1.5; k += 1
    return norm(out * np.minimum(1, t / 0.15) * np.clip((d - t) / 0.2, 0, 1))
def rattle(p):
    """The ball skittering over the frets: quick ivory clicks, irregular, slowing."""
    d = p.get('dur', 0.8); out = np.zeros(int(SR * (d + 0.05))); tt = 0.0
    while tt < d:
        c = _click(3600 + 1600 * _rng.random(), 0.03, 0.005) * (0.6 + 0.4 * _rng.random()); s0 = int(SR * tt); out[s0:s0 + len(c)] += c[:len(out) - s0]; tt += 0.03 + 0.07 * _rng.random() * (1 + tt / d)
    return norm(out)
def ball_drop(p):
    """Three bounces with closing gaps, then the clack of the ball settling in its pocket."""
    out = np.zeros(int(SR * 0.6))
    for k, (dt, a) in enumerate([(0.0, 0.7), (0.11, 0.55), (0.19, 0.45), (0.25, 1.0)]):
        c = _click(2600 if k < 3 else 1900, 0.06, 0.008 if k < 3 else 0.02) * a; s0 = int(SR * dt); out[s0:s0 + len(c)] += c
    return norm(out)
def chips(p):
    """Casino chips clattering and stacking: many bright clay clicks over `dur`."""
    d = p.get('dur', 1.2); out = np.zeros(int(SR * (d + 0.05)))
    for k in range(int(d * p.get('rate', 38))):
        c = _click(2200 + 2400 * _rng.random(), 0.04, 0.006 + 0.006 * _rng.random()) * (0.4 + 0.6 * _rng.random()); s0 = int(SR * _rng.random() * d); out[s0:s0 + len(c)] += c[:len(out) - s0]
    return norm(out)
def chip_click(p):
    out = np.zeros(int(SR * 0.12)); c = _click(3100, 0.05, 0.007); out[:len(c)] += c; c2 = _click(3400, 0.04, 0.005) * 0.5; s0 = int(SR * 0.05); out[s0:s0 + len(c2)] += c2
    return norm(out)
def marker(p):
    """A marker clicking onto the streak board (a wooden peg); n markers `gap` s apart."""
    n = p.get('n', 1); gap = p.get('gap', 0.15); out = np.zeros(int(SR * (n * gap + 0.12)))
    for k in range(n):
        t = T(0.09); c = np.sin(2 * np.pi * 1150 * t) * np.exp(-t / 0.018) + 0.4 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.01) + 0.3 * band(noise(0.09), 1500, 6000) * np.exp(-t / 0.006)
        s0 = int(SR * k * gap); out[s0:s0 + len(c)] += c
    return norm(out)
def rake(p):
    """The croupier's rake dragging across the felt (a soft scrape) with chips sliding in front of it."""
    d = p.get('dur', 0.8); t = T(d); x = band(noise(d), 250, 2600) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    c = chips({'dur': d, 'rate': 26}); return norm(x + 0.5 * c[:len(x)])
def paper(p):
    """Banknotes rustling."""
    d = p.get('dur', 0.4); t = T(d); return norm(band(noise(d), 1800, 9000) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 9 * t + 3 * np.sin(2 * np.pi * 2 * t)))) * np.sin(np.pi * t / d))
def purr(p):
    """A cat's purr: a low rumble pulsing about 25 times a second, breathing in and out."""
    d = p.get('dur', 2.0); t = T(d); x = band(noise(d), 60, 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 25 * t) ** 2) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.7 * t))
    return norm(x * np.minimum(1, t / 0.2) * np.clip((d - t) / 0.3, 0, 1))

SFX = {k: v for k, v in globals().items() if callable(v) and k in (
    'splash', 'water_rush', 'drip', 'squelch', 'whoosh', 'thud', 'impact', 'boom', 'clank', 'wood_scrape', 'creak', 'winch', 'gulp', 'hooves', 'snort',
    'whinny', 'footsteps', 'crowd', 'drum_hit', 'drum_roll', 'horn', 'bugle', 'bell', 'chime', 'tick', 'riser', 'downer', 'sting_dark', 'sting_win', 'wind',
    'roulette', 'rattle', 'ball_drop', 'chips', 'chip_click', 'marker', 'rake', 'paper', 'purr')}
