#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the opening paws and waves, THE BARK alone in its gap, the storm wave before "But", the gate in its gap.
Run: node sound_data.mjs, sounds.py <folder of CC0 recordings>, sound.py, then tools/audio/mix.py videos/penguin-guard."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []; X = 'out/sfx/'
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6, dur=None, frm=0, fi=0.01, fo=0.05, pan=0): S.append({'file': f'{X}{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': round(frm, 3), **({'dur': round(dur, 3)} if dur else {}), 'fade_in': fi, 'fade_out': fo, **({'duck': duck} if duck else {}), **({'pan': pan} if pan else {})})
def paws(a, b, g, duck=0.5): f(a, 'paws', g, duck, dur=b - a, frm=a, fi=0.004, fo=0.02)
def sea(a, b, g, frm=0, fi=0.5, fo=0.5): f(a, 'sea', g, 0.45, dur=b - a, frm=frm, fi=fi, fo=fo)
# ---- the sea under everything, the dog's and foxes' own feet on their own footfalls
sea(0, 7.2, -14, 2, 0.01, 0.8); sea(6.6, 27.6, -21, 0, 0.6, 0.6); sea(27.2, 46.2, -20, 1, 0.5, 0.6); sea(45.7, 61.6, -20, 3, 0.5, 0.5); sea(61.2, 65.0, -27, 5, 0.4, 0.3); f(W(210) - 0.7, 'storm', -14, 0.55, dur=W(222) - W(210) + 1.0, frm=2, fi=0.35, fo=0.7); sea(W(222) - 0.1, LEN, -18, 4, 0.5, 0.01)
paws(0, 2.4, -3, 0.35); paws(14, 28, -9); paws(28, 38.8, -8); paws(39.75, 47.3, -8); paws(47.3, 49.4, -6); paws(51.5, 62, -8); paws(65, LEN, -9)
# ---- 1: she leaps; hens complain; the penguins; something looks down
c(0.0, 'whoosh', -17, dur=0.45); f(0.02, 'hen_alarm', -13, 0.5, pan=0.4); f(EV['land'], 'pant', -17, 0.5, dur=1.9, fo=0.4); c(EV['land'], 'thud', -13, pitch=120); f(1.35, 'cluck0', -15, pan=0.4); c(W(5, 0.18), 'whoosh', -20, dur=0.9)
f(E(11, 0.02), 'peng1', -11, 0.5, pan=-0.3); f(E(11, 0.28), 'peng3', -15, 0.5, pan=0.3); f(W(15), 'hut', -15); f(E(15, 0.02), 'peng0', -12, 0.5, pan=0.2); c(W(17), 'downer', -21, dur=0.9); f(E(20, 0.05), 'tremble', -13, 0.4, pan=-0.2); c(E(20, 0.25), 'whoosh', -17, dur=0.8)
# ---- 2: the bucket: clang, fish, a long silence, the yell
f(W(24, 0.1), 'pant', -21, 0.5, dur=0.8); c(EV['drop'] - 0.04, 'squeak', -22); c(EV['foot'], 'clang', -9); c(EV['foot'] + 0.02, 'thud', -10, pitch=140); c(EV['foot'] + 0.16, 'flop', -15); c(EV['foot'] + 0.30, 'flop', -16, pan=0.3); c(EV['foot'] + 0.46, 'fishflap', -19); c(EV['foot'] + 0.5, 'pail', -17); c(W(32), 'squeak', -21); c(E(35, -0.02), 'yell', -14, 0.5, pitch=190); c(E(35, 0.22), 'boing', -20)
# ---- 3: he laughs; one short whine
c(E(37, 0.0), 'laugh', -16, pitch=175, n=4); c(E(38, 0.0), 'chuckle', -19, pitch=170); f(E(41), 'cluck1', -22, pan=0.4); c(E(44, 0.02), 'laugh', -15, pitch=175, n=4); f(E(44, 0.16), 'tremble', -19, 0.4)
# ---- 4: the whistle, and in she goes
c(W(46), 'whoosh', -20, dur=0.5); c(E(48, -0.02), 'slidewhistle', -18, 0.4); f(W(51), 'pant', -21, 0.5, dur=1.0); f(W(52, -0.05), 'wading', -11, 0.5, dur=W(62) - W(52), frm=6, fi=0.05, fo=0.6); c(W(52, 0.02), 'splash', -14); c(W(53, 0.1), 'splash', -14, pan=0.2); c(E(54, 0.02), 'splash', -10, pan=-0.2)
# ---- 5: the water runs off the bar; tracks; nine heads
c(W(57), 'water_rush', -19, dur=2.4); c(W(57, 0.1), 'wind', -25, 0.5, dur=8.0); c(W(60), 'riser', -23, dur=0.9)
c(W(66), 'whoosh', -22, dur=1.0); f(E(68, 0.02), 'hut', -14, pan=-0.2); f(W(71, 0.1), 'hut', -15, pan=0.2); f(E(72, 0.04), 'peng2', -10, 0.45, pan=-0.1)
# ---- 6: the cage; the sardine; penguin food
c(W(74), 'whoosh', -20, dur=0.6); c(EV['bait'], 'clang', -16, pitch=1.3); c(E(77, 0.02), 'steelgroan', -18, dur=0.7); c(E(78, 0.02), 'clank', -13); c(EV['toss'] - 0.05, 'whoosh', -16, dur=0.85); c(EV['fall'], 'flop', -10); c(EV['fall'] + 0.12, 'fishflap', -20); c(E(85, -0.02), 'snuffs', -15, 0.4); c(W(86, -0.1), 'whoosh', -21, dur=0.4); c(E(88, 0.0), 'laugh', -16, pitch=175, n=3)
# ---- 7: night; soft paws out of the dark
c(W(89), 'downer', -20, dur=1.0); c(W(89, 0.3), 'crickets', -27, 0.4, dur=6.3); c(W(92), 'sting_dark', -20); c(E(98, 0.05), 'drip', -17); c(E(98, 0.3), 'drip', -19, pan=0.3)
# ---- 8: one claw on steel; ping; she strolls
c(W(100), 'squeak', -21); c(EV['hook'], 'clicks', -11, n=1); c(EV['hook'] + 0.08, 'ice_ping', -20); c(W(103, 0.1), 'steelgroan', -20, dur=0.4); c(EV['snatch'], 'twang', -13); c(EV['snatch'] + 0.12, 'clicks', -13, n=2); c(E(105, 0.05), 'flop', -17); c(E(108, 0.02), 'chime', -21); c(W(111, 0.05), "fishflap", -22)
# ---- 9: the rock stands up; THE BARK
c(W(112, -0.02), 'whoosh', -21, dur=1.0); c(W(117), 'rumble', -22, 0.5, dur=2.2); c(EV['stand'] - 0.1, 'riser', -17, dur=1.7); c(EV['stand'] + 0.1, 'earth', -19); c(W(121), 'dogshake', -19)
f(EV['bark'] - 0.012, 'bark', -12.5, 0, fo=0.5); c(EV['bark'], 'boom', -24, 0); f(EV['bark'] + 0.44, 'bark2', -15, 0.35, fo=0.5)
# ---- 10: dropped; gone
f(W(128), 'yip', -11, 0.45); c(EV['spit'], 'pop', -15); c(EV['spit'] + 0.2, 'flop', -11); f(EV['run'] - 0.05, 'yip', -10, 0.4); c(EV['run'], 'whoosh', -16, dur=0.6); f(EV['run'] + 0.1, 'wading', -13, 0.5, dur=1.5, frm=9, fi=0.05, fo=0.6)
# ---- 11: past her nose; a gulp; wet little feet
f(W(134), 'hut', -15, pan=0.3); f(W(135, 0.1), 'peng0', -16, pan=0.3); c(EV['peck'], 'clicks', -11, n=1); c(EV['peck'] + 0.02, 'pop', -13); f(E(139, 0.02), 'tremble', -19); f(E(141, 0.0), 'peng3', -14, pan=0.2)
for i in range(9): c(W(142) + 0.17 * i, 'squelch', -22 - i % 3, dur=0.16, pan=(-0.2, 0.3)[i % 2])
c(EV['gulp'] - 0.35, 'whoosh', -21, dur=0.3); c(EV['gulp'], 'gulp', -10); f(EV['gulp'] + 0.22, 'peng2', -13, 0.4, pan=0.2)
# ---- 12: a sigh; and home at a gallop into the hens
c(W(147), 'wind', -25, 0.5, dur=2.6); c(E(149, 0.0), 'snort', -20); c(E(152, -0.04), 'howl', -16, 0.45, dur=0.7); c(W(154), 'whoosh', -18, dur=0.7); f(W(154), 'pant', -16, 0.5, dur=1.8); f(W(156), 'hens', -14, 0.55, dur=2.0, fi=0.4, fo=0.5); f(W(158, 0.1), 'hen_alarm', -13, 0.5, pan=0.2); f(E(158, 0.03), 'cluck2', -9, 0.4, pan=-0.3); f(E(158, 0.2), 'bark_one', -12, 0.4)
# ---- 13: tracks; two shaking in the burrow
c(W(160), 'wind', -23, 0.5, dur=2.9); c(W(161), 'downer', -20, dur=1.0); c(W(163), 'sting_dark', -20); f(E(168, -0.02), 'tremble', -10, 0.4)
# ---- 14: two dogs
c(W(171, -0.05), 'cheer', -20, dur=1.6); f(W(172, 0.05), 'bark_one', -9, 0.5, pan=-0.2); f(E(172, 0.04), 'bark2', -10, 0.5, pan=0.2); c(W(175), 'splash', -14); c(W(176), 'splash', -14, pan=0.2); f(W(175), 'wading', -14, 0.5, dur=2.2, frm=12, fi=0.1, fo=0.6); f(E(178, 0.03), 'bark_one', -11, 0.4)
# ---- 15: a stick in the sand, a wave, a colony
for i, g in ((179, -19), (180, -18), (182, -18), (183, -18), (184, -18), (185, -17), (187, -17)): c(W(i), 'sweep_broom', g, 0.5, dur=0.35)
f(EV['wave'] - 0.35, 'breaker', -9, 0.6, fi=0.1, fo=0.9); c(E(187, 0.2), 'water_rush', -18, dur=1.2); c(W(190), 'sweep_broom', -18, 0.5, dur=0.35); c(W(190, 0.2), 'chime', -20); c(W(191, 0.05), 'whoosh', -18, dur=1.3); f(W(192), 'colony', -12, 0.62, dur=2.9, fi=0.6, fo=0.7); f(E(196, 0.04), 'peng2', -9, 0.4); c(W(193), 'gulls', -23, 0.4)
# ---- 16: click; crickets; a nervous whistle
c(W(198), 'crickets', -23, 0.4, dur=3.2); c(EV['lamp'], 'clicks', -7, n=1); c(EV['lamp'] + 0.03, 'pop', -19); c(W(203), 'creak', -20, dur=0.6); c(E(206, 0.0), 'gasp', -20, pitch=190)
for i in range(6): c(W(206) + 0.33 * i, 'snow_steps', -20, n=1)
c(W(209), 'slidewhistle', -25, 0.5)
# ---- 17: the storm wave, alone; rain; they are back
f(W(210) - 0.47, 'breaker', -15, 0.45, fi=0.03, fo=0.8); c(W(210) - 0.40, 'boom', -24, 0); c(W(210) - 0.2, 'rain', -20, 0.55, dur=W(222) - W(210)); c(W(212), 'thunder', -14, 0.6); f(W(213, 0.05), 'breaker', -9, 0.6, fo=0.9); f(E(216, -0.05), 'bark_one', -15, 0.4); f(E(218), 'yip', -14, 0.45); c(W(220, 0.02), 'dogshake', -15); c(E(221, 0.02), 'sting_dark', -14, 0.4)
# ---- 18: the wire, THE GATE, the dog, the sardine
c(W(223), 'whoosh', -20, dur=0.5); c(E(224, 0.02), 'chuckle', -18, pitch=170); c(W(226), 'creak', -18, dur=0.7); c(W(227), 'snow_steps', -19, n=2); c(EV['trip'], 'twang', -11); c(EV['trip'] + 0.3, 'squeak', -18); f(EV['gate'] - 0.01, 'gate', -14, 0.3, fo=0.35); c(EV['gate'], 'impact', -22, 0.3); c(EV['him'] + 0.3, 'gasp', -14, 0.4, pitch=180); f(EV['rear'], 'pant', -18, 0.5, dur=1.8); c(EV['rear'] + 0.15, 'clank', -15); c(EV['let'], 'pop', -17); c(EV['plop'], 'flop', -9); c(EV['plop'] + 0.15, 'fishflap', -19); c(E(237, 0.0), 'gulp', -15)
c(E(238, 0.0), 'sob', -17, 0.3, pitch=180); f(E(238, 0.12), 'peng1', -9, 0.3, pan=-0.2); f(END + 0.45, 'bark_one', -10, 0.2, pan=0.2); c(END + 0.8, 'whoosh', -17, dur=0.45)
# ---- fewer and clearer: small sounds that would only be mud under the voice go out; everything but the heroes steps back so the voice leads
HERO = {'bark', 'gate', 'boom', 'impact'}; AIR = {'crickets', 'wind', 'rain', 'thunder', 'riser', 'downer', 'sting_dark', 'rumble', 'water_rush', 'chime'}
S = [q for q in S if q.get('kind') in HERO or q['gain_db'] > -17.5 or q.get('kind') in AIR or 'sea' in q.get('file', '') or 'pant' in q.get('file', '')]
for q in S:
    n = q.get('kind') or os.path.basename(q['file'])[:-4]
    if n in HERO or (n == 'breaker' and q['duck'] < 0.5): continue
    if q['t'] < 0.05 or n == 'paws' and q['t'] == 0: q['gain_db'] += 2.5; continue
    q['gain_db'] = round(q['gain_db'] + (5.0 if 6 < q['t'] < 39 or 40.6 < q['t'] < 47.5 else 1.0) - (2.6 if n in ('sea', 'storm') and q['t'] > 45 else 0), 1); q['duck'] = max(0.72, q.get('duck', 0)) if q.get('duck', 0) >= 0.45 else q.get('duck', 0.4)
# ---- the band
music = {'style': 'score', 'loop': LEN, 'seed': 33, 'gain_db': -14.0, 'chords': ['C', 'G', 'Am', 'F', 'C', 'F', 'G', 'C', 'Am', 'F', 'C', 'G', 'Am', 'Dm', 'Am', 'E', 'C', 'G', 'F', 'G', 'Am', 'F', 'C', 'G', 'C', 'F', 'Am', 'Dm', 'Am', 'F', 'G', 'C'], 'hits': [round(EV['foot'], 2), round(EV['bark'], 2), round(EV['wave'], 2), round(EV['gate'], 2)], 'lead': [18, 22],
         'breaks': [[EV['foot'], E(35) + 0.3, 0.08], [E(44), W(46), 0.3], [E(48) - 0.05, W(50), 0.2], [EV['fall'], W(86), 0.2], [W(103), EV['snatch'] + 0.3, 0.12], [W(125), W(127), 0.0], [EV['peck'] - 0.1, W(141), 0.15], [W(151), W(154), 0.15], [E(209), W(210) + 0.05, 0.0], [EV['trip'], W(230), 0.03], [EV['let'], W(236), 0.2], [END + 0.02, END + 0.3, 0.1]]}
tension = [[0, 0.8], [W(6), 0.7], [W(11), 0.45], [W(18), 0.6], [W(21), 0.5], [W(33), 0.45], [W(45), 0.5], [W(52), 0.65], [W(57), 0.45], [W(66), 0.5], [W(72), 0.4], [W(74), 0.5], [W(89), 0.3], [W(99), 0.4], [W(107), 0.45], [W(115), 0.6], [W(124), 0.9], [W(127), 0.85], [E(133), 0.6], [W(141), 0.4], [W(147), 0.25], [W(154), 0.6], [E(158), 0.6], [W(160), 0.35], [W(170), 0.6], [W(176), 0.75], [W(181), 0.45], [W(188), 0.6], [W(195), 0.9], [W(197), 0.3], [W(209), 0.35], [W(212), 0.9], [W(221), 0.7], [W(223), 0.5], [W(230), 0.7], [END, 0.6], [LEN, 0.8]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
