// Light, season and frost in film time. Pure arithmetic.
import { clamp01, E, END, LEN, sm, track, W } from './time.js';
import { EV } from './map.js';
/** zen/hor = sky, sun = key light and I its strength, hemi, gnd, H; card = how bright people are drawn; dir = towards the key. */
export const MOOD = {
  noon: { zen: '#2f78d0', hor: '#cfe4f2', fog: '#cfdfe8', sun: '#fff3df', I: 4.0, hemi: '#cfe0f4', gnd: '#8a6a4a', H: 2.2, card: 1, dir: [-0.42, 0.72, 0.58], stars: 0 },
  late: { zen: '#3f7cc8', hor: '#e6e2d4', fog: '#ddd8cc', sun: '#ffe9c8', I: 3.9, hemi: '#cddcf0', gnd: '#8a6a4a', H: 2.0, card: 1, dir: [-0.66, 0.5, 0.56], stars: 0 },
  night: { zen: '#0f1a38', hor: '#2f4066', fog: '#2f3f60', sun: '#b9cdf6', I: 1.5, hemi: '#7f98d0', gnd: '#3a3030', H: 0.95, card: 0.86, dir: [-0.40, 0.66, 0.64], stars: 1 },
  dawn: { zen: '#6fa4dc', hor: '#f4e2c6', fog: '#e4dccb', sun: '#ffe6bd', I: 3.7, hemi: '#c6daf2', gnd: '#8a6e52', H: 1.9, card: 1, dir: [0.60, 0.5, 0.62], stars: 0 },
  winter: { zen: '#8fa8c0', hor: '#dfe6ea', fog: '#d9e1e6', sun: '#f4f6fa', I: 2.7, hemi: '#d3dfec', gnd: '#8d857c', H: 2.3, card: 0.98, dir: [-0.38, 0.74, 0.55], stars: 0 },
  spring: { zen: '#3a86dc', hor: '#d6eaf4', fog: '#d3e4ea', sun: '#fff6e4', I: 4.0, hemi: '#d2e4f6', gnd: '#7f7a4e', H: 2.2, card: 1, dir: [-0.42, 0.72, 0.58], stars: 0 },
};
export const NAMES = Object.keys(MOOD);
const seq = [[0, 'noon'], [W(85), 'noon'], [W(93), 'late'], [E(103), 'late'], [W(107), 'night'], [EV.frost + 0.3, 'night'], [W(133), 'dawn'], [E(143), 'dawn'], [W(146) + 0.3, 'noon'], [E(199), 'noon'], [W(202) + 0.2, 'winter'], [E(209) - 0.1, 'winter'], [W(212) + 0.1, 'spring'], [END + 0.4, 'spring'], [LEN - 0.05, 'noon']];
export const weights = (T) => { const o = Object.fromEntries(NAMES.map((n) => [n, 0])); let i = 0; while (i + 1 < seq.length && seq[i + 1][0] <= T) i++; const a = seq[i], b = seq[i + 1]; if (!b) { o[a[1]] = 1; return o; } const k = sm(a[0], b[0], T); o[a[1]] += 1 - k; o[b[1]] += k; return o; };
/** 1 = lamps burn. */
export const lamps = track([[W(105) - 0.1, 0], [W(105) + 0.1, 1], [W(131), 1], [W(133), 0]]);
/** Snow on the ground and on things. */
export const snow = track([[E(199) + 0.1, 0], [W(203), 1], [E(209) - 0.05, 1], [W(212) + 0.05, 0]]);
/** Fresh green and spring flowers. */
export const green = track([[W(209), 0], [W(212), 1], [END, 1], [LEN - 0.05, 0.1]]);
/** When the frost reaches the pipe at x (it runs west with the lens), and how far along it is there: 0 to 1. */
export const frostAt = (x) => (x > 6.5 ? EV.frost - 0.05 : EV.frost + (6.5 - x) * 0.262 * (x < -2 ? 0.8 : 1) + (x < -2 ? 0.45 : 0));
export const thaw = track([[W(212), 0], [W(216), 0.55], [W(219), 1]]);
export const furAt = (x, T) => clamp01((T - frostAt(x)) / 0.5) * (1 - thaw(T));
/** Half the width of the white ring round the pipes. */
export const ringAt = (x, T) => 1.45 * sm(0.12, 1.5, T - frostAt(x)) * (1 - thaw(T));
export const day = (T) => Math.min(42, 1 + Math.floor(41.99 * sm(EV.frost + 0.35, EV.hard - 0.05, T)));
