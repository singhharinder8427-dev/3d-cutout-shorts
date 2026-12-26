// Where everything stands, how each elephant moves, and ONE camera curve for the whole film. All in film time, so nothing can jump at a beat join.
// The hive wire runs east-west along z = 0. North (z < 0): the bush, where the elephants live. South (z > 0): the farms. x = 1: the red path between hers (west) and the neighbour's (east).
import { clamp01, E, END, LEN, lerp, sm, track, V, W } from './base.js';
import { track2 } from './walk.js';

/** A smooth curve through [T, ...numbers] keys: shape-preserving cubic (no overshoot, no stop at the keys unless two keys agree). */
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1].toFixed(2)} then ${t[i].toFixed(2)})`);
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}

// ---------------------------------------------------------------- the fences
export const HEAD = 1.36, GAP = 4, BAY = 0.92, WIRE_Y = 1.3, TOP_Y = 1.96;
/** Hives every 4 m (the study used 10 m; closer here so one picture shows several). Every second one is a dummy, as in the study. k = 3 is the row of little doors. */
export const HIVES = Array.from({ length: 9 }, (_, k) => ({ k, x: -1.8 - GAP * k, real: k % 2 === 0 })).filter((h) => h.k !== 3);
export const DOORS = Array.from({ length: 5 }, (_, i) => ({ i, x: -15.04 + 0.62 * i }));
export const STEEL = { x0: 2.7, w: 1.5, n: 8, h: 2.1 };
export const EV = { slam: W(68) - 0.15, bump: W(130), lean: W(102), fold: W(106) - 0.04, chair: W(109) - 0.02, pour: W(138) - 0.05, poke: W(193), bell: W(209), flee: W(163) + 0.15 };

// ---------------------------------------------------------------- marks
export const F1 = [-8.8, 0.78], F2 = [-3.0, 0.85], F3 = [-0.62, 2.35], FAM = [-6.6, 4.35], S1 = [1.25, 2.75], BARROW = [2.15, 3.25], S2 = [0.86, 2.35], OLD = [4.3, 1.75], CHAIR = [8.75, 2.5], HIDE = [2.15, 3.25], CUP = [-1.35, 1.06, 2.9], F4 = [-6.4, 1.85], F5 = [-21.02, 0.72], BOY5 = [-22.7, 0.8], S3 = [-15.3, 0.46], TABLE = [-2.7, 3.35], F6 = [-2.75, 2.65], S4 = [-1.62, 3.3], RES = [-11.1, 1.7], OWN = [-25.7, 1.9];

// ---------------------------------------------------------------- the elephants: distance along a path at film time
const zAt = (path, z) => { let best = 0, d = 1e9; for (let s = 0; s < path.len; s += 0.02) { const q = Math.abs(path.at(s).p.z - z); if (q < d) { d = q; best = s; } } return best; };
const nearAt = (path, [x, z]) => { let best = 0, d = 1e9; for (let s = 0; s < path.len; s += 0.02) { const p = path.at(s).p, q = Math.hypot(p.x - x, p.z - z); if (q < d) { d = q; best = s; } } return best; };
/** A key's value: metres along the path, { z } = where the path is at that z, { near: [x, z] } = its point nearest to that place, { u } = a share of its length. */
const val = (path, v, byZ) => (typeof v === 'object' ? (v.z !== undefined ? zAt(path, v.z) : v.near ? nearAt(path, v.near) : v.u * path.len) : byZ ? zAt(path, v) : v);
const seg = (pts, keys, byZ = true) => { const path = track2(pts), c = curve(keys.map(([T, v]) => [T, val(path, v, byZ)])); return { path, from: keys[0][0], to: keys[keys.length - 1][0], s: (T) => c(T)[0] }; };
/** Paths walked one after the other: each takes over the step count of the one before, so the feet simply go on. */
const chain = (list) => { for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i]; b.path.f0 = a.path.phase(a.s(a.to)) + (a.path.f0 || 0) - b.path.phase(b.s(b.from)); } return list; };
/** A U-turn of radius r: a straight run-in of LEAD metres from the north to [x, z], an arc toward +x (side 1) or -x (side -1), then north through `out`. The walker starts LEAD metres along it. */
const LEAD = 1.5, lead = (keys) => keys.map(([T, v]) => [T, v + LEAD]);
const uturn = (x, z, r, side, out) => [[x, z - LEAD], [x, z - 0.5], [x, z], ...[30, 60, 90, 120, 150, 180].map((d) => { const a = (d * Math.PI) / 180; return [x + side * r * (1 - Math.cos(a)), z + r * Math.sin(a)]; }), [x + side * 2 * r, z - 1.2 * r], ...out];
export const BIG = { x: -7.8 }, OLDBULL = { x: 6.45 };
/**
 * The big curious bull. a: to the fence on the first evening, then he backs away from it. b: a wide turn and a slow walk into the bush. c: at dusk he turns round out there
 * and comes back; the night walk to her wire, the bump, and backing off from the bees. d: a wide turn and away. He never stands still for long and never jumps.
 */
export const E2 = (() => {
  const a = seg([[-10.2, -26], [-9.0, -13], [-7.7, -7.5], [-7.7, -3.6], [-7.7, 0]], [[-0.5, -15.5], [0, -14.4], [W(10), -9.4], [W(19), -4.6], [W(20) + 0.12, -3.75], [W(21) - 0.05, -3.72], [W(24), -4.3], [W(27), -5.7]]);
  const b = seg(uturn(-7.7, -5.7, 2.0, 1, [[-4.0, -12], [-4.4, -15.2], [-4.6, -17.2]]), [[W(27), LEAD], [W(63), { u: 1 }]], false);
  const c = seg([[-4.45, -15.6], [-4.55, -16.6], [-4.6, -17.2], [-4.25, -18.5], [-3.3, -19.45], [-2.0, -19.8], [-0.7, -19.45], [0.25, -18.5], [0.6, -17.2], [0.2, -15.3], [-0.7, -13.0], [-1.2, -11.0], [-1.5, -9.6], [-2.6, -8.2], [-4.4, -7.0], [-6.4, -5.9], [-7.5, -4.5], [-7.8, -3.0], [-7.8, 2]],
    [[W(63), { near: [-4.6, -17.2] }], [W(82), { near: [0.6, -17.2] }], [W(94), { z: -10.3 }], [W(124), { z: -4.6 }], [EV.bump, { z: -1.5 }], [EV.bump + 0.35, { z: -1.36 }], [W(154) + 0.12, { z: -1.36 }], [W(157), { z: -2.4 }], [W(161), { z: -4.4 }]]);
  const t0 = W(161), p = c.path.at(zAt(c.path, -4.4)).p, d = seg(uturn(p.x, -4.4, 2.0, -1, [[p.x - 4.3, -13], [-8.2, -34]]), lead([[t0, 0], [t0 + 0.8, 0.9], [t0 + 1.6, 2.7], [t0 + 2.4, 5.0], [t0 + 3.2, 8.0], [t0 + 4.6, 14], [t0 + 6.6, 23], [t0 + 9.5, 31]]), false);
  return chain([a, b, c, d]);
})();
/** The old greedy bull: he stands in the bush from the start, then goes through the steel next door (and leaves by another way, out of the picture). */
export const E1 = [
  seg([[2.3, -30], [2.7, -18], [3.1, -11.5], [3.2, -8.9], [5.3, -6.4], [6.45, -4.4], [6.45, -3.4], [6.45, -2], [6.45, 4]], [[0, -15], [W(83) + 0.05, -15], [W(94), -9.0], [EV.lean, -2.62], [W(105), -2.55], [EV.fold + 0.3, -1.75], [W(110), -1.25], [W(111), -0.4], [W(113), 0.5], [W(115) + 0.05, 1.2], [W(116) + 0.4, 1.95], [W(160), 1.95]]),
  seg([[9, -8], [4, -10], [0, -15], [-2, -34]], [[W(160) + 0.2, 0], [W(160) + 3.5, 6], [W(160) + 8, 16], [W(160) + 12, 24]], false),
];
/** The four of the study wait in the bush from nightfall. Three come to the wire, back away and turn (all the same way, one after the other); one finds the gap. */
export const HERD = [-15.8, -19.8, -23.8, -27.9].map((x, i) => { const turn = W(179) + 0.05 + 0.45 * i, r = 2.0, t1 = turn + 1.1, stop = [-4.0, -4.7, -5.6][i]; return i < 3 ? { x, turn, segs: chain([
  seg([[x - (i ? -1.5 : 4), -26], [x - (i ? -0.6 : 2), -13], [x, -7.5], [x, -3], [x, 2]], [[W(83), -19 - i], [W(140), -19 - i], [W(166), -9.5 - i], [turn - 0.7, stop - 0.2], [turn, stop], [t1, stop - 1.6]]),
  seg(uturn(x, stop - 1.6, r, 1, [[x + 2 * r - 0.6, -14], [x, -34]]), lead([[t1, 0], [t1 + 0.9, 1.2], [t1 + 2.5, 4.6], [t1 + 3.9, 8], [t1 + 6.9, 17], [t1 + 10.9, 27], [t1 + 14, 32]]), false)]) }
  : { x, turn, gap: true, segs: [seg([[x + 2, -26], [x + 0.8, -13], [x, -7.5], [x, -3], [x, 6]], [[W(83), -21], [W(140), -21], [W(166), -12], [W(179), -4.6], [W(182), -2.9], [W(184) + 0.15, -1.25], [W(188), -0.9]])] }; });

// ---------------------------------------------------------------- the camera
const K = (T, pos, look, fov = 58, f = 0) => ({ T, pos, look, fov, f });
/** Aim so that `head` sits `frac` of the frame height from the top; dx shifts the aim sideways (metres, + = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov); };
const mid = (a, b, y = HEAD) => [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], SB = [BARROW[0] - 0.2, 1.24, BARROW[1]];
export const EYE = [-8.3, 2.46, 0.92], TIPT = [-7.8, 2.0, 2.66];
const FIRST = K(0, [-10.75, 1.4, 1.75], [-9.95, 1.5, -3], 62, 4);
/**
 * The landings (user, 26 Dec 2026: "too much jitter and shakes"). One or two per spoken line, never a push inside a sentence: between landings the lens only drifts.
 * A big move gets at least 0.8 s; places are ordered so that the lens keeps going one way. SMOOTH then rounds every corner off.
 */
export const ROUTE = [
  // 1: along the wire past the swinging hive, past her shoulder, the elephant beyond
  FIRST, K(W(4), [-10.35, 1.4, 3.0], [-9.35, 1.42, -2], 62, 4), K(W(10), [-9.45, 1.4, 4.25], [-8.3, 1.5, -2], 62, 4), K(W(18), [-8.3, 1.4, 4.9], [-7.95, 1.75, -2], 62, 6), K(W(21) - 0.2, [-7.85, 1.42, 4.8], [-7.75, 1.95, -2], 62, 6),
  // 2: round to the salesman; he falls into his wheelbarrow, and one slow push while he boasts
  KH(W(24) + 0.1, [-0.7, 1.4, 6.8], S1, 0.42, 57), KH(W(29) + 0.1, [0.75, 1.4, 6.75], SB, 0.42, 56), KH(W(40) + 0.35, [1.95, 1.4, 5.3], SB, 0.42, 56),
  // 4: to her and the next hive
  KH(W(43) + 0.1, [-2.75, 1.4, 4.65], [-2.72, HEAD, 0.85], 0.42, 57), KH(W(47) - 0.3, [-2.4, 1.4, 4.45], [-2.7, HEAD, 0.85], 0.42, 57),
  // 5: one long turn, low over the footprints, to the family in the corn
  K(W(50) + 0.2, [-4.1, 1.4, 2.8], [-7.4, 0.62, 2.7], 60, 4), KH(W(54) + 0.3, [-6.4, 1.4, 0.72], FAM, 0.42, 63, -0.16), KH(W(62) + 0.14, [-6.45, 1.4, 0.8], FAM, 0.42, 63, -0.03),
  // 6: across the path, the steel slams up, the red swatter
  K(W(68) + 0.1, [-0.95, 1.4, 5.95], [2.25, 1.15, 2.0], 60, 6), K(W(71), [-0.65, 1.4, 6.2], [2.2, 1.18, 2.2], 60, 6), KH(W(74) + 0.1, [0.1, 1.4, 6.15], mid(F3, S2), 0.42, 59), KH(E(81) - 0.05, [0.17, 1.4, 5.75], mid(F3, S2), 0.42, 60, 0.07),
  // 7: the cup shakes; one slow rise to the giants
  K(W(85) - 0.1, [-0.95, 1.4, 5.0], [-0.98, 1.2, 2.7], 54, 2.4), K(W(87), [-0.98, 1.42, 4.85], [-0.98, 1.22, 2.7], 54, 2.4), K(W(90), [0.1, 1.95, 4.7], [0.45, 2.05, -8], 59, 8), K(W(94) + 0.5, [1.05, 2.5, 3.9], [1.5, 2.3, -8], 62, 8),
  // 8: beside the first elephant, through the steel; the chair folds in the same picture
  K(W(99), [3.2, 2.55, 4.7], [6.15, 2.1, -1.6], 60, 6), K(W(106), [4.2, 2.45, 5.2], [6.5, 1.85, -0.2], 62, 6), K(W(109) - 0.05, [6.2, 1.95, 5.15], [8.35, 0.98, 1.7], 62, 4), K(W(110) + 0.35, [6.1, 1.8, 5.15], [8.3, 0.9, 1.7], 62, 4),
  // 9: dinner; the wheelbarrow with shoes
  K(W(113), [4.7, 1.55, 5.35], [6.9, 1.65, 1.7], 62, 5), K(W(115) + 0.05, [2.9, 1.35, 6.2], [6.3, 1.7, 3.2], 63, 5), K(W(116) + 0.1, [2.6, 1.3, 6.3], [6.2, 1.65, 3.4], 63, 5), K(W(119) + 0.1, [2.0, 1.2, 6.3], [2.05, 0.55, 3.25], 55, 3.2), K(E(122) - 0.1, [1.55, 1.25, 6.1], [1.5, 0.5, 3.25], 55, 3),
  // 10: over the path to her wire
  K(W(126) + 0.2, [-5.2, 1.8, 5.6], [-7.3, 2.0, -0.8], 62, 6), K(W(130) + 0.05, [-6.1, 1.9, 5.3], [-7.5, 1.92, -0.2], 62, 6), K(E(132) - 0.05, [-6.5, 1.9, 5.15], [-7.75, 1.88, 0], 62, 6),
  // 11: with the jolt along the wire; the cloud
  K(W(135) + 0.2, [-8.75, 1.9, 3.7], [-9.8, 1.46, 0], 59, 4), K(W(138) + 0.1, [-9.2, 1.9, 3.3], [-9.8, 1.44, 0], 58, 4), K(W(142) - 0.1, [-9.65, 1.9, 4.75], [-9.2, 2.6, -2], 62, 6), K(W(143) - 0.05, [-9.7, 1.9, 4.7], [-9.1, 2.65, -2], 62, 6),
  // 12: with the bees to his eye, then the trunk tip
  K(W(148) + 0.1, [-9.5, 2.12, 2.2], EYE, 32, 2.2), K(W(149) + 0.15, [-9.45, 2.12, 2.15], EYE, 31, 2.2), K(W(152) + 0.1, [-8.3, 1.98, 4.35], TIPT, 47, 2.6), K(W(154) - 0.05, [-8.2, 1.95, 4.45], TIPT, 48, 2.6),
  // 13: back out with the head shake; he leaves
  K(W(156) + 0.1, [-8.1, 1.9, 5.3], [-7.85, 1.48, 0], 62, 6), K(W(160), [-8.25, 1.9, 5.2], [-7.85, 1.36, -1], 62, 6), K(E(165) - 0.1, [-8.7, 1.9, 5.15], [-9.0, 1.6, -3], 61, 6),
  // 14: along the fence of many farms: three turn, one gets in
  KH(W(170) + 0.15, [-10.8, 1.9, 5.25], RES, 0.46, 58, -0.25), KH(W(171) + 0.1, [-11.35, 1.9, 5.25], RES, 0.46, 58, -0.35), K(W(174), [-14.7, 1.9, 5.4], [-16.4, 1.9, -1.6], 63, 7), K(W(179) + 0.2, [-18.2, 1.9, 5.5], [-19.0, 1.95, -1.6], 64, 7), K(W(182) - 0.1, [-21.9, 1.9, 5.6], [-23.6, 1.92, -1], 64, 7), K(W(184) + 0.1, [-24.5, 1.9, 5.85], [-26.7, 1.92, 0.4], 63, 6), K(E(184) - 0.1, [-24.6, 1.9, 5.85], [-26.7, 1.92, 0.4], 63, 6),
  // 15: one hive is empty; along the wire to a full one
  K(W(189) + 0.1, [-21.9, 1.9, 4.35], [-21.8, 1.4, 0.3], 60, 4), K(E(194) - 0.05, [-21.7, 1.86, 4.05], [-21.75, 1.38, 0.3], 60, 4), K(W(199), [-18.05, 1.75, 3.0], [-17.8, 1.36, 0], 56, 3), K(E(202) - 0.1, [-17.85, 1.7, 2.75], [-17.75, 1.35, 0], 56, 3),
  // 16: the row of doorbells
  K(W(208), [-14.65, 1.48, 3.75], [-14.92, 1.4, 0], 58, 3.4), K(W(211), [-14.82, 1.42, 3.45], [-15.0, 1.42, 0.2], 57, 3.2), K(W(213), [-14.75, 1.4, 3.6], [-14.92, 1.42, 0.2], 58, 3.4), K(W(217) - 0.1, [-13.6, 1.4, 4.5], [-13.9, 1.44, 0.5], 60, 4), K(W(218) + 0.05, [-13.0, 1.4, 4.6], [-13.1, 1.44, 0.6], 60, 4),
  // 17: with the runner to the right, along the corn at sunrise, straight on to her table
  K(W(223) - 0.05, [-9.0, 1.4, 3.75], [-5.4, 1.5, 5.6], 60, 5), K(W(224) + 0.1, [-7.3, 1.4, 3.9], [-3.4, 1.4, 5.0], 60, 5), K(W(228) - 0.05, [-3.3, 1.4, 5.25], [-2.92, 1.16, 3.35], 55, 2.4), K(E(230) - 0.05, [-2.95, 1.4, 5.35], [-2.88, 1.16, 3.35], 55, 2.4),
  // 18: her smile, the swollen nose, the swatter
  KH(W(233), [-3.0, 1.4, 5.6], F6, 0.42, 56, -0.24), KH(E(233) - 0.2, [-2.95, 1.4, 5.65], F6, 0.42, 56, -0.24), KH(W(235) + 0.15, [-1.8, 1.4, 6.15], [S4[0], HEAD, S4[1]], 0.42, 56, 0.05), KH(END + 0.52, [-1.55, 1.4, 5.7], [S4[0], HEAD, S4[1]], 0.43, 57, 0.05), { ...FIRST, T: LEN - 0.2, pos: [-10.8, 1.4, 1.62] }, { ...FIRST, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = V(...k.look).sub(V(...k.pos)), h = Math.hypot(d.x, d.z); let yaw = Math.atan2(-d.x, -d.z); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d.y, h), k.fov, k.f || Math.min(8, Math.max(2.2, d.length()))]; }); })();
/** The lens. The landings' curve is averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps and nothing can shake; the film's end runs into its start. */
const SMOOTH = 0.25;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void clamp01; void lerp; void sm; void track;
