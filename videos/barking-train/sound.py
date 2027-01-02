#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the snort, the train's bark, the one bark of the old dog, the brakes. Run sound_data.mjs, sounds_fetch.sh, sounds.py, sound.py, then tools/audio/mix.py videos/barking-train."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; GO = D['GO']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.72, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(name, gain, duck): S.append({'file': f'out/sfx/{name}.wav', 't': 0, 'gain_db': gain, 'fade_in': 0.004, 'fade_out': 0.02, **({'duck': duck} if duck else {})})
# the long files: heroes first
f('snort', -9.8, 0.45); f('bark_train', -13.0, 0.3); f('dog', -10.3, 0.3); f('brakes', -13.5, 0.5); f('roll', -17.5, 0.6); f('bell', -19.0, 0.6); f('hooves', -13.0, 0.55); f('voices', -14.5, 0.6); f('doe', -13.5, 0.5); f('night', -29.0, 0.4)
# ---- air
c(0, 'birds', -30, 0.4, dur=30); c(62.6, 'birds', -29, 0.4, dur=LEN - 62.8)
# ---- 1: stick on the board, leaves, passengers, deer
c(W(2, .10), 'knock', -17, n=1); c(W(4, .05), 'knock', -16, n=2); c(EV['bark'][1] + .12, 'rustle', -19, dur=.9); c(4.0, 'whoosh', -18, dur=.6); c(W(14, .04), 'gasp', -19, pitch=260); c(W(14, .1), 'thud', -18); c(5.68, 'whoosh', -17, dur=.55); c(EV['hop'] + .25, 'rustle', -17, dur=.8)
# ---- 2: the button, the snort, the dog
c(6.95, 'whoosh', -18, dur=.5); c(EV['press'], 'clicks', -13, n=1); c(EV['snort'][0] + .1, 'rustle', -16, dur=1.2); c(W(30, .3), 'whoosh', -21, dur=.5); c(EV['dive'] - .05, 'wood_scrape', -16, dur=.35); c(EV['dive'] + .34, 'thud', -15)
for k in range(5): c(EV['dive'] + .40 + .12 * k, 'clicks', -21, n=2)
c(EV['dive'] + 1.0, 'creak', -19, dur=.4); c(W(36, .05), 'rustle', -25, dur=.5)
# ---- 3-4: the joke; the dial; the cap
c(W(43, .05), 'flop', -22); c(W(45, -.1), 'whoosh', -21, dur=.4); c(EV['turn'] + .02, 'ratchet', -15, dur=.52); c(EV['cap'], 'whoosh', -12, dur=1.1); c(EV['cap'] + .25, 'wingbeat', -20, rate=7, dur=.9); c(EV['capOn'], 'tinkle', -18, dur=.3); c(EV['capOn'] + .01, 'flop', -17)
# ---- 5-6: ferns, steps on gravel, the lick
c(EV['warn'], 'rustle', -20, dur=1.3); c(E(61, -.1), 'whoosh', -21, dur=.6)
for k in range(9): c(21.9 + .2 * k, 'footsteps', -21, dur=.16, n=1)
c(EV['lick'], 'slurp', -14, dur=.55); c(EV['lick'] + .75, 'slurp', -16, dur=.5); c(EV['lick'] + .1, 'chime', -25); c(E(75, -.25), 'whoosh', -16, dur=.5)
# ---- 7: the hanky
c(W(78, -.15), 'footsteps', -19, dur=.3, n=2); c(EV['tie'], 'squeeze', -16); c(EV['tie'] + .05, 'earclap', -17); c(EV['open'], 'earclap', -9); c(EV['open'] + .24, 'flop', -14); c(EV['pat'], 'flop', -18); c(EV['pat'] + .2, 'flop', -19); c(W(89, .02), 'squeak', -17); c(W(89, .24), 'squeak', -18)
for k in range(4): c(E(89, -.05) + .2 * k, 'footsteps', -20, dur=.18, n=1)
# ---- 8-9: away; the cloth in the blast; the herd
c(GO + .02, 'clank', -15); c(GO + .1, 'rumble', -17, dur=1.6); c(EV['snort'][3] + .08, 'earclap', -10); c(W(96), 'whoosh', -13, dur=.9); c(W(99), 'rustle', -23, dur=1.6); c(EV['look'], 'rustle', -20, dur=.5)
for k in range(8): c(EV['stroll'] + .17 * k, 'footsteps', -20, dur=.16, n=1)
# ---- 10: brakes, stop, sneeze
c(EV['brake'] - .04, 'clang', -15); c(EV['brake'], 'sizzle', -18, dur=1.4); c(EV['stop'] - .02, 'thud', -8); c(EV['stop'], 'clank', -12); c(EV['stop'] + .06, 'sizzle', -20, dur=.8); c(EV['stop'] + .12, 'flop', -14); c(W(116), 'whoosh', -20, dur=.4)
# ---- 11: the laugh, the heap
c(W(124), 'flop', -19); c(W(126), 'creak', -17, dur=.35); c(EV['fall'] + .05, 'slidewhistle', -19); c(EV['land'], 'rustle', -8, dur=1.3); c(EV['land'], 'thud', -12); c(EV['land'] + .3, 'rustle', -15, dur=1.5)
# ---- 12: one eye; the run; the idea
c(EV['wake'] + .05, 'pop', -19); c(EV['up'], 'rustle', -23, dur=.3); c(EV['run'] + .25, 'rustle', -13, dur=1.5); c(46.0, 'whoosh', -17, dur=.5); c(W(145, .2), 'whoosh', -18, dur=.5); c(EV['face'] + .06, 'bell', -17)
# ---- 13: the mixer
c(W(148, .02), 'wood_scrape', -21, dur=.4); c(EV['s3'][0], 'clicks', -14, n=1); c(EV['s3'][0] + .02, 'counter', -24, dur=.9); c(EV['s20'][0], 'clicks', -14, n=1); c(EV['s20'][0] + .02, 'counter', -24, dur=1.1)
# ---- 14-16: into the night; the gallop away; the cap falls
c(W(160), 'whoosh', -17, dur=.9); c(W(165), 'chew', -22, dur=.6); c(W(167, -.05), 'whoosh', -18, dur=.5); c(EV['snort'][4] + .06, 'earclap', -12); c(W(170), 'whoosh', -18, dur=.35)
for k in range(6): c(W(173, -.25) + .11 * k, 'pop', -22 - (k % 2), pitch=1.0 + .07 * k)
c(EV['bolt'] + .2, 'rustle', -12, dur=1.4); c(EV['bolt'] + .78, 'clank', -19); c(EV['bolt'] + .95, 'tinkle', -22, dur=.3)
# ---- 17: alarm, shrug, smoke
c(W(180), 'whoosh', -18, dur=.5); c(W(188), 'chew', -24, dur=.5); c(W(189), 'sizzle', -18, dur=2.0); c(EV['smoke'] + .05, 'sizzle', -15, dur=.9); c(EV['smoke'] + .55, 'cough', -17, pitch=150); c(EV['smoke'] + .3, 'scream', -21, pitch=330, dur=.6)
# ---- 18: the board
c(62.0, 'whoosh', -15, dur=.8); c(EV['lever'] - .02, 'clank', -11); c(EV['lever'] + .08, 'counter', -15, dur=.62); c(EV['lever'] + .7, 'bell', -15)
for k in range(9): c(EV['flip'] + .17 + .085 * k, 'wood_scrape' if False else 'knock', -11 - (k % 3), n=1, pan=(-.4, .1, -.3, .4, -.5, .5, .2, .45, .0)[k])
# ---- 19: home; the two of them; the sob
c(W(210, .05), 'whoosh', -13, dur=1.1); c(W(215, .2), 'rustle', -19, dur=.9); c(W(217), 'whoosh', -20, dur=.5); c(EV['dogBack'][0] - .3, 'flop', -22)
c(EV['sob'], 'sob', -15, pitch=190, dur=1.0); c(W(227), 'sob', -17, pitch=205, dur=.7); c(E(230, .06), 'sting_win', -17); c(LEN - .78, 'whoosh', -17, dur=.6)
music = {'style': 'score', 'loop': LEN, 'seed': 21, 'gain_db': -15.5, 'chords': ['G', 'C', 'G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'Am', 'C', 'D', 'G', 'C', 'Em', 'Am', 'Em', 'B', 'C', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C', 'D', 'G', 'C', 'G', 'D', 'G'], 'hits': [EV['stop'], EV['land'], EV['lever'] + .7],
         'breaks': [[EV['snort'][0] - .15, EV['snort'][0] + .95, .10], [E(41), W(45), .35], [EV['snort'][1] - .1, EV['cap'] + .5, .2], [EV['snort'][3] - .1, EV['snort'][3] + .8, .2], [EV['brake'] - .1, W(121), .06], [W(131), W(141), .05], [W(160), W(167), .35], [EV['snort'][4] - .2, W(171), .05], [EV['bark'][4] - .15, EV['bolt'] + .9, .08], [W(189), W(193), .25], [EV['bark'][8] - .1, W(216), .12], [EV['dogBack'][0] - .1, W(222), .12], [W(229, -.1), E(230, .1), .2]], 'lead': [26, 31]}
tension = [[0, .6], [W(8), .7], [W(12), .5], [W(22), .45], [W(37), .35], [W(45), .5], [W(50), .5], [W(62), .4], [W(76), .4], [W(90), .6], [W(99), .55], [W(104), .7], [W(109), 1], [W(114), .9], [W(121), .35], [W(131), .3], [W(139), .9], [W(146), .5], [W(160), .6], [W(167), .8], [W(175), .95], [W(180), .6], [W(189), .75], [W(193), .5], [W(204), .6], [W(210), .5], [W(216), .5], [W(223), .4], [W(229), .35], [LEN, .6]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(a, 2), b] for a, b in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
json.dump([{'name': 'the first snort', 'from': EV['snort'][0], 'to': EV['snort'][0] + .5}, {'name': 'the brakes', 'from': EV['brake'] + .1, 'to': EV['brake'] + 1.3}, {'name': 'the one bark', 'from': EV['yap'] - .01, 'to': EV['yap'] + .2}, {'name': 'the snort at night', 'from': EV['snort'][4], 'to': EV['snort'][4] + .5}, {'name': 'the train barks at night', 'from': EV['bark'][5] - .01, 'to': EV['bark'][6] + .22}, {'name': 'the train barks in the evening', 'from': EV['bark'][8] - .01, 'to': EV['bark'][9] + .25}, {'name': 'the old dog answers', 'from': EV['dogBack'][0] - .01, 'to': EV['dogBack'][0] + .25}], open(V + '/hero.json', 'w'), indent=1)
