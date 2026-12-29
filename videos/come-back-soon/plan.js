// Who is where, when. Pure numbers (no three.js): used by the scene, by route_check.mjs and by the props table. Metres; the door is x -0.75..0.75 in the wall z 0, the hall is z < 0, the porch and the lane z > 0.
import { clamp01, END, EV, lerp, sm } from './time.js';
export const SIZE = { you: 0.62, dada: 0.84, bade: 0.86, badi: 0.74, papa: 0.88, mummy: 0.8, chacha: 0.86, chachi: 0.8, girl: 0.5, b1: 0.86, b2: 0.84 };
export const HIPK = 0.611, HEADK = 1.349, RK = 0.3325, seatY = (h, s) => h - HIPK * s;
/** Walks: [t0, t1, [x, z] from, to, run?]. Between them a person stands where the last one ended; { at: t, to: [x, z] } moves somebody nobody can see. */
export function walker(moves, start) {
  const list = moves.map((m) => { if (!Array.isArray(m)) return m; const [t0, t1, a, b, run] = m, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(d / (run ? 0.5 : 0.42))), tau = (t1 - t0) / (n + 1); return { t0, t1, a, b, run, d, n, tau, dir: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], L: d / n }; });
  const at = (T) => {
    let p = start, dir = null;
    for (const m of list) {
      if (m.at !== undefined) { if (T >= m.at) p = m.to; continue; }
      if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = m.b; continue; }
      const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1);
      const feet = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? 1 : -1) * 0.06; return [m.a[0] + m.dir[0] * u - m.dir[1] * o, mv ? (m.run ? 0.15 : 0.075) * Math.sin(Math.PI * s) : 0, m.a[1] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s);
      return { x: m.a[0] + m.dir[0] * mid, z: m.a[1] + m.dir[1] * mid, feet, dir: m.dir, run: !!m.run, bob: (m.run ? 0.036 : 0.016) * Math.sin(Math.PI * s) };
    }
    // just before a first step and just after a last one the feet ease between standing and walking
    let near = null; for (const m of list) { if (m.at !== undefined) continue; for (const [t, q, u] of [[m.t0, m.a, sm(m.t0 - 0.16, m.t0, T)], [m.t1, m.b, 1 - sm(m.t1, m.t1 + 0.2, T)]]) if (u > 0 && u <= 1 && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.02 && Math.abs(T - t) < 0.21) near = { k: u, dir: m.dir, feet: [0.06, -0.06].map((o) => [q[0] + m.dir[1] * o, 0, q[1] - m.dir[0] * o]) }; }
    return { x: p[0], z: p[1], feet: null, near, dir, run: false, bob: 0 };
  };
  at.falls = list.filter((m) => m.t0 !== undefined).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => ({ t: +(m.t0 + m.tau * (k + 1)).toFixed(3), run: !!m.run, x: m.a[0] + m.dir[0] * Math.min(m.d, m.L * (k + 1)), z: m.a[1] + m.dir[1] * Math.min(m.d, m.L * (k + 1)) }))); return at;
}
export const COT = { y: 0.43, bade: [1.72, -1.2], dada: [1.14, -1.2] };
export const GO = {
  you: walker([{ at: 13.45, to: [5.6, -4.12] }, { at: 18.0, to: [-1.1, -1.7] }, [21.4, 22.75, [-1.1, -1.7], [1.1, -1.62]], [24.18, 24.72, [1.1, -1.62], [0.86, -1.85]], { at: 28.3, to: [0.5, -1.85] }, { at: 46.0, to: [-0.5, -2.05] }, { at: 50.85, to: [0.28, -1.0] }, [51.02, 52.8, [0.28, -1.0], [-0.55, 2.0], 1], [57.95, 58.95, [-0.55, 2.0], [-1.55, 4.9], 1]], [0.62, -1.5]),
  dada: walker([[13.85, 14.2, [6.5, -3.42], [7.3, -3.58]], [14.2, 14.75, [7.3, -3.58], [7.4, -5.0]], [15.2, 15.65, [7.4, -5.0], [7.25, -3.58]], [15.65, 15.95, [7.25, -3.58], [6.35, -3.42]], { at: 30, to: [-0.3, 0.98] }, [39.85, 40.5, [-0.3, 0.98], [-0.3, -0.12]], [47.1, 48.05, [-0.3, -0.12], [0.45, -1.2]], [48.05, 48.65, [0.45, -1.2], [1.14, -1.2]], { at: 53.1, to: [-0.13, 0.32] }], [6.5, -3.42]),
  bade: walker([[37.42, 37.92, [1.72, -1.2], [0.74, -1.28]], [37.92, 38.34, [0.74, -1.28], [0.76, -0.4]], [39.14, 39.62, [0.76, -0.4], [0.42, -0.24]], [39.7, 40.0, [0.42, -0.24], [0.32, -0.3]], [45.6, 46.1, [0.32, -0.3], [0.72, -1.25]], [46.1, 46.8, [0.72, -1.25], [1.72, -1.2]], { at: 53.1, to: [0.49, 0.3] }], COT.bade),
  badi: walker([{ at: 5.3, to: [3.6, 3.4] }, { at: 6.17, to: [-0.95, -1.45] }, { at: 18, to: [-1.6, -2.0] }, [22.35, 23.55, [-1.6, -2.0], [0.62, -1.5]], [24.2, 24.75, [0.62, -1.5], [0.38, -1.72]], { at: 28.3, to: [-1.3, -1.95] }], [-0.88, 0.8]),
  papa: walker([{ at: 15, to: [0.68, -0.42] }, { at: 28.3, to: [-0.68, -1.15] }, { at: 50.8, to: [-0.3, 0.8] }, [51.0, 53.4, [-0.3, 0.8], [1.1, 6.2], 1]], [0.74, -0.5]),
  mummy: walker([{ at: 15, to: [-1.75, -2.4] }, { at: 28.3, to: [-1.06, -1.3] }, { at: 50.8, to: [0.2, 1.35] }, [51.0, 53.4, [0.2, 1.35], [1.75, 6.5], 1]], [-1.6, -2.75]),
  chacha: walker([[0.0, 1.15, [-0.05, 2.7], [1.6, 5.2]], { at: 15, to: [-0.48, -0.4] }], [-0.05, 2.7]),
  chachi: walker([{ at: 5.7, to: [1.12, -1.05] }, [11.0, 11.75, [1.12, -1.05], [0.4, -0.8]]], [0.88, 0.75]),
  girl: walker([[1.55, 2.1, [0.3, 1.45], [0.56, 1.25]], { at: 5.7, to: [0.99, -1.62] }, [11.05, 11.75, [0.99, -1.62], [0.62, -0.95]]], [0.3, 1.45]),
  b1: walker([[6.5, 9.6, [0.05, -0.2], [-0.34, 0.95]]], [0.05, -0.2]), b2: walker([[6.5, 9.6, [0.5, -0.3], [0.32, 1.2]]], [0.5, -0.3]),
};
/** how deep somebody sits: 1 on the seat, 0 on their feet */
export const SIT = { bade: (T) => 1 - sm(37.12, 37.5, T) + sm(46.9, 47.25, T) * (T < 53.1 ? 1 : 0), dada: (T) => sm(48.7, 49.1, T) * (T < 53.1 ? 1 : 0), you: (T) => (T > 28.3 && T < 50.8 ? 1 : 0), papa: (T) => (T > 28.3 && T < 50.8 ? 1 : 0), mummy: (T) => (T > 28.3 && T < 50.8 || T < 14 ? 1 : 0) };
export const seatH = { bade: COT.y, dada: COT.y, you: 0.13, papa: 0.13, mummy: 0.13 };
export const SEEN = {
  you: (T) => T > 5.75 && T < 59.2, dada: (T) => T > 13 && T < 18.0 || T > 38.9, bade: () => true, badi: (T) => T < 52.9, papa: (T) => T > 6.17 && T < 55, mummy: (T) => T < 55, chacha: (T) => T < 3 || T > 15 && T < 28.3, chachi: (T) => T < 14, girl: (T) => T < 14, b1: (T) => T > 6.15 && T < 13.4, b2: (T) => T > 6.15 && T < 13.4,
};
/** they shrink back along the floor when the door opens */
export const scoot = (T) => -1.3 * sm(39.15, 40.0, T);
export function placeOf(n, T) { const g = GO[n](T), k = SIT[n] ? SIT[n](T) : 0; let { x, z } = g; if ((n === 'papa' || n === 'mummy') && T > 28.3 && T < 50.8) x += scoot(T); if (n === 'bade' && k > 0 && T < 53.1) { const c = COT.bade; x = lerp(x, T < 40 ? c[0] : c[0], T < 40 ? k : k); z = lerp(z, c[1], k); } if (n === 'dada' && k > 0) { x = lerp(x, COT.dada[0], k); z = lerp(z, COT.dada[1], k); } const y = k ? lerp(g.bob, seatY(seatH[n], SIZE[n]), k) : g.bob; return { ...g, x, y, z, seat: k > 0.5, sit: k }; }
/** the times in which a face is meant to be read whole */
export const STAR = { badi: [[0, 4.5], [9.9, 11.1], [23.5, 26], [45.6, 46.7]], chachi: [[0.8, 4.5], [9.9, 11.0]], girl: [[2.2, 4.5], [9.9, 11.0]], you: [[8.0, 11.2], [14.4, 17.2], [22.8, 26], [30.6, 37.2], [57.3, 57.9]], papa: [[10, 11.0], [36.6, 37.0]], mummy: [], bade: [[12.0, 13.1], [22.8, 36], [37.6, 38.3], [39.9, 45.0], [48.4, 50.7], [53.9, END]].filter((q) => q[0] !== 22.8).concat([[22.8, 29.3]]), dada: [[15.8, 17.2], [40.45, 45.0], [47.6, 50.7], [53.9, END]], chacha: [[0, 0.25], [19.3, 21.3]] };
export const PEOPLE = (T) => Object.fromEntries(Object.keys(GO).filter((n) => SEEN[n](T)).map((n) => { const p = placeOf(n, T), s = SIZE[n]; return [n, { p: [p.x, p.y + HEADK * s, p.z], r: RK * s, star: (STAR[n] || []).some(([a, b]) => T >= a && T <= b) }]; }));
void EV;

/** the two photographs beside the door, one above the other: [x, y, z], half width, half height */
export const PHOTO = { low: [-1.17, 0.94, -0.13], high: [-1.17, 1.68, -0.13], w: 0.25, h: 0.31 };
