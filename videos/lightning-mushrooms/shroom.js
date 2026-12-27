// Shiitake: the real ones (instanced: dark caps with white cracks at the rim, gills, pale stems) and the few with faces.
import * as THREE from 'three';
import { colorTex, fbm, ridged } from 'cutout';
import { clamp01, hash, lerp, M, mix3, noRay, rgb, SD, sm, TAU, UP, V } from './base.js';

/** Cap from above in the left half of the picture (rim at the edge of the disc), gills and stem in the right half. */
const skin = () => colorTex('lm-shiitake', 1024, 512, (u, v) => {
  if (u < 0.5) { const x = u * 4 - 1, y = v * 2 - 1, r = Math.min(1, Math.hypot(x, y)), a = Math.atan2(y, x), q = [x * 3.2 + 5, y * 3.2 + 5], cr = ridged(q[0] * 1.1, q[1] * 1.1, 611, 3), n = fbm(q[0] * 2, q[1] * 2, 613, 4), f = fbm(q[0] * 9, q[1] * 9, 615, 2); let c = mix3(rgb('#3a2b44'), rgb('#6d5668'), n); c = mix3(c, rgb('#8a7486'), 0.35 * sm(0.55, 0.8, f)); const crack = sm(lerp(0.95, 0.74, sm(0.1, 0.85, r)), lerp(1.0, 0.84, sm(0.1, 0.85, r)), cr); c = mix3(c, rgb('#eef3f6'), crack * 0.95); const fl = 0.5 + 0.5 * Math.sin(a * 23 + 5 * n); c = mix3(c, rgb('#f2f6fa'), sm(0.82, 0.96, r + 0.10 * (fl - 0.5) * 2 * 0.6 + 0.05 * (f - 0.5)) * 0.92); return c; }
  const x = (u - 0.5) * 2; if (v < 0.5) { const g = 0.5 + 0.5 * Math.sin(x * TAU * 46), n = fbm(x * 20, v * 9, 617, 3); return mix3(rgb('#c2c4d0'), rgb('#f3f4fa'), 0.35 * g + 0.65 * n + 0.1); } const n = fbm(x * 16, v * 24, 619, 4); return mix3(rgb('#c9ccd8'), rgb('#f6f7fb'), n);
}, { repeat: false });
let MAT = null; export const shiiMat = () => (MAT ||= SD('#ffffff', { map: skin(), roughness: 0.55, side: THREE.DoubleSide }));
/** Rotational surface with chosen uv: pts = [[r, y, part]], part: 'cap' (from above), 'gill', 'stem'. */
function lathe(pts, part, seg = 22) {
  const n = pts.length, p = [], uv = [], id = []; for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++) { const a = (i / seg) * TAU, [r, y] = pts[j]; p.push(Math.cos(a) * r, y, Math.sin(a) * r); if (part === 'cap') { const d = 0.985 * (j / (n - 1)) ** 0.9; uv.push(0.25 + Math.cos(a) * d * 0.247, 0.5 + Math.sin(a) * d * 0.494); } else uv.push(0.505 + 0.49 * (i / seg), part === 'gill' ? 0.02 + 0.46 * (j / (n - 1)) : 0.52 + 0.46 * (j / (n - 1))); if (i && j) { const q = (j - 1) * (seg + 1) + i - 1; id.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
const join = (list) => { const gs = list.map((g) => g.toNonIndexed()), out = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(gs.reduce((a, g) => a + g.attributes[k].array.length, 0)); let o = 0; for (const g of gs) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(A, s)); } return out; };
const CAPR = [[0.001, 0.50], [0.22, 0.49], [0.46, 0.44], [0.68, 0.33], [0.86, 0.18], [0.97, 0.02], [1.0, -0.08], [0.96, -0.17], [0.88, -0.2]];
export const capGeo = (seg = 22) => join([lathe(CAPR, 'cap', seg), lathe([[0.88, -0.2], [0.8, -0.14], [0.5, -0.08], [0.2, -0.06]], 'gill', seg)]);
/** One mushroom, cap radius 1, standing on its stem's foot at the origin along +y. */
export const shiiGeo = (seg = 16, stem = 0.75) => join([capGeo(seg).translate(0, stem, 0), lathe([[0.24, stem - 0.02], [0.21, stem * 0.6], [0.23, stem * 0.25], [0.31, 0.0], [0.3, -0.06]], 'stem', 9)]);
let G1 = null, G0 = null;
/** An instanced crowd. list: [{ p, n, s, a, t0, d }] = place, direction it grows in, cap radius, spin, when it comes up, how long that takes. grow(i, T) can replace the timing. */
export function crowd(list, { fine = true, name = 'mushrooms', grow = null, wobble = 0 } = {}) {
  const geo = fine ? (G1 ||= shiiGeo(20)) : (G0 ||= shiiGeo(12)), m = new THREE.InstancedMesh(geo, shiiMat(), Math.max(1, list.length)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = V(1, 1, 1), p = V(0, 0, 0), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.name = name; m.userData.openings = m.userData.keep = true; m.boundingSphere = new THREE.Sphere(V(0, 0, 0), 500); noRay(m);
  list.forEach((o, i) => { o.q = new THREE.Quaternion().setFromUnitVectors(UP, V(...o.n).normalize()).multiply(q2.setFromAxisAngle(UP, o.a ?? i * 2.4)); m.setColorAt(i, c.setHSL(0.6 + 0.08 * hash(i, 1), 0.1, 0.86 + 0.14 * hash(i, 2))); });
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); let last = null; m.userData.step = (T, moved = null) => { const key = Math.round(T * 60); if (key === last && !moved) return; last = key; list.forEach((o, i) => { const g = grow ? grow(o, T) : pop((T - o.t0) / (o.d ?? 0.4)); if (g <= 0.001) { m.setMatrixAt(i, zero); return; } p.set(...o.p); q.copy(o.q); if (moved) moved(o, i, p, q, T); if (wobble) q.multiply(q2.setFromAxisAngle(V(1, 0, 0), wobble * Math.sin(T * 38 + i * 1.7))); s.set(o.s * g, o.s * (0.6 + 0.4 * g) * Math.min(1, g * 1.6), o.s * g); mx.compose(p, q, s); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** 0 to 1 with a small overshoot: how a cap comes up. */
export const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 1.9 * (u - 1) ** 3 + 0.9 * (u - 1) ** 2);

// ================================================================ the ones with faces
const INKM = () => (INKM.m ||= SD('#17171d', { roughness: 0.5 })), WHITE = () => (WHITE.m ||= new THREE.MeshBasicMaterial({ color: '#ffffff' })), BLUSH = () => (BLUSH.m ||= SD('#e9b9d4', { roughness: 1 }));
/** A mushroom person: cap radius r, about 2.1 r tall, feet at the origin, facing +z. userData.set({ open, look, brow, mouth, armL, armR, squash }). */
export function kin(r = 0.1, name = 'mushroom with a face') {
  const g = new THREE.Group(), body = new THREE.Group(), stem = M(lathe([[0.42, 1.1], [0.5, 0.95], [0.56, 0.6], [0.6, 0.25], [0.52, 0.02], [0.3, -0.04], [0.001, -0.04]], 'stem', 26), shiiMat()), cap = M(capGeo(30).scale(1.02, 1.1, 1.02).translate(0, 1.16, 0), shiiMat()), Z = 0.545; g.name = name; body.add(stem, cap); g.add(body);
  const face = new THREE.Group(); body.add(face); const eyes = [-1, 1].map((sd) => { const e = new THREE.Group(), b = M(new THREE.SphereGeometry(0.085, 14, 12).scale(1, 1.35, 0.5), INKM(), false), w = M(new THREE.SphereGeometry(0.03, 8, 6), WHITE(), false); w.position.set(-0.025, 0.045, 0.045); e.add(b, w); e.userData.w = w; e.position.set(sd * 0.2, 0.62, Z - 0.03); e.rotation.y = sd * 0.33; face.add(e); return e; });
  const brows = [-1, 1].map((sd) => { const b = M(new THREE.CapsuleGeometry(0.018, 0.13, 3, 7).rotateZ(Math.PI / 2), INKM(), false); b.position.set(sd * 0.2, 0.82, Z - 0.02); face.add(b); return b; }), blush = [-1, 1].map((sd) => { const b = M(new THREE.CircleGeometry(0.075, 14), BLUSH(), false); b.position.set(sd * 0.345, 0.46, Z - 0.1); b.rotation.y = sd * 0.68; face.add(b); return b; }); void blush;
  const mo = M(new THREE.SphereGeometry(0.07, 14, 10).scale(1, 1, 0.35), INKM(), false), sm1 = M(new THREE.TorusGeometry(0.075, 0.016, 6, 14, Math.PI), INKM(), false); mo.position.set(0, 0.40, Z + 0.012); sm1.position.set(0, 0.43, Z + 0.012); face.add(mo, sm1);
  const arm = [-1, 1].map((sd) => { const a = new THREE.Group(), up = M(new THREE.CylinderGeometry(0.03, 0.03, 1, 7), INKM()), lo = M(new THREE.CylinderGeometry(0.03, 0.03, 1, 7), INKM()), h = M(new THREE.SphereGeometry(0.075, 10, 8), INKM()); h.userData.isHand = true; a.add(up, lo, h); a.userData = { up, lo, h, sd }; body.add(a); return a; });
  const span = (m, p, t) => { const d = t.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); m.scale.set(1, l, 1); };
  g.scale.setScalar(r); g.userData.set = ({ open = 1, look = 0, brow = 0, browY = 0, mouth = 0, smile = 1, armL = null, armR = null, squash = 1, lean = 0 } = {}) => {
    eyes.forEach((e) => { e.scale.set(1, Math.max(0.13, open), 1); e.userData.w.visible = open > 0.45; }); face.rotation.y = look * 0.5; brows.forEach((b, i) => { const sd = i ? 1 : -1; b.rotation.z = -sd * brow * 0.55; b.position.y = 0.82 + 0.05 * browY; }); mo.visible = mouth > 0.05; mo.scale.setScalar(0.35 + mouth * 1.1); sm1.visible = !mo.visible; sm1.rotation.z = smile >= 0 ? Math.PI : 0; sm1.position.y = smile >= 0 ? 0.45 : 0.36; body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)); body.rotation.z = lean;
    arm.forEach((a) => { const t = a.userData.sd < 0 ? armL : armR; a.visible = !!t; if (!t) return; const p = V(a.userData.sd * 0.5, 0.5, 0.18), q = V(...t), mid = p.clone().lerp(q, 0.5).add(V(a.userData.sd * 0.14, -0.08, 0.05)); span(a.userData.up, p, mid); span(a.userData.lo, mid, q); a.userData.h.position.copy(q); }); }; g.userData.set({}); return noRay(g);
}
void clamp01;
