// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north), metres. Pure arithmetic: route_check.mjs runs it in node.
//   her snow pile (-7.2,-7.6) | stream along x = 0, narrow at z = 0 | his snow pile (7.2,-7.6); a ski track runs along z = -1.1 in front of both and over a snow bridge
import { clamp01, E, END, hash, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, HILL = { x: 7.2, z: -7.6, a: 5.6, b: 5.2, h: 4.3 }, CUT = -5.2, TRACK = { z: -1.1, w: 0.72 };
const lump = (x, z) => 0.05 * Math.sin(x * 1.7 + z * 0.6) + 0.045 * Math.sin(z * 2.1 - x * 0.8 + 1) + 0.02 * Math.sin(x * 4.1 + z * 3.3);
/** Height of a full pile at (x, z); side -1 = hers, 1 = his. k = how much of it is left (his melts from 1 to 0.1). */
export const hillY = (x, z, side = -1, k = 1) => { const q = ((x - side * HILL.x) / HILL.a) ** 2 + ((z - HILL.z) / HILL.b) ** 2; return q >= 1 ? 0 : HILL.h * k * (1 - q) ** 1.12 * (1 + lump(x, z)); };
/** The stream: its middle and half width at z. */
export const streamX = (z) => 0.55 * Math.sin(z * 0.23) * sm(1, 6, Math.abs(z)), streamW = (z) => 0.62 + 0.55 * sm(1.2, 5, Math.abs(z)) + 0.5 * sm(8, 30, Math.abs(z)), WATER = -0.32;

// ---- places
export const BLOW = [-4.95, 0.45], KBLOW = [-4.2, 1.0], SKIS = [-6.25, -2.1], POP = [-7.2, -3.0], HIT = -3.75, B3 = [1.75, 0.45], POSTER = [6.4, 1.3], TEAM = [8.55, 0.45], BH = [2.4, 0.25], BB = [1.12, 0.35], KK = [-1.12, 0.35], MOPSTAND = [-1.62, -0.15];
export const JBOSS = [5.75, -1.75], SPOUT = [-4.6, 0.98, -2.72], KCUP = [-4.16, -2.5], HOLE = [-5.2, -4.55], KDIG = [-4.05, -4.0], KFOOT = [-3.35, -1.95], KSTORM = [-3.98, -4.3], KWALL = [-7.4, -2.75], DIG0 = [-2.5, -3.2], DIGHALF = 0.86, BITE = [-4.15, 0.66, -4.35], HUG1 = [-5.55, -2.4], HUG2 = [-5.07, -2.32], SLIDE = [7.05, -4.35], DIG1 = [-12.6, -2.9], COACH = [0, -1.0], OB = [4.75, -2.15], BALL = [7.6, 0.15, -4.15], KNEEL = [7.85, -4.95], BOARD = [-3.6, -2.7], SCI1 = [-5.72, -2.42], SCI2 = [-2.5, -2.5], TRIPOD = [-6.35, -2.75], MAN = [-10.5, -3.1], KID = [-9.92, -2.52], EDGE = [-7.2, -5.2];
export const EV = { hit: W(29), pop: W(35) - 0.04, cap: W(58), haul0: W(76) - 0.1, haul1: W(83), toss: W(87) + 0.02, catch: W(90) + 0.06, plant: E(95) + 0.02, rip: W(120), climb0: W(132) - 0.05, climb1: W(137) + 0.12, shut0: W(139), shut1: W(141) + 0.18, drop: W(152), whip: W(158) - 0.18, fall: W(171), scan: W(181), num: W(189), dusk: W(203), zip: W(216), go: W(232), hand0: W(241), hand1: W(245) + 0.12 };
/** How far the sawdust has climbed up her pile (metres of height covered) and how much snow is left under his cloth. */
const kf = (keys) => (T) => { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], T)); return keys[keys.length - 1][1]; };
export const COVER = kf([[0, 1.5], [W(12), 2.35], [W(24), 2.6], [W(56), 3.2], [W(59) + 0.1, 5.2]]), LEFT = kf([[W(98), 1], [W(103), 0.72], [W(110), 0.5], [W(133), 0.3], [W(145), 0.16]]);
/** Two people of the last scene stand on the two banks. */
export const K2 = [-1.12, -0.22], B2 = [0.93, -0.2];

const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const onHill = ([x, z], up = HEAD) => [x, hillY(x, z) + up, z], POPH = [POP[0], hillY(...POP) - 0.45 + 0.93, POP[1]];
const F0 = { pos: [-6.9, 0.9, 2.5], look: [-5.85, 2.3, -1.0], fov: 62, f: 3.6 };
export const ROUTE = [
  // 1: beside the roaring chute; round her at the handles; up over the pile as the sawdust climbs; along the jet to the edge where wood meets snow; the skis with their tag
  { ...F0, T: 0 }, KH(W(4) + 0.05, [-3.1, 1.35, 4.4], [-4.45, 1.3, 0.8], 0.40, 60, 0), K(W(6) + 0.35, [-1.3, 3.6, 5.7], [-6.2, 1.35, -4.6], 61, 10), K(W(10) + 0.1, [-3.2, 4.7, 5.2], [-6.9, 2.2, -6.6], 61, 12), K(W(12) + 0.25, [-7.2, 4.2, 1.7], [-7.3, 2.6, -4.6], 58, 6.5), K(W(15), [-8.1, 3.5, -0.4], [-6.6, 2.45, -4.0], 54, 3.8), K(W(18), [-7.9, 2.7, 0.3], [-6.4, 2.1, -3.9], 55, 4), K(W(20) + 0.2, [-7.3, 1.6, 1.2], [-6.3, 1.3, -2.1], 52, 3.3), K(E(23) - 0.1, [-6.6, 1.5, 0.4], [-6.25, 1.46, -2.1], 50, 2.6),
  // 2: up to the sled at the top, down with it into the wood
  K(W(26), [-6.3, 2.9, 2.2], [-7.2, 3.2, -5.4], 58, 7), K(W(29) + 0.05, [-6.7, 2.4, 1.1], [-7.2, 2.15, -3.7], 57, 5), K(W(32) + 0.1, [-7.9, 2.05, 0.6], [-7.2, 1.55, -3.0], 55, 3.6), KH(W(35) + 0.2, [-7.7, 2.0, 0.2], POPH, 0.44, 52, 0), KH(E(37) - 0.2, [-6.7, 2.0, -0.3], POPH, 0.44, 52, 0), K(E(37) + 0.08, [-5.3, 1.95, 3.1], [-4.0, 1.5, -2.2], 55, 5),
  // 3: over the stream to the man who laughs
  KH(W(38) + 0.12, [-0.2, 1.5, 4.0], B3, 0.42, 57, 0), KH(W(43), [1.0, 1.5, 3.7], B3, 0.42, 56, 0), KH(W(46) + 0.1, [2.5, 1.5, 3.1], B3, 0.43, 56, 0), KH(W(50), [1.6, 1.5, 4.1], B3, 0.42, 58, 0), KH(E(53) - 0.16, [0.4, 1.5, 4.0], B3, 0.42, 58, 0),
  // 4: back to her; up with the thicker jet until the last white is gone
  KH(W(55) - 0.04, [-3.0, 1.5, 4.3], [-4.35, 1.36, 0.9], 0.42, 58, 0), K(W(56) + 0.2, [-3.7, 1.7, 4.0], [-5.2, 2.1, -1.0], 60, 5), K(W(58) + 0.1, [-5.6, 3.6, 3.0], [-7.2, 3.4, -6.6], 58, 9), K(E(59), [-4.0, 3.75, 3.7], [-6.6, 3.2, -6.8], 58, 10),
  // 5: across to the ski team on the road, the poster, and what they all look at
  KH(W(62) + 0.2, [7.0, 1.5, 6.1], [8.5, 0.45], 0.42, 58, 0), KH(W(65) - 0.05, [8.4, 1.5, 5.6], [8.5, 0.45], 0.42, 58, 0), K(W(67) + 0.02, [7.1, 1.5, 3.8], [6.42, 1.12, 1.3], 54, 2.5), K(E(67) - 0.05, [6.3, 1.5, 3.5], [6.4, 1.12, 1.3], 54, 2.2), KH(W(71) - 0.05, [7.0, 1.5, 4.7], [8.6, 0.45], 0.42, 58, 0), KH(E(73), [9.0, 1.5, 4.2], [8.7, 0.45], 0.42, 58, 0),
  // 6: the cloth comes over his pile; the mop flies over the stream
  KH(W(76) + 0.12, [3.6, 1.65, 4.5], [2.6, 0.25], 0.42, 58, 0.1), K(W(80), [3.0, 3.0, 6.4], [5.6, 1.9, -5.0], 60, 9), K(W(82), [1.4, 2.7, 5.9], [4.6, 1.9, -5.0], 60, 9), KH(W(86), [0.2, 1.5, 4.1], [1.25, 0.35], 0.42, 57, 0), KH(EV.toss + 0.1, [0.9, 1.5, 4.0], mid(KK, BB, 0.85), 0.42, 57, 0), KH(EV.catch + 0.1, [-1.3, 1.5, 4.3], mid(KK, BB, 0.2), 0.42, 58, 0), KH(W(92), [-0.4, 1.5, 4.7], mid(KK, BB, 0.6), 0.42, 58, 0), KH(E(95), [1.3, 1.5, 4.2], mid(KK, BB, 0.7), 0.42, 58, 0),
  // 7: up over the stream into the high sun; down to the water under his cloth; along it to her one drip
  K(W(99) - 0.1, [0.4, 5.6, 8.8], [-0.4, 3.5, -7.0], 62, 15), K(W(100), [2.0, 5.65, 9.0], [1.4, 3.3, -7.0], 62, 15), K(W(103) + 0.1, [2.6, 1.8, 2.8], [4.9, 0.85, -3.4], 58, 6), K(W(106), [3.9, 1.15, 0.7], [4.55, 0.5, -2.6], 56, 3.6), K(E(109) - 0.1, [4.9, 1.5, 2.2], [5.35, 1.16, -2.2], 57, 4.3), K(W(112) + 0.05, [-2.9, 1.5, 1.0], [-4.2, 1.10, -2.6], 56, 3.7), K(W(113) + 0.2, [-3.7, 1.5, 0.75], [-4.27, 1.12, -2.6], 56, 3.4), K(E(114) - 0.02, [-4.7, 1.5, 0.5], [-4.3, 1.12, -2.6], 56, 3.1),
  // 8: up the pile into the wind; the hole; the first water
  K(W(117) + 0.12, [-0.8, 1.9, 3.4], [-0.9, 0.95, -2.6], 59, 4), K(W(120) - 0.02, [-3.3, 2.6, 1.5], [-4.75, 1.95, -4.5], 60, 6), K(W(122), [-4.4, 2.8, 0.6], [-4.75, 1.95, -4.5], 60, 5.2), K(W(125), [-3.0, 2.8, 0.9], [-4.6, 1.9, -4.4], 60, 5.6), K(W(128), [-3.9, 2.45, -0.9], [-5.05, 1.75, -4.2], 55, 3.5), K(E(131) - 0.1, [-5.3, 2.1, -0.7], [-5.0, 1.35, -3.8], 55, 3.1),
  // 9: up the pile beside her in the dark; the first light
  KH(W(133) + 0.12, [-2.5, 1.9, 2.2], [-3.4, 1.55, -2.1], 0.42, 57, 0), KH(W(136), [-2.6, 2.6, 0.9], [-3.8, 2.35, -3.3], 0.42, 57, 0), KH(W(139), [-3.3, 3.0, 0.0], onHill(KDIG), 0.42, 58, -0.45), KH(W(141) + 0.1, [-4.7, 3.05, -0.2], onHill(KDIG), 0.42, 58, -0.4), KH(E(143) - 0.1, [-2.7, 3.3, 1.0], onHill(KDIG), 0.44, 58, -0.2),
  // 10: back and up until both piles are in the picture; down to the flag on the bridge
  K(W(146) + 0.1, [-2.4, 4.7, 7.6], [-0.8, 2.3, -6.0], 62, 14), K(W(149) - 0.1, [0.0, 5.6, 14.3], [0.0, 1.6, -6.0], 67, 18), K(W(150) - 0.05, [0.5, 5.2, 13.2], [0.05, 1.5, -5.6], 67, 17), K(W(153) - 0.05, [-0.9, 2.0, 7.9], [-0.8, 1.15, -1.0], 65, 8.8), K(E(155), [0.4, 1.8, 7.4], [-0.45, 1.1, -1.0], 65, 8.4),
  // 11: the cloth goes, and what was under it
  KH(W(158) - 0.1, [3.4, 1.55, 2.5], OB, 0.42, 58, 0.15), KH(W(159) + 0.1, [4.3, 1.55, 2.0], OB, 0.42, 58, 0.4), K(W(161), [4.6, 1.5, 0.6], [5.3, 0.5, -4.2], 58, 5), K(W(163) + 0.1, [6.3, 1.05, -1.0], [7.6, 0.33, -4.4], 54, 3.5), K(E(166), [7.9, 0.9, -1.55], [7.7, 0.36, -4.4], 53, 2.8),
  // 12: over the stream to the falling sawdust and the white wall
  K(W(169) + 0.1, [-2.2, 1.75, 3.6], [-6.2, 1.6, -5.2], 60, 9.5), K(W(171) + 0.15, [-4.8, 1.75, 2.6], [-6.8, 1.65, -5.2], 60, 8), K(W(175), [-8.7, 1.75, 1.1], [-7.7, 1.45, -5.2], 60, 6.3), K(E(177) - 0.05, [-7.4, 1.7, 1.5], [-7.3, 1.45, -5.2], 60, 6.6),
  // 13: the scientists' board; the whole wall again
  K(W(181) + 0.1, [-4.6, 1.5, 1.5], [-3.75, 1.36, -2.65], 58, 4.2), K(W(184), [-3.5, 1.5, 1.3], [-3.7, 1.36, -2.65], 58, 3.9), K(W(189) - 0.02, [-3.1, 1.45, -0.1], [-3.6, 1.36, -2.7], 54, 2.6), K(E(189), [-3.6, 1.45, -0.2], [-3.6, 1.36, -2.7], 54, 2.5), K(W(192) - 0.08, [-4.7, 1.9, 2.6], [-5.9, 1.45, -5.0], 60, 6.5), K(E(193) - 0.02, [-5.6, 2.3, 2.0], [-6.9, 1.8, -5.2], 60, 7.2),
  // 14: up to the edge: 40 cm of sawdust on the snow, the sun goes in, night, the heat goes out to the stars
  K(W(197) + 0.1, [-7.9, 3.55, -2.6], [-7.2, 3.22, -5.3], 54, 2.7), K(W(202), [-6.5, 3.6, -2.5], [-7.1, 3.24, -5.3], 54, 2.9), K(W(206), [-6.2, 3.55, -1.6], [-7.1, 3.9, -5.6], 58, 3.8), K(E(211) - 0.1, [-7.6, 3.5, -1.2], [-7.3, 4.45, -5.8], 60, 4.4),
  // 15: down to the snowman and his coat
K(W(214) + 0.05, [-8.6, 1.6, 1.1], [-10.0, 1.1, -3.0], 57, 4.3), K(W(216) + 0.15, [-9.6, 1.45, 0.3], [-10.2, 1.02, -3.0], 56, 3.4), K(W(222), [-11.2, 1.45, 0.2], [-10.25, 0.98, -3.0], 56, 3.3), K(W(225), [-10.6, 1.45, -0.05], [-10.25, 0.95, -3.0], 56, 3), K(E(228) - 0.05, [-9.2, 1.45, 0.35], [-10.15, 0.92, -3.0], 56, 3.5),
  // 16: with the racers to the stream; the mop goes home; then round to the blower of frame 0
  K(W(231) + 0.1, [-7.6, 1.5, 4.2], [-6.6, 1.2, -1.1], 58, 5.6), K(W(234) + 0.1, [-4.3, 1.5, 4.9], [-2.1, 1.2, -1.1], 58, 6), KH(W(239) + 0.1, [-2.0, 1.5, 5.3], mid(K2, B2, 0.45), 0.42, 58, 0), KH(W(243), [-2.8, 1.5, 4.5], mid(K2, B2, 0.5), 0.42, 58, 0), KH(END + 0.05, [-1.7, 1.5, 4.7], mid(K2, B2, 0.5), 0.42, 58, 0), KH(END + 0.4, [-1.6, 1.5, 4.7], mid(K2, B2, 0.5), 0.42, 58, 0), K(END + 0.88, [-3.95, 1.2, 3.8], [-2.75, 1.6, 0.0], 40, 4), { ...F0, T: LEN },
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
void hash;
