// Where people walk (pure numbers, tested in route_check.mjs).
import { clamp01, DBL, END_HIM, EV, lerp, MAA, MAA2, sm, STAND } from './time.js';
/** Walks: [t0, t1, [x, z] from, to]; { at: t, to: [x, z] } moves somebody nobody can see. Each foot stays where it is put while the body passes over it. */
export function walker(moves, start) {
  const list = moves.map((m) => { if (!Array.isArray(m)) return m; const [t0, t1, a, b] = m, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 0.42)), tau = (t1 - t0) / (n + 1); return { t0, t1, a, b, d, n, tau, dir: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], L: d / n }; });
  const at = (T) => {
    let p = start, dir = null;
    for (const m of list) {
      if (m.at !== undefined) { if (T >= m.at) p = m.to; continue; }
      if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = m.b; continue; }
      const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1);
      const feet = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? 1 : -1) * 0.06; return [m.a[0] + m.dir[0] * u - m.dir[1] * o, mv ? 0.075 * Math.sin(Math.PI * s) : 0, m.a[1] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s);
      return { x: m.a[0] + m.dir[0] * mid, z: m.a[1] + m.dir[1] * mid, feet, dir: m.dir, bob: 0.02 * (Math.sin(Math.PI * s) - 0.5), walking: true };
    }
    return { x: p[0], z: p[1], feet: null, dir, bob: 0, walking: false };
  };
  at.falls = list.filter((m) => m.t0 !== undefined).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => +(m.t0 + m.tau * (k + 1)).toFixed(3))); return at;
}
const P = (q) => [q[0], q[2]], D = P(DBL), S = P(STAND), M = P(MAA), M2 = P(MAA2);
/** Maa's phone, where it is held while the two of you fill the picture */
export const TWIN = [0.2, 1.07, 0.6];
export const GO = {
  you: walker([], [-0.27, -0.6]),
  him: walker([[EV.go, 29.64, D, [0.2, -1.14]], [29.64, 30.16, [0.2, -1.14], [0.3, -1.8]], [30.16, EV.gone, [0.3, -1.8], [0.47, -2.7]], [45.62, 46.2, [0.47, -2.7], S], [EV.walk, 49.35, S, [0.09, -0.85]], [49.35, EV.there, [0.09, -0.85], [-0.02, 1.42]], [51.5, 52.1, [-0.02, 1.42], P(END_HIM)]], D),
  maa: walker([[36.95, 38.2, M, M2], [50.0, 50.6, M2, [-1.05, 1.0]], [50.75, 51.6, [-1.05, 1.0], [-0.86, 0.35]]], M),
};
