// ONE camera curve for the whole film (Standing Orders 4b and 27), in the boat's own frame: place, heading, tilt and lens; closed into a loop. Pure numbers.
import { END, EV, W } from './time.js';
/** [time, lens place, the thing it is about, where that thing sits in the picture (0 top .. 1 bottom), vertical lens angle] */
export const RING = [[-0.06, 1.5, 3.32], [0.0, 0.44, 0.1], 0.46, 67];      // THE picture: everyone, and every foot (line 1 and again on line 15)
export const RING2 = [[0.08, 1.48, 3.14], [0.0, 0.44, 0.1], 0.46, 69];
export const FEET = [[-0.24, 1.0, 2.48], [0.02, 0.06, 0.12], 0.5, 57], FEET2 = [[0.06, 1.02, 2.16], [0.02, 0.06, 0.12], 0.5, 61];      // the same six pairs of feet, large: yours dry, later yours wet
export const R = [
  [0.0, [-0.28, 0.72, 2.0], [0.12, 0.08, 0.25], 0.5, 62], [0.95, ...FEET], [3.12, ...FEET2], [3.95, ...RING], [4.3, ...RING2],
  [5.1, [-0.5, 1.2, 1.75], [1.35, 0.55, 0.35], 0.46, 62], [6.2, [-0.52, 1.16, 1.5], [1.4, 0.6, 0.5], 0.45, 62], [8.0, [-0.1, 1.14, 1.75], [0.1, 0.8, -1.2], 0.42, 60], [9.2, [-0.06, 1.08, 1.45], [0.06, 0.76, -1.2], 0.42, 58],
  [10.9, [-0.06, 0.6, 1.3], [-0.06, 0.08, -0.2], 0.52, 62], [12.4, [-0.26, 0.6, 1.4], [0.34, 0.1, 0.3], 0.51, 62], [14.1, [-0.14, 0.98, -0.54], [0.62, 0.84, 0.9], 0.42, 64], [15.6, [-0.2, 0.98, -0.5], [0.62, 0.83, 0.88], 0.42, 62], [16.9, [-0.12, 0.98, -0.42], [0.68, 0.82, 0.86], 0.42, 61],
  [18.4, [0.26, 0.98, -0.04], [-0.84, 0.76, 0.52], 0.4, 62], [19.5, [0.32, 0.98, 0.06], [-0.84, 0.76, 0.52], 0.4, 61], [20.5, [0.2, 0.98, -0.02], [-0.84, 0.76, 0.52], 0.4, 60], [21.9, [-0.2, 0.98, -0.55], [0.69, 0.86, 0.87], 0.42, 58], [23.2, [-0.1, 0.98, -0.52], [0.69, 0.86, 0.87], 0.42, 57], [24.4, [-0.12, 0.98, -0.48], [0.69, 0.86, 0.87], 0.42, 58],
  [26.1, [-0.26, 1.02, 0.98], [-0.12, 0.72, -0.8], 0.42, 78], [27.7, [-0.3, 1.02, 0.96], [0.42, 0.72, -0.55], 0.42, 64], [29.5, [-0.02, 1.02, 1.0], [-0.46, 0.74, -0.5], 0.42, 62], [31.4, [-0.16, 0.98, -0.55], [0.65, 0.86, 0.86], 0.42, 60], [33.2, [-0.16, 0.98, -0.51], [0.65, 0.86, 0.86], 0.42, 58],
  [34.05, [0.06, 1.0, 1.25], [1.9, 0.5, 0.75], 0.42, 62], [34.75, [1.7, 1.02, 2.15], [1.0, 0.45, 0.3], 0.42, 62], [35.5, [4.0, 1.0, 0.7], [0.75, 0.0, 0.25], 0.5, 62], [36.5, [3.9, 1.0, 0.5], [0.6, 0.1, 0.15], 0.48, 60], [37.45, [1.75, 1.04, 2.2], [0.0, 0.7, -0.1], 0.42, 60], [38.35, [0.12, 1.02, 1.66], [-0.46, 0.92, -0.26], 0.38, 52], [39.2, [0.04, 1.02, 1.5], [-0.46, 0.92, -0.26], 0.38, 54],
  [40.5, [0.0, 1.14, 3.1], [0.02, 0.6, 0.0], 0.44, 72], [41.8, [0.06, 1.12, 3.0], [0.0, 0.62, 0.0], 0.43, 70], [43.1, [-0.32, 0.99, 0.22], [0.84, 0.76, 0.55], 0.42, 56], [44.7, [-0.26, 1.02, 0.24], [0.84, 0.76, 0.55], 0.42, 54],
  [46.3, [0.0, 1.16, 3.2], [0.0, 0.58, 0.0], 0.43, 69], [47.6, [-0.1, 1.14, 2.6], [0.3, 0.6, 0.1], 0.43, 62], [49.0, [-0.3, 1.0, 2.0], [0.7, 0.66, 0.2], 0.42, 58], [50.3, [-0.18, 0.98, 1.95], [0.7, 0.65, 0.2], 0.42, 57], [51.5, [-0.28, 0.96, 1.85], [0.7, 0.64, 0.2], 0.42, 58],
  [52.5, ...FEET], [54.4, ...FEET2], [56.75, [-0.2, 1.0, -0.54], [0.65, 0.8, 0.86], 0.42, 64], [57.75, [-0.1, 1.0, -0.5], [0.65, 0.8, 0.86], 0.42, 64],
  [59.2, [-0.24, 1.0, 0.0], [1.3, 0.8, 0.95], 0.42, 66], [60.5, [-0.36, 1.0, 0.1], [1.36, 0.8, 1.37], 0.42, 79], [61.3, [-0.32, 0.98, 0.42], [1.3, 0.76, 1.37], 0.42, 80], [62.3, [-0.34, 0.9, 1.5], [0.95, 0.45, 0.78], 0.48, 66], [END, [-0.28, 0.72, 2.0], [0.12, 0.08, 0.25], 0.5, 62]];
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
