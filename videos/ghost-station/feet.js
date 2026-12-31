// The feet are what this film is about: sculpted, large, bare or in leather sandals, dry or dripping. And the cloth between hip and ankle, with its wet hem.
import * as THREE from 'three';
import { merge } from 'cutout';
import { clamp01, hash, lerp, M, SD, sm, TAU, V } from './base.js';
const ball = (rx, ry, rz, x, y, z, rot = 0) => new THREE.SphereGeometry(1, 18, 12).scale(rx, ry, rz).rotateY(rot).translate(x, y, z);
/** One right foot, 20 cm long, toes towards +z, sole on y 0. Mirror it for the left. Colours are painted on: heel and sole darker, nails pale, red dye if asked. */
function footGeo({ alta = false } = {}) {
  const parts = [ball(0.034, 0.034, 0.042, 0, 0.032, -0.068), ball(0.033, 0.04, 0.062, 0.001, 0.04, -0.018), ball(0.041, 0.029, 0.058, 0.002, 0.027, 0.034), ball(0.029, 0.052, 0.032, 0, 0.074, -0.052), ball(0.012, 0.012, 0.012, 0.03, 0.062, -0.052), ball(0.012, 0.012, 0.012, -0.03, 0.066, -0.05)];
  const toes = [[-0.03, 0.092, 0.0175, 0.032], [-0.0055, 0.099, 0.0115, 0.026], [0.0135, 0.094, 0.0108, 0.024], [0.0305, 0.085, 0.0102, 0.022], [0.0445, 0.073, 0.0095, 0.02]];
  for (const [x, z, r, l] of toes) parts.push(ball(r, r * 0.92, l, x, r * 0.94, z - 0.008, x * 2.2), ball(r * 1.04, r * 0.98, r * 1.05, x + x * 0.08, r * 0.98, z + l * 0.42));
  const skin = merge(parts), nails = merge(toes.map(([x, z, r, l]) => ball(r * 0.62, r * 0.3, r * 0.6, x + x * 0.08, r * 1.62, z + l * 0.55)));
  const paint = (g, nail) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(), red = new THREE.Color('#b3121e'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); a.set(nail ? '#ffe2d2' : '#ffffff'); if (!nail) a.multiplyScalar(0.82 + 0.18 * clamp01(y / 0.03) - 0.06 * hash(Math.round(x * 90), Math.round(z * 70))); if (alta) { const k = Math.max(1 - sm(0.012, 0.022, y), sm(0.052, 0.07, z)) * (0.86 + 0.14 * Math.sin(x * 190 + z * 130)); a.lerp(red, clamp01(nail ? 1 : k)); } c.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  return merge([paint(skin, false), paint(nails, true)]);
}
const GEO = {};
/** A pair of feet. set(i, place, yaw, pitch, wet 0..1); left foot is i 0. skin: colour; sandal, ring, anklet: extras. */
export function feet({ skin = '#b9784d', alta = false, sandal = null, plain = false, shoe = null, anklet = null, ring = null, size = 1 } = {}) {
  const g = new THREE.Group(), geo = (GEO[alta] ||= footGeo({ alta })), dry = new THREE.Color(skin), wetC = new THREE.Color(skin).lerp(new THREE.Color('#5d7694'), 0.4).multiplyScalar(0.72), P = [];
  for (let i = 0; i < 2; i++) {
    const f = new THREE.Group(), in_ = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: skin, vertexColors: true, roughness: 0.85, clearcoat: 0, clearcoatRoughness: 0.12 }), sk = M(geo, m); in_.scale.x = i ? 1 : -1; m.side = THREE.DoubleSide; in_.add(sk); f.add(in_); sk.name = 'foot'; let lm = null;
    if (anklet) in_.add(M(new THREE.TorusGeometry(0.036, 0.0042, 8, 28).rotateX(Math.PI / 2).translate(0, 0.092, -0.052), SD('#dfe6ee', { metalness: 0.7, roughness: 0.3 })), ...Array.from({ length: 9 }, (_, k) => M(new THREE.SphereGeometry(0.0062, 8, 6).translate(Math.cos((k / 9) * TAU) * 0.038, 0.084, -0.052 + Math.sin((k / 9) * TAU) * 0.038), SD('#dfe6ee', { metalness: 0.7, roughness: 0.3 }))));
    if (ring) in_.add(M(new THREE.TorusGeometry(0.0118, 0.003, 8, 18).rotateX(0.25).translate(-0.006, 0.011, 0.082), SD('#e6edf5', { metalness: 0.8, roughness: 0.25 })));
    if (sandal) {
      lm = new THREE.MeshPhysicalMaterial({ color: sandal, roughness: 0.8, clearcoat: 0, clearcoatRoughness: 0.2 }); const s = new THREE.Shape(); s.moveTo(-0.036, -0.108); s.bezierCurveTo(-0.054, -0.03, -0.058, 0.03, -0.054, 0.082); s.bezierCurveTo(-0.044, 0.128, 0.03, 0.132, 0.055, 0.086); s.bezierCurveTo(0.064, 0.03, 0.05, -0.04, 0.04, -0.106); s.bezierCurveTo(0.026, -0.124, -0.022, -0.126, -0.036, -0.108);
      const sole = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 20 }).rotateX(Math.PI / 2).translate(0, 0.017, 0); sole.scale(1, 1, 1);
      // the shape's y is the foot's length: turned to +z
      in_.add(M(sole, lm)); const band = (z, h, w) => { const t = new THREE.TorusGeometry(1, 0.16, 8, 22, Math.PI).scale(w, h, w * 0.9); return M(t.translate(0, 0.014, z), lm); }; in_.add(band(0.035, 0.056, 0.05), band(-0.022, 0.082, 0.042), M(new THREE.TorusGeometry(0.018, 0.0045, 8, 18).rotateX(1.2).translate(-0.028, 0.03, 0.082), lm)); const tuft = new THREE.Group(); for (let k = 0; k < 12; k++) tuft.add(M(new THREE.SphereGeometry(0.0085, 7, 6).translate(0.014 * Math.cos(k * 2.4) * Math.sqrt(k / 12) * 1.3, 0.006 * hash(k, 3), 0.014 * Math.sin(k * 2.4) * Math.sqrt(k / 12) * 1.3), SD('#c3262e'))); tuft.position.set(0, 0.075, 0.036); if (!plain) in_.add(tuft); sk.position.y = 0.017; sk.scale.y = 0.95;
    }
    if (shoe) { sk.visible = false; lm = new THREE.MeshPhysicalMaterial({ color: shoe, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }); const up = M(merge([ball(0.044, 0.04, 0.062, 0, 0.036, -0.05), ball(0.047, 0.034, 0.078, 0.004, 0.033, 0.045), ball(0.034, 0.05, 0.036, 0, 0.066, -0.052)]), lm), so = M(new THREE.BoxGeometry(0.092, 0.013, 0.225, 1, 1, 6).translate(0.002, 0.0065, 0.006), SD('#1a1514')); so.geometry.attributes.position.array.forEach((v, i, a) => { if (i % 3 === 0) a[i] = v * (1 - 0.35 * Math.max(0, (Math.abs(a[i + 2]) - 0.06) / 0.06)); }); in_.add(up, so); for (let k = 0; k < 3; k++) in_.add(M(new THREE.BoxGeometry(0.03, 0.004, 0.005).translate(0.002, 0.067 - k * 0.0035, 0.0 + k * 0.018), SD('#0c0a0c'))); }
    f.scale.setScalar(size); g.add(f); P.push({ f, m, lm });
  }
  const leather = sandal || shoe ? new THREE.Color(sandal || shoe) : null;
  g.userData.set = (i, at, yaw, pitch = 0, wet = 0) => { const { f, m, lm } = P[i]; f.position.copy(at); f.rotation.set(pitch, yaw, 0, 'YXZ'); m.color.copy(dry).lerp(wetC, wet); m.roughness = lerp(0.85, 0.3, wet); m.clearcoat = wet; if (lm) { lm.color.copy(leather).multiplyScalar(lerp(1, 0.34, wet)); if (!shoe) { lm.roughness = lerp(0.8, 0.62, wet); lm.clearcoat = wet * 0.12; } } };
  g.userData.size = size; return g;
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
