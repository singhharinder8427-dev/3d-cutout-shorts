"""Sound of chapter 5. s(n, t) = second t of shot n, as in scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{os.path.dirname(D)}/house", D]
from snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t
# 1 the lane whispers
put('whispers', shape(cut(whisp, .5, 4.5, .1, .5), [(0, .2), (1.5, 1), (4, 0)]), 0, -20, -.3); yard(.2, s(4), -27); birds(.6, -20, .5)
for t, p, a in ((.1, -.5, 5.2), (1.55, -.2, 7.0), (3.1, .3, 9.2), (4.3, .5, 2.6)): put('gossip', room(lp(cut(murC, a, a + 1.5, .05, .3), 2600), .35, .2), t, -17, p)
put('well rope', room(speed(cut(creak, 0, .8), 1.4), .4, .25), .9, -22, -.7); cloth(1.5, .5, -22, -.2); cloth(3.1, .5, -22, .2)
# 2 he points
birds(s(2, .2), -25, -.6); swish(s(2, 1.95), -16, .3, 1.1); put('bangles', room(speed(cut(cups, .7, 1.1), 1.9), .3, .2), s(2, 3.2), -26, -.4)
# 3 they stop playing
put('children play', shape(room(cut(kids, .6, 2.4, .05, .1), .4, .2), [(0, 1), (1.0, .8), (1.25, 0)]), s(3), -17, .4); walk(s(3, 1.5), s(3, 3.3), .28, -20, .3, .9); drone(s(3, 1.2), s(4, .1), [(s(3, 1.2), 0), (s(3, 2.6), .6), (s(4, .05), 0)], -19)
# 4 three times he is beside it
for i, t in enumerate((0, 1.15, 2.3)): put('tick', room(tick[i], .6, .4), s(4, t), -12); put('low note', lp(speed(thud, .8), 400), s(4, t), -13)
put('shell', room(speed(bone, 1.3), .3, .2), s(4, .25), -19, -.3); put('ink runs', room(cut(drip, .3, .9, .01, .2), .4, .3), s(4, 1.5), -19, .3); put('drawer', shape(fl(cut(scr, 2.55, 3.1), 250, 3500), [(0, .3), (.5, 1)]), s(4, 2.5), -17, .2); hit(s(4, 3.85), -14, .6)
# 5 to her room
house(s(5), s(6), -30); walk(s(5, .1), s(5, 3.9), .6, -18, -.2); walk(s(5, .35), s(5, 3.9), .6, -22, .2); cloth(s(5, .2), 1.2, -23); put('his horse rattles', room(cut(toy, .5, 1.6, .05, .2), .3, .2), s(5, 1.8), -23, .3); tune(s(5, 2.2), 'E G', -27)
# 6 night, rain, both hands busy
rainb(s(6), s(8), -24, 2600, [(0, 0), (.6, 1), (8, 1)]); ticks(s(6, .3), s(7, 2.9), -25, pan=-.5)
for t in (1.1, 1.75, 2.3): cloth(s(6, t), .5, -19, -.1)
paperf(s(6, 2.7), -21, .4, l=.5); paperf(s(7, 1.95), -17, .1, 2.0, .5); put('bed creaks', room(speed(cut(creak, 0, .8), .9), .5, .3), s(7, .7), -25, -.6)
# 8 the dark cupboard. The oil moves
cutoff(s(8), .04); rainb(s(8), s(9), -31, 700); drone(s(8), s(9), [(s(8), .2), (s(8, 2), .5), (s(8, 4.3), 1), (s(9), .2)], -14); put('wood, all round', room(lp(speed(cut(creak, 0, 1.0), .5), 900), 1.2, .5), s(8, .9), -18, .3); put('oil moves', room(speed(cut(slosh, .35, 1.3, .02, .3), .55), 1, .45), s(8, 2.6), -13); put('glass touches wood', room(speed(tick[1], .6), .7, .4), s(8, 2.62), -13); breath(s(8, 2.9), -19, .5, .3)
# 9 it comes, it bursts
cutoff(s(9), .03); rainb(s(9), s(10), -24, 2600); T = s(9, 2.62); cloth(s(9, .8), .5, -21, -.2); air(T - .95, T, -8, None, .6, .95); put('oil flies', room(cut(slosh, 1.9, 3.0, .05, .1), .4, .2), T - .8, -14, .5); smash(T, -1.5, .1, .95); wet(T + .02, -7, .1, .8); put('lid rolls', shape(room(cut(broll, .5, 2.6, .02, .5), .5, .25), [(0, .5), (.8, 1), (2.0, 0)]), T + .25, -14, .4); inhale(T + .22, -13, -.3, 2); inhale(T + .35, -10, .5, 1); drone(T + .6, s(10), [(T + .6, 0), (T + 2, .4), (s(10) - .05, .6), (s(10), 0)], -15); hearts((T + 1.6, T + 2.3, T + 2.95, T + 3.5), -15)
# 10 one splinter
cutoff(s(10), .03); put('splinter turns', shape(room(hp(cut(broll, .5, 2.4, .02, .3), 900), .9, .4), [(0, 1), (1.2, .5), (1.9, 0)]), s(10, .05), -14); glassy(s(10, .1), 2.4, -19, .6, 0)
# 11 the roof comes off
drone(s(11), s(12), [(s(11), .3), (s(11, 3), 1), (s(11, 3.3), .4), (s(11, 5.3), .6), (s(11, 7.3), 1), (s(12), 0)], -13); put('beams lift', room(speed(cut(groan, .2, 2.2, .1, .5), .6), 1.0, .4), s(11, .3), -12); air(s(11, .2), s(11, 3.0), -14, None, 0, .6)
for a in (3.3, 4.3): air(s(11, a), s(11, a + .65), -13, [(0, .2), (.55, 1), (.65, .2)], -.2, 1.3, 4000); put('it hits the wall', room(add(norm(lp(hitw, 1500)), norm(tick[2]) * .5), .8, .35), s(11, a + .62), -6, .1)
air(s(11, 5.4), s(11, 7.2), -10, [(0, 0), (.9, .7), (1.7, 1), (1.8, .2)], .1, .9); walk(s(11, 5.55), s(11, 7.1), .38, -19, -.5, .5); put('glass set down', room(cut(clink, 0, .8, .001, .3), .9, .4), s(11, 7.2), -11, .4)
# 12 a ball only flies straight
cutoff(s(12), .03); yard(s(12), s(13), -28); birds(s(12, .1), -23, -.6); swish(s(12, .5), -14, -.5, 1.2); air(s(12, .62), s(12, 1.24), -20, None, 0, 1.3, 4000)
for t, v, p in ((1.24, -7, .7), (1.6, -11, .4), (2.05, -15, .2), (2.5, -19, 0), (2.9, -23, -.2)): put('ball', room(add(norm(lp(speed(hitw, 1.6), 1800)), norm(lp(tick[3], 1500)) * .3), .35, .2), s(12, t), v, p)
# 13 we are carried
cutoff(s(13), .03); drone(s(13), s(14), [(s(13), .4), (s(13, 3), .7), (s(13, 5.3), 1), (s(14), 0)], -13)
for i in range(10): put('bare feet under us', room(add(norm(lp(step[i % 5], 500)), norm(lp(thud, 200)) * .5), .8, .4), s(13, .25 + i * .571), -10 + i * .3, .15 * (-1) ** i)
put('oil in the jar', shape(loop(lp(speed(cut(slosh, .35, 2.4, .1, .3), .7), 1500), 5.4, .4), [(0, .6), (5, 1), (5.4, 0)]), s(13, .05), -17); breath(s(13, .3), -13, .5, -.3); breath(s(13, 3.0), -11, .55, .3); strings(s(13, 3.4), 2.1, [(0, 0), (1.4, .5), (2.05, 1), (2.1, 0)], -18); cutoff(s(14), .01)
# 14 tea
house(s(14), s(16), -30); birds(s(14, .4), -25, -.7); put('guests talk', room(lp(cut(murC, 7.0, 11.5, .2, .8), 2600), .45, .25), s(14, .2), -20, .2); ticks(s(14, .3), s(15, 4.2), -26, pan=-.6)
for t, p in ((.5, -.5), (1.9, .4), (3.3, -.2), (4.6, .5)): put('cups', room(cut(cups, .7, 1.25, .005, .2), .35, .2), s(14, t), -18, p)
# 15 beads
walk(s(15, .3), s(15, 2.7), .5, -18, 0); put('bead curtain', shape(room(cut(beadr, .8, 3.9, .05, .8), .5, .25), [(0, .3), (.3, 1), (1.1, .6), (3, 0)]), s(15, 1.6), -12); put('beads swing', room(lp(cut(beadr, 4.0, 6.0, .1, .9), 4000), .6, .3), s(15, 2.9), -23)
# 16 the ink gets up
cutoff(s(16), .03); ticks(s(16, .1), s(16, .9), -21, pan=-.4); put('bottle turns', shape(room(fl(speed(cut(broll, .5, 1.2), .6), 300, 6000), .5, .3), [(0, .3), (.3, 1), (.6, 0)]), s(16, .33), -12); put('it lets go', room(speed(lp(tick[3], 2500), .5), .5, .35), s(16, 1.02), -13); drone(s(16, .9), s(17), [(s(16, .9), 0), (s(16, 2), .8), (s(17), .7)], -14); put('ink in the bottle', room(speed(cut(slosh, .35, 1.3, .02, .3), 1.1), .6, .3), s(16, 1.3), -15); air(s(16, 1.1), s(17), -18, [(0, 0), (1, 1), (3.4, .8)], -.2, .7); glassy(s(16, 1.3), 3, -23)
# 17 between the cups
T = s(17, 5.55); house(s(17), s(18), -31); drone(s(17), T + .05, [(s(17), .6), (T - .4, 1), (T, .2)], -13); air(s(17, .2), s(17, 5.2), -12, [(0, .4), (1.5, .8), (4.2, 1), (5, .5)], 0, .95)
for t, p in ((.5, -.6), (1.4, -.4), (2.6, .1)): put('cup rattles', room(cut(cups, .7, 1.3, .005, .2), .3, .2), s(17, t), -16, p)
for t, v, p, w in ((1.1, -15, -.5, 3), (1.6, -13, -.3, 0), (2.5, -13, .1, 1), (3.1, -15, .4, 0)): inhale(s(17, t), v, p, w)
put('bead curtain', room(cut(beadr, .8, 2.6, .01, .8), .5, .25), s(17, 4.92), -9, .1); smash(T, -2, 0, 1.1); wet(T, -6, 0, 1.0); inhale(T + .25, -12, .1, 2); put('ink drips', room(cut(drip, 4.6, 6.0, .01, .3), .4, .3), T + .7, -18)
# 18 the corks
cutoff(s(18), .05); yard(s(18), s(19), -28); birds(s(18, .6), -23, .6); drone(s(18), s(19), [(s(18), 0), (s(18, 2), .3), (s(19), 0)], -20); put('cork set down', room(add(norm(lp(tick[0], 1800)), norm(lp(hitw, 1200)) * .5), .35, .2), s(18, 3.3), -13, .2)
# 19 scrubbing
house(s(19), s(20), -31)
for i in range(3): put('brush', room(fl(cut(mop, 3.0, 3.6, .05, .15), 600, 7000), .3, .15), s(19, .15 + i * .62), -13, .3)
put('brush set down', room(lp(hitw, 1500), .3, .2), s(19, 2.1), -15, .3); put('drops', room(cut(drip, .3, 1.6, .01, .3), .5, .35), s(19, 2.5), -20, -.3); drone(s(19, 1.5), s(20), [(s(19, 1.5), 0), (s(19, 4), .5), (s(20), 0)], -17)
# 20 dry pen; pencil
ticks(s(20, .2), s(20, 6.3), -26, pan=-.5); put('pen in an empty bottle', room(cut(clink, 0, .4, .001, .1), .3, .2), s(20, .3), -17, .4); write_(s(20, 1.5), s(20, 2.1), -16, pencil=0); put('pen put down', room(tick[1], .3, .2), s(20, 2.75), -18, .5)
for a, b in ((3.3, 4.1), (4.1, 4.7), (4.7, 5.5), (5.6, 6.4)): write_(s(20, a), s(20, b), -15)
# 21 the last ink
drone(s(21), s(22), [(s(21), .2), (s(21, 2.5), .7), (s(21, 5.2), 1), (s(21, 5.5), 0), (s(22), 0)], -11); put('ink lands', room(speed(lp(tick[3], 2500), .45), .5, .35), s(21, 1.35), -9, .5)
for i in range(8): wet(s(21, 1.6 + i * .42), -19 + i * .8, .6 - i * .16, .5 + .05 * (i % 3))
breath(s(21, 2.4), -12, .5); strings(s(21, 2.8), 2.7, [(0, 0), (1.8, .5), (2.6, 1), (2.7, 0)], -15); hearts((s(21, 3.2), s(21, 3.9), s(21, 4.5), s(21, 5.0)), -13); cutoff(s(21, 5.5), .01); hit(s(21, 5.52) - .02, -12, .6)
done(D, plan)
