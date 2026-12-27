// Every place, how far the row has risen, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north), metres. Pure arithmetic (route_check.mjs runs it in node).
//   boot shop (z 8.6) | mud road (z -0.8 .. 7.4) | open trench (-0.8 .. -1.9) | hanging sidewalk (-1.9 .. -4) | shop fronts (z -4), pit under everything (floor y -0.95)
import { clamp01, E, END, LEN, lerp, sm, track, W } from './time.js';
import { curve } from './curve.js';
export const HEAD = 1.36, PIT = -0.95, U0 = -0.10, WALK = 0.22, RISE = 1.42;          // sill underside at the start; the sidewalk's top is 22 cm above it; 4 feet 8 inches
export const TE = -0.8, SW = -1.9, FRONT = -4.0, X0 = -22.5, X1 = 22.5;                // trench edge, sidewalk edge, facade, ends of the row
/** The whistle is blown at, and the screws turn a quarter at: */
export const BLOW = [W(112) + 0.34, W(131), W(133)], TURN = [0.15, 1.35, 4.05, 5.05, W(116), W(127), W(132), W(134), W(134) + 0.75, W(134) + 1.5, W(134) + 2.25, W(134) + 3.0, W(134) + 3.75, W(134) + 4.5];
/** How far the row has risen. The real job took five days; time runs while the whistle goes. */
export const H = track([[0, 0], [4.0, 0], [5.4, 0.10], [W(70), 0.12], [W(74), 0.30], [W(116), 0.34], [W(116) + 0.3, 0.352], [W(119) + 0.1, 0.352], [W(124) + 0.2, 0.44], [W(127), 0.44], [W(127) + 0.4, 0.452], [W(132), 0.452], [W(132) + 0.4, 0.56], [W(134), 0.56], [W(134) + 0.45, 0.68], [W(140), 0.80], [W(144), 0.84], [W(150) + 0.1, 1.16], [W(152), 1.22], [W(154), RISE], [LEN - 0.62, RISE], [LEN - 0.12, 0]]);
export const deck = (T) => U0 + WALK + H(T);                                           // the sidewalk's top
/** Quarter turns done (each eased over 0.45 s). */
export const quarters = (T) => TURN.reduce((s, t) => s + sm(t, t + 0.45, T), 0);
export const XB = 3.2, CAUSE = [2.1, 4.5];                                             // the causeway: here the mud reaches the sidewalk
export const BUILD = [0.6, -0.15], SELL = [4.6, 8.5], TABLE = [4.9, 7.72], SIGNBOOT = [2.6, 8.6];
export const COP = [-4.2, -2.6], SINK = [-1.3, 3.9], GUT = [-6.6, 3.3], BOYG = [-7.5, 2.95], PIPE = { x: -13.2, z0: 0.6, z1: 5.6, y: 0.86, r: 0.8 };
export const STAKE = [-5.2, -1.72], COINER = [-5.86, -1.5], STAKEY = U0 + 0.44, HATSHOP = [0.3, 5.7], LADY = [2.95, -6.3], MIRR = [3.95, -6.5];
export const LADIES = [[7.1, -2.45], [7.85, -2.5]], GENT = [6.65, -0.75], SNEAK0 = [2.4, -5.4], SNEAK = [3.6, -4.3], BUILD2 = [-2.6, -3.4];
export const STAFF = [-8.9, -1.62], NEWSB = [-10.9, -2.35], KNEEL = [3.05, -2.12], BOOTL = [3.25, -1.52], BOOTR = [3.02, -1.36], STUCK = [3.98, -0.45];

const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z], or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
export const on = (T, [x, z], y = 0) => [x, y + HEAD + deck(T), z];                    // a head on the sidewalk or in a shop
const F0 = { pos: [1.85, -0.40, -1.42], look: [-3.2, -0.62, -2.3], fov: 62, f: 1.9 };
export const ROUTE = [
  // 1: in the trench as the men crawl in; out and up at the row; down to one giant screw; the policeman; the mud
  { ...F0, T: 0 }, K(W(2) + 0.1, [1.1, -0.36, -1.40], [-3.6, -0.55, -2.2], 62, 1.7), K(W(4), [0.95, -0.06, -1.36], [-3.4, 0.3, -2.9], 62, 2.4), K(W(6), [1.35, 0.85, -0.35], [-3.0, 1.3, -4], 62, 4), K(W(8) + 0.12, [2.9, 2.1, 4.6], [-1.6, 2.6, -4], 62, 7), K(W(10) + 0.12, [2.7, 1.9, 4.3], [-1.4, 2.2, -4], 61, 6), K(W(13) + 0.18, [0.05, 0.42, 0.62], [-1.15, -0.32, -2.2], 56, 3.1), K(E(14) - 0.05, [-0.45, 0.40, 0.42], [-1.2, -0.3, -2.2], 56, 2.9),
  KH(W(17) + 0.1, [-3.3, 1.40, 1.35], [COP[0], HEAD + 0.22, COP[1]], 0.42, 58, 0.1), KH(E(18), [-3.55, 1.42, 1.0], [COP[0], HEAD + 0.22, COP[1]], 0.42, 58, 0.1), K(W(25) + 0.02, [-2.2, 1.42, 1.0], [-1.15, 0.35, 4.0], 58, 3.2),
  // 2, 3: on across the mud to the boot seller; round him on his joke
  KH(W(30) + 0.12, [2.3, 1.45, 5.0], [SELL[0], HEAD + 0.12, SELL[1]], 0.42, 58, -0.1), KH(W(34), [2.5, 1.45, 5.0], [SELL[0], HEAD + 0.12, SELL[1]], 0.42, 58, -0.1), KH(W(37) + 0.1, [3.7, 1.45, 5.0], [SELL[0], HEAD + 0.12, SELL[1]], 0.42, 57, -0.05), KH(W(41), [3.85, 1.46, 5.1], [SELL[0], HEAD + 0.12, SELL[1]], 0.42, 57), KH(W(43) - 0.02, [4.9, 1.46, 5.55], [SELL[0], HEAD + 0.12, SELL[1]], 0.43, 56), KH(E(46) - 0.05, [5.0, 1.46, 5.75], [SELL[0], HEAD + 0.12, SELL[1]], 0.43, 56),
  // 4: round to the builder; in on the whistle
  KH(W(48) + 0.3, [1.9, 1.45, 3.5], BUILD, 0.42, 57), KH(W(50), [1.75, 1.45, 3.35], BUILD, 0.42, 56), KH(W(52) + 0.2, [0.55, 1.45, 2.35], BUILD, 0.42, 55), KH(E(55) + 0.05, [0.45, 1.46, 2.2], BUILD, 0.42, 55),
  // 5: up over the flat wet town and the lake; down to the gutter where nothing moves; the row goes up inside the ring of the new sewer; through it
  K(W(60) + 0.05, [7.5, 7.4, 11.0], [-14, 2.2, -2.2], 62, 14), K(W(61) + 0.05, [6.0, 7.3, 10.7], [-15, 1.9, -1.4], 62, 14), K(W(64) - 0.05, [-4.7, 1.15, 5.9], [-6.9, 0.30, 3.0], 57, 3.4), K(W(65), [-4.8, 1.12, 5.8], [-6.9, 0.30, 3.0], 57, 3.4), K(E(66), [-5.9, 1.02, 5.2], [-7.0, 0.28, 2.95], 56, 2.6), K(E(67) - 0.1, [-6.1, 1.02, 5.2], [-7.0, 0.28, 2.95], 56, 2.6), K(W(70) + 0.15, [-13.0, 1.0, 11.4], [-13.2, 1.25, -4], 58, 6), K(W(72), [-13.2, 0.98, 10.6], [-13.2, 1.25, -4], 58, 6), K(W(74) - 0.05, [-13.2, 0.96, 8.2], [-13.2, 1.2, -4], 58, 6), K(E(76) - 0.05, [-13.2, 0.95, 3.0], [-13.1, 0.95, -4], 60, 4), K(E(77) - 0.05, [-12.9, 1.05, 0.1], [-11.0, 0.75, -4.2], 60, 4),
  // 6: along the trench and round to his table: a clay row on four little screws
  K(W(79) + 0.05, [-3.9, 1.5, 2.6], [2.6, 0.95, 5.6], 60, 6), KH(W(81) + 0.12, [4.2, 1.52, 5.45], [TABLE[0], 1.22, TABLE[1]], 0.40, 56), KH(W(83), [4.35, 1.5, 5.4], [TABLE[0], 1.22, TABLE[1]], 0.40, 55), KH(W(86) + 0.05, [5.35, 1.48, 5.55], [TABLE[0], 1.18, TABLE[1]], 0.40, 54), KH(W(90), [5.45, 1.48, 5.5], [TABLE[0] + 0.05, 1.18, TABLE[1]], 0.40, 54), KH(W(92) + 0.1, [4.6, 1.48, 5.3], [TABLE[0] + 0.08, 1.2, TABLE[1]], 0.40, 55), KH(E(94), [4.5, 1.48, 5.25], [TABLE[0] + 0.08, 1.2, TABLE[1]], 0.40, 55),
  // 7: back a step as the boot goes up; round him on his words
  KH(W(97) + 0.2, [3.3, 1.5, 4.8], [SELL[0], HEAD + 0.12, SELL[1]], 0.44, 58), KH(W(103), [3.4, 1.48, 4.9], [SELL[0], HEAD + 0.12, SELL[1]], 0.44, 58), KH(W(106) + 0.05, [4.45, 1.47, 5.3], [SELL[0], HEAD + 0.12, SELL[1]], 0.43, 56), KH(W(108), [4.5, 1.47, 5.4], [SELL[0], HEAD + 0.12, SELL[1]], 0.43, 56), KH(E(110) - 0.1, [5.2, 1.46, 5.6], [SELL[0], HEAD + 0.12, SELL[1]], 0.43, 56),
  // 8: the whistle; down into the trench and along it as six thousand screws turn; out, up the whole front; down to one coin
  KH(W(112) + 0.3, [1.5, 1.44, 2.5], BUILD, 0.42, 56), KH(E(113) + 0.3, [1.0, 1.42, 1.9], BUILD, 0.42, 55), K(W(114) + 0.12, [1.25, 0.72, -0.5], [-2.6, 0.2, -2.6], 60, 2.6), K(W(115) - 0.14, [1.2, -0.08, -1.36], [-4, -0.28, -2.6], 62, 2.6), K(W(116), [0.7, -0.12, -1.36], [-5, -0.28, -2.6], 62, 2.6), K(E(119), [-7.6, -0.12, -1.36], [-14, -0.2, -2.6], 62, 2.6), K(W(121) + 0.06, [-8.7, 0.55, -0.8], [-13, 1.4, -3.4], 62, 4), K(W(123) + 0.15, [-10.6, 1.15, 3.2], [-7.6, 3.5, -4], 62, 7), K(W(125), [-10.2, 1.15, 3.1], [-7.2, 3.0, -4], 61, 6), K(W(128), [-4.72, 0.62, -0.60], [-5.2, 0.32, -1.62], 46, 1.1), K(E(130) - 0.1, [-4.86, 0.56, -0.78], [-5.2, 0.32, -1.62], 44, 0.95),
  // 9: whistle and turn, whistle and turn; up through the open shop front; back out as the sidewalk rides up
  K(W(131) + 0.2, [-1.9, 0.95, 2.5], [0.78, 0.78, -1.3], 60, 3.4), K(W(132), [-1.8, 0.96, 2.5], [0.78, 0.78, -1.3], 60, 3.4), K(W(133), [-0.5, 1.0, 2.7], [0.78, 0.78, -1.3], 60, 3.4), K(W(134), [-0.4, 1.02, 2.7], [0.78, 0.78, -1.3], 60, 3.4), K(W(135) + 0.05, [0.9, 1.2, 2.9], [0.6, 1.0, -1.6], 60, 3.6), K(W(137), [2.6, 2.25, -0.7], [2.95, 1.98, -6.3], 58, 5.4), K(W(138) + 0.25, [2.8, 2.3, -3.1], [3.15, 2.0, -6.3], 57, 3.4), K(W(140) - 0.1, [2.9, 2.3, -3.0], [3.15, 2.02, -6.3], 57, 3.4), K(W(143) - 0.05, [5.6, 1.62, 3.4], [6.72, 1.30, -2.4], 60, 5.2), K(W(144), [5.7, 1.58, 3.3], [6.76, 1.30, -2.4], 60, 5.2), K(W(146) + 0.05, [7.3, 1.55, 3.1], [7.0, 1.40, -2.4], 60, 5.2), K(E(150) - 0.1, [7.6, 1.55, 2.9], [7.05, 1.50, -2.4], 60, 5.0),
  // 10: the last day: down among the screws with the crowd; the boot seller on tiptoe; his whistle
  K(W(152), [13.0, 1.2, 0.1], [8, 0.3, -3.6], 61, 5), K(W(154) + 0.12, [14.2, 0.40, -1.9], [6, 0.1, -4.2], 61, 4), K(W(156), [12.8, 0.38, -2.3], [5, 0.1, -4.4], 61, 4), K(W(160), [6.6, 0.38, -3.1], [2.4, 0.12, -4.75], 59, 3.6), KH(W(162) + 0.1, [6.2, 0.40, -3.1], [3.2, HEAD + PIT, -4.6], 0.42, 58), KH(W(164), [6.1, 0.40, -3.15], [SNEAK[0], HEAD + PIT, SNEAK[1]], 0.42, 57), KH(W(166) + 0.1, [5.75, 0.40, -2.45], [SNEAK[0], HEAD + PIT, SNEAK[1]], 0.42, 56), KH(E(168) + 0.15, [5.6, 0.40, -2.35], [SNEAK[0], HEAD + PIT, SNEAK[1]], 0.42, 56),
  // 11: hands on the bars; one finger; and everybody looks at him
  K(W(171), [3.4, 0.38, -2.45], [-0.6, 0.12, -3.9], 61, 3.6), K(W(173), [2.9, 0.38, -2.4], [-1.0, 0.12, -3.8], 61, 3.4), KH(W(176) + 0.1, [-0.05, 0.42, -2.35], [BUILD2[0], HEAD + PIT, BUILD2[1]], 0.44, 57), KH(W(178) - 0.1, [-0.15, 0.42, -2.4], [BUILD2[0], HEAD + PIT, BUILD2[1]], 0.44, 57), KH(W(179) + 0.22, [-0.35, 0.42, -3.0], [BUILD2[0], HEAD + PIT, BUILD2[1]], 0.44, 57), K(E(182) + 0.1, [-0.4, 0.40, -2.5], [3.4, 0.22, -4.3], 60, 4),
  // 12: out by the measuring staff and up it, day by day; the newsboy; along the whole front, pane after pane
  K(W(186) + 0.1, [-6.5, 0.75, 2.1], [-8.7, 0.55, -1.7], 58, 3.9), K(W(188), [-6.8, 0.8, 1.9], [-8.75, 0.62, -1.65], 57, 3.6), K(W(189) + 0.15, [-8.1, 1.0, 1.4], [-8.85, 0.82, -1.65], 56, 3.1), K(W(191), [-8.2, 1.1, 1.4], [-8.9, 0.86, -1.65], 56, 3.1), K(W(192) + 0.1, [-8.9, 1.55, 1.35], [-8.95, 1.12, -1.65], 56, 3.1), K(W(195) + 0.1, [-9.1, 1.7, 1.55], [-9.05, 1.2, -1.7], 57, 3.3), KH(W(198) + 0.1, [-10.4, 2.55, 1.1], [NEWSB[0], HEAD + 1.54 - 0.22, NEWSB[1]], 0.36, 56), KH(E(199) + 0.1, [-10.6, 2.6, 0.75], [NEWSB[0], HEAD + 1.54 - 0.22, NEWSB[1]], 0.36, 55), K(W(202) - 0.05, [-6.5, 6.2, 5.0], [-2.0, 7.5, -4], 62, 10), K(E(203) + 0.1, [7.0, 6.3, 6.6], [5.2, 6.4, -4], 62, 10),
  // 13: down to the road: one step, one boot
  K(W(207), [3.0, 1.66, 4.1], [3.15, 1.0, -1.6], 58, 5.2), K(W(209), [3.0, 1.62, 3.95], [3.15, 0.96, -1.6], 58, 5.2), K(W(212), [4.0, 1.56, 3.3], [3.4, 0.86, -1.3], 58, 4.7), K(W(214), [4.05, 1.55, 3.3], [3.45, 0.86, -1.2], 58, 4.7), K(W(217), [3.2, 1.55, 2.9], [3.7, 0.95, -0.8], 58, 3.9), K(E(218), [3.15, 1.56, 2.95], [3.72, 0.98, -0.8], 58, 3.9),
  // 14: up to her on the dry sidewalk; both of them, and the boots between
  K(W(222), [3.5, 1.75, 3.9], [3.66, 1.27, -1.8], 58, 5.4), K(W(225), [3.5, 1.75, 3.8], [3.66, 1.27, -1.8], 58, 5.4), K(W(227), [2.7, 1.75, 3.1], [3.62, 1.27, -1.8], 57, 5.0), K(W(229), [2.75, 1.75, 3.1], [3.62, 1.27, -1.8], 57, 4.9), K(W(232), [3.75, 1.74, 2.95], [3.64, 1.27, -1.8], 57, 4.7), K(END + 0.38, [3.8, 1.72, 2.8], [3.64, 1.27, -1.8], 57, 4.6), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.13;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], Hz = 120, n = Math.round(LEN * Hz) + 1, R = Math.round(SMOOTH * 3.2 * Hz), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * Hz)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / Hz)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * Hz, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void lerp;
