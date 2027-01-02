#!/usr/bin/env python3
"""Is there a tint over the whole picture, orange or blue? English channel (user, 27 Dec 2026, rule E8 as corrected).
    /home/user/venv/bin/python inspector/cool.py <film.mp4 | picture | folder of stills> ... [--cold-story "why this story is blue"]
Balance = mean Lab b: below 0 is blue, above 0 yellow-orange. Too orange AND too cold both fail. It cannot see whether soil is brown
or summer looks like summer: that is judged by eye (EN-P5). One picture alone is measured as a thumbnail. Exit 1 = a tint."""
import glob, os, subprocess, sys
import cv2, numpy as np
# Called too orange: Airship rope +19.9, Cherry +19.6, Elephant fence +14.1, Buried underwear +19.7. Called "all shooted in winter": -10.7, -16.8, -16.9, -20.2, -27.8
FILM, THUMB = (0.0, 10.0), (-15.0, 0.0)     # ours. Film was -6 to +6; 2 Jan 2027 the user missed the warm colours (batch english-2 measured about +2 to +5). Correct with the next verdict
PIC = ('.jpg', '.jpeg', '.png')
def frames(p):
    if os.path.isdir(p): return [(os.path.basename(f), cv2.imread(f)) for f in sorted(glob.glob(f'{p}/*.jpg') + glob.glob(f'{p}/*.png'))]
    if p.lower().endswith(PIC): return [(os.path.basename(p), cv2.imread(p))]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', 'fps=2,scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, 320, 180, 3); return [(f'{i / 2:.1f}', x) for i, x in enumerate(a)]
def one(im):
    im = cv2.resize(im, (180, 320), interpolation=cv2.INTER_AREA); h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2Lab); H, S, V = h[..., 0] * 2, h[..., 1] / 255, h[..., 2] / 255; on = (S > 0.18) & (V > 0.12)
    return lab[..., 2].mean(), (on & ((H < 52) | (H > 340))).mean(), (on & (H > 165) & (H < 265)).mean()
if __name__ == '__main__':
    a = sys.argv[1:]; why = None
    if '--cold-story' in a: i = a.index('--cold-story'); why = a[i + 1] if i + 1 < len(a) else sys.exit('--cold-story needs a reason'); del a[i:i + 2]
    if not a: sys.exit(__doc__)
    bad = 0
    for p in a:
        f = frames(p)
        if not f: print(f'FAIL  {p}: no pictures'); bad += 1; continue
        thumb = p.lower().endswith(PIC); lo, hi = THUMB if thumb else FILM; m = np.array([one(x) for _, x in f]); b, w, c = m.mean(0); hot, cold = b > hi, b < lo; ok = not hot and (not cold or bool(why)); bad += not ok
        print(f"{'PASS' if ok else 'FAIL'}  {os.path.basename(p.rstrip('/'))} ({'thumbnail' if thumb else 'film'}): balance {b:+.1f} (between {lo:+.0f} and {hi:+.0f})" + (' TOO ORANGE' if hot else f' cold by the story: {why}' if cold and why else ' TOO COLD' if cold else '') + f"; orange-brown {w:.0%}, blue {c:.0%} of the picture")
        if len(f) > 1: o = np.argsort(m[:, 0]); print('      warmest: ' + ', '.join(f'{f[i][0]} ({m[i, 0]:+.0f})' for i in o[::-1][:5]) + '   coldest: ' + ', '.join(f'{f[i][0]} ({m[i, 0]:+.0f})' for i in o[:5]))
    sys.exit(1 if bad else 0)
