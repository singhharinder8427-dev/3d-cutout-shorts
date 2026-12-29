// ONE camera curve for the whole film (Standing Orders 4b and 27): place, heading, tilt and lens, shape-preserving, closed into a loop after one full turn to the left. Pure numbers.
import { END, EV, W } from './time.js';
/** [time, lens place, the thing it is about, where that thing sits in the picture (0 top .. 1 bottom), vertical lens angle] */
const Y = 1.1;
export const R = [
  [0.0, [0.0, Y, 3.62], [0.02, 1.0, 0.4], 0.42, 73], [2.2, [0.02, Y, 3.5], [0.02, 1.0, 0.5], 0.42, 73], [4.25, [0.0, Y, 3.3], [0.02, 1.0, 0.5], 0.42, 74],
  [5.15, [-0.04, Y, 1.0], [-0.1, 1.0, -3.0], 0.42, 70], [5.9, [0.0, Y, -1.5], [-0.9, 1.0, -3.6], 0.42, 70], [6.7, [0.25, Y, -3.1], [-2.2, 1.0, -2.6], 0.42, 70], [7.4, [0.15, Y, -3.75], [-1.1, 1.0, -0.6], 0.42, 70], [8.2, [0.05, Y, -3.7], [0.2, 0.95, -1.2], 0.42, 69],
  [9.5, [0.05, Y, -3.55], [0.24, 0.95, -1.2], 0.42, 68], [10.25, [0.0, Y, -4.4], [0.0, 1.0, -1.2], 0.42, 76], [11.1, [0.02, Y, -4.36], [0.04, 1.0, -1.2], 0.42, 76], [12.3, [0.75, Y, -3.25], [1.72, 1.0, -0.75], 0.42, 62], [13.05, [0.95, Y, -3.1], [1.74, 1.0, -0.75], 0.42, 58],
  [13.75, [1.9, Y, -3.45], [3.6, 1.0, -3.2], 0.42, 66], [14.5, [3.55, Y, -3.7], [6.0, 0.95, -3.72], 0.42, 70], [15.6, [3.72, Y, -3.72], [6.0, 0.95, -3.78], 0.42, 70], [17.2, [3.8, Y, -3.72], [6.0, 0.95, -3.78], 0.42, 69],
  [18.1, [1.7, Y, -3.75], [2.1, 1.0, -1.2], 0.42, 69], [18.75, [0.1, Y, -3.5], [0.08, 1.0, -0.5], 0.42, 68], [19.6, [0.0, Y, -3.2], [0.05, 1.0, -0.5], 0.42, 64], [21.2, [0.02, Y, -2.95], [0.05, 1.0, -0.5], 0.42, 62],
  [22.6, [0.2, Y, -3.75], [1.0, 0.95, -1.0], 0.42, 70], [23.6, [0.3, Y, -3.72], [1.06, 0.95, -1.0], 0.42, 70], [25.8, [0.4, Y, -3.62], [1.07, 0.95, -1.0], 0.42, 69], [27.4, [1.05, 1.06, -2.75], [1.72, 1.0, -0.75], 0.42, 58], [29.2, [1.22, 1.02, -2.45], [1.7, 1.0, -0.75], 0.42, 56],
  [30.6, [0.2, 0.9, -3.95], [0.12, 0.42, -0.6], 0.48, 64], [32.4, [0.12, 0.86, -3.8], [0.1, 0.42, -0.6], 0.49, 62], [33.6, [0.06, 0.88, -3.75], [0.06, 0.62, -0.5], 0.45, 63], [35.6, [0.0, 0.94, -3.62], [0.04, 0.74, -0.5], 0.44, 64],
  [36.8, [-0.05, 1.0, -4.15], [-0.12, 0.85, -0.8], 0.42, 75], [37.7, [0.0, 1.05, -3.6], [1.05, 1.0, -0.7], 0.42, 66], [38.6, [0.0, 1.08, -3.3], [0.38, 1.02, -0.4], 0.42, 62], [39.5, [0.0, 1.08, -3.0], [0.1, 1.02, -0.2], 0.42, 62], [41.0, [0.02, 1.08, -2.75], [0.06, 1.04, -0.2], 0.42, 62], [42.3, [0.04, 1.08, -2.7], [0.06, 1.04, -0.2], 0.42, 62],
  [43.1, [0.25, 1.08, -4.0], [-0.42, 1.06, -0.2], 0.42, 71], [44.3, [0.18, 1.08, -4.05], [-0.48, 1.06, -0.2], 0.42, 71], [45.4, [-0.4, 1.08, -3.75], [-1.62, 1.04, -1.0], 0.42, 64], [46.7, [-0.5, 1.08, -3.6], [-1.62, 1.04, -1.0], 0.42, 62],
  [47.8, [0.15, 1.08, -3.85], [0.75, 1.0, -0.7], 0.42, 70], [49.1, [0.6, 1.08, -3.4], [1.62, 0.98, -0.75], 0.42, 66], [50.7, [0.68, 1.08, -3.1], [1.62, 0.98, -0.75], 0.42, 63],
  [51.7, [0.2, Y, -2.2], [0.1, 0.95, 1.5], 0.43, 70], [52.55, [0.0, Y, 0.3], [0.3, 0.95, 4.0], 0.44, 70], [53.2, [0.2, Y, 2.2], [3.6, 0.95, 3.4], 0.44, 70], [53.85, [0.14, Y, 3.7], [0.6, 1.0, 0.4], 0.42, 73], [54.5, [0.02, Y, 4.1], [-0.02, 1.0, 0.4], 0.42, 72], [57.3, [0.0, Y, 3.95], [-0.02, 1.0, 0.4], 0.42, 72], [END, [0.0, Y, 3.62], [0.02, 1.0, 0.4], 0.42, 73]];
void EV; void W;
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
const C = curve(K);
/** { p, h heading (0 = towards the back wall, + = right), v tilt, fov, f, r } at film time T */
export function CAM(T) {
  const [x, y, z, h, v, fov] = C(T), q = 0.0022, hh = h + q * (Math.sin(T * 2.756 + 1) + 0.6 * Math.sin(T * 6.724)), vv = v + q * 0.6 * Math.sin(T * 3.307 + 2);      // a breath of hand-held, whole turns per film
  return { p: [x, y, z], h: hh, v: vv, fov, f: [Math.sin(hh) * Math.cos(vv), Math.sin(vv), -Math.cos(hh) * Math.cos(vv)], r: [Math.cos(hh), 0, Math.sin(hh)] };
}
/** Where a point is in the picture: x and y from 0 (left/top) to 1, and its distance ahead. */
export function seen(T, q) { const c = CAM(T), d = q.map((v, i) => v - c.p[i]), z = d.reduce((a, v, i) => a + v * c.f[i], 0), x = d[0] * c.r[0] + d[2] * c.r[2], u = [c.r[2] * -c.f[1], c.r[2] * -c.f[0] * -1, 0], up = [-Math.sin(c.v) * Math.sin(c.h), Math.cos(c.v), Math.sin(c.v) * Math.cos(c.h)], y = d.reduce((a, v, i) => a + v * up[i], 0), k = Math.tan(c.fov * D / 2) * z; void u; return { x: 0.5 + x / (k * 9 / 16) / 2, y: 0.5 - y / k / 2, z }; }
