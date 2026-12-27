#!/usr/bin/env python3
"""Does the film lean cold? English channel (user, 27 Dec 2026: "ambience towards the cold colors, not towards the warm colors", E8).
    /home/user/venv/bin/python inspector/cool.py <film.mp4 | picture.jpg | folder of stills> ...
Measures every half second of a film (or each picture): share of orange-brown pixels, share of blue-cyan pixels, and the
balance (mean Lab b: below 0 = blue, above 0 = yellow-orange). The caption band is left in; it is white. Exit 1 = too warm."""
import glob, os, subprocess, sys
import cv2, numpy as np
# Finished English films (27 Dec 2026): Airship rope +19.9, Cherry +19.6, Elephant fence +14.1, Buried underwear +19.7, orange-brown 29 to 61%. The user calls that too orange. Limits are ours, to be corrected by their verdict
LIM = dict(b=0.0, warm=0.30, ratio=1.0)     # balance at most, warm share at most, cold at least this many times the warm
def frames(p):
    if os.path.isdir(p): return [(os.path.basename(f), cv2.imread(f)) for f in sorted(glob.glob(f'{p}/*.jpg') + glob.glob(f'{p}/*.png'))]
    if not p.endswith(('.mp4', '.mov', '.webm')): return [(os.path.basename(p), cv2.imread(p))]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', 'fps=2,scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, 320, 180, 3); return [(f'{i / 2:.1f}', x) for i, x in enumerate(a)]
def one(im):
    im = cv2.resize(im, (180, 320), interpolation=cv2.INTER_AREA); h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2Lab); H, S, V = h[..., 0] * 2, h[..., 1] / 255, h[..., 2] / 255; on = (S > 0.18) & (V > 0.12)
    return lab[..., 2].mean(), (on & ((H < 52) | (H > 340))).mean(), (on & (H > 165) & (H < 265)).mean()
if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    bad = 0
    for p in sys.argv[1:]:
        f = frames(p); m = np.array([one(x) for _, x in f]); b, w, c = m.mean(0); ok = b <= LIM['b'] and w <= LIM['warm'] and c >= LIM['ratio'] * w; bad += not ok
        print(f"{'PASS' if ok else 'FAIL'}  {os.path.basename(p)}: balance {b:+.1f} (at most {LIM['b']:+.0f}), orange-brown {w:.0%} (at most {LIM['warm']:.0%}), blue {c:.0%} (at least {LIM['ratio']} x orange-brown); {(m[:, 0] > 5).mean():.0%} of it is warm")
        if len(f) > 1: print('      warmest: ' + ', '.join(f'{f[i][0]} ({m[i, 0]:+.0f})' for i in np.argsort(-m[:, 0])[:6]))
    sys.exit(1 if bad else 0)
