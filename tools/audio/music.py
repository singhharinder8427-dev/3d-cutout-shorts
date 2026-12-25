"""Procedural score that follows a TENSION CURVE (0 calm .. 1 peak), numpy only, deterministic.
  tension = [[t_seconds, level 0..1], ...]  (linear between points; the film's story arc)
Layers: sub drone, pad (minor third bends to the major as tension falls; brighter and harsher as it rises), heartbeat (rate and level rise),
arpeggio ostinato (enters above 0.35, speeds up), risers into every steep climb, a low boom on every sudden jump, a gentle pluck melody when calm.
Options (music dict in audio.json): key ('D2'), mode ('minor'|'major'), seed, bpm_calm (60), bpm_peak (132)."""
import numpy as np
from sfxlib import SR, band, noise, norm, riser, boom, T

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(name):
    n = name[:-1]; o = int(name[-1]); return 440.0 * 2 ** ((NOTE[n] + 12 * (o + 1) - 69) / 12)
sm = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))

def curve(points, n):
    t = np.arange(n) / SR; pts = sorted(points) if points else [[0, 0.3]]
    return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

def pluck(f, d=0.5):
    t = T(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.18) * np.minimum(1, t / 0.004)

def render(tension, dur, opt=None):
    opt = opt or {}; rng = np.random.default_rng(opt.get('seed', 3)); n = int(SR * dur) + SR
    tn = curve(tension, n); root = hz(opt.get('key', 'D2')); minor = opt.get('mode', 'minor') == 'minor'
    third = np.where(minor, 1.1892, 1.2599) * (1 - 0 * tn); third = 1.2599 - (1.2599 - 1.1892) * sm(0.15, 0.5, tn) if minor else np.full(n, 1.2599)
    out = np.zeros(n); t = np.arange(n) / SR
    # sub drone
    out += 0.5 * np.sin(2 * np.pi * np.cumsum(np.full(n, root)) / SR) * (0.5 + 0.5 * tn)
    # pad: root, third (bends), fifth, octave, each detuned in three voices; harmonics grow with tension
    for mult, amp in [(1, 1.0), (None, 0.8), (1.5, 0.8), (2, 0.5), (3, 0.25)]:
        f = root * 2 * (third if mult is None else mult)
        for d in (-0.004, 0.0, 0.004):
            ph = 2 * np.pi * np.cumsum(f * (1 + d) * np.ones(n)) / SR
            out += amp * 0.12 * (np.sin(ph) + tn ** 2 * (0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph)))
    out *= (0.5 + 0.5 * np.minimum(1, t / 2.0)) * (0.55 + 0.45 * tn) * (1 + 0.08 * np.sin(2 * np.pi * (0.2 + 0.5 * tn) * t))
    # heartbeat: beats placed by integrating bpm(t); lub-dub
    bpm = opt.get('bpm_calm', 60) + (opt.get('bpm_peak', 132) - opt.get('bpm_calm', 60)) * tn
    beat_phase = np.cumsum(bpm / 60 / SR); kicks = np.where(np.diff(np.floor(beat_phase), prepend=0) > 0)[0]
    hb = np.zeros(n)
    for i in kicks:
        if tn[min(i, n - 1)] < 0.12: continue
        g = (tn[i] ** 1.4) * 1.0
        for off, a in ((0, 1.0), (int(0.16 * SR), 0.6)):
            k = T(0.18); h = np.sin(2 * np.pi * (62 - 30 * k / 0.18) * k) * np.exp(-k / 0.05) * a * g; j = i + off
            if j < n: hb[j:j + len(h)] += h[: n - j]
    out += 0.9 * hb
    # arpeggio ostinato (minor pentatonic), 8th notes at the tempo, enters above 0.35
    scale = [1, 1.1892 if minor else 1.2599, 1.3348, 1.4983, 1.7818 if minor else 1.6818, 2.0]
    step = 0.0; k = 0; step_t = 60 / np.interp(0, [0, 1], [90, 90])
    tt = 0.0
    while tt < dur:
        lvl = tn[int(tt * SR)]
        if lvl > 0.35:
            pat = [0, 2, 3, 2, 1, 3, 4, 3][k % 8]; f = root * 4 * scale[pat % len(scale)]; g = sm(0.35, 0.7, lvl) * 0.22
            p_ = pluck(f, 0.35) * g; i = int(tt * SR); out[i:i + len(p_)] += p_[: n - i]; k += 1
            tt += 60 / (bpm[int(tt * SR)] * 2) 
        else:
            tt += 0.25
    # calm pluck melody when tension is low
    tt = 0.0
    while tt < dur:
        lvl = tn[int(tt * SR)]
        if lvl < 0.3:
            f = root * 4 * scale[int(rng.integers(0, 4))]; p_ = pluck(f, 0.8) * 0.16 * (0.3 - lvl) / 0.3; i = int(tt * SR); out[i:i + len(p_)] += p_[: n - i]
        tt += 1.0 + 0.5 * rng.random()
    # risers into steep climbs, booms on sudden jumps
    d = np.diff(tn, prepend=tn[0]) * SR
    w = int(2.0 * SR); climb = np.zeros(n); climb[w:] = tn[w:] - tn[:-w]
    last = -9
    for i in range(w, n - 1, SR // 4):
        if climb[i] > 0.25 and i / SR - last > 3.0:
            r = riser({'dur': 2.0}) * 0.35 * climb[i]; j = max(0, i - len(r)); out[j:j + len(r)] += r[: n - j]; last = i / SR
    lastb = -9
    for i in range(SR // 5, n - SR, SR // 20):
        jump = tn[min(n - 1, i + int(0.3 * SR))] - tn[i]
        if jump > 0.18 and i / SR - lastb > 2.5:
            b = boom({'dur': 1.8}) * 0.55 * min(1, jump * 2.5); out[i:i + len(b)] += b[: n - i]; lastb = i / SR
    out = np.tanh(out * 0.9)
    return norm(out[: int(SR * dur)]) * 0.9


# ================================================================ style "score" (22 Dec 2026): one steady beat, a chord per bar, loops with the film
PC = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
mhz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def render_score(tension, dur, opt=None):
    """audio.json "music": {"style": "score", "loop": film seconds, "chords": ["Dm", "Bb", ...] one per bar (the bar length is loop / bars, 4 beats),
    "hits": [seconds] low brass, "breaks": [[from, to, level]] where the band stops, "lead": [first bar, last bar] a quiet tune}.
    Returns (mid, side). Tension sets how much plays: calm = tiptoe plucks and a soft pad; high = bass eighths, drums, sixteenths."""
    opt = opt or {}; rng = np.random.default_rng(opt.get('seed', 3)); loop = float(opt.get('loop', dur)); chords = opt.get('chords') or ['Dm', 'Bb', 'F', 'C'] * 8
    n = int(round(SR * loop)); bar = loop / len(chords); beat = bar / 4; tn = curve(tension, n); lv = lambda t: float(tn[int(t * SR) % n])
    def add(buf, t, x):                                                                              # wraps round the end: the last tail rings into the first bar
        i = int(t * SR) % n; m = min(len(x), n - i); buf[i:i + m] += x[:m]
        if m < len(x): buf[: len(x) - m] += x[m:]
    def parse(c): r = c.rstrip('m7'); return PC[r], 'm' in c, '7' in c
    dry, send = np.zeros(n), np.zeros(n)
    def tone(f, d, harm, a, r, vib=0.0):
        t = T(d); ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5.2 * t) if vib else 0); return sum(h * np.sin((k + 1) * ph) for k, h in enumerate(harm) if f * (k + 1) < 9000) * np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
    def pizz(f, d=0.42): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.17 / k ** 0.6)) / k ** 0.75 for k in range(1, 9) if f * k < 10000) * np.minimum(1, t / 0.002)
    def kick(): t = T(0.3); return np.sin(2 * np.pi * (48 * t + 5.5 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.09)
    def brush(): t = T(0.18); return band(noise(0.18), 900, 6000) * np.exp(-t / 0.045) * 0.5 + 0.5 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.04)
    def shake(): t = T(0.07); return band(noise(0.07), 5000, 11000) * np.sin(np.pi * t / 0.07) ** 2 * 0.5
    for b, name in enumerate(chords):
        r, minor, sev = parse(name); t0 = b * bar; L = lv(t0 + bar * 0.4); third = 3 if minor else 4
        tones = [r, r + third, r + 7] + ([r + 10] if sev else []); voic = sorted(57 + (x - 57) % 12 for x in tones)       # close voicing around A3..G#4
        for m in voic + [voic[0] - 12]:                                                                                  # strings
            for det in (-0.0032, 0.0, 0.0035):
                x = tone(mhz(m) * (1 + det), bar + 0.5, [1 / k ** (1.75 - 0.75 * L) for k in range(1, 11)], 0.22, 0.55) * 0.05 * (0.5 + 0.6 * L); add(send, t0 - 0.05 if b else t0, x)
        low = 33 + (r - 33) % 12 if (r - 33) % 12 < 8 else 21 + (r - 33) % 12                                                 # bass, with overtones so a phone plays it
        steps = 1 if L < 0.3 else 4 if L < 0.6 else 8
        for k in range(steps): add(dry, t0 + k * bar / steps, tone(mhz(low if k % 4 != 3 or steps < 8 else low + 7), min(1.4, bar / steps * 0.92), [1, 0.55, 0.3, 0.16, 0.08], 0.012, 0.08) * np.exp(-T(min(1.4, bar / steps * 0.92)) / 0.6) * (0.2 + 0.13 * L))
        hi = [voic[0] + 12, voic[1] + 12, voic[2] + 12, voic[0] + 24]                                                     # plucks
        for k in range(16):
            tt = t0 + k * beat / 4; l = lv(tt)
            if l < 0.34: on, nt, g = k in (0, 4, 6, 8, 12, 14), [0, 2, 1, 0, 2, 1][(k // 2) % 6], 0.17
            elif l < 0.72: on, nt, g = k % 2 == 0, [0, 2, 1, 2, 3, 2, 1, 2][k // 2], 0.13 + 0.05 * l
            else: on, nt, g = True, [0, 2, 1, 2, 3, 2, 1, 2][k % 8], (0.17 if k % 4 == 0 else 0.11)
            if on: x = pizz(mhz(hi[nt])) * g * (0.92 + 0.08 * rng.random()); add(dry, tt, x); add(send, tt, 0.35 * x)
            if l > 0.42 and (k in (0, 8) or (l > 0.7 and k in (6, 14)) or (l > 0.88 and k % 4 == 0)): add(dry, tt, kick() * (0.24 + 0.2 * l))
            if l > 0.55 and k in (4, 12): x = brush() * 0.2 * l; add(dry, tt, x); add(send, tt, 0.4 * x)
            if l > 0.48 and k % 2 == 0: add(dry, tt, shake() * (0.2 if k % 4 else 0.11) * (0.5 + l))
        a, z = opt.get('lead', [-1, -1])
        if a <= b <= z:                                                                                                   # the quiet tune
            for k, (at, ln, i) in enumerate([(0, 1.4, 1), (1.5, 0.45, 2), (2, 1.8, 3)] if b % 2 == 0 else [(0, 0.9, 2), (1, 0.9, 1), (2, 1.8, 0)]): add(send, t0 + at * beat, tone(mhz(hi[i]), ln * beat, [1, 0.28, 0.12, 0.05], 0.05, 0.12, 0.03) * 0.16)
    for h in opt.get('hits', []):                                                                                         # low brass and a drum under a story hit
        r, _, _ = parse(chords[int(h / bar) % len(chords)]); t = T(1.5); m = 38 + (r - 38) % 12 - (12 if (r - 38) % 12 > 6 else 0)
        x = sum(sum(np.sin(2 * np.pi * mhz(m) * mult * (1 + det) * k * t) / k ** (0.9 + 0.8 * t) for k in range(1, 10)) for mult, det in ((1, 0), (1, 0.004), (1.4983, 0))) * np.minimum(1, t / 0.03) * np.exp(-t / 0.5); add(dry, h, x * 0.075); add(send, h, x * 0.05); add(dry, h, kick() * 0.5)
    gate = np.ones(n); t = np.arange(n) / SR
    for a, z, g in opt.get('breaks', []): gate *= 1 - (1 - g) * np.clip((t - a) / 0.05, 0, 1) * np.clip((z - t) / 0.12, 0, 1)
    swell = 0.78 + 0.22 * tn; dry *= gate * swell; send *= gate * swell
    def room(seed): g = np.random.default_rng(seed); k = T(1.7); ir = np.zeros(n); ir[: len(k)] = band(g.standard_normal(len(k)), 250, 5200) * np.exp(-k / 0.42) * np.minimum(1, k / 0.01); return ir / np.sqrt(np.sum(ir ** 2))
    src = np.fft.rfft(send + 0.12 * dry); wet = lambda seed: np.fft.irfft(src * np.fft.rfft(room(seed)), n)
    mid = dry + 0.75 * send + 0.55 * wet(11); side = 0.5 * wet(12); k = 0.9 / np.max(np.abs(mid)); mid, side = np.tanh(mid * k * 1.3) / np.tanh(1.3), side * k * 1.3
    reps = int(np.ceil(dur * SR / n)); return np.tile(mid, reps)[: int(SR * dur)], np.tile(side, reps)[: int(SR * dur)]


# ================================================================ style "tender" (23 Dec 2026): piano and warm strings, no drums, free bars that follow the story; loops with the film
def _midi(n): return PC[n[:-1]] + 12 * (int(n[-1]) + 1)
def render_tender(tension, dur, opt=None):
    """audio.json "music": {"style": "tender", "loop": film seconds, "chords": [[t, "Am"], ...] each chord starts at its own second, "step": 0.41 (seconds per piano note),
    "solo": [[t, "G4", seconds, "cello" | "violin" | "piano" | "glass", loudness 0..1], ...] the tune, "breaks": [[from, to, level]], "quiet": [[from, to]] no piano pattern}.
    Tension 0..1: how many piano notes play and how full the strings are. Returns (mid, side)."""
    opt = opt or {}; rng = np.random.default_rng(opt.get('seed', 5)); loop = float(opt.get('loop', dur)); n = int(round(SR * loop)); tn = curve(tension, n); lv = lambda t: float(tn[int(max(0, t) * SR) % n])
    CH = opt.get('chords') or [[0, 'Am'], [loop / 2, 'F']]; step = float(opt.get('step', 0.41)); dry, send = np.zeros(n), np.zeros(n)
    def add(buf, t, x):
        i = int(round(t * SR)) % n; m = min(len(x), n - i); buf[i:i + m] += x[:m]
        if m < len(x): r = x[m:]; buf[: min(n, len(r))] += r[:n]
    def piano(m, v=0.6, d=3.2):                                                       # felt piano: two strings a hair apart, upper partials die first, a soft hammer
        f = mhz(m); t = T(d); x = np.zeros(len(t))
        for k in range(1, 15):
            fk = f * k * np.sqrt(1 + 0.00035 * k * k)
            if fk > 9500: break
            a = np.exp(-(k - 1) * (0.62 - 0.3 * v)) * (0.35 if k % 7 == 0 else 1); tau = 1.9 * (220 / f) ** 0.45 / (1 + 0.32 * (k - 1))
            x += a * (np.sin(2 * np.pi * fk * t) + 0.6 * np.sin(2 * np.pi * fk * 1.0009 * t + 0.7)) * (0.72 * np.exp(-t / tau) + 0.28 * np.exp(-t / (tau * 0.22)))
        ham = band(rng.standard_normal(len(t)), 180, 1500) * np.exp(-t / 0.012) * 0.25
        return (x + ham) * np.minimum(1, t / 0.0045) * np.clip((d - t) / 0.5, 0, 1) * (0.25 + 0.75 * v) * 0.3
    def bow(m, d, v, kind):                                                           # one player: slow bow, vibrato that arrives late, body resonances
        f = mhz(m); d2 = d + 0.35; t = T(d2); vib = np.clip((t - 0.18) / 0.45, 0, 1); ph = 2 * np.pi * f * t + (0.0045 * f / 5.4) * vib * np.sin(2 * np.pi * 5.4 * t); x = np.zeros(len(t))
        res = [(210, 90, 1.0), (460, 160, 0.8), (1100, 500, 0.4)] if kind == 'cello' else [(480, 180, 1.0), (1000, 350, 0.8), (2600, 900, 0.45)]
        for k in range(1, 18):
            fk = f * k
            if fk > 8000: break
            x += sum(a * np.exp(-((fk - c) / (2 * w)) ** 2) for c, w, a in res) * 1.0 / k ** 0.75 * np.sin(k * ph) + 0.25 / k ** 1.5 * np.sin(k * ph)
        air = band(rng.standard_normal(len(t)), 1500, 6000) * 0.012
        return (x + air) * np.minimum(1, t / 0.13) ** 1.3 * np.clip((d2 - t) / 0.4, 0, 1) ** 1.3 * (0.8 + 0.2 * np.sin(np.pi * np.clip(t / d2, 0, 1))) * v * 0.22
    def glass(m, d, v): f = mhz(m); t = T(d); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.0 * f * t + 0.3) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)) * np.minimum(1, t / 0.5) * np.clip((d - t) / 0.9, 0, 1) * (1 + 0.12 * np.sin(2 * np.pi * 4.3 * t)) * v * 0.16
    def section(m, d, bright, v):                                                     # string section: seven detuned players
        t = T(d); x = np.zeros(len(t))
        for q in range(7):
            det = 1 + (q - 3) * 0.0016 + 0.0009 * np.sin(2 * np.pi * (0.13 + 0.05 * q)); f = mhz(m) * det; ph = 2 * np.pi * f * t + 0.05 * np.sin(2 * np.pi * (4.6 + 0.17 * q) * t + q) + q * 1.7
            for k in range(1, 9):
                if f * k < 7000: x += np.sin(k * ph) / k ** (2.1 - 0.7 * bright)
        return x / 7 * np.minimum(1, t / 0.55) * np.clip((d - t) / 0.7, 0, 1) * v
    quiet = opt.get('quiet', [])
    for i, (t0, name) in enumerate(CH):
        t1 = CH[i + 1][0] if i + 1 < len(CH) else loop + CH[0][0]; L = lv((t0 + t1) / 2); r = name.rstrip('m7'); root = PC[r]; minor = 'm' in name; sev = '7' in name; tones = [root, root + (3 if minor else 4), root + 7] + ([root + 10] if sev else [])
        voic = sorted(55 + (x - 55) % 12 for x in tones); bass = 36 + (root - 36) % 12
        for m in voic + [bass + 12] + ([voic[0] + 12] if L > 0.55 else []): add(send, t0 - 0.12, section(m, t1 - t0 + 0.75, L, 0.03 + 0.085 * L))
        if L > 0.3: add(send, t0 - 0.06, section(bass, t1 - t0 + 0.5, 0.4 * L, 0.05 + 0.07 * L))
        if any(a <= t0 + 0.05 < z for a, z in quiet): continue
        k = max(1, round((t1 - t0) / step)); hi = [voic[0], voic[1], voic[2], voic[0] + 12, voic[1] + 12, voic[2] + 12]; pat = [0, 2, 3, 4, 3, 2, 1, 2] if L < 0.55 else [0, 2, 3, 5, 4, 3, 2, 3]
        x = piano(bass + 12, 0.32 + 0.25 * L); add(dry, t0, x); add(send, t0, 0.5 * x)
        for q in range(k):
            if L < 0.22 and q % 2: continue
            tt = t0 + q * (t1 - t0) / k + (0.006 * rng.random() if q else 0); x = piano(hi[pat[q % 8]], (0.2 + 0.32 * L) * (1.12 if q % 4 == 0 else 0.86) * (0.92 + 0.16 * rng.random()), 2.4); add(dry, tt, 0.8 * x); add(send, tt, 0.55 * x)
    for t0, note, d, kind, v in opt.get('solo', []):
        m = _midi(note); x = piano(m, v, max(2.2, d + 1.2)) * 1.25 if kind == 'piano' else glass(m, d, v) if kind == 'glass' else bow(m, d, v, kind); add(dry, t0, 0.75 * x); add(send, t0, 0.8 * x)
    gate = np.ones(n); t = np.arange(n) / SR
    for a, z, g in opt.get('breaks', []): gate *= 1 - (1 - g) * np.clip((t - a) / 0.12, 0, 1) * np.clip((z - t) / 0.12, 0, 1)
    dry *= gate; send *= gate
    def room(seed): g = np.random.default_rng(seed); k = T(2.6); ir = np.zeros(n); ir[: len(k)] = band(g.standard_normal(len(k)), 200, 4200) * np.exp(-k / 0.62) * np.minimum(1, k / 0.015); return ir / np.sqrt(np.sum(ir ** 2))
    src = np.fft.rfft(send + 0.1 * dry); wet = lambda seed: np.fft.irfft(src * np.fft.rfft(room(seed)), n)
    mid = dry + 0.6 * send + 0.5 * wet(21); side = 0.5 * wet(22); k = 0.95 / np.percentile(np.abs(mid), 99.9); mid, side = np.tanh(mid * k * 0.9), side * k * 0.9
    reps = int(np.ceil(dur * SR / n)); return np.tile(mid, reps)[: int(SR * dur)], np.tile(side, reps)[: int(SR * dur)]


# ================================================================ style "horror" (milk packet, 24 Dec 2026): a low drone and a heartbeat, silence where the story needs it; loops with the film
def render_horror(tension, dur, opt=None):
    """opt: heart [[from, to, bpm0, bpm1, level]], risers [[from, to, level]], breaks [[from, to, level]], seed. Returns (mono, side). Every held tone
    fits the film length a whole number of times, so the end meets the start."""
    opt = opt or {}; rng = np.random.default_rng(opt.get('seed', 3)); n = int(SR * dur) + SR; t = np.arange(n) / SR
    snap = lambda f: round(f * dur) / dur; s = lambda f, ph=0.0: np.sin(2 * np.pi * snap(f) * t + ph)
    tn = curve(tension, n)
    drone = s(55) + 0.7 * s(55.35) + 0.45 * s(82.4) + 0.25 * s(110.2) + 0.55 * s(58.27) * sm(0.45, 0.9, tn)          # the sour note creeps in as fear rises
    drone *= (0.22 + 0.78 * tn) * (0.82 + 0.18 * s(2.0 / dur))
    air = norm(band(noise(n / SR)[:n], 250, 1100)) * 0.22 * (0.45 + 0.55 * tn)
    wob = 0.004 * np.sin(2 * np.pi * snap(4.5) * t)
    high = (np.sin(2 * np.pi * snap(932.3) * t + 9 * wob) + np.sin(2 * np.pi * snap(987.8) * t - 7 * wob)) * sm(0.6, 0.95, tn) * 0.07
    out = 0.5 * drone + air + high
    for a, b, bpm0, bpm1, lvl in opt.get('heart', []):
        x = a
        while x < b:
            bpm = bpm0 + (bpm1 - bpm0) * (x - a) / max(1e-6, b - a)
            for off, amp in ((0.0, 1.0), (0.19, 0.65)):
                d = T(0.22); thump = np.sin(2 * np.pi * (62 - 90 * d) * d) * np.exp(-d / 0.05) * np.minimum(1, d / 0.004); i = int((x + off) * SR); j = min(n, i + len(thump)); out[i:j] += 1.5 * lvl * amp * thump[: j - i]
            x += 60.0 / bpm
    for a, b, lvl in opt.get('risers', []):
        r = riser({'dur': b - a}) * lvl; i = int(a * SR); j = min(n, i + len(r)); out[i:j] += r[: j - i]
    gate = np.ones(n)
    for a, b, lvl in opt.get('breaks', []):
        gate *= 1 - (1 - lvl) * sm(a - 0.25, a, t) * (1 - sm(b, b + 0.12, t))
    side = (np.roll(air, int(0.013 * SR)) - air) * 0.8 + high * 0.6
    k = np.max(np.abs(out[: int(SR * dur)])) + 1e-9
    return (out * gate / k * 0.9)[: int(SR * dur)], (side * gate / k * 0.9)[: int(SR * dur)]

