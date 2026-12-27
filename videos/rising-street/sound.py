#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, all timed from words.json (the same formulas as map.js / people.js).
Heroes (Standing Order 28): the screws and the row's groan (from frame 0, loudest on "6,000 screws turn"), the builder's whistle, the boot seller's sour whistle, the two boots leaving his feet and the mud.
Run: sounds.py <folder of CC0 recordings>, then sound.py, then tools/audio/mix.py videos/rising-street."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); S = []; X = 'out/sfx/'
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3); END = E(len(w) - 1); LEN = round(END + 1.3, 3)
BLOW = [W(112, .34), W(131), W(133)]; BI = W(32, -.04); JA = W(39, -.06); GB = W(95, .12); UP = W(97, .02); DI = W(106); CL = W(110, .08); GRAB = W(171, .02); WEAR = [W(210, -.02), W(211, .06)]; HK = W(226, .02); OT = W(228, .02)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6, dur=None, frm=0, fi=0.005, fo=0.05, pan=0): S.append({'file': f'{X}{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': round(frm, 3), **({'dur': round(dur, 3)} if dur else {}), 'fade_in': fi, 'fade_out': fo, **({'duck': duck} if duck else {}), **({'pan': pan} if pan else {})})
turn = lambda t, n, g, h=None, duck=0.6: f(t, f'screws{n}', g, duck)
# ---- air: birds over the prairie flowers, the lake, the people of the street
c(0, 'birds', -29, 0.4, dur=30); c(W(58), 'gulls', -25, 0.4); c(W(58), 'wind', -26, 0.5, dur=2.2); c(E(195), 'birds', -28, 0.4, dur=11)
f(2.3, 'murmur', -25, 0.5, dur=4.6, fi=0.6, fo=0.6); f(W(135), 'murmur', -25, 0.5, dur=5.0, frm=4, fi=0.4, fo=0.5); f(W(153), 'murmur', -21, 0.55, dur=2.9, frm=1, fi=0.3, fo=0.6)
# ---- 1: the men on their hands, the row jumps up
turn(0.13, 0, -9); f(0.1, 'groan', -16, 0.6, dur=2.4); f(0.42, 'gasp', -19, dur=0.7, frm=1, fi=0.05, fo=0.3)
f(0.45, 'hands', -15)
turn(1.33, 1, -17); c(W(8), 'whoosh', -20, dur=0.6); turn(4.03, 2, -18); turn(5.03, 0, -21)
c(E(18, .02), 'clank', -19); c(W(24), 'squelch', -14, dur=0.6); c(E(25, .03), 'glug', -13, n=2)
# ---- 2: he bites the boot; the boot is a jar
c(W(26), 'whoosh', -19, dur=0.8); c(W(29, .1), 'chuckle', -19, pitch=250); c(BI - .02, 'chew', -13, dur=0.5); c(BI + .1, 'squeak', -17); c(E(38, .0), 'laugh', -16, pitch=235, n=4)
c(JA + .02, 'pop', -14); c(W(42, .05), 'squeak', -17); c(E(46, .02), 'pop', -9)
# ---- 3: the whistle goes between his teeth
c(E(46, .12), 'whoosh', -17, dur=0.5); c(W(52), 'clicks', -17, n=1)
# ---- 4: the flat wet town, the little boat, the brick sewer
c(W(60), 'whoosh', -20, dur=1.0); c(W(65, .05), 'splash', -20); c(W(67), 'drip', -13); c(W(69), 'whoosh', -20, dur=0.7); turn(W(73, -.05), 1, -18);
f(W(74, .1), 'drops', -14)
c(W(75), 'wind', -21, 0.55, dur=1.1)
# ---- 5: the little clay street: crank, crack, customers slide into the boot
f(W(82, -.35), 'crank', -13, 0.6, dur=1.0); c(W(86), 'rock_crack', -13); c(W(87, .05), 'rock_crack', -9);
f(W(90, .25), 'slides', -14)
c(W(90, .02), 'slidewhistle', -21, dur=0.7); c(E(94, .02), 'chuckle', -16, pitch=245)
# ---- 6: he waves a boot, dips it, claps two together
c(GB, 'squeak', -17); c(UP - .1, 'whoosh', -17, dur=0.3)
f(UP + .22, 'slides', -18, dur=0.5)
c(DI - .02, 'squelch', -14, dur=0.4); c(CL, 'thud', -8); c(E(110, .02), 'whoosh', -17, dur=0.8)
# ---- 7: THE WHISTLE, then six thousand screws; the row; the coin
f(BLOW[0], 'whistle', -6.5, 0.7); c(BLOW[0] + .95, 'riser', -20, dur=0.6); turn(W(116, -.02), 0, -7, 0, 0.7); f(W(116), 'groan', -15, 0.62, dur=3.0)
turn(W(123, .15), 2, -17); f(W(123), 'groan', -19, 0.6, dur=2.2, frm=0.4, fi=0.2); c(W(124), 'gasp', -20, pitch=300); turn(W(127), 0, -17); c(W(129, -.16), 'clicks', -10, n=1); c(E(130, .04), 'bell', -19, pitch=2600)
# ---- 8: whistle, turn, whistle, turn; the hat shop and the ladies riding up
f(BLOW[1], 'whistle_s', -9, 0.8); turn(W(132), 1, -10.5, 0, 0.7); f(BLOW[2], 'whistle_s', -9, 0.8); turn(W(134), 2, -10.5, 0, 0.7)
for i, g in ((0, -17), (2, -20), (4, -21)): turn(W(134, .75 * (i + 1)), i % 3, g)
c(W(139), 'chime', -20); f(W(144), 'groan', -20, 0.6, dur=2.6); f(E(150, -.1), 'laugh2', -18, 0.6, dur=1.0, frm=0.6)
# ---- 9: under the street on the last day; he creeps in
f(W(155), 'runwood', -18, 0.6, dur=1.2); c(W(161), 'footsteps', -17, n=4);
# ---- 10: HIS OWN WHISTLE; six hundred men take hold ... and one finger
f(W(168), 'sour', -6.5, 0.75); f(W(168, .98), 'peep', -14, 0.6); f(GRAB - .05, 'heave0', -8, 0.65); c(GRAB, 'clank', -13); c(W(173), 'creak', -18); c(W(178, .06), 'pop', -11); f(W(181), 'peep', -17, 0.55); f(E(182, .02), 'peep', -13, 0.6)
# ---- 11: the staff, five flags; the paper; the window cleaner
f(W(189), 'flags', -15)
c(W(195), 'bell', -19); c(W(196), 'paper', -13); c(W(201), 'whoosh', -19, dur=0.7); c(W(202), 'squeak', -16); c(E(203, .02), 'chime', -18)
# ---- 12: he runs home; one boot, two boots
f(W(207), 'mudrun', -14); f(WEAR[0] - .29, 'suck0', -5, 0.72); f(WEAR[1] - .29, 'suck1', -3, 0.8); c(W(214), 'squelch', -18, dur=0.3); c(E(218, .02), 'gasp', -15, pitch=230); f(W(219), 'laugh', -21, 0.55, dur=2.4, frm=0.2)
# ---- 13: the lady's umbrella; his own words come back
c(HK, 'clicks', -11, n=1); f(OT - .30, 'suck2', -3, 0.8, dur=0.47, fo=0.12); c(W(231, .1), 'boing', -20); f(END - .02, 'laugh', -10, 0.6, dur=1.2, frm=0.3, fo=0.4); c(END + .12, 'sob', -19, pitch=230); f(LEN - .50, 'groan', -13, None, dur=0.5, fi=0.3, fo=0.02)
music = {'style': 'score', 'loop': LEN, 'seed': 33, 'gain_db': -15.3, 'chords': ['Dm', 'Am', 'F', 'C', 'F', 'C', 'G', 'C', 'Am', 'F', 'C', 'G', 'F', 'Dm', 'C', 'F', 'G', 'C', 'F', 'C', 'Dm', 'Am', 'Dm', 'F', 'C', 'G', 'C', 'F', 'Dm', 'G', 'C', 'Am'], 'hits': [round(W(116), 2), round(W(134), 2), round(W(188), 2), round(OT, 2)], 'lead': [16, 20],
         'breaks': [[W(45), E(46) + .1, 0.2], [W(87), W(87) + .45, 0.15], [BLOW[0] - .2, W(114), 0.06], [E(130) - .1, W(131), 0.3], [W(165), W(171), 0.05], [W(178), E(182) + .3, 0.12], [WEAR[0] - .15, WEAR[1] + .2, 0.3], [HK, OT + .15, 0.1], [W(232), END + .2, 0.3]]}
tension = [[0, 0.8], [W(9), 0.7], [W(16), 0.55], [W(26), 0.4], [W(39), 0.4], [W(47), 0.5], [W(56), 0.4], [W(68), 0.55], [W(78), 0.45], [W(86), 0.65], [W(95), 0.5], [W(111), 0.6], [W(116), 1.0], [W(126), 0.8], [W(131), 0.8], [W(135), 0.65], [W(144), 0.8], [W(151), 0.6], [W(158), 0.45], [W(171), 0.7], [W(178), 0.3], [W(183), 0.55], [W(188), 0.85], [W(200), 0.8], [W(204), 0.6], [W(215), 0.4], [W(224), 0.5], [OT, 0.8], [END, 0.6], [LEN, 0.8]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects, film', LEN)
json.dump([{'name': 'the screws, frame 0', 'from': 0.1, 'to': 1.2}, {'name': "the builder's whistle", 'from': round(BLOW[0] + .05, 2), 'to': round(BLOW[0] + 1.0, 2)}, {'name': 'six thousand screws', 'from': W(116), 'to': round(W(116) + 1.0, 2)}, {'name': "the boot seller's whistle", 'from': W(168), 'to': round(W(168) + 1.0, 2)}, {'name': 'a boot leaves his foot', 'from': round(WEAR[1] - .1, 2), 'to': round(WEAR[1] + .3, 2)}, {'name': 'his boots come out', 'from': round(OT - .15, 2), 'to': round(OT + .25, 2)}], open(V + '/hero.json', 'w'), indent=1)
