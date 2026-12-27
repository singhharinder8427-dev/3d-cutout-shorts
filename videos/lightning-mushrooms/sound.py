#!/usr/bin/env python3
"""Writes audio.json: score-style music plus effects, every one on the picture's own time (words.json, sound_data.json).
Heroes (Standing Order 28): the crack and its thunder in the gap after "crack!", the machine's hum that is heard before it is seen, the alarm bell.
Run: node sound_data.mjs, sounds.py, sound.py, then tools/audio/mix.py videos/lightning-mushrooms."""
import json, os, wave
V = os.path.dirname(os.path.abspath(__file__)); _v = wave.open(V + '/vo.wav'); VO = _v.getnframes() / _v.getframerate(); w = json.load(open(V + '/words.json')); w = w['words'] if isinstance(w, dict) else w; D = json.load(open(V + '/sound_data.json')); EV, LEN, END = D['EV'], D['LEN'], D['END']; S = []; X = 'out/sfx/'
W = lambda i, d=0.0: round(w[i]['start'] + d, 3); E = lambda i, d=0.0: round(w[i]['end'] + d, 3)
def c(t, kind, gain, duck=0.6, **k): S.append({'t': round(max(0, t), 3), 'kind': kind, **k, 'gain_db': gain, **({'duck': duck} if duck else {})})
def f(t, name, gain, duck=0.6, dur=None, frm=0, fi=0.005, fo=0.05, pan=0): S.append({'file': f'{X}{name}.wav', 't': round(max(0, t), 3), 'gain_db': gain, 'from': round(frm, 3), **({'dur': round(dur, 3)} if dur else {}), 'fade_in': fi, 'fade_out': fo, **({'duck': duck} if duck else {}), **({'pan': pan} if pan else {})})
# ---- 1: the machine spits; far lightning; the shot; the flame
f(0, 'sparks', -13, dur=3.0, fi=0.001, fo=0.4); f(0, 'hum', -21, dur=3.4, fi=0.01, fo=0.3); f(EV['far0'] + 0.10, 'thunder_far', -10, 0.6); c(0.45, 'whoosh', -21, dur=0.8); c(W(6), 'clicks', -13, n=1); f(EV['bolt1'] - 0.24, 'sparks_fast', -14, dur=0.26)
f(EV['bolt1'], 'crack0', -5, 0.4); f(EV['bolt1'] + 0.12, 'thunder_roll', -18, 0.6, dur=2.4, fo=0.8); c(EV['bolt1'] + 0.3, 'sizzle', -20, dur=1.4); c(W(9, 0.2), 'yell', -24, pitch=260)
for i in range(4): c(W(9, 0.12) + 0.29 * i, 'footsteps', -19, n=1)
c(EV['fan'] - 0.12, 'gasp', -20, pitch=210); c(EV['fan'], 'breath', -14, dur=0.4); c(EV['fan'] + 0.2, 'sizzle', -17, dur=0.7); c(W(20, 0.0), 'chime', -19); c(W(22), 'whoosh', -22, dur=0.7)
# ---- 2-4: rain, thunder, the snore, the log
c(W(24, 0.1), 'rain', -25, 0.55, dur=round(W(62) - W(24), 2)); c(W(24, -0.1), 'whoosh', -20, dur=0.8); c(E(29, 0.03), 'gasp', -23, pitch=190); f(EV['far1'] + 0.12, 'thunder_far', -11, 0.6); c(E(35, 0.02), 'cheer', -21); c(E(38, 0.05), 'chuckle', -22, pitch=180)
c(E(40, 0.05), 'whoosh', -22, dur=0.4); c(E(45, 0.02), 'laugh', -17, pitch=210, n=3); f(W(49), 'snore', -17); f(EV['popB'] - 0.02, 'thunder_far2', -7, 0.6); c(EV['popB'], 'pop', -11); c(EV['popB'] + 0.18, 'gasp', -17, pitch=220)
c(W(46), 'wood_scrape', -20, dur=0.3)
for i in range(6): c(W(46, 0.35) + 0.3 * i, 'footsteps', -21, n=1, pan=0.2)
c(EV['stack'], 'timber', -13); c(EV['stack'] + 0.02, 'thud', -13); c(W(59), 'thud', -17, pitch=170); c(W(59, 0.16), 'thud', -19, pitch=170)
# ---- 5: into the log; a year; the purse and the moth
f(EV['xray'], 'glassy', -16); c(W(66), 'breath', -20, dur=0.9); c(W(68), 'whoosh', -19, dur=0.6); c(W(69), 'wind', -19, 0.5, dur=1.4); c(W(72), 'chime', -22); c(W(74), 'rain', -26, 0.5, dur=0.9); c(W(75), 'birds', -26, 0.4, dur=8)
for t in (W(78, 0.02), W(78, 0.24), W(79, 0.02)): c(t, 'rustle', -15, dur=0.18)
c(EV['moth'], 'pop', -20); c(E(80, 0.02), 'rustle', -16, dur=0.35)
# ---- 6: the clock
c(W(81), 'whoosh', -22, dur=0.5); c(EV['hang'], 'clank', -13); c(EV['hang'] + 0.02, 'bell', -17, pitch=2100)
for i in range(11): c(EV['hang'] + 0.4 + 0.25 * i, 'tick', -19)
c(E(96, 0.0), 'laugh', -18, pitch=210, n=4)
# ---- 7-8: up; the print; the dome; rod and blanket
c(W(97), 'whoosh', -16, dur=1.0); c(W(99), 'wind', -25, 0.5, dur=1.6); c(W(102), 'whoosh', -20, dur=0.5); c(E(104, 0.02), 'chime', -17); c(W(107), 'ratchet', -17, dur=0.6); c(EV['dome'] + 0.06, 'clank', -9); c(EV['dome'] + 0.08, 'thud', -13); f(EV['dome'] + 0.25, 'sparks', -17, dur=1.2, frm=2, fo=0.4); f(EV['dome'] + 0.2, 'hum', -24, dur=2.6, fi=0.3, fo=0.8)
c(EV['rod'], 'wood_scrape', -14, dur=0.2); c(EV['rod'] + 0.03, 'thud', -13, pitch=190); c(EV['fling'], 'whoosh', -13, dur=0.5); c(EV['fling'] + 0.72, 'flop', -13); c(W(123), 'thud', -20, pitch=120); c(W(123, 0.14), 'thud', -21, pitch=120)
# ---- 9: the hum swells before the machine is seen; down; the CRACK in its gap
f(EV['hum'] - 0.6, 'hum_up', -9, 0.45, fi=0.05, fo=0.25, dur=37.9 - EV['hum'] + 0.6); f(EV['hum'] - 0.62, 'hum_mid', -2, 0.85); f(W(126), 'sparks', -20, dur=2.0, frm=4, fi=0.3); c(W(128, 0.02), 'whoosh', -17, dur=0.25); c(W(128, 0.14), 'flop', -17); # the words "and crack" stand alone; the bolt is heard a tenth of a second after it is seen
f(EV['crack'] + 0.09, 'crack_big', -4.5, 0.25, fo=0.2); f(EV['crack'] + 0.14, 'aftermath', -11, 0.6, fo=0.8); c(EV['crack'] + 0.09, 'boom', -11, 0.4); c(EV['crack'] + 0.2, 'scream', -17, pitch=230, dur=0.4)
f(EV['rip'] - 0.1, 'sparks_fast', -14, 0.6, dur=1.0, fo=0.3); c(W(134), 'rock_crack', -14); c(E(136), 'sizzle', -15, dur=1.6)
# ---- 10: nothing
c(W(138), 'drip', -15); c(W(141), 'drip', -14); c(E(142, 0.03), 'squeak', -20)
# ---- 11: again, again, fifty
f(EV['z2'] - 0.14, 'sparks_fast', -14, dur=0.15); f(EV['z2'], 'crack1', -6.5, 0.35); f(EV['z2'] + 0.05, 'thunder_roll', -17, 0.6, dur=0.8, fo=0.4); f(EV['z3'], 'crack2', -6.5, 0.35); f(EV['z3'] + 0.05, 'thunder_roll', -19, 0.6, dur=0.9, frm=0.5, fo=0.4); f(W(148), 'sparks_fast', -17, 0.6, dur=1.0); c(W(148), 'counter', -13, dur=0.44); c(W(148, 0.45), 'bell', -15); f(EV['z50'], 'crack3', -6, 0.35); f(EV['z50'] + 0.05, 'aftermath', -13, 0.6, fo=1.2); f(W(143), 'hum', -26, dur=2.4, fi=0.1, fo=0.4)
# ---- 12: fog; the frog; a yawn
c(W(150), 'wind', -23, 0.5, dur=2.4); c(W(152), 'birds', -26, 0.4, dur=6.5)
for i in range(9): c(W(150, 0.2) + 0.12 * i, 'tick', -20)
c(W(155), 'drip', -16); c(EV['peek'], 'rustle', -15, dur=0.5); c(EV['peek'] + 0.02, 'boing', -21); c(E(163, -0.25), 'bigyawn', -23, pitch=420)
# ---- 13: everything bursts
c(E(168, 0.02), 'wood_scrape', -17, dur=0.25); f(EV['burst'], 'burst', 3, 0.8)
for i in range(4): c(W(176) + 0.2 * i, 'squeak', -19 - i % 2, pan=(-.4, .3, -.1, .5)[i])
c(E(175, 0.0), 'cheer', -15); c(W(178), 'cheer', -17); c(E(179, 0.02), 'laugh', -17, pitch=240, n=4)
# ---- 14: the rows
c(E(179, 0.1), 'whoosh', -13, dur=1.1); c(W(183), 'birds', -27, 0.4, dur=10); f(W(188, 0.05), 'row8', -9, 0.6); c(E(191, 0.05), 'gasp', -20, pitch=230); c(W(196), 'whoosh', -16, dur=0.6); f(EV['fifty'], 'row15', -7, 0.6); c(E(201, 0.02), 'cheer', -16)
# ---- 15: shrugs; the bell in the stump house
c(W(203), 'boing', -23); c(W(204), 'boing', -24); c(W(205), 'boing', -23); c(E(206, 0.0), 'whoosh', -19, dur=0.6); f(EV['ring'], 'alarm', -7, 0.85, dur=1.4, fo=0.1)
for i, t in enumerate((0.0, 0.03, 0.09)): c(EV['snooze'] + t, 'clicks', -11, n=1, pan=(.5, -.4, .3)[i])
c(EV['snooze'] + 0.3, 'flop', -17); c(E(221, 0.03), 'whoosh', -15, dur=0.7)
# ---- 16: muffled bell; digging; the slide sets it free; thunder
f(EV['ring2'], 'alarm_muffled', -9.5, 0.85, dur=EV['slide'] - EV['ring2'] + 0.1, fo=0.1); c(EV['ring2'] + 0.14, 'gasp', -16, pitch=220)
for i in range(4): c(W(227, 0.2) + 0.24 * i, 'rustle', -14, dur=0.2); c(W(227, 0.72) + 0.24 * i, 'pop', -19)
f(EV['slide'], 'tumble', -2, 0.7); c(EV['slide'] + 0.1, 'scream', -19, pitch=230, dur=0.4); f(EV['slide'] + 0.2, 'alarm', -17, 0.74, dur=END + 0.7 - EV['slide'] - 0.2, fo=0.15); c(E(233, 0.02), 'pop', -13); c(E(238, 0.03), 'chuckle', -16, pitch=180)
f(EV['storm'] + 0.02, 'thunder_roll', -5, 0.4, dur=1.4, fo=0.35); c(END + 0.5, 'cheer', -17); c(END + 0.75, 'whoosh', -15, dur=0.7); f(END + 0.55, 'hum_up', -15, 0.4, dur=LEN - END - 0.55, frm=1.6, fo=0.02); f(LEN - 0.7, 'sparks', -13, 0.4, dur=0.7, frm=5, fi=0.3, fo=0.005)
# under the voice everything steps back a little more; the hero moments keep their level (they sit in the gaps)
HERO = [(EV['crack'] - 0.35, EV['crack'] + 0.5), (EV['bolt1'] - 0.05, EV['bolt1'] + 0.2), (EV['z2'] - 0.05, EV['z2'] + 0.2), (EV['z3'] - 0.05, EV['z3'] + 0.2), (EV['z50'] - 0.05, EV['z50'] + 0.4), (EV['ring'] - 0.02, EV['ring'] + 0.02), (EV['ring2'] - 0.02, EV['ring2'] + 0.02), (END, LEN)]
for q in S:
    if not any(a <= q['t'] <= b for a, b in HERO): q['gain_db'] = round(q['gain_db'] - 6, 1)
    q['duck'] = round(q.get('duck', 0.6) * (0.72 if q['t'] < END else 1), 2)
# ---- the band: curious and tip-toed, big for the storm, silent before the crack and under "nothing"
music = {'style': 'score', 'loop': LEN, 'seed': 33, 'gain_db': -21, 'chords': ['Am', 'F', 'Dm', 'E', 'Am', 'C', 'G', 'Am', 'F', 'C', 'Dm', 'Am', 'F', 'G', 'Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'Am', 'C', 'F', 'G', 'C', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'], 'hits': [round(EV['bolt1'], 2), round(EV['crack'] + 0.09, 2), round(EV['burst'], 2), round(EV['slide'], 2)], 'lead': [21, 25],
         'breaks': [[W(49), E(52) + 0.2, 0.15], [W(79), E(80) + 0.15, 0.2], [W(128), EV['crack'] + 0.9, 0.04], [W(137), W(143), 0.06], [EV['z50'] - 0.05, EV['z50'] + 0.8, 0.1], [W(160), W(164), 0.2], [EV['ring2'], EV['ring2'] + 0.5, 0.15], [END, LEN - 0.3, 0.12]]}
tension = [[0, 0.8], [W(7), 0.95], [W(12), 0.6], [W(20), 0.5], [W(24), 0.4], [W(31), 0.65], [W(41), 0.4], [W(53), 0.4], [W(60), 0.35], [W(69), 0.5], [W(78), 0.3], [W(81), 0.45], [W(97), 0.6], [W(105), 0.65], [W(110), 0.75], [W(111), 0.55], [W(120), 0.45], [W(124), 0.7], [W(128), 0.9], [EV['crack'], 1.0], [W(133), 0.8], [W(137), 0.2], [W(143), 0.8], [W(149), 1.0], [W(150), 0.35], [W(158), 0.25], [W(164), 0.5], [EV['burst'], 0.9], [E(179), 0.85], [W(184), 0.5], [W(188), 0.65], [W(197), 0.7], [W(200), 0.9], [W(202), 0.45], [EV['ring'], 0.7], [W(221), 0.5], [W(222), 0.45], [EV['ring2'], 0.7], [EV['slide'], 0.95], [W(236), 0.6], [END, 0.6], [LEN, 0.8]]
json.dump({'tail': round(LEN - VO, 3), 'lufs': -14, 'limit': 0.80, 'voice_margin': 13, 'max_density': 170, 'music': music, 'tension': [[round(t, 2), v] for t, v in tension], 'sfx': S}, open(V + '/audio.json', 'w'), indent=1); print(len(S), 'effects')
