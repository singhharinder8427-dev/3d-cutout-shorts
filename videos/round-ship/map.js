// Every place, where the ships are, and the ONE camera curve, in film time. Pure arithmetic: route_check.mjs runs it in node.
// THE SHIP'S FRAME: the round ship lies at (0, 0) all film long and the world comes to her: the fjord slides away when she sails, the ice closes in round her,
// and the fjord comes back. x = east, z = south (north is -z), y = up, water at y = 0. Metres.
//   Fjord: quay east of her (x > 5, top y 1.3, z -27..14; the rival stands at its north end), slipway south of her (x -5..5, z 12 and on, rising).
//   Round ship: 18 long, 8.4 wide, deck 1.7 and rail 2.6 above the water, keel 2.4 under it. Foremast z -6, windmill (-2.1, -4.2), mainmast z -2, table z 1.2, mizzen z 7.7.
import { clamp01, E, END, LEN, lerp, sm, track, W, hash } from './time.js';
import { curve } from './curve.js';

export const HEAD = 1.36, QY = 1.3, DECK = 1.7, RAIL = 2.6, KEEL = 2.4, LIFT = 1.8, SLOPE = 0.16, SLIPZ = 12;
/** She floats high while she is empty: at the launch, and when the food is eaten. */
export const HIGH = 0.85;
export const EV = {
  hit: 0.22,                         // the mallet knocks the last chock out
  tub: W(17) - 0.05,                 // the coconut goes into the tub of ice
  stuck: W(20) + 0.16,               // two blocks of ice clamp it
  bow: W(23) + 0.1,                  // the bow meets the water
  wave: W(29) + 0.12,                // the wave falls on the rival
  drain: W(33),
  net: W(52) - 0.1, netDown: W(53) + 0.75,
  crush: W(58) + 0.05,               // the paper ship on the chart
  sail: W(63),                       // the fjord begins to slide away
  page: W(87),
  toss: W(107) + 0.3, catch: W(111) + 0.12,
  slide: W(124), crash: W(126) + 0.1,
  close0: W(128) + 0.1, close1: W(133) - 0.1,
  crack: W(136) + 0.06, leap: W(142) + 0.02,
  climb0: W(148) - 0.35, climb1: W(156) + 0.15,
  slip: W(160), under: W(163), lift0: W(166), lift1: W(169) + 0.35,
  soap: W(182) + 0.05, mouth: W(182) + 0.82,
  up0: W(186), up1: W(191) - 0.02, give: W(191) + 0.12,
  lamps: W(211) - 0.1,
  open: W(218), drop: W(221) + 0.08,
  flip: W(216) + 0.1, swap: W(224) + 0.36, dock: W(228) + 0.32, plank0: W(228) - 0.12, plank1: W(229) - 0.04, home: W(222), furl0: W(227) + 0.1, furl1: W(230) + 0.1,
};
// ---------------------------------------------------------------- the round ship
/** How far the hull has come down the slip: its middle's z. */
export const slipZ = track([[-3.0, 31.6], [0.12, 31], [3.2, 27.2], [W(21), 22.6], [EV.bow, 20.6]]);
const RUN = (() => { const c = curve([[0, 31], [1.2, 30.2], [3.2, 27.6], [5.6, 23.6], [EV.bow, 20.6], [EV.bow + 0.75, 13.5], [EV.bow + 1.6, 4.6], [EV.bow + 2.6, 0.7], [EV.bow + 3.8, 0]]); return (T) => c(T)[0]; })();
export const heaveSea = track([[EV.sail, 0], [W(96), 0.25], [W(115), 0.45], [W(127), 0.45], [EV.close1, 0]]);
const rollKeys = curve([[W(110), 0], [W(114), 0.05], [W(117), -0.13], [W(120), 0.2], [W(122) + 0.05, -0.27], [W(124) + 0.2, 0.40], [E(127), 0.32], [W(129), -0.12], [W(130), 0.06], [EV.close1, 0]]);
/** Where the round ship is: y, z of her middle, roll (+ = port side down), pitch, yaw. */
export function ship(T) {
  if (T < EV.bow + 3.8) {
    const z = RUN(T), on = sm(6, 21, z), y = lerp(HIGH, KEEL + SLOPE * (z - SLIPZ) + 0.25, sm(1, 19, z)), t = T - EV.bow;
    const bob = t > 0.5 ? 0.42 * Math.exp(-(t - 0.5) * 0.7) * Math.sin((t - 0.5) * 3.4) : 0, r = t > 0.8 ? 0.2 * Math.exp(-(t - 0.8) * 0.28) * Math.sin((t - 0.8) * 2.7) : 0;
    return { y: y + bob, z, roll: r, pitch: -SLOPE * on * 0.98 - (t > -0.2 ? 0.17 * Math.exp(-Math.max(0, t - 0.4) * 0.9) * sm(-0.2, 0.4, t) * Math.cos(Math.max(0, t - 0.4) * 3.2) : 0), yaw: 0 };
  }
  const t0 = EV.bow + 3.8, load = sm(EV.netDown - 0.05, EV.netDown + 0.35, T), h = heaveSea(T), k = 1 - sm(t0, W(47), T);
  let y = lerp(HIGH, 0, load) - (load > 0 ? 0.16 * Math.exp(-(T - EV.netDown) * 2.2) * Math.sin((T - EV.netDown) * 6) * (T > EV.netDown ? 1 : 0) : 0) + h * 0.5 * Math.sin(T * 1.9), z = 0;
  let roll = 0.2 * Math.exp(-3 * 0.28) * Math.sin((T - EV.bow - 0.8) * 2.7) * k + (T > W(110) && T < EV.close1 ? rollKeys(T)[0] : 0.03 * h * Math.sin(T * 1.6)), pitch = 0.05 * h * Math.sin(T * 1.7 + 1), yaw = 0;
  if (T > W(115)) pitch *= 1 - sm(W(115), W(119), T);
  if (T > EV.close1) {
    const up = sm(EV.lift0, EV.lift1, T) - sm(EV.drop, EV.drop + 0.26, T), q = T - EV.close1, sq = q < 7 ? 0.012 * Math.sin(T * 23) * (1 - sm(0, 1.2, q)) : 0;
    y = LIFT * up + HIGH * sm(EV.drop, EV.swap, T) + (T > EV.lift0 && T < EV.lift1 + 1 ? 0.05 * Math.sin((T - EV.lift0) * 13) * (1 - sm(EV.lift0, EV.lift1 + 0.6, T)) : 0);
    roll = sq + 0.075 * up * (1 + 0.9 * (1 - sm(EV.lift1, EV.lift1 + 0.7, T)) * Math.sin((T - EV.lift0) * 3)); pitch = -0.035 * up;
    const d = T - EV.drop - 0.26; if (d > 0) { y += -0.5 * Math.exp(-d * 1.5) * Math.sin(d * 5.2) + 0.08 * Math.sin(T * 1.8) * sm(0, 1.5, d) * (1 - sm(EV.dock - 0.6, EV.dock, T)); roll += 0.12 * Math.exp(-d * 0.9) * Math.sin(d * 4.2); const n = T - EV.dock; if (n > 0) { pitch += 0.045 * Math.exp(-n * 1.7) * Math.sin(n * 5.5); y += 0.10 * Math.exp(-n * 1.5) * Math.sin(n * 5.5 + 1.2) * sm(0, 0.15, n); } }
    yaw = T > EV.flip ? Math.PI : 0;      // turned round while the lens looks at the boards of the years: she comes home bow first
  }
  return { y, z, roll, pitch, yaw };
}
/** A point of the ship (ship metres, deck at y DECK) in the world. Same order as three.js 'YXZ'. */
export function onShip(T, [px, py, pz]) {
  const s = ship(T), cr = Math.cos(s.roll), sr = Math.sin(s.roll), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
  const x1 = px * cr - py * sr, y1 = px * sr + py * cr, y2 = y1 * cp - pz * sp, z2 = y1 * sp + pz * cp;
  return [x1 * cy + z2 * sy, y2 + s.y, -x1 * sy + z2 * cy + s.z];
}
// ---------------------------------------------------------------- the sharp ship: at the quay, racing beside us, in the ice
export const SHARP = { L: 21, B: 2.4, deck: 2.0, rail: 2.85, x: -9.7 };
const SR = curve([[W(94), -11.8, 30], [W(97), -11.2, 13], [W(101), -10.1, 3.5], [W(104), -9.8, 0.4], [W(115), -9.7, 0], [W(128), -9.7, 0], [LEN, -9.7, 0]]);
export const sharp = (T) => { const [x, z] = SR(T), h = heaveSea(T); return { x, z, seen: T > W(94) && T < W(172), y: h * 0.5 * Math.sin(T * 1.7 + 2), roll: 0.07 * h * Math.sin(T * 1.5), crack: sm(EV.crack, EV.crack + 0.5, T), fold: sm(EV.crack, EV.crack + 1.5, T), sink: sm(E(144) + 0.5, W(166), T) }; };
// ---------------------------------------------------------------- what comes and goes: the fjord (its offset), the ice (how far each field still is from the ships)
/** The last ten metres of the way home, 0..1: slower and slower, to a stop. The rest of the voyage passes while the lens looks up into the falling sails (EV.swap: nothing at or below the horizon is in the picture). */
const homeway = (T) => { const u = clamp01((T - EV.swap) / (EV.dock - EV.swap)); return 1 - (1 - u) ** 2; };
export const fjord = (T) => { const a = T - EV.sail; if (a <= 0) return [0, 0]; if (T < W(140)) return [0, 0.9 * a * a + 1.4 * Math.max(0, a - 3) ** 2.35]; return [0, 10 * (1 - homeway(T))]; };
export const fjordSeen = (T) => T < EV.close0 + 0.3 || T > EV.swap;
/** The spring haze that hides the fjord until she is near: 1 = thick .. 0 = clear. */
export const haze = (T) => (0.35 * sm(EV.open, EV.drop + 0.2, T) + 0.65 * sm(EV.drop + 0.35, EV.swap - 0.05, T)) * (1 - sm(EV.swap + 0.08, EV.dock - 0.3, T));
export const iceGap = (T) => (T < W(170) ? 34 * (1 - sm(EV.close0 - 0.2, EV.close1 + 0.02, T) ** 0.8) : 0) + 1.1 * sm(EV.open, EV.drop, T) + 1.5 * sm(EV.drop + 0.1, EV.swap + 0.3, T);
export const iceZ = () => 0;
export const iceSeen = (T) => T > W(123) && T < EV.swap;
// ---------------------------------------------------------------- people's places
export const EXPL1 = [5.95, 13.1], TUB = [6.8, 12.75], WRIGHT = [-5.75, 21.2], PIN = [-4.75, 21.5], RIVAL = [5.5, -12], CLERK = [8.35, 3.7], STACKS = [12.3, 11.2, 10.1, 9, 7.9].map((x) => [x, 7.6]);
export const TABLE = [0, DECK + 0.76, 1.2], CREW7 = [[3.0, 2.95], [3.1, 2.1], [3.05, 3.8]], RX = -7.95, EXP8 = [-3.35, 0.2];
export const RAILERS = [[3.1, -3.15], [3.3, -2.2], [3.0, -4.05], [3.45, -1.25]], COOK = [3.35, 0.7], LADDER = [3.72, -4.0], FOOT = [5.15, 0.75, -4.0], BOARD = [11.4, -11.6], LOUNGE = [7.4, -8.7];
export const COOK9 = [-1.8, 0.75], GANG = { a: [1.5, 3.8, -8.3], b: [5.5, QY, -12.3] }, CRANE = [10.6, 12.2], MILL = [-2.1, -4.2, 6.9];
export const landY = (x, z) => (z > SLIPZ ? SLOPE * (z - SLIPZ) : 0) + (Math.abs(x) > 5 ? 0.35 * sm(5, 9, Math.abs(x)) : 0);
/** The soap: straight up out of the fists, over the rail, down into the open mouth. */
export const soapAt = (T) => { const a = onShip(T, [COOK[0] + 0.12, DECK + 1.35, COOK[1]]), b = [FOOT[0] + 0.06, FOOT[1] + 1.25, FOOT[2]], u = clamp01((T - EV.soap) / (EV.mouth - EV.soap)); return [lerp(a[0], b[0], u ** 1.3) + 1.3 * Math.sin(Math.PI * u) * 0.8, lerp(a[1], b[1], u) + 4 * 1.5 * u * (1 - u) + 1.1 * u * (1 - u) * (1 - 2 * u), lerp(a[2], b[2], u)]; };
export const spoonAt = (T) => { const a = [RX + 0.75, SHARP.deck + 1.5, 0.2], b = onShip(T, [EXP8[0] - 0.7, DECK + 1.45, EXP8[1]]), u = clamp01((T - EV.toss) / (EV.catch - EV.toss)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 4 * 1.0 * u * (1 - u), lerp(a[2], b[2], u)]; };
export const rivalUp = (T) => { const u = clamp01((T - EV.up0) / (EV.up1 - EV.up0)), n = 7, q = u * n, i = Math.floor(q), s = Math.min(1, (i + sm(0.1, 0.9, q - i)) / n), top = onShip(T, [LADDER[0] - 0.1, DECK + 0.35, LADDER[1]]); return [lerp(FOOT[0] - 0.35, top[0], s), lerp(FOOT[1], top[1], s), FOOT[2]]; };

/** The round rival on the gangway: down on "gangway", on the quay before "as round". */
export const gangAt = (T) => { const u = clamp01((T - W(230)) / (W(235) + 0.15 - W(230))); return [0, 1, 2].map((i) => lerp(GANG.a[i], GANG.b[i], u)); };

// ================================================================ the camera
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
/** Aim so that the head sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). head = [x, y of the floor, z]. */
const KH = (T, pos, foot, frac = 0.42, fov = 56, dx = 0, f) => { const h = [foot[0], foot[1] + HEAD, foot[2]], ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov, f ?? d); };
const q = ([x, z]) => [x, QY, z], dk = ([x, z], lift = 0) => [x, DECK + lift, z];
const F0 = { pos: [-7.7, 3.1, 16.9], look: [-5.45, 3.05, 22.0], fov: 60, f: 4.8 };
export const ROUTE = [
  // 1: the last chock; along the bow over the water to the explorer and his coconut; down to the tub
  { ...F0, T: 0 }, K(W(2), [-7.2, 3.1, 16.0], [-4.3, 3.15, 22.4], 60, 6), K(W(5), [5.2, 3.05, 7.2], [4.2, 3.0, 14.5], 58, 6.5), KH(W(8) - 0.05, [8.6, 3.0, 9.35], q(EXPL1), 0.44, 56, 0.55), KH(W(10) + 0.2, [8.5, 2.98, 9.5], q(EXPL1), 0.44, 56, 0.55),
  K(W(13), [8.0, 2.9, 10.35], [6.45, 2.45, 13.0], 55, 3), K(W(16), [7.86, 2.87, 10.58], [6.44, 2.42, 12.99], 55, 3), K(W(20), [7.5, 2.8, 11.1], [6.42, 2.3, 12.95], 54, 2), K(W(21) + 0.1, [7.5, 2.8, 11.05], [6.42, 2.3, 12.95], 54, 2),
  // 2: up, and the bow goes in; ahead of the wave to the north end of the quay, where the rival stands
  K(W(24) + 0.08, [8.5, 3.25, 6.6], [1.7, 2.2, 11.4], 64, 9), K(W(25) - 0.02, [9.0, 3.3, 3.0], [1.4, 2.2, 6.4], 66, 9), KH(W(29) - 0.12, [6.7, 3.0, -17.0], q(RIVAL), 0.38, 62, 0.35), KH(W(31) + 0.1, [6.6, 2.98, -17.1], q(RIVAL), 0.38, 62, 0.35), KH(W(34), [6.3, 2.72, -16.0], q(RIVAL), 0.33, 60, 0.1), KH(W(35) + 0.25, [6.25, 2.7, -15.9], q(RIVAL), 0.33, 60, 0.1),
  // 3: his face; back and out over the water, until the whole round bowl stands beside him
  KH(W(36) + 0.02, [6.0, 2.8, -15.3], q(RIVAL), 0.41, 56, 0.1), KH(W(39), [5.9, 2.82, -15.3], q(RIVAL), 0.41, 56, 0.15), K(W(42) - 0.02, [4.5, 2.95, -17.4], [1.25, 2.15, 0], 81, 5.4), K(E(43), [4.45, 2.95, -17.4], [1.2, 2.15, 0], 81, 5.4), K(E(45), [5.4, 2.955, -16.9], [3.6, 2.2, 0], 71, 6), K(E(45) + 0.26, [9.2, 2.955, -11.6], [7.6, 2.5, 0.5], 63, 12),
  // 4: round to the quay behind us: five years of food; the last net swings over to her deck
  KH(W(47) + 0.05, [10.2, 2.95, -1.0], q(CLERK), 0.40, 58, -0.8), KH(W(49), [10.2, 2.95, -0.6], q(CLERK), 0.40, 58, -0.85), K(W(50), [10.3, 3.0, -0.4], [10.0, 2.45, 7.6], 62, 8), K(W(51) + 0.05, [10.2, 3.16, -0.75], [9.9, 2.6, 7.55], 62, 8), K(W(53), [8.2, 5.4, -3.4], [3.2, 5.2, 4.2], 63, 9), K(EV.netDown, [4.6, 7.0, -2.6], [0.6, 2.6, 3.6], 62, 8),
  // 5: down onto the chart: Siberia, and along the drift to Greenland
  K(W(56) + 0.02, [0.75, 4.5, 3.1], [0.2, 2.5, 0.95], 50, 2.6), K(W(58) - 0.02, [0.5, 3.75, 2.45], [0.2, 2.5, 0.92], 47, 1.8), K(W(62), [0.38, 3.74, 2.5], [0.14, 2.5, 0.96], 47, 1.8), K(W(65), [0.15, 3.73, 2.7], [0.0, 2.5, 1.08], 48, 1.9), K(W(67) + 0.1, [-0.25, 3.72, 2.8], [-0.34, 2.5, 1.32], 47, 1.9), K(E(71), [-0.36, 3.7, 2.75], [-0.42, 2.5, 1.38], 46, 1.8),
  // 6: up to his face; his half coconut goes over the pole
  K(W(74), [0.3, 3.75, 4.55], [0.15, 2.66, 0.2], 56, 4.4), K(W(76), [0.36, 3.74, 4.38], [0.2, 2.66, 0.2], 56, 4.4), K(W(80), [0.15, 3.7, 3.95], [0.05, 2.66, 0.2], 56, 3.8), K(E(84), [-0.1, 3.68, 3.9], [-0.05, 2.68, 0.2], 56, 3.8),
  // 7: round to the three at the rail with the magazine
  K(W(87) + 0.05, [-1.75, 3.5, 3.3], [3.0, 2.72, 2.95], 60, 4.8), K(W(88) + 0.25, [-1.7, 3.49, 3.28], [3.0, 2.72, 2.95], 60, 4.8), K(W(92) + 0.02, [0.45, 3.2, 2.98], [3.0, 2.62, 2.95], 55, 2.6), K(W(94), [0.48, 3.19, 2.98], [3.0, 2.62, 2.95], 55, 2.6), K(W(95) + 0.2, [-1.5, 3.17, 3.0], [3.0, 2.7, 2.95], 59, 4.6), K(E(95), [-1.55, 3.17, 3.02], [3.0, 2.7, 2.95], 59, 4.6),
  // 8: over the rail and ahead of both bows; back in between them; to his face
  K(W(98) - 0.02, [-5.0, 5.0, -5.0], [-3.2, 3.8, 3.5], 62, 9), K(W(100) + 0.05, [-3.0, 6.0, -26.0], [-4.9, 4.6, 0], 62, 24), K(W(102) + 0.1, [-4.0, 5.9, -25.0], [-5.0, 4.5, 0], 62, 23), K(W(107), [-5.9, 4.55, -9.0], [-5.75, 3.75, 0.2], 62, 9), K(EV.catch, [-5.8, 4.5, -8.6], [-5.7, 3.7, 0.2], 62, 8.6), KH(W(112) + 0.05, [-6.1, 4.2, -3.55], [RX, SHARP.deck, 0.2], 0.42, 56, 0.1), KH(E(114) + 0.1, [-6.12, 4.18, -3.5], [RX, SHARP.deck, 0.2], 0.42, 56, 0.1),
  // 9: along the gap and over her rail to the table on deck
  K(W(116) + 0.12, [-5.3, 4.16, 1.6], [-0.9, 3.0, 0.6], 62, 5), K(W(118) + 0.1, [-0.4, 4.0, 5.9], [0.0, 2.5, 0], 62, 5.6), K(W(121), [0.1, 3.75, 5.6], [0.0, 2.6, 0], 62, 5.4), K(W(123), [-0.18, 3.74, 5.82], [-0.3, 2.54, 0.1], 62, 5.4), K(W(125), [-0.75, 3.7, 6.2], [-1.2, 2.35, 0.4], 65, 5.6), K(E(127), [-0.7, 3.7, 6.2], [-1.25, 2.35, 0.4], 65, 5.6),
  // 10: up and out over the stern: ice from both sides
  K(W(128) + 0.12, [2.9, 4.4, 7.0], [-1.6, 2.0, -0.5], 64, 9), K(W(129) + 0.12, [5.6, 9.0, 11.6], [-3.4, 0.8, -3.0], 64, 16), K(W(131) + 0.1, [4.6, 15.5, 17.5], [-4.4, 0, -4.5], 64, 28), K(E(132), [4.0, 16.0, 17.6], [-4.7, 0, -4.4], 64, 28),
  // 11: down beside the sharp one
  K(W(135), [-19.6, 9.0, 5.0], [-9.7, 2.2, -0.5], 62, 14), K(EV.crack, [-21.3, 4.2, -9.0], [-9.9, 3.5, -0.8], 65, 14), K(W(139), [-21.0, 4.0, -9.3], [-9.9, 3.4, -0.7], 65, 14), K(W(141), [-21.0, 3.9, -9.4], [-10.1, 3.3, -0.7], 65, 14), K(W(143), [-19.6, 3.0, -8.6], [-11.8, 2.4, -0.8], 62, 9), K(E(144) + 0.1, [-19.6, 2.9, -8.7], [-12.0, 2.2, -0.9], 62, 9),
  // 12: round both bows to her other side; up with the ice to the rail
  K(W(145) + 0.3, [-9.5, 2.75, -21.5], [-3.2, 2.6, -8.0], 63, 14), K(W(148) + 0.05, [8.4, 1.9, -13.2], [3.0, 1.9, -4.2], 60, 10), K(W(150), [9.0, 1.85, -9.2], [3.3, 1.9, -3.4], 58, 7.4), K(W(151), [8.94, 2.2, -8.75], [3.27, 2.05, -3.33], 58, 7.4), K(W(154), [8.7, 3.5, -7.4], [3.1, 2.62, -2.9], 57, 6.6), K(E(156), [8.6, 3.55, -7.2], [3.1, 2.62, -2.9], 57, 6.6),
  // 13: the ice lets go of the wood; down and under; up with her
  K(W(159), [8.1, 3.55, -6.5], [3.3, 2.3, -2.9], 56, 5.8), K(W(162), [8.1, 3.53, -6.45], [3.35, 2.2, -2.9], 56, 5.8), K(W(164), [9.5, 1.72, -7.3], [3.0, 0.75, -2.4], 60, 7.6), K(E(164), [9.6, 1.70, -7.4], [3.0, 0.75, -2.4], 60, 7.6), K(W(168), [6.4, 2.1, -17.0], [0.0, 2.7, -2.0], 66, 14), K(EV.lift1, [6.0, 2.5, -17.8], [-0.1, 2.8, -2.0], 66, 14),
  // 14: up to the cook at the rail; after the soap
  KH(W(172), [7.5, 5.35, -1.1], [COOK[0], DECK + LIFT + 0.3, COOK[1]], 0.42, 56, 0), KH(W(174), [7.45, 5.36, -1.05], [COOK[0], DECK + LIFT + 0.3, COOK[1]], 0.42, 56, 0), KH(W(177), [6.65, 5.4, -0.45], [COOK[0], DECK + LIFT + 0.3, COOK[1]], 0.42, 55, 0), KH(E(178), [6.42, 5.42, -0.6], [COOK[0], DECK + LIFT + 0.3, COOK[1]], 0.42, 55, 0), KH(W(181), [6.6, 5.42, -0.55], [COOK[0], DECK + LIFT + 0.3, COOK[1]], 0.47, 56, 0),
  // 15: down to the man it lands on; up with him
  (() => { const T = EV.soap + 0.28, s = soapAt(T); return K(T, [7.7, 5.3, -1.4], [s[0], s[1] - 0.5, s[2]], 60, 4); })(), KH(EV.mouth - 0.06, [9.6, 3.3, -3.0], FOOT, 0.38, 58, 0), KH(EV.mouth + 0.22, [9.7, 3.2, -3.1], FOOT, 0.38, 58, 0), K(W(189), [9.3, 4.6, -3.3], [3.9, 3.9, -3.75], 58, 5.6), K(EV.give, [8.5, 5.4, -3.2], [3.4, 4.55, -3.6], 57, 5), K(E(193), [8.3, 5.4, -3.4], [3.35, 4.5, -3.65], 57, 5),
  // 16: the board; her name; out over the ice; up to the mill; back until every lamp is lit
  K(W(195) + 0.3, [10.5, 2.5, -7.2], [11.75, 1.45, -11.6], 58, 4.5), K(W(197) + 1.0, [10.3, 2.3, -7.7], [11.75, 1.4, -11.6], 58, 4), K(W(199) - 0.05, [7.0, 3.05, -11.7], [2.0, 3.8, -7.0], 57, 7), K(W(200) + 0.24, [7.1, 3.1, -11.8], [1.9, 3.75, -7.0], 57, 7), K(W(202), [10.2, 3.1, -14.6], [5.7, 1.25, -8.4], 59, 7.4), K(E(204), [9.8, 3.12, -14.8], [5.5, 1.3, -8.2], 59, 7.4), K(W(207) + 0.12, [5.2, 8.2, -16.2], [-1.6, 7.6, -4.2], 60, 13), K(W(209), [5.2, 8.4, -16.4], [-1.5, 7.6, -4.2], 60, 13), K(W(212), [7.6, 8.6, -21.5], [0.4, 5.0, -2.0], 64, 20), K(E(213), [8.2, 8.6, -22.0], [0.6, 4.9, -2.0], 64, 20),
  // 17: the boards of the years; round to her end: the ice opens, she drops; behind her, and the fjord comes out of the haze
  K(W(215) + 0.12, [9.9, 2.8, -16.1], [11.35, 1.12, -11.6], 58, 4.7), K(W(217) + 0.12, [10.4, 2.6, -15.9], [11.4, 1.15, -11.6], 58, 4.4), K(W(219) + 0.1, [7.4, 3.2, -18.2], [0.9, 2.5, -2.0], 63, 15), K(W(222), [7.1, 3.3, -18.4], [0.8, 2.4, -2.0], 63, 15), K(W(224) + 0.14, [5.0, 3.8, -15.6], [0.7, 14.6, -2.5], 60, 14), K(W(225) + 0.12, [4.5, 4.3, -15.8], [0.6, 14.9, -2], 60, 14), K(W(227) + 0.14, [3.5, 5.6, -21.0], [3.75, 2.75, -6], 65, 14), K(W(229) + 0.02, [3.5, 5.3, -20.6], [3.85, 2.45, -6], 65, 14),
  // 18: down the gangway toward us; the two round shapes side by side; the spoon; then along the quay to the slip of frame 0
  K(W(231) + 0.05, [4.2, 3.6, -16.2], [3.3, 2.75, -8.5], 62, 6), K(W(234), [4.35, 3.3, -16.6], [3.9, 2.4, -8.5], 62, 6), K(W(236) + 0.02, [4.5, 2.95, -17.8], [1.4, 2.1, 0], 79, 5.4), K(E(240), [4.45, 2.93, -17.9], [1.35, 2.1, 0], 79, 5.4), KH(W(242), [5.25, 2.85, -15.5], [GANG.b[0], QY, GANG.b[2]], 0.41, 56, 0), KH(END + 0.45, [5.3, 2.84, -15.45], [GANG.b[0], QY, GANG.b[2]], 0.41, 56, 0), K(END + 0.7, [6.9, 5.0, -11.8], [5.6, 3.4, 6], 63, 14), K(END + 0.98, [9.4, 4.5, -2.5], [4.6, 3.3, 15], 63, 15), K(END + 1.28, [8.6, 3.5, 8.3], [0.2, 3.7, 21.5], 63, 14), K(END + 1.5, [0.2, 3.15, 12.7], [-2.0, 3.7, 22.0], 62, 10), { ...F0, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, j) => v - k.pos[j]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
/** The lens: the landings' curve averaged over a Gaussian (SMOOTH = its width in s), so speed never jumps; the film's end runs into its start. */
const SMOOTH = 0.16;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], H = 120, n = Math.round(LEN * H) + 1, R = Math.round(SMOOTH * 3.2 * H), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * H)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / H)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], g = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * g; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * H, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void hash;
