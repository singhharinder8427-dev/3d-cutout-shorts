#!/usr/bin/env python3
"""Sound of chapter 4 (97.5 s): out/sound.wav, out/mix.wav, captions.ass. Times = chapter seconds, the ones of scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{os.path.dirname(D)}/house', D]
from snd import *; import plan; start(97.5)
eggc, bone, squel, flyb, keyd, keyd2, slosh, buck, mop, drip, cabc, cabo, corkp, news, cups, canvas, splat = (raw(q) for q in (250133, 395423, 148972, 395593, 232918, 261465, 386427, 388014, 138073, 389656, 427297, 427296, 347353, 332112, 406716, 348024, 361030))
birds = lambda t, db, p: put('birds', room(chirp2, .8, .35), t, db, p)
rainb = lambda a, b, db, f=6000, pts=None: put('rain', shape(loop(lp(cut(rain, 2, 17), f), b - a, 1), pts or [(0, 1), (b - a, 1)]), a, db, -.3)
air = lambda a, b, db, pts, pan=0, k=.9, f=2600: put('air, moving', shape(fl(speed(wind[:int(2.4 * SR)], k), 250, f)[:int((b - a) * SR)], pts), a, db, pan)
def break_(t, db, pan=0, k=1): put('shell', room(speed(cut(eggc, 1.02, 1.5, .002, .12), k), .35, .2), t - .03, db, pan); put('shell', room(speed(bone, 1.1 * k), .3, .18), t, db - 5, pan); put('wet', room(speed(cut(squel, 0, .5, .002, .12), 1.1 * k), .3, .15), t + .01, db - 1, pan); put('wet', lp(cut(splat, 0, .3, .002, .1), 1500), t, db - 7, pan)
slow = lambda x, k, f=1800: lp(speed(x, k), f)
# 1 thunder, and a man out of the rain
put('thunder', shape(cut(thunder, 4.4, 9.5, .003, 1.5), [(0, 1), (.45, .85), (.7, .42), (3.2, .4), (5, .4)]), 0, -5, -.1); rainb(0, 5.8, -14, 9000, [(0, .7), (.3, 1), (3.2, 1), (5.0, .5), (5.8, .4)]); put('rain on the step', shape(loop(canvas, 5.6, .5), [(0, 1), (2.6, .8), (4.6, .1), (5.6, 0)]), 0, -21, -.5)
for t, k in ((.42, 1), (.78, 3), (1.22, 0), (1.62, 2)): put('wet boots', room(add(norm(lp(step[k], 1600)), norm(lp(speed(thud, 1.5), 500)) * .5, norm(cut(squel, 0, .3, .002, .1)) * .22), .35, .25), t - .04, -8, -.2)
put('umbrella shaken', speed(cut(flap2, 3.8, 4.5, .002, .1), .8), 1.75, -13, .2); put('umbrella on its peg', room(add(norm(lp(hitw, 2400)), norm(tick[1]) * .5), .5, .3), 2.58, -12, .2)
for i, t in enumerate((2.95, 3.5, 3.95, 4.45, 4.95, 5.3)): put('drops on the tiles', room(cut(drip, .3 + i * 1.25, .55 + i * 1.25, .002, .08), .5, .35), t, -17 - i, .15)
ticks(3.3, 5.5, -22, pan=.5)
# 2 chalk, paper
rainb(5.6, 14, -23, 2600); ticks(6.1, 9.5, -27, pan=.3)
for t in (6.1, 6.5, 6.9, 7.35, 7.95): put('chalk on the slate', room(speed(cut(chalk, 3.0, 3.3, .01, .05), 1.3), .25, .15), t, -18, .35)
put('sheets of paper', room(cut(paper, 3.6, 4.5), .3, .15), 7.45, -17, -.4); put('sleeve', cut(rustle, 4.5, 5.2, .03, .3), 6.5, -23, -.2)
# 3 it leans; it goes
cutoff(9.6, .03); rainb(9.6, 14, -24, 1400); drone(9.6, 14.1, [(9.6, .2), (10.3, .45), (11.1, .8), (13.9, 1), (14.1, .6)], -11); put('liquid leans', room(speed(cut(slosh, .35, 1.2, .02, .3), .8), .6, .3), 9.75, -9, .2); put('glass on wood', shape(room(fl(speed(cut(broll, .5, 1.0), .7), 300, 7000), .6, .3), [(0, .2), (.3, 1), (.8, 0)]), 10.38, -9, .2); put('bottles touch', room(cut(clink, 0, .8, .001, .3), .8, .35), 10.95, -9, .25)
air(11.1, 14.05, -7, [(0, 0), (.6, .5), (2.6, 1), (2.9, 1)], 0, .8); put('liquid flies', room(cut(slosh, 1.9, 4.2, .05, .3), .4, .2), 11.5, -12); strings(11.6, 2.5, [(0, 0), (1.6, .5), (2.45, 1), (2.5, .9)], -17); breath(10.9, -16, .55, .4)
# 4 her face
rainb(14, 18.4, -24, 2600); air(14.45, 16.9, -9, [(0, 0), (.3, 1), (1.3, .6), (2.4, .2)], .5, .9); put('she breathes in', speed(cut(gaspw2, .35, 1.1, .02, .2), 1.0), 15.16, -11); drone(14.0, 18.4, [(14, .4), (15, .5), (17.3, 1), (18.35, 1), (18.4, 0)], -12); strings(14.6, 3.8, [(0, .1), (2.6, .8), (3.75, 1), (3.8, 0)], -13)
for k, t in enumerate((15.6, 16.15, 16.6, 17.0, 17.3)): put('heart', beat(), t, -12 + k)
put('she screams', room(cut(scream, .2, 1.3, .01, .15), .5, .2), 17.55, -5); cutoff(18.4, .03)
# 5 slow. Everyone waits for the crash
put('the scream, slowed', shape(slow(room(cut(scream, .9, 1.5, .02, .2), 1.5, .6), .45, 900), [(0, .8), (1.5, .2), (3, 0)]), 18.4, -15); drone(18.4, 24.4, [(18.4, .3), (20, .45), (23.3, 1), (24.3, 1), (24.4, 0)], -13); put('liquid, slow', room(slow(cut(slosh, .4, 2.2, .05, .4), .45, 2200), 1.0, .4), 18.8, -12, -.1); put('liquid, slow', room(slow(cut(slosh, 1.9, 3.3, .05, .4), .5, 2200), 1.0, .4), 21.3, -13, -.1); glassy(19.2, 4.6, -20, .5)
for k, t in enumerate((19.0, 20.1, 21.15, 22.1, 22.95, 23.65, 24.15)): put('heart', beat(), t, -13 + k)
strings(21.2, 3.2, [(0, 0), (2, .5), (3.15, 1), (3.2, 0)], -12); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], .5), 21.2, -13); cutoff(24.4, .01)
# 6 nothing breaks. It is put down
put('one thin ring of glass', shape(room(speed(glass, .5), 2.0, .6)[:int(4 * SR)], [(0, 0), (1, .5), (3.5, .3), (4, 0)]), 25.0, -27, -.1); put('liquid turns over', room(slow(cut(slosh, 1.9, 3.0, .05, .3), .7, 3000), .6, .3), 25.3, -17, -.1); breath(27.7, -18, .45, -.3)
put('put down, softly', room(add(norm(lp(speed(tick[1], .6), 2600)), norm(lp(cut(clink, 0, .25, .001, .1), 3500)) * .5), .6, .35), 29.57, -9, -.1); put('liquid settles', room(speed(cut(slosh, 4.5, 5.2, .02, .4), .9), .5, .25), 29.7, -16, -.1)
# 7 he has not moved
rainb(31.6, 40.8, -24, 2200, [(0, 0), (.5, 1), (9.2, 1)]); drone(31.6, 35.7, [(31.6, .1), (33.2, .35), (35.4, .3), (35.7, 0)], -16); put('her breath shakes', cut(scared, .2, 2.0, .1, .3), 31.75, -19, -.3); put('chalk taps once', room(tick[2], .3, .2), 33.55, -19, .3); put('his breath', cut(scared, 5.7, 7.2, .1, .4), 34.3, -25, .3); put('a board, in the dark room', room(lp(speed(cut(floorb, .75, 1.4), .7), 1500), 1.4, .6), 34.9, -16, .7)
# 8 the pen
put('pen', shape(room(hp(loop(cut(pen, 5.6, 8.1, .05, .15), 3.9, .2), 300), .3, .12), [(0, .8), (.95, .9), (1.02, .1), (1.1, .9), (2.4, 1), (2.5, .2), (2.6, 1), (3.75, 1), (3.9, 0)]), 35.7, -14, .1); put('ink spreads', room(speed(lp(tick[3], 2500), .45), .4, .3), 39.58, -13, .1); drone(38.0, 40.8, [(38, 0), (39.6, .5), (40.75, .7), (40.8, 0)], -15); ticks(36.2, 40.6, -26, pan=-.5)
# 9 sun. Eggs
cutoff(40.8, .03); birds(40.75, -18, .5); birds(43.3, -23, -.5); put('yard air', shape(loop(fl(wind[:int(2.4 * SR)], 200, 1800), 4.3, 1), [(0, .7), (4.1, .7), (4.3, 0)]), 40.8, -29); put('basket creaks', room(speed(cut(creak, 0, .8), 1.5), .3, .15), 41.1, -18, .1); put('basket set down', room(add(norm(lp(hitw, 1300)), norm(cut(rustle, 4.5, 4.9)) * .5), .4, .2), 41.96, -11, .05); put('eggs knock', room(speed(cups, 1.3), .2, .1), 41.98, -21, .05); put('straw', hp(cut(paper, 1.9, 2.6), 1500), 42.05, -22, .05); put('bangle', room(speed(tick[4], 1.3), .3, .2), 42.5, -19, -.3)
# 10 counted, shut, locked
for t in (45.74, 47.02): put('egg in the straw', room(add(norm(lp(speed(tick[2], .7), 2200)), norm(hp(cut(paper, 2.0, 2.3), 1500)) * .4), .2, .12), t, -12, .1); put('egg against egg', room(speed(cups, 1.5), .2, .1), t + .03, -22, .1)
put('bangle', room(speed(tick[4], 1.3), .3, .2), 46.3, -20, .2); put('cupboard doors', room(speed(cut(groan, .2, 1.0, .05, .1), 1.3), .4, .2), 47.3, -13); put('cupboard shuts', room(add(norm(cut(cabc, 1.75, 2.3, .003, .2)), norm(lp(body, 500)) * .5), .5, .3), 47.96, -6); put('key goes in', room(cut(keyd2, 1.5, 1.95, .005, .1), .3, .2), 48.22, -12, .05); put('key turns', room(cut(keyd, 2.15, 2.6, .003, .1), .35, .2), 48.5, -9, .05); put('key turns', room(cut(keyd2, 4.45, 4.85, .003, .1), .35, .2), 48.95, -8, .05)
# 11 a fly. The house goes quiet
put('house air', shape(loop(lp(speed(wind[:int(2.4 * SR)], .5), 700), 3.9, 1), [(0, 1), (2.2, .6), (3.0, 0), (3.9, 0)]), 50, -30); ticks(50.1, 51.7, -20, -26, pan=-.3); put('fly', shape(loop(hp(cut(flyb, 11.0, 12.2, .05, .2), 300), .75, .1), [(0, .2), (.4, .8), (.75, 0)]), 50.0, -20, .1); put('fly cleans itself', shape(hp(cut(paper, 1.9, 2.4), 4000), [(0, 1), (.5, .6)]), 51.1, -36, .1); put('fly cleans itself', shape(hp(cut(paper, 1.9, 2.4), 4000), [(0, 1), (.5, .6)]), 51.8, -35, .1); put('fly leaves', shape(hp(cut(flyb, 11.4, 12.4, .01, .3), 300), [(0, 1), (.4, .8), (.95, 0)]), 52.64, -11, .3)
# 12 across the room
for a, b, p, v in ((53.85, 55.3, -.7, .6), (54.9, 56.5, 0, .85), (56.1, 57.6, .6, 1)): air(a, b, -11 + 4 * v, [(0, 0), (.6, v), (b - a, .1)], p, 1.25, 4200)
drone(53.9, 57.6, [(53.9, .2), (57.5, .8), (57.6, 0)], -15); put('newspaper drops', room(cut(news, .5, 1.3, .01, .2), .3, .15), 54.95, -14, -.5); put('she gasps', cut(gaspw2, .35, 1.0, .02, .2), 55.2, -14, -.1); put('cup rattles', room(cut(cups, .7, 1.3, .005, .2), .3, .2), 55.55, -15, -.1); put('boy gasps', room(speed(child[2], 1.05), .4, .2), 55.45, -19, .3); put('she gasps', cut(gaspw, .2, .9, .02, .2), 55.95, -14, .5); break_(57.65, -3.5, .45)
# 13 yolk; the cupboard, shut
for i, t in enumerate((58.05, 58.35, 58.62, 58.85, 59.05, 59.2, 59.32)): put('shell rocks', room(speed(tick[i % 6], 1.5), .25, .15), t, -17 - i * 1.3, -.2 + .4 * (i % 2))
drone(58.6, 62.3, [(58.6, .1), (60.2, .25), (61.3, .7), (62.2, .5), (62.3, 0)], -14); hit(61.25, -13, .5); ticks(60.1, 62.0, -24, pan=-.4)
# 14 one missing
for i, t in enumerate((62.38, 62.78, 63.18, 63.58)): put('finger on an egg', room(lp(speed(tick[i], .8), 3000), .2, .1), t + .14, -14, .05)
put('straw', hp(cut(paper, 2.0, 2.5), 1500), 65.2, -18); drone(63.8, 66.9, [(63.8, 0), (65.4, .5), (65.6, .8), (66.8, .5), (66.9, 0)], -14); hit(65.5, -11, .6); put('her breath stops', cut(gaspw2, .35, .8, .02, .08), 65.62, -17, .1)
# 15 wiped up
put('cloth wrung out', room(cut(mop, 2.0, 3.6, .03, .4), .3, .15), 66.85, -11, -.05); put('drops in the pail', room(cut(drip, 4.6, 5.9, .01, .3), .35, .25), 68.0, -19, .4); put('pail', room(cut(buck, 9.4, 10.3, .02, .3), .3, .15), 68.25, -21, .4); put('she breathes out', speed(cut(exh, .25, 1.5, .05, .4), 1.3), 68.75, -16); birds(67.2, -28, -.6); air(69.7, 71.45, -8, [(0, 0), (.9, .5), (1.6, 1), (1.75, 1)], .5, 1.2, 4200); drone(69.6, 71.5, [(69.6, 0), (71.4, .8), (71.5, .3)], -15)
# 16 from the other side
put('she spins', speed(cut(flap2, 3.8, 4.3, .002, .1), 1.0), 71.5, -13, -.1); break_(71.72, -3, .45, .92); put('she gasps', cut(gaspw, .2, .9, .02, .2), 71.86, -11, -.2); put('it runs down the wall', shape(room(slow(cut(squel, .05, .6, .02, .2), .35, 1600), .3, .15), [(0, .8), (1.5, .4)]), 72.5, -18, .45); drone(71.7, 74.9, [(71.7, .6), (73, .4), (74.8, .6), (74.9, 0)], -14); strings(72.6, 2.2, [(0, 0), (1.5, .5), (2.15, .8), (2.2, 0)], -21)
# 17 from inside the basket: everything muffled
put('straw, all round', shape(loop(hp(cut(paper, 1.9, 2.9), 900), 4, .2), [(0, .7), (.6, .3), (3.9, .4), (4, 0)]), 74.8, -24); put('egg against egg, near', room(speed(cups, 1.1), .2, .1), 75.0, -17, -.3); put('egg against egg, near', room(speed(cups, 1.25), .2, .1), 75.75, -18, .3); put('their breath, muffled', lp(cut(scared, .2, 2.4, .1, .4), 900), 75.6, -19)
for k in range(4): put('glasses wiped', room(speed(cut(squeak, .85, 1.02), 1.7), .2, .1), 76.85 + k * .36, -19, -.35)
# 18 one day
for i in range(22): put('the day goes by', room(tick[i % 6], .4, .25), 78.85 + i * .2, -23, -.4 + .04 * i)
for t, p in ((79.0, -.4), (80.35, .1), (81.75, .35)): break_(t, -7, p)
for t, p in ((79.45, -.4), (80.8, .1)): put('cloth', room(shape(cut(mop, 3.0, 3.9, .03, .2), [(0, .3), (.3, 1), (.85, .2)]), .25, .12), t, -12, p); put('hand pushes', fl(cut(scr, 2.55, 3.0), 200, 2000), t, -19, p)
put('small feet', shape(hp(loop(cut(paper, 1.9, 2.6), 1.6, .1), 3500), [(0, 0), (.8, 1), (1.6, 1)]), 82.6, -33, .1); drone(82.0, 84.3, [(82, 0), (84.1, .4), (84.3, 0)], -17)
# 19 evening. All eyes on him
put('crickets', shape(loop(hp(crick, 1500), 7.9, 1), [(0, 0), (.5, 1), (7.5, .7), (7.9, 0)]), 84.2, -27, -.5); drone(84.2, 92.1, [(84.2, 0), (86, .25), (88.5, .3), (91, .5), (92.1, .4)], -16, (.75, 1.0)); ticks(84.6, 91.6, -25, pan=-.6); put('bench', room(cut(squeak, .85, 1.3), .5, .3), 86.4, -22, .4); put('he sniffs', room(speed(cut(wh, .35, .8), 1.15), .35, .2), 90.55, -15, .05); put('his breath', cut(scared, 5.7, 7.2, .1, .4), 91.0, -22, .05)
# 20 inside
drone(92, 96.7, [(92, .3), (93.4, 1), (93.52, .1), (94.6, .35), (95.6, .7), (96.5, 1), (96.66, 0)], -11); put('into the keyhole', shape(speed(riser[int(.3 * SR):int(1.9 * SR)], 1.1), [(0, .3), (1.3, 1), (1.45, 0)]), 92.1, -12); put('old wood, all round', room(lp(speed(cut(creak, 0, 1.0), .5), 900), 1.2, .5), 93.7, -17, .4)
put('one egg turns over', shape(room(lp(speed(cut(broll, .5, 1.0), .5), 1400), .4, .25), [(0, .2), (.5, 1), (1.0, .2)]), 94.7, -13, -.05); put('straw gives', hp(cut(paper, 2.0, 2.5), 1500), 94.95, -20); put('egg against egg', room(speed(cups, 1.1), .3, .2), 95.35, -16); breath(95.0, -9, .5, .3); put('heart', beat(), 95.3, -13); put('heart', beat(), 95.85, -11); put('heart', beat(), 96.25, -9)
cutoff(96.66, .01); put('a latch, from inside', room(add(norm(cut(keyd2, 4.45, 4.85, .003, .1)), norm(lp(hitw, 900)) * .5), 1.2, .5), 96.68, -9)
import numpy as np
def at_(k, n):                           # take second where word n of a piece begins: the quietest point near its share of the letters
    a, b = plan.TAKE[k]; w = plan.TEXT[k].split(); u = a + (b - a) * len(' '.join(w[:n])) / len(plan.TEXT[k]); x = T0[int((u - .22) * SR):int((u + .22) * SR)]; e = np.convolve(x ** 2, np.ones(960) / 960, 'same'); return round(u - .22 + int(e.argmin()) / SR, 2)
T0 = load(f'{D}/take_original.wav'); cp = lambda k, *n: [(plan.TAKE[k][0] if i == 0 else at_(k, m), ' '.join(plan.TEXT[k].split()[m:(list((0,) + n) + [None])[i + 1]])) for i, m in enumerate((0,) + n)]
finish(D, plan, {'*': f'{D}/take_original.wav'})
captions(D, plan, {'b': cp('b', 4), 'c': cp('c', 6), 'd2': cp('d2', 4), 'g1': cp('g1', 5), 'i': cp('i', 6), 'j': cp('j', 5), 'k': cp('k', 6), 'n': cp('n', 7), 'o': cp('o', 4), 'p': cp('p', 8), 's': cp('s', 3)})
