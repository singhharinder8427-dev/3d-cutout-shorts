// Every place, every path and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north, out to sea), y = 0 the sea. Metres. Pure arithmetic: route_check.mjs runs it in node.
//   the open sea  x -20..-6, z -26 | the yard and slip x -5..5, z -6..4 | the quay x 5.5..9 with market (south end) and inn (z -15) | behind the inn the river with the fleet x 16..110
import { clamp01, E, END, LEN, lerp, sm, W, track } from './time.js';
import { curve } from './curve.js';
import { beam, deckY, DIVE, HOLES, keelY, sideZ } from './hull.js';
export const HEAD = 1.36, YARD = 1.0, QUAY = 1.2;
export const SLIP = [0, 2.74, -4], QX = 5.5, STALL = [6.98, -2.6], INN = { x: 9.3, z: -15, sill: 2.02, top: 3.32, w: 1.5 }, SEAZ = -26, HX = -9, RX = -16.4;
/** Ground: the yard, the shingle down to the sea, the quay on the east, the river behind the town. */
export const landY = (x, z) => { const shore = z > -4.9 ? 1 : lerp(1, -1.1, sm(-4.9, -8.0, z)), deep = lerp(0, -2.4, sm(-7.5, -14, z)), y = shore + deep; if (x > QX && z > -24 && x < 17) return QUAY; if (x >= 17) return lerp(QUAY, -3, sm(17, 17.2, x)); return lerp(y, QUAY, z > -4.5 ? sm(4.6, 5.5, x) : 0); };
export const EV = { go: W(79) + 0.18, splash: W(84) - 0.06, cut1: [W(97) + 0.3, W(98) + 0.02], cut0: [W(112) + 0.34, W(113) + 0.10], cut2: [W(113) + 0.14, W(116) + 0.08], cut3: [E(131) + 0.02, W(133) + 0.2], gull: W(154), plop: W(159) + 0.12, out: W(177) - 0.2, open: W(179) + 0.42, slap: W(223) + 0.1, sold: W(226), cork1: W(234) + 0.12, cork2: W(236) + 0.05, take: W(241) + 0.1, leap: W(54) + 0.32, dive: W(129) + 0.14, in: W(169) + 0.12 };
/** The cutting plane (world z; everything nearer to the lens than this is sliced away). 99 = nothing is cut. */
const P1 = track([[EV.cut1[0], 0], [EV.cut1[1], 1], [EV.cut0[0], 1], [EV.cut0[1], 0]]), P2 = track([[EV.cut2[0], 0], [EV.cut2[1], 1], [EV.cut3[0], 1], [EV.cut3[1], 0]]);
/** Both boats in film time: [x, y, z, sail (0 furled .. 1 full), roll]. */
const slide = (T) => { const u = clamp01((T - EV.go) / (EV.splash - EV.go)); return u * u * (1.6 - 0.6 * u); };
export const heroAt = (T) => { if (T < EV.go) return [SLIP[0], SLIP[1], SLIP[2], 0, 0]; if (T > W(196)) return T > W(220) + 0.1 ? [SLIP[0], SLIP[1], SLIP[2], 0, 0] : [HX, 0, SEAZ, 0, 0];
  const u = slide(T), t = T - EV.splash, z = lerp(-4, -9.8, u) - 6.2 * sm(EV.splash - 0.1, W(97), T), swing = t > 0 ? Math.exp(-t * 1.5) : 0; let y = lerp(SLIP[1], 0, u ** 1.25) - 0.34 * swing * Math.sin(t * 5.2), x = 0, zz = z; const s = sm(W(112) + 0.05, W(116) + 0.1, T); x = lerp(0, HX, s); zz = lerp(z, SEAZ, s); const calm = sm(W(134), W(137), T); y += t > 0 ? (0.045 * Math.sin(T * 1.5) + 0.02 * Math.sin(T * 2.3)) * (1 - 0.75 * calm) : 0;
  return [x, y, zz, sm(W(111), W(113), T) * (1 - 0.9 * sm(W(134), W(136), T)), (t > 0 ? 0.13 * swing * Math.sin(t * 5.2 + 0.6) + 0.018 * Math.sin(T * 1.3) * (1 - 0.7 * calm) : -0.0)]; };
export const rivalAt = (T) => { const calm = sm(W(134), W(137), T); return T < W(92) || T > W(196) ? [11, 0, -60, 0, 0] : [RX, (0.045 * Math.sin(T * 1.4 + 1) + 0.02 * Math.sin(T * 2.1)) * (1 - 0.75 * calm), SEAZ, 1 - 0.9 * sm(W(134), W(136), T), 0.018 * Math.sin(T * 1.2 + 2) * (1 - 0.7 * calm)]; };
export const cutAt = (T) => { const a = P1(T), b = P2(T); if (a > 0.0005) { const z = heroAt(T)[2]; return z + 0.03 + 9.2 * (1 - a); } if (b > 0.0005) return SEAZ + 0.03 + (T < W(120) ? 17.5 : 8.6) * (1 - b); return 99; };

// people who matter to the camera: [x, z] on the ground
export const FISH1 = [0.37, -2.2], FISH1B = [0.56, -2.2], BOY1 = [-0.5, -2.32], RIV1 = [3.35, -1.75], FISH2 = [1.76, -1.05], RIV2 = [2.66, -1.0], CROWD = [6.35, -11.4], BUYER = [6.8, -3.3], FISH3 = [5.66, -2.95], FISH4 = [4.82, -1.24], RIV4 = [4.14, -1.55];
export const SHOAL = [-3.2, -19.6], TUB = [1.12, -1.5];
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 57, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD + landY(...head), head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
/** Landings that ride with the hero boat: lens and aim in boat space. */
const HL = (T, p, l, fov, f) => { const b = heroAt(T); return K(T, p.map((v, i) => v + b[i]), l.map((v, i) => v + b[i]), fov, f); };
const dk = deckY(0) + HEAD, wz = SEAZ + sideZ(...DIVE), hd = (x, z) => [x, dk, z];
export const F0 = { pos: [1.78, 2.26, -1.62], look: [0.24, 2.22, -2.72], fov: 63, f: 1.7 };
export const ROUTE = [
  // 1: the drill bites; his face; the whole boat, full of holes; and a cod in a tub that splashes him
  { ...F0, T: 0 }, K(W(1) + 0.32, [1.56, 2.36, -0.55], [0.20, 2.28, -2.3], 60, 2.1), K(W(3) + 0.1, [1.46, 2.38, -0.7], [0.24, 2.2, -2.7], 58, 2.3), K(W(9) - 0.02, [-0.7, 2.46, 4.7], [-0.05, 2.75, -4], 63, 8), K(W(12), [0.0, 2.44, 4.5], [0.1, 2.7, -4], 63, 8), K(W(16), [1.01, 2.42, 1.15], [0.68, 1.95, -1.9], 58, 3), K(W(19) + 0.05, [0.98, 2.42, 0.6], [0.66, 1.88, -1.9], 57, 2.5), K(E(21) - 0.02, [0.81, 2.42, 0.5], [0.62, 1.88, -1.9], 57, 2.4),
  // 2: along the hull to the boy and his two fingers
  KH(W(23) + 0.1, [-0.15, 2.42, 1.0], BOY1, 0.42, 58, 0), KH(W(25) + 0.12, [-0.38, 2.4, 0.84], BOY1, 0.41, 57, 0), K(W(28), [-0.62, 2.36, -0.64], [-0.48, 2.0, -2.6], 58, 1.9), K(E(31) + 0.02, [-0.55, 2.36, -0.4], [-0.44, 2.0, -2.5], 58, 2.1),
  // 3: right, to the man who laughs
  KH(W(33) + 0.1, [1.9, 2.4, 1.2], RIV1, 0.42, 58, 0.05), KH(W(35), [2.55, 2.4, 0.75], RIV1, 0.42, 57, 0), KH(W(38) + 0.12, [2.7, 2.4, 0.8], RIV1, 0.43, 57, 0), KH(W(39) + 0.16, [3.1, 2.4, -0.1], RIV1, 0.43, 57, 0), KH(W(40) + 0.2, [3.4, 2.4, 0.35], RIV1, 0.43, 57, 0), KH(E(43), [3.1, 2.4, 0.7], RIV1, 0.43, 57, 0),
  // 4: left, one more hole
  K(W(46), [2.76, 2.4, -0.3], [0.96, 2.24, -2.5], 59, 2.6), K(W(48) + 0.05, [2.36, 2.4, -0.7], [0.48, 2.2, -2.65], 57, 2.2), K(E(49) + 0.05, [2.41, 2.4, -0.55], [0.48, 2.22, -2.6], 57, 2.3),
  // 5: out over the water to the fish, and all the way back to the buyer
  K(W(50) + 0.07, [4.45, 3.3, -2.5], [1.2, 1.9, -10], 60, 7), K(W(52) + 0.02, [4.6, 2.85, -5.4], [-1.0, 1.4, -14], 62, 9), K(W(54), [-1.4, 2.65, -14.4], [-3.0, 0.4, -19.8], 60, 5), K(W(55) + 0.36, [-2.5, 2.6, -15.7], [-3.2, 0.4, -19.8], 59, 4), K(W(58), [0.4, 2.6, -11.6], [6.2, 2.2, -4.0], 62, 9), K(W(61), [5.3, 2.58, -7.2], [6.75, 2.1, -3.2], 59, 4.2), KH(W(62), [5.75, 2.58, -6.9], BUYER, 0.42, 57, 0), KH(W(63) + 0.12, [6.2, 2.58, -5.6], BUYER, 0.42, 57, 0), KH(E(65), [6.4, 2.58, -5.5], BUYER, 0.42, 57, 0),
  // 6: over the yard: two corks
  K(W(68) + 0.05, [2.7, 2.46, 2.9], [2.25, 2.2, -1], 58, 3.8), K(W(71) + 0.05, [2.35, 2.44, 2.35], [2.21, 2.15, -1], 57, 3.3), K(E(73) + 0.02, [2.15, 2.42, 1.5], [2.21, 2.16, -1], 57, 2.5), KH(W(75) + 0.12, [2.45, 2.42, 1.15], RIV2, 0.43, 57, 0), KH(W(78), [2.55, 2.44, 1.1], RIV2, 0.43, 57, 0.03), KH(W(79) + 0.12, [2.65, 2.44, 0.6], RIV2, 0.43, 57, 0.04), KH(E(79) - 0.02, [2.65, 2.45, 0.66], RIV2, 0.43, 57, 0.04),
  // 7: launch: down she goes; into the hatch; the whole quay
  K(EV.go + 0.52, [1.0, 3.0, 1.2], [0.1, 2.5, -6], 62, 7), K(EV.splash + 0.04, [0.3, 3.1, -3.2], [0, 0.9, -9.8], 62, 7), HL(W(85) + 0.22, [0.15, 3.2, 1.95], [0, 1.66, 0], 65, 2.7), HL(W(87) + 0.04, [0.3, 3.2, 1.8], [0.02, 1.66, -0.1], 65, 2.7), KH(W(90), [2.0, 2.9, -9.2], CROWD, 0.43, 60, 0), KH(W(91) + 0.1, [3.2, 2.72, -9.9], CROWD, 0.43, 58, 0), KH(E(91) + 0.2, [3.35, 2.72, -10.4], CROWD, 0.43, 58, 0),
  // 8: back into the hatch: it stops
  HL(W(94) - 0.04, [0.3, 3.2, 2.15], [0, 1.66, 0], 65, 2.9), HL(W(95) + 0.04, [0.25, 3.2, 2.1], [0, 1.66, 0], 65, 2.9), HL(W(96) + 0.2, [0.1, 3.16, 1.7], [0, 1.6, -0.15], 63, 2.6),
  // 9: back, and the world is cut open: two walls, the wet middle, the two dry ends
  K(W(98) - 0.1, [0.0, 0.8, -9.4], [0, 0.35, -16], 60, 6.6), K(W(100), [-0.4, 0.72, -10.4], [-0.5, 0.3, -16], 58, 5.6), K(W(102), [0.45, 0.7, -10.7], [0.35, 0.25, -16], 57, 5.3), K(W(103), [0.45, 0.7, -10.6], [0.35, 0.22, -16], 57, 5.4), K(W(104) + 0.2, [0.1, 0.68, -11.7], [0, 0.1, -16], 57, 4.3), K(W(105) + 0.15, [0.0, 0.7, -11.5], [0, 0.1, -16], 57, 4.4), K(W(109) - 0.05, [0.15, 0.78, -7.9], [0.22, 0.62, -16], 58, 7.9), K(E(112) - 0.12, [-0.1, 0.8, -8.15], [0.12, 0.66, -16], 58, 7.6),
  // 10: under sail beside her, out to the other boat: dry hold, wet hold
  HL(W(113) + 0.02, [-0.5, 1.2, 8.4], [0.0, 1.5, 0], 60, 8), HL(W(114) + 0.16, [-0.7, 1.7, 8.6], [-0.4, 1.9, 0], 62, 8), K(W(116) + 0.08, [-15.0, 1.66, -19.0], [-16.0, 1.35, -26], 60, 6.8), K(W(118), [-16.1, 1.5, -19.7], [-16.15, 1.15, -26], 60, 6.2), K(W(122) + 0.1, [-16.2, 1.4, -20.8], [-16.3, 0.75, -26], 58, 5.1), K(E(123) - 0.02, [-15.9, 1.36, -20.7], [-16.1, 0.78, -26], 58, 5.1), K(W(126) - 0.04, [-9.2, 1.3, -18.9], [-8.75, 1.05, -26], 60, 6.9), K(W(127) + 0.05, [-8.9, 1.3, -19.0], [-8.75, 0.95, -26], 60, 6.8), K(W(129) - 0.05, [-8.8, 1.2, -20.7], [-8.8, 0.66, -26], 58, 5.3), K(E(131), [-8.8, 1.1, -20.9], [-8.9, 0.42, -26], 58, 5.1),
  // 11: the wind dies; two still boats; three strokes of chalk
  K(W(134), [-10.6, 2.6, -18.4], [-10.6, 3.6, -26], 62, 7.6), K(W(135) + 0.12, [-11.6, 2.7, -17.4], [-11.6, 3.4, -26], 62, 8.6), K(W(138), [-13.2, 2.72, -16.4], [-12.8, 2.0, -26], 62, 9.6), K(W(140) + 0.06, [-14.5, 2.74, -20.8], hd(-14.7, -25.7), 59, 5), K(W(142) + 0.02, [-14.1, 2.74, -21.2], hd(-14.65, -25.7), 58, 4.6), K(W(144) + 0.1, [-10.9, 2.74, -21.6], [-10.2, 2.34, -25.4], 58, 3.8), K(E(145), [-10.6, 2.76, -22.2], [-10.1, 2.36, -25.4], 57, 3.3),
  // 12: down on the rival's catch; up with the stink; down with the gull
  K(W(147) + 0.05, [-15.2, 3.05, -22.6], [-16.2, 1.3, -25.8], 60, 3.6), K(W(149), [-15.9, 3.1, -23.0], [-16.3, 1.75, -25.9], 61, 3.1), K(W(150) + 0.2, [-15.8, 3.05, -22.9], [-16.28, 1.8, -25.9], 61, 3.1), K(W(153), [-14.9, 2.8, -21.6], [-15.4, 2.6, -25.8], 60, 4.3), K(W(155), [-13.7, 2.7, -20.9], [-13.3, 4.6, -26], 60, 5.4), K(W(157), [-13.1, 2.4, -20.9], [-12.8, 4.0, -26], 60, 5.4), K(EV.plop + 0.02, [-12.5, 0.95, -21.5], [-12.7, 0.0, -25.6], 60, 4.2),
  // 13: after it, under the sea, along the planks, through a hole, and up out of the hatch
  K(W(161) + 0.02, [-11.9, -0.5, -21.9], [-11.0, -0.5, -25.4], 62, 3.4), K(W(163), [-10.2, -0.6, -22.3], [-9.2, -0.5, -24.9], 60, 2.8), K(W(165), [-9.35, -0.6, -22.9], [-9.02, -0.5, -24.8], 58, 2), K(W(168), [HX + DIVE[0], DIVE[1] - 0.02, wz + 0.78], [HX + DIVE[0], DIVE[1], wz - 1], 58, 1.2), K(W(169) + 0.12, [HX + DIVE[0], DIVE[1], wz + 0.02], [HX + DIVE[0], DIVE[1], wz - 1], 60, 1.0), K(W(171), [-8.95, -0.48, -25.35], [-9.4, -0.42, -26.4], 66, 1.1), K(W(173), [-8.55, -0.46, -25.7], [-9.5, -0.42, -26.25], 68, 1.0), K(W(175), [-8.6, -0.42, -25.75], [-9.45, -0.3, -26.2], 68, 1.0),
  // 14: up into the air, over the water, to the inn's window
  K(E(176), [-8.98, 0.35, -25.85], [-9.02, 1.6, -26.55], 66, 2), K(W(177) + 0.02, [-8.6, 2.2, -25.3], [-6.5, 3.6, -25.6], 63, 4), K(W(180), [3.4, 2.8, -16.6], [9.3, 2.75, -15.1], 60, 5), KH(W(182), [6.2, 2.82, -15.15], [9.8, 2.74, -15], 0.44, 57, 0), KH(E(185) - 0.1, [6.7, 2.83, -14.9], [10.1, 2.74, -15], 0.44, 57, 0), KH(W(187) - 0.02, [5.7, 2.84, -14.3], [10.1, 2.74, -15], 0.44, 58, 0), KH(W(189) - 0.05, [5.9, 2.84, -14.5], [10.1, 2.74, -15], 0.44, 58, 0), KH(W(190) + 0.1, [7.1, 2.85, -15.2], [10.1, 2.74, -15], 0.44, 57, 0), KH(E(191) + 0.05, [7.15, 2.85, -15.25], [10.1, 2.74, -15], 0.44, 57, 0),
  // 15: up the wall to the board; over the roof: three boats; and then the river
  K(W(195) - 0.1, [5.0, 4.6, -15.2], [9.3, 5.15, -15], 58, 4.4), K(E(195), [5.05, 4.75, -14.9], [9.3, 5.15, -15], 57, 4.4), K(W(198), [5.2, 7.4, -14.6], [12.4, 8.2, -22], 61, 14), K(W(200) + 0.1, [7.6, 10.6, -14.4], [15.5, 8.6, -23], 62, 14), K(W(202), [11.6, 11.2, -13.9], [21.0, 3.6, -17], 61, 14), K(W(205), [15.2, 10.1, -13.7], [21.4, 1.2, -14], 59, 11), K(W(208), [15.7, 9.4, -14.0], [21.5, 1.2, -14.05], 59, 10.2), K(W(212), [15.6, 9.7, -14.1], [21.7, 1.2, -14.05], 59, 10.5), K(W(214) + 0.15, [13.4, 14.8, -14.6], [38, 1, -19], 62, 24), K(E(214) + 0.1, [12.6, 15.1, -13.6], [38, 1, -18], 62, 24),
  // 16: back over the roofs to the market: slap
  K(W(217) - 0.02, [7.0, 6.2, 0.6], [6.4, 2.2, -4.5], 61, 6), K(W(219) - 0.1, [6.15, 2.58, 0.6], [6.22, 2.26, -3.1], 58, 3.8), K(W(221) + 0.2, [6.25, 2.57, 0.3], [6.24, 2.3, -3.1], 57, 3.4), KH(EV.slap + 0.05, [6.65, 2.56, -0.75], BUYER, 0.42, 57, 0), KH(W(226) + 0.1, [6.35, 2.56, -0.3], BUYER, 0.42, 57, 0), KH(E(226) + 0.1, [6.55, 2.56, -0.55], BUYER, 0.42, 57, 0),
  // 17: the corks go home; and he takes the drill
  K(W(229), [4.8, 2.5, 1.7], [4.48, 2.3, -1.55], 58, 3.3), K(W(231) + 0.1, [4.6, 2.5, 1.35], [4.48, 2.32, -1.55], 57, 3), K(W(232) + 0.3, [4.5, 2.5, 0.9], [4.46, 2.34, -1.55], 57, 2.6), KH(W(234) + 0.1, [4.25, 2.5, 0.3], RIV4, 0.42, 57, 0), KH(W(237), [4.05, 2.5, 0.15], RIV4, 0.42, 57, 0), KH(E(237) + 0.05, [4.05, 2.5, 0.2], RIV4, 0.42, 57, 0), KH(W(240) + 0.1, [4.5, 2.5, 1.3], [4.52, -1.45], 0.41, 58, 0), KH(E(243), [4.4, 2.5, 1.2], [4.52, -1.45], 0.41, 57, 0), KH(END + 0.34, [4.4, 2.5, 1.18], [4.54, -1.45], 0.41, 57, 0), { ...F0, T: LEN },
];
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.15;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
/** How deep under water the lens is, 0..1 (for fog and colour); it glides over 12 cm. */
export const underAt = (T) => (T > W(158) && T < W(178) ? T > W(176) ? sm(0.12, -0.24, camAt(T)[1]) : sm(0.06, -0.06, camAt(T)[1]) : 0);
void beam; void keelY; void HOLES;
