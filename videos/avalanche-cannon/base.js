// Shared helpers, the map and the film's clock for "Why Ski Towns Fired Cannons at Mountains". Units are metres.
// x = east, z = south, y = up; the town yard is flat at y = 0. The camera mostly looks north (-z) at two slopes with a rock ridge between them.
// West (x < 0): the gun, HER road and slope. East (x > 0): the plows, HIS road and slope. South (z > 8): the lodge and the town.
// Everything that moves is a pure function of film time T (seconds from frame 0). No Math.random(), no clocks.
import * as THREE from 'three';
import { fbm, merge, ridged } from 'cutout';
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
export const GUN = [-9, 0], ROADZ = -12, FOOT = -15.2;
export const PLOWS = [[7.2, -6.8], [11.2, -6.8], [15.2, -6.8]], GARAGE = [20.5, -5], LODGE = { x0: -4.5, x1: 4.5, z0: 8, z1: 13, h: 2.75 };
export const CUT = { x0: -25.5, x1: -12.6, z: -9, d: 3.2 };                   // the snow bank with a cut face (beat 5)
export const TREE1 = [-17.4, 2.7], TREE2 = [-16.5, -1.6];
/** Height of the ground (rock and old hard snow) at x, z. */
export function hillH(x, z) {
  const s = Math.max(0, FOOT - z); if (s <= 0) return 0; const k = lerp(0.72, 0.8, sm(-2, 3, x)), ri = Math.exp(-(((x - 0.6) / 2.7) ** 2)) * sm(1.5, 15, s), ro = Math.exp(-(((Math.abs(x - 0.6) - 27) / 5) ** 2)) * sm(1.5, 18, s);
  let h = k * (s - 4 * (1 - Math.exp(-s / 4))); h += ri * (6.5 + 5 * (ridged(x * 0.16, z * 0.12, 21, 3) - 0.4)) + ro * (8 + 6 * (ridged(x * 0.13, z * 0.11, 23, 3) - 0.4)); h += 0.9 * (fbm(x * 0.09 + 5, z * 0.09, 25, 3) - 0.5) * sm(2, 10, s);
  const p = sm(44, 74, s); if (p > 0) h += p * (8 + 34 * ridged(x * 0.021 + 3.3, z * 0.018, 27, 4) - 14 * (Math.abs(x) / 60)); return h - 0.9 * Math.max(0, s - 74); }
/** The two avalanches. x0..x1: the slab; crown: where it breaks; hit: when; go: when it runs; front(T): the leading edge; rest: where it stops. */
export const SLIDE = {
  her: { x0: -20.5, x1: -2.4, z0: -52, crown: -45.5, crack: W(146) - 0.02, plates: W(150) - 0.04, go: W(151) - 0.06, reset: END + 0.38, depth: 1.75, tail: -27,
    front: track([[W(151) - 0.06, -42], [W(152), -26.5], [W(154), -16.4], [W(155), -14.75]]), rest: -14.75, lag: () => 0 },
  his: { x0: 4.4, x1: 21, z0: -52, crown: -46, crack: W(164) + 0.02, plates: W(165) - 0.04, go: W(166) - 0.02, reset: 1e9, depth: 2.95, tail: -24, near: (z) => 1 - 0.36 * sm(-5, -2.8, z),
    front: track([[W(166) - 0.02, -42], [W(171) + 0.1, -20], [W(174) + 0.05, -10.2], [W(176) - 0.05, -7.6], [W(177), -3.4], [W(178) + 0.1, -1.45]]), rest: -1.45, lag: (x) => 0.055 * (x - 7) },
};
export const FIRE = [W(13) - 0.02, W(127) - 0.02, W(141) - 0.02];
export const HITS = [{ t: W(18), at: [-10, -41] }, { t: W(128) - 0.03, at: [-9.7, -27.5] }, { t: W(145), at: [-11, -44.5] }].map((h) => ({ t: h.t, at: [h.at[0], hillH(...h.at) + 0.95, h.at[1]] }));
