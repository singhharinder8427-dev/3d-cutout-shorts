// Where everything is, who stands where, and the ONE camera curve, in film time. x = east, z = south, metres. Pure arithmetic: route_check.mjs runs it in node.
//   shrine (-16.5,-3.7) | shed front z = -6.6, x -12 to -6.4 | yard | the wolf (-2.4,-3.6) | its melon field x -1.4 to 4.6 | fence x = 5.1 | the neighbour's field x 5.6 to 16 | his house (20,-9)
//   a farm road along z = 2.4 to 4.2, a canal with red spider lilies at z = 5.2, golden rice beyond it and north of the fields
import { clamp01, E, END, lerp, LEN, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, FENCEX = 5.1, FENCEZ = [-9.6, -0.95];      // the fence between the fields ends 0.95 m north of the path
export const WOLF = [-2.4, -3.6], WYAW = 0.6, WS = 1.22, WBASE = 0.15;
/** A point of the wolf (metres ahead, up, to its left) in the world. */
export const wolfAt = (f, y, l = 0) => [WOLF[0] + Math.sin(WYAW) * f + Math.cos(WYAW) * l, y, WOLF[1] + Math.cos(WYAW) * f - Math.sin(WYAW) * l];
export const MUZ = wolfAt(0.78, 1.25), SHED = { x0: -12, x1: -5.2, z: -6.6, back: -9.6, h: 2.9 }, LADDER = [-5.72, -5.6], SHRINE = [-16.5, -3.7];
export const INV0 = [-1.82, -3.87], WKA0 = [-2.85, -4.6], WKB0 = [-0.72, -4.55], WKA1 = [-3.45, -4.75], WKB1 = [-4.25, -4.95], DOEH = [-1.33, 1.2, -3.02], BOARD = [1.6, -1.9], RIND = [2.75, -0.95], SCARE = [11.1, -3.4], LAMP = [14.45, -4.25];
export const N1 = [5.8, -2.2], N2 = [9.85, -3.1], N3 = [5.9, -1.95], INV2 = [4.35, -1.95], N4 = [13.65, -3.9], N5 = [13.6, -3.35], NWOLF = [12.55, -3.25];
export const FAX = [-10.9, -8.35], PILE = [-9.55, -8.0], TV = [-11.25, 1.78, -8.9], SIGN = [-9.2, 2.62, -6.5], CAL = [-8.72, 1.98, -9.45], PANEL = [-2.58, 0.98, -2.74], WOLF2 = [-7.55, -7.7], CART = [-4.85, -2.55], FARM = [[-6.42, -2.2], [-5.35, -3.42], [-5.85, -1.95]], INV3 = [-3.95, -2.2];
export const EV = {
  tag0: W(74) + 0.02,
  eyes: W(8), jaw: W(14), fur0: W(24), fur1: E(30), sw: W(31) + 0.1, ladder: W(37) - 0.15, laugh: W(47), comb: W(55), bow: W(81), leash: W(90), nightA: W(95), nightB: W(99), roll: W(100), trot: W(106), sniff: W(111), eat: W(114), dig: W(122),
  step: W(131), eye2: W(136), swing: W(141), flash: W(144), howl: W(149) + 0.02, leap: W(151), crash: W(155), jump: W(162), sounds: W(171), gun: W(175), voice: W(177), boo: W(190) - 0.03, dawnA: W(192), dawnB: W(197), y2016: W(206), built: W(210), laugh2: W(215) - 0.1, tried: W(218) - 0.2, keep: W(221), bear: W(229), pile: W(233), may: W(240), own: W(246), hold: W(252),
};
/** Where everybody stands: [from, to, x, z]. Changes of place happen while the lens is elsewhere, or as real steps (scene.js). */
export const STAND = {
  inventor: [[0, 18.6, ...INV0], [24.4, 29.4, ...INV2], [62.4, 68.0, ...INV3], [75.6, LEN + 1, ...INV0]],
  wkA: [[0, 9.0, ...WKA0], [60.0, 64.9, -8.4, -7.85], [65.0, 74.2, -8.86, -7.8], [75.6, LEN + 1, ...WKA0]], wkB: [[0, 8.2, ...WKB0], [60.0, 64.9, -6.95, -7.9], [65.0, 74.2, -10.28, -7.65], [75.6, LEN + 1, ...WKB0]],
  neighbour: [[12.0, 17.0, ...N1], [22.0, 24.9, ...N2], [26.15, 29.4, ...N3], [30.4, 48.0, ...N4], [48.9, 51.2, 11.55, -3.1], [71.6, LEN, ...N5]],
  farmA: [[56.0, 60.6, -15.58, -3.3], [62.4, 67.4, ...FARM[0]]], farmB: [[62.4, 67.4, ...FARM[1]]], farmC: [[62.4, 67.4, ...FARM[2]]],
};
// ================================================================ the camera
const K0 = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** The route was drawn on a tighter map: everything in the neighbour's field moved 2.5 m east and the shrine 2.5 m west afterwards. */
const far = ([x, y, z]) => [x >= 6.25 ? x + 2.5 : x <= -12.2 ? x - 2.5 : x, y, z], K = (T, pos, look, fov, f) => K0(T, far(pos), far(look), fov, f);
const F0 = { pos: [0.35, 0.98, 0.45], look: [-2.3, 1.02, -3.45], fov: 60, f: 4.6 };
/** Stand r metres from a point, a degrees round it (0 = south of it, + = towards the east), and look at it; dx, dy shift the aim (+ = right, up). */
const O = (T, c, r, a, y, ly, fov = 58, dx = 0) => { const q = (a * Math.PI) / 180, sx = Math.sin(q), cz = Math.cos(q); return K0(T, [c[0] + r * sx, y, c[1] + r * cz], [c[0] + dx * cz, ly, c[1] - dx * sx], fov, r); };
const WH = [-2.1, -3.15], WM = [-2.25, -3.5], DW = [-1.66, -3.05];      // the wolf's head, and the middle of wolf and inventor
export const ROUTE = [
  // 1: round the steel wolf from its left side to its right, until the field lies behind it
  { ...F0, T: 0 }, O(1.0, WM, 3.5, 27, 1.05, 1.02, 59), O(W(5), WM, 3.3, 8, 1.1, 1.02, 58), O(W(8) + 0.15, WH, 2.5, 12, 1.2, 1.12, 57, -0.12), O(E(10), WH, 2.3, 2, 1.2, 1.12, 57, -0.15), O(W(14) + 0.1, WH, 3.2, -16, 1.22, 1.12, 58, 0.2), O(E(15), WH, 3.4, -22, 1.24, 1.12, 58, 0.22), K(W(18) + 0.2, [-5.2, 1.5, -1.0], [-0.6, 0.72, -3.9], 60, 4.6), K(W(22) + 0.1, [-5.9, 1.52, -1.9], [-0.1, 0.7, -4.0], 60, 4.6),
  // 2: the coat goes on, the switch, the workers on the ladder
  O(W(24) + 0.25, WM, 4.1, -14, 1.35, 1.0, 60, -0.1), O(W(27), WM, 3.7, 2, 1.33, 1.0, 60, -0.1), O(W(29) + 0.1, WM, 3.3, 20, 1.3, 1.02, 59, -0.05), O(W(31), WM, 3.3, 26, 1.3, 1.02, 59, -0.05), O(W(33) + 0.1, WM, 2.8, 24, 1.28, 1.1, 58, 0.1), K(W(37), [-3.4, 1.4, 0.3], [-4.9, 1.42, -5.2], 60, 5.2), K(W(38) + 0.1, [-4.3, 1.5, 0.3], [-5.6, 1.62, -5.6], 61, 5.6), K(E(40), [-4.9, 1.52, 0.0], [-5.6, 1.66, -5.6], 61, 5.6),
  // 3: the neighbour over the fence
  O(W(43), N1, 4.0, -26, 1.42, 1.1, 57), O(W(44), N1, 3.5, -18, 1.42, 1.1, 57), O(W(46) + 0.05, N1, 1.8, -8, 1.42, 1.2, 56), O(E(46), N1, 1.8, -2, 1.42, 1.2, 56), O(W(48) + 0.15, N1, 3.5, 10, 1.42, 1.1, 57), O(E(50), N1, 3.9, 20, 1.42, 1.1, 57),
  // 4: the comb
  O(W(53) + 0.3, WM, 4.4, 28, 1.42, 1.05, 58), O(W(55), WM, 3.9, 14, 1.42, 1.05, 58), O(W(56) + 0.1, WM, 2.6, 6, 1.4, 1.14, 57), O(E(57), WM, 2.6, 0, 1.4, 1.14, 57),
  // 5: two photographs on the board; down to what is left of a melon
  K(W(60) + 0.02, [1.15, 1.42, 0.95], [1.58, 1.28, -1.9], 59, 3.0), K(W(61), [1.25, 1.42, 0.85], [1.58, 1.28, -1.9], 59, 2.9), K(W(63) + 0.05, [1.8, 1.42, 0.66], [1.62, 1.28, -1.9], 59, 2.6), K(W(66), [2.2, 1.42, 0.62], [1.62, 1.28, -1.9], 59, 2.6), K(W(70) + 0.05, [2.1, 0.55, 0.95], [2.75, 0.2, -0.95], 56, 1.9), K(W(73), [2.35, 0.5, 0.7], [2.75, 0.2, -0.95], 56, 1.7), K(W(74) + 0.1, [3.1, 0.46, 0.35], [2.8, 0.24, -0.95], 55, 1.3), K(E(75) - 0.05, [3.25, 0.47, 0.35], [2.82, 0.28, -0.95], 55, 1.3),
  // 6: the scarecrow and its friend
  K(W(78), [6.3, 1.42, 2.3], [7.95, 1.0, -3.3], 60, 4.5), K(W(79), [6.7, 1.42, 1.3], [7.95, 1.0, -3.3], 60, 4.4), K(W(81) + 0.05, [8.1, 1.42, 0.0], [7.98, 1.04, -3.3], 59, 3.4), K(W(83) + 0.1, [8.4, 1.42, 0.05], [7.95, 1.04, -3.3], 59, 3.4),
  // 7: the leash over the fence
  K(W(86) + 0.1, [5.3, 1.42, 2.25], [5.12, 1.02, -1.95], 59, 4.2), K(W(89), [5.1, 1.42, 2.15], [5.12, 1.02, -1.95], 59, 4.1), K(W(90) + 0.1, [4.9, 1.42, 1.35], [5.12, 1.08, -1.95], 59, 3.3), K(E(91) - 0.02, [4.9, 1.42, 1.5], [5.12, 1.08, -1.95], 59, 3.3), O(W(93) + 0.1, N3, 2.2, -14, 1.42, 1.16, 56), O(E(95) - 0.05, N3, 2.0, -4, 1.42, 1.18, 56),
  // 8: night falls while the lens goes down between the leaves
  K(W(98), [7.0, 0.62, 0.5], [8.3, 0.42, -2.9], 58, 3), K(W(100) + 0.1, [7.5, 0.5, 0.1], [8.35, 0.3, -2.9], 57, 2.8), K(E(102), [8.4, 0.52, -0.1], [8.5, 0.32, -2.9], 57, 2.8),
  // 9: the boar and the straw hat
  K(W(105) + 0.1, [7.6, 1.05, 1.1], [10.2, 0.72, -4.2], 59, 5), K(W(107), [8.0, 1.08, 0.8], [9.7, 0.78, -3.6], 59, 4.3), K(W(110) + 0.1, [9.2, 1.1, 0.3], [9.1, 0.9, -3.4], 59, 3.5), K(W(112), [9.5, 1.1, 0.0], [9.1, 0.9, -3.4], 59, 3.3), K(W(115), [9.3, 1.02, -0.75], [9.15, 0.82, -3.35], 58, 2.6), K(E(117), [9.0, 1.02, -0.8], [9.15, 0.82, -3.35], 58, 2.6),
  // 10: everybody eats
  K(W(121), [9.7, 1.8, 4.6], [9.8, 0.7, -3.5], 62, 5.4), K(E(123) + 0.1, [10.3, 1.62, 1.4], [9.95, 0.7, -3.5], 62, 4.9),
  // 11: over the fence to the other field
  K(W(128), [0.3, 1.4, 2.3], [-0.95, 0.98, -3.2], 60, 5), K(W(131), [-0.2, 1.38, 1.6], [-1.15, 0.98, -3.2], 60, 4.8), O(W(133) + 0.05, DW, 3.5, 2, 1.34, 1.02, 59), O(W(135), DW, 3.4, -4, 1.34, 1.04, 59), O(W(137) + 0.05, DW, 2.6, -12, 1.32, 1.16, 57), O(E(139), DW, 2.5, -22, 1.3, 1.16, 57),
  // 12: round them as the head swings; back for the howl
  O(W(142) + 0.1, DW, 3.1, 12, 1.24, 1.14, 58), O(W(143), DW, 3.1, 14, 1.22, 1.14, 58), O(W(144) + 0.1, DW, 3.5, -12, 1.15, 1.14, 58), O(W(148), DW, 3.3, -16, 1.1, 1.2, 58), O(EV.howl + 0.2, DW, 3.5, 2, 0.98, 1.38, 59), O(EV.howl + 0.95, DW, 4.3, 16, 0.96, 1.36, 60),
  // 13: the fence, the crash, the jump
  K(W(151) - 0.1, [3.9, 0.95, 1.6], [4.75, 1.15, -2.8], 61, 4.3), K(W(152) + 0.1, [4.9, 0.95, 1.5], [5.6, 1.1, -2.8], 61, 4.3), K(W(155), [8.8, 1.1, 0.9], [9.9, 0.6, -2.5], 59, 3.5), K(W(157), [9.6, 1.14, 0.75], [9.95, 0.62, -2.5], 59, 3.4), K(W(161), [9.9, 1.36, 1.0], [9.5, 0.98, -3.4], 60, 4.4), K(W(162) + 0.1, [9.6, 1.38, 0.8], [9.2, 1.02, -3.4], 60, 4.2), K(W(165), [8.5, 1.4, -0.1], [8.8, 1.14, -3.4], 58, 3.3), K(E(166), [8.1, 1.4, -0.1], [8.8, 1.14, -3.4], 58, 3.3),
  // 14: the wolf's fifty sounds
  K(W(170), [0.6, 1.36, 1.2], [-2.0, 0.98, -2.9], 59, 4.8), K(W(171) + 0.1, [-0.9, 1.34, 0.55], [-2.05, 0.98, -2.9], 59, 3.6), K(W(173) + 0.1, [-1.5, 1.32, 0.3], [-2.05, 0.96, -2.9], 59, 3.2), K(W(175) + 0.1, [-1.9, 1.28, -0.1], [-2.18, 0.96, -2.9], 58, 2.9), K(W(176) + 0.2, [-2.2, 1.3, 0.2], [-2.0, 0.94, -2.9], 59, 3.1), K(W(177) + 0.2, [-2.5, 1.28, -0.1], [-2.15, 0.96, -2.9], 58, 2.9), K(E(178), [-2.1, 1.3, 0.4], [-1.9, 0.96, -2.9], 59, 3.2),
  // 15: the neighbour comes to have a look
  K(W(181), [0.8, 1.42, 3.9], [-0.6, 1.02, -2.9], 61, 4.1), K(W(184), [-0.3, 1.42, 1.3], [-0.8, 1.02, -2.9], 61, 3.9), K(W(187), [-1.5, 1.42, 0.1], [-1.35, 1.1, -2.9], 59, 3), K(W(188), [-1.6, 1.42, 0.05], [-1.35, 1.1, -2.9], 59, 3), K(W(190) + 0.1, [-1.3, 1.42, 1.35], [-1.25, 1.14, -2.9], 61, 4.2), K(W(193) + 0.2, [-1.8, 1.42, 1.75], [-1.3, 1.14, -2.9], 61, 4.6),
  // 16: sunrise at the stone wolf; then the sign of the little factory, and its second wolf
  K(W(195) + 0.15, [-12.3, 1.4, 0.5], [-13.5, 1.05, -3.7], 58, 3.7), K(W(197), [-12.7, 1.38, -0.4], [-13.42, 1.06, -3.7], 58, 3.5), K(W(198) + 0.1, [-13.8, 1.34, -1.1], [-13.42, 1.06, -3.7], 56, 2.6), K(W(202), [-13.9, 1.34, -1.15], [-13.42, 1.06, -3.7], 56, 2.6), K(W(206) + 0.15, [-10.0, 1.5, -1.9], [-9.3, 2.1, -6.6], 58, 4.7), K(W(207), [-9.7, 1.5, -2.0], [-9.2, 2.08, -6.6], 58, 4.6), K(W(210), [-8.7, 1.46, -3.3], [-8.0, 1.16, -7.6], 58, 4.3), K(W(213) + 0.06, [-8.2, 1.44, -3.9], [-7.95, 1.08, -7.6], 57, 3.7),
  // 17: give it back? never
  K(E(213) + 0.08, [-8.7, 1.44, -1.4], [-6.4, 1.06, -3.6], 61, 4), K(W(215) + 0.25, [-5.9, 1.44, 3.3], [-5.2, 1.0, -2.3], 62, 5.2), K(W(217), [-5.5, 1.44, 2.9], [-5.2, 1.0, -2.3], 62, 4.8), K(W(218) + 0.15, [-5.1, 1.42, 2.3], [-5.18, 1.02, -2.3], 63, 4.3), K(W(220), [-4.9, 1.42, 2.3], [-5.18, 1.02, -2.3], 63, 4.3), K(W(222), [-5.3, 1.42, 2.7], [-5.18, 1.0, -2.3], 62, 4.7), K(E(224), [-5.6, 1.42, 2.5], [-5.18, 1.0, -2.3], 62, 4.7),
  // 18: the news, and a pile of paper
  K(W(228) - 0.5, [-9.0, 1.5, -2.9], [-10.5, 1.35, -8.3], 58, 4.2), K(W(229) + 0.1, [-10.6, 1.56, -6.5], [-11.2, 1.6, -8.9], 54, 2.4), K(W(231) + 0.1, [-10.9, 1.56, -6.5], [-11.2, 1.6, -8.9], 54, 2.4), K(W(233) + 0.2, [-10.0, 1.5, -4.0], [-9.5, 1.18, -8.2], 59, 3.4), K(W(236), [-9.6, 1.5, -4.6], [-9.38, 1.18, -8.2], 59, 3.4), K(W(238), [-9.1, 1.5, -4.95], [-9.3, 1.3, -8.3], 57, 3.1), K(W(239) + 0.1, [-9.05, 1.52, -4.75], [-9.3, 1.34, -8.3], 58, 3.5), K(W(240) + 0.24, [-8.95, 1.52, -4.6], [-9.3, 1.34, -8.3], 58, 3.5),
  // 19: across both fields: his own wolf, and who holds the leash
  K(W(241) + 0.06, [-5.6, 1.6, -1.2], [-3.0, 1.2, -3.6], 60, 5), K(W(243) - 0.02, [3.2, 1.65, 1.6], [7.6, 1.0, -2.4], 61, 6), K(W(245) + 0.14, [9.2, 1.44, 2.1], [10.5, 1.0, -3.2], 61, 4.7), K(W(247), [9.9, 1.44, 1.2], [10.45, 1.0, -3.2], 61, 4.3), K(W(251) + 0.05, [10.5, 1.42, 1.0], [9.5, 1.0, -3.3], 61, 4.5), K(W(253), [9.5, 1.42, 0.5], [9.35, 1.0, -3.3], 61, 3.9), K(END + 0.36, [8.9, 1.42, 0.45], [9.3, 1.0, -3.3], 61, 3.9), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.13;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, RR = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * RR + 1 }, (_, i) => Math.exp(-0.5 * ((i - RR) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * RR }, (_, i) => ext((i - RR) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * RR; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
/** How much night there is: 0 = day, 1 = night. */
export const night = (T) => sm(EV.nightA - 0.1, EV.nightB + 0.15, T) * (1 - sm(EV.dawnA - 0.05, EV.dawnB + 0.5, T));
