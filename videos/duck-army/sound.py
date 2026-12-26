#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, events in sound_data.json).
Heroes (Standing Order 28): the army's feet and quacks (heard from frame 0, loudest in the free second after "charges!"), the dive, the snap.
Run: sounds.py <folder of CC0 recordings>, then sound.py, then tools/audio/mix.py videos/duck-army."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []; X = 'out/sfx/'
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6, dur=None, frm=0, fi=0.01, fo=0.05, pan=0): S.append({'file': f'{X}{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': round(frm, 3), **({'dur': round(dur, 3)} if dur else {}), 'fade_in': fi, 'fade_out': fo, **({'duck': duck} if duck else {}), **({'pan': pan} if pan else {})})
q = lambda t, n, g=-13, pan=0, duck=0.6: f(t, f'quack{n}', g, duck, pan=pan)
def bed(a, b, flock, feet, fi=0.4, fo=0.4, duck=0.62):              # the army while it is in the picture
    f(a, 'flock', flock, duck, dur=b - a, frm=2 + a, fi=fi, fo=fo); f(a, 'feet', feet, duck, dur=b - a, frm=(a % 6), fi=fi, fo=fo)
# ---- air
c(0, 'birds', -29, 0.4, dur=29); c(W(97), 'rain', -19, 0.55, dur=round(W(104) - W(97), 2)); c(W(97) + 0.05, 'thunder', -15, 0.6); c(W(125), 'birds', -28, 0.4, dur=12); c(W(161), 'birds', -28, 0.4, dur=16)
# ---- 1: the gate bursts, the army; it stays with us through 2, 3 and 4
bed(0, 3.0, -9, -7, fi=0.01, fo=1.0); bed(2.2, 6.3, -14, -13, fi=0.8, fo=0.5); bed(5.8, 16.3, -11.5, -11, fi=0.5, fo=1.1)
c(0.0, 'slam', -13); q(0.10, 0, -8, -0.4); q(0.33, 3, -9, 0.4); q(0.62, 5, -10, 0.1); f(0.05, 'flap', -11); f(0.7, 'flap', -14); q(1.55, 1, -12, 0.3); c(W(3), 'whoosh', -20, dur=0.4); q(2.05, 6, -12, -0.3); c(2.2, 'whoosh', -15, dur=1.1)
q(E(10, 0.02), 2, -13); c(W(15, 0.1), 'pop', -17); q(E(15, 0.03), 4, -11, -0.2); c(W(18), 'drum_hit', -15); c(W(18, 0.16), 'clicks', -14, n=2)
# ---- 2-3: stuck in traffic; zero hands
c(W(24), 'bigyawn', -19); c(W(28, 0.12), 'paper', -13); q(E(28, 0.05), 7, -10, 0.4); q(W(31, 0.1), 0, -12, -0.4); c(W(31), 'boing', -21); q(E(32, 0.02), 5, -12, 0.3); c(W(33), 'paper', -15); q(E(34, 0.1), 1, -8, -0.3); q(E(34, 0.28), 6, -9, 0.3)
c(E(40, 0.02), 'laugh', -17, pitch=285, n=5); f(W(39, 0.1), 'flap', -14); f(W(40, 0.1), 'flap', -14); c(E(42, 0.02), 'laugh', -15, pitch=285, n=6)
# ---- 4: three clacks of the board
for t, g in ((W(44), -14), (W(46), -13), (W(47), -10)): c(t + 0.13, 'clicks', g, n=1); c(t + 0.14, 'thud', g - 5, pitch=210)
c(E(47, 0.03), 'bell', -19)
# ---- 15: the column along the wall of years
bed(W(184), W(193), -19, -16, fi=0.3, fo=0.6)
# ---- 5: the snail
c(W(51), 'squelch', -21, dur=0.9); c(W(53, 0.02), 'chew', -13, dur=0.8); c(W(55), 'chew', -16, dur=0.6); c(E(57, 0.02), 'pop', -15); c(W(59), 'gulp', -15); c(W(60), 'chew', -18, dur=1.0); c(W(63), 'creak', -19, dur=0.9)
# ---- 6-7: the bet; the prize duck; the cap; the jar
bed(21.0, EV['dinner'], -16, -15, fi=0.5, fo=0.03); c(W(66, -0.04), 'flop', -13); q(W(73, 0.02), 3, -9, 0.1); f(W(73, 0.1), 'flap', -11); c(W(74), 'gasp', -20, pitch=170); q(E(75, 0.05), 1, -11, 0.1); c(EV['cap'] - 0.32, 'whoosh', -18, dur=0.3); c(EV['cap'], 'squeak', -17); f(W(81, 0.15), 'flap', -19)
c(W(82, 0.12), 'whoosh', -27, dur=0.4); c(W(88), 'chime', -17); c(W(91), 'glug', -15, n=2); f(EV['dinner'] + 0.02, 'chorus', -9, 0.5); c(EV['dinner'] + 0.34, 'flop', -12)
# ---- 8: rain; everybody runs; snails everywhere
bed(EV['dinner'] + 0.62, W(103), -15, -11, fi=0.1, fo=0.6); c(W(96, 0.1), 'gasp', -17, pitch=280); c(W(97, 0.1), 'whoosh', -17, dur=0.9)
for i in range(6): c(W(102) + 0.17 * i, 'squelch', -20 - (i % 3), dur=0.3, pan=(-0.5, 0.4, -0.1, 0.6, -0.3, 0.2)[i])
# ---- 9: pluck, toss, plink; up and over the rim
for t, g in ((W(107, 0.08), -0.24), (W(110, 0.14), -0.34), (W(115, -0.02), -0.42)): c(t + g, 'pop', -13); c(t + 0.42, 'pail', -14, pan=-0.3)
c(E(110, 0.02), 'chuckle', -19, pitch=290); c(W(112), 'squelch', -18, dur=0.7); c(W(115), 'squelch', -16, dur=0.8); c(W(118), 'squelch', -18, dur=0.7)
# ---- 10: in the lane again; one beak turns; the pond
c(E(119, 0.0), 'whoosh', -15, dur=0.8); bed(36.2, EV['jump'] - 0.1, -12, -12, fi=0.3, fo=0.2); q(EV['spot'] + 0.16, 5, -7, 0.1); q(EV['spot'] + 0.42, 2, -10, -0.4); q(EV['spot'] + 0.55, 7, -11, 0.4); c(W(125, 0.1), 'chime', -17); f(W(126, 0.05), 'chorus', -11)
t0 = json.load(open(V + '/out/sfx/info.json'))['dive_t0']; f(t0, 'dive', -13.5, 0.68, fo=0.6); f(EV['jump'] - 0.2, 'run', -14, 0.6, dur=1.7, fi=0.2, fo=0.5); f(EV['jump'] - 0.1, 'flock', -8, 0.6, dur=2.6, frm=30, fi=0.15, fo=0.7); c(EV['jump'] + 0.3, 'gasp', -17, pitch=165); c(E(131, 0.03), 'cheer', -23)
# ---- 11: the flag
for i in range(5): c(W(133) + 0.31 * i, 'earclap', -15 if i % 2 else -13, pan=0.3)
c(E(137, 0.02), 'yell', -16, pitch=175); c(W(135), 'bubbles' if False else 'glug', -20, n=3)
# ---- 12: heads up; a silence; the charge
c(EV['pop'], 'pop', -9); c(EV['pop'] + 0.05, 'wave', -18, dur=0.8); f(EV['pop'] + 0.02, 'chorus', -9); c(W(145, 0.05), 'gulp', -20); f(EV['charge'] - 0.02, 'roar', -20, 0.60, fi=0.04, fo=0.7); f(EV['charge'], 'dive', -19, 0.6, dur=1.9, frm=0.6, fi=0.15, fo=0.7); f(EV['charge'] + 0.1, 'run', -16, 0.6, dur=3.0, fi=0.35, fo=0.9); c(EV['charge'] + 0.5, 'drum_hit', -13)
# ---- 13: squeeze, stretch, snap
bed(45.0, 49.4, -14, -13, fi=0.5, fo=0.8); c(W(149, 0.05), 'squeak', -15); c(W(149, 0.5), 'pop', -14); q(W(150, 0.3), 6, -13, -0.3); c(W(153, 0.02), 'slidewhistle', -17); c(EV['snap'], 'clicks', -4, n=1); c(EV['snap'] + 0.02, 'pop', -7); c(EV['snap'] + 0.32, 'gulp', -10); c(EV['snap'] + 0.24, 'clicks', -11, n=1, pan=0.4); c(EV['snap'] + 0.42, 'clicks', -12, n=1, pan=0.5); q(E(160, 0.05), 3, -11, 0.4)
# ---- 14: growing; the giant bunch; her one bunch and its fly
c(EV['grow0'], 'creak', -17, dur=1.2); c(EV['grow0'] + 0.1, 'rustle', -14, dur=1.6); c(EV['grow0'] + 0.2, 'riser', -20, dur=1.2); c(W(167), 'laugh', -19, pitch=165, n=4); c(W(170), 'whoosh', -18, dur=0.5); c(W(172), 'bees', -21, 0.4, dur=1.6, n=1, angry=0.2, vol=[[0, 0.3], [0.6, 1], [1.3, 0.8], [1.6, 0]]); c(E(174, 0.0), 'sob', -17, pitch=290)
# ---- 15: over the farm, the wall, the sprayer
c(W(176), 'whoosh', -18, dur=1.2); c(W(178), 'wind', -24, 0.5, dur=2.4); q(W(183), 5, -19, -0.4); c(W(188, 0.1), 'squeak', -20); c(W(189, 0.2), 'bell', -21); c(W(193), 'chime', -21); q(E(196, 0.05), 7, -12, 0.3)
# ---- 16: the vacuum cleaner on duck feet, a snail every 0.15 s
c(W(197), 'hairdryer', -16, 0.6, dur=round(E(205) - W(197) + 0.35, 2)); f(W(199), 'run', -9, 0.6, dur=2.6, fi=0.4, fo=0.4)
for i in range(11): c(W(200) + 0.154 * i, 'pop', -14 - (i % 2) * 2, pitch=1.0 + 0.05 * i)
c(W(201, 0.1), 'gasp', -19, pitch=300); q(E(205, 0.05), 2, -10, -0.2)
# ---- 17: grapes; the seaside; four pecks and an innocent face
c(W(210), 'chime', -17); c(W(213), 'sea', -20, 0.5, dur=3.0); c(W(215), 'gulls', -24, 0.4); f(W(216, 0.05), 'splash', -13); f(W(216, 0.2), 'flap', -13)
for t in (W(218, 0.02), W(219, 0.02), W(219, 0.22), W(221, 0.06)): c(t, 'clicks', -9, n=1); c(t + 0.03, 'pop', -14)
c(E(221, 0.02), 'gulp', -9)
# ---- 18: the gate again; clack; her; glug
bed(65.6, LEN, -11, -10, fi=0.5, fo=0.02); q(E(221, 0.3), 0, -11, 0.4); q(E(228, 0.03), 3, -11, -0.3); c(EV['click'] + 0.15, 'clicks', -5, n=1); c(EV['click'] + 0.16, 'thud', -12, pitch=210); c(EV['click'] + 0.24, 'bell', -14); q(E(234, 0.02), 5, -10, 0.3); c(EV['eat'], 'glug', -9, n=2); c(W(240, 0.1), 'glug', -12, n=2); c(END + 0.06, 'gulp', -9); q(END + 0.32, 6, -8, -0.1); c(END + 0.7, 'whoosh', -17, dur=0.6)
# ---- the band: a cheerful farm march, thinner under the jokes, silent before the charge, a minor turn for the snails and her empty vine
music = {'style': 'score', 'loop': LEN, 'seed': 21, 'gain_db': -12.2, 'chords': ['C', 'F', 'C', 'G', 'C', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'C', 'F', 'Am', 'Dm', 'Am', 'F', 'C', 'G', 'C', 'F', 'G', 'C', 'Am', 'F', 'C', 'F', 'G', 'C', 'F', 'G', 'C'], 'hits': [round(EV['jump'], 2), round(EV['charge'], 2), round(EV['snap'], 2), round(EV['click'], 2)], 'lead': [20, 23],
         'breaks': [[E(40), W(43), 0.25], [EV['dinner'], EV['dinner'] + 0.7, 0.05], [EV['spot'], W(125), 0.15], [EV['pop'], EV['charge'] - 0.05, 0.08], [W(157), EV['snap'], 0.1], [W(172), E(174) + 0.2, 0.12], [W(218), E(221) + 0.4, 0.15], [END + 0.02, END + 0.45, 0.1]]}
tension = [[0, 0.75], [W(6), 0.85], [W(11), 0.55], [W(20), 0.5], [W(33), 0.65], [W(43), 0.4], [W(50), 0.25], [W(59), 0.4], [W(64), 0.45], [W(76), 0.5], [W(92), 0.6], [W(97), 0.55], [W(104), 0.6], [W(112), 0.5], [W(120), 0.55], [EV['jump'], 0.9], [W(137), 0.85], [EV['pop'], 0.5], [EV['charge'], 1.0], [W(152), 0.8], [W(158), 0.6], [EV['grow0'], 0.6], [W(166), 0.8], [W(172), 0.3], [W(178), 0.65], [W(189), 0.6], [W(197), 0.7], [E(205), 0.75], [W(213), 0.5], [W(221), 0.35], [W(222), 0.7], [EV['click'], 0.85], [W(236), 0.7], [END, 0.6], [LEN, 0.75]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
