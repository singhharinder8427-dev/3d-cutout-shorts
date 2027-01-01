"""Sound of chapter 7. s(n, t) = second t of shot n, as in scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{os.path.dirname(D)}/house", D]
from snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t
# 1 the bolt
put('iron slides', shape(fl(speed(cut(scr, 2.5, 3.2), .8), 200, 4000), [(0, .2), (.3, 1)]), .36, -9); put('the bolt goes home', room(add(norm(lp(hitw, 1800)), norm(cut(latch, 0, .6, .002, .2)), norm(lp(thud, 260))), .9, .4), .71, -2); drone(.3, s(2), [(.3, 0), (2, .6), (s(2), .2)], -15); house(.8, s(6, 1.85), -30); ticks(1.4, s(2, 3.8), -24, pan=-.5)
# 2 his tools
for i, (t, p) in enumerate(((.3, -.5), (.9, -.2), (1.5, .1), (2.1, .4))): put('a tool laid straight', room(add(norm(lp(tick[i], 3000)), norm(cut(cups, .7, 1.0)) * .25), .4, .25), s(2, t), -14, p)
# 3 half past one
for i in range(4): put('his watch', room(tick[i], .25, .12), s(3, .1 + i * .4), -9 - 3 * (i > 2), -.3)
walk(s(3, .3), s(3, 3.6), .36, -17, .2, .4); put('the door', room(speed(cut(groan, .2, .9, .05, .1), 1.2), .6, .3), s(3, 3.45), -13, .3); put('the door shuts', room(add(norm(cut(slam, 0, 1.2, .003, .5)), norm(lp(body, 300)) * .6), 1.0, .4), s(3, 4.12), -4, .2)
# 4 lie still
for i in range(8): put('his pulse', lp(beat(), 300), s(4, .5 + i * .78), -13 + .3 * i, -.1)
ticks(s(4, .3), s(4, 6.8), -27, pan=.6); put('bed', room(speed(cut(creak, 0, .8), .9), .4, .25), s(4, 1.0), -21, -.2)
# 5 sheet, bed, boy
put('the sheet is pulled', speed(cut(flap, .2, 1.6, .02, .3), 1.0), s(5, .05), -8, .2); air(s(5), s(5, 1.5), -14, None, .3, 1.1); put('the bed moves', room(fl(speed(cut(scr, .3, 1.5, .05, .1), .7), 90, 3000), .6, .3), s(5, 1.72), -7); put('the floor shakes', shape(loop(lp(rum, 160), 1.1, .2), [(0, .3), (.8, 1), (1.1, 0)]), s(5, 1.7), -9); cutoff(s(5, 3.0), .02)
drone(s(5, 3.0), s(6), [(s(5, 3.0), .3), (s(5, 4.3), 1), (s(6), 0)], -11); put('he rises', speed(riser[int(.3 * SR):int(1.9 * SR)], 1.05), s(5, 3.0), -11); inhale(s(5, 3.2), -11, 0, 2)
# 6 the dust stops
cutoff(s(6), .03); house(s(6), s(6, 1.85), -28); write_(s(6, .3), s(6, 1.85), -14, .3); put('he cries quietly', cut(scared, 5.7, 7.2, .1, .3), s(6, .2), -21, -.5); cutoff(s(6, 1.85), .01); put('one thin ring', shape(room(speed(glass, .5), 2.0, .6)[:int(1.7 * SR)], [(0, 0), (.4, .6), (1.7, .4)]), s(6, 1.9), -24)
# 7 we turn our head
drone(s(7), s(8), [(s(7), .3), (s(7, 2), .6), (s(7, 4.7), 1), (s(8), 0)], -11); breath(s(7, .1), -8, .42, -.2); breath(s(7, 2.5), -7, .47, .2)
for t in (2.0, 2.75, 3.5, 4.2): put('boards bend under us', room(add(norm(lp(speed(cut(floorb, .75, 1.3), .7), 1500)), norm(lp(thud, 180)) * .8), .7, .35), s(7, t), -9, 0)
strings(s(7, 2.4), 2.6, [(0, 0), (1.8, .6), (2.5, 1), (2.6, 0)], -13); inhale(s(7, 4.3), -11, .1, 3)
# 8 the bottle
cutoff(s(8), .02); put('glass turns on wood', room(fl(speed(cut(broll, .5, 1.1), .6), 300, 6000), .5, .3), s(8, .3), -11, .2); put('it lets go', room(speed(lp(tick[3], 2500), .5), .5, .35), s(8, .75), -12, .2); air(s(8, .8), s(8, 2.5), -19, None, .1, .6); put('ink inside', room(cut(slosh, .35, 1.3, .02, .3), .5, .3), s(8, 1.1), -14, .2); air(s(8, 2.5), s(8, 3.65), -3, [(0, 0), (.9, 1), (1.12, .1)], .1, 1.15, 4500); smash(s(8, 3.72), -4, -.6, .95); wet(s(8, 3.74), -8, -.6); drone(s(8, .6), s(8, 3.6), [(s(8, .6), 0), (s(8, 3.5), 1), (s(8, 3.6), 0)], -14); put('he ducks', room(lp(body, 900), .4, .25), s(8, 3.35), -12)
# 9 slowly, past his ear
cutoff(s(9), .05); T = s(9, 3.35); drone(s(9), T, [(s(9), .4), (T - .1, 1), (T, 0)], -15); put('glass turns in the air', shape(room(fl(speed(W, .38), 90, 900), .8, .4)[:int(3.35 * SR)], [(0, .2), (1.6, 1), (2.4, .7), (3.35, .9)]), s(9), -14); glassy(s(9, .2), 3.1, -20, .45, 0); hearts((s(9, .5), s(9, 1.35), s(9, 2.2), s(9, 2.9)), -15, .5)
cutoff(T, .01); put('the wall', room(add(norm(lp(hitw, 1700)), norm(lp(thud, 300)), norm(speed(bone, .7)) * .5), .8, .35), T, -7, .5); put('plaster falls', shape(room(fl(speed(cut(eggc, 1.0, 3.0, .01, .5), .7), 300, 6000), .5, .25), [(0, 1), (1.6, 0)]), T + .1, -12, .5); put('glass on the floor', room(add(norm(lp(hitw, 900)), norm(tick[2]) * .4), .6, .3), T + .62, -8, .4)
# 10 toys
import random; R = random.Random(4); ST, PE = (.5, .15, 1.0, .7, 1.2, .35, 1.1, 1.35), (.5, .36, .42, .33, .4, .46, .38, .44)
for i in range(8):
    t = ST[i]; j = 0
    while t < 3.9: knock(s(10, t), (-10 if i == 0 else -14) - R.random() * 3, -.6 + .15 * i, .8 if i == 0 else 1.1 + .12 * i); t += PE[i]; j += 1
drone(s(10), s(11), [(s(10), .2), (s(10, 3.8), .9), (s(11), 0)], -15)
# 11 no trick
cutoff(s(11), .02); put('the bolt, hard', room(add(norm(lp(hitw, 1800)), norm(cut(latch, 0, .6, .002, .2))), .6, .3), s(11, .02), -4); yard(s(11, .1), s(12), -30); birds(s(11, 1.2), -26, -.6); put('his breath', lp(cut(scared, .2, 2.4, .05, .3), 2200), s(11, .2), -15, .1); put('a pencil snaps', room(speed(bone, 1.5), .3, .2), s(11, 1.95), -12, .2); hit(s(11, 4.75), -14, .5)
# 12 the club
cutoff(s(12), .02); put('the club', room(lp(cut(murG, 12.2, 18.1, .05, .3), 2200), .7, .35), s(12), -21); put('the Major laughs', room(cut(manl, 0, 1.95, .01, .1), .5, .25), s(12, .02), -6, .3); put('the Major laughs', room(speed(cut(manl, 0, 1.95, .02, .2), .94), .5, .25), s(12, 1.9), -7, .3); put('balls touch', room(speed(tick[4], 1.3), .4, .25), s(12, .25), -12, -.1); put('the red ball rolls', shape(fl(speed(cut(broll, .5, 2.4), .6), 120, 1500), [(0, 1), (2, 0)]), s(12, .3), -21); put('balls touch', room(speed(tick[5], 1.35), .4, .25), s(12, 2.2), -16, -.2); cutoff(s(12, 3.95), .15); ticks(s(12, 4.1), s(12, 5.7), -19, pan=.5); hit(s(12, 4.6), -15, .4)
# 13 three ways to walk
birds(s(13, .2), -21, .6); yard(s(13), s(14), -27)
for i in range(9): put('boots conquer the lane', room(add(norm(lp(step[i % 5], 1400)), norm(lp(hitw, 700)) * .7), .3, .18), s(13, .2 + i * .506), -8, 0)
walk(s(13, .35), s(13, 4.4), .58, -17, -.5); put('gossip', room(lp(cut(murC, 9.2, 10.8, .05, .3), 2600), .35, .2), s(13, 2.7), -19, .6)
# 14 two o'clock
cutoff(s(14), .03); birds(s(14, .3), -23, -.6); yard(s(14), s(15), -27); crickets(s(14), s(15), -33, .6); put('he tells it again', room(lp(cut(murG, 4.3, 8.1, .1, .4), 1800), .4, .2), s(14, .1), -17, .5); put('ice and lemon', room(cut(clink, 0, .6, .001, .2), .3, .2), s(14, 1.1), -19, .4); put('cane', room(cut(squeak, .85, 1.3), .4, .2), s(14, 2.5), -23, -.4)
# 15 tock
yard(s(15), s(15, .9), -28); cutoff(s(15, .95), .04)
for i in range(9): knock(s(15, 1.0 + (i + .78) / 1.9), -9 + .55 * i - 3 * (i % 3 != 0), -.3 + .05 * i, .78 if i % 3 == 0 else .95)
drone(s(15, 1.6), s(16), [(s(15, 1.6), 0), (s(15, 5), .8), (s(16), .5)], -15); put('wire creaks', room(speed(cut(squeak, .85, 1.3), 1.4), .4, .2), s(15, 3.0), -19); put('wire creaks', room(speed(cut(squeak, .85, 1.2), 1.5), .4, .2), s(15, 4.6), -17)
# 16 between its legs
drone(s(16), s(17), [(s(16), .5), (s(17), .6)], -16)
for i in range(4): knock(s(16, (i + .78 - .4) / 1.7 if i or 1 else 0), -5 - 2 * (i % 3 != 0), 0, .8 if i % 3 == 0 else .95)
for i in range(4): put('shoes go up', room(speed(cut(squeak, .9, 1.1), 1.3), .3, .2), s(16, .4 + i * .42), -21, -.5 + .33 * i)
# 17 it chooses
ticks(s(17, .2), s(17, 6.8), -29, pan=-.6)
for i in range(17): knock(s(17, (i + .78) / 2.62), -7 - 2.5 * (i % 3 != 0), -.6 + .07 * i, .8 if i % 3 == 0 else .95)
drone(s(17), s(18), [(s(17), .4), (s(17, 4), .6), (s(18) - .05, 1), (s(18), 0)], -14); inhale(s(17, 1.1), -18, -.4, 3); inhale(s(17, 2.6), -19, 0, 3); strings(s(17, 4.4), 2.6, [(0, 0), (1.9, .6), (2.5, 1), (2.6, 0)], -17)
# 18 trapped
cutoff(s(18, .42), .01); put('it slams into him', room(add(norm(lp(hitw, 1300)), norm(lp(body, 500)), norm(lp(thud, 260))), .5, .25), s(18, .45), -8); put('chair scrapes', room(cut(scr, 2.5, 3.0), .4, .2), s(18, .5), -14); inhale(s(18, .6), -9, .1, 3); put('wood strains', room(fl(speed(cut(groan, .2, 1.8, .1, .3), .7), 120, 3000), .4, .2), s(18, 1.2), -9); put('he pushes', lp(speed(cut(exh, .25, 1.5, .05, .3), .8), 1500), s(18, 1.5), -12); put('wood strains', room(speed(cut(creak, 0, 1.0), .7), .4, .2), s(18, 2.7), -10)
# 19 dinner
cutoff(s(19), .03); crickets(s(19), s(22), -29, .6); house(s(19), s(23), -32); ticks(s(19, .2), s(21, .4), -24, pan=-.5)
put('all spoons at once', room(cut(spoons, 0, .62, .003, .15), .4, .2), s(19, 1.1), -11); put('spoons', room(cut(spoons, 0, .62, .003, .15), .4, .2), s(19, 2.25), -14)
# 20, 21 a glass leans
for t in (.3, 1.1, 1.9): put('spoon on brass', room(speed(cut(spoons, 0, .62, .003, .15), 1.1), .35, .2), s(20, t), -15, .2)
put('water leans', room(cut(slosh, .35, 1.0, .02, .2), .4, .25), s(21, .1), -18, -.3); put('a glass falls over', room(cut(clink, 0, .8, .001, .3), .5, .25), s(21, .8), -6, -.2); put('water runs', cut(drip, .3, 1.4, .01, .3), s(21, .95), -18, -.2); put('the glass rolls', shape(room(cut(broll, .5, 2.2, .02, .2), .4, .2), [(0, .7), (1.3, 1), (1.6, .3)]), s(21, .9), -9, .1)
# 22 the salt dances
cutoff(s(22), .04); drone(s(22), s(23), [(s(22), .1), (s(22, 3), .6), (s(23), .4)], -18)
for i in range(13):
    t = (i + 1) / 3.5
    if t < 3.05: put('salt cellar taps', room(add(norm(speed(tick[i % 6], 1.25)), norm(cut(cups, .7, .9)) * .25), .3, .2), s(22, t), -9 - 2 * (i % 2), -.3 if i % 2 else .3)
put('it bows', room(cut(squeak, .9, 1.2), .4, .25), s(22, 3.05), -15); put('and stands', room(tick[1], .4, .25), s(22, 3.78), -12)
# 23 an arm across the table
put('silence rings', shape(room(speed(glass, .5), 2.0, .6)[:int(1.2 * SR)], [(0, 0), (1.1, 1), (1.2, .2)]), s(23), -25); a0 = s(23, 1.25); air(a0 - .1, a0 + 2.3, -11, [(0, .2), (.4, 1), (1.9, 1), (2.4, 0)], .1, .7)
for i in range(12):
    t = a0 + .12 + i * .165; p = -.7 + .12 * i; [lambda: put('brass crashes', room(speed(cut(pots, .5, 1.6, .002, .4), 1 + .06 * (i % 4)), .5, .25), t + .25, -11 - i % 3, p), lambda: smash(t + .3, -13, p, 1.1 + .03 * i), lambda: put('spoons fly', room(speed(cut(spoons, 0, .62, .003, .15), 1.2), .5, .25), t + .3, -12, p)][i % 3]()
put('the table groans', lp(body, 300), a0 + .2, -10); put('a last plate turns', shape(room(speed(cut(coinspin, .3, 2.2, .05, .5), .6), .8, .35), [(0, .6), (1.4, 1), (3, 0)]), s(23, 3.7), -14, .5); inhale(s(23, 2.1), -13, -.4, 1); inhale(s(23, 2.9), -13, .4, 0)
# 24 good night
cutoff(s(24), .05); house(s(24), s(26), -31); put('a last spoon', room(cut(spoons, 0, .62, .003, .15), .6, .3), s(24, .06), -13, .5); put('he stands up', room(cut(scr, 2.5, 3.1, .01, .1), .4, .2), s(24, .35), -12); cloth(s(24, 1.0), .4, -19); put('napkin', lp(tick[2], 1200), s(24, 2.12), -19); walk(s(24, 2.9), s(24, 4.2), .3, -12, .3, .9); put('the door', room(add(norm(cut(slam, 0, 1.0, .003, .4)), norm(lp(body, 300)) * .5), .8, .35), s(24, 4.5), -9, .8); put('he runs', lp(cut(barerun, 1.9, 2.9, .01, .3), 2000), s(24, 4.7), -15, .8)
# 25 an urgent case
for t in (.55, 1.0, 1.4): paperf(s(25, t), -15, -.1, 2.0 + t / 3, .35)
inhale(s(25, 1.85), -18, 0, 3); put('chair', room(cut(scr, 2.5, 3.0, .01, .1), .4, .2), s(25, 3.1), -13, -.3); put('the notebook stays', room(add(norm(lp(body, 1000)), norm(cut(paper, 2.0, 2.3)) * .3), .3, .2), s(25, 3.3), -12); put('he runs too', room(cut(barerun, 1.9, 4.2, .01, .6), .6, .3), s(25, 3.5), -12, -.7)
# 26 he has to sleep there
cutoff(s(26), .1); crickets(s(26), s(26, 5.6), -23); put('boots run away', shape(room(cut(runaway, 0, 2.5, .01, .5), .9, .4), [(0, 1), (2.4, .2)]), s(26, .1), -11, -.5); put('lanterns squeak', room(speed(cut(squeak, .85, 1.3), 1.5), .4, .2), s(26, .5), -21, -.5); tune(s(26, 2.9), 'E C', -25, .8); drone(s(26, 3.6), C[-1], [(s(26, 3.6), 0), (s(26, 5.2), .9), (C[-1], .2)], -13); breath(s(26, 3.9), -12, .45, .2); cutoff(s(26, 5.57), .02); put('the lamp goes out', room(lp(cut(puff, 1.1, 1.9, .02, .3), 3000), .8, .4), s(26, 5.5), -11); 
done(D, plan)
