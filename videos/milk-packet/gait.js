// Real steps (Standing Order 16): every walk or run is planned as footfalls; a planted foot never moves while the body passes over it.
// Pure numbers (no three.js): the scene draws jointed legs from this, and the sound lays a footstep on every plant.
import { AT, clamp01, EV, lerp, sm, W } from './time.js';

const WALK = { len: 0.34, tau: 0.29, lift: 0.085, bob: 0.03, run: false }, RUN = { len: 0.46, tau: 0.2, lift: 0.17, bob: 0.075, run: true };
/** The moves of one person, from the places table: [{ t0, t1, from, to, dir, side, n, tau, d, ...style }]. */
function plan(who) {
  const a = AT[who], out = [];
  for (let i = 0; i + 1 < a.length; i++) {
    const p = a[i], q = a[i + 1]; if (!q[3]) continue;
    const d = Math.hypot(q[1] - p[1], q[2] - p[2]); if (d < 0.05) continue;
    const t0 = p[0], win = q[0] - p[0], S = who === 'milk' ? { ...WALK, len: 0.46 } : d / win > 1.3 ? RUN : WALK, n = Math.max(2, Math.round(d / S.len)), tau = Math.min(S.tau, win / (n + 1));
    out.push({ t0, t1: t0 + tau * (n + 1), from: [p[1], p[2]], to: [q[1], q[2]], dir: [(q[1] - p[1]) / d, (q[2] - p[2]) / d], n, tau, d, ...S });
  }
  return out;
}
export const PLAN = { you: plan('you'), milk: plan('milk') };
/** Where the body and the two feet are along a move at time T. Feet: { u: metres along the move, y: height }. */
function at(m, T) {
  const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), L = m.d / m.n;
  const after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = L * (i + 1); else u[m.n % 2] = m.d; } return u; };       // where the feet are after j footfalls
  const a = after(k), b = after(k + 1), feet = [0, 1].map((f) => (a[f] === b[f] ? { u: a[f], y: 0 } : { u: lerp(a[f], b[f], sm(0.04, 0.96, s)), y: m.lift * Math.sin(Math.PI * s) }));
  return { u: lerp((a[0] + a[1]) / 2, (b[0] + b[1]) / 2, s), feet, s, k, bob: m.bob * (Math.sin(Math.PI * s) - 0.55) };
}
/** The person's state at T: null when standing still; else the body's place, the feet in the world and which way they are going. */
export function stepping(who, T) {
  const m = (PLAN[who] || []).find((q) => T >= q.t0 && T < q.t1); if (!m) return null;
  const g = at(m, T), perp = [-m.dir[1], m.dir[0]], pt = (u, o) => [m.from[0] + m.dir[0] * u + perp[0] * o, m.from[1] + m.dir[1] * u + perp[1] * o];
  return { x: m.from[0] + m.dir[0] * g.u, z: m.from[1] + m.dir[1] * g.u, bob: g.bob, dir: m.dir, run: m.run, phase: g.k + g.s, blend: sm(m.t0, m.t0 + m.tau * 0.8, T) * (1 - sm(m.t1 - m.tau * 0.8, m.t1, T)),
    feet: g.feet.map((f, i) => { const [x, z] = pt(f.u, (i ? 1 : -1) * 0.065); return { x, z, y: f.y }; }) };
}
/** Every footfall: [{ t, who, run, x, z }]. */
export const FOOTFALLS = Object.entries(PLAN).flatMap(([who, list]) => list.flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => { const u = k < m.n ? (m.d / m.n) * (k + 1) : m.d; return { t: +(m.t0 + m.tau * (k + 1)).toFixed(3), who, run: m.run, x: m.from[0] + m.dir[0] * u, z: m.from[1] + m.dir[1] * u }; })));

/** Where a walker's body is at T, also between moves (arrived early: they stand at the end of the move, not sliding on). */
export function placeAt(who, T) {
  const g = stepping(who, T); if (g) return { x: g.x, z: g.z, g };
  const a = AT[who]; let i = 0; while (i + 1 < a.length && a[i + 1][0] <= T) i++; const p = a[i], q = a[i + 1];
  return q && q[3] && (PLAN[who] || []).some((m) => m.t0 === p[0] && T >= m.t1) ? { x: q[1], z: q[2], g: null } : { x: p[1], z: p[2], g: null };
}
