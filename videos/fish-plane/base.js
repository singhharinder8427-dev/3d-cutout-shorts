// Shared helpers, the map and the film's clock for "Why Utah Throws Fish Out of Planes". Units are metres.
// x = east, z = south, y = up; the lens always looks roughly north (-z). A lake on a high shelf (y = 12), a slope with a zigzag trail and a waterfall, a grass airstrip below (y = 0).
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
export const H = 12, WATER = 11.7;                                   // the shelf's height; the lake's surface
/** The trail: straight legs that climb the slope at its own pitch, so a leg lies on the hillside everywhere. */
export const TRAIL = [[4.5, 0, 15], [-9, 4.1, 9.4], [5, 8.0, 5.0], [-5, 12, 0.4]];
const seg = TRAIL.slice(1).map((b, i) => { const a = TRAIL[i]; return { a, b, l: Math.hypot(b[0] - a[0], b[2] - a[2]) }; });
/** A point on the trail's first leg by its x (people and the mule climb it toward -x). East of the trailhead: the flat strip. */
export const leg1 = (x) => { const u = Math.max(0, (4.5 - x) / 13.5); return [x, 4.1 * u, 15 - 5.6 * u]; };
export const FALL = { x: 12.4, w: 3.4, z: 4.4, pool: [12.4, 8.2, 3.6] };             // waterfall: centre, width, z of its foot; the pool [x, z, r]
const noise2 = (x, z) => 0.5 * Math.sin(x * 0.9 + z * 0.4) + 0.3 * Math.sin(x * 0.37 - z * 1.1 + 2) + 0.2 * Math.sin(x * 2.1 + z * 1.7 + 4);
export const shoreZ = (x) => -9 + 0.45 * Math.sin(x * 0.5 + 1) + 0.3 * Math.sin(x * 1.3) - 0.004 * Math.max(0, Math.abs(x) - 25) ** 1.4;
/** Height of the land at (x, z). */
export function landY(x, z) {
  let h = 12 * clamp01((14.4 - z) / 13.9);
  const fx = 1 - sm(2.6, 4.6, Math.abs(x - FALL.x)); if (fx > 0) h = lerp(h, 12 * (1 - sm(3.0, 4.6, z)), fx);
  if (z > 0.6 && z < 14) h += 0.35 * noise2(x, z) * sm(0.6, 2.6, z) * sm(14, 11, z) * (1 - 0.6 * fx);
  const sd = Math.max(0, Math.abs(x + 2) - 30); if (z > -9 && z < 16) h += 0.35 * sd * sm(16, 8, z) * (1 - sm(3, -6, z) * 0.7);
  for (const s of seg) { const dx = s.b[0] - s.a[0], dz = s.b[2] - s.a[2], u = clamp01(((x - s.a[0]) * dx + (z - s.a[2]) * dz) / (s.l * s.l)), d = Math.hypot(x - s.a[0] - dx * u, z - s.a[2] - dz * u); if (d < 2.3) h = lerp(lerp(s.a[1], s.b[1], u), h, sm(1.15, 2.3, d)); }
  const shore = shoreZ(x); if (z < shore + 0.6) h = 12 - 2.2 * sm(0.6, -5, z - shore);
  { const rd = Math.abs(x - FALL.x - 0.3 * Math.sin(z)); if (rd < 2 && z < 4 && z > -12) h = Math.min(h, lerp(11.4, h, sm(1.0, 2.0, rd))); }                 // the outflow to the waterfall's lip
  { const d = Math.hypot((x - FALL.pool[0]) / 1.25, z - FALL.pool[1]); if (d < FALL.pool[2] + 1 && z > 4) h = Math.min(h, lerp(-0.7, h, sm(FALL.pool[2] - 1.2, FALL.pool[2] + 0.6, d))); }
  if (z < -52) h = Math.max(h, 9.8 + 0.42 * (-52 - z) * (0.7 + 0.5 * noise2(x * 0.12, z * 0.12)));
  return h;
}
export const MAP = {
  fisher: [-1.5, -7], fisher2: [-0.25, -7.9], driver: [2.3, -6.9], mule: [4.15, -6.7],               // the shore camp
  p0: [13.75, 19.9], pilot0: [16.12, 21.05], sign: [7.6, 16.1],                                        // plane at the tanks; end of the road
  p1: [-7.3, 19.9], office: [-13.8, 17.6], boss: [-12.45, 20.7],                                     // plane at the fish office
  dock: [-30.2, -8.6, -13.8], hangar: [22.6, 16.8],
};
