#!/usr/bin/env python3
"""Sculpts the African elephant bull as ONE solid skin (signed distance field -> mesh), with bones, colours and skin data.
   python3 sculpt/elephant.py [--vox 0.008] [--tris 240000] [--name elephant]      -> <name>.bin + <name>.json (read by elephant.js)
Metres. Sculpted looking to +x, y up; exported looking to +z. Shoulder height 3.2 m."""
import sys, json, os, time
import numpy as np
from multiprocessing import Pool
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import map_coordinates, distance_transform_edt, gaussian_filter
A = sys.argv; opt = lambda k, d: type(d)(A[A.index(k) + 1]) if k in A else d
VOX, TRIS, NAME = opt('--vox', 0.008), opt('--tris', 240000), opt('--name', 'elephant')
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = np.float32; v3 = lambda *a: np.array(a, F)

# ------------------------------------------------------------------ noise volume (tileable), used for folds and colour
def volume(seed, n=96, cells=12):
    r = np.random.default_rng(seed).standard_normal((n, n, n)).astype(F); r = gaussian_filter(r, n / cells / 2.6, mode='wrap'); return r / r.std()
VOL = [volume(3), volume(8)]
def noise(p, f, k=0, off=0.0):
    q = [((p[..., i] * f[i] + off) / 12 * 96) for i in range(3)]; return map_coordinates(VOL[k], q, order=1, mode='grid-wrap').astype(F)
crease = lambda n, w: np.exp(-(n / w) ** 2)
def sm(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

# ------------------------------------------------------------------ distance shapes
def cap(p, a, b, ra, rb, sq=None):
    a, b = v3(*a), v3(*b); ab = b - a; q = p - a; t = np.clip(q @ ab / (ab @ ab), 0, 1); d = q - t[..., None] * ab
    if sq is not None: d = d / v3(*sq)
    return np.sqrt((d ** 2).sum(-1)) - (ra + (rb - ra) * t)
def ell(p, c, r):
    r = v3(*r); q = p - v3(*c); k0 = np.sqrt(((q / r) ** 2).sum(-1)); k1 = np.sqrt(((q / (r * r)) ** 2).sum(-1)) + 1e-6; return k0 * (k0 - 1) / k1
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ssub(a, b, k): return -smin(-a, b, k)      # a minus b
def mirror(p): q = p.copy(); q[..., 2] = np.abs(q[..., 2]); return q

# torso: a loft along x (spine line, belly line, half width)
LX = [-1.80, -1.72, -1.56, -1.32, -1.0, -0.55, 0.0, 0.5, 0.92, 1.25, 1.50, 1.62]
TOP = PchipInterpolator(LX, [2.30, 2.52, 2.76, 2.97, 3.08, 3.00, 2.93, 3.00, 3.14, 3.10, 2.92, 2.75])
BOT = PchipInterpolator(LX, [2.18, 1.92, 1.68, 1.50, 1.36, 1.20, 1.18, 1.26, 1.38, 1.60, 1.92, 2.20])
WID = PchipInterpolator(LX, [0.05, 0.24, 0.44, 0.60, 0.69, 0.80, 0.85, 0.80, 0.66, 0.50, 0.34, 0.20])
def rho(x, y, z):
    x = np.clip(x, LX[0], LX[-1]); t, b, w = TOP(x), BOT(x), WID(x); yc = b + (t - b) * 0.47; h = np.where(y > yc, t - yc, yc - b); v = np.clip((y - yc) / h, -2.5, 2.5)
    shape = 1 - 0.30 * np.clip(v, 0, 1) ** 1.6; return np.sqrt((z / (w * shape)) ** 2 + np.abs(v) ** 2.1 + 1e-9)
def torso(p):
    x, y, z = [p[..., i].astype(np.float64) for i in range(3)]; e = 0.004; r = rho(x, y, z)
    g = np.sqrt(((rho(x + e, y, z) - r) / e) ** 2 + ((rho(x, y + e, z) - r) / e) ** 2 + ((rho(x, y, z + e) - r) / e) ** 2) + 1e-3
    d = (r - 1) / np.maximum(g, 0.75); out = np.maximum(LX[0] - x, x - LX[-1]); return np.where(out > 0, np.sqrt(np.maximum(d, 0) ** 2 + out ** 2), d).astype(F)

# trunk: a chain of points and radii
TR = np.array([[2.50, 2.42, .250], [2.66, 2.16, .215], [2.77, 1.88, .188], [2.84, 1.58, .165], [2.87, 1.28, .145], [2.87, 0.98, .127], [2.86, 0.70, .111], [2.88, 0.45, .096], [2.95, 0.25, .083], [3.07, 0.12, .072], [3.20, 0.085, .062]], F)
TS = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(TR[:, :2], axis=0).T))])
_f = np.linspace(0, TS[-1], 90); TRF = np.stack([PchipInterpolator(TS, TR[:, i])(_f) for i in range(3)], -1).astype(F)
def trunk(p):
    best = np.full(p.shape[:-1], 9, F); s = np.zeros_like(best)
    for i in range(len(_f) - 1):
        a, b = TRF[i], TRF[i + 1]; ab = b[:2] - a[:2]; qx, qy = p[..., 0] - a[0], p[..., 1] - a[1]; t = np.clip((qx * ab[0] + qy * ab[1]) / (ab @ ab), 0, 1); dx, dy = qx - t * ab[0], qy - t * ab[1]
        r = a[2] + (b[2] - a[2]) * t; d = np.sqrt(dx * dx + dy * dy + (p[..., 2] * 0.94) ** 2) - r; m = d < best; best = np.where(m, d, best); s = np.where(m, _f[i] + t * (_f[i + 1] - _f[i]), s)
    return best, s
TIP = v3(3.20, 0.085, 0); TIPD = v3(0.966, -0.26, 0) / np.hypot(0.966, 0.26)

# ear: a curved leaf on its own axes; the outline is a painted mask turned into a distance
EO = v3(1.95, 2.56, 0.375); EV = v3(-0.06, 1, -0.05); EV /= np.linalg.norm(EV); _ea = np.radians(50); EU = v3(-np.sin(_ea), 0, np.cos(_ea)); EU -= EV * (EU @ EV); EU /= np.linalg.norm(EU); EW = np.cross(EU, EV)
OUT = np.array([(-.10, .30), (0, .42), (.12, .60), (.33, .71), (.60, .70), (.84, .58), (1.0, .36), (1.05, .08), (1.0, -.20), (.88, -.48), (.72, -.74), (.56, -.96), (.42, -1.05), (.30, -.97), (.19, -.74), (.08, -.52), (0, -.42), (-.10, -.32)])
def ear_mask(n=700):
    from skimage.draw import polygon
    P = OUT; pts = []
    for i in range(len(P)):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for t in np.arange(0, 1, .05): pts.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    pts = np.array(pts); ang = np.arctan2(pts[:, 1], pts[:, 0] - .5); k = 1 + .009 * np.sin(ang * 9 + 1) + .004 * np.sin(ang * 23); pts = np.where((pts[:, :1] > .15), (pts - [.5, 0]) * k[:, None] + [.5, 0], pts)
    m = np.zeros((n, n), bool); u = (pts[:, 0] + .4) / 1.8 * n; w = (pts[:, 1] + 1.3) / 2.3 * n; rr, cc = polygon(u, w, (n, n)); m[rr, cc] = 1
    s = np.array([1.8 / n, 2.3 / n]); return (distance_transform_edt(~m, sampling=s) - distance_transform_edt(m, sampling=s)).astype(F)
EM = ear_mask()
def ear_uvw(q): r = q - EO; return r @ EU, r @ EV, r @ EW
def ear(q):
    u, v, w = ear_uvw(q); n = len(EM); d2 = map_coordinates(EM, [(u + .4) / 1.8 * n, (v + 1.3) / 2.3 * n], order=1, mode='nearest')
    f = 0.13 * np.clip(u, 0, 2) ** 2 - 0.10 * np.clip(u, 0, 2) - 0.16 * sm(.50, .76, v) * sm(.1, .4, u) + .024 * np.sin(5.2 * v + 3 * u) * sm(.25, .9, u) + .012 * np.sin(11 * v - 6 * u) * sm(.5, 1, u)
    # veins: raised branching lines that fan out from the root
    a = np.arctan2(v + .05, u + .18); rr = np.hypot(u + .18, v + .05); vein = crease(np.sin(a * 5.5 + 1.1 * np.sin(rr * 6) + .6 * np.sin(rr * 13 + a * 4)), .16) * sm(.25, .45, rr) * (1 - sm(.85, 1.1, rr))
    th = .013 + .040 * np.exp(-np.clip(u, 0, 2) / .14) + .0035 * vein; dw = np.abs(w - f) - th; o = np.maximum(d2, dw * .85); rim = np.sqrt(np.maximum(d2 + .012, 0) ** 2 + np.maximum(dw + .008, 0) ** 2) - .010
    return np.maximum(o, rim * .85), u, v, vein

# legs: joints first (also the skeleton's joints)
J = dict(shoulder=(1.00, 2.08, .40), elbow=(0.90, 1.42, .43), wrist=(1.02, .70, .41), fpad=(1.03, .10, .41), hip=(-1.06, 2.02, .36), knee=(-0.86, 1.22, .41), hock=(-1.15, .56, .39), hpad=(-1.10, .10, .39))
def legF(q):
    d = ell(q, (0.98, 2.22, .36), (.40, .62, .25)); d = smin(d, cap(q, (1.02, 1.95, .42), J['elbow'], .285, .235), .12); d = smin(d, ell(q, (.76, 1.50, .43), (.13, .15, .12)), .09)
    d = smin(d, cap(q, J['elbow'], J['wrist'], .222, .172), .07); d = smin(d, ell(q, (1.055, .70, .41), (.175, .17, .178)), .05); d = smin(d, cap(q, J['wrist'], (1.02, .20, .41), .165, .172), .06)
    return smin(d, cap(q, (1.03, .16, .41), (1.05, .02, .41), .178, .232), .07)
def legH(q):
    d = ell(q, (-1.02, 1.98, .36), (.50, .66, .27)); d = smin(d, cap(q, (-1.0, 1.85, .40), J['knee'], .33, .215), .14); d = smin(d, ell(q, (-.79, 1.24, .42), (.15, .19, .155)), .08)
    d = smin(d, cap(q, J['knee'], J['hock'], .215, .150), .08); d = smin(d, ell(q, (-1.225, .60, .39), (.10, .15, .10)), .07); d = smin(d, cap(q, J['hock'], (-1.12, .18, .39), .146, .155), .06)
    return smin(d, cap(q, (-1.11, .15, .39), (-1.09, .02, .39), .160, .198), .06)
NAILS = [((1.05 + .222 * np.cos(a), .055, .41 + .222 * np.sin(a)), .046) for a in np.radians([-66, -34, 0, 34, 66])] + [((-1.09 + .19 * np.cos(a), .052, .39 + .19 * np.sin(a)), .043) for a in np.radians([-52, -17, 18, 53])]
def nails(q):
    d = np.full(q.shape[:-1], 9, F)
    for c, r in NAILS: d = np.minimum(d, ell(q, c, (r * .72, r * 1.05, r)))
    return d
TAIL = [(-1.70, 2.58), (-1.83, 2.40), (-1.90, 2.05), (-1.92, 1.65), (-1.91, 1.28)]
def tail(p):
    d = np.full(p.shape[:-1], 9, F)
    for i in range(4): r = [.085, .055, .042, .034, .028]; d = smin(d, cap(p, (*TAIL[i], 0), (*TAIL[i + 1], 0), r[i], r[i + 1]), .02)
    return d
def headparts(q):
    d = ell(q, (1.98, 2.74, 0), (.48, .40, .35)); d = smin(d, ell(q, (2.27, 2.56, 0), (.33, .47, .285)), .16); d = smin(d, ell(q, (2.02, 2.98, .13), (.26, .13, .15)), .14); d = smin(d, ell(q, (2.02, 2.36, .22), (.33, .40, .18)), .12)
    d = smin(d, cap(q, (2.34, 2.50, .17), (2.68, 1.97, .245), .165, .118), .11)                                                  # tusk sheath
    d = smin(d, cap(q, (2.02, 2.63, .345), (2.38, 2.60, .275), .055, .05), .08)                                                  # brow and cheek bone
    d = smin(d, cap(q, (1.95, 2.24, .30), (2.30, 2.22, .29), .07, .06), .09)
    return ssub(d, ell(q, (2.00, 2.76, .50), (.19, .17, .13)), .12)                                                               # the hollow behind the eye
def jaw(q): d = cap(q, (1.98, 2.10, 0), (2.36, 1.86, 0), .23, .115, (1, 1, .85)); return smin(d, cap(q, (2.34, 1.87, 0), (2.56, 1.74, 0), .105, .045), .06)
def neck(p): return cap(p, (1.25, 2.48, 0), (1.86, 2.60, 0), .60, .52, (1, 1, .74)) * .8

EYE = None
def base(p, parts=False):
    q = mirror(p); T = torso(p); N = neck(p); H = headparts(q); R, s = trunk(p); Jw = jaw(q); E, eu, ev, vein = ear(q); LF, LH = legF(q), legH(q); TL = tail(p)
    d = smin(T, N, .22); d = smin(d, LF, .14); d = smin(d, LH, .17)
    d = smin(d, ell(q, (-.62, 1.52, .50), (.30, .30, .07)), .12)                                                                  # skin between flank and knee
    d = smin(d, cap(q, (-.95, 3.02, .10), (-1.25, 2.72, .36), .07, .06), .15); d = smin(d, cap(q, (.95, 3.02, .22), (1.18, 2.30, .47), .06, .05), .16)  # hip bone, shoulder blade
    h = smin(H, smin(Jw, 9 + 0 * Jw, .01), .09); h = smin(h, R, .10); d = smin(d, h, .13); d = smin(d, E, .055); d = smin(d, TL, .05); d = smin(d, nails(q), .012)
    # mouth line, nostrils, eyes
    d = ssub(d, cap(q, (2.16, 2.02, .20), (2.46, 1.86, .09), .012, .02), .03)
    t = (p - TIP) @ TIPD; d = np.maximum(d, -smin(t * -1 + .058, 9 + 0 * t, .001)) if False else d
    for zs in (.026,): d = ssub(d, cap(q, tuple(TIP + TIPD * .09 + v3(0, .004, zs)), tuple(TIP - TIPD * .13 + v3(0, 0, zs)), .021, .012), .012)
    d = smin(d, ell(p, tuple(TIP + TIPD * .058 + v3(.0, .052, 0)), (.045, .020, .024)), .022); d = smin(d, ell(p, tuple(TIP + TIPD * .050 + v3(0, -.050, 0)), (.034, .017, .034)), .022)       # two finger tips
    if EYE is not None:
        c, n, a, b = EYE; r = q - c; x, y, w = r @ a, r @ b, r @ n
        d = smin(d, np.sqrt((x / .078) ** 2 + (y / .056) ** 2 + (w / .036) ** 2) * .036 - .036, .035)
        lid = np.sqrt((x / .043) ** 2 + ((y + .10 * x * x / .043) / .0225) ** 2); d = np.maximum(d, -np.maximum((lid - 1) * .022, -(w + .03)))
        for k, (o, wd) in enumerate([(1.55, .10), (2.05, .11), (2.6, .13)]): d = d + (.0045 - .001 * k) * crease(lid - o, wd * 1.6) * sm(-.1, .2, w + .1)
    if parts: return d, dict(torso=T, neck=N, head=H, jaw=Jw, trunk=R, s=s, ear=E, eu=eu, ev=ev, vein=vein, lf=LF, lh=LH, tail=TL, nails=nails(q))
    return d
def folds(p, d0):
    """Creases cut into the skin: big soft bags first, then wrinkles that run the way they do on a real bull."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; az = np.abs(z); o = 0
    q = np.stack([x, y, z], -1)
    body = (x < 1.7) & (x > -2); leg = sm(1.55, 1.25, y) * sm(1.35, 1.2, np.abs(x)); front = np.exp(-((x - 1.3) / .42) ** 2) * sm(1.2, 1.6, y)
    flank = np.exp(-((x + .05) / .75) ** 2) * sm(1.2, 1.5, y) * sm(3.0, 2.6, y); rump = sm(-.75, -1.2, x) * sm(1.0, 1.5, y)
    wob = lambda f, k, off: .55 * noise(q, f, k, off)
    line = lambda c, per, wd, f, k, off: crease((((c / per + wob(f, k, off)) % 1) - .5) * 2, wd) * np.clip(.62 + .55 * noise(q, (f[0] * 1.7, f[1] * 1.7, f[2] * 1.7), 1 - k, off + 3), 0, 1.15)
    o = o + .013 * front * line(x + .22 * y, .115, .20, (3.2, 1.7, 1.7), 0, 1) + .006 * front * line(x - .10 * y, .047, .26, (5, 3, 3), 1, 2)
    o = o + .008 * flank * line(x - .30 * y, .17, .17, (2.6, 1.5, 1.5), 1, 3) + .005 * flank * line(y + .15 * x, .15, .17, (1.7, 2.8, 1.7), 0, 4) + .003 * flank * line(x + .5 * y, .055, .25, (4, 4, 4), 0, 5)
    o = o + .013 * rump * line(y + .55 * x, .125, .19, (1.9, 2.6, 1.9), 0, 9) + .007 * rump * line(y - .5 * az, .052, .25, (3, 4, 3), 1, 6) + .006 * rump * line(x * .7 + az, .13, .18, (2, 2, 2), 1, 8)
    knee = np.exp(-((y - .72) / .20) ** 2) + np.exp(-((y - 1.28) / .22) ** 2) + .8 * np.exp(-((y - .24) / .07) ** 2)
    o = o + .011 * leg * knee * line(y, .062, .24, (2.2, 3.4, 2.2), 1, 7) + .004 * leg * line(y + .25 * x, .040, .28, (4, 5, 4), 0, 1) * sm(.12, .2, y) + .004 * leg * line(np.arctan2(az - .4, x - np.sign(x)) * .2, .07, .22, (3, 2, 3), 0, 6)
    head = sm(1.7, 1.95, x) * sm(2.75, 2.45, x) * sm(1.9, 2.1, y); o = o + .0045 * head * line(y - .5 * x, .062, .24, (4, 4, 4), 1, 4) + .003 * head * line(x + .4 * y, .055, .24, (4, 4, 4), 0, 2)
    bag = .012 * rump * noise(q, (3, 4, 3), 0, 5) + .010 * front * noise(q, (6, 2.5, 3), 1, 6) + .008 * flank * noise(q, (3, 3, 2), 0, 1); return o + bag
def trunk_rings(s, off=0): return s + .010 * np.sin(s * 9.1 + off)
def full(p):
    d, P = base(p, True); nearear = sm(.03, .09, P['ear']); nail = sm(.004, .015, P['nails']); f = folds(p, d) * nearear * nail
    tr = sm(.06, .0, P['trunk']) * sm(.05, .35, P['s']); s = P['s']; w = np.interp(s, [0, 1.2, TS[-1]], [.075, .050, .026]).astype(F)
    ph = np.interp(s, _f, np.concatenate([[0], np.cumsum(np.diff(_f) / np.interp(_f[1:], [0, 1.2, TS[-1]], [.075, .050, .026]))])).astype(F) + .16 * noise(p, (5, 5, 9), 0) ; under = sm(.0, .05, (TRF[:, 0][np.clip((s / _f[1]).astype(int), 0, 89)] - p[..., 0]))
    return d + f + tr * w * .16 * crease(np.abs((ph % 1) - .5) * 2, .30) * (.55 + .45 * (1 - under))

def find_eye():
    global EYE
    z = np.linspace(.9, .1, 400); p = np.stack([np.full(400, 2.27), np.full(400, 2.49), z], -1).astype(F); d = base(p); i = np.argmax(d < 0); c = p[i]; e = .01
    g = np.array([base((c + e * v3(*k))[None])[0] - base((c - e * v3(*k))[None])[0] for k in np.eye(3)]); n = (g / np.linalg.norm(g)).astype(F); a = np.cross(v3(0, 1, 0), n); a /= np.linalg.norm(a); a = -a if a[0] < 0 else a
    a = a - .22 * v3(0, 1, 0); a -= n * (a @ n); a /= np.linalg.norm(a); b = np.cross(n, a); b = -b if b[1] < 0 else b; EYE = (c + n * .006, n, a.astype(F), b.astype(F))
find_eye()
LO, HI = np.array([-2.0, -.03, -1.32]), np.array([3.42, 3.32, 1.32])
def grid(i, n, v): return LO[i] + (np.arange(n) + .5) * v
def job(a):
    i0, j0, k0, b, v = a; ax = [LO[m] + (np.array([i0, j0, k0][m]) + np.arange(b)) * v for m in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(F); d = full(g); return a, np.maximum(d, -g[..., 1]).astype(F)
def coarse(x): c = 4 * VOX; ys = np.arange(LO[1], HI[1], c); zs = np.arange(LO[2], HI[2], c); g = np.stack(np.meshgrid([x], ys, zs, indexing='ij'), -1).astype(F); return base(g)[0]

def bones():
    B = []; add = lambda n, p, pos: (B.append(dict(name=n, parent=p, pos=[float(k) for k in pos])), len(B) - 1)[1]
    root = add('pelvis', -1, (-.75, 2.2, 0)); chest = add('chest', root, (.35, 2.2, 0)); nk = add('neck', chest, (1.45, 2.55, 0)); hd = add('head', nk, (1.90, 2.62, 0)); jw = add('jaw', hd, (2.02, 2.16, 0))
    tr = []; par = hd; idx = np.linspace(0, len(_f) - 1, 14).round().astype(int)[:-1]
    for k, i in enumerate(idx): par = add(f'trunk{k}', par, (TRF[i, 0], TRF[i, 1], 0)); tr.append(par)
    ears = {}
    for sd, s in (('L', 1), ('R', -1)):
        m = v3(1, 1, s); e0 = add('ear0' + sd, hd, EO * m); e1 = add('ear1' + sd, e0, (EO + EU * .38) * m); e2 = add('ear2' + sd, e1, (EO + EU * .72) * m); ears[s] = (e0, e1, e2)
    L = {}
    for f, names in (('F', ('shoulder', 'elbow', 'wrist')), ('H', ('hip', 'knee', 'hock'))):
        for sd, s in (('L', 1), ('R', -1)):
            par = chest if f == 'F' else root; l = []
            for n in names: par = add(f'{f}{sd}_{n}', par, np.array(J[n]) * [1, 1, s]); l.append(par)
            L[f, s] = l
    ta = []; par = root
    for k in range(4): par = add(f'tail{k}', par, (*TAIL[k], 0)); ta.append(par)
    return B, dict(root=root, chest=chest, neck=nk, head=hd, jaw=jw, trunk=tr, ears=ears, legs=L, tail=ta, tidx=idx)

def attributes(p, B, I):
    n = len(p); d, P = base(p, True); W = np.zeros((n, len(B)), F); side = np.where(p[:, 2] >= 0, 1, -1); x, y = p[:, 0], p[:, 1]
    g = dict(torso=np.minimum(P['torso'], P['neck']), head=P['head'], jaw=P['jaw'] + .035, trunk=P['trunk'], ear=P['ear'], lf=P['lf'], lh=P['lh'], tail=P['tail']); K = list(g); D = np.stack([g[k] for k in K]); D = np.maximum(D, 0) if False else D
    G = np.exp(-(D - D.min(0)) / .040); G /= G.sum(0); G = dict(zip(K, G))
    def two(w, a, b, u): W[:, a] += w * (1 - u); W[:, b] += w * u
    # torso: pelvis -> chest -> neck -> head along x
    u1, u2, u3 = sm(-.75, .75, x), sm(1.22, 1.62, x), sm(1.62, 1.98, x); w = G['torso']; W[:, I['root']] += w * (1 - u1); W[:, I['chest']] += w * u1 * (1 - u2); W[:, I['neck']] += w * u2 * (1 - u3); W[:, I['head']] += w * u2 * u3
    W[:, I['head']] += G['head']; j = sm(0, .16, (x - 1.98) * .5 + (2.18 - y) * .9); two(G['jaw'], I['head'], I['jaw'], j)
    s = P['s'] / TS[-1] * 13; t0 = sm(.0, 2.0, s); W[:, I['head']] += G['trunk'] * (1 - t0); c = np.clip(s - .5, 0, 12); i = np.minimum(c.astype(int), 11); fr = c - i; fr = fr * fr * (3 - 2 * fr); r = np.arange(n); tr = np.array(I['trunk'])
    W[r, tr[i]] += G['trunk'] * t0 * (1 - fr); W[r, tr[i + 1]] += G['trunk'] * t0 * fr
    e = np.array([I['ears'][1], I['ears'][-1]])[(side < 0).astype(int)]; eu = P['eu']; a0, a1, a2 = sm(.0, .16, eu), sm(.28, .5, eu), sm(.6, .85, eu); w = G['ear']; W[:, I['head']] += w * (1 - a0); W[r, e[:, 0]] += w * a0 * (1 - a1); W[r, e[:, 1]] += w * a0 * a1 * (1 - a2); W[r, e[:, 2]] += w * a0 * a1 * a2
    for k, f, up, body in (('lf', 'F', (1.78, 2.38), 'chest'), ('lh', 'H', (1.62, 2.30), 'root')):
        L = np.array([I['legs'][f, 1], I['legs'][f, -1]])[(side < 0).astype(int)]; w = G[k]; b = sm(*up, y); yk, yh = (1.42, .70) if f == 'F' else (1.22, .56); l1, l2 = 1 - sm(yk - .16, yk + .16, y), 1 - sm(yh - .10, yh + .10, y)
        W[:, I[body]] += w * b; W[r, L[:, 0]] += w * (1 - b) * (1 - l1); W[r, L[:, 1]] += w * (1 - b) * l1 * (1 - l2); W[r, L[:, 2]] += w * (1 - b) * l1 * l2
    ts = np.clip(np.interp(-y, [-2.58, -2.40, -2.05, -1.65, -1.28], [0, 1, 2, 3, 4]), 0, 3.99); i = np.clip(ts.astype(int), 0, 3); u = ts - i; ta = np.array(I['tail']); bl = sm(.0, .8, ts); W[:, I['root']] += G['tail'] * (1 - bl); W[r, ta[i]] += G['tail'] * bl
    top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
    return top.astype(np.uint8), tw.astype(F), P

def colours(p, nrm, ao, P):
    """Skin tone (sRGB 0..1): grey-brown hide, red Tsavo dust where it settles, pink freckles, pale nails, dark damp streak by the eye."""
    m = lambda a, b, k: a + (b - a) * k[:, None]; hx = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); n1, n2 = noise(p, (3, 3, 3), 0, 2), noise(p, (17, 17, 17), 1, 4); x, y, az = p[:, 0], p[:, 1], np.abs(p[:, 2])
    c = np.tile(hx('766c66'), (len(p), 1)); c = m(c, hx('6a605c'), np.clip(.5 + .3 * n1 + .16 * n2, 0, 1)); dust = np.clip(sm(.05, .9, nrm[:, 1]) * .85 + .28 * n1 + .10 * n2, 0, .92) + .55 * sm(.75, .05, y); c = m(c, hx('a06645'), np.clip(dust, 0, .82) * .78)
    c = m(c, hx('5b514d'), .5 * sm(.1, -.7, nrm[:, 1])); ear = sm(.03, .0, P['ear']); eu = np.clip(P['eu'], 0, 1.2); fr = sm(.55, 1.1, n2 + .35 * n1 + 1.1 * sm(.7, 1.05, eu)); c = m(c, hx('b98577'), ear * fr * .42); c = m(c, hx('8b6f66'), ear * .30)
    tk = sm(.03, .0, P['trunk']) * sm(.5, 1.6, P['s']); c = m(c, hx('b07f70'), tk * sm(1.0, 1.7, n2 + .3 * n1) * .38); c = m(c, hx('4e4340'), ear * P['vein'] * .22)
    c = m(c, hx('c3ad95'), sm(.004, -.004, P['nails'])); e = EYE[0]; st = np.exp(-(((x - (e[0] - .16 - .10 * (e[1] - y))) / .035) ** 2)) * sm(e[1] + .06, e[1] - .02, y) * sm(e[1] - .42, e[1] - .25, y) * sm(.2, .26, az) * (x > 1.8); c = m(c, hx('352c2a'), np.clip(st, 0, 1) * .7)
    r = np.sqrt((x - e[0]) ** 2 + (y - e[1]) ** 2 + (az - e[2]) ** 2); c = m(c, hx('463a36'), .6 * sm(.075, .035, r)); tipd = (p - TIP) @ TIPD; c = m(c, hx('8d5f58'), sm(.03, .0, P['trunk']) * sm(.0, .06, tipd) * .5)
    return np.clip(c * (.52 + .48 * ao)[:, None], 0, 1)

if __name__ == '__main__':
    import fast_simplification
    from skimage.measure import marching_cubes
    t0 = time.time(); c = 4 * VOX; xs = np.arange(LO[0], HI[0], c)
    with Pool(4) as pool:
        C = np.stack(pool.map(coarse, xs, 4)); near = np.abs(C) < .075 + c; b = 8; N = [int(np.ceil((HI[i] - LO[i]) / VOX / b)) * b for i in range(3)]; D = np.full(N, 1, F); inside = np.repeat(np.repeat(np.repeat(C, 4, 0), 4, 1), 4, 2)[:N[0], :N[1], :N[2]]; D[:inside.shape[0], :inside.shape[1], :inside.shape[2]] = np.sign(inside) * .05
        jobs = [(i, j, k, b, VOX) for i in range(0, N[0], b) for j in range(0, N[1], b) for k in range(0, N[2], b) if near[i // 4:i // 4 + 2, j // 4:j // 4 + 2, k // 4:k // 4 + 2].any()]
        for (i, j, k, _, _), d in pool.imap_unordered(job, jobs, 64): D[i:i + b, j:j + b, k:k + b] = d
        print('field', len(jobs), 'blocks', f'{time.time() - t0:.0f}s', flush=True)
        V, T, _, _ = marching_cubes(D, 0); V = (V * VOX + LO).astype(F); del D
        # keep the one big piece
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        e = np.concatenate([T[:, :2], T[:, 1:]]); k, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(V), len(V)))); big = np.bincount(lab).argmax(); T = T[lab[T[:, 0]] == big]; print('pieces', k, 'kept', (lab == big).mean().round(4), 'raw tris', len(T), flush=True)
        used = np.unique(T); re = np.full(len(V), -1); re[used] = np.arange(len(used)); V, T = V[used], re[T]
        out = {}
        for lod, target in (('', TRIS), ('_far', 26000)):
            v, f = fast_simplification.simplify(V.astype(F), T.astype(np.int32), target_count=target); v = v.astype(F); e = .004 if not lod else .012; ch = np.array_split(np.arange(len(v)), 32)
            def ev(fn, pts): return np.concatenate(pool.map(fn, [pts[i] for i in ch]))
            g = np.stack([ev(full, v + e * v3(*k)) - ev(full, v - e * v3(*k)) for k in np.eye(3)], -1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
            fl = v[:, 1] < .012; g[fl & (g[:, 1] < -.3)] = (0, -1, 0)
            ao = np.clip(ev(full, v + g * .025) / .025, 0, 1) * .45 + np.clip(ev(full, v + g * .09) / .09, 0, 1) * .3 + np.clip(ev(full, v + g * .28) / .28, 0, 1) * .25
            B, I = bones(); bi, bw, P = attributes(v, B, I); col = colours(v, g, ao, P)
            fa = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); fa = f if (fa * g[f[:, 0]]).sum(1).mean() > 0 else f[:, ::-1]
            ex = lambda a: np.stack([-a[:, 2], a[:, 1], a[:, 0]], -1)          # look to +z
            tr = sm(.05, .0, P['trunk']) * sm(.1, .5, P['s']); aux = np.stack([P['s'], tr, sm(.03, .0, P['ear']), sm(.002, -.004, P['nails'])], -1)
            out[lod] = dict(position=ex(v).astype(F), normal=(np.clip(ex(g), -1, 1) * 32767).astype(np.int16), color=(col * 255).astype(np.uint8), skinIndex=bi, skinWeight=(bw * 65535).astype(np.uint16), aux=aux.astype(F), index=fa.astype(np.uint32)); print('lod', lod or 'near', len(v), 'verts', len(f), 'tris', f'{time.time() - t0:.0f}s', flush=True)
    X = lambda q: [float(-q[2]), float(q[1]), float(q[0])]
    for lod, o in out.items():
        blob = b''; meta = {}
        for k, a in o.items(): blob += b'\0' * (-len(blob) % 4); meta[k] = dict(at=len(blob), n=int(a.size), size=a.shape[1] if a.ndim > 1 and k != 'index' else 1, type=a.dtype.name); blob += a.tobytes()
        open(os.path.join(HERE, NAME + lod + '.bin'), 'wb').write(blob)
        js = dict(attributes=meta, bones=[{**b, 'pos': X(b['pos'])} for b in B], eye=dict(at=X(EYE[0]), n=X(EYE[1]), a=X(EYE[2]), b=X(EYE[3])), tip=dict(at=X(TIP), dir=X(TIPD)), trunkLen=float(TS[-1]), ear=dict(at=X(EO), v=X(EV), u=X(EU)), tail=[X((*TAIL[4], 0))]); json.dump(js, open(os.path.join(HERE, NAME + lod + '.json'), 'w'))
