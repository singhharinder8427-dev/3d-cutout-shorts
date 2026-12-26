// Where everything stands, when things happen, and ONE camera curve for the whole film. Pure arithmetic, metres, film time.
// x = east, z = south, y = up. A brook has cut the fields open along z = 0: north of it (z < 0) the fields at y = 0, south of it only air and the brook at y = FLOOR.
// So the cut face (z = 0, y < 0) shows the soil like a slice of cake, and the lens can go down to it without passing through anything.
import { clamp01, E, END, LEN, W } from './time.js';

export const FLOOR = -1.75, HEAD = 1.36;
export const H1 = -1.0, H2 = 1.0, HS = -2.0, CARROT = -1.52, DOOR = 2.75;                     // his pair, her pair, the sock, a carrot, the little front door
export const SLOT = { w: 0.64, h: 0.5, d: 0.36 };                                             // a planting hole, open to the cut face
export const EV = {
  in: W(5) - 0.1, fill0: W(9), fill1: W(21) + 0.12, gulp: W(21) + 0.02, gasp: W(27), crow: W(31), sock: W(83), pat: W(42), snap: W(45), flag: W(50),
  bury2: W(74), throw: W(79), land: W(83) + 0.1, plant: W(91), worms: W(117), fungus: W(120), swarm: W(124), eat: W(127),
  grab: W(134), pull: W(138) + 0.12, key: W(168), swiss: W(172), ate: W(183), night: W(191), dawn: W(198), feed: W(209), sow: W(226), dig: W(231), cuff: W(234),
};
// ---------------------------------------------------------------- marks [x, z]
export const M1 = [H1, -0.52], M2 = [H1 - 0.5, -0.55], N1 = [0.52, -0.95], N2 = [H2 + 0.02, -0.52], N3 = [1.35, -2.5], LL1 = [-7.3, -0.6], LL2 = [-0.33, -1.3], SIGN = [-6.45, -0.85], N4 = [1.3, -0.55];
export const SW = [5.9, 6.75, 7.6, 8.45, 9.3];                                                // the Swiss front row: a volunteer behind each planting hole

// ---------------------------------------------------------------- the camera
/** A smooth curve through [T, ...numbers] keys: shape-preserving cubic (no overshoot, no stop at the keys unless two keys agree). */
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1].toFixed(2)} then ${t[i].toFixed(2)})`);
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}
/** Lens at pos; the point `at` sits `frac` of the frame height from the top, in the middle of the width (dx metres to its right). f = metres to what the picture is about. */
const K = (T, pos, at, frac = 0.42, fov = 56, dx = 0, f = 0) => { const ax = at[0] + dx - pos[0], az = at[2] - pos[2], d = Math.hypot(ax, az), el = Math.atan2(at[1] - pos[1], d), pitch = el - Math.atan((1 - 2 * frac) * Math.tan((fov * Math.PI) / 360)); return { T, pos, yaw: Math.atan2(-ax, -az), pitch, fov, f: f || Math.hypot(d, at[1] - pos[1]) }; };
const face = ([x, z], y = HEAD) => [x, y, z], HI = 1.3, LO = -0.2;
const FIRST = K(0, [-1.22, HI - 0.2, 2.85], [H1 + 0.02, 0.0, -0.2], 0.5, 58);
export const ROUTE = [
  // 1: the pair goes into the hole, seen from the open side; the dirt closes over it
  FIRST, K(W(5), [-1.1, HI - 0.2, 2.72], [H1, 0.0, -0.2], 0.5, 58), K(W(13), [-0.98, HI - 0.18, 2.6], [H1, 0.0, -0.2], 0.5, 58), K(E(21) + 0.02, [-0.9, HI - 0.16, 2.42], [H1, -0.02, -0.2], 0.49, 58),
  // 2, 3: over the fence to her; the crow; one slow push while she talks
  K(W(27), [-0.42, HI, 3.35], face(N1), 0.42, 56), K(W(33) + 0.1, [-0.34, HI, 3.3], face(N1), 0.43, 57), K(E(39) - 0.05, [-0.06, HI, 2.4], face(N1), 0.42, 56),
  // 4: back to him: the waistband, the flag
  K(W(44), [-0.88, HI - 0.04, 2.85], [H1, 0.05, -0.2], 0.52, 58), K(E(51), [-1.0, HI - 0.02, 3.0], [H1, 0.05, -0.2], 0.54, 59),
  // 5: along the bank to the valley's best field, the sign, the landlady with a handful of soil
  K(W(57) + 0.1, [-6.15, HI, 4.2], [-6.6, HEAD, -0.8], 0.42, 58), K(W(60) + 0.1, [-6.5, HI, 4.05], [-6.75, HEAD, -0.8], 0.42, 58), K(W(66), [-7.05, HI, 3.3], face(LL1), 0.42, 56), K(E(70) - 0.1, [-7.0, HI, 3.05], face(LL1), 0.42, 56),
  // 6: back along the bank to both of them; the sock flies over the fence
  K(W(75), [0.62, HI, 3.9], face(N2, 1.15), 0.4, 58), K(W(78), [0.42, HI, 4.0], [0.7, 1.25, -0.5], 0.4, 58), K(W(83) + 0.1, [-0.05, HI, 4.4], [0, 1.3, -0.5], 0.41, 60), K(E(89) - 0.05, [0.03, HI, 4.3], [0.04, 1.3, -0.5], 0.41, 60),
  // 7: he plants the sock
  K(W(92) + 0.1, [-1.72, HI - 0.05, 3.1], [-1.8, 0.05, -0.2], 0.5, 58), K(E(94), [-1.68, HI - 0.05, 3.2], [-1.78, 0.05, -0.2], 0.5, 58),
  // 8: one climb: her bare field and his clover in one picture, the fence between
  K(W(98) + 0.2, [0.55, 2.3, 5.0], [0.75, 0.6, -3], 0.44, 60), K(W(104), [-0.15, 2.32, 5.1], [-0.3, 0.6, -3], 0.44, 60), K(E(106) - 0.1, [-0.1, 2.2, 4.8], [-0.2, 0.6, -3], 0.44, 60),
  // 9: down the cut face, under hers
  K(W(110), [0.96, LO, 1.95], [H2, -0.2, 0], 0.42, 56), K(E(113), [0.94, LO, 1.72], [H2, -0.2, 0], 0.42, 56),
  // 10: under the foot of the fence to his; slowly closer until the microbes fill the picture
  K(W(117), [-0.9, LO, 1.8], [H1, -0.2, 0], 0.42, 57), K(W(121), [-0.95, LO, 1.6], [H1, -0.2, 0], 0.42, 57), K(W(124) + 0.2, [-1.0, LO, 1.2], [H1, -0.2, 0], 0.43, 57), K(E(128), [-0.98, LO, 1.02], [H1 + 0.03, -0.21, 0], 0.43, 57),
  // 11: up into late summer: both take hold and pull
  K(W(133), [-0.05, HI, 4.55], [0, 0.95, -0.5], 0.33, 59), K(E(138), [0.02, HI, 4.5], [0.05, 1.05, -0.5], 0.34, 59),
  // 12, 13, 14: hers, his, the key
  K(W(142), [0.72, HI, 4.05], [0.8, HEAD, -0.6], 0.45, 58), K(E(151), [0.55, HI, 4.05], [0.62, HEAD, -0.7], 0.45, 58), K(W(155), [-0.62, HI, 3.75], [-0.75, HEAD, -0.7], 0.42, 57), K(E(161), [-0.6, HI, 3.55], [-0.72, HEAD, -0.7], 0.42, 57), K(W(168), [-0.1, HI, 4.35], [-0.04, HEAD, -0.8], 0.42, 60), K(E(168) + 0.15, [-0.02, HI, 4.35], [0.02, HEAD, -0.8], 0.42, 60),
  // 15: along the bank to the Swiss gardens, down to the black soil
  K(W(173), [7.0, HI, 4.7], [7.2, HEAD, -0.8], 0.44, 60), K(W(177) + 0.1, [8.15, HI, 4.5], [8.25, HEAD, -0.8], 0.43, 60), K(W(181) + 0.05, [8.0, LO, 2.35], [8.0, -0.2, 0], 0.42, 58), K(E(185), [6.95, LO, 2.25], [6.9, -0.2, 0], 0.42, 58),
  // 16: a front door in the dead soil, a pizza on the step
  K(W(191) + 0.1, [2.9, LO - 0.02, 1.75], [DOOR, -0.3, 0], 0.42, 55), K(E(200), [2.82, LO - 0.02, 1.55], [DOOR, -0.3, 0], 0.42, 55),
  // 17: back to his soil: the microbes feed a carrot; up to her, with her whole pair
  K(W(205) - 0.1, [-1.02, LO, 1.6], [-1.12, -0.2, 0], 0.42, 57), K(E(211), [-1.32, LO, 1.42], [-1.38, -0.22, 0], 0.42, 57), K(W(216) + 0.1, [1.18, HI, 3.5], face(N4), 0.42, 57), K(E(222), [1.16, HI, 3.2], face(N4), 0.42, 57),
  // 18: she sows; along to him: the sock, or what is left of it
  K(W(227) + 0.1, [0.95, HI, 3.6], face(N4, 1.25), 0.41, 58), K(E(228), [0.9, HI, 3.65], face(N4, 1.25), 0.41, 58), K(W(233), [-1.55, HI, 3.35], [-1.62, 0.95, -0.4], 0.38, 58), K(W(237), [-1.62, HI, 3.1], [-1.6, HEAD - 0.12, -0.5], 0.42, 57), K(END + 0.42, [-1.6, HI, 3.0], [-1.58, HEAD - 0.12, -0.5], 0.42, 57),
  { ...FIRST, T: LEN - 0.12, pos: [-1.225, HI - 0.2, 2.86] }, { ...FIRST, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, focus] */
const CK = ROUTE.map((k) => [k.T, ...k.pos, k.yaw, k.pitch, k.fov, Math.min(9, Math.max(1.0, k.f))]);
/** The landings' curve is averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps and nothing can shake; the film's end runs into its start. */
export const SMOOTH = 0.2;
export const camAt = (() => {
  const raw = curve(CK), H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => raw(T < 0 ? T + LEN : T > LEN ? T - LEN : T);
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
/** World point -> [x, y] in frame shares (0..1 from the left and from the top), and its distance in front of the lens. */
export function project(T, [px, py, pz]) { const c = camAt(T), dx = px - c[0], dy = py - c[1], dz = pz - c[2], cy = Math.cos(c[3]), sy = Math.sin(c[3]), x = dx * cy - dz * sy, zf = -(dx * sy + dz * cy), cp = Math.cos(c[4]), sp = Math.sin(c[4]), depth = zf * cp + dy * sp, y = -zf * sp + dy * cp, t = Math.tan((c[5] * Math.PI) / 360); return [0.5 + x / depth / t / (9 / 16) / 2, 0.5 - y / depth / t / 2, depth]; }
