// Shared helpers, the map and the film's clock for "Why Farmers Blow-Dry Their Cherries". Units are metres.
// x = east, z = south, y = up; the ground is flat at y = 0 everywhere people go. The stone wall runs along x = 0.
// West (x < 0): HIS orchard. East (x > 0): HER orchard. South (z > 3): the yard, truck, fruit stand, her porch. Far north: the lake.
// Everything that moves is a pure function of film time T (seconds from frame 0). No Math.random(), no clocks.
import * as THREE from 'three';
import { merge } from 'cutout';
import WORDS from './words.js';

export const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const rgb = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
export const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Smooth keys: track([[T, value], ...])(T). */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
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
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}

// ---------------------------------------------------------------- the film's clock: every cue comes from the voice
export const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, END = WORDS[WORDS.length - 1].end, LEN = END + 0.9;

// ---------------------------------------------------------------- the map
export const ROWX = [2.6, 5.8, 9.0, 12.2, 15.4], TREEZ = [1, -2, -5, -8, -11, -14, -17, -20];        // rows run north-south; his are at -x, hers at +x
export const TREES = [...ROWX.flatMap((x, r) => TREEZ.map((z, k) => ({ x: -x, z, his: true, row: r, k, seed: r * 8 + k + 1 }))), ...ROWX.flatMap((x, r) => TREEZ.map((z, k) => ({ x, z, his: false, row: r, k, seed: 50 + r * 8 + k })))];
/** The neighbour's plot in the west, where a tractor blower does the same job slowly. */
export const PLOT = [-18.5, -23.7].flatMap((x, r) => [2, 5, 8].map((z, k) => ({ x, z, his: false, plot: true, row: r, k, seed: 200 + r * 8 + k })));
export const TREE = { H: 3.3, crown: 1.35, trunk: 0.95 };        // a tree's height, crown radius, clear trunk under the leaves
export const MAP = {
  wall: { x: 0, z0: -23, z1: 6.4, h: 0.95, t: 0.42 }, gate: [-4.3, -2.7],               // dry stone wall; its south end is at z1
  farmer: [-2.3, 4.7], sister: [0.85, 5.0],                      // where they stand to talk over the wall
  truck: [-6.6, 6.4], pad: [-22.5, -8], shed: [-27.6, -5.4],     // pickers' truck; the grass the helicopter drops on; the fuel shed
  stand: [0, 10.6], car: [0.6, 13.6], porch: [7.4, 7.6],         // fruit stand at the wall's end, the buyer's car on the lane, her porch
  tractor: [-21.1, 5], dogHome: [-1.4, 8.2],
};
