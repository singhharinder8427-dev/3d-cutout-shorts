// The Indian runner duck: one smooth sculpted skin (bottle body, long neck, wedge head, straight bill), wings that open, two-boned legs with webbed feet, five coats.
// Local space: nose = +x, up = +y, the ground at y = 0, metres. Army = every duck of the film as instances: put() each one every frame, then done().
// The neck bends, stretches and turns in the vertex shader (aP, aQ per duck), so a thousand of them stay cheap.
import * as THREE from 'three';
import { fbm, merge } from 'cutout';
import { clamp01, hash, lerp, M, mix3, noRay, sm, TAU, V } from './base.js';
import { cap, ell, smin, surfaceNets } from './sculpt.js';

export const TALL = 0.64, HIP = [-0.022, 0.172, 0.042], L1 = 0.088, L2 = 0.098;
const sideZ = (z) => Math.abs(z);
const bodyD = (x, y, z) => {
  const zz = z * 1.06; let d = cap(x, y, zz * 0.86, [-0.168, 0.168, 0], [-0.105, 0.206, 0], 0.012, 0.036);          // tail: flat and in line with the back
  d = smin(d, cap(x, y, zz, [-0.088, 0.216, 0], [-0.022, 0.282, 0], 0.056, 0.082), 0.05); d = smin(d, cap(x, y, zz, [-0.018, 0.29, 0], [0.026, 0.362, 0], 0.080, 0.070), 0.05);
  d = smin(d, cap(x, y, zz, [0.03, 0.372, 0], [0.05, 0.442, 0], 0.062, 0.036), 0.055); d = smin(d, cap(x, y, z, [0.05, 0.442, 0], [0.056, 0.54, 0], 0.033, 0.0235), 0.03);
  d = smin(d, ell(x, y, sideZ(z), [-0.03, 0.2, 0.046], [0.036, 0.052, 0.028]), 0.028);                               // thigh feathers
  d = smin(d, cap(x, y, z, [0.056, 0.54, 0], [0.066, 0.585, 0], 0.0235, 0.027), 0.02); d = smin(d, ell(x, y, z, [0.082, 0.603, 0], [0.043, 0.034, 0.0285]), 0.018);
  d = smin(d, ell(x, y, z, [0.108, 0.598, 0], [0.032, 0.023, 0.0205]), 0.016); return smin(d, ell(x, y, sideZ(z), [0.082, 0.59, 0.013], [0.028, 0.021, 0.019]), 0.012);      // brow and cheeks
};
const billD = (x, y, z) => { const u = clamp01((x - 0.115) / 0.08), w = 0.0155 + 0.0045 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * u)), h = lerp(0.0165, 0.0055, u ** 0.8), cy = lerp(0.597, 0.5865, u); return ell(x, y, z, [0.152, cy, 0], [0.047, h, w]); };
const lowD = (x, y, z) => ell(x, y, z, [0.147, 0.5795, 0], [0.043, 0.0052, 0.0145]);
const C = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, wob = (x, y, z, s) => fbm(x * s + 9, y * s + z * s * 1.3 + 5, 411, 3) - 0.5;
/** Five coats of the flock. Each: colour of the skin at a point (part 0 = feathers, 1 = bill). */
export const COATS = [
  { name: 'white', bill: C('#f59a2a'), leg: '#f58a22', f: (x, y, z) => mix3(C('#fffaf0'), C('#e9dcc0'), 0.55 * sm(0.3, 0.16, y) + 0.3 * sm(0.02, 0.2, wob(x, y, z, 22))) },
  { name: 'fawn', bill: C('#c9a24a'), leg: '#ee8a2a', f: (x, y, z) => { const w = wob(x, y, z, 14) * 0.03, cap0 = y > 0.596 + w * 0.5 && x < 0.125, chest = y < 0.405 + w && y > 0.262 + 0.35 * (x + 0.03) + w, cheek = y > 0.578 && y < 0.6 && x > 0.05 && x < 0.1 && Math.abs(z) > 0.018; return cap0 || chest || cheek ? mix3(C('#c78f56'), C('#a87040'), clamp01(0.5 + 2.2 * wob(x, y, z, 30))) : C('#fdf4e4'); } },
  { name: 'trout', bill: C('#8f9a4e'), leg: '#e8802a', f: (x, y, z) => { const n = clamp01(0.5 + 2.4 * wob(x, y, z, 26)), k = y > 0.555 ? mix3(C('#7a5a3a'), C('#5a3f28'), sm(0.6, 0.62, y)) : y > 0.5 && y < 0.516 ? C('#f2e6d0') : mix3(C('#b98a5c'), C('#7d5a3a'), n); return y < 0.24 ? mix3(k, C('#d8bd94'), 0.5) : k; } },
  { name: 'choc', bill: C('#5a5648'), leg: '#8a5a30', f: (x, y, z) => mix3(C('#6b4129'), C('#8a5a3a'), clamp01(0.45 + 2 * wob(x, y, z, 24))) },
  { name: 'black', bill: C('#4c4e4a'), leg: '#5a4a3a', f: (x, y, z) => mix3(mix3(C('#33363c'), C('#2f5a4c'), clamp01(0.4 + 2.2 * wob(x, y, z, 12))), C('#f6f0e6'), y > 0.335 && y < 0.4 && x > 0.03 ? 0.92 : 0) },
];
COATS.push({ name: 'grape', bill: C('#7a2f9a'), leg: '#f58a22', f: (x, y, z) => mix3(COATS[0].f(x, y, z), C('#8a48b0'), 0.9 * sm(0.085, 0.112, x + 0.02 * wob(x, y, z, 40)) * sm(0.56, 0.575, y)) }, { name: 'sauce', bill: C('#ff7a10'), leg: '#f58a22', f: (x, y, z) => mix3(COATS[0].f(x, y, z), C('#f06a0a'), 0.95 * sm(0.555, 0.575, y + 0.05 * wob(x, y, z, 34)) * sm(0.045, 0.075, x + 0.03 * wob(z, x, y, 30))) });
/** Which coat duck i wears: mostly white and fawn, as in the real flock. */
export const coatOf = (i) => { const h = hash(i, 71); return h < 0.3 ? 0 : h < 0.62 ? 1 : h < 0.82 ? 2 : h < 0.91 ? 3 : 4; };

const NET = new Map();
function net(h) { if (!NET.has(h)) NET.set(h, [surfaceNets(bodyD, [-0.2, 0.16, 0.13, 0.66, -0.105, 0.105], h), surfaceNets(billD, [0.09, 0.21, 0.56, 0.63, -0.03, 0.03], Math.min(h, 0.006)), surfaceNets(lowD, [0.09, 0.21, 0.565, 0.595, -0.024, 0.024], Math.min(h * 0.7, 0.0045))]); return NET.get(h); }
/** The skin of one coat at mesh size h. aPart: 0 feathers, 1 upper bill, 2 lower bill, 3 eye, 4 glint, 5 lid. */
export function skin(coat, h) {
  const pos = [], nor = [], col = [], part = [], idx = []; net(h).forEach((n, k) => { const o = pos.length / 3; for (let i = 0; i < n.pos.length; i += 3) { const x = n.pos[i], y = n.pos[i + 1], z = n.pos[i + 2]; pos.push(x, y, z); { const a = n.nor[i], b = n.nor[i + 1], c2 = n.nor[i + 2]; if (a * a + b * b + c2 * c2 < 0.2) nor.push(1, 0, 0); else nor.push(a, b, c2); } let c = k ? coat.bill : coat.f(x, y, z); if (k === 1) c = mix3(c, [0.03, 0.02, 0.02], Math.abs(z) > 0.006 && Math.abs(z) < 0.011 && x > 0.128 && x < 0.138 && y > 0.6 ? 0.85 : x > 0.188 ? 0.35 : 0); if (k === 2) c = mix3(c, C('#d8705a'), 0.35); col.push(...c); part.push(k); } for (const q of n.idx) idx.push(q + o); });
  const eye = (r, c, p, dx, dz, flat, seg) => { for (const s of [1, -1]) { const g = new THREE.SphereGeometry(r, seg, Math.max(5, seg - 4)).scale(1, 1, flat).toNonIndexed(), a = g.attributes, o = pos.length / 3; for (let i = 0; i < a.position.count; i++) { pos.push(a.position.getX(i) + 0.0985 + dx, a.position.getY(i) + 0.6095 + (p === 4 ? 0.0032 : 0), s * (a.position.getZ(i) + 0.0235 + dz)); nor.push(a.normal.getX(i), a.normal.getY(i), s * a.normal.getZ(i)); col.push(...c); part.push(p); if (s > 0) idx.push(o + i); else idx.push(o + i - (i % 3) + (2 - (i % 3))); } } };
  const sg = h < 0.006 ? 16 : h < 0.012 ? 9 : 6; eye(0.0098, C('#f4ead8'), 3.4, 0, -0.0012, 0.62, sg); eye(0.0082, [0.012, 0.009, 0.008], 3, 0.0006, 0.0006, 0.72, sg); if (h < 0.012) eye(0.0023, [3, 3, 3], 4, 0.0036, 0.0064, 0.5, 6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1)); g.setIndex(idx); return g;
}
/** A folded wing hanging from the shoulder: root at the origin, tip along -y, outside = +z. */
function wing(coat, fine, side = 1) {
  const nu = fine ? 14 : 5, nv = fine ? 9 : 4, g = new THREE.PlaneGeometry(1, 1, nv, nu), p = g.attributes.position, col = [], w = (v) => 0.052 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.80 * v)) ** 0.75, base = [];
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i), x = u * w(v) - 0.012 * v, y = -0.205 * v + (u > 0 ? 0.012 * u * v : 0), z = 0.014 * (1 - u * u) * Math.sin(Math.PI * Math.min(1, 0.12 + 0.82 * v)) + 0.002; p.setXYZ(i, x, y, z); base.push([u, v]); const row = v < 0.45 ? 0.94 + 0.06 * Math.cos(v * 60) : 0.88 + 0.12 * Math.cos(u * 14), c = coat.f(lerp(0.02, -0.1, v), lerp(0.36, 0.215, v), 0.07), q = coat.name === 'fawn' ? mix3(c, C('#fff6e6'), sm(0.42, 0.55, v)) : coat.name === 'trout' && v > 0.55 && v < 0.68 ? C('#4a7a86') : c; col.push(q[0] * row, q[1] * row, q[2] * row); }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv'); if (side < 0) { const n = g.attributes.normal, id = g.index.array; for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)); } for (let i = 0; i < id.length; i += 3) [id[i], id[i + 1]] = [id[i + 1], id[i]]; } return g;
}
/** A webbed foot: heel at the origin, three toes forward (+x) with the skin between them, a small toe behind. */
export function foot() {
  const T = [[-0.62, 0.066], [0, 0.076], [0.62, 0.066]].map(([a, l]) => [Math.cos(a) * l, Math.sin(a) * l]), s = [], tri = (a, b, c) => s.push(...a, ...b, ...c), y = 0.0065, H = [-0.004, 0.012, 0];
  for (let i = 0; i < 2; i++) { const a = [T[i][0], y * 0.55, T[i][1]], b = [T[i + 1][0], y * 0.55, T[i + 1][1]], m = [(a[0] + b[0]) * 0.43, y * 0.5, (a[2] + b[2]) * 0.43]; tri(H, b, m); tri(H, m, a); } const web = new THREE.BufferGeometry(); web.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); web.computeVertexNormals();
  const rod = (x, z, r) => { const l = Math.hypot(x, z), g = new THREE.CylinderGeometry(r * 0.75, r, l, 5).rotateZ(-Math.PI / 2).translate(l / 2, 0, 0).rotateZ(-Math.atan2(0.007, l)).rotateY(-Math.atan2(z, x)).translate(0, 0.011, 0); return [g, new THREE.ConeGeometry(r * 0.8, 0.012, 5).rotateZ(-Math.PI / 2).rotateY(-Math.atan2(z, x)).translate(x * 1.04, 0.003, z * 1.04)]; };
  const g = merge([web, ...T.flatMap(([x, z]) => rod(x, z, 0.0042)), ...rod(-0.018, 0.004, 0.003), new THREE.SphereGeometry(0.0075, 7, 5).translate(0, 0.012, 0)].map((q) => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); return n; })); return g;
}

// ---------------------------------------------------------------- the neck in the vertex shader. aP = [bow (rad, + = forward and down), stretch (m), head turn (rad), bill open 0..1]; aQ = [head nod (rad), lid 0..1, wet 0..1, lump: height on the neck, 0 = none]
const NECK = `attribute vec4 aP; attribute vec4 aQ; attribute float aPart; varying float vPart; varying vec3 vL; varying float vWet;
mat2 r2(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void duckNeck(inout vec3 p, inout vec3 n){
  if (aPart > 1.5 && aPart < 2.5) { vec2 j = vec2(0.118, 0.585); mat2 R = r2(aP.w * 0.62); p.xy = j + R * (p.xy - j); n.xy = R * n.xy; }
  if (aPart > 0.5 && aPart < 1.5) { vec2 j = vec2(0.118, 0.592); mat2 R = r2(-aP.w * 0.16); p.xy = j + R * (p.xy - j); n.xy = R * n.xy; }
  float h = smoothstep(0.535, 0.565, p.y) ; if (p.y > 0.5) { vec2 j = vec2(0.062, 0.575); mat2 R = r2(aQ.x * h); p.xy = j + R * (p.xy - j); n.xy = R * n.xy; float a = aP.z * smoothstep(0.44, 0.57, p.y), c = cos(a), s = sin(a); vec2 q = p.xz - vec2(0.058, 0.0); p.xz = vec2(0.058, 0.0) + vec2(c * q.x - s * q.y, s * q.x + c * q.y); n.xz = vec2(c * n.x - s * n.z, s * n.x + c * n.z); }
  float k = smoothstep(0.40, 0.57, p.y); float thin = 1.0 - 0.9 * max(0.0, aP.y) * smoothstep(0.42, 0.47, p.y) * (1.0 - h); p.x = 0.053 + (p.x - 0.053) * mix(1.0, thin, step(0.42, p.y) * (1.0 - h)); p.z *= mix(1.0, thin, step(0.42, p.y) * (1.0 - h)); p.y += aP.y * k;
  float L = max(0.02, p.y - 0.385); if (p.y > 0.385) { float a = aP.x * clamp((p.y - 0.385) / (0.19 + aP.y), 0.0, 1.0); vec2 j = vec2(0.045, 0.385); float t = clamp((p.y - 0.385) / (0.19 + aP.y), 0.0, 1.0), len = (0.19 + aP.y) * t; vec2 ctr; if (abs(aP.x) < 0.01) ctr = vec2(0.0, len); else { float R = (0.19 + aP.y) / aP.x; ctr = vec2(R * (1.0 - cos(a)), R * sin(a)); } vec2 off = vec2(p.x - j.x, p.y - 0.385 - len); mat2 B = r2(a); p.xy = j + ctr + B * off; n.xy = B * n.xy; }
}`;
/** Where the tip of the bill is, for a duck looking straight ahead: the same bends as the shader above. */
export function billTip({ x, y, z, yaw, pitch = 0, bow = 0, up = 0, nod = 0, size = 1 }, from = [0.194, 0.584]) {
  const R = (a, u, v) => [Math.cos(a) * u + Math.sin(a) * v, -Math.sin(a) * u + Math.cos(a) * v]; let q = R(nod, from[0] - 0.062, from[1] - 0.575); q = [0.062 + q[0], 0.575 + q[1] + up]; const len = 0.19 + up, c = Math.abs(bow) < 0.01 ? [0, len] : [(len / bow) * (1 - Math.cos(bow)), (len / bow) * Math.sin(bow)], o = R(bow, q[0] - 0.045, q[1] - 0.385 - len), a = 0.045 + c[0] + o[0], b = 0.385 + c[1] + o[1], X = (Math.cos(pitch) * a - Math.sin(pitch) * b) * size, Y = (Math.sin(pitch) * a + Math.cos(pitch) * b) * size;
  return [x + Math.cos(yaw) * X, y + Y, z - Math.sin(yaw) * X];
}
function duckMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (s) => { s.vertexShader = NECK + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vec3 dp = position; vL = position; vPart = aPart; vWet = aQ.z; if (aQ.w > 0.01 && aPart < 0.5) { float q = (position.y - aQ.w) / 0.022; float b = 0.013 * exp(-q * q); dp += normal * b * smoothstep(-0.01, 0.03, position.x); } duckNeck(dp, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = dp;');
    s.fragmentShader = 'varying float vPart; varying vec3 vL; varying float vWet;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float fea = 0.0; if (vPart < 0.5) { float an = atan(vL.z, vL.x + 0.02 - 0.35 * (vL.y - 0.25)) , big = smoothstep(0.43, 0.3, vL.y); float dens = mix(105.0, 44.0, big); float row = vL.y * dens, od = mod(floor(row), 2.0) * 0.5; vec2 c = vec2(fract(an * mix(3.2, 3.6, big) * 1.6 + od) - 0.5, fract(row)); float e = length(vec2(c.x * 1.25, c.y - 0.95)); fea = smoothstep(0.66, 0.98, e) * (0.35 + 0.65 * fract(sin(dot(floor(vec2(an * mix(3.2, 3.6, big) * 1.6 + od, row)), vec2(12.9, 78.2))) * 43758.5)); float vane = 0.5 + 0.5 * cos(c.x * 40.0); float fade = clamp(1.0 - 0.13 * gl_FragCoord.w * 0.0 - smoothstep(0.35, 1.1, fwidth(row) + fwidth(an * 5.0)), 0.0, 1.0); diffuseColor.rgb *= 1.0 - fade * (mix(0.035, 0.10, big) * fea + 0.012 * vane) ; diffuseColor.rgb *= 1.0 - 0.22 * vWet; }
      if (vPart > 3.2 && vPart < 3.6) diffuseColor.rgb = vec3(0.86, 0.8, 0.66);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = vPart > 2.5 ? 0.08 : vPart > 0.5 ? 0.38 : mix(0.74, 0.24, vWet);'); };
  m.customProgramCacheKey = () => 'duck' + (o.double ? 2 : 1); return m;
}
const LODH = [0.0046, 0.0092, 0.0155], WINGF = [true, false, false];
/** Every duck on screen. put(d): d = { x, y, z, yaw, pitch, roll, size, coat, bow, up, turn, open, nod, lid, wet, lump, wing (0 folded..1 spread), feet: [[x, y, z, tilt], ...] | null, lod }. */
export class Army {
  constructor(scene, { max = [44, 190, 1100] } = {}) {
    this.g = new THREE.Group(); scene.add(this.g); this.mats = duckMat(); const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }); this.max = max; this.n = {}; this.list = []; const ft = foot();
    this.skin = COATS.map((c) => LODH.map((h, l) => { const g = skin(c, h), n = max[l], m = this.inst(g, this.mats, n); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); return m; }));
    this.wings = COATS.map((c) => [1, -1].map((sd) => [this.inst(wing(c, true, sd), wm, max[0]), this.inst(wing(c, false, sd), wm, max[1] + max[2])]));
    this.legs = COATS.map((c) => { const lm = new THREE.MeshStandardMaterial({ color: c.leg, roughness: 0.5, side: THREE.DoubleSide }); return { seg: this.inst(new THREE.CylinderGeometry(0.0052, 0.0062, 1, 6), lm, 1300 * 4), foot: this.inst(ft, lm, 1300 * 2) }; });
    this.ring = this.inst(new THREE.CylinderGeometry(0.0088, 0.0088, 0.012, 9), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), 1300); this.ring.setColorAt(0, new THREE.Color('#fff')); this.c = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), V(0, 0, 0), V(1, 1, 1), new THREE.Matrix4(), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  }
  inst(g, m, n) { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.userData.openings = q.userData.keep = true; q.count = 0; q.boundingSphere = new THREE.Sphere(V(0, 0, 0), 500); this.g.add(noRay(q)); return q; }
  begin() { this.list.length = 0; this.g.traverse((o) => { if (o.isInstancedMesh) o.count = 0; }); }
  put(d) {
    const [mx, q, e, p, s, m2, h, f, k, dir] = this.c, c = d.coat, l = Math.max(0, Math.min(2, d.lod ?? 0)); let m = this.skin[c][l]; if (m.count >= this.max[l]) return; const i = m.count++, z = d.size ?? 1;
    q.setFromEuler(e.set(d.roll || 0, d.yaw, d.pitch || 0, 'YXZ')); mx.compose(p.set(d.x, d.y, d.z), q, s.set(z, z, z)); m.setMatrixAt(i, mx); m.geometry.attributes.aP.setXYZW(i, d.bow || 0, d.up || 0, d.turn || 0, d.open || 0); m.geometry.attributes.aQ.setXYZW(i, d.nod || 0, d.lid || 0, d.wet || 0, d.lump || 0);
    const w = d.wing || 0; for (const sd of [1, -1]) { const wg = this.wings[c][sd > 0 ? 0 : 1][l ? 1 : 0], j = wg.count++; m2.makeRotationFromEuler(e.set(-sd * (0.1 + 1.75 * w), sd * 0.0, -0.66 * (1 - 0.75 * w), 'XYZ')); m2.setPosition(0.022, 0.372, sd * lerp(0.058, 0.05, w)); m2.premultiply(mx); wg.setMatrixAt(j, m2); }
    if (d.feet) { const L = this.legs[c]; [1, -1].forEach((sd, a) => { const t = d.feet[a]; h.set(HIP[0], HIP[1], sd * HIP[2]).applyMatrix4(mx); f.set(t[0], t[1] + 0.012 * z, t[2]); dir.subVectors(f, h); let D = dir.length(); const A = L1 * z, B = L2 * z; if (D > (A + B) * 0.998) { D = (A + B) * 0.998; } dir.normalize(); const u = (A * A - B * B + D * D) / (2 * D), o = Math.sqrt(Math.max(0, A * A - u * u)); k.set(-Math.cos(d.yaw), 0, Math.sin(d.yaw)); k.addScaledVector(dir, -k.dot(dir)); if (k.lengthSq() < 1e-6) k.set(0, 0, 1); k.normalize().multiplyScalar(o).addScaledVector(dir, u).add(h); this.span(L.seg, h, k, z * 1.25); this.span(L.seg, k, f, z);
        const j = L.foot.count++; q.setFromEuler(e.set(0, t[4] ?? d.yaw, -(t[3] || 0), 'YXZ')); mx2.compose(p.set(t[0], t[1], t[2]), q, s.set(z * 1.12, z, z * 1.12)); L.foot.setMatrixAt(j, mx2); if (a === 0 && l < 2) { const r = this.ring.count++; p.lerpVectors(k, f, 0.45); q.setFromUnitVectors(UPV, dir.subVectors(k, f).normalize()); mx2.compose(p, q, s.set(z, z, z)); this.ring.setMatrixAt(r, mx2); this.ring.setColorAt(r, RINGS[(d.id || 0) % RINGS.length]); } }); }
  }
  span(m, a, b, w) { const [, q, , p, s, , , , , d] = this.c, D = SP.subVectors(b, a), l = Math.max(1e-4, D.length()); void d; q.setFromUnitVectors(UPV, D.divideScalar(l)); mx2.compose(p.addVectors(a, b).multiplyScalar(0.5), q, s.set(w, l, w)); m.setMatrixAt(m.count++, mx2); }
  done() { this.g.traverse((o) => { if (!o.isInstancedMesh) return; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; const a = o.geometry.attributes; if (a.aP) a.aP.needsUpdate = a.aQ.needsUpdate = true; o.visible = o.count > 0; }); }
}
const UPV = V(0, 1, 0), SP = V(0, 0, 0), mx2 = new THREE.Matrix4(), RINGS = ['#e8443a', '#3a7ae0', '#f4c22a', '#3fae5a', '#ffffff', '#d85ab0'].map((h) => new THREE.Color(h));
void M; void TAU; void clamp01;
