// Every place, and the ONE camera curve, in film time. x = east, z = south (the lens looks north nearly all the time), metres. Pure arithmetic: route_check.mjs runs it in node.
//   FIELD with trees x -50..-27 | hedge -26 | TANK -17 | LEFT PIPE x -9.5 | runway x -7..7 | RIGHT PIPE x 9.5     (pipes and runway run north from z 0 to -150)
//   south of the pipes: the grass where people work (z 0..6), then the hedge and the GATE (z 17.5), then the lane (z 22) that the fire engines use
import { clamp01, E, END, LEN, lerp, sm, track, W } from './time.js';
import { curve } from './curve.js';

export const WHEEL = [-7.86, 0.95, -0.3];
export const HEAD = 1.36, PX = 9.5, PEND = -150, TEST = -44.5, FOGTOP = 13;
export const ENG1 = [-8.5, -0.12], CH2A = [5.4, 3.6], CH2 = [-7.02, 1.0], MEC2 = [-7.95, -2.5], ENG4 = [-10.35, -15.0], MEC4 = [-11.5, -14.95], BUCK = [-8.15, 1.62], CH6 = [-7.5, 1.6], ENG6 = [-6.4, 1.25];
export const LAMP = [1.9, -1.5], CH7 = [3.72, -1.15], RACK = [-5.75, 1.3], ENG9 = [-5.05, 1.05], JEEP0 = [-3.3, 0.2], CH11 = [-7.5, 1.95], ENG11 = [-6.38, 2.12], MEC10 = [-8.6, -0.3];
export const BOARD = [-10.95, 1.7], WAAF = [-10.2, 1.85], TANK = [-17, -1.5], MEC14 = [-15.1, 2.3], ENG15 = [-13.7, -4.7], BEAD = [-13.65, 1.3, -3.6], ENG16 = [-37, -2.2], GATE = [1, 17.5], CHG = [0.8, 18.7], FM1 = [-0.5, 19.5], FM2 = [2.08, 19.45], CREW = [[-11.98, 1.1], [-12.6, 1.2]];
export const EV = {
  torch: 0.12, over: W(12), wave: W(16), duck: W(20), splash: W(33) + 0.2, relight: W(37), bolt: W(45) + 0.1, fog0: W(58), fog1: W(61), jump: W(68), park: W(72) + 0.1, beam: W(88), bounce: W(92), stumble: W(97) + 0.1,
  above: W(100), needle: W(112), lamp: W(113), grab: W(115), hop: W(119) + 0.1, light1: W(124), light2: W(127), smoke: W(128), lift: W(139), arm: W(144), glowp: W(148), clear: W(151), up: W(153), melt: W(161), touch: W(170), touch2: W(174), touch3: W(176), touch4: W(180), tally: W(182), drain: W(187), vanish: W(204), sunup: W(208), go: W(216), block: W(231), hands: W(237), off: END + 0.2,
};
/** The first bomber's cockpit while the lens flies beside it (metres): it heads west, its left side to the lens. */
export const FLY = (T) => [lerp(3.4, -5.8, (T - W(105)) / (W(115) - W(105))), 19.6 + 0.15 * Math.sin(T * 1.3), -3.5];
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
export const mid = (a, b, u = 0.5) => a.map((v, i) => lerp(v, b[i], u));
/** The lens on a circle round what it looks at: d metres away, az degrees to the right (+) of straight south, at height h. */
const KA = (T, head, d, az, frac = 0.42, fov = 57, dx = 0, h = 1.5) => { const c = head.length === 2 ? head : [head[0], head[2]], a = (az * Math.PI) / 180; return KH(T, [c[0] + d * Math.sin(a), h, c[1] + d * Math.cos(a)], head, frac, fov, dx, d); };
const F0 = { pos: [-7.5, 1.5, 3.25], look: [-8.7, 1.2, -0.45], fov: 57, f: 3.7 }, PIT = (T, dx, dy, dz) => { const p = FLY(T); return [p[0] + dx, p[1] + dy, p[2] + dz]; };
export const ROUTE = [
  // 1: torch on the pipe; with the flame along it; back and up as a bomber growls over; down to her waving
  { ...F0, T: 0 }, K(W(3), [-6.9, 1.5, 2.3], [-8.7, 0.9, -3.0], 60, 4), K(W(5), [-5.4, 1.6, -4.0], [-7.4, 1.0, -18], 62, 8), K(W(7), [-1.6, 1.8, -5.5], [-2.8, 1.6, -30], 66, 16), K(W(8) + 0.2, [-0.3, 2.0, -3.4], [-0.5, 2.6, -30], 67, 22), K(W(12) - 0.05, [0.0, 2.0, 4.6], [-0.4, 6.0, -22], 67, 20), K(W(14), [-3.4, 1.8, 6.2], [-4.6, 5.2, -14], 65, 12), KA(W(17), ENG1, 3.9, 14, 0.44, 58),
  // 2: round her to the wheel; whip right to the chief, back with him; down to the bucket
  KA(W(21), ENG1, 3.0, -6, 0.42, 57), K(W(24) + 0.05, [-3.4, 1.5, 6.2], [0.6, 1.25, 1.6], 60, 6), K(W(27), [-3.6, 1.5, 6.4], [-0.1, 1.2, 1.8], 60, 5), KA(W(29), [-3.9, 1.7], 4.3, 14, 0.42, 58), KA(W(32), [-7.05, 1.1, 1.0], 2.9, 8, 0.42, 56), KA(EV.splash - 0.12, [-7.75, 1.15, 0.6], 4.7, 4, 0.42, 58), KA(EV.splash + 0.2, [-7.75, 1.15, 0.4], 5.0, 2, 0.42, 58),
  // 3: the insult: him, then both
  KA(W(35), CH2, 3.1, 22, 0.42, 57), KA(W(37), mid(CH2, ENG1, 0.45), 4.8, -4, 0.42, 58), KA(W(39), mid(CH2, ENG1, 0.47), 4.5, 14, 0.42, 58), KA(E(42) - 0.05, mid(CH2, ENG1), 4.4, 2, 0.42, 58),
  // 4: north along the pipe into the next day; the wrench
  K(W(43), [-4.3, 1.5, -3.6], [-8.6, 1.2, -13], 61, 8), KA(W(45), mid(ENG4, MEC4, 0.3), 5.0, 32, 0.42, 58), KA(E(48), mid(ENG4, MEC4, 0.24), 4.2, 8, 0.42, 58),
  // 5: up over the airfield: a bomber, then the fog slides in below; down with a parachute
  K(W(51) + 0.05, [-4.0, 11, -4], [-1.0, 14.5, -40], 62, 30), K(W(54), [-1.0, 19.5, 6], [0.5, 19.5, -40], 62, 35), K(W(59), [2.0, 21.5, 9], [0.0, 8.0, -34], 62, 35), K(W(62) + 0.1, [3.0, 21.5, 7], [0.0, 8.5, -30], 62, 30), K(W(66), [1.2, 20.8, 9.0], [-1.2, 18.0, -8], 60, 16), K(E(68) - 0.05, [-1.8, 15.5, 9.5], [-3.4, 11.2, -6], 60, 14),
  // 6: down to the chief and his bucket
  KA(W(71), [-7.8, 1.1, 1.6], 4.6, 18, 0.42, 58), KA(W(74), [-7.8, 0.95, 1.6], 3.2, 2, 0.39, 57), KA(W(78), mid(CH6, ENG6), 4.1, 12, 0.42, 57), KA(E(80) - 0.05, CH6, 2.6, -10, 0.42, 57),
  // 7: east to the searchlight; the beam past the lens; in on his face; with the falling beam straight up
  K(W(83), [0.6, 1.5, 5.4], [2.4, 1.25, -1.4], 60, 6.8), K(W(88) + 0.1, [3.4, 1.5, 3.9], [2.95, 1.35, -1.4], 60, 5), K(W(92), [2.2, 1.5, 4.4], [2.45, 1.3, -1.4], 60, 5.7), KA(W(95), CH7, 3.2, 8, 0.42, 57), KA(E(97) - 0.1, CH7, 2.5, -8, 0.42, 57),
  // 8: up through the fog to the moon; four bombers; beside the first one; its needle
  K(W(100) - 0.02, [3.0, 15.5, 9.0], [1.4, 21.5, -20], 62, 25), K(W(102), [1.0, 20.4, 13.0], [0.0, 22.0, -30], 63, 40), K(W(105), [2.4, 20.6, 9.0], [1.0, 20.6, -20], 60, 20), K(W(108), PIT(W(108), 1.2, 0.95, 5.6), PIT(W(108), 0.12, 0.34, 0), 54, 5.6), K(W(111), PIT(W(111), 0.3, 0.66, 3.7), PIT(W(111), 0.12, 0.28, -0.3), 52, 3.8), K(W(112) + 0.22, PIT(W(112) + 0.22, 0.2, 0.62, 3.45), PIT(W(112) + 0.22, 0.12, 0.28, -0.3), 52, 3.6), K(E(113) - 0.12, PIT(E(113) - 0.12, 0.1, 0.62, 3.3), PIT(E(113) - 0.12, 0.12, 0.28, -0.3), 52, 3.4),
  // 9: down to the torches; onto the jeep; left pipe, right pipe
  KA(W(115) + 0.12, mid(RACK, ENG9, 0.6), 4.0, 10, 0.42, 58), KA(W(118), ENG9, 3.0, -10, 0.42, 57), K(W(120), [-2.4, 1.6, 5.2], [-4.0, 1.4, 0.2], 60, 5), K(W(124), [-5.6, 1.6, 0.6], [-7.6, 1.35, -4.8], 60, 6), K(W(125) + 0.1, [-4.9, 1.6, -0.2], [-6.4, 1.35, -8], 61, 7), K(W(127), [2.2, 1.6, -4.4], [6.4, 1.3, -13], 61, 9),
  // 10: back out of the smoke, to the men it swallows
  K(W(129) + 0.05, [-0.7, 1.7, -1.3], [3.0, 1.9, -13], 62, 10), K(W(132), [-4.6, 1.6, 7.0], [-6.8, 1.5, 1.0], 60, 6), KA(W(135), [-6.9, 1.7], 4.7, 14, 0.42, 58), KA(E(136) + 0.05, CH11, 3.5, -4, 0.42, 58),
  // 11: bucket up; her hand
  KA(W(140), CH11, 3.0, 12, 0.46, 58), KA(W(143), mid(CH11, ENG11), 4.2, 16, 0.44, 58), KA(W(147), mid(CH11, ENG11, 0.62), 3.5, 0, 0.42, 58), KA(E(147) + 0.1, mid(CH11, ENG11, 0.6), 3.4, -3, 0.42, 58),
  // 12: in on the glowing pipe; back between the two walls as they rise
  K(W(149), [-4.45, 1.3, 2.6], [-8.6, 0.9, -1.4], 57, 5), K(W(150) + 0.12, [-5.5, 0.98, -0.6], [-9.2, 0.5, -3.4], 54, 4), K(W(152), [-4.6, 1.2, 1.4], [-7.4, 1.2, -7], 60, 8), K(W(156), [-1.0, 1.6, 8.6], [-1.0, 2.0, -18], 66, 14), K(E(158), [0.0, 1.6, 7.6], [0.0, 3.4, -20], 68, 16),
  // 13: up with the melting fog to the stars; down on two landing lights
  K(W(161) + 0.2, [0.6, 3.4, 8.8], [0.0, 9.6, -24], 66, 25), K(W(165), [0.2, 4.4, 1.0], [0.0, 6.0, -48], 58, 45), K(W(168) + 0.1, [-0.8, 3.0, -9.0], [0.0, 3.8, -60], 56, 45), K(E(170), [-1.4, 2.4, -12.0], [0.0, 2.8, -52], 56, 34), K(W(171) + 0.02, [-1.5, 3.0, -6.0], [0.1, 3.0, -44], 58, 30),
  // 14: round the first crew to three more on the way down; west to the board; the tank runs dry
  K(W(173) + 0.1, [-1.6, 5.4, 4.0], [0.2, 3.6, -34], 62, 30), K(W(176), [0.8, 11.4, 6.5], [0.0, 4.4, -60], 58, 45), K(W(177) + 0.1, [-1.6, 8.8, 7.4], [-2.4, 3.8, -40], 60, 40), KA(W(180) + 0.12, [-11.27, 1.5], 6.1, 12, 0.42, 59), KA(E(182), [-11.28, 1.5], 5.5, -5, 0.42, 59), K(W(186), [-13.2, 1.9, 6.6], [-16.5, 1.65, -1.4], 62, 8.5), K(W(188) + 0.4, [-15.6, 1.8, 7.0], [-16.75, 1.65, -1.4], 62, 9), K(E(191) - 0.05, [-14.6, 1.7, 7.0], [-16.2, 1.65, -0.6], 61, 7), K(W(193), [-14.35, 1.6, 1.2], [-13.4, 1.4, -4], 58, 5),
  // 15: into the edge of the fog: drops hang before the lens, and go
  K(W(194), [-13.1, 1.5, -0.7], [-13.7, 1.3, -4.7], 54, 2.9), K(W(198), [-14.15, 1.48, -1.6], [-13.68, 1.3, -4.7], 54, 2.1), K(W(202), [-13.25, 1.5, -1.3], [-13.7, 1.28, -4.7], 52, 2.6), K(E(204) + 0.06, [-13.2, 1.55, -0.3], [-13.75, 1.28, -4.7], 54, 4.2),
  // 16: over the hedge into a morning; she looks at her watch; off
  K(W(208), [-28.6, 4.2, 9.0], [-36.0, 2.8, -20], 62, 25), KA(W(211), ENG16, 6.2, 16, 0.46, 60), KA(W(214), ENG16, 3.8, -4, 0.42, 58), KA(W(217) + 0.1, ENG16, 3.4, 12, 0.42, 58),
  // 17: over the lane with the fire engines, to the gate; hold; over the gate to the torch of frame 0
  K(W(222), [-20.5, 4.4, 27.2], [-34, 1.3, 20.6], 62, 12), K(W(224), [-8.4, 3.2, 27.6], [-21, 1.3, 20.9], 62, 11), K(W(226), [-0.9, 2.5, 27.6], [-10.6, 1.3, 20.4], 62, 9), K(W(228) + 0.1, [0.5, 1.9, 27.0], [-0.4, 1.35, 15], 61, 9), KA(W(231) + 0.1, CHG, 7.2, 5, 0.44, 60, 0, 1.6), KA(W(236), CHG, 6.5, -4, 0.43, 60, 0, 1.6), KA(W(237) + 0.05, CHG, 4.2, 4, 0.42, 58, 0, 1.6), KA(W(240), CHG, 3.0, -3, 0.42, 57, 0, 1.6), KA(END + 0.3, CHG, 2.9, 1, 0.42, 57, 0, 1.6), K(END + 0.44, [0.1, 2.95, 20.6], [-1.6, 1.9, 10], 58, 9), K(END + 0.68, [-2.4, 2.8, 16.2], [-6.4, 1.4, 3], 58, 12), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.13;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
/** The chief's charge out of the fog (x, z): 17 steps of three quarters of a metre. */
export const CHARGE_T = W(24) - 0.85, CHARGE_X = 5.6, CHARGE = (T) => { const x = lerp(CHARGE_X, CH2[0], clamp01((T - CHARGE_T) / 3.45)); return [x, lerp(CH2[1], 2.05, sm(CH2[0] + 0.1, CH2[0] + 1.3, x))]; };
/** The jeep: x, z, heading (radians, 0 = north, + = left). */
export const JEEP = (() => { const c = curve([[EV.hop - 0.1, ...JEEP0, 0.35], [EV.hop + 0.3, -4.4, -0.8, 0.7], [EV.light1 - 0.02, -8.0, -5.0, 0.25], [EV.light1 + 0.22, -7.8, -7.6, -0.3], [W(126), -1.6, -11.2, -0.95], [EV.light2 - 0.05, 6.5, -15.6, -0.6], [EV.light2 + 0.35, 7.9, -19.5, 0.05], [EV.light2 + 1.5, 2.5, -32, 1.5]]); return (T) => c(T); })();
/** The four bombers on their way in: [z, height, level 0..1]. Each touches 45 m short of its place and rolls up behind the one in front, nose to tail. */
export const STOPS = [-24, -46, -68, -90], TOUCH = [EV.touch, EV.touch2, EV.touch3, EV.touch4];
export const LAND = (i, T) => { const u = T - TOUCH[i], v = 28, d = 45, ts = (2 * d) / v; if (u < 0) return [STOPS[i] - d + v * u, 0.15 * -u * v * (0.55 + 0.45 * sm(0, -1.2, u)), sm(0, -0.5, u)]; const q = Math.min(1, u / ts); return [STOPS[i] - d + d * (2 * q - q * q), 0, 0]; };
/** Fire engines on the lane (z 21.6): x at time T; all three from the left, one behind the other. */
export const ENGINES = [[-1, -4.3, 0], [-1, -11.2, 0.08], [-1, -18.1, 0.16]];
export const ENGINE = (i, T) => { const [sd, stop, late] = ENGINES[i], t1 = W(228) + 0.1 + late, u = t1 - T, v = 17, br = 0.8; return stop + sd * (u <= 0 ? 0 : u < br ? (v * u * u) / (2 * br) : (v * br) / 2 + v * (u - br)); };
void sm; void track; void PEND;
