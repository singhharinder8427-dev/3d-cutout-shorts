// ONE camera curve for the whole film (Standing Orders 4b and 27): place, heading, tilt and lens; closed into a loop. Pure numbers.
import { END, GOLA, PALM } from './time.js';
/** [time, lens place, what it is about, where that sits in the picture (0 top .. 1 bottom), vertical lens angle] */
export const R = [
  [0.0, [0.3, 0.66, 1.22], [0.3, 0.47, 0.0], 0.52, 60], [1.0, [0.31, 0.9, 2.45], [0.29, 0.86, 0.38], 0.4, 60], [2.6, [0.12, 0.91, 2.3], [0.27, 0.86, 0.38], 0.4, 61], [3.95, [0.36, 0.8, 1.78], [0.3, 0.5, 0.38], 0.5, 60], [4.9, [0.28, 0.8, 1.7], [0.3, 0.5, 0.38], 0.5, 60],
  [6.5, [-0.85, 0.94, 1.0], [-0.42, 0.62, -4.7], 0.43, 40], [8.0, [-0.85, 0.95, 0.3], [-0.42, 0.62, -4.7], 0.43, 38], [9.35, [0.12, 0.95, 2.6], [0.1, 0.9, 0.38], 0.42, 62], [11.0, [0.14, 0.95, 2.45], [0.12, 0.9, 0.38], 0.42, 61],
  [12.7, [0.08, 0.96, 1.75], [0.02, 0.94, 0.38], 0.41, 58], [14.1, [0.18, 0.95, 1.58], [0.05, 0.92, 0.38], 0.41, 58], [15.6, [0.6, 0.86, 1.6], [0.55, 0.76, 0.38], 0.41, 57], [17.0, [0.66, 0.8, 1.7], [0.58, 0.72, 0.38], 0.4, 58], [18.7, [0.7, 0.74, 2.02], [0.64, 0.42, 0.45], 0.52, 60], [19.4, [0.68, 0.74, 2.05], [0.64, 0.4, 0.45], 0.52, 60],
  [20.25, [0.35, 0.92, 1.85], [-1.72, 0.9, 1.78], 0.4, 60], [21.6, [0.2, 0.92, 1.85], [-1.72, 0.86, 1.78], 0.41, 60], [23.0, [-0.3, 0.84, 1.85], [-1.72, 0.55, 1.8], 0.48, 60], [24.9, [-0.38, 0.8, 1.9], [-1.72, 0.55, 1.95], 0.48, 58],
  [26.0, [-0.22, 0.92, 1.75], [0.62, 0.98, 3.4], 0.4, 62], [27.3, [-0.1, 0.84, 1.8], [0.62, 0.76, 3.35], 0.45, 62],
  [28.55, [0.42, 0.7, 1.72], [0.34, 0.48, 0.38], 0.5, 60], [29.5, [1.75, 0.86, 1.1], [0.3, 0.64, -0.1], 0.45, 62], [30.8, [2.3, 0.9, -1.3], [0.12, 0.74, -1.42], 0.42, 62], [32.3, [2.6, 0.92, -3.1], [0.0, 0.76, -3.24], 0.42, 62],
  [33.4, [2.7, 0.93, -3.72], [-0.05, 0.8, -3.93], 0.41, 59], [36.4, [2.42, 0.93, -4.08], [-0.05, 0.8, -3.93], 0.41, 60], [38.1, [2.36, 0.92, -3.98], [0, 0.8, -3.93], 0.41, 61], [39.4, [1.78, 0.82, -3.7], [0.05, 0.68, -3.66], 0.43, 60], [41.1, [1.62, 0.81, -3.6], [0.05, 0.68, -3.66], 0.43, 61],
  [42.3, [2.15, 0.9, -3.45], [0.0, 0.72, -3.54], 0.42, 62], [43.6, [2.0, 0.94, -3.0], [-0.1, 0.8, -3.3], 0.41, 62], [45.3, [1.7, 0.92, -2.85], [0.12, 0.72, -4.06], 0.42, 60], [47.3, [0.42, 0.93, -1.15], [0.26, 0.86, -3.5], 0.41, 60], [49.7, [0.24, 0.94, 0.95], [0.2, 0.88, -1.3], 0.41, 60],
  [50.9, [-0.12, 0.86, 0.1], [PALM[0] + 0.02, PALM[1], PALM[2]], 0.44, 56], [52.0, [-0.1, 0.84, 0.02], [PALM[0] + 0.02, PALM[1], PALM[2]], 0.44, 56], [53.1, [0.42, 0.66, 1.95], [0.26, 0.6, -1.0], 0.44, 62], [53.9, [0.44, 0.66, 1.88], [0.26, 0.6, -1.0], 0.44, 62],
  [55.4, [0.1, 0.9, 0.35], [0.08, 0.92, -1.2], 0.41, 58], [56.6, [0.3, 0.86, 0.6], [0.24, 0.84, -1.2], 0.42, 58], [57.7, [0.55, 0.82, 0.3], [0.52, 0.76, -1.05], 0.42, 56], [58.8, [0.5, 0.8, 0.62], [0.47, 0.74, -0.7], 0.42, 58], [59.9, [0.38, 0.74, 1.0], [0.36, 0.56, -0.32], 0.47, 60], [END, [0.3, 0.66, 1.22], [0.3, 0.47, 0.0], 0.52, 60]];
void GOLA;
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
/** { p, h heading (0 = towards the counter, + = right), v tilt, fov, f, r } at film time T */
export function CAM(T) {
  const [x, y, z, h, v, fov] = C(T), q = 0.0022, k = (2 * Math.PI) / END, hh = h + q * (Math.sin(T * k * 27 + 1) + 0.6 * Math.sin(T * k * 65)), vv = v + q * 0.6 * Math.sin(T * k * 32 + 2);      // a breath of hand-held, whole turns per film
  return { p: [x, y, z], h: hh, v: vv, fov, f: [Math.sin(hh) * Math.cos(vv), Math.sin(vv), -Math.cos(hh) * Math.cos(vv)], r: [Math.cos(hh), 0, Math.sin(hh)] };
}
/** Where a point is in the picture: x and y from 0 (left/top) to 1, and its distance ahead. */
export function seen(T, q) { const c = CAM(T), d = q.map((v, i) => v - c.p[i]), z = d.reduce((a, v, i) => a + v * c.f[i], 0), x = d[0] * c.r[0] + d[2] * c.r[2], up = [-Math.sin(c.v) * Math.sin(c.h), Math.cos(c.v), Math.sin(c.v) * Math.cos(c.h)], y = d.reduce((a, v, i) => a + v * up[i], 0), k = Math.tan(c.fov * D / 2) * z; return { x: 0.5 + x / (k * 9 / 16) / 2, y: 0.5 - y / k / 2, z }; }
