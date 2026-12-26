// ONE camera curve for the whole film (Standing Orders 4b and 27): place, heading, tilt and lens, shape-preserving, closed into a loop. Pure numbers.
import { END, EV, W } from './time.js';
/** [time, lens place, the thing it is about, where that thing sits in the picture (0 top .. 1 bottom), vertical lens angle] */
const Y = 1.12;
export const R = [
  [0.0, [1.2, Y, 0.78], [-0.02, 0.98, 0.0], 0.5, 64], [1.15, [1.38, Y, 0.3], [-0.3, 0.98, -0.12], 0.47, 64], [2.5, [1.22, Y, -0.06], [-0.05, 0.9, -0.04], 0.5, 64], [3.45, [1.22, Y, -1.05], [1.95, 1.3, -2.42], 0.47, 62],
  [4.45, [0.98, Y, 0.25], [0.55, 1.2, -1.9], 0.4, 62], [6.2, [0.88, Y, -0.04], [0.5, 1.2, -1.95], 0.4, 62], [7.35, [0.82, Y, -0.12], [0.42, 1.24, -2.2], 0.4, 62], [8.3, [0.8, Y, 0.02], [0.86, 1.22, -1.85], 0.42, 63], [8.85, [0.75, Y, 0.32], [1.6, 1.15, -1.2], 0.45, 64],
  [9.3, [0.72, Y, 0.62], [1.86, 1.12, -0.82], 0.375, 66], [10.25, [0.58, Y, 0.95], [1.84, 1.12, -0.86], 0.4, 65], [11.05, [0.44, Y, 1.62], [0.46, 1.05, -1.0], 0.45, 72], [12.0, [1.0, Y, 0.05], [1.68, 1.15, -2.2], 0.44, 64], [12.95, [1.06, Y, -0.2], [1.7, 1.15, -2.25], 0.44, 63],
  [14.2, [1.24, Y, 0.45], [-0.2, 1.2, -0.12], 0.42, 64], [15.35, [1.12, Y, 0.66], [-0.03, 1.24, -0.32], 0.4, 67], [16.7, [1.14, Y, 0.78], [-0.12, 0.95, -0.34], 0.45, 66],
  [17.75, [1.12, Y, 1.35], [0.88, 1.15, -0.8], 0.46, 68], [19.2, [1.04, Y, 1.72], [0.9, 1.1, -0.9], 0.525, 75], [19.9, [1.04, Y, 1.62], [0.9, 1.1, -0.9], 0.505, 74], [21.05, [1.12, Y, 0.8], [0.98, 1.1, -1.05], 0.42, 64],
  [22.2, [1.12, Y, -0.55], [1.66, 1.12, -2.2], 0.39, 64], [23.3, [1.02, Y, -0.45], [1.68, 1.12, -2.22], 0.39, 62], [24.5, [1.32, Y, -0.95], [-0.45, 0.95, -0.42], 0.45, 68], [25.6, [1.1, Y, -1.3], [-0.42, 0.98, -0.2], 0.45, 66],
  [26.8, [-0.6, Y, -2.0], [-1.35, 1.0, -0.5], 0.42, 60], [28.3, [-2.12, 1.15, -1.6], [-0.66, 1.1, -0.14], 0.44, 62], [29.7, [-1.42, 1.15, -1.52], [0.03, 1.22, 0.05], 0.41, 48], [31.05, [-0.62, Y, -2.58], [-0.66, 1.0, -0.2], 0.46, 80], [33.1, [-0.74, Y, -2.36], [-0.78, 1.0, -0.2], 0.46, 77],
  [34.25, [-0.9, Y, -1.75], [-1.35, 1.0, -0.5], 0.44, 60], [35.5, [-0.62, Y, -2.56], [-0.64, 1.0, -0.2], 0.46, 80], [37.5, [-0.72, Y, -2.36], [-0.74, 1.0, -0.2], 0.46, 78], [39.0, [-0.6, Y, -2.14], [-1.2, 1.0, -0.74], 0.42, 60], [40.8, [-0.6, Y, -1.88], [-1.2, 1.0, -0.5], 0.42, 60],
  [44.35, [-0.94, Y, -1.6], [-1.69, 1.02, -0.38], 0.42, 69], [45.85, [-1.08, Y, -1.44], [-2.3, 1.08, -0.24], 0.4, 58], [47.75, [-1.16, Y, -1.28], [-2.26, 0.9, -0.24], 0.46, 56], [48.5, [-1.17, Y, -1.18], [-2.26, 0.92, -0.2], 0.46, 56],
  [49.45, [-1.0, Y, -1.34], [-0.02, 0.86, 0], 0.48, 60], [50.75, [-0.95, Y, -1.3], [0.02, 1.05, 0], 0.44, 56], [51.95, [-0.88, Y, -1.28], [0.02, 0.84, 0], 0.48, 54],
  [53.65, [-0.3, Y, -1.8], [0, 0.8, 0], 0.5, 60], [55.05, [1.15, Y, -1.15], [-0.05, 0.86, 0], 0.5, 64], [56.15, [1.36, Y, 0.1], [-0.02, 0.95, 0], 0.5, 64], [END, [1.2, Y, 0.78], [-0.02, 0.98, 0.0], 0.5, 64]];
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
