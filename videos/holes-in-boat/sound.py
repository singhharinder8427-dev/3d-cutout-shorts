#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the launch (wall of water and the gush), the crowd's howl in its gap, the plunge into the sea, the wet slap.
Run: node sound_data.mjs, sound.py, then tools/audio/mix.py videos/holes-in-boat."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
# ---- air of the harbour: sea, wind, gulls; louder outside, dead in the calm
c(0, 'sea', -24, 0.5, dur=14.8); c(0.6, 'gulls', -23, 0.5, dur=2.4, pan=0.4); c(W(50), 'sea', -18, 0.5, dur=3.6); c(W(50), 'wind', -21, 0.5, dur=3.0); c(W(57), 'gulls', -22, 0.5, dur=2.0, pan=-0.3); c(W(66), 'sea', -25, 0.5, dur=3.6); c(W(80), 'gulls', -23, 0.5, dur=1.4, pan=0.4); c(W(97), 'sea', -25, 0.5, dur=5.0); c(W(112), 'wind', -17, 0.5, dur=6.2); c(W(112), 'sea', -18, 0.5, dur=6.4); c(W(215), 'sea', -24, 0.5, dur=LEN - W(215)); c(W(215), 'gulls', -23, 0.5, dur=2.0, pan=0.3)
# ---- 1: the drill bites; the plug drops; a tail in his beard
c(0.0, 'wood_scrape', -9, 0.5, dur=1.0); c(0.0, 'ratchet', -14, 0.5, dur=1.0); c(0.94, 'pop', -9); c(1.05, 'thud', -17, pitch=190); c(W(3, 0.25), 'whoosh', -17, dur=1.2); c(W(12), 'whoosh', -18, dur=0.9); c(W(17, 0.1), 'glug', -15); c(EV_slap := W(21, 0.05), 'splash', -6, 0.4); c(W(21, 0.02), 'fishflap', -13); c(W(21, 0.36), 'flop', -12); c(E(21, 0.04), 'chuckle', -11, 0.4, pitch=165)
# ---- 2: panic; two pops
c(W(22), 'whoosh', -18, dur=0.8); c(E(25, 0.0), 'gasp', -12, 0.4, pitch=330); c(W(27, 0.10), 'pop', -8); c(W(28, 0.10), 'pop', -8, pan=0.2); c(E(31, 0.02), 'yell', -14, 0.4, pitch=340, dur=0.5)
# ---- 3: the big laugh
c(W(32, -0.1), 'whoosh', -17, dur=0.7); c(E(35, 0.0), 'chuckle', -15, pitch=150); c(E(39, 0.02), 'laugh', -9, 0.4, pitch=150, n=5); c(W(41), 'flop', -16); c(W(42, 0.1), 'flop', -16); c(E(43, 0.0), 'laugh', -10, 0.4, pitch=230, n=4, pan=0.3)
# ---- 4: one more
c(W(44), 'whoosh', -18, dur=0.6); c(W(47), 'wood_scrape', -9, 0.5, dur=0.75); c(W(47), 'ratchet', -14, 0.5, dur=0.75); c(E(48, 0.03), 'pop', -8); c(E(49, 0.0), 'breath', -14, 0.4)
# ---- 5: out to the fish and back; a purse snaps
c(W(50, 0.05), 'whoosh', -13, dur=1.4); c(EV['leap'], 'splash', -9, 0.5); c(EV['leap'] + 0.8, 'splash', -8, 0.5); c(W(56, 0.05), 'whoosh', -13, dur=1.3); c(E(61, 0.0), 'snuffs', -14, 0.4); c(W(62, 0.0), 'whoosh', -17, dur=0.4); c(W(62, 0.50), 'flop', -10); c(W(62, 0.51), 'thud', -15, pitch=150); c(W(63, -0.03), 'clicks', -7, n=1); c(W(63, 0.0), 'key_drop', -15); c(E(65, 0.0), 'sob', -14, 0.4, pitch=250, pan=-0.3)
# ---- 6: two corks
c(W(66, -0.05), 'whoosh', -14, dur=0.9); c(E(72, 0.0), 'knock', -13, n=1); c(W(73, 0.22), 'knock', -10, n=2); c(E(73, 0.05), 'rustle', -16, dur=0.35); c(W(79, 0.05), 'slidewhistle', -20, 0.5); c(E(79, 0.0), 'chuckle', -11, 0.4, pitch=150)
# ---- 7: LAUNCH. The slip rumbles, the sea answers, it gushes in, the quay howls
c(EV['go'] - 0.05, 'creak', -10, dur=0.6); c(EV['go'] + 0.1, 'rumble', -9, 0.4, dur=1.25); c(EV['go'] + 0.15, 'wood_scrape', -11, 0.4, dur=1.1); c(EV['splash'] - 0.03, 'boom', -9, 0.3); c(EV['splash'], 'splash', -1, 0.25); c(EV['splash'] + 0.03, 'wave', -3, 0.3, dur=2.0); c(EV['splash'] + 0.12, 'splash', -5, 0.4, pan=-0.4); c(EV['splash'] + 0.2, 'splash', -5, 0.4, pan=0.4); c(W(84), 'water_rush', -6, 0.5, dur=3.2)
c(EV['splash'] + 0.45, 'splash', -14); c(EV['splash'] + 0.95, 'splash', -13); c(W(86, 0.02), 'scream', -14, 0.4, pitch=350, dur=0.5); c(W(87), 'whoosh', -17, dur=0.6)
for t, p, n, pan in ((0, 150, 6, 0), (0.05, 240, 6, -0.4), (0.12, 190, 5, 0.4), (0.2, 300, 6, 0.2)): c(W(91, 0.28 + t), 'laugh', -7 - 2 * (pan != 0), 0.25, pitch=p, n=n, pan=pan)
c(W(89), 'crowd', -14, 0.5, dur=2.0); c(E(91, 0.0), 'cheer', -10, 0.2, dur=0.7)
# ---- 8: and then it stops
c(W(92), 'water_rush', -14, 0.5, dur=0.75); c(W(94, 0.15), 'glug', -13); c(E(96, 0.05), 'drip', -8, 0.2); c(E(96, 0.32), 'drip', -13, 0.2, pan=0.2)
# ---- 9: cut open: a blade through the sea; a knock on the wall
c(EV['cut1'][0], 'rip', -13, 0.3, dur=0.65); c(EV['cut1'][0], 'whoosh', -9, 0.3, dur=0.8); c(EV['cut1'][1], 'ice_ping', -14, 0.4); c(W(102, 0.0), 'knock', -9, n=2); c(W(105, 0.1), 'glug', -13); c(W(105, 0.3), 'wave', -18, dur=1.0); c(W(107, 0.05), 'clank', -17); c(E(109, 0.02), 'laugh', -14, 0.5, pitch=340, n=3, pan=-0.3); c(W(110, 0.0), 'slurp', -16, pan=0.3)
# ---- 10: sails clap; thuds in the dry; a splash in the wet
c(EV['cut0'][0], 'whoosh', -13, 0.4, dur=0.5); c(W(113, -0.05), 'flop', -7, 0.4); c(W(113), 'wave', -12, 0.5, dur=1.6); c(EV['cut2'][0] + 0.2, 'rip', -16, 0.4, dur=0.5)
for i in range(5): c(W(117, 0.02 + i * 0.44 - 0.02), 'whoosh', -19, dur=0.25); c(W(117, 0.02 + i * 0.44 + 0.40), 'flop', -10); c(W(117, 0.02 + i * 0.44 + 0.41), 'thud', -14, pitch=130)
c(W(124), 'whoosh', -15, dur=0.7); c(W(127), 'fishflap', -14); c(EV['dive'], 'splash', -4, 0.4); c(EV['dive'] + 0.15, 'glug', -11); c(E(131, 0.0), 'laugh', -13, 0.4, pitch=340, n=3)
# ---- 11: the wind dies
c(EV['cut3'][0], 'whoosh', -14, 0.4, dur=0.7); c(W(134), 'downer', -13, 0.4, dur=1.0); c(E(135, 0.0), 'flop', -13); c(W(138), 'creak', -15, dur=1.0); c(W(140), 'bees', -26, 0.5, vol=[[0, 0.3], [2.4, 0.5]], dur=2.4) if False else None
c(E(142, 0.0), 'breath', -14, 0.4); c(W(145, 0.02), 'wood_scrape', -13, 0.4, dur=0.28); c(E(145, 0.0), 'creak', -16, dur=0.5)
# ---- 12: green; the stink; the gull
c(W(147), 'whoosh', -17, dur=0.6); c(W(149, 0.0), 'sizzle', -12, 0.5, dur=1.6); c(W(149, 0.1), 'squelch', -12); c(E(150, 0.0), 'squelch', -10); c(E(150, 0.08), 'cough', -12, 0.4, pitch=150); c(E(150, 0.35), 'cough', -14, 0.4, pitch=240, pan=-0.3); c(W(153), 'riser', -16, dur=0.7); c(EV['gull'], 'caw', -8, 0.4, n=1); c(EV['plop'] - 1.0, 'slidewhistle', -15, 0.5)
# THE PLUNGE
c(EV['plop'] - 0.01, 'splash', 0, 0.2); c(EV['plop'], 'boom', -12, 0.2); c(EV['plop'] + 0.06, 'wave', -7, 0.3, dur=1.2); c(EV['plop'] + 0.16, 'glug', -4, 0.3); c(EV['plop'] + 0.45, 'glug', -9, 0.4)
# ---- 13: under the sea
c(W(161), 'hum', -20, 0.5, dur=5.0); c(W(161, 0.1), 'water_rush', -19, 0.5, dur=4.9); c(W(165), 'glug', -15, pan=0.3); c(W(168), 'riser', -15, dur=0.55); c(EV['in'] - 0.05, 'whoosh', -7, 0.4, dur=0.5); c(EV['in'] + 0.05, 'glug', -8, 0.4); c(W(172), 'glug', -14, pan=-0.3); c(W(174, 0.1), 'fishflap', -17); c(W(175, 0.15), 'gulp', -13, 0.4)
# ---- 14: up, and a window
c(E(176, -0.02), 'splash', -7, 0.3); c(E(176, 0.1), 'whoosh', -11, dur=1.2); c(EV['open'], 'creak', -9, 0.5, dur=0.6); c(EV['open'] + 0.62, 'thud', -13, pitch=170); c(W(183), 'crowd', -19, 0.5, dur=1.6); c(E(185, 0.02), 'breath', -9, 0.4); c(W(186), 'whoosh', -13, 0.5, dur=1.4); c(W(187), 'fan', -22, 0.5, dur=1.0); c(W(189, -0.05), 'wind', -11, 0.5, dur=1.8); c(W(189, 0.1), 'chime', -15); c(W(190, 0.1), 'birds', -17, 0.5, dur=1.6); c(E(191, 0.02), 'howl', -18, 0.4, pitch=230, dur=0.5)
# ---- 15: the board; the river; ninety-six
c(W(192), 'whoosh', -15, dur=0.9); c(W(195, 0.05), 'church_bell', -15, 0.6); c(W(197), 'wind', -17, 0.5, dur=2.4); c(W(198), 'gulls', -19, 0.5, dur=2.0)
for i in range(5): c(W(202, 0.1 + 0.42 * i), 'knock', -14 - (i % 2), n=1, pan=0.2)
c(W(203), 'wood_scrape', -17, 0.5, dur=1.0); c(W(207), 'whoosh', -17, dur=0.8); c(E(212, 0.0), 'cheer', -14, 0.4, dur=0.8); c(W(213), 'whoosh', -10, 0.4, dur=1.2); c(W(214), 'church_bell', -12, 0.5); c(W(214, 0.15), 'wave', -16, dur=1.4); c(E(214, 0.0), 'cheer', -10, 0.3, dur=0.9)
# ---- 16: THE SLAP
c(W(215, -0.15), 'whoosh', -10, 0.4, dur=1.0); c(W(219), 'thud', -12, pitch=150); c(W(219, 0.1), 'fishflap', -13); c(W(220), 'splash', -8, 0.4); c(W(220, 0.05), 'whoosh', -12, dur=0.7); c(EV['slap'], 'flop', 1, 0.15); c(EV['slap'], 'clang', -20, 0.2); c(EV['slap'] + 0.005, 'impact', -6, 0.15); c(EV['slap'] + 0.02, 'splash', -6, 0.2); c(EV['slap'] + 0.25, 'gasp', -13, 0.4, pitch=250); c(EV['slap'] + 0.46, 'splash', -11); c(W(226, 0.02), 'thud', -8, 0.4, pitch=120); c(W(226, 0.04), 'key_drop', -7, 0.4); c(E(226, 0.0), 'laugh', -9, 0.3, pitch=260, n=4); c(E(226, 0.02), 'cheer', -14, 0.3, dur=0.8)
# ---- 17: pop, pop; a deep breath; the drill again
c(W(227), 'whoosh', -15, dur=0.7); c(W(230), 'rustle', -16, dur=0.35); c(EV['cork1'], 'pop', -5, 0.4); c(EV['cork1'], 'squeak', -14); c(EV['cork2'], 'pop', -4, 0.4); c(EV['cork2'], 'squeak', -13); c(E(237, 0.03), 'breath', -8, 0.3); c(EV['take'], 'clank', -13); c(EV['take'] + 0.1, 'ratchet', -15, 0.5, dur=0.5); c(END + 0.02, 'chuckle', -9, 0.2, pitch=140); c(END + 0.3, 'whoosh', -13, 0.3, dur=0.7); c(74.95, 'wood_scrape', -12, 0.3, dur=LEN - 74.95); c(74.95, 'ratchet', -16, 0.3, dur=LEN - 74.95)
# ---- the band: jaunty, stops for the jokes, thin in the calm
music = {'style': 'score', 'loop': LEN, 'seed': 17, 'gain_db': -14.5, 'chords': ['G', 'D', 'Em', 'C', 'G', 'C', 'D', 'G', 'Em', 'C', 'G', 'D', 'Am', 'C', 'G', 'D', 'Em', 'C', 'Am', 'Em', 'C', 'G', 'D', 'C', 'G', 'D', 'Em', 'C', 'G', 'C', 'D', 'G'], 'hits': [round(EV['splash'], 2), round(EV['cut1'][1], 2), round(EV['plop'], 2), round(W(214), 2), round(EV['slap'], 2)], 'lead': [21, 26],
         'breaks': [[E(31), W(32) + 0.05, 0.2], [E(43) - 0.05, W(44) + 0.1, 0.25], [E(79), EV['splash'], 0.15], [E(91), W(92) + 0.2, 0.0], [W(94), EV['cut1'][0], 0.04], [W(134), W(137), 0.1], [EV['gull'], EV['plop'], 0.1], [EV['plop'], W(162), 0.2], [W(168), EV['in'], 0.15], [EV['slap'] - 0.12, W(226), 0.0], [EV['cork1'] - 0.1, E(237), 0.12], [END, END + 0.35, 0.15]]}
tension = [[0, 0.75], [W(9), 0.6], [W(16), 0.4], [W(25), 0.7], [W(33), 0.55], [W(47), 0.5], [W(52), 0.65], [W(60), 0.4], [W(69), 0.4], [W(79), 0.6], [EV['splash'], 1.0], [W(91), 0.85], [W(96), 0.3], [W(100), 0.45], [W(109), 0.6], [W(116), 0.75], [W(131), 0.6], [W(135), 0.2], [W(145), 0.2], [W(150), 0.45], [EV['gull'], 0.8], [W(164), 0.45], [W(176), 0.6], [W(181), 0.4], [W(187), 0.35], [W(190), 0.55], [W(200), 0.6], [W(212), 0.75], [W(214), 1.0], [W(219), 0.6], [EV['slap'], 0.9], [W(229), 0.5], [W(240), 0.65], [LEN, 0.75]]
S = [q for q in S if q]
# ---- the voice leads: beds and small sounds step back, the heroes stay
for q in S:
    t, n = q['t'], q['kind']; hero = any(abs(t - h) < 0.5 for h in (EV['splash'], EV['plop'], EV['slap'])) or (t > W(91) and t < W(92) and n in ('laugh', 'cheer')) or n == 'pop'
    if hero and n != 'pop': q['gain_db'] = round(q['gain_db'] - (7.5 if t < 68 else 4.0), 1)
    if not hero: q['gain_db'] = round(q['gain_db'] - (4.5 if n in ('sea', 'wind', 'water_rush', 'hum', 'crowd', 'rumble', 'fan', 'riser') else 2.0), 1); q['duck'] = max(0.68, q.get('duck', 0)) if q.get('duck', 0) >= 0.5 else q.get('duck', 0.4)
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
json.dump([{'name': 'the launch: a wall of water', 'from': round(EV['splash'] - 0.02, 2), 'to': round(EV['splash'] + 0.35, 2)}, {'name': 'the quay howls, alone', 'from': E(91, 0.02), 'to': W(92, -0.03)}, {'name': 'the plunge into the sea', 'from': round(EV['plop'] - 0.02, 2), 'to': round(EV['plop'] + 0.5, 2)}, {'name': 'the slap', 'from': round(EV['slap'] - 0.01, 2), 'to': round(EV['slap'] + 0.2, 2)}], open(V + '/hero.json', 'w'), indent=1)
