// How an elephant walks: distance along a path -> body and four planted feet. Pure arithmetic (tested without the browser).
// A planted foot never moves on the ground. On the straight the stride is long; in a turn the steps get short, as with a real animal,
// so no foot ever has to reach across under the body (26 Dec 2026: the user saw crossed legs on the first board).
import * as THREE from 'three';
import { clamp01, LEN, lerp, sm, TAU, V } from './base.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const L0 = 1.95, L1 = 1.05;          // metres the body travels per step cycle: on the straight, in a tight turn

/** A path on the ground: points [x, z] joined by a smooth curve. at(s) -> { p, t, yaw } for the body's centre after s metres (it may run past either end, straight on). phase(s) counts step cycles; inv() is its inverse. */
export function track2(points) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 400; const len = c.getLength();
  const at = (s) => { const u = clamp01(s / len), p = c.getPointAt(u), t = c.getTangentAt(u); if (s < 0) p.addScaledVector(t, s); if (s > len) p.addScaledVector(t, s - len); return { p, t, yaw: Math.atan2(t.x, t.z) }; };
  const ds = 0.05, N = Math.ceil(len / ds) + 1, top = (N - 1) * ds, yaw = Array.from({ length: N }, (_, i) => at(Math.min(len, i * ds)).yaw), inv1 = new Float64Array(N), ph = new Float64Array(N);
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 12), b = Math.min(N - 1, i + 12), k = Math.abs(wrap(yaw[b] - yaw[a])) / ((b - a) * ds); inv1[i] = 1 / lerp(L0, L1, sm(0.07, 0.36, k)); }
  for (let pass = 0; pass < 2; pass++) { const q = inv1.slice(); for (let i = 0; i < N; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 8); j <= Math.min(N - 1, i + 8); j++) { s += q[j]; n++; } inv1[i] = s / n; } }
  for (let i = 1; i < N; i++) ph[i] = ph[i - 1] + ds * 0.5 * (inv1[i - 1] + inv1[i]);
  const phase = (s) => { if (s <= 0) return s / L0; if (s >= top) return ph[N - 1] + (s - top) / L0; const i = Math.min(N - 2, Math.floor(s / ds)), u = s / ds - i; return ph[i] + (ph[i + 1] - ph[i]) * u; };
  const inv = (f) => { if (f <= 0) return f * L0; if (f >= ph[N - 1]) return top + (f - ph[N - 1]) * L0; let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ph[m] <= f) lo = m; else hi = m; } return (lo + (f - ph[lo]) / (ph[hi] - ph[lo] || 1)) * ds; };
  return { len, at, phase, inv };
}
const PH = [0, 0.25, 0.5, 0.75], DUTY = 0.70;          // hind left, front left, hind right, front right: the lateral walk of an elephant
/** Feet and body for distance s along a path at `speed` (m/s). Each foot stays where it was planted while the body passes over it; at mid-stance it is exactly under its own shoulder or hip. */
export function stride(path, s, speed, _L = L0, scale = 1, lift = 0.17) {
  const duty = lerp(DUTY, 0.56, sm(1.6, 4.5, speed)), c = path.at(s), feet = [], off = [[-0.39, -1.09], [-0.41, 1.05], [0.39, -1.09], [0.41, 1.05]].map(([x, z]) => [x * scale, z * scale]), go = sm(0.02, 0.5, speed);
  const f0 = path.f0 || 0, f = path.phase(s) + f0, size = Math.sqrt(clamp01((path.inv(f + 0.5 - f0) - path.inv(f - 0.5 - f0)) / L0));      // f0: the step count carried over from the path before, so the feet go on where they were
  for (let k = 0; k < 4; k++) { const ph = f + PH[k], n = Math.floor(ph), u = ph - n, w = u < duty ? 0 : (u - duty) / (1 - duty), e = w * w * (3 - 2 * w), q = path.at(path.inv(n - PH[k] + DUTY / 2 + e - f0)), r = V(q.t.z, 0, -q.t.x), P = q.p.clone().addScaledVector(r, off[k][0]).addScaledVector(q.t, off[k][1]); P.y = lift * size * Math.sin(Math.PI * w) * go; P.pitch = (k % 2 ? 0.95 : 0.55) * size * Math.sin(Math.PI * Math.min(1, w * 1.15)) * go * (1 - 0.3 * w); P.down = u; feet.push(P); }
  const w = f * TAU; return { p: c.p, t: c.t, yaw: c.yaw, feet, bob: 0.018 * go * Math.cos(2 * w) - 0.045 * go, roll: 0.022 * go * Math.sin(w + 0.6), headPitch: 0.035 * go * Math.sin(2 * w + 0.8), chestYaw: 0.02 * go * Math.sin(w) };
}
/** Body and planted feet for a list of path segments; body and feet step over smoothly from one path to the next. null when he is away. keep: he stays at the end of his last path. */
export function walkAt(segs, T, keep = false) {
  let i = -1; for (let k = 0; k < segs.length; k++) if (T >= segs[k].from) i = k; if (i < 0) return null; const g = segs[i]; if (!keep && T > g.to + 0.5 && i === segs.length - 1 && g.to < LEN - 1) return null;
  const at = (q, t) => { const s = q.s(t), v = Math.abs(q.s(t + 0.03) - q.s(t - 0.03)) / 0.06; return { ...stride(q.path, s, v), v }; }, st = at(g, T); if (i > 0 && segs[i - 1].to >= g.from - 0.02) { const u = sm(0, 0.5, T - g.from); if (u < 1) { const o = at(segs[i - 1], g.from - 0.001); st.feet.forEach((f, k) => { const a = o.feet[k].clone(), d = a.distanceTo(f), y = f.y, q = sm(k * 0.15, k * 0.15 + 0.5, u); f.lerp(a, 1 - q); f.y = Math.max(y * q, Math.min(0.12, d * 0.5) * Math.sin(Math.PI * q)); }); st.p.lerp(o.p, 1 - u); st.yaw = o.yaw + wrap(st.yaw - o.yaw) * u; } }
  return st;
}
