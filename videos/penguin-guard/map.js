// Every place, every path and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north, out to sea), metres. Pure arithmetic: route_check.mjs runs it in node.
//   MIDDLE ISLAND x -16..-4.6 | tidal channel with a sand bar x -4.6..0 | mainland beach x 0..8 (the steel cage 2.3, the ute 6.6) | dune and fisherman's cottage x 9..14
import { clamp01, E, END, LEN, lerp, sm, W, track } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, GAP = 1.7;
/** The channel is GAP metres wider than the first plan: every island place is written in plan metres and moved west by X(). */
export const X = (x) => x - GAP * sm(-0.8, -3.8, x);
export const ISLE = { x: X(-10.2), z: -1.2, a: 5.8, b: 4.7 }, ROCK = { x: X(-6.75), z: -0.95, y: 0.84, r: 1.0 }, CAGE = { x: 2.3, z: -2.65, w: 1.5, d: 1.35, h: 1.62 }, HATCH = { x: 2.44, y0: 0.74, y1: 1.585, w: 0.86 }, HIM = [2.5, 1.10, -1.98], HOOK = [2.955, 0.62, -2.12], UTE = [6.7, -2.45], TRAY = [5.55, 0.92, -1.75];
export const COTT = { x: 12.2, z: -5.2 }, FARMER = [5.35, -0.72], TRAP2 = [3.0, -0.9], TRAP6 = [3.52, -2.0], KID = [2.62, 1.0], SAND = [1.45, 1.62], HENS = [-2.62, 0.35], GIRL = [2.13, 1.78], EDGE = [0.62, -0.35], PREY = [X(-4.75), -0.2];
/** Water level: mid tide in the morning, the bar dry at low tide, high and wild in the storm. */
export const TIDE = track([[0, 0.0], [W(57), 0.0], [W(60) + 0.1, -0.42], [W(154) - 1.2, -0.42], [W(154), -0.36], [W(172), -0.4], [W(204), -0.36], [W(210), -0.3], [W(212) + 0.2, 0.06], [W(218) + 0.3, 0.02], [W(224), -0.05], [W(226), -0.3], [LEN - 1.2, -0.3], [LEN - 0.2, 0]]);
export const isleQ = (x, z) => Math.hypot((x - ISLE.x) / ISLE.a, (z - ISLE.z) / ISLE.b) / (1 + 0.05 * Math.sin(3 * Math.atan2(z - ISLE.z, x - ISLE.x) + 0.6) + 0.03 * Math.sin(7 * Math.atan2(z - ISLE.z, x - ISLE.x)));
/** The coast's line: x of the water's edge at z (the beach runs north and south). */
export const coast = (z) => -0.1 + 0.11 * Math.sin(z * 2.1 + 0.8) + 0.07 * Math.sin(z * 4.7 + 2.0) + 0.5 * Math.sin(z * 0.16 + 0.4) - 0.045 * Math.max(0, Math.abs(z) - 6) ** 1.1 * Math.sign(-z + 0.01) * 0.6;
export const landY = (x, z) => {
  const bar = -0.27 - 0.6 * sm(1.5, 3.4, Math.abs(z + 0.15 - 0.25 * Math.sin(x * 0.7)) + 0.09 * Math.sin(x * 2.3 + z) + 0.06 * Math.sin(x * 5.3)), far = sm(-7, -22, x), bed = lerp(bar, -0.95, Math.max(far, sm(6, 16, Math.abs(z)) * 0.8));
  const u = x - coast(z), beach = u < 0 ? -1 : 0.16 * sm(0, 2.2, u) + 0.05 * sm(2, 8, u) + 0.62 * sm(8.2, 11.5, u) + 1.4 * sm(13, 30, u), shore = sm(-1.7, 0.2, u);
  let y = lerp(bed, Math.max(beach, 0), shore); const q = isleQ(x, z); y = lerp(y, 0.42, sm(1.02, 0.76, q)); return y; };
export const footY = (x, z) => { const d = Math.hypot(x - ROCK.x, (z - ROCK.z) * 1.15); return d < ROCK.r ? ROCK.y : landY(x, z); };
export const EV = { land: 0.36, drop: W(27) + 0.12, foot: W(27) + 0.42, hop: W(33), whistle: W(48), bait: W(76), toss: W(80) + 0.12, fall: W(83) + 0.1, hook: W(102), snatch: W(105) - 0.02, stand: W(120), bark: E(126) + 0.03, spit: W(129) + 0.04, run: W(132), peck: W(139), gulp: E(146) - 0.12, lonely: W(152), wave: W(187) + 0.36, lamp: W(201), trip: W(228), gate: 70.93, him: W(230), rear: W(232) - 0.05, let: W(234) + 0.05, plop: W(234) + 0.33 };

const K = (T, pos, look, fov = 58, f) => ({ T, pos: [X(pos[0]), pos[1], pos[2]], look: [X(look[0]), look[1], look[2]], fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD + landY(...head), head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const F0 = { pos: [3.7, 0.62, 1.75], look: [5.35, 0.98, -1.5], fov: 63, f: 3.2 };
export const HOLES = [[-8.35, 0.62], [-9.15, 0.05], [-10.25, 1.05], [-10.5, 0.55], [-8.75, -0.95], [-10.1, -0.6], [-9.7, -1.65], [-7.35, -2.3], [-7.6, 0.2], [-11.1, -1.4], [-9.35, 1.05], [-11.6, 0.2], [-8.3, -3.0]].map(([x, z]) => [X(x), z]);
export const ROUTE = [
  // 1: the dog leaps off the ute and runs; the lens turns with her and flies on over the water to the penguins, and to what looks down on them
  { ...F0, T: 0 }, K(0.85, [3.1, 0.72, 2.7], [3.5, 0.55, -0.9], 62, 3.2), K(W(6) - 0.15, [0.7, 1.05, 3.1], [0.1, 0.45, -0.9], 62, 3.4), K(W(9), [-4.9, 1.5, 5.0], [-7.0, 0.6, 0.4], 60, 3.6), K(W(11) + 0.15, [-7.5, 0.9, 3.35], [-8.2, 0.56, 0.95], 56, 2.5), K(W(14), [-8.5, 0.9, 3.3], [-9.2, 0.58, 0.8], 56, 2.6), K(W(16), [-8.6, 0.9, 3.2], [-9.2, 0.6, 0.6], 56, 2.7), K(W(18) + 0.1, [-8.4, 0.92, 2.2], [-9.0, 0.86, -1.6], 52, 3.6), K(E(20), [-8.55, 0.94, 1.5], [-9.0, 0.88, -1.8], 50, 3.2),
  // 2: back over the water to the beach: he sees the dog, and there goes the bucket
  KH(W(24) - 0.05, [1.5, 1.44, 5.2], mid(TRAP2, [1.9, -0.7], 0.2), 0.42, 59, 0), KH(W(26), [2.15, 1.44, 2.9], mid(TRAP2, [1.9, -0.7], 0.15), 0.42, 58, 0), K(W(28), [2.85, 1.05, 1.95], [3.05, 0.60, -0.9], 62, 2.9), K(W(31), [2.8, 1.08, 1.8], [3.05, 0.64, -0.9], 62, 2.8), KH(W(33), [2.65, 1.4, 2.3], TRAP2, 0.42, 58, -0.05), KH(E(35), [2.75, 1.42, 2.6], TRAP2, 0.42, 58, -0.05),
  // 3: closer on his words
  KH(W(37) + 0.1, [2.6, 1.44, 1.45], TRAP2, 0.43, 57, -0.05), KH(W(39), [2.25, 1.44, 1.95], TRAP2, 0.43, 57, -0.03), KH(W(42), [3.05, 1.44, 1.2], TRAP2, 0.43, 57, 0), KH(E(44) - 0.05, [3.1, 1.44, 1.4], TRAP2, 0.43, 57, 0),
  // 4: right to the farmer's whistle, left with the dog into the water
  KH(W(46), [5.0, 1.44, 2.8], FARMER, 0.42, 57, 0), KH(W(47), [5.05, 1.44, 2.75], FARMER, 0.42, 57, 0), KH(W(48) + 0.1, [5.25, 1.44, 1.45], FARMER, 0.42, 57, 0), KH(W(48) + 0.35, [5.2, 1.44, 1.55], FARMER, 0.42, 57, 0), K(W(51) - 0.02, [1.6, 1.2, 2.9], [0.3, 0.45, -0.5], 60, 3.3), K(W(53) + 0.1, [-0.4, 1.05, 2.9], [-1.25, 0.3, -0.3], 61, 3.1),
  // 5: up as the sea drains off the sand bar; along the old tracks to the island; nine heads
  K(W(58) + 0.05, [0.2, 3.0, 6.1], [-2.0, -0.2, -0.4], 60, 6.5), K(W(60) - 0.05, [-0.3, 2.8, 5.6], [-1.1, -0.1, 0.4], 58, 5), K(W(63), [-0.95, 2.5, 4.7], [-1.7, -0.1, 0.3], 58, 4.8), K(W(67), [-6.4, 1.4, 4.6], [-7.95, 0.4, 0.7], 57, 3.8), K(W(68) + 0.05, [-6.6, 1.36, 4.5], [-8.1, 0.4, 0.7], 57, 3.8), K(W(70) + 0.1, [-7.8, 1.3, 3.3], [-8.9, 0.42, 0.4], 57, 3.8), K(E(72) - 0.05, [-8.2, 1.28, 3.2], [-9.1, 0.44, 0.3], 57, 3.6),
  // 6: the cage; a sardine flies past; she would rather not; "penguin food!"
  KH(W(74) + 0.2, [2.5, 1.4, 2.2], [3.15, -2.0], 0.37, 60, 0), KH(W(76) - 0.05, [3.0, 1.4, 0.55], [3.2, -2.0], 0.35, 60, 0), KH(W(78), [2.7, 1.4, 0.8], [3.25, -2.0], 0.36, 60, 0), KH(W(80), [2.0, 1.4, 1.9], [3.4, -2.0], 0.41, 60, -0.05), K(W(83) - 0.02, [-3.5, 0.9, 2.7], [-4.45, 0.42, -0.2], 57, 2.8), K(W(84) + 0.12, [-3.9, 0.86, 1.7], [-4.6, 0.36, -0.2], 57, 2.1), K(E(85) - 0.2, [-3.8, 0.86, 1.7], [-4.55, 0.38, -0.2], 57, 2.1), KH(W(86) - 0.12, [2.7, 1.4, 1.0], TRAP6, 0.42, 57, -0.05), KH(E(88) - 0.05, [3.0, 1.4, 0.45], TRAP6, 0.42, 57, -0.05),
  // 7: night; down to the wet sand; a fox comes out of the dark
  K(W(90) + 0.1, [3.2, 0.66, 2.9], [4.9, 0.4, 0.3], 58, 3.2), K(W(92), [3.0, 0.6, 2.7], [5.1, 0.36, 0.1], 57, 3), K(W(94), [2.1, 0.58, 1.8], [3.9, 0.32, -0.4], 57, 3), K(E(98), [1.75, 0.6, 1.7], [3.4, 0.36, -1.0], 57, 3),
  // 8: one paw, one sardine; and she strolls away with it
  K(W(100) + 0.05, [2.5, 0.66, 0.5], [3.25, 0.5, -1.95], 55, 2.4), K(W(102) + 0.1, [2.85, 0.68, -0.35], [3.12, 0.55, -2.05], 54, 1.8), K(W(105) - 0.05, [2.85, 0.68, -0.25], [3.15, 0.54, -2.0], 54, 1.9), K(W(107) + 0.25, [2.0, 0.66, 1.9], [3.0, 0.35, -0.9], 58, 2.9), K(E(111), [-0.1, 0.66, 2.4], [0.7, 0.18, -0.35], 60, 2.7),
  // 9: ahead of her to the island; that is not a rock
  K(W(115), [-3.6, 0.7, 2.9], [-6.3, 0.98, -0.9], 58, 3.8), K(W(117), [-3.8, 0.7, 2.2], [-6.35, 1.0, -0.95], 57, 3.7), K(W(119), [-4.6, 0.7, 1.4], [-6.55, 1.1, -0.95], 58, 3.2), K(W(121) + 0.1, [-4.8, 0.7, 1.3], [-6.45, 1.26, -0.95], 58, 3.2), K(W(123), [-3.8, 0.7, 2.2], [-6.3, 1.3, -0.95], 58, 3), K(W(126) + 0.05, [-3.9, 0.7, 1.9], [-6.3, 1.3, -0.95], 58, 3), K(EV.bark - 0.02, [-4.85, 0.72, 0.9], [-6.2, 1.38, -0.95], 57, 2.3), K(EV.bark + 0.22, [-4.8, 0.7, 0.95], [-6.2, 1.38, -0.95], 57, 2.3),
  // 10: her face; the sardine; gone
  K(W(128) + 0.1, [-4.75, 0.4, 1.45], [-3.62, 0.14, -0.3], 56, 2.2), K(W(130), [-4.55, 0.4, 1.2], [-3.62, 0.1, -0.3], 57, 2.0), K(W(133) - 0.12, [-4.3, 0.42, 1.55], [-3.15, 0.1, -0.3], 58, 2.2), K(W(133) + 0.18, [-3.9, 0.5, 2.0], [-2.9, 0.1, -0.35], 61, 2.5), K(E(133) + 0.14, [-2.7, 0.6, 2.5], [-1.0, 0.1, -0.3], 60, 3),
  // 11: past the dog's nose
  K(W(136), [-4.75, 0.84, 2.1], [-5.9, 0.74, -1.0], 58, 3), K(W(138) + 0.05, [-5.0, 0.84, 1.2], [-5.8, 0.74, -1.0], 57, 2.3), K(W(140) + 0.1, [-4.7, 0.84, 1.8], [-5.75, 0.7, -1.0], 57, 2.4), K(W(142) + 0.1, [-4.55, 0.86, 2.3], [-5.35, 0.56, -1.0], 60, 3.0), K(W(144) + 0.1, [-4.0, 0.86, 2.75], [-5.35, 0.56, -1.0], 60, 3.0), K(E(146), [-5.3, 0.86, 1.95], [-5.45, 0.54, -1.0], 60, 2.7),
  // 12: grey dawn; nobody to talk to; home along the bar, straight into the hens
  K(W(149), [-4.6, 1.02, 1.9], [-6.2, 0.98, -0.9], 57, 2.9), K(W(150) + 0.1, [-4.7, 1.02, 1.8], [-6.2, 0.98, -0.9], 57, 2.8), K(W(152) - 0.02, [-5.1, 1.02, 1.0], [-6.3, 0.98, -0.9], 57, 2.3), K(W(153) + 0.05, [-4.95, 1.04, 1.25], [-6.1, 0.9, -0.85], 57, 2.4), K(W(155) - 0.05, [-3.6, 1.12, 3.0], [-4.7, 0.4, -0.4], 61, 3.3), K(W(157), [-2.6, 1.14, 3.3], [-3.05, 0.25, -0.1], 61, 3.3), K(W(158) - 0.02, [-2.0, 1.14, 3.1], [-2.4, 0.25, 0.0], 60, 2.9), K(E(158) + 0.22, [-1.7, 1.14, 2.5], [-2.0, 0.25, 0.0], 60, 2.6),
  // 13: tracks in the sand again, up to a burrow
  K(W(161), [-3.7, 1.3, 3.4], [-4.8, 0.05, 0.4], 58, 3), K(W(163), [-3.9, 1.22, 3.3], [-5.0, 0.1, 0.5], 58, 3), K(W(164) + 0.1, [-5.6, 1.04, 2.9], [-6.6, 0.4, 0.9], 57, 2.8), K(W(166) + 0.1, [-5.8, 1.02, 3.0], [-6.8, 0.4, 0.9], 57, 2.8), K(E(168), [-7.6, 1.0, 2.8], [-8.1, 0.5, 0.9], 56, 2.6),
  // 14: the town at the water's edge; two white dogs side by side
  KH(W(171) - 0.05, [2.1, 1.42, 5.7], [2.25, 0.0], 0.42, 60, 0), KH(W(172) + 0.1, [1.8, 1.4, 4.1], [2.1, 0.0], 0.43, 60, 0), KH(W(173), [1.2, 1.4, 3.1], [1.6, 0.0], 0.44, 60, 0), K(W(175), [-0.7, 1.25, 3.1], [-0.7, 0.35, -0.2], 60, 3.2), K(W(176), [-1.2, 1.25, 3.1], [-1.45, 0.35, -0.2], 60, 3.2), K(E(178), [-2.9, 1.25, 3.0], [-3.1, 0.3, -0.2], 60, 3.2),
  // 15: a drawing in the sand, a wave, ten years; and up over two hundred penguins
  K(W(182), [0.6, 1.8, 5.0], [1.77, 0.14, 1.6], 58, 3.8), K(W(184) - 0.1, [1.02, 1.86, 4.75], [1.77, 0.14, 1.6], 58, 3.8), K(W(185) + 0.1, [1.55, 1.9, 4.45], [1.83, 0.08, 1.7], 58, 3.1), K(W(187) - 0.05, [1.7, 1.92, 4.55], [1.83, 0.08, 1.7], 58, 3.1), K(W(188) - 0.1, [2.3, 1.9, 4.75], [1.9, 0.16, 1.55], 58, 3.2), K(W(190) + 0.12, [1.5, 2.0, 4.35], [1.83, 0.08, 1.7], 58, 3), K(W(193) + 0.05, [-3.6, 3.7, 8.9], [-8.0, 0.1, -0.3], 60, 8), K(W(195) + 0.25, [-5.2, 4.0, 6.4], [-9.0, 0.1, -0.7], 60, 9), K(W(196) + 0.35, [-5.0, 4.05, 6.6], [-8.95, 0.1, -0.7], 60, 9),
  // 16: night at the cottage: a lamp goes on, a burglar walks on
  K(W(200) - 0.05, [10.3, 1.95, 2.6], [11.3, 1.85, -3.6], 58, 4.4), K(W(201), [10.5, 1.95, 2.4], [11.4, 1.85, -3.6], 58, 4.4), KH(W(205), [10.9, 1.95, 0.7], [11.35, -2.1], 0.43, 58, 0), KH(W(207), [10.95, 1.95, 0.9], [11.4, -2.1], 0.43, 58, 0), KH(E(209), [13.1, 1.95, 1.6], [12.75, -2.1], 0.43, 58, 0),
  // 17: storm; nobody can cross; and on the island something shakes off the water
  KH(W(212), [1.6, 1.42, 6.0], [1.2, 0.1], 0.43, 60, 0), KH(W(214), [1.2, 1.42, 4.3], [0.72, 0.1], 0.43, 60, 0), KH(E(216) - 0.15, [0.1, 1.4, 2.95], [0.68, 0.1], 0.43, 60, 0), K(W(218) - 0.02, [-3.6, 1.05, 3.4], [-5.4, 0.45, 0.2], 58, 3), K(W(220), [-4.7, 1.0, 2.4], [-6.0, 0.55, 0.0], 57, 3), K(E(221) - 0.12, [-4.6, 1.02, 2.5], [-5.9, 0.55, 0.0], 57, 3),
  // 18: the cage has caught someone
  K(W(224) + 0.12, [1.4, 1.4, 2.8], [1.7, 0.92, -2.3], 60, 3.9), K(W(226), [1.7, 1.38, 1.7], [1.8, 0.9, -2.3], 60, 3.9), K(W(228) + 0.1, [2.15, 1.34, 0.7], [2.2, 0.9, -2.3], 60, 3.1), K(EV.gate - 0.05, [2.1, 1.34, 1.15], [2.2, 0.9, -2.3], 60, 3.2), KH(W(230) + 0.12, [2.35, 1.34, -0.15], HIM, 0.42, 58, 0), KH(W(232) + 0.05, [1.9, 1.36, 1.6], [2.25, 1.14, -1.8], 0.40, 61, 0), KH(W(234) + 0.1, [2.05, 1.36, 1.1], [2.25, 1.15, -1.8], 0.40, 61, 0), KH(W(236), [2.3, 1.36, 0.55], [2.32, 1.15, -1.8], 0.40, 61, 0), KH(END, [2.5, 1.36, 0.5], [2.34, 1.15, -1.8], 0.40, 61, 0), KH(END + 0.35, [2.55, 1.36, 0.52], [2.34, 1.15, -1.8], 0.40, 61, 0), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.155;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
/** The burglar on the lane in front of the cottage: tiptoes, freezes in the lamplight, walks on. */
export const burglarAt = (T) => { const a = W(200) - 0.9, b = W(201) + 0.1, c = W(208) - 0.12, d = E(209) + 1.1; return [T < b ? lerp(10.3, 11.35, clamp01((T - a) / (b - a))) : T < c ? 11.35 : lerp(11.35, 14.1, clamp01((T - c) / (d - c))), -2.1]; };
