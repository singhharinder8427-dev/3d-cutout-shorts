// The bull elephants: one sculpted solid skin (sculpt/elephant.py) on a skeleton, with real hide in the shader, eyes, lashes, tusks and tail hair.
//   const e = elephant({ tusk: 1.1, ... }); scene.add(e); e.userData.pose({ ... })   units metres, looks to +z, stands on y = 0.
// walker(path) turns distance walked into planted feet (elephants walk hind foot, front foot, on one side, then the other; never a gallop).
import * as THREE from 'three';
import { clamp01, hash, lerp, noRay, SD, sm, TAU, V } from './base.js';

const at = (f) => new URL(`./${f}`, import.meta.url).href;
const read = async (name) => { const [j, b] = await Promise.all([fetch(at(`${name}.json`)).then((r) => r.json()), fetch(at(`${name}.bin`)).then((r) => r.arrayBuffer())]); return { j, b }; };
const [NEAR, FARM, SKIN] = await Promise.all([read('elephant'), read('elephant_far'), new THREE.TextureLoader().loadAsync(at('skin.png'))]);
SKIN.wrapS = SKIN.wrapT = THREE.RepeatWrapping; SKIN.colorSpace = THREE.NoColorSpace; SKIN.anisotropy = 4; SKIN.generateMipmaps = true; SKIN.minFilter = THREE.LinearMipmapLinearFilter;
const TYPES = { float32: Float32Array, int16: Int16Array, uint8: Uint8Array, uint16: Uint16Array, uint32: Uint32Array }, NORM = { normal: 1, color: 1, skinWeight: 1 };
const GEO = new Map();
function geometry({ j, b }) { if (GEO.has(j)) return GEO.get(j); const g = new THREE.BufferGeometry(); for (const [k, m] of Object.entries(j.attributes)) { const a = new TYPES[m.type](b, m.at, m.n); if (k === 'index') g.setIndex(new THREE.BufferAttribute(a, 1)); else g.setAttribute(k === 'aux' ? 'aAux' : k, new THREE.BufferAttribute(a, m.size, !!NORM[k])); }
  // the rest shape stays with the skin, so wrinkles never swim when it moves
  g.setAttribute('aRest', g.getAttribute('position')); g.setAttribute('aRestN', g.getAttribute('normal')); GEO.set(j, g); return g; }

/** Elephant hide: three-way projected cracks from skin.png, rings round the trunk, dust that breaks up, a soft sheen on worn ridges. */
function hide({ tint = '#ffffff', bump = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: tint, vertexColors: true, roughness: 0.86, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.tSkin = { value: SKIN }; s.uniforms.uBump = { value: bump };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRest; attribute vec3 aRestN; attribute vec4 aAux; varying vec3 vRest; varying vec3 vRestN; varying vec4 vAux;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest; vColor.rgb = pow(vColor.rgb, vec3(2.2)); vRestN = aRestN; vAux = aAux;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tSkin; uniform float uBump; varying vec3 vRest; varying vec3 vRestN; varying vec4 vAux; float gH; vec3 gG;
void hideAt(float tile, float k){ vec3 w = pow(abs(normalize(vRestN)), vec3(4.0)); w /= w.x + w.y + w.z; vec3 q = vRest / tile;
  vec3 a = texture2D(tSkin, q.zy).rgb, b = texture2D(tSkin, q.xz + 0.37).rgb, c = texture2D(tSkin, q.xy + 0.71).rgb; vec3 na = a - 0.5, nb = b - 0.5, nc = c - 0.5;
  gH += k * (a.b * w.x + b.b * w.y + c.b * w.z); gG += k * (vec3(0.0, -na.y, na.x) * w.x + vec3(nb.x, 0.0, -nb.y) * w.y + vec3(nc.x, -nc.y, 0.0) * w.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gH = 0.0; gG = vec3(0.0); hideAt(0.62, 0.66); hideAt(0.25, 0.34); float nail = vAux.w; gH = mix(gH, 0.75, nail);
diffuseColor.rgb *= mix(0.55, 1.12, smoothstep(0.15, 0.85, gH));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(0.95, 0.66, smoothstep(0.45, 0.95, gH)), 0.45, nail);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), rx = dFdx(vRest), ry = dFdy(vRest); float amp = 0.036 * uBump * (1.0 - 0.45 * vAux.z) * (1.0 - nail);
  // rings of the trunk: narrow grooves whose spacing shrinks toward the tip
  float sc = mix(0.060, 0.017, clamp(vAux.x / 2.7, 0.0, 1.0)), ph = vAux.x / sc + 0.9 * gH, fr = abs(fract(ph) - 0.5) * 2.0, gs = vAux.y * 0.0;
  vec2 dh = vec2(dot(gG, rx), dot(gG, ry)) * amp * 14.0; dh += gs;
  vec3 R1 = cross(dpy, normal), R2 = cross(normal, dpx); float det = dot(dpx, R1) * faceDirection; vec3 gr = sign(det) * (dh.x * R1 + dh.y * R2); normal = normalize(abs(det) * normal - gr); }`);
  };
  m.customProgramCacheKey = () => 'elephant-hide'; return m;
}
const REST = (j) => { const w = j.bones.map((b) => V(...b.pos)); return { w, l: j.bones.map((b, i) => (b.parent < 0 ? w[i].clone() : w[i].clone().sub(w[b.parent]))) }; };
const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/** An ivory tusk along a bent line, worn and stained at the root. */
function tusk(len, side, thick = 0.062) {
  const p = [V(0, 0, 0), V(0.03 * side, -0.16, 0.20), V(0.07 * side, -0.27, 0.48), V(0.09 * side, -0.27, 0.80), V(0.05 * side, -0.14, 1.10), V(-0.03 * side, 0.06, 1.34)], c = new THREE.CatmullRomCurve3(p), n = 40, r = 16, pos = [], col = [], idx = [], fr = c.computeFrenetFrames(n), a = new THREE.Color('#8a6a48'), b = new THREE.Color('#efe3c6'), k = new THREE.Color(), q = V(0, 0, 0);
  for (let i = 0; i <= n; i++) { const u = (i / n) * Math.min(1, len / 1.5), P = c.getPointAt(u), rad = thick * Math.pow(Math.max(0.0, 1 - Math.pow(i / n, 3.2)), 0.7) * (1 - 0.35 * (i / n)) + (i === n ? 0 : 0.002), N = fr.normals[Math.round(u * n)], B = fr.binormals[Math.round(u * n)]; for (let s = 0; s <= r; s++) { const t = (s / r) * TAU; q.copy(P).addScaledVector(N, Math.cos(t) * rad).addScaledVector(B, Math.sin(t) * rad); pos.push(q.x, q.y, q.z); k.copy(a).lerp(b, sm(0.05, 0.4, i / n) * (0.86 + 0.14 * Math.sin(t * 3 + i * 0.7))); col.push(k.r, k.g, k.b); } }
  for (let i = 0; i < n; i++) for (let s = 0; s < r; s++) { const o = i * (r + 1) + s; idx.push(o, o + 1, o + r + 1, o + 1, o + r + 2, o + r + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
const irisTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#3a2418'; x.fillRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 20, 128, 128, 84); g.addColorStop(0, '#120a06'); g.addColorStop(0.42, '#5e3411'); g.addColorStop(0.75, '#b06a22'); g.addColorStop(0.93, '#5a3212'); g.addColorStop(1, '#2a1a12'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 84, 0, TAU); x.fill(); x.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU + 0.05 * hash(i, 1); x.strokeStyle = i % 2 ? 'rgba(235,170,80,.35)' : 'rgba(40,18,6,.4)'; x.beginPath(); x.moveTo(128 + 36 * Math.cos(a), 128 + 36 * Math.sin(a)); x.lineTo(128 + 80 * Math.cos(a + 0.05), 128 + 80 * Math.sin(a + 0.05)); x.stroke(); } x.fillStyle = '#080506'; x.beginPath(); x.arc(128, 128, 34, 0, TAU); x.fill(); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

const DEF = { bob: 0, pitch: 0, roll: 0, headPitch: 0, headYaw: 0, headRoll: 0, neck: 0, jaw: 0, earL: 0, earR: 0, flap: 0, trunk: null, trunkYaw: 0, blink: 0, wide: 0, look: 0, tail: 0, tailLift: 0, feet: null };
/** Trunk shapes: how far each of the 13 joints bends (radians; + = the tip swings forward and up). */
export const TRUNK = {
  down: Array(13).fill(0).map((_, k) => (k > 9 ? -0.10 : 0.0)),
  loose: Array(13).fill(0).map((_, k) => -0.03 + (k > 9 ? 0.05 : 0)),
  sniff: [0.10, 0.12, 0.14, 0.15, 0.16, 0.16, 0.16, 0.14, 0.12, 0.08, 0.02, -0.08, -0.14],
  reach: [0.16, 0.18, 0.18, 0.15, 0.12, 0.09, 0.06, 0.02, -0.02, -0.06, -0.10, -0.10, -0.08],
  up: [0.30, 0.30, 0.28, 0.24, 0.20, 0.16, 0.12, 0.08, 0.02, -0.04, -0.08, -0.10, -0.10],
  mouth: [-0.10, -0.06, 0.02, 0.10, 0.08, -0.05, -0.32, -0.46, -0.50, -0.46, -0.38, -0.28, -0.20],
  curl: [0.05, 0.07, 0.08, 0.08, 0.10, 0.16, 0.26, 0.36, 0.42, 0.44, 0.40, 0.32, 0.24],
  back: [-0.10, -0.10, -0.09, -0.08, -0.07, -0.05, -0.03, 0, 0.03, 0.06, 0.08, 0.08, 0.06],
};
export const mixTrunk = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

export function elephant({ far = false, tusks = [1.25, 1.2], tint = '#ffffff', scale = 1, torn = false } = {}) {
  const src = far ? FARM : NEAR, j = src.j, R = REST(j), g = new THREE.Group(), names = {}, bones = j.bones.map((b, i) => { const o = new THREE.Bone(); o.name = b.name; o.position.copy(R.l[i]); names[b.name] = i; return o; });
  j.bones.forEach((b, i) => { if (b.parent >= 0) bones[b.parent].add(bones[i]); }); const B = (n) => bones[names[n]], body = new THREE.Group(); body.add(bones[0]); body.scale.setScalar(scale); g.add(body); body.updateMatrixWorld(true);
  const mesh = new THREE.SkinnedMesh(geometry(src), hide({ tint })); mesh.bind(new THREE.Skeleton(bones, R.w.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))), new THREE.Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'elephant'; body.add(mesh); void torn;
  const head = B('head'), H0 = R.w[names.head], lids = [], eyes = [];
  // tusks
  [[1, 0], [-1, 1]].forEach(([s, i]) => { if (!tusks[i]) return; const t = tusk(tusks[i], s); t.position.copy(V(-0.245 * s * -1, 1.99, 2.66).sub(H0)); t.position.x = 0.245 * s; head.add(t); });
  // eyes: a wet ball with an amber iris, a lid that closes, lashes
  if (!far) { const E = j.eye, lidMat = SD('#4a3d39', { roughness: 0.8, side: THREE.DoubleSide }), lashM = new THREE.MeshStandardMaterial({ color: '#17110f', roughness: 0.7, side: THREE.DoubleSide });
    for (const s of [1, -1]) { const m = (a) => V(a[0] * (s > 0 ? -1 : 1), a[1], a[2]), n = m(E.n), o = new THREE.Group(), r = 0.036; void m; const sx = Math.sign(E.at[0]) === s ? 1 : -1, mv = (a) => V(a[0] * sx, a[1], a[2]), N = mv(E.n), A = mv(E.a); o.position.copy(mv(E.at)).sub(H0).addScaledVector(N, -0.026);
      const zAx = N.clone().normalize(), xAx = A.clone().addScaledVector(zAx, -A.dot(zAx)).normalize(), yAx = V(0, 0, 0).crossVectors(zAx, xAx); if (yAx.y < 0) { yAx.negate(); xAx.negate(); } o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, yAx, zAx)); void n;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshStandardMaterial({ color: '#4a3326', roughness: 0.08 })), ir = new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 32, 16, 0, TAU, 0, 0.92).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: irisTex(), roughness: 0.05, emissive: '#1a0d04' }));
      { const p = ir.geometry.attributes.position, uv = ir.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + (p.getX(i) / r) * 0.62, 0.5 + (p.getY(i) / r) * 0.62); } const eye = new THREE.Group(); eye.add(ball, ir); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); gl.position.set(-0.010, 0.013, r * 0.93); o.add(eye, gl);
      const lid = new THREE.Group(), sh = new THREE.Mesh(new THREE.SphereGeometry(r * 1.09, 28, 14, 0, TAU, 0, Math.PI / 2), lidMat); lid.add(sh); const lash = []; for (let i = 0; i < 26; i++) { const a = -1.15 + (2.3 * i) / 25, L = 0.036 * (0.7 + 0.5 * hash(i, 3)) * (0.6 + 0.4 * Math.cos(a)); const q = new THREE.PlaneGeometry(0.0022, L).translate(0, -L / 2, 0).rotateX(-0.95 - 0.25 * hash(i, 5)); q.translate(0, 0.001, r * 1.08); q.rotateY(a); lash.push(q); }
      const lg = new THREE.BufferGeometry(); { const P = [], I = []; lash.forEach((q) => { const o0 = P.length / 3; P.push(...q.attributes.position.array); I.push(...Array.from(q.index.array, (k) => k + o0)); }); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setIndex(I); lg.computeVertexNormals(); } lid.add(new THREE.Mesh(lg, lashM)); o.add(lid); const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 28, 14, 0, TAU, Math.PI / 2, Math.PI / 2), lidMat), lw = new THREE.Group(); lw.add(low); o.add(lw); lids.push([lid, lw]); eyes.push(eye); head.add(noRay(o)); } }
  // tail hair
  { const P = [], I = [], n = far ? 14 : 46; for (let i = 0; i < n; i++) { const a = hash(i, 1) * TAU, L = 0.34 + 0.3 * hash(i, 2), y0 = 0.16 * hash(i, 3), w = 0.0035, sx = Math.cos(a), sz = Math.sin(a), o = P.length / 3; for (let k = 0; k <= 4; k++) { const u = k / 4, y = y0 - L * u, r = 0.024 + 0.05 * u * (0.4 + hash(i, 4)); P.push(sx * r - sz * w, y, sz * r * 1.4 + sx * w, sx * r + sz * w, y, sz * r * 1.4 - sx * w); if (k) { const b = o + k * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const t = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: '#1b1513', roughness: 0.8, side: THREE.DoubleSide })); t.castShadow = true; t.position.copy(V(...j.tail[0]).sub(R.w[names.tail3])); B('tail3').add(t); }

  // ------------------------------------------------------------ posing
  const LEGS = [['HL', ['hip', 'knee', 'hock'], -1.09, 0.39, 1], ['FL', ['shoulder', 'elbow', 'wrist'], 1.05, 0.41, 1], ['HR', ['hip', 'knee', 'hock'], -1.09, 0.39, -1], ['FR', ['shoulder', 'elbow', 'wrist'], 1.05, 0.41, -1]].map(([id, js, fz, fx]) => { const i = js.map((n) => names[`${id}_${n}`]), p = i.map((k) => R.w[k]), sx = Math.sign(p[0].x); return { id, i, p, foot: V(sx * fx, 0, fz), a: p[0].distanceTo(p[1]), b: p[1].distanceTo(p[2]), off: p[2].clone().sub(V(sx * fx, 0, fz)), front: id[0] === 'F', bend: Math.sign(p[1].z - lerp(p[0].z, p[2].z, 0.5)) }; });
  const rot = (n, x = 0, y = 0, z = 0) => { B(n).rotation.set(x, y, z, 'YXZ'); }, up = new THREE.Vector3(), pw = new THREE.Quaternion(), inv = new THREE.Matrix4();
  const U = g.userData; U.bones = names; U.legs = LEGS; U.B = B; U.head = head; U.mesh = mesh; U.scale = scale;
  /** Every number is an offset from the resting stance; feet: 4 points (world of the group, HL FL HR FR) with .pitch for a folded foot. */
  U.pose = (o) => {
    const s = { ...DEF, ...o }; bones[0].position.set(R.l[0].x, R.l[0].y + s.bob, R.l[0].z + (s.shift || 0)); bones[0].rotation.set(s.pitch, 0, s.roll, 'YXZ'); rot('chest', s.chest || 0, s.chestYaw || 0, 0); rot('neck', s.neck + 0.35 * s.headPitch, 0.5 * s.headYaw, 0.3 * s.headRoll); rot('head', 0.65 * s.headPitch, 0.5 * s.headYaw, 0.7 * s.headRoll); rot('jaw', s.jaw);
    const tr = s.trunk || TRUNK.down; for (let k = 0; k < 13; k++) rot(`trunk${k}`, -tr[k], (Array.isArray(s.trunkYaw) ? s.trunkYaw[k] : s.trunkYaw * (k / 12) * 0.16), 0);
    for (const [sd, e] of [['L', s.earL], ['R', s.earR]]) { const sg = Math.sign(R.w[names[`ear0${sd}`]].x); const f = Math.sin(s.flap * TAU), f2 = Math.sin(s.flap * TAU - 0.9); rot(`ear0${sd}`, 0, -sg * (e + 0.0) , 0); rot(`ear1${sd}`, 0.02 * f2, -sg * (0.22 * f2 * (s.flapK ?? 0.4) + 0.25 * e), 0); rot(`ear2${sd}`, 0, -sg * 0.35 * Math.sin(s.flap * TAU - 1.7) * (s.flapK ?? 0.4), 0); void f; }
    for (let k = 0; k < 4; k++) rot(`tail${k}`, -(s.tailLift * [0.9, 0.5, 0.1, -0.2][k]) , 0, s.tail * 0.22);
    body.updateMatrixWorld(true); inv.copy(body.matrixWorld).invert();
    LEGS.forEach((L, k) => { const [i0, i1, i2] = L.i; bones[i0].position.copy(R.l[i0]); bones[i0].updateWorldMatrix(false, false); const f = s.feet ? s.feet[k] : null, P = f ? f.clone().applyMatrix4(inv) : L.foot.clone(), fp = f?.pitch || 0, w = L.off.clone().applyAxisAngle(X, fp).add(P), h = bones[i0].getWorldPosition(up.clone()).applyMatrix4(inv), d = w.clone().sub(h), over = d.length() - (L.a + L.b) * 0.996; if (over > 0) { const mv = d.clone().setLength(Math.min(over, 0.2)); h.add(mv); d.sub(mv); bones[i0].position.add(mv.applyQuaternion(body.getWorldQuaternion(_q)).applyQuaternion(bones[j.bones[i0].parent].getWorldQuaternion(pw).invert())); } const D = Math.min(d.length(), (L.a + L.b) * 0.9995), u = d.clone().normalize(), c = (L.a * L.a + D * D - L.b * L.b) / (2 * L.a * D), sn = Math.sqrt(Math.max(0, 1 - c * c)), pole = V(0, 0, L.bend); pole.addScaledVector(u, -pole.dot(u)).normalize();
      const kn = h.clone().addScaledVector(u, L.a * c).addScaledVector(pole, L.a * sn), an = h.clone().addScaledVector(u, D), par = bones[j.bones[i0].parent]; par.getWorldQuaternion(pw); body.getWorldQuaternion(_q); const pr = _q.clone().invert().multiply(pw);
      const q0 = new THREE.Quaternion().setFromUnitVectors(L.p[1].clone().sub(L.p[0]).normalize(), kn.clone().sub(h).normalize()), q1 = new THREE.Quaternion().setFromUnitVectors(L.p[2].clone().sub(L.p[1]).normalize(), an.clone().sub(kn).normalize()), q2 = new THREE.Quaternion().setFromAxisAngle(X, fp);
      bones[i0].quaternion.copy(pr.clone().invert().multiply(q0)); bones[i1].quaternion.copy(q0.clone().invert().multiply(q1)); bones[i2].quaternion.copy(q1.clone().invert().multiply(q2)); });
    for (const [l, w] of lids) { l.rotation.x = lerp(-0.22 - 0.5 * s.wide, 0.62, s.blink); w.rotation.x = lerp(0.62 + 0.2 * s.wide, 0.62, s.blink); } for (const e of eyes) e.rotation.set(0, s.look, 0);
    g.updateMatrixWorld(true);
  };
  /** World place of a bone-fixed point given in rest coordinates (e.g. the trunk tip, the eye). */
  U.point = (bone, rest) => B(bone).localToWorld(rest.clone().sub(R.w[names[bone]])); U.eyeRest = (s) => V(Math.abs(j.eye.at[0]) * s, j.eye.at[1], j.eye.at[2]); U.tipRest = V(...j.tip.at); U.tip = () => U.point('trunk12', U.tipRest); U.eye = (s) => U.point('head', U.eyeRest(s)); U.tipDir = () => U.point('trunk12', U.tipRest.clone().add(V(...j.tip.dir))).sub(U.tip()).normalize();
  U.pose({}); return g;
}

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
