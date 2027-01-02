// The slide: one sheet of wet clay whose edge, thickness and hump are pure functions of film time. Its picture flows with it; frost whitens it round the pipes.
import * as THREE from 'three';
import { fbm } from 'cutout';
import { clamp01, E, hash, LEN, lerp, sm, track, V, W } from './base.js';
import { clayMaterial, lines } from './land.js';
import { ARC, arcZ, AT, EV, WALL } from './map.js';
import { ringAt, snow, thaw } from './season.js';
import { landY, scar } from './site.js';
const REST = -7.3, bell = (x, a, b, s = 2.1) => sm(a - s, a + s * 0.3, x) * sm(b + s, b - s * 0.3, x);
/** Edge of the slide in the middle (behind her, the lunch), and in the west (the stake, the rim of the pit). */
const mid = track([[EV.slide - 0.12, REST], [W(29), -4.1], [EV.gulp - 0.15, -1.9], [EV.gulp + 0.5, -1.25], [19, -1.2], [19.1, REST]]);
const west = track([[14, REST], [14.1, -1.55], [W(74), -1.5], [W(77), -1.18], [W(81), -0.58], [W(83), -0.12], [E(84), 0.16], [W(86), 0.28], [33, 0.3], [33.1, -6.9]]);
const snap = track([[EV.snap - 0.03, 0], [EV.snap + 0.35, 0.34], [EV.snap + 0.95, 0.82], [EV.snap + 1.7, 1]]);
const near = track([[W(218) - 0.1, 0], [EV.slide2, 0.18], [EV.bump, 1]]);
export const snapAt = snap;
export const frontAt = (x, T) => { const n = 0.34 * Math.sin(x * 1.7 + 0.6) + 0.2 * Math.sin(x * 3.9 + 2), fz = arcZ(x) + 0.66;
  if (T > EV.snap - 0.03) { const s = T < 41 ? snap(T) * Math.exp(-(((x - 0.3) / 5.2) ** 4)) : 1, a = lerp(WALL.z - 0.1, fz + 0.5 * n * (1 - sm(43, 46, T)) * 0.5, s); return T > W(217) && x < 4.9 ? lerp(a, 1.66 - (1 - near(T)) * 0.0 + n * 0.25 * (1 - near(T)), near(T) * sm(4.9, 3.9, x)) : a; }
  if (T > AT.things) { const wall = WALL.z - 0.1; return x > WALL.x0 - 0.1 ? wall : lerp(wall, Math.max(wall, west(T) + n), sm(WALL.x0 - 0.1, WALL.x0 - 1.1, x)); }
  const a = lerp(REST, mid(T) + n * 0.8, bell(x, -2.6, 3.0)), rim = T > 14 ? Math.exp(-(((x + 3.9) / 1.7) ** 4)) : 0, b0 = lerp(REST, west(T) + n * 0.5, bell(x, -15.5, -2.6)), b = lerp(b0, 1.68 + 0.06 * Math.sin(x * 3.1), rim); return Math.max(a, b); };
const thick = track([[EV.slide, 1.0], [14, 1.05], [14.1, 1.0], [AT.things, 1.1], [AT.things + 0.01, 2.35], [EV.snap, 2.45], [EV.snap + 0.8, 1.55], [41, 1.5], [W(138), 1.5], [W(143), 1.62], [W(217), 1.55], [EV.bump, 2.3], [70, 2.5]]);
/** How far the clay has travelled, metres (moves the picture on it and everything that rides on it). */
export const flowAt = track([[EV.slide - 0.2, 0], [EV.gulp, 5.2], [EV.gulp + 0.6, 5.9], [20, 6], [W(71), 6.3], [W(86), 9.6], [EV.snap - 0.05, 10.0], [EV.snap + 0.9, 13.2], [41, 13.6], [W(138) - 0.1, 13.7], [W(143), 14.5], [W(217), 14.6], [EV.bump, 18.0], [EV.bump + 0.7, 18.2], [LEN, 18.2]]);
/** The hill leaning on the frozen wall; the wave that runs back after the bump. */
const lean = track([[W(138) - 0.1, 0], [W(141), 0.8], [W(143), 1], [EV.stop, 1], [W(212), 0.95], [W(218), 0.5]]);
const wave = (z, T) => { const d = T - EV.bump; if (d < 0 || d > 1.6) return 0; const c = 1.2 - d * 7; return 0.42 * Math.exp(-(((z - c) / 0.9) ** 2)) * (1 - d / 1.6); };
/** The edge at x and how obliquely it runs there: [z, factor that turns a distance along z into one across the edge]. */
export const edgeAt = (x, T) => { const s = (frontAt(x + 0.3, T) - frontAt(x - 0.3, T)) / 0.6; return [frontAt(x, T), 1 / Math.sqrt(1 + s * s)]; };
export const clayY = (x, z, T, ed = edgeAt(x, T), pre = null) => { const m = pre ? pre.m : scar(x, Math.min(z, -7)), f = ed[0], d = (f - z) * ed[1]; if (d < 0 || m < 0.02) return -1; let th = thick(T); if (T > AT.things && T < EV.snap && x < WALL.x0) th = 1.1; const q = Math.min(1, d / (0.62 * th + 0.25)), lobe = th * Math.sqrt(1 - (1 - q) ** 2) + 0.14 * d, nx = pre ? pre.n : fbm(x * 0.55 + 4, (z - flowAt(T)) * 0.5 + 40, 701, 3) - 0.5; let y = lobe + 0.5 * nx * q; const lz = z - arcZ(x); y += 1.55 * lean(T) * Math.exp(-(((lz + 2.3) / 1.5) ** 2)) * sm(-0.35, -1.3, lz) * (0.75 + 0.5 * Math.exp(-(((x - 0.5) / 4) ** 2))) + wave(z, T) * (x < 5 ? 1 : 0);
  const h = z < -6.2 ? (pre ? pre.h : landY(x, Math.min(z, -6.8))) + 0.42 + 0.9 * nx : -9, k = sm(-6.2, -8.6, z), u = Math.max(y, h); return lerp(y, Math.max(u, h), k) * m - 0.9 * (1 - m); };
export function clay(w, api) {
  const X = lines(-20, 11.5, [[-9.5, 7.5, 0.25, 0.09]]), Z = lines(-52, 1.75, [[-7.5, 1.75, 0.17, 0.085]]), nx = X.length, nz = Z.length, p = new Float32Array(nx * nz * 3), n = new Float32Array(nx * nz * 3), fz = new Float32Array(nx * nz * 2), id = []; for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) { const a = (j - 1) * nx + i - 1; id.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('fz', new THREE.BufferAttribute(fz, 2)); g.setIndex(id); const mat = clayMaterial(), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'the clay'; m.userData.openings = true; m.userData.terrain = true; w.scene.add(m); api.clay = m; g.boundingSphere = new THREE.Sphere(V(-4, 5, -20), 60);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3; p[k] = X[i]; p[k + 2] = Z[j]; } let last = null;
  // what does not change is looked up: the scar, the hill under it, and the lumps of the clay along each line that runs downhill
  const ME = new Float32Array(nx * nz), HI = new Float32Array(nx * nz), S0 = -72, DS = 0.12, NS = Math.ceil((2 - S0) / DS) + 2, NO = new Float32Array(nx * NS), pre = { m: 0, n: 0, h: 0 }; for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) { ME[j * nx + i] = scar(X[i], Math.min(Z[j], -7)); HI[j * nx + i] = landY(X[i], Math.min(Z[j], -6.8)); } for (let q = 0; q < NS; q++) NO[i * NS + q] = fbm(X[i] * 0.55 + 4, (S0 + q * DS) * 0.5 + 40, 701, 3) - 0.5; }
  api.steps.push((T) => { mat.userData.u.snow.value = snow(T); if (last === T) return; last = T; const fl = flowAt(T);
    for (let i = 0; i < nx; i++) { const r = ringAt(X[i], T), az = arcZ(X[i]), band = sm(44.5, 46, T) * (1 - thaw(T)), ed = edgeAt(X[i], T); for (let j = 0; j < nz; j++) { const k = j * nx + i, z = Z[j], sq = (z - fl - S0) / DS, qi = Math.max(0, Math.min(NS - 2, Math.floor(sq))); pre.m = ME[k]; pre.h = HI[k]; pre.n = lerp(NO[i * NS + qi], NO[i * NS + qi + 1], sq - qi); p[k * 3 + 1] = clayY(X[i], z, T, ed, pre); const d = Math.abs(z - az), f = r > 0.02 ? sm(r + 0.22, r - 0.3, d) : 0; fz[k * 2] = Math.max(f, band * sm(az - 1.15, az - 0.75, z) * sm(az + 1.5, az + 1.1, z)); fz[k * 2 + 1] = fl; } }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, a = Math.max(0, i - 1), b = Math.min(nx - 1, i + 1), c = Math.max(0, j - 1), e = Math.min(nz - 1, j + 1), dx = (p[(j * nx + b) * 3 + 1] - p[(j * nx + a) * 3 + 1]) / (X[b] - X[a]), dz = (p[(e * nx + i) * 3 + 1] - p[(c * nx + i) * 3 + 1]) / (Z[e] - Z[c]), l = Math.hypot(dx, 1, dz); n[k * 3] = -dx / l; n[k * 3 + 1] = 1 / l; n[k * 3 + 2] = -dz / l; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.fz.needsUpdate = true; });
  // ---- bushes, posts and stones that ride on it
  const B = []; for (let i = 0; i < 60; i++) { const x = -14 + 21 * hash(i, 711), z = -58 + 50 * hash(i, 712); if (x > -1.6 && x < 3.2 && z > -28) continue; B.push({ x, z, s: 0.45 + 0.5 * hash(i, 713), a: i }); } const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), bush = new THREE.InstancedMesh(api.sageGeo, api.sageMat, B.length); bush.name = 'bushes that ride on the clay'; bush.castShadow = true; bush.frustumCulled = false; bush.userData.openings = bush.userData.keep = true; bush.boundingSphere = new THREE.Sphere(V(0, 0, -20), 300); bush.raycast = () => {}; w.scene.add(bush);
  const posts = Array.from({ length: 7 }, (_, i) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 8).translate(0, 0.45, 0), api.postMat || new THREE.MeshStandardMaterial({ color: '#9a7a54', roughness: 0.9 })); o.castShadow = true; o.name = 'fence post'; o.userData.openings = true; o.userData.flies = 'rides on the clay'; w.scene.add(o); return [o, -6.5 + i * 2.1, -19 - 0.4 * i]; });
  api.steps.push((T) => { const fl = flowAt(T); B.forEach((b, i) => { const z = b.z + fl, y = clayY(b.x, z, T), k = b.s * sm(-6.9, -9.5, z); q.setFromEuler(new THREE.Euler(0.25 * Math.sin(i + fl * 0.9), b.a, 0.3 * Math.sin(i * 2 + fl * 0.7))); mx.compose(V(b.x, y - 0.12, z), q, V(k * 1.5, k * 1.4, k * 1.5)); bush.setMatrixAt(i, mx); }); bush.instanceMatrix.needsUpdate = true; posts.forEach(([o, x, z0], i) => { const z = z0 + fl; o.position.set(x, clayY(x, z, T) - 0.1, z); o.visible = z < -8.5; o.rotation.set(0.5 * sm(0, 5, fl) * Math.sin(i * 2.1 + 1), 0, 0.10 + 0.55 * sm(0, 6, fl) * Math.cos(i * 1.7) + 0.12 * sm(W(12), W(14), T) * (i === 3 ? 1 : 0)); }); });
  void clamp01; void ARC;
}
