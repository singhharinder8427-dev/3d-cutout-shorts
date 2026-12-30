// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north over the lake), metres. Pure arithmetic: route_check.mjs runs it in node.
//   west to east along the shore: parking lot (-19,0) | builders and ice stack (-12.5,0.6) | test tank (-8,3.6) | post and chair (-1.9,2) | dock x = 1.6 | shooting bench (5.6,1.2).  The ice ship floats at (-6,-15), bow to the camp.
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
export const HEAD = 1.36, WATER = -0.45, DECK = 1.9;
// ---- the ship: u = metres toward the bow, v = metres toward the shore side; 18.3 x 9.1 m (60 by 30 feet)
export const SHIP = { x: -6, z: -15, dx: 0.64, dz: 0.7684, L: 9.15, B: 4.55, bow: 4.4 };
export const s2w = (u, v) => [SHIP.x + u * SHIP.dx - v * SHIP.dz, SHIP.z + u * SHIP.dz + v * SHIP.dx];
/** Half the ship's width at u. */
export const beam = (u) => (u <= SHIP.bow ? SHIP.B : SHIP.B * Math.sqrt(Math.max(0, 1 - ((u - SHIP.bow) / (SHIP.L - SHIP.bow)) ** 1.7)));
export const INV0 = s2w(6.9, 0.35), CHIP = s2w(7.55, 0.95), GLASS0 = [INV0[0] - 0.42, DECK + 1.02, INV0[1] + 0.12];
export const DOCK = { x: 1.6, w: 2.4, z0: 0.9, z1: -6.6 }, ADM = [1.75, -4.1], HATW = [-0.35, -3.7];
// ---- the tank: a zinc trough on trestles, water top at TK.y
export const TK = { x: -8, z: 3.6, L: 4.2, B: 1.7, y: 0.86 }, SLAB = { x: -8.0, z: 3.75, L: 2.4, B: 0.4 }, ENG = [-8.8, 2.3], ENG2 = [-8.6, 2.3], SILVER = [-8.75, 1.62, 3.5], INVT = [-7.45, 2.25], CRATE = [-5.15, 4.35], SUB = [-9.0, 3.95], FREI = [-8.35, 4.05];
export const CH = [-1.9, 2.0], CH0 = [0.35, 2.0], POST = [-3.35, 2.2], CAL = [-3.35, 1.42, 2.3];
// ---- the bench: plain lake ice on the left, the mould (later the pulp block) on the right
export const BEN = { x: 5.65, z: 1.2, y: 0.78, w: 2.5 }, ICEB = [4.95, 1.06, 1.25], PULP = [6.35, 1.06, 1.25], INVB = [6.05, 0.25], INVB0 = [7.9, 0.25], SHOOT = [3.25, 1.75], MUZ = [3.95, 1.2, 1.8];
export const LOT = { x: -19.2, z: 0.4 }, PILE = { x: -20.0, z: -1.2, r: 2.4, h: 2.3 }, HEAPS = [[-17.0, 1.7, 0.62], [-18.6, 2.9, 0.4], [-16.2, 0.2, 0.8]], KEEP = [-18.05, 0.75];
export const STACK = [-10.55, 0.35], CREW = [[-13.35, 0.75], [-12.75, 0.35], [-11.85, 0.45], [-11.3, 0.9], [-14.0, 0.35]], ENGC = [-12.3, 1.0], SKATE = s2w(2.2, 2.4);
export const EV = { chip0: 0.0, plop: W(18) + 0.12, planes: W(23), hat: W(34) - 0.12, splash: W(37) - 0.02, sink: W(48), yank: W(54), slab: W(66), flag: W(70) + 0.05, rain: W(77) - 0.15, chair: W(84), sit: W(85) - 0.05, straw: W(92), shot1: W(110) - 0.03, water: W(117), pulp: W(121), paper: W(125), open: W(128) - 0.02, shot2: W(129), bounce: W(132), buzz: W(135), clink: W(143), july: W(145), aug: W(146), red: W(152), melt: W(178), tape: W(191), fish: W(195), why: W(202), coils: [W(209) + 0.35, W(211) + 0.1, W(213) + 0.05], under: W(214), fly: W(216), snap: W(219), shake: W(230) };
/** The silver toy plane: on its string until W(219), then across the tank and over the chair. */
export const silver = (T) => { const u = clamp01((T - EV.snap) / 1.1), e = u * (0.35 + 0.65 * u) ; return [lerp(SILVER[0], 1.4, e), SILVER[1] + 0.55 * Math.sin(u * 1.4), lerp(SILVER[2], 1.2, e)]; };
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const F0 = { pos: [-0.9, 0.55, -3.3], look: [-1.75, 2.1, -9.4], fov: 60, f: 6.2 }, IH = [INV0[0], DECK + HEAD, INV0[1]], SEATED = [CH[0], 1.1, CH[1]];
export const ROUTE = [
  // 1: along the water to the ice wall and up it to the man who chips; back and up until the whole ship lies in the sun; down again to his glass; the planes
  { ...F0, T: 0 }, K(W(3) - 0.1, [-2.9, 1.9, -5.7], [-1.8, 2.75, -9.6], 60, 4.2), K(W(6) + 0.35, [-4.8, 5.2, 3.0], [-5.6, 1.0, -13.0], 62, 16), K(W(9), [-1.2, 6.9, 6.4], [-5.2, 1.6, -13.6], 62, 20), K(W(13) + 0.1, [1.6, 7.0, 5.0], [-4.4, 3.0, -14.0], 62, 19), K(W(17), [-0.4, 3.6, -4.4], [-1.65, 2.95, -9.5], 56, 5), K(W(18) + 0.35, [-1.7, 3.35, -6.0], [-1.8, 2.9, -9.5], 55, 3.5), K(W(21), [-0.6, 3.0, -5.0], [-1.5, 3.5, -9.5], 58, 4.6), K(W(23) + 0.22, [0.0, 2.3, -3.0], [-1.4, 5.0, -11.0], 64, 8),
  // 2: down to the dock; the hat; the splash
  KH(W(27), [0.6, 1.55, 1.2], ADM, 0.40, 58, 0), KH(W(29) + 0.1, [2.8, 1.55, 0.3], ADM, 0.41, 57, 0), KH(W(31) + 0.1, [2.3, 1.55, -0.5], ADM, 0.42, 57, -0.1), K(W(34), [1.5, 1.55, 0.7], [0.85, 0.95, -4.0], 60, 4.8), K(W(37) + 0.15, [0.2, 1.55, 0.5], [0.75, 0.72, -4.0], 60, 4.6),
  // 3: back up to his face, the ship and the sipping man behind him
  KH(W(38) + 0.16, [1.0, 1.55, -0.5], ADM, 0.44, 57, -0.1), KH(W(41), [2.9, 1.55, -0.9], ADM, 0.44, 58, -0.3), KH(E(43) - 0.08, [3.6, 1.55, -0.6], ADM, 0.44, 59, -0.35),
  // 4: over the meadow to the tank: a toy war on real water; the planes' strings; the steel box
  K(W(46) - 0.04, [-6.6, 2.5, 7.8], [-8.4, 0.9, 3.4], 58, 4.8), K(W(47) - 0.02, [-9.3, 1.4, 5.6], [-9.02, 0.92, 3.9], 56, 1.9), K(W(48) + 0.2, [-9.3, 1.4, 5.4], [-8.65, 0.95, 3.98], 54, 1.7), K(W(51), [-7.6, 1.4, 5.3], [-8.3, 0.95, 3.98], 53, 1.6), K(W(53) + 0.05, [-7.6, 1.6, 7.1], [-8.0, 1.05, 3.6], 58, 3.5), K(W(55) + 0.05, [-8.5, 1.6, 6.8], [-8.0, 1.05, 3.6], 58, 3.3), K(W(57) + 0.12, [-6.2, 1.6, 6.5], [-5.3, 0.85, 4.4], 54, 2.3), K(W(60), [-4.6, 1.6, 5.8], [-5.1, 0.78, 4.4], 53, 1.7),
  // 5: up to the inventor with the slab; down with it into the water; close along the ice; a race along the runway; up again as the planes rain down
  KH(W(62) + 0.25, [-5.9, 1.6, 7.0], [-6.9, 2.25], 0.36, 58, 0), KH(W(64) + 0.05, [-8.2, 1.6, 6.6], INVT, 0.34, 58, 0), K(W(67), [-8.6, 1.6, 6.0], [-7.9, 0.98, 3.7], 57, 2.5), K(W(70), [-9.5, 1.3, 5.1], [-8.4, 0.88, 3.8], 53, 1.6), K(W(71) + 0.05, [-9.75, 1.12, 4.2], [-8.4, 0.92, 3.76], 56, 1.0), K(W(73), [-7.75, 1.12, 4.15], [-6.75, 0.93, 3.75], 56, 1.0), K(W(75), [-6.7, 1.6, 5.4], [-7.5, 0.9, 3.75], 57, 1.9), K(W(77) + 0.1, [-8.6, 2.3, 6.2], [-7.95, 0.95, 3.7], 58, 2.9), K(W(78) + 0.12, [-6.6, 2.4, 6.4], [-7.85, 1.0, 3.6], 59, 3.2),
  // 6: to the chair, the glass, the straw
  KH(W(80) + 0.1, [0.4, 1.55, 6.9], [-0.1, 2.0], 0.42, 58, 0), KH(W(84), [-1.2, 1.55, 6.6], [CH[0] + 0.35, 2.0], 0.42, 58, 0), KH(W(87), [-3.0, 1.45, 5.5], SEATED, 0.41, 57, 0.05), KH(W(92) + 0.1, [-1.5, 1.45, 4.9], SEATED, 0.43, 56, 0.1), KH(W(95), [-0.6, 1.45, 4.8], SEATED, 0.43, 57, 0.1), KH(E(97) - 0.05, [-0.1, 1.45, 5.4], SEATED, 0.42, 58, 0.05),
  // 7: past the dock to the bench; the gun; the ice bursts
  K(W(99) + 0.2, [3.6, 1.45, 7.2], [4.2, 1.05, 1.5], 60, 5.8), K(W(102), [5.2, 1.45, 6.7], [4.3, 1.05, 1.5], 60, 5.3), K(W(105), [3.4, 1.45, 5.8], [3.85, 1.1, 1.6], 58, 4.2), K(W(108), [4.2, 1.45, 6.3], [4.25, 1.05, 1.4], 59, 4.8), K(W(110) + 0.12, [5.9, 1.45, 4.7], [4.95, 1.06, 1.25], 57, 3.6),
  // 8: right to the inventor and his mould: water, pulp, paper; the sides fall
  KH(W(113), [5.0, 1.5, 5.4], INVB, 0.38, 58, 0), KH(W(115) + 0.1, [7.0, 1.5, 4.8], INVB, 0.37, 58, 0), KH(W(119), [7.6, 1.5, 4.0], [6.2, 1.36, 0.25], 0.32, 57, 0), K(W(121) + 0.1, [6.7, 1.5, 3.4], [6.2, 1.12, 1.1], 58, 2.3), KH(W(125), [5.1, 1.5, 3.9], [6.1, 1.36, 0.25], 0.32, 58, 0), K(W(127) + 0.1, [4.9, 1.5, 5.2], [5.6, 1.02, 1.2], 59, 4),
  // 9: bang; the block; left with the bullet to the admiral's legs
  K(W(129) + 0.16, [5.0, 1.4, 6.3], [4.95, 1.05, 1.3], 60, 5), K(W(131) + 0.1, [6.6, 1.4, 3.8], [6.3, 1.04, 1.25], 57, 2.6), K(W(133) + 0.02, [5.0, 1.4, 5.0], [4.6, 1.0, 1.6], 60, 3.6), K(W(135) + 0.12, [-0.4, 1.4, 5.9], [-1.6, 0.95, 2.0], 59, 4), K(W(137), [-1.5, 1.2, 5.3], [-1.85, 0.98, 2.0], 58, 3.4), K(W(140), [-3.1, 1.2, 5.2], [-1.95, 1.0, 2.0], 58, 3.4), KH(W(143) + 0.12, [-1.5, 1.4, 4.8], SEATED, 0.40, 57, 0),
  // 10: left to the post: July, August; back to a red face
  K(W(145), [-2.7, 1.5, 4.3], [-3.35, 1.38, 2.2], 52, 2.1), K(W(146) + 0.1, [-4.1, 1.5, 3.9], [-3.36, 1.42, 2.2], 52, 1.8), K(W(147) + 0.2, [-3.2, 1.5, 4.2], [-3.3, 1.42, 2.2], 54, 1.9), KH(W(150) + 0.1, [-0.7, 1.5, 5.4], SEATED, 0.42, 57, 0), KH(W(152) + 0.2, [-1.6, 1.5, 4.4], SEATED, 0.43, 56, 0), KH(E(155) - 0.05, [-2.3, 1.6, 4.9], SEATED, 0.44, 57, 0),
  // 11: over the post and the water, along the ship, up to the skaters on its deck
  K(W(157) + 0.02, [-3.0, 2.8, 2.6], [-4.4, 1.7, -10.0], 60, 11), K(W(160), [-3.7, 3.3, -2.8], [-5.6, 2.3, -12.0], 60, 8.5), K(W(164), [-7.0, 3.5, -4.0], [-6.6, 2.55, -12.0], 60, 8), K(E(166) - 0.05, [-10.6, 3.4, -2.6], [-7.8, 2.1, -12.0], 61, 9.5),
  // 12: down to the parking lot: little heaps go, the big one stays
  K(W(170), [-16.6, 2.3, 7.0], [-18.2, 1.0, 0.0], 60, 7.5), K(W(174), [-19.6, 1.6, 8.2], [-18.7, 1.1, 0.0], 60, 8), K(W(176), [-18.9, 1.6, 7.6], [-18.2, 0.95, 0.3], 60, 7.2), K(W(178) + 0.05, [-16.3, 1.5, 6.2], [-17.6, 0.85, 1.0], 58, 5), K(W(181) + 0.1, [-19.6, 1.6, 6.6], [-19.3, 1.15, -0.6], 60, 7), K(E(184) - 0.05, [-17.8, 1.9, 7.4], [-18.8, 1.25, -0.6], 60, 7.8),
  // 13: up and right: the whole ship with its tape; down to the block with the fish, the crew, the shrug
  K(W(187), [-15.9, 4.4, 13.6], [-7.6, 0.8, -9.0], 64, 22), K(W(189), [-15.4, 4.6, 13.4], [-7.0, 1.0, -9.0], 64, 22), K(W(192), [-13.0, 4.2, 12.4], [-6.6, 1.0, -9.0], 64, 21), K(W(195) + 0.05, [-10.0, 1.6, 4.9], [-10.65, 0.95, 0.4], 57, 4.4), KH(W(198) + 0.05, [-12.0, 1.55, 6.6], [-12.5, 0.6], 0.41, 61, 0), KH(W(200), [-13.9, 1.55, 6.3], [-12.6, 0.6], 0.41, 61, 0), KH(E(202) - 0.05, [-12.2, 1.55, 6.9], [-12.45, 0.6], 0.42, 61, 0),
  // 14: right to the tank: steel on ice; down it goes; the silver plane on its string, then away with it
  KH(W(205) + 0.05, [-7.0, 1.75, 7.2], INVT, 0.34, 59, 0.1), K(W(208), [-6.5, 1.7, 6.6], [-7.7, 1.12, 3.0], 58, 3.7), K(W(210) + 0.05, [-8.4, 1.6, 6.3], [-7.8, 1.05, 3.2], 58, 3), K(W(214), [-9.4, 1.6, 6.2], [-8.0, 1.0, 3.5], 58, 3), K(W(217), [-8.5, 1.6, 6.9], [-8.1, 1.25, 3.1], 59, 3.7), K(W(219), [-7.4, 1.65, 7.0], [-7.95, 1.38, 3.0], 59, 4), K(W(220) + 0.1, [-5.2, 1.65, 7.1], [-6.2, 1.5, 2.6], 59, 4.6),
  // 15: with the plane to the chair; the glass; hold; over the water to the ice wall of frame 0
  K(W(222) + 0.12, [-1.6, 1.65, 7.2], [-2.3, 1.45, 1.8], 59, 5.4), KH(W(225), [0.0, 1.5, 6.3], SEATED, 0.38, 58, -0.35), KH(W(230) + 0.05, [-1.6, 1.42, 5.0], SEATED, 0.41, 56, -0.1), KH(W(234), [-2.7, 1.42, 4.8], SEATED, 0.42, 57, 0), KH(END + 0.05, [-1.7, 1.42, 4.8], SEATED, 0.42, 57, 0), KH(END + 0.42, [-1.45, 1.42, 4.8], SEATED, 0.42, 57, -0.05), K(END + 0.92, [-0.45, 1.5, 1.4], [-1.2, 1.6, -8.0], 60, 8), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.135;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void sm; void lerp;
