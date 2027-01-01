"""Sound of chapter 9. s(n, t) = second t of shot n, as in scene.js. The fear goes out of the sound here; what stays is her tune."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{os.path.dirname(D)}/house", D]
from snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t
# 1 back to the beginning
for i in range(6): paperf(s(1, .38 + i * .36), -14 - i % 2, .2 - .05 * i, 2.0 + .25 * i, .5)
house(.2, s(2), -31); birds(1.9, -28, -.6)
# 2 two winters
house(s(2), s(3), -32); ticks(s(2, .2), s(2, 6.3), -25, pan=-.5); put('a cup jumps', room(cut(cups, .7, 1.2, .003, .2), .35, .2), s(2, .68), -14, -.2); put('a cup comes down', room(cut(clink, 0, .5, .001, .2), .35, .2), s(2, 1.3), -11, -.2); put('a curtain lifts', room(lp(speed(cut(flap2, 3.8, 4.6, .05, .3), .55), 2500), .5, .3), s(2, 1.9), -17, -.5); put('a spoon turns over', room(speed(cut(spoons, 0, .6, .003, .15), .9), .4, .25), s(2, 4.35), -17, .2); birds(s(2, 5.1), -25, .6)
# 3 a doorway; 4 a lamp
yard(s(3), s(4), -28); birds(s(3, .3), -21, .4); put('an ant goes home', shape(hp(cut(paper, 1.9, 2.9), 4500), [(0, .6), (1, .6)]), s(3, .8), -36, -.1); cutoff(s(4), .03); put('a lamp burns', shape(loop(lp(W, 300), 2.5, .5), [(0, 1), (2.5, 1)]), s(4), -30); drone(s(4), s(5), [(s(4), 0), (s(4, 1.5), .5), (s(5), 0)], -19)
# 5 the women stop talking
put('gossip', shape(room(lp(cut(murC, 9.2, 10.5, .05, .1), 2800), .35, .2), [(0, 1), (.95, .9), (1.05, 0)]), s(5), -15, .4); birds(s(5, .3), -24, -.5); yard(s(5), s(6), -28); walk(s(5, .2), s(5, 3.9), .56, -14, 0)
# 6 ninety years later
cutoff(s(6), .1); put('a machine hums', shape(loop(lp(rum, 220), 6.3, 1), [(0, 0), (.5, 1), (6.1, 1), (6.3, 0)]), s(6), -31); paperf(s(6, .35), -17, -.2, 3.6, .8); put('keys are typed', cut(typ, 2.6, 4.8, .01, .1), s(6, 3.2), -17, .2)
# 7 two question marks
house(s(7), s(8), -32); write_(s(7, .35), s(7, .95), -12, .2); put('dot', room(tick[1], .2, .12), s(7, 1.02), -18, .2); write_(s(7, 1.75), s(7, 2.3), -12, .25); put('dot', room(tick[2], .2, .12), s(7, 2.38), -17, .25)
# 8 old friends
put('the cloth is drawn away', speed(cut(flap, .2, 1.5, .03, .4), .9), s(8, .25), -12, .2)
for i, (t, x, k) in enumerate(((1.35, clink, .9), (1.9, cups, 1.3), (2.45, tick[2], .8), (3.0, keyd, 1.0), (3.45, coinsA, 1.1), (4.0, hitw, 1.3))): put('a thing of the film', room(lp(speed(cut(x, [0, .7, 0, 2.15, 4.5, 0][i], [.4, 1.0, .15, 2.45, 5.0, .25][i], .002, .12), k), 3500), 1.0, .5), s(8, t), -20, -.5 + .2 * i)
drone(s(8), s(9), [(s(8), 0), (s(8, 3), .5), (s(9), .8)], -18)
# 9 three blows
cutoff(s(9), .02); T = s(9, 1.35); drone(s(9), s(10), [(s(9), .6), (s(9, 5), 1), (s(10) - .6, .7), (s(10), 0)], -15); air(s(9, .5), T, -12, None, 0, 1.1, 4500); smash(T, -9, 0, 1.0); wet(T, -13, 0); air(s(9, 2.5), s(9, 3.05), -9, None, 0, 1.0); put('the table hits the chair', room(add(norm(lp(hitw, 1300)), norm(lp(body, 500)), norm(lp(thud, 260))), .5, .25), s(9, 3.03), -12); inhale(s(9, 3.15), -16, 0, 3); air(s(9, 4.75), s(9, 5.7), -12, [(0, 0), (.55, 1), (.95, .2)], 0, 1.2, 5000); put('the wall', room(add(norm(lp(hitw, 1700)), norm(lp(thud, 300))), .9, .4), s(9, 5.68), -10, .6)
# 10 everything drops away
cutoff(s(10), .03); warm(s(10, .6), s(12), -24); put('a breath, held', lp(speed(cut(exh, .25, 1.5, .2, .5), .6), 1100), s(10, .5), -22); tune(s(10, 3.0), 'E G', -24, .8, .1, 2.0)
# 11 the last inch
put('his hair on the floor', room(lp(cut(rustle, 4.5, 4.9, .05, .2), 2500), .3, .2), s(11, 1.15), -22); put('and let go', room(lp(tick[0], 900), .4, .3), s(11, 2.45), -19); tune(s(11, 1.3), 'E C', -19, .9, 0, 2.0)
# 12, 13 in two hands
yard(s(12), s(14), -32); tune(s(12, .6), 'G E', -24, .9, .1); warm(s(12), s(14), -25); put('cloth under fingers', room(lp(cut(rustle, 4.3, 5.2, .1, .3), 3000), .3, .2), s(13, .5), -20); tune(s(13, 2.0), 'E G A G', -21, .7, .1, 2.0); put('a little brother plays', shape(room(lp(cut(boyl, .3, 2.0, .1, .4), 3500), .6, .35), [(0, 0), (.6, 1), (1.7, 0)]), s(13, 3.1), -23, .5); put('a ball', room(lp(tick[3], 1500), .4, .25), s(13, 2.6), -22, .5)
# 14 two answers
cutoff(s(14), .1); house(s(14), s(16), -31); put('chalk, through the first', shape(room(speed(cut(chalk, 3.0, 3.6, .01, .05), .9), .3, .2), [(0, .6), (.3, 1), (.55, .3)]), s(14, 1.42), -7, -.1); put('chalk, through the second', shape(room(speed(cut(chalk, 3.0, 3.6, .01, .05), .85), .3, .2), [(0, .6), (.3, 1), (.55, .3)]), s(14, 3.87), -6, .1); drone(s(14, 1.9), s(15), [(s(14, 1.9), 0), (s(15), .4)], -18)
# 15 the third nail
drone(s(15), s(16), [(s(15), .4), (s(15, 3.2), .7), (s(16) - .2, .5), (s(16), 0)], -17); put('a picture on its nail', room(speed(cut(creak, 0, .8), 1.1), .7, .4), s(15, 3.1), -19, .1); tune(s(15, 4.0), 'E', -24, .7, .1, 2.0)
# 16 two hands with green bangles
cutoff(s(16), .15); birds(s(16, .1), -21, -.5); birds(s(16, 2.3), -24, .5); warm(s(16), s(18), -21); put('glass bangles', room(speed(cut(cups, .7, 1.25), 1.9), .5, .3), s(16, .3), -16, -.2); put('glass bangles', room(speed(cut(cups, .7, 1.25), 2.0), .5, .3), s(16, 2.2), -18, .2); put('he laughs', room(cut(boyl, .3, 2.9, .05, .5), .4, .2), s(16, 1.1), -12, .1); tune(s(16, .4), 'E G A G - E', -17, .62, .1, 1.8)
# 17 get up
birds(s(17, .2), -23, .6); put('the sheet slides', speed(lp(cut(flap, .2, 1.4, .05, .4), 5000), .95), s(17, .4), -12, .2); put('he pulls it back', speed(cut(flap2, 3.8, 4.3, .01, .15), 1.1), s(17, 1.58), -14, -.1); put('the sheet slides', speed(lp(cut(flap, .2, 1.5, .05, .4), 5000), .85), s(17, 2.35), -13, .3); put('he laughs', room(cut(boyl, 2.9, 4.6, .05, .4), .4, .2), s(17, 1.8), -15, -.1); tune(s(17, .3), 'D C - E G', -19, .7, .1, 1.8)
# 18 the same open mouth, no word
for i in range(4): put('one house, another', room(tick[i], .5, .3), s(18, i * 1.22), -15); put('a room rings with it', shape(room(speed(glass, [.8, .9, 1.0, 1.2][i]), 1.6, .6)[:int(1.1 * SR)], [(0, 0), (.45, .2), (.6, 1), (1.1, .1)]), s(18, i * 1.22), -20 + i * .7)
birds(s(18, .1), -27, -.5); warm(s(18), s(19), -25)
# 19 three seconds of nothing
cutoff(s(19), .25); put('the picture turns', shape(room(lp(speed(cut(creak, 0, .9), .55), 2200), .9, .45), [(0, .5), (.7, 1), (1.6, .2)]), s(19, 1.05), -20, .05); put('it hangs still', room(lp(tick[2], 1200), .6, .4), s(19, 2.72), -19); warm(s(19, 3.3), s(21), -19); tune(s(19, 4.0), 'E G', -17, .8, .1, 2.2)
# 20 her two boys
tune(s(20, .3), 'A G - E D C', -18, .75, .1, 2.2); put('into her eyes', shape(room(lp(speed(riser[int(.3 * SR):int(1.9 * SR)], .5), 1500), .8, .4), [(0, 0), (2.6, 1), (3.1, 0)]), s(20, .5), -19); tune(s(20, 4.4), 'E G', -20, .8, .1, 2.0); hearts((s(20, 3.6), s(20, 4.5)), -20, 0)
# 21 a question
cutoff(s(21), .2); ticks(s(21, .2), s(21, 3.8), -27, pan=-.5); put('wooden stamp taken', room(lp(hitw, 1800), .3, .2), s(21, .5), -16); put('ink pad', room(lp(body, 1100), .2, .12), s(21, 1.24), -13, -.4); put('the stamp comes down', room(add(norm(lp(hitw, 1500)), norm(lp(thud, 300)) * .8), .4, .25), s(21, 2.26), -4)
# 22 the same night
thunderc(s(22, .25), -5, 0, 2.2); rainb(s(22), s(23), -21, 3000, [(0, 1), (1.4, .8), (3, .45), (6.8, .4)]); cloth(s(22, 1.0), .6, -24); warm(s(22, 1.2), s(23), -20); tune(s(22, 1.5), 'E G A G - E D', -17, .72, .05, 2.4); put('he sleeps', lp(speed(cut(exh, .25, 1.5, .2, .5), 1.05), 1600), s(22, 4.6), -24)
# 23 two palms
put('they hold the door', shape(lp(cut(scared, .2, 3.2, .1, .5), 2600), [(0, 1), (2.2, .8), (3, 0)]), s(23), -13); put('the door strains', shape(room(fl(speed(cut(groan, .2, 2.0, .05, .6), .7), 120, 3000), .5, .25), [(0, 1), (2.0, .8), (2.7, 0)]), s(23, .1), -10); put('hands on wood', room(lp(body, 700), .4, .25), s(23, .3), -11, -.3); put('hands on wood', room(lp(body, 700), .4, .25), s(23, 1.1), -13, .3)
warm(s(23, 2.6), s(24, .8), -17); put('a small palm', room(lp(tick[0], 800), .5, .35), s(23, 3.0), -17); hearts((s(23, 3.3), s(23, 4.1), s(23, 4.9)), -12, 0); tune(s(23, 3.1), 'E G A', -15, .75, .05, 2.6)
# 24 her place is laid
ticks(s(24, .4), s(24, 4.2), -27, pan=-.5); tune(s(24, .6), 'G - E D C', -18, .85, .1, 2.4)
# 25 where are the keys?
cutoff(s(25), .15); put('a fridge, next door', shape(loop(lp(rum, 180), 5.5, 1), [(0, 0), (.4, 1), (5.5, 1)]), s(25), -29)
for t in (.3, .75, 1.2): put('he pats the blanket', lp(add(norm(body), norm(cut(rustle, 4.5, 4.8)) * .5), 1500), s(25, t), -14, -.2)
for t in (2.3, 2.75, 3.2): put('he pats the desk', room(lp(tick[int(t * 3) % 6], 1800), .25, .15), s(25, t), -14, .1)
for t in (4.3, 4.75, 5.15): cloth(s(25, t), .35, -14, .2)
put('water leans', room(cut(slosh, .35, 1.0, .05, .3), .4, .3), s(25, 2.6), -22, .5); drone(s(25, 2.4), s(26), [(s(25, 2.4), 0), (s(26), .5)], -18)
# 26 do not say it
put('the room', shape(loop(lp(rum, 160), 3.5, 1), [(0, 1), (2.2, .8), (2.4, 0), (3.5, 0)]), s(26), -29); drone(s(26), s(27), [(s(26), .4), (s(26, 2.3), .7), (s(26, 2.5), .1), (s(27), 0)], -16); put('a board, behind us', room(lp(speed(cut(floorb, .75, 1.4), .7), 1500), 1.2, .5), s(26, 1.1), -14, -.7); breath(s(26, 1.6), -14, .45, -.4); inhale(s(26, 2.75), -17, .2, 3)
# 27 gently
put('the keys, in the air', shape(room(hp(speed(cut(keyst, .9, 2.7, .05, .4), .8), 1200), .9, .45), [(0, 0), (.6, .6), (1.9, .3), (2.2, 0)]), s(27, .55), -19, -.3); put('the keys are laid down', room(add(norm(speed(cut(keysd, .22, .7, .002, .2), .9)), norm(lp(tick[2], 1500)) * .5), .6, .35), s(27, 3.5), -10, -.2); tune(s(27, 3.9), 'E C', -18, .85, 0, 2.0); breath(s(27, 4.3), -18, .42, -.3); cutoff(s(27, 5.85), .03)
done(D, plan)
