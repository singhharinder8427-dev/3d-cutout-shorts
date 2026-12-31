#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the four-engined bomber (overhead in beat 1, coming down between the fires in beat 13) and the burners' roar after "shoot up".
Run: node sound_data.mjs, sounds.py <recordings>, sound.py, then tools/audio/mix.py videos/runway-fire."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV, LEN, END = D['EV'], D['LEN'], D['END']; S = []; X = 'out/sfx/'
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6, dur=None, frm=0, fi=0.005, fo=0.05, pan=0): S.append({'file': f'{X}{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': round(frm, 3), **({'dur': round(dur, 3)} if dur else {}), 'fade_in': fi, 'fade_out': fo, **({'duck': duck} if duck else {}), **({'pan': pan} if pan else {})})
def steps(t, n, gap, gain=-19, pan=0): [c(t + gap * i, 'footsteps', gain, n=1, pan=pan) for i in range(n)]
# ---- 1: the torch, the flame runs along the pipe, the bomber over the lens
f(0, 'fire', -9, 0.5, dur=7.8, fi=0.002, fo=0.8); f(EV['torch'], 'whoomp', -9, 0.4, fi=0.001)
for i in range(7): f(EV['torch'] + 0.45 + 0.4 * i, 'whoomp_s', -15 - 0.6 * i, 0.5, pan=(-.4, .1, .3)[i % 3])
f(EV['over'] + 0.12 - 1.7, 'over', -3, 0.93, fi=0.2, fo=0.5); f(4.9, 'wind', -12, 0.5, dur=2.4, fo=0.5); c(W(16), 'whoosh', -19, dur=0.5); c(W(17, 0.2), 'whoosh', -20, dur=0.5)
# ---- 2-3: the wheel, the chief, one small bucket
c(W(22), 'squeak', -19); c(W(22, 0.2), 'squeak', -20); f(7.6, 'fire', -17, 0.6, dur=7.4, frm=0.2, fi=0.5, fo=0.5); steps(W(26), 8, 0.27); c(W(30), 'clank', -21); c(EV['splash'] - 0.15, 'whoosh', -17, dur=0.3); c(EV['splash'] + 0.04, 'splash', -12); f(EV['splash'] + 0.1, 'sizzle_w', -7, 0.5); f(EV['splash'] + 0.12, 'steam', -14, 0.5); c(E(37, 0.02), 'gasp', -22, pitch=190); f(EV['relight'], 'whoomp_s', -11, 0.5); c(E(42, 0.01), 'chuckle', -19, pitch=210)
# ---- 4: the next day, the wrench
c(W(43), 'whoosh', -21, dur=0.6); c(W(43), 'birds', -27, 0.4, dur=1.8); c(EV['bolt'] - 0.2, 'clank', -15); c(EV['bolt'], 'ratchet', -14, dur=0.35); c(W(48), 'ratchet', -14, dur=0.35); c(E(48, 0.0), 'clank', -13)
# ---- 5: over the airfield, fog, parachutes
c(W(49), 'whoosh', -18, dur=0.8); f(W(49), 'engines_near', -13, 0.55, dur=3.4, fi=0.7, fo=1.0); f(W(56), 'engines_far', -15, 0.55, dur=4.3, frm=3, fi=0.6, fo=0.8); c(EV['fog0'], 'wind', -21, 0.5, dur=2.4)
for i in range(3): c(EV['jump'] - 0.05 + 0.17 * i, 'flop', -14, pan=(-.3, .2, .4)[i])
c(EV['jump'] + 0.1, 'wind', -20, 0.5, dur=0.6)
# ---- 6: the bucket by the pipes
c(EV['park'], 'clank', -13); c(EV['park'] + 0.01, 'thud', -16); c(W(74, 0.02), 'clank', -20); c(W(77, 0.1), 'drip', -20); c(E(80, 0.0), 'laugh', -18, pitch=200, n=3)
# ---- 7: the searchlight
c(W(83), 'creak', -17, dur=0.5); c(W(85), 'squeak', -20); c(EV['beam'], 'clank', -10); f(EV['beam'], 'whoomp_s', -15, 0.4); c(EV['beam'] + 0.05, 'hum', -23, dur=2.8); c(EV['bounce'], 'whoosh', -16, dur=0.4); c(E(94, 0.0), 'gasp', -20, pitch=170); steps(W(95), 3, 0.2); c(EV['stumble'], 'creak', -15, dur=0.4); c(EV['stumble'] + 0.12, 'clank', -14)
# ---- 8: up into the moonlight, four bombers, the needle
c(E(97, 0.02), 'whoosh', -14, dur=0.7); f(E(97), 'engines_near', -1, 0.86, dur=5.6, fi=0.25, fo=0.7); f(31.0, 'engines_far', -13, 0.7, dur=4.9, frm=2, fi=0.5, fo=0.5)
for i in range(3): c(W(112) + 0.11 * i, 'tick', -14)
c(EV['lamp'], 'beep', -17, n=2, gap=0.22); c(E(113, -0.15), 'whoosh', -15, dur=0.5)
# ---- 9: torch, jeep, both pipes; smoke
c(EV['grab'], 'clank', -16); c(EV['grab'] + 0.1, 'whoosh', -18, dur=0.35); f(W(116), 'fire', -14, 0.55, dur=4.0, frm=3, fi=0.1, fo=0.4); f(W(114), 'jeep_idle', -19, 0.6, dur=1.8, fi=0.2, fo=0.2); c(EV['hop'] + 0.15, 'thud', -15); c(EV['hop'] + 0.2, 'creak', -20, dur=0.25); f(EV['hop'] + 0.1, 'jeep', -8, 0.6, fo=0.5); f(EV['light1'], 'whoomp', -13, 0.5, pan=-.4); f(EV['light2'], 'whoomp', -11, 0.5, pan=.4)
c(EV['light2'] + 0.35, 'downer', -19, dur=0.8); f(EV['smoke'], 'steam', -10, 0.6, fo=0.6); f(EV['smoke'] + 0.8, 'steam', -14, 0.6, frm=0.2, fo=0.6); c(E(131, 0.02), 'cough', -18, pitch=200); c(W(134), 'cough', -20, pitch=170); c(E(136, 0.02), 'cough', -18, pitch=230); f(W(132), 'engines_far', -15, 0.6, dur=4.0, frm=1, fi=0.8, fo=0.8)
# ---- 11: bucket up, her hand
c(EV['lift'], 'clank', -15); c(W(140), 'creak', -20, dur=0.3); c(EV['arm'], 'flop', -13); c(EV['arm'] + 0.05, 'gasp', -20, pitch=170); c(E(147, 0.01), 'drip', -16)
# ---- 12: the burners: ticking hot iron, hiss, ROAR
for i in range(6): c(EV['glowp'] - 0.15 + 0.21 * i, 'tick', -15)
f(49.95 - 3.05, 'hiss_up', -13, 0.7, fi=0.2, fo=0.05); f(EV['up'] + 0.25, 'fire', -9, 0.55, dur=2.4, frm=1, fi=0.6, fo=0.6)
for i, t in enumerate((W(155), W(156), W(157), W(157, 0.2))): f(t, 'whoomp', -18 + i, 0.75, pan=(-.4, .4, -.3, .3)[i])
f(E(158, -0.03), 'roar', -9.5, 0.92, dur=5.0, fi=0.002, fo=1.5); c(E(158, 0.0), 'boom', -11, 0.4); f(52.5, 'fire', -11, 0.6, dur=7.5, frm=0.3, fi=1.0, fo=1.5)
# ---- 13: down between the flames
f(EV['touch'] - 3.4, 'land', -6.5, 0.93, fi=0.3, fo=1.2, dur=6.6); f(EV['touch'] + 0.5, 'wind', -11, 0.5, dur=2.2, fo=0.6); c(EV['touch'] + 0.75, 'cheer', -20, dur=0.6)
# ---- 14: three more; the fourth chalk line; the tank
for i, k in enumerate(('touch2', 'touch3', 'touch4')): f(EV[k] - 0.7, 'land', -10 - i, 0.65, frm=2.7, dur=2.4, fi=0.25, fo=1.0, pan=(-.2, .2, 0)[i])
c(E(182, -0.05), 'cheer', -17); f(EV['tally'], 'chalk', -4, 0.4); c(W(183), 'whoosh', -20, dur=0.5); c(EV['drain'], 'glug', -13, dur=1.6); c(W(189), 'glug', -15, dur=0.7); c(E(191, 0.02), 'steelgroan', -23, dur=0.5)
# ---- 15: tiny drops, gone
c(W(192), 'whoosh', -22, dur=0.5); c(W(195), 'tinkle', -21); c(W(197), 'drip', -17); c(W(198), 'drip', -17); f(W(200), 'steam', -19, 0.6, dur=1.2, fi=0.3)
for i in range(6): c(EV['vanish'] - 0.05 + 0.075 * i, 'pop', -20 - i % 2, pan=(-.5, .3, -.1, .5, -.3, .1)[i])
# ---- 16: morning; she cannot wait
c(W(205), 'whoosh', -18, dur=0.7); c(W(207), 'birds', -21, 0.4, dur=3.2); c(W(208), 'chime', -21)
for i in range(4): c(E(213, 0.0) + 0.25 * i, 'tick', -16)
steps(EV['go'], 5, 0.2)
# ---- 17: fire engines, the gate, the dragon, back to the torch
f(W(220), 'trucks', -4.5, 0.75, fo=0.6); f(W(220, 0.1), 'bells', -3, 0.75, dur=2.9, fo=0.5); c(E(219, 0.02), 'whoosh', -17, dur=0.5); c(EV['block'], 'thud', -13); c(EV['block'] + 0.05, 'wood_scrape', -17, dur=0.25); f(71.4, 'fire', -17, 0.6, dur=3.8, frm=2, fi=0.5, fo=0.4); c(E(236, 0.02), 'clank', -14); c(E(236, 0.12), 'splash', -23); c(E(240, 0.0), 'laugh', -16, pitch=210, n=3)
c(END + 0.2, 'whoosh', -14, dur=0.7); f(END + 0.2, 'fire', -9, 0.4, dur=LEN - END - 0.2, frm=6.8, fi=0.3, fo=0.003)
# under the voice everything steps back a little more; the hero moments keep their level (they sit in the gaps)
HERO = [(0, 0.2), (3.0, 3.2), (30.5, 31.1), (EV['light1'], EV['light2']), (46.8, 47.0), (48.7, 51.0), (EV['touch'] - 3.5, EV['touch'] - 3.3), (69.2, 69.4), (END, LEN)]
for q in S:
    if not any(a - 0.01 <= q['t'] <= b for a, b in HERO): q['gain_db'] = round(q['gain_db'] - 6, 1)
    q['duck'] = round(q.get('duck', 0.6) * (0.72 if q['t'] < END and q.get('duck', 0.6) < 0.7 else 1), 2)
# ---- the band: a cheeky march, hushed in the smoke, wide open when the bomber lands
music = {'style': 'score', 'loop': LEN, 'seed': 41, 'gain_db': -21, 'chords': ['Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'A', 'Dm', 'F', 'C', 'Bb', 'F', 'Dm', 'Gm', 'Dm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'Bb', 'C', 'F', 'C', 'Dm', 'Bb', 'F', 'C', 'F', 'Bb', 'C', 'A'], 'hits': [round(EV['torch'], 2), round(EV['splash'], 2), round(E(158), 2), round(EV['touch'], 2)], 'lead': [21, 24],
         'breaks': [[W(12, 0.3), E(13) + 0.35, 0.3], [EV['splash'] - 0.05, W(35), 0.15], [E(80) - 0.1, E(80) + 0.4, 0.2], [EV['smoke'], W(137), 0.15], [W(147), W(152), 0.08], [W(158), W(160), 0.12], [W(169), W(172), 0.25], [W(214), E(219), 0.25], [END, LEN - 0.3, 0.12]]}
tension = [[0, 0.85], [W(8), 0.9], [W(13), 0.7], [W(18), 0.5], [W(25), 0.6], [W(33), 0.5], [W(43), 0.4], [W(49), 0.45], [W(59), 0.65], [W(68), 0.7], [W(70), 0.35], [W(81), 0.6], [W(93), 0.5], [W(98), 0.6], [W(113), 0.8], [W(114), 0.85], [W(126), 0.95], [W(129), 0.4], [W(136), 0.3], [W(139), 0.7], [W(147), 0.5], [W(152), 0.8], [E(158), 1.0], [W(161), 0.8], [W(170), 1.0], [W(173), 0.8], [W(183), 0.65], [W(192), 0.35], [W(205), 0.45], [W(214), 0.5], [W(220), 0.8], [W(228), 0.85], [W(237), 0.55], [END, 0.6], [LEN, 0.85]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
