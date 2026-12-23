// The one camera of the film: a smooth curve through [T, position, look point, lens, name, ...what must be in the picture]. No cuts anywhere.
import { END, EV, HER, INLOCK, LOCK, PILLOW, W, WE, whereAt } from './time.js';

const TAU = Math.PI * 2, EYE = [-0.1, 1.42, 1.15], Y = 'you', M = 'milk', S = 'she';
/** Aim at a face: it lands at (x, y) in the picture (-1..1, y up; the captions sit at -0.28 .. -0.54). */
const on = (who, x = 0, y = 0.15) => ({ who, x, y });
export const FRAME0 = [EYE, on(M, -0.02, 0.45), 64];
export const R = [
  // 1-2: your own eyes on the doorstep, then a sidestep that becomes a walk round him
  [0, ...FRAME0, '1 a packet is coming at you', M], [0.62, [-0.09, 1.43, 1.15], on(M, 0.24, 0.2), 62, '1 up at him'], [W(2), [-0.1, 1.38, 1.1], on(M, -0.08, 0.58), 63, '1 one'], [1.86, [-0.11, 1.42, 1.16], on(M, 0.2, 0.26), 62, '1 look at him'], [W(5), [-0.12, 1.45, 1.2], on(M, -0.18, 0.52), 62, '1 two', M], [2.93, [-0.11, 1.4, 1.14], on(M, 0.14, 0.2), 62, '1 his grin'], [W(7), [-0.1, 1.36, 1.08], on(M, -0.08, 0.6), 62, '1 your hands dip'],
  [W(9) + 0.1, [-0.1, 1.43, 1.08], on(M, 0, 0.16), 60, '1 up to his grin', M], [W(14), [0.14, 1.46, 1.3], on(M, 0.02, 0.14), 56, '2 madam', M], [W(18), [0.32, 1.47, 1.52], on(M, -0.06, 0.14), 56, '2 one finger', M], [W(20), [0.5, 1.48, 1.78], on(M, -0.04, 0.14), 57, '2 out of your eyes', M],
  // 3-4: he crosses the picture, and there you are
  [WE(21) - 0.1, [0.86, 1.5, 2.5], on(M, -0.1, 0.12), 58, '3 round him', M], [W(23), [0.72, 1.5, 3.5], on(Y, -0.13, 0.2), 56, '3 you', Y], [W(25), [0.55, 1.5, 3.95], on(Y, -0.5, 0.2), 54, '3 home', Y], [W(27), [0.45, 1.48, 3.65], on(Y, -0.42, 0.18), 56, '3 alone', Y], [W(29) + 0.1, [0.42, 1.47, 3.4], on(Y, -0.46, 0.16), 57, '3 the curtain', Y, [0.98, 1.6, 0]],
  [W(30) + 0.1, [0.12, 1.45, 3.0], on(Y, 0.0, 0.16), 50, '4 maybe', Y], [W(32), [-0.5, 1.47, 3.6], on(Y, 0.2, 0.14), 57, '4 next door', Y], [W(35), [-0.7, 1.48, 4.3], [-0.68, 1.25, 0.2], 60, '4 her door', Y, [-1.9, 1.2, 0]],
  // 5: the lock
  [W(38), [-1.1, 1.45, 3.1], on(Y, 0.3, 0.2), 54, '5 walking over', Y], [W(42), [-1.75, 1.4, 2.4], on(Y, 0.42, 0.16), 63, '5 about to knock', Y], [W(46) + 0.1, [-2.3, 0.85, 1.55], [-2.32, 0.3, 0.12], 58, '5 old papers'], [W(49) + 0.15, [-2.25, 0.9, 1.2], [-2.2, 0.62, 0.05], 56, '5 months'], [W(51) + 0.05, [-1.98, 1.13, 0.72], LOCK, 50, '5 rust', LOCK], [W(53) + 0.1, [-1.93, 1.13, 0.52], LOCK, 46, '5 the lock', LOCK],
  [W(55) + 0.1, [-2.5, 1.45, 1.92], on(Y, -0.38, 0.1), 58, '5 back to your face', Y, [1.5, 1.5, 0]], [WE(56) + 0.1, [-2.6, 1.47, 2.05], on(Y, -0.42, 0.1), 57, '5 the hand at your curtain', Y, [1.5, 1.5, 0]],
  // 6: the lane is empty; in, and into the fridge
  [W(58) + 0.1, [-2.2, 1.48, 2.05], [3.0, 1.32, 2.2], 56, '6 he has gone', [18, 1.0, 2.9]], [W(60), [-1.6, 1.48, 1.95], [2.4, 1.3, 1.5], 58, '6 only his tail light'], [W(62), [-0.3, 1.46, 0.8], [0.15, 1.3, -1.6], 60, '6 in at your door'], [W(63) + 0.05, [0.08, 1.42, -1.15], [1.9, 1.2, -1.55], 60, '6 kitchen'], [W(64) + 0.1, [1.35, 1.32, -1.42], [2.5, 1.02, -1.85], 60, '6 fridge', [2.6, 0.95, -1.8]],
  [W(66), [2.12, 1.18, -1.7], [2.75, 1.0, -1.85], 64, '6 both packets in'], [W(67), [2.72, 1.15, -1.77], [2.74, 1.1, -2.4], 70, '6 past them'], [W(68) + 0.08, [3.0, 1.14, -1.775], on(Y, 0.04, 0.24), 74, '6 looking out at you', Y], [W(70), [3.03, 1.14, -1.775], [1.9, 1.09, -1.76], 74, '6 the door shuts'],
  // 7: she takes one; the door opens again and it is evening
  [W(72) - 0.35, [3.03, 1.13, -1.775], [2.0, 1.05, -1.72], 72, '7 dark'], [W(73), [3.0, 1.12, -1.775], [2.2, 1.0, -1.68], 68, '7 fingers', [2.4, 1.0, -1.6]], [W(75), [3.02, 1.13, -1.775], [2.1, 1.03, -1.74], 71, '7 one packet slides out'], [W(77) + 0.1, [3.02, 1.14, -1.775], on(Y, 0.04, 0.24), 72, '7 your face', Y], [W(80), [2.96, 1.14, -1.775], [2.2, 1.03, -1.84], 68, '7 only one', [2.62, 0.92, -1.9]], [W(82) - 0.1, [2.9, 1.17, -1.775], on(Y, 0.05, 0.2), 64, '7 your smile goes', Y],
  // 8: the lock on your own door
  [WE(82) + 0.08, [2.2, 1.24, -1.74], [1.0, 1.25, -1.2], 62, '8 out past you'], [W(84) - 0.04, [1.52, 1.33, -1.24], [0.0, 1.22, -1.0], 60, '8 to the doorway'], [W(85) - 0.04, [0.72, 1.31, -1.28], [-0.25, 1.16, -0.4], 56, '8 through it'], [W(85) + 0.2, [0.12, 1.25, -1.0], INLOCK, 50, '8 the lock', INLOCK], [W(86) + 0.25, [0.02, 1.2, -0.8], INLOCK, 46, '8 whole', INLOCK],
  [W(89), [0.38, 1.42, -2.15], on(Y, 0.04, 0.14), 52, '8 thinking', Y], [W(92), [0.33, 1.42, -2.3], on(Y, 0.0, 0.14), 51, '8 only one, surely', Y], [W(94), [0.28, 1.41, -2.45], on(Y, 0.06, 0.14), 50, '8 not so sure', Y],
  // 9: the switch clicks, the house is dark, the lens goes to the bed
  [W(95) + 0.15, [0.22, 1.36, -2.7], [-1.2, 1.2, -2.35], 54, '8 lights out'], [W(97), [0.18, 1.18, -3.3], [-0.87, 0.92, -4.35], 54, '9 that night'], [W(98) + 0.15, [0.14, 1.06, -3.5], on(PILLOW, -0.02, 0.18), 52, '9 your bed', PILLOW], [W(101), [0.04, 1.0, -3.64], on(PILLOW, 0.0, 0.2), 50, '9 eyes wide open', PILLOW], [W(103), [-0.12, 1.02, -3.72], on(PILLOW, 0.04, 0.2), 50, '9 a feeling', PILLOW], [W(105), [-0.2, 1.05, -3.7], on(PILLOW, 0.1, 0.2), 51, '9 in the room', PILLOW], [W(107) + 0.1, [-0.32, 1.1, -3.62], on(PILLOW, 0.16, 0.18), 54, '9 someone else', PILLOW, [-0.74, 0.9, -4.94]], [WE(110) - 0.18, [-0.42, 1.2, -3.5], on([-0.12, 1.0, -5.22], 0.0, 0.14), 52, '9 is here', PILLOW],
  // 10: out to the milkman
  [WE(110) + 0.26, [-0.4, 1.28, -3.15], [-1.4, 1.24, -3.0], 54, '10 the bell'], [EV.fly - 0.04, [-0.12, 1.4, -1.8], [-0.1, 1.3, 0.2], 58, '10 to the door'], [W(113) + 0.1, [-0.06, 1.43, -0.6], on(M, 0.1, 0.12), 58, '10 it flies open', M], [W(114) + 0.12, [0.06, 1.45, 0.2], [-0.6, 1.34, 2.3], 58, '10 out'], [W(116), [0.62, 1.47, 1.0], [-0.55, 1.34, 2.1], 58, '10 you run out'], [W(119), [0.7, 1.46, 2.75], on(Y, -0.04, 0.16), 52, '10 which madam?', Y], [WE(121), [0.62, 1.46, 2.95], on(Y, -0.06, 0.15), 50, '10 you want the answer', Y],
  // 11: he points at your kitchen window
  [W(123), [0.72, 1.46, 3.7], on(M, -0.06, 0.15), 52, '11 he laughs', M], [W(126), [0.66, 1.47, 3.9], on(M, -0.04, 0.15), 50, '11 oh, her', M], [W(129), [0.5, 1.5, 4.12], on(M, -0.34, 0.14), 55, '11 the one who', M], [W(131), [-0.12, 1.5, 4.15], on(Y, -0.44, 0.1), 55, '11 at your kitchen window', Y, S], [W(133), [-0.16, 1.5, 3.95], on(Y, -0.48, 0.1), 54, '11 stands', Y, S], [WE(135), [-0.14, 1.5, 3.72], on(Y, -0.5, 0.09), 53, '11 every day', Y, S],
  // 12: you turn
  [W(137), [0.12, 1.5, 3.0], [0.95, 1.47, 0.1], 54, '12 you turn', [1.5, 1.5, 0]], [W(139) + 0.1, [0.62, 1.5, 2.2], [1.42, 1.5, 0.0], 52, '12 the window', [1.5, 1.5, 0]], [W(141) + 0.15, [0.98, 1.5, 1.7], [1.5, 1.5, 0], 50, '12 nobody', [1.5, 1.5, 0]], [W(144), [1.16, 1.5, 1.36], [1.5, 1.5, 0.0], 48, '12 only the curtain', [1.5, 1.5, 0]], [WE(147), [1.24, 1.48, 1.18], [1.46, 1.36, 0.0], 48, '12 still swinging'],
  // 13: he looks past you
  [W(148) + 0.05, [1.2, 1.48, 1.34], [0.9, 1.4, 0.0], 50, '13 back'], [W(151), [0.9, 1.46, 1.95], on(M, 0.0, 0.14), 52, '13 the milkman', M], [W(153), [0.84, 1.47, 2.85], on(M, -0.12, 0.17), 52, '13 his eyes go over your shoulder', M], [W(155), [0.26, 1.48, 3.75], on(Y, -0.22, 0.14), 47, '13 right behind', Y], [W(158), [0.16, 1.48, 3.62], on(Y, -0.28, 0.13), 46, '13 someone', Y, S], [W(160), [0.13, 1.49, 3.46], on(Y, -0.27, 0.12), 48, '13 yes madam', Y, S], [W(164), [0.1, 1.5, 3.2], on(Y, -0.27, 0.12), 51, '13 only one', Y, S], [W(168), [0.09, 1.52, 3.02], on(Y, -0.23, 0.13), 54, "13 person's milk", Y, S],
  // 14: in your face, and round to the first frame
  [W(169), [0.08, 1.54, 2.92], on(S, 0.1, 0.18), 49, '14 she comes', S], [W(171) + 0.12, [0.06, 1.54, 2.62], [0.06, 1.55, 1.2], 50, '14 in your face'], [W(173), [-0.02, 1.46, 1.55], [-0.85, 1.3, 2.8], 58, '14 round'], [W(175), [-0.1, 1.43, 1.2], on(M, -0.14, 0.3), 62, '14 that morning', M], [END, ...FRAME0, '14 = frame 0', M],
];
/** The look point that puts a head at the wanted place in the picture. */
function aim(T, p, { who, x, y }, fov) {
  const a = Array.isArray(who) ? null : whereAt(who, T), q = a ? [a.x, 1.35 * (who === S ? HER : 1), a.z] : who, t = Math.tan((fov * Math.PI) / 360), v = q.map((c, i) => c - p[i]); let yaw = Math.atan2(v[0], -v[2]), tilt = Math.atan2(v[1], Math.hypot(v[0], v[2]));
  for (let i = 0; i < 12; i++) { const f = [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), -Math.cos(yaw) * Math.cos(tilt)], r = [Math.cos(yaw), 0, Math.sin(yaw)], u = [-r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1]], d = (m) => v[0] * m[0] + v[1] * m[1] + v[2] * m[2], z = d(f); yaw += Math.atan(d(r) / z) - Math.atan(x * t * 0.5625); tilt += Math.atan(d(u) / z) - Math.atan(y * t); }
  return [p[0] + Math.sin(yaw) * Math.cos(tilt), p[1] + Math.sin(tilt), p[2] - Math.cos(yaw) * Math.cos(tilt)];
}
/** Monotone cubic through the keys: never overshoots, never stops dead. Channels: x, y, z, heading, tilt, lens. */
const CURVE = (() => {
  const t = R.map((k) => k[0]); for (let i = 1; i < t.length; i++) if (!(t[i] > t[i - 1] + 0.02)) throw new Error(`camera keys out of order at ${i}: ${R[i - 1][4]} ${t[i - 1]} -> ${R[i][4]} ${t[i]}`);
  for (const k of R) if (!Array.isArray(k[2])) k[2] = aim(k[0], k[1], k[2], k[3]);
  let py = null; const ch = R.map(([, p, l, f]) => { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2]; let y = Math.atan2(dx, -dz); if (py !== null) { while (y - py > Math.PI) y -= TAU; while (y - py < -Math.PI) y += TAU; } py = y; return [...p, y, Math.atan2(dy, Math.hypot(dx, dz)), f]; }), n = t.length, C = ch[0].length, h = [], D = [], m = ch.map(() => []);
  for (let i = 0; i < n - 1; i++) { h[i] = t[i + 1] - t[i]; D[i] = ch[i].map((v, c) => (ch[i + 1][c] - v) / h[i]); }
  for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) { if (i === 0 || i === n - 1) { m[i][c] = i ? D[n - 2][c] : D[0][c]; continue; } const a = D[i - 1][c], b = D[i][c]; if (a * b <= 0) m[i][c] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i][c] = (w1 + w2) / (w1 / a + w2 / b); } }
  return (T) => { T = Math.min(t[n - 1], Math.max(t[0], T)); let i = 0; while (i < n - 2 && t[i + 1] <= T) i++; const u = (T - t[i]) / h[i], u2 = u * u, u3 = u2 * u; return ch[i].map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h[i] * m[i][c] + (-2 * u3 + 3 * u2) * ch[i + 1][c] + (u3 - u2) * h[i] * m[i + 1][c]); };
})();
export function CAM(T) { const [x, y, z, yaw, tilt, fov] = CURVE(T); return { p: [x, y, z], yaw, tilt, fov, f: [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), -Math.cos(yaw) * Math.cos(tilt)], r: [Math.cos(yaw), 0, Math.sin(yaw)] }; }
/** Where a point lands in the picture at time T: x, y in -1..1 (y up), z = distance ahead; null when it is behind the lens. */
export function shot(T, q) { const c = CAM(T), v = q.map((a, i) => a - c.p[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = dot(v, c.f); if (z < 0.05) return null; const [fx, fy, fz] = c.f, [rx, , rz] = c.r, u = [-rz * fy, rz * fx - rx * fz, rx * fy], t = Math.tan((c.fov * Math.PI) / 360); return { x: dot(v, c.r) / z / t / 0.5625, y: dot(v, u) / z / t, z, r: (s) => s / z / t }; }
