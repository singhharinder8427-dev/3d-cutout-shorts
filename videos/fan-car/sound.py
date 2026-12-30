#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the engine, the fan's howl and its wind: heard first, loudest at 37.0-37.7, 47.5-48.7. Run sound_data.mjs, sounds.py, sound.py, then tools/audio/mix.py videos/fan-car."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.72, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain - 1.5, **({'duck': duck} if duck else {})})
def f(name, gain, duck, pan=0): S.append({'file': f'out/sfx/{name}.wav', 't': 0, 'gain_db': gain, 'fade_in': 0.004, 'fade_out': 0.02, 'duck': duck, **({'pan': pan} if pan else {})})
f('engine', -20.0, 0.80); f('revs', -10.5, 0.80); f('fan', -19.5, 0.80); f('wind', -23.0, 0.74); f('leader', -19.0, 0.7, -0.2); f('broken', -18.0, 0.7); f('slow', -22.0, 0.7); f('vacuum', -17.0, 0.7)
# ---- air: birds, the crowd
c(0, 'birds', -29, 0.4, dur=33); c(33.2, 'crowd', -27, 0.4, dur=7.5); c(42.2, 'birds', -30, 0.4, dur=4); c(52, 'birds', -29, 0.4, dur=3); c(57.5, 'crowd', -29, 0.4, dur=5); c(62.5, 'birds', -29, 0.4, dur=11)
# ---- 1: the fan is walked home and bolted on
for t in (0.05, 0.42, 0.85, 1.25, 1.62): c(t, 'tinkle', -19, dur=0.4)
c(0.12, 'creak', -17, dur=0.9); c(1.2, 'wood_scrape', -21, dur=0.7); c(EV['clunk'], 'clank', -8); c(EV['clunk'] + 0.01, 'thud', -8); c(W(6, 0.02), 'ratchet', -13, dur=0.55); c(W(7, 0.02), 'ratchet', -15, dur=0.4); c(EV['spin'], 'whoosh', -13, dur=0.6); c(EV['spin'] + 0.1, 'gasp', -20, pitch=260)
c(W(11), 'whoosh', -19, dur=0.6); c(W(15), 'sizzle', -23, dur=0.8); c(EV['drop'] - 0.1, 'rustle', -16, dur=0.9); c(EV['drop'] + 0.2, 'thud', -12, pitch=90)
# ---- 2: revs, squat, frog, lid
c(EV['rev'] + 0.02, 'backfire', -13); c(EV['squat'], 'thud', -9); c(EV['squat'] + 0.05, 'squeak', -17); c(W(33, 0.02), 'squeeze', -15); c(W(33, 0.05), 'pop', -14)
for k in range(3): c(W(33, 0.32 + 0.34 * k), 'boing', -20 - 2 * k)
c(W(35), 'clank', -17); c(W(36), 'whoosh', -20, dur=0.5)
for k in range(4): c(10.34 + 0.22 * k, 'footsteps', -19, dur=0.2, n=1)
c(EV['lid'], 'clang', -8); c(EV['lid'] + 0.02, 'hubcap_roll', -23, dur=0.8)
# ---- 3-4: the joke, the shrug
c(W(43, 0.35), 'whoosh', -20, dur=0.35); c(E(52, 0.05), 'laugh', -14, pitch=165, n=6); c(E(56, 0.0), 'laugh', -16, pitch=165, n=4); c(W(58, -0.15), 'whoosh', -20, dur=0.4); c(W(61, 0.05), 'flop', -19); c(E(65, 0.0), 'chime', -18)
# ---- 5-6: the rule, two stamps, five protests, a flag
c(W(66), 'whoosh', -15, dur=0.8); c(W(71), 'creak', -16, dur=0.4); c(W(71, 0.1), 'squeak', -17); c(W(74), 'squeak', -18); c(EV['no'], 'slam', -8); c(EV['no'] + 0.01, 'thud', -8); c(W(78), 'whoosh', -21, dur=0.4); c(W(79), 'sizzle', -19, dur=0.9); c(EV['ok'], 'slam', -8); c(EV['ok'] + 0.02, 'bell', -17)
c(W(84, -0.1), 'whoosh', -17, dur=0.6)
for k, (p, g) in enumerate(((180, -17), (290, -18), (200, -18), (330, -19), (160, -18))): c(W(85) + 0.24 * k, 'yell', g, pitch=p, pan=-0.5 + 0.25 * k)
c(W(85), 'paper', -14); c(W(86), 'paper', -15); c(W(87), 'paper', -14); c(W(86, 0.2), 'weep', -20, pitch=300, dur=1.0); c(EV['race'] - 0.05, 'whoosh', -13, dur=0.4); c(EV['race'] + 0.06, 'earclap', -12); c(EV['race'] + 0.4, 'earclap', -15)
# ---- 7: the rug
c(28.75, 'whoosh', -18, dur=0.6); c(EV['unroll'][0] - 0.2, 'wood_scrape', -20, dur=0.9); c(EV['unroll'][1] - 0.02, 'flop', -10); c(E(108, 0.03), 'laugh', -15, pitch=165, n=4)
# ---- 8: the board, two cars, the slide, the pass
c(W(110, 0.02), 'clicks', -14, n=2); c(33.95, 'whoosh', -15, dur=0.8); c(EV['slide'] - 0.02, 'screech', -9, dur=1.25); c(EV['slide'] + 0.5, 'rocks', -15, dur=1.0); c(EV['slide'] + 0.55, 'rustle', -15, dur=1.2); c(36.7, 'cheer', -20); c(37.05, 'whoosh', -13, dur=0.75)
# ---- 9: flap, dust, cough
c(EV['flap'] - 0.08, 'earclap', -8); c(EV['flap'] + 0.16, 'earclap', -9); c(EV['flap'] + 0.38, 'flop', -8); c(EV['flap'] + 0.2, 'scream', -19, pitch=200, dur=0.7); c(W(134, -0.1), 'sweep_broom', -12, dur=0.9); c(W(135), 'puff' if False else 'flop', -11); c(E(137, -0.02), 'cough', -11, pitch=165); c(E(137, 0.42), 'cough', -14, pitch=165)
# ---- 10-11: oil; tiptoe; the cow
c(40.75, 'whoosh', -15, dur=0.8); c(EV['oil0'] + 0.1, 'glug', -10, n=3); c(EV['oil0'] + 0.9, 'glug', -14, n=2); c(W(142), 'squelch', -17, dur=0.6)
for k in range(5): c(W(146) + 0.42 * k, 'squeak', -16 - (k % 2) * 2, pan=(-0.4, 0.3, -0.1, 0.5, -0.3)[k])
c(W(149), 'slidewhistle', -20); c(E(153, 0.0), 'moo', -11, dur=1.0, pitch=115); c(W(151, 0.1), 'cowbell', -17)
# ---- 12-13: foot down; the howl; the air
c(W(154), 'whoosh', -16, dur=0.9); c(EV['gas'], 'backfire', -10); c(EV['gas'] + 0.05, 'riser', -14, dur=0.7); c(48.0, 'whoosh', -15, dur=0.6); c(EV['air'], 'whoosh', -12, dur=1.3); c(EV['stick'], 'thud', -7); c(EV['stick'] + 0.01, 'squelch', -12, dur=0.35)
# ---- 14: the juice box
c(51.4, 'whoosh', -15, dur=0.6); c(EV['sip'], 'slurp', -11, dur=0.5); c(EV['sip'] + 0.5, 'slurp', -12, dur=0.45); c(W(185), 'slurp', -13, dur=0.35); c(EV['crush'], 'plastic', -7, dur=0.3); c(EV['crush'] + 0.02, 'paper', -11); c(E(188, 0.0), 'chuckle', -17, pitch=380)
# ---- 15: flag, clock
c(54.6, 'whoosh', -15, dur=0.7); c(EV['win'], 'earclap', -10); c(EV['win'] + 0.05, 'cheer', -13); c(EV['win'] + 0.5, 'cheer', -15); c(W(193), 'counter', -14, dur=round(W(195) - W(193), 2)); c(W(195), 'bell', -10); c(56.45, 'screech', -15, dur=0.9)
# ---- 16: the dial; the cup
c(57.25, 'whoosh', -16, dur=0.6); c(W(198), 'ratchet', -17, dur=0.4); c(EV['dial'] + 0.42, 'bell', -14); c(W(205), 'whoosh', -22, dur=0.9); c(W(212, -0.04), 'sting_win', -14); c(W(212), 'cheer', -15); c(W(212, 0.1), 'chime', -15)
# ---- 17: furious; the ramp; the lid
c(62.6, 'whoosh', -17, dur=0.5)
for k, (p, g) in enumerate(((170, -16), (300, -17), (210, -17), (330, -18), (160, -17), (290, -18))): c(W(216) + 0.22 * k, 'yell', g, pitch=p, pan=-0.5 + 0.2 * k)
c(W(219), 'stomp' if False else 'thud', -12); c(W(219, 0.25), 'thud', -13); c(W(221), 'whoosh', -17, dur=0.8); c(W(222, -0.3), 'winch', -15, dur=1.7); c(W(223), 'rumble', -14, dur=1.5); c(W(226, 0.1), 'thud', -12); c(EV['lid2'] + 0.12, 'clang', -14); c(E(235, 0.0), 'sob', -21, pitch=260)
# ---- 18: home; the vacuum
c(EV['roll'] - 0.62, 'timber', -17); c(EV['roll'] - 0.36, 'slam', -14); c(EV['roll'], 'car', -14, dur=3.0); c(W(249), 'whoosh', -19, dur=0.5); c(W(251), 'clicks', -11, n=1); c(END + 0.55, 'whoosh', -15, dur=0.8)
# ---- the band: fast and cheeky, thin under the jokes, silent for the pass and the howl
music = {'style': 'score', 'loop': LEN, 'seed': 34, 'gain_db': -14.0, 'chords': ['Em', 'G', 'D', 'A', 'Em', 'C', 'G', 'D', 'Em', 'G', 'C', 'D', 'Em', 'C', 'D', 'Em', 'Am', 'C', 'D', 'Em', 'Em', 'G', 'D', 'A', 'C', 'G', 'D', 'G', 'C', 'D', 'Em', 'D'], 'hits': [round(EV['clunk'], 2), round(EV['no'], 2), round(EV['stick'], 2), round(EV['win'], 2)],
         'breaks': [[EV['rev'] - 0.1, EV['cut'], 0.25], [E(52), W(57), 0.3], [W(61), E(65) + 0.2, 0.15], [36.6, 39.2, 0.08], [E(137) - 0.1, W(139), 0.15], [W(151), W(154), 0.2], [EV['gas'], W(168), 0.12], [W(184), E(188) + 0.2, 0.15], [W(198), W(200) + 0.3, 0.3], [W(229), E(235), 0.35], [END + 0.02, END + 0.45, 0.2]]}
tension = [[0, .8], [W(8), .9], [W(11), .55], [W(20), .7], [W(27), .8], [W(35), .55], [W(44), .4], [W(57), .3], [W(66), .4], [W(76), .6], [W(84), .65], [W(93), .5], [W(97), .4], [W(109), .7], [W(117), .95], [W(124), 1], [W(131), .6], [W(138), .6], [W(146), .45], [W(154), .65], [W(161), 1], [W(175), .95], [W(179), .4], [W(189), .8], [W(192), .95], [W(197), .45], [W(212), .8], [W(214), .7], [W(219), .75], [W(227), .35], [W(235), .25], [W(240), .4], [W(251), .5], [LEN, .7]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(a, 2), b] for a, b in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
