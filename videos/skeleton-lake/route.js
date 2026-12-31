// ONE camera curve for the whole film (Standing Orders 4b and 27): place, heading, tilt and lens; closed into a loop. Pure numbers.
import { END } from './time.js';
/** [time, lens place, the thing it is about, where that thing sits in the picture (0 top .. 1 bottom), vertical lens angle] */
export const PIC = [[0.2, 0.92, 1.5], [0, 0.0, -3.1], 0.385, 62];      // THE picture: you on the shore, everything else under you in the water
export const HOLEVIEW = [[0.1, 1.08, -0.62], [0.05, -0.12, -1.6], 0.47, 54];
export const R = [
  [0.0, ...HOLEVIEW], [1.0, [0.2, 1.02, 0.3], [0.03, -0.05, -2.05], 0.5, 58], [2.0, [0.1, 1.06, 0.9], [0.0, 0.0, -3.1], 0.43, 62], [3.1, [-0.35, 1.05, 0.5], [0.0, 0.0, -3.1], 0.42, 63], [4.2, [0.1, 1.15, 1.35], [0.0, 0.0, -3.1], 0.44, 62],
  [6.3, [1.5, 2.3, 7.2], [0, 1.0, -3.3], 0.55, 62], [7.5, [2.3, 2.35, 6.3], [0, 1.0, -3.3], 0.55, 61],
  [9.9, [3.5, 1.65, -1.0], [-1.0, 1.0, -3.35], 0.42, 60], [11.8, [3.15, 1.6, -1.2], [-0.95, 1.0, -3.35], 0.42, 57],
  [13.3, [0.75, 1.0, 1.0], [0, 0.0, -3.1], 0.385, 62], [14.8, [0.2, 0.94, 0.9], [0, 0.0, -3.1], 0.385, 62], [16.7, [0.06, 0.92, 0.6], [0, 0.0, -3.1], 0.39, 63],
  [18.0, [0.55, 1.1, -0.95], [0, 1.02, -3.35], 0.4, 54], [19.3, [0.4, 1.08, -1.1], [0, 1.02, -3.35], 0.4, 53],
  [21.0, [-0.1, 1.0, 1.0], [0.0, 0.0, -3.1], 0.385, 63], [23.0, [-0.4, 0.98, 0.8], [0.0, 0.0, -3.1], 0.385, 63], [24.9, [-0.2, 0.95, 0.7], [0, 0.0, -3.1], 0.39, 63],
  [26.9, [0.14, 0.92, 0.62], [0.1, 0.0, -3.1], 0.39, 63], [29.4, [0.42, 0.9, 0.2], [0.16, 0.0, -3.1], 0.41, 66],
  [30.75, [1.1, 1.3, -0.72], [-0.68, 1.15, -3.9], 0.42, 60], [31.85, [1.22, 1.34, -0.9], [-0.68, 1.15, -3.9], 0.42, 58],
  [33.2, [0.6, 1.12, 0.35], [0.05, 0.0, -2.9], 0.41, 64], [35.0, [0.7, 1.05, 0.1], [0.05, 0.0, -2.9], 0.43, 66], [37.2, [-0.45, 1.05, 0.12], [0.02, 0.0, -2.9], 0.43, 66], [39.1, [-0.5, 1.02, 0.6], [0.0, 0.0, -3.05], 0.39, 64],
  [41.0, [-0.15, 0.98, 1.1], [-0.05, 0.0, -3.1], 0.385, 63], [43.3, [0.22, 0.95, 0.75], [0.05, 0.0, -3.1], 0.39, 63], [44.4, [0.3, 1.0, 1.1], [0.02, 0.0, -3.1], 0.385, 62],
  [47.1, [0.9, 10.6, 13.4], [0, 0.0, 1.6], 0.52, 74], [48.5, [0.5, 10.2, 12.8], [0, 0.0, 1.4], 0.52, 73], [50.9, [0.3, 1.9, 3.9], [0, 0.0, -3.1], 0.39, 60], [52.3, ...PIC], [56.45, [0.02, 0.9, 0.85], [0, 0.0, -3.1], 0.385, 62],
  [57.7, [0.42, 1.12, -1.1], [0, 1.02, -3.35], 0.4, 54], [59.2, [0.24, 1.09, -1.5], [0, 1.02, -3.35], 0.4, 55],
  [60.9, [0.18, 0.98, 1.1], [-0.3, 0.0, -3.1], 0.385, 64], [62.3, [0.1, 0.92, 0.75], [0, 0.0, -3.1], 0.38, 62], [63.8, [0.03, 0.88, 0.1], [0, 0.0, -3.0], 0.36, 62],
  [65.5, [0.12, 0.94, 0.75], [0, 0.0, -3.1], 0.385, 62], [67.3, [0.5, 1.5, 1.5], [0.0, 0.4, -3.3], 0.45, 61], [69.2, [0.16, 1.1, 0.1], [0.05, -0.02, -1.6], 0.47, 57], [71.0, [0.0, 0.98, -0.32], [0.05, -0.05, -1.58], 0.46, 55], [END, ...HOLEVIEW]];
const D = Math.PI / 180, rows = [];
for (const [t, p, l, f, fov] of R) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2]; let h = Math.atan2(dx, -dz); const last = rows[rows.length - 1]; if (last) while (Math.abs(h - last[4]) > Math.PI) h += h < last[4] ? 2 * Math.PI : -2 * Math.PI; rows.push([t, ...p, h, Math.atan2(dy, Math.hypot(dx, dz)) - Math.atan((0.5 - f) * 2 * Math.tan(fov * D / 2)), fov]); }
const n0 = rows.length, wind = rows[n0 - 1][4] - rows[0][4], sh = (r, s) => [r[0] + s * END, r[1], r[2], r[3], r[4] + s * wind, r[5], r[6]];
const K = [sh(rows[n0 - 3], -1), sh(rows[n0 - 2], -1), ...rows, sh(rows[1], 1), sh(rows[2], 1)];
/** shape-preserving cubic: no overshoot, no stop unless two keys agree */
function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { let i = 0; while (i < n - 2 && t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}
const C = curve(K), TAU = Math.PI * 2;
/** { p, h heading (0 = towards the shore, + = right), v tilt, fov, f, r } at film time T */
export function CAM(T) {
  const [x, y, z, h, v, fov] = C(T), q = 0.002, w = TAU / END, hh = h + q * (Math.sin(T * w * 32 + 1) + 0.6 * Math.sin(T * w * 77)), vv = v + q * 0.6 * Math.sin(T * w * 38 + 2), a = 0.05;      // a breath of hand-held and a slow float over the water, whole turns per film
  return { p: [x + a * Math.sin(T * w * 14), y, z + a * Math.sin(T * w * 11 + 1)], h: hh, v: vv, fov, f: [Math.sin(hh) * Math.cos(vv), Math.sin(vv), -Math.cos(hh) * Math.cos(vv)], r: [Math.cos(hh), 0, Math.sin(hh)] };
}
/** Where a point is in the picture: x and y from 0 (left/top) to 1, and its distance ahead. */
export function seen(T, q) { const c = CAM(T), d = q.map((v, i) => v - c.p[i]), z = d.reduce((a, v, i) => a + v * c.f[i], 0), x = d[0] * c.r[0] + d[2] * c.r[2], up = [-Math.sin(c.v) * Math.sin(c.h), Math.cos(c.v), Math.sin(c.v) * Math.cos(c.h)], y = d.reduce((a, v, i) => a + v * up[i], 0), k = Math.tan(c.fov * D / 2) * z; return { x: 0.5 + x / (k * 9 / 16) / 2, y: 0.5 - y / k / 2, z }; }
