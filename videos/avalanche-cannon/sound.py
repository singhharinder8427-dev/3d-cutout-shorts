#!/usr/bin/env python3
"""Writes audio.json from the spoken words and the film's action times: python3 sound.py, then tools/audio/mix.py. Hero sounds: cannon, avalanches, storm."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(H + '/words.json')); w = w if isinstance(w, list) else w['words']
W = lambda i: w[i]['start']; E = lambda i: w[i]['end']; LEN = 79.46; VO = 78.8649; END = E(241)
C = []
def cue(t, kind, db=None, **k):
    c = {'t': round(t, 3), 'kind': kind, **k}
    if db is not None: c['gain_db'] = db
    C.append(c)
def whip(t, d=0.5, db=-19, **k): cue(t - d * 0.6, 'whoosh', db, dur=d, duck=True, **k)
rel = lambda t0, pts: [[round(a - t0, 3), v] for a, v in pts]
F = [W(13) - 0.02, W(127) - 0.02, W(141) - 0.02]
# ---- 1. the gun swings, fires
cue(0, 'blizzard', -24, dur=8.2, vol=[[0, .7], [4, .4], [8.2, .1]], duck=0.4)
cue(0.02, 'grind', -20, dur=1.5, duck=True); 
cue(W(11) + 0.1, 'ratchet', -22, n=4, duck=True)
cue(F[0], 'cannon', -4.5, dur=3.2, echo=0.55, duck=0.3); cue(F[0] + 0.12, 'scream', -21, duck=True, pan=-0.4)
cue(F[0] + 0.5, 'clank', -19, pan=0.25, duck=True)
cue(W(18), 'cannon', -17, far=0.75, dur=1.8, duck=0.3)
# ---- 2. the boom rolls into the lodge
whip(7.85, 0.6, -15)
cue(W(27) - 0.06, 'cannon', -9, far=0.9, dur=1.6, echo=0.3, duck=0.45); cue(W(27), 'timber', -19, dur=0.8, duck=True)
cue(W(29) + 0.3, 'scream', -23, duck=True, pan=-0.3)
cue(W(32), 'sizzle', -23, dur=1.7, duck=True)
cue(W(34) - 0.03, 'pop', -16, duck=True); cue(W(34) + 0.09, 'pop', -18, duck=True); cue(W(36), 'flop', -19, duck=True)
whip(12.45, 0.5, -16)
# ---- 3. the plow boss
cue(12.4, 'rumble', -27, dur=4.7, rate=15, duck=0.4); cue(W(46) - 0.12, 'laugh', -20, pitch=165, duck=0.35); cue(16.78, 'chuckle', -17, pitch=230, duck=0.3)
whip(17.4, 0.5, -16)
# ---- 4. another shell
cue(W(57) + 0.1, 'slam', -13, dur=0.9, duck=0.45); cue(18.95, 'ratchet', -18, n=3)
whip(19.42, 0.5, -15)
# ---- 5. snow piles up and goes
cue(19.7, 'blizzard', -19, dur=3.6, vol=[[0, 0], [0.6, .8], [2.6, 1], [3.6, .2]], duck=0.45); cue(W(65), 'ice_groan', -20, dur=1.2, duck=True)
t = W(70) - 0.02; cue(t, 'avalanche', -11, dur=2.3, vol=rel(t, [(t, .3), (t + .5, .8), (W(73) + .2, 1), (W(75), .5), (t + 2.3, 0)]), duck=0.4)
cue(W(74), 'boing', -20, duck=True)
whip(24.88, 0.5, -15)
# ---- 6. the mayor chooses
cue(W(82) - 0.08, 'coins', -19, dur=0.75, duck=0.4); cue(28.42, 'weep', -20, duck=0.3)
whip(28.15, 0.45, -20); whip(29.3, 0.5, -16); cue(30.12, 'laugh', -19, pitch=165, duck=0.3)
# ---- 7. the snowman
cue(E(91) + 0.45, 'snow_steps', -20, dur=0.8, duck=True); whip(31.32, 0.4, -20)
cue(W(96) + 0.02, 'flop', -16, duck=True); 
cue(W(107), 'boing', -20, duck=True); cue(W(107) + 0.62, 'laugh', -18, pitch=165, duck=0.3)
# ---- 8. the storm (hero): heard before it is seen, loudest in the pause after "canyons"
t = 35.3; cue(t, 'blizzard', -7.5, dur=9.6, vol=rel(t, [(t, 0), (36.0, .4), (36.7, .8), (37.6, .9), (38.55, 1), (38.95, 1), (39.4, .45), (40.4, .28), (42.0, .3), (42.9, .3), (43.1, .12), (44.5, .16), (44.9, 0)]), duck=0.42)
cue(36.7, 'thunder', -14, dur=2.4, duck=0.4)
# ---- 9. she closes the road, fires
cue(W(119), 'winch', -21, dur=0.45, duck=True); cue(W(119) + 0.42, 'clank', -17, duck=True); cue(W(121) + 0.05, 'snow_steps', -19, dur=0.7, duck=True)
cue(W(122) + 0.05, 'ratchet', -22, n=3, duck=True)
cue(F[1], 'cannon', -4, dur=2.4, echo=0.4, duck=0.4); cue(F[1] + 0.32, 'shellfly', -16, dur=0.52, pitch=1500, end=560)
# ---- 10. "Thud." and nothing
cue(W(128) - 0.03, 'flop', -9, duck=0.4); cue(W(128) - 0.03, 'thud', -9, pitch=110, duck=0.4); cue(43.4, 'earth', -14, dur=0.4)
# ---- 11. one notch higher
cue(W(134), 'ratchet', -18, n=9, gap=0.11, duck=True); cue(W(138) + 0.04, 'clank', -18, duck=True); cue(W(140) - 0.14, 'slam', -17, dur=0.6, duck=True)
cue(F[2], 'cannon', -4, dur=3.4, echo=0.65, duck=0.38); cue(F[2] + 0.62, 'shellfly', -17, dur=0.95, pitch=1700, end=520, duck=0.4)
# ---- 12. her avalanche (hero)
cue(W(145), 'cannon', -14, far=0.8, dur=1.4, echo=0.2, duck=0.4); cue(W(146) - 0.02, 'rock_crack', -13, duck=0.45); cue(W(148), 'ice_groan', -17, dur=0.9, duck=True); cue(W(150) - 0.04, 'rock_crack', -12, duck=0.45)
t = 50.48; cue(t, 'avalanche', -4.5, dur=2.9, vol=rel(t, [(t, .35), (50.66, .9), (51.2, 1), (51.75, 1), (52.1, .55), (52.5, .22), (t + 2.9, 0)]), duck=0.42)
cue(W(156) + 0.02, 'bell', -21, pitch=1500, duck=True); cue(53.95, 'cheer', -20, dur=0.6)
whip(54.35, 0.5, -16)
# ---- 13. his avalanche (hero)
cue(55.12, 'rock_crack', -6); cue(W(165) - 0.02, 'ice_groan', -18, dur=0.7, duck=True)
t = W(166) - 0.04; cue(t, 'avalanche', -3.5, dur=4.2, lumps=20, vol=rel(t, [(t, .3), (56.4, .6), (57.2, .85), (57.95, 1), (58.2, 1), (58.8, .75), (59.2, .35), (59.45, .12), (t + 4.2, 0)]), duck=0.46)
for i in range(3): cue(W(176) - 0.12 + 0.17 * i, 'slam', -13 - i, dur=0.9, duck=0.4, pan=(-.4, 0, .4)[i])
cue(57.98, 'scream', -18, duck=0.3); cue(W(180) - 0.02, 'glug', -19, duck=True); cue(60.08, 'weep', -16, duck=0.3)
# ---- 14. a thousand shells, the gun retires
whip(60.75, 0.5, -20); cue(W(183), 'coins', -27, dur=2.4, rate=9, duck=True); cue(62.74, 'coins', -21, dur=0.25, rate=20)
cue(W(198), 'bugle', -23, duck=True); cue(W(202) + 0.02, 'bell', -21, pitch=1250, duck=True); whip(67.95, 0.5, -16)
# ---- 15. the branch
cue(W(205) - 0.05, 'rustle', -21, dur=2.6, duck=0.4); t = W(216) - 0.03; cue(t + 0.36, 'flop', -6, duck=0.3); cue(t + 0.4, 'thud', -9, pitch=110, duck=0.4)
cue(W(217) + 0.1, 'snow_steps', -20, dur=1.1, duck=True); cue(W(220) + 0.42, 'flop', -8); cue(W(220) + 0.45, 'thud', -11, pitch=110)
# ---- 16, 17. the job, the flag
whip(73.55, 0.45, -18); whip(74.12, 0.4, -20); cue(W(227), 'coins', -18, dur=0.4, duck=0.4); cue(W(227) + 0.05, 'cheer', -18, dur=1.3, duck=0.45)
cue(W(231), 'weep', -23, duck=True); cue(W(237), 'paper', -21, dur=0.6, duck=True); cue(W(241) + 0.25, 'chuckle', -19, pitch=230, duck=0.3); whip(79.05, 0.75, -13)
C.sort(key=lambda c: c['t'])
A = {'tail': round(LEN - VO, 4), 'lufs': -14, 'music': {'style': 'score', 'seam': True, 'loop': LEN, 'seed': 22, 'gain_db': -11.5,
     'chords': ['Dm', 'Bb', 'F', 'C', 'Dm', 'F', 'C', 'Bb', 'Dm', 'Gm', 'Dm', 'Bb', 'C', 'F', 'C', 'Dm', 'Bb', 'A', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'Am', 'F', 'C', 'Bb', 'F', 'C', 'F', 'A'],
     'hits': [W(27), W(70), W(112), W(150), W(166), W(174)], 'lead': [25, 30],
     'breaks': [[F[0] - 0.1, F[0] + 0.75, 0.15], [15.0, 15.25, 0.3], [F[1] - 0.1, 44.85, 0.05], [F[2] - 0.1, W(145), 0.3], [55.05, W(166), 0.1], [W(179), 60.55, 0.12], [W(216) - 0.1, W(218), 0.2]]},
     'tension': [[0, .75], [3.5, .85], [5, .6], [8.4, .6], [10.7, .7], [12.5, .4], [17, .35], [19.4, .4], [22.5, .65], [23.6, .9], [24.8, .4], [28, .5], [30.6, .35], [35.4, .4], [36.6, .8], [38.6, .95], [40, .65], [42.1, .9], [44.9, .6], [46.9, .95], [48.6, .7], [50.6, 1], [51.9, 1], [52.8, .45], [54.4, .4], [55.7, .9], [58.2, 1], [59.4, .3], [61, .35], [62.7, .55], [66, .35], [68.2, .4], [71.5, .45], [73.4, .5], [74.5, .8], [76, .5], [78.2, .55], [LEN, .75]], 'sfx': C}
json.dump(A, open(H + '/audio.json', 'w'), indent=1); print(len(C), 'cues')
