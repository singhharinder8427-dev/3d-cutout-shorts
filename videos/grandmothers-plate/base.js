// Shared by every part of "Grandmother's Plate": small helpers, the word clock, the hour of the day, where things are.
import * as THREE from 'three';
import WORDS from './words.js';
export { WORDS };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, n = 16) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));
export const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const group = (s, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g); return g; };
export const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, END = 55.06;
/** Lay a thin rod between two points. */
export const span = (m, p, q) => { const d = q.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); m.scale.set(1, l, 1); return m; };

// ---- the haveli in metres (see storyboard.md): the yard is open to the sky, the gallery floor is at F2
export const F2 = 2.7, DOOR = { x: 2.4, z0: -3.95, z1: -2.85, h: 2.1, mid: -3.4 }, KDOOR = { z: 2.6, x0: -2.4, x1: -1.3, h: 2.1 }, GATE = { z: 2.6, x0: 0.45, x1: 1.95, h: 2.4 };
export const STAIR = { x0: -4.2, x1: -3.2, z0: 1.4, z1: -2.6, n: 12 }, TAKHT = { x: -0.7, z: -1.35, h: 0.4 }, ROOM = { x0: 2.4, x1: 5.8, z0: -4.8, z1: -1.2 };
/** Height of the ground under a foot: level 0 the yard, 1 upstairs; on the stairs, the step. */
export const groundY = (x, z, up) => { if (x > STAIR.x1 + 0.05 || z > STAIR.z0 || z < STAIR.z1) return up > 0.5 ? F2 : 0; return Math.min(STAIR.n, Math.ceil(((STAIR.z0 - z) / (STAIR.z0 - STAIR.z1)) * STAIR.n)) * (F2 / STAIR.n); };

// ---- the hour: 0 night, 1 morning, 2 evening; it only changes behind the shadow, the dark gap and the closing gate
export const hour = (T) => (T < 3.36 ? 0 : T < 10.42 ? 1 : T < 15.4 ? 2 : 0);
export const HOURS = [
  { grade: 'night', bg: '#0a1230', sky: ['#050a20', '#1c2f66'], sun: '#93abff', sunK: 1.25, dir: [0.42, 0.72, 0.55], hemi: ['#40549c', '#20140f'], hemiK: 0.7, fog: [9, 30], card: { level: 1.12, tint: '#e4e6fb', side: 0.35 } },
  { grade: 'exterior', bg: '#f3cf9c', sky: ['#7fb2e2', '#ffdca4'], sun: '#ffd79a', sunK: 3.6, dir: [0.2, 0.82, 0.55], hemi: ['#bcd4ff', '#8d6a48'], hemiK: 3.1, fog: [14, 60], card: { level: 1.22, tint: '#fff3e0', side: 0.45 } },
  { grade: 'interior', bg: '#e0784a', sky: ['#5a4a92', '#ff9a56'], sun: '#ff9a5a', sunK: 2.6, dir: [-0.42, 0.74, 0.52], hemi: ['#c49ac8', '#8a5236'], hemiK: 2.4, fog: [12, 50], card: { level: 1.24, tint: '#ffe6cf', side: -0.45 } },
];

/** The light glides from one hour to the next while the lens passes the dark gap and swings away from the closing gate: [from, to, hour before, hour after]. */
const GLIDE = [[10.16, 10.86, 1, 2], [15.06, 15.98, 2, 0]], C = (a, k, c) => '#' + new THREE.Color(a).lerp(new THREE.Color(c), k).getHexString();
export function hourAt(T) {
  for (const [a, z, p, q] of GLIDE) if (T > a && T < z) { const k = sm(a, z, T), A = HOURS[p], B = HOURS[q], n = (x) => lerp(A[x], B[x], k); return { glide: k, from: A.grade, to: B.grade, bg: C(A.bg, k, B.bg), sky: A.sky.map((c, i) => C(c, k, B.sky[i])), sun: C(A.sun, k, B.sun), sunK: n('sunK'), dir: A.dir.map((v, i) => lerp(v, B.dir[i], k)), hemi: A.hemi.map((c, i) => C(c, k, B.hemi[i])), hemiK: n('hemiK'), fog: A.fog.map((v, i) => lerp(v, B.fog[i], k)) }; }
  return HOURS[hour(T)];
}
