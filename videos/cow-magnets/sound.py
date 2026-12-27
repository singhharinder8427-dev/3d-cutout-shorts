"""Writes audio.json: every effect lands on the picture's own time (words.json + the cues in scene.js / route.js). Run: python3 videos/cow-magnets/sound.py, then tools/audio/mix.py.
Hero sounds (Standing Order 28): the milk squirt, the mower and the fence, the heartbeat inside her, the groan, the clang. Everything else stays under them."""
import json, os
V = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3); LEN = 71.96; S = []
def c(t, kind, gain, duck=True, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': 0.62 if duck is True else round(min(0.85, duck + 0.12), 2)} if duck else {})})     # duck = how far it steps back while a word is spoken; between words it is at full level
def key(a, pts): return [[round(t - a, 3), v] for t, v in pts]
# ---- places: farm birds, the fair's crowd
c(3.7, 'birds', -27, dur=11.0); c(14.5, 'birds', -28, dur=5.0); c(31.0, 'crowd', -23, 0.6, dur=4.1); c(42.3, 'crowd', -25, 0.6, dur=2.7); c(49.95, 'crowd', -21, 0.6, dur=21.4)
# ---- 1: inside her mouth, the magnet falls past the lens, she swallows; the hat
c(0.0, 'breath', -11, dur=1.3); c(W(2), 'clank', -13); c(2.45, 'whoosh', -9, dur=0.5); c(4.06, 'glug', -7, 0.4, n=1); c(W(13, 0.08), 'whoosh', -12, dur=0.4)
c(W(14, -0.13), 'moo', -8, 0.4, dur=0.5, pitch=120); c(W(18), 'heartbeat', -8, 0.3, dur=0.62, rate=3.33, t0=0.0)
# ---- 2-3: the show-off squirts himself, then shouts
c(5.92, 'whoosh', -9, dur=0.5); c(W(25, -0.16), 'squirt', -7, 0.4, dur=0.78); c(W(25, 0.02), 'splash', -9, 0.4, dur=0.7); c(W(27), 'yell', -17, pitch=175); c(W(41, 0.02), 'thud', -7); c(E(41, -0.02), 'chuckle', -13, pitch=180, n=4)
# ---- 4-5: her chin, the hay, the nail and the wire
c(12.45, 'whoosh', -9, dur=0.55); c(W(47, 0.05), 'moo', -13, dur=0.6, pitch=150)
c(W(51), 'chew', -10, 0.4, dur=1.1, rate=2.9); c(E(55, -0.03), 'glug', -7, 0.3, n=1); c(W(57), 'chime', -11); c(W(59), 'chime', -12); c(W(61, 0.15), 'glug', -11, n=1)
# ---- 6-7: the poster, the fridge magnet, the lick
c(W(69, -0.08), 'paper', -13, dur=0.5); c(W(81, 0.07), 'clang', -9, 0.35, pitch=900, dur=0.6); c(W(93, 0.0), 'slurp', -7, 0.3, dur=0.5)
# ---- 8: HERO: the mower. Heard first, swells, hits the fence, dies away as the lens backs off
a = 26.7; c(a, 'mower', 0.5, 0.56, dur=5.0, vol=key(a, [[26.7, 0.0], [26.88, 0.6], [27.1, 0.8], [27.6, 0.9], [27.9, 1.0], [29.1, 1.0], [29.7, 0.6], [30.6, 0.4], [31.4, 0.12], [31.7, 0]]), load=key(a, [[26.7, 0], [27.88, 0], [27.95, 1], [29.2, 0.6], [29.6, 0]]))
c(W(97, 0.02), 'crash', -6, 0.6)
for k, (dt, p) in enumerate([(0.10, 370), (0.26, 290), (0.47, 440)]): c(W(97, dt), 'twang', -5 - k, 0.45, pitch=p, pan=[-0.5, 0.5, -0.1][k])
c(W(98, 0.3), 'rocks', -13, dur=1.2); c(W(103), 'flop', -8, 0.4); c(W(103, 0.16), 'flop', -8, 0.4)
# ---- 9: fair morning, both cows swallow
c(W(113), 'chew', -10, 0.4, dur=1.2, rate=2.4); c(W(118, 0.08), 'glug', -10, 0.4, n=1, pan=-0.6); c(W(118, 0.12), 'glug', -10, 0.4, n=1, pan=0.6)
# ---- 10-11: HERO: down his cow. Her heart, louder with every squeeze; then the groan
c(35.0, 'whoosh', -6, 0.35, dur=0.9, lo=120, hi=1500); c(35.5, 'heartbeat', 3.5, 0.66, dur=6.7, rate=1.55, t0=35.5, vol=key(35.5, [[35.5, 0.45], [37.2, 0.6], [39.1, 0.85], [39.9, 1.0], [41.4, 1.0], [42.2, 0.0]])); c(W(123), 'tinkle', -15, dur=0.7, n=8); c(W(124, 0.1), 'splash', -14, dur=0.6)
c(W(130, -0.12), 'squeeze', -8, 0.45, dur=0.95); c(W(133, -0.12), 'squeeze', -7.5, 0.55, dur=1.1, pitch=100); c(W(136, -0.02), 'boom', -10, 0.5, dur=1.2)
c(E(141, -0.12), 'moo', -3, 0.62, dur=0.95, pitch=118, strain=0.85, open=0.1); c(W(145), 'downer', -12, dur=0.7); c(W(148, 0.04), 'drip', -5, 0.3); c(E(148, 0.02), 'sob', -12, pitch=180)
# ---- 12: HERO: inside her cow. It tumbles, spins faster, clang
c(44.95, 'whoosh', -6, 0.35, dur=0.95, lo=120, hi=1500); c(45.4, 'heartbeat', -13, 0.4, dur=4.4, rate=1.1625, t0=45.4)
c(W(155, 0.02), 'whoosh', -11, dur=0.8)
c(W(156), 'whoosh', -7, dur=0.95, lo=700, hi=5000); c(W(156, 0.25), 'riser', -10, 0.4, dur=0.68); c(W(158, 0.0), 'clang', 0.5, 0.5); c(W(158, 0.01), 'impact', -11, 0.5, dur=0.8)
# ---- 13: bucket after bucket, the ribbon
c(49.4, 'whoosh', -8, dur=0.6); c(W(164, 0.15), 'moo', -8, 0.45, dur=0.8, pitch=160)
for k, i in enumerate((167, 168, 169)): t = W(i, -0.05 if k == 0 else 0); c(t - 0.6, 'pail', -13, 0.55, dur=0.72, pan=-0.4 + 0.2 * k)
c(W(169), 'splash', -10, dur=0.6)
c(W(173, -0.02), 'sting_win', -9, 0.4); c(E(174, -0.35), 'cheer', -8, 0.55, dur=1.5)
# ---- 14-15: ten plates, the live screen, the compass
c(W(182, -0.02), 'clicks', -7, 0.35, n=6, gap=0.23); c(W(184, 0.02), 'gasp', -17, pitch=330); c(W(204, -0.02), 'ratchet', -13, dur=0.36); c(W(206, 0.0), 'bell', -12); c(E(206, 0.02), 'laugh', -15, pitch=185, n=4)
# ---- 16: the bodyguard
c(61.85, 'whoosh', -9, dur=0.75); c(E(213, 0.03), 'slam', -8, 0.3); c(W(215, -0.02), 'slam', -8, 0.35); c(W(217, 0.1), 'clang', -9, 0.35, pitch=1050, dur=0.6); c(E(219, -0.02), 'drum_hit', -6, 0.3)
# ---- 17: the vet's magnet, the bill, one tiny magnet, back into a mouth
c(65.75, 'whoosh', -8, dur=0.5); c(E(225, -0.05), 'glug', -10, n=1); c(W(231, -0.03), 'paper', -9, 0.4, dur=0.5); c(W(235, 0.0), 'slam', -8, 0.35); c(W(235, 0.3), 'sob', -15, pitch=180)
c(W(238, 0.0), 'clang', -8, 0.3, pitch=1250, dur=0.5); c(E(239, -0.02), 'whoosh', -7, False, dur=0.45); c(E(239, 0.12), 'moo', -9.5, False, dur=0.72, pitch=165, open=0.15)
S.sort(key=lambda x: x['t'])
# ---- one cheerful country band that loops with the film; it stops for the jokes, goes quiet inside the cow so her heart is heard, and is back for the blue ribbon
bars = ['G', 'C', 'G', 'D', 'G', 'C', 'D', 'G', 'G', 'C', 'D', 'G', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'Am', 'D', 'Em', 'Am', 'D', 'G', 'C', 'G', 'Am', 'D', 'Em', 'C', 'D', 'G']
music = {'style': 'score', 'loop': LEN, 'seed': 14, 'gain_db': -11, 'chords': bars, 'hits': [W(97, 0.02), W(136), W(158), W(173)], 'lead': [22, 24],
         'breaks': [[W(25, -0.2), W(27), 0.1], [W(41, 0.1), 12.7, 0.08], [W(93, -0.05), 27.1, 0.1], [35.3, 42.2, 0.3], [W(139), W(143), 0.05], [W(147), W(150), 0.04], [45.3, W(156), 0.4], [W(157), W(159, 0.1), 0.03], [W(214), W(215), 0.15], [W(235), W(236), 0.15], [E(239, -0.05), LEN - 0.15, 0.08]]}
tension = [[0, 0.62], [W(9), 0.7], [W(14), 0.4], [W(19), 0.5], [W(25), 0.75], [W(33), 0.55], [W(42), 0.25], [W(50), 0.3], [W(57), 0.5], [W(65), 0.45], [W(78), 0.7], [W(82), 0.5], [W(93), 0.4], [W(94), 0.75], [W(97), 0.95], [W(103), 0.8], [W(108), 0.4], [W(113), 0.6], [W(119), 0.75], [35.5, 0.5],
           [W(133), 0.8], [W(141), 0.9], [W(145), 0.4], [W(149), 0.4], [W(155), 0.7], [W(158), 1.0], [W(163), 0.6], [W(166), 0.85], [W(173), 1.0], [W(177), 0.45], [W(182), 0.6], [W(188), 0.65], [W(192), 0.35], [W(204), 0.5], [W(210), 0.65], [W(215), 0.8], [W(220), 0.5], [W(231), 0.75], [W(236), 0.5], [LEN, 0.62]]
json.dump({'tail': round(LEN - 71.5, 3), 'lufs': -14, 'music': music, 'tension': tension, 'sfx': S}, open(V + '/audio.json', 'w'), indent=0)
print(len(S), 'cues')
