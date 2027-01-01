"""Sound of chapter 8. s(n, t) = second t of shot n, as in scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{os.path.dirname(D)}/house", D]
from snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t
# 1 four months
rainb(0, 1.2, -17, 6000, [(0, .3), (.3, 1), (.9, .8), (1.2, 0)]); put('autumn wind', shape(loop(fl(W, 150, 1400), 2.4, .6), [(0, 0), (.6, .8), (2.2, 1), (2.4, 0)]), .8, -23, .3)
for i in range(5): put('a cork', room(add(norm(lp(tick[i], 1800)), norm(lp(hitw, 1200)) * .5), .35, .2), .75 + i * .12, -16, .1)
for i in range(13): put('corks', room(lp(tick[i % 6], 2000), .35, .2), 1.6 + i * .07, -19, -.4 + .06 * i)
for i in range(5): put('a leaf', hp(cut(paper, 1.9, 2.1), 2500), .7 + i * .4, -30, .6)
# 2 the cook goes
birds(s(2, .2), -25, .6); house(s(2), s(3), -31); cloth(s(2, 1.2), .5, -20, .2); walk(s(2, 1.7), s(2, 4.9), .42, -15, .2, .6); put('she coughs', room(cut(cough, .95, 2.5, .02, .3), .4, .2), s(2, 3.24), -9, -.3); put('his brass pot', room(cut(clink, 0, .5, .001, .2), .4, .25), s(2, 2.0), -21, .3); put('wages', room(speed(cut(coinsA, 4.5, 5.1, .002, .2), 1.1), .3, .2), s(2, 3.05), -18, -.1)
# 3 half a roti
house(s(3), s(4), -31); ticks(s(3, .2), s(3, 1.6), -24, pan=-.5); cutoff(s(3, 1.75), .03); put('something tears, softly', room(hp(cut(paper, 2.0, 2.35), 900), .3, .2), s(3, 1.93), -14); put('silence rings', shape(room(speed(glass, .5), 2.0, .6)[:int(2.2 * SR)], [(0, 0), (.6, .8), (2.1, .2)]), s(3, 2.3), -25); drone(s(3, 2.2), s(4), [(s(3, 2.2), 0), (s(3, 3.6), .7), (s(4), 0)], -16)
# 4 thread, flame, ash
cloth(s(4, .2), .7, -17); put('the amulet', room(speed(tick[4], 1.4), .5, .3), s(4, 1.0), -16); put('temple bell', room(cut(hbell, .1, 1.5, .002, .7), 1.2, .45), s(4, 2.15), -15); put('temple bell', room(cut(hbell, .1, 1.5, .002, .7), 1.2, .45), s(4, 2.95), -18); put('ash is blown', lp(cut(puff, 1.1, 1.95, .02, .25), 5000), s(4, 3.95), -10); put('ash falls', hp(cut(paper, 1.9, 2.7), 4200), s(4, 4.3), -27)
# 5 the flame leans
warm(s(5), s(5, 3.0), -23); house(s(5), s(6), -32); put('bell, dying away', shape(room(speed(cut(hbell, .1, 2.0, .05, .9), .5), 2.0, .55), [(0, .6), (3, 0)]), s(5), -20); breath(s(5, 2.6), -13, .42, .3); put('somebody sits down', room(lp(speed(cut(creak, 0, .9), .6), 1500), .8, .4), s(5, 3.1), -14, .4); drone(s(5, 2.9), s(6), [(s(5, 2.9), 0), (s(5, 4.3), .8), (s(6), 0)], -14)
# 6 his voice fills the house (a low hum, no words)
cutoff(s(6), .05); put('low hum of a prayer', shape(add(norm(loop(lp(speed(didg, 1.0), 1200), 4.5, .8)), norm(loop(lp(speed(didg2, 1.5), 1500), 4.5, .8)) * .4), [(0, 0), (1.3, .2), (2.2, 1), (4.45, 1), (4.5, 0)]), s(6), -11)
for t in (.3, 1.6, 2.9, 4.1): put('small bell', room(speed(cut(hbell, .1, 1.0, .002, .5), 1.5), 1.0, .4), s(6, t), -20, .3)
put('beads', room(speed(cut(beadr, .8, 1.3), 1.4), .3, .2), s(6, 2.0), -24, .1)
# 7 the cup
cutoff(s(7), .008); T = s(7, 2.15)
for i in range(7): put('a crack runs', room(speed(bone, 2.0 + .1 * i), .5, .35), s(7, .95 + i * .17), -20 + i * 1.6, -.3 + .1 * i)
put('the cup bursts', room(speed(cut(sh2, .2, 2.4, .001, .6), .8), 1.4, .45), T, -1); put('the cup bursts', room(add(norm(lp(hitw, 900)), norm(lp(thud, 200))), 1.2, .4), T, -4); put('china hangs in the air', shape(room(speed(cut(shslow, 0, 2.6, .002, .8), .5), 1.8, .5)[:int(4.2 * SR)], [(0, .8), (3, .5), (4.2, 0)]), T + .05, -9); drone(T, s(8), [(T, .9), (T + 2, .6), (s(8), 0)], -14); put('tea hangs', lp(speed(cut(slosh, .35, 2.0, .1, .4), .4), 900), T + .3, -17)
# 8 it answers
cutoff(s(8), .05); ticks(s(8, .3), s(8, 6.3), -28, pan=-.5)
for i in range(6): put('splinters on paper', room(hp(speed(cut(sh3, .44, .7, .002, .1), 1.9), 2500), .2, .1), s(8, .2 + i * .15), -23, .1)
for a, b in ((1.5, 2.3), (2.3, 2.9), (2.9, 3.6), (4.3, 5.0)): write_(s(8, a), s(8, b), -15)
write_(s(8, 5.3), s(8, 5.9), -10); hit(s(8, 5.9), -13, .6); drone(s(8, 4.2), s(9), [(s(8, 4.2), 0), (s(8, 6), .8), (s(9), .5)], -16)
# 9 who laid it?
drone(s(9), s(10), [(s(9), .5), (s(10), .3)], -18); ticks(s(9, .2), s(9, 2.9), -23, pan=-.5); put('a chair, moved a little', room(fl(speed(cut(scr, 2.5, 3.0), .8), 100, 2500), .8, .4), s(9, 1.3), -15, -.2)
# 10 the chalk stands up
drone(s(10), s(11), [(s(10), .3), (s(10, 3), .6), (s(10, 4.9), 1), (s(11), .2)], -14); put('breath of six', lp(cut(scared, .2, 3.0, .3, .5), 1500), s(10, .3), -22); put('chalk stands up', room(speed(cut(chalk, 3.0, 3.3, .01, .05), .7), .5, .3), s(10, 3.25), -14); put('chalk stands up', room(tick[3], .5, .3), s(10, 4.05), -13); inhale(s(10, 4.0), -14, .2, 1)
# 11 it writes
for i, t in enumerate((.15, .42, .7, 1.0, 1.3, 1.62, 1.95, 2.2)): put('chalk writes', room(speed(cut(chalk, 3.0, 3.3, .01, .04), .95 + .1 * (i % 3)), .3, .18), s(11, t), -8 - i % 2, .05)
drone(s(11), s(12), [(s(11), .4), (s(12), .2)], -18)
# 12 our horse
cutoff(s(12), .06); paperf(s(12, .05), -19, 0, 3.6, .7); put('children, long ago', shape(room(lp(speed(cut(kids, .6, 3.4, .2, .8), .8), 1600), 1.8, .6), [(0, 0), (1, .8), (3.4, 0)]), s(12, .3), -24, -.3); tune(s(12, 1.0), 'E G - E', -26, .8); put('wooden wheels', room(lp(cut(toy, .5, 1.6, .05, .3), 2500), .9, .5), s(12, 2.5), -24, .4)
# 13 nobody speaks
cutoff(s(13), .05); put('chalk drops', room(add(norm(tick[3]), norm(lp(tick[1], 2000)) * .6), .6, .35), s(13, .03), -9); put('chalk rolls', shape(room(fl(speed(cut(broll, .5, 1.0), 2.0), 1200, 8000), .4, .25), [(0, 1), (.25, 0)]), s(13, .15), -20); put('silence rings', shape(room(speed(glass, .5), 2.0, .6)[:int(3.6 * SR)], [(0, 0), (1, 1), (3.5, .6)]), s(13, .3), -23)
for t, v, p, w in ((.7, -19, -.5, 3), (1.15, -17, -.1, 1), (1.6, -15, .4, 0)): inhale(s(13, t), v, p, w)
# 14 one stands
drone(s(14), s(15), [(s(14), .3), (s(14, 1.6), 1), (s(15), .2)], -17); put('cloth on the wall', room(lp(speed(cut(flap2, 3.8, 4.5, .05, .3), .5), 900), .9, .45), s(14, .8), -18, .2); hit(s(14, 1.9), -16, .7); breath(s(14, .9), -14, .5)
# 15 the glass cracks
house(s(15), s(16), -31); drone(s(15, 1.0), s(15, 5.0), [(s(15, 1), 0), (s(15, 4.9), .7), (s(15, 5), .2)], -17); ticks(s(15, .3), s(15, 4.7), -27, pan=.5); put('the glass cracks across', room(add(norm(speed(bone, 1.3)), norm(hp(cut(sh3, .44, .75, .001, .15), 1500)) * .7), .7, .35), s(15, 5.0), -4); put('the glass cracks across', room(speed(bone, 1.9), .6, .35), s(15, 5.2), -12, .2)
# 16 four beds
rainb(s(16), s(18), -25, 2200, [(0, 0), (.8, 1), (9.5, 1)])
for t, p in ((.3, -.4), (2.4, .2), (4.0, .4)): put('a bed', room(speed(cut(creak, 0, .9), .85), .5, .3), s(16, t), -22, p)
ticks(s(16, .2), s(16, 4.8), -23, pan=0); put('somebody swallows', lp(cut(scared, 5.7, 6.7, .1, .3), 1500), s(16, 1.4), -24)
# 17 these two sleep
for t in (.4, 2.5): put('she sleeps', lp(speed(cut(exh, .25, 1.6, .2, .6), .75), 1200), s(17, t), -23, -.1); put('he sleeps', lp(speed(cut(exh, .25, 1.5, .2, .5), 1.05), 1600), s(17, t + .9), -26, .1)
# 18 lightning
rainb(s(18), s(20), -22, 5000); thunderc(s(18, .42), -11, .1, 2.4); put('flash', hp(cut(thunder, 4.4, 4.7, .001, .1), 2500), s(18, .4), -15); cutoff(s(18, 2.95), .03); rainb(s(18, 2.95), s(20), -23, 5000); thunderc(s(18, 3.07), -11, 0, 2.2); hit(s(18, 3.1), -15, 1); strings(s(18, 3.0), 1.95, [(0, .3), (1.6, 1), (1.9, 1), (1.95, 0)], -18); drone(s(18, .9), s(18, 2.95), [(s(18, .9), 0), (s(18, 2.9), .8), (s(18, 2.95), 0)], -15)
# 19 three flashes
for t, d in ((.3, -14), (2.3, -13), (4.5, -6)): thunderc(s(19, t), d, .1, 1.75); hit(s(19, t), d - 4, 1)
drone(s(19), s(20), [(s(19), .4), (s(19, 4), .8), (s(20) - .05, 1), (s(20), 0)], -17); breath(s(19, 2.5), -13, .5, .2); breath(s(19, 4.3), -9, .45, 0); strings(s(19, 4.4), 2.05, [(0, .2), (1.8, 1), (2.0, 1), (2.05, 0)], -14)
# 20 dark
cutoff(s(20), .01); rainb(s(20), s(21, .4), -24, 1600); put('a hand on the glass', room(add(norm(lp(body, 900)), norm(cut(squeak, .9, 1.1)) * .2), .5, .3), s(20, 1.0), -12, -.2); hearts((s(20, .5), s(20, 1.3), s(20, 2.0)), -13, 1)
# 21 at the glass
thunderc(s(21, .4), -13, 0, 3.2); hit(s(21, .4), -15, 1); put('strings strike', speed(cut(v1, .05, 1.6, .001, .5), .5), s(21, .42), -18); rainb(s(21, .4), s(22), -23, 4000); drone(s(21, .4), s(22), [(s(21, .4), 1), (s(21, 2.5), .5), (s(22), .2)], -17); put('her palm slides on the glass', room(speed(cut(squeak, .9, 1.5, .05, .2), .8), .5, .3), s(21, 2.1), -16, .3); breath(s(21, 1.0), -17, .42, 0); breath(s(21, 3.3), -12, .42, 0)
# 22 what she sees: outside
rainb(s(22), s(23), -12, 9000); put('rain on cloth', loop(canvas, 3.5, .5), s(22), -20, -.4); tune(s(22, .7), 'E G E', -24, .9, .2, 1.8, .7); thunderc(s(22, 1.9), -15, .4, 1.5)
# 23 a drawing: all the fear stops
cutoff(s(23), .02); birds(s(23, 1.9), -25, .6); house(s(23), s(25), -32); write_(s(23, .05), s(23, .85), -12); put('pencil put down', room(tick[1], .3, .2), s(23, 1.58), -11, .2); put('pencil rolls', shape(room(fl(speed(cut(broll, .5, 1.1), 1.8), 800, 7000), .3, .2), [(0, 1), (.35, 0)]), s(23, 1.66), -19, .2)
# 24 the record
paperf(s(24, .05), -12, -.2, 3.6, .7); put('a finger on paper', shape(hp(cut(paper, 1.9, 2.9), 1800), [(0, .5), (.9, .5), (1.0, 0)]), s(24, 1.1), -25); put('the finger stops', room(lp(tick[0], 1200), .3, .2), s(24, 2.35), -15); drone(s(24, 1.2), s(25), [(s(24, 1.2), 0), (s(25), .7)], -17)
# 25 somebody
drone(s(25), s(26), [(s(25), .5), (s(25, 3.5), .8), (s(25, 4.7), 1), (s(26) - .1, .9), (s(26), 0)], -15); put('glass and silver turn', shape(room(speed(cut(beadr, .8, 5.0, .2, .6), .5), 1.6, .5)[:int(5.5 * SR)], [(0, .3), (3.5, .8), (4.4, 1), (5.5, 0)]), s(25), -20); glassy(s(25, .1), 4.6, -18, .7, .3); put('swell', speed(riser[int(.3 * SR):int(1.9 * SR)], .55), s(25, 1.8), -16); hit(s(25, 4.5), -14, 1)
# 26 each of them has seen it
cutoff(s(26), .01)
for i, (t, w) in enumerate(((0, 3), (.85, 1), (1.7, 3), (2.55, 0))): put('tick', room(tick[i], .8, .45), s(26, t), -10); inhale(s(26, t + .2), -12, -.3 + .2 * i, w); drone(s(26, t), s(26, t + .84), [(s(26, t), .4 + .1 * i), (s(26, t + .8), .8), (s(26, t + .84), 0)], -14)
tune(s(26, 3.55), 'E C', -20, .65, 0, 1.2); cutoff(C[-1] - .05, .04)
done(D, plan)
