#!/usr/bin/env python3
"""Sound of chapter 2 (90 s): out/sound.wav, out/mix.wav, captions.ass. Times = chapter seconds, the ones of scene.js."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{os.path.dirname(D)}/house', D]
from snd import *; import plan; start(90)
# 1 a bright street. The film breathes out
put('street air', shape(loop(fl(wind[:int(2.4 * SR)], 200, 1800), 4.9, 1), [(0, 0), (.6, 1), (4.3, .8), (4.9, 0)]), 0, -27); put('birds', shape(room(chirp2, .6, .3), [(0, 1), (3.4, 1)]), .35, -20, .5); put('birds', room(cut(chirp, 0, 1.6), .6, .3), 2.5, -23, -.5)
for k, u in enumerate(np.arange(.15, 4.4, .27)): p = -.9 + u / 4.5 * 1.7; put('hooves', room(speed(step[k % 5], 1.5 + .2 * (k % 2)), .3, .2), u, -16 - 5 * abs(u - 2.5) / 2.5, max(-1, min(1, p)))
put('cart', shape(cut(horse, .8, 3.0, .1, .2).repeat(1), [(0, .6), (1, 1), (2.2, .5)]), .9, -14, -.3); put('cart rattles on', shape(loop(cut(horse, 1.0, 2.9, .05, .1), 2.2, .2), [(0, .8), (2.2, 0)]), 2.9, -18, .6); put('pigeons go up', speed(pige, 1), .78, -10, .1); put('pigeons go up', speed(cut(flap2, 0, 1.6, .02, .5), 1.5), 1.0, -15, .3)
put('shutter creaks', room(speed(cut(creak, 0, .9), 1.1), .7, .4), 3.33, -12, .2); put('shutter knocks', room(lp(hitw, 2600), .7, .45), 4.28, -13, .2)
# 2 books; a pen that rolls by itself
put('room, quiet', shape(loop(air0 := lp(speed(wind[:int(2.4 * SR)], .5), 700), 13, 1.2), [(0, 0), (.3, 1), (12.6, 1), (13, 0)]), 4.5, -31); put('page', room(cut(paper, 1.85, 2.5), .3, .15), 4.95, -17); put('he is pleased', cut(scared2, .95, 1.6, .02, .2), 6.05, -19); put('pen rolls', shape(room(fl(cut(broll, .55, 1.2), 400, 5000), .3, .2), [(0, .3), (.3, 1), (.65, .4)]), 6.45, -14, .15); put('pen stops', room(speed(tick[0], .6), .3, .2), 7.22, -14, .1)
# 3 the book goes in. The book comes out
put('book on the shelf', shape(loop(fl(cut(scr, 2.55, 3.35), 200, 2400), 1.5, .15), [(0, .2), (.5, .8), (1.4, 1), (1.5, 0)]), 9.9, -14, .1); put('book knocks home', room(add(norm(lp(body, 800)), norm(lp(hitw, 1600)) * .5), .6, .35), 12.3, -9); put('sleeve', cut(rustle, 4.5, 5.2, .03, .3), 12.8, -20, .4)
drone(13.6, 18, [(13.6, 0), (15.3, .25), (16.3, .9), (17.45, 1), (17.5, 0), (18, 0)]); put('book slides out', shape(room(fl(speed(cut(scr, 17.3, 18.1), .8), 150, 2200), .8, .4), [(0, .2), (.5, 1), (.9, .3)]), 15.55, -8); put('book, one more', room(lp(speed(hitw, .9), 1500), .9, .5), 16.75, -12); breath(16.0, -17, .6)
# 4 her two books
put('page', room(cut(paper, 5.0, 5.9), .3, .15), 18.3, -12, -.3); put('pen', shape(room(hp(cut(pen, 5.6, 7.6, .05, .15), 300), .35, .15), [(0, .8), (1.9, 1)]), 19.6, -15, .3); put('birds', room(cut(chirp, 0, 1.6), .8, .4), 17.7, -28, -.6)
# 5 the class
put('college bell', room(cut(hbell, 0, 3.2, .002, 1), 1.0, .4), 21.42, -19, .5); put('chalk', room(cut(chalk, 3.0, 3.9), .6, .3), 21.55, -11, -.2); put('chalk', room(cut(chalk, 9.3, 10.1), .6, .3), 22.52, -10, -.2); put('chalk', room(cut(chalk, 11.9, 12.8), .6, .3), 23.62, -10, -.2); put('back bench laughs', shape(room(cut(kids, 1.9, 4.9, .3, .02), .6, .3), [(0, 0), (.8, .7), (2.4, 1), (2.72, 1), (2.78, 0)]), 22.3, -14, .2); put('she turns', cut(flap2, 3.8, 4.1, .002, .1), 24.85, -14); put('bench creaks, they sit up', room(cut(squeak, .85, 1.3), .7, .4), 25.1, -15, -.3)
# 6 dusk
put('crickets', shape(loop(hp(crick, 1500), 10, 1), [(0, 0), (.3, 1), (4.4, 1), (9.2, .8), (10, 0)]), 27.5, -26, -.4); drone(27.5, 32.2, [(27.5, .1), (29.6, .2), (30.5, .6), (31.5, .3), (32.2, 0)], -14); put('whispering', shape(room(cut(whisp, 5.6, 9.6, .2, .5), .5, .25), [(0, .8), (2.5, 1), (4, .2)]), 27.55, -15, -.6)
for k in range(8): put('her steps', lp(step[k % 5], 1200), 27.7 + k * .55, -21, .1)
put('small bell', room(speed(cut(hbell, 0, 1.4, .002, .6), 1.9), .8, .4), 29.9, -19, .4); put('page', cut(paper, 2.0, 2.5), 31.2, -21)
# 7 the flame
put('lamp', shape(loop(hp(speed(rum, 2), 300), 9.5, .5), [(0, .3), (9.5, .3)]), 32, -38); put('cap off the pen', room(speed(tick[1], .8), .2, .1), 33.0, -18); put('something goes by', shape(lp(cut(speed(wind, .7), .3, 2.4, .2, .8), 1500), [(0, 0), (.35, 1), (.9, .5), (1.5, 0)]), 34.05, -9, -.5); put('flame flutters', speed(cut(flap, .3, 1.0, .02, .3), 1.8), 34.2, -19, .3); put('she breathes in', speed(cut(gaspw2, .35, 1.1, .02, .2), 1.0), 34.66, -15, -.1); hit(34.45, -13, .5); drone(33.9, 41.8, [(33.9, 0), (34.5, .6), (36.4, .3), (39.6, .35), (40.5, .9), (41.55, .9), (41.6, 0), (41.8, 0)], -13)
# 8 the diary writes itself
for k in range(8): put('pen, fast', room(hp(cut(pen, 5.6 + .28 * k, 5.95 + .28 * k, .01, .04), 400), .3, .15), 36.9 + k * .32, -13, -.25 if k < 4 else .25)
put('paper lifts', shape(room(cut(paper, 3.6, 4.4), .5, .25), [(0, .3), (.8, .6)]), 40.05, -17, .2); put('the page turns', room(speed(cut(paper, 5.0, 6.2, .02, .3), .8), .7, .35), 40.65, -7.5, .0); breath(40.3, -13, .55, .4)
# 9 the boy. Warm
put('birds', room(chirp2, .8, .4), 41.7, -25, .5); put('birds', room(chirp2, .8, .4), 47.2, -27, .5)
for a, b in ((42.15, .55), (43.05, .5), (43.85, .6)): put('toy wheels', shape(room(loop(toy, b + .1, .1), .3, .2), [(0, .3), (b / 2, 1), (b, 0)]), a, -15, .25)
put('toy hops', room(speed(thud, 1.9), .3, .2), 45.06, -15, .25); put('boy giggles', room(cut(boyl, 2.1, 3.0, .02, .2), .4, .2), 44.85, -12, .1); put('boy hums', shape(cut(boyl, 4.6, 5.0, .05, .2), [(0, .4), (.4, .2)]), 42.5, -22, .1)
# 10 the bright room, and he outside it
put('they laugh, behind a wall', shape(lp(room(cut(chuck, .05, 2.6), .9, .5), 1100), [(0, 1), (2.5, .5)]), 46.35, -15, .5); put('plates', lp(room(spoons, .7, .5), 2500), 46.8, -23, .6); put('plates', lp(room(spoons, .7, .5), 2500), 48.2, -24, .6); put('his breath', cut(scared, 5.7, 7.2, .1, .4), 47.9, -21, -.4)
# 11 garlands; a hand
drone(49.7, 56, [(49.7, .1), (51, .28), (52.6, .1), (55.5, .05), (56, 0)], -15, (.75, 1.0)); put('boy sniffs', room(speed(cut(wh, .35, .8), 1.15), .4, .2), 52.55, -18, -.2); put('sari', cut(rustle, 4.5, 5.3, .05, .3), 52.7, -19, .4); put('he takes her hand', lp(cut(flap2, 3.8, 4.1, .002, .1), 1300), 54.42, -14); put('he breathes out', speed(cut(exh, .25, 1.5, .05, .4), 1.25), 54.7, -17, -.2)
# 12 her eyes. Everything drops away
drone(55.8, 62.7, [(55.8, 0), (57.5, .3), (60.8, .75), (61.02, .9), (61.06, .15), (62.3, .35), (62.7, 0)]); glassy(56.6, 5.2, -15); put('high strings, far', shape(loop(cut(speed(v1, .5), .4, 9.5, .3, .5), 4.4, 1.5), [(0, 0), (3, .6), (4.3, 1), (4.4, 0)]), 56.65, -21, -.3); put('whispers', shape(room(lp(cut(speed(whisp, .8), 5.6, 9.6, .5, .8), 2600), 1.2, .5), [(0, .2), (3, 1), (4.3, 1), (4.5, 0)]), 56.6, -20, -.5); hit(61.05, -6); put('bowed metal', shape(room(speed(bowed, .5), 1.6, .5)[:int(2.4 * SR)], [(0, 1), (1.3, .6), (2.4, 0)]), 61.05, -14, .2)
# 13 dinner. A chair
ticks(62.6, 67.6, -24, pan=-.5)
for t, p in ((62.5, -.5), (62.95, .2), (63.15, -.5), (63.7, -.1)): put('spoon on a plate', room(spoons, .5, .3), t, -16, p)
put('spoon put down', room(speed(spoons, .8), .6, .35), 64.15, -12, -.1); put('chair leg on the tiles', room(fl(speed(cut(scr, 4.3, 4.9, .01, .05), .9), 180, 4000), .9, .4), 66.1, -5.5, .55); put('chair leg, again', room(fl(speed(cut(scr, 8.1, 8.7, .01, .05), .8), 180, 4000), .9, .4), 66.64, -6.5, .6); hit(66.1, -14, .4); put('boy gasps', room(speed(child[2], 1.05), .4, .2), 66.42, -15, .2)
# 14 the brother: daylight again
put('yard air', shape(loop(fl(wind[:int(2.4 * SR)], 200, 1800), 5.8, 1), [(0, .6), (5.6, .6), (5.8, 0)]), 68, -28); put('birds', room(chirp2, .6, .3), 68.1, -19, .6); put('birds', room(chirp, .6, .3), 70.7, -24, -.6); put('washing in the wind', shape(loop(cut(flap, .3, 2.6), 5.5, .3), [(0, .6), (2, 1), (5.5, .5)]), 68, -24, -.4)
for k in range(8): put('his steps', room(lp(step[k % 5], 2000), .2, .1), 68.15 + k * .526, -14)
put('boy laughs', cut(boyl, .1, 2.2, .03, .2), 68.35, -13, .15); put('boy laughs', cut(boyl, 2.9, 4.7, .03, .3), 71.85, -12, .15); put('Ramkrishna laughs', room(cut(manl, .0, 1.5, .02, .3), .3, .12), 70.0, -15, -.05)
# 15, 16 the flash, and what is on the paper
put('hold still', shape(loop(hp(speed(rum, 2), 900), 1.4, .3), [(0, 0), (1.3, 1), (1.4, 0)]), 73.6, -24, .5); put('flash pan lifted', room(tick[2], .4, .3), 74.45, -18, .5); put('FLASH', room(add(norm(flash2), norm(hp(boom[:int(1.2 * SR)], 90)) * .7), 1.3, .4), 74.9, -2.5, .2); put('ringing', shape(room(speed(glass, 1.0), 1.5, .5)[:int(3 * SR)], [(0, 1), (1, .4), (3, 0)]), 75.0, -17)
drone(75.3, 80.7, [(75.3, 0), (76.6, .2), (78.6, .6), (79.0, .8), (80.55, 1), (80.6, 0), (80.7, 0)]); put('heart', beat(), 77.4, -15); put('heart', beat(), 78.25, -13); put('heart', beat(), 79.02, -9); put('heart', beat(), 79.6, -10); put('heart', beat(), 80.1, -9); put('fingers press', room(lp(cut(speed(rustle, .6), 4.5, 5.0, .01, .2), 1500), .5, .3), 79.0, -10, .2); strings(77.6, 3.0, [(0, 0), (1.3, .35), (2.9, 1), (3.0, 0)], -16); breath(78.7, -13, .5)
# 17 the door that stays shut
drone(80.6, 88.9, [(80.6, 0), (81.5, .2), (84.5, .3), (87.3, .6), (88.1, .35), (88.85, 1), (88.9, 0)]); ticks(81.0, 87.5, -22, -18, pan=-.5); put('birds, outside', lp(room(chirp2, .9, .5), 1500), 82.2, -25); put('a board takes some weight', room(speed(cut(floorb, .7, 1.5), .8), 1.0, .4), 87.5, -5, .75); put('a second board', room(speed(cut(floorb, .75, 1.4), .68), 1.0, .4), 88.25, -4, .9); put('heart', beat(), 87.75, -12); put('heart', beat(), 88.3, -9); cutoff(88.9); breath(89.0, -15, .8, -.2)
finish(D, plan, {'*': f'{D}/take_original.wav'})
captions(D, plan, {'b': [(3.12, 'ये घर डॉक्टर केतकर का है'), (4.72, 'जो इतिहास के बड़े जानकार हैं।')], 'c2': [(8.62, 'यानी दुनिया भर की जानकारी की'), (10.38, 'मोटी-मोटी किताबें')], 'e1': [(16.12, 'साथ में पत्नी की बहन रहती हैं'), (17.72, 'मिस कोन')], 'e2': [(18.5, 'जो डेक्कन कॉलेज में'), (19.84, 'विदेशी भाषाएँ पढ़ाती हैं।')], 'f': [(21.17, 'मिस कोन को भूत-प्रेत की बातों में'), (23.22, 'कोई दिलचस्पी नहीं है।')], 'g2': [(25.72, 'और उसी की वजह से'), (27.0, 'आज ये कहानी हमारे पास है।')], 'h2': [(30.1, 'वो उसे तारीख़ के साथ'), (31.42, 'डायरी में लिख लेती हैं।')], 'k3': [(40.3, 'और केतकर परिवार ने'), (41.44, 'उसे गोद ले लिया।')], 'l1': [(42.28, 'उसकी माँ के बारे में'), (43.3, 'बस इतना लिखा मिलता है')], 'o2': [(58.36, 'जब एक सुबह'), (59.44, 'रामकृष्ण घर आता है।')]})
