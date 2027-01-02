#!/usr/bin/env python3
"""Writes audio.json and hero.json: score-style music plus effects, all timed from words.json (the same formulas as set.js / acts.js). Then: python3 tools/audio/mix.py videos/painted-door"""
import json, os, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate()
w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); END = w[-1]['end']; LEN = round(END + 1.3, 3); S = []
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6): S.append({'file': f'out/sfx/{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': 0, 'fade_in': 0.01, 'fade_out': 0.05, **({'duck': duck} if duck else {})})
# ---- the stomach growl, made here: a low wet gurgle that climbs and rolls, with enough above 180 Hz to be heard on a phone
os.makedirs(V + '/out/sfx', exist_ok=True); sr = 44100; t = np.arange(int(1.15 * sr)) / sr; rng = np.random.default_rng(7)
fq = 95 + 45 * np.sin(2 * np.pi * 2.3 * t) + 70 * np.exp(-((t - 0.45) / 0.12) ** 2) + 12 * np.sin(2 * np.pi * 11 * t); ph = 2 * np.pi * np.cumsum(fq) / sr
x = sum(np.sin(ph * k) / k ** 0.6 for k in range(1, 9)); am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (17 * t + 3 * np.sin(2 * np.pi * 1.7 * t)))); am = np.convolve(am, np.ones(300) / 300, 'same')
x = x * am + 0.6 * np.convolve(rng.standard_normal(len(t)), np.ones(40) / 40, 'same') * am; env = np.minimum(1, t / 0.07) * np.minimum(1, (1.15 - t) / 0.35); x = x * env; x = np.int16(x / np.abs(x).max() * 30000)
o = wave.open(V + '/out/sfx/growl.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(x.tobytes()); o.close()
NAIL1, NAIL2 = W(112, .05), W(114, .1); GROWL = round(w[183]['end'] + 0.02, 3)
# air
c(0, 'birds', -29, 0.4, dur=22); c(21.5, 'crickets', -31, 0.4, dur=10); c(31.4, 'birds', -30, 0.4, dur=10); c(42.0, 'crickets', -30, 0.4, dur=27); c(69.2, 'birds', -28, 0.4, dur=LEN - 69.2)
# 1-2: brush strokes, the drop
c(0.0, 'whoosh', -17, dur=0.6); c(0.4, 'squelch', -17, dur=0.3); c(0.45, 'drip', -15); c(2.35, 'whoosh', -20, dur=0.8)
for i in (17, 18, 19, 20): c(W(i), 'whoosh', -15, dur=0.4); c(W(i, .18), 'squelch', -19, dur=0.35)
c(W(25), 'drip', -13, n=1); c(W(25, .3), 'drip', -16)
# 3-4: the hatter bursts out, slaps his window, dust, a hat tips
c(W(26, -.15), 'thud', -12); c(W(26), 'shout', -12.5, 0.3, pitch=190); c(W(30, -.1), 'whoosh', -20, dur=0.8); c(W(37), 'knock', -13, n=1); c(W(39), 'knock', -11, n=1); c(15.25, 'rustle', -20, dur=0.7); c(15.5, 'pop', -17)
# 5: the belt, the theory
c(W(44, .2), 'creak', -14, dur=0.5); c(W(46, .25), 'creak', -12, dur=0.5); c(W(48, .1), 'squeak', -17); c(W(52), 'chuckle', -20, pitch=210); c(W(55), 'chime', -20)
# 6: door, steps, broom, bench
c(21.8, 'creak', -17, dur=0.4); c(23.0, 'thud', -15); c(22.0, 'footsteps', -18, n=6); c(W(63), 'clank', -19); c(23.6, 'footsteps', -19, n=3); c(W(67), 'thud', -13)
# 7: ten o'clock, snores, bare feet
c(W(69), 'church_bell', -20, pitch=520); 
for t0 in (25.9, 28.0, 30.1): c(t0, 'slidewhistle', -25, 0.5, dur=0.8)
c(27.9, 'footsteps', -23, n=10); c(W(84), 'pop', -20)
# 8: paint, groan, the crate, his shop
c(31.3, 'creak', -18, dur=0.4); c(W(87), 'whoosh', -18, dur=0.5); c(W(88), 'creak', -16, dur=0.5); c(W(92), 'footsteps', -16, n=5); c(33.75, 'clank', -11); c(33.95, 'chuckle', -19, pitch=220); c(34.4, 'footsteps', -18, n=5); c(35.45, 'slam', -17)
# 9-10: fright, apron, hammer
c(W(104), 'gasp', -15, pitch=300); c(37.5, 'footsteps', -20, n=2); c(W(107), 'whoosh', -12, dur=0.6); c(W(109), 'rustle', -17, dur=0.6); c(NAIL1, 'knock', -7, 0, n=1); c(NAIL1, 'clank', -16, 0); c(NAIL2, 'knock', -7, 0, n=1); c(NAIL2, 'clank', -16, 0); c(W(118), 'chime', -17); c(41.6, 'creak', -18, dur=0.4)
# 11: midnight, tiptoe, the cat
c(W(120), 'church_bell', -19, pitch=440); c(W(123), 'footsteps', -20, n=8); c(44.2, 'squeak', -23)
# 12: shutter, loaves
c(W(137), 'wood_scrape', -13, dur=0.6); c(48.2, 'thud', -18)
for t0, i in ((50.15, 0), (51.15, 1), (52.1, 2)): c(t0 - 0.45, 'whoosh', -21, dur=0.35); c(t0, 'pop', -14); c(t0 + 0.05, 'rustle', -21, dur=0.35)
c(50.35, 'laugh', -22, pitch=340, n=3); c(51.4, 'sob', -22, pitch=250); c(52.35, 'chuckle', -19, pitch=170)
# 13: over the roof, the boy, the door
c(53.0, 'whoosh', -15, dur=1.4); c(54.7, 'footsteps', -19, n=8); c(W(158), 'laugh', -23, pitch=360, n=2); c(56.4, 'creak', -23, dur=0.4); c(57.3, 'rustle', -24, dur=0.3); c(57.9, 'pop', -29)
# 14: yellow, the neighbours
c(58.15, 'whoosh', -23, dur=0.4); c(58.3, 'squelch', -17, dur=0.4); c(58.2, 'footsteps', -27, n=5); c(W(173), 'boing', -23); c(W(175), 'downer', -19); c(60.9, 'creak', -19, dur=0.4)
# 15: sneak, THE GROWL
c(W(176), 'whoosh', -20, dur=0.7); c(62.35, 'footsteps', -22, n=3); f(GROWL, 'growl', -6.5, 0.8); c(W(184, .25), 'squeak', -16); c(W(187), 'squeak', -20)
# 16: the biggest loaf
c(W(193), 'slidewhistle', -29, dur=0.4); c(W(195), 'wood_scrape', -27, dur=0.3); c(W(196, .25), 'whoosh', -16, dur=0.4); c(W(198, .3), 'thud', -12); c(W(199, .2), 'sob', -22, pitch=190); c(68.6, 'wood_scrape', -18, dur=0.5)
# 17: the next evening, orange
c(68.9, 'whoosh', -15, dur=1.3); c(69.5, 'footsteps', -19, n=4); c(70.35, 'clank', -14); c(W(208, -.25), 'whoosh', -13, dur=0.6); c(W(208), 'squelch', -16, dur=0.4); c(W(212), 'downer', -23); c(W(215, .1), 'sob', -19, pitch=170); c(END + .15, 'chime', -17); c(LEN - .36, 'whoosh', -17, dur=0.36)
music = {'style': 'score', 'loop': LEN, 'seed': 12, 'gain_db': -15.3, 'chords': ['C', 'G', 'Am', 'F', 'C', 'F', 'G', 'C', 'Am', 'Em', 'F', 'G', 'C', 'Am', 'F', 'G', 'Dm', 'Am', 'E', 'Am', 'F', 'C', 'G', 'C', 'F', 'Dm', 'Am', 'G', 'F', 'C', 'G', 'C'],
         'hits': [W(26), NAIL2, W(151), GROWL, W(198, .3)], 'lead': [12, 20],
         'breaks': [[W(26) - .15, W(26) + .5, 0.2], [W(98), W(104) + .4, 0.15], [W(137) - .2, W(138), 0.35], [GROWL - .45, GROWL + .9, 0.04], [W(212), END + .2, 0.3], [57.2, 58.2, 0.08], [66.1, 67.0, 0.15], [72.0, 72.9, 0.15]]}
tension = [[0, 0.7], [6, 0.6], [W(26), 0.85], [W(42), 0.5], [21.5, 0.45], [25, 0.25], [W(86), 0.65], [W(98), 0.85], [W(105), 0.8], [W(119), 0.45], [W(134), 0.6], [W(151), 0.9], [W(165), 0.55], [W(176), 0.35], [W(184), 0.9], [W(195), 0.65], [W(199), 0.85], [W(208), 0.6], [END, 0.6], [LEN, 0.7]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(a, 2), v] for a, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1)
json.dump([{'name': "the hatter's roar", 'from': W(26), 'to': round(W(26) + 0.9, 2)}, {'name': 'the hammer on the nails', 'from': NAIL1, 'to': round(NAIL2 + 0.25, 2)}, {'name': 'his stomach growls', 'from': GROWL, 'to': round(GROWL + 0.9, 2)}], open(V + '/hero.json', 'w'), indent=1)
print(len(S), 'effects, film', LEN)
