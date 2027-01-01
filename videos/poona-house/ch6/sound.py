"""Sound of chapter 6. s(n, t) = second t of shot n, as in scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{os.path.dirname(D)}/house", D]
from snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t
# 1 in the mirror
birds(.2, -22, .5); birds(2.9, -26, -.5); house(0, s(6), -30); ticks(.4, s(6) - .3, -27, pan=-.6); cloth(.1, .7, -19); cloth(1.5, .6, -18); cloth(3.1, .5, -22)
# 2 the ring in the dust
drone(s(2), s(3), [(s(2), 0), (s(2, 2), .5), (s(3), 0)], -19); put('low note', room(lp(speed(thud, .8), 300), .8, .3), s(2, 2.0), -17)
# 3 no, no, no
for i in range(3):
    for t, p in ((.42, -.3), (.62, .3), (.82, -.3)): swish(s(3, i * 1.2 + t - .05), -24, p, 1.3)
    put('tick', room(tick[i], .5, .3), s(3, i * 1.2), -15)
# 4 five minutes in three seconds
for i in range(9): cloth(s(4, .05 + i * .34), .32, -15 - i % 3, -.5 + .13 * i, 1.5)
for t, p in ((.5, -.5), (1.6, .3), (2.6, -.1)): put('drawer', shape(fl(speed(cut(scr, 2.5, 3.2), 1.5), 250, 3500), [(0, .3), (.3, 1)]), s(4, t), -17, p)
for i in range(13): put('minutes run', room(tick[i % 6], .3, .2), s(4, .1 + i * .235), -17, .5)
put('pot', room(speed(cut(pots, .5, 1.0, .002, .2), 1.3), .4, .2), s(4, 1.9), -20, -.4); put('she gives up', speed(cut(exh, .25, 1.5, .05, .4), 1.25), s(4, 3.3), -13)
# 5 stamps
for i, t in enumerate((.6, 1.2, 1.5, 2.1, 2.7, 3.6, 4.2)): paperf(s(5, t), -18 - i % 2, -.4 if i % 2 else .4, 2.0 + .1 * i, .28, 1.2)
# 6, 7 thapp. It lies down by itself
cutoff(s(6, .24), .02); put('thapp', room(add(norm(lp(hitw, 1600)), norm(lp(thud, 300)) * .9, norm(hp(cut(paper, 1.9, 2.2), 2500)) * .15), .6, .3), s(6, .24), -11); hit(s(6, .24), -18, .5)
house(s(7), s(8), -31); air(s(7), s(7, 2.0), -12, [(0, .3), (1.5, .8), (1.95, 1), (2, 0)], -.2, 1.0); put('tin spins in the air', shape(loop(fl(speed(cut(toy, .5, 1.6, .05, .2), 1.3), 500, 6000), 1.9, .1), [(0, .2), (1.8, 1), (1.9, 0)]), s(7, .08), -19, -.2); put('tin lands', room(add(norm(lp(hitw, 2200)), norm(tick[4]) * .5), .5, .3), s(7, 2.0), -5); put('tin trembles', shape(room(fl(speed(cut(broll, .5, 1.3), 1.3), 600, 7000), .4, .2), [(0, 1), (.5, 0)]), s(7, 2.06), -15)
drone(s(7, 2.4), s(8), [(s(7, 2.4), 0), (s(7, 3.4), .6), (s(7, 6), .5), (s(8), 0)], -15); put('tin lies down', shape(room(fl(speed(cut(broll, .5, 1.3), .7), 300, 5000), .5, .3), [(0, .2), (.5, 1), (.62, 0)]), s(7, 3.3), -15); put('tin is flat', room(add(norm(lp(tick[2], 2200)), norm(lp(hitw, 1300)) * .5), .5, .3), s(7, 3.9), -11)
# 8 guests; 9 from above
birds(s(8, .2), -24, .6); put('guests talk', shape(room(lp(cut(murG, 15.3, 22.6, .1, .3), 3500), .45, .25), [(0, .9), (4.6, 1), (5.4, .5), (6.0, 0)]), s(8), -15); put('he laughs', room(lp(cut(manl, 0, 1.3, .02, .3), 3500), .4, .25), s(8, 1.6), -20, .4)
put('beams creak', room(speed(cut(groan, .2, 1.2, .05, .3), .8), .9, .4), s(9, .6), -15, -.3)
for t in (1.5, 2.2, 2.9): put('straw falls', hp(cut(paper, 1.9, 2.5), 2200), s(9, t), -23, .1)
air(s(9, 1.9), s(9, 5.15), -11, [(0, 0), (1.5, .4), (3.2, 1)], .1, .8); drone(s(9, 1.6), s(10), [(s(9, 1.6), 0), (s(9, 5.4), 1), (s(10), .6)], -14); inhale(s(9, 4.45), -10, 0, 0); inhale(s(9, 3.1), -17, -.6, 1)
# 10 the red thread
put('she catches it', room(add(norm(lp(hitw, 1300)), norm(speed(cut(creak, 0, .5), 1.5)) * .6), .35, .2), s(10, .33), -7); put('straw', hp(cut(paper, 2.0, 2.5), 1500), s(10, .4), -18); put('bangles', room(speed(cut(cups, .7, 1.1), 1.9), .3, .2), s(10, .42), -21); drone(s(10), s(11), [(s(10), .2), (s(10, 1.5), .9), (s(11), 0)], -15); hit(s(10, 1.35), -14, .5)
# 11 this morning
cutoff(s(11), .03); birds(s(11, .2), -21, -.5); birds(s(11, 3.6), -26, .5); put('egg in the straw', room(add(norm(lp(speed(tick[2], .7), 2200)), norm(hp(cut(paper, 2.0, 2.3), 1500)) * .4), .2, .12), s(11, 1.0), -12); put('thread tied', cut(rustle, 4.5, 4.9, .03, .1), s(11, 2.0), -23)
put('cupboard doors', room(speed(cut(groan, .2, 1.0, .05, .1), 1.3), .4, .2), s(11, 2.65), -13); put('cupboard shuts', room(add(norm(cut(cabc, 1.75, 2.3, .003, .2)), norm(lp(body, 500)) * .5), .5, .3), s(11, 3.45), -6); put('lock against wood', room(add(norm(lp(hitw, 1800)), norm(cut(keyd, 2.15, 2.5, .003, .1)) * .6), .3, .2), s(11, 4.65), -10); put('lock snaps shut', room(add(norm(cut(keyd2, 4.45, 4.85, .003, .1)), norm(lp(latch[:int(.4 * SR)], 2500)) * .6), .4, .25), s(11, 5.05), -4)
# 12 she runs
put('she runs', room(cut(heels, 1.25, 4.2, .02, .1), .8, .35), s(12), -7); put('her breath', speed(cut(scared, .2, 2.9, .05, .2), 1.05), s(12, .1), -13, .1); drone(s(12), s(13), [(s(12), .5), (s(13) - .05, 1), (s(13), .2)], -13); put('slipper', room(lp(tick[3], 1500), .5, .3), s(12, 1.3), -17, .4)
# 13 open
cutoff(s(13), .03); put('the lock swings', room(speed(cut(chain2, 0, .9, .01, .3), .8), .6, .3), s(13, .15), -15); put('her hands shake on the doors', room(tick[1], .4, .3), s(13, 1.45), -17); put('doors open', room(speed(cut(groan, .2, 1.9, .05, .3), .85), .8, .35), s(13, 1.55), -9); drone(s(13, 2.4), s(14), [(s(13, 2.4), 0), (s(13, 3.3), .9), (s(13, 5.3), .7), (s(14), 0)], -12); hit(s(13, 3.15), -9, .7)
# 14 three heads
for i, t in enumerate((.5, 1.35, 2.2)): put('knees on the floor', room(add(norm(lp(body, 400)), norm(cut(rustle, 4.5, 4.9)) * .3), .4, .25), s(14, t), -11, -.5 + .5 * i)
put('a marble rolls', shape(room(fl(speed(cut(broll, .5, 2.6), 1.6), 900, 8000), .6, .3), [(0, .8), (1.1, 0)]), s(14, 3.1), -17, .4); house(s(14), s(15), -30)
# 15 everybody looks up, nobody speaks
cutoff(s(15), .05); house(s(15), s(16), -32); drone(s(15), s(16), [(s(15), 0), (s(15, 3), .35), (s(15, 8), .75), (s(16), .3)], -15); ticks(s(15, .5), s(15, 8.5), -24, -19, 1.0, -.5); put('beam, above', room(lp(speed(cut(floorb, .75, 1.4), .6), 1400), 1.4, .5), s(15, 3.4), -14, .2); put('dust', shape(hp(cut(paper, 1.9, 2.6), 4500), [(0, .3), (.3, 1), (.7, 0)]), s(15, 4.3), -32); strings(s(15, 5.6), 3.4, [(0, 0), (2.6, .7), (3.3, 1), (3.4, 0)], -20)
# 16 forty-one hollows
cutoff(s(16), .02); hit(s(16, .05), -10, .7); put('straw settles', hp(cut(paper, 2.0, 2.9), 1800), s(16, .8), -24); breath(s(16, .8), -20, .5, .2)
# 17 before sunrise
crickets(s(17), s(18), -24); put('a crow leaves', room(cut(wings, 3.25, 4.6, .01, .4), .7, .35), s(17, 2.05), -13, -.4); drone(s(17), s(18), [(s(17), .2), (s(17, 3), .5), (s(18), .1)], -18)
# 18 tired
crickets(s(18), s(19, 4.9), -31, .5); house(s(18), s(19, 5.0), -31); ticks(s(18, .2), s(19, 4.8), -26, pan=-.5); put('shoe', room(lp(tick[2], 1500), .3, .2), s(18, .5), -19, -.2); put('she laughs at herself, and sighs', speed(cut(exh, .25, 1.5, .05, .4), 1.35), s(18, 2.5), -15); put('bed', room(speed(cut(creak, 0, .8), .8), .5, .3), s(18, 1.5), -23, .2)
# 19 please. The house stops
cutoff(s(19, 4.95), .05); put('one thin ring', shape(room(speed(glass, .5), 2.0, .6)[:int(3.8 * SR)], [(0, 0), (1.5, .5), (3.6, .2), (3.8, 0)]), s(19, 5.2), -29); put('a board, in the passage', room(lp(speed(cut(floorb, .75, 1.4), .7), 1500), 1.4, .6), s(19, 6.6), -14, .7); drone(s(19, 6.2), s(20), [(s(19, 6.2), 0), (s(20) - .1, .6), (s(20), .6)], -16); hearts((s(19, 7.1), s(19, 7.9), s(19, 8.6)), -19, 1)
# 20 gently
drone(s(20), s(21), [(s(20), .6), (s(20, 2.5), .5), (s(20, 3.7), .1), (s(21), 0)], -16); air(s(20, .1), s(20, 3.7), -19, [(0, .2), (1.4, 1), (2.6, .6), (3.6, 0)], 0, .6, 1500); put('tin set down, gently', room(add(norm(lp(speed(tick[2], .7), 1800)), norm(lp(hitw, 900)) * .5), .6, .35), s(20, 3.84), -11); tune(s(20, 4.05), 'E C', -21, .7)
# 21 somebody sits down
put('her breath shakes', cut(scared, .2, 2.0, .1, .3), s(21, .1), -19, -.3); breath(s(21, 1.3), -13, .45, .6); put('cane seat takes a weight', room(speed(cut(squeak, .85, 1.9, .05, .2), .7), .5, .3), s(21, 3.1), -9, .6); put('cane', room(speed(cut(creak, .0, .9), .9), .5, .3), s(21, 3.6), -13, .6); drone(s(21), s(22), [(s(21), .1), (s(21, 3), .4), (s(21, 4.6), 1), (s(22), 0)], -13); hearts((s(21, 1.0), s(21, 1.9), s(21, 2.7), s(21, 3.9), s(21, 4.4)), -15, 1)
# 22 the bag
cutoff(s(22), .03); birds(s(22, .1), -23, -.5); house(s(22), s(24), -31); put('her hand on the bag', room(lp(tick[0], 1500), .3, .2), s(22, .4), -16, -.3); put('umbrella', room(tick[5], .3, .2), s(22, 1.6), -20, .6); put('leather sinks', shape(room(fl(speed(cut(squeak, .85, 1.6, .05, .2), .55), 150, 2500), .3, .15), [(0, .3), (.5, 1), (1.2, 0)]), s(22, 2.15), -12, -.3); put('air goes out', shape(lp(speed(exh, .9), 1600), [(0, 0), (.4, 1), (1.2, 0)]), s(22, 2.2), -15, -.3); inhale(s(22, 3.45), -12, .3, 0)
# 23 his pockets
cloth(s(23, .2), .9, -15)
for t, p in ((.9, .3), (1.25, -.1), (1.6, .1)): put('small things', room(speed(tick[int(t * 5) % 6], 1.4), .3, .2), s(23, t), -17, p)
put('a marble', room(fl(speed(cut(broll, .5, 1.1), 1.7), 900, 8000), .3, .2), s(23, 1.1), -20, .1); put('hand on the table', room(lp(body, 900), .3, .15), s(23, 2.35), -16, .2)
# 24 purse, please
house(s(24), s(25), -31); cutoff(s(24, 3.0), .05); air(s(24, 3.05), s(24, 3.56), -14, None, 0, 1.1); put('purse lands', room(add(norm(lp(body, 1200)), norm(cut(keyd, 2.15, 2.5, .003, .1)) * .25), .4, .25), s(24, 3.55), -5); put('purse', room(lp(body, 900), .3, .2), s(24, 3.83), -14); drone(s(24, 3.6), s(25), [(s(24, 3.6), 0), (s(24, 4.6), .7), (s(25), .3)], -15)
# 25 two dents
put('clasp', room(add(norm(tick[4]), norm(cut(keyd, 2.15, 2.4, .003, .1)) * .4), .3, .2), s(25, .12), -13); put('leather opens', fl(speed(cut(squeak, .85, 1.3), .8), 200, 3000), s(25, .2), -20); put('snow, far away', shape(loop(hp(speed(W, .7), 900), 3.0, .5), [(0, 0), (.8, 1), (2.9, 0)]), s(25, .6), -27, -.5); hit(s(25, 2.6), -14, .5)
# 26 a coin, another
birds(s(26, .1), -25, -.5)
for t, p in ((.87, .4), (1.87, .5), (2.72, 0), (3.17, .4), (3.62, -.5), (3.92, .6), (4.32, .2)): coin(s(26, t), -8 - (t > 3) * 2, p, 1 + .06 * (int(t * 10) % 3))
# 27 they hang in the sun
put('coins turn in the air', shape(room(hp(speed(cut(coinsB, 1.4, 6.9, .1, .5), .5), 1200), 1.6, .5)[:int(6 * SR)], [(0, .2), (1.5, 1), (5, .8), (6, 0)]), s(27), -19); glassy(s(27, .2), 5.5, -24, .8, -.2); warm(s(27), s(28), -23); tune(s(27, .7), 'E G A G', -19, .9)
put('he laughs', room(cut(boyl, .3, 2.0, .05, .4), .5, .3), s(27, 3.9), -22, -.3)
# 28 the last coin does not fall
cutoff(s(28), .05)
put('coin spins on', shape(room(loop(hp(cut(coinspin, .3, 2.2, .05, .05), 500), 6.2, .3), .5, .3), [(0, .35), (3.5, .6), (6.0, 1), (6.2, 1)]), s(28, .05), -12); put('coin spins on, low', shape(loop(lp(speed(cut(coinspin, .3, 2.2, .05, .05), .5), 900), 6.2, .4), [(0, 0), (3, .3), (6.2, 1)]), s(28, .05), -14)
put('silver ring', shape(room(speed(glass, .8), 1.5, .5)[:int(6.3 * SR)], [(0, .2), (5, 1), (6.3, .8)]), s(28), -23); drone(s(28), C[-1], [(s(28), 0), (s(28, 3), .5), (C[-1] - .15, 1), (C[-1], 0)], -14); breath(s(28, 2.6), -14, .5); cutoff(C[-1] - .12, .01)
done(D, plan)
