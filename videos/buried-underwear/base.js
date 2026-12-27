// Shared helpers for "Why Farmers Bury Their Underwear". Units are metres; the map is in map.js, the clock in time.js. Nothing random, everything a pure function of film time.
import * as THREE from 'three';
import { fbm, merge } from 'cutout';
export * from './time.js';
import { clamp01, hash, lerp, sm } from './time.js';
export const UP = new THREE.Vector3(0, 1, 0);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rgb = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
export const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
export const ball = (r, x = 0, y = 0, z = 0, s = [1, 1, 1], seg = 16) => new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))).scale(...s).translate(x, y, z);
export const rod = (p, q, r = 0.03, seg = 8, r2 = r) => { const A = V(...p), B = V(...q), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
export const mapped = (tex, rep, o = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, ...o }); };
/** Things the framing audit must not treat as covering a face. */
export const noRay = (m) => { m.traverse ? m.traverse((o) => { o.raycast = () => {}; }) : (m.raycast = () => {}); return m; };
/** Collect geometry per material, then build one mesh per material (few draw calls). */
export class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}
/** Worley noise, tileable over n cells: [distance to the nearest point, to the second nearest]. */
export function cells(u, v, n, seed = 1) { const x = u * n, y = v * n, X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = X + i, cy = Y + j, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n, px = cx + 0.15 + 0.7 * hash(wx + seed * 17, wy + seed * 5), py = cy + 0.15 + 0.7 * hash(wx + seed * 31, wy + seed * 11), d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b]; }
const mxI = new THREE.Matrix4(), qI = new THREE.Quaternion(), eI = new THREE.Euler();
/** Instances from a list of { x, y, z, s | [sx, sy, sz], r: [rx, ry, rz], c } */
export function scatter(geo, mat, list, { cast = false, recv = true } = {}) { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), c = new THREE.Color(); list.forEach((o, i) => { const s = Array.isArray(o.s) ? o.s : [o.s ?? 1, o.s ?? 1, o.s ?? 1]; qI.setFromEuler(eI.set(...(o.r || [0, 0, 0]))); mxI.compose(V(o.x, o.y ?? 0, o.z), qI, V(...s)); m.setMatrixAt(i, mxI); if (o.c) m.setColorAt(i, c.set(o.c)); }); m.count = list.length; m.castShadow = cast; m.receiveShadow = recv; m.frustumCulled = false; m.userData.openings = m.userData.keep = true; return noRay(m); }
export const wob = (x, s = 1) => fbm(x * 0.7 + s * 3.1, s * 1.7 + 0.3, 77, 3) - 0.5;
void clamp01; void lerp; void sm;
