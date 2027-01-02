// The hour of the day on film time: five moods and their weights, which always glide. Pure arithmetic.
import { E, LEN, sm, W } from './time.js';
/** zen/hor = sky, fog, sun = key light, hemi/gnd = fill from above/below, I, H = strengths, fd = fog density, dir = where the key comes from, m = far mountains, card = how bright people are, lamp 0..1, star 0..1 */
export const MOOD = {
  aft: { zen: '#3f86d6', hor: '#e9e6d6', fog: '#cfd6d2', sun: '#fdf0de', hemi: '#b4cff2', gnd: '#62684f', I: 3.5, H: 2.1, fd: 0.0055, dir: [-0.62, 0.50, 0.60], m: '#5f7f8a', cloud: '#fff4e2', card: 1, lamp: 0, star: 0 },
  day: { zen: '#2f80de', hor: '#d6eaf6', fog: '#c6dce6', sun: '#f7f5f6', hemi: '#b2d0f8', gnd: '#5e7058', I: 3.7, H: 2.3, fd: 0.0045, dir: [-0.42, 0.76, 0.50], m: '#55808f', cloud: '#ffffff', card: 1, lamp: 0, star: 0 },
  dusk: { zen: '#35458e', hor: '#e2a58e', fog: '#8f86a6', sun: '#d6c6ea', hemi: '#8d92cf', gnd: '#4f4a58', I: 1.9, H: 2.3, fd: 0.0085, dir: [-0.40, 0.66, 0.63], m: '#4a4a78', cloud: '#c99aa8', card: 0.90, lamp: 0.8, star: 0.1 },
  night: { zen: '#0a1236', hor: '#33457f', fog: '#22305c', sun: '#a9bdf6', hemi: '#5b70c4', gnd: '#27354a', I: 1.25, H: 1.75, fd: 0.011, dir: [-0.38, 0.72, 0.58], m: '#131d40', cloud: '#3d4a80', card: 0.80, lamp: 1, star: 1 },
  morn: { zen: '#4a94e0', hor: '#f0eee4', fog: '#d6e0e2', sun: '#fbf3e8', hemi: '#bcd6f4', gnd: '#687659', I: 3.3, H: 2.4, fd: 0.0075, dir: [-0.55, 0.62, 0.58], m: '#7294a2', cloud: '#fffaf0', card: 1, lamp: 0, star: 0 },
  eve: { zen: '#4c62ac', hor: '#f4b68c', fog: '#d8b8a8', sun: '#ffd8b4', hemi: '#a9b4de', gnd: '#62604f', I: 2.7, H: 2.2, fd: 0.0075, dir: [-0.66, 0.36, 0.60], m: '#6d6a90', cloud: '#f7bfa2', card: 0.98, lamp: 0.45, star: 0 },
};
export const NAMES = Object.keys(MOOD);
const A = W(17) + 0.35, B = W(91) - 0.1, C = E(159) + 0.02, D = E(192) - 0.1, F = W(210) - 0.05, J = [[A, A + 1.2], [B, B + 2.1], [C, C + 1.6], [D, D + 1.3], [F - 0.35, F + 0.35], [W(214) - 0.25, W(214) + 1.3]];
/** [aft, day, dusk, night, morn] */
export const weights = (T) => { const u = J.map(([a, b]) => sm(a, b, T)); return [1 - u[0] + u[5], u[0] - u[1], u[1] - u[2], u[2] - u[3], u[3] - u[4], u[4] - u[5]]; };
export const val = (T, k) => weights(T).reduce((s, w, i) => s + w * MOOD[NAMES[i]][k], 0);
export const JOINS = J; void LEN;
