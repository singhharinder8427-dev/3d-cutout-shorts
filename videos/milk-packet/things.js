// What people hold and touch: milk pouches with drops, your hands and the milkman's, her long grey hands, the cycle with its crate, the kitchen curtain, wet marks.
import * as THREE from 'three';
import { blendKeepAlpha, glow, roundedBox, softSprite } from 'cutout';
import { box, clamp01, cyl, hash, Kit, lerp, M, noRay, rod, SD, sm, TAU, V } from './base.js';
import { mats } from './outside.js';
import * as X from './tex.js';
import { curtainA, END, swing, WIN } from './time.js';

// ================================================================ the milk pouch
const pouchMat = () => SD('#ffffff', { map: X.pouchTex(), roughness: 0.2, metalness: 0.02, emissive: '#8a96a8', emissiveIntensity: 0.1 });
export const PW = 0.15, PH = 0.2;
/** A half-litre pillow pouch lying in its own xy plane, face to +z. userData.squash(k): 0 full and round, 1 slapped flat. */
export function pouch({ torn = false, beads = 44, seed = 1 } = {}) {
  const g = new THREE.Group(), nx = 22, ny = 28, side = (sg) => { const p = new THREE.PlaneGeometry(1, 1, nx, ny), a = p.attributes.position, uv = p.attributes.uv; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = a.getY(i) * 2, U = Math.abs(u), Vv = Math.abs(v), f = (1 - U ** 2.6) ** 0.62 * (1 - Vv ** 4) ** 0.8, wx = 1 - 0.07 * (1 - Vv ** 2) - 0.02 * Math.sin(v * 9 + seed), wy = 1 - 0.03 * (1 - U ** 2), w = 0.0022 * Math.sin(u * 21 + v * 5 + seed) * (1 - Vv) + 0.0016 * Math.sin(v * 33 + u * 7); let y = (v * PH * wy) / 2, th = (torn ? 0.12 : 1) * 0.034 * f * (1 - 0.22 * v); if (torn) { const cut = 0.62 + 0.1 * Math.sin(u * 13) + 0.07 * Math.sin(u * 29) - 0.4 * u; if (v > cut) y = (cut * PH) / 2 + 0.004 * Math.sin(u * 40); th += 0.007 * Math.sin(u * 5 + v * 4); } a.setXYZ(i, (u * PW * wx) / 2, y, sg * (th + (f > 0.02 ? w : 0)) + sg * 0.0008); if (sg < 0) uv.setX(i, 1 - uv.getX(i)); } if (sg < 0) { const ix = p.index; for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, q); } } p.computeVertexNormals(); return p; };
  const mt = pouchMat(), body = new THREE.Group(); body.add(M(side(1), mt), M(side(-1), mt)); if (!torn) body.add(M(box(PW * 0.98, 0.012, 0.0035, 0, PH / 2 + 0.003, 0), mt), M(box(PW * 0.98, 0.012, 0.0035, 0, -PH / 2 - 0.003, 0), mt)); g.add(body);
  if (beads) { const b = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), SD('#dff0ff', { roughness: 0.05, metalness: 0.1, emissive: '#8fb4d8', emissiveIntensity: 0.45 }), beads), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < beads; i++) { const u = (hash(i, seed) - 0.5) * 1.7, v = (hash(i, seed + 1) - 0.5) * 1.75, f = (1 - Math.abs(u) ** 2.6) ** 0.62 * (1 - Math.abs(v) ** 4) ** 0.8, s = 0.0016 + 0.0034 * hash(i, seed + 2) ** 2; mx.compose(V((u * PW) / 2.1, (v * PH) / 2, 0.034 * f * (1 - 0.22 * v) + 0.0008), q, V(s, s * 1.25, s * 0.7)); b.setMatrixAt(i, mx); } body.add(noRay(b)); }
  g.userData.squash = (k) => body.scale.set(1 + 0.16 * k, 1 + 0.12 * k, 1 - 0.45 * k); return g;
}
/** Drops that run off a wet thing and fall: at(T) is the corner they leave from, on(T) 0..1. */
export function drips({ at, on, n = 9, floor = 0.02, period = END / 130, size = 0.0075 }) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), SD('#e4f2ff', { roughness: 0.06, emissive: '#8fb8e0', emissiveIntensity: 0.55 }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.name = 'drips'; noRay(m);
  m.userData.step = (T) => { let any = false; for (let i = 0; i < n; i++) { const ph = T / (period * n) + i / n, u = ph - Math.floor(ph), life = u * period * n, born = T - life; let s = 0, p = V(0, 0, 0); if (on(born)) { const a = at(born), y = a[1] - 4.9 * life * life; p = V(a[0] + (hash(i, 4) - 0.5) * 0.02, y, a[2]); if (y > floor && life < 0.9) { s = size * (0.6 + 0.7 * hash(i, 3)); any = true; } } mx.compose(p, q, V(s, s * (1 + 6 * life), s)); m.setMatrixAt(i, mx); } m.visible = any; m.instanceMatrix.needsUpdate = true; }; return m;
}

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

// ================================================================ the milkman's cycle: crate of pouches, two cans, a lamp in front, a red light behind
export function cycle() {
  const m = mats(), g = new THREE.Group(), k = new Kit(), r = 0.34, X0 = -0.56, X1 = 0.56, paint = SD('#1f4a3a', { roughness: 0.35 }), alu = SD('#b9c2ca', { roughness: 0.34, metalness: 0.65, emissive: '#3a4048', emissiveIntensity: 0.35 }), pl = SD('#2f6fb4', { roughness: 0.5 }), wheels = [X0, X1].map((x) => { const w = new THREE.Group(), q = new Kit(); q.add(m.rubber, new THREE.TorusGeometry(r - 0.02, 0.021, 9, 40)); q.add(m.steel, new THREE.TorusGeometry(r - 0.045, 0.009, 6, 40), cyl(0.024, 0.024, 0.09, 0, 0, 0, 12).rotateX(Math.PI / 2), ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return rod([Math.cos(a + 0.5) * 0.02, Math.sin(a + 0.5) * 0.02, i % 2 ? 0.03 : -0.03], [Math.cos(a) * (r - 0.045), Math.sin(a) * (r - 0.045), 0], 0.0022, 4); })); w.add(q.build()); w.position.set(x, r, 0); g.add(w); return w; });
  k.add(paint, rod([-0.06, 0.32, 0], [-0.2, 0.86, 0], 0.017), rod([X0, r, 0.03], [-0.06, 0.32, 0.03], 0.011), rod([X0, r, -0.03], [-0.06, 0.32, -0.03], 0.011), rod([X0, r, 0.03], [-0.18, 0.78, 0.02], 0.009), rod([X0, r, -0.03], [-0.18, 0.78, -0.02], 0.009), rod([-0.18, 0.79, 0], [0.36, 0.8, 0], 0.017), rod([-0.06, 0.32, 0], [0.38, 0.7, 0], 0.019), rod([0.34, 0.92, 0], [0.4, 0.66, 0], 0.02), rod([0.4, 0.66, 0.035], [X1, r, 0.035], 0.011), rod([0.4, 0.66, -0.035], [X1, r, -0.035], 0.011)); k.add(m.ink, new THREE.SphereGeometry(1, 16, 10).scale(0.13, 0.035, 0.075).translate(-0.24, 0.9, 0), ...[-0.27, 0.27].map((z) => rod([0.2, 0.98, z], [0.32, 1.0, z * 0.92], 0.017, 10)), box(0.09, 0.02, 0.06, -0.06, 0.16, 0.1), box(0.09, 0.02, 0.06, -0.06, 0.48, -0.1));
  k.add(m.steel, rod([0.33, 0.92, 0], [0.31, 1.0, 0], 0.012), rod([0.31, 1.0, -0.25], [0.31, 1.0, 0.25], 0.011, 10), new THREE.TorusGeometry(0.075, 0.011, 8, 26).translate(-0.06, 0.32, 0.05), rod([-0.06, 0.32, 0.06], [-0.06, 0.17, 0.09], 0.009), rod([-0.06, 0.32, -0.06], [-0.06, 0.47, -0.09], 0.009), rod([-0.86, 0.74, 0.1], [-0.28, 0.74, 0.1], 0.009), rod([-0.86, 0.74, -0.1], [-0.28, 0.74, -0.1], 0.009), rod([-0.62, 0.74, 0.1], [X0, r, 0.05], 0.007), rod([-0.62, 0.74, -0.1], [X0, r, -0.05], 0.007), ...[X0, X1].map((x) => new THREE.TorusGeometry(r + 0.02, 0.012, 6, 26, Math.PI * 0.8).scale(1, 1, 2.2).rotateZ(0.35).translate(x, r, 0)), new THREE.SphereGeometry(0.03, 14, 8, 0, TAU, 0, Math.PI / 2).translate(0.31, 1.012, 0.12));
  // plastic crate on the carrier, pouches standing in it; two milk cans hang beside the wheel
  const cx = -0.58, cy = 0.765; k.add(pl, box(0.46, 0.02, 0.34, cx, cy, 0)); for (const y of [0.05, 0.12, 0.19]) k.add(pl, box(0.47, 0.028, 0.015, cx, cy + y, 0.17), box(0.47, 0.028, 0.015, cx, cy + y, -0.17), box(0.015, 0.028, 0.34, cx - 0.23, cy + y, 0), box(0.015, 0.028, 0.34, cx + 0.23, cy + y, 0)); for (const x of [-0.23, -0.08, 0.08, 0.23]) for (const z of [-0.17, 0.17]) k.add(pl, box(0.024, 0.21, 0.02, cx + x, cy + 0.105, z));
  for (const z of [0.27, -0.27]) k.add(alu, cyl(0.115, 0.115, 0.3, -0.62, 0.46, z, 26), cyl(0.07, 0.115, 0.07, -0.62, 0.645, z, 26), cyl(0.074, 0.07, 0.05, -0.62, 0.705, z, 26), cyl(0.084, 0.084, 0.022, -0.62, 0.74, z, 26), new THREE.TorusGeometry(0.117, 0.006, 6, 28).rotateX(Math.PI / 2).translate(-0.62, 0.36, z), new THREE.TorusGeometry(0.117, 0.006, 6, 28).rotateX(Math.PI / 2).translate(-0.62, 0.58, z)); g.add(k.build());
  for (let i = 0; i < 8; i++) { const p = pouch({ beads: 0, seed: i + 5 }); p.position.set(cx - 0.17 + (i % 4) * 0.112, cy + 0.115, i < 4 ? 0.075 : -0.075); p.rotation.set(0.06 * Math.sin(i * 3), 0.1 * Math.sin(i * 7), 0.09 * Math.sin(i * 5)); p.scale.set(0.8, 1, 1); g.add(p); }
  const lampM = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3) }), 0.7), tail = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.16, 0.1), fog: false }), 0.9), q = new Kit(); q.add(m.ink, cyl(0.052, 0.03, 0.07, 0, 0, 0, 18).rotateZ(-Math.PI / 2).translate(0.45, 0.83, 0), box(0.03, 0.05, 0.05, -0.855, 0.68, 0)); g.add(q.build(), noRay(M(cyl(0.046, 0.046, 0.01, 0, 0, 0, 18).rotateZ(-Math.PI / 2).translate(0.488, 0.83, 0), lampM, false)), noRay(M(cyl(0.026, 0.026, 0.012, 0, 0, 0, 16).rotateZ(-Math.PI / 2).translate(-0.875, 0.68, 0), tail, false)));
  const spr = (c, s, x, y, o) => { const h = new THREE.Sprite(blendKeepAlpha(new THREE.SpriteMaterial({ map: softSprite(), color: c, transparent: true, opacity: o, fog: false, depthWrite: false }), true)); h.position.set(x, y, 0); h.scale.setScalar(s); h.raycast = () => {}; g.add(h); return h; }, tl = spr('#ff2a1a', 0.5, -0.9, 0.68, 0.7); spr('#ffe2b0', 0.55, 0.56, 0.83, 0.5);
  g.userData = { wheels, tl, roll: (d) => { for (const w of wheels) w.rotation.z = -d / r; } }; g.traverse((o) => { if (o.isMesh) Object.assign(o.userData, { openings: true }); }); return g;
}

// ================================================================ the kitchen curtain
export function curtain(api) {
  const nx = 72, ny = 16, geo = new THREE.PlaneGeometry(1, 1, nx, ny), mt = SD('#ffffff', { map: X.clothTex(), roughness: 0.95, side: THREE.DoubleSide }), m = M(geo, mt), a = geo.attributes.position, uv = geo.attributes.uv, g = new THREE.Group(), y1 = WIN.y1 + 0.03, h = WIN.y1 - WIN.y0 + 0.14, xR = WIN.x1 + 0.05; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 1.9); m.frustumCulled = false; g.add(m);
  const k = new Kit(); k.add(mats().iron, rod([WIN.x0 - 0.12, y1 + 0.02, -0.19], [xR + 0.08, y1 + 0.02, -0.19], 0.008, 10)); g.add(k.build()); const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.018, 0.0028, 6, 18).rotateY(Math.PI / 2), mats().brass, 10), mx = new THREE.Matrix4(); rings.frustumCulled = false; g.add(rings);
  api.curtainEdge = (T, v = 0.4) => { const A = curtainA(T), xL = WIN.x0 - 0.05 + 1.08 * A, w = swing(T); return [xL + 0.1 * w * (1 - v) ** 1.4 * 1.2, y1 - h * (1 - v), -0.19]; };
  api.steps.push((T) => { const A = curtainA(T), xL = WIN.x0 - 0.05 + 1.08 * A, wd = xR - xL, w = swing(T), amp = 0.012 + 0.034 * (1 - wd / 1.2), nf = 9; mt.color.setScalar(0.62); for (let i = 0; i < a.count; i++) { const ix = i % (nx + 1), iy = Math.floor(i / (nx + 1)), u = ix / nx, v = 1 - iy / ny, low = (1 - v) ** 1.4, f = Math.sin(u * nf * TAU + 0.6 * Math.sin(v * 3)); const held = A > 0.3 ? 0.1 * (A - 0.3) * Math.exp(-((v - 0.42) ** 2) / 0.02) * (1 - u) : 0; a.setXYZ(i, xL + u * wd + 0.13 * w * low * (1 - 0.55 * u) + held, y1 - h * (1 - v) + 0.012 * Math.abs(w) * low * Math.sin(u * 9), -0.19 + amp * f * (0.6 + 0.5 * (1 - v)) + 0.16 * w * low * Math.sin(u * 2.4 + 0.8) * 0.6); } a.needsUpdate = true; geo.computeVertexNormals(); for (let i = 0; i < 10; i++) { mx.makeTranslation(xL + ((i + 0.3) / 10) * wd, y1 + 0.013, -0.19); rings.setMatrixAt(i, mx); } rings.instanceMatrix.needsUpdate = true; });
  g.traverse((o) => { if (o.isMesh) o.userData.openings = true; }); return noRay(g);
}
/** The wet outline a pouch leaves on the shelf, with drops round it. */
export function wetRing() { const g = new THREE.Group(), w = SD('#5f7f92', { roughness: 0.04, metalness: 0.2, emissive: '#a8d0e8', emissiveIntensity: 0.25 }), s = new THREE.Shape(), rr = (o, a, b, r) => { o.moveTo(-a + r, -b); o.lineTo(a - r, -b); o.quadraticCurveTo(a, -b, a, -b + r); o.lineTo(a, b - r); o.quadraticCurveTo(a, b, a - r, b); o.lineTo(-a + r, b); o.quadraticCurveTo(-a, b, -a, b - r); o.lineTo(-a, -b + r); o.quadraticCurveTo(-a, -b, -a + r, -b); }; rr(s, 0.092, 0.073, 0.03); const hole = new THREE.Path(); rr(hole, 0.079, 0.06, 0.024); s.holes.push(hole); const q = new Kit(); q.add(w, new THREE.ExtrudeGeometry(s, { depth: 0.0018, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2)); for (let i = 0; i < 22; i++) { const a = hash(i, 1) * TAU, d = 0.03 + 0.085 * hash(i, 2), r = 0.002 + 0.005 * hash(i, 3); q.add(w, new THREE.SphereGeometry(1, 10, 6).scale(r, r * 0.45, r).translate(Math.cos(a) * d * 1.15, 0.001, Math.sin(a) * d)); } g.add(q.build()); return noRay(g); }
export { lerp, sm };
