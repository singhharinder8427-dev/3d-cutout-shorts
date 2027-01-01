"""Sounds of chapters 5 to 9 on top of snd.py: short names for what happens often, the mother's tune, and captions that break at the right words."""
import importlib.util, re, numpy as np
from snd import *; import snd
eggc, bone, squel, flyb, keyd, keyd2, slosh, buck, mop, drip, cabc, cabo, corkp, news, cups, canvas, splat = (raw(q) for q in (250133, 395423, 148972, 395593, 232918, 261465, 386427, 388014, 138073, 389656, 427297, 427296, 347353, 332112, 406716, 348024, 361030))
sh1, sh2, sh3, shslow, coinsA, coinsB, beadr, neck, pots, knock2, knock3, keysd, keyst, typ, wings, cough, barerun, heels, runaway, flA, flC, flE, flEv, murC, murG, puff, coinspin = (raw(q) for q in (389804, 245410, 203368, 349905, 418860, 85645, 171037, 431156, 50048, 265003, 144946, 152898, 125385, 331656, 263483, 426271, 369639, 218291, 316924, 373290, 373286, 373278, 373299, 260124, 260121, 406646, 362761))
W = wind[:int(2.4 * SR)]
birds = lambda t, db, p=0: put('birds', room(chirp2, .8, .35), t, db, p)
def yard(a, b, db=-29): put('yard air', shape(loop(fl(W, 200, 1800), b - a, 1), [(0, .2), (.3, .8), (b - a - .25, .8), (b - a, 0)]), a, db)
def house(a, b, db=-31): put('house air', shape(loop(lp(speed(W, .5), 700), b - a, 1), [(0, .2), (.3, 1), (b - a - .25, 1), (b - a, 0)]), a, db)
def rainb(a, b, db, f=6000, pts=None, pan=-.3): put('rain', shape(loop(lp(cut(rain, 2, 17), f), b - a, 1), pts or [(0, 1), (b - a, 1)]), a, db, pan)
def air(a, b, db, pts=None, pan=0, k=.9, f=2600): put('air, moving', shape(loop(fl(speed(W, k), 250, f), b - a, .3), pts or [(0, 0), ((b - a) * .8, 1), (b - a, .2)]), a, db, pan)
def crickets(a, b, db=-27, pan=-.5): put('crickets', shape(loop(hp(crick, 1500), b - a, 1), [(0, 0), (.5, 1), (b - a - .4, .8), (b - a, 0)]), a, db, pan)
def smash(t, db=-3, pan=0, k=1, big=1): put('glass breaks', room(speed(cut(sh2, .2, 2.4, .001, .6), k), .5, .25), t, db, pan); put('glass breaks', room(speed(sh1[int(.27 * SR):], 1.08 * k), .3, .15), t, db - 3, pan * .6); put('glass breaks, low', lp(hitw, 900), t, db - 7 + 2 * big, pan)
def wet(t, db, pan=0, k=1): put('wet', room(speed(cut(squel, 0, .5, .002, .12), k), .3, .15), t, db, pan); put('wet', lp(cut(splat, 0, .3, .002, .1), 1600), t, db - 4, pan)
def coin(t, db, pan=0, k=1): put('coin', room(speed(cut(coinsA, [4.5, 5.65, 6.75, 9.65][int(abs(t) * 7) % 4], [5.4, 6.5, 7.5, 10.6][int(abs(t) * 7) % 4], .002, .25), k), .4, .2), t, db, pan)
def foot(t, db, pan=0, k=0, wetness=.25): put('step', room(step[k % len(step)], .35, wetness), t - .04, db, pan)
def walk(a, b, gap, db, pan=0, pan1=None):
    n = int((b - a) / gap) + 1
    for i in range(n): foot(a + i * gap, db - 2 * (i % 2), pan + ((pan1 if pan1 is not None else pan) - pan) * i / max(1, n - 1), i)
def knock(t, db, pan=0, k=1): put('wood on stone', room(speed(add(norm(cut(knock2, .33, .48, .001, .05)), norm(lp(tick[1], 1800)) * .6), k), .4, .22), t, db, pan)
def paperf(t, db, pan=0, a=3.6, l=.8, k=1): put('paper', room(speed(cut(paper, a, a + l), k), .3, .15), t, db, pan)
def write_(a, b, db, pan=.1, pencil=1): put('pencil' if pencil else 'pen', shape(room((lp if pencil else hp)(loop(cut(pen, 5.6, 8.1, .05, .15), b - a, .2), 3800 if pencil else 400), .3, .12), [(0, .2), (.06, 1), (b - a - .06, .9), (b - a, 0)]), a, db, pan)
def cloth(t, l, db, pan=0, k=1): put('cloth', room(shape(speed(cut(rustle, 4.3, 4.3 + min(3, l * k + .2), .03, .2), k)[:int(l * SR)], [(0, .3), (l * .4, 1), (l, .1)]), .3, .15), t, db, pan)
def swish(t, db, pan=0, k=1): put('swish', speed(cut(flap2, 3.8, 4.4, .002, .15), k), t, db, pan)
def inhale(t, db, pan=0, who=0): put('a breath', room([cut(gaspw2, .35, 1.0, .02, .2), cut(gaspw, .2, .9, .02, .2), speed(child[2], 1.05), cut(gasp_m, 0, .8, .01, .2)][who], .4, .2), t, db, pan)
def thunderc(t, db, pan=-.1, l=4.5): put('thunder', shape(cut(thunder, 4.4, 4.4 + l, .003, 1.2), [(0, 1), (.5, .8), (.9, .5), (l, .3)]), t, db, pan); put('thunder, low', lp(cut(boom, 0, 4, .002, 2), 400), t, db - 4, pan)
def hearts(ts, db, up=.8):
    for i, t in enumerate(ts): put('heart', beat(), t, db + up * i)
NOTE = dict(C=(flC, 1), D=(flC, 1.1225), E=(flE, 1), G=(flE, 1.1892), A=(flA, 1), c=(flC, .5), a=(flA, .5), g=(flE, .5946), e=(flE, .5))
def tune(t, notes, db, gap=.62, pan=.15, hold=1.6, wetness=.55):     # the mother's tune: our own few notes
    for i, q in enumerate(notes.split()):
        if q == '-': continue
        x, k = NOTE[q]; x = speed(x, k)[:int((hold + .9) * SR)]; put('her tune', room(shape(lp(x, 3200), [(0, 0), (.14, .9), (hold * .6, .6), (hold + .8, 0)]), 2.2, wetness), t + i * gap, db - .5 * (i % 2), pan)
LULL = 'E G A G - E D C'
def warm(a, b, db=-20): put('warm air', shape(add(norm(loop(lp(speed(flC, .25), 900), b - a, 1.5)), norm(loop(lp(speed(flE, .25), 900), b - a, 1.5)) * .8), [(0, 0), (1, .8), (b - a - .8, .8), (b - a, 0)]), a, db)
# ------------------------------------------------------------ captions: one short line at a time
STICK = set('होता होती वालों पास तरफ़ में से को की के का ने पर है हैं था थे थी तक भी ही नहीं तो हो हुए हुआ हुई गया गई जाता जाती जाते देता देते देती लेता रहा रही रहे करके वाले वाली बाद लिए और लगती लगते गए'.split())
def parts(text):
    w = text.split(); n = len(w)
    if n <= 6 and len(text) <= 30: return [0]
    k = max(2, int(np.ceil(max(len(text) / 27, n / 6.5)))); cost = {(0, 0): (0, [])}; L = len(text) / k
    best = {0: {0: (0, [0])}}
    for j in range(1, k + 1):
        best[j] = {}
        for e in range(j, n + 1):
            for s, (c, p) in best[j - 1].items():
                if s >= e or (e == n) != (j == k): continue
                ln = len(' '.join(w[s:e])); q = c + ((ln - L) / L) ** 2 * 3 + (4 if e - s == 1 and ln < 7 else 0)
                if e < n: q += -1.6 if re.search('[,।]$', w[e - 1]) else 3.5 if w[e] in STICK and w[e] != 'और' else 0; q += 2.5 if w[e - 1] in ('और', 'एक', 'कि', 'जो', 'वो', 'ये', 'इस', 'उस', 'मिस', 'बहुत', 'हर', 'सब', 'क्या', 'भी', 'इन', 'अपनी', 'अपने', 'बंद', 'पूरी', 'सबसे') else 0
                if e not in best[j] or q < best[j][e][0]: best[j][e] = (q, p + [e])
    return best[k][n][1][:-1]
def auto(D, plan, files):
    T, out = {}, {}
    for k, text in plan.TEXT.items():
        P = parts(text)
        if len(P) == 1: continue
        f = files.get(k, files['*']); x0 = T.setdefault(f, load(f)); a, b = plan.TAKE[k]; w = text.split(); cu = [a]
        for n in P[1:]:
            u = a + (b - a) * len(' '.join(w[:n])) / len(text); r = .3 if w[n - 1][-1] in ',।' else .13; x = x0[int((u - r) * SR):int((u + r) * SR)]; e = np.convolve(x ** 2, np.ones(960) / 960, 'same'); cu.append(max(cu[-1] + .25, round(u - r + int(e.argmin()) / SR, 2)))
        out[k] = [(c, ' '.join(w[i:j])) for c, i, j in zip(cu, P, P[1:] + [None])]
    return out
def done(D, plan):
    files = {'*': f'{D}/take_original.wav', **{k: f'{D}/{v}' for k, v in plan.FILES.items()}}; finish(D, plan, files); captions(D, plan, auto(D, plan, files))
