// The trousers: cloth from hip over knee to the boot, and a pair of leather boots with red laces (from videos/last-boat/feet.js, reworked).
import * as THREE from 'three';
import { merge } from 'cutout';
import { clamp01, lerp, M, rod, SD, sm, TAU, V } from './base.js';
const ball = (rx, ry, rz, x, y, z) => new THREE.SphereGeometry(1, 20, 14).scale(rx, ry, rz).translate(x, y, z);
/** Two boots, 24 cm. set(i, place, yaw, pitch). */
export function boots({ size = 1, leather = '#6b4327' } = {}) {
  const g = new THREE.Group(), lm = SD(leather, { roughness: 0.62 }), so = SD('#2a2019', { roughness: 0.9 }), lace = SD('#c8262e', { roughness: 0.7 }), P = []; const up = merge([ball(0.047, 0.042, 0.066, 0, 0.044, 0.045), ball(0.042, 0.05, 0.062, 0, 0.055, -0.03), new THREE.CylinderGeometry(0.043, 0.04, 0.1, 18).translate(0, 0.115, -0.032), new THREE.TorusGeometry(0.043, 0.009, 8, 20).rotateX(Math.PI / 2).translate(0, 0.165, -0.032)]), sole = merge([ball(0.054, 0.017, 0.075, 0, 0.016, 0.042), ball(0.047, 0.017, 0.055, 0, 0.016, -0.045)]), la = merge(Array.from({ length: 4 }, (_, i) => { const y = 0.076 + i * 0.022, z = 0.044 - i * 0.017; return [rod([-0.024, y, z], [0.024, y + 0.011, z - 0.003], 0.0036, 6), rod([0.024, y, z], [-0.024, y + 0.011, z - 0.003], 0.0036, 6)]; }).flat());
  for (let i = 0; i < 2; i++) { const f = new THREE.Group(); f.add(M(up, lm), M(sole, so), M(la, lace)); f.traverse((o) => { if (o.isMesh) o.name = 'boot'; }); f.scale.setScalar(size); g.add(f); P.push(f); }
  g.userData.set = (i, at, yaw, pitch = 0) => { P[i].position.copy(at); P[i].rotation.set(pitch, yaw, 0, 'YXZ'); }; return g;
}
// ================================================================ cloth from the hip over the knee to the hem
/** kind 'legs' = two trouser legs, 'skirt' = one cloth round both. update({ hips: [2], knees: [2], ankles: [2], fwd, wet }) in world metres. */
export function lower({ kind = 'legs', color = '#e9dcc0', border = null, r = 0.075, map = null, wetTo = '#33435c', stripe = null } = {}) {
  const g = new THREE.Group(), NA = kind === 'legs' ? 18 : 40, NS = 26, n = (NA + 1) * (NS + 1), tubes = kind === 'legs' ? 2 : 1, mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, map }), base = new THREE.Color(color), wetC = new THREE.Color(color).lerp(new THREE.Color(wetTo), 0.8).multiplyScalar(0.34), bord = border && new THREE.Color(border), str = stripe && new THREE.Color(stripe), L = [];
  for (let q = 0; q < tubes; q++) { const geo = new THREE.BufferGeometry(), idx = []; for (let j = 0; j < NS; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); geo.setIndex(idx); const m = M(geo, mat); m.frustumCulled = false; m.name = 'cloth'; g.add(m); L.push(geo); }
  const pel = kind === 'legs' ? M(new THREE.SphereGeometry(1, 22, 14), new THREE.MeshPhysicalMaterial({ color, roughness: 0.92 })) : null; if (pel) { pel.name = 'cloth'; pel.scale.setScalar(0.001); g.add(pel); } const c = new THREE.Color(), X = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0), P = V(0, 0, 0);
  g.userData.update = ({ hips, knees, ankles, fwd, wet = 0, wetH = 0.6 }) => {
    const side = V(fwd.z, 0, -fwd.x); if (pel) { pel.position.copy(hips[0]).lerp(hips[1], 0.5); pel.scale.set(hips[0].distanceTo(hips[1]) / 2 + r * 1.08, r * 1.0, r * 1.1); pel.rotation.y = Math.atan2(fwd.x, fwd.z); }
    L.forEach((geo, q) => {
      const p = geo.attributes.position, col = geo.attributes.color, uv = geo.attributes.uv, mid = (a) => (kind === 'legs' ? a[q].clone() : a[0].clone().add(a[1]).multiplyScalar(0.5)), h = mid(hips), k = mid(knees), a = mid(ankles), half = kind === 'legs' ? 0 : (o) => Math.abs(o[1].clone().sub(o[0]).dot(side)) / 2, l1 = h.distanceTo(k), l2 = k.distanceTo(a), bend = 0.16;
      const at = (s) => { const u = (s * (l1 + l2)) / l1, v = (s * (l1 + l2) - l1) / l2, w = sm(-bend, bend, (s * (l1 + l2) - l1) / (l1 + l2)); return h.clone().lerp(k, Math.min(1.12, u)).lerp(k.clone().lerp(a, Math.max(-0.12, v)), w); };
      for (let j = 0; j <= NS; j++) {
        const s = j / NS, c0 = at(s), c1 = at(Math.min(1, s + 0.02)), c2 = at(Math.max(0, s - 0.02)); T.copy(c1).sub(c2).normalize(); N.crossVectors(side, T).normalize(); X.copy(side);
        const hw = kind === 'legs' ? lerp(r * 1.2, r * 0.92, s) : lerp(half(hips) + r * 1.5, half(ankles) + r * 1.45, s) + 0.03 * Math.sin(Math.PI * s), hd = kind === 'legs' ? lerp(r * 1.1, r * 0.9, s) : lerp(r * 1.35, r * 1.05, sm(0.3, 1, s)), cling = 1 - 0.1 * wet * sm(1 - wetH, 1, s);
        const cap = s < 0.09 ? Math.sqrt(1 - (1 - s / 0.09) ** 2) : 1; for (let i = 0; i <= NA; i++) { const an = (i / NA) * TAU, ca = Math.cos(an), sa = Math.sin(an), fold = 1 + (kind === 'legs' ? 0.05 : 0.075) * Math.sin(an * (kind === 'legs' ? 5 : 11) + s * 3 + q) * (0.3 + s); P.copy(c0).addScaledVector(X, ca * hw * fold * cling * cap).addScaledVector(N, sa * hd * fold * cling * cap); if (P.y < 0.012) P.y = 0.012; const id = j * (NA + 1) + i; p.setXYZ(id, P.x, P.y, P.z); uv.setXY(id, (i / NA) * (kind === 'legs' ? 2 : 5), s * 3);
          c.copy(base); if (str && Math.sin(an * 14) > 0.55) c.copy(str); if (bord && s > 0.8) c.copy(bord); const soak = wet * sm(1 - wetH - 0.03, 1 - wetH + 0.07, s + 0.05 * Math.sin(an * 3 + 1) + 0.03 * Math.sin(an * 8)); if (soak > 0) { P.set(c.r, c.g, c.b); c.setRGB(lerp(c.r, c.r * 0.085 + 0.008, soak), lerp(c.g, c.g * 0.085 + 0.017, soak), lerp(c.b, c.b * 0.095 + 0.035, soak)); } const f = 0.86 + 0.14 * Math.sin(an * (kind === 'legs' ? 5 : 11) + s * 3 + q); col.setXYZ(id, c.r * f, c.g * f, c.b * f); }
      }
      p.needsUpdate = col.needsUpdate = uv.needsUpdate = true; geo.computeVertexNormals();
    });
    mat.roughness = lerp(0.92, 0.62, wet); mat.clearcoat = 0.12 * wet;
  };
  return g;
}
