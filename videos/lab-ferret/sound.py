#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, all on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the rush in the pipe (4.3, 48.1, 58.0), the spool that stops dead (50.44), the swab's burst (58.26).
Order: node sound_data.mjs, sounds.py, sound.py, then python3 tools/audio/mix.py videos/lab-ferret"""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.72, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain - 1.5, **({'duck': duck} if duck else {})})
def f(name, gain, duck, pan=0): S.append({'file': f'out/sfx/{name}.wav', 't': 0, 'gain_db': gain, 'fade_in': 0.004, 'fade_out': 0.02, 'duck': duck, **({'pan': pan} if pan else {})})
f('pipe', -9.5, 0.80); f('paws', -11, 0.55); f('spool', -12, 0.78); f('swab', -17, 0.72); f('burst', -14, 0.2); f('steel', -17, 0.55); f('hum', -25, 0.6); f('hole', -19, 0.6); f('prairie', -21, 0.6); f('crane', -24, 0.6, 0.3)
# ---- air outside
c(0, 'birds', -30, 0.4, dur=3); c(7.2, 'birds', -31, 0.4, dur=10); c(28.2, 'birds', -31, 0.4, dur=13); c(42.0, 'birds', -29, 0.4, dur=3.5); c(50.60, 'crickets', -27, 0, dur=0.55); c(67.5, 'crickets', -33, 0.4, dur=6.8)
# ---- 1: held, off she goes, the rat, the machine
c(0.25, 'squeak', -20, dur=0.3); c(1.02, 'squeak', -18, dur=0.25); c(0.5, 'rustle', -24, dur=0.9); c(EV['go'] - 0.04, 'whoosh', -13, dur=0.4); c(4.64, 'pop', -17); c(4.70, 'flop', -16); c(EV['rat'] + 0.02, 'squeak', -12); c(5.16, 'flop', -14); c(EV['up'] + 0.05, 'boing', -22); c(W(22), 'clank', -19, pan=0.4); c(W(22, 0.3), 'sizzle', -21, dur=0.8, pan=0.3)
# ---- 2-4: the lunch box, the weasel, the string
c(7.56, 'snuffs', -19, n=2, gap=0.09); c(W(25, -0.02), 'whoosh', -15, dur=0.45); c(EV['dive'], 'clang', -10); c(EV['dive'] + 0.01, 'thud', -9); c(EV['dive'] + 0.05, 'paper', -14); c(EV['dive'] + 0.16, 'scream', -21, pitch=190, dur=0.6)
for k in range(4): c(8.95 + 0.26 * k, 'clank', -23 - k % 2, pan=0.1)
c(E(31, 0.02), 'chew', -15, dur=0.3); c(W(33, -0.05), 'whoosh', -20, dur=0.5); c(EV['out'] - 0.02, 'clank', -17); c(EV['out'] + 0.06, 'slidewhistle', -23); c(E(40, 0.02), 'squeak', -14); c(14.32, 'flop', -17); c(W(44), 'squeeze', -21); c(EV['tied'] - 0.05, 'twang', -17); c(E(49, 0.03), 'bell', -19, pitch=2900)
# ---- 5: beads of light, one speck of dust
c(17.68, 'riser', -21, dur=0.4); c(17.84, 'yell', -24, pitch=200, dur=0.3)
for k in range(3): c(EV['shoot'] + 0.13 * k, 'squirt', -17 - k)
c(W(55), 'whoosh', -18, dur=0.9)
for k in range(7): c(18.7 + 0.2 * k, 'ice_ping', -22, pan=-0.3 + 0.1 * k)
c(EV['hit'], 'glass', -14, dur=0.4); c(EV['hit'] + 0.01, 'boing', -13); c(EV['hit'] + 0.3, 'sizzle', -18, dur=0.7); c(E(67, 0.0), 'spit', -21)
# ---- 6-7: the pin, the wiggle, the arm
c(EV['pin'] - 0.10, 'squeeze', -19); c(E(73, 0.02), 'clicks', -9, n=1); c(W(75), 'rustle', -15, dur=0.4); c(E(75, 0.03), 'snuffs', -14, n=2, gap=0.13)
for k in range(5): c(EV['reach'] + 0.16 * k, 'tinkle', -19, dur=0.3, pan=0.1)
for k in range(3): c(W(82) + 0.36 * k, 'squeak', -23)
c(W(86, 0.1), 'creak', -18, dur=0.4); c(E(86, 0.02), 'sob', -18, pitch=170)
# ---- 8: the plan, the bet
c(W(91), 'paper', -16); c(W(92), 'ratchet', -18, n=4); c(E(93, 0.0), 'bell', -19); c(EV['wave'], 'whoosh', -18, dur=0.35); c(EV['wave'] + 0.35, 'whoosh', -19, dur=0.35); c(E(97, 0.03), 'squelch', -18, dur=0.25); c(W(106, -0.05), 'whoosh', -17, dur=0.4); c(E(106, 0.02), 'chuckle', -17, pitch=165)
# ---- 9-11: the hole, two sniffs, one bite
c(EV['put'], 'flop', -19); c(W(117), 'whoosh', -19, dur=0.9); c(W(119), 'clank', -22); c(E(120, 0.02), 'snuffs', -12, n=2, gap=0.15); c(W(122, 0.15), 'snuffs', -17, n=2, gap=0.13); c(W(126), 'slidewhistle', -23); c(E(126, 0.0), 'gasp', -20, pitch=190); c(EV['bite'] + 0.02, 'chew', -11, dur=0.55, rate=3.6); c(EV['bite'] + 0.03, 'squelch', -13, dur=0.3); c(E(132, 0.02), 'chew', -13, dur=0.38, rate=4); c(W(134), 'slam', -16); c(E(134, 0.0), 'spit', -16)
# ---- 12-13: over the prairie, twelve inches, gone
c(W(135, -0.1), 'whoosh', -14, dur=1.0); c(W(138, 0.1), 'snort', -17, pan=-0.3); c(E(142, 0.0), 'clank', -19); c(EV['twitch'], 'rustle', -17, dur=0.5); c(E(151, 0.05), 'riser', -15, dur=0.36); c(EV['whoosh'], 'whoosh', -7, 0.3, dur=0.6); c(EV['whoosh'] + 0.03, 'flop', -14)
# ---- 14: the spool stops; the lid
c(EV['stop'], 'clank', -12, 0.3); c(EV['stop'] + 0.01, 'twang', -12, 0.3); c(EV['snap'], 'slam', -8, 0.2); c(EV['snap'] + 0.01, 'clang', -13, 0.2); c(EV['snap'] + 0.19, 'clicks', -13, 0.2, n=1)
# ---- 15: past the signs; the nose
c(51.5, 'whoosh', -12, dur=1.3)
for T in (51.85, 52.3, 52.8): c(T, 'whoosh', -17, dur=0.3)
c(EV['pop'], 'pop', -8, 0.3); c(W(171), 'squeak', -19); c(E(173, 0.02), 'snuffs', -13, n=2, gap=0.12); c(54.5, 'cheer', -14); c(54.52, 'bigyawn', -19, dur=0.5)
# ---- 16: wet swab, pull, dust and steel
c(EV['dip'] - 0.02, 'splash', -14, dur=0.5); c(EV['dip'] + 0.35, 'drip', -16); c(EV['dip'] + 0.62, 'drip', -17); c(EV['tieS'], 'squeeze', -20); c(EV['pull'], 'twang', -13); c(EV['pull'] + 0.02, 'whoosh', -13, dur=0.5); c(EV['burst'] + 0.02, 'cheer', -18); c(59.7, 'cough', -17, pitch=170)
# ---- 17: the hoodie
c(W(197), 'sob', -23, pitch=260); c(EV['pinIn'], 'pop', -16); c(EV['pinIn'] + 0.08, 'rustle', -18, dur=0.45); c(EV['pinOut'], 'pop', -15); c(E(203, 0.02), 'clicks', -15, n=1); c(W(206), 'squeak', -23); c(W(206, 0.02), 'whoosh', -14, dur=0.45); c(W(208), 'flop', -12); c(E(208, 0.02), 'chuckle', -17, pitch=300)
# ---- 18: real, $35, a dozen
c(W(211), 'paper', -14); c(W(215), 'sting_win', -20); c(W(217), 'bell', -13); c(W(217, 0.06), 'clicks', -15, n=2); c(W(222), 'knock', -16, n=2); c(E(222), 'knock', -15, n=1); c(E(223, 0.03), 'chime', -17)
# ---- 19: the lid again
c(EV['open'] - 0.02, 'clicks', -11, n=2); c(EV['open'] + 0.08, 'creak', -13, dur=0.5); c(E(234, 0.02), 'downer', -20, dur=0.4); c(W(237), 'chime', -17); c(E(238, 0.0), 'squeak', -23); c(W(240), 'rustle', -20, dur=0.5); c(73.42, 'breath', -12, 0, dur=0.75); c(END + 0.5, 'whoosh', -15, dur=0.85)
# ---- the band: cheeky and light, silent when the string stops, warm at the end
music = {'style': 'score', 'loop': LEN, 'seed': 71, 'gain_db': -15.0, 'chords': ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'G', 'Am', 'Em', 'F', 'G', 'Am', 'Am', 'F', 'G', 'C', 'G', 'F', 'G', 'C', 'F', 'G', 'C'], 'hits': [round(EV['dive'], 2), round(EV['pop'], 2), round(EV['burst'], 2), round(W(215), 2)],
         'breaks': [[4.3, 4.6, 0.3], [EV['dive'] - 0.05, W(28), 0.25], [E(40) - 0.05, W(43), 0.2], [W(75), E(75) + 0.25, 0.2], [W(112), W(117), 0.2], [W(121), E(126) + 0.1, 0.2], [EV['bite'], W(133), 0.2], [W(149), EV['whoosh'], 0.15], [48.05, 48.45, 0.4], [EV['stop'] - 0.02, W(164), 0.0], [57.9, 58.25, 0.35], [W(224), W(227), 0.4], [W(231), W(236), 0.2]]}
tension = [[0, .7], [W(4), .9], [W(13), .6], [W(20), .65], [W(25), .85], [W(32), .5], [W(37), .55], [W(41), .3], [W(50), .4], [W(54), .8], [W(63), .7], [W(68), .4], [W(76), .45], [W(85), .55], [W(87), .4], [W(98), .55], [W(107), .5], [W(116), .7], [W(121), .3], [W(127), .45], [W(135), .7], [W(143), .6], [W(149), .5], [W(153), 1], [W(158), .95], [W(163), .8], [W(165), .75], [W(169), .9], [W(173), .6], [W(174), .55], [W(183), .9], [W(187), 1], [W(192), .45], [W(200), .6], [W(206), .7], [W(209), .5], [W(215), .7], [W(224), .35], [W(227), .4], [W(236), .35], [W(239), .25], [LEN, .6]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(a, 2), b] for a, b in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
