// Small helpers (copied from the milk packet Short, which had them from the Elevator Short): maths, merged-geometry kit, bursts, bars, textures in metres.
import * as THREE from 'three';
import { blendKeepAlpha, fbm, merge, paintedTexture, roundedBox, softSprite } from 'cutout';

export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Piecewise value of film time: [[t, v], ...] with smooth steps. */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
/** A cylinder lying along x. */
export const tubeX = (r0, r1, l, x = 0, y = 0, z = 0, seg = 18, open = false) => new THREE.CylinderGeometry(r1, r0, l, seg, 1, open).rotateZ(-Math.PI / 2).translate(x, y, z);
/** A cylinder lying along z. */
export const tubeZ = (r, l, x = 0, y = 0, z = 0, seg = 18) => new THREE.CylinderGeometry(r, r, l, seg).rotateX(Math.PI / 2).translate(x, y, z);
export class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}

const BB = new THREE.PlaneGeometry(1, 1);
/** Soft sprites that rise, spread and fade (steam, dust, mist). on(T) 0..1. */
export function steam({ at, on = () => 1, n = 26, rise = 5, spread = 1.5, size = 1.1, life = 3, color = '#e6ecf6', opacity = 0.4, wind = [0.6, -0.6], seed = 3, order = 6 }) {
  const m = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: false, side: THREE.DoubleSide })), n); m.frustumCulled = false; m.renderOrder = order; m.name = 'steam';
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V(0, 0, 1), r = new THREE.Quaternion();
  m.userData.step = (T, w) => { let any = false; q.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const ph = hash(i, seed) + T / life, u = ph - Math.floor(ph), born = T - u * life, k = on(born, i); if (k > 0.01) any = true; const a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)), kk = Math.sqrt(u), p = at(born, i), sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * (0.35 + 2.1 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * k; r.setFromAxisAngle(z, a + T * 0.2 * (hash(i, 9) - 0.5)); mx.compose(V(p[0] + Math.cos(a) * spread * rr * kk + wind[0] * u * 2, p[1] + rise * u, p[2] + Math.sin(a) * spread * rr * kk + wind[1] * u * 2), q.clone().multiply(r), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.visible = any; m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** One burst of little solids thrown from a point at t0: drops, sand, splinters. They fall, bounce once and stay (or vanish). */
export function burst({ at, t0, n = 60, v = [2, 5], up = [2, 6], size = [0.02, 0.06], color = '#dcebff', stay = false, floor = 0.02, seed = 1, g = 9.8, life = 1.6, cone = null, mat = null, geo = null, keepOff = 1.2 }) {
  const m = new THREE.InstancedMesh(geo || new THREE.IcosahedronGeometry(1, 0), mat || (() => { const k = blendKeepAlpha(SD(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.25 })); k.depthWrite = true; return k; })(), n); m.frustumCulled = false; m.castShadow = true; m.name = 'burst'; const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  m.userData.step = (T, w) => { const t = T - t0; m.visible = t >= 0 && (stay || t < life); if (!m.visible) return; const o = typeof at === 'function' ? at(t0) : at; for (let i = 0; i < n; i++) { const a = cone ? cone[0] + (hash(i, seed) - 0.5) * cone[1] : hash(i, seed) * TAU, s = lerp(v[0], v[1], hash(i, seed + 1)), vy = lerp(up[0], up[1], hash(i, seed + 2)), h0 = o[1] - floor, tl = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g, k = Math.min(t, tl), sl = Math.max(0, t - tl), d = 0.35 * hash(i, 11) + s * k + s * 0.25 * (1 - Math.exp(-sl * 5)); const y = t < tl ? o[1] + 0.35 * (hash(i, 12) - 0.3) * Math.min(1, k * 12) + vy * k - 0.5 * g * k * k : floor; const p = V(o[0] + Math.cos(a) * d, y, o[2] + Math.sin(a) * d); let sc = lerp(size[0], size[1], hash(i, seed + 3) ** 2) * (stay ? 1 : 1 - sm(life * 0.6, life, t)); if (w && w.camera.position.distanceTo(p) < keepOff) sc = 0; e.set(k * 9 * hash(i, 5), k * 7, i); q.setFromEuler(e); mx.compose(p, q, V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** A flat ring of sand that races out along the ground from a blast. */
export function sandRing({ at, t0, r = 14, life = 1.5, color = '#d8a878', n = 70, size = 1.5, seed = 4 }) {
  const m = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity: 0.62, fog: false })), n); m.frustumCulled = false; m.renderOrder = 6; m.name = 'steam'; const mx = new THREE.Matrix4();
  m.userData.step = (T, w) => { const u = (T - t0) / life; m.visible = u >= 0 && u < 1; if (!m.visible) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(i, seed) * 0.2, R = r * (1 - (1 - u) ** 3) * (0.8 + 0.3 * hash(i, seed + 1)), p = V(at[0] + Math.cos(a) * R, 0.25 + 1.1 * u * hash(i, seed + 2), at[2] + Math.sin(a) * R); let s = size * (0.5 + 1.6 * u) * (0.6 + 0.8 * hash(i, 8)) * (1 - u) ** 0.7; s *= sm(1.0, 3.5, w.camera.position.distanceTo(p)); mx.compose(p, w.camera.quaternion, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}


// ================================================================ bars and metre textures
export const noRay = (m) => { m.traverse((o) => { o.raycast = () => {}; }); return m; };
const along = (g, p, q) => { const A = V(...p), B = V(...q); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const bar = (p, q, w = 0.06, d = w) => along(new THREE.BoxGeometry(w, dist(p, q), d), p, q);
export const rod = (p, q, r = 0.03, seg = 8) => along(new THREE.CylinderGeometry(r, r, dist(p, q), seg), p, q);
/** Texture coordinates in metres, by the way each face looks: brick courses line up across every box. */
export function metres(g, s = 1) { const n = g.index ? g.toNonIndexed() : g; const p = n.attributes.position, q = n.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(q.getX(i)), ay = Math.abs(q.getY(i)), az = Math.abs(q.getZ(i)); const [a, b] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]; uv[i * 2] = a / s; uv[i * 2 + 1] = b / s; } n.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return n; }
