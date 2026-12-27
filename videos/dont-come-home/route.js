// ONE camera for the whole film (Standing Orders 4b and 27). It never cuts: when it goes from one room to the other it really flies through the glass of a phone. Pure numbers.
import { END, OFF, PA, PB, W, X, YAW, leg } from './time.js';
const Y = 1.12, D = Math.PI / 180, ME = 0;
/** keys per stretch, in that room's own coordinates: [time, lens place, the point it looks at, where that point sits (0 top .. 1 bottom), vertical lens angle] */
export const R = [
  // 0 hostel: you, the phone, and into it
  [[0, [-0.15, Y, 1.44], [-0.11, 1.05, -0.4], 0.41, 61], [0.6, [-0.04, Y, 1.12], [-0.02, 1.06, -0.2], 0.42, 61], [1.3, [0.02, Y, 0.8], [0.12, 1.09, 0.1], 0.44, 60]],
  // 1 flat: him behind her; the three of them; the two of you side by side; Maa; the phone; her hand
  [[3.05, [0.06, Y, 1.6], [0.54, 1.05, -1.05], 0.41, 55], [3.8, [0.22, Y, 1.26], [0.59, 1.05, -1.05], 0.41, 56], [4.75, [-0.02, Y, 2.08], [-0.03, 1.05, 0], 0.4, 60], [6.0, [0.03, Y, 1.98], [-0.02, 1.05, 0], 0.4, 61],
    [6.95, [0.32, Y, 1.52], [0.34, 1.05, 0], 0.4, 60], [8.0, [0.4, Y, 1.44], [0.3, 1.05, 0], 0.4, 61], [8.95, [0.4, Y, 1.42], [0.33, 1.05, 0], 0.4, 61], [9.85, [-0.2, Y, 1.5], [-0.34, 1.07, 0], 0.4, 58], [11.3, [-0.1, Y, 1.36], [-0.3, 1.07, 0], 0.4, 58], [12.75, [-0.06, Y, 2.12], [-0.02, 1.07, 0], 0.4, 60], [14.0, [0.05, Y, 1.98], [0.0, 1.07, 0], 0.4, 61], [15.3, [-0.05, Y, 2.08], [-0.02, 1.07, 0], 0.4, 60],
    [16.4, [-0.25, Y, 1.42], [-0.34, 1.07, 0], 0.4, 58], [17.4, [-0.12, Y, 1.36], [-0.28, 1.05, 0], 0.4, 58], [18.0, [0.0, Y, 1.42], [0.03, 1.02, 0.62], 0.43, 58]],
  // 2 hostel: your shirt and its price tag, then back to the phone
  [[19.85, [-0.22, Y, 0.94], [-0.26, 1.0, -0.6], 0.4, 58], [20.5, [-0.12, Y, 1.16], [-0.12, 1.04, -0.5], 0.4, 61], [21.2, [-0.1, Y, 1.17], [-0.08, 1.05, -0.4], 0.41, 62], [21.55, [0.0, Y, 0.86], [0.09, 1.09, 0.1], 0.44, 60]],
  // 3 flat: past Maa to him; the three again; he gets up and goes in; into Maa's phone
  [[23.05, [0.42, Y, 0.62], [0.6, 1.03, -1.05], 0.4, 57], [24.35, [0.54, Y, 0.42], [0.62, 1.03, -1.05], 0.4, 57], [25.35, [-0.02, Y, 2.08], [-0.03, 1.05, 0], 0.4, 60], [26.8, [0.03, Y, 1.98], [-0.02, 1.05, 0], 0.4, 61], [27.7, [0.3, Y, 1.36], [0.5, 1.05, -1.05], 0.4, 58], [28.8, [0.3, Y, 1.22], [0.5, 1.03, -1.1], 0.4, 58], [29.9, [0.2, Y, 1.3], [0.3, 1.03, -1.9], 0.4, 54], [30.75, [0.2, Y, 1.36], [0.25, 1.04, -1.9], 0.4, 54]],
  // 4 hostel: your hands, Papa's photo, you and Maa; her whisper; your shout
  [[32.15, [-0.2, Y, 0.98], [-0.2, 1.02, -0.6], 0.41, 58], [33.05, [-0.47, Y, 1.04], [-0.11, 1.2, -0.9], 0.42, 53], [34.25, [-0.4, Y, 0.92], [-0.08, 1.2, -0.9], 0.42, 53], [35.2, [-0.1, Y, 1.18], [-0.08, 1.05, -0.4], 0.41, 62], [36.3, [-0.02, Y, 1.05], [-0.01, 1.05, -0.2], 0.4, 61], [37.4, [-0.1, Y, 1.16], [-0.04, 1.05, -0.2], 0.4, 61], [38.9, [-0.13, Y, 1.06], [-0.02, 1.05, -0.2], 0.41, 63], [40.1, [-0.05, Y, 1.12], [-0.03, 1.05, -0.3], 0.4, 62], [41.05, [-0.12, Y, 1.2], [-0.09, 1.05, -0.4], 0.41, 62], [41.75, [0.02, Y, 0.82], [0.08, 1.08, 0], 0.44, 61]],
  // 5 flat: Maa's answer; who stands behind her; the phone falls with us in it; he picks us up
  [[43.35, [-0.7, Y, 2.72], [-0.61, 1.07, 1.2], 0.4, 58], [44.8, [-0.62, Y, 2.58], [-0.6, 1.07, 1.2], 0.4, 58], [45.7, [-0.3, Y, 3.2], [-0.35, 1.07, 0], 0.4, 59], [46.5, [-0.22, Y, 3.0], [-0.3, 1.07, 0], 0.4, 57], [47.5, [-0.02, Y, 1.0], [0.16, 1.05, -2.1], 0.4, 50], [48.35, [0.04, Y, 0.72], [0.17, 1.05, -2.1], 0.4, 50], [49.45, [-0.3, Y, 3.0], [-0.28, 1.07, 0], 0.4, 58], [49.92, [-0.3, 1.1, 3.04], [-0.25, 1.06, 0], 0.41, 59],
    [50.52, [-0.2, 0.25, 2.8], [-0.14, 0.72, 1.0], 0.5, 64], [51.2, [-0.13, 0.25, 2.86], [-0.12, 0.95, 1.4], 0.5, 64], [52.2, [-0.62, Y, 2.8], [-0.48, 1.06, 1.5], 0.4, 60], [53.5, [-0.5, Y, 2.7], [-0.47, 1.06, 1.5], 0.4, 58], [54.5, [-0.58, Y, 2.68], [-0.47, 1.06, 1.5], 0.4, 58]],
  // 6 hostel: out of the glass again: the two of you, face to face
  [[55.65, [0.0, Y, 0.9], [0.0, 1.05, -0.3], 0.41, 61], [56.5, [-0.07, Y, 1.12], [-0.06, 1.05, -0.4], 0.41, 61], [END, [-0.15, Y, 1.44], [-0.11, 1.05, -0.4], 0.41, 61]],
];
void ME; void W; void PB;
const row = ([t, p, l, f, fov]) => { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2]; return [t, ...p, Math.atan2(dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)) - Math.atan((0.5 - f) * 2 * Math.tan(fov * D / 2)), fov]; };
const XFOV = 58;
/** shape-preserving cubic; s0 / s1 = given speeds at the two ends (null: at rest) */
function curve(keys, s0, s1) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  const m = y.map((v, d) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } if (s0) o[0] = s0[d] ?? 0; if (s1) o[n - 1] = s1[d] ?? 0; return o; });
  return (T) => { let i = 0; while (i < n - 2 && t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = Math.min(1, Math.max(0, (T - t[i]) / h)), u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}
const LEGS = R.map((keys, i) => { const a = X[i - 1], b = X[i], k = keys.map(row); if (a) k.unshift([a.t, ...a.inn[0], a.h, 0, XFOV]); if (b) k.push([b.t, ...b.out[0], b.h, 0, XFOV]); const sp = (x, v) => (x ? [...v, 0, 0, 0] : null); return curve(k, a ? sp(a, a.inn[1]) : [0.09, 0, -0.34, 0.1, 0, 0], b ? sp(b, b.out[1]) : [-0.05, 0, 0.12, -0.02, 0, 0]); });
/** the lens at film time T: p in the one world, q in the room's own coordinates, h heading (0 = -z, + = right), v tilt, fov, f forward, r right */
export function CAM(T, i = leg(T)) {
  const [x, y, z, h, v, fov] = LEGS[i](T), o = OFF[i], s = 0.0016, W0 = 2 * Math.PI / END, hh = h + s * (Math.sin(T * W0 * 19 + 1) + 0.6 * Math.sin(T * W0 * 43)), vv = v + s * 0.6 * Math.sin(T * W0 * 29 + 2);
  return { q: [x, y, z], p: [x + o[0], y + o[1], z + o[2]], h: hh, v: vv, fov, f: [Math.sin(hh) * Math.cos(vv), Math.sin(vv), -Math.cos(hh) * Math.cos(vv)], r: [Math.cos(hh), 0, Math.sin(hh)] };
}
/** Where a point (room coordinates) is in the picture: x and y from 0 (left/top) to 1, its distance ahead, and how much of the picture's width one metre fills there. */
export function seen(T, q) { const c = CAM(T), d = q.map((v, i) => v - c.q[i]), z = d.reduce((a, v, i) => a + v * c.f[i], 0), x = d[0] * c.r[0] + d[2] * c.r[2], up = [-Math.sin(c.v) * Math.sin(c.h), Math.cos(c.v), Math.sin(c.v) * Math.cos(c.h)], y = d.reduce((a, v, i) => a + v * up[i], 0), k = Math.tan(c.fov * D / 2) * z; return { x: 0.5 + x / (k * 9 / 16) / 2, y: 0.5 - y / k / 2, z, w: 1 / (k * 9 / 8) }; }
void PA; void YAW;
