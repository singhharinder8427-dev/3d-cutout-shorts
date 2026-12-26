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
const K = (T, pos, look, fov = 58) => ({ T, pos, look, fov });
/** Aim so that `head` sits `frac` of the frame height from the top; dx shifts the aim sideways (metres, + = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov); };
const mid = (a, b, y = HEAD) => [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], SB = [BARROW[0] - 0.2, 1.24, BARROW[1]];
export const EYE = [-8.13, 2.44, 0.92], TIPT = [-7.8, 2.0, 2.66];
const FIRST = K(0, [-10.75, 1.4, 1.75], [-9.95, 1.5, -3], 62);
export const ROUTE = [
  // 1: along the wire past the swinging hive, past her shoulder, the elephant beyond
  FIRST, K(W(4), [-10.35, 1.4, 3.1], [-9.35, 1.42, -2], 62), K(W(10), [-9.5, 1.4, 4.2], [-8.3, 1.5, -2], 62), K(W(14), [-8.9, 1.4, 4.55], [-8.0, 1.6, -2], 61), K(W(18), [-8.45, 1.4, 5.35], [-7.95, 1.75, -2], 62), K(W(20) + 0.02, [-8.1, 1.42, 4.55], [-7.95, 1.95, -2], 62), K(W(21) - 0.1, [-7.8, 1.42, 4.7], [-7.7, 1.95, -2], 62),
  // 2: round to the salesman; he falls into his wheelbarrow
  KH(W(24) - 0.05, [-0.9, 1.4, 6.9], S1, 0.42, 57), KH(W(26), [-0.2, 1.4, 6.95], S1, 0.42, 57, 0.1), KH(W(29) + 0.02, [0.9, 1.4, 6.9], SB, 0.42, 56), KH(W(30) - 0.12, [1.0, 1.4, 6.8], SB, 0.42, 56),
  // 3: a push on every boast
  KH(W(30) + 0.12, [1.2, 1.4, 5.85], SB, 0.42, 56), KH(W(32) - 0.05, [1.3, 1.4, 5.8], SB, 0.42, 56), KH(W(32) + 0.12, [1.65, 1.4, 5.55], SB, 0.43, 60), KH(W(37), [1.9, 1.4, 5.75], SB, 0.42, 56), KH(W(40) - 0.1, [2.0, 1.4, 5.7], SB, 0.42, 56), KH(W(40) + 0.15, [2.05, 1.4, 5.1], SB, 0.42, 56), KH(E(40) + 0.03, [2.0, 1.4, 5.1], SB, 0.42, 56),
  // 4: to her and the next hive
  KH(W(43) + 0.02, [-3.0, 1.4, 4.7], [-2.75, HEAD, 0.85], 0.42, 57), KH(W(46) + 0.1, [-2.2, 1.4, 4.45], [-2.65, HEAD, 0.85], 0.42, 56), KH(W(47) - 0.15, [-2.3, 1.4, 4.4], [-2.7, HEAD, 0.85], 0.42, 56),
  // 5: low light over the footprints, round to the family in the corn
  K(W(49), [-3.7, 1.4, 3.1], [-6.6, 0.3, 2.3], 60), K(W(50) + 0.1, [-4.3, 1.4, 2.4], [-7.4, 0.2, 2.5], 60), K(W(54) + 0.05, [-5.4, 1.4, 1.2], [-7.2, 1.0, 4.3], 60), KH(W(57), [-6.35, 1.4, 0.62], FAM, 0.42, 63, -0.16), KH(W(59) + 0.05, [-6.6, 1.4, 0.95], FAM, 0.42, 63, -0.16), KH(W(62) + 0.2, [-6.4, 1.4, 1.05], FAM, 0.42, 63, -0.16),
  // 6: across the path, the steel slams up, the red swatter
  K(W(65), [-2.2, 1.4, 5.3], [4.2, 1.2, 0.2], 60), K(W(68), [-0.4, 1.4, 6.2], [5.0, 1.15, 0.2], 61), K(W(71), [0.2, 1.4, 6.3], [4.2, 1.2, 0.6], 60), KH(W(74), [0.0, 1.4, 6.6], mid(F3, S2), 0.42, 58), KH(W(76) + 0.04, [0.15, 1.4, 5.75], mid(F3, S2), 0.42, 60), KH(W(78), [0.1, 1.4, 5.7], mid(F3, S2), 0.42, 60), KH(W(80), [0.35, 1.4, 5.05], [S2[0], HEAD, S2[1]], 0.42, 57, -0.25), KH(E(81) + 0.02, [0.35, 1.4, 5.1], [S2[0], HEAD, S2[1]], 0.42, 57, -0.3),
  // 7: the cup shakes; one slow rise to the giants
  K(W(83) + 0.05, [-1.1, 1.4, 4.4], [-1.32, 1.1, 2.9], 50), K(W(86) + 0.02, [-1.25, 1.42, 4.0], [-1.33, 1.08, 2.9], 48), K(W(86) + 0.3, [-1.24, 1.44, 4.05], [-1.31, 1.12, 2.9], 48), K(W(89), [-0.6, 1.8, 5.0], [0.0, 1.9, -8], 58), K(W(91), [0.4, 2.15, 4.4], [0.6, 2.2, -8], 60), K(W(94) + 0.02, [0.9, 2.55, 3.4], [1.25, 2.3, -8], 62), K(W(94) + 0.4, [1.1, 2.6, 3.35], [1.45, 2.3, -8], 62),
  // 8: beside the first elephant, through the steel
  K(W(98), [3.1, 2.6, 4.9], [6.1, 2.1, -2.2], 60), K(W(100) + 0.02, [3.7, 2.6, 4.5], [6.35, 2.05, -0.6], 60), K(W(103), [3.95, 2.55, 4.6], [6.4, 1.95, -0.4], 60), K(W(106) + 0.05, [4.5, 2.4, 5.5], [6.6, 1.7, 0], 62), K(W(107), [4.9, 2.2, 5.45], [6.9, 1.5, 0.4], 62), KH(W(109) + 0.03, [7.05, 1.7, 5.25], [CHAIR[0] - 0.1, 1.2, CHAIR[1]], 0.44, 62, -0.2), KH(E(110) + 0.03, [6.95, 1.55, 5.3], [CHAIR[0] - 0.2, 1.05, CHAIR[1]], 0.44, 62, -0.2),
  // 9: dinner; the wheelbarrow with shoes
  K(W(112) + 0.05, [3.7, 1.3, 5.6], [6.3, 1.9, 1.5], 62), K(W(115) + 0.05, [2.35, 1.12, 6.2], [6.3, 1.7, 3.6], 64), K(W(116) + 0.05, [2.25, 1.12, 6.2], [6.2, 1.62, 3.7], 64), K(W(119) - 0.04, [2.0, 1.1, 6.3], [2.12, 0.42, 3.25], 54), K(W(122), [1.7, 1.1, 5.9], [1.75, 0.3, 3.25], 53), K(W(122) + 0.45, [1.65, 1.1, 5.8], [1.7, 0.3, 3.25], 53),
  // 10: over the path to her wire
  K(W(124) + 0.02, [-1.4, 1.45, 5.6], [-6.8, 1.9, -0.6], 60), K(W(126), [-4.7, 1.8, 5.6], [-7.2, 2.0, -0.6], 62), K(W(128), [-5.4, 1.9, 5.5], [-7.4, 2.0, -0.8], 63), K(W(130) + 0.02, [-6.3, 1.9, 5.1], [-7.5, 1.9, 0], 62), K(W(132) + 0.1, [-6.5, 1.9, 4.9], [-7.7, 1.85, 0], 62),
  // 11: with the jolt along the wire; the cloud
  K(W(134), [-8.1, 1.9, 4.7], [-9.9, 1.5, 0], 60), K(W(135) + 0.15, [-8.8, 1.9, 3.1], [-9.95, 1.38, 0], 56), K(W(138) + 0.08, [-9.3, 1.9, 2.45], [-9.85, 1.36, 0], 54), K(W(140), [-9.6, 1.9, 4.2], [-9.7, 2.0, -0.6], 60), K(W(142) + 0.05, [-9.75, 1.9, 5.0], [-9.1, 2.75, -2], 62), K(W(143) - 0.15, [-9.8, 1.9, 4.9], [-8.95, 2.75, -2], 62),
  // 12: with the bees to his eye, then the trunk tip
  K(W(148) - 0.06, [-9.05, 2.12, 1.9], EYE, 33), K(W(149), [-8.95, 2.12, 1.95], EYE, 30), K(W(152) - 0.05, [-8.25, 1.95, 4.05], TIPT, 44), K(W(153), [-8.15, 1.95, 3.95], TIPT, 44), K(W(154) + 0.06, [-7.95, 1.92, 5.0], [-7.8, 2.25, 1.0], 56), K(E(154) + 0.02, [-7.95, 1.92, 5.1], [-7.8, 2.25, 1.0], 58),
  // 13: back out with the head shake; he leaves
  K(W(156) + 0.08, [-8.1, 1.9, 5.2], [-7.85, 1.68, 0], 62), K(W(159), [-8.15, 1.9, 5.25], [-7.8, 1.52, -1.5], 62), K(W(161), [-8.4, 1.9, 4.85], [-7.7, 1.42, -2], 61), K(W(163) + 0.05, [-8.45, 1.9, 4.55], [-7.95, 1.55, -2], 61), K(W(165) + 0.05, [-8.65, 1.9, 5.25], [-8.8, 1.6, -3.5], 61), K(W(166) - 0.05, [-8.8, 1.9, 5.1], [-10.2, 1.6, -3.5], 61),
  // 14: along the fence of many farms: three turn, one gets in
  KH(W(170), [-10.6, 1.9, 5.2], RES, 0.46, 57, -0.2), KH(W(171) + 0.2, [-11.4, 1.9, 5.2], RES, 0.46, 57, -0.35), K(W(174), [-15.0, 1.9, 5.3], [-16.9, 1.9, -1.6], 63), K(W(177), [-16.8, 1.9, 5.4], [-18.0, 1.95, -1.6], 64), K(W(179) + 0.1, [-18.4, 1.9, 5.5], [-19.0, 1.95, -1.6], 64), K(W(181), [-20.8, 1.9, 5.5], [-21.6, 1.95, -1.6], 64), K(W(182) + 0.05, [-23.0, 1.9, 5.5], [-25.6, 1.9, -0.6], 64), K(W(184) + 0.08, [-24.9, 1.9, 5.95], [-26.9, 1.95, 0.6], 63), K(E(184) + 0.12, [-24.8, 1.9, 5.85], [-26.8, 1.95, 0.6], 63),
  // 15: one hive is empty; along the wire to a full one
  K(W(186), [-22.4, 1.9, 4.6], [-21.8, 1.45, 0.2], 58), K(W(188), [-21.75, 1.9, 3.95], [-21.75, 1.42, 0.4], 58), K(W(191) + 0.06, [-21.42, 1.9, 3.0], [-21.42, 1.36, 0.1], 61), K(W(192) - 0.1, [-21.44, 1.9, 2.95], [-21.44, 1.36, 0.1], 61), K(W(193) + 0.05, [-21.85, 1.88, 4.15], [-21.87, 1.36, 0.3], 61), K(W(195) - 0.1, [-21.8, 1.86, 4.1], [-21.8, 1.36, 0.2], 61), K(W(197) + 0.06, [-20.0, 1.8, 3.0], [-19.2, 1.4, 0], 58), K(W(198) + 0.14, [-18.2, 1.72, 2.4], [-17.8, 1.35, 0], 54), K(E(202) + 0.02, [-17.9, 1.65, 2.05], [-17.8, 1.33, 0], 52),
  // 16: the row of doorbells
  K(W(206), [-15.3, 1.5, 3.5], [-14.0, 1.35, 0], 56), K(W(208) + 0.04, [-14.3, 1.45, 3.3], [-13.9, 1.32, 0], 57), K(W(209) - 0.1, [-14.6, 1.42, 3.1], [-14.8, 1.36, 0], 56), K(W(210), [-15.0, 1.4, 3.05], [-15.12, 1.42, 0.2], 54), K(W(212), [-14.95, 1.4, 3.05], [-15.05, 1.42, 0.2], 54), K(W(214), [-14.6, 1.4, 3.8], [-14.85, 1.42, 0.3], 57), K(W(216) + 0.05, [-13.4, 1.4, 4.6], [-14.3, 1.42, 0.6], 60), K(E(218), [-12.6, 1.4, 4.7], [-13.4, 1.45, 0.8], 60),
  // 17: sunrise through the corn, honey into the jar, along the jars
  K(W(221) + 0.12, [-9.0, 1.4, 3.5], [-6.6, 1.55, 5.9], 60), K(W(224) + 0.05, [-6.9, 1.4, 3.3], [-5.9, 1.5, 6.4], 60), K(W(226), [-4.6, 1.4, 5.0], [-2.75, 1.15, 3.5], 57), K(W(228) + 0.03, [-2.9, 1.4, 4.75], [-2.9, 1.06, 3.4], 50), K(W(230) + 0.04, [-2.5, 1.4, 4.8], [-2.42, 1.06, 3.4], 50),
  // 18: her smile, the swollen nose, the swatter
  KH(W(233) - 0.04, [-2.55, 1.4, 5.6], [F6[0] + 0.05, HEAD, F6[1]], 0.42, 56, 0.05), KH(E(233) - 0.06, [-2.5, 1.4, 5.5], [F6[0] + 0.05, HEAD, F6[1]], 0.42, 56, 0.05), KH(W(235) + 0.04, [-1.75, 1.4, 6.3], [S4[0], HEAD, S4[1]], 0.42, 56, 0.05), KH(W(236) - 0.06, [-1.7, 1.4, 6.2], [S4[0], HEAD, S4[1]], 0.42, 56, 0.05), KH(W(237), [-1.55, 1.4, 5.7], [S4[0], HEAD, S4[1]], 0.44, 57, 0.05), KH(END + 0.2, [-1.5, 1.4, 5.65], [S4[0], HEAD, S4[1]], 0.44, 57, 0.05), KH(END + 0.4, [-2.2, 1.4, 5.8], [S4[0] - 0.7, HEAD, S4[1]], 0.44, 58), { ...FIRST, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = V(...k.look).sub(V(...k.pos)), h = Math.hypot(d.x, d.z); let yaw = Math.atan2(-d.x, -d.z); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d.y, h), k.fov]; }); })();
export const camAt = curve(CK);
void clamp01; void lerp; void sm; void track;
