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
