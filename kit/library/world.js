// Shared world library: reusable outdoor pieces so no Short rewrites them. Day / dawn / night sky with clouds, rolling grass land
// (with optional river and dirt lane), hedgerows and trees, grass tufts, and park furniture (path, bench, lamp post) plus a
// ready-made park. Moved here unchanged from videos/ghost-army/props.js (that file is left as it was so locked beats keep their hash).
// Units are metres; the camera usually looks toward -z. See LIBRARY.md for the catalogue.
import * as THREE from 'three';
import { addDaylight, fitSun } from '../sets.js';
import { glow } from '../core.js';
import { makeSky } from '../sky.js';
import { cloudSprites, colorTex, fbm, grassTufts, leafAtlas, foliageMat, barkMat, normalTex, plant, realTree } from '../nature.js';
import { paintedTexture, rng, woodTexture } from '../textures.js';

const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const vcol = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const grassTex = () => colorTex('ga-grass', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 31, 4), m = fbm(u * 40, v * 40, 41, 2), blade = hash(x, Math.floor(y / 3)) > 0.6 ? 1 : 0; let c = lerp3(rgb('#4a7a2a'), rgb('#8ab848'), n); c = lerp3(c, rgb('#335a1e'), 0.35 * blade * m); if (hash(Math.floor(x / 4), Math.floor(y / 4)) > 0.997) c = rgb(hash(x, y) > 0.5 ? '#fff6c8' : '#ffd84a'); return c; });
const dirtTex = () => colorTex('ga-dirt', 256, 256, (u, v, x, y) => { const n = fbm(u * 10, v * 10, 51, 4); const c = lerp3(rgb('#7a6248'), rgb('#a8906c'), n); return hash(x, y) > 0.97 ? lerp3(c, [200, 190, 170], 0.5) : c; });
const waterN = () => normalTex('ga-water-n', 256, (u, v) => 0.55 * fbm(u * 8, v * 8, 61, 4) + 0.45 * (0.5 + 0.5 * Math.sin((v * 6 + fbm(u * 4, v * 4, 62, 2) * 1.5) * TAU)), 4);

export function sky(w, kind = 'day', { fog } = {}) {
  const s = w.scene;
  if (kind === 'night') {
    s.add(makeSky({ zenith: '#04081e', horizon: '#1c2a5a', stars: true })); s.fog = new THREE.FogExp2('#101a3a', fog ?? 0.018);
    const { sun } = addDaylight(s, { dir: [0.4, 0.55, -0.6], sun: 1.8, hemi: 2.1, color: '#a8c0ff', sky: '#3a5ee0', ground: '#14123a' }); w.sun = sun; w.grade = 'night';
    const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#f4f0e0').multiplyScalar(1.8), fog: false }), 1)); moon.position.set(-60, 70, -240); s.add(moon);
    s.add(cloudSprites(Array.from({ length: 10 }, (_, i) => ({ pos: [(hash(i, 1) - 0.5) * 900, 60 + hash(i, 2) * 70, -260 - hash(i, 3) * 300], size: 90 + hash(i, 4) * 120, v: i % 3 })), { tint: '#3a4a7a', opacity: 0.7 }));
  } else if (kind === 'dawn') {
    s.add(makeSky({ zenith: '#3a4ab8', horizon: '#ffb48a' })); s.fog = new THREE.FogExp2('#f0b8a0', fog ?? 0.006);
    const { sun } = addDaylight(s, { dir: [-0.5, 0.25, -0.8], sun: 2.6, hemi: 1.8, color: '#ffc08a', sky: '#c8b0ff', ground: '#8a6a5a' }); w.sun = sun; w.grade = 'exterior';
    s.add(cloudSprites(Array.from({ length: 18 }, (_, i) => ({ pos: [(hash(i, 5) - 0.5) * 1000, 40 + hash(i, 6) * 80, -250 - hash(i, 7) * 300], size: 90 + hash(i, 8) * 160, v: i % 3 })), { warm: true, tint: '#ffd8c8', opacity: 0.9 }));
  } else {
    s.add(makeSky({ zenith: '#2c6fe0', horizon: '#d6ebf8' })); s.fog = new THREE.FogExp2('#cfe2f0', fog ?? 0.005);
    const { sun } = addDaylight(s, { dir: [-0.45, 0.78, 0.4] }); w.sun = sun; w.grade = 'exterior';
    s.add(cloudSprites(Array.from({ length: 22 }, (_, i) => ({ pos: [(hash(i, 9) - 0.5) * 1100, 80 + hash(i, 10) * 90, -250 - hash(i, 11) * 350], size: 90 + hash(i, 12) * 150, v: i % 3 }))));
  }
  return w.sun;
}

export function land(w, { river, lane, size = 400, seed = 1 } = {}) {
  const s = w.scene;
  const gy = (x, z) => {
    let y = 0.5 * (fbm(x / 40 + 9, z / 40 + 9, 101 + seed, 3) - 0.5) + Math.max(0, -z - 60) * 0.04;
    if (river) { const d = Math.abs(z - river.z) - river.width / 2; y = Math.min(y, d < 0 ? -1.4 : -1.4 + Math.min(1.6, d * 0.5)); }
    if (lane) { const d = Math.abs(z - lane.z); if (d < lane.width / 2 + 1) y = y * smooth(lane.width / 2 - 0.2, lane.width / 2 + 1, d) - 0.02; }
    return y;
  };
  const g = new THREE.PlaneGeometry(size, size, 220, 220).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const gt = grassTex().clone(); gt.needsUpdate = true; gt.repeat.set(size / 5, size / 5);
  vcol(g, (c, x, y, z) => { c.setRGB(1, 1, 1); if (river) c.lerp(new THREE.Color('#8a7050'), smooth(-0.3, -1.0, y)); });
  s.add(M(g, SD('#ffffff', { map: gt, vertexColors: true, roughness: 0.95 }), false, true));
  if (lane) { const dt = dirtTex().clone(); dt.needsUpdate = true; dt.repeat.set(size / 4, 1); s.add(M(new THREE.PlaneGeometry(size, lane.width).rotateX(-Math.PI / 2).translate(0, 0.01, lane.z), SD('#ffffff', { map: dt, roughness: 0.95 }), false, true)); }
  if (river) {
    const wn = waterN().clone(); wn.needsUpdate = true; wn.repeat.set(size / 6, river.width / 6);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(size, river.width + 6).rotateX(-Math.PI / 2).translate(0, -0.35, river.z), new THREE.MeshStandardMaterial({ color: w.grade === 'night' ? '#0e1e3a' : '#3a6a7a', roughness: 0.18, metalness: 0.2, normalMap: wn, normalScale: new THREE.Vector2(0.45, 0.45), emissive: w.grade === 'night' ? '#050a1a' : '#0a1a1e' }));
    water.receiveShadow = true; s.add(water); w.onUpdate((t) => { wn.offset.set(t * 0.03, t * 0.01); });
  }
  return gy;
}

export function hedges(w, rows, { gy = () => 0, seed = 3 } = {}) {
  const s = w.scene, R = rng(seed), bush = realTree(seed + 2, { H: 2.2, crown: 1.5, density: 0.7 }), tree = realTree(seed + 9, { H: 8, crown: 4 }), fm = foliageMat(leafAtlas('summer')), bm = barkMat();
  const bl = [], tl = [];
  for (const r of rows) for (let x = r.x0; x < r.x1; x += 1.6 + R() * 0.8) { bl.push({ x, z: r.z + (R() - 0.5) * 0.8, s: 0.8 + R() * 0.5, y: gy(x, r.z) - 0.1 }); if (R() < (r.trees ?? 0.12)) tl.push({ x, z: r.z + (R() - 0.5), s: 0.8 + R() * 0.5, y: gy(x, r.z) - 0.2 }); }
  s.add(plant(bush.trunk, bm, bl), plant(bush.foliage, fm, bl, { cast: true }), plant(tree.trunk, bm, tl, { cast: true }), plant(tree.foliage, fm, tl, { cast: true }));
}

export function tufts(w, area, n, { gy = () => 0, seed = 5, dry = false } = {}) {
  const R = rng(seed), list = []; for (let i = 0; i < n; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]); list.push({ x, z, y: gy(x, z) - 0.03, s: 0.6 + R() * 0.7 }); }
  const m = grassTufts(list, { dry, h: 0.5, w: 0.6 }); m.userData.dressing = true; w.scene.add(m); return m;
}

// ================================================================ park furniture
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
/** A park bench (wood slats, iron ends) facing +z at (x, z); `ry` turns it about the vertical. */
export function bench(x = 0, z = 0, ry = 0) {
  const g = new THREE.Group(), wood = std('#9a6a3a'), iron = std('#2a2a30', { metalness: 0.4 });
  for (let i = 0; i < 4; i++) g.add(M(new THREE.BoxGeometry(1.5, 0.04, 0.09).translate(0, 0.45, -0.2 + i * 0.12), wood));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.BoxGeometry(1.5, 0.05, 0.1).translate(0, 0.62 + i * 0.13, -0.3).rotateX(-0.12), wood));
  for (const sx of [-0.65, 0.65]) { g.add(M(new THREE.BoxGeometry(0.05, 0.45, 0.5).translate(sx, 0.22, 0), iron)); g.add(M(new THREE.BoxGeometry(0.05, 0.5, 0.05).translate(sx, 0.65, -0.3), iron)); }
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
/** A gravel path along x at `z` with kerbs. */
export function parkPath(w, z = 0, width = 2.6) {
  const m = M(new THREE.PlaneGeometry(200, width).rotateX(-Math.PI / 2).translate(0, 0.012, z), std('#c9b48a', { roughness: 1 }), false, true); w.scene.add(m);
  for (const s of [-1, 1]) w.scene.add(M(new THREE.BoxGeometry(200, 0.06, 0.1).translate(0, 0.03, z + s * (width / 2 + 0.05)), std('#8a8478')));
}
/** A lamp post 3.3 m tall; `on` adds a warm point light (night scenes). */
export function lampPost(x = 0, z = 0, on = false) {
  const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 8).translate(0, 1.6, 0), std('#26262c', { metalness: 0.5 })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10).translate(0, 3.3, 0), new THREE.MeshBasicMaterial({ color: on ? new THREE.Color('#ffd590').multiplyScalar(2.4) : '#f4efe0' })));
  if (on) { const pl = new THREE.PointLight('#ffb868', 9, 14, 2); pl.position.y = 3.2; g.add(pl); } g.position.set(x, 0, z); return g;
}
/**
 * A whole park: sky (`kind` 'day' | 'dawn' | 'night'), grass land, a path at `pathZ`, tree rows front and back, tufts, flowers,
 * two benches and two lamp posts (lit when `lamps`). Returns the ground-height function. Characters stand on y = 0 around (0, -1.5).
 */
export function buildPark(w, kind = 'day', { pathZ = -1.5, lamps = false } = {}) {
  sky(w, kind, { fog: kind === 'night' ? 0.012 : 0.006 });
  const gy = land(w, { size: 260, seed: 4 }); parkPath(w, pathZ);
  hedges(w, [{ x0: -60, x1: 60, z: -14, trees: 0.35 }, { x0: -60, x1: 60, z: 12, trees: 0.3 }, { x0: -50, x1: 50, z: -26, trees: 0.5 }], { gy, seed: 6 });
  tufts(w, [-25, 25, -12, 10], 700, { gy, seed: 8 });
  w.scene.add(bench(-2.2, -4.2, 0.1), bench(3.5, 1.8, Math.PI), lampPost(-4.5, -3.4, lamps), lampPost(5.5, 0.2, lamps));
  const fl = []; for (let i = 0; i < 90; i++) fl.push(new THREE.Vector3(-14 + ((i * 37) % 28), 0.12, -9 + ((i * 53) % 17)));
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshLambertMaterial({ color: '#fff' }), fl.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
  fl.forEach((p, i) => { m4.setPosition(p); dots.setMatrixAt(i, m4); dots.setColorAt(i, c.set(['#ffe14a', '#fff', '#ff7ab0', '#c86ad8'][i % 4])); }); w.scene.add(dots);
  return gy;
}
