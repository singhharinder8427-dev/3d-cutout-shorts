// Hands, the child's hand and jointed legs (from the Milk Packet Short: the cards' own black ink hands, Standing Orders 15 and 16).
import * as THREE from 'three';
import { colorTex, fbm } from 'cutout';
import { clamp01, Kit, lerp, M, noRay, SD, V } from './base.js';

const X = { skinTex: () => colorTex('mt-skin', 128, 128, (u, v) => { const n = fbm(u * 9, v * 9, 44, 4), k = 0.82 + 0.3 * n; return [150 * k, 176 * k, 204 * k]; }) };
// ================================================================ hands
const INKM = () => (CLAW.ink ||= SD('#17151c', { roughness: 0.75 }));
/** Our people's own hand and arm, exactly as drawn on the cards: a thin black line from the shoulder, a round black hand, short black line fingers.
 *  The arm always reaches the shoulder it belongs to. r 1 = the size on a card. */
export function hand({ left = false, r = 1 } = {}) {
  const k = INKM(), g = new THREE.Group(), h = new THREE.Group(), L = 0.0056 * r, F = []; h.add(M(new THREE.SphereGeometry(0.0215 * r, 20, 16), k));
  for (let i = 0; i < 5; i++) { const f = new THREE.Group(), len = (i === 1 ? 0.056 : i === 0 ? 0.034 : 0.046) * r; f.add(M(new THREE.CapsuleGeometry(L * 1.15, len, 5, 10).translate(0, len / 2, 0), k)); f.rotation.z = i === 0 ? -1.05 : -(2.5 - i) * 0.34; f.userData.len = len; h.add(f); F.push(f); } if (left) h.scale.x = -1;
  const N = 16, arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(L, 1, 4, 10), k, N); arm.frustumCulled = false; arm.castShadow = true; g.add(h, arm);
  const each = (c, th = 0.3) => { F.forEach((f, i) => { f.scale.y = lerp(1, 0.12, clamp01(i === 0 ? th : c[i - 1])); }); };      // a closed finger folds into the round hand
  g.userData = { h, arm, N, F, r, ink: true, each, curl: (c, th = c) => each([c, c, c, c], th), tip: () => (0.056 + 0.006) * r }; g.userData.curl(0.9); return noRay(g);
}
/** Just the hand (no arm): laid in front of something a card holds, so the hand that holds it is always seen. */
export function mitt(r = 1) { const g = hand({ r }); g.userData.curl(0.45, 0.4); return noRay(g.userData.h); }

/** Her hand: fingers far too long, thin, thick at the joints, black nails; a stained white sleeve. Same axes as hand(). */
export function claw({ left = false, r = 1, len = 0.75, sleeve = true } = {}) {
  const sk = CLAW.sk ||= SD('#8d9a96', { map: X.skinTex(), roughness: 0.8, emissive: '#3a4658', emissiveIntensity: 0.34 }), nl = CLAW.nl ||= SD('#0d090c', { roughness: 0.25 }), g = new THREE.Group(), h = new THREE.Group(), k = new Kit(), ball = (rx, ry, rz, x, y, z) => new THREE.SphereGeometry(1, 18, 14).scale(rx, ry, rz).translate(x, y, z); k.add(sk, ball(0.046, 0.072, 0.024, 0, 0.07, 0), ball(0.028, 0.052, 0.022, 0, 0.012, 0), ...[0, 1, 2, 3].map((i) => new THREE.CapsuleGeometry(0.0052, 0.075, 4, 8).rotateZ((i - 1.5) * 0.2).translate(0.026 - i * 0.0175, 0.075, -0.0145))); h.add(k.build());
  const seg = (r0, r1, l) => { const q = new Kit(); q.add(sk, new THREE.CylinderGeometry(r1 * 1.34, r0 * 1.34, l, 12).translate(0, l / 2, 0), new THREE.SphereGeometry(r0 * 1.46, 12, 10).scale(1, 0.9, 1.05)); return q.build(); }, F = []; for (let i = 0; i < 4; i++) { const L = [0.96, 1.1, 1.04, 0.86][i], a = new THREE.Group(), b = new THREE.Group(), c = new THREE.Group(); a.position.set(0.032 - i * 0.0212, 0.128 - Math.abs(i - 1.3) * 0.007, 0); a.rotation.z = -(1.4 - i) * 0.11; a.add(seg(0.0102, 0.0085, 0.098 * L)); b.position.y = 0.098 * L; b.add(seg(0.0092, 0.0072, 0.074 * L)); c.position.y = 0.074 * L; c.add(seg(0.0078, 0.0055, 0.05 * L), M(new THREE.ConeGeometry(0.0062, 0.052, 9).scale(1, 1, 0.5).translate(0, 0.05 * L + 0.022, -0.001), nl)); b.add(c); a.add(b); h.add(a); F.push([a, b, c]); }
  const t1 = new THREE.Group(), t2 = new THREE.Group(); t1.position.set(0.034, 0.03, 0.006); t1.add(seg(0.0112, 0.009, 0.072)); t2.position.y = 0.072; t2.add(seg(0.0092, 0.0066, 0.054), M(new THREE.ConeGeometry(0.0066, 0.048, 9).scale(1, 1, 0.5).translate(0, 0.074, -0.001), nl)); t1.add(t2); h.add(t1); h.scale.setScalar(r); if (left) h.scale.x *= -1;
  const arm = new THREE.Group(), ak = new Kit(); ak.add(sk, new THREE.CylinderGeometry(0.017 * r, 0.026 * r, len, 14).translate(0, -len / 2, 0)); if (sleeve) ak.add(CLAW.cl ||= SD('#b9b6aa', { roughness: 1, emissive: '#5a5c60', emissiveIntensity: 0.2, side: THREE.DoubleSide }), new THREE.CylinderGeometry(0.05 * r, 0.12 * r, len * 0.8, 20, 1, true).translate(0, -0.085 - len * 0.4, 0)); arm.add(ak.build()); g.add(h, arm);
  const each = (c, th = 0.3) => { F.forEach(([a, b, d], i) => { const q = c[i]; a.rotation.x = 1.2 * q; b.rotation.x = 1.5 * q; d.rotation.x = 1.0 * q; }); t1.rotation.set(0.7 * th, 0, -0.95 + 0.7 * th); t2.rotation.set(0.9 * th, 0, 0.5 * th); }; g.userData = { h, arm, each, curl: (c, th = c) => each([c, c, c, c], th) }; g.userData.curl(0.3); return noRay(g);
}
const CLAW = {};
const _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0), _m = new THREE.Matrix4();
/** Put a hand somewhere: centre of the hand, finger direction, palm direction, and the shoulder (ink hands) or elbow (hers); all world space. */
export function pose(hd, at, fingers, palm, elbow, bend = null) {
  const u = hd.userData; _y.copy(fingers).normalize(); _z.copy(palm).addScaledVector(_y, -palm.dot(_y)).normalize(); _x.crossVectors(_y, _z); u.h.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  if (!u.ink) { hd.position.copy(at); const d = V(0, 0, 0).copy(at).sub(elbow).normalize(); u.arm.quaternion.setFromUnitVectors(V(0, 1, 0), d); return; }
  u.h.position.copy(at); u.at = at.clone(); u.sh = elbow.clone(); const d = at.distanceTo(elbow), sag = 0.1 + 0.34 * Math.max(0, 0.62 - d), mid = at.clone().lerp(elbow, 0.5).add(bend ? bend.clone().multiplyScalar(2) : V(0, -sag * 2, 0)), q = new THREE.Quaternion(), up = V(0, 1, 0), P = (s) => at.clone().multiplyScalar((1 - s) ** 2).addScaledVector(mid, 2 * s * (1 - s)).addScaledVector(elbow, s * s);
  let p = P(0); u.pts = [p]; for (let i = 0; i < u.N; i++) { const n = P((i + 1) / u.N), v = n.clone().sub(p), l = Math.max(1e-4, v.length()); q.setFromUnitVectors(up, v.divideScalar(l)); u.arm.setMatrixAt(i, _m.compose(p.clone().add(n).multiplyScalar(0.5), q, V(1, l, 1))); p = n; u.pts.push(n); } u.arm.instanceMatrix.needsUpdate = true;
}

// ================================================================ jointed legs (Standing Order 16): the cards' own thin ink legs, standing in the world so a foot can stay planted
const UP = V(0, 1, 0);
/** legs.update(hips[2], feet[2], forward): world points; knees bend towards `forward`. A foot is its sole on the ground. */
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

