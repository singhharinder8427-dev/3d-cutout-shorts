// The timetable: where every object is at film time T, as pure functions (positions in metres). The hands, the objects and the sound all read the same numbers.
import { clamp01, E, END, hash, LEN, lerp, sm, track, W } from './time.js';
import { EV, H1, H2, HS, LL1, LL2, M1, N1, N2, N4, SW } from './map.js';
const mixv = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), inb = (T, a, b) => T >= a && T < b, bump = (u) => Math.sin(Math.PI * clamp01(u));
export const FLING = W(224) + 0.04;                                                        // she lets go of her old pair
export const IN_Y = 0.03, BASKET = [H1 + 0.66, -1.0], POST = [0.0, 1.13, -1.74];
/** Loosely thrown: from a to b during [t0, t1] with an arch of h. */
const toss = (T, t0, t1, a, b, h) => { const u = clamp01((T - t0) / (t1 - t0)), p = mixv(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };

// ---------------------------------------------------------------- his pair (blue band)
const TOP = [H1 + 0.02, 0.46, 0.05], WHOLE = LEN - 0.34;
export function his(T) {
  const t = T < 1 ? T : T; let p = [H1, IN_Y, -0.006], eat = 0, dirt = 0, open = 0, tilt = 0, roll = 0, wave = 0, stretch = 0, show = true, held = false, size = 1;
  if (T > END + 0.62) { const u = sm(END + 0.66, LEN + 0.05, T), up = [BASKET[0], 0.36, BASKET[1] + 0.05]; p = mixv(up, TOP, sm(0.15, 1, u)); p[1] += 0.12 * bump(u) - 0.3 * (1 - sm(0, 0.2, u)); wave = 0.8 * u; roll = 0.5 * (1 - u); held = true; return { p, eat, dirt, open, tilt, roll, wave, stretch, show, held, fresh: true }; }
  if (t < EV.in) { const u = sm(-0.15, EV.in, t); p = mixv(TOP, [H1, IN_Y, -0.006], u); p[2] += 0.05 * bump(u); wave = 0.8 * (1 - sm(0.6, 1, u)); held = true; }
  { const d = T - EV.gulp; if (d > 0 && d < 1.2) p[1] -= 0.028 * Math.exp(-d * 5) * Math.sin(d * 19); } dirt = 0.16 * sm(EV.fill0, EV.gulp, T) + 0.5 * sm(35, 44, T) + 0.2 * sm(44, 48, T); eat = track([[EV.eat - 0.75, 0], [EV.eat + 0.1, 0.3], [EV.eat + 0.65, 0.46], [EV.eat + 1.3, 0.62], [W(133), 0.76], [EV.pull, 0.9], [EV.pull + 0.5, 0.96]])(T);
  { const d = T - EV.snap; stretch = 0.12 * sm(W(44) - 0.1, W(44) + 0.35, T) * (d < 0 ? 1 : 0) + (d >= 0 && d < 1.2 ? 0.12 * Math.exp(-d * 7) * Math.cos(d * 30) : 0); }
  if (T >= EV.grab && T < EV.pull) stretch = 0.05 * sm(EV.grab, EV.pull - 0.1, T) + 0.03 * sm(W(138), EV.pull, T);
  if (T >= EV.pull) { const tug = 0.05 * sm(EV.pull, EV.pull + 0.12, T) + 0.05 * sm(44.9, 45.1, T) + 0.05 * sm(45.7, 45.9, T) + 0.06 * sm(46.6, 46.8, T) + 0.05 * sm(47.3, 47.5, T); p[1] += tug; const u = sm(W(152) - 0.12, W(155) + 0.15, T); p = mixv(p, [H1 + 0.0, 0.74, -0.2], u); held = true; open = 0.3 * u; size = 1 + 0.2 * u;
    const e = sm(W(157), W(159), T) * (1 - sm(W(162), W(163) + 0.1, T)); p = mixv(p, [H1, 0.84, -0.14], e); roll = 0.16 * e * Math.sin((T - W(157)) * 8); const dn = sm(W(162) + 0.1, W(164), T); p = mixv(p, [H1 - 0.34, 0.7, -0.3], dn); wave = 0; }
  if (T > 54.6) show = false; return { p, eat, dirt, open, tilt, roll, wave, stretch, show, held, size };
}
// ---------------------------------------------------------------- her pair (red band)
export function her(T) {
  let p = [H2, IN_Y, -0.006], roll = 0, wave = 0, open = 0, stretch = 0, eat = 0, dirt = 0.22 * sm(W(76), W(110), T) + 0.35 * sm(EV.pull - 1, EV.pull, T), show = T > 20.9 && T < 54.2, held = false;
  if (T < EV.bury2 + 0.5) { const u = sm(W(73) - 0.05, EV.bury2 + 0.4, T); p = mixv([H2 - 0.02, 0.52, 0.02], p, u); wave = 0.6 * (1 - u); held = true; }
  eat = 0.028 * sm(W(127), W(133), T);
  if (T >= EV.grab && T < EV.pull) stretch = 0.05 * sm(EV.grab, EV.pull - 0.1, T) + 0.05 * sm(W(138), EV.pull, T);
  if (T >= EV.pull) { held = true; const u = sm(EV.pull, EV.pull + 0.5, T), sd = sm(EV.pull + 0.35, W(142) + 0.1, T), up = sm(W(142) - 0.15, W(145) - 0.1, T); p = [H2, lerp(p[1], 0.8, u), lerp(p[2], -0.3, sm(EV.pull + 0.26, EV.pull + 0.6, T))]; p = mixv(p, [H2 + 0.52, 0.95, -0.36], sd); p = mixv(p, [H2 + 0.36, 1.95, -0.42], up); const sw = sm(W(145), W(146), T) * (1 - sm(W(164), W(167), T)), ph = (T - W(146)) * 6.4; p[0] += 0.1 * sw * Math.sin(ph); roll = -1.571 * up + 0.3 * sw * 0 + 0.2 * sw * Math.cos(ph); wave = 0.9 * up; const d1 = sm(W(164), W(166), T), dr = sm(W(166) - 0.1, W(168) + 0.2, T); p = mixv(p, [H2 + 0.52, 1.0, -0.33], d1); p = mixv(p, [H2 + 0.02, 0.84, -0.33], dr); roll *= 1 - Math.max(dr, 0.7 * d1); wave *= 1 - 0.8 * dr; }
  if (T > 60 && T < LEN - 0.03) { show = T > 67.35 && T < 72.5; held = true; dirt = 0.5; const lk = sm(W(217), W(218), T), t0 = FLING, u = clamp01((T - t0) / 0.6), sw = sm(FLING - 0.62, FLING - 0.24, T), up = sm(FLING - 0.24, FLING, T); p = mixv([N4[0] - 0.02, 0.9, N4[1] + 0.2], [N4[0] - 0.02, 0.97, N4[1] + 0.22], lk); p = mixv(p, [N4[0] + 0.2, 0.8, N4[1] + 0.26], sw); p = mixv(p, [N4[0] + 0.5, 1.2, N4[1] + 0.12], up); roll = 0.03 * Math.sin(T * 1.7) * (1 - sw) + 0.35 * sw + 0.45 * up; wave = 0.08 + 0.6 * sw; if (u > 0) { held = false; p = toss(T, t0, t0 + 0.6, p, [N4[0] + 1.95, 0.1, N4[1] - 1.9], 0.5); roll = 0.8 - 5 * u; } }
  return { p, roll, wave, open, stretch, eat, dirt, show, held };
}
// ---------------------------------------------------------------- the five Swiss pairs
export const swissIn = (i) => W(174) - 0.1 + 0.32 * i, swissAte = (i) => W(182) - 0.36 + 0.2 * (4 - i);
export function swiss(i, T) { const t0 = swissIn(i), u = sm(t0 - 0.35, t0 + 0.28, T); return { p: [SW[i], lerp(0.5 + 0.03 * Math.sin(T * 3 + i), IN_Y, u), lerp(0.03, -0.006, u)], wave: 0.5 * (1 - u), dirt: 0.2 * u, eat: 0.97 * sm(swissAte(i), swissAte(i) + 0.42, T), show: T > 53 && T < 61.6, held: u < 1 }; }
// ---------------------------------------------------------------- earth in the holes (0 empty .. 1 level)
export const LEVEL = {
  his: (T) => track([[EV.fill0 + 0.1, 0.1], [EV.fill0 + 0.7, 0.42], [W(13), 0.6], [W(16), 0.74], [W(19), 0.84], [EV.gulp - 0.05, 0.88], [EV.gulp + 0.13, 1], [EV.pull, 1], [EV.pull + 0.16, 0.42], [47.8, 0.36], [48.5, 0.3], [55, 0.3], [57, 0.1]])(T),
  hers: (T) => T < 15.8 ? 1 : track([[EV.bury2 + 0.32, 0.03], [W(77) - 0.1, 0.8], [W(77) + 0.12, 1], [EV.pull, 1], [EV.pull + 0.16, 0.3], [55, 0.3], [70, 0.3]])(T),
  sock: (T) => (T < 26.2 ? 1 : track([[W(93) + 0.16, 0.12], [W(94) + 0.12, 1], [EV.dig - 0.02, 1], [EV.dig + 0.34, 0.2], [END + 0.72, 0.2], [LEN - 0.12, 1]])(T)),
  sw: (i, T) => track([[swissIn(i) + 0.25, 0.04], [swissIn(i) + 0.75, 1]])(T),
};
// ---------------------------------------------------------------- the sock, and what is left of it
const HAT = [M1[0] - 0.02, 1.66, M1[1] + 0.08];
export function sock(T) {
  if (T < 20.9 || T > W(226)) return { show: false, p: [0, -9, 0] }; const hand = [N2[0] - 0.36, 0.98, N2[1] + 0.12];
  if (T < EV.throw) { const u = sm(W(78), EV.throw - 0.03, T), kn = track([[W(77) + 0.1, 0.9], [W(78) + 0.2, 0]])(T), out = sm(W(77) + 0.36, W(78) + 0.06, T), pocket = [N2[0] - 0.13, 0.8 - 0.5 * kn, N2[1] + 0.07]; if (out < 1) return { show: true, p: mixv(pocket, hand, out), bend: 0, roll: 0.3 * out * Math.sin(T * 5), flap: 0.3 * out, held: out > 0.02, size: lerp(0.62, 1, out) }; return { show: true, p: mixv(hand, [N2[0] - 0.4, 1.74, N2[1] + 0.08], u), bend: 0, roll: 0.3 * Math.sin(T * 5), flap: 0.3, held: true }; }
  if (T < EV.land) { const u = (T - EV.throw) / (EV.land - EV.throw); return { show: true, p: toss(T, EV.throw, EV.land, [N2[0] - 0.4, 1.74, N2[1] + 0.08], HAT, 0.42), bend: 0.4 + 0.6 * sm(0.8, 1, u), roll: 9.42 * u * (1 - 0.0 * u) - (u > 0.999 ? 9.42 : 0), flap: 0.6 * (1 - u) }; }
  const d = T - EV.land, off = sm(W(90) - 0.1, W(91), T), dn = sm(W(91) + 0.05, W(93) + 0.12, T); let p = HAT.slice(); p[1] -= 0.012 * Math.exp(-d * 6) * Math.cos(d * 22); p = mixv(p, [HS + 0.06, 0.62, M1[1] + 0.3], off); p = mixv(p, [HS, 0.028, -0.1], dn); return { show: true, p, bend: 1 - off, roll: 9.42 * 0, flap: 0.25 * off * (1 - dn), held: off > 0.02 && dn < 1 };
}
export function cuff(T, beak) { const t0 = EV.dig + 0.3; if (T < t0 - 0.25 || T > LEN - 0.03) return { show: false, p: [0, -9, 0] }; const u = sm(t0, EV.cuff, T); let p = mixv([HS, 0.02, -0.08], [HS - 0.02, 0.96, M1[1] + 0.2], u); const th = EV.thief; if (T > th && beak) p = [beak[0], beak[1] - 0.03, beak[2]]; return { show: true, p, roll: 0.12 * Math.sin(T * 4), held: T <= th }; }
// ---------------------------------------------------------------- the key
export const BELT = [LL2[0] + 0.15, 0.74, LL2[1] + 0.06], PALM = [M1[0] + 0.36, 1.02, M1[1] + 0.02];
export function key(T) { const a = sm(W(163) + 0.22, W(164) + 0.28, T), b = sm(W(165) - 0.15, EV.key, T); let p = mixv(BELT, [LL2[0] - 0.2, 0.84, LL2[1] + 0.26], a); p = mixv(p, PALM, b); return { p, show: T > 40.5 && T < 55, roll: lerp(0, 1.5, b), swing: T > EV.key ? 0.5 * Math.exp(-(T - EV.key) * 4) * Math.sin((T - EV.key) * 13) : 0, held: a > 0.05 }; }
// ---------------------------------------------------------------- the crow: [T, x, y, z] flights with speed-matched flapping, and perches
const SAND = [N1[0] - 0.43, 0.98, N1[1] + 0.24], FL = [
  { t: [W(28) - 0.35, EV.crow + 0.06], p: [[-2.9, 2.7, -2.4], [-1.6, 2.15, -1.6], [-0.55, 1.62, -0.95], [SAND[0] - 0.26, SAND[1] + 0.02, SAND[2]]] },
  { t: [EV.crow + 0.06, E(33) - 0.06], p: [[SAND[0] - 0.26, SAND[1] + 0.02, SAND[2]], [0.08, 1.62, -0.95], [0.5, 2.12, -1.9], [0.3, 1.72, -2.25], [POST[0] + 0.02, POST[1] + 0.03, POST[2]]], land: true },
  { t: [EV.thief - 0.62, EV.thief], p: [[POST[0], POST[1], POST[2]], [-0.45, 2.05, -1.35], [-1.15, 2.12, -0.8], [-1.72, 1.72, -0.4], [HS + 0.06, 1.1, M1[1] + 0.22]] },
  { t: [EV.thief, LEN - 0.04], p: [[HS + 0.06, 1.1, M1[1] + 0.22], [-2.5, 1.66, -0.45], [-3.05, 2.6, -1.2], [-3.5, 3.6, -2.2]] },
];
const cat = (P, u) => { const n = P.length - 1, s = clamp01(u) * n, i = Math.min(n - 1, Math.floor(s)), f = s - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
export function crow(T) {
  for (const f of FL) if (inb(T, f.t[0], f.t[1])) { const u = (T - f.t[0]) / (f.t[1] - f.t[0]), p = cat(f.p, u), q = cat(f.p, Math.min(1, u + 0.02)), o = cat(f.p, Math.max(0, u - 0.02)), v = q.map((x, i) => x - o[i]), h = Math.hypot(v[0], v[2]), ld = f.land ? sm(0.84, 1, u) : 0, off = f === FL[2] ? sm(0, 0.12, u) : 1, flapHz = 5.2; return { p, show: true, yaw: Math.atan2(-v[2], v[0]), pitch: Math.atan2(v[1], h) * 0.7 * (1 - ld) + 0.5 * ld, flap: 0.12 + 0.72 * Math.sin(T * flapHz * 6.283), bend: Math.cos(T * flapHz * 6.283), fold: sm(0.93, 1, ld) + (1 - off), tuck: 1 - Math.max(ld, sm(0.8, 1, f === FL[0] || f === FL[2] ? u : 0)) - (1 - off), reach: f === FL[0] || f === FL[2] ? sm(0.72, 0.98, u) : 0, fan: 0.4 + 0.6 * Math.max(ld, f === FL[0] ? sm(0.7, 1, u) : 0), air: true }; }
  if (inb(T, FL[1].t[1], 36.5) || inb(T, 56, FL[2].t[0])) { /* it is away while the landlady stands in front of its post */ const caw = T > EV.caw - 0.03 && T < EV.caw + 0.34, peck = T > 11 && T < 15 ? Math.max(0, Math.sin(T * 5)) : 0; return { p: POST.slice(), show: true, yaw: track([[EV.caw - 0.1, -1.1], [EV.caw + 0.6, -0.9], [20, -0.6], [45, -0.9], [46.6, 0.5], [49, -2.3], [70, -2.4]])(T), pitch: caw ? 0.32 : -0.5 * peck, flap: 0, fold: 1, tuck: 0, reach: 0, fan: caw ? 0.4 : 0.12, beak: caw ? 1 : 0, hide: inb(T, W(144), W(151) + 0.2) }; }
  return { p: [0, -9, 0], show: false };
}
export { SAND, N1, hash, LL1 };
