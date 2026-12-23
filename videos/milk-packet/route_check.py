# Camera route of storyboard v1, tested before building: speed, turn, still stretches, walls, people in the way, and what is in the 9:16 frame.
#   python3 videos/milk-packet/route_check.py [words.json]        (default: words.json of this folder)
# Metres: x east, y up, z towards the lane. House front wall z=0: front door x -0.45..0.45, kitchen window x 0.95..2.05, neighbour's door x -2.65..-1.75.
# Main room x -1.3..0.6, sleeping place at the back z -6..-3.1; kitchen x 0.7..2.9, z -3..0, its doorway in the wall x=0.65 at z -1.9..-0.9. Fridge x 2.35..2.95, z -2.1..-1.5.
import json, math, os, sys
here = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'words.json')))
w = lambda i: W[i]['start']; e = lambda i: W[i]['end']; END = round(e(177) + 0.2, 2)
EYE, MILK, YOU, DOOR2, WIN = (-0.1, 1.42, 1.15), (-0.75, 1.35, 2.45), (-0.1, 1.35, 1.1), (-1.2, 1.35, 0.55), (1.5, 1.5, 0.0)
LOCK, INLOCK, SHELF, PILLOW, HEADB, SHE = (-1.86, 1.12, 0.06), (-0.33, 1.12, -0.17), (2.45, 1.0, -1.8), (-0.35, 0.7, -5.4), (-0.78, 1.0, -5.4), (0.22, 1.62, 0.42)
R = []
def k(t, p, l, fov, name, *see): R.append((round(t, 3), p, l, fov, name, see))
# 1-2: your own eyes on the doorstep
k(0, EYE, (-0.6, 1.1, 2.1), 62, '1 a packet is already coming at you', ('milkman', MILK))
k(w(2), (-0.1, 1.38, 1.1), (-0.52, 1.0, 1.95), 62, '1 one'); k(w(5), (-0.12, 1.45, 1.2), (-0.62, 1.16, 2.1), 62, '1 two', ('milkman', MILK)); k(w(7), (-0.1, 1.36, 1.08), (-0.5, 0.98, 1.95), 62, '1 your hands dip')
k(w(9) + .1, (-0.1, 1.43, 1.08), (-0.72, 1.33, 2.4), 60, '1 up to his grin', ('milkman', MILK)); k(w(14), (0.14, 1.46, 1.3), (-0.75, 1.36, 2.45), 56, '2 madam', ('milkman', MILK)); k(w(18), (0.32, 1.47, 1.52), (-0.72, 1.38, 2.45), 56, '2 one finger', ('milkman', MILK)); k(w(20), (0.52, 1.48, 1.8), (-0.72, 1.37, 2.45), 57, '2 out of your eyes', ('milkman', MILK))
# 3-4: round the milkman, and there you are
k(e(21) - .1, (0.86, 1.5, 2.5), (-0.7, 1.36, 2.42), 58, '3 round him', ('milkman', MILK)); k(w(23), (0.72, 1.5, 3.5), (0.0, 1.32, 1.1), 56, '3 you', ('you', YOU)); k(w(25), (0.55, 1.5, 3.95), (0.42, 1.28, 0.6), 54, '3 home', ('you', YOU)); k(w(27), (0.45, 1.48, 3.65), (0.13, 1.28, 0.0), 56, '3 alone', ('you', YOU)); k(w(29) + .1, (0.42, 1.47, 3.4), (0.1, 1.29, 0.0), 57, '3 the curtain', ('you', YOU), ('curtain edge', (0.98, 1.6, 0)))
k(w(30) + .1, (0.12, 1.45, 3.0), (0.0, 1.32, 1.1), 50, '4 maybe', ('you', YOU)); k(w(32), (-0.35, 1.47, 3.2), (-0.8, 1.28, 0.6), 54, '4 next door'); k(w(35), (-0.95, 1.5, 3.45), (-1.85, 1.2, 0.0), 54, '4 her door', ('neighbour door', (-2.2, 1.2, 0)))
# 5: the lock
k(w(38), (-1.1, 1.45, 3.1), (-1.15, 1.25, 0.6), 54, '5 walking over', ('you', (-0.95, 1.35, 0.7))); k(w(42), (-1.75, 1.4, 2.4), (-1.35, 1.25, 0.3), 55, '5 about to knock', ('you', DOOR2)); k(w(46) + .1, (-2.3, 0.85, 1.55), (-2.32, 0.3, 0.12), 58, '5 old papers, leaves'); k(w(49) + .15, (-2.25, 0.9, 1.2), (-2.2, 0.62, 0.05), 56, '5 months'); k(w(51) + .05, (-1.98, 1.13, 0.72), LOCK, 50, '5 rust', ('lock', LOCK)); k(w(53) + .1, (-1.93, 1.13, 0.52), LOCK, 46, '5 the lock', ('lock', LOCK))
k(w(55) + .1, (-2.45, 1.45, 1.85), (-0.93, 1.38, 0.62), 58, '5 back to your face', ('you', DOOR2), ('your window', WIN)); k(e(56) + .1, (-2.55, 1.47, 1.98), (-0.98, 1.4, 0.71), 57, '5 the hand at your curtain', ('you', DOOR2), ('your window', WIN))
# 6: the lane is empty; in, and into the fridge
k(w(58) + .1, (-2.2, 1.48, 2.05), (3.0, 1.32, 2.2), 56, '6 the milkman has gone', ('tail light', (18, 1.0, 2.9))); k(w(60), (-1.6, 1.48, 1.95), (2.4, 1.3, 1.5), 58, '6 only his tail light'); k(w(62), (-0.35, 1.46, 0.85), (0.5, 1.3, -1.2), 60, '6 in at your door'); k(w(63) + .05, (0.4, 1.42, -0.95), (1.9, 1.2, -1.5), 60, '6 kitchen'); k(w(64) + .1, (1.45, 1.32, -1.38), (2.5, 1.02, -1.85), 60, '6 fridge', ('shelf', SHELF))
k(w(66), (2.22, 1.17, -1.68), (2.7, 1.02, -1.95), 64, '6 both packets in'); k(w(67), (2.62, 1.14, -1.76), (2.62, 1.1, -2.3), 68, '6 past them'); k(w(68) + .1, (2.8, 1.14, -1.8), (1.7, 1.22, -1.84), 70, '6 looking out at you', ('you', (1.7, 1.35, -1.85))); k(w(70), (2.82, 1.14, -1.8), (1.75, 1.16, -1.72), 70, '6 the door shuts')
# 7: she takes one; the door opens again and it is evening
k(w(72) - .35, (2.81, 1.12, -1.8), (1.9, 1.06, -1.68), 70, '7 dark'); k(w(73), (2.8, 1.11, -1.79), (2.0, 0.98, -1.58), 68, '7 fingers', ('door gap', (2.36, 1.0, -1.6))); k(w(75), (2.8, 1.12, -1.8), (1.9, 1.04, -1.7), 70, '7 one packet slides out'); k(w(77) + .1, (2.8, 1.14, -1.8), (1.65, 1.28, -1.92), 68, '7 your face', ('you', (1.65, 1.35, -1.95))); k(w(80), (2.76, 1.13, -1.8), (2.2, 0.9, -1.82), 64, '7 only one', ('packet', (2.42, 0.93, -1.72))); k(w(82) - .1, (2.72, 1.15, -1.79), (1.65, 1.3, -1.92), 62, '7 your smile goes', ('you', (1.65, 1.35, -1.95)))
# 8: the lock on your own door
k(e(82) + .1, (2.25, 1.28, -1.5), (1.0, 1.25, -1.0), 60, '8 out past you'); k(w(84), (1.55, 1.36, -1.06), (0.0, 1.2, -0.7), 58, '8 to the front door'); k(w(85) + .15, (0.12, 1.25, -0.95), INLOCK, 50, '8 the lock', ('door lock', INLOCK)); k(w(86) + .25, (0.02, 1.2, -0.78), INLOCK, 46, '8 whole', ('door lock', INLOCK))
k(w(89), (0.38, 1.42, -1.75), (-0.42, 1.33, -0.7), 52, '8 thinking', ('you', (-0.45, 1.35, -0.7))); k(w(92), (0.32, 1.42, -1.95), (-0.42, 1.33, -0.7), 50, '8 only one, surely', ('you', (-0.45, 1.35, -0.7))); k(w(94), (0.26, 1.41, -2.1), (-0.42, 1.31, -0.65), 50, '8 not so sure', ('you', (-0.45, 1.35, -0.7)))
# 9: the switch clicks, the house is dark, the lens goes to the bed
k(w(95) + .15, (0.25, 1.36, -2.4), (-1.2, 1.2, -1.95), 54, '8 lights out'); k(w(97), (0.18, 1.15, -3.25), (-0.87, 0.92, -4.35), 54, '9 that night'); k(w(98) + .15, (0.12, 1.02, -3.65), (-0.3, 0.74, -5.4), 50, '9 your bed', ('your face', PILLOW)); k(w(101), (0.0, 0.93, -3.92), (-0.33, 0.72, -5.4), 46, '9 eyes wide open', ('your face', PILLOW)); k(w(103), (-0.2, 0.98, -4.08), (-0.42, 0.76, -5.4), 46, '9 a feeling', ('your face', PILLOW)); k(w(105), (-0.3, 1.04, -4.04), (-0.5, 0.82, -5.4), 48, '9 in the room', ('your face', PILLOW)); k(w(107) + .1, (-0.42, 1.1, -3.94), (-0.62, 0.92, -5.4), 50, '9 someone else', ('your face', PILLOW), ('fingers', HEADB)); k(e(110) - .1, (-0.56, 1.2, -3.76), (-0.66, 0.98, -5.4), 50, '9 is here', ('your face', PILLOW), ('fingers', HEADB))
# 10: out to the milkman
q = w(113) + .1 - e(110); k(e(110) + .3 * q, (-0.2, 1.28, -2.9), (-1.2, 1.22, -2.7), 54, '10 the bell'); k(e(110) + .65 * q, (0.05, 1.38, -1.7), (-0.6, 1.3, -0.3), 56, '10 to the door'); k(w(113) + .1, (0.12, 1.43, -0.5), (-0.3, 1.32, 1.9), 58, '10 it flies open', ('milkman', MILK)); k(w(116), (0.62, 1.47, 0.95), (-0.55, 1.34, 1.9), 58, '10 you run out'); k(w(119), (0.7, 1.46, 2.75), (-0.05, 1.35, 1.15), 52, '10 which madam?', ('you', YOU)); k(e(121), (0.62, 1.46, 2.95), (-0.05, 1.36, 1.1), 50, '10 you want the answer', ('you', YOU))
# 11: he points at your kitchen window
k(w(123), (0.6, 1.46, 3.4), (-0.7, 1.37, 2.45), 52, '11 he laughs', ('milkman', MILK)); k(w(126), (0.5, 1.47, 3.6), (-0.72, 1.36, 2.45), 50, '11 oh, her', ('milkman', MILK)); k(w(129), (0.05, 1.5, 4.0), (-0.6, 1.36, 2.2), 54, '11 the one who', ('milkman', MILK)); k(w(131), (-0.35, 1.5, 4.0), (0.44, 1.42, 0.3), 57, '11 at your kitchen window', ('you', YOU), ('her shape', (1.25, 1.55, -0.25))); k(w(133), (-0.32, 1.5, 3.85), (0.46, 1.44, 0.25), 55, '11 stands', ('you', YOU), ('her shape', (1.25, 1.55, -0.25))); k(e(135), (-0.26, 1.5, 3.6), (0.43, 1.45, 0.2), 54, '11 every day', ('you', YOU), ('her shape', (1.25, 1.55, -0.25)))
# 12: you turn
k(w(137), (0.12, 1.5, 3.0), (0.95, 1.47, 0.1), 54, '12 you turn', ('window', WIN)); k(w(139) + .1, (0.62, 1.5, 2.2), (1.42, 1.5, 0.0), 52, '12 the window', ('window', WIN)); k(w(141) + .15, (0.98, 1.5, 1.7), WIN, 50, '12 nobody', ('window', WIN)); k(w(144), (1.16, 1.5, 1.36), (1.5, 1.5, 0.0), 48, '12 only the curtain', ('window', WIN)); k(e(147), (1.24, 1.48, 1.18), (1.46, 1.36, 0.0), 48, '12 still swinging')
# 13: he looks past you
k(w(148) + .05, (1.2, 1.48, 1.34), (0.9, 1.4, 0.0), 50, '13 back'); k(w(151), (0.9, 1.46, 1.95), (-0.72, 1.4, 2.45), 52, '13 the milkman', ('milkman', MILK)); k(w(153), (0.66, 1.47, 2.6), (-0.7, 1.4, 2.4), 50, '13 his eyes go over your shoulder', ('milkman', MILK)); k(w(155), (0.2, 1.48, 3.4), (0.0, 1.4, 1.0), 48, '13 right behind', ('you', YOU)); k(w(158), (0.1, 1.48, 3.3), (0.04, 1.43, 0.8), 46, '13 someone', ('you', YOU), ('she', SHE)); k(w(160), (0.08, 1.49, 3.12), (0.05, 1.45, 0.7), 45, '13 yes madam', ('you', YOU), ('she', SHE)); k(w(164), (0.07, 1.5, 2.9), (0.06, 1.48, 0.7), 45, '13 only one', ('you', YOU), ('she', SHE)); k(w(168), (0.07, 1.52, 2.75), (0.02, 1.5, 0.7), 50, "13 person's milk", ('you', YOU), ('she', SHE))
# 14: in your face, and round to the first frame
k(w(169), (0.08, 1.54, 2.45), (0.1, 1.58, 0.9), 48, '14 she comes'); k(w(171) + .12, (0.06, 1.53, 2.3), (0.06, 1.56, 1.2), 50, '14 in your face'); k(w(173), (-0.02, 1.46, 1.55), (-0.75, 1.36, 2.4), 58, '14 round'); k(w(175), (-0.1, 1.43, 1.2), (-0.72, 1.25, 2.4), 61, '14 that morning', ('milkman', MILK)); k(END, EYE, (-0.6, 1.1, 2.1), 62, '14 = frame 0', ('milkman', MILK))

def unit(a, b): v = [q - p for p, q in zip(a, b)]; n = math.hypot(*v); return [c / n for c in v]
def wall(p):
    x, y, z = p
    if abs(z) < 0.1 and -5 < x < 6 and not (-0.45 < x < 0.45 and y < 2.2): return 'front wall'
    if abs(x - 0.65) < 0.05 and -3 < z < -0.1 and not (-1.9 < z < -0.9 and y < 2.1): return 'kitchen wall'
    if abs(z + 3.05) < 0.05 and 0.65 < x < 2.95: return 'kitchen back wall'
    if 2.35 < x < 2.95 and -2.1 < z < -1.5 and y < 1.45 and not (-2.05 < z < -1.55 and 0.6 < y < 1.4 and x < 2.9): return 'fridge'
    if z < -5.95 or x < -1.3 and z < -0.1: return 'back or side wall'
    return None
def frame(p, l, fov, q):          # where a point lands: (-1..1, -1..1) inside the 9:16 picture
    f = unit(p, l); r = (-f[2], 0, f[0]); n = math.hypot(r[0], r[2]); r = (r[0] / n, 0, r[2] / n); u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    v = [b - a for a, b in zip(p, q)]; z = sum(a * b for a, b in zip(v, f)); t = math.tan(math.radians(fov / 2))
    return None if z <= 0.05 else (sum(a * b for a, b in zip(v, r)) / z / t / 0.5625, sum(a * b for a, b in zip(v, u)) / z / t, z)
# people the lens could bump into: (from, to, x, z); you while the lens is your own eyes is left out
BODY = [('milkman', 0, e(21), -0.75, 2.45), ('milkman leaving', w(22), w(27), -0.6, 2.8, 1.6, 2.8), ('you', e(21) + .1, w(37) - .6, -0.1, 1.1), ('you', w(42), w(60), -1.2, 0.55), ('you', w(68), w(71), 1.7, -1.85), ('you', w(77), w(83) - .1, 1.65, -1.95), ('you', w(88), e(95), -0.45, -0.7),
        ('you', w(116), w(171) + .25, -0.1, 1.1), ('milkman', w(113), END, -0.75, 2.45), ('she', w(155), w(169), 0.22, 0.42)]
bad, vmax, tmax, path, near = [], 0, 0, 0, (9, '')
for a, b in zip(R, R[1:]):
    dt = b[0] - a[0]
    if dt <= 0.03: bad.append(f'ORDER {a[4]} -> {b[4]} ({a[0]}, {b[0]})'); continue
    dist = math.dist(a[1], b[1]); da, db = unit(a[1], a[2]), unit(b[1], b[2]); ang = math.degrees(math.acos(max(-1, min(1, sum(p * q for p, q in zip(da, db)))))) / dt
    path += dist; vmax = max(vmax, dist / dt); tmax = max(tmax, ang); hits = set()
    for i in range(101):
        u = i / 100; p = [x + (y - x) * u for x, y in zip(a[1], b[1])]; t = a[0] + dt * u; h = wall(p)
        if h: hits.add(h)
        for n, t0, t1, x, z, *to in BODY:
            if t0 <= t <= t1:
                if to: x, z = x + (to[0] - x) * (t - t0) / (t1 - t0), z + (to[1] - z) * (t - t0) / (t1 - t0)
                d = math.hypot(p[0] - x, p[2] - z); near = min(near, (round(d, 2), f'{n} at {t:.1f} s'))
                if d < 0.55: hits.add('through ' + n)
    f = [n for n, c in (('SPEED', dist / dt > 9), ('TURN', ang > 260), ('STILL', dist / dt < 0.1 and ang < 4), (' + '.join(sorted(hits)), hits)) if c]
    if f: bad.append(f'{a[0]:6.2f}-{b[0]:6.2f} {dist / dt:4.1f} m/s {ang:4.0f} deg/s  {a[4]} -> {b[4]}  {f}')
for t, p, l, fov, name, see in R:
    for n, q in see:
        s = frame(p, l, fov, q)
        rad = 0.3 / s[2] / math.tan(math.radians(fov / 2)) / 0.5625 if s and n in ('you', 'milkman', 'she') else 0
        if s is None or abs(s[0]) + 0.75 * rad > 1.0 or abs(s[1]) > 0.9: bad.append(f'{t:6.2f} {name}: {n} is out of the picture {s and tuple(round(v, 2) for v in s)}, half its width {rad:.2f}')
print('\n'.join(bad)); same = math.dist(R[0][1], R[-1][1]) + math.dist(R[0][2], R[-1][2])
print(f'{len(R)} landings, {path:.0f} m, fastest {vmax:.1f} m/s, fastest turn {tmax:.0f} deg/s, nearest to a person {near[0]} m ({near[1]}), last frame = frame 0: {same < 1e-6}, film {END} s, problems {len(bad)}')
