#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Hero (Standing Order 28): the howl, heard first under "wolf", loudest 43.8 to 44.9 in the free second after "howls!"; its wind; two gunshots; the roar at 56.25.
Run sound_data.mjs, sounds.py, sound.py, then tools/audio/mix.py videos/robot-wolf."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV = D['EV']; LEN = D['LEN']; END = D['END']; S = []
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.72, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain - 1.5, **({'duck': duck} if duck else {})})
def f(name, gain, duck, pan=0): S.append({'file': f'out/sfx/{name}.wav', 't': 0, 'gain_db': gain, 'fade_in': 0.004, 'fade_out': 0.02, 'duck': duck, **({'pan': pan} if pan else {})})
f('howl', -10.5, 0.45); f('shots', -9.5, 0.62); f('wind', -17.5, 0.5); f('roar', -11.0, 0.4); f('growl', -14.5, 0.6); f('howl2', -14.5, 0.6); f('servo', -19.5, 0.7); f('hum', -27.5, 0.7); f('run', -14.0, 0.65)
# ---- air: birds by day, crickets at night
c(0, 'birds', -29, 0.4, dur=17.5); c(17.6, 'birds', -29, 0.4, dur=10.5); c(28.6, 'crickets', -25, 0.4, dur=14.6); c(45.3, 'crickets', -29, 0.4, dur=11.0); c(56.9, 'birds', -27, 0.4, dur=9.0); c(66, 'birds', -32, 0.4, dur=5.5); c(71.6, 'birds', -28, 0.4, dur=4.6)
# ---- 1: the steel wolf
for t in (0.02, 0.36, 0.74, 1.12, 1.5, 1.9, 2.3, 2.7): c(t, 'ratchet', -18, dur=0.28)
c(0.0, 'sizzle', -19, dur=1.4); c(1.5, 'sizzle', -21, dur=1.3); c(0.36, 'clank', -13); c(0.66, 'clank', -14); c(EV['eyes'], 'clicks', -14, n=3); c(W(9, 0.02), 'gasp', -19, pitch=300); c(EV['jaw'], 'creak', -12, dur=0.35); c(EV['jaw'] + 0.1, 'clang', -15); c(EV['jaw'] + 0.06, 'scream', -19, pitch=230, dur=0.45); c(W(17), 'whoosh', -19, dur=0.9); c(W(18, 0.2), 'clank', -17); c(W(20), 'rustle', -22, dur=0.9)
# ---- 2: coat, switch, ladder
c(W(24), 'rustle', -12, dur=0.9); c(W(27), 'rustle', -13, dur=0.9); c(E(30, -0.12), 'flop', -11)
for k in range(5): c(8.35 + 0.27 * k, 'footsteps', -23, dur=0.2, n=1)
c(EV['sw'] - 0.02, 'slam', -10); c(EV['sw'] + 0.02, 'clank', -12); c(W(33, 0.12), 'scream', -13, pitch=230, dur=0.55); c(W(33, 0.2), 'scream', -15, pitch=330, dur=0.5)
for k in range(8): c(10.68 + 0.12 * k, 'footsteps', -16, dur=0.15, n=1)
for k in range(8): c(11.22 + 0.16 * k, 'knock', -16 - (k % 2), n=1)
c(E(40, 0.0), 'whoosh', -16, dur=0.5)
# ---- 3-4: teeth, laughter; the comb
c(E(46, 0.02), 'laugh', -14, pitch=165, n=4); c(E(50, 0.0), 'laugh', -14, pitch=165, n=4)
for k in range(3): c(W(47, 0.1) + 0.39 * k, 'slam', -18)
c(15.85, 'whoosh', -18, dur=0.5)
for k in range(3): c(16.5 + 0.57 * k, 'sweep_broom', -15, dur=0.34)
c(W(57, 0.1), 'spit' if False else 'pop', -20)
# ---- 5: photographs; the melon; the tag
c(17.55, 'whoosh', -18, dur=0.6); c(W(60), 'clicks', -13, n=1); c(W(62), 'clicks', -13, n=1); c(W(63, 0.1), 'snort', -19); c(W(69), 'whoosh', -20, dur=0.6); c(W(72), 'squelch', -18, dur=0.4); c(W(74), 'rip', -14, dur=0.18); c(W(74, 0.1), 'paper', -15); c(W(75), 'whoosh', -17, dur=0.7)
# ---- 6-7: a bow for a bow; the leash
c(22.7, 'whoosh', -16, dur=0.6); c(W(81), 'creak', -15, dur=0.7); c(W(81, 0.15), 'rustle', -17, dur=0.6); c(W(83), 'chuckle', -19, pitch=230)
for k in range(8): c(24.95 + 0.17 * k, 'footsteps', -18, dur=0.15, n=1)
c(W(90), 'whoosh', -20, dur=0.35); c(E(91, 0.02), 'tinkle', -15, dur=0.4)
for k in range(5): c(W(94) + 0.085 * k, 'knock', -19, n=1)
c(E(95, 0.02), 'laugh', -16, pitch=165, n=3)
# ---- 8-10: the night visitors
c(28.35, 'downer', -19, dur=1.0); c(W(99), 'rustle', -15, dur=0.7); c(EV['roll'], 'earth', -11, dur=0.9); c(W(101), 'snort', -15); c(W(102, 0.1), 'rumble', -18, dur=0.8)
for k in range(9): c(31.05 + 0.13 * k, 'footsteps', -17, dur=0.15, n=1)
c(W(109), 'snuffs', -11); c(W(111), 'snuffs', -9); c(W(111, 0.25), 'creak', -15, dur=0.5); c(EV['eat'] - 0.02, 'flop', -12); c(W(115), 'chew', -10, dur=1.1); c(W(117), 'chew', -11, dur=0.7); c(W(118), 'whoosh', -18, dur=0.7)
for k in range(5): c(W(121) + 0.26 * k, 'squelch', -12 - (k % 2) * 2, dur=0.3, pan=(-0.4, 0.3, 0, 0.5, -0.2)[k])
c(W(121), 'chew', -12, dur=1.8); c(W(122), 'gasp', -13, pitch=170); c(W(122, 0.12), 'pail', -19)
# ---- 11-12: too close
c(36.15, 'whoosh', -15, dur=0.9)
for t in (W(131), W(131, 0.3), W(133)): c(t, 'footsteps', -19, dur=0.2, n=1)
c(W(133, 0.25), 'rock_crack', -17); c(EV['eye2'], 'clicks', -14, n=2); c(W(138), 'clank', -13); c(W(138, 0.05), 'gasp', -17, pitch=380); c(W(138), 'riser', -18, dur=2.6)
for k in range(3): c(EV['flash'] + 0.345 * k, 'clicks', -15, n=1)
# ---- 13: stampede
c(W(150, 0.1), 'bray', -21, n=1); c(D['over'][0] - 0.25, 'whoosh', -12, dur=0.6); c(D['over'][1] - 0.25, 'whoosh', -12, dur=0.6); c(D['over'][0] + 0.3, 'thud', -14); c(D['over'][1] + 0.3, 'thud', -14); c(46.3, 'snort', -14); c(EV['crash'] + 0.15, 'thud', -5); c(EV['crash'] + 0.15, 'impact', -8); c(EV['crash'] + 0.16, 'squelch', -10, dur=0.4); c(EV['crash'] + 0.3, 'yell', -18, pitch=320); c(EV['crash'] + 0.42, 'rocks', -19, dur=0.5)
c(W(161), 'scream', -14, pitch=185, dur=0.8); c(49.08, 'creak', -11, dur=0.6); c(49.08, 'flop', -11); c(49.1, 'rustle', -13, dur=0.7); c(E(166, -0.1), 'howl', -15, pitch=230); c(50.25, 'whoosh', -15, dur=0.6)
# ---- 14: fifty sounds
c(W(171, 0.02), 'counter', -15, dur=round(W(172, 0.12) - W(171), 2)); c(W(173, 0.1), 'chime', -17); c(EV['gun'] + 0.2, 'yell', -19, pitch=340); c(EV['voice'] + 0.02, 'shout', -9, pitch=210); c(EV['voice'] + 0.34, 'shout', -11, pitch=190); c(EV['voice'] + 0.3, 'squeak', -17); c(EV['voice'] + 0.55, 'squeak', -18)
# ---- 15: the jump scare
c(53.85, 'whoosh', -20, dur=0.6)
for k in range(9): c(53.5 + 0.205 * k, 'squeak' if k % 3 == 2 else 'footsteps', -23, dur=0.15, **({} if k % 3 == 2 else {'n': 1}))
c(W(185), 'knock', -10, n=3); c(W(186, 0.15), 'chuckle', -18, pitch=230); c(EV['boo'] - 0.01, 'impact', -11); c(EV['boo'] + 0.08, 'scream', -11, pitch=200, dur=0.7); c(EV['boo'] + 0.1, 'boing', -17)
# ---- 16: stone, then steel
c(56.95, 'whoosh', -16, dur=0.9); c(57.7, 'chime', -17); c(W(198), 'bell', -19); c(W(199, 0.12), 'breath' if False else 'whoosh', -24, dur=0.5); c(W(204), 'whoosh', -19, dur=0.6)
# a stroke lands when ham() in scene.js is at the bottom: 2.1 a second, hers and his in turn
for i, last in ((0, W(212)), (1, 63.3)):
    for n in range(120, 134):
        t = (n + 0.80 - 0.5 * i) / 2.1
        if 60.4 < t < last: c(t, 'clang' if i else 'clank', -16 - 3 * i, pan=(-0.25, 0.2)[i])
c(W(212, 0.34), 'clank', -21, pan=-0.1)      # her hammer drops on the sledge
c(W(212), 'clicks', -13, n=2); c(W(212, 0.06), 'cheer', -18); c(63.0, 'whoosh', -16, dur=0.6)
# ---- 17: give it back
c(W(214), 'laugh', -14, pitch=300, n=4, pan=-0.3); c(W(214, 0.06), 'laugh', -15, pitch=170, n=4, pan=0.1); c(EV['tried'] - 0.22, 'gasp', -14, pitch=280); c(W(218, 0.1), 'chime', -18)
for k in range(5): c(W(221) + 0.21 * k, 'squeak', -16 - (k % 2) * 2)
c(W(222), 'yell', -18, pitch=190); c(W(223), 'creak', -16, dur=0.5); c(W(221), 'wood_scrape', -18, dur=0.9)
# ---- 18: news and paper
c(66.3, 'whoosh', -16, dur=0.9); c(W(226), 'beep', -20, n=3, gap=0.12); c(EV['bear'], 'clicks', -15, n=1); c(W(230, 0.2), 'snort', -18)
for k in range(5): c(W(232) + 0.40 * k, 'paper', -13 - (k % 2) * 2, pan=-0.2 + 0.08 * k)
c(W(234), 'sweep_broom', -17, dur=1.6); c(W(237, 0.3), 'bell', -13); c(W(240), 'cheer', -17); c(W(240, 0.02), 'slam', -17)
for n in (3, 5): c(65 + 0.95 * n + 0.1, 'paper', -19, pan=-0.35)      # the next order comes out of the slot
# ---- 19: who holds the leash
c(71.55, 'whoosh', -14, dur=1.1)
for k in range(3): c(72.7 + 0.57 * k, 'sweep_broom', -18, dur=0.34)
c(W(251), 'creak', -14, dur=0.7); c(W(252), 'rustle', -17, dur=0.6); c(E(254, 0.02), 'tinkle', -15, dur=0.4); c(END + 0.1, 'chime', -17); c(END + 0.42, 'whoosh', -15, dur=0.8)
# ---- the band: cheeky and plucky by day, thin and low at night, silent for the howl
music = {'style': 'score', 'loop': LEN, 'seed': 51, 'gain_db': -15.0, 'chords': ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C', 'G', 'C', 'Am', 'Dm', 'Am', 'E', 'Am', 'E', 'Am', 'F', 'Dm', 'E', 'Am', 'E', 'F', 'C', 'G', 'C', 'F', 'G', 'C', 'G'], 'hits': [round(EV['sw'], 2), round(EV['crash'] + 0.15, 2), round(EV['own'], 2)],
         'breaks': [[EV['sw'] - 0.1, W(37), 0.2], [E(46), W(52), 0.35], [W(55) - 0.1, E(57), 0.3], [W(74), E(75) + 0.1, 0.25], [W(92), E(95) + 0.1, 0.2], [W(111), W(118), 0.3], [W(133), EV['howl'] - 0.3, 0.22], [EV['howl'] - 0.3, 45.1, 0.0], [EV['crash'] + 0.1, 47.9, 0.3], [EV['gun'] - 0.1, E(178) + 0.1, 0.15], [53.7, EV['boo'] - 0.05, 0.12], [EV['boo'] - 0.05, 57.0, 0.0], [W(199), W(204), 0.35], [EV['tried'] - 0.4, W(218) + 0.1, 0.15], [W(252) - 0.1, END + 0.35, 0.3]]}
tension = [[0, .7], [EV['eyes'], .85], [W(16), .55], [EV['sw'], .95], [W(41), .4], [W(52), .25], [W(58), .5], [W(73), .6], [W(76), .3], [W(84), .35], [W(96), .55], [W(103), .6], [W(114), .5], [W(118), .6], [W(124), .7], [W(133), .85], [W(138), 1], [W(150), 1], [W(155), .95], [W(166), .7], [W(171), .6], [W(179), .35], [EV['boo'], .9], [W(193), .3], [W(203), .35], [W(207), .55], [W(214), .6], [W(221), .65], [W(225), .55], [W(237), .85], [W(241), .5], [W(252), .4], [LEN, .7]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 190, 'music': music, 'tension': [[round(a, 2), b] for a, b in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
