// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north), metres. Pure arithmetic: route_check.mjs runs it in node.
//   house and porch x -13..-8 | farmer | QUIET pile -3 | WOODPILE 0.4 | board | MACHINE 3.6 | stump house 7.6 | shruggers 11.6 | test row "50 ZAPS" 14.6..18.7 | test row "1 ZAP" 20.6..24.7
//   behind the piles, along z = -4.9: the mossy fallen cedar everybody ducks behind. North: a gap in the cedars, valley, mountains, the university on its hill.
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36; const STEP0 = 0.222;
export const FARM = [-7.6, -1.7], NEI = [-6.2, -1.35], STACK = [-4.2, -1.95], QUIET = [-2.9, -2.6], PILE = [0.4, -2.6], NCLOCK = [0.34, -1.72], STUB = [0.86, 1.06, -2.02], PURSE = [-4.35, -1.35], BOARD = [-1.27, -2.2], MACH = [2.8, -2.9], LEAD1 = [3.62, -1.75], ASSI1 = [4.24, -1.62], ASSIF = [1.98, -2.1];
export const FALLEN = -4.15, LEADT = [1.46, -4.95], ASSIT = [2.12, -4.9], FARMT = [0.2, -4.92], NEIT = [0.84, -4.98];
export const LEAD7 = [-0.35, -1.35], FARM7 = [-1.12, -1.6], ASSI7 = [3.88, -3.2], WALK8 = [0.8, -1.7], TUCK = [-1.95, -1.6], ROD = [1.55, 0.93, -2.64], LEAD8 = [2.02, -2.4];
export const STUMP = [8.0, -2.3], SHRUG = [[12.0, -1.8], [12.85, -1.95], [13.7, -1.78]], ROW50 = { x: 16.6, z: -2.7 }, ROW1 = { x: 23.0, z: -2.7 }, STEP = 0.222, MIDROW = STEP0 * 7, SIGNY = 1.98;
export const NEI16 = [-0.52, -1.2], FARM16 = [0.82, -1.05], CAMPUS = [17, -78];
/** The moments of the film, all from the voice. */
export const EV = {
  far0: 0.34, bolt1: W(7) + 0.32, burn: W(15), fan: W(16) - 0.1, times2: W(20), far1: W(35) + 0.12, stack: W(57) + 0.16, xray: W(64) + 0.12, year0: W(68), year1: W(75) + 0.1, moth: W(80), hang: W(87) - 0.05,
  popB: W(52) + 0.12, ring2: W(226) + 0.02, dome: W(110), rod: W(115), fling: W(120) - 0.1, hum: W(126), duck: W(128), leader: W(130) + 0.04, crack: E(130) - 0.02, rip: W(133), up: W(139), z2: E(145) - 0.02, z3: E(147) - 0.02, z50: E(149) + 0.12,
  fog0: E(149) + 0.2, fog1: W(153), peek: W(158), burst: W(170) + 0.12, one: W(188), fifty: W(197) + 0.1, ring: W(213) + 0.1, snooze: W(220), slide: W(231) - 0.05, grin: W(238), storm: END + 0.12,
};
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** The lens on a circle round what it looks at: `d` metres away, about 0.62 x `az` degrees to the right (+) of straight south, at height h. */
const KA = (T, head, d, az, frac = 0.42, fov = 57, dx = 0, h = 1.42) => { const c = head.length === 2 ? head : [head[0], head[2]], a = (az * 0.62 * Math.PI) / 180; return KH(T, [c[0] + d * Math.sin(a), h, c[1] + d * Math.cos(a)], head, frac, fov, dx, d); };
const F0 = { pos: [3.75, 1.5, 2.3], look: [3.52, 1.5, -2.9], fov: 58, f: 4.0 };
const DUO1 = mid(LEAD1, ASSI1, 0.5), DUO3 = [NEI[0], NEI[1]], TRK = [1.05, 1.22, -4.95], MU = [PILE[0], 0.72, -2.35], CAP = [-2.72, 0.46, -1.97];
export const ROUTE = [
  // 1: the machine spits; back and round through the storm; in on the two; along the bolt to the pile; the flame; the board
  { ...F0, T: 0 }, K(0.42, [3.0, 1.56, 5.2], [3.0, 1.75, -3.2], 61, 6), K(W(2) + 0.42, [-0.6, 1.62, 7.4], [1.7, 2.3, -4], 63, 7), K(W(4) + 0.05, [0.9, 1.62, 5.6], [1.9, 2.2, -4], 63, 6), KA(W(5) + 0.2, DUO1, 3.6, 14, 0.42, 58), KA(W(6) + 0.12, DUO1, 3.35, -6, 0.42, 58, 0), K(W(7) + 0.22, [1.95, 1.5, 1.75], [2.02, 1.42, -2.8], 60, 4.6), K(W(8) + 0.05, [1.75, 1.46, 1.55], [1.9, 1.38, -2.8], 60, 4.4), K(W(12), [0.5, 1.4, 0.8], [0.75, 0.95, -2.5], 58, 3.4), KA(W(15) + 0.02, [1.62, -2.2], 2.75, 10, 0.4, 57), KA(W(17), [1.6, -2.2], 2.7, -4, 0.4, 57), K(W(20) + 0.08, [-0.6, 1.4, 0.55], [-1.27, 1.0, -2.2], 54, 2.8), K(W(23) + 0.12, [-1.35, 1.4, 0.25], [-1.27, 1.0, -2.2], 54, 2.45),
  // 2: west to the farmer, round him; up to the thunder; down for the old saying
  KA(W(28) + 0.12, FARM, 4.8, 24, 0.44, 58, 0.15), KA(W(31) + 0.1, FARM, 2.9, -4, 0.44, 58), K(W(35) + 0.16, [-8.7, 1.42, 4.2], [-6.2, 1.85, -5], 62, 6), KA(W(37) - 0.1, FARM, 3.1, -20, 0.42, 57), KA(W(40) + 0.2, FARM, 2.2, 8, 0.42, 57),
  // 3: right, to the neighbour; round to the snore
  KA(W(41) + 0.36, NEI, 3.4, 18, 0.42, 57), KA(W(45), NEI, 2.4, 8, 0.42, 57), KA(W(48), NEI, 3.3, 14, 0.42, 57), KA(W(52) - 0.02, NEI, 2.1, -8, 0.43, 56),
  // 4: the log goes on the pile
  KA(W(55), [-3.9, -1.95], 4.2, -12, 0.4, 58), KA(W(58), [-4.0, -1.95], 3.0, 6, 0.4, 58), KA(E(59) - 0.05, [-3.95, -1.95], 2.75, 12, 0.4, 58),
  // 5: down to one log and into it; back and round through a year; up to his purse
  K(W(62) + 0.2, [-1.9, 1.40, -0.75], [-2.6, 0.62, -2.25], 50, 2.0), K(W(65) + 0.06, [-2.42, 1.38, -1.12], [-2.62, 0.60, -2.22], 48, 1.36), K(W(67) + 0.1, [-2.74, 1.40, -1.16], [-2.62, 0.60, -2.22], 48, 1.36), K(W(70) + 0.1, [-3.9, 1.42, 4.4], [-2.95, 1.0, -2.6], 60, 5), K(W(74), [-2.0, 1.42, 3.8], [-2.8, 1.0, -2.6], 60, 5.4), KA(W(78) - 0.2, PURSE, 3.4, 24, 0.41, 57), KA(E(80) - 0.12, PURSE, 2.3, -6, 0.41, 57),
  // 6: east with him to the woodpile; round to the clock and his face
  KA(W(84) + 0.2, [0.62, -1.75], 4.4, -26, 0.42, 58), KA(W(87) + 0.1, [0.62, -1.75], 2.7, 4, 0.42, 58), KA(W(91), [0.6, -1.75], 3.2, 26, 0.42, 58), KA(W(96), [0.6, -1.75], 2.2, 2, 0.42, 58),
  // 7: straight up, the university over the trees; down to the old saying in the book; round to the machine as the dome goes on
  K(W(99) + 0.05, [-0.4, 7.6, 6.8], [5.2, 8.6, -24], 50, 25), K(W(101), [2.3, 8.2, 8.0], [6.4, 8.8, -24], 44, 25), KA(W(103) + 0.2, LEAD7, 3.9, -14, 0.48, 58), KA(W(104) + 0.2, LEAD7, 3.3, 4, 0.5, 58), K(W(108), [4.3, 1.42, 2.6], [3.25, 1.5, -2.7], 61, 4.8), K(W(110) + 0.2, [3.3, 1.42, 1.7], [3.2, 1.55, -2.7], 61, 4.2),
  // 8: west to the rod in the log; on to the blanket
  KA(W(114) - 0.12, [1.88, -2.45], 3.8, 8, 0.4, 58), KA(W(115) + 0.12, [1.88, -2.45], 2.6, 2, 0.4, 58), KA(W(119), mid(TUCK, QUIET, 0.4), 4.3, 20, 0.41, 60), KA(W(122), mid(TUCK, QUIET, 0.4), 3.0, -4, 0.41, 60), KA(E(123) - 0.02, mid(TUCK, QUIET, 0.4), 2.7, 6, 0.41, 60),
  // 9: along the pile to the humming coils; back until bolt, wood and all four are in it; in along the wood
  K(W(125) + 0.28, [1.5, 1.42, 0.0], [2.75, 1.2, -2.9], 57, 3.1), K(W(126) + 0.3, [2.35, 1.42, -0.15], [2.78, 1.16, -2.9], 57, 2.8), K(W(128) + 0.12, [0.9, 1.6, 2.7], [1.62, 1.42, -3.2], 62, 5.6), K(E(130) + 0.3, [1.7, 1.6, 1.7], [1.92, 1.42, -3.2], 62, 5.0), K(E(131) + 0.02, [2.0, 1.6, 1.6], [2.02, 1.4, -3.2], 62, 4.9), K(W(133) + 0.15, [1.35, 1.1, 0.15], [0.62, 0.72, -2.5], 54, 2.8), K(W(135), [-0.1, 0.9, -0.4], [0.42, 0.58, -2.4], 51, 2.2), K(E(136) + 0.05, [-0.5, 0.95, -0.35], [0.4, 0.62, -2.4], 52, 2.3),
  // 10: up over the wood: four heads
  KH(W(139) + 0.1, [0.4, 1.5, 0.2], TRK, 0.44, 58), KH(E(142) - 0.06, [1.1, 1.5, -0.2], TRK, 0.44, 58),
  // 11: in on her thumbs at the switch; out for two big ones; in on the counter and the last bolt
  KH(W(143) + 0.12, [1.5, 1.5, -2.35], [1.3, 1.34, -4.95], 0.4, 55), K(E(145) - 0.04, [0.9, 1.6, 1.8], [1.75, 1.42, -3.0], 62, 4.7), K(W(147) + 0.1, [1.9, 1.6, 2.7], [1.85, 1.4, -3.0], 62, 5.6), K(W(149), [2.4, 1.5, 1.0], [2.1, 1.38, -2.9], 61, 3.9), K(E(149) + 0.24, [2.1, 1.5, 1.5], [2.0, 1.4, -2.9], 61, 4.4),
  // 12: through the steam that becomes fog; down to the blanket's edge
  K(W(151) + 0.1, [1.2, 4.8, 9.2], [-0.8, 1.5, -5], 62, 7), K(W(153), [-3.6, 1.7, 2.0], [-2.6, 0.9, -4], 60, 5), KH(W(156), [-3.1, 0.86, -0.4], CAP, 0.43, 50), KH(W(159), [-2.9, 0.82, -0.6], CAP, 0.43, 48), KH(E(163) - 0.05, [-2.45, 0.82, -0.45], CAP, 0.43, 48),
  // 13: east: everything bursts; round it, and back until all of them are in it
  KH(W(168), [-0.9, 0.9, 0.0], MU, 0.46, 55), KH(W(171) + 0.05, [0.1, 0.9, -0.3], MU, 0.46, 53), KH(W(174), [1.5, 1.1, 0.4], MU, 0.46, 57), KH(W(177) - 0.28, [0.2, 1.0, 0.0], MU, 0.46, 57), K(W(178) + 0.2, [0.8, 1.6, 6.2], [0.6, 1.1, -2.8], 60, 5.4), K(E(179) + 0.05, [0.4, 1.7, 5.0], [0.8, 1.2, -2.8], 60, 5.6),
  // 14: up over the clearing to the far row, all of it with its sign; along to the second one, all of it
  K(W(182), [11.0, 6.6, 10.4], [19.0, 1.6, -5], 62, 12), K(W(184), [21.8, 4.0, 6.4], [24.2, 1.2, -4], 62, 9), K(W(187) - 0.02, [25.6, 1.62, 2.5], [24.6, 1.2, -2.7], 63, 5.1), K(W(189), [24.6, 1.62, 2.0], [24.56, 1.2, -2.7], 63, 4.7), K(W(193), [23.7, 1.62, 2.3], [24.52, 1.2, -2.7], 63, 5.0), K(W(195) + 0.1, [24.0, 1.62, 2.7], [24.45, 1.2, -2.7], 63, 5.2), K(W(197) + 0.1, [19.5, 1.62, 2.5], [18.24, 1.2, -2.7], 63, 5.1), K(W(199), [18.3, 1.62, 2.05], [18.16, 1.2, -2.7], 63, 4.7), K(E(201) + 0.02, [17.3, 1.62, 2.5], [18.1, 1.2, -2.7], 63, 5.0),
  // 15: three shrugs in a row; the stump house
  KA(W(203) + 0.2, SHRUG[1], 5.6, 12, 0.42, 60), KA(W(206), SHRUG[1], 4.4, -8, 0.42, 60), K(W(210), [9.4, 1.42, 1.2], [8.02, 1.12, -2.3], 58, 3.7), K(W(213), [7.8, 1.42, 0.8], [8.0, 1.06, -2.3], 58, 3.2), K(W(217), [7.4, 1.42, 1.7], [8.0, 1.0, -2.3], 58, 4.0), K(W(219) + 0.1, [8.0, 1.42, 0.62], [8.0, 1.04, -2.3], 58, 2.9), K(E(221), [8.15, 1.42, 0.5], [8.0, 1.04, -2.3], 58, 2.8),
  // 16: back to the woodpile; he digs; out as it slides; to the old man; up to the machine of frame 0
  KA(W(225), [0.02, -1.25], 4.0, -20, 0.42, 58), KA(W(228), [0.02, -1.25], 3.35, 12, 0.42, 58), KA(W(231) + 0.1, [0.08, -1.25], 4.6, 26, 0.42, 59), KA(W(236), mid(FARM16, NEI16, 0.5), 3.7, -6, 0.42, 58), KA(W(239), mid(FARM16, NEI16, 0.47), 3.35, 6, 0.42, 58), KA(END + 0.45, mid(FARM16, NEI16, 0.47), 3.25, 2, 0.42, 58), { ...F0, T: LEN },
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
