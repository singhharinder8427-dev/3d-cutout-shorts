#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json). Heroes (Standing Order 28): the Wi-Fi ring over the lens, the sneeze, the sacks on the slide.
Order: sound_data.mjs, sounds.py, sound.py, tools/audio/mix.py videos/potato-plane"""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); LEN = D['LEN']; END = D['END']; S = []; CY = LEN / 74
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.72, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain - 1.5, **({'duck': duck} if duck else {})})
def f(name, gain, duck): S.append({'file': f'out/sfx/{name}.wav', 't': 0, 'gain_db': gain, 'fade_in': 0.004, 'fade_out': 0.02, 'duck': duck})
f('ring', -10.5, 0.74); f('pings', -19, 0.6); f('slide', -10.5, 0.74); f('cabin', -33, 0.4); f('crunch', -7, 0); f('sneeze', -9.5, 0.66)
# 1: the yard, a sack a second
c(0, 'birds', -27, 0.4, dur=5)
for k in range(5):
    t = k * CY + .2; c(t - .6, 'rustle', -18, dur=.3); c(t, 'whoosh', -19, dur=.35); c(t + .40, 'thud', -13); c(t + .66, 'whoosh', -21, dur=.35); c(t + 1.06, 'thud', -14); c(t + 1.48, 'flop', -14)
c(W(4, .1), 'gasp', -21, pitch=300); c(2.15, 'chuckle', -22, pitch=300); c(3.3, 'creak', -19, dur=.6); c(4.6, 'whoosh', -15, dur=.7)
# 2, 3: the list, the carrot
c(6.25, 'whoosh', -16, dur=.6); c(W(25), 'paper', -17); c(W(26, .1), 'paper', -20); c(W(29, -.14), 'rip' if False else 'paper', -12); c(E(29, .05), 'gulp', -13); c(W(30, -.06), 'whoosh', -18, dur=.35); c(W(34), 'rustle', -15, dur=.4); c(W(36), 'pop', -15)
for k in range(4): c(W(37, .05 + .28 * k), 'boing', -23 - k)
c(E(38, .03), 'laugh', -17, pitch=170, n=4)
# 4: the belt
c(W(41, -.35), 'whoosh', -15, dur=.7); c(W(41), 'rustle', -16, dur=.6); c(W(43, .04), 'clicks', -6, n=1); c(W(43, .05), 'clank', -14, pitch=1.4); c(W(46), 'rustle', -18, dur=.3); c(W(47, .1), 'flop', -13)
# 5: ring, splashes, a warm belly, four bars, one bar
for k in range(5): c(W(50, .17 + .34 * k), 'chime', -21)
c(W(57), 'squelch', -15, dur=.4); c(W(57, .05), 'hum', -19, dur=1.0); c(W(60), 'chuckle', -20, pitch=210); c(W(61), 'whoosh', -17, dur=.6)
for k in range(4): c(W(61, .12 + .09 * k), 'chime', -15 - k * .5)
c(W(64, .25), 'whoosh', -16, dur=.6); c(W(65, .27), 'beep', -17, n=1); c(W(68, .1), 'downer', -17, dur=.5)
# 6: days
c(W(69), 'whoosh', -18, dur=.6)
for k in range(12): c(W(76) + k * .085, 'tick', -12 - .2 * k)
c(W(80, .1), 'bell', -17); c(W(80, .15), 'crickets', -20, dur=.6)
# 7: the cart, the bag
c(W(83, -.5), 'rumble', -17, dur=1.0); c(W(85, .2), 'clank', -18); c(W(90), 'plastic', -11, dur=.35); c(W(94), 'plastic', -13, dur=.3); c(W(98), 'plastic', -13, dur=.25); c(E(98, .16), 'clock', -14, dur=.45)
# 8: the curtain
c(W(99), 'whoosh', -15, dur=.6); c(W(101, .05), 'rip' if False else 'sweep_broom', -8, dur=.5); c(W(101, .08), 'tinkle', -11, dur=.45)
for k in range(8): c(W(101, .34 + .1 * k), 'flop', -15 - (k % 3), pan=(-.5, .4, -.2, .6, -.6, .2, .5, -.3)[k])
c(W(103), 'crowd', -21, dur=3.0); c(W(106), 'chuckle', -21, pitch=300); c(E(112, .02), 'laugh', -17, pitch=170, n=4)
# 9: stretch, peanut, crawl
c(W(114), 'whoosh', -19, dur=.5); c(E(117, .05), 'gasp', -19, pitch=280); c(W(118, .02), 'whoosh', -18, dur=.5); c(W(119, .1), 'bigyawn', -14); c(W(119, .22), 'pop', -14); c(W(119, .3), 'yell', -21, pitch=220); c(W(121), 'whoosh', -18, dur=.5)
for k in range(9): c(W(121, .05 + .2 * k), 'knock', -19 + .4 * k, n=1)
for k in range(6): c(W(122, .05 + .21 * k), 'thud', -17, pitch=130)
c(W(125, .12), 'clicks', -11, n=1); c(W(126, .1), 'clicks', -10, n=1); c(E(126), 'sob', -21, pitch=230)
# 10: wobble, scribble
c(W(127, -.1), 'whoosh', -16, dur=.8)
for i in (128, 129, 131): c(W(i), 'wobble', -14)
c(W(131, .1), 'whoosh', -17, dur=.5)
for k in range(8): c(W(136) + .12 * k, 'sweep_broom', -12, dur=.13)
c(W(136), 'paper', -14); c(W(136, .12), 'scream', -19, pitch=330, dur=.6); c(E(138, .0), 'sob', -20, pitch=300)
# 11: silence and a fly
c(W(138, .5), 'whoosh', -13, dur=.9); c(W(140), 'bees', -18, dur=round(W(144) - W(140), 2)); c(E(145, .0), 'bees', -19, dur=.5)
# 12: wheels, a click for every row
c(W(146), 'squeak', -19); c(W(148), 'rumble', -20, dur=1.6)
for k in range(4): c(W(148, .1 + .42 * k), 'chime', -18 + .5 * k)
for k in range(9): c(W(154, .05 + .1 * k), 'tick', -12)
c(W(153, .2), 'whoosh', -14, dur=1.0); c(W(157), 'beep', -15, n=2); c(W(159), 'cheer', -23)
# 13: glass, water
c(W(160, .4), 'whoosh', -13, dur=.9); c(W(165), 'glug', -12, n=4); c(E(168, .02), 'drip', -14); c(W(169, .05), 'glug', -14, n=2); c(W(170, .1), 'gasp', -19, pitch=310); c(W(171, .2), 'chuckle', -19, pitch=330); c(W(178), 'hum', -17, dur=1.1); c(W(182), 'chime', -17)
# 14: sticker, gravy
c(W(185), 'rustle', -19, dur=.3); c(W(187, .1), 'flop', -9); c(W(190), 'whoosh', -19, dur=.5); c(W(193), 'chuckle', -19, pitch=170); c(W(196), 'glug', -9, n=3); c(W(196, .1), 'squelch', -11, dur=.6); c(E(196, .02), 'gasp', -17, pitch=320)
# 15: snip, paper, clock
c(E(196, .2), 'whoosh', -13, dur=.9); c(W(200, .1), 'squeak', -19); c(W(202, .05), 'clicks', -4, n=1); c(W(202, .06), 'clank', -12, pitch=1.5); c(W(202, .1), 'rustle', -13, dur=.5); c(W(203), 'paper', -11); c(W(202, .6), 'flop', -12)
for k in range(8): c(W(206) + k * (W(209) - W(206)) / 8, 'tick', -10)
c(W(209, .08), 'bell', -9); c(E(210, .0), 'sting_win', -19)
# 16: down the slide
c(E(210, .05), 'whoosh', -12, dur=.9); c(W(213), 'birds', -26, .4, dur=2.6)
for k in range(5): c(W(210) + .10 + k * .40 + 1.39, 'thud', -10, pan=(.2, -.2)[k % 2])
c(W(215), 'laugh', -20, pitch=260, n=3); c(E(218, .05), 'cheer', -17); c(W(219, .1), 'whoosh', -14, dur=.8); c(W(223, .1), 'whisper', -16); c(W(225), 'downer', -21, dur=.6)
# 17: stillness, a stomach, the crunch
c(W(226, .3), 'whoosh', -17, dur=.7); c(W(231), 'drip', -14); c(W(234, .1), 'elerumble', -17, dur=.5); c(W(237), 'plastic', -18, dur=.2); c(W(241, .3), 'weep', -23, pitch=180, dur=.5); c(END + .6, 'whoosh', -15, dur=.8)
for k in (-1, 0): t = LEN + k * CY + .2; c(t - .6, 'rustle', -19, dur=.3); c(t, 'whoosh', -20, dur=.3) if t < LEN - .1 else None; c(t - CY + .4, 'thud', -15)
# the band: light, curious, plucky; thin under the jokes, silent for the heroes
music = {'style': 'score', 'loop': LEN, 'seed': 51, 'gain_db': -15.0, 'chords': ['C', 'G', 'Am', 'F', 'C', 'E', 'Am', 'G', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'C', 'G', 'F', 'C', 'Dm', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'G'], 'hits': [W(18), W(43, .04), W(101, .1), W(202, .06), W(209, .06)],
         'breaks': [[E(29), W(30), .25], [W(36), E(38) + .15, .3], [E(54) - .05, W(55) + .1, .12], [W(67), W(69), .25], [W(96), W(99), .08], [W(116), W(118), .1], [W(139, .3), W(146), .1], [W(184, .1), W(190), .35], [W(195), E(196) + .15, .2], [E(218) - .05, W(219) + .1, .25], [W(226), W(229), .3], [W(232), END + .5, .16], [END + .4, END + .8, 0.05]]}
tension = [[0, .7], [W(9), .55], [W(18), .6], [W(25), .35], [W(30), .55], [W(39), .35], [W(50), .8], [W(57), .5], [W(66), .4], [W(77), .55], [W(81), .35], [W(95), .25], [W(101), .75], [W(108), .6], [W(117), .6], [W(122), .65], [W(127), .75], [W(136), .95], [W(139), .35], [W(145), .2], [W(148), .5], [W(155), .8], [W(160), .65], [W(165), .4], [W(178), .55], [W(187), .45], [W(196), .55], [W(198), .7], [W(209), .85], [W(213), .8], [W(218), .7], [W(221), .35], [W(229), .3], [W(241), .4], [END, .3], [LEN, .65]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 190, 'music': music, 'tension': [[round(a, 2), b] for a, b in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
