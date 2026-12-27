// Hands: the people's own (thin black line arm, round black hand, line fingers; Standing Order 15) and its grey ones with too many joints. From the milk packet Short.
import * as THREE from 'three';
import { clamp01, Kit, lerp, M, noRay, SD, V } from './base.js';

let INK = null; const ink = () => (INK ||= SD('#17151c', { roughness: 0.75 }));
const _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0), _m = new THREE.Matrix4();
export function hand({ left = false, r = 1 } = {}) {
  const k = ink(), g = new THREE.Group(), h = new THREE.Group(), L = 0.0056 * r, F = []; h.add(M(new THREE.SphereGeometry(0.0215 * r, 20, 16), k));
  for (let i = 0; i < 5; i++) { const f = new THREE.Group(), len = (i === 1 ? 0.056 : i === 0 ? 0.034 : 0.046) * r; f.add(M(new THREE.CapsuleGeometry(L * 1.15, len, 5, 10).translate(0, len / 2, 0), k)); f.rotation.z = i === 0 ? -1.05 : -(2.5 - i) * 0.34; h.add(f); F.push(f); } if (left) h.scale.x = -1;
  const N = 16, arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(L, 1, 4, 10), k, N); arm.frustumCulled = false; arm.castShadow = true; g.add(h, arm);
  const each = (c, th = 0.3) => { F.forEach((f, i) => { f.scale.y = lerp(1, 0.12, clamp01(i === 0 ? th : c[i - 1])); }); };
  g.userData = { h, arm, N, F, r, each, curl: (c, th = c) => each([c, c, c, c], th) }; return noRay(g);
}
/** hand centre, finger direction, palm direction, shoulder, and which way the elbow bends (world) */
export function pose(hd, at, fingers, palm, shoulder, bend) {
  const u = hd.userData; _y.copy(fingers).normalize(); _z.copy(palm).addScaledVector(_y, -palm.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z); u.h.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); u.h.position.copy(at);
  const mid = at.clone().lerp(shoulder, 0.5).add(bend.clone().multiplyScalar(2)), q = new THREE.Quaternion(), up = V(0, 1, 0), P = (s) => at.clone().multiplyScalar((1 - s) ** 2).addScaledVector(mid, 2 * s * (1 - s)).addScaledVector(shoulder, s * s);
  let p = P(0); for (let i = 0; i < u.N; i++) { const n = P((i + 1) / u.N), v = n.clone().sub(p), l = Math.max(1e-4, v.length()); q.setFromUnitVectors(up, v.divideScalar(l)); u.arm.setMatrixAt(i, _m.compose(p.clone().add(n).multiplyScalar(0.5), q, V(1, l, 1))); p = n; } u.arm.instanceMatrix.needsUpdate = true;
}
/** Its hand: child-sized palm, fingers far too long with one joint too many, chalk dust on the knuckles. curl 0 open .. 1 closed */
export function longHand({ left = false, r = 1, skin }) {
  const nl = SD('#15110f', { roughness: 0.4 }), chalk = SD('#e8e4d8', { roughness: 1, emissive: '#8a867c', emissiveIntensity: 0.3 }), g = new THREE.Group(), h = new THREE.Group(), k = new Kit(); k.add(skin, new THREE.SphereGeometry(1, 18, 14).scale(0.036, 0.046, 0.018).translate(0, 0.04, 0)); h.add(k.build());
  const seg = (r0, r1, l, c) => { const q = new Kit(); q.add(skin, new THREE.CylinderGeometry(r1, r0, l, 10).translate(0, l / 2, 0), new THREE.SphereGeometry(r0 * 1.35, 12, 10)); if (c) q.add(chalk, new THREE.SphereGeometry(r0 * 1.38, 10, 8).scale(0.9, 0.7, 0.9).translate(0, 0.0, -r0 * 0.28)); return q.build(); }, F = [];
  for (let i = 0; i < 5; i++) { const th = i === 0, L = [0.62, 0.95, 1.1, 1.02, 0.8][i], J = []; let p = h; for (let j = 0; j < (th ? 3 : 4); j++) { const a = new THREE.Group(), l = [0.052, 0.046, 0.04, 0.034][j] * L; if (j === 0) { a.position.set(th ? 0.03 : 0.026 - (i - 1) * 0.0175, th ? 0.022 : 0.078 - Math.abs(i - 2.2) * 0.005, 0); a.rotation.z = th ? -0.95 : -(2.3 - i) * 0.13; } else a.position.y = [0.052, 0.046, 0.04][j - 1] * L; a.add(seg(0.0078 - j * 0.0012, 0.0066 - j * 0.0012, l, j === 1)); if (j === (th ? 2 : 3)) a.add(M(new THREE.ConeGeometry(0.0034, 0.016, 8).translate(0, l + 0.006, 0), nl)); p.add(a); p = a; J.push(a); } F.push(J); }
  if (left) h.scale.x = -1; h.scale.multiplyScalar(r); const arm = new THREE.Group(), ak = new Kit(); ak.add(skin, new THREE.CylinderGeometry(0.0105 * r, 0.014 * r, 1, 12).translate(0, -0.5, 0)); arm.add(ak.build()); g.add(h, arm);
  g.userData = { h, arm, curl: (c) => F.forEach((J, i) => J.forEach((a, j) => { a.rotation.x = c * (i === 0 ? 0.5 : [1.1, 1.25, 1.05, 0.8][j]) + 0.08; })) }; g.userData.curl(0.3); return noRay(g);
}
export function poseLong(hd, at, fingers, palm, elbow) {
  const u = hd.userData; _y.copy(fingers).normalize(); _z.copy(palm).addScaledVector(_y, -palm.dot(_y)).normalize(); _x.crossVectors(_y, _z); u.h.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); u.h.position.copy(at); const d = at.clone().sub(elbow), l = d.length(); u.arm.position.copy(at); u.arm.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); u.arm.scale.set(1, l, 1);
}
/** Your legs: striped shorts to the knee, then the thin ink leg and a bare foot. */
export function legs(cloth) {
  const g = new THREE.Group(), k = ink(), seg = new THREE.CylinderGeometry(0.0062, 0.0062, 1, 8), up = V(0, 1, 0), q = new THREE.Quaternion(), foot = () => { const f = new THREE.Group(); f.add(M(new THREE.SphereGeometry(1, 16, 10).scale(0.024, 0.017, 0.044).translate(0, 0.004, 0.022), k)); for (let i = 0; i < 4; i++) f.add(M(new THREE.SphereGeometry(0.0085 - i * 0.0008, 8, 6).translate(-0.016 + i * 0.0105, 0.004, 0.066 - i * 0.003), k)); return f; };
  const L = [0, 1].map(() => { const o = { a: M(seg, k), b: M(seg, k), s: M(new THREE.CapsuleGeometry(0.042, 0.13, 10, 22), cloth), i: M(new THREE.CapsuleGeometry(0.0475, 0.13, 10, 22), new THREE.MeshBasicMaterial({ color: '#17151c', side: THREE.BackSide }), false, false), f: foot() }; for (const m of Object.values(o)) { m.frustumCulled = false; g.add(m); } return o; });
  const span = (m, p, t, k0 = 0, k1 = 1) => { const a = p.clone().lerp(t, k0), b = p.clone().lerp(t, k1), d = b.sub(a), l = Math.max(1e-4, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.copy(q.setFromUnitVectors(up, d.divideScalar(l))); m.scale.set(1, l, 1); };
  /** hips, feet, knee directions (two each), foot directions, leg length */
  g.userData.update = (hips, feet, bends, toes, len) => { for (let i = 0; i < 2; i++) { const h = hips[i], d = feet[i].clone().sub(h), dist = Math.min(d.length(), len * 0.998), u = d.normalize(), out = Math.sqrt(Math.max(0, (len / 2) ** 2 - (dist / 2) ** 2)), b = bends[i].clone().addScaledVector(u, -bends[i].dot(u)).normalize(), knee = h.clone().addScaledVector(u, dist / 2).addScaledVector(b, out); span(L[i].a, h, knee); span(L[i].b, knee, feet[i]); for (const m of [L[i].s, L[i].i]) { span(m, h, knee, -0.1, 0.8); m.scale.set(1, m.scale.y / 0.214, 1); } L[i].f.position.copy(feet[i]); const t = toes[i]; L[i].f.rotation.set(-Math.atan2(t.y, Math.hypot(t.x, t.z)), Math.atan2(t.x, t.z), 0, 'YXZ'); } };
  return noRay(g);
}
