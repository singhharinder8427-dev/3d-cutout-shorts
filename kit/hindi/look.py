#!/usr/bin/env python3
"""The report's colour check, on pictures or a film (experiment, Hindi). Needs cv2 and numpy.
    python kit/hindi/look.py <film, picture or folder> [--night]
In the darkest 20% of each picture red AND blue must both be above green (plum, violet; not olive, not teal).
--night also: mean brightness 45-75, the darkest 5% about 30 or less, the brightest 1% above 150 (a lamp or a rim). Exit 1 = outside."""
import glob, os, subprocess, sys
import cv2, numpy as np
def frames(p):
    if os.path.isdir(p): return [(os.path.basename(f), cv2.imread(f)) for f in sorted(sum((glob.glob(f'{p}/*.{e}') for e in ('jpg', 'jpeg', 'png')), []))]
    if p.lower().endswith(('.jpg', '.jpeg', '.png')): return [(os.path.basename(p), cv2.imread(p))]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', 'fps=2,scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    return [(f'{i / 2:.1f} s', x) for i, x in enumerate(np.frombuffer(r, np.uint8).reshape(-1, 320, 180, 3))]
def one(im):
    a = cv2.resize(im, (180, 320), interpolation=cv2.INTER_AREA).reshape(-1, 3).astype(float); y = a @ [0.114, 0.587, 0.299]; d = a[y <= np.percentile(y, 20)].mean(0)
    return d[2], d[1], d[0], y.mean(), np.percentile(y, 5), np.percentile(y, 99)
if __name__ == '__main__':
    night = '--night' in sys.argv; ps = [a for a in sys.argv[1:] if a != '--night']; bad = n = 0
    if not ps: sys.exit(__doc__)
    for p in ps:
        for name, im in frames(p):
            r, g, b, m, lo, hi = one(im); why = [] if r > g and b > g else ['shadows ' + ('olive' if b <= g < r else 'teal' if r <= g < b else 'green')]
            if night: why += [f'too {"bright" if m > 75 else "dark"}'] * (not 45 <= m <= 75) + ['blacks are grey'] * (lo > 30) + ['no bright lamp'] * (hi < 150)
            n += 1; bad += bool(why); print(f"{'FAIL' if why else 'PASS'}  {name}: shadow #{round(r):02x}{round(g):02x}{round(b):02x}, mean {m:.0f}, dark {lo:.0f}, bright {hi:.0f}  {', '.join(why)}")
    print(f'{n - bad} of {n} pictures pass'); sys.exit(1 if bad or not n else 0)
