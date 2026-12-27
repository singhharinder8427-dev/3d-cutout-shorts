// ONE camera curve for the whole film (Standing Orders 4b and 27): place, heading, tilt and lens, shape-preserving, closed into a loop. Pure numbers.
import { END } from './time.js';
const Y = 1.18;
/** [time, lens place, the thing it is about, where that thing sits in the picture (0 top .. 1 bottom), vertical lens angle] */
export const R = [
  // the stall: a cup smashes, the tea seller, you
  [0.0, [0.42, Y, 1.78], [-0.42, 0.5, 0.05], 0.55, 66], [0.75, [0.3, Y, 1.62], [-0.3, 0.62, -0.1], 0.5, 66], [1.7, [0.1, Y, 1.02], [0.06, 1.2, -1.4], 0.4, 64], [3.0, [0.42, Y, 0.86], [0.16, 1.2, -1.4], 0.4, 62],
  [4.15, [0.6, Y, 1.75], [0.78, 1.12, -0.1], 0.4, 62], [5.5, [0.84, Y, 1.42], [1.0, 1.0, 0.05], 0.42, 60], [6.6, [0.96, Y, 1.12], [1.04, 0.86, 0.1], 0.47, 58],
  [7.6, [0.62, Y, 0.86], [0.42, 1.1, -0.8], 0.42, 60], [8.9, [0.02, Y, 0.18], [-0.6, 1.26, -1.72], 0.42, 54], [11.0, [-0.12, Y, -0.16], [-0.6, 1.26, -1.72], 0.42, 52],
  [12.05, [0.55, Y, 1.7], [0.56, 1.15, -0.7], 0.4, 64], [13.1, [0.6, Y, 1.98], [0.78, 1.12, -0.5], 0.4, 64], [13.65, [0.76, Y, 1.9], [0.98, 1.12, -0.3], 0.4, 64],
  // along the platform to your window
  [14.35, [2.5, Y, 1.05], [6.0, 1.16, -0.1], 0.45, 60], [14.95, [4.1, Y, 0.36], [6.06, 1.08, -0.5], 0.45, 56], [15.8, [4.98, Y, 0.16], [6.12, 1.08, -0.5], 0.45, 58],
  // in, round once in the dark ("andhere mein"), to face the way we came: you in front, the window and the table behind your head
  [16.2, [6.45, Y, 0.12], [8.6, 1.16, 1.5], 0.45, 64], [16.62, [7.95, Y, 0.2], [7.35, 1.16, 2.1], 0.46, 68], [17.16, [9.05, Y, 0.28], [7.3, 1.0, -0.75], 0.44, 68], [17.9, [9.25, Y, 0.18], [7.3, 0.98, -0.92], 0.43, 66], [19.75, [8.94, Y, 0.1], [7.3, 0.94, -0.9], 0.42, 64],
  // morning at the window
  [20.6, [8.55, Y, 0.02], [6.1, 1.3, -0.24], 0.44, 63], [21.7, [8.28, Y, 0.0], [6.72, 1.12, -0.14], 0.42, 62], [22.9, [7.98, Y, -0.02], [6.74, 1.04, -0.14], 0.42, 58], [23.9, [7.8, Y, -0.02], [6.76, 1.0, -0.14], 0.43, 56],
  [24.7, [8.2, Y, 0.26], [6.4, 1.04, -0.22], 0.43, 62], [25.95, [7.62, Y, 0.48], [5.55, 0.96, 0.4], 0.45, 62], [27.0, [8.3, Y, 0.3], [6.4, 1.04, -0.12], 0.43, 63],
  [28.3, [8.45, Y, 0.2], [6.68, 1.0, -0.4], 0.42, 63], [29.35, [8.18, Y, 0.04], [6.66, 0.94, -0.56], 0.43, 60], [30.2, [7.52, Y, -0.36], [6.66, 0.88, -0.84], 0.47, 56],
  // the second night: the same picture as the first, nearer
  [31.35, [9.0, Y, 0.0], [7.3, 0.9, -0.98], 0.42, 64], [33.3, [8.82, Y, -0.08], [7.3, 0.9, -1.0], 0.42, 63],
  [34.4, [8.86, Y, -0.04], [7.26, 0.98, -1.03], 0.42, 64], [35.9, [8.06, Y, -0.12], [6.72, 0.84, -1.1], 0.46, 58], [37.0, [7.78, Y, -0.16], [6.68, 0.82, -1.0], 0.46, 56], [38.6, [7.5, Y, -0.26], [6.66, 0.9, -0.82], 0.46, 54],
  // the smash
  [39.9, [8.45, Y, 0.1], [7.1, 1.06, -0.5], 0.42, 62], [40.85, [8.95, Y, 0.12], [7.1, 0.98, -0.42], 0.44, 66], [41.5, [8.95, Y, 0.1], [7.4, 0.42, -0.36], 0.5, 66], [42.7, [8.7, Y, 0.04], [7.45, 0.34, -0.36], 0.5, 64],
  [43.75, [9.02, Y, 0.12], [7.1, 0.96, -0.5], 0.43, 68], [44.75, [9.14, Y, 0.1], [7.3, 0.88, -0.92], 0.42, 70], [46.0, [9.0, Y, 0.06], [7.3, 0.86, -0.98], 0.42, 70], [47.6, [9.05, Y, 0.02], [7.3, 0.74, -0.98], 0.42, 71], [49.9, [8.74, Y, -0.08], [7.3, 0.72, -1.0], 0.42, 71], [51.9, [8.66, Y, -0.12], [7.3, 0.86, -1.0], 0.42, 69],
  // out of the window and back along the platform
  [52.85, [8.5, Y, 0.0], [6.8, 1.08, -0.2], 0.44, 66], [53.6, [7.35, Y, 0.02], [4.4, 1.14, 1.2], 0.45, 65], [54.2, [5.65, Y, 0.2], [2.9, 1.14, 0.85], 0.44, 64], [54.85, [3.45, Y, 1.0], [1.2, 1.14, -0.02], 0.42, 64], [55.45, [1.75, Y, 1.82], [0.66, 1.14, -0.55], 0.4, 64],
  [56.3, [0.98, Y, 1.98], [0.6, 1.14, -0.55], 0.4, 64], [57.75, [0.9, Y, 1.92], [0.78, 1.16, -0.4], 0.4, 64], [58.55, [1.0, Y, 1.74], [1.28, 1.18, -0.3], 0.4, 66], [59.2, [0.98, Y, 1.68], [1.26, 1.18, -0.3], 0.4, 66],
  [60.35, [0.0, Y, 0.78], [-0.13, 1.17, -1.6], 0.4, 62], [61.6, [-0.02, Y, 0.62], [-0.13, 1.16, -1.6], 0.4, 62], [62.55, [0.3, Y, 1.24], [-0.08, 1.08, -0.9], 0.42, 63], [END, [0.42, Y, 1.78], [-0.42, 0.5, 0.05], 0.55, 66]];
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
/** { p, h heading (0 = towards -z, + = right), v tilt, fov, f, r } at film time T */
export function CAM(T) {
  const [x, y, z, h, v, fov] = C(T), q = 0.002, w = (2 * Math.PI) / END, hh = h + q * (Math.sin(T * w * 28 + 1) + 0.6 * Math.sin(T * w * 68)), vv = v + q * 0.6 * Math.sin(T * w * 33 + 2);      // a breath of hand-held, whole turns per film
  return { p: [x, y, z], h: hh, v: vv, fov, f: [Math.sin(hh) * Math.cos(vv), Math.sin(vv), -Math.cos(hh) * Math.cos(vv)], r: [Math.cos(hh), 0, Math.sin(hh)] };
}
/** Where a point is in the picture: x and y from 0 (left/top) to 1, and its distance ahead. */
export function seen(T, q) { const c = CAM(T), d = q.map((v, i) => v - c.p[i]), z = d.reduce((a, v, i) => a + v * c.f[i], 0), x = d[0] * c.r[0] + d[2] * c.r[2], up = [-Math.sin(c.v) * Math.sin(c.h), Math.cos(c.v), Math.sin(c.v) * Math.cos(c.h)], y = d.reduce((a, v, i) => a + v * up[i], 0), k = Math.tan(c.fov * D / 2) * z; return { x: 0.5 + x / (k * 9 / 16) / 2, y: 0.5 - y / k / 2, z }; }
