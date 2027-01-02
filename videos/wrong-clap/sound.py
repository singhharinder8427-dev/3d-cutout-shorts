#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects made in code, every one on the picture's own time (words.json; events as in scene.js).
Heroes (Standing Order 28): the clap (2.1, 4.3, the bite clap, the manager's), the door slam, the handbag. Run: sound.py, then tools/audio/mix.py videos/wrong-clap.
`sound.py fx` writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 1.4, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.7, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def claps(t, g, n=3, duck=0.9):      # the sound follows the picture: a clap on the word, then two rebounds
    for i, dt in enumerate((0.0, 0.36, 0.72)[:n]): c(t - 0.03 + dt, 'handclap', g - 3.5 * i, 0); c(t - 0.02 + dt, 'thud', g - 14 - 3.5 * i, 0)      # heroes: never dipped under the voice
shove = W(27, -0.25); land1 = shove + 1.2; slam = W(116); bag1 = W(48, -0.05); bag2 = W(210); land2 = W(212, 0.5); bite1, bite2 = W(82), W(83, 0.1)
def steps(a, b, g, gap=0.2):
    t = a
    while t < b: c(t, 'footsteps', g, 0.6, n=1, dur=0.2); t += gap
# ---- air: the evening outside, the hall inside
c(0, 'wind', -31, 0.4, dur=4); c(0, 'rustle', -24, 0.4, dur=2.2); c(W(31), 'birds', -33, 0.4, dur=3); c(W(213), 'wind', -30, 0.4, dur=5)
# ---- 1: he walks in up the aisle; HERO the clap
steps(0.05, 1.4, -20, 0.22); c(1.47, 'whoosh', -20, dur=0.3)
claps(W(5), 0.0); c(W(5, 0.12), 'gasp', -18, pitch=260); claps(W(13), 1.5); c(W(13, 0.3), 'crowd', -26, 0.5, dur=1.0)
# ---- 2: the heads
for i in range(9): c(W(16, -0.2) + 0.09 * i, 'creak', -24, 0.6, dur=0.18, pan=(-0.5, 0.4, -0.2, 0.5, 0.1)[i % 5])
c(W(17), 'gasp', -17, pitch=230); c(W(23), 'sting_dark', -22); c(W(23, 0.05), 'twang', -20)
# ---- 3: thrown out, another ticket
steps(W(19), shove - 0.4, -20, 0.24); c(shove, 'whoosh', -8, dur=0.9); c(shove + 0.1, 'yell', -17, pitch=170); c(land1, 'flop', -6); c(land1 + 0.02, 'rustle', -9, dur=0.9); c(W(35), 'bell', -17); c(W(35, 0.08), 'paper', -14)
# ---- 4: the handbag
steps(W(38, -0.2), W(44), -22, 0.2); c(W(41, 0.25), 'gasp', -20, pitch=320); c(bag1 - 0.35, 'whoosh', -11, dur=0.4); c(bag1, 'thud', -6, 0.75); c(bag1, 'handclap', -9, 0.75, pitch=0.7); c(bag1 + 0.08, 'boing', -13); c(bag1 + 0.5, 'chime', -22)
# ---- 5: the theory
c(W(52, -0.1), 'pop', -13); c(W(54), 'sting_dark', -21); c(W(56), 'clicks', -14, n=6, gap=0.07); c(W(59), 'downer', -22)
# ---- 6: mittens
steps(W(62, -1.1), W(62, 0.3), -22); c(W(67), 'pop', -10); c(W(70), 'pop', -10); c(W(67, 0.15), 'squeak', -20); c(W(73), 'flop', -18)
# ---- 7: the waltz, the bite, HERO clap
c(bite1, 'rip', -14, dur=0.2); c(bite1 + 0.02, 'spit', -16); c(bite2, 'rip', -15, dur=0.2); c(bite1 + 0.55, 'flop', -19); claps(W(84), -1.0); c(W(84, 0.15), 'gasp', -17, pitch=250)
# ---- 8: never again
c(W(86, 0.02), 'yell', -19, pitch=135); c(W(91, -0.3), 'paper', -13)
for i in range(3): c(W(92) + 0.3 * i, 'knock', -6, 0.75, n=1); c(W(92) + 0.3 * i + 0.005, 'clank', -17, 0.7)
# ---- 9, 10: fingers on the frame, HERO slam
c(W(101), 'creak', -13, dur=0.6); c(W(107, 0.1), 'weep', -22, pitch=240); c(W(111), 'squeak', -12); c(W(114), 'squeak', -10, pitch=1.3); c(W(114, 0.12), 'flop', -15); c(slam - 0.22, 'whoosh', -14, dur=0.25)
c(slam, 'slam', -2.0, 0); c(slam + 0.01, 'boom', -15, 0); c(slam + 0.12, 'wobble', -24)
# ---- 11-13: the packed hall, the keys, the missing note
c(W(119), 'whoosh', -17, dur=1.2); c(W(120), 'crowd', -27, 0.4, dur=2.4)
for i, f in enumerate((1200, 1500, 1800, 1500, 2000, 1800, 1500, 1350)): c(W(129) + 0.36 * i, 'bell', -22, 0.6, pitch=f)
c(W(144), 'downer', -18); c(W(144, 0.15), 'heartbeat', -14, 0.7, dur=1.6, rate=1.6)
# ---- 14, 15: the manager remembers
c(W(145, 0.1), 'gasp', -19, pitch=140); c(W(148), 'pop', -12)
for i, t in enumerate((W(151), W(154), W(157))): c(t, 'handclap', -14 + i, 0.75); c(t + 0.02, 'chime', -24)
# ---- 16: at the door
c(W(159, -0.6), 'creak', -17, dur=0.7); c(W(166), 'handclap', -19, 0.6, pitch=0.6); c(W(166, 0.36), 'handclap', -21, 0.6, pitch=0.6)
# ---- 17: HERO the manager's clap
steps(W(173, -0.9), W(175), -22, 0.24); claps(W(185), 2.0); c(W(185, 0.2), 'crowd', -20, 0.6, dur=1.0)
# ---- 18: the note
for i in range(6): c(W(188, -0.1) + 0.1 * i, 'creak', -25, 0.6, dur=0.18)
c(W(189), 'gasp', -18, pitch=240); c(W(197), 'bell', -9, 0.8, pitch=2100); c(W(197, 0.05), 'chime', -17); c(W(199, 0.3), 'sting_win', -19)
# ---- 19: HERO the handbag again
c(W(200, 0.05), 'yell', -21, pitch=300); c(bag2 - 0.4, 'whoosh', -10, dur=0.45); c(bag2, 'thud', -1, 0); c(bag2, 'handclap', 0, 0, pitch=0.65); c(bag2 + 0.08, 'boing', -11); c(bag2 + 0.22, 'slam', -10, 0.75); c(bag2 + 0.3, 'whoosh', -9, dur=0.9); c(land2, 'flop', -6); c(land2 + 0.02, 'rustle', -9, dur=0.9)
# ---- 20: the step
steps(W(222, -0.65), W(222, 0.2), -22); steps(END + 0.2, END + 1.35, -21, 0.22); c(W(220), 'rustle', -20, 0.6, dur=0.4); c(W(223), 'paper', -14); c(W(226, 0.2), 'paper', -17); c(W(228, 0.1), 'chuckle', -19, pitch=150); c(END + 0.35, 'handclap', -9, 0); c(END + 0.75, 'whoosh', -12, 0, dur=0.6)
music = {'style': 'score', 'loop': LEN, 'seed': 37, 'gain_db': -20.5, 'chords': ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A', 'D', 'A', 'Bm', 'G', 'Em', 'A', 'D', 'Bm', 'G', 'D', 'Em', 'A', 'Bm', 'G', 'A', 'D', 'G', 'D', 'Em', 'A', 'D', 'G', 'A', 'D'], 'hits': [round(x, 2) for x in (W(5), land1, slam, W(185), bag2)], 'lead': [24, 30],
         'breaks': [[W(4, -0.1), W(5, 0.8), 0.15], [W(140, -0.3), W(151), 0.08], [W(185, -0.6), W(188), 0.1], [slam - 0.3, slam + 0.6, 0.1]]}
tension = [[0, 0.75], [W(5), 0.9], [W(24), 0.6], [shove, 0.85], [W(38), 0.4], [bag1, 0.7], [W(49), 0.35], [W(62), 0.4], [W(84), 0.85], [W(86), 0.75], [slam, 0.9], [W(119), 0.35], [W(134), 0.55], [W(140), 0.85], [W(145), 0.6], [W(157), 0.7], [W(165), 0.45], [W(180), 0.7], [W(185), 1.0], [W(197), 0.5], [bag2, 0.9], [W(213), 0.35], [END, 0.4], [LEN, 0.75]]
fxonly = len(sys.argv) > 1 and sys.argv[1] == 'fx'
if fxonly: music = None
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 220, **({'music': music} if music else {'music': {'style': 'score', 'loop': LEN, 'seed': 37, 'gain_db': -90, 'chords': ['D'] * 32}}), 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
