#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, on the picture's own time (words.json and folk.js).
Heroes (Standing Order 28): the envelope ripped, the sleeve catching and the tea, the leap out of the barrel, the tulip whack.
Run: sound.py, then tools/audio/mix.py videos/empty-letters. sound.py --fx writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 0.5, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k):
    if duck >= .5: duck = .72                                                   # everything but the heroes steps further back while a word is spoken
    gain = round(gain - (6.9 if duck > .5 and gain < -9 else 4.1), 1); S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def steps(a, b, gap, g=-14, pan=0.0):
    c(a, 'footsteps', g, .6, n=max(1, int((b - a) / gap) + 1), gap=gap, pan=pan)
# ---- air: spring wind and gulls over a harbour, quieter at dusk
c(0, 'wind', -20, .45, dur=7.0); c(16.0, 'wind', -17, .45, dur=9.0); c(31.5, 'wind', -20, .45, dur=11.0); c(47.0, 'wind', -21, .45, dur=14.0); c(61.0, 'wind', -18, .45, dur=round(LEN - 61.0, 2))
c(0, 'sea', -21, .45, dur=7.0); c(16.0, 'sea', -17, .45, dur=5.0); c(61.0, 'sea', -20, .45, dur=round(LEN - 61.0, 2))
for t, g in ((0.4, -20), (16.1, -15), (32.2, -19), (46.0, -20), (61.3, -18)): c(t, 'gulls', g, .45, n=3)
# ---- 1: the slot, the walk, the chair, the empty envelope shaken
c(W(6, -.7), 'paper', -13, dur=.4); c(W(6, .25), 'clank', -11, pitch=1.3); c(W(6, .28), 'thud', -17, pitch=140); steps(2.05, 4.2, .28, -15)
c(4.35, 'creak', -15, dur=.35); c(W(11), 'boing', -21); c(W(15), 'paper', -14, dur=.3); c(W(18), 'paper', -12, dur=.3); c(W(18, .2), 'paper', -12, dur=.3); c(W(19), 'whoosh', -17, dur=.5); c(W(19, .25), 'pop', -15)
# ---- 2: THE RIP
c(5.65, 'paper', -14, dur=.35); c(W(26, -.02), 'rip', -2, .3, dur=.45); c(W(26, .05), 'sting_dark', -17, .55); c(W(28), 'paper', -13); c(W(29), 'whoosh', -20, dur=.4); c(W(30), 'riser', -18, .55, dur=.8); c(E(31, .05), 'boing', -16)
# ---- 3, 4: the shout, the slap on the desk, the pencil
c(W(32, -.15), 'whoosh', -14, dur=.5); c(W(34), 'paper', -14, dur=.3); c(E(36, .05), 'thud', -9, .5); c(E(36, .1), 'clicks', -14, n=3); c(W(37, .1), 'chuckle', -20, pitch=190, pan=-.5); c(E(38, .05), 'whoosh', -17, dur=.5)
c(W(42), 'pop', -19); c(W(43), 'wood_scrape', -18, dur=.6); c(W(44), 'wood_scrape', -18, dur=.5); c(W(45, .3), 'tick', -14)
# ---- 5: outside, the notice flapping, the march
c(15.6, 'whoosh', -10, dur=1.0); c(W(48), 'paper', -12, dur=.3); c(W(49), 'paper', -10, dur=.3); c(W(49, .25), 'paper', -12, dur=.3); steps(16.2, 20.0, .27, -14); c(W(54, .1), 'paper', -14, dur=.3); c(W(58), 'whoosh', -16, dur=.5)
# ---- 6: the bicycle
for i in range(11): c(20.4 + .34 * i, 'clicks', -17 + min(i, 4), n=3, pan=.5 - .07 * i)
c(20.5, 'bell', -12, .5, pitch=1500); c(20.75, 'bell', -12, .5, pitch=1500); c(W(66), 'chuckle', -20, pitch=200); c(W(68), 'squeak', -17, dur=.3); c(E(69, .02), 'bell', -15, pitch=1500); c(24.1, 'squeak', -13, dur=.4); c(W(73), 'paper', -11); c(E(73, .1), 'chime', -17)
# ---- 7, 8: the code, the candle, THE FIRE AND THE TEA
c(25.9, 'whoosh', -9, dur=.9); c(W(79), 'sting_dark', -17, .55); c(W(86, -.1), 'ignite', -12, dur=.4); c(W(87), 'clock', -18, dur=1.2); c(W(89), 'wobble', -19)
c(W(93, -.15), 'ignite', -3, .4, dur=.6); c(W(93), 'fire', -8, .4, dur=1.4); c(W(94), 'yell', -11, .45, pitch=170); c(W(95, .15), 'sizzle', -10, .5, dur=.5)
c(30.85, 'whoosh', -10, dur=.4); c(31.08, 'splash', -4, .35, dur=.7); c(31.15, 'sizzle', -7, .45, dur=.9); c(31.4, 'drip', -13); c(31.6, 'drip', -15); c(31.55, 'paper', -16, dur=.3)
# ---- 9: into the barrel, the lid
steps(31.5, 32.3, .17, -13); c(32.35, 'whoosh', -12, dur=.5); c(32.85, 'thud', -8, .5, pitch=90); c(32.9, 'creak', -14, dur=.4); c(33.15, 'wood_scrape', -13, dur=.4); c(33.55, 'knock', -10, n=1, pitch=260)
c(W(104), 'tick', -12); c(W(107), 'tick', -12); c(W(108), 'chuckle', -20, pitch=170); c(W(110), 'riser', -18, .55, dur=.6)
# ---- 10, 11: the florist, THE LEAP, the card, THE WHACK
steps(35.75, 37.4, .24, -15, .4); c(W(112), 'birds', -19, dur=1.4)
c(W(117, -.05), 'boing', -6, .3); c(W(117), 'slam', -6, .3); c(W(117, .05), 'rocks', -12, .5, dur=.4); c(W(117, .45), 'wood_scrape', -13, dur=.3); c(W(119, .1), 'flop', -9, .5); c(W(124), 'gasp', -14, .5, pitch=320, pan=.4)
c(W(126), 'whoosh', -17, dur=.5); c(40.28, 'clank', -11, pitch=1.3); c(40.35, 'thud', -17, pitch=140)
steps(40.4, 40.8, .095, -14); c(W(130, .05), 'riser', -15, .5, dur=.45); c(W(131, -.02), 'whoosh', -7, .4, dur=.3); c(W(131, .1), 'slam', -1, .25); c(W(131, .11), 'impact', -4, .3); c(W(131, .15), 'rustle', -8, .4, dur=.7); c(W(134, .2), 'wobble', -12)
# ---- 12: the sacking
c(41.6, 'whoosh', -12, dur=.5); c(42.05, 'thud', -12); c(41.9, 'flop', -14); steps(42.05, 42.55, .16, -12); c(W(140), 'drum_hit', -12, .5); c(W(141), 'whoosh', -13, dur=.4); c(43.0, 'wood_scrape', -17, dur=.3); steps(43.7, 45.9, .27, -16, .3); c(W(146), 'slam', -9, .5); c(W(146, .02), 'downer', -14, .5)
# ---- 13: the night goes by
c(45.35, 'whoosh', -14, dur=.9); c(45.9, 'rooster', -19, dur=.9); c(W(150), 'clock', -16, dur=1.4); c(W(153), 'clock', -16, dur=.6)
# ---- 14, 15: the old man walks in; the cap
steps(47.3, 49.5, .265, -15, .3); c(W(160), 'creak', -17, dur=.4); c(W(163), 'rustle', -15, dur=.5); c(W(166, .1), 'thud', -18, pitch=160); c(W(167, -.3), 'weep', -23, pitch=160, dur=.4)
# ---- 16: the notice falls open
steps(50.65, 53.3, .2, -20, -.4); c(53.4, 'whoosh', -11, dur=1.0); c(54.2, 'paper', -8, .5, dur=.4); c(54.45, 'paper', -10, .5, dur=.3); c(W(183, -.1), 'sting_dark', -12, .55); c(W(188), 'downer', -13, .5); c(W(190), 'heartbeat', -11, .5, dur=.9, rate=1.5)
# ---- 17: every envelope was one more letter
for i in range(9): c(W(192) + .24 * i, 'whoosh', -19, .55, dur=.22, pan=-.4 + .1 * i); c(W(192) + .24 * i + .9, 'tick', -14 + min(i, 5) * .5, pan=.3); c(W(192) + .24 * i + .93, 'paper', -19, dur=.2)
c(W(200), 'chime', -14); c(W(201), 'chime', -13); c(E(201, .05), 'sting_win', -17, .55)
# ---- 18: dusk
c(61.0, 'whoosh', -11, dur=1.1); c(61.3, 'church_bell', -19, .5, pitch=220); steps(61.3, 65.0, .33, -17, -.3); c(W(206), 'squeak', -20, dur=.25); c(W(210), 'rustle', -15, dur=.4); c(W(212), 'creak', -18, dur=.4)
# ---- 19: it is the boss
c(W(216), 'riser', -18, .5, dur=.5); c(W(217), 'pop', -8, .4); c(W(217, .05), 'sting_win', -14, .5); c(W(219, -.3), 'rustle', -13, dur=.4)
for i in range(6): c(W(220) + .12 * i, 'paper', -14 - i * .5, dur=.18, pan=-.3 + .1 * i)
c(W(225, .02), 'chuckle', -19, pitch=170)
# ---- 20: the clerk behind him
steps(68.35, 69.35, .15, -15, .4); c(W(232), 'chime', -12); c(W(232, .1), 'gasp', -17, pitch=160); c(W(233), 'chuckle', -18, pitch=300, pan=.4); c(W(236), 'pop', -12); c(E(237, .02), 'bell', -13, .5, pitch=880); c(LEN - .4, 'whoosh', -15, dur=.4)
# about 90 effects (the channel's measure): where cues crowd within a fifth of a second, the louder one stays
HERO = [(W(26, -.1), W(26, .45)), (W(93, -.2), 31.9), (W(117, -.1), W(117, .55)), (W(131, -.05), W(131, .6))]
keep = [q for q in S if any(a <= q['t'] <= b for a, b in HERO)]
for q in sorted((q for q in S if q not in keep), key=lambda q: -q['gain_db']):
    if len(keep) < 90 and all(abs(q['t'] - o['t']) > 0.22 for o in keep): keep.append(q)
S[:] = sorted(keep, key=lambda q: q['t'])
music = {'style': 'score', 'loop': LEN, 'seed': 37, 'gain_db': -17.0, 'chords': ['C', 'G', 'C', 'F', 'Am', 'G', 'C', 'G', 'F', 'C', 'Am', 'Em', 'Am', 'F', 'G', 'C', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'Am', 'Am', 'F', 'C', 'G', 'C', 'Am', 'F', 'G', 'C'], 'hits': [W(26), W(93), 31.08, W(117), round(W(131, .1), 2), W(183)], 'lead': [28, 31],
  'breaks': [[W(32, -.2), E(36, .1), .2], [W(153), W(155), .2], [W(167, -.2), E(176, .1), .15], [W(183, -.3), W(192), .15], [W(215), W(217, -.05), .1], [W(226), W(232), .25]]}
if '--fx' in sys.argv: music['gain_db'] = -80
tension = [[0, .55], [W(11), .45], [W(20), .55], [W(26), .8], [W(39), .4], [W(46), .45], [W(60), .55], [W(74), .5], [W(82), .65], [W(93), .9], [W(96), .45], [W(110), .65], [W(117), .9], [W(125), .5], [W(131), .9], [W(135), .65], [W(150), .25], [W(167), .2], [W(177), .45], [W(183), .7], [W(192), .45], [W(200), .75], [W(202), .35], [W(215), .6], [W(217), .85], [W(226), .5], [W(232), .85], [END, .6], [LEN, .55]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': .80, 'voice_margin': 13, 'max_density': 260, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects', LEN)
json.dump([{'name': 'the envelope ripped in two', 'from': W(26), 'to': W(26, .45)}, {'name': 'the sleeve catches and the tea hisses', 'from': W(93, -.1), 'to': 31.9}, {'name': 'he leaps out of the barrel', 'from': W(117, -.05), 'to': W(117, .55)}, {'name': 'the tulip whack', 'from': W(131, .05), 'to': W(131, .6)}], open(V + '/hero.json', 'w'), indent=1)
