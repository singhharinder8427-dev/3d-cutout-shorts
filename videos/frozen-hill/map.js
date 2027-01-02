// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens mostly looks north at the hill), y = up, metres. Pure arithmetic: route_check.mjs runs it in node.
//   west to east: river, the dam's first blocks (-30) | power shovel (-12.5) | stake and clock (-7) | timber wall, pipes, foreman (0) | valve (6.9) | coupling (8.35) | freezer house (13).  The pit lies south of the ledge (z > 1.6, x < 5).
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
export const HEAD = 1.36, PIT = { x0: -17, x1: 5, z0: 1.6, z1: 13, y: -5.2 };
/** The arc of pipes: 30 m (100 feet) between the rock walls, bowed toward the hill. */
export const ARC = { x: -4, R: 15, top: 1.9 }, arcZ = (x) => -1.6 - 3.0 * (1 - ((x - ARC.x) / ARC.R) ** 2);
export const WALL = { z: -6.6, x0: -4.6, x1: 7, h: 3.0 };
export const COUP = [8.35, 1.0, -0.45], VAL = [6.9, 1.05, -0.8], FREEZ = { x: 13.1, z: -1.2, w: 6.6, d: 4, h: 4.3 }, SWITCH = [9.1, 1.35, 0.95];
export const ENG0 = [7.42, -0.25], ENG1 = [4.5, 0.2], ENG2 = [5.5, -2.36], ENG3 = [1.88, -3.05], ENG4 = [1.38, -2.75], ENGV = [6.25, -0.75], ENGS = [8.45, 0.75], ENG6 = [6.75, -0.05];
export const LUNCH = [1.95, -2.5], FOR0 = [1.1, -2.2], FOR1 = [0.75, -0.7], FOR2 = [0.3, -3.05], FOR4 = [-0.8, -3.05], FOR3 = [0.25, -2.95], FOR5 = [5.45, 0.35];
/** Pipes stand 0.76 m apart in three rows; the front row 0.75 m before the arc's middle. */
export const STEP = 0.76, ROW = 0.75, pipeX = (k) => -0.5 + STEP * k;
export const PIPE0 = [pipeX(7), arcZ(pipeX(7)) + ROW], BOT = [pipeX(2), 1.42, arcZ(pipeX(2)) + ROW], GP = [-0.5, 1.3, arcZ(-0.5) + 0.75], BENCH = [2.34, -2.7];
export const STAKE = [-7.0, -0.35], CLOCK = [-6.25, -0.15], SHOVEL = [-10.7, -0.2], ROCK = [-4.3, 4.0], NAME = [-22.6, 5.2, 3.2], HARD = [-1.55, -2.85], TIMB = [-2.5, -5.55], TIMB2 = [-1.45, -5.6], WREATH = [-1.3, -2.95];
/** The seven with the cards 1 0 0 and F E E T; the foreman stands in the gap. */
export const CREW = [-9.9, -8.1, -6.3, 3.4, 5.05, 6.65, 8.25].map((x) => [x, -1.15]);
export const BLOCK = { top: 3.6, x0: -16.4, x1: 4.2, z0: 1.75, z1: 12 };
/** The top of the dam's new blocks: out of the pit in steps while "crews pour the dam". */
export const damTop = (T) => { const u = clamp01((T - (W(206) - 0.1)) / (E(209) - W(206) + 0.25)) * 6, i = Math.min(5, Math.floor(u)); return lerp(PIT.y - 0.3, BLOCK.top, lerp(u, i + sm(0.1, 0.9, u - i), 0.35) / 6); };
export const EV = {
  clank: W(6) + 0.1, start: W(9), ski: W(17) - 0.1, slide: W(27), gulp: W(30) + 0.1, blows: [W(49) + 0.05, W(51) + 0.02, W(52) + 0.02], tink: [W(65) + 0.12, W(66) + 0.1],
  timber: W(90) + 0.05, hang: W(97), pat: W(101), dusk: W(104), groan: W(108), bend: W(109), snap: W(111) + 0.03, roar: E(111), valve: W(113), brine: W(117), rush: W(120), frost: W(125) + 0.05, hard: W(133) + 0.05,
  lean: W(138), creak: W(141), stop: W(143) + 0.05, grab: W(146) + 0.12, stuck: W(156), cards: W(178), wide: W(181), tip: W(188), pour: W(192), flip: W(197), brick: W(199), winter: W(201), pourdam: W(207), spring: W(211), off: W(214), slide2: W(219), bump: W(223) + 0.03, warm: W(232), give: W(238) + 0.1, crack: W(239) + 0.25 };
export const DAYS = [-0.45, 2.5, arcZ(-0.45) + ROW + 0.05];
/** Everybody's changes of place, in film time: route_check.mjs proves that none of them is in the picture. [second, who, [x, z], height, half width] */
export const AT = { engFront: 4.6, engHammer: 12.6, engWall: 24.0, engValve: 36.4, engIce: 44.95, engSwitch: 65.2, engYard: 68.6, forWall: 20.5, forIce: 42.6, forGone: 65.2, forYard: 66.45, damTop: 66.9, crewIn: 47.6, crewOut: 59.6, pit: 20.3, pitOut: 24.9, timbIn: 27.4, hardIn: 41.0, hardOut: 48.0, wreathOut: 65.2, bench: 40.5, things: 28.8 };
export const UNSEEN = [[AT.engFront, 'engineer leaves the coupling', ENG0], [AT.engFront, 'engineer in front of the hill', ENG1], [AT.engHammer, 'engineer leaves the front', ENG1], [AT.engHammer, 'engineer at the hammer pipe', ENG2], [AT.engWall, 'engineer leaves the hammer pipe', ENG2], [AT.engWall, 'engineer at the bottle', ENG3], [AT.engValve, 'engineer leaves the wall', [3.7, ENG3[1]]], [AT.engValve, 'engineer at the valve', ENGV], [AT.engIce, 'engineer leaves the valve', ENGV], [AT.engIce, 'engineer at the ice', ENG4], [AT.engSwitch, 'engineer leaves the ice', ENG4], [AT.engSwitch, 'engineer at the switch', ENGS], [AT.engYard, 'engineer leaves the switch', ENGS], [AT.engYard, 'engineer in the yard', ENG6],
  [AT.forWall, 'foreman leaves the front', FOR1], [AT.forWall, 'foreman at the wall', FOR2], [AT.forIce, 'foreman after his flight', [-5, FOR4[1]]], [AT.forIce, 'foreman at the ice', FOR3], [AT.forGone, 'foreman leaves the pipe', FOR3], [AT.things, 'timber wall, west end', [WALL.x0, WALL.z]], [AT.damTop, 'people on the dam', [0.9, 2.5], BLOCK.top], [AT.damTop, 'people on the dam', [-2.2, 7.3], BLOCK.top], [AT.forYard, 'foreman in the yard', FOR5], ...CREW.flatMap((c, i) => [[AT.crewIn, `card ${i} comes`, c, 0, 0.9], [AT.crewOut, `card ${i} goes`, c, 0, 0.9]]), [AT.pit, 'rock knocker comes', ROCK, PIT.y], [AT.pitOut, 'rock knocker goes', ROCK, PIT.y], [AT.timbIn, 'timber men', TIMB], [AT.timbIn, 'timber men', TIMB2], [AT.hardIn, 'shovel ringer', HARD], [AT.hardOut, 'shovel ringer goes', HARD], [AT.wreathOut, 'wreath hanger goes', WREATH], [AT.bench, 'bench', BENCH, 0, 0.7], [AT.wreathOut, 'bench goes', BENCH, 0, 0.7], [AT.things, 'keg at the wall', FOR4], [AT.things, 'bottle pipe', [BOT[0], BOT[2]]]];
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const F0 = { pos: [6.95, 1.5, 3.7], look: [7.86, 1.2, -0.3], fov: 58, f: 4.1 };
export const ROUTE = [
  // 1: the coupling goes on; right and back: the giant freezer; left and up: the hill and the man on planks; on to the dam
  { ...F0, T: 0 }, K(W(6) + 0.1, [7.35, 1.5, 2.9], [7.84, 1.14, -0.3], 56, 3.2), K(W(9) + 0.1, [8.6, 2.1, 9.0], [11.9, 2.1, -1.0], 62, 10), K(W(13), [5.4, 2.6, 8.6], [2.6, 4.6, -12.0], 62, 14), K(W(17) + 0.15, [3.0, 2.9, 7.2], [-0.2, 4.9, -12.5], 60, 16), K(W(22) + 0.22, [3.4, 2.7, 6.0], [-20.0, 3.9, 4.0], 60, 12),
  // 2: back to her; behind her the hill lets go; the lunch
  KH(W(24), [5.0, 1.65, 5.6], ENG1, 0.38, 58, -0.4), K(W(27), [4.3, 1.65, 5.2], [3.5, 1.25, -1.0], 60, 5.4), K(W(30), [3.0, 1.65, 4.6], [1.5, 0.98, -1.9], 59, 6.4), K(W(33), [2.3, 1.65, 3.7], [1.42, 0.86, -1.9], 58, 5.6),
  // 3: the foreman roars
  KH(W(35) + 0.1, [-0.5, 1.6, 4.3], FOR1, 0.42, 57, 0), KH(W(38), [1.1, 1.6, 2.6], FOR1, 0.43, 56, 0), KH(W(42), [2.6, 1.6, 4.0], FOR1, 0.42, 57, -0.1), KH(E(46) - 0.12, [1.5, 1.6, 2.5], FOR1, 0.43, 57, 0),
  // 4: right to her hammer
  KH(W(48) + 0.02, [4.0, 1.6, 2.5], [5.15, 1.36, -2.9], 0.42, 57, 0), K(W(50) + 0.2, [5.5, 1.6, 1.0], [5.12, 1.42, -2.9], 57, 4.2), K(W(52) + 0.1, [4.7, 1.6, 0.9], [5.12, 1.46, -2.9], 57, 3.8),
  // 5: west: the name on the dam; down into the pit to the rock; the clay hangs overhead
  K(W(56), [1.4, 2.6, 6.2], [-20.0, 3.3, 4.0], 60, 13), K(W(60), [-3.4, 3.2, 6.6], [-22.0, 4.1, 3.4], 58, 13), K(W(62), [-5.2, 2.2, 8.3], [-12.0, -0.6, 4.0], 60, 9), K(W(65), [-3.6, -2.9, 8.6], [-4.2, -4.25, 3.9], 58, 4.8), K(W(67) + 0.1, [-5.2, -3.3, 7.2], [-4.2, -4.15, 3.9], 57, 3.6), K(W(70), [-5.6, -3.4, 7.6], [-4.7, -0.9, 1.6], 62, 6),
  // 6: up: the whole hill; down to the creeping edge, the stake and the clock
  K(W(72) + 0.35, [-5.6, 2.8, 10.6], [-5.2, 3.2, -8.0], 63, 15), K(W(74), [-7.6, 3.5, 11.6], [-9.3, 2.2, -8.0], 64, 15), K(W(77), [-8.9, 1.8, 7.0], [-8.7, 1.0, -1.0], 61, 7), K(W(80), [-7.7, 1.35, 3.9], [-6.85, 0.72, -0.5], 58, 4), K(W(84), [-5.5, 1.35, 2.9], [-6.65, 0.7, -0.5], 57, 3.5),
  // 7: right along the new timber wall to the foreman, the bottle
  K(W(87), [-3.6, 1.7, 3.3], [-3.0, 1.75, -6.0], 60, 8), K(W(91), [-1.6, 1.7, 3.1], [-0.7, 1.55, -6.0], 60, 8), KH(W(95), [-0.8, 1.6, 1.3], [0.45, 1.36, -3.1], 0.40, 57, 0), K(W(99), [2.3, 1.6, 1.9], [0.98, 1.16, -3.2], 58, 5.1), KH(W(103), [0.6, 1.6, 1.8], [0.98, 1.36, -3.05], 0.42, 58, 0),
  // 8: back as night falls; the timbers groan, bend, snap; the slide comes at the lens
  K(W(107), [0.2, 1.9, 3.6], [-0.5, 1.6, -6.6], 61, 9), K(W(108) + 0.4, [-2.2, 1.9, 2.4], [-0.7, 1.5, -6.6], 59, 8), K(W(109) + 0.3, [0.5, 1.9, 1.2], [-0.2, 1.5, -6.6], 58, 7), K(W(111), [0.9, 2.0, 2.5], [-0.1, 1.45, -6.0], 61, 8), K(E(111) + 0.3, [1.6, 2.0, 4.3], [0.2, 1.15, -5.0], 62, 8.5),
  // 9: right to the valve; the brine in the glass pipe
  KH(W(113) + 0.1, [5.1, 1.6, 3.5], ENGV, 0.40, 58, 0.15), KH(W(115) + 0.1, [6.3, 1.6, 2.7], [6.45, 1.36, -0.85], 0.40, 57, 0.1), K(W(118) + 0.15, [7.9, 1.95, 1.7], [6.72, 1.1, -1.5], 57, 3.4), K(W(120) + 0.2, [7.6, 1.9, 1.0], [6.66, 1.16, -2.0], 57, 3.2),
  // 10: along the pipes with the frost; the shovel rings
  K(W(124) + 0.1, [5.0, 1.7, 1.4], [4.6, 1.3, -3.4], 59, 4.6), K(W(128), [2.6, 1.7, 0.9], [1.9, 1.2, -3.8], 59, 4.8), K(W(131), [0.6, 1.7, 1.1], [-0.2, 1.1, -3.7], 59, 4.9), KH(W(133), [-0.5, 1.6, 1.3], [-1.3, 1.36, -2.95], 0.41, 57, 0),
  // 11: back: the hill leans, creaks, stops
  K(W(138) + 0.1, [0.4, 2.1, 4.6], [0.5, 1.7, -6.0], 62, 9), K(W(141) + 0.2, [2.5, 2.0, 2.9], [0.75, 1.45, -4.4], 60, 7), K(W(143) + 0.1, [0.9, 1.9, 2.2], [0.8, 1.3, -4.2], 60, 6),
  // 12: the foreman grabs a pipe
  KH(W(146), [-1.2, 1.6, 2.3], [0.42, 1.36, -3.0], 0.42, 58, 0), KH(W(150), [1.3, 1.6, 2.0], [0.42, 1.36, -3.0], 0.41, 58, 0), K(W(155), [0.1, 1.6, 0.2], [-0.16, 1.25, -3.3], 56, 3.4), KH(W(157) + 0.15, [-0.5, 1.6, 2.1], [0.42, 1.36, -3.0], 0.42, 58, 0),
  // 13: up and back: the whole foot of the hill, 100 feet wide
  K(W(164), [-1.6, 4.4, 7.0], [-2.6, 1.5, -5.0], 62, 13), K(W(167), [-3.0, 8.0, 15.0], [-3.8, 1.6, -5.0], 64, 21), K(W(172), [4.6, 9.6, 25.5], [-1.5, 2.7, -4.6], 66, 32), K(W(178), [-5.2, 12.4, 27.0], [-1.55, 2.5, -4.5], 66, 33), K(W(181) + 0.12, [-2.0, 11.0, 26.4], [-1.05, 2.1, -4.0], 65.5, 31),
  // 14: down to her bench: the mud, the brick
  K(W(187) + 0.1, [1.3, 1.9, 3.4], [1.22, 1.0, -2.8], 59, 6.0), K(W(189) + 0.1, [2.3, 1.6, 2.2], [0.95, 1.0, -2.8], 59, 5.1), K(W(192) + 0.2, [0.1, 1.6, 2.1], [0.95, 0.9, -2.8], 59, 5), K(W(197), [1.6, 1.55, 2.5], [1.28, 1.0, -2.8], 59, 5.2), K(E(199), [2.7, 1.55, 1.9], [1.28, 1.02, -2.7], 59, 4.8),
  // 15: winter; up with the rising dam
  K(W(203), [-0.5, 1.9, 2.6], [-0.1, 1.3, -3.2], 60, 5.9), K(W(206), [1.9, 4.9, 9.4], [-1.6, 1.0, -0.5], 63, 11), K(W(209), [3.4, 7.4, 13.0], [-3.6, 1.9, 3.5], 63, 13),
  // 16: spring; right to the switch; left: the hill comes, and bumps
  K(W(211) + 0.1, [6.6, 6.6, 10.6], [0.0, 3.6, -9.0], 62, 15), KH(W(214), [7.7, 2.6, 5.4], ENGS, 0.38, 59, 0.2), K(W(218), [7.9, 3.5, 3.6], [-0.4, 1.7, -3.4], 60, 9), K(W(221), [7.5, 3.8, 1.9], [-0.8, 2.0, -0.3], 60, 9), K(E(225) - 0.05, [6.9, 3.7, 1.35], [-0.6, 2.55, 1.75], 62, 8),
  // 17: round to the yard: his hand, the bottle; then right, to the coupling of frame 0
  KH(W(229), [5.9, 1.9, 5.0], [5.9, 1.3, 0.25], 0.42, 58, 0), KH(W(231) + 0.1, [7.4, 1.6, 4.3], [6.0, 1.3, 0.2], 0.42, 57, 0), KH(W(236) + 0.1, [5.0, 1.55, 4.1], [6.02, 1.25, 0.2], 0.40, 57, 0), KH(W(239), [6.3, 1.55, 3.7], [6.02, 1.25, 0.2], 0.41, 58, 0), KH(END + 0.4, [5.4, 1.55, 4.3], [6.05, 1.25, 0.2], 0.41, 57, 0), { ...F0, T: LEN },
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
void lerp; void sm;
