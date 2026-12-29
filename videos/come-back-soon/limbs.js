// Ink arms with round black hands and jointed legs that stand in the world: the people's own design (Standing Orders 15 and 16), from videos/milk-packet/things.js.
import * as THREE from 'three';
import { clamp01, lerp, M, noRay, SD, V } from './base.js';
const CLAW = {};
const INKM = () => (CLAW.ink ||= SD('#17151c', { roughness: 0.75 }));
/** Our people's own hand and arm, exactly as drawn on the cards: a thin black line from the shoulder, a round black hand, short black line fingers.
 *  The arm always reaches the shoulder it belongs to. r 1 = the size on a card. */
export function hand({ left = false, r = 1, color = null, arm: thick = 1 } = {}) {
  const k = color ? SD(color, { roughness: 0.6 }) : INKM(), g = new THREE.Group(), h = new THREE.Group(), L = 0.0056 * r, F = []; h.add(M(new THREE.SphereGeometry(0.0215 * r, 20, 16), k));
  for (let i = 0; i < 5; i++) { const f = new THREE.Group(), len = (i === 1 ? 0.056 : i === 0 ? 0.034 : 0.046) * r; f.add(M(new THREE.CapsuleGeometry(L * 1.15, len, 5, 10).translate(0, len / 2, 0), k)); f.rotation.z = i === 0 ? -1.05 : -(2.5 - i) * 0.34; f.userData.len = len; h.add(f); F.push(f); } if (left) h.scale.x = -1;
  const N = 16, arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(L * thick, 1, 4, 10), k, N); arm.frustumCulled = false; arm.castShadow = true; g.add(h, arm); h.traverse((o) => { if (o.isMesh) o.userData.isHand = true; });
  const each = (c, th = 0.3) => { F.forEach((f, i) => { f.scale.y = lerp(1, 0.12, clamp01(i === 0 ? th : c[i - 1])); }); };      // a closed finger folds into the round hand
  g.userData = { h, arm, N, F, r, ink: true, each, curl: (c, th = c) => each([c, c, c, c], th), tip: () => (0.056 + 0.006) * r }; g.userData.curl(0.9); return noRay(g);
}
const _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0), _m = new THREE.Matrix4();
/** Put a hand somewhere: centre of the hand, finger direction, palm direction, and the shoulder (ink hands) or elbow (hers); all world space. */
export function pose(hd, at, fingers, palm, elbow, bend = null) {
  const u = hd.userData; _y.copy(fingers).normalize(); _z.copy(palm).addScaledVector(_y, -palm.dot(_y)).normalize(); _x.crossVectors(_y, _z); u.h.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  
  u.h.position.copy(at); u.at = at.clone(); u.sh = elbow.clone(); const d = at.distanceTo(elbow), sag = 0.1 + 0.34 * Math.max(0, 0.62 - d), mid = at.clone().lerp(elbow, 0.5).add(bend ? bend.clone().multiplyScalar(2) : V(0, -sag * 2, 0)), q = new THREE.Quaternion(), up = V(0, 1, 0), P = (s) => at.clone().multiplyScalar((1 - s) ** 2).addScaledVector(mid, 2 * s * (1 - s)).addScaledVector(elbow, s * s);
  let p = P(0); u.pts = [p]; for (let i = 0; i < u.N; i++) { const n = P((i + 1) / u.N), v = n.clone().sub(p), l = Math.max(1e-4, v.length()); q.setFromUnitVectors(up, v.divideScalar(l)); u.arm.setMatrixAt(i, _m.compose(p.clone().add(n).multiplyScalar(0.5), q, V(1, l, 1))); p = n; u.pts.push(n); } u.arm.instanceMatrix.needsUpdate = true;
}

const UP = V(0, 1, 0);
/** legs.update(hips[2], feet[2], forward): world points; knees bend towards `forward`. A foot is its sole on the ground. */
export function legs({ r = 0.0054, len = 0.66, color = '#1c1a22', shoe = null, folds = null } = {}) {
  // folds: a dhoti: pleated cloth, wide at the thigh, gathered at the ankle, no knee ball to be seen
  const k = SD(folds ? '#ffffff' : color, { roughness: folds ? 0.95 : 0.75, map: folds }), sk = shoe ? SD(shoe, { roughness: 0.6 }) : k, g = new THREE.Group(), seg = folds ? new THREE.CylinderGeometry(r * 1.42, r * 1.6, 1, 18) : new THREE.CylinderGeometry(r, r, 1, 8), segB = folds ? new THREE.CylinderGeometry(r * 0.82, r * 1.42, 1, 18) : seg, ball = new THREE.SphereGeometry(r * (folds ? 1.42 : 1.25), folds ? 18 : 10, folds ? 12 : 8), sh = new THREE.SphereGeometry(1, 16, 10).scale(0.026, 0.021, 0.05).translate(0, 0.018, 0.018);
  const L = [0, 1].map(() => { const o = { a: M(seg, k), b: M(segB, k), n: M(ball, k), f: M(sh, sk) }; for (const m of Object.values(o)) { m.frustumCulled = false; g.add(m); } return o; }), q = new THREE.Quaternion();
  const span = (m, p, t) => { const d = t.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.copy(q.setFromUnitVectors(UP, d.divideScalar(l))); m.scale.set(1, l, 1); };
  g.traverse((o) => { o.name = 'walking leg'; o.userData.flies = 'legs carry the body'; o.userData.popOk = 'legs'; });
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

