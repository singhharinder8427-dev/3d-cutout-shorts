// Film time of "Lost at the Mela": word times, events, places, paths. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 60.8;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const EV = {
  stop: 0.95, horn: W(2), gone: W(7), hand: W(12), counter: W(24), cry2: W(37), ravi: W(41), recoil: 11.2, gola: W(71) + 0.05, land: W(71) + 0.32,
  memA: 20.13, take: W(75) + 0.1, push: W(77), slip: W(86), grab: W(91), whose: W(95), memB: 25.45, give: W(104) - 0.25, close: W(105) - 0.3, now: 28.22,
  clasp: 29.05, turn: 29.24, walk: 29.27, there: 32.7, ask: W(142), tight: W(153), fling: W(162), lost: W(169), take2: W(176), warm: W(181), home: 46.7, palmStop: 49.8, palm: W(194), orange: W(197), ice: W(202),
  real: W(206), says: W(217), kneel: 52.05, rise: 54.35, drag: 59.35, both: W(222), again: W(225),
};
/** sizes: you, the two small ones, and grown people */
export const SIZE = { you: 0.72, bittu: 0.56, other: 0.56, maa: 0.93, vol: 0.95, vendor: 0.95 };
export const HEADY = 1.349, HEADR = 0.3325, HIPY = 0.612;
/** Is it a memory? 'cart' | 'gate' | null. The lens looks away from the present while it changes. */
export const mem = (T) => (T > EV.memA && T < EV.memB ? 'cart' : T >= EV.memB && T < EV.now ? 'gate' : null);
/** 1 = the golden hour of the memories, 0 = this evening */
export const gold = (T) => sm(19.75, 20.05, T) * (1 - sm(28.05, 28.4, T));
/** Walks along timed points [[t, x, z], ...]: planted feet, one lifted at a time. */
export function walker(P, { step = 0.36 } = {}) {
  const L = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]); if (d < 0.02) continue; const n = Math.max(2, Math.round(d / step)); L.push({ t0: a[0], t1: b[0], a, b, d, n, tau: (b[0] - a[0]) / (n + 1), L: d / n, dir: [(b[1] - a[1]) / d, (b[2] - a[2]) / d] }); }
  const at = (T) => { let p = [P[0][1], P[0][2]], dir = null; for (const m of L) { if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = [m.b[1], m.b[2]]; continue; } const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1); const ft = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? -1 : 1) * 0.055; return [m.a[1] + m.dir[0] * u - m.dir[1] * o, mv ? 0.06 * Math.sin(Math.PI * s) : 0, m.a[2] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s); return { x: m.a[1] + m.dir[0] * mid, z: m.a[2] + m.dir[1] * mid, feet: ft, dir: m.dir, bob: 0.014 * (Math.sin(Math.PI * s) - 0.5), phase: k + s }; } return { x: p[0], z: p[1], feet: null, dir, bob: 0 }; };
  at.falls = L.flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => +(m.t0 + m.tau * (k + 1)).toFixed(3))); return at;
}
// ================================================================ who is where (x right, z towards the first lens; the lane runs along z)
export const COUNTER = [-1.55, -5.35], CRY = [-0.12, -4.52], GOLA = [0.38, 0.12], CART = [-2.75, 2.15], GATE = [2.0, 5.2], PALM_AT = -0.45;
const walks = {
  you: walker([[EV.stop, 0, 0.38], [EV.recoil, 0, 0.38], [EV.recoil + 0.6, 0, -0.06], [EV.walk, 0, -0.06], [EV.there, 0, -3.9], [EV.home, 0, -3.9], [EV.palmStop, 0, PALM_AT], [EV.drag, 0, PALM_AT], [END + EV.stop, 0, 0.38]]),
  bittu: walker([[EV.stop, 0.6, 0.38], [EV.recoil + 0.08, 0.6, 0.38], [EV.recoil + 0.68, 0.6, -0.06], [29.4, 0.6, -0.06], [30.3, 0.36, -0.5], [32.95, 0.12, -3.42], [38.4, 0.12, -3.42], [EV.fling + 0.1, 0.12, -3.42], [42.8, 0.02, -2.98], [43.36, 0.02, -2.95], [44.05, -0.1, -1.72]], { step: 0.28 }),
  other: walker([[0, ...CRY], [44.2, ...CRY], [45.1, 0.3, -4.3], [46.55, 0.3, -4.3], [47.6, 0.58, -3.2], [EV.palmStop, 0.6, PALM_AT], [EV.drag - 0.05, 0.6, PALM_AT], [END + EV.stop, 0.6, 0.38]], { step: 0.28 }),
};
export const MEM = { cart: { you: [-1.45, 1.55], bittu: [-1.98, 1.92] }, gate: { you: [0.12, 3.25], bittu: [1.12, 3.3], maa: [0.78, 3.5] } };
/** the memory's little brother is pushed back a step by the crowd and disappears behind people */
const memB = walker([[0, -1.98, 1.92], [EV.push + 0.5, -1.98, 1.92], [EV.slip + 0.4, -1.98, 2.2]], { step: 0.2 });
export const RET = [[54.9, -1.3, -6.5], [56.3, -0.3, -6.35], [58.0, ...CRY]];      // the real one, brought back to the counter behind you
const back = walker(RET, { step: 0.28 });
export function place(who, T) {
  const m = mem(T);
  if (m && MEM[m][who]) { if (m === 'cart' && who === 'bittu') return memB(T); const p = MEM[m][who]; return { x: p[0], z: p[1], feet: null, dir: null, bob: 0 }; }
  if (who === 'bittu' && T > 46) return back(T);
  if (T < EV.stop && who !== 'other') return walks[who === 'bittu' ? 'other' : who](T + END);      // the last steps of the film are the first ones
  return walks[who](T);
}
export const falls = { you: walks.you.falls, bittu: walks.bittu.falls, other: walks.other.falls };
/** who is in the world at all */
export const here = (who, T) => { const m = mem(T); if (who === 'maa') return m === 'gate'; if (who === 'bittu') return T < 44.05 || T > RET[0][0]; if (who === 'other') return !m; return true; };
/** Maa bends her knees to you */
export const MAABEND = -0.17;
export const headOf = (who, T) => { const s = SIZE[who], p = who === 'maa' ? { x: MEM.gate.maa[0], z: MEM.gate.maa[1], bob: MAABEND } : place(who, T); const k = who === 'you' && T > EV.kneel ? sm(EV.kneel, EV.kneel + 0.6, T) * (1 - sm(EV.rise, EV.rise + 0.6, T)) : 0; return [p.x + 0.06 * k, HEADY * s + (p.bob || 0) - 0.27 * k, p.z + 0.19 * k, HEADR * s]; };
/** where two hands are joined */
export const JCART = [-1.71, 0.47, 1.76], JGATE = [0.57, 0.47, 3.27], GIVE = [-2.15, 0.78, 2.2];
export function joint(T) { const m = mem(T); if (m === 'cart') return T < EV.slip ? JCART : [-1.68, 0.47, 1.83]; if (m === 'gate') return JGATE; const a = place('you', T), f = T > 44.8 ? 'other' : 'bittu', b = place(f, T), u = 0.47; return [lerp(a.x, b.x, u), 0.46 + 0.012 * Math.sin((T / END) * Math.PI * 2 * 48), lerp(a.z, b.z, u)]; }
/** your raised palm while you look at it (the left hand in the picture) */
export const PALM = [-0.22, 0.79, PALM_AT + 0.36];
/** kneeling beside the burst gola: 0..1, where the body is then, and where the palm is held over it */
export const kneel = (T) => sm(EV.kneel, EV.kneel + 0.6, T) * (1 - sm(EV.rise, EV.rise + 0.6, T)), KNEEL = { x: 0.06, z: -0.26, y: -0.27 }, PALM2 = [0.19, 0.17, 0.02];
// ================================================================ the crowd (present walks; the memories have their own places)
const EXW = {
  farmer: [[0.8, 2.6, 2.9], [2.4, 1.6, 1.0], [8.4, 1.4, -7.4], [41.0, 0.42, -6.6], [44.5, 0.42, -1.3], [47.0, 2.6, 2.9]], skym: [[9.6, 2.8, 2.9], [11.2, 1.75, 1.2], [18.5, 1.5, -7.2], [41.0, 0.36, -7.25], [44.7, 0.38, -1.75], [47.3, 2.8, 2.9]], redw: [[8.8, -0.55, -4.85], [11.6, -0.6, -7.7], [41.0, 0.5, -7.85], [45.0, 0.4, -2.2], [47.9, 2.8, 2.0], [54.9, -1.62, -6.5], [56.4, -0.62, -6.4], [58.05, -0.55, -4.85]],
  blueg: [[0, -1.75, -3.75]], orangeg: [[0, -1.72, -4.4]], oldm: [[0, 0.85, -5.6]], balloon: [[0, 3.15, 0.1]], vol: [[0, -1.3, -5.72]], sweet: [[0, -3.2, -2.35]], bangle: [[0, -3.2, -0.35]], vendor: [[0, -3.25, 2.1]],
};
/** jumps in a walk (the person is out of the picture then): the second time of the pair */
const CUTS = { farmer: [41.0], skym: [41.0], redw: [41.0, 54.9] };
export const EXTRAS = Object.keys(EXW);
const EXP = Object.fromEntries(EXTRAS.map((k) => { const segs = [[]]; for (const p of EXW[k]) { if ((CUTS[k] || []).includes(p[0])) segs.push([]); segs[segs.length - 1].push(p); } return [k, segs.map((q) => [q[0][0], walker(q, { step: 0.5 })])]; }));
export const MEMX = { cart: { farmer: walker([[20.7, -1.05, 3.5], [22.55, -1.5, 2.2]], { step: 0.42 }), redw: walker([[20.4, -3.4, 3.3], [21.9, -2.75, 3.05]]), skym: [-3.9, 1.1], balloon: [-3.6, 0.55], other: walker([[21.7, -2.32, 3.4], [22.9, -2.2, 2.3], [24.5, -2.26, 1.15]], { step: 0.26 }), vendor: [-2.42, 2.74], sweet: [-3.2, -2.35], bangle: [-3.2, -0.35] }, gate: { farmer: [-1.5, 2.2], redw: [2.35, 2.55], oldm: [2.0, 4.6], blueg: [1.75, 5.0], orangeg: [-0.55, 5.5], skym: [2.7, 5.9], other: [3.5, 5.35], balloon: [3.15, 0.1] } };
export function exAt(k, T) { const m = mem(T); if (m) { const p = MEMX[m][k]; return typeof p === 'function' ? p(T) : p ? { x: p[0], z: p[1], feet: null, dir: null, bob: 0 } : null; } let f = EXP[k][0][1]; for (const [t, w] of EXP[k]) if (T >= t) f = w; return f(T); }
export const exFalls = Object.fromEntries(EXTRAS.map((k) => [k, EXP[k].flatMap(([, f]) => f.falls)]));
