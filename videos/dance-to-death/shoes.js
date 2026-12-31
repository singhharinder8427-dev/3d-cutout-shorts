// The feet are what this film is about: broad "cow-mouth" shoes of 1518, whole or burst open over a swollen stocking, and the bare stockinged foot. And the cloth: gowns that swing, hose.
import * as THREE from 'three';
import { merge } from 'cutout';
import { clamp01, hash, lerp, M, SD, sm, TAU, V } from './base.js';
const ball = (rx, ry, rz, x, y, z, rot = 0) => new THREE.SphereGeometry(1, 16, 11).scale(rx, ry, rz).rotateY(rot).translate(x, y, z);
/** one skin over cross-sections along the foot: [z, half width, height, sideways] ; the bottom is flat */
function loft(S, { y0 = 0.012, seg = 26, open = null } = {}) {
  const n = S.length, P = [], I = [], uv = [];
  for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++) { const [z, w, h, x = 0] = S[j], a = (i / seg) * TAU, ca = Math.cos(a), sa = Math.sin(a), e = (v, p) => Math.sign(v) * Math.abs(v) ** p; const yy = sa > 0 ? h * e(sa, 0.8) : 0.006 * sa; P.push(x + w * e(ca, 0.72), y0 + yy + 0.004, z); uv.push(i / seg, j / n); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  for (const [j, f] of [[0, 1], [n - 1, 0]]) { const c = P.length / 3, [z, w, h, x = 0] = S[j]; void w; P.push(x, y0 + h * 0.45, z + (f ? -0.004 : 0.004)); uv.push(0.5, 0.5); for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i; f ? I.push(c, a + 1, a) : I.push(c, a, a + 1); } } void open;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const UP = [[-0.092, 0.012, 0.03], [-0.088, 0.026, 0.05], [-0.07, 0.036, 0.062], [-0.04, 0.038, 0.066], [-0.01, 0.037, 0.066], [0.02, 0.041, 0.056, 0.001], [0.05, 0.05, 0.043, 0.002], [0.078, 0.057, 0.035, 0.003], [0.098, 0.056, 0.03, 0.003], [0.11, 0.046, 0.022, 0.003], [0.114, 0.03, 0.012, 0.003]];
const soleG = () => { const s = new THREE.Shape(); s.moveTo(-0.034, 0.088); s.bezierCurveTo(-0.046, 0.05, -0.042, -0.01, -0.056, -0.066); s.bezierCurveTo(-0.066, -0.1, -0.05, -0.122, 0, -0.122); s.bezierCurveTo(0.056, -0.122, 0.074, -0.1, 0.064, -0.066); s.bezierCurveTo(0.05, -0.01, 0.048, 0.05, 0.034, 0.088); s.bezierCurveTo(0.024, 0.102, -0.024, 0.102, -0.034, 0.088); return new THREE.ExtrudeGeometry(s, { depth: 0.011, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.0025, bevelSegments: 2, curveSegments: 18 }).rotateX(-Math.PI / 2).translate(0, 0.003, 0); };
const G = {};
function parts() {
  if (G.up) return G; G.up = loft(UP); G.sole = soleG();
  const mouth = new THREE.TorusGeometry(1, 0.13, 8, 34).rotateX(Math.PI / 2).scale(0.03, 0.03, 0.042).translate(0, 0.076, -0.038); G.trim = merge([mouth]); G.dark = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(0.03, 1, 0.042).translate(0, 0.0785, -0.038);
  G.strap = new THREE.TorusGeometry(1, 0.13, 8, 24, Math.PI).scale(0.043, 0.062, 0.06).translate(0, 0.016, 0.022); G.buckle = merge([new THREE.TorusGeometry(0.0125, 0.0032, 7, 18).rotateX(-1.0).rotateZ(-0.5).translate(0.024, 0.072, 0.022)]); G.seam = merge(Array.from({ length: 9 }, (_, i) => ball(0.0022, 0.0022, 0.004, 0.045 * Math.sin((i / 8 - 0.5) * 2.1), 0.052 + 0.012 * Math.cos((i / 8 - 0.5) * 2.4), 0.052)));
  G.stock = loft([[-0.086, 0.014, 0.03], [-0.076, 0.028, 0.05], [-0.04, 0.032, 0.064], [0, 0.034, 0.062], [0.04, 0.041, 0.044], [0.07, 0.044, 0.034], [0.09, 0.038, 0.026], [0.1, 0.02, 0.014]], { y0: 0.0 });
  // burst open: the stocking swells out at both sides, cloth strips wound round; torn edge of the leather
  G.swell = merge([ball(0.03, 0.026, 0.044, 0.046, 0.032, 0.05), ball(0.022, 0.022, 0.034, -0.047, 0.03, 0.044), ball(0.036, 0.03, 0.036, 0.002, 0.056, 0.05), ball(0.026, 0.02, 0.022, 0.016, 0.03, 0.108), ball(0.018, 0.016, 0.016, -0.02, 0.026, 0.11), ball(0.036, 0.034, 0.036, 0.0, 0.088, -0.038)]);
  G.band = merge([[0.0, 0.052, 0.07, 0.2], [0.016, 0.053, 0.066, -0.12], [-0.05, 0.043, 0.1, 0.12], [-0.032, 0.043, 0.098, -0.2]].map(([z, w, h, r]) => new THREE.TorusGeometry(1, 0.11, 7, 26, Math.PI * 1.02).scale(w, h, 0.075).rotateY(r).translate(0, 0.006, z)));
  G.rip = merge(Array.from({ length: 7 }, (_, i) => new THREE.ConeGeometry(0.006, 0.018, 5).rotateZ(1.2 + hash(i, 1)).rotateY(hash(i, 2) * 3).translate(0.045 - 0.004 * i, 0.05 + 0.008 * hash(i, 3), 0.02 + i * 0.011))); return G;
}
/** A pair. set(i, place, yaw, pitch, how): how 'shoe' | 'burst' | 'bare'. pitch > 0 lifts the heel (about the toe), < 0 lifts the toe (about the heel). colour can change. */
export function shoes({ color = '#7a4a2a', stocking = '#c08a3c', size = 1, sandal = false } = {}) {
  const g = new THREE.Group(), q = parts(), L = [];
  for (let i = 0; i < 2; i++) {
    const f = new THREE.Group(), n = new THREE.Group(), leather = SD(color, { roughness: 0.55 }), st = SD(stocking, { roughness: 0.95 }), sole = SD('#2a1c14', { roughness: 0.8 }), brass = SD('#c79a3e', { metalness: 0.7, roughness: 0.3 }), rag = SD('#d9cdb4', { roughness: 1 }), blk = SD('#0d090a', { roughness: 1 }); n.scale.x = i ? 1 : -1; f.add(n);
    const up = M(q.up, leather), so = M(q.sole, sole), tr = M(q.trim, leather), dk = M(q.dark, blk, false), sr = M(q.strap, leather), bu = M(q.buckle, brass, false), se = M(q.seam, sole, false), stock = M(q.stock, st), sw = M(q.swell, st), bd = M(q.band, rag), rp = M(q.rip, leather); n.add(up, so, tr, dk, sr, bu, se, stock, sw, bd, rp); n.traverse((o) => { if (o.isMesh) o.name = 'shoe'; }); if (sandal) { up.visible = tr.visible = dk.visible = se.visible = false; }
    f.scale.setScalar(size); g.add(f); L.push({ f, n, leather, set(how) { const s = how !== 'bare', b = how === 'burst'; up.visible = tr.visible = dk.visible = se.visible = s && !sandal; so.visible = s; sr.visible = bu.visible = s && !b; stock.visible = !s || sandal; sw.visible = b; bd.visible = b || how === 'bare' && i === 1; rp.visible = b; } });
  }
  const Z = -0.085, T = 0.09; g.userData.set = (i, at, yaw, pitch = 0, how = 'shoe', col = null) => { const o = L[i], piv = pitch < 0 ? Z : T, s = size, c = Math.cos(pitch), sn = Math.sin(pitch); if (col) o.leather.color.set(col); o.set(how); const dy = pitch < 0 ? -sn * 0 : 0; void dy; const oy = sn * piv * s, oz = piv * s * (1 - c); o.f.rotation.set(pitch, yaw, 0, 'YXZ'); o.f.position.set(at.x + Math.sin(yaw) * oz, at.y + oy, at.z + Math.cos(yaw) * oz); };
  return g;
}

// ================================================================ cloth from the waist to the hem: gowns, robes, smocks
/** update({ hips, knees, ankles, fwd, flare, spin, hem }) in world metres. The front carries the apron. */
export function gown({ color = '#38567f', apron = null, hem = null, hands = false, r = 0.082, wide = 1 } = {}) {
  const NA = 46, NS = 20, n = (NA + 1) * (NS + 1), geo = new THREE.BufferGeometry(), idx = []; for (let j = 0; j < NS; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setIndex(idx);
  const m = M(geo, SD('#ffffff', { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.frustumCulled = false; m.name = 'cloth'; const base = new THREE.Color(color), ap = apron && new THREE.Color(apron), hm = hem && new THREE.Color(hem), c = new THREE.Color(), X = V(0, 0, 0), N = V(0, 0, 0), P = V(0, 0, 0);
  m.userData.update = ({ hips, knees, ankles, fwd, flare = 0, spin = 0, seat = 0, back = false }) => {
    const side = V(fwd.z, 0, -fwd.x).normalize(), p = geo.attributes.position, col = geo.attributes.color, mid = (a) => a[0].clone().add(a[1]).multiplyScalar(0.5), h = mid(hips).add(V(0, 0.055, 0)), k = mid(knees), a = mid(ankles), half = (o) => Math.abs(o[1].clone().sub(o[0]).dot(side)) / 2; if (seat < 0.5) { k.lerp(h.clone().lerp(a, 0.5), 0.75); a.x = lerp(a.x, h.x, 0.35); a.z = lerp(a.z, h.z, 0.35); } else k.y = Math.max(knees[0].y, knees[1].y) + 0.012;
    const l1 = h.distanceTo(k), l2 = k.distanceTo(a), tot = l1 + l2, at = (s) => { const w = sm(-0.16, 0.16, (s * tot - l1) / tot); return h.clone().lerp(k, Math.min(1.12, (s * tot) / l1)).lerp(k.clone().lerp(a, Math.max(-0.12, (s * tot - l1) / l2)), w); }, T = V(0, 0, 0);
    // how far a knee or a shin pushes the cloth out, at each height
    const pts = []; for (let i = 0; i < 2; i++) for (let q = 1; q <= 12; q++) { const u = q / 6; pts.push(u <= 1 ? hips[i].clone().lerp(knees[i], u) : knees[i].clone().lerp(ankles[i], u - 1)); }
    for (let j = 0; j <= NS; j++) {
      const s = j / NS, c0 = at(s); T.copy(at(Math.min(1, s + 0.03))).sub(at(Math.max(0, s - 0.03))).normalize(); N.crossVectors(T, side).normalize(); if (N.dot(fwd) < 0) N.negate(); if (seat < 0.5) N.copy(fwd); X.copy(side); const push = []; if (seat < 0.5) for (const q of pts) { const near = 1 - Math.abs(q.y - c0.y) / 0.085; if (near > 0) push.push([q.clone().sub(c0).dot(X), q.clone().sub(c0).dot(N), Math.min(1, near * 2)]); }
      const hw = lerp(r * 1.5, lerp(r * 2.5, half(ankles) + r * 1.5, seat), s ** 0.8) * wide * (1 + flare * 0.7 * s * s), hd = lerp(r * 1.1, lerp(r * 2.1, r * 1.1, seat), s ** 0.9) * wide * (1 + flare * 0.7 * s * s);
      for (let i = 0; i <= NA; i++) {
        const an = (i / NA) * TAU, ca = Math.cos(an), sa = Math.sin(an), fold = 1 + (0.03 + 0.09 * s) * Math.sin(an * 9 + spin * 2 + s * 1.5) + 0.05 * s * Math.sin(an * 4 - spin); let x = ca * hw * fold, z = sa * hd * fold; for (const [px, pz, nr] of push) { const d = Math.hypot(px, pz), now = Math.hypot(x, z), dot_ = d > 1e-3 && now > 1e-4 ? (x * px + z * pz) / d / now : 0, need = d + 0.075; if (dot_ > 0 && need > now) { const f = lerp(1, need / now, dot_ ** 2.2 * nr * sm(0.02, 0.26, s)); x *= f; z *= f; } }
        P.copy(c0).addScaledVector(X, x).addScaledVector(N, z); P.y += flare * 0.1 * s * s; if (P.y < 0.014 + (m.userData.floor || 0)) P.y = 0.014 + (m.userData.floor || 0); const id = j * (NA + 1) + i; p.setXYZ(id, P.x, P.y, P.z); c.copy(base); if (hm && s > 0.9) c.copy(hm); const fr = ap && !back && sa > 0.35 && s > 0.03 && s < 0.9; if (fr) { c.copy(ap); if (hands) { const e = Math.min(Math.hypot((ca - 0.32) / 0.13, (s - 0.36) / 0.07), Math.hypot((ca + 0.36) / 0.13, (s - 0.44) / 0.07)); if (e < 1) c.lerp(new THREE.Color('#ffffff'), 0.85); } } const f = 0.84 + 0.16 * Math.sin(an * 9 + spin * 2 + s * 1.5) - (ap && Math.abs(sa - 0.35) < 0.07 && sa > 0 ? 0.25 : 0); col.setXYZ(id, c.r * f, c.g * f, c.b * f);
      }
    }
    p.needsUpdate = col.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}
/** Two shaped legs in hose: thigh, knee, calf. update(hips, feet, forward): the knees bend forward. colours: left, right. */
export function hose({ colors = ['#c08a3c', '#c08a3c'], len = 0.5, k = 1 } = {}) {
  const g = new THREE.Group(), seg = (a, b, c) => new THREE.LatheGeometry([[a, -0.5], [(a + b) / 2 * 1.05, -0.2], [b * 1.02, 0.15], [c, 0.5]].map((q) => new THREE.Vector2(q[0] * k, q[1])), 14), TH = seg(0.027, 0.037, 0.043), CA = new THREE.LatheGeometry([[0.0185, -0.5], [0.02, -0.3], [0.03, 0.1], [0.031, 0.25], [0.027, 0.5]].map((q) => new THREE.Vector2(q[0] * k, q[1])), 14), KN = new THREE.SphereGeometry(0.0275 * k, 12, 9), up = V(0, 1, 0), q = new THREE.Quaternion();
  const L = [0, 1].map((i) => { const mt = SD(colors[i], { roughness: 0.93 }), o = { a: M(TH, mt), b: M(CA, mt), n: M(KN, mt) }; for (const m of Object.values(o)) { m.frustumCulled = false; m.name = 'leg'; g.add(m); } return o; }); const span = (m, p, t) => { const d = p.clone().sub(t), l = Math.max(1e-4, d.length()); m.position.copy(p).add(t).multiplyScalar(0.5); m.quaternion.copy(q.setFromUnitVectors(up, d.divideScalar(l))); m.scale.set(1, l, 1); };
  g.userData.update = (hips, knees, ank) => { for (let i = 0; i < 2; i++) { span(L[i].a, hips[i], knees[i]); span(L[i].b, knees[i], ank[i]); L[i].n.position.copy(knees[i]); } }; g.userData.len = len; return g;
}
void clamp01;
