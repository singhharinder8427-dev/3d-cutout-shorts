"""Writes audio.json: every effect lands on the picture's own time (words.json, the events in map.js, and sound_data.json measured from the film by sounddata.mjs).
Run: node --import <three resolver> sounddata.mjs   (after any change to the camera or the elephants), then python3 sound.py, then tools/audio/mix.py --no-music.
Heroes (Standing Order 28): the elephants' steps, the steel, the bees, the trumpet. Each has its loudest second in a gap between words."""
import json, os
V = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w
D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = w[-1]['end']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=True, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def steps(a, b, gain, who=None, duck=0.72, near=5.0, extra=()):
    """The real footfalls between a and b, louder the nearer they are."""
    q = [(s['t'], min(1, (near / max(near, s['d'])) ** 1.2) * (1 if s['front'] > 0 else 0.6)) for s in D['steps'] if a <= s['t'] < b and s['d'] < 22 and (who is None or s['who'] in who)] + list(extra)
    pan = [s['pan'] for s in D['steps'] if a <= s['t'] < b and s['d'] < 22 and (who is None or s['who'] in who)]
    if q: c(a, 'elesteps', gain, duck, dur=round(b - a, 2), hits=[[round(t - a, 3), round(v, 2)] for t, v in sorted(q)], pan=round(0.6 * sum(pan) / max(1, len(pan)), 2))
# ---- the air: day, night, morning
c(0, 'wind', -31, 0.4, dur=25.5); c(0.3, 'birds', -29, 0.4, dur=12); c(15.8, 'wind', -27, 0.4, dur=4.4)
c(W(83), 'crickets', -33, 0.3, dur=round(W(219) - W(83), 2), vol=[[0, 0], [0.4, 1], [W(86) - W(83) - 0.05, 1], [W(86) - W(83) + 0.05, 0.05], [W(95) - W(83), 0.5], [W(138) - W(83), 0.5], [W(138) - W(83) + 0.3, 0.05], [W(168) - W(83), 0.6], [W(214) - W(83), 0.8], [W(219) - W(83), 0]])
c(W(219), 'birds', -24, 0.4, dur=round(LEN - W(219), 2))
# ---- 1: the hive swings, the giant walks in
c(0.0, 'creak', -17, dur=0.8); c(0, 'bees', -21, 0.45, dur=5.0, n=10, angry=0.1, vol=[[0, 1], [1.2, 0.8], [3.0, 0.35], [5, 0]]);
steps(0.0, 6.0, -12, ('big',), near=8.5); c(W(20, -0.05), 'earclap', -15); c(E(20, -0.12), 'elerumble', -3, 0.5, dur=1.0)
# ---- 2-3: he laughs himself into the wheelbarrow; the boasts; one bee
c(W(24), 'laugh', -18, pitch=165, n=7); c(8.5, 'boing', -19); c(W(29, 0.12), 'clank', -11); c(W(29, 0.14), 'thud', -12); c(E(32), 'chuckle', -18, pitch=165)
c(E(37, -0.02), 'clicks', -14, n=1); c(W(39), 'bees', -20, 0.3, dur=1.0, n=1, angry=0.6, vol=[[0, 0.3], [0.6, 1], [1.0, 0.2]])
# ---- 4-5: another hive; broken corn, the crying boy
c(W(43), 'creak', -19, dur=0.5); c(W(46), 'thud', -14, pitch=120); c(W(49), 'rustle', -17, dur=1.2); c(W(59), 'sob', -21, pitch=330); c(E(62, -0.05), 'sob', -19, pitch=330)
# ---- 6: the steel slams up; the swatter
for i, k, g in ((0, 'slam', -9), (2, 'clank', -14), (4, 'slam', -12)): c(EV['slam'] + 0.13 + 0.115 * i, k, g, 0.4)
c(W(76, 0.05), 'whoosh', -17, dur=0.3); c(W(80, 0.35), 'laugh', -21, pitch=165, n=4)
# ---- 7: the ground shakes (the cup hops on each one), two giants
c(W(85) - 0.1, 'elesteps', -1, 0.6, dur=2.6, hits=[[0, 0.55], [W(86) - W(85) + 0.1, 0.9], [W(87) - W(85), 0.95], [E(86) - W(85) + 0.22, 1.0], [W(90) - W(85) + 0.1, 0.9]])
for t, g in ((W(86), -17), (E(86, 0.12), -15)): c(t, 'tinkle', g, dur=0.35, n=7)
c(W(90, -0.1), 'gasp', -21, pitch=270); steps(W(91), 30.9, -7, ('big', 'old'), near=8.5); c(E(94, -0.05), 'elerumble', -4, 0.6, dur=1.1)
# ---- 8: he leans, it groans, it folds; so does the chair
steps(30.9, 32.4, -7, ('old',), near=6); c(EV['lean'] - 0.1, 'steelgroan', -8, 0.62, dur=round(EV['fold'] - EV['lean'] + 0.25, 2)); c(EV['fold'], 'crash', -2, 0.52); c(EV['fold'] + 0.34, 'slam', -2, 0.4); c(EV['fold'] + 0.5, 'tinkle', -17, dur=0.8, n=14)
c(EV['chair'], 'clank', -11); c(EV['chair'] + 0.12, 'slam', -12); c(E(110, -0.05), 'scream', -17, pitch=190)
# ---- 9: dinner; under the wheelbarrow
steps(33.6, 35.9, -7, ('old',), near=5); c(W(115, 0.15), 'rustle', -12, dur=0.9); c(W(119, 0.15), 'clank', -9); c(W(119, 0.17), 'thud', -10)
# ---- 10-11: he bumps the wire; the hives swing; out they pour
steps(W(125), 40.0, -5, ('big',), near=6.5); c(EV['bump'], 'thud', -5, 0.4, pitch=95); c(EV['bump'] + 0.03, 'wobble', -13, dur=0.9); c(E(132, 0.02), 'creak', -13, dur=0.6); c(W(135), 'creak', -14, dur=0.6)
a = EV['pour'] - 0.1; b = W(165) + 2.2; vol = [[round(t - a, 2), round(max(0, o * min(1, (2.4 / max(d, 1.2)) ** 0.6)) * (0.72 if 45.0 < t < 46.9 else 1), 3)] for t, d, o, p in D['cloud'][::3] if a <= t <= b]; vol = [[t, max(v, 0.75 if 0.25 < t < 3.2 else v)] for t, v in vol]
c(a, 'bees', 3, 0.8, dur=round(b - a, 2), n=34, angry=0.9, vol=vol)
c(E(142, 0.0), 'earclap', -12); c(E(142, 0.16), 'earclap', -13)
# ---- 12-13: eyes, trunk, outrage, head shake, dust, and he runs
c(E(154, 0.0), 'trumpet', -5, 0.7, dur=0.7, pitch=470); c(W(156, 0.05), 'earclap', -9); c(W(156, 0.3), 'earclap', -10); c(W(158, 0.1), 'earclap', -12); c(W(160), 'thud', -10)
c(E(165, -0.05), 'trumpet', -3, 0.75, dur=1.15); steps(49.3, 51.6, -5, ('big',), near=6); c(W(163, 0.05), 'cheer', -20, dur=1.6)
# ---- 14: chalk; the herd; three turn, one gets in
for i in range(2): c(W(170, 0.02 + 0.19 * i), 'tick', -15)
steps(52.0, 58.4, -13, ('herd0', 'herd1', 'herd2', 'herd3'), near=9); c(E(179, -0.1), 'elerumble', -6, 0.6, dur=1.0); c(W(184, 0.05), 'sob', -19, pitch=150); c(E(184, -0.05), 'elerumble', -11, 0.35, dur=0.7, pitch=36)
# ---- 15: an empty hive; the bump wakes the real one
c(W(190, 0.05), 'creak', -13, dur=0.5); c(E(191, 0.0), 'squeak', -18, dur=0.3, n=2); c(EV['poke'], 'thud', -10, pitch=130)
c(W(198, -0.1), 'bees', -2, 0.65, dur=1.9, n=26, angry=0.8, vol=[[0, 0], [0.35, 0.7], [0.8, 0.9], [1.15, 1], [1.45, 0.7], [1.9, 0]])
# ---- 16: ding; doors; the whole family
c(EV['bell'], 'bell', -11, 0.3, pitch=1250); c(EV['bell'] + 0.36, 'bell', -12, 0.3, pitch=990); c(W(214, 0.1), 'gulp', -15)
for i in range(2): c(W(216, -0.1) + 0.09 * i, 'slam', -14 - i, 0.4)
c(W(216), 'bees', -4, 0.6, dur=1.55, n=7, angry=1.0, vol=[[0, 0.4], [0.5, 1], [1.1, 0.8], [1.55, 0]]); c(W(217), 'scream', -17, pitch=190)
# ---- 17-18: corn, honey, the first customer
c(W(222, -0.2), 'rustle', -20, dur=1.0); c(W(228), 'glug', -15, n=5, gap=0.13); c(W(235, 0.02), 'boing', -17); c(E(235, 0.05), 'bees', -19, 0.3, dur=1.2, n=1, angry=0.2, vol=[[0, 0.6], [0.5, 1], [1.2, 0.5]]); c(END + 0.05, 'gulp', -11, False); c(END + 0.55, 'whoosh', -19, False, dur=0.7)
S.sort(key=lambda x: x['t']); json.dump({'tail': round(LEN - 71.695, 3), 'lufs': -14, 'sfx': S}, open(V + '/audio.json', 'w'), indent=0); print(len(S), 'cues', round(len(S) / LEN * 60), 'a minute')
