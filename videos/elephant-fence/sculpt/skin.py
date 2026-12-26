#!/usr/bin/env python3
"""Elephant hide as a tileable picture: R, G = slope of the surface, B = height (dark in the cracks). python3 sculpt/skin.py -> skin.png"""
import os, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
N = 1024; r = np.random.default_rng(5); Y, X = np.mgrid[0:N, 0:N] / N
def fb(sig, seed): a = np.random.default_rng(seed).standard_normal((N, N)); a = gaussian_filter(a, sig, mode='wrap'); return a / a.std()
wx, wy = .010 * fb(22, 1) + .004 * fb(7, 2), .010 * fb(22, 3) + .004 * fb(7, 4)
def cracks(nx, ny, w, jit=.42):
    i, j = np.meshgrid(np.arange(nx), np.arange(ny)); p = np.stack([(i + .5 * (j % 2) + .5 + jit * r.uniform(-1, 1, i.shape)) / nx, (j + .5 + jit * r.uniform(-1, 1, i.shape)) / ny], -1).reshape(-1, 2) % 1
    t = np.concatenate([p + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); s = np.array([nx, ny]) ; d, _ = cKDTree(t * s).query(np.stack([(X + wx) * s[0], (Y + wy) * s[1]], -1).reshape(-1, 2), k=2, workers=4); return np.exp(-((d[:, 1] - d[:, 0]) / w)).reshape(N, N)
h = -1.0 * cracks(13, 17, .13) * (.75 + .35 * np.clip(fb(40, 9), -1.5, 1.5)) - .50 * cracks(38, 44, .17) - .16 * cracks(105, 110, .25) + .16 * fb(12, 6) + .05 * fb(1.6, 7)
h = gaussian_filter(h, .8, mode='wrap'); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5; k = 1 / .30
b = (h - np.percentile(h, 1)) / (np.percentile(h, 99) - np.percentile(h, 1))
Image.fromarray((np.clip(np.stack([gx * k * .5 + .5, gy * k * .5 + .5, b], -1), 0, 1) * 255).astype(np.uint8)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'skin.png')); print(np.abs(gx).max(), h.min(), h.max())
