// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north), metres. Pure arithmetic: route_check.mjs runs it in node.
//   house and porch x -13..-8 | farmer | QUIET pile -3 | WOODPILE 0.4 | board | MACHINE 3.6 | stump house 7.6 | shruggers 11.6 | test row "50 ZAPS" 14.6..18.7 | test row "1 ZAP" 20.6..24.7
//   behind the piles, along z = -4.9: the mossy fallen cedar everybody ducks behind. North: a gap in the cedars, valley, mountains, the university on its hill.
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36;
export const FARM = [-7.6, -1.7], NEI = [-6.2, -1.35], STACK = [-3.75, -1.65], QUIET = [-2.9, -2.6], PILE = [0.4, -2.6], NCLOCK = [1.12, -1.55], PURSE = [-4.35, -1.35], BOARD = [2.2, -2.35], MACH = [3.7, -2.9], LEAD1 = [2.72, -1.7], ASSI1 = [1.45, -1.5];
export const FALLEN = -5.05, LEADT = [1.55, -5.9], ASSIT = [2.35, -5.85], FARMT = [-0.15, -5.85], NEIT = [0.68, -5.95], LEVER = [1.22, 1.02, -5.05];
export const LEAD7 = [2.35, -1.45], ASSI7 = [4.42, -2.2], TUCK = [-1.95, -1.6], ROD = [1.2, 0.92, -2.35], LEAD8 = [1.62, -1.55];
export const STUMP = [7.6, -2.3], SHRUG = [[11.0, -1.8], [11.65, -1.95], [12.3, -1.78]], ROW50 = { x: 14.6, z: -2.7 }, ROW1 = { x: 20.6, z: -2.7 }, STEP = 0.29, SIGN50 = [14.0, -2.1], SIGN1 = [20.0, -2.1];
export const NEI16 = [-0.32, -1.45], FARM16 = [0.62, -1.3], CAMPUS = [17, -78];
/** The moments of the film, all from the voice. */
export const EV = {
  far0: 0.34, bolt1: W(7) + 0.28, burn: W(15), fan: W(16) - 0.1, times2: W(20), far1: W(35) + 0.12, stack: W(57) + 0.16, xray: W(64) + 0.12, year0: W(68), year1: W(75) + 0.1, moth: W(80), hang: W(87) - 0.05,
  dome: W(110), rod: W(115), fling: W(120) - 0.1, hum: W(126), duck: W(128), leader: W(130) + 0.04, crack: E(130) - 0.02, rip: W(133), up: W(139), z2: W(145), z3: W(147), z50: E(149) + 0.12,
  fog0: E(149) + 0.2, fog1: W(153), peek: W(158), burst: W(171), one: W(188), fifty: W(197) + 0.1, ring: W(213) + 0.1, snooze: W(220), ring2: W(226), slide: W(231) - 0.05, grin: W(238), storm: END + 0.12,
};
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** The lens on a circle round what it looks at: `d` metres away, about 0.62 x `az` degrees to the right (+) of straight south, at height h. */
const KA = (T, head, d, az, frac = 0.42, fov = 57, dx = 0, h = 1.42) => { const c = head.length === 2 ? head : [head[0], head[2]], a = (az * 0.62 * Math.PI) / 180; return KH(T, [c[0] + d * Math.sin(a), h, c[1] + d * Math.cos(a)], head, frac, fov, dx, d); };
const F0 = { pos: [2.2, 1.42, 0.2], look: [3.5, 1.95, -2.9], fov: 58, f: 3.0 };
const DUO1 = mid(LEAD1, ASSI1, 0.52), DUO3 = [NEI[0], NEI[1]], TRK = [1.1, 1.18, -5.88], MU = [PILE[0], 0.72, -2.35], CAP = [-2.72, 0.6, -2.1];
export const ROUTE = [
  // 1: the machine spits; back and round through the storm; in on the two; along the bolt to the pile; the flame; the board
  { ...F0, T: 0 }, K(W(2) + 0.3, [-0.8, 1.62, 7.0], [1.6, 2.3, -4], 63, 6), K(W(4) + 0.05, [0.5, 1.62, 5.6], [1.5, 2.25, -4], 63, 6), KA(W(5) + 0.18, DUO1, 3.55, 14, 0.42, 58), KA(W(7) + 0.12, DUO1, 3.7, -8, 0.42, 58, 0.1), K(W(10), [-0.95, 1.36, 0.75], [0.5, 0.85, -2.6], 58, 3.7), K(W(12), [-0.35, 1.36, 0.95], [0.5, 0.85, -2.6], 57, 3.7), KA(W(15) + 0.05, [1.42, -1.5], 2.9, 16, 0.4, 57), K(W(20) - 0.02, [3.05, 1.36, 0.0], [2.2, 1.0, -2.35], 54, 2.5), K(W(23) + 0.1, [2.2, 1.36, 0.1], [2.2, 1.0, -2.35], 54, 2.4),
  // 2: west to the farmer, round him; up to the thunder; down for the old saying
  KA(W(28) + 0.12, FARM, 4.8, 24, 0.44, 58, 0.15), KA(W(31) + 0.1, FARM, 2.9, -4, 0.44, 58), K(W(35) + 0.16, [-8.0, 1.42, 4.0], [-7.2, 2.15, -5], 62, 5), KA(W(37) - 0.1, FARM, 3.1, -20, 0.42, 57), KA(W(40) + 0.2, FARM, 2.2, 8, 0.42, 57),
  // 3: right, to the neighbour; round to the snore
  KA(W(41) + 0.36, NEI, 3.4, 18, 0.42, 57), KA(W(45), NEI, 2.4, 8, 0.42, 57), KA(W(48), NEI, 3.3, 14, 0.42, 57), KA(W(52) - 0.02, NEI, 2.1, -8, 0.43, 56),
  // 4: the log goes on the pile
  KA(W(55), [-3.6, -1.75], 4.2, -12, 0.4, 58), KA(W(58), [-3.55, -1.75], 2.9, 10, 0.4, 58),
  // 5: down to one log and into it; back and round through a year; up to his purse
  K(W(62) + 0.1, [-1.75, 0.84, -0.4], [-2.6, 0.56, -2.3], 50, 2.1), K(W(65) + 0.1, [-2.35, 0.8, -0.8], [-2.62, 0.52, -2.25], 47, 1.5), K(W(67) + 0.05, [-2.75, 0.82, -0.6], [-2.62, 0.54, -2.25], 48, 1.7), K(W(70) + 0.1, [-3.9, 1.42, 3.4], [-2.95, 1.0, -2.6], 60, 5), K(W(74), [-2.0, 1.42, 3.0], [-2.8, 1.0, -2.6], 60, 5.4), KA(W(78) - 0.2, PURSE, 3.4, 24, 0.41, 57), KA(E(80) - 0.12, PURSE, 2.3, -6, 0.41, 57),
  // 6: east with him to the woodpile; round to the clock and his face
  KA(W(84) + 0.2, [1.0, -1.7], 4.4, -26, 0.42, 58), KA(W(87) + 0.1, [0.95, -1.7], 2.7, 4, 0.42, 58), KA(W(91), [1.0, -1.65], 3.2, 26, 0.42, 58), KA(W(96), [1.0, -1.65], 2.2, 2, 0.42, 58),
  // 7: straight up, the university over the trees; down to the old saying in the book; round to the machine as the dome goes on
  K(W(99) + 0.05, [-0.4, 6.9, 6.0], [6.0, 5.0, -24], 60, 25), K(W(101), [2.1, 7.4, 6.6], [7.0, 4.8, -24], 60, 25), KA(W(103) + 0.25, LEAD7, 3.4, -22, 0.41, 57), KA(W(105) + 0.05, LEAD7, 2.5, 6, 0.41, 57), K(W(108), [5.0, 1.42, 2.4], [4.0, 1.5, -2.7], 61, 4.4), K(W(110) + 0.2, [4.0, 1.42, 1.5], [4.0, 1.55, -2.7], 61, 4.2),
  // 8: west to the rod in the log; on to the blanket
  KA(W(114) - 0.06, [1.42, -1.72], 3.8, 12, 0.4, 58), KA(W(115) + 0.12, [1.42, -1.72], 2.6, 2, 0.4, 58), KA(W(119), mid(TUCK, QUIET, 0.4), 4.3, 20, 0.41, 60), KA(W(122), mid(TUCK, QUIET, 0.4), 2.9, -8, 0.41, 60),
  // 9: along the pile to the humming coils; back until everybody is in the picture; in along the wood
  K(W(125) + 0.32, [1.7, 1.42, -0.2], [3.7, 1.3, -2.9], 57, 3.1), K(W(126) + 0.25, [3.3, 1.42, -0.1], [3.7, 1.36, -2.9], 57, 2.8), K(W(128) + 0.08, [0.4, 1.72, 1.6], [1.12, 1.12, -5.4], 60, 5.5), K(E(130) + 0.12, [1.1, 1.72, 0.2], [1.12, 1.12, -5.4], 60, 5.5), K(W(131) + 0.25, [1.7, 0.95, 0.1], [0.5, 0.66, -2.5], 54, 2.8), K(W(134), [0.5, 0.88, -0.35], [0.45, 0.56, -2.4], 51, 2.1), K(E(136), [-0.8, 0.88, -0.45], [0.4, 0.56, -2.4], 51, 2.2),
  // 10: up over the wood: five heads
  KH(W(139) + 0.1, [0.4, 1.5, -0.1], TRK, 0.44, 58), KH(E(142), [1.7, 1.5, -0.35], TRK, 0.44, 58),
  // 11: in on her hand at the switch; out for two big ones; round to the counter
  KH(W(144), [2.35, 1.5, -2.3], [1.45, 1.2, -5.8], 0.42, 56), K(W(147) + 0.05, [-0.2, 1.72, 3.0], [1.2, 1.2, -4.5], 61, 5.5), K(W(149), [2.3, 1.42, -0.25], [3.62, 1.1, -2.7], 55, 2.9), K(E(149) + 0.2, [3.2, 1.42, 0.1], [3.62, 1.15, -2.7], 57, 3.1),
  // 12: through the steam that becomes fog; down to the blanket's edge
  K(W(151) + 0.1, [0.7, 3.5, 5.6], [-1.0, 1.5, -5], 62, 7), K(W(153), [-3.6, 1.7, 2.0], [-2.6, 0.9, -4], 60, 5), KH(W(156), [-3.1, 0.86, -0.4], CAP, 0.46, 50), KH(W(159), [-2.9, 0.82, -0.6], CAP, 0.46, 48), KH(E(163) - 0.05, [-2.45, 0.82, -0.45], CAP, 0.46, 48),
  // 13: east: everything bursts; round it, and back until all of them are in it
  KH(W(168), [-0.9, 0.9, 0.0], MU, 0.46, 55), KH(W(171) + 0.05, [0.1, 0.9, -0.3], MU, 0.46, 53), KH(W(174), [1.5, 1.1, 0.4], MU, 0.46, 57), K(W(177), [0.9, 1.6, 4.4], [0.42, 1.1, -2.8], 60, 5.4), K(E(179), [-0.3, 1.6, 2.2], [0.42, 1.1, -2.8], 60, 5.6),
  // 14: over the cedars' feet to the far row; back west along it; on along the second one
  K(W(182), [10.0, 5.4, 7.5], [17.5, 1.4, -5], 62, 12), K(W(184), [19.5, 4.0, 5.4], [22.2, 1.0, -4], 60, 9), K(W(187), [24.4, 1.5, 1.0], [23.0, 0.86, -2.7], 58, 4.1), K(W(189), [22.6, 1.46, 1.1], [22.5, 0.84, -2.7], 58, 3.9), K(W(193), [21.0, 1.46, 1.1], [21.7, 0.88, -2.7], 59, 4.0), K(W(195), [21.2, 1.46, 1.5], [21.4, 0.9, -2.7], 59, 4.2), K(W(197) + 0.05, [18.7, 1.46, 1.0], [17.6, 0.84, -2.7], 58, 3.9), K(W(199), [16.8, 1.45, 1.15], [16.7, 0.86, -2.7], 58, 3.9), K(E(201), [15.0, 1.45, 1.4], [15.8, 0.92, -2.7], 59, 4.3),
  // 15: three shrugs in a row; the stump house
  KA(W(203) + 0.2, SHRUG[1], 5.4, 18, 0.42, 60), KA(W(206), SHRUG[1], 3.75, -14, 0.42, 60), K(W(210), [9.0, 1.42, 1.2], [7.62, 1.12, -2.3], 58, 3.7), K(W(213), [7.4, 1.42, 0.4], [7.6, 1.12, -2.3], 58, 3.3), K(W(217), [7.0, 1.42, 1.6], [7.6, 1.05, -2.3], 57, 3.1), K(E(221), [7.7, 1.42, 0.3], [7.6, 1.02, -2.3], 57, 2.8),
  // 16: back to the woodpile; he digs; out as it slides; to the old man; up to the machine of frame 0
  KA(W(225), [-0.1, -1.6], 3.8, -20, 0.42, 58), KA(W(228), [-0.1, -1.6], 2.7, 12, 0.42, 58), KA(W(231) + 0.1, [0.12, -1.6], 4.4, 26, 0.42, 59), KA(W(236), mid(FARM16, NEI16, 0.45), 2.9, -6, 0.42, 58), KA(W(239), mid(FARM16, NEI16, 0.42), 2.8, 8, 0.42, 58), KA(END + 0.45, mid(FARM16, NEI16, 0.42), 2.7, 4, 0.42, 58), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.15;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void sm; void DUO3;
