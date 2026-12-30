// A walk as a list of footsteps. A foot on the ground never moves; the body follows the feet. Pure arithmetic, metres and seconds.
import { PX_M } from 'cutout';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;
/** legs: [{ t0, from, to, steps, tau }] walks in order, standing in between. Returns at(T): the body's x and what figure.js needs. */
export function walker(walks, gap = 0.105) {
  const S = [], stand = (x) => [x - gap, x + gap]; let feet = stand(walks[0].from), k = 0;
  for (const w of walks) { const dir = Math.sign(w.to - w.from), n = w.steps, end = stand(w.to), first = dir > 0 ? 1 : 0; for (let i = 0; i <= n; i++) { const f = (first + i) % 2, last = i >= n - 1, to = last ? end[f] : w.from + (w.to - w.from) * ((i + 0.75) / (n - 0.2)); S.push({ f, t0: w.t0 + i * w.tau, t1: w.t0 + i * w.tau + w.tau * 0.96, a: feet[f], b: to, dir, last, d0: k++ }); feet[f] = to; } }
  const foot = (f, T) => { let x = stand(walks[0].from)[f], air = null, dir = 0, prev = null, next = null; for (const s of S) if (s.f === f) { if (T >= s.t1) { x = s.b; prev = s; } else if (T >= s.t0) { air = s; } else if (!next) next = s; } if (air) { const u = (T - air.t0) / (air.t1 - air.t0); x = lerp(air.a, air.b, sm(0.02, 0.98, u)); return { x, u, s: air, prev }; } return { x, u: null, prev, next }; };
  const mean = (T) => (foot(0, T).x + foot(1, T).x) / 2, body = (T) => { let a = 0, b = 0; for (let i = -8; i <= 8; i++) { const g = Math.exp(-0.5 * (i / 3.4) ** 2); a += g * mean(T + i * 0.03); b += g; } return a / b; };
  const face = (T) => { let d = 0, o = 0; for (const w of walks) { const dir = Math.sign(w.to - w.from), e = w.t0 + (w.steps + 1) * w.tau; if (T > w.t0 - 0.34) { o = d; d = lerp(o, dir, sm(w.t0 - 0.34, w.t0 + 0.02, T)); } if (T > e + 0.05) d = lerp(d, dir * 0.45, sm(e + 0.05, e + 0.35, T)); } return d; };
  return { body, face, steps: S, foot,
    at(T) { const x = body(T), v = (body(T + 0.03) - body(T - 0.03)) / 0.06, d = face(T), F = [0, 1].map((f) => { const q = foot(f, T), px = (q.x - x) / PX_M, out = f ? 1 : -1; let y = 0, rot = 0, toe = false; const go = clamp(Math.abs(v) / 0.5);
        if (q.u !== null) { y = -34 * Math.sin(Math.PI * q.u) ** 0.9 * (q.s.last && Math.abs(q.s.b - q.s.a) < 0.3 ? 0.55 : 1); rot = go * (0.55 * (1 - sm(0, 0.5, q.u)) - 0.34 * sm(0.45, 0.85, q.u) * (1 - 0.35 * sm(0.9, 1, q.u))); }
        else { if (q.prev && T - q.prev.t1 < 0.12) rot = -0.22 * go * (1 - sm(0, 0.12, T - q.prev.t1)); if (q.next && q.next.t0 - T < 0.17) { toe = true; rot = 0.5 * go * sm(0.17, 0, q.next.t0 - T); } }
        if (q.u !== null && rot > 0 && q.u < 0.12) toe = false;
        const walking = clamp(Math.abs(v) / 0.35), dd = lerp(out, d >= 0 ? 1 : -1, Math.max(walking, sm(0.5, 0.95, Math.abs(d)))); return { x: px, y, rot, toe, d: Math.abs(dd) < 0.3 ? (dd < 0 ? -0.3 : 0.3) : dd }; });
      const spread = Math.abs(F[0].x - F[1].x), swing = clamp((F[1].x - F[0].x - 2 * gap / PX_M * (1 - clamp(Math.abs(v)))) / 230, -1, 1) * clamp(Math.abs(v) / 0.6); return { x, v, turn: 0.75 * d, gait: { feet: F, dir: d >= 0 ? 1 : -1, go: Math.max(sm(0.05, 0.55, Math.abs(v)), F.some((q) => q.y < -2) ? 0.55 : 0), bob: 17 * clamp(spread / 250) ** 1.6 - 3, lean: 0.045 * clamp(v / 1.1, -1, 1), swing, far: d >= 0 ? 0 : 1 } }; } };
}
