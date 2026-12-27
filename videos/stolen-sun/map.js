// Every place, and the ONE camera curve, in film time. x = east, z = south (north is -z), metres. Pure arithmetic: route_check.mjs runs it in node.
//   NORTH: mountain wall | ledge y 20, z -34..-41, with the top station (x -2) and three mirrors (x 4.6, 8.95, 13.3, z -38) | steep snow slope | roofs z -17 | SQUARE y 0, z -12..13 | houses | SOUTH mountain
//   cable: valley station (-12.6, -10.5) -> top station (-1.7, -36.4). The north wall is in the sun above the light line; the town is in blue shade.
import { clamp01, E, END, LEN, lerp, sm, track, W, hash } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, LEDGE = 20, EDGE = -34, FOOT = -14.5;
export const S = (() => { const v = [-0.35, 0.5, 0.8], l = Math.hypot(...v); return v.map((q) => q / l); })();          // toward the sun
export const MIR = [4.6, 8.95, 13.3].map((x) => [x, LEDGE + 2.75, -38]), MS = 4.12;                                     // three mirrors of 17 square metres
export const PATCH = { x: 0, z: 0.8, a: 13.6, b: 11.6 };                                                                // the lit ellipse, about 500 m2
export const HOUSES_N = [[2.0, -17.6], [7.4, -18.0], [12.6, -17.4]];                                                    // roofs the light slides over
export const ROOF = [2.1, 6.62, -17.6], LINE = [[0.2, 4.35, -14.4], [-7.9, 4.0, -11.6]];                                // the woman on the roof; the washing line with the six months
export const BOOTH = [-9.35, -6.0], TABLE = { x0: 4.6, x1: 11.8, z: -9.3, y: 0.86 }, CHAIR = [-4.35, -9.3], CHAIR2 = [-3.15, -9.3], KID = [3.5, -8.6], GRAN = [2.35, -8.45], FRONT = -7.4, BANNER = [4.7, 5.35, -14.2];
/** Ground: flat square, snow slope up to the ledge, wall behind it, the south mountain, gentle valley floor east and west. */
export const wob = (x, z) => Math.sin(x * 0.55 + z * 0.31) * 0.5 + Math.sin(x * 0.23 - z * 0.47 + 2) * 0.6 + Math.sin(x * 1.3 + 1) * Math.sin(z * 1.1) * 0.25;
export const landY = (x, z) => {
  let y = 0; if (z < FOOT) { const u = clamp01((FOOT - z) / (FOOT - EDGE)), s = LEDGE * (0.25 * u + 0.75 * u ** 2.6); y = s + wob(x, z) * 1.1 * sm(0.12, 0.4, u) * (1 - sm(0.8, 0.98, u)); }
  if (z < -41) y = LEDGE + 1.55 * (-41 - z) + 1.6 * wob(x * 0.7, z * 0.8) * sm(-41, -46, z);
  const side = sm(17, 24, x) + sm(-7, -14, x); if (z < EDGE + 1 && z >= -41) y = lerp(y, LEDGE + 0.55 * (EDGE - z) + 2.2 * side, clamp01(side) * 0.9);
  if (z > 27) y = 0.95 * (z - 27) * sm(27, 34, z) + 1.5 * wob(x * 0.6, z * 0.6) * sm(28, 40, z);
  return y;
};
// ---- the light line on the north wall: sunlit above y = l0 + l1 * (z + 34)
export const EV = { up: [-0.55, W(5) + 0.3], solid: W(37), lamp: W(46), jerk: W(145) + 0.02, stop: W(146) + 0.05, dang: W(148), blob: W(94) + 0.08, give: W(98) + 0.22, throwIt: W(99) + 0.12, land: W(102) - 0.12, sit: W(122) + 0.1, tear: W(155) + 0.05, turn0: W(161) - 0.05, turn1: W(163) + 0.1, spot0: W(164), roofs: W(173) + 0.1, lands: W(178) - 0.1, balls: W(209) + 0.15, drop: W(241) + 0.42, blob2: W(251) - 0.02 };
export const LIGHTLINE = track([[W(56), 17], [W(65) + 0.2, 5.2], [W(69), 5.2], [W(75), 17]]);
export const lineAt = (T, z) => LIGHTLINE(T) + 0.25 * (z + 34);
// ---- the cable car: 0 = valley station, 1 = top station
const CA = [-12.6, 4.35, -10.6], CB = [-1.75, 23.2, -36.2]; export const HANG = 1.95;
export const STUCK = 0.4;
export const CAR = (() => { const a = track([[W(74), 0.02], [W(87) + 0.35, 1], [W(100) + 0.6, 1], [W(116), 0], [E(140) - 0.05, 0], [LEN - 0.4, 0]]); return (T) => { if (T > E(140) - 0.05 && T < LEN - 0.5) { const t0 = E(140) - 0.05, v = (STUCK - 0.03) / (EV.jerk - t0 - 0.2); if (T < EV.jerk) { const u = T - t0; return u < 0.4 ? (v * u * u) / 0.8 : Math.min(STUCK - 0.03, v * (u - 0.2)); } return STUCK - 0.03 + 0.03 * clamp01((T - EV.jerk) / (EV.stop - EV.jerk)) ; } return a(T); }; })();
export const cableAt = (s) => [lerp(CA[0], CB[0], s), lerp(CA[1], CB[1], s) - 1.1 * 4 * s * (1 - s) * 0.5, lerp(CA[2], CB[2], s)];
/** Centre of the cabin (its floor is 1.05 m lower), and how far it swings (radians, fore and aft). */
export const carAt = (T) => { const p = cableAt(CAR(T)); return [p[0], p[1] - HANG, p[2]]; };
export const swing = (T) => { const a = T - EV.jerk, b = T - EV.stop; let r = 0; if (a > 0 && a < 60) r += 0.16 * Math.exp(-a * 1.1) * Math.sin(a * 6.5); if (b > 0 && b < 60) r += -0.24 * Math.exp(-b * 0.55) * Math.sin(b * 3.6); return r; };
export const CARW = 1.02, CARL = 1.75;
// ---- the patch of light: where its middle lies on the ground, and its size
export const spotAt = (T) => { const P = [[EV.spot0 - 0.05, 6.4, -31.2, 2.2], [W(168), 5.6, -28.0, 3.4], [W(170), 4.9, -23.5, 4.2], [EV.roofs, 4.0, -17.5, 5.6], [W(174), 2.2, -9.0, 8.0], [EV.lands, PATCH.x, PATCH.z, PATCH.a], [LEN, PATCH.x, PATCH.z, PATCH.a]]; return curveSpot(P)(T); };
let _sp = null; const curveSpot = (P) => (_sp = _sp || curve(P));

const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the square, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const up = (p, dy = HEAD) => [p[0], LEDGE + dy, p[1]], mid = (a, b, u = 0.5) => a.map((v, i) => lerp(v, b[i], u));
export const ART0 = [6.55, -35.9], ART1 = [3.3, -36.55], ART7 = [0.22, -35.75], MAN7 = [-0.86, -35.75], HELP = [[11.6, -35.6], [12.55, -36.4]];
const F0 = { pos: [8.3, 20.95, -30.6], look: [8.75, 22.35, -38], fov: 62, f: 5.6 };
const car = (T, d, l, fov = 58, f = 3.4) => { const c = carAt(T); return K(T, [c[0] + d[0], c[1] + d[1], c[2] + d[2]], [c[0] + l[0], c[1] + l[1], c[2] + l[2]], fov, f); };
/** Keys that ride with the cabin, close together so the lens never lags behind it. */
const ride = (keys, step = 0.13) => { const c = curve(keys.map(([T, d, l, fov]) => [T, ...d, ...l, fov])), a = keys[0][0], b = keys[keys.length - 1][0], n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => { const T = lerp(a, b, i / n), v = c(T); return car(T, v.slice(0, 3), v.slice(3, 6), v[6]); }); };
export const ROUTE = [
  // 1: the great mirror swings up; he sees himself in it; past him and over the edge: the dark town
  { ...F0, T: 0 }, K(W(3), [8.15, 21.0, -31.0], [8.6, 22.2, -38], 61, 5.4), K(W(5) - 0.05, [7.5, 21.3, -32.0], [7.6, 21.75, -38], 57, 4.4), K(W(9), [7.2, 21.42, -32.75], [6.75, 21.4, -37.2], 53, 3.4), K(E(12), [7.1, 21.42, -32.95], [6.62, 21.38, -37], 52, 3.1), K(W(16), [5.3, 21.9, -33.4], [2.2, 20.2, -30], 60, 6), K(W(18), [3.0, 21.6, -31.4], [-3.2, 6, -8], 64, 24), K(W(20), [0.9, 19.6, -28.6], [-5.6, 3.4, -5.6], 64, 22),
  // 2: down out of the sun into the blue shade, to the man with the soup
  KH(W(25), [-6.0, 1.6, -7.1], BOOTH, 0.42, 57, 0.1), KH(W(31), [-6.05, 1.58, -7.0], BOOTH, 0.42, 57, 0.1), KH(W(34) + 0.05, [-6.95, 1.4, -6.45], [BOOTH[0], 1.18, BOOTH[1]], 0.41, 54, 0.12), KH(E(37) + 0.1, [-6.98, 1.4, -6.38], [BOOTH[0], 1.18, BOOTH[1]], 0.41, 54, 0.12),
  // 3: his face on his words; the lamp
  KH(W(39) + 0.1, [-6.6, 1.46, -5.6], BOOTH, 0.42, 55, 0.08), KH(W(42) + 0.25, [-6.62, 1.46, -5.5], BOOTH, 0.42, 55, 0.08), KH(W(44) + 0.2, [-7.0, 1.45, -5.0], BOOTH, 0.42, 55, 0.1), KH(E(46) + 0.02, [-7.0, 1.45, -4.96], BOOTH, 0.42, 55, 0.1),
  // 4: up the slope to the ledge again, along the next mirror
  KH(W(50) + 0.05, [4.7, 21.5, -32.9], up(ART1), 0.42, 56, 0.35), KH(W(51) + 0.05, [4.72, 21.48, -32.95], up(ART1), 0.42, 56, 0.36), KH(E(53) - 0.1, [5.5, 21.45, -33.3], up(ART1), 0.42, 56, 0.5),
  // 5: back and up over the whole valley; down to the woman on the roof; along the six months
  K(W(57), [22.0, 25.2, -15.3], [-6, 7.5, -14], 66, 40), K(W(61) + 0.1, [21.8, 25.0, -15.0], [-6.2, 7.4, -14], 66, 40), K(W(64) + 0.1, [6.4, 8.0, -12.7], [1.75, 7.7, -18.2], 58, 5.8), K(W(68) + 0.05, [6.2, 7.95, -12.5], [1.72, 7.72, -18.1], 58, 5.6), K(W(70) + 0.05, [-0.6, 3.8, -6.4], [-2.2, 3.6, -12.9], 62, 6.3), K(W(73) - 0.1, [-4.4, 3.72, -6.3], [-5.5, 3.5, -12.3], 62, 6),
  // 6: beside the cabin, out of the shade into the sun
  ...ride([[W(77), [4.4, 0.3, 2.4], [0.4, 0, 0], 60], [W(80), [4.35, 0.35, 0.9], [0.75, 0.2, -0.14], 57], [E(87) - 0.05, [4.3, 0.35, 0.8], [0.75, 0.2, -0.14], 57]]),
  // 7: round to the two of them; in on the nose
  KH(W(89) + 0.1, [-0.25, 21.42, -31.95], up(mid(ART7, MAN7)), 0.42, 58, 0), KH(W(92), [-0.26, 21.42, -32.0], up(mid(ART7, MAN7)), 0.42, 58, 0), KH(W(94) + 0.2, [-0.2, 21.4, -32.4], up(mid(ART7, MAN7, 0.47)), 0.42, 57, 0), KH(W(95) - 0.05, [-0.05, 21.4, -32.45], up(mid(ART7, MAN7, 0.48)), 0.42, 57, 0), KH(W(96), [-0.75, 21.41, -32.3], up(mid(ART7, MAN7, 0.52)), 0.42, 57, 0), KH(E(98) + 0.1, [-0.85, 21.42, -32.34], up(mid(ART7, MAN7, 0.52)), 0.42, 57, 0),
  // 8: down after the paper roll to the table, and along it
  K(W(101) - 0.15, [2.4, 13.5, -24.5], [6.6, 1.0, -8.5], 62, 16), K(W(102) + 0.15, [5.6, 1.85, -4.8], [7.0, 1.04, -9.6], 60, 5), K(W(104) + 0.05, [5.9, 1.82, -4.8], [7.3, 1.04, -9.6], 60, 5), K(W(106) + 0.15, [8.9, 1.62, -5.2], [9.7, 1.06, -9.7], 58, 4.6), K(E(108), [9.0, 1.62, -5.2], [9.8, 1.06, -9.7], 58, 4.6),
  // 9: back over the heads of the packed town; then over them, up to the cloud
  K(W(113), [1.6, 2.5, 7.6], [2.0, 2.5, -9], 62, 6), K(W(116) + 0.2, [1.1, 2.6, 7.1], [1.6, 2.6, -9], 62, 6), K(W(121), [4.6, 8.6, -6.4], [8.9, 21.0, -36], 54, 33), K(E(126), [4.8, 8.75, -6.7], [8.95, 20.8, -36], 53, 33),
  // 10: the bell; everybody runs for the car
  KH(W(128), [-5.9, 1.55, -5.6], BOOTH, 0.42, 57, 0), KH(E(131), [-5.95, 1.55, -5.55], BOOTH, 0.42, 57, 0), K(W(134), [-6.6, 2.2, -5.0], [-11.2, 1.9, -9.8], 60, 6), K(E(139), [-6.7, 2.25, -5.05], [-11.3, 1.95, -9.9], 60, 6),
  // 11: up beside it, into the fog; it jerks, stops, dangles
  ...ride([[W(142), [4.6, 0.4, 2.6], [0.4, 0.1, 0], 59], [EV.jerk - 0.2, [4.35, 0.35, 0.9], [0.75, 0.2, -0.14], 57], [EV.stop, [4.3, 0.35, 0.8], [0.75, 0.2, -0.14], 57], [W(148), [4.3, 0.33, 0.78], [0.75, 0.2, -0.14], 57], [W(149) + 0.1, [5.1, -0.9, 0.9], [0.6, 0, 0], 58], [E(151), [5.15, -0.95, 0.9], [0.6, 0, 0], 58]]),
  // 12: up out of the fog to the mirrors as they turn
  K(W(155) + 0.1, [6.6, 18.9, -17.6], [8.9, 22.2, -38], 62, 20), K(W(158) + 0.2, [6.7, 19.0, -17.7], [8.9, 22.2, -38], 62, 20), K(W(161), [8.0, 20.6, -20.2], [8.95, 22.4, -38], 65, 18), K(E(162), [8.05, 20.7, -20.3], [8.95, 22.4, -38], 65, 18),
  // 13: round, and down behind the patch of light
  K(W(166), [8.2, 23.8, -34.6], [6.2, 14.0, -27.0], 63, 14), K(W(168), [7.6, 23.0, -33.6], [5.6, 8.5, -24.5], 63, 15), K(W(173), [4.4, 14.6, -24.8], [2.8, -0.6, -11.6], 63, 18), K(W(175), [0.6, 9.0, -15.4], [0.5, -0.6, -5.4], 62, 10), K(W(178), [0.1, 2.1, -12.2], [0, 1.2, -5], 58, 5), K(E(178) + 0.75, [0.05, 2.05, -12.1], [0, 1.2, -5], 58, 5),
  // 14: along the front row: sunglasses, chairs, cocktails
  KH(W(180) - 0.05, [-1.1, 1.5, -10.8], [-1.0, FRONT], 0.42, 57, 0), KH(E(181), [-1.05, 1.5, -10.8], [-0.95, FRONT], 0.42, 57, 0), K(W(184), [2.4, 1.5, -11.3], [2.7, 1.0, -7.0], 58, 4), K(E(186), [2.45, 1.5, -11.3], [2.75, 1.0, -7.0], 58, 4), K(W(189), [5.2, 1.5, -10.9], [5.5, 1.08, -6.9], 57, 3.8), K(E(190), [5.25, 1.5, -10.85], [5.55, 1.08, -6.9], 57, 3.8),
  // 15: round to the banner and the three mirrors above it; round once more: the lit square below; ten rays in, eight out
K(W(194) - 0.1, [4.3, 3.7, -1.6], [4.7, 5.3, -14.2], 60, 12.6), K(W(194) + 0.62, [4.35, 3.8, -1.9], [4.7, 5.4, -14.2], 60, 12.3), K(W(196) - 0.05, [8.2, 15.6, -14.6], [8.95, 22.0, -38], 60, 23), K(W(199) - 0.02, [8.35, 16.6, -16.0], [8.95, 22.1, -38], 61, 22), K(W(204) + 0.1, [4.0, 24.4, -32.6], [0.9, 0.4, -2.0], 64, 40), K(W(206) - 0.1, [3.8, 24.6, -32.9], [0.8, 0.4, -2.0], 64, 40), K(W(208), [0.9, 22.3, -34.7], [4.35, 22.1, -37.9], 62, 4.6), K(W(210) + 0.2, [0.85, 22.28, -34.65], [4.3, 22.05, -37.9], 62, 4.6), K(E(214), [0.8, 21.6, -34.3], [3.9, 21.3, -37.4], 60, 4.4),
  // 16: down to the girl with the watch; then up until the whole spot fits
  K(W(215) - 0.02, [2.0, 17.5, -24.5], [2.9, 1.5, -9.5], 60, 12), K(W(217) - 0.02, [0.9, 9.8, -15.4], [2.92, 1.3, -8.5], 58, 9), KH(W(218), [2.95, 1.45, -12.4], [2.92, 1.2, -8.5], 0.43, 57, 0), KH(E(221) - 0.1, [2.93, 1.43, -12.35], [2.92, 1.2, -8.5], 0.43, 57, 0), K(W(222) + 0.02, [1.0, 8.8, -14.0], [1.4, 0.6, -5.0], 60, 9), K(W(226), [1.5, 23.6, -34.2], [0, 0.2, 0.2], 65, 40), K(E(231), [1.5, 23.9, -34.6], [0, 0.2, 0.2], 65, 40),
  // 17: down the rope ladder; the last free chair
  K(W(233), [-1.5, 8.3, -17.6], [-8.2, 5.6, -20.9], 62, 7.5), K(E(235), [-1.6, 7.7, -17.2], [-8.2, 4.8, -20.8], 62, 7.5), K(W(239), [-4.1, 1.7, -13.4], [-4.0, 1.02, -9.3], 57, 4.1), K(W(241), [-4.05, 1.62, -13.2], [-3.95, 1.0, -9.3], 57, 4), K(W(244), [-4.2, 1.55, -12.95], [-3.8, 0.98, -9.3], 55, 3.7), K(W(246) + 0.05, [-4.15, 1.55, -12.85], [-3.8, 0.98, -9.3], 55, 3.6), K(W(248), [-3.35, 1.5, -12.6], [-3.72, 0.98, -9.3], 55, 3.35), K(W(250), [-3.3, 1.5, -12.55], [-3.72, 0.98, -9.3], 55, 3.3), K(W(251) + 0.05, [-3.7, 1.46, -12.66], [-3.76, 0.98, -9.3], 55, 3.4), K(END + 0.56, [-3.72, 1.46, -12.6], [-3.76, 0.98, -9.3], 55, 3.35), K(END + 0.95, [-0.6, 11.5, -18.6], [1.5, 8.5, -24], 58, 12), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.17;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void hash;
