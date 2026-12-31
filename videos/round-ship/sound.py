#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, all on the picture's own time (words.json; the same offsets as EV in map.js).
Heroes (Standing Order 28): the launch splash, the sharp ship cracking, the ice lifting the round one (in the held gap), the drop back into the water.
Run: sound.py, then tools/audio/mix.py videos/round-ship. sound.py --fx writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 1.8, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k):
    if duck >= .5: duck = .72                                                   # everything but the heroes steps further back while a word is spoken
    gain = round(gain - (6.9 if duck > .5 and gain < -9 else 4.1), 1); S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
HIT, STUCK, BOW, WAVE, NETD, CRUSH, TOSS, CATCH, SLIDE, CRASH = .22, W(20, .16), W(23, .1), W(29, .12), W(53, .75), W(58, .05), W(107, .3), W(111, .12), W(124), W(126, .1)
CLOSE0, CLOSE1, CRACK, LEAP, LIFT0, LIFT1, SOAP, MOUTH, OPEN, DROP, DOCK, PLANK1 = W(128, .1), W(133, -.1), W(136, .06), W(142, .02), W(166), W(169, .35), W(182, .05), W(182, .82), W(218), W(221, .08), W(228, .32), W(229, -.04)
# ---- air: summer fjord, open sea, still ice, night wind, summer again
for a, b, g in ((0, 6.6, -20), (11, 16.9, -21), (68.9, LEN, -20)): c(a, 'birds', g + 1, .45, dur=round(b - a, 2))
c(9.0, 'sea', -16, .45, dur=8.0); c(22.5, 'sea', -16, .45, dur=7.2); c(29.5, 'sea', -13, .5, dur=10.4); c(69.0, 'sea', -16, .45, dur=round(LEN - 69, 2))
for a, b, g in ((29.6, 40.6, -18), (44.0, 50.2, -20), (56.0, 58.7, -21), (58.6, 65.6, -16), (66.9, 69.2, -14)): c(a, 'wind', g, .45, dur=round(b - a, 2))
# ---- 1: mallet, the hull starts to slide; coconut stuck
c(0.0, 'shout', -14, .4, pitch=300, dur=.3); c(HIT, 'knock', -3, .4, n=1, pitch=240); c(HIT + .01, 'impact', -6, .45); c(HIT + .1, 'clicks', -9, n=4); c(HIT + .12, 'creak', -9, .5, dur=1.0, pitch=.8); c(.6, 'wood_scrape', -13, .5, dur=.6); c(.7, 'rumble', -12, .55, dur=5.6); c(1.0, 'timber', -14, .5, dur=1.1); c(1.35, 'whoosh', -15, dur=.8); c(2.7, 'creak', -14, .5, dur=1.0); c(W(10), 'knock', -13, n=1, pitch=640)
c(W(13), 'chuckle', -20, pitch=200); c(W(15, .1), 'whoosh', -20, dur=.35); c(W(17, -.05), 'tinkle', -13, dur=.5); c(STUCK, 'ice_ping', -10); c(STUCK + .01, 'clank', -12); c(STUCK + .12, 'squeak', -13); c(STUCK + .3, 'wobble', -17)
# ---- 2: THE SPLASH, the wave on the rival, socks
c(6.1, 'whoosh', -13, dur=.8); c(BOW - .02, 'splash', -2, .45, dur=1.2); c(BOW, 'boom', -8, .45); c(BOW + .1, 'water_rush', -10, .55, dur=2.2); c(BOW + .35, 'splash', -5, .5, dur=1.2, pan=-.4); c(BOW + .5, 'splash', -6, .5, dur=1.2, pan=.4); c(BOW + .8, 'creak', -13, .5, dur=.9); c(BOW + .7, 'cheer', -15, .5, dur=1.0)
c(WAVE - 1.0, 'wave', -9, .55, rise=1.0, dur=2.4); c(WAVE - .35, 'gasp', -17, pitch=170); c(WAVE, 'splash', -2, .5, dur=1.0); c(WAVE + .15, 'glug', -12, n=4); c(W(33), 'water_rush', -9, .5, dur=1.1); c(W(35, -.27), 'flop', -13); c(W(35, -.24), 'splash', -11, dur=.4, pan=.4); c(W(35, -.08), 'splash', -12, dur=.4, pan=.5); c(E(35, .02), 'squeak', -14); c(E(35, .15), 'squelch', -12, dur=.25)
# ---- 3: he yells; they laugh
for t in (W(37, .1), W(40), W(42, .2)): c(t, 'drip', -13)
c(W(41, .1), 'creak', -16, .5, dur=.9); c(W(44), 'squirt', -14); c(E(43, .02), 'boing', -19); c(W(45, .05), 'laugh', -18, pitch=330, n=5, pan=.4); c(E(45, .02), 'laugh', -17, pitch=250, n=4, pan=.5)
# ---- 4: five years of food
c(W(47), 'gulls', -19, n=3); c(W(48), 'tick', -12); c(W(48, .22), 'tick', -12); c(W(49), 'footsteps', -12, .6, n=7, gap=.2); c(W(50), 'knock', -15, n=1, pitch=300); c(W(52, -.1), 'winch', -13, .5, dur=.9); c(W(52), 'creak', -13, .5, dur=.8, pitch=1.2); c(NETD - .45, 'whoosh', -14, dur=.5); c(NETD, 'thud', -8, .5); c(NETD + .02, 'boom', -12, .5); c(NETD + .1, 'water_rush', -13, .5, dur=.9)
# ---- 5: the living chart
c(W(55), 'paper', -13); c(W(56), 'paper', -13); c(W(56, .1), 'wood_scrape', -18, dur=.3); c(CRUSH, 'paper', -6, .5); c(CRUSH + .04, 'clicks', -7, .5, n=4); c(CRUSH + .1, 'knock', -12, n=1, pitch=700)
for i, t in enumerate((W(63, .1), W(64, .16), W(65, .1))): c(t, 'bell', -17, pitch=1200 + 250 * i); c(t, 'tick', -8)
c(W(67), 'paper', -14, dur=.4); c(W(69), 'whoosh', -20, dur=.5); c(W(71, .08), 'knock', -10, n=1, pitch=520); c(W(71, .1), 'chime', -17)
# ---- 6: the coconut goes over the pole
c(W(76), 'wood_scrape', -12, .55, dur=1.5); c(W(74), 'gulls', -20, n=3); c(W(81), 'gasp', -20, pitch=300); c(W(84), 'chime', -13); c(W(84, .05), 'sting_win', -20); c(E(84, .02), 'chuckle', -17, pitch=190)
# ---- 7: the magazine, three gulps
c(W(86), 'paper', -11); c(W(87, .2), 'paper', -13); c(W(91), 'whoosh', -16, dur=.6); c(W(92), 'sting_dark', -17, .55); c(W(95), 'gulp', -10); c(W(95, .24), 'gulp', -11, pitch=1.2); c(W(95, .48), 'gulp', -9); c(W(95, .4), 'clicks', -15, n=6)
# ---- 8: the race; the spoon
c(W(98), 'whoosh', -12, dur=.9); c(W(99), 'wave', -8, .5, rise=.5, dur=2.2); c(W(99, .1), 'earclap', -11); c(W(101), 'splash', -10, .5, dur=1.0, pan=.5); c(W(103), 'whoosh', -10, dur=.7); c(W(104), 'splash', -9, .5, dur=1.0, pan=-.4); c(W(105), 'earclap', -13)
for i in range(4): c(TOSS + .05 + .17 * i, 'whoosh', -13 - i, dur=.16, pan=.4 - .25 * i)
c(CATCH, 'slam', -10, .5); c(CATCH + .01, 'knock', -5, .5, n=1, pitch=480); c(E(114, .02), 'laugh', -14, pitch=150, n=5, pan=.3); c(E(114, .1), 'laugh', -18, pitch=260, n=4, pan=.5)
# ---- 9: dinner
for t, g in ((W(118), -11), (W(120), -9), (W(121, .1), -7)): c(t, 'creak', g - 3, .5, dur=.8)
c(W(119), 'tinkle', -16, dur=.6); c(W(121), 'tinkle', -14, dur=.6); c(W(119, .2), 'wave', -14, .5, rise=.6, dur=2.0); c(W(122), 'gasp', -18, pitch=320); c(E(122, .05), 'gulp', -13)
c(SLIDE, 'wood_scrape', -11, .5, dur=.6); c(SLIDE + .1, 'tinkle', -9, .5, dur=.6); c(CRASH, 'crash', -8, .5); c(CRASH + .03, 'glass', -13, .5); c(CRASH + .12, 'squelch', -8, .5, dur=.3); c(CRASH + .3, 'pail', -13); c(E(127, .02), 'slurp', -9, .4)
# ---- 10: the ice closes
c(CLOSE0 - .2, 'whoosh', -13, dur=1.0); c(CLOSE0, 'grind', -9, .55, dur=1.8, pan=-.5); c(CLOSE0 + .1, 'grind', -9, .55, dur=1.8, pan=.5); c(W(130), 'ice_groan', -11, .5, dur=1.3); c(CLOSE1 - .15, 'impact', -9, .5); c(CLOSE1, 'rocks', -13, .5, dur=.9); c(CLOSE1 + .05, 'gasp', -18, pitch=230)
for i in range(12): c(39.42 + .075 * i, 'footsteps', -13, .6, n=1, pan=-.3 + .05 * i)                                       # everyone runs from the table to the rail
# ---- 11: THE CRACK
c(W(134), 'timber', -10, .5, dur=.7); c(W(134, .1), 'creak', -9, .5, dur=.6, pitch=.7); c(CRACK, 'rock_crack', 3.5, .45); c(CRACK + .02, 'slam', -4, .45); c(CRACK + .03, 'timber', -5, .45, dur=.9); c(CRACK + .12, 'crash', -10, .5); c(CRACK + .4, 'twang', -8, .5); c(CRACK + .55, 'twang', -9, .5, pitch=260, pan=.4); c(CRACK + .7, 'creak', -11, .5, dur=1.0, pitch=.7); c(CRACK + .75, 'timber', -10, .5, dur=1.0)
c(LEAP, 'yell', -15, .5, pitch=200, pan=-.3); c(LEAP + .12, 'howl', -14, .5, pitch=280, pan=.3); c(LEAP + .3, 'yell', -15, .5, pitch=160)
for i in range(4): c(LEAP + .55 + .13 * i, 'snow_steps', -10, .5, dur=.2, pan=-.4 + .25 * i); c(LEAP + .55 + .13 * i, 'flop', -13 - i % 2, .5, pan=-.4 + .25 * i)
# ---- 12: the ice climbs
c(W(145), 'ice_groan', -11, .5, dur=1.5); c(W(147), 'grind', -11, .5, dur=2.3)
for i in range(6): c(W(148) + .32 * i, 'clank', -14 + i, .5, pitch=.8 + .06 * i, pan=(-.4, .3)[i % 2]); c(W(148) + .32 * i + .03, 'rocks', -17, .55, dur=.35)
c(W(150), 'timber', -13, .5, dur=.9); c(W(156), 'ice_ping', -9); c(W(156, .1), 'gulp', -13); c(W(154), 'weep', -20, pitch=330, dur=.6)
# ---- 13: nothing to grab; THE LIFT
c(W(159, .1), 'squeak', -12, .5); c(W(160), 'squeak', -12, .5, pitch=.8); c(W(160, .1), 'screech', -15, .5, dur=.5); c(W(161), 'grind', -9, .5, dur=1.2); c(W(163), 'whoosh', -12, dur=.7); c(W(163), 'rocks', -8, .5, dur=.9); c(W(164), 'ice_groan', -11, .5, dur=1.8)
c(LIFT0 - .06, 'boom', -8, .5); c(LIFT0, 'ice_groan', -9, .55, dur=1.5); c(LIFT0 + .05, 'grind', -10, .5, dur=1.6); c(LIFT0 + .15, 'timber', -14, .5, dur=1.2); c(W(168), 'riser', -14, .5, dur=.75); c(LIFT0 + .1, 'cheer', -15, .5, dur=.9)
c(E(169, -.05), 'boom', -2, .3); c(E(169), 'water_rush', -1, .5, dur=.6); c(E(169, .02), 'rocks', -4, .5, dur=.5); c(E(169, .02), 'cheer', -9, .5, dur=.6)
c(W(167), 'winch', -15, .5, dur=.4); c(W(167, .42), 'clank', -13, .5); c(51.75, 'footsteps', -12, .5, n=4, gap=.12)            # the ladder is let down; the cook runs to his tub
# ---- 14: soap
c(W(172), 'squeeze', -11, dur=.6); c(W(173), 'squeak', -11); c(W(174), 'squelch', -14, dur=.3); c(W(176), 'squeak', -10, pitch=1.2); c(W(178), 'squeeze', -9, dur=.5); c(W(178, .2), 'squeak', -9, pitch=1.4); c(SOAP - .02, 'pop', -3, .4); c(SOAP, 'slidewhistle', -13, .5); c(SOAP + .02, 'squelch', -8, .5, dur=.2); c(SOAP + .35, 'gasp', -17, pitch=180)
# ---- 15: plop; up the ladder; the bubble
c(MOUTH, 'pop', -7, .5); c(MOUTH + .01, 'gulp', -8, .5); c(MOUTH + .02, 'squelch', -8, .5, dur=.2)
for i in range(5): c(W(186) + .26 * i, 'creak', -13, .55, dur=.24, pitch=1.2 + .08 * (i % 2)); c(W(186) + .26 * i + .1, 'knock', -15, n=1, pitch=300)
c(W(191, .1), 'knock', -12, n=1, pitch=480); c(W(192), 'thud', -13); c(E(193, -.05), 'pop', -7, .5)
# ---- 16: night. The board, her name, the happy man, the mill, the lamps
c(W(194), 'whoosh', -13, dur=1.0); c(59.4, 'knock', -3, .45, n=1, pitch=330); c(59.7, 'knock', -3, .45, n=1, pitch=330); c(E(197, .02), 'bell', -13, .5, pitch=880); c(E(197, .1), 'ice_groan', -12, .5, dur=1.2)
c(W(199), 'chime', -14); c(W(199, .1), 'earclap', -16); c(E(201, .02), 'ice_ping', -15); c(W(202, .1), 'tinkle', -17, dur=.8); c(W(203), 'slurp', -13); c(W(204), 'bigyawn', -17)
for i in range(7): c(W(206) + .24 * i, 'whoosh', -12 if i < 3 else -19, .55, dur=.22, pan=(-.3, .3)[i % 2])
c(W(207), 'creak', -17, .5, dur=.6)
for i in range(6): c(W(211) - .1 + .07 * i, 'clicks', -14, n=1, pan=-.5 + .2 * i); c(W(211) - .08 + .07 * i, 'chime', -22, pan=-.5 + .2 * i)
# ---- 17: the ice lets go, THE DROP, home
c(65.5, 'whoosh', -15, dur=.9); c(W(215), 'drip', -10); c(W(216), 'drip', -9); c(W(217), 'drip', -10); c(W(216, .2), 'birds', -17, dur=1.2); c(OPEN, 'rock_crack', -8, .5); c(OPEN + .15, 'ice_groan', -11, .5, dur=1.0); c(OPEN + .5, 'grind', -9, .5, dur=.6)
c(DROP - .1, 'wood_scrape', -11, .5, dur=.4); c(DROP + .12, 'splash', 1, .5, dur=.5); c(DROP + .13, 'boom', -6, .5); c(DROP + .2, 'water_rush', -15, .55, dur=1.0); c(DROP + .3, 'laugh', -19, pitch=210, n=5, pan=-.3); c(DROP + .4, 'cheer', -19, .5, dur=1.0)
c(W(224), 'earclap', -8, .5); c(W(224, .14), 'earclap', -10, .5); c(W(224, .1), 'whoosh', -10, dur=.7); c(W(225), 'gulls', -15, n=4); c(W(225, .3), 'cheer', -13, .5, dur=1.8, pan=.3); c(W(227), 'water_rush', -14, .5, dur=1.0); c(DOCK, 'thud', -11); c(DOCK + .05, 'creak', -13, .5, dur=.5); c(PLANK1, 'slam', -11, .5); c(PLANK1 + .01, 'knock', -9, .5, n=1, pitch=300)
# ---- 18: as round as the ship
for i in range(8): c(W(231) + .36 * i, 'thud', -11, .5, pitch=70); c(W(231) + .36 * i + .03, 'creak', -15, .55, dur=.3, pitch=.9 + .1 * (i % 2))
c(W(233), 'pop', -11); c(W(234), 'gasp', -17, pitch=280, pan=-.4); c(W(235), 'gasp', -18, pitch=200, pan=.4); c(W(237, .1), 'boing', -13); c(W(240), 'creak', -14, .5, dur=.8); c(W(240, .1), 'laugh', -19, pitch=380, n=5, pan=-.4)
c(W(242), 'slurp', -8, .5, dur=.7); c(E(244, .02), 'slurp', -4, .3, dur=.45); c(E(244, .5), 'pop', -7, .4); c(E(244, .6), 'laugh', -12, .4, pitch=260, n=5); c(E(244, .85), 'whoosh', -11, dur=.7); c(LEN - .42, 'creak', -11, .5, dur=.4)
bars = 32; music = {'style': 'score', 'loop': LEN, 'seed': 51, 'gain_db': -15.8, 'chords': ['G', 'C', 'G', 'D', 'Em', 'C', 'G', 'C', 'Am', 'G', 'C', 'Em', 'D', 'Em', 'C', 'D', 'Am', 'Em', 'Am', 'C', 'D', 'G', 'C', 'G', 'Em', 'Am', 'C', 'D', 'G', 'C', 'D', 'G'], 'hits': [HIT, round(BOW, 2), round(CRACK, 2), round(E(169), 2), round(DROP + .12, 2)], 'lead': [28, 31],
  'breaks': [[W(29), W(36), .15], [W(43, .1), W(46), .2], [W(92), W(96), .2], [W(112), W(115), .2], [W(123), W(128), .15], [W(133), W(136), .1], [W(143), W(145), .3], [W(159), W(163), .15], [E(169, -.05), E(169, .2), .1], [SOAP, W(183), .1], [W(191), W(194), .1], [W(218), DROP + .1, .15], [W(241), END + .55, .15]]}
if '--fx' in sys.argv: music['gain_db'] = -80
tension = [[0, .7], [1.5, .55], [W(13), .5], [W(23), .85], [W(33), .5], [W(46), .35], [W(52), .5], [W(54), .4], [W(58), .55], [W(63), .4], [W(76), .55], [W(84), .65], [W(86), .4], [W(92), .55], [W(97), .8], [W(107), .7], [W(115), .55], [W(123), .8], [W(128), .7], [CRACK, 1.0], [LEAP + .8, .6], [W(148), .75], [W(156), .7], [W(160), .5], [LIFT0, .9], [E(169), 1.0], [W(170), .45], [W(178), .65], [W(183), .4], [W(194), .35], [W(199), .5], [W(207), .55], [W(211), .7], [W(214), .4], [W(218), .6], [DROP, .85], [W(224), .95], [W(228), .8], [W(230), .55], [W(237), .7], [W(241), .4], [END, .5], [LEN, .7]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': .80, 'voice_margin': 13, 'max_density': 260, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects', LEN)
json.dump([{'name': 'the launch splash', 'from': round(BOW, 2), 'to': round(BOW + .7, 2)}, {'name': 'the sharp ship cracks', 'from': round(CRACK, 2), 'to': round(CRACK + .9, 2)}, {'name': 'the ice lifts her: whoomp and water', 'from': round(E(169, -.05), 2), 'to': round(W(170), 2)}, {'name': 'she drops back into the water', 'from': round(DROP + .1, 2), 'to': round(DROP + .8, 2)}], open(V + '/hero.json', 'w'), indent=1)
