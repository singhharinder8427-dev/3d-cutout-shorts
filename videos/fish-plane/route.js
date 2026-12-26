// The flight, the mule's walk and ONE camera curve for the whole film, all in film time, so nothing can jump at a beat join.
import { clamp01, E, END, H, LEN, leg1, lerp, MAP, sm, V, W } from './base.js';

/** A smooth curve through [T, ...numbers] keys: shape-preserving cubic (no overshoot, no stop at the keys unless two keys agree). */
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1].toFixed(2)} then ${t[i].toFixed(2)})`);
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}


// ---------------------------------------------------------------- the plane: origin on the ground line under its middle; the nose always points to -x
export const HEADP = [-0.95, 1.9, 0.3];                                       // the pilot's head in the plane (local)
export const EV = { dive: W(149), under: W(150), skim: W(152), lever: W(156), open: W(159) - 0.03, spin: W(107) + 0.05, roll: W(108) + 0.12, sit: W(131), kick: W(226) + 0.02, splash: W(231) + 0.12, toss: W(235), land: W(239) + 0.12, plop: W(31) + 0.03, tie: W(94) };
const F1 = (T) => [58 - 8.4 * T, 22 + 0.12 * Math.sin(T * 2.1), -12];
const F2X = (T) => 8 - 5.5 * (T - 42.5), F2 = curve([[40, 27, 2], [EV.dive - 0.15, 27, 1.5], [EV.skim - 0.05, 18.5, -10], [EV.lever, 18.2, -12.6], [EV.open, 18.2, -13], [52.5, 19, -13.5], [57, 34, -18]]);
/** { x, y, z, pitch, roll, speed, fly } of the plane at film time T (pitch > 0 = nose up). */
export function planeAt(T) {
  const at = (q) => q < 14 ? F1(q) : q < W(66) ? [MAP.p0[0], 0, MAP.p0[1]] : q < 38 ? [MAP.p1[0] - 1.7 * Math.max(0, q - EV.roll) ** 2, 0, MAP.p1[1]] : q < 59 ? [F2X(q), ...F2(q)] : q < 73 ? [40 - 34 * (q - 59.6), 31, -58] : tail(q);
  const [x, y, z] = at(T), parked = T >= 14 && T < 38, vy = parked ? 0 : (at(T + 0.1)[1] - at(T - 0.1)[1]) / 0.2, b = parked ? 0 : 0.015 * Math.sin(T * 2.9) + 0.01 * Math.sin(T * 6.1);
  const speed = T < 14 ? 1 : T < EV.spin ? 0 : T < 38 ? sm(EV.spin, EV.spin + 0.5, T) : 1;
  return { x, y: y + (parked ? 0 : 0.05 * Math.sin(T * 2.3)), z, pitch: 0.05 * vy / (1 + Math.abs(vy) / 10), roll: b, speed, fly: !parked };
}
/** Propeller angle: the integral of its speed. */
export const propAngle = (T) => (T < 14 ? T * 37 : T < EV.spin ? 0.5 : T < 38 ? 0.5 + 37 * Math.max(0, T - EV.spin) ** 2 / (T - EV.spin + 0.6) : T * 37);
/** Where the hatch lets go, in the world. */
export const hatchAt = (T) => { const p = planeAt(T); return [p.x + 0.95, p.y + 0.8, p.z]; };

// ---------------------------------------------------------------- the mule's walks (centre of its body, on the first leg of the trail); the driver leads by 1.75 m
const walkA = (T) => -2.0 - 1.15 * (T - W(65)), walkB = (T) => { const t0 = W(108) - 0.1, t1 = EV.sit - 0.15, x0 = 5.2, v = 1.25; return x0 - v * Math.max(0, Math.min(T, t1) - t0); };
export const muleX = (T) => (T < 30 ? walkA(T) : walkB(T));
export const LEAD = 1.75, muleAt = (T) => { const x = muleX(T); return leg1(x); }, leadAt = (T) => leg1(muleX(T) - LEAD);

// ---------------------------------------------------------------- the camera
export const HEAD = 1.36;
const K = (T, pos, look, fov = 58) => ({ T, pos, look, fov });
/** Aim so that `head` ([x, z] on ground g, or [x, y, z]) sits `frac` of the frame height from the top; dx shifts the aim sideways (+ = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0, g = 0) => { const h = head.length === 2 ? [head[0], g + HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov); };
const rel = (f) => (T, off, look, fov = 58) => { const [x, y, z] = f(T); return { ...K(T, [x + off[0], y + off[1], z + off[2]], [x + look[0], y + look[1], z + look[2]], fov), ride: f, off, look2: look }; };
const KP = rel((T) => { const p = planeAt(T); return [p.x, p.y, p.z]; }), KM = rel(muleAt);
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const FI = MAP.fisher, D1 = MAP.driver, PF = MAP.pilot0, B = MAP.boss, DRP = [-11.8, 21.15], DR0 = [-14.0, 21.1], PL1 = [-10.05, 21.3], B2 = [0.1, 20.6], DOCK = [-30.2, -12.9], DOCKF = [-29.35, -12.2], HUGB = [4.08, -7.3], HUGP = [4.6, -7.22], KD = [6.75, -7.6], MK = [8.2, -7.35], LD = [5.95, -11.6], LEAF = [0.95, -9.8];
const SKY0 = [9, 1.8, -5.5], C0 = [49, 20.2, -6.5], CL = [5.6, H + 5.2, -6.2];
/** After the last word the plane comes in again, in the same place in the picture as in frame 0. */
function tail(T) { const u = T - LEN; return [CL[0] + SKY0[0] - 8.4 * u, CL[1] + SKY0[1], CL[2] + SKY0[2]]; }
const mh = (T, dx = 0) => { const [x, y, z] = leadAt(T); return [x + dx, y + HEAD, z]; };
export const ROUTE = [
  // 1: under the plane as it comes over; along with it to the pilot's window; a look down at the shore
  K(0, C0, [C0[0] + 9, C0[1] + 3.1, C0[2] - 5.5], 62), K(1.0, [46.5, 20.6, -6.0], [49.4, 23.1, -12], 62), KP(2.0, [1.0, -0.6, 6.0], [0.5, 1.0, 0], 62), KP(3.2, [0.2, 1.3, 5.4], [-0.3, 1.6, 0], 60), KP(W(12), [-1.35, 1.8, 3.7], [-0.95, 1.72, 0.3], 56), KP(W(20), [-1.1, 1.8, 3.5], [-0.95, 1.72, 0.3], 56),
  K(W(23) + 0.1, [2.6, 20.6, -3.4], [2.9, 13.0, -6.9], 56),
  // 2: down with one trout to the fisherman's cup
  K(W(25) + 0.1, [0.2, 18.2, -2.4], [-0.6, 13.0, -7.0], 58), KH(W(29) + 0.15, [-1.35, H + 1.5, -3.3], FI, 0.42, 56, 0.1, H), KH(W(31), [-1.35, H + 1.5, -3.5], FI, 0.43, 56, 0.1, H), KH(W(32) + 0.12, [-1.4, H + 1.5, -4.05], FI, 0.43, 56, 0.1, H), KH(W(34) + 0.3, [-1.3, H + 1.5, -4.0], FI, 0.43, 56, 0.1, H),
  // 3: along the shore to the mule driver
  KH(W(35) + 0.12, [2.0, H + 1.5, -3.2], D1, 0.43, 56, 0, H), KH(W(36), [2.1, H + 1.5, -3.35], D1, 0.43, 56, 0, H), KH(W(39), [2.2, H + 1.5, -4.0], D1, 0.44, 56, 0, H), KH(W(41) + 0.05, [2.9, H + 1.5, -2.5], [2.95, -6.9], 0.42, 58, 0, H), KH(W(45) + 0.03, [3.1, H + 1.5, -2.4], [3.0, -6.9], 0.42, 58, 0, H),
  // 4: down beside the waterfall to the tank
  K(W(47) + 0.22, [8.2, 8.5, 13], [12.2, 5.6, 3.6], 60), K(W(49) + 0.1, [10.6, 3.6, 24.4], [13.4, 1.9, 19.9], 59), KH(W(51), [15.4, 1.5, 25.9], [15.45, 21], 0.42, 57), KH(W(55), [15.45, 1.5, 25.3], [15.5, 21], 0.42, 56), KH(E(55) + 0.05, [15.3, 1.5, 25.3], [15.4, 21], 0.42, 56), K(W(59), [12.0, 1.5, 24.6], [11.2, 1.35, 18], 57),
  // 5: the road ends; up the trail to the mule and its cans
  K(W(62) + 0.06, [7.4, 1.5, 20.5], [7.6, 1.25, 16.1], 56), K(W(63) + 0.25, [6.6, 1.6, 20.3], [6.4, 1.5, 15.5], 57), KM(W(67), [-0.7, 1.5, 4.9], [-0.95, 0.95, 0], 60), KM(W(70) + 0.05, [-0.7, 1.45, 4.5], [-0.75, 0.95, 0], 58), KM(W(74) + 0.05, [0.15, 1.5, 2.6], [0.12, 0.98, 0], 52), KM(E(75) + 0.05, [0.2, 1.5, 2.5], [0.14, 0.98, 0], 52),
  // 6: down to the fish office
  K(W(77), [-7.4, 4.7, 18.0], [-11, 2.6, 13.5], 58), KH(W(78) + 0.12, [-12.6, 1.5, 24.9], B, 0.42, 56), KH(W(81), [-12.55, 1.5, 24.3], B, 0.42, 56), KH(W(85) + 0.05, [-12.5, 1.5, 23.75], B, 0.43, 56), KH(W(87) + 0.08, [-11.7, 1.5, 28.6], [-11.7, 21], 0.42, 58), KH(W(90) + 0.06, [-13.3, 1.5, 28.2], [-13.5, 21], 0.42, 58),
  // 7: along to the propeller and the toy parachute
  KH(W(94) + 0.02, [-11.5, 1.5, 24.8], [-11.45, 20.9], 0.42, 56), K(W(97) + 0.08, [-11.05, 1.5, 22.75], [-10.98, 1.3, 20.2], 54), K(W(98) + 0.1, [-11.05, 1.5, 22.8], [-10.98, 1.3, 20.2], 54), KH(W(101) - 0.05, [-10.93, 1.5, 26.2], [-10.95, 21.2], 0.42, 56), KH(E(104), [-10.91, 1.5, 25.95], [-10.92, 21.2], 0.42, 56),
  // 8: along the plane into Saturday; the flag; plane left, mule right
  K(W(106) + 0.02, [-7.6, 1.5, 25.3], [-7.9, 1.45, 19.9], 57), K(W(106) + 0.22, [-7.1, 1.5, 25.4], [-7.4, 1.45, 19.9], 57), K(W(108) + 0.02, [0.6, 1.5, 28.4], [0.0, 1.35, 19.9], 61), K(W(109) + 0.1, [0.65, 1.5, 28.1], [-0.1, 1.35, 19.9], 61), K(W(112) + 0.12, [2.6, 1.5, 22.4], [2.9, 1.25, 15], 58),
  // 9: up the trail beside the cans
  KM(W(116) + 0.05, [-0.8, 1.4, 5.0], [-0.85, 0.95, 0], 58), KM(W(119) + 0.05, [-0.5, 1.4, 4.2], [-0.55, 0.95, 0], 58), KM(W(122) - 0.02, [0.1, 1.45, 3.1], [0.0, 1.0, 0], 55), KM(W(123) + 0.18, [-0.9, 1.45, 4.0], [-0.95, 1.05, 0], 56), KM(W(127) + 0.02, [0.15, 1.6, 2.15], [0.12, 1.05, 0.2], 50), KM(E(127) + 0.12, [0.15, 1.6, 2.15], [0.12, 1.05, 0.2], 50),
  // 10: the mule sits
  KM(W(131) + 0.05, [-0.6, 1.35, 5.3], [-0.64, 0.95, 0], 58), KM(W(133) + 0.05, [-0.62, 1.35, 5.2], [-0.66, 0.95, 0], 58), KM(W(134) + 0.04, [-0.66, 1.35, 4.75], [-0.72, 0.97, 0], 58), KM(E(136) + 0.05, [-0.68, 1.35, 4.62], [-0.72, 0.97, 0], 58),
  // 11: up through the spruce tops to the plane; the cloud
  K(W(140) + 0.05, [4.2, 20, 15], [4, 21, 0], 62), KP(W(142) + 0.1, [-1.8, 3.3, 6.6], [-0.9, 0.6, 0], 62), KP(W(143) + 0.3, [-1.7, 3.1, 6.2], [-0.9, 0.6, 0], 62), KP(W(146) + 0.35, [-1.6, 3.0, 5.9], [-0.9, 0.7, 0], 60),
  // 12: down with it under the cloud, over the tree tops, the lever
  KP(W(149) - 0.12, [-1.6, 3.0, 5.9], [-0.9, 0.7, 0], 60), KP(W(149) + 0.12, [-1.5, 2.9, 5.9], [-0.9, 0.8, 0], 61), KP(W(149) + 0.36, [-1.2, 2.6, 6.0], [-0.8, 0.9, 0], 61), KP(W(150) + 0.1, [-0.6, 1.9, 6.4], [-0.6, 0.9, 0], 62), KP(W(151) + 0.15, [-0.1, 1.7, 7.2], [-0.5, 0.4, 0], 62), KP(W(152) + 0.15, [0.4, 1.7, 8.2], [-0.5, -0.4, 0], 62), KP(W(154), [0.1, 1.7, 7.6], [-0.5, 0.0, 0], 62), KP(W(156) + 0.04, [-1.2, 1.75, 3.6], [-0.95, 1.7, 0.3], 56), KP(W(158) + 0.3, [-1.15, 1.75, 3.5], [-0.95, 1.7, 0.3], 56),
  // 13: the hatch; down among the fish
  KP(W(159) + 0.1, [2.0, 0.0, 5.6], [0.9, 0.2, 0], 60), KP(W(160) + 0.05, [2.6, -1.2, 5.8], [1.4, -0.8, 0], 60), K(W(162) + 0.1, [-35.0, 15.9, -6.4], [-35.3, 15.5, -14], 60), K(W(167), [-34.4, 14.1, -7.4], [-34.6, 13.7, -15], 60),
  // 14: at the water line
  K(W(169) + 0.35, [-31.4, 12.45, -9.0], [-30.45, 12.85, -13], 58), K(W(174), [-31.35, 12.42, -9.15], [-30.42, 12.85, -13], 58), K(W(175) + 0.2, [-31.3, 12.42, -9.2], [-30.42, 12.85, -13], 58), K(W(178), [-31.5, 12.7, -8.6], [-31.0, 12.9, -14], 59), K(E(182), [-31.6, 14.4, -5.4], [-31.4, 12.8, -14], 60),
  // 15: up over the mountain, many lakes; down to the block of trout
  K(W(187), [-24, 40, 12], [-18, 12, -45], 60), K(W(190), [-16, 52, 18], [-10, 8, -80], 60), K(W(193) + 0.3, [-11, 53, 16], [-6, 8, -80], 60), K(W(199) + 0.05, [-2.2, 24.5, -7.2], [-2.3, 11.7, -14], 54), K(W(203), [-2.0, 23, -8.0], [-2.1, 11.7, -14], 54),
  // 16: down with a leaf
  K(W(208) + 0.1, [0.62, 16.8, -4.0], [0.62, 17.0, -9.6], 56), K(W(212) + 0.15, [0.6, 14.6, -3.9], [0.6, 14.9, -9.6], 56), K(W(213) + 0.02, [0.3, H + 1.7, -3.8], [0.3, 13.2, -9.4], 57), K(W(214) + 0.12, [-0.12, H + 1.5, -3.6], [-0.12, 12.75, -9.4], 57), K(W(216), [-0.12, H + 1.5, -3.6], [-0.12, 12.7, -9.4], 57), K(W(217) + 0.12, [-0.1, H + 1.5, -3.8], [-0.1, 12.65, -9.4], 56),
  // 17: the hug, the kick, the parachute; then up into the sky of frame 0
  KH(W(221) + 0.02, [4.3, H + 1.5, -3.2], mid(HUGB, HUGP), 0.42, 56, 0, H), KH(W(223) + 0.1, [4.35, H + 1.5, -3.4], mid(HUGB, HUGP), 0.42, 56, 0, H), KH(W(226) - 0.02, [7.3, H + 1.5, -2.4], [7.35, -7.5], 0.42, 58, 0, H), K(W(228) + 0.05, [7.0, H + 1.5, -2.5], [6.9, 13.6, -8], 58), K(W(231) + 0.12, [5.9, H + 1.5, -3.2], [5.8, 12.75, -11], 58), K(W(235) + 0.05, [5.3, H + 1.5, -2.9], [5.35, 12.75, -9], 58), K(W(238), [5.4, H + 1.5, -4.2], [5.7, 12.7, -11], 57), K(W(239) + 0.12, [5.65, H + 1.5, -7.0], [5.92, 12.5, -11.6], 55), K(END + 0.4, [5.65, H + 1.5, -7.1], [5.92, 12.5, -11.6], 55),
  K(LEN, CL, [CL[0] + 9, CL[1] + 3.1, CL[2] - 5.5], 62),
];
/** Keys that ride with the plane or the mule: between two of them the lens keeps riding (its offset is what eases), sampled every 0.1 s, so it never drifts along its subject. */
const DENSE = (() => { const out = []; let i = 0; while (i < ROUTE.length) { const a = ROUTE[i]; let j = i; while (a.ride && j + 1 < ROUTE.length && ROUTE[j + 1].ride === a.ride) j++; if (j === i) { out.push(a); i++; continue; } const run = ROUTE.slice(i, j + 1), cv = curve(run.map((k) => [k.T, ...k.off, ...k.look2, k.fov])), n = Math.max(1, Math.round((ROUTE[j].T - a.T) / 0.1)); for (let q = 0; q <= n; q++) { const T = lerp(a.T, ROUTE[j].T, q / n), v = cv(T), [x, y, z] = a.ride(T); out.push(K(T, [x + v[0], y + v[1], z + v[2]], [x + v[3], y + v[4], z + v[5]], v[6])); } i = j + 1; } return out; })();
/** [T, x, y, z, yaw, pitch, fov] */
const CK = (() => { let py = 0; return DENSE.map((k, i) => { const d = V(...k.look).sub(V(...k.pos)), h = Math.hypot(d.x, d.z); let yaw = Math.atan2(-d.x, -d.z); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d.y, h), k.fov]; }); })();
export const camAt = curve(CK);
void clamp01; void lerp; void mh;
