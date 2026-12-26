// Where everything stands, when things happen, and ONE camera curve for the whole film. Pure arithmetic, metres, film time.
// x = east, z = south, y = up. A brook has cut the fields open along z = 0: north of it (z < 0) the fields at y = 0, south of it only air and the brook at y = FLOOR.
// So the cut face (z = 0, y < 0) shows the soil like a slice of cake, and the lens can go down to it without passing through anything.
import { clamp01, E, END, LEN, W } from './time.js';

export const FLOOR = -1.75, HEAD = 1.36;
export const H1 = -1.0, H2 = 1.0, HS = -1.55, CARROT = -2.05, DOOR = 2.75, BEST = -3.35;       // his pair, her pair, the sock, a carrot, the little front door, where the best field begins
export const SLOT = { w: 0.64, h: 0.5, d: 0.36 };                                             // a planting hole, open to the cut face
/** When things happen. Loud ones sit in real gaps of the voice: the gulp 6.0-6.38, the caw 9.98-10.3, the feast 40.8-41.1, the double pop 44.2-44.4. */
export const EV = {
  in: W(5) - 0.1, fill0: W(9), fill1: W(21) + 0.14, gulp: W(21) + 0.06, gasp: W(27), crow: W(31), caw: 10.03, pat: W(42), snap: W(45), flag: W(50),
  bury2: W(74), throw: W(79), land: W(83) + 0.1, plant: W(93), worms: W(117), fungus: W(120), swarm: W(124), eat: W(127),
  grab: W(134), pull: E(138) + 0.04, key: W(168), swiss: W(172), ate: W(183), night: W(191), dawn: W(198), lab: W(203), feed: W(208), sow: W(226), dig: W(231), cuff: W(233) + 0.25, thief: END + 0.5,
};
// ---------------------------------------------------------------- marks [x, z]
export const M1 = [H1, -0.52], N1 = [0.52, -0.95], N2 = [H2 + 0.02, -0.52], N3 = [1.35, -3.0], LL1 = [-5.4, -0.6], LL2 = [-0.29, -1.3], SIGN = [-4.6, -0.85], N4 = [1.3, -0.55];
export const SW = [6.2, 6.88, 7.56, 8.24, 8.92], LAB = [0.27, -0.17];                           // the Swiss front row: a volunteer behind each planting hole; the microbe with the test tube, at the foot of the fence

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
const FIRST = K(0, [-2.66, HI - 0.05, 4.74], [H1 - 0.06, 0.0, -0.2], 0.49, 57);
export const ROUTE = [
  // 1: one long glide in to the hole, seen from the open side; the dirt closes over the pair
  FIRST, K(W(5), [-1.82, HI - 0.1, 3.72], [H1 - 0.02, 0.0, -0.2], 0.48, 58), K(W(13) + 0.05, [-0.98, HI - 0.16, 2.72], [H1, 0.0, -0.2], 0.49, 58), K(E(21) + 0.06, [-0.78, HI - 0.16, 2.66], [H1, -0.02, -0.2], 0.49, 59),
  // 2, 3: over the fence to her; the crow; one slow push while she talks
  K(W(27), [-0.5, HI, 3.42], face(N1), 0.42, 56), K(W(33) + 0.1, [-0.32, HI, 3.16], face(N1), 0.43, 57), K(E(39) - 0.05, [-0.06, HI, 2.4], face(N1), 0.42, 56),
  // 4: back to him: the waistband, the flag
  K(W(44), [-0.88, HI - 0.04, 2.85], [H1, 0.05, -0.2], 0.52, 58), K(E(51), [-1.02, HI - 0.02, 3.0], [H1, 0.05, -0.2], 0.54, 59),
  // 5: along the bank to the valley's best field, the sign, the landlady with a handful of soil
  K(W(57), [-4.45, HI, 4.15], [-4.72, HEAD, -0.8], 0.42, 58), K(W(60) + 0.1, [-4.7, HI, 4.0], [-4.86, HEAD, -0.8], 0.42, 58), K(W(66), [-5.2, HI, 3.3], face(LL1), 0.42, 56), K(E(70) - 0.4, [-5.18, HI, 3.05], face(LL1), 0.42, 56),
  // 6: back along the bank to her hole; the sock flies over the fence to him
  K(W(74) - 0.02, [0.55, HI, 4.05], [0.75, 1.0, -0.5], 0.3, 58), K(W(78), [0.36, HI, 4.12], [0.72, 1.2, -0.5], 0.4, 58), K(W(83) + 0.1, [-0.06, HI, 4.68], [0.02, 1.3, -0.5], 0.41, 60), K(E(89) - 0.05, [0.06, HI, 4.42], [0.04, 1.3, -0.5], 0.41, 60),
  // 7: he plants the sock beside it
  K(W(93), [-1.2, HI - 0.05, 3.05], [-1.24, 0.05, -0.2], 0.5, 58), K(E(94), [-1.22, HI - 0.05, 3.15], [-1.24, 0.05, -0.2], 0.5, 58),
  // 8: one climb: her bare field and his clover in one picture, the fence between
  K(W(98) + 0.1, [0.5, 2.3, 5.0], [0.65, 0.6, -3], 0.44, 60), K(W(104), [-0.15, 2.32, 5.1], [-0.3, 0.6, -3], 0.44, 60), K(E(106) - 0.1, [-0.1, 2.2, 4.8], [-0.2, 0.6, -3], 0.44, 60),
  // 9: down the cut face, under hers
  K(W(110), [0.96, LO, 1.9], [H2, -0.22, 0], 0.42, 56), K(E(113), [0.94, LO, 1.6], [H2, -0.22, 0], 0.42, 56),
  // 10: under the foot of the fence to his; slowly closer until the microbes fill the picture
  K(W(117) + 0.15, [-0.88, LO, 1.75], [H1, -0.22, 0], 0.42, 57), K(W(121), [-0.95, LO, 1.5], [H1, -0.22, 0], 0.42, 57), K(W(124) + 0.2, [-1.0, LO - 0.04, 1.05], [H1, -0.25, 0], 0.43, 57), K(E(128) + 0.1, [-0.98, LO - 0.07, 0.72], [H1 + 0.03, -0.29, 0], 0.44, 57),
  // 11: up into late summer: both take hold and pull
  K(W(133), [-0.09, HI, 4.72], [0, 0.95, -0.5], 0.33, 59), K(EV.pull + 0.1, [0.05, HI, 4.46], [0.05, 1.05, -0.5], 0.34, 59),
  // 12, 13, 14: hers, his, the key
  K(W(143), [0.84, HI, 4.06], [0.84, HEAD, -0.6], 0.47, 58), K(E(151), [0.6, HI, 3.86], [0.7, HEAD, -0.7], 0.47, 58), K(W(155), [-0.68, HI, 3.8], [-0.75, HEAD, -0.7], 0.42, 57), K(E(161), [-0.52, HI, 3.5], [-0.72, HEAD, -0.7], 0.42, 57), K(W(168), [-0.1, HI, 4.35], [-0.04, HEAD, -0.8], 0.42, 60), K(E(168) + 0.15, [-0.02, HI, 4.35], [0.02, HEAD, -0.8], 0.42, 60),
  // 15: along the bank to the Swiss gardens, down to the black soil, back left with the eating
  K(W(173), [6.6, HI, 4.7], [6.8, HEAD, -0.8], 0.44, 60), K(W(177) + 0.1, [7.9, HI, 4.5], [8.0, HEAD, -0.8], 0.43, 60), K(W(181) + 0.05, [8.78, LO, 3.22], [8.74, -0.18, 0], 0.42, 59), K(W(184), [6.75, LO, 3.05], [6.7, -0.18, 0], 0.42, 59), K(E(185), [6.45, LO, 2.9], [6.4, -0.18, 0], 0.42, 59),
  // 16: a front door in the dead soil, a pizza on the step
  K(W(191) - 0.03, [2.88, LO - 0.02, 1.75], [DOOR, -0.3, 0], 0.42, 55), K(E(199), [2.72, LO - 0.02, 1.64], [DOOR, -0.3, 0], 0.42, 55),
  // 17: past the test tube at the foot of the fence, into his soil: the microbes feed a carrot; up to her, with her whole pair
  K(EV.lab, [0.4, LO, 1.75], [0.3, -0.2, 0], 0.42, 57), K(E(204), [0.12, LO, 1.65], [0.05, -0.2, 0], 0.42, 57), K(W(208) - 0.05, [-1.6, LO, 1.5], [-1.65, -0.22, 0], 0.42, 57), K(E(211), [-1.98, LO, 1.45], [-2.02, -0.22, 0], 0.42, 57), K(W(215) + 0.12, [1.18, HI, 3.5], face(N4), 0.42, 57), K(E(222), [1.16, HI, 3.2], face(N4), 0.42, 57),
  // 18: she sows; along to him: the sock, or what is left of it; the crow takes that too
  K(W(227), [0.95, HI, 3.6], face(N4, 1.25), 0.41, 58), K(E(227) + 0.05, [0.9, HI, 3.65], face(N4, 1.25), 0.41, 58), K(W(231), [-1.12, HI, 3.2], [-1.2, 0.2, -0.3], 0.45, 58), K(W(236), [-1.3, HI, 3.05], [-1.22, 0.55, -0.4], 0.44, 57), K(END + 0.42, [-1.38, HI, 3.1], [-1.2, 0.6, -0.4], 0.44, 57),
  K(LEN - 0.38, [-2.84, HI - 0.05, 4.92], [H1 - 0.06, 0.0, -0.2], 0.49, 57), { ...FIRST, T: LEN },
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
