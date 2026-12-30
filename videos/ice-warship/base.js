// Shared helpers, the map and the film's clock for "Why Britain Wanted a Warship Made of Ice". Units are metres.
// x = east, z = south, y = up; the camp meadow is flat at y = 0, the lake lies north of z = 0 (water at y = -0.45). The map and the camera are in map.js.
// Everything that moves is a pure function of film time T (seconds from frame 0). No Math.random(), no clocks.
import * as THREE from 'three';
import { merge } from 'cutout';

export * from './time.js';
import { clamp01, hash, lerp, sm } from './time.js';
export const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rgb = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
export const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
export const rod = (p, q, r = 0.03, seg = 8) => { const A = V(...p), B = V(...q), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
export const mapped = (tex, rep, o = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, ...o }); };
/** Things the framing audit must not treat as covering a face (spray, drops, glass, soft sprites). */
export const noRay = (m) => { m.traverse ? m.traverse((o) => { o.raycast = () => {}; }) : (m.raycast = () => {}); return m; };
/** Collect geometry per material, then build one mesh per material (few draw calls). */
export class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); const q = n.attributes.normal; for (let i = 0; i < q.count; i++) { const l = Math.hypot(q.getX(i), q.getY(i), q.getZ(i)); if (!(l > 0.5)) q.setXYZ(i, 0, 1, 0); } return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}

void clamp01; void hash; void lerp; void sm;
/** Cheap smooth noise for props. */
export const fbm2 = (x, y) => { const n = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), s), lerp(hash(i, j + 1), hash(i + 1, j + 1), s), t); }; return 0.6 * n(x, y) + 0.4 * n(x * 2.3 + 5, y * 2.3 + 3); };
