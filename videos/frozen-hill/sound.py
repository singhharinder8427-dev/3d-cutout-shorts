#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects made in code, every one on the picture's own time (words.json; events as in map.js).
Heroes (Standing Order 28): the snap and the slide (37.6 to 38.5), the creak (46.9 to 47.7), the freezer's flywheels (2.0 to 3.6), the gulp (9.5 to 10.9), the bump (68.7 to 69.9).
Run: sound.py, then tools/audio/mix.py videos/frozen-hill. `sound.py fx` writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 1.45, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.85, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
clank, start, slide, gulp = W(6, 0.1), W(9), W(27), W(30, 0.1); blows = [W(49, 0.05), W(51, 0.02), W(52, 0.02)]; tink = [W(65, 0.12), W(66, 0.1)]
timber, pat, groan, bend, snap, valve, brine, rush, frost, hard = W(90, 0.05), W(101), W(108), W(109), W(111, 0.03), W(113), W(117), W(120), W(125, 0.05), W(133, 0.05)
leanT, creakT, stop, grab, stuck, cards, wide, pour, flip, brick = W(138), W(141), W(143, 0.05), W(146, 0.12), W(156), W(178), W(181), W(192), W(197), W(199)
off, slide2, bump, give, crack = W(214), W(219), W(223, 0.03), W(238, 0.1), W(239, 0.25)
# ---- air: insects in the heat, wind in the canyon, night crickets, winter wind, spring birds
c(0, 'crickets', -28, 0.4, dur=7, vol=[[0, 0.8], [6, 1], [7, 0]]); c(0, 'wind', -31, 0.4, dur=8); c(W(53), 'wind', -24, 0.4, dur=5); c(W(71), 'wind', -30, 0.4, dur=6); c(W(104), 'crickets', -23, 0.4, dur=8.5, vol=[[0, 0], [0.5, 1], [3.0, 1], [3.1, 0.1], [5, 0.5], [8.5, 0]]); c(W(159), 'wind', -22, 0.4, dur=6); c(W(200), 'wind', -21, 0.5, dur=3.6); c(W(210), 'birds', -24, 0.4, dur=9)
# ---- 1: wrench, clank, HERO the flywheels, the man on planks
c(0.0, 'ratchet', -11, dur=0.4); c(0.02, 'squeak', -17); c(0.78, 'ratchet', -12, dur=0.4); c(1.3, 'creak', -14, dur=0.4); c(clank, 'clang', -5.5, 0.7); c(clank, 'clank', -6, 0.7); c(clank + 0.25, 'whoosh', -13, dur=0.8)
c(start - 0.35, 'engine', -6, 0.74, dur=3.4); c(start - 0.2, 'turbine', -14, 0.7, dur=3.2, up=0.9, down=1.2)
for i in range(9): c(start + 0.05 + 0.27 * i, 'slam' if i % 2 == 0 else 'clank', -1.2 - 0.7 * i, 0.76)
c(W(15), 'whoosh', -13, dur=1.0); c(W(17), 'cheer', -17); c(5.2, 'squelch', -7, dur=0.5); c(5.22, 'flop', -11); c(W(20), 'whoosh', -15, dur=0.7)
# ---- 2: the hill lets go; HERO the gulp
c(E(22), 'whoosh', -14, dur=0.6); c(W(23, 0.1), 'rocks', -18, dur=0.8); c(W(25), 'rocks', -15, dur=0.9); c(slide - 0.35, 'rumble', -7, 0.62, dur=3.3); c(slide - 0.05, 'earth', -7, 0.6, dur=2.4); c(slide, 'squelch', -11, dur=1.0); c(slide + 0.6, 'squelch', -9, dur=1.0); c(W(28, -0.05), 'yell', -17, pitch=190); c(W(28, 0.5), 'thud', -15); c(W(30), 'wood_scrape', -17, dur=0.6); c(W(30, 0.1), 'clank', -15); c(gulp - 0.1, 'squelch', -5, 0.65, dur=0.6); c(gulp + 0.12, 'gulp', -1, 0.75); c(gulp + 0.36, 'pop', -4, 0.75); c(gulp + 0.4, 'squelch', -12, dur=0.4); c(E(33, 0.02), 'gasp', -15, pitch=180)
# ---- 3, 4: he roars; the hammer
c(W(38), 'boing', -20); c(E(37, 0.02), 'snort', -19); c(W(45), 'squeak', -16); c(W(46), 'squeak', -17, pitch=1.3); c(E(46, 0.02), 'chuckle', -12, pitch=185); c(E(46, 0.05), 'whoosh', -15, dur=0.5)
for i, b in enumerate(blows): c(b - 0.14, 'whoosh', -17, dur=0.2); c(b, 'clang', -7 - i * 0.5, 0.75); c(b, 'thud', -13); c(b + 0.02, 'clank', -11)
c(E(52, 0.05), 'whoosh', -12, dur=0.9)
# ---- 5: over to the dam, down into the pit
c(W(57), 'creak', -20, dur=0.8); c(W(61), 'whoosh', -12, dur=1.3); c(W(63), 'downer', -17, dur=0.9)
for t in tink: c(t, 'ice_ping', -5, 0.7); c(t, 'rock_crack', -12)
c(tink[1] + 0.25, 'laugh', -19, pitch=310, n=3)
for i in range(6): c(W(67, 0.2 + 0.24 * i), 'drip', -12, 0.5)
c(W(68, 0.1), 'gasp', -18, pitch=300)
# ---- 6: it creeps
c(E(70, 0.05), 'whoosh', -12, dur=0.9); c(W(72), 'hum', -15, 0.5, dur=4.3); c(W(72), 'tracks', -19, 0.5, dur=3.5); c(W(72, 0.1), 'earth', -16, dur=0.8); c(W(73), 'rumble', -14, 0.55, dur=5.0); c(W(75, 0.1), 'earth', -10, dur=0.7); c(W(75, 0.3), 'howl', -21, pitch=230); c(W(77), 'squelch', -12, dur=0.9); c(W(79), 'squelch', -12, dur=0.9); c(W(81), 'squelch', -10, dur=0.8); c(W(81, 0.15), 'creak', -14, dur=0.4)
for i in range(9): c(W(77) + 0.2 * i, 'tick', -12, 0.6)
c(W(84, 0.1), 'bell', -15); c(W(84, 0.24), 'bell', -15); c(E(84, 0.2), 'thud', -14)
# ---- 7: the wall; the bottle
c(W(86), 'winch', -15, dur=0.9); c(W(88), 'heave' if False else 'creak', -15, dur=0.6); c(timber, 'timber', -5, 0.6); c(timber, 'boom', -13, 0.6); c(timber + 0.03, 'thud', -9, pitch=90); c(W(91), 'laugh', -18, pitch=185, n=3); c(W(95), 'whoosh', -15, dur=0.3); c(W(96), 'squeak', -12); c(W(100), 'clicks', -11, n=1); c(W(100, 0.05), 'squeak', -14)
for t in (pat, pat + 0.24): c(t, 'flop', -11); c(t, 'squeak', -16)
c(E(103, 0.05), 'chuckle', -17, pitch=185)
for i in range(6): c(33.6 + 0.2 * i, 'footsteps', -21, n=1, dur=0.2)
# ---- 8: HERO the night the wall breaks
c(W(105, -0.05), 'clicks', -8, n=1); c(W(105), 'hum', -23, 0.4, dur=3); c(W(106), 'snuffs', -20, n=1)
c(groan + 0.35, 'steelgroan', -14, dur=0.7); c(groan + 0.3, 'timber', -14); c(groan + 0.3, 'creak', -9, dur=0.8); c(groan, 'rumble', -16, dur=2.1); c(bend + 0.25, 'creak', -8, dur=0.7); c(bend + 0.3, 'timber', -12); c(bend, 'riser', -13, dur=0.9); c(bend + 0.1, 'gasp', -17, pitch=185)
for i in range(6): c(bend + 0.06 + 0.12 * i, 'ice_ping', -12, pan=(-0.3, 0.3, 0, -0.2, 0.4, 0.1)[i])
c(snap, 'crash', 1, 0.82); c(snap, 'rock_crack', -3, 0.85); c(snap + 0.02, 'timber', -2, 0.8); c(snap + 0.1, 'boom', -5, 0.8); c(snap + 0.08, 'earth', 2.5, 0.9, dur=0.85); c(snap + 0.05, 'rumble', 1.5, 0.9, dur=1.05); c(snap + 0.2, 'rocks', 0, 0.8, dur=1.2); c(snap + 0.25, 'squelch', -3, 0.7, dur=1.2); c(snap + 0.15, 'scream', -15, pitch=190); c(snap + 0.9, 'squelch', -15, dur=0.8)
for i in range(7): c(snap + 0.08 + 0.105 * i, 'footsteps', -14, n=1, dur=0.15)
# ---- 9: the valve, the brine
c(valve, 'squeak', -8); c(valve + 0.1, 'ratchet', -11, dur=0.4); c(valve + 0.5, 'squeak', -9); c(valve + 0.55, 'ratchet', -12, dur=0.35); c(brine - 0.05, 'jet', -13, 0.75, dur=2.4); c(brine, 'water_rush', -11, 0.75, dur=2.6); c(brine + 0.1, 'glug', -11, n=6); c(rush, 'whoosh', -10, dur=0.7)
for i in range(7): c(rush + 0.1 + 0.11 * i, 'clank', -16 + (i % 2), pan=0.4 - 0.12 * i)
c(W(120), 'cheer', -21)
# ---- 10: the frost runs; clang
c(E(123, 0.02), 'whoosh', -14, dur=0.6)
for i in range(14): c(frost + 0.14 * i, 'ice_ping' if i % 3 else 'tinkle', -12 - (i % 4), pan=0.5 - 0.05 * i)
c(frost, 'sizzle', -18, dur=2.2); c(W(129), 'ice_groan', -14); c(W(130), 'counter', -17, dur=1.0) ; c(hard - 0.16, 'whoosh', -15, dur=0.2); c(hard, 'clang', -7.5, 0.78); c(hard, 'ice_ping', -9); c(hard + 0.06, 'wobble', -11, dur=0.8); c(E(135, 0.02), 'gasp', -17, pitch=230)
# ---- 11: HERO the creak, and then nothing
c(leanT - 0.1, 'rumble', -9, dur=1.9); c(leanT, 'earth', -9, 0.6, dur=1.0); c(creakT + 0.3, 'ice_groan', -4.5, 0.9); c(creakT + 0.36, 'steelgroan', -7, 0.84, dur=0.5); c(creakT + 0.36, 'creak', -4, 0.84, dur=0.45); c(creakT + 0.38, 'rock_crack', -6); c(creakT + 0.1, 'tinkle', -12); c(stop, 'thud', -11, pitch=90)
for i, t in enumerate((0.12, 0.34, 0.54, 0.72, 0.88)): c(stop + 0.08 + t, 'clicks', -14 - i, n=1)
c(stop + 0.55, 'breath', -14)
# ---- 12: his hand
c(W(144), 'whoosh', -17, dur=0.4); c(W(145), 'snuffs', -18, n=2); c(grab, 'clank', -11); c(W(151), 'chuckle', -19, pitch=185); c(stuck, 'sizzle', -9, dur=0.6); c(stuck + 0.02, 'ice_ping', -7); c(stuck + 0.05, 'rock_crack', -13); c(stuck + 0.3, 'yell', -17, pitch=185)
for t in (stuck + 0.42, stuck + 0.68): c(t, 'twang', -12); c(t, 'clank', -15); c(t + 0.05, 'footsteps', -15, n=1, dur=0.2)
# ---- 13: the whole hill; the cards
c(E(158), 'whoosh', -10, dur=1.8); c(W(170), 'chime', -20)
for i in range(7): c(cards - 0.1 + 0.11 * i, 'flop', -10, pan=-0.5 + 0.16 * i)
c(wide, 'cheer', -9, 0.6); c(wide + 0.1, 'crowd', -15, 0.55, dur=1.0)
for t in (54.2, 55.0, 55.8, 56.6): c(t, 'twang', -22)
# ---- 14: mud and brick
c(E(181, 0.02), 'whoosh', -9, dur=0.9); c(59.0, 'clank', -16); c(W(188, 0.1), 'squelch', -9, dur=0.5); c(pour, 'glug', -6, n=5); c(pour + 0.1, 'squelch', -6, dur=0.8); c(pour + 0.4, 'squelch', -10, dur=0.5); c(pour + 0.5, 'howl', -21, pitch=185); c(W(194), 'ice_ping', -12); c(60.44, 'clank', -14); c(flip - 0.1, 'whoosh', -15, dur=0.25); c(flip + 0.1, 'thud', -8); c(brick - 0.1, 'squeak', -14); c(brick, 'thud', -8, pitch=110)
for d in (0.34, 0.55): c(brick + d, 'knock', -5, n=1)
# ---- 15: winter
for i in range(5): c(61.55 + 0.165 * i, 'snow_steps', -13, n=1)
for i in range(5): c(W(201) + 0.2 * i, 'clicks', -19, n=1)
c(W(203, 0.02), 'sweep_broom', -16); c(W(203, 0.05), 'chime', -18); c(W(204, 0.1), 'flop', -16); c(E(204, 0.05), 'whoosh', -12, dur=0.9); c(W(205), 'winch', -14, dur=1.3); c(W(207), 'rocks', -11, dur=1.3); c(W(207), 'squelch', -9, dur=1.1); c(W(206), 'rumble', -15, 0.5, dur=1.5)
for i in range(6): c(W(206) + 0.1 + 0.2 * i, 'thud', -14, pitch=90)
# ---- 16: the switch; HERO the bump
c(W(210), 'whoosh', -13, dur=0.9); c(off - 0.9, 'engine', -12, 0.5, dur=1.0); c(off, 'clank', -5); c(off, 'spit', -11); c(off + 0.02, 'turbine', -12, 0.55, dur=1.6, up=0.05, down=1.5); c(off + 0.1, 'downer', -14, dur=1.2); c(slide2 - 0.5, 'rumble', -11, dur=2.3); c(slide2 - 0.3, 'squelch', -12, dur=1.0); c(slide2 + 0.3, 'earth', -12, dur=1.0); c(bump, 'boom', -5, 0.9); c(bump, 'thud', -3, 0.9, pitch=95); c(E(225, -0.02), 'thud', -4, 0.9, pitch=80); c(bump + 0.1, 'squelch', -4, 0.84, dur=1.0); c(bump + 0.1, 'earth', -8, dur=1.2)
for i, d in enumerate((0.05, 0.38, 0.72, 1.05)): c(bump + d, 'clank', -11 - 2 * i); c(bump + d, 'ice_ping', -13 - 2 * i)
c(E(225, 0.0), 'squelch', -5, 0.7, dur=0.4); c(E(225, 0.03), 'chuckle', -15, pitch=300)
# ---- 17: the yard
c(W(226), 'whoosh', -14, dur=0.6); c(W(226), 'fire', -21, 0.45, dur=5.2); c(W(228), 'weep', -20, pitch=185); c(W(231, 0.2), 'clank', -15); c(W(236), 'chime', -15); c(give + 0.05, 'sizzle', -9, dur=1.2); c(give, 'squeak', -12); c(crack, 'rock_crack', -4); c(crack, 'ice_ping', -6); c(crack + 0.42, 'glass', -11); c(crack + 0.44, 'thud', -9); c(crack + 0.5, 'bliss' if False else 'chuckle', -13, pitch=190); c(crack + 0.62, 'squeak', -14)
for i in range(3): c(END + 0.55 + 0.17 * i, 'footsteps', -15, n=1, dur=0.2)
c(END + 0.55, 'whoosh', -12, dur=0.8); c(LEN - 0.3, 'squeak', -16)
# ---- the band: dry, cheeky, hushed for the break and the silence after "stops"
music = {'style': 'score', 'loop': LEN, 'seed': 73, 'gain_db': -19, 'chords': ['G', 'C', 'D', 'G', 'Em', 'C', 'G', 'D', 'G', 'C', 'Am', 'D', 'Em', 'C', 'Am', 'B', 'Em', 'D', 'C', 'D', 'G', 'C', 'G', 'D', 'C', 'G', 'Am', 'Em', 'C', 'D', 'G', 'D'], 'hits': [round(x, 2) for x in (clank, timber, snap, hard, bump)], 'lead': [21, 24],
         'breaks': [[gulp - 0.05, gulp + 0.75, 0.15], [W(34), W(37), 0.35], [groan, snap + 0.95, 0.12], [creakT - 0.05, stop + 0.95, 0.05], [stuck - 0.05, stuck + 0.5, 0.25], [bump - 0.05, bump + 1.1, 0.2], [give - 0.05, END + 0.1, 0.35]]}
tension = [[0, 0.7], [start, 0.9], [W(13), 0.7], [W(20), 0.6], [slide, 0.8], [gulp, 0.9], [W(34), 0.45], [W(43), 0.4], [blows[0], 0.6], [W(56), 0.5], [W(62), 0.7], [W(66), 0.5], [W(69), 0.6], [W(74), 0.7], [W(84), 0.85], [W(87), 0.55], [timber, 0.7], [W(95), 0.45], [W(104), 0.5], [groan, 0.8], [snap, 1.0], [valve, 0.95], [rush, 0.95], [frost, 0.85], [hard, 0.9], [leanT, 0.8], [creakT, 0.9], [stop, 0.3], [W(146), 0.45], [stuck, 0.7], [W(163), 0.65], [W(172), 0.8], [wide, 0.95], [W(184), 0.45], [pour, 0.55], [brick, 0.6], [W(201), 0.45], [W(207), 0.8], [W(211), 0.6], [off, 0.45], [slide2, 0.8], [bump, 0.95], [W(227), 0.4], [W(236), 0.55], [END, 0.5], [LEN, 0.7]]
fxonly = len(sys.argv) > 1 and sys.argv[1] == 'fx'
if fxonly: music = None
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 260, **({'music': music} if music else {'music': {'style': 'score', 'loop': LEN, 'seed': 73, 'gain_db': -90, 'chords': ['G'] * 32}}), 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
