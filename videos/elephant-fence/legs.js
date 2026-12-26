// Jointed legs with planted feet (Standing Order 16). gait() is pure arithmetic; legs() draws them in the cards' ink. From the milk packet Short.
import * as THREE from 'three';
import { clamp01, lerp, M, noRay, SD, sm, UP, V } from './base.js';
/** The state of a walk or run from [x0, z0] to [x1, z1] during [t0, t1]: body, two feet, planted while the other swings. null outside it. */
export function gait(T, t0, t1, [x0, z0], [x1, z1]) {
  if (T < t0 || T >= t1) return null; const d = Math.hypot(x1 - x0, z1 - z0), run = d / (t1 - t0) > 1.7, n = Math.max(2, Math.round(d / (run ? 0.62 : 0.42))), tau = (t1 - t0) / (n + 1), L = d / n, dir = [(x1 - x0) / d, (z1 - z0) / d];
  const k = Math.min(n, Math.floor((T - t0) / tau)), s = clamp01((T - t0 - k * tau) / tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < n) u[i % 2] = L * (i + 1); else u[n % 2] = d; } return u; }, a = after(k), b = after(k + 1);
  const feet = [0, 1].map((f) => { const u = a[f] === b[f] ? a[f] : lerp(a[f], b[f], sm(0.04, 0.96, s)), y = a[f] === b[f] ? 0 : (run ? 0.17 : 0.085) * Math.sin(Math.PI * s), o = (f ? 1 : -1) * 0.065; return V(x0 + dir[0] * u - dir[1] * o, y, z0 + dir[1] * u + dir[0] * o); }), u = lerp((a[0] + a[1]) / 2, (b[0] + b[1]) / 2, s);
  return { x: x0 + dir[0] * u, z: z0 + dir[1] * u, dir, run, feet, bob: (run ? 0.06 : 0.025) * (Math.sin(Math.PI * s) - 0.5), blend: sm(t0, t0 + tau * 0.8, T) * (1 - sm(t1 - tau * 0.8, t1, T)) };
}
export function legs({ r = 0.0054, len = 0.66, color = '#1c1a22', shoe = null } = {}) {
  const k = SD(color, { roughness: 0.75 }), sk = shoe ? SD(shoe, { roughness: 0.6 }) : k, g = new THREE.Group(), seg = new THREE.CylinderGeometry(r, r, 1, 8), ball = new THREE.SphereGeometry(r * 1.25, 10, 8), sh = new THREE.SphereGeometry(1, 16, 10).scale(0.026, 0.021, 0.05).translate(0, 0.018, 0.018);
  const L = [0, 1].map(() => { const o = { a: M(seg, k), b: M(seg, k), n: M(ball, k), f: M(sh, sk) }; for (const m of Object.values(o)) { m.frustumCulled = false; g.add(m); } return o; }), q = new THREE.Quaternion();
  const span = (m, p, t) => { const d = t.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.copy(q.setFromUnitVectors(UP, d.divideScalar(l))); m.scale.set(1, l, 1); };
  g.userData.update = (hips, feet, forward, size = 1, reach = len) => {
    const half = (reach * size) / 2;
    for (let i = 0; i < 2; i++) {
      const h = hips[i], ankle = feet[i].clone().add(V(0, 0.024 * size, 0)), d = ankle.clone().sub(h), dist = Math.min(d.length(), half * 1.998), u = d.normalize(), out = Math.sqrt(Math.max(0, half * half - (dist / 2) ** 2));
      const bend = forward.clone().addScaledVector(u, -forward.dot(u)); if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1); bend.normalize();
      const knee = h.clone().addScaledVector(u, dist / 2).addScaledVector(bend, out);
      span(L[i].a, h, knee); span(L[i].b, knee, ankle); L[i].n.position.copy(knee); L[i].f.position.copy(feet[i]); L[i].f.rotation.set(0, Math.atan2(forward.x, forward.z), 0); L[i].f.scale.setScalar(size);
    }
  };
  return noRay(g);
}

// ================================================================ the milkman's cycle: crate of pouches, two cans, a lamp in front, a red light behind
