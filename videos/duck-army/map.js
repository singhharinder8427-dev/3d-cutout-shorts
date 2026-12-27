// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north), metres. Pure arithmetic: route_check.mjs runs it in node.
//   pond (-23,-4) | his vineyard x -10.6..3.4 | fence 4.9 | her vineyard 6.4..12.4 | her cottage 15.5 | wall 18..23.4 | duck gate 24 | long low duck house x 26.4..28.8 | dam (33,-5)
//   one lane runs along z = 0 from the duck gate (east) to the pond (west)
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, GATE = 24, LANE = 1.45, FENCE = 4.9, ROW0 = -3.6, ROWLEN = 28;
export const HISROWS = [3.4, 1.4, -0.6, -2.6, -4.6, -6.6, -8.6, -10.6], HERROWS = [6.4, 8.4, 10.4, 12.4], ALLEYS = [2.4, 0.4, -1.6, -3.6, -5.6, -7.6, -9.6];
export const POND = { x: -23, z: -4.2, a: 8.6, b: 7.4, y: -0.12 }, DAM = { x: 33.2, z: -5.2, a: 4.8, b: 3.4, y: -0.12 };
export const NEWS = [14.4, -0.72], COUNTER = [4.55, -1.95], BOARD = [5.5, -2.15], GATEKEEP = [22.5, -1.95], GBOARD = [21.45, -2.02];
export const HIM_BET = [4.5, -1.5], HER_BET = [5.42, -1.5], PICK = [8.12, -2.75], BUCKET = [7.2, -2.0], BANK = [-14.35, -0.15], HIM_H = [4.36, -2.9], HER_H = [7.16, -2.9], DAMHIM = [34.42, -1.0], BOWL = [33.3, 0.86, -0.75];
export const VTRUNK = -4.1;                                                 // z of the first vine of every row; the next ones every 1.3 m
export const vineZ = (k) => VTRUNK - 1.3 * k;
export const EV = { rain0: W(96) + 0.02, rain1: W(99) + 0.25, cap: W(81), dinner: W(95), rim: W(116), spot: W(123), jump: W(130), pop: W(142), charge: W(147), snap: W(158), grow0: W(161) + 0.12, grow1: W(166) + 0.35, click: W(231) + 0.34, eat: W(238) };

/** She really marches down the lane in the last scene, and the lens goes with her. */
export const VRIV = 1.12, DOOR = [27.6, -2.05], GUARD = [1.42, -3.0], rivAt = (T) => [21.7 - VRIV * (T - W(234)), -0.7];
/** Where an ellipse-shaped water's edge is: 1 on the shore, below 1 in the water. */
export const inWater = (P, x, z) => Math.hypot((x - P.x) / P.a, (z - P.z) / P.b) / (1 + 0.05 * Math.sin(3 * Math.atan2(z - P.z, x - P.x) + 1) + 0.03 * Math.sin(5 * Math.atan2(z - P.z, x - P.x)));

const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const F0 = { pos: [19.3, 0.62, 2.05], look: [24.6, 0.42, -0.35], fov: 60, f: 2.6 };
export const TRUNK = [-8.6, -6.7], BUD = [3.4, 0.93, -3.965], BUDV = [3.4, 0.93, -4.1];
export const ROUTE = [
  // 1: among the ducks as the gate bursts; back along the lane with them and past the winemaker; up, to see them pour into the vineyard; down to one vine and its guards
  { ...F0, T: 0 }, K(W(3) + 0.15, [18.2, 0.66, 2.3], [22.2, 0.7, -0.9], 60, 3), K(W(6) + 0.1, [15.6, 1.9, 5.6], [15.2, 0.9, -1.2], 62, 6), K(W(8) + 0.2, [9.8, 4.6, 9.4], [2.6, 0.4, -3], 62, 11), K(W(10) + 0.2, [7.2, 4.5, 8.6], [0.8, 0.5, -5], 61, 11), K(W(15), [1.7, 1.25, 0.6], [1.2, 0.6, -4.0], 56, 4.4), K(E(19) - 0.1, [1.95, 1.2, 0.0], [1.3, 0.56, -4.0], 54, 4.0),
  // 2: east along the lane to her front path; the ducks close round her
  KH(W(23) - 0.05, [13.6, 1.4, 4.4], NEWS, 0.42, 58, 0.15), KH(W(28) + 0.1, [14.1, 1.42, 3.85], NEWS, 0.43, 58, 0), KH(W(34) + 0.2, [14.6, 1.45, 3.45], NEWS, 0.42, 58, 0),
  // 3: closer on her words, and on her ten fingers
  KH(W(37), [14.35, 1.45, 2.75], NEWS, 0.43, 56, 0), KH(W(40) + 0.4, [14.3, 1.45, 2.4], NEWS, 0.44, 57, 0), KH(E(42) - 0.12, [14.2, 1.45, 2.6], NEWS, 0.44, 57, 0),
  // 4: along the stream of ducks to the man with the board
  KH(W(45) + 0.2, [5.3, 1.45, 2.3], mid(COUNTER, BOARD, 0.4), 0.42, 57, 0.05), KH(E(47) - 0.05, [5.15, 1.45, 1.95], mid(COUNTER, BOARD), 0.42, 57, 0.05), K(W(49) + 0.08, [2.45, 1.3, -0.9], [3.35, 0.98, -3.7], 52, 2.6),
  // 5: down to one bud on the first vine, and the snail
  K(W(51) + 0.05, [2.2, 1.07, -3.44], [3.4, 0.93, -3.99], 40, 1.28), K(W(53) + 0.2, [2.42, 1.05, -3.52], [3.4, 0.935, -3.985], 41, 1.05), K(E(57), [2.58, 1.03, -3.59], [3.4, 0.94, -3.98], 41, 0.9), K(W(62) + 0.05, [2.3, 1.2, -1.75], [2.75, 0.82, -4.6], 52, 2.9), K(E(63), [2.36, 1.22, -1.55], [2.8, 0.84, -4.6], 53, 3.1),
  // 6: back to the fence and the bet; the duck goes to her, the cap goes on her
  KH(W(66) + 0.05, [4.35, 1.45, 2.85], mid(HIM_BET, HER_BET), 0.42, 58, 0), KH(W(72), [4.65, 1.45, 2.42], mid(HIM_BET, HER_BET), 0.42, 58, 0), KH(E(75), [4.98, 1.45, 2.16], mid(HIM_BET, HER_BET, 0.505), 0.42, 58, 0), KH(E(83), [5.32, 1.45, 1.9], mid(HIM_BET, HER_BET, 0.5), 0.42, 58, 0),
  // 7: in on the jar; the ducks' necks shoot up behind it
  KH(W(88) + 0.05, [5.4, 1.42, 1.8], mid(HIM_BET, HER_BET, 0.5), 0.42, 58, 0), KH(E(95), [5.6, 1.42, 1.5], mid(HIM_BET, HER_BET, 0.5), 0.42, 58, 0),
  // 8: straight up through the first drops, over both vineyards; down into the snails
  K(W(98), [5.0, 4.6, 4.2], [4.9, 1.6, -7], 62, 11), K(W(100), [4.95, 4.5, 3.6], [5.0, 1.2, -7], 62, 10), K(W(102) + 0.15, [5.75, 1.36, -1.75], [6.35, 0.92, -3.95], 50, 2.3), K(E(104), [5.82, 1.32, -1.9], [6.4, 0.92, -3.95], 48, 2.1),
  // 9: right, to her picking hand; then down past her back to the bucket
  KH(W(106) + 0.1, [7.6, 1.42, 1.0], PICK, 0.42, 57, -0.2), KH(E(110), [7.5, 1.42, 0.9], PICK, 0.42, 57, -0.28), K(W(113), [7.3, 1.26, 0.45], [7.56, 0.78, -2.2], 54, 2.6), K(E(119) + 0.1, [7.22, 1.16, 0.2], [7.5, 0.72, -2.2], 54, 2.4),
  // 10: along the lane with the army, a beak turns, and there is the pond
  K(W(122) + 0.12, [-6.4, 1.5, 3.7], [-7.9, 0.5, 0.1], 58, 3.8), K(W(123) + 0.25, [-7.0, 1.46, 3.4], [-8.7, 0.52, 0.05], 57, 3.6), K(W(125) + 0.3, [-10.4, 1.42, 4.8], [-16.9, 0.25, -2.0], 61, 8), K(E(131) - 0.05, [-10.7, 1.42, 4.9], [-17.1, 0.2, -2.2], 61, 8),
  // 11: closer on him at the water's edge, waving, the pond full of tails behind him
  KH(W(134), [-12.2, 1.4, 4.4], BANK, 0.42, 58, -0.12), KH(E(137), [-12.4, 1.4, 4.2], BANK, 0.42, 58, -0.12),
  // 12: down to the water: heads, and then all of them at the lens
  K(W(142) - 0.05, [-15.7, 0.7, 2.75], [-19.4, 0.34, -1.6], 60, 3), K(W(145), [-15.6, 0.7, 2.85], [-19.3, 0.34, -1.5], 60, 3), K(E(147) - 0.1, [-13.8, 0.88, 3.8], [-18.2, 0.2, -1.3], 60, 4.5), K(E(147) + 0.4, [-12.0, 0.98, 3.7], [-16.2, 0.18, -0.7], 61, 4), K(E(147) + 0.95, [-9.2, 1.0, 2.6], [-11.8, 0.4, -1.8], 60, 3.6),
  // 13: ahead of them into the alley; a neck, a beak, a snail
  K(W(149) + 0.35, [-7.2, 0.74, -3.9], [-8.75, 0.42, -5.9], 60, 2.4), K(W(152) + 0.1, [-7.14, 0.68, -4.7], [-8.7, 0.44, -6.3], 58, 2.2), K(W(155), [-7.05, 0.68, -5.75], [-8.42, 0.56, -6.62], 48, 1.55), K(W(158) + 0.1, [-7.18, 0.67, -5.95], [-8.44, 0.57, -6.64], 46, 1.4), K(E(160) - 0.05, [-7.1, 0.7, -5.75], [-8.44, 0.6, -6.6], 48, 1.5),
  // 14: the same vines grow while the lens draws back; over the fence to hers
  K(W(163) - 0.05, [-7.3, 1.2, -1.6], [-8.2, 0.95, -5.4], 57, 3.6), K(W(166) + 0.12, [2.6, 1.4, 0.5], [3.7, 1.0, -4.0], 58, 4.2), K(W(168) + 0.1, [2.8, 1.42, 0.8], [3.75, 1.03, -4.0], 58, 4.2), KH(W(171) + 0.05, [5.45, 1.42, 3.1], mid(HIM_H, HER_H, 0.52), 0.43, 60, 0), KH(W(172) + 0.1, [5.55, 1.42, 2.7], mid(HIM_H, HER_H, 0.55), 0.43, 60, 0), K(E(174) + 0.05, [6.5, 1.42, -0.3], [6.83, 1.14, -3.2], 57, 2.7),
  // 15: up over the farm, with Cape Town's flat mountain behind it; down along the wall of years
  K(W(179), [4.6, 4.9, 6.6], [-7.7, 4.0, -10], 61, 30), K(W(181) + 0.2, [4.9, 5.0, 7.2], [-7.4, 4.2, -10], 60, 30), K(W(187), [18.3, 1.5, 1.9], [18.9, 1.18, -2.2], 56, 4), K(W(190), [20.0, 1.42, 1.55], [20.5, 1.12, -2.2], 56, 3.8), K(W(195) - 0.1, [22.3, 1.3, 1.7], [22.85, 0.72, -2.0], 55, 3.7), K(E(196) - 0.05, [22.55, 1.25, 1.45], [23.0, 0.7, -2.0], 54, 3.5),
  // 16: down beside two thousand feet
  K(W(200) + 0.1, [21.6, 0.74, 3.2], [21.75, 0.5, 0.2], 57, 3.1), K(E(205) - 0.05, [20.35, 0.7, 2.9], [20.3, 0.47, 0.2], 57, 2.8),
  K(W(206) + 0.02, [26.0, 1.4, 5.2], [26.2, 0.95, -0.6], 58, 5.5),
  // 17: over to the dam: grapes, then a beach full of ducks, then the one with a purple beak
  K(W(209), [32.5, 1.32, 1.9], [33.1, 0.98, -0.9], 52, 2.9), K(W(211) + 0.1, [32.7, 1.32, 1.35], [33.22, 0.97, -0.9], 50, 2.3), K(W(215), [32.5, 1.92, 2.7], [32.9, 0.42, -4.4], 60, 6), K(E(216), [32.7, 1.9, 2.5], [33.0, 0.42, -4.4], 60, 6), K(W(218), [33.75, 1.45, 2.6], [33.92, 1.04, -0.95], 58, 3.5), K(E(221) + 0.07, [33.9, 1.42, 2.5], [34.04, 1.02, -0.95], 57, 3.4),
  K(W(224) - 0.02, [27.6, 1.45, 5.3], [26.6, 0.95, -0.6], 59, 5.5),
  // 18: the gate again; the board turns over; and who is that in the middle
  K(W(225) + 0.1, [21.6, 0.75, 3.4], [23.6, 0.5, -0.4], 60, 4), KH(W(230), [21.85, 1.4, 2.0], mid(GATEKEEP, GBOARD, 0.5), 0.43, 57, 0), KH(W(232) - 0.05, [21.75, 1.42, 1.85], mid(GATEKEEP, GBOARD, 0.5), 0.43, 57, 0), ...[W(234) + 0.1, W(236), W(238), W(240), END + 0.1, END + 0.45].map((T, i) => { const p = rivAt(T); return KH(T, [p[0] + 0.1 + 0.03 * i, 1.4 - 0.004 * i, 2.45 - 0.1 * i], p, 0.415, 56, 0.04); }), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.2;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void sm;
