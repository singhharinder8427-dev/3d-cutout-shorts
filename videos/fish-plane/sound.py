"""Writes audio.json: every effect lands on the picture's own time. Run: python3 videos/fish-plane/sound.py
words.json = the voice; events.json = the moments in route.js (EV); plane_volume.json = [[T, 0..1 by distance to the lens, engine speed, metres]], measured from route.js.
Hero sound (Standing Order 28): the plane and its wind; then the great drop of fish; then the kick. No music unless the user asks.
voice_margin 11 dB instead of the usual 13: with 13 the plane sinks to where nobody hears it (the helicopter film). Checked with speech recognition on the full mix."""
import json, os
V = os.path.dirname(os.path.abspath(__file__)); L = lambda f: json.load(open(os.path.join(V, f)))
w = L('words.json'); w = w['words'] if isinstance(w, dict) else w; EV = L('events.json'); H = L('plane_volume.json')
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); LEN = 76.1; VO = 75.5; S = []
def c(t, kind, gain, duck=0.45, **k): S.append({'t': round(t, 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def keys(a, b, f): return [[round(x[0] - a, 2), round(f(x), 3)] for x in H if a - 0.01 <= x[0] <= b + 0.11]
def plane(a, b, gain, rpm, duck=0.6, air=0.35, vol=None): c(a, 'propplane', gain, duck, dur=round(b - a, 2), air=air, vol=keys(a, b, vol or (lambda x: x[1] ** 0.7)), rpm=[[round(t - a, 2), r] for t, r in rpm])
# ---- the plane: over the lens in the first second, off to the lake on Saturday, loudest in the dive, back again at the very end
plane(0, 12.5, 1.0, [(0, 1.05), (2.2, 1.0), (12.5, 0.94)], vol=lambda x: x[1] ** 0.6 if x[0] < 2.6 else x[1] ** 0.7 * (1 - 0.45 * min(1, (x[0] - 2.6) / 1.2)))
plane(EV['spin'] - 0.1, 37.2, 3.0, [(EV['spin'] - 0.1, 0.12), (EV['spin'] + 0.45, 0.9), (34, 1.12), (37.2, 1.0)], vol=lambda x: x[2] * min(1, x[1] * 1.9) ** 0.8)
plane(40.6, 54.0, -0.5, [(40.6, 0.96), (42.4, 1.0), (EV['dive'], 1.0), (EV['skim'], 1.24), (EV['lever'], 1.06), (54, 0.98)], vol=lambda x: x[1] ** 0.7 * max(0, min(1, (54.0 - x[0]) / 1.6)))
plane(59.6, 62.6, -14, [(59.6, 1.04), (62.6, 0.96)], vol=lambda x: max(0, 1 - ((x[0] - 61.0) / 1.7) ** 2))
plane(74.75, LEN, 0.5, [(74.75, 1.08), (LEN, 1.05)], 0.45, vol=lambda x: min(1, ((x[0] - 74.7) / 1.1)) ** 1.6 * 0.62)
# ---- 1: the fish pour out; along to the window; down to the shore
c(0.0, 'water_rush', -10, dur=3.6); c(1.42, 'fishflap', -13, n=4); c(2.3, 'fishflap', -13, n=4); c(W(15), 'chuckle', -19, pitch=230); c(W(21, -0.05), 'whoosh', -10, dur=0.6); c(6.62, 'clank', -17, pitch=1); c(6.98, 'clank', -16); c(7.2, 'snort', -17)
# ---- 2: a trout falls into the coffee
c(W(25, 0.05), 'slidewhistle', -19, 0.3, dur=round(EV['plop'] - W(25) - 0.07, 2)); c(EV['plop'], 'splash', -4, 0.25, dur=0.6); c(EV['plop'] + 0.06, 'gulp', -9, 0.3); c(EV['plop'] + 0.2, 'gasp', -17, pitch=150); c(EV['plop'] + 0.55, 'fishflap', -13, n=6); c(W(34, 0.2), 'chuckle', -17, pitch=160)
c(8.0, 'fishrain', -20, 0.5, dur=5.0, rate=26, vol=[[0, 0.3], [1.5, 1], [5, 0.2]])
# ---- 3: the mule driver
c(W(35, -0.25), 'whoosh', -12, dur=0.5); c(W(41), 'yell', -17, pitch=165); c(W(44, 0.05), 'yell', -19, pitch=175); c(W(46), 'snort', -14)
# ---- 4: past the waterfall to the tank
c(W(45, 0.05), 'whoosh', -9, dur=0.75); c(14.6, 'water_rush', -5, 0.35, dur=1.7); c(15.9, 'water_rush', -19, 0.5, dur=3.6); c(W(50, 0.1), 'glug', -11, n=11, gap=0.125); c(W(51), 'yell', -21, pitch=250); c(W(53), 'fishflap', -15, n=6)
# ---- 5: the road ends; the mule climbs
c(W(56, 0.05), 'whoosh', -14, dur=0.7); c(W(62, 0.04), 'boing', -14); c(W(63, 0.2), 'whoosh', -13, dur=0.6); c(19.75, 'hooves', -12, n=17, gap=0.2); c(20.4, 'creak', -19, dur=0.5); c(W(74), 'pop', -12); c(W(74, 0.08), 'fishflap', -16, n=3); c(W(75, 0.1), 'clank', -17)
# ---- 6: the fish boss
c(W(76, 0.12), 'whoosh', -9, dur=0.55); c(W(78, -0.06), 'paper', -10, dur=0.4); c(W(78, 0.02), 'slam', -10); c(W(81), 'shout', -19, pitch=290); c(W(85), 'bell', -15); c(W(87, -0.03), 'whoosh', -13, dur=0.35); c(W(89, 0.1), 'whoosh', -14, dur=0.35); c(W(90, 0.05), 'snort', -11)
# ---- 7: the toy parachute
c(W(90, 0.32), 'footsteps', -11, n=4, gap=0.17); c(EV['tie'], 'creak', -14, dur=0.35); c(W(97, -0.18), 'whoosh', -12, dur=0.45); c(W(97), 'flop', -15); c(W(99), 'squeak', -19, dur=0.5); c(w[104]['end'] - 0.02, 'laugh', -16, pitch=185, n=5)
# ---- 8: Saturday
c(W(105, -0.1), 'whoosh', -12, dur=0.7); c(31.95, 'birds', -22, dur=2.2); c(31.72, 'pop', -15); c(EV['spin'] - 0.12, 'backfire', -9); c(W(108, -0.02), 'whoosh', -11, dur=0.3); c(W(108, 0.05), 'shout', -18, pitch=290)
# ---- 9: the bumpy trail
c(33.5, 'hooves', -12, n=30, gap=0.185); c(W(119, -0.02), 'clank', -9); c(W(119, 0.05), 'splash', -9, dur=0.6); c(W(119, 0.22), 'clank', -13); c(W(122, -0.02), 'splash', -5, 0.3, dur=0.9); c(W(122, 0.1), 'clank', -13); c(W(122, 0.3), 'scream', -20, pitch=170); c(W(123, 0.2), 'drip', -13); c(W(127), 'slurp', -13, dur=0.35); c(W(127, 0.35), 'gulp', -13); c(W(127, 0.55), 'fishflap', -14, n=4)
# ---- 10: the mule sits
c(EV['sit'], 'thud', -3, 0.2, pitch=62, dur=0.4); c(EV['sit'] + 0.03, 'clank', -9); c(W(133, -0.12), 'creak', -14, dur=0.4); c(W(133, -0.05), 'bigyawn', -8, 0.3, dur=1.1); c(W(135, 0.17), 'sob', -15, pitch=170); c(W(136, 0.1), 'rustle', -14, dur=0.5)
# ---- 11: up to the plane; the cloud
c(41.2, 'whoosh', -9, dur=1.0); c(W(142, 0.05), 'wind', -9, 0.4, dur=3.0); c(W(143), 'gasp', -17, pitch=200); c(W(146, 0.05), 'downer', -16, dur=0.7)
# ---- 12: the dive, the tree tops, the lever
c(EV['dive'] - 0.1, 'whoosh', -5, 0.3, dur=1.2); c(46.05, 'wind', -12, 0.6, dur=1.7); c(W(154, -0.05), 'rustle', -7, 0.35, dur=1.1); c(EV['skim'] + 0.3, 'snow_steps', -15, n=5, gap=0.2); c(W(156, -0.3), 'creak', -13, dur=0.4); c(EV['lever'] + 0.1, 'clank', -5, 0.25); c(EV['lever'] + 0.12, 'scream', -19, pitch=200)
# ---- 13: the great drop
c(EV['open'], 'whoosh', -1.5, 0.15, dur=0.75, lo=200, hi=5000, up=False); c(EV['open'] + 0.02, 'water_rush', -3, 0.3, dur=2.5); c(EV['open'] + 0.25, 'fishflap', -9, n=22, gap=0.055); c(W(162, 0.05), 'chime', -12)
c(51.1, 'fishrain', -2, 0.3, dur=3.1, rate=170, vol=[[0, 0.1], [0.7, 0.8], [1.6, 1], [2.3, 0.7], [3.1, 0]])
# ---- 14: nothing at all; then the lake jumps
c(W(174, 0.02), 'drip', -12, None); c(W(176, 0.0), 'splash', -5, 0.25, dur=0.6); c(W(176, 0.88), 'splash', -9, dur=0.5)
for k, (t, g) in enumerate([(0.35, -11), (0.75, -9), (1.15, -8), (1.5, -7), (1.85, -6)]): c(W(177, 0.1) + t, 'splash', g, dur=0.55)
c(W(178, 0.05), 'cheer', -14, dur=1.5); c(W(178, 0.35), 'fishrain', -8, 0.4, dur=2.6, rate=60, vol=[[0, 0.2], [1.4, 1], [2.6, 0]]); c(W(182, 0.25), 'laugh', -18, pitch=290)
# ---- 15: over the many lakes; the hundred
c(W(183, 0.0), 'whoosh', -10, dur=1.3); c(59.0, 'wind', -17, 0.5, dur=3.4); c(W(193, 0.1), 'chime', -15); c(W(193, 0.9), 'whoosh', -11, dur=0.8); c(W(196), 'fishrain', -20, 0.5, dur=1.0, rate=60); c(W(199, -0.02), 'pop', -9, 0.3); c(W(199, 0.02), 'chime', -13); c(W(203, 0.1), 'water_rush', -18, 0.5, dur=1.5)
# ---- 16: a leaf, a rock, a trout
c(W(205), 'whoosh', -14, dur=0.7); c(W(208), 'chime', -17); c(W(212, -0.35), 'downer', -13, dur=0.72); c(W(212, 0.36), 'splash', 0, 0.12, dur=1.1); c(W(212, 0.36), 'thud', -6, 0.2, pitch=58); c(W(212, 0.5), 'scream', -18, pitch=150); c(W(217, 0.05), 'drip', -5, 0.2); c(W(217, 0.3), 'chuckle', -18, pitch=160)
# ---- 17: the hug, the kick, the parachute
c(W(221, -0.05), 'squeak', -13, dur=0.4); c(W(221, 0.1), 'laugh', -18, pitch=280); c(W(223, 0.15), 'whoosh', -14, dur=0.6); c(W(225, -0.02), 'snort', -10); c(EV['kick'], 'impact', 0, 0.12, dur=0.6); c(EV['kick'] + 0.03, 'boing', -9); c(EV['kick'] + 0.08, 'howl', -13, pitch=240, dur=1.0); c(EV['splash'], 'splash', 1, 0.1, dur=1.3); c(EV['splash'], 'boom', -10, 0.2, dur=0.7); c(EV['splash'] + 0.42, 'bray', -9, 0.35, n=2)
c(EV['toss'], 'whoosh', -12, dur=0.45); c(W(237, 0.1), 'flop', -9, 0.3); c(EV['land'], 'pop', -9, 0.25); c(EV['land'] + 0.12, 'fishflap', -11, n=9); c(w[-1]['end'] + 0.02, 'chuckle', -13, None, pitch=190)
# the voice stays the loudest thing: everything sits LEVEL dB lower than written above, the plane a little less, and dips more under words
LEVEL = -5.0
for x in S: x['gain_db'] = round(x['gain_db'] + (-3.5 if x['kind'] == 'propplane' else LEVEL), 1)
# about 70 a minute, so the ones that matter stand out: these faint extras go
DROP = [('fishflap', 2.3), ('clank', 6.98), ('snort', 7.2), ('fishflap', W(53)), ('yell', W(44, 0.05)), ('creak', 20.4), ('fishflap', W(74, 0.08)), ('clank', W(75, 0.1)), ('whoosh', W(89, 0.1)), ('whoosh', W(87, -0.03)), ('squeak', W(99)), ('clank', W(119, 0.22)), ('clank', W(122, 0.1)), ('gulp', W(127, 0.35)), ('rustle', W(136, 0.1)),
        ('downer', W(146, 0.05)), ('snow_steps', EV['skim'] + 0.3), ('creak', W(156, -0.3)), ('chime', W(162, 0.05)), ('chime', W(199, 0.02)), ('water_rush', W(203, 0.1)), ('whoosh', W(205)), ('chime', W(208)), ('whoosh', W(223, 0.15)), ('whoosh', W(193, 0.9)), ('fishrain', W(196)), ('pop', 31.72), ('whoosh', W(63, 0.2)), ('whoosh', W(108, -0.02)),
        ('drip', W(123, 0.2)), ('laugh', W(182, 0.25)), ('splash', W(177, 0.45)), ('squeak', W(221, -0.05)), ('chuckle', W(217, 0.3)), ('yell', W(51)), ('whoosh', W(56, 0.05)), ('whoosh', W(94)), ('downer', W(212, -0.35)), ('squeak', W(99)), ('fishflap', 1.42), ('bell', W(85)), ('birds', 31.95), ('snort', W(46)), ('glug', W(50, 0.1)), ('gasp', W(143)), ('chime', W(193, 0.1)), ('wind', 59.0)]
S = [x for x in S if not any(x['kind'] == k and abs(x['t'] - t) < 0.02 for k, t in DROP)]; S.sort(key=lambda x: x['t'])
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'max_density': 70, 'voice_margin': 11, 'sfx': S}, open(os.path.join(V, 'audio.json'), 'w'), indent=0); print(len(S), 'cues')
