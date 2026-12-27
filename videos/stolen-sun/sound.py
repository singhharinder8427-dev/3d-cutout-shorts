#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, all on the picture's own time (words.json; the same offsets as EV in map.js).
Heroes (Standing Order 28): the great mirror going up (ropes, clunk), the brass band, the cable car (hum, bang, long creak), the cheer as the light lands (in the held gap).
Run: sound.py, then tools/audio/mix.py videos/stolen-sun. sound.py --fx writes the version without music."""
import json, os, sys, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; END = w[-1]['end']; LEN = round(END + 1.45, 3); S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k):
    gain = round(gain - (6.9 if duck > .5 else 4.1), 1); S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
JERK, STOP, DANG, GIVE, BLOB, THROW, LAND, SIT, TEAR, TURN, LANDS, BALLS, DROP, BLOB2 = W(145, .02), W(146, .05), W(148), W(98, .02), W(94, .08), E(98, .22), W(102, .28), W(122, .1), W(155, .05), W(161, -.05), W(178, -.1), W(209, .15), W(241, .42), W(251, -.02)
# ---- air: high wind on the ledge, still cold air below
for a, b, g in ((0, 6.2, -19), (13.9, 19.2, -21), (24.0, 29.0, -22), (34.6, 36.9, -20), (43.0, 48.4, -19), (58.6, 64.2, -22), (74.6, LEN, -19)): c(a, 'wind', g, .45, dur=round(b - a, 2))
# ---- 1: ropes, the mirror comes up, CLUNK
c(0.0, 'creak', -9, .5, dur=1.55); c(0.05, 'winch', -13, .5, dur=1.5); c(0.35, 'creak', -12, .5, dur=1.1, pitch=1.3); c(1.02, 'whoosh', -15, dur=.7); c(1.70, 'clang', -4, .3); c(1.71, 'impact', -5.5, .3); c(1.86, 'wobble', -19); c(2.03, 'flop', -14, pan=-.5); c(2.07, 'flop', -14, pan=.5); c(2.2, 'laugh', -24, pitch=280, n=4)
c(W(11, .1), 'squeak', -19); c(E(12, .02), 'chuckle', -20, pitch=210); c(W(14, .1), 'whoosh', -20, dur=.3); c(W(15, .04), 'whoosh', -15, dur=.25); c(W(15, .16), 'pop', -14); c(W(15, .28), 'chime', -16); c(5.0, 'whoosh', -14, dur=1.4)
# ---- 2: he laughs; the soup goes stiff
c(W(28), 'laugh', -21, pitch=170, n=5); c(E(29, .02), 'laugh', -18, pitch=170, n=7); c(6.6, 'glug', -24, n=3); c(W(32), 'tinkle', -19, dur=.8); c(W(35), 'ice_groan', -19, dur=.7); c(W(36), 'rock_crack', -20); c(W(37, .02), 'ice_ping', -12); c(W(37, .2), 'clank', -15); c(E(37, .1), 'gasp', -20, pitch=170); c(E(37, .3), 'wobble', -20)
# ---- 3: bowl down, click, light
c(W(43), 'thud', -18); c(W(43, .02), 'tinkle', -20); c(W(45, .10), 'clicks', -7, n=1); c(W(45, .13), 'bell', -19); c(E(46, .03), 'chuckle', -18, pitch=170); c(13.7, 'whoosh', -14, dur=.9)
# ---- 4: the cloth
for i in range(6): c(W(50) + .23 * i, 'squeak', -17 - (i % 2) * 2, pitch=1 + .12 * (i % 3))
c(E(53, .1), 'chime', -18); c(16.0, 'whoosh', -16, dur=1.0)
# ---- 5: valley, the woman, the frozen washing
c(W(57), 'wind', -20, .5, dur=2.0); c(W(63), 'whoosh', -17, dur=.7); c(W(66), 'squeak', -19); c(W(66, .3), 'gasp', -20, pitch=300); c(W(67, .1), 'flop', -19); c(E(68, .02), 'weep', -20, pitch=310, dur=.8)
for i in range(6): c(W(70, .1) + .17 * i, 'clicks', -13 - (i % 2) * 3, n=1, pan=-.6 + .24 * i)
c(W(72), 'ice_ping', -21); c(W(73), 'ice_groan', -23, dur=.6)
# ---- 6: the cable car up into the sun
c(20.9, 'bell', -18); c(W(75), 'hum', -11, .55, dur=round(W(88, .3) - W(75), 2)); c(W(75, .1), 'ratchet', -15, .55, dur=2.4); c(W(76), 'shout', -22, pitch=260); c(W(80), 'clank', -15); c(W(81, .2), 'clank', -17); c(W(86), 'chime', -15); c(W(86, .1), 'sting_win', -20); c(E(87, .03), 'gasp', -20, pitch=240); c(W(88, .1), 'clank', -14)
# ---- 7: squirt, splat
c(W(89, .02), 'squirt', -13); c(W(90, .1), 'squeeze', -18, dur=.5); c(BLOB - .35, 'squirt', -13); c(BLOB, 'squelch', -8, dur=.3); c(BLOB + .3, 'boing', -20); c(GIVE + .2, 'flop', -16); c(E(98, .03), 'laugh', -18, pitch=170, n=5)
# ---- 8: the roll
c(THROW, 'whoosh', -12, dur=.5); c(THROW + .3, 'paper', -12); c(THROW + .5, 'whoosh', -14, dur=.7); c(THROW + .55, 'slidewhistle', -23); c(LAND, 'thud', -10); c(LAND + .02, 'paper', -11); c(LAND + .4, 'paper', -15); c(LAND + .9, 'paper', -17)
for i in range(9): c(W(103) + .2 * i, 'sweep_broom', -21, dur=.16, pan=(-.4, .3, 0)[i % 3])
c(W(105), 'shout', -21, pitch=290); c(E(108, .02), 'crowd', -17, dur=.9); c(W(107), 'shout', -23, pitch=170)
# ---- 9: people pour in, the band, the cloud
c(W(108, .4), 'crowd', -16, .55, dur=round(W(118) - W(108, .4), 2)); c(31.4, 'snow_steps', -13, .6, dur=2.0)
B = W(110); beat = 60 / 126
for i in range(int((W(117) - B) / beat) + 1):
    t = B + i * beat; c(t, 'drum_hit', -7.7, .5, pan=.15); c(t + beat / 2, 'drum_hit', -14.5, .5, pan=.15)
    if i % 2 == 0: c(t, 'horn', -8.4, .5, pitch=(392, 523, 659, 523)[(i // 2) % 4], dur=beat * 1.7, pan=-.15)
c(W(112, .3), 'cheer', -20); c(W(117, .05), 'downer', -13, dur=.7); c(W(117, .25), 'gasp', -17, pitch=220); c(W(118, .1), 'whoosh', -13, dur=.9); c(W(121), 'wind', -14, .55, dur=1.2); c(SIT, 'flop', -7, .5); c(SIT + .03, 'boom', -16); c(SIT + .35, 'squeeze', -15, dur=.6); c(W(123, .2), 'crowd', -17, dur=1.6); c(E(126, .02), 'weep', -20, pitch=240, dur=.7)
# ---- 10: the bell; boots; the door
for t in (W(127), W(128, .1), W(129, .1), W(130), W(131)): c(t, 'bell', -15, .5, pitch=1500)
c(E(131, .03), 'bell', -10, pitch=1500); c(E(131, .22), 'bell', -11, pitch=1500); c(W(133), 'footsteps', -12, .6, n=8, gap=.14); c(W(134), 'shout', -21, pitch=290); c(W(136), 'laugh', -20, pitch=370, n=4); c(W(137, .1), 'footsteps', -12, .6, n=5, gap=.14); c(W(137, .2), 'thud', -14); c(W(139), 'thud', -14); c(W(140), 'thud', -12); c(E(140, .02), 'slam', -9)
# ---- 11: up, BANG, dead, creak
c(E(140, .0), 'hum', -10, .55, dur=round(JERK - E(140), 2)); c(E(140, .1), 'ratchet', -14, .55, dur=round(JERK - E(140) - .1, 2)); c(W(141, .1), 'cheer', -21); c(JERK, 'slam', -5, .42); c(JERK + .02, 'clang', -7, .42); c(JERK + .04, 'screech', -12, .5, dur=.6); c(JERK + .2, 'scream', -17, .55, pitch=300); c(STOP, 'impact', -7, .42); c(STOP + .02, 'downer', -14, dur=.8); c(STOP + .12, 'howl', -18, pitch=220)
c(STOP + .3, 'creak', -7, .5, dur=1.1); c(DANG + .1, 'creak', -8, .5, dur=.9, pitch=.8); c(DANG + .85, 'creak', -9, .5, dur=.9, pitch=1.15); c(E(151, .02), 'gulp', -13); c(E(151, .1), 'laugh', -21, pitch=380, n=3)
# ---- 12: the cloud tears, the mirrors turn
c(W(153), 'whoosh', -14, dur=1.0); c(TEAR, 'rip', -9, .5, dur=.5); c(TEAR + .1, 'wind', -11, .5, dur=1.6); c(W(156), 'sting_win', -15); c(W(157), 'gasp', -20, pitch=260)
for i in range(3): c(TURN + .1 * i, 'hum', -13, .5, dur=.62, pitch=1 + .25 * i, pan=(-.5, 0, .5)[i]); c(TURN + .1 * i + .62, 'clank', -12, .5, pan=(-.5, 0, .5)[i]); c(TURN + .1 * i + .45, 'chime', -13, .5)
c(E(162, .02), 'cheer', -20)
# ---- 13: the light slides down; THE CHEER
c(W(163), 'riser', -13, .5, dur=round(LANDS - W(163), 2)); c(W(166), 'chime', -14); c(W(168), 'tinkle', -15, dur=1.2); c(W(171), 'tinkle', -15, dur=1.2); c(W(173), 'chime', -13); c(W(175), 'gasp', -18, pitch=250); c(LANDS, 'sting_win', -9, .5)
for t, g, p in ((LANDS + .10, -5, 0), (LANDS + .32, -5, -.4), (LANDS + .5, -4, .4), (LANDS + .8, -6, 0)): c(t, 'cheer', g, .5, dur=1.5, pan=p)
c(LANDS + .15, 'crowd', -7, .5, dur=2.0); c(LANDS + .5, 'howl', -15, pitch=310); c(LANDS + .9, 'sob', -17, pitch=190)
# ---- 14: glasses, chairs, drinks
c(W(179), 'crowd', -21, .5, dur=5.0)
for t in (W(180, .18), W(180, .32), W(181, .18), W(181, .30)): c(t, 'clicks', -9, n=1); c(t + .02, 'chime', -21)
c(W(182, .14), 'clank', -14); c(W(182, .3), 'slam', -13); c(W(183, .16), 'flop', -13); c(W(184, .04), 'clank', -14); c(W(184, .2), 'slam', -13); c(W(185, .12), 'flop', -13); c(E(186, .02), 'bigyawn', -21); c(W(188), 'snow_steps', -15, dur=.6); c(W(189, .1), 'tinkle', -12, dur=.7); c(W(190, .1), 'ice_ping', -13); c(E(190, .03), 'slurp', -14)
# ---- 15: banner, mirrors, the town below, ten rays
c(56.6, 'whoosh', -15, dur=1.0); c(W(193), 'earclap', -17); c(W(193, .4), 'earclap', -19); c(58.4, 'whoosh', -15, dur=.8); c(W(195), 'chime', -14); c(W(195, .12), 'chime', -15); c(W(195, .24), 'chime', -16); c(59.7, 'whoosh', -15, dur=1.0); c(W(202), 'sting_win', -17); c(W(206), 'riser', -16, dur=round(BALLS - W(206), 2))
for i in range(10): c(BALLS + .012 * i, 'ice_ping', -14, .5, pitch=1 + .09 * i, pan=-.6 + .13 * i)
c(BALLS + .16, 'whoosh', -12, dur=.6)
for i in range(8): c(BALLS + .2 + .05 * i, 'chime', -18)
c(BALLS + 1.15, 'sizzle', -10, .5, dur=.6); c(BALLS + 1.25, 'pop', -14); c(E(214, .03), 'chuckle', -18, pitch=210)
# ---- 16: the little spot, the big one
c(64.0, 'whoosh', -14, dur=.9)
for i in range(6): c(W(216) + .2 * i, 'tick', -10, pitch=1 + .1 * i); c(W(216) + .2 * i + .02, 'chime', -23)
c(W(219), 'chuckle', -20, pitch=380); c(W(221), 'boing', -17); c(E(221, .02), 'gasp', -17, pitch=180); c(W(222), 'whoosh', -14, dur=1.0)
for t in (W(228, -.05), W(229, .02), W(230, -.12)): c(t, 'whoosh', -15, dur=.42); c(t + .4, 'clicks', -12, n=2)
for t in (W(229, .4), W(230, .1), W(230, .45), W(231, .1), W(231, .4)): c(t, 'pop', -11)
# ---- 17: the ladder, the run, the chair, the blob
c(W(232), 'whoosh', -15, dur=.8); c(W(233), 'creak', -13, dur=1.0); c(W(234), 'wood_scrape', -17, dur=.4); c(W(235), 'snow_steps', -13, dur=.9); c(DROP - .9, 'snow_steps', -11, dur=.6); c(DROP - .02, 'flop', -8, .5); c(DROP + .03, 'creak', -11, .5, dur=.7); c(DROP + .3, 'bigyawn', -20); c(W(243), 'sizzle', -20, dur=.4); c(W(244, .1), 'gasp', -20, pitch=170); c(BLOB2 - .13, 'squirt', -6, .4); c(BLOB2 + .12, 'squelch', -2.5, .3, dur=.3); c(END + .1, 'chuckle', -14, pitch=210); c(END + .3, 'laugh', -15, pitch=170, n=4); c(END + .62, 'whoosh', -12, dur=.8); c(LEN - .5, 'creak', -13, .5, dur=.5)
bars = 32; music = {'style': 'score', 'loop': LEN, 'seed': 33, 'gain_db': -15.8, 'chords': ['Em', 'C', 'G', 'D', 'G', 'C', 'D', 'G', 'Em', 'Am', 'C', 'G', 'Em', 'C', 'D', 'G', 'Am', 'Am', 'Em', 'C', 'D', 'G', 'C', 'G', 'D', 'G', 'C', 'D', 'G', 'C', 'D', 'G'], 'hits': [1.72, round(JERK, 2), round(LANDS, 2), round(BALLS, 2)], 'lead': [22, 26],
  'breaks': [[W(36), W(38, -.05), .12], [W(45), W(47), .2], [BLOB - .1, W(95), .1], [W(109), W(118), .18], [SIT, W(127), .15], [JERK, W(152), .08], [LANDS - .1, LANDS + .05, .1], [BALLS + 1.0, W(215), .2], [W(221), W(222), .2], [W(246), END + .5, .15]]}
if '--fx' in sys.argv: music['gain_db'] = -80
tension = [[0, .7], [1.75, .85], [W(9), .45], [W(15), .75], [W(20), .5], [W(29), .4], [W(38), .5], [W(47), .35], [W(54), .45], [W(66), .55], [W(70), .4], [W(75), .55], [W(86), .7], [W(88), .4], [THROW, .7], [W(103), .6], [W(109), .7], [W(117), .5], [SIT, .55], [W(127), .6], [W(141), .7], [JERK, .9], [W(148), .35], [W(152), .5], [TEAR, .75], [TURN, .85], [W(163), .7], [LANDS, 1.0], [W(179), .85], [W(191), .6], [W(200), .8], [BALLS, .85], [W(215), .5], [W(228), .85], [W(232), .6], [DROP, .6], [W(246), .35], [END, .5], [LEN, .7]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': .80, 'voice_margin': 13, 'max_density': 260, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
json.dump([{'name': 'the great mirror locks', 'from': 1.6, 'to': 2.2}, {'name': 'the brass band', 'from': round(W(114), 2), 'to': round(W(117), 2)}, {'name': 'the cable car: bang and creak', 'from': round(JERK, 2), 'to': round(STOP + 1.2, 2)}, {'name': 'the cheer as the light lands', 'from': round(E(178), 2), 'to': round(W(179), 2)}, {'name': 'the last blob', 'from': round(BLOB2, 2), 'to': round(BLOB2 + .5, 2)}], open(V + '/hero.json', 'w'), indent=1)
