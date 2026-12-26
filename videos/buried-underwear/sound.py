"""Writes audio.json: every effect lands on the picture's own time (words.json and events.json from evdump.mjs).
Run: node evdump.mjs > events.json; python3 sound.py; then tools/audio/mix.py videos/buried-underwear.
Heroes (Standing Order 28): the crow, the feast under the ground, the double pull. Each has its loudest moment in a measured gap of the voice."""
import json, os
V = os.path.dirname(os.path.abspath(__file__)); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w
D = json.load(open(V + '/events.json')); EV = D['EV']; LEN = D['LEN']; END = w[-1]['end']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
# ---- the air
c(0.0, 'birds', -26, 0.4, dur=15.4); c(15.6, 'birds', -23, 0.4, dur=12.4); c(W(95), 'wind', -21, 0.45, dur=2.4); c(W(103), 'bees', -21, 0.4, dur=1.9, n=6, angry=0.0, vol=[[0, 0], [0.5, 1], [1.4, 1], [1.9, 0]]); c(41.3, 'crickets', -34, 0.4, dur=12.0); c(53.6, 'cowbell', -22, 0.4, n=9, gap=0.42, pitch=640); c(64.6, 'birds', -26, 0.4, dur=round(LEN - 64.6, 2))
# ---- 1: into the hole; the worm; the earth goes back; the gulp
c(0.75, 'rustle', -15, dur=0.8); c(EV['in'] - 0.1, 'flop', -11); c(W(6, 0.1), 'squelch', -19)
for i in range(4): c(EV['fill0'] + 0.12 + 0.52 * i, 'earth', -11 - (i % 2) * 2, dur=0.32)
c(EV['gulp'] + 0.02, 'earth', -6, 0.4, dur=0.5); c(EV['gulp'] + 0.1, 'gulp', -4, False)
# ---- 2-3: the gasp, the crow, the caw in the gap
c(EV['gasp'] + 0.3, 'gasp', -16, pitch=280); c(8.25, 'wingbeat', -7, 0.62, dur=1.75, rate=5.2, vol=[[0, 0.35], [0.5, 0.8], [0.75, 1], [1.1, 0.8], [1.75, 0.4]]); c(EV['crow'] + 0.05, 'paper', -11, dur=0.2)
c(EV['caw'], 'caw', -3, 0.35, n=1, len=0.27); c(E(39, 0.02), 'chuckle', -16, pitch=275)
# ---- 4: pats, the band snaps, the flag
for i in range(2): c(W(41) + 0.24 * i, 'thud', -13, pitch=140)
c(W(44), 'creak', -20, dur=0.4); c(EV['snap'], 'boing', -10); c(EV['flag'], 'tick', -10); 
# ---- 5: along the bank; two taps on the sign; a sniff; the worm
c(W(57) + 0.1, 'knock', -14, n=2, gap=0.3, pitch=300); c(W(66, 0.05), 'snuffs', -16); c(W(70, 0.05), 'squeak', -20, dur=0.2, n=1)
# ---- 6-7: she buries hers, throws the sock; it lands on his hat; he plants it
c(EV['bury2'] + 0.35, 'flop', -13); c(W(77), 'thud', -10); c(EV['throw'], 'whoosh', -12, dur=0.4); c(EV['land'], 'flop', -7, 0.4); c(E(89, 0.0), 'chuckle', -16, pitch=275)
c(W(91, 0.12), 'squelch', -14); c(W(93) + 0.18, 'thud', -12, pitch=150); 
# ---- 9: silence, a trickle, a tiny yawn
c(W(109), 'grind', -26, dur=0.8); c(W(111, 0.1), 'bigyawn', -23); c(E(113, 0.05), 'pop', -17)
# ---- 10: worms, threads, and the feast: it swells and is loudest in the gap after "eating"
c(W(117) - 0.1, 'squelch', -11); c(W(118, 0.15), 'squelch', -12); c(EV['fungus'] - 0.1, 'grind', -20, dur=1.4); 
a = EV['swarm'] - 0.1; peak = E(128, 0.04) - a; c(a, 'munch', 2, 0.62, dur=round(W(129) - a + 0.35, 2), rate=120, vol=[[0, 0.15], [0.7, 0.5], [peak - 0.5, 0.7], [peak, 1], [peak + 0.3, 1], [peak + 0.62, 0]])
for i, d in enumerate((0.2, 0.7)): c(a + d, 'pop', -17 - i % 2, pan=(-0.4, 0.4, -0.2, 0.3)[i])
# ---- 11: up; both pull; the double pop in the gap
c(W(129), 'whoosh', -14, dur=0.7); c(W(136), 'creak', -13, dur=1.0); c(EV['pull'], 'pop', 2, False); c(EV['pull'] + 0.005, 'earth', 1, 0.7, dur=0.6); c(EV['pull'] + 0.09, 'pop', 1, False); c(EV['pull'] + 0.1, 'thud', -3, 0.6, pitch=95); 
# ---- 12: the flag snaps, dust, a lonely cheer; a sad pinch of powder; he still tugs
for i in range(2): c(W(146) + 0.98 * i, 'flop', -14)
c(E(143, 0.02), 'cheer', -20, dur=1.2); 
for t in (45.75, 47.35): c(t, 'twang', -21, dur=0.3)
# ---- 13-14: threads, the worm, her joy, the key
c(W(156), 'twang', -14, dur=0.5); c(W(159), 'gasp', -17, pitch=300); c(W(165), 'key_drop', -17); c(EV['key'], 'key_drop', -8, 0.45); c(E(168, 0.02), 'clank', -10, False); c(EV['key'] + 0.5, 'laugh', -22, pitch=150, n=4)
# ---- 15: the Swiss; five spades of earth; five gulps
c(W(169), 'whoosh', -13, dur=1.0); c(W(173), 'crowd', -25, 0.45, dur=4.0)
for i, t in enumerate(D['into']): c(t + 0.3, 'earth' if i % 2 else 'flop', -13, pan=0.15 * (i - 2))
c(min(D['ate']) - 0.2, 'munch', -8, 0.55, dur=2.0, rate=80, vol=[[0, 0], [0.4, 1], [1.6, 1], [2.0, 0]])
for i, t in enumerate(sorted(D['ate'])): c(t + 0.28, 'gulp', -11 + (2 if i == 4 else 0), 0.55, pan=0.3 - 0.15 * i)
# ---- 16: a pizza at the door; night; the rooster; nobody
c(E(191, -0.02), 'knock', -7, 0.45, n=2, gap=0.12); c(W(193), 'crickets', -23, 0.5, dur=1.0, vol=[[0, 0], [0.2, 1], [0.7, 1], [1.0, 0]]); c(W(197), 'rooster', -21, 0.45); c(E(200, -0.04), 'knock', -10, False, n=2, gap=0.1)
# ---- 17: the test tube; crumbs to the carrot; dust
c(W(201), 'whoosh', -14, dur=0.7); c(W(204) + 0.3, 'tinkle', -13, dur=0.4, n=6)
for i in range(3): c(W(208) + 0.48 * i, 'drip', -16 - (i % 2), pan=-0.1 * i)
c(W(211), 'chime', -15); c(W(218), 'grind', -23, dur=0.8)
# ---- 18: hers flies away; seeds; sprouts; the cuff; the crow takes that too
c(EV['sow'], 'rustle', -13, dur=0.5)
for i in range(3): c(W(227) - 0.05 + 0.2 * i, 'pop', -16 - i % 3, pan=0.12 * (i - 2))
c(EV['dig'], 'earth', -9, dur=0.35); c(EV['dig'] + 0.2, 'earth', -10, dur=0.35); c(EV['cuff'] - 0.1, 'pop', -9); c(EV['thief'] - 0.6, 'wingbeat', -7, 0.6, dur=1.6, vol=[[0, 0.3], [0.55, 1], [1.0, 0.8], [1.6, 0.1]]); c(EV['thief'] + 0.02, 'paper', -10, False, dur=0.2); c(EV['thief'] + 0.28, 'caw', -9, False, n=1); c(LEN - 0.55, 'flop', -13, False)
S.sort(key=lambda x: x['t'])
CH = ['G', 'C', 'G', 'D', 'G', 'C', 'Am', 'D', 'C', 'G', 'C', 'D', 'G', 'D', 'Em', 'Am', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D', 'G', 'C', 'G', 'Em', 'Am', 'C', 'D', 'G', 'D']
json.dump({'tail': round(LEN - 74.802, 3), 'lufs': -14, 'music': {'style': 'score', 'loop': round(LEN, 3), 'seed': 21, 'gain_db': -11.5, 'chords': CH, 'hits': [round(EV['gulp'] + 0.1, 2), round(EV['swarm'], 2), round(EV['pull'], 2), round(EV['key'], 2), W(227)], 'lead': [24, 27],
  'breaks': [[W(33), W(34), 0.12], [EV['land'] - 0.1, W(84), 0.1], [W(107), W(114), 0.08], [E(128), W(129), 0.45], [EV['pull'] - 0.35, EV['pull'] + 0.15, 0.03], [W(145), W(152), 0.7], [E(200) - 0.05, W(201), 0.1], [W(192), W(198), 0.35], [E(239) + 0.02, EV['thief'], 0.12]]},
 'tension': [[0, 0.6], [EV['fill0'], 0.65], [EV['gulp'], 0.8], [W(22), 0.45], [EV['crow'], 0.8], [W(34), 0.45], [W(40), 0.25], [W(52), 0.35], [W(63), 0.45], [W(71), 0.5], [EV['throw'], 0.7], [W(90), 0.25], [W(95), 0.4], [W(103), 0.55], [W(107), 0.15], [W(114), 0.4], [W(120), 0.6], [EV['swarm'], 0.85], [E(128), 1.0], [W(129), 0.6], [EV['pull'], 0.95], [W(144), 0.7], [W(149), 0.4], [W(156), 0.5], [W(162), 0.65], [EV['key'], 1.0], [W(169), 0.7], [W(177), 0.8], [W(185), 0.7], [W(191), 0.35], [W(200), 0.2], [W(205), 0.5], [W(211), 0.7], [W(218), 0.4], [W(223), 0.65], [W(227), 0.85], [W(234), 0.6], [LEN, 0.6]], 'sfx': S}, open(V + '/audio.json', 'w'), indent=0); print(len(S), 'cues', round(len(S) / LEN * 60), 'a minute')
