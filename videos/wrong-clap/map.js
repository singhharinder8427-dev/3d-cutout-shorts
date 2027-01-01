// Every place and the ONE camera curve, in film time. x = east, z = south (the lens looks north to the stage at rest), metres. Pure arithmetic: route_check.mjs runs it in node.
//   stage z -9..-5 (floor 0.4) | six rows of chairs z -3.2..3.8, aisle |x| < 0.75 | back wall with the double doors z 6.5 | step and autumn yard z 6.5..15
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
export const STAGE = 0.4, DOORZ = 6.5, ROWS = [-3.2, -1.8, -0.4, 1.0, 2.4, 3.8], SEATS = [-3.9, -2.85, -1.8, -1.05, 1.05, 1.8, 2.85, 3.9];
export const PIAN = [0.35, -6.5], MANS = [-1.05, 1.0], WOM = [-1.8, 1.0], MGR0 = [2.4, 5.2], DOOR = [0, DOORZ], LEAF = [1.75, 9.2], BOOTH = [-2.9, 7.6], STEP = [-0.5, 7.25];
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
const H = 1.36, MH = [MANS[0], 1.5, MANS[1]], PH = [PIAN[0], STAGE + 1.05, PIAN[1]];
// Landings: [word or time, subject, angle (0 = camera south of it, looking north; 90 = east; 180 = north), radius, camera height, fov, dy of the aim]. The lens whips from one to the
// next in about 0.75 s and drifts on, so every line has a move that lands on its word.
const MAN = [-1.05, 1.4, 1.0], PI = [0.35, 1.45, -6.5], MG = [2.4, 1.65, 3.0], MI = [0.05, 1.3, 5.4], DR = [0.9, 1.5, 6.5], DL = [-0.65, 1.4, 6.5], TH = [-0.2, 1.3, -1.2], LF = [1.5, 0.8, 9.2], TB = [-2.75, 1.35, 7.6], ST = [-0.2, 0.95, 7.35], SEAT = [-1.05, 0.9, 1.0], CL = [2.35, 2.15, 3.0], WO = [-1.45, 1.35, 1.0], OLD = [1.8, 1.15, -1.8], AL = [0, 1.1, -2.0];
const at = (s, a, r, h, fov = 56, look) => { const q = (a * Math.PI) / 180; return { pos: [Math.max(-5.3, Math.min(5.3, s[0] + r * 1.35 * Math.sin(q))), h, s[2] < 6 ? Math.min(6.1, Math.max(-8.2, s[2] + r * 1.35 * Math.cos(q))) : s[2] + r * 1.35 * Math.cos(q)], look: look || s, fov }; };
const xz = (pos, look, fov = 56) => ({ pos, look, fov });
const F0 = { pos: [0.1, 2.0, 9.6], look: [-0.8, 1.45, 1.0], fov: 56 };
const LAND = [
  [W(3), at(MAN, 125, 3.0, 2.1)], [W(5) + 0.1, at(MAN, 185, 2.5, 2.0, 52)], [W(10), at(MAN, 240, 3.0, 2.1)],
  [W(15), at(TH, 325, 5.4, 2.6, 60)], [W(18), at(TH, 25, 5.2, 2.6, 60)], [W(22), at(PI, 332, 3.6, 2.1, 50)],
  [W(25) + 0.1, at(MAN, 55, 3.4, 2.1)], [W(28) + 0.2, xz([-0.1, 2.1, 3.6], [0.4, 1.2, 7.5], 62)], [W(31) + 0.15, xz([0.2, 1.9, 7.4], LF, 60)], [W(35), at(TB, 38, 3.4, 1.8)], [E(37), at(TB, 62, 2.8, 1.8, 54)],
  [W(40), xz([0.15, 2.0, 5.4], [-1.4, 1.35, 1.0], 55)], [W(44), at(WO, 55, 3.0, 2.0, 54)], [W(48), at(WO, 325, 2.9, 2.0, 54)],
  [W(52), at(MG, 300, 2.8, 2.1, 56)], [W(56), at(CL, 295, 3.5, 2.1, 56)], [W(61), at(MG, 25, 3.0, 2.1, 56)],
  [W(65), at(MI, 145, 3.4, 2.0)], [W(69), at(MI, 205, 2.7, 1.9, 52)], [W(73), at(MI, 235, 3.1, 1.9, 54)],
  [W(77), at(MAN, 150, 3.5, 2.2)], [W(82), at(MAN, 200, 2.4, 2.0, 52)], [W(84) + 0.15, at(MAN, 140, 2.5, 2.0, 52)],
  [W(87) + 0.1, at(DR, 205, 4.3, 2.1)], [W(92) + 0.1, at(DR, 155, 2.9, 1.9, 54)], [W(97), at(DR, 190, 3.3, 1.9, 54)],
  [W(101) + 0.1, at(DL, 140, 3.6, 1.8)], [W(106), at(DL, 195, 2.9, 1.8, 52)], [W(111) + 0.1, at(DL, 150, 3.0, 1.85, 54)], [W(116) + 0.1, at([0, 1.5, 6.5], 190, 3.9, 2.0, 58)],
  [W(121), at(AL, 35, 7.6, 3.5, 62)], [W(126), at(AL, 325, 6.5, 3.5, 62)], [W(130), at(PI, 310, 4.2, 2.4, 56)],
  [W(134), at(PI, 5, 2.4, 2.2, 52)], [W(137), at(PI, 50, 2.5, 2.2, 50)], [W(142), at(OLD, 145, 2.9, 2.1, 52)], [W(145), at(OLD, 225, 3.6, 2.1, 52, [-1.6, 1.2, -1.8])], [W(148), at(PI, 22, 2.0, 2.0, 46)],
  [W(153) + 0.1, at(MG, 200, 5.6, 2.5, 56, [2.4, 1.75, 5.0])], [W(156), at(CL, 165, 3.5, 2.1, 56)], [W(160), at(CL, 198, 3.3, 2.15, 56)], [W(164), at(CL, 175, 2.9, 2.2, 54)],
  [W(167) + 0.1, at(DL, 215, 3.6, 1.85)], [W(172), at(DL, 172, 2.6, 1.8, 50)], [W(177), at(DL, 140, 3.0, 1.85, 50)],
  [W(182), at(SEAT, 45, 3.0, 2.4, 55)], [W(187), at(MAN, 190, 3.2, 2.1, 55, [-0.5, 1.5, 1.2])], [W(191) + 0.1, at(MAN, 150, 2.5, 2.0, 52, [-0.45, 1.55, 1.2])],
  [W(194) + 0.1, at(TH, 330, 5.8, 2.7, 60)], [W(198), at(TH, 20, 5.6, 2.7, 60)], [W(203) + 0.1, at(PI, 28, 3.4, 2.1, 50)],
  [W(208), at(WO, 150, 3.2, 2.1)], [W(213), at(WO, 100, 3.4, 2.2, 58)], [W(216), xz([0.2, 2.2, 2.2], [0.3, 1.4, 6.6], 60)], [W(218) + 0.1, xz([-0.3, 2.0, 6.4], LF, 58)],
  [W(222), at(ST, 40, 4.4, 1.9, 54)], [W(226), at(ST, 335, 3.4, 1.7, 52)], [W(231), at(ST, 35, 2.9, 1.65, 50)], [END + 0.1, at(ST, 315, 3.2, 1.75, 52)],
];
const MOVE = 0.92, lp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), Kc = (T, c) => ({ T, pos: c.pos, look: c.look, fov: c.fov });
export const ROUTE = (() => {
  const L = [[0, F0], ...LAND, [LEN, F0]], out = [Kc(0, F0)];
  for (let i = 1; i < L.length; i++) { const [t0, a] = L[i - 1], [t1, b] = L[i], mv = Math.min(MOVE, (t1 - t0) * 0.7), leave = t1 - mv;
    if (leave - t0 > 0.12) out.push(Kc(leave, { pos: lp(a.pos, b.pos, 0.18), look: lp(a.look, b.look, 0.144), fov: a.fov }));
    // a long swing goes round its subject, not through it
    const m = lp(a.pos, b.pos, 0.5), lk = lp(a.look, b.look, 0.5), d = Math.hypot(m[0] - lk[0], m[2] - lk[2]), ch = Math.hypot(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
    if (ch > 3.2 && d < 2.2 && i < L.length - 1) { const r = 2.5 / Math.max(0.3, d); out.push(Kc(t1 - mv / 2, { pos: [Math.max(-5.3, Math.min(5.3, lk[0] + (m[0] - lk[0]) * r)), m[1], m[2] > 6 !== lk[2] > 6 ? m[2] : lk[2] + (m[2] - lk[2]) * r], look: lk, fov: (a.fov + b.fov) / 2 })); }
    out.push(Kc(t1, b)); }
  return out;
})();
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
const SMOOTH = 0.175;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], HZ = 120, n = Math.round(LEN * HZ) + 1, R = Math.round(SMOOTH * 3.2 * HZ), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * HZ)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / HZ)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * HZ, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void sm; void lerp; void H; void MH; void PH; void E;
