// Every place, every car's path and the ONE camera curve, in film time. x = east, z = south, metres. Pure arithmetic: route_check.mjs runs it in node.
//   west bend (centre -26,-20, radius 20) | kid's fence (-23,8) | finish line x = -4 | garage bay (-8,-14) | rug and rival boss (2,-7) | officials' hut (13,-14) | where the winner parks (20,-3.5)
//   the cars run east along z = 0, north round the east bend, back west along z = -40 and round the west bend
import { clamp01, E, END, lerp, LEN, sm, W } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, R = 20, X0 = -26, X1 = 40, HALF = 5, STR = X1 - X0, ARC = Math.PI * R, LAP = 2 * STR + 2 * ARC, LINE = -4;
export const BAY = [-8, -14], FANZ = -11.65, FANY = 0.66, CHIEF0 = [-9.7, -13.2], CHIEF = [-10.2, -10.6], MEC1 = [-8.86, -11.2], MEC2 = [-7.12, -11.25], MEC2G = [-6.95, -14.7], BOSS1 = [-6.2, -10.4], CAN = [-9.52, -11.5], WALLX = -4.0, FROG = [-6.55, -10.75];
export const HUT = [13, -15.4], RBOARD = [13.7, -13.1], OFF1 = [12.2, -12.7], RIV1 = [[15.35, -12.9], [15.95, -12.1], [16.55, -12.95], [17.15, -12.1], [17.75, -12.9]];
export const RUG = [2.65, -6.95], BOSS2 = [1.05, -7.05], EXIT = [6.4, -7.3], LAPMAN = [-5.6, -6.05], FLAGMAN = [-6.3, -6.0];
export const PARK = [20, -3.5], OFF2 = [22.9, -5.2], DIAL = [23.75, -4.3], DIALY = 1.42, CHIEF2 = [21.0, -5.45], MEC1B = [19.25, -5.9], MEC2B = [19.9, -6.0], TRAIL = [12.2, -3.5], CHIEF3 = [14.98, -4.7], KID = [-19, 8.5], FENCE = 7.6, CLOCK = [-4, -2.2], POST = [-4, -7.2], COW1 = [-51.1, -9.75], COW2 = [-52.6, -12.3];
export const RIV2 = [[24.9, -6.9], [25.5, -6.1], [26.1, -6.95], [26.7, -6.1], [27.3, -6.9]];
/** A point s metres along the lap (0 = the west end of the straight), lat metres towards the infield. Returns x, z and the way it points (0 = east, + = towards north). */
export function lane(s, lat = 0) {
  s = ((s % LAP) + LAP) % LAP;
  if (s < STR) return { x: X0 + s, z: -lat, a: 0 };
  if (s < STR + ARC) { const f = (s - STR) / R, r = R - lat; return { x: X1 + r * Math.sin(f), z: -R + r * Math.cos(f), a: f }; }
  if (s < 2 * STR + ARC) return { x: X1 - (s - STR - ARC), z: -2 * R + lat, a: Math.PI };
  const f = (s - 2 * STR - ARC) / R, r = R - lat; return { x: X0 - r * Math.sin(f), z: -R - r * Math.cos(f), a: Math.PI + f };
}
const B0 = 2 * STR + ARC;                       // where the west bend begins
export const bend = (f) => B0 + R * f - LAP;    // s of an angle in the west bend (0 = north end, PI = the straight), just before the line's own lap
export const EV = {
  clunk: W(5) + 0.02, spin: W(8), drop: W(20), rev: W(27), squat: W(30), cut: W(34) - 0.05, lid: W(43) + 0.05, no: W(76), ok: W(82), race: W(93), unroll: [W(97), W(101) + 0.15],
  slide: W(117), pass: W(123) + 0.1, by: W(125) - 0.2, flap: W(127), dust: W(134), oil0: W(141) - 0.15, oil1: W(144) + 0.1, gas: W(161), scream: W(164), air: W(167), stick: W(175), sip: W(181), crush: W(188), win: W(192), n34: W(194), dial: W(199), fair: W(213) - 0.05, push0: W(222) - 0.95, push1: W(228) + 0.15, lid2: W(230), roll: W(238) - 0.1,
};
/** The racing cars: [T, s, lat] keys. Slip = how far the nose hangs off the way it is going. */
const race = (keys) => curve(keys);
const fanA = race([[33.6, -47, 0.6], [34.5, -31, 1.2], [35.4, -13.6, 1.6], [36.2, 2, 2.4], [37.0, 17.6, 2.6], [37.7, 31, 2.6], [38.8, 56, 0], [40.5, 100, 0]]);
const fanB = race([[43.4, bend(-0.35), 1.6], [45.2, bend(0.10), 1.8], [46.2, bend(0.38), 1.8], [W(161), bend(0.76), 2.0], [48.2, bend(1.16), 2.6], [49.3, bend(1.66), 3.0], [50.3, bend(2.20), 3.0], [W(175) + 0.1, bend(2.58), 2.6], [51.7, bend(Math.PI) + 0.5, 1.2], [52.6, 20, 0.6], [53.4, 50, 0]]);
const fanC = race([[53.6, bend(2.0), 0.8], [54.5, bend(2.9), 0.8], [55.0, 10.5, 1.2], [W(192) + 0.06, 21.0, 1.4], [56.6, 38.5, 2.4], [57.1, 44.6, 3.1], [57.45, 46, 3.5], [58.1, 46, 3.5]]);
/** After the line the winner spins it round for the crowd and stops, nose to the west. */
export const spin = (T) => sm(56.45, 57.4, T);
/** The fan before it is bolted on: its middle, swinging on the chain (T from -1, the end of the film, to the clunk). */
export const fanFree = (T) => { const u = sm(0.15, EV.clunk, T), sw = (1 - u) * 0.07; return [BAY[0] + sw * Math.sin(T * 2.6 + 0.4), lerp(0.84, FANY, sm(0.4, EV.clunk - 0.25, T)), lerp(-10.38, FANZ, u) + sw * 0.6 * Math.cos(T * 2.6)]; };
/** Where the fan car is and which way it points: { x, y, z, a, at: which scene, v } */
export function fanCar(T) {
  if (T < 20.45 || T > LEN) return { x: BAY[0], y: 0, z: BAY[1], a: Math.PI / 2, at: 'bay', v: 0 };
  if (T < 33.6) return { x: EXIT[0], y: 0, z: EXIT[1], a: 0, at: 'exit', v: 0 };
  if (T < 58.1) { const f = T < 42 ? fanA : T < 53.6 ? fanB : fanC, q = f(T), p = lane(q[0], q[1]), d = f(T + 0.02)[0] - f(T - 0.02)[0]; return { ...p, a: p.a + (T > 56 ? Math.PI * spin(T) : 0), y: 0, at: 'race', v: d / 0.04 }; }
  const u = sm(EV.push0, EV.push1, T), x = lerp(PARK[0], TRAIL[0] - 0.1, u), y = 0.55 * sm(17.9, 15.2, x), dr = drive(T); return { x: x + dr, y, z: PARK[1], a: Math.PI, at: T < EV.push0 ? 'park' : 'trailer', v: 0 };
}
/** The van with the trailer rolls away to the west. */
const DR = curve([[EV.roll - 0.9, 0], [EV.roll, -0.5], [W(241), -5.4], [W(246), -12.0], [W(251), -17.5], [END + 0.5, -23], [LEN, -29]]);
export const drive = (T) => (T < EV.roll - 0.9 ? 0 : DR(T)[0]);
const leadK = race([[33.6, -40, 1.0], [34.5, -24.5, 0.6], [35.2, -12, -1.4], [35.7, -5, -4.2], [36.3, 1.5, -5.3], [37.1, 8, -4.8], [38.3, 20, -3.5], [40.4, 60, -1]]), leadS = curve([[34.9, 0], [35.35, 0.5], [35.9, 0.75], [36.6, -0.25], [37.4, 0.1], [38, 0]]);
const oilK = race([[39.8, bend(0.9), -1.0], [41.0, bend(1.62), -1.5], [42.0, bend(2.14), -1.8], [43.0, bend(2.7), -2.6], [44.4, 6, -4], [46.5, 24, -4.2], [47, 26, -4.2]]);
/** Everybody else on the oil: [start angle, speed, lane, swing, phase] */
const SLOW = { green: [2.30, 0.052, -3.0, 0.55, 0.2], pink: [1.98, 0.058, -3.5, 0.7, 2.1], navy: [1.66, 0.062, -2.4, 0.6, 4.0] };
const cowK = race([[40.4, bend(1.0), -2.0], [41.6, bend(1.30), -2.2], [43.2, bend(1.58), -2.8], [44.2, bend(1.86), -4.2], [45.0, bend(1.965), -5.6], [45.5, bend(1.97), -5.75], [54, bend(1.97), -5.75]]);
/** Any other car: { x, z, a, slip } or null when it is nowhere near. */
export function rival(name, T) {
  if (name === 'lead' && T > 33.2 && T < 40.4) { const q = leadK(T), p = lane(q[0], q[1]); return { ...p, slip: leadS(T)[0], v: (leadK(T + 0.02)[0] - leadK(T - 0.02)[0]) / 0.04 }; }
  if (name === 'oil') { if (T < 39.8 || T > 51.8) return null; const q = oilK(T), p = lane(q[0], q[1]); return { ...p, slip: 0.12 * Math.sin(T * 5), v: (oilK(T + 0.02)[0] - oilK(T - 0.02)[0]) / 0.04 }; }
  if (name === 'lead' && T > 21 && T < 33.2) return null;
  if (name === 'lead') { if (T < 40.45 || T > 53.5) return null; const q = cowK(T), p = lane(q[0], q[1]); return { ...p, slip: -0.55 * sm(43.2, 45.0, T) + 0.3 * Math.sin(T * 2) * sm(42, 43, T) * sm(44.6, 43.6, T), v: 1.5 * sm(45.2, 44.4, T) }; }
  const q = SLOW[name]; if (!q || T < 40.45 || T > 53.5) return null; const f = q[0] + q[1] * (T - 43.4) - 0.22 * (43.0 - T) / 1.4 * (T < 43 ? 1 : 0), p = lane(bend(f), q[2] + 0.5 * Math.sin(T * 1.5 + q[4])); return { ...p, slip: q[3] * Math.sin(T * 1.9 + q[4]) * sm(42.6, 43.6, T), v: 2 };
}
export const OIL = [bend(1.45), bend(2.58)];

/** Where everybody stands, by film time: [from, to, x, z]. Used by the scene and by the lens test. Changes happen while the lens is elsewhere. */
export const STAND = {
  mecA: [[0, 20.6, ...MEC1], [28, 33.4, 5.2, -5.15 - 0.95], [57.6, 63.2, ...MEC1B], [70.2, LEN, ...MEC1]], mecB: [[0, 5.5, ...MEC2], [5.5, 20.6, ...MEC2G], [57.6, 63.2, ...MEC2B], [70.2, LEN, ...MEC2]],
  chief: [[0, 9, ...CHIEF0], [9, 20.6, ...CHIEF], [57.6, 63.4, ...CHIEF2], [63.4, 69.6, ...CHIEF3], [70.2, LEN, ...CHIEF0]], boss: [[11.35, 20.6, ...BOSS1], [28.6, 41, ...BOSS2], [68, LEN, 1.3, -6.75]],
  official: [[20.3, 29.3, ...OFF1], [57.6, 63.4, ...OFF2]], ...Object.fromEntries(RIV1.map((p, i) => [`team${i}`, [[20.3, 29.3, ...p], [57.6, 67.5, ...RIV2[i]]]])),
  lapman: [[32, 38, ...LAPMAN]], flagger: [[52, 58, ...FLAGMAN]], kid: [[46, 56, ...KID]],
};
// ================================================================ the camera
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head ([x, z] on the ground, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, f) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** A key that rides with the fan car: metres ahead, to its left, up; looking at a point given the same way. */
const RIDE = (T, p, l, fov = 58, f) => { const c = fanCar(T), at = ([u, v, y]) => [c.x + u * Math.cos(c.a) - v * Math.sin(c.a), y, c.z - u * Math.sin(c.a) - v * Math.cos(c.a)]; return K(T, at(p), at(l), fov, f); };
const F0 = { pos: [-8.0, 1.06, -6.35], look: [-8.0, 0.92, -11.2], fov: 60, f: 3.8 };
export const ROUTE = [
  // 1: the fan swings at the lens and is pushed home; round to the car's side; down to the road
  { ...F0, T: 0 }, K(0.95, [-9.1, 1.03, -7.3], [-8.05, 0.9, -11.2], 60, 4), K(1.3, [-9.15, 1.03, -7.25], [-8.05, 0.9, -11.2], 60, 4), K(W(5) + 0.1, [-7.95, 1.02, -6.35], [-7.98, 0.9, -11.2], 60, 4.6), K(W(6) + 0.1, [-7.8, 1.02, -6.45], [-7.98, 0.9, -11.2], 60, 4.6), K(W(8) + 0.1, [-7.1, 1.03, -7.4], [-7.98, 0.9, -11.3], 60, 3.8), K(W(8) + 0.28, [-7.05, 1.04, -7.4], [-7.98, 0.9, -11.3], 60, 3.8),
  K(W(11) + 0.05, [-4.2, 1.52, -9.9], [-7.7, 0.62, -13.1], 60, 4), K(W(14), [-4.25, 1.52, -10.6], [-7.7, 0.62, -13.2], 60, 4), K(W(17), [-5.2, 1.5, -11.9], [-8.2, 0.92, -13.5], 60, 3), K(W(18), [-5.15, 1.45, -11.85], [-8.2, 0.9, -13.5], 60, 3), K(W(20) + 0.15, [-4.7, 0.55, -11.6], [-7.6, 0.4, -13.0], 60, 2.8), K(W(22) + 0.05, [-4.75, 0.55, -11.5], [-7.6, 0.4, -13.0], 60, 2.8), K(W(24) + 0.05, [-4.3, 0.52, -10.1], [-7.5, 0.4, -12.8], 60, 3.2),
  // 2: back behind the car for the roar; down beside the frog as it squats; wide for the lid, and in
  K(W(27) + 0.05, [-7.5, 1.0, -7.0], [-7.95, 0.9, -11.6], 60, 4.4), K(W(29), [-7.45, 0.98, -7.1], [-7.95, 0.9, -11.6], 60, 4.4), K(W(30) + 0.05, [-6.05, 0.42, -8.4], [-6.95, 0.32, -11.6], 58, 2.6), K(W(33) + 0.2, [-6.15, 0.42, -8.6], [-6.9, 0.32, -11.6], 57, 2.5), K(W(35) + 0.3, [-7.6, 1.36, -4.9], [-7.6, 1.02, -11.2], 64, 5.6), K(W(39), [-7.6, 1.36, -5.0], [-7.6, 1.02, -11.2], 64, 5.6), K(W(42) + 0.2, [-7.62, 1.36, -5.15], [-7.62, 1.03, -11.3], 64, 5.6), K(W(43) + 0.12, [-7.62, 1.36, -5.15], [-7.62, 1.03, -11.3], 64, 5.6),
  // 3: the rival boss: in on the car, in on the word, back with the howl
  KH(W(45) + 0.1, [-6.5, 1.42, -7.2], BOSS1, 0.42, 57, 0), KH(W(49), [-6.45, 1.42, -7.15], BOSS1, 0.42, 57, 0), KH(W(51) + 0.12, [-6.3, 1.42, -8.6], BOSS1, 0.43, 56, 0.05), KH(E(52), [-6.25, 1.42, -8.55], BOSS1, 0.43, 56, 0.05), KH(W(53) + 0.2, [-5.95, 1.42, -7.2], BOSS1, 0.42, 57, 0), KH(E(56) - 0.12, [-5.9, 1.42, -7.3], BOSS1, 0.42, 57, 0.05),
  // 4: the chief mechanic
  KH(W(59) + 0.02, [-9.5, 1.42, -7.5], CHIEF, 0.42, 56, 0.05), KH(W(61), [-9.55, 1.42, -7.45], CHIEF, 0.42, 56, 0.05), KH(W(63) + 0.05, [-10.0, 1.42, -8.85], CHIEF, 0.43, 54, 0.05), KH(E(65) + 0.12, [-10.05, 1.42, -8.8], CHIEF, 0.43, 54, 0.05),
  // 5: along the pit lane to the officials: the rule board, the left half, the right half
  K(W(69) + 0.2, [12.6, 1.48, -8.6], [13.2, 1.2, -13.1], 58, 4.5), K(W(71) - 0.05, [12.7, 1.48, -8.8], [13.2, 1.2, -13.1], 58, 4.4), K(W(72), [12.7, 1.44, -9.7], [12.6, 1.18, -13.1], 56, 3), K(W(75), [12.7, 1.44, -9.75], [12.6, 1.18, -13.1], 56, 2.9), K(W(76) + 0.1, [12.85, 1.44, -9.0], [13.1, 1.18, -13.1], 56, 4), K(W(78), [13.0, 1.44, -9.1], [13.2, 1.18, -13.1], 56, 4), K(W(79) + 0.15, [14.35, 1.44, -10.3], [14.05, 1.18, -13.1], 56, 2.8), K(W(81), [14.35, 1.44, -10.35], [14.05, 1.18, -13.1], 56, 2.7), K(W(83) + 0.05, [13.7, 1.44, -9.4], [13.6, 1.18, -13.1], 57, 3.7),
  // 6: five furious men with papers, and one green flag
  K(W(85) + 0.12, [16.6, 1.5, -6.7], [16.6, 1.08, -12.4], 62, 5.6), K(W(86) + 0.1, [16.6, 1.5, -6.8], [16.6, 1.08, -12.4], 62, 5.5), K(W(87) + 0.1, [16.55, 1.48, -7.4], [16.55, 1.1, -12.4], 61, 4.6), K(E(87) + 0.1, [16.5, 1.48, -7.4], [16.5, 1.1, -12.4], 61, 4.6), KH(W(90) + 0.1, [12.6, 1.46, -8.8], OFF1, 0.42, 58, 0.15), KH(W(91), [12.5, 1.46, -8.9], OFF1, 0.42, 58, 0.15), KH(W(92) + 0.05, [12.5, 1.46, -9.7], OFF1, 0.43, 58, 0.26), KH(E(93) + 0.02, [12.45, 1.46, -9.6], OFF1, 0.43, 58, 0.26),
  // 7: back along the pit lane to the rug
  K(W(96) + 0.05, [2.4, 1.44, -0.7], [2.3, 0.95, -7.0], 62, 6), K(W(98), [2.45, 1.44, -0.9], [2.35, 0.95, -7.0], 62, 6), K(W(101) + 0.05, [2.35, 1.42, -1.65], [2.3, 0.92, -7.0], 62, 5.4), K(W(104), [2.35, 1.42, -1.7], [2.3, 0.92, -7.0], 62, 5.3), KH(W(105) + 0.05, [1.6, 1.42, -3.9], BOSS2, 0.42, 57, 0.12), KH(W(107), [1.55, 1.42, -3.9], BOSS2, 0.42, 57, 0.12), KH(W(108) + 0.05, [1.45, 1.42, -5.0], BOSS2, 0.43, 56, 0.05), KH(E(108) + 0.02, [1.4, 1.42, -4.95], BOSS2, 0.43, 56, 0.05),
  // 8: the lap board; on to the track to see them come; one slides wide, the other goes by the lens
  KH(W(109) + 0.22, [-4.75, 1.42, -2.95], LAPMAN, 0.42, 58, 0.05), KH(W(113), [-4.9, 1.42, -3.15], LAPMAN, 0.42, 58, 0.05), K(34.62, [-13.0, 1.36, 0.9], [-33, 0.8, -3.2], 56, 22), K(35.15, [-17.5, 1.34, 1.3], [-36, 0.75, -0.4], 56, 18), K(35.6, [-17.0, 1.3, 1.5], [-33, 0.7, 1.5], 58, 14), K(36.1, [-12.6, 1.26, 1.5], [-24, 0.6, 1.2], 60, 11), K(36.55, [-7.0, 1.24, 1.5], [-13.8, 0.55, -1.5], 61, 7), K(37.0, [-2.6, 1.24, 1.2], [-7.4, 0.58, -2.6], 62, 5), K(37.35, [0.2, 1.28, 0.2], [-0.9, 0.62, -3.4], 62, 5),
  // 9: into the boss's face with its wind
  K(W(126), [1.7, 1.36, -0.9], [1.9, 0.95, -7.0], 61, 6), K(W(127) + 0.1, [1.7, 1.38, -1.3], [1.8, 0.95, -7.0], 61, 5.6), KH(W(130) + 0.05, [1.3, 1.42, -3.3], BOSS2, 0.42, 58, 0.05), KH(W(133), [1.25, 1.42, -3.45], BOSS2, 0.42, 58, 0.05), KH(W(135) + 0.05, [1.15, 1.42, -4.7], BOSS2, 0.43, 56, 0), KH(E(137) + 0.14, [1.1, 1.42, -4.55], BOSS2, 0.43, 56, 0),
  // 10: west to the bend, with the oil
  K(W(140) + 0.14, [-29.0, 1.7, 3.6], [-41.0, 0.5, -8.0], 60, 12), K(W(141) + 0.1, [-31.0, 1.62, 4.0], [-41.5, 0.35, -6.8], 59, 11), K(W(142) + 0.15, [-36.4, 1.4, 3.2], [-43.0, 0.2, -5.6], 58, 8), K(E(145) + 0.02, [-37.0, 1.38, 3.2], [-43.5, 0.25, -6.0], 58, 8),
  // 11: along everybody who tiptoes
  K(W(148) - 0.05, [-41.8, 1.52, 1.4], [-43.6, 0.4, -7.2], 60, 8), K(W(149), [-42.4, 1.55, 1.0], [-44.2, 0.4, -8.0], 60, 8), K(W(151) + 0.02, [-46.3, 1.62, -2.2], [-49.5, 0.72, -9.0], 60, 7), K(W(152) + 0.1, [-46.45, 1.66, -2.6], [-49.6, 0.74, -9.1], 60, 7),
  // 12: over their heads to the fan car, nose to nose with its driver
  RIDE(W(157), [5.0, -0.5, 1.7], [0.2, 0, 0.72], 56, 4.6), RIDE(W(158) + 0.1, [4.6, -0.5, 1.42], [0.15, 0, 0.72], 56, 4.3), RIDE(W(159) + 0.12, [3.1, -0.5, 1.24], [0.1, 0, 0.74], 54, 3), RIDE(W(161), [3.0, -0.7, 1.2], [0.1, 0, 0.74], 53, 2.9),
  // 13: back along its side to the fan; low along the skirt; up as it sticks
  RIDE(47.52, [2.5, -2.8, 1.12], [0.0, 0, 0.6], 58, 3), RIDE(47.95, [-2.0, -3.3, 1.02], [-1.5, 0, 0.6], 58, 3), RIDE(W(164) + 0.25, [-4.9, -1.0, 0.95], [-2.0, 0, 0.66], 57, 3), RIDE(W(166) - 0.1, [-4.8, -1.25, 0.9], [-2.0, 0, 0.62], 57, 3), RIDE(W(167) + 0.32, [-3.6, -2.3, 0.62], [-1.9, 0, 0.44], 58, 2.8), RIDE(W(168) + 0.2, [-1.7, -2.95, 0.44], [-1.5, 0, 0.3], 58, 2.9), RIDE(W(171), [0.3, -2.95, 0.46], [-0.4, 0, 0.3], 58, 2.7), RIDE(W(174), [1.0, -2.9, 0.6], [0, 0, 0.36], 58, 3), RIDE(W(175) + 0.2, [4.6, -2.7, 1.3], [0, 0.4, 0.5], 60, 5),
  // 14: the child with the juice box
  KH(W(177) + 0.1, [-19.0, 1.32, 13.0], [KID[0], 1.12, KID[1]], 0.42, 57, 0), KH(W(179), [-19.0, 1.3, 12.7], [KID[0], 1.12, KID[1]], 0.42, 57, 0), KH(W(180) + 0.05, [-18.85, 1.28, 10.95], [KID[0], 1.12, KID[1]], 0.41, 54, 0), KH(W(184), [-18.75, 1.28, 11.3], [KID[0], 1.12, KID[1]], 0.41, 54, 0), KH(W(188), [-18.4, 1.28, 10.2], [KID[0], 1.12, KID[1]], 0.41, 54, 0), KH(E(188) - 0.15, [-18.2, 1.3, 10.3], [KID[0], 1.12, KID[1]], 0.41, 54, 0),
  // 15: to the finish line, the flag, the clock over the empty track
  K(W(191) + 0.02, [2.6, 1.7, 4.4], [-13, 1.2, -1.5], 60, 12), K(W(192) + 0.05, [2.4, 1.7, 3.6], [-6.4, 1.2, -3.2], 60, 9), K(W(194) - 0.05, [2.6, 1.66, 2.2], [-4.2, 3.0, -2.2], 60, 8), K(W(195) - 0.1, [2.5, 1.66, 2.1], [-4.2, 3.1, -2.2], 60, 8), K(W(195) + 0.3, [1.2, 1.62, 1.3], [-4.2, 3.3, -2.2], 58, 6.5),
  // 16: round to the winner's car and the dial
  K(57.3, [9.5, 1.58, 1.9], [19.6, 0.72, -3.0], 60, 9),   K(W(198) - 0.1, [23.3, 1.48, 0.7], [23.35, 1.12, -4.9], 60, 5), K(W(199), [23.3, 1.48, 0.55], [23.35, 1.12, -4.9], 60, 5), K(W(200) + 0.05, [23.45, 1.46, -0.7], [23.42, 1.16, -4.9], 58, 3.8), K(W(203) + 0.2, [23.45, 1.46, -0.65], [23.42, 1.16, -4.9], 58, 3.8), K(W(204) + 0.25, [22.5, 1.5, 1.35], [22.45, 1.06, -4.6], 61, 5.8), K(W(209), [22.4, 1.5, 1.25], [22.35, 1.04, -4.6], 61, 5.8), K(W(212) + 0.02, [20.3, 1.46, -0.3], [20.15, 1.02, -5.6], 60, 5.2), K(E(213) - 0.03, [20.3, 1.46, -0.25], [20.15, 1.02, -5.6], 60, 5.2),
  // 17: the five again; then the car goes up on the trailer
  K(W(216) + 0.15, [26.1, 1.48, -0.6], [26.1, 1.02, -6.5], 62, 5.8), K(W(218), [26.1, 1.48, -0.75], [26.1, 1.02, -6.5], 62, 5.7), K(W(219) + 0.2, [25.9, 1.48, -1.6], [25.9, 1.04, -6.5], 62, 4.9), K(E(219) + 0.1, [25.6, 1.48, -1.5], [25.6, 1.04, -6.5], 62, 4.9), K(W(223), [18.4, 1.5, 2.2], [17.2, 0.8, -3.6], 60, 6), K(E(226), [15.2, 1.5, 2.0], [13.6, 0.92, -3.6], 60, 6), K(W(229), [15.0, 1.5, 1.6], [14.4, 0.98, -3.9], 60, 5.6), K(W(230) + 0.1, [15.1, 1.48, 0.3], [14.85, 1.1, -4.0], 58, 4.3), K(W(233), [15.15, 1.48, 0.35], [14.85, 1.1, -4.0], 58, 4.3), K(W(234) + 0.05, [15.8, 1.48, -0.6], [14.7, 1.14, -3.9], 57, 3.5), K(E(235) - 0.05, [15.9, 1.48, -0.6], [14.6, 1.14, -3.9], 57, 3.5),
  // 18: behind it as it rolls home; the boss and his carpet
  K(W(238) + 0.05, [16.8, 1.48, -2.0], [13.6, 1.1, -3.7], 58, 3.8), K(W(241) + 0.05, [12.6, 1.46, -3.6], [8.4, 1.06, -3.7], 58, 4.4), K(W(244) + 0.05, [9.7, 1.44, -4.5], [5.0, 1.05, -3.8], 58, 5), K(W(246), [8.2, 1.44, -4.6], [3.2, 1.05, -3.9], 58, 5), KH(W(249) + 0.15, [6.1, 1.42, -4.9], [1.3, 1.36, -6.75], 0.42, 58, 0), KH(W(250) + 0.1, [5.9, 1.42, -4.95], [1.3, 1.36, -6.75], 0.42, 58, 0), KH(W(251) + 0.22, [4.7, 1.42, -5.35], [1.3, 1.36, -6.75], 0.42, 58, 0.05), KH(W(253), [4.6, 1.42, -5.35], [1.3, 1.36, -6.75], 0.42, 58, 0.05), KH(END + 0.35, [4.1, 1.42, -5.55], [1.3, 1.36, -6.75], 0.43, 57, 0.05), K(END + 0.78, [0.0, 1.3, -3.7], [-4.6, 1.1, -8.6], 59, 5), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over about half a second (a Gaussian, SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.13;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, RR = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * RR + 1 }, (_, i) => Math.exp(-0.5 * ((i - RR) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[4 - 1] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * RR }, (_, i) => ext((i - RR) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * RR; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void mid;
