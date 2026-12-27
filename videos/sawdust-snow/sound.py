#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects made in code, every one on the picture's own time (words.json; events as in map.js).
Heroes (Standing Order 28): the blower with its flying wood (frame 0, "another layer", the loop), the skin of the wall falling, the gust, the one plink.
Run: sound.py, then tools/audio/mix.py videos/sawdust-snow."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = 73.04; LEN = END + 1.45; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
hit, pop, toss, catch, plant, rip, shut0, shut1, drop, whip, fall, num, zipp, go, hand0, hand1 = W(29), W(35, -0.04), W(87, 0.02), W(90, 0.06), E(95, 0.02), W(120), W(139), W(141, 0.18), W(152), W(158, -0.18), W(171), W(189), W(216), W(232), W(241), W(245, 0.12)
def blower(a, b, vol, g=-9, duck=0.66, near=None):                          # engine, fan and dry flying wood in one: heard from frame 0
    d = round(b - a, 2); vk = [[round(t - a, 2), v] for t, v in vol]
    c(a, 'mower', g, duck, dur=d, vol=vk, load=[[0, 0.8], [d, 0.8]]); c(a, 'fishrain', g - 5, duck, dur=d, vol=vk, rate=140); n0, n1 = near or (a, b); c(n0, 'rustle', g - 4, duck, dur=round(n1 - n0, 2)); c(n0, 'hairdryer', g - 6, duck, dur=round(n1 - n0, 2))
# ---- air
c(0, 'birds', -29, 0.4, dur=22); c(W(47), 'water_rush', -30, 0.4, dur=2.0); c(W(98), 'crickets', -27, 0.4, dur=5.5, vol=[[0, 0], [0.6, 1], [4.8, 0.8], [5.5, 0]]); c(W(145), 'birds', -28, 0.4, dur=14); c(W(195), 'birds', -30, 0.4, dur=2.4); c(W(212), 'birds', -28, 0.4, dur=10)
# ---- 1: the blower beside the lens, then smaller as we climb; along the jet; the skis and the tag
blower(0, 7.6, [[0, 1], [1.3, 0.95], [2.1, 0.22], [3.6, 0.2], [4.2, 0.28], [5.2, 0.16], [6.2, 0.09], [7.6, 0.05]], 1.5, 0.80, near=(0, 2.4))
c(W(3), 'whoosh', -20, dur=0.6); c(W(8), 'riser', -22, dur=0.9); c(W(12, 0.1), 'rocks', -19, dur=1.0); c(W(14), 'sizzle', -23, dur=0.8); c(W(19), 'squeak', -20); c(W(19, 0.34), 'squeak', -23); c(E(23, -0.1), 'clicks', -14, n=1)
# ---- 2: the sled, the wood, up again, spitting
c(W(24), 'whoosh', -14, dur=0.9); c(W(25), 'yell', -20, pitch=360); c(hit, 'thud', -3, 0.75); c(hit + 0.02, 'earth', -5, 0.75, dur=0.8); c(hit + 0.12, 'scream', -22, pitch=360); c(W(31), 'thud', -14); c(W(32), 'wobble', -20); c(pop, 'pop', -9); c(pop + 0.03, 'earth', -14, dur=0.5); c(W(36, 0.02), 'spit', -12); c(W(37, 0.02), 'spit', -12); c(W(37, 0.3), 'cough', -17, pitch=330); c(E(37, 0.05), 'whoosh', -14, dur=0.8)
# ---- 3: the man across the river
c(W(38), 'water_rush', -29, 0.45, dur=4.5); c(E(42), 'chuckle', -19, pitch=190); c(E(46, 0.04), 'laugh', -11, pitch=170, n=7); c(W(49), 'flop', -21); c(E(53, 0.0), 'whoosh', -15, dur=0.7)
# ---- 4: the lever, the roar
blower(16.0, 18.9, [[16.0, 0.35], [16.7, 0.5], [16.9, 1], [18.1, 1], [18.6, 0.75], [18.9, 0.1]], -4, near=(16.75, 18.6)); c(W(56), 'clank', -12); c(W(56, 0.1), 'backfire', -17); c(W(59), 'rocks', -15, dur=0.9)
# ---- 5: the team
c(W(60), 'snow_steps', -20, n=3); c(W(63), 'gasp', -22, pitch=250); c(W(67), 'paper', -13); c(W(67, 0.2), 'drum_hit', -17); c(W(71), 'shout', -19, pitch=160); 
for i in range(3): c(W(71, 0.1 + 0.1 * i), 'clicks', -14, n=1, pan=(-0.3, 0, 0.3)[i])
c(E(73, 0.05), 'cheer', -19)
# ---- 6: rope, cloth, the mop
for t in (W(76), W(78), W(80)): c(t, 'creak', -19, dur=0.4)
c(W(76, 0.1), 'wood_scrape', -22, dur=1.6); c(W(80), 'wave', -20, dur=1.2, rise=0.5); c(W(83), 'flop', -13); c(25.36, 'clicks', -17, n=1); c(toss - 0.04, 'whoosh', -11, dur=0.75); c(catch, 'clicks', -3, 0.75, n=1); c(catch + 0.02, 'thud', -8, 0.75, pitch=200); c(catch + 0.05, 'gasp', -22, pitch=290); c(E(95, 0.02), 'laugh', -14, pitch=170, n=5); c(plant + 0.12, 'thud', -12); c(plant + 0.16, 'squeak', -20)
# ---- 7: summer; the stream; ONE plink
c(W(98), 'whoosh', -17, dur=1.0); c(W(101), 'water_rush', -17, 0.55, dur=2.9); c(W(103), 'glug', -19, n=3); c(W(107), 'squeeze', -18); c(W(109), 'splash', -20); c(W(111), 'whoosh', -21, dur=0.6); c(W(114, 0.10), 'drip', -5, 0.3); c(W(114, 0.12), 'ice_ping', -15, 0.3); c(W(114, 0.44), 'slurp', -19)
# ---- 8: the storm
c(34.5, 'wind', -10, 0.7, dur=3.6); c(W(119), 'wave', -13, 0.6, dur=1.8, rise=0.4); c(W(117), 'thunder', -14, 0.6); c(rip, 'rip', 0.5, 0.80, dur=0.7); c(rip - 0.35, 'whoosh', -6, 0.75, dur=1.1); c(rip + 0.05, 'rocks', -6, dur=1.4); c(rip + 0.02, 'earth', -11, dur=0.8); c(W(121), 'scream', -19, pitch=290); c(W(124), 'gasp', -21, pitch=290); c(W(126), 'snow_steps', -20, n=4); c(W(129), 'ice_groan', -18); c(W(130), 'water_rush', -20, 0.5, dur=1.4)
for i in range(6): c(W(129, 0.12 * i), 'drip', -15, pan=(-0.4, 0.2, 0.5, -0.1, 0.3, -0.3)[i])
# ---- 9: night; three scoops; the slap; first bird
c(W(132), 'crickets', -27, 0.4, dur=2.6, vol=[[0, 0], [0.5, 1], [2.0, 0.7], [2.6, 0]]); c(W(133), 'snow_steps', -14, n=4); c(39.2, 'clicks', -16, n=1)
for t in (shut0, W(140), W(141)): c(t - 0.16, 'wood_scrape', -17, dur=0.22); c(t, 'earth', -9, dur=0.5)
c(shut1 + 0.1, 'thud', -10); c(W(142), 'bigyawn', -20); c(W(143), 'birds', -20, 0.4, dur=1.4)
# ---- 10: the machine, the crowd, the flag
c(41.0, 'engine', -20, 0.6, dur=5.0); c(W(147), 'crowd', -23, 0.5, dur=3.0); c(W(149), 'winch', -21, dur=0.8); c(W(152, -0.05), 'bugle', -21); c(drop, 'whoosh', -14, dur=0.4); c(drop + 0.14, 'impact', -11); c(drop + 0.2, 'rocks', -14, dur=1.0); c(drop + 0.1, 'cheer', -18)
# ---- 11: the cloth goes; silence; mud; one drip
c(whip, 'whoosh', -8, dur=0.7); c(whip + 0.08, 'flop', -10); c(whip + 0.3, 'wave', -18, dur=1.0, rise=0.3); c(W(159, 0.1), 'gasp', -17, pitch=170)
for i in range(7): c(47.05 + 0.135 * i, 'squelch', -16 + (i % 2), dur=0.2)
c(48.02, 'squelch', -12, dur=0.5); c(48.24, 'flop', -11); c(48.26, 'splash', -15); c(W(164), 'weep', -19, pitch=170); c(E(166, 0.02), 'drip', -9, 0.3)
# ---- 12: the skin of the wall
c(W(167), 'whoosh', -16, dur=0.9); c(fall - 0.06, 'rock_crack', -13); c(fall, 'rumble', -5, 0.75, dur=2.3); c(fall + 0.05, 'rocks', 0, 0.78, dur=1.6, n=26); c(fall + 0.2, 'wave', -3, 0.75, dur=1.6, rise=0.5); c(fall + 0.7, 'earth', -4, 0.75, dur=1.0); c(fall + 0.95, 'boom', -15); c(W(173, 0.1), 'cheer', -15); c(W(175), 'chime', -17); c(W(176), 'tinkle', -19)
# ---- 13: the scanner, the count, 74
c(W(178), 'hum', -26, 0.5, dur=3.4)
for i in range(4): c(W(180, 0.33 * i), 'beep', -24, n=1)
c(W(184), 'counter', -17, dur=round(num - W(184), 2)); c(num + 0.03, 'bell', -10); c(num + 0.05, 'sting_win', -17); c(57.42, 'flop', -19); c(57.5, 'laugh', -19, pitch=210, n=4)
# ---- 14: in by day, out by night
c(W(197), 'riser', -18, dur=2.4); c(W(202), 'downer', -19, dur=1.0); c(W(204), 'breath', -13, dur=1.8); c(W(208), 'wind', -20, 0.5, dur=2.0); c(W(207), 'crickets', -25, 0.4, dur=2.4, vol=[[0, 0], [0.5, 1], [1.9, 0.8], [2.4, 0]]); c(W(209), 'chime', -20)
# ---- 15: the coat
c(W(212), 'whoosh', -17, dur=0.7); c(zipp, 'ratchet', -13, dur=0.55); c(W(219), 'flop', -16); c(W(219, 0.05), 'pop', -14)
for i in range(6): c(W(224, 0.13 * i), 'ice_ping', -20, pan=(-0.4, -0.1, 0.2, -0.3, 0.1, 0.3)[i])
c(W(227), 'fan', -22, 0.5, dur=1.0)
# ---- 16: the race; the mop goes home; the blower again
c(W(229), 'shout', -17, pitch=160); c(go - 0.1, 'whoosh', -13, dur=0.5); c(go, 'cheer', -17)
for i in range(3): c(go + 0.05 + 0.36 * i, 'sizzle', -13, dur=1.2, pan=(-0.3, 0, 0.3)[i])
for i in range(6): c(go + 0.2 + 0.42 * i, 'clicks', -17, n=1)
c(W(240), 'squeak', -18); c(hand0 + 0.2, 'whoosh', -18, dur=0.4); c(hand1, 'squelch', -11, dur=0.4); c(hand1 + 0.1, 'gasp', -20, pitch=170); c(E(247, 0.03), 'weep', -16, pitch=170); c(E(247, 0.2), 'chuckle', -18, pitch=290)
blower(73.55, LEN, [[73.55, 0.05], [73.95, 0.5], [74.3, 1], [LEN, 1]], -8)
# ---- the band: brisk and icy; a breath before the wall; minor for the storm
music = {'style': 'score', 'loop': LEN, 'seed': 34, 'gain_db': -13.9, 'chords': ['D', 'A', 'G', 'A', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'D', 'G', 'D', 'Bm', 'Em', 'Am', 'Em', 'G', 'A', 'D', 'Bm', 'G', 'D', 'G', 'A', 'Em', 'Bm', 'G', 'A', 'D', 'A'], 'hits': [round(hit, 2), round(toss, 2), round(fall, 2), round(num, 2), round(go, 2)], 'lead': [20, 23],
         'breaks': [[W(31), W(35), 0.25], [E(46), W(48), 0.3], [W(113), E(114) + 0.5, 0.06], [rip - 0.25, rip, 0.1], [W(159), E(166) + 0.4, 0.10], [W(189) - 0.2, W(189), 0.2], [W(245), END + 0.05, 0.2]]}
tension = [[0, 0.8], [W(9), 0.7], [W(18), 0.5], [hit, 0.8], [W(33), 0.4], [W(38), 0.45], [W(47), 0.5], [W(56), 0.9], [W(60), 0.45], [W(71), 0.6], [W(76), 0.6], [toss, 0.75], [W(96), 0.5], [W(103), 0.55], [W(113), 0.2], [W(117), 0.7], [rip, 0.95], [W(129), 0.6], [W(132), 0.45], [W(141), 0.6], [W(143), 0.3], [W(148), 0.6], [drop, 0.9], [W(159), 0.2], [W(167), 0.5], [fall, 1.0], [W(178), 0.5], [num, 0.8], [W(195), 0.45], [W(204), 0.55], [W(211), 0.4], [W(219), 0.6], [W(229), 0.7], [go, 0.95], [W(240), 0.5], [END, 0.35], [LEN, 0.8]]
BOOST = {'thud': 5, 'earth': 6, 'spit': 6, 'cough': 3, 'laugh': 5, 'clicks': 4, 'gasp': 3, 'squelch': 5, 'flop': 6, 'yell': 3, 'scream': 3, 'chuckle': 4, 'cheer': 4, 'wood_scrape': 4, 'clank': 5, 'pop': 4, 'paper': 4, 'bell': 2, 'whoosh': 3, 'sizzle': 5, 'weep': 4, 'ratchet': 5, 'snow_steps': 5, 'impact': 4, 'shout': 3, 'creak': 3, 'rocks': 3}
for q in S: q['gain_db'] = round(q['gain_db'] + BOOST.get(q['kind'], 0), 1)
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
