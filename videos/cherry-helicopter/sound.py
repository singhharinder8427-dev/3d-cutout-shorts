"""Writes audio.json: every effect lands on the picture's own time (words.json + the cues in route.js / scene.js). Run: python3 videos/cherry-helicopter/sound.py
The helicopter's loudness (heli_volume.json: [[T, 0..1 by distance to the lens, rotor speed]]) was measured from route.js."""
import json, os
V = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); LEN = 74.5; S = []
def c(t, kind, gain, duck=True, **k): S.append({'t': round(t, 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
# ---- the helicopter, in the stretches where it flies
H = json.load(open(V + '/heli_volume.json'))
for a, b, g in [(0, 24.0, -5), (W(109) - 0.4, W(204), -6), (W(208), LEN, -5)]:
    k = [x for x in H if a - 0.01 <= x[0] <= b + 0.21]; c(a, 'heli', g, 0.5, dur=round(b - a, 2), vol=[[round(x[0] - a, 2), round(x[1] ** 0.6, 3)] for x in k], spin=[[round(x[0] - a, 2), x[2]] for x in k])
# ---- 1-2: the spray can, the blast, hats, ladders, the dive
c(W(15, 0.2), 'clank', -12); c(W(15, 0.75), 'clank', -19, pitch=1.2); c(W(18, -0.05), 'wind', -17, dur=1.6); c(W(19), 'splash', -17, dur=0.7); c(W(21), 'whoosh', -14, dur=0.5)
c(W(22, -0.03), 'gasp', -20, pitch=300); c(W(22, 0.05), 'whoosh', -17, dur=0.35); c(W(24, 0.6), 'slam', -10); c(W(24, 0.8), 'crash', -9); c(W(24, 0.95), 'tinkle', -22, dur=0.8, n=14)
c(W(24, -0.02), 'creak', -18, dur=0.5); c(W(25), 'sob', -21, pitch=300); c(W(28, -0.03), 'scream', -21, pitch=260); c(W(28, 0.25), 'thud', -13); c(W(29, 0.05), 'thud', -15); c(W(31, 0.02), 'creak', -18, dur=0.6); c(W(31, 0.32), 'whoosh', -15, dur=0.5)
# ---- 3-4: the bill, the haircut, the howl, lower
c(W(32, 0.05), 'paper', -19, dur=0.7); c(W(37), 'paper', -20, dur=0.6); c(W(38, -0.06), 'whoosh', -6, dur=0.55); c(W(38, 0.05), 'boing', -13); c(W(39, 0.02), 'laugh', -18, pitch=290, n=6); c(W(43, 0.1), 'whoosh', -17, dur=0.45); c(W(49), 'downer', -19, dur=0.6)
# ---- 5: one cherry
c(W(50, 0.1), 'whoosh', -15, dur=0.5); c(W(58), 'tinkle', -18, dur=1.2, n=22); c(W(61), 'slurp', -12, dur=0.6); c(W(62), 'gulp', -13); c(W(65, -0.05), 'creak', -13, dur=0.75); c(W(68, -0.03), 'pop', -8, False); c(W(68), 'squelch', -10); c(W(68, 0.05), 'rip', -15, dur=0.25); c(W(69, 0.3), 'drip', -14)
# ---- 6: the long car
c(W(71, 0.1), 'whoosh', -15, dur=0.55); c(W(72), 'clicks', -17, n=2, gap=0.12); c(W(72, 0.1), 'creak', -19, dur=0.4); c(W(74, -0.15), 'footsteps', -18, n=3, gap=0.18); c(W(72, 0.25), 'car', -13, dur=1.1, up=False); c(W(78), 'shout', -18, pitch=170); c(W(78, 0.12), 'shout', -18, pitch=290); c(W(81), 'gasp', -18, pitch=190)
# ---- 7: dusk, the dryer
c(W(82), 'whoosh', -15, dur=0.55); c(W(84), 'birds', -26, dur=2.5); c(W(90, -0.06), 'clicks', -14, n=1); c(W(90), 'hairdryer', -12, 0.6, dur=round(W(96) - W(90) - 0.05, 2)); c(W(95, 0.15), 'chuckle', -19, pitch=290)
# ---- 8: up into the storm
c(W(98, 0.05), 'riser', -15, dur=0.75); c(W(98, 0.1), 'wind', -17, dur=1.6); c(W(100, -0.06), 'thunder', -11, dur=1.4); c(W(101, -0.02), 'thunder', -4, 0.35, dur=2.8); c(W(102, -0.05), 'whoosh', -13, dur=0.6); c(W(101, 0.05), 'rain', -11, 0.4, dur=round(W(108) - W(101) + 0.1, 2), a=0.3, r=0.35); c(W(102, 0.12), 'scream', -20, pitch=170); c(W(102, 0.3), 'flop', -14)
# ---- 9-10: it stops, it roars in, the water flies
c(W(108, 0.05), 'drip', -13); c(W(108, 0.3), 'drip', -17); c(W(111, -0.1), 'cheer', -18, dur=1.3); c(W(114, -0.25), 'whoosh', -13, dur=0.5)
c(W(119), 'whoosh', -15, dur=0.5); c(W(121), 'rustle', -13, dur=2.6); c(W(121, 0.1), 'wind', -15, dur=2.8); c(W(123), 'water_rush', -9, dur=2.0); c(W(125), 'splash', -11, dur=1.0); c(W(127), 'splash', -10, dur=1.0); c(W(128), 'yell', -20, pitch=240); c(W(128, 0.2), 'laugh', -20, pitch=260)
# ---- 11-12: red light, down, fuel, up
c(W(129, 0.1), 'whoosh', -15, dur=0.5); c(W(137), 'beep', -13, 0.3, n=5, gap=0.42); c(W(138, 0.35), 'backfire', -13); c(W(139), 'backfire', -12); c(W(140, 0.05), 'backfire', -11); c(W(142, -0.05), 'downer', -11, dur=0.95); c(W(142, 0.05), 'scream', -20, pitch=280); c(W(145, -0.02), 'impact', -6, 0.3); c(W(145, 0.02), 'squeak', -15, dur=0.6); c(W(145, 0.05), 'thud', -8)
c(W(147), 'footsteps', -8, n=10, gap=0.175); c(W(147, 0.1), 'clank', -20); c(W(149), 'clank', -21); c(W(151), 'cough', -21, pitch=170); c(W(152, 0.15), 'glug', -11, 0.35, n=5, gap=0.12); c(W(155, -0.02), 'clank', -11); c(W(156, -0.1), 'yell', -19, pitch=170); c(W(162, -0.02), 'riser', -17, dur=0.6); c(W(162), 'cheer', -20, dur=1.0)
# ---- 13: her cherries go
c(W(163), 'whoosh', -12, dur=0.7); c(W(166), 'slurp', -18, dur=0.4); c(W(168), 'creak', -15, dur=0.8)
for r in (0, 2, 3, 5, 7): c(W(170, -0.03) + r * 0.14, 'pop', -9 - (r % 3), 0.4)
c(W(170), 'squelch', -15, dur=0.4)
c(W(172, 0.1), 'splash', -16, dur=0.4); c(W(173, 0.02), 'scream', -16, pitch=300)
# ---- 14: his are dry
c(W(174, 0.05), 'whoosh', -14, dur=0.6); c(W(176), 'chime', -17); c(W(178), 'squeak', -16, dur=0.35, n=2); c(W(179), 'chime', -14); c(W(179, 0.1), 'tinkle', -20, dur=0.7, n=12); c(W(181, 0.02), 'rock_crack', -20); c(W(181, 0.12), 'gulp', -17)
# ---- 15: the watch, the acre, the tractor
c(W(183), 'whoosh', -14, dur=0.8); c(W(186), 'clicks', -15, n=1); c(W(188), 'clock', -17, dur=1.4); c(W(188, 0.05), 'whoosh', -14, dur=0.7); c(W(193), 'bell', -19); c(W(195, 0.1), 'whoosh', -13, dur=0.6); c(W(197, -0.3), 'engine', -10, dur=2.3); c(W(200), 'creak', -18, dur=0.9); c(W(202), 'sob', -19, pitch=170); c(W(202, 0.35), 'boing', -20)
# ---- 16: the wet dog
c(W(203, 0.05), 'whoosh', -12, dur=0.6); c(W(206), 'footsteps', -21, n=4, gap=0.12); c(W(207, 0.1), 'dog', -20); c(W(210, -0.08), 'dogshake', -3, 0.25, dur=1.0); c(W(210, 0.1), 'splash', -13, dur=0.8); c(W(210, 0.12), 'scream', -20, pitch=190); c(W(214, -0.02), 'boing', -15); c(W(215), 'laugh', -20, pitch=200)
# ---- 17: the handshake, the last cherry
c(W(216, 0.05), 'boing', -22); c(W(219), 'cheer', -20, dur=1.2); c(W(222, 0.1), 'whoosh', -15, dur=0.6); c(W(224, 0.1), 'hairdryer', -12, 0.6, dur=round(W(233) - W(224) - 0.1, 2)); c(W(226), 'sob', -19, pitch=290); c(W(231), 'sob', -21, pitch=290)
c(W(233, 0.0), 'pop', -14); c(W(233, 0.3), 'flop', -13); c(W(233, 0.42), 'gulp', -10, False); c(w[-1]['end'] + 0.02, 'howl', -18, False, pitch=300, dur=0.4); c(w[-1]['end'] + 0.34, 'whoosh', -11, False, dur=0.5)
# at most 70 a minute, so the ones that matter stand out: faint extras and the quieter camera whooshes go
KEEP = {'heli', 'rain', 'birds', 'hairdryer', 'beep', 'dog', 'cheer'}; S = [x for x in S if x['kind'] in KEEP or x['gain_db'] > (-14 if x['kind'] == 'whoosh' else -13.5 if x['kind'] in ('footsteps', 'clank') else -20)]
DROP = [('riser', 162), ('clock', 188), ('bell', 193), ('backfire', 139), ('gulp', 181), ('drip', 108), ('downer', 49), ('thud', 29), ('squelch', 170), ('creak', 24)]
S = [x for x in S if not any(x['kind'] == k and W(i) - 0.3 < x['t'] < W(i) + 0.35 for k, i in DROP)]; S.sort(key=lambda x: x['t'])
# music is ready but off (mix with --no-music) until the user asks for it: one bright band, hushed for the jokes
music = {'style': 'score', 'loop': LEN, 'seed': 11, 'gain_db': -9, 'chords': ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'Em', 'Am', 'F', 'G', 'C', 'G', 'Am', 'F', 'G', 'C'], 'hits': [W(7), W(24), W(68), W(101), W(114), W(142), W(170), W(210)], 'breaks': [[W(43), W(46), 0.12], [W(95), W(97), 0.1], [W(107), W(109), 0.05], [W(145), W(147), 0.05], [W(202), W(204), 0.1], [w[-1]['end'] - 0.1, LEN - 0.35, 0.06]], 'lead': [24, 31]}
tension = [[0, 0.7], [W(20), 0.6], [W(24), 0.85], [W(32), 0.5], [W(38), 0.7], [W(44), 0.3], [W(50), 0.3], [W(65), 0.6], [W(69), 0.7], [W(74), 0.4], [W(84), 0.35], [W(96), 0.4], [W(101), 0.95], [W(107), 0.6], [W(108), 0.3], [W(111), 0.8], [W(127), 0.95], [W(131), 0.6], [W(138), 0.85], [W(145), 1.0], [W(147), 0.9], [W(162), 0.9], [W(168), 0.6], [W(173), 0.75], [W(176), 0.35], [W(190), 0.6], [W(202), 0.4], [W(210), 0.8], [W(218), 0.6], [W(233), 0.5], [LEN, 0.7]]
json.dump({'tail': 0.605, 'lufs': -14, 'music': music, 'tension': tension, 'sfx': S}, open(V + '/audio.json', 'w'), indent=0)
print(len(S), 'cues')
