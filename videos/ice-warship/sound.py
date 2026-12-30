#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects made in code, every one on the picture's own time (words.json; events as in map.js).
Heroes (Standing Order 28): the two planes (8.9), the shot with the bursting ice (36.9), the bang (43.4), the angry bee (45.0 to 47.4).
Run: sound.py, then tools/audio/mix.py videos/ice-warship. `sound.py fx` writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 1.4, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.78, **k):
    duck = duck if 36.8 < t < 36.96 or 43.3 < t < 43.44 else max(duck, 0.62)      # everything dips under the voice; the two shots fall in its gaps
    S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
splash, sink, yank, slab, flag, rain, shot1, water, pulp, paper, opn, shot2, bounce, buzz, clink, under, snap, shake = W(37, -0.02), W(48), W(54), W(66), W(70, 0.05), W(77, -0.15), W(110, -0.03), W(117), W(121), W(125), W(128, -0.02), W(129), W(132), W(135), W(143), W(214), W(219), W(230)
# ---- air: a summer lake
c(0, 'birds', -29, 0.4, dur=14); c(0, 'water_rush', -33, 0.4, dur=14); c(W(61), 'birds', -30, 0.4, dur=18); c(W(144), 'crickets', -25, 0.4, dur=11, vol=[[0, 0], [0.4, 1], [8, 0.8], [11, 0]]); c(W(185), 'birds', -29, 0.4, dur=14); c(W(221), 'crickets', -29, 0.4, dur=5.4, vol=[[0, 0], [0.6, 1], [4.6, 0.8], [5.4, 0]])
# ---- 1: the pick on ice, chips in the water; ice in the lemonade; HERO the planes
def picks(a, b, g):
    n = 0
    while True:
        t = 0.16 + 0.52 * n if a < 40 else LEN - 0.36 - 0.52 * n
        n += 1
        if (a < 40 and t > b) or (a > 40 and t < a): break
        if a <= t <= b: k = g(t) + (2.5 if t < 0.8 else -4); c(t, 'ice_ping', k, 0.6); c(t, 'rock_crack', k - 5, 0.6); c(t + 0.05, 'tinkle', k - 7, 0.6)
picks(0, 5.7, lambda t: -8 if t < 2.6 else -15)
c(0, 'whoosh', -13, dur=0.9); c(0.7, 'splash', -19); c(W(6), 'whoosh', -15, dur=1.0); c(W(9), 'wind', -21, 0.5, dur=2.4); c(W(12), 'chime', -21); c(W(16), 'whoosh', -17, dur=0.6); c(W(18, 0.25), 'drip', -6, 0.3); c(W(18, 0.27), 'ice_ping', -13, 0.4); c(W(18, 0.4), 'chuckle', -21, pitch=230)
c(6.9, 'propplane', -6, 0.92, dur=3.4, vol=[[0, 0.02], [0.9, 0.12], [1.5, 0.42], [2.0, 1], [2.35, 0.95], [2.8, 0.4], [3.4, 0.05]], rpm=[[0, 1.05], [2.0, 1.05], [2.3, 0.9], [3.4, 0.82]], air=0.6); c(7.0, 'propplane', -5, 0.95, dur=3.4, vol=[[0, 0.02], [1.0, 0.12], [1.7, 0.4], [2.15, 1], [2.5, 0.9], [3.0, 0.35], [3.4, 0.05]], rpm=[[0, 0.96], [2.2, 0.96], [2.5, 0.84], [3.4, 0.78]], air=0.4); c(8.7, 'whoosh', -10, 0.6, dur=1.0)
# ---- 2 and 3: he laughs, the cap goes
c(E(28), 'laugh', -12, pitch=165, n=4); c(E(31), 'laugh', -15, pitch=165, n=3); c(W(29, 0.1), 'flop', -17); c(W(34, -0.12), 'slidewhistle', -20, 0.6, dur=0.55); c(splash, 'splash', -5, 0.6); c(splash + 0.02, 'flop', -10); c(splash + 0.25, 'glug', -17, n=2); c(E(37, 0.02), 'gasp', -14, pitch=165); c(E(43, 0.02), 'laugh', -12, pitch=165, n=4); c(E(43, 0.1), 'slurp', -19)
# ---- 4: the toy war
c(E(43, 0.12), 'whoosh', -14, dur=0.6); c(W(46, -0.05), 'glug', -15, n=3); c(W(46, 0.35), 'beep', -20, n=2, gap=0.35)
for t in (sink, sink + 1.42): c(t, 'pop', -8); c(t + 0.02, 'splash', -14); c(t + 0.35, 'glug', -14, n=4)
c(W(50, -0.1), 'weep', -23, pitch=300); c(W(52), 'propplane', -14, 0.7, dur=0.75, vol=[[0, 0.3], [0.5, 1], [0.75, 0.2]], rpm=[[0, 1.7], [0.75, 1.9]]); c(yank, 'twang', -7); c(yank + 0.03, 'twang', -11, pitch=260); c(yank + 0.1, 'gasp', -18, pitch=300); c(W(56), 'whoosh', -17, dur=0.6); c(W(58), 'hubcap_roll', -19, dur=0.75); c(W(60, 0.03), 'clank', -9)
# ---- 5: the slab, the race, 150 planes
for i in range(6): c(21.0 + 0.215 * i, 'footsteps', -17, n=1, dur=0.2)
c(slab + 0.1, 'splash', -7); c(slab + 0.14, 'wave', -15, dur=1.0, rise=0.2); c(W(68), 'ice_groan', -20); c(flag, 'clicks', -10, n=1); c(flag, 'ice_ping', -14); c(W(71, -0.1), 'whoosh', -9, dur=1.1); c(W(72), 'propplane', -17, 0.7, dur=1.0, vol=[[0, 0.2], [0.5, 1], [1.0, 0.1]], rpm=[[0, 1.6], [1.0, 1.5]])
for i in range(16): c(rain + 0.42 + 1.05 * i / 16, 'clicks', -15 + (i % 3), n=1, pan=(-0.5, 0.3, 0.0, 0.5, -0.2)[i % 5])
c(rain, 'propplane', -16, 0.7, dur=1.8, vol=[[0, 0.3], [0.7, 1], [1.8, 0.1]], rpm=[[0, 1.8], [1.8, 1.5]]); c(E(78, -0.1), 'cheer', -15)
# ---- 6: the chair, the glass, the straw
for i in range(8): c(28.74 + 0.165 * i, 'footsteps', -15, n=1, dur=0.2)
c(28.9, 'wood_scrape', -13, dur=1.2); c(30.16, 'thud', -13); c(30.56, 'thud', -8, pitch=120); c(30.6, 'creak', -13, dur=0.5); c(W(89), 'chime', -17); c(W(92, 0.1), 'clicks', -9, n=1); c(W(92, 0.12), 'ice_ping', -17); c(E(97, 0.03), 'chuckle', -13, pitch=165); c(E(97, 0.1), 'whoosh', -14, dur=0.7)
# ---- 7: HERO the shot and the bursting ice
c(W(104, 0.05), 'ratchet', -15, dur=0.2); c(W(105, 0.02), 'clicks', -6, n=1); c(W(106), 'gasp', -21, pitch=290); c(shot1, 'backfire', 1.8, 0.2); c(shot1, 'boom', -18, 0.5); c(shot1 + 0.02, 'glass', -4, 0.5); c(shot1 + 0.03, 'rock_crack', -8, 0.65); c(shot1 + 0.25, 'tinkle', -8, 0.5); c(shot1 + 0.55, 'tinkle', -13, 0.5); c(shot1 + 0.5, 'gasp', -15, pitch=290)
# ---- 8: water, pulp, paper; frost; the pin
for i in range(5): c(37.52 + 0.155 * i, 'footsteps', -14, n=1, dur=0.2)
c(W(114), 'pop', -14); c(W(114, 0.03), 'bell', -19); c(W(118, 0.0), 'ice_groan', -17); c(water, 'glug', -10, n=4); c(water, 'water_rush', -14, dur=0.5); c(pulp, 'squelch', -8, dur=0.5); c(pulp + 0.2, 'squelch', -10, dur=0.4); c(W(123), 'paper', -11); c(paper, 'paper', -12); c(W(126), 'squelch', -14, dur=0.3); c(W(124), 'sizzle', -20, dur=1.0); c(opn, 'pop', -9); c(opn + 0.24, 'clank', -12); c(opn + 0.25, 'thud', -7)
# ---- 9: HERO bang and bee
c(shot2, 'backfire', 4.5, 0.1); c(shot2, 'boom', -19, 0.4); c(shot2 + 0.04, 'thud', -16, 0.6); c(shot2 + 0.1, 'earth', -14, dur=0.5); c(shot2 + 0.1, 'bees', -17, 0.5, dur=0.75, vol=[[0, 0.5], [0.75, 1]], angry=0.9); c(bounce, 'boing', -9); c(bounce + 0.02, 'whoosh', -10, dur=0.7)
c(bounce, 'bees', -4.5, 0.52, dur=3.25, vol=[[0, 0.35], [0.5, 0.6], [1.0, 1], [1.5, 0.75], [1.9, 1], [2.4, 0.8], [2.9, 1], [3.2, 0.3], [3.25, 0]], angry=1.0); c(bounce + 0.1, 'propplane', -17, 0.6, dur=3.0, vol=[[0, 0.3], [0.8, 1], [2.6, 1], [3.0, 0]], rpm=[[0, 2.1], [0.7, 2.6], [1.3, 2.2], [1.9, 2.8], [2.5, 2.3], [3.0, 1.6]])
c(buzz + 0.1, 'scream', -16, pitch=190); c(W(138, 0.3), 'yell', -17, pitch=190)
for i in range(8): c(buzz + 0.16 + 0.242 * i, 'thud', -15, pitch=130)
c(clink + 0.05, 'ice_ping', -7, 0.7); c(clink + 0.08, 'clank', -13, 0.7); c(clink + 0.2, 'ice_ping', -13, 0.4)
# ---- 10: July, August, the lobster
c(E(143, 0.05), 'whoosh', -16, dur=0.6); c(W(145, -0.02), 'riser', -14, dur=0.5); c(W(145, 0.05), 'sizzle', -15, dur=0.7); c(W(146), 'rip', -7, dur=0.25); c(W(146, 0.1), 'paper', -13); c(W(147, -0.15), 'ratchet', -17, dur=0.2); c(W(147, 0.05), 'pop', -5); c(W(147, 0.08), 'spit', -12); c(W(151), 'riser', -17, dur=0.5); c(W(153), 'sizzle', -9, dur=1.3); c(W(155), 'squeak', -17); c(E(155, 0.02), 'howl', -21, pitch=170)
# ---- 11: skates in August
c(W(156), 'whoosh', -15, dur=0.8)
for t, p in ((52.9, -0.2), (53.35, 0.2), (53.8, -0.1), (54.25, 0.3)): c(t, 'sizzle', -14, dur=0.4, pan=p)
c(W(166, -0.1), 'whoosh', -13, dur=0.5); c(W(165), 'laugh', -19, pitch=300, n=3); c(W(166, 0.45), 'ice_ping', -11)
# ---- 12: the heaps
c(E(166, 0.05), 'whoosh', -14, dur=0.7); c(W(172), 'crickets', -26, 0.4, dur=1.5); 
for i in range(3): c(W(177, 0.12 + 0.13 * i), 'glug', -13, n=3, pan=(-0.2, 0.2, 0.4)[i])
c(W(178), 'water_rush', -18, 0.5, dur=1.0); c(W(184, -0.08), 'knock', -5, n=3); c(E(184, 0.05), 'gasp', -20, pitch=210)
# ---- 13: the tape, the trout, the crew
c(E(184, 0.1), 'whoosh', -14, dur=0.9); c(W(191, -0.05), 'whoosh', -15, dur=0.25); c(W(191, 0.02), 'twang', -7); c(W(195), 'ice_ping', -13); c(W(196, 0.1), 'boing', -20); c(W(197), 'crowd', -20, 0.55, dur=1.3); c(W(198), 'whisper', -17, dur=0.6); c(W(198, 0.02), 'rip', -17, dur=0.2); c(W(202), 'gasp', -15, pitch=230); c(E(202, 0.03), 'whoosh', -15, dur=0.6)
# ---- 14: too much steel; the silver plane
c(W(207), 'sting_dark', -20)
for i, t in enumerate((W(210), W(213, -0.14), W(214))): c(t, 'clank', -9 + i); c(t + 0.02, 'clang', -15)
c(under, 'ice_groan', -14); c(under + 0.15, 'splash', -10); c(under + 0.3, 'glug', -13, n=6); c(under + 0.2, 'sizzle', -16, dur=0.9); c(under + 0.1, 'gasp', -17, pitch=230)
c(W(216, -0.1), 'propplane', -10, 0.6, dur=2.7, vol=[[0, 0.1], [0.5, 0.5], [0.78, 0.7], [1.0, 1], [1.5, 0.8], [2.0, 0.4], [2.7, 0]], rpm=[[0, 0.6], [0.6, 1.5], [1.2, 2.0], [2.7, 1.7]]); c(snap, 'twang', -6); c(W(218), 'cheer', -17)
# ---- 15, 16: he waits
c(shake - 0.02, 'cowbell', -24, 0.4)
for i in range(7): c(shake + 0.03 + 0.09 * i, 'ice_ping', -11 - (i % 2) * 2, 0.7)
c(W(234, 0.02), 'slurp', -8, 0.5); c(E(236, 0.02), 'slurp', -11, 0.5); c(E(238, 0.06), 'chirp' if False else 'squeak', -13, pitch=1.5); c(E(238, 0.2), 'squeak', -15); c(E(238, 0.1), 'howl', -20, pitch=165)
c(75.45, 'whoosh', -9, dur=0.9); picks(75.0, LEN - 0.1, lambda t: -13)
# ---- the band: light and cheeky, a hush for the shots, major at the end
music = {'style': 'score', 'loop': LEN, 'seed': 51, 'gain_db': -18, 'chords': ['D', 'G', 'A', 'D', 'G', 'D', 'Em', 'A', 'Bm', 'G', 'D', 'A', 'G', 'D', 'Em', 'A', 'Bm', 'A', 'G', 'A', 'D', 'G', 'D', 'A', 'G', 'D', 'Em', 'Bm', 'G', 'A', 'D', 'A'], 'hits': [round(splash, 2), round(slab, 2), round(shot1, 2), round(shot2, 2), round(under, 2)], 'lead': [21, 24],
         'breaks': [[W(38), E(43), 0.3], [W(105), shot1 + 1.0, 0.08], [W(127), shot2 + 0.7, 0.08], [clink - 0.05, clink + 0.6, 0.15], [W(206), W(209), 0.35], [W(230) - 0.1, END + 0.1, 0.2]]}
tension = [[0, 0.75], [W(9), 0.7], [W(18), 0.45], [W(21), 0.6], [8.9, 0.9], [W(28), 0.45], [splash, 0.7], [W(38), 0.4], [W(46), 0.6], [sink, 0.75], [yank, 0.8], [W(60), 0.35], [W(63), 0.5], [slab, 0.7], [W(71), 0.85], [rain + 0.6, 0.95], [W(80), 0.45], [W(93), 0.4], [W(104), 0.65], [shot1, 1.0], [W(112), 0.35], [W(117), 0.55], [W(127), 0.75], [shot2, 1.0], [buzz, 0.95], [clink, 0.6], [W(145), 0.6], [W(152), 0.7], [W(158), 0.5], [W(166), 0.65], [W(175), 0.4], [W(184), 0.5], [W(189), 0.65], [W(198), 0.45], [W(203), 0.4], [W(210), 0.6], [under, 0.8], [W(216), 0.6], [snap, 0.9], [W(225), 0.45], [END, 0.35], [LEN, 0.75]]
fxonly = len(sys.argv) > 1 and sys.argv[1] == 'fx'
if fxonly: music = None
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 220, **({'music': music} if music else {'music': {'style': 'score', 'loop': LEN, 'seed': 51, 'gain_db': -90, 'chords': ['D'] * 32}}), 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
