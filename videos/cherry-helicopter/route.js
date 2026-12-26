// The flight and the camera: one helicopter path and ONE camera curve for the whole film, both in film time, so nothing can jump at a beat join.
import { E, END, LEN, lerp, sm, V, W } from './base.js';

/** A smooth curve through [T, ...numbers] keys: shape-preserving cubic (no overshoot, no stop at the keys unless two keys agree). */
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1].toFixed(2)} then ${t[i].toFixed(2)})`);
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}

// ---------------------------------------------------------------- the helicopter: skids at y; nose to the south (+z), toward the yard
export const PAD = [-22.5, -8], TEN = 6.35;                                    // skids ten feet above the branches (3.3 + 3.05)
export const EV = { lamp: W(138) - 0.02, drop: W(142) - 0.05, land: W(145) - 0.02, spin: W(150), off: W(157) + 0.1, watch: W(186), sweep0: W(188), sweep1: W(194) };
const FLY = curve([
  [0, -4.4, 8.2, -15], [1.2, -4.3, 6.9, -6.2], [W(7), -4.1, 6.3, -3.2], [W(20), -4.05, 6.25, -3.1], [W(43), -4.0, 6.3, -3.0], [W(47), -4.0, 6.25, -3.0], [W(49) + 0.35, -3.9, 4.75, -2.8], [W(52), -3.9, 4.8, -3.0],
  [W(56), -8, 14, -30], [24.5, -14, 24, -90], [24.6, 0, 22, -110], [W(109) - 0.35, 0, 22, -110], [W(111), -1.5, 12, -34], [W(114) - 0.05, -4.2, TEN, -4], [W(119), -4.2, TEN, -3.2], [W(125), -4.3, TEN, -8.5], [W(129), -5.2, TEN, -10.5], [W(133), -10, TEN + 0.1, -8.2],
  [EV.lamp, -16.6, TEN + 0.6, -8], [EV.drop, -21.6, TEN + 0.7, -8]]);
const AWAY = curve([[EV.off, PAD[0], 0.02, PAD[1]], [W(162) - 0.02, PAD[0] + 0.2, 2.6, PAD[1]], [W(163) + 0.3, -17, 8.4, -7.6], [W(168), -7.5, 7.2, -7], [W(182), -6.6, TEN + 0.1, -6.2], [EV.sweep0 - 0.1, -6.6, TEN + 0.1, -6.2], [EV.sweep0 + 0.5, -13.6, TEN, -5], [EV.sweep1 - 0.35, -4.2, TEN, -8], [W(196), -5, TEN, -11], [W(203), -10, 14, -40], [W(207), -14, 26, -100], [W(208), 0, 24, -100], [END - 0.4, -4.4, 15, -46], [LEN, -4.4, 8.2, -15]]);
/** { x, y, z, pitch, roll, speed } of the helicopter at film time T. */
export function heliAt(T) {
  const at = (q) => (q > EV.off ? AWAY(q) : FLY(q)); let [x, y, z] = at(T);
  if (T > EV.drop && T <= EV.off) { const u = Math.min(1, (T - EV.drop) / (EV.land - EV.drop)), d = Math.max(0, T - EV.land); x = lerp(-21.6, PAD[0], u); z = PAD[1]; y = lerp(TEN + 0.7, 0.02, u * u) + 0.32 * Math.abs(Math.sin(d * 9)) * Math.exp(-d * 6); }
  const h = 0.12, a = at(T - h), b = at(T + h), fast = T > EV.drop - 0.1 && T < EV.off + 0.1 ? 0 : 1, vx = ((b[0] - a[0]) / (2 * h)) * fast, vz = ((b[2] - a[2]) / (2 * h)) * fast, soft = (v) => v / (1 + Math.abs(v) / 22);
  const cough = T > EV.lamp && T < EV.land ? 1 : 0, sh = Math.sin(T * 23) * 0.02 * cough;
  const speed = T < EV.drop ? 1 : T < EV.off ? lerp(lerp(1, 0.24, sm(EV.drop, EV.land + 1.1, T)), 1, sm(W(155), W(160), T)) : 1;
  return { x, y: y + (T < EV.drop || T > EV.off + 0.4 ? 0.05 * Math.sin(T * 2.3) + 0.03 * Math.sin(T * 5.1) : 0), z, pitch: 0.016 * soft(vz), roll: -0.018 * soft(vx) + sh, speed, power: speed * (1 - sm(9, 17, y)) };
}
/** Rotor angle: the integral of its speed, tabulated once. */
export const rotor = (() => { const dt = 1 / 60, n = Math.ceil(LEN / dt) + 8, A = new Float64Array(n); for (let i = 1; i < n; i++) A[i] = A[i - 1] + heliAt(i * dt).speed * 41 * dt; return (T) => { const u = Math.max(0, T) / dt, i = Math.min(n - 2, Math.floor(u)); return lerp(A[i], A[i + 1], u - i); }; })();

// ---------------------------------------------------------------- where things are for the camera
export const HEAD = 1.36;
export const F = [-2.3, 4.7], FB = [-1.75, 4.7], SIS = [0.85, 5.0], SISH = [0.85, HEAD + 0.32, 5.0], TREEFRUIT = [-3.35, 1.68, 2.5], HERO = [-1.5, 1.54, 2.4], HERFRUIT = [3.3, 1.62, 3.35], HISFRUIT = [-1.9, 1.6, 2.55];
export const SIS2 = [4.3, 3.2], F2 = [-3.3, 4.0], BUY = [-0.15, 15.5], DRIVER = [-21.1, 5.1], CAR = [-1.08, 15.3], CAR2 = [0.8, 15.3], DOG = [-2.35, 8.5], SHAKE = [[-3.2, 6.7], [-2.46, 6.7]], PORCH = [6.0, 9.0], CUSH = [5.0, 0.86, 9.35];

// ---------------------------------------------------------------- the camera
const K = (T, pos, look, fov = 58) => ({ T, pos, look, fov });
/** Aim so that `head` sits `frac` of the frame height from the top; dx shifts the aim sideways (metres, + = right). */
const KH = (T, pos, head, frac = 0.42, fov = 56, dx = 0) => { const h = head.length === 2 ? [head[0], HEAD, head[1]] : head, ax = h[0] - pos[0], az = h[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(T, pos, [h[0] - (az / d) * dx, h[1] - (0.5 - frac) * vis, h[2] + (ax / d) * dx], fov); };
/** A key that rides with the helicopter: offsets from its skids. */
const KR = (T, off, look, fov = 58) => { const h = heliAt(T); return K(T, [h.x + off[0], h.y + off[1], h.z + off[2]], [h.x + look[0], h.y + look[1], h.z + look[2]], fov); };
const mid = (a, b, y = HEAD) => [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2];
const FIRST = K(0, [-4.2, 2.25, 4.0], [-4.4, 8.6, -13], 64);
export const ROUTE = [
  // 1: in the branches, the helicopter comes at the lens; down to the farmer; the spray can; the blast; the fruit
  FIRST, K(1.0, [-3.4, 2, 5.5], [-4.3, 7.6, -6], 64), K(W(7) + 0.02, [-2.75, 1.5, 9.3], [-3.2, 3.95, 0], 65), K(W(9), [-2.5, 1.5, 8.9], [-3.1, 3.3, 0], 63),
  KH(W(13), [-1.5, 1.5, 7.9], F, 0.42, 56, 0.1), KH(W(15), [-1.45, 1.5, 7.7], F, 0.43, 56, 0.1), KH(W(18), [-2.0, 1.5, 7.35], F, 0.42, 55), KH(W(19) - 0.1, [-2.35, 1.5, 7.2], F, 0.42, 56), K(W(20) + 0.06, [-3.42, 1.5, 3.62], [-3.36, 1.56, 2.5], 50), K(W(21) - 0.12, [-3.44, 1.5, 3.56], [-3.36, 1.56, 2.5], 50),
  // 2: with a flying hat to the ladders and the pickers, then low under the truck
  K(W(22) + 0.16, [-3.2, 3.0, 9.0], [-6.4, 1.6, 8.0], 62), K(W(24) - 0.05, [-6.7, 1.75, 13.9], [-7.2, 1.35, 8.2], 62), K(W(27), [-6.6, 1.55, 13.7], [-6.8, 1.15, 8.2], 60), K(W(28) + 0.42, [-6.45, 0.56, 10.1], [-6.45, 0.47, 6.6], 62), K(W(31) + 0.3, [-6.42, 0.52, 9.95], [-6.44, 0.46, 6.6], 62),
  // 3: over the wall to the sister and her bill
  KH(W(33) - 0.05, [-1.25, 1.5, 7.9], SISH, 0.48, 56), KH(W(35), [-1.1, 1.5, 7.7], SISH, 0.48, 56), KH(W(38) + 0.02, [-0.35, 1.5, 6.95], SISH, 0.48, 58, 0.1), KH(W(39) + 0.04, [-0.5, 1.5, 7.4], SISH, 0.48, 58, -0.2), KH(W(43), [-0.6, 1.5, 7.5], SISH, 0.48, 58, -0.2),
  // 4: the farmer, and the machine sinking behind him
  K(W(45), [-1.7, 1.5, 9.1], [-2.7, 1.92, 1], 66), K(W(47), [-1.75, 1.5, 9.0], [-2.75, 1.88, 1], 66), K(W(49) + 0.12, [-1.95, 1.5, 8.7], [-2.85, 1.7, 1], 65), K(W(50) - 0.05, [-1.8, 1.5, 7.2], [-2.5, 2.2, 1], 60),
  // 5: one wet cherry
  K(W(53) - 0.05, [-1.36, 1.5, 2.95], [-1.5, 1.5, 2.4], 46), K(W(58) - 0.35, [-1.38, 1.5, 2.93], [-1.5, 1.5, 2.4], 46), K(W(58) + 0.02, [-1.44, 1.5, 2.78], [-1.5, 1.495, 2.4], 42), K(W(61) - 0.3, [-1.45, 1.5, 2.775], [-1.5, 1.495, 2.4], 42), K(W(61) + 0.04, [-1.52, 1.5, 2.76], [-1.5, 1.515, 2.4], 42), K(W(65) - 0.35, [-1.53, 1.5, 2.765], [-1.5, 1.515, 2.4], 42), K(W(65) + 0.02, [-1.6, 1.5, 2.79], [-1.5, 1.49, 2.4], 44), K(W(68) - 0.32, [-1.6, 1.5, 2.785], [-1.5, 1.49, 2.4], 44), K(W(68) + 0.03, [-1.53, 1.5, 2.77], [-1.5, 1.485, 2.4], 43), K(W(69) + 0.28, [-1.5, 1.5, 2.84], [-1.5, 1.46, 2.4], 43),
  // 6: back down the wall to the long car and the buyer
  K(W(71) + 0.05, [-2.0, 1.5, 8.0], [-1.2, 1.3, 0], 58), K(W(71) + 0.5, [-3.3, 1.5, 13.4], [-0.9, 1.4, 5], 60), KH(W(74) + 0.03, [-0.15, 1.5, 20.4], BUY, 0.42, 58), KH(W(78) + 0.05, [-0.15, 1.5, 19.55], BUY, 0.42, 58), KH(W(81), [-0.15, 1.5, 20.0], BUY, 0.42, 58), KH(W(81) + 0.35, [-0.2, 1.5, 20.0], BUY, 0.42, 58),
  // 7: back up the wall into the dusk; the pink dryer
  K(W(83) - 0.08, [-3.3, 1.5, 13.4], [-0.5, 1.5, 4], 58), KH(W(84) + 0.12, [-1.5, 1.5, 8.5], SISH, 0.48, 56, -0.35), KH(W(87), [-1.35, 1.5, 8.1], SISH, 0.48, 55, -0.35), KH(W(90) + 0.04, [-1.05, 1.5, 7.2], [0.45, HEAD + 0.32, 5.0], 0.45, 60, -0.28), KH(W(92), [-1.05, 1.5, 7.15], [0.45, HEAD + 0.32, 5.0], 0.45, 60, -0.28), KH(W(94) + 0.05, [-2.1, 1.5, 10.2], mid(FB, SIS, 1.5), 0.45, 61, 0.05), KH(E(95) + 0.02, [-2.15, 1.5, 10.3], mid(FB, SIS, 1.5), 0.45, 61, 0.05),
  // 8: up with the hot air into the storm, down with the rain
  K(W(98) + 0.12, [-2.2, 9, 11.5], [-2.6, 17, -8], 60), K(W(100) - 0.02, [-2.4, 27, 12.5], [-3, 56, -40], 62), K(W(101) + 0.06, [-2.5, 28, 13], [-3, 52, -40], 62), K(W(102) + 0.02, [-2.6, 13, 16.5], [-0.8, 2, -4], 62), K(W(103) + 0.05, [-3.5, 3, 13.0], [-0.9, 1.7, 3], 60), KH(W(104) + 0.35, [-3.2, 1.5, 11.5], mid(FB, SIS, 1.5), 0.45, 59),
  // 9: the rain stops, the machine comes over the ridge; ten feet
  K(W(108), [-3.0, 1.5, 11.1], [-2.3, 2.2, -10], 61), K(W(111) + 0.05, [-2.7, 1.62, 10.4], [-2.4, 2.6, -10], 70), K(W(114) + 0.02, [-2.8, 3.0, 6.5], [-2.8, 5.2, -2.5], 68), K(W(117) + 0.1, [-2.9, 3.0, 6.3], [-2.85, 5.1, -2.5], 68),
  // 10: along the row under it
  K(W(121) - 0.05, [-4.2, 2.0, 4.6], [-4.2, 2.7, -5], 62), K(W(124), [-4.2, 1.65, 0.5], [-4.2, 2.3, -9], 62), K(W(126) + 0.1, [-4.2, 1.5, -4.0], [-4.2, 1.9, -12], 62), K(W(128) + 0.05, [-4.2, 1.5, -6.6], [-4.2, 1.6, -11], 60),
  // 11: up and west beside the machine to its red lamp; down with it
  K(W(130) + 0.1, [-5.6, 4.6, -3.2], [-7.5, 6.6, -9.5], 62), KR(W(133) + 0.12, [1.6, 1.6, 6.6], [0, 1.6, 0], 58), KR(W(136), [0.6, 1.75, 4.3], [0, 1.6, 0.6], 52), KR(EV.lamp + 0.04, [0.28, 1.72, 3.35], [0.02, 1.45, 0.8], 46), KR(EV.drop - 0.25, [0.4, 1.7, 3.7], [0, 1.4, 0.7], 50), K(EV.land - 0.12, [-21.3, 2.5, 1.2], [-22.5, 1.9, -8], 60), K(EV.land + 0.2, [-21.8, 1.5, 0.9], [-22.7, 1.35, -8], 60),
  // 12: with him to the tank, up with the skids
  KH(W(148) + 0.15, [-23.1, 1.5, -0.5], [-25.1, 1.36, -5.4], 0.43, 58), KH(W(153) - 0.1, [-24.1, 1.5, -4.6], [-24.55, 1.36, -8.45], 0.42, 59, 0.2), KH(W(155), [-24.1, 1.5, -4.8], [-24.5, 1.36, -8.4], 0.42, 58, 0.2), K(W(158) + 0.1, [-24.6, 1.5, -3.9], [-23.6, 1.7, -8.6], 60), K(W(162) + 0.02, [-24.2, 3.2, -2.6], [-22.6, 4.3, -8], 63),
  // 13: over the wall to her cherries
  K(W(163) + 0.2, [-14.5, 8, 5.5], [-3, 3.5, 0], 62), K(W(165) - 0.02, [-1.0, 5, 9.4], [3.6, 1.8, 3], 60), KH(W(167), [3.35, 1.5, 7.2], SIS2, 0.43, 56, -0.25), K(W(169), [3.0, 1.5, 4.5], [3.05, 1.49, 3.35], 50), K(W(170) + 0.1, [3.02, 1.5, 4.36], [3.05, 1.49, 3.35], 50), K(W(172) + 0.02, [3.55, 1.5, 4.36], [3.55, 1.49, 3.35], 50), KH(W(173) - 0.05, [3.95, 1.5, 6.1], SIS2, 0.44, 55), KH(E(173) + 0.02, [3.95, 1.5, 6.0], SIS2, 0.44, 55),
  // 14: back over the wall to his
  K(W(175) + 0.02, [0.6, 1.5, 7.6], [-1.2, 1.55, 2], 56), K(W(177), [-1.95, 1.5, 3.72], [-1.9, 1.52, 2.55], 48), K(W(179) + 0.1, [-1.75, 1.5, 3.62], [-1.86, 1.52, 2.55], 47), K(W(179) + 0.42, [-1.74, 1.5, 3.6], [-1.86, 1.52, 2.55], 47), KH(W(181) + 0.04, [-2.5, 1.5, 6.9], F2, 0.42, 56), KH(E(181) + 0.05, [-2.5, 1.5, 7.0], F2, 0.42, 56),
  // 15: up past the pilot's watch, over the acre, down to the tractor
  KR(W(186), [0.9, 1.7, 4.4], [0.1, 1.55, 0.5], 54), KR(W(188), [1.0, 1.8, 4.5], [0.1, 1.5, 0.5], 56), K(W(191), [-7.2, 14.5, 9.5], [-8.2, 0, -7], 62), K(W(195), [-8.2, 14.5, 10], [-8.8, 0, -6], 62), K(W(197) + 0.1, [-17.6, 4.8, 13.2], [-21.4, 1.4, 5], 58), KH(W(201), [-19.5, 2.2, 10.2], [-21.05, 1.9, 5.1], 0.40, 55), KH(E(202) + 0.12, [-19.45, 2.1, 10.0], [-21.05, 1.9, 5.1], 0.40, 55),
  // 16: the wet dog
  K(W(205), [-9.0, 2, 13.4], [-1.9, 0.7, 8.4], 56), K(W(207) + 0.02, [-2.5, 0.88, 11.5], [-2.4, 0.76, 8.5], 55), K(W(209), [-2.45, 0.88, 11.2], [-2.35, 0.74, 8.5], 55), K(W(210) + 0.05, [-2.5, 0.88, 11.7], [-2.35, 0.92, 8.0], 57), K(W(214), [-2.45, 0.88, 11.8], [-2.32, 0.92, 8.0], 57),
  // 17: the handshake, her porch, one split cherry; then home to the branches of frame 0
  KH(W(219), [-2.85, 1.5, 10.0], mid(...SHAKE), 0.42, 56), KH(W(221) + 0.1, [-2.8, 1.5, 9.8], mid(...SHAKE), 0.42, 56), K(W(222) + 0.28, [0.6, 1.5, 9.0], [5.0, 1.4, 6.2], 57), KH(W(225) - 0.02, [4.5, 1.5, 13.8], [5.5, 1.4, 9.0], 0.42, 57), KH(W(228) - 0.34, [4.55, 1.5, 13.65], [5.5, 1.4, 9.0], 0.42, 57), KH(W(228) + 0.03, [4.8, 1.5, 12.95], [5.45, 1.36, 9.1], 0.40, 56), KH(W(233) - 0.28, [4.8, 1.5, 12.85], [5.45, 1.36, 9.1], 0.40, 56), KH(W(233) + 0.08, [4.7, 1.5, 13.6], [5.25, 1.3, 9.2], 0.41, 57), KH(END + 0.12, [4.68, 1.5, 13.7], [5.25, 1.3, 9.2], 0.41, 57), KH(END + 0.34, [4.5, 1.5, 13.7], [5.2, 1.35, 9.2], 0.41, 57), { ...FIRST, T: LEN },
];
/** [T, x, y, z, yaw, pitch, fov] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = V(...k.look).sub(V(...k.pos)), h = Math.hypot(d.x, d.z); let yaw = Math.atan2(-d.x, -d.z); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d.y, h), k.fov]; }); })();
export const camAt = curve(CK);
/** Depth of field: metres to the sharp thing where the kit's own choice (the nearest face) is wrong. null = the kit chooses. */
/** Focus that stays on a hanging fruit while the lens moves: its distance along z, less its radius. */
const near = (p, r = 0.03) => (T) => Math.max(0.2, camAt(T)[2] - p[2] - r);
export const FOCUS = [[0, 14], [W(7), 10], [W(12), null], [W(20) - 0.12, near(TREEFRUIT)], [W(21) + 0.05, 7], [W(28), 3.0], [W(32) - 0.2, null], [W(44) - 0.35, 5], [W(50), 3], [W(52) - 0.05, near(HERO, 0.05)], [W(70) - 0.12, 6], [W(73), null], [W(97), 20], [W(103), null], [W(108), 16], [W(119), 9], [W(125), null], [W(130), 9], [W(134), null], [EV.lamp - 0.3, 2.4], [EV.drop - 0.1, 9], [W(147), null], [W(162), 12], [W(165), null], [W(168) - 0.1, near(HERFRUIT)], [W(172) + 0.12, null], [W(176) - 0.1, near(HISFRUIT)], [W(180) + 0.1, null], [W(186) - 0.2, null], [W(188) + 0.15, 18], [W(197), null], [W(204) + 0.3, 3], [W(216) - 0.05, null], [END + 0.4, 14]];
