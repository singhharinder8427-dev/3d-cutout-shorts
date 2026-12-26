// How an elephant walks: distance along a path -> body and four planted feet. Pure arithmetic.
import * as THREE from 'three';
import { clamp01, lerp, sm, TAU, V } from './base.js';
// ================================================================ walking
/** A path on the ground: points [x, z] joined by a smooth curve. at(s) -> { p, yaw } for the body's centre after s metres (it may run past either end, straight on). */
export function track2(points) { const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 400; const len = c.getLength(); return { len, at: (s) => { const u = clamp01(s / len), p = c.getPointAt(u), t = c.getTangentAt(u); if (s < 0) p.addScaledVector(t, s); if (s > len) p.addScaledVector(t, s - len); return { p, t, yaw: Math.atan2(t.x, t.z) }; } }; }
const PH = [0, 0.25, 0.5, 0.75], DUTY = 0.70;
/** Feet and body for distance s along a path at `speed` (m/s). Feet stay planted while the body passes over them. */
export function stride(path, s, speed, L = 1.95, scale = 1, lift = 0.17) {
  const duty = lerp(DUTY, 0.56, sm(1.6, 4.5, speed)), a = (duty * L) / 2, c = path.at(s), feet = [], off = [[0.39, -1.09], [0.41, 1.05], [-0.39, -1.09], [-0.41, 1.05]].map(([x, z]) => [x * scale, z * scale]), go = sm(0.02, 0.5, speed);
  for (let k = 0; k < 4; k++) { const ph = s / L + PH[k], n = Math.floor(ph), u = ph - n, s0 = (n - PH[k]) * L + a, w = u < duty ? 0 : (u - duty) / (1 - duty), e = w * w * (3 - 2 * w), sf = s0 + L * e, q = path.at(sf + off[k][1]), r = V(q.t.z, 0, -q.t.x), P = q.p.clone().addScaledVector(r, off[k][0]); P.y = lift * Math.sin(Math.PI * w) * go; P.pitch = (k % 2 ? 0.95 : 0.55) * Math.sin(Math.PI * Math.min(1, w * 1.15)) * go * (1 - 0.3 * w); P.down = u; feet.push(P); }
  const w = (s / L) * TAU; return { p: c.p, yaw: c.yaw, feet, bob: 0.018 * go * Math.cos(2 * w) - 0.045 * go, roll: 0.022 * go * Math.sin(w + 0.6), headPitch: 0.035 * go * Math.sin(2 * w + 0.8), chestYaw: 0.02 * go * Math.sin(w) };
}
