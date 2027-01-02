// Every place and the ONE camera curve, in film time. x = east, z = south (the lens looks north to the stage at rest), metres. Pure arithmetic: route_check.mjs runs it in node.
//   stage z -9..-5 (floor 0.4) | six rows of chairs z -3.2..3.8, aisle |x| < 0.75 | back wall with the double doors z 6.5 | step and autumn yard z 6.5..15
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
export const STAGE = 0.4, DOORZ = 6.5, ROWS = [-3.2, -1.8, -0.4, 1.0, 2.4, 3.8], SEATS = [-3.9, -2.85, -1.8, -1.05, 1.05, 1.8, 2.85, 3.9];
export const PIAN = [0.35, -6.5], MANS = [-1.05, 1.0], WOM = [-1.8, 1.0], MGR0 = [2.4, 5.2], DOOR = [0, DOORZ], LEAF = [-0.7, 8.9], BOOTH = [1.15, 9.9], STEP = [-0.5, 7.25];
const K = (T, pos, look, fov = 58, f) => ({ T, pos, look, fov, f });
const H = 1.36, MH = [MANS[0], 1.5, MANS[1]], PH = [PIAN[0], STAGE + 1.05, PIAN[1]];
// Landings: [word or time, subject, angle (0 = camera south of it, looking north; 90 = east; 180 = north), radius, camera height, fov, dy of the aim]. The lens whips from one to the
// next in about 0.75 s and drifts on, so every line has a move that lands on its word.
const MAN = [-1.05, 1.4, 1.0], PI = [0.35, 1.45, -6.5], MG = [0.35, 1.5, 4.5], MI = [0.05, 1.3, 5.4], DR = [0.8, 1.5, 6.5], DL = [-0.65, 1.4, 6.5], AL = [-0.3, 1.2, -2.0], ST = [-0.2, 0.95, 7.35], WO = [-1.4, 1.35, 1.0], LF = [-0.7, 0.8, 8.9];
const xz = (pos, look, fov = 56) => ({ pos, look, fov });
// The lens mostly keeps one heading through a passage and travels sideways and in and out: it turns round only where the story goes to the other end of the hall.
const F0 = xz([0.5, 2.4, 5.9], [-0.35, 1.3, 0.2], 56);
// Inside, the lens stays over the aisle (never over a head): it travels in, out and across, and turns round only where the story goes to the other end.
const LAND = [
  [W(3), xz([-1.0, 2.4, 3.6], [-0.3, 1.35, 0.8])], [W(5) + 0.1, xz([0.5, 2.4, 3.3], [-0.35, 1.35, 1.0], 50)], [W(10), xz([-0.9, 2.4, 5.9], [-0.1, 1.2, -1.0])],
  [W(15), xz([1.1, 2.8, 6.0], [-0.2, 1.1, -2.0], 60)], [W(18), xz([-1.2, 2.8, 2.6], [-0.1, 1.1, -2.4], 60)], [W(22), xz([0.7, 2.4, -2.9], [0.3, 1.35, -6.5], 48)],
  [W(26) - 0.05, xz([0.9, 2.4, -2.6], [-0.2, 1.3, 2.6])], [W(29), xz([-0.6, 2.4, 1.6], [-0.1, 1.1, 7.2], 60)], [W(31) + 0.15, xz([0.4, 2.4, 5.3], [-0.5, 0.9, 8.9], 58)], [W(35), xz([0.5, 2.4, 5.4], [0.65, 1.3, 8.9], 48)], [E(37), xz([0.2, 2.4, 5.2], [0.65, 1.3, 8.9], 48)],
  [W(40), xz([0.5, 2.4, -2.4], [-0.75, 1.2, 1.2], 50)], [W(44), xz([-0.9, 2.4, -1.4], [-0.7, 1.25, 1.2], 50)], [W(48), xz([0.9, 2.4, -2.0], [-0.75, 1.2, 1.2], 48)],
  [W(52), xz([0.6, 2.4, 1.1], [0.35, 1.5, 4.5])], [W(56), xz([-0.9, 2.4, -0.6], [0.35, 1.5, 4.5], 50)], [W(61), xz([0.9, 2.4, 1.4], [0.35, 1.5, 4.5])],
  [W(65), xz([0.6, 2.4, 1.6], [0.0, 1.2, 5.4])], [W(69), xz([-0.9, 2.4, 2.7], [0.0, 1.2, 5.4], 50)], [W(73), xz([0.8, 2.4, 0.4], [0.0, 1.2, 5.4], 50)],
  [W(77), xz([-0.8, 2.4, -4.4], [-0.6, 1.1, 1.0], 48)], [W(82), xz([0.4, 2.4, -1.9], [-0.5, 1.2, 1.0], 50)], [W(84) + 0.15, xz([-0.7, 2.4, -3.2], [-0.45, 1.25, 1.0], 48)],
  [W(87) + 0.1, xz([0.9, 2.4, 0.4], [0.45, 1.4, 6.5])], [W(92) + 0.1, xz([-0.4, 2.4, 3.1], [0.5, 1.45, 6.5], 52)], [W(97), xz([0.9, 2.4, 0.8], [0.4, 1.4, 6.5], 52)],
  [W(101) + 0.1, xz([-1.1, 2.4, 2.9], [-0.35, 1.3, 6.5])], [W(106), xz([0.3, 2.4, 3.8], [-0.55, 1.3, 6.5], 50)], [W(111) + 0.1, xz([-1.0, 2.4, 1.9], [-0.15, 1.3, 6.4], 50)], [W(116) + 0.1, xz([0.7, 2.4, 0.8], [0, 1.5, 6.5], 56)],
  [W(121), xz([-5.2, 3.5, -8.0], [0.0, 1.0, 2.0], 62)], [W(126), xz([5.2, 3.5, 0.0], [-0.2, 1.0, 1.6], 62)],
  [W(130), xz([1.9, 2.4, -1.4], [0.35, 1.35, -6.5])], [W(134), xz([-1.2, 2.4, -3.4], [0.35, 1.35, -6.5], 52)], [W(137), xz([1.3, 2.4, -2.4], [0.35, 1.35, -6.5], 48)], [W(142), xz([0.0, 2.4, -4.2], [0.35, 1.35, -6.5], 46)],
  [W(148), xz([0.8, 2.4, 1.2], [0.35, 1.5, 4.5])], [W(150) + 0.1, xz([-1.1, 2.4, -0.8], [0.35, 1.5, 4.5], 52)], [W(154), xz([0.9, 2.4, 0.9], [0.35, 1.5, 4.5], 52)], [W(157), xz([-0.4, 2.4, 0.0], [0.35, 1.5, 4.5], 50)],
  [W(162), xz([0.9, 2.4, 1.8], [-0.55, 1.35, 6.6], 52)], [W(166), xz([-1.1, 2.4, 3.6], [-0.65, 1.35, 6.6], 48)], [W(171), xz([0.5, 2.4, 2.4], [-0.6, 1.35, 6.6], 48)],
  [W(176), xz([0.5, 2.7, -2.4], [-0.5, 1.0, 1.2], 52)], [W(181), xz([-0.8, 2.4, -3.4], [-0.3, 1.4, 1.2], 48)], [W(185) + 0.1, xz([0.4, 2.4, -1.9], [-0.25, 1.4, 1.2], 50)],
  [W(188) + 0.1, xz([-1.2, 2.8, 5.8], [-0.2, 1.1, -2.0], 60)], [W(192), xz([1.2, 2.8, 3.6], [-0.2, 1.1, -2.2], 60)], [W(197), xz([0.8, 2.4, -3.2], [0.35, 1.35, -6.5], 48)],
  [W(202) + 0.25, xz([0.15, 2.4, 5.0], [-0.65, 0.45, -3.0], 54)], [W(210) - 0.15, { ...xz([0.0, 2.4, -2.5], [-0.65, 0.6, 3.0], 60), still: true }], [W(212) + 0.5, xz([0.2, 2.5, -0.9], [0.35, 0.9, 8.0], 58)],
  [W(216) + 0.15, xz([0.6, 2.1, 3.4], [-0.22, 1.0, 7.35], 54)], [W(221) + 0.3, xz([-0.6, 2.0, 3.9], [-0.22, 1.0, 7.35], 50)], [W(225), xz([0.4, 2.0, 3.5], [-0.22, 1.0, 7.35], 50)], [END + 0.3, xz([-0.15, 2.05, 3.8], [-0.22, 1.0, 7.35], 50)], [END + 0.98, { ...xz([0.9, 2.4, 5.6], [-1.9, 0.9, 1.4], 60), still: true }],
];
const LIFT = 2.9, FAR = 10;
const SPREAD = [4.4, 3.6, 0.7];
for (const [, [, c]] of LAND.entries()) if (c.pos[1] === 2.4) c.pos = [c.pos[0], LIFT, c.pos[2]];
for (const [i, [t, c]] of LAND.entries()) { if (c.pos[2] > 6.6 || t > W(202) || c.pos[1] > 3.4) continue; const [kx, ka, kb] = SPREAD, k = i % 2 ? ka : kb; c.pos = [Math.max(-2.4, Math.min(2.4, c.pos[0] * kx)), c.pos[1], Math.max(-8.2, Math.min(6.1, c.look[2] + Math.max(-FAR, Math.min(FAR, (c.pos[2] - c.look[2]) * k))))]; }
// shots where the sideways swing put heads between the lens and the one the line is about: kept nearer the aisle. [word, x, aim height]
for (const o of [{ w: 10, x: -0.9, y: 0.85, h: 2.4 }, { w: 26, h: 3.1, lx: 0.12 }, { w: 48, z: -2.4, x: 0.4, lx: -0.95, y: 0.9 }, { w: 31, z: 5.7 }, { w: 185, z: -2.8 }, { w: 40, z: -3.6 }, { w: 52, x: 0.6 }, { w: 56, z: -0.9 }, { w: 87, x: 0.8 }, { w: 134, z: -2.0 }, { w: 44, x: -1.15, h: 2.5, lx: -0.75 }, { w: 61, x: 0.9 }, { w: 65, x: 0.5, z: 2.0, h: 2.5 }, { w: 69, x: 0.05, z: 1.9, h: 2.5, lx: 0.05 }, { w: 73, x: 0.35, z: 1.6 }, { w: 92, x: -0.4, y: 1.1, h: 2.6 }, { w: 77, x: -0.6, z: -3.0 }, { w: 82, x: 0.5, z: -2.6 }, { w: 97, x: 1.7 }, { w: 142, z: -3.4 }, { w: 106, z: 2.4 }, { w: 166, z: 2.2 }, { w: 181, x: -0.9, z: -2.4 }, { w: 116, x: 0.9 }, { w: 150, x: -0.6, z: 0.2 }, { w: 154, x: 0.3 }, { w: 157, x: -0.3, z: 0.1 }, { w: 176, x: 0.7, y: 0.5, h: 2.5, z: -3.0 }, { w: 202, y: 0.4, h: 2.25 }, { w: 210, y: 0.45, h: 2.25, lx: -1.1 }]) { const e = LAND.filter(([t]) => Math.abs(t - W(o.w)) < 0.65).sort((a, b) => Math.abs(a[0] - W(o.w)) - Math.abs(b[0] - W(o.w)))[0]; if (!e) throw new Error('no landing near word ' + o.w); const c = e[1]; c.pos = [o.x ?? c.pos[0], o.h ?? c.pos[1], o.z ?? c.pos[2]]; c.look = [o.lx ?? c.look[0], o.y ?? c.look[1], c.look[2]]; }
const MOVE = 1.15, lp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), Kc = (T, c) => ({ T, pos: c.pos, look: c.look, fov: c.fov });
export const ROUTE = (() => {
  const L = [[0, F0], ...LAND, [LEN, F0]], out = [Kc(0, F0)];
  for (let i = 1; i < L.length; i++) { const [t0, a] = L[i - 1], [t1, b] = L[i], mv = Math.min(MOVE, (t1 - t0) * 0.7), leave = t1 - mv;
    if (leave - t0 > 0.12) out.push(Kc(leave, { pos: lp(a.pos, b.pos, b.still ? 0.02 : 0.292), look: lp(a.look, b.look, b.still ? 0.01 : 0.248), fov: a.fov }));
    // a long swing goes round its subject, not through it
    const m = lp(a.pos, b.pos, 0.5), lk = lp(a.look, b.look, 0.5), d = Math.hypot(m[0] - lk[0], m[2] - lk[2]), ch = Math.hypot(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
    if (false && i < L.length - 1) { const r = 2.5 / Math.max(0.3, d); out.push(Kc(t1 - mv / 2, { pos: [Math.max(-5.3, Math.min(5.3, lk[0] + (m[0] - lk[0]) * r)), m[1], m[2] > 6 !== lk[2] > 6 ? m[2] : lk[2] + (m[2] - lk[2]) * r], look: lk, fov: (a.fov + b.fov) / 2 })); }
    out.push(Kc(t1, b)); }
  return out;
})();
/** [T, x, y, z, yaw, pitch, fov, metres to what the picture is about] */
const CK = (() => { let py = 0; return ROUTE.map((k, i) => { const d = k.look.map((v, q) => v - k.pos[q]), h = Math.hypot(d[0], d[2]); let yaw = Math.atan2(-d[0], -d[2]); if (i) { while (yaw - py > Math.PI) yaw -= 2 * Math.PI; while (yaw - py < -Math.PI) yaw += 2 * Math.PI; } py = yaw; return [k.T, ...k.pos, yaw, Math.atan2(d[1], h), k.fov, k.f || Math.min(12, Math.hypot(...d))]; }); })();
const SMOOTH = 0.215;
export const camAt = (() => {
  const raw = curve(CK), turns = CK[CK.length - 1][4] - CK[0][4], HZ = 120, n = Math.round(LEN * HZ) + 1, R = Math.round(SMOOTH * 3.2 * HZ), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (SMOOTH * HZ)) ** 2)), sw = w.reduce((a, b) => a + b, 0);
  const ext = (T) => { if (T < 0) { const v = raw(T + LEN); v[3] -= turns; return v; } if (T > LEN) { const v = raw(T - LEN); v[3] += turns; return v; } return raw(T); };
  const src = Array.from({ length: n + 2 * R }, (_, i) => ext((i - R) / HZ)), tab = Array.from({ length: n }, (_, i) => { const o = new Array(7).fill(0); for (let k = 0; k <= 2 * R; k++) { const v = src[i + k], q = w[k] / sw; for (let d = 0; d < 7; d++) o[d] += v[d] * q; } return o; });
  return (T) => { const u = clamp01(T / LEN) * LEN * HZ, i = Math.min(n - 2, Math.floor(u)), f = u - i; return tab[i].map((v, d) => v + (tab[i + 1][d] - v) * f); };
})();
void sm; void lerp; void H; void MH; void PH; void E;
