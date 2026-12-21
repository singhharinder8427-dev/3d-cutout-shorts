// "Five Worlds", the realistic pass: the same five places rebuilt with leaf-card trees, needle-branch pines, grass tufts,
// cloud sprites, ridged mountains, textured and normal-mapped ground, log walls, shingles, foam, and a wet-road reflection.
import * as THREE from 'three';
import { addDaylight } from '../../sets.js';
import { blendKeepAlpha, glow } from '../../core.js';
import { makeSky } from '../../sky.js';
import { paintedTexture, rng } from '../../textures.js';
import { roundedBox } from '../../geom.js';
import { strut } from '../../fx.js';
import { dotTex, foamTex, frondTex, makeCar, makeLantern, particles, poolOf, signTex, softTex, waterNormalTex, wrap } from './props.js';
import {
  barkMat, clamp01, cloudSprites, colorTex, fbm, foliageMat, grassTufts, hash2, leafAtlas, mergeGeos, normalTex, pineBranchTex, plant, realPine, realTree, ridged, smokePlume, smooth, taperTube, V,
} from '../../nature.js';

const TAU = Math.PI * 2;
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const vcol = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const at3 = (m, p) => { m.position.copy(p); return m; };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
/** Sky clouds spread over a band of the horizon in front of the camera. */
function cloudBand(seed, n, { x = [-600, 600], y = [70, 150], z = [-300, -650], size = [90, 220], warm = false, tint = '#ffffff', opacity = 0.95 } = {}) {
  const R = rng(seed), list = []; for (let i = 0; i < n; i++) list.push({ pos: [x[0] + R() * (x[1] - x[0]), y[0] + R() * (y[1] - y[0]), z[0] + R() * (z[1] - z[0])], size: size[0] + R() * (size[1] - size[0]), v: Math.floor(R() * 3), drift: 0.4 + R() });
  return cloudSprites(list, { warm, tint, opacity });
}

// ================================================================ ground textures
const grassColor = () => colorTex('grass-c', 512, 512, (u, v, x, y) => {
  const n = fbm(u * 8, v * 8, 31, 4), m = fbm(u * 40, v * 40, 41, 2), blade = hash2(x, Math.floor(y / 3)) > 0.6 ? 1 : 0, fl = hash2(Math.floor(x / 4), Math.floor(y / 4));
  let c = lerp3(rgb('#3f6f22'), rgb('#86b33c'), n); c = lerp3(c, rgb('#2e5a1a'), 0.35 * blade * m); c = lerp3(c, rgb('#8a7a45'), smooth(0.72, 0.85, fbm(u * 4 + 9, v * 4, 51, 3)) * 0.5);
  if (fl > 0.997) c = rgb(hash2(x, y) > 0.5 ? '#fff6c8' : '#ffd84a');
  return c;
});
function asphalt() {
  const g = colorTex('road-c', 1024, 512, (u, v, x, y) => {
    const grain = hash2(x, y), n = fbm(u * 16, v * 8, 61, 3), track = Math.exp(-(((v - 0.32) / 0.06) ** 2)) + Math.exp(-(((v - 0.68) / 0.06) ** 2));
    let c = lerp3(rgb('#4a4c52'), rgb('#6a6b6e'), n * 0.8 + grain * 0.25); c = lerp3(c, rgb('#2e2f34'), 0.45 * track);
    if (v < 0.06 || v > 0.94) c = lerp3(rgb('#7a7468'), rgb('#a8a090'), grain);
    const paint = fbm(u * 60, v * 30, 71, 2) > 0.38;
    if (paint && ((v > 0.085 && v < 0.1) || (v > 0.9 && v < 0.915) || (v > 0.493 && v < 0.507 && (u * 4) % 1 < 0.5))) c = lerp3(c, rgb('#f2f0e6'), 0.9);
    if (fbm(u * 20 + 3, v * 20, 81, 3) > 0.73) c = lerp3(c, rgb('#25262a'), 0.4);
    return c;
  });
  return g;
}
const snowColor = () => colorTex('snow-c', 512, 512, (u, v, x, y) => { const n = fbm(u * 6, v * 6, 91, 4); const c = lerp3(rgb('#c9d3f0'), rgb('#ffffff'), 0.55 + 0.45 * n); return hash2(x, y) > 0.994 ? [255, 255, 255] : c; });
const snowNormal = () => normalTex('snow-n', 256, (u, v) => 0.6 * fbm(u * 8, v * 8, 93, 4) + 0.4 * Math.sin((u * 6 + fbm(u * 4, v * 4, 94, 2) * 2) * TAU) * 0.5, 3);
const sandColor = (key, a, b) => colorTex(key, 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 101, 4); const c = lerp3(rgb(a), rgb(b), n); const g = hash2(x, y); return g > 0.985 ? lerp3(c, [255, 250, 235], 0.5) : g < 0.015 ? lerp3(c, [90, 60, 40], 0.4) : c; });
const rippleNormal = () => normalTex('ripple-n', 256, (u, v) => 0.7 * (0.5 + 0.5 * Math.sin((v * 10 + fbm(u * 4, v * 4, 105, 3) * 1.6) * TAU)) + 0.3 * fbm(u * 16, v * 16, 106, 2), 4);
const rockNormal = () => normalTex('rock-n', 256, (u, v) => 0.5 * ridged(u * 8, v * 8, 111, 4) + 0.12 * (0.5 + 0.5 * Math.sin(v * TAU * 6 + fbm(u * 8, v * 8, 112, 2) * 3)) + 0.15 * fbm(u * 32, v * 32, 113, 2), 6);
const shingleTex = () => colorTex('shingle-c', 256, 256, (u, v, x, y) => { const row = Math.floor(v * 10), off = row % 2 ? 0.5 : 0, tile = Math.floor(u * 8 + off), f = (v * 10) % 1; const base = lerp3(rgb('#3a2a24'), rgb('#6a4a3a'), hash2(tile, row)); const edge = f > 0.85 || ((u * 8 + off) % 1) < 0.05 ? 0.55 : 1; return base.map((k) => k * edge * (0.9 + 0.1 * hash2(x, y))); });
const stoneTex = () => colorTex('stone-c', 256, 256, (u, v, x, y) => { const row = Math.floor(v * 7), off = row % 2 ? 0.5 : 0, st = Math.floor(u * 4 + off), f = (v * 7) % 1, g = ((u * 4 + off) % 1); const base = lerp3(rgb('#5a5a66'), rgb('#9a96a2'), hash2(st, row)); const mortar = f < 0.08 || g < 0.04 ? 0.5 : 1; return base.map((k) => k * mortar * (0.85 + 0.15 * fbm(u * 16, v * 16, 121, 2))); });

// ================================================================ 1 · the sunny road
export function buildDrive(world, { speed = 20 } = {}) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#2c6fe0', horizon: '#d6ebf8' }));
  s.fog = new THREE.FogExp2('#cfe2f0', 0.0036);
  const { sun } = addDaylight(s, { dir: [-0.4, 0.8, 0.5], sun: 3.4 }); world.sun = sun; world.grade = 'exterior';
  s.add(cloudBand(4, 26, { y: [80, 170], z: [-260, -620] }));
  // far hills with forest texture
  const forestT = colorTex('forest-far', 256, 256, (u, v) => { const n = fbm(u * 10, v * 10, 131, 4); return lerp3(rgb('#2c5a2a'), rgb('#6a9a48'), smooth(0.35, 0.75, n)); });
  forestT.repeat.set(8, 3);
  for (const [x, z, rx, h] of [[-140, -240, 120, 46], [70, -270, 150, 60], [230, -250, 120, 40], [-280, -260, 130, 52], [0, -330, 190, 78]]) { const g = new THREE.SphereGeometry(1, 40, 12, 0, TAU, 0, Math.PI / 2).scale(rx, h, rx * 0.6); const m = M(g, L('#ffffff', { map: forestT }), false, false); m.position.set(x, -0.5, z); s.add(m); }
  const gt = grassColor().clone(); gt.needsUpdate = true; gt.repeat.set(100, 100);
  const grass = M(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), L('#ffffff', { map: gt }), false, true); grass.position.y = -0.02; s.add(grass);
  const rt = asphalt().clone(); rt.needsUpdate = true; rt.repeat.set(30, 1);
  const road = M(new THREE.PlaneGeometry(480, 9).rotateX(-Math.PI / 2), SD('#ffffff', { map: rt, roughness: 0.85 }), false, true); road.position.y = 0.01; s.add(road);
  // scrolling things: trees (leaf crowns), verge grass, flowers, fence posts
  const LEN = 170, R = rng(9), atlas = leafAtlas('summer'), fm = foliageMat(atlas), bm = barkMat();
  const trees = [0, 1, 2].map((k) => realTree(21 + k * 7, { H: 8 + k * 1.6, crown: 3.8 + k * 0.6 }));
  const list = []; for (let i = 0; i < 30; i++) list.push({ x: -LEN / 2 + (i / 30) * LEN + R() * 3, z: i % 2 ? 15 + R() * 20 : -(7.5 + R() * 18), s: 0.85 + R() * 0.45, v: i % 3, ry: R() * TAU });
  const far = []; for (let i = 0; i < 40; i++) far.push({ x: -LEN / 2 + R() * LEN, z: -(30 + R() * 45), s: 0.9 + R() * 0.6, v: i % 3, ry: R() * TAU });
  const scrolled = [];
  const addPlant = (geo, mat, items, cast) => { const m = plant(geo, mat, items, { cast }); s.add(m); scrolled.push([m, items]); return m; };
  for (let k = 0; k < 3; k++) { const near = list.filter((t) => t.v === k), fr = far.filter((t) => t.v === k); addPlant(trees[k].trunk, bm, near, true); addPlant(trees[k].foliage, fm, near, true); addPlant(trees[k].trunk, bm, fr, false); addPlant(trees[k].foliage, fm, fr, false); }
  const tufts = []; for (let i = 0; i < 900; i++) { const side = R() > 0.5 ? 1 : -1; tufts.push({ x: -LEN / 2 + R() * LEN, z: side * (4.6 + Math.pow(R(), 1.5) * 12), s: 0.7 + R() * 0.8 }); }
  const gtuft = grassTufts(tufts, { h: 0.5, w: 0.7, tint: [0.25, 0.5, 0.5] }); s.add(gtuft); scrolled.push([gtuft, tufts]);
  const fls = []; for (let i = 0; i < 260; i++) { const side = R() > 0.5 ? 1 : -1; fls.push({ x: -LEN / 2 + R() * LEN, z: side * (4.8 + R() * 10), y: 0.25 + R() * 0.25, s: 1 }); }
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), L('#ffffff', { emissive: '#222' }), fls.length); const fc = new THREE.Color();
  fls.forEach((f, i) => flowers.setColorAt(i, fc.set(['#ffe14a', '#ffffff', '#c86ad8', '#ff8a3a'][i % 4]))); flowers.frustumCulled = false; s.add(flowers); scrolled.push([flowers, fls]);
  const posts = []; for (let i = 0; i < 64; i++) posts.push({ x: -LEN / 2 + i * (LEN / 64), z: -6.2, y: 0, s: 1, ry: 0 });
  const postG = taperTube([V(0, -0.1, 0), V(0, 1.2, 0)], 0.07, 0.065, { radial: 6, tub: 2, shade: '#9a8064' });
  const pm = plant(postG, barkMat(), posts, { cast: true }); s.add(pm); scrolled.push([pm, posts]);
  for (const y of [0.55, 1.0]) s.add(M(new THREE.BoxGeometry(LEN * 3, 0.08, 0.05).translate(0, y, -6.12), SD('#a08a6a', { roughness: 0.9 }), true, true));
  const car = makeCar(); car.userData.speed = speed; s.add(car);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = V(0, 0, 0), sc = V(1, 1, 1);
  world.onUpdate((t) => {
    for (const [m, items] of scrolled) { items.forEach((it, i) => { e.set(0, it.ry ?? hash2(it.x, it.z) * TAU, 0); q.setFromEuler(e); pos.set(wrap(it.x - speed * t, 0, LEN), it.y ?? 0, it.z); sc.setScalar(it.s ?? 1); if (m === gtuft) { m.getMatrixAt(i, mx); const p0 = V(0, 0, 0), q0 = new THREE.Quaternion(), s0 = V(0, 0, 0); mx.decompose(p0, q0, s0); p0.x = pos.x; mx.compose(p0, q0, s0); } else mx.compose(pos, q, sc); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; }
    rt.offset.x = (speed * t) / (480 / 30); gt.offset.x = (speed * t) / 6;
  });
  return { sun, car, speed };
}

// ================================================================ 2 · the snowy hut at dusk
function mountains(seed, { z0 = -140, z1 = -480, amp = 110, rock = '#6a6488', lit = '#ffb38a' } = {}) {
  const g = new THREE.PlaneGeometry(1100, z0 - z1, 260, 90).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = smooth(z0, z0 - 90, z); p.setY(i, -3 + amp * k * Math.pow(ridged(x / 220 + 20, z / 220 + 20, seed, 5), 2.2) * (0.6 + 0.6 * fbm(x / 400, z / 400, seed + 9, 2))); }
  g.computeVertexNormals();
  const n = g.attributes.normal, c = new Float32Array(p.count * 3), k = new THREE.Color(), rk = new THREE.Color(rock), sn = new THREE.Color('#f4f2ff');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), slope = n.getY(i), snow = smooth(0.55, 0.8, slope) * smooth(8, 30, y) + smooth(60, 85, y) * 0.6; k.copy(rk).multiplyScalar(0.8 + 0.3 * fbm(p.getX(i) / 30, p.getZ(i) / 30, seed + 3, 2)).lerp(sn, clamp01(snow)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return M(g, L('#ffffff', { vertexColors: true }), false, false);
}
function logCabin() {
  const hut = new THREE.Group(), logs = [], W = 5.6, D = 4.4, r = 0.15, rows = 10, bark = '#7a5232';
  for (let i = 0; i < rows; i++) {
    const y = r + i * 2 * r * 0.95;
    for (const z of [-D / 2, D / 2]) logs.push(vcol(new THREE.CylinderGeometry(r, r, W + 0.5, 10).rotateZ(Math.PI / 2).translate(0, y, z), (c) => c.set(bark).multiplyScalar(0.8 + 0.35 * hash2(i, z))));
    for (const x of [-W / 2, W / 2]) logs.push(vcol(new THREE.CylinderGeometry(r, r, D + 0.5, 10).rotateX(Math.PI / 2).translate(x, y + r * 0.95, 0), (c) => c.set(bark).multiplyScalar(0.8 + 0.35 * hash2(i + 9, x))));
  }
  hut.add(M(mergeGeos(logs), barkMat({ roughness: 0.9 })));
  hut.add(M(new THREE.BoxGeometry(W - 0.1, 2 * r * 0.95 * rows, D - 0.1).translate(0, r * 0.95 * rows, 0), SD('#4a3020')));
  const top = 2 * r * 0.95 * rows + r, sh = shingleTex().clone(); sh.needsUpdate = true; sh.repeat.set(4, 2);
  const gable = new THREE.Shape(); gable.moveTo(-D / 2 - 0.1, 0); gable.lineTo(D / 2 + 0.1, 0); gable.lineTo(0, 1.6); gable.closePath();
  for (const x of [-W / 2, W / 2]) { const gm = M(new THREE.ExtrudeGeometry(gable, { depth: 0.3, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - 0.15, top, 0), SD('#6a4428')); hut.add(gm); }
  for (const sd of [-1, 1]) {
    const roof = M(new THREE.BoxGeometry(W + 1.0, 0.16, 3.0), SD('#ffffff', { map: sh, roughness: 0.85 })); roof.position.set(0, top + 0.82, sd * 1.12); roof.rotation.x = -sd * 0.62; hut.add(roof);
    const snow = M(roundedBox(W + 1.05, 0.34, 3.0, 0.15), SD('#eef2ff', { roughness: 0.9 })); snow.position.set(0, top + 1.03, sd * 1.0); snow.rotation.x = -sd * 0.62; hut.add(snow);
    const ic = []; for (let i = 0; i < 26; i++) { const x = -W / 2 - 0.4 + (i / 25) * (W + 0.8), h = 0.12 + hash2(i, sd) * 0.4; ic.push(new THREE.ConeGeometry(0.035, h, 5).rotateX(Math.PI).translate(x, top + 0.0 - h / 2 - 0.05, sd * 2.45)); }
    hut.add(M(mergeGeos(ic.map((g) => vcol(g, (c) => c.set('#dff2ff')))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.1, emissive: '#1a2a3a' }), false, false));
  }
  const st = stoneTex().clone(); st.needsUpdate = true; st.repeat.set(1, 3);
  hut.add(M(new THREE.BoxGeometry(0.75, 3.0, 0.75).translate(1.7, top + 1.4, -0.7), SD('#ffffff', { map: st, roughness: 0.95 })));
  hut.add(M(roundedBox(0.85, 0.2, 0.85, 0.06).translate(1.7, top + 2.95, -0.7), SD('#eef2ff')));
  // door, window, porch
  const door = vcol(new THREE.BoxGeometry(0.95, 1.95, 0.1).translate(-1.2, 1.0, D / 2 + 0.12), (c, x) => c.set('#5a3a22').multiplyScalar(0.85 + 0.25 * (Math.floor((x + 1.7) * 8) % 2)));
  hut.add(M(door, SD('#ffffff', { vertexColors: true, roughness: 0.8 })));
  hut.add(M(new THREE.SphereGeometry(0.04, 8, 6).translate(-0.85, 1.0, D / 2 + 0.2), SD('#d8b060', { metalness: 0.8, roughness: 0.3 })));
  const winTex = colorTex('window-warm', 128, 128, (u, v) => { const curtain = u < 0.18 || u > 0.82 ? 1 : 0; const glowk = 1 - 0.5 * Math.hypot(u - 0.5, v - 0.45); return curtain ? [200, 70, 50] : [255, 190 * glowk + 40, 110 * glowk]; });
  hut.add(M(new THREE.PlaneGeometry(1.2, 1.0).translate(1.0, 1.65, D / 2 + 0.16), glow(new THREE.MeshBasicMaterial({ map: winTex, color: new THREE.Color(1.5, 1.4, 1.3) }), 0.7), false, false));
  for (const [w, h, x, y] of [[1.36, 0.09, 1.0, 1.65], [0.09, 1.1, 1.0, 1.65], [1.4, 0.1, 1.0, 2.2], [1.4, 0.12, 1.0, 1.1]]) hut.add(M(new THREE.BoxGeometry(w, h, 0.16).translate(x, y, D / 2 + 0.18), SD('#e8e0d0')));
  hut.add(M(new THREE.BoxGeometry(1.4, 0.06, 0.3).translate(1.0, 1.1, D / 2 + 0.3), SD('#f4f6ff')));
  const wl = new THREE.PointLight('#ffb35c', 34, 14, 2); wl.position.set(1.0, 1.6, D / 2 + 1.2); hut.add(wl);
  hut.add(at3(poolOf('#ffb35c', 5, 3.5, 0.08, 0.16), V(1.0, 0.08, D / 2 + 2.2)));
  const lan = makeLantern({ light: 10 }); lan.position.set(-1.9, 2.4, D / 2 + 0.3); hut.add(lan);
  const wood = []; for (let i = 0; i < 15; i++) { const row = Math.floor(i / 5), k = i % 5; wood.push(vcol(new THREE.CylinderGeometry(0.13, 0.13, 1.1, 9).rotateX(Math.PI / 2).translate(W / 2 + 0.35 + 0, 0.14 + row * 0.25, -1.2 + k * 0.27 + (row % 2) * 0.12), (c, x, y, z) => c.set(Math.abs(z - (-1.2 + k * 0.27 + (row % 2) * 0.12)) > 0.5 ? '#d9b07a' : '#6a4a2a'))); }
  hut.add(M(mergeGeos(wood), SD('#ffffff', { vertexColors: true, roughness: 0.9 })));
  hut.add(smokePlume({ at: [1.7, top + 3.1, -0.7], n: 44, rise: 9, spread: 1.8, size: 1.5, color: '#d8ccdf', wind: [0.8, 0.1], life: 7 }));
  return hut;
}
export function buildSnow(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#2d2a7a', horizon: '#ffb0a2' }));
  s.fog = new THREE.FogExp2('#d7a8c0', 0.0052);
  const { sun } = addDaylight(s, { dir: [0.75, 0.22, 0.45], sun: 1.15, hemi: 0.9, color: '#ffae78', sky: '#8f9ff0', ground: '#c8d0f5' }); world.sun = sun; world.grade = 'dusk';
  s.add(cloudBand(8, 18, { y: [60, 120], z: [-260, -520], warm: true, tint: '#ffd6e0', opacity: 0.8 }));
  const gy = (x, z) => 0.8 * (fbm(x / 30 + 20, z / 30 + 20, 141, 3) - 0.5) + 0.2 * (fbm(x / 6, z / 6, 142, 2) - 0.5) + Math.max(0, -z - 60) * 0.05 - (Math.abs(x - 2) < 6 && z > -12 ? 0.15 : 0);
  const g = new THREE.PlaneGeometry(400, 400, 200, 200).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const sc = snowColor().clone(), sn = snowNormal().clone(); sc.needsUpdate = sn.needsUpdate = true; sc.repeat.set(60, 60); sn.repeat.set(80, 80);
  s.add(M(g, SD('#c4cbe4', { map: sc, normalMap: sn, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 1.0 }), false, true));
  s.add(mountains(151));
  const R = rng(3), list = []; while (list.length < 90) { const x = (R() - 0.5) * 140, z = -3 - R() * 80; if (Math.abs(x - 3) < 10 && z > -24) continue; if (Math.abs(x + 3) < 4 && z > -8) continue; list.push({ x, z, s: 0.7 + R() * 0.8, y: gy(x, z) - 0.2 }); }
  const pt = pineBranchTex(true), pm = foliageMat(pt, { alphaTest: 0.38 }), bm = barkMat();
  for (let k = 0; k < 3; k++) { const pine = realPine(31 + k * 5, { H: 10 + k * 2, snow: true }), mine = list.filter((_, i) => i % 3 === k); s.add(plant(pine.trunk, bm, mine), plant(pine.foliage, pm, mine, { cast: false })); }
  const hut = logCabin(); hut.position.set(3.2, gy(3.2, -7) - 0.1, -7); s.add(hut);
  // dry grass poking through, a snowman, footprints, falling snow
  const tf = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 30, z = 4 - R() * 20; if (Math.abs(x - 3.2) < 3.5 && Math.abs(z + 7) < 3) continue; tf.push({ x, z, y: gy(x, z) - 0.05, s: 0.5 + R() * 0.5 }); }
  s.add(grassTufts(tf, { dry: true, h: 0.45, w: 0.5, tint: [0.11, 0.35, 0.6] }));
  const sm = new THREE.Group(); sm.position.set(-4.6, gy(-4.6, -1.5), -1.5); const snowM = SD('#f2f5ff', { roughness: 0.9, normalMap: sn, normalScale: new THREE.Vector2(0.6, 0.6) });
  for (const [r, y] of [[0.62, 0.5], [0.44, 1.35], [0.31, 1.98]]) sm.add(M(new THREE.SphereGeometry(r, 24, 18).translate(0, y, 0), snowM));
  sm.add(M(new THREE.ConeGeometry(0.05, 0.36, 8).rotateX(Math.PI / 2).translate(0, 1.98, 0.36), SD('#ff7a1a')));
  for (const x of [-0.11, 0.11]) sm.add(M(new THREE.SphereGeometry(0.04, 8, 6).translate(x, 2.07, 0.27), SD('#111', { roughness: 0.3 })));
  sm.add(M(taperTube([V(0.35, 1.45, 0), V(0.75, 1.75, 0.05), V(0.95, 1.95, 0)], 0.03, 0.01, { radial: 5, tub: 6, shade: '#5a3a22' }), SD('#ffffff', { vertexColors: true })));
  sm.add(M(new THREE.TorusGeometry(0.3, 0.07, 8, 20).rotateX(Math.PI / 2).translate(0, 1.72, 0), SD('#c8302a', { roughness: 0.9 })));
  s.add(sm);
  const prints = new THREE.InstancedMesh(new THREE.CircleGeometry(0.15, 10).rotateX(-Math.PI / 2).scale(1, 1, 1.6), new THREE.MeshBasicMaterial({ color: '#7f8bc8', transparent: true, opacity: 0.45 }), 30); prints.frustumCulled = false; const pmx = new THREE.Matrix4(), pq = new THREE.Quaternion();
  for (let i = 0; i < 30; i++) { const u = i / 29, x = -0.2 + 1.4 * u + (i % 2 ? 0.16 : -0.16), z = 4 - 9.2 * u; pmx.compose(V(x, gy(x, z) + 0.03, z), pq, V(1, 1, 1)); prints.setMatrixAt(i, pmx); }
  s.add(prints);
  s.add(particles({ n: 600, box: [26, 14, 26], vel: [0.5, -1.0, 0.2], size: 0.06, color: '#ffffff', opacity: 0.9, seed: 21, sway: 0.4 }));
  return { sun, gy };
}

// ================================================================ 3 · the sandstone canyon
function strataWall(side, n = 260, m = 90) {
  const cols = ['#b84a22', '#d06a32', '#a63a1a', '#dc9a58', '#8e341a', '#cf7c44', '#e6b27a'].map((h) => new THREE.Color(h));
  const pos = new Float32Array((n + 1) * (m + 1) * 3), col = new Float32Array((n + 1) * (m + 1) * 3), uv = new Float32Array((n + 1) * (m + 1) * 2), idx = [], c = new THREE.Color();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const z = 40 - (i / n) * 260, y = (j / m) * 75, warp = 2.2 * fbm(z / 30, y / 30, 161, 3), band = Math.floor((y + warp) / 6.5), fr = ((y + warp) / 6.5) % 1;
    const ledge = band * 1.9 + smooth(0.75, 1.0, fr) * 1.9 * 0, x = side * (9 + ledge + 0.6 * fr + 2.4 * (fbm(z / 14 + 50, y / 10, 162, 4) - 0.5) + 0.7 * (ridged(z / 3, y / 3, 163, 3) - 0.5) + 2.6 * Math.sin(z * 0.045 + side));
    const o = (i * (m + 1) + j) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
    const streak = smooth(0.55, 0.8, fbm(z / 2.5, 3, 164, 3)) * smooth(10, 50, y) * 0.35;
    c.copy(cols[(band + (side > 0 ? 3 : 0)) % cols.length]).multiplyScalar((0.82 + 0.3 * fbm(z / 6 + 9, y / 3, 165, 3)) * (1 - streak)); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
    const u2 = (i * (m + 1) + j) * 2; uv[u2] = z / 9; uv[u2 + 1] = y / 9;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, d = (i + 1) * (m + 1) + j, e = d + 1; if (side > 0) idx.push(a, b, d, b, e, d); else idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const rn = rockNormal().clone(); rn.needsUpdate = true;
  return M(g, SD('#ffffff', { vertexColors: true, normalMap: rn, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, side: THREE.DoubleSide }), true, true);
}
function boulder(seed, r) {
  const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + 0.25 * (fbm(v.x * 1.5 + seed, v.y * 1.5 + v.z, 171, 4) - 0.5) * 2 + 0.06 * ridged(v.x * 5, v.z * 5 + v.y, 172, 2); v.multiplyScalar(k * r); v.y = Math.max(v.y * 0.75, -0.1 * r); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return vcol(g, (c, x, y) => c.set('#b45a2e').lerp(new THREE.Color('#e0a26a'), clamp01(0.4 + y / r * 0.5)).multiplyScalar(0.8 + 0.3 * hash2(x * 3, y * 3)));
}
function saguaro(seed) {
  const R = rng(seed), parts = [], ribbed = (r, h, x, y, z, rz = 0) => { const g = new THREE.CylinderGeometry(r * 0.92, r, h, 24, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.08 * Math.cos(a * 12); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const cap = new THREE.SphereGeometry(r * 0.92, 24, 8, 0, TAU, 0, Math.PI / 2).translate(0, h / 2, 0); return [g, cap].map((q) => vcol(q.rotateZ(rz).translate(x, y, z), (c, xx, yy) => c.set('#3f7a34').multiplyScalar(0.8 + 0.25 * hash2(xx * 9, yy * 9)))); };
  const H = 3 + R() * 2; parts.push(...ribbed(0.3, H, 0, H / 2, 0));
  parts.push(...ribbed(0.19, 0.6, 0.45, H * 0.5, 0, Math.PI / 2), ...ribbed(0.19, 1.1, 0.72, H * 0.5 + 0.5, 0)); if (R() > 0.4) parts.push(...ribbed(0.18, 0.55, -0.42, H * 0.38, 0, Math.PI / 2), ...ribbed(0.18, 0.9, -0.66, H * 0.38 + 0.4, 0));
  return M(mergeGeos(parts), SD('#ffffff', { vertexColors: true, roughness: 0.7 }));
}
export function buildCanyon(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#1e6fe8', horizon: '#cfe7f8' }));
  s.fog = new THREE.FogExp2('#ecd2b0', 0.0048);
  const { sun } = addDaylight(s, { dir: [-0.35, 0.85, 0.3], sun: 3.6 }); world.sun = sun; world.grade = 'exterior';
  s.add(cloudBand(12, 14, { y: [90, 170], z: [-300, -600], size: [70, 160] }));
  s.add(strataWall(1), strataWall(-1));
  const sandT = sandColor('sand-canyon', '#c98552', '#ecb57c').clone(), rip = rippleNormal().clone(); sandT.needsUpdate = rip.needsUpdate = true; sandT.repeat.set(20, 90); rip.repeat.set(90, 400);
  s.add(at3(M(new THREE.PlaneGeometry(60, 300).rotateX(-Math.PI / 2), SD('#ffffff', { map: sandT, normalMap: rip, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.95 }), false, true), V(0, 0, -100)));
  const R = rng(5), rocks = [];
  for (let i = 0; i < 30; i++) { const side = R() > 0.5 ? 1 : -1, r = 0.4 + R() * 1.4, z = -6 - R() * 120, x = side * (5 + R() * 4); rocks.push(boulder(i, r).translate(x, 0, z)); }
  for (let i = 0; i < 120; i++) { const side = R() > 0.5 ? 1 : -1, r = 0.08 + R() * 0.2, z = 4 - R() * 110; rocks.push(boulder(100 + i, r).translate(side * (6 + R() * 3.5), 0, z)); }
  s.add(M(mergeGeos(rocks), SD('#ffffff', { vertexColors: true, roughness: 0.95 })));
  for (let i = 0; i < 9; i++) { const c = saguaro(i + 1); c.position.set((R() > 0.5 ? 1 : -1) * (3 + R() * 4), 0, -10 - R() * 80); c.rotation.y = R() * 3; s.add(c); }
  const shrub = realTree(7, { H: 1.4, crown: 0.9, density: 0.55 }), sm = foliageMat(leafAtlas('olive')), bm = barkMat();
  const sl = []; for (let i = 0; i < 26; i++) sl.push({ x: (R() > 0.5 ? 1 : -1) * (2.5 + R() * 5), z: 3 - R() * 70, s: 0.6 + R() * 0.7 });
  s.add(plant(shrub.trunk, bm, sl), plant(shrub.foliage, sm, sl, { cast: true }));
  const tf = []; for (let i = 0; i < 320; i++) tf.push({ x: (R() - 0.5) * 15, z: 4 - R() * 90, s: 0.4 + R() * 0.6 });
  s.add(grassTufts(tf, { dry: true, h: 0.4, w: 0.55, tint: [0.12, 0.4, 0.62] }));
  const arch = new THREE.TorusGeometry(13, 4.6, 24, 60, Math.PI).scale(1, 1.25, 1), ap = arch.attributes.position;
  for (let i = 0; i < ap.count; i++) { const x = ap.getX(i), y = ap.getY(i), z = ap.getZ(i), k = 1 + 0.08 * (fbm(x / 5, y / 5 + z, 181, 4) - 0.5) * 2; ap.setXYZ(i, x * k, y * k, z * (1 + 0.15 * (fbm(x / 6, y / 6, 182, 3) - 0.5))); }
  arch.computeVertexNormals(); vcol(arch, (c, x, y) => c.set(['#b84a22', '#d06a32', '#dc9a58'][Math.floor((y + 2 * fbm(x / 10, y / 10, 183, 2)) / 5) % 3]).multiplyScalar(0.85 + 0.25 * fbm(x / 3, y / 3, 184, 2)));
  const rn = rockNormal().clone(); rn.needsUpdate = true; rn.repeat.set(4, 2);
  s.add(at3(M(arch, SD('#ffffff', { vertexColors: true, normalMap: rn, roughness: 0.95 }), true, true), V(0, -1, -72)));
  s.add(particles({ n: 140, box: [30, 10, 30], vel: [0.5, 0.05, 0.2], size: 0.035, color: '#fff0cc', opacity: 0.6, seed: 4, sway: 0.5 }));
  return { sun };
}

// ================================================================ 4 · the beach at sunset
/** A dense palm frond: a midrib and ~70 overlapping leaflets each side, lighter at the tips. */
const frondDense = () => paintedTexture('frond-dense', 128, 512, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); ctx.lineCap = 'round'; const R = rng(77);
  for (let i = 0; i < 72; i++) {
    const t = i / 71, y = h * (0.98 - t * 0.95), len = w * 0.52 * (0.3 + 0.7 * Math.sin(Math.min(1, t * 1.08 + 0.06) * Math.PI) ** 0.6);
    for (const s of [-1, 1]) { const g = ctx.createLinearGradient(w / 2, y, w / 2 + s * len, y + len * 0.8); g.addColorStop(0, '#2f6a2a'); g.addColorStop(0.6, '#5f9a38'); g.addColorStop(1, '#a4c860'); ctx.strokeStyle = g; ctx.lineWidth = 6 + R() * 3; ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.quadraticCurveTo(w / 2 + s * len * 0.55, y - len * 0.05, w / 2 + s * len, y + len * 0.55 + R() * 6); ctx.stroke(); }
  }
  ctx.strokeStyle = '#8a8a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w / 2, h); ctx.lineTo(w / 2, 8); ctx.stroke();
}, { repeat: false });
function palm(seed) {
  const R = rng(seed), H = 6.5 + R() * 2, lean = 1.6 + R() * 1.2, pt = (u) => V(lean * u * u, H * u, 0.35 * Math.sin(u * 3 + seed));
  const ringC = colorTex('palm-trunk', 128, 256, (u, v) => { const ring = Math.pow(Math.abs(Math.sin(v * Math.PI * 22)), 0.4), n = fbm(u * 8, v * 16, 191, 2); return lerp3(rgb('#5a4430'), rgb('#a88a64'), ring * 0.7 + n * 0.3); });
  const trunk = taperTube([pt(0), pt(0.25), pt(0.5), pt(0.75), pt(1)], 0.27, 0.17, { radial: 10, tub: 24 }), top = pt(1);
  const fr = [], buf = []; void buf;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU + R() * 0.3, len = 3.2 + R() * 1.4, up = 0.55 - (k % 3) * 0.32 - R() * 0.2, segs = 10, w = 0.95, pts = [];
    for (let i = 0; i <= segs; i++) { const u = i / segs, d = V(Math.cos(a), up - u * u * 1.6, Math.sin(a)).normalize(); pts.push(top.clone().add(V(Math.cos(a) * len * u, (up * u - u * u * 1.3) * len * 0.6, Math.sin(a) * len * u))); void d; }
    const side = V(-Math.sin(a), 0, Math.cos(a)), P = [], N = [], UV = [], C = [];
    for (let i = 0; i < segs; i++) for (const sd of [0, 1]) {
      const a0 = pts[i], a1 = pts[i + 1], wd0 = w * Math.sin(Math.max(0.15, i / segs) * Math.PI) * 0.55, wd1 = w * Math.sin(Math.max(0.15, (i + 1) / segs) * Math.PI) * 0.55, droop = 0.18;
      const q = [a0.clone().addScaledVector(side, -wd0).add(V(0, -droop * wd0, 0)), a0.clone().addScaledVector(side, wd0).add(V(0, -droop * wd0, 0)), a1.clone().addScaledVector(side, wd1).add(V(0, -droop * wd1, 0)), a1.clone().addScaledVector(side, -wd1).add(V(0, -droop * wd1, 0))];
      const uvq = [[0, i / segs], [1, i / segs], [1, (i + 1) / segs], [0, (i + 1) / segs]], order = sd ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const o of order) { P.push(q[o].x, q[o].y, q[o].z); N.push(0, 1, 0); UV.push(...uvq[o]); const k2 = 0.7 + 0.3 * (i / segs); C.push(k2, k2, k2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); fr.push(g);
  }
  const nuts = []; for (let k = 0; k < 5; k++) nuts.push(vcol(new THREE.SphereGeometry(0.17, 10, 8).translate(top.x + Math.cos(k * 1.3) * 0.25, top.y - 0.3, top.z + Math.sin(k * 1.3) * 0.25), (c) => c.set('#5a3e22')));
  const g = new THREE.Group(), bm = barkMat(); bm.map = ringC;
  g.add(M(trunk, bm), M(mergeGeos(fr), new THREE.MeshLambertMaterial({ map: frondDense(), vertexColors: true, alphaTest: 0.4, color: '#d8eaa0', emissive: '#3a3a14' })), M(mergeGeos(nuts), SD('#ffffff', { vertexColors: true })));
  return g;
}
export function buildBeach(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#33287e', horizon: '#ff9c86' }));
  s.fog = new THREE.FogExp2('#f2a092', 0.003);
  const { sun } = addDaylight(s, { dir: [-0.12, 0.13, -1], sun: 1.8, hemi: 1.2, color: '#ff9a5a', sky: '#c9a2ff', ground: '#c88a6a' }); world.sun = sun; world.grade = 'sunset';
  const disc = new THREE.Mesh(new THREE.SphereGeometry(13, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c0').multiplyScalar(2.4), fog: false }), 1)); disc.position.set(-22, 12, -330); s.add(disc);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ff9a5a', map: softTex(), transparent: true, opacity: 0.85, fog: false }), true)); halo.position.set(-22, 12, -325); s.add(halo);
  s.add(cloudBand(21, 30, { x: [-700, 700], y: [25, 120], z: [-300, -520], size: [80, 240], warm: true, tint: '#ffd0c8', opacity: 0.9 }));
  const nm = waterNormalTex().clone(); nm.needsUpdate = true; nm.repeat.set(220, 220);
  const sg = new THREE.PlaneGeometry(1400, 1400, 140, 140).rotateX(-Math.PI / 2).translate(0, 0, -700);
  vcol(sg, (c, x, y, z) => c.set('#2aa4a8').lerp(new THREE.Color('#3a2a7a'), smooth(-4, -70, z)).lerp(new THREE.Color('#7a4a8a'), smooth(-150, -500, z) * 0.6));
  const sea = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.2, normalMap: nm, normalScale: new THREE.Vector2(0.45, 0.45), emissive: '#1e0e3a' })); sea.receiveShadow = true; s.add(sea);
  const sandT = sandColor('sand-beach', '#e6b07e', '#f8d4a4').clone(), rip = rippleNormal().clone(); sandT.needsUpdate = rip.needsUpdate = true; sandT.repeat.set(80, 14); rip.repeat.set(420, 70);
  const bg = new THREE.PlaneGeometry(500, 70, 60, 20).rotateX(-Math.PI / 2), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setY(i, 0.04 + 0.6 * smooth(-35, 30, bp.getZ(i)) + 0.15 * fbm(bp.getX(i) / 8, bp.getZ(i) / 8, 201, 2));
  bg.computeVertexNormals(); vcol(bg, (c, x, y, z) => c.setRGB(1, 1, 1).lerp(new THREE.Color('#8a5a4a'), smooth(-25, -33, z) * 0.65));
  const sand = M(bg, SD('#ffffff', { map: sandT, normalMap: rip, normalScale: new THREE.Vector2(0.07, 0.07), vertexColors: true, roughness: 0.9 }), false, true); sand.position.set(0, 0, 27); s.add(sand);
  s.add(at3(poolOf('#ffb0a0', 500, 6, 0.12, 0.22), V(0, 0.12, -5.5)));
  const lace = colorTex('foam-lace', 512, 128, (u, v) => [255, 255, 255]);
  void lace;
  const foamM = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#fff7f2', map: foamTex(), transparent: true, opacity: 0.9, fog: false, side: THREE.DoubleSide })), foams = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(260, 2.6).rotateX(-Math.PI / 2), foamM.clone()); f.position.y = 0.1 + i * 0.003; f.renderOrder = 2; foams.push(f); s.add(f); }
  const R = rng(7), GN = 600, glit = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.2).rotateX(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ffe0a0', map: softTex(), transparent: true, side: THREE.DoubleSide, fog: false }), true), GN);
  glit.frustumCulled = false; glit.renderOrder = 3; const GP = Array.from({ length: GN }, () => { const z = -12 - Math.pow(R(), 1.6) * 300; return { x: -22 * (-z / 330) + (R() - 0.5) * (10 + -z * 0.3), z, s: 0.6 + R() * 1.4, ph: R() * 6 }; });
  const gm = new THREE.Matrix4(), gq = new THREE.Quaternion(), gc = new THREE.Color();
  glit.userData.update = (t) => { GP.forEach((p, i) => { const k = 0.5 + 0.5 * Math.sin(t * 3.2 + p.ph), sc = p.s * (0.7 + -p.z / 80) * k; gm.compose(V(p.x, 0.08, p.z), gq, V(sc * (1 + -p.z / 40), 1, sc)); glit.setMatrixAt(i, gm); glit.setColorAt(i, gc.setScalar(0.35 + 0.65 * k)); }); glit.instanceMatrix.needsUpdate = true; glit.instanceColor.needsUpdate = true; };
  glit.userData.update(0); s.add(glit);
  for (const [x, z, sc, ry] of [[-4.2, -3.5, 1.15, 0.2], [5.0, -7, 1.05, 2.9], [-12, -8, 1.25, 3.8], [14, -10, 1.15, 1.2], [-22, -4, 1.2, 0.2]]) { const pa = palm(Math.round(x * 7)); pa.position.set(x, 0.1, z); pa.rotation.y = ry; pa.scale.setScalar(sc); s.add(pa); }
  const tf = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 40, z = 2 + R() * 18; if (Math.abs(x) < 3.5 && z < 9) continue; tf.push({ x, z, y: 0.04 + 0.6 * smooth(-35, 30, z - 27) - 0.05, s: 0.6 + R() * 0.7 }); }
  s.add(grassTufts(tf, { dry: true, h: 0.7, w: 0.6, tint: [0.15, 0.45, 0.55] }));
  const umb = new THREE.Group(); umb.position.set(3.2, 0.1, -1.0); umb.rotation.z = 0.12;
  umb.add(M(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8).translate(0, 1.2, 0), SD('#e8e8e8', { metalness: 0.6, roughness: 0.3 })));
  const cone = new THREE.ConeGeometry(1.5, 0.6, 32, 3, true).translate(0, 2.5, 0); vcol(cone, (c, x, y, z) => c.set(Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 8) % 2 ? '#fff4ea' : '#e8405a')); umb.add(M(cone, SD('#ffffff', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }))); s.add(umb);
  const board = new THREE.Group(); board.position.set(-1.6, 0.1, -0.6); board.rotation.set(0.08, 0.3, -0.06);
  const bgm = new THREE.SphereGeometry(1, 32, 16).scale(0.28, 1.1, 0.045).translate(0, 1.05, 0); vcol(bgm, (c, x, y) => c.set(Math.abs(x) < 0.03 ? '#e8405a' : y > 1.5 ? '#14b8ad' : '#fff4e0')); board.add(M(bgm, SD('#ffffff', { vertexColors: true, roughness: 0.25, metalness: 0.05 }))); s.add(board);
  s.add(at3(M(new THREE.PlaneGeometry(1.6, 2.4, 1, 1).rotateX(-Math.PI / 2), SD('#ffffff', { map: colorTex('towel', 64, 128, (u) => rgb(Math.floor(u * 6) % 2 ? '#ff6a8a' : '#fff0e0')) }), false, true), V(4.2, 0.2, 3.2)));
  world.onUpdate((t) => { nm.offset.set(t * 0.004, t * 0.012); foams.forEach((f, i) => { const ph = (t * 0.2 + i / 4) % 1; f.position.z = -8.5 + 3.0 * Math.sin(Math.min(1, ph * 1.2) * Math.PI * 0.5) - (ph > 0.85 ? (ph - 0.85) * 6 : 0); f.material.opacity = 0.85 * Math.sin(ph * Math.PI); }); });
  return { sun };
}

// ================================================================ 5 · the neon night street (with a wet-road reflection)
function facade(seed) {
  return colorTex(`facade-r-${seed}`, 256, 256, (u, v, x, y) => {
    const R = (a, b) => hash2(a + seed * 13, b), wx = Math.floor(u * 4), wy = Math.floor(v * 5), fu = (u * 4) % 1, fv = (v * 5) % 1;
    const brick = ((Math.floor(y / 6) % 2 ? x + 6 : x) % 12 < 1 || y % 6 < 1) ? 0.6 : 1, base = lerp3(rgb('#3a2c34'), rgb('#5a3e44'), R(Math.floor(x / 12), Math.floor(y / 6)) * 0.5).map((k) => k * brick);
    const inWin = fu > 0.2 && fu < 0.8 && fv > 0.22 && fv < 0.8, frame = fu > 0.17 && fu < 0.83 && fv > 0.19 && fv < 0.83;
    if (inWin) { const lit = R(wx, wy) > 0.55; return lit ? lerp3(rgb(R(wx + 3, wy) > 0.5 ? '#ffcf8a' : '#9ae0ff'), [40, 30, 50], Math.abs(fu - 0.5) * 0.8) : [22, 22, 34]; }
    if (frame) return [70, 66, 80];
    if (fv > 0.83 && fv < 0.88 && fu > 0.12 && fu < 0.88) return [110, 104, 110];
    return base;
  });
}
function facadeGlow(seed) {
  return colorTex(`facade-g-${seed}`, 256, 256, (u, v) => { const R = (a, b) => hash2(a + seed * 13, b), wx = Math.floor(u * 4), wy = Math.floor(v * 5), fu = (u * 4) % 1, fv = (v * 5) % 1; const inWin = fu > 0.2 && fu < 0.8 && fv > 0.22 && fv < 0.8; if (!inWin || R(wx, wy) <= 0.55) return [0, 0, 0]; const c = rgb(R(wx + 3, wy) > 0.5 ? '#ffb85a' : '#6ad0ff'); return c.map((k) => k * (0.6 + 0.4 * (1 - Math.abs(fu - 0.5)))); });
}
export function buildNeon(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#070518', horizon: '#3a1a5a' }));
  s.fog = new THREE.FogExp2('#1a0f30', 0.013);
  const { sun } = addDaylight(s, { dir: [0.3, 0.6, 0.7], sun: 1.0, hemi: 1.6, color: '#8a98e0', sky: '#4a3a9a', ground: '#140c26' }); world.sun = sun; world.grade = 'night';
  const city = new THREE.Group(); s.add(city);                                 // everything the wet road reflects
  const R = rng(3);
  for (let v = 0; v < 3; v++) {
    const parts = [];
    for (const sd of [-1, 1]) { let z = 14; let k = 0; while (z > -160) { const d = 8 + R() * 8, w = 12 + R() * 10, h = 16 + R() * 40; if (k++ % 3 === v) { const g = new THREE.BoxGeometry(w, h, d).translate(sd * (7.4 + w / 2), h / 2, z - d / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(w / 3.2), uv.getY(i) * Math.round(h / 3.4)); vcol(g, (c) => c.setHSL(0.7 + R() * 0.2, 0.2, 0.75 + R() * 0.25)); parts.push(g); } z -= d + R() * 1.2; } }
    const map = facade(v + 1).clone(), em = facadeGlow(v + 1).clone(); map.needsUpdate = em.needsUpdate = true;
    city.add(M(mergeGeos(parts), L('#ffffff', { vertexColors: true, map, emissive: '#ffffff', emissiveMap: em, emissiveIntensity: 0.9 }), false, false));
  }
  const ac = []; for (let i = 0; i < 70; i++) { const sd = R() > 0.5 ? 1 : -1, z = 8 - R() * 120, y = 3 + R() * 18; ac.push(vcol(new THREE.BoxGeometry(0.5, 0.45, 0.9).translate(sd * 7.3, y, z), (c) => c.set('#8a8a96'))); }
  city.add(M(mergeGeos(ac), SD('#ffffff', { vertexColors: true, roughness: 0.6, metalness: 0.4 }), false, false));
  const SIGNS = [['RAMEN', '#ff3fa4', -7.0, 7.2, -14], ['BAR', '#35e8ff', 7.0, 6.4, -20], ['HOTEL', '#ffd23f', -7.0, 8.5, -30], ['24H', '#7a5cff', 7.0, 7.6, -38], ['PIZZA', '#ff6a3a', -7.0, 6.6, -48], ['KARAOKE', '#3dff9a', 7.0, 8.0, -58]];
  for (const [txt, c, x, y, z] of SIGNS) { const sg = M(new THREE.PlaneGeometry(1.5, 3.2), glow(new THREE.MeshBasicMaterial({ map: signTex(txt, c), side: THREE.DoubleSide, fog: false }), 0.8), false, false); sg.position.set(x * 0.9, y, z); sg.rotation.y = x > 0 ? -1.2 : 1.2; city.add(sg); }
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const lp = new THREE.Group(); lp.position.set(sd * 6.9, 0, -4 - i * 13);
    lp.add(M(new THREE.CylinderGeometry(0.07, 0.1, 6, 10).translate(0, 3, 0), SD('#2a2a36', { metalness: 0.6, roughness: 0.4 })), M(strut(V(0, 6, 0), V(-sd * 1.0, 6.2, 0), 0.05, 6), SD('#2a2a36', { metalness: 0.6 })));
    lp.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8).translate(-sd * 1.0, 6.1, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc27a').multiplyScalar(2.0), fog: false }), 0.9)));
    city.add(lp);
  }
  const taxi = makeCar({ color: '#ffc21a', roof: true, taxi: true }); taxi.position.set(4.2, 0, -9); taxi.rotation.y = Math.PI * 0.5 + 0.05; city.add(taxi);
  // the reflection: a mirrored copy of the city under a see-through wet road
  const mirror = city.clone(true); mirror.scale.y = -1; mirror.traverse((o) => { if (o.isLight) o.visible = false; o.castShadow = false; }); s.add(mirror);
  const puddleN = normalTex('puddle-n', 256, (u, v) => 0.5 * fbm(u * 6, v * 6, 211, 4) + 0.5 * smooth(0.55, 0.6, fbm(u * 3 + 7, v * 3, 212, 3)), 3).clone(); puddleN.needsUpdate = true; puddleN.repeat.set(3, 40);
  const roadMat = blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#16161e', roughness: 0.35, metalness: 0.2, normalMap: puddleN, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.84 }));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 280).rotateX(-Math.PI / 2), roadMat); road.position.set(0, 0, -110); road.receiveShadow = true; road.renderOrder = 1; s.add(road);
  for (const sd of [-1, 1]) s.add(M(new THREE.BoxGeometry(2.6, 0.22, 280).translate(sd * 8.4, 0.11, -110), SD('#2c2a3c', { roughness: 0.45, normalMap: puddleN, normalScale: new THREE.Vector2(0.2, 0.2) }), false, true));
  const stripes = []; for (let i = 0; i < 9; i++) stripes.push(new THREE.BoxGeometry(0.7, 0.01, 3.4).translate(-4 + i * 1.0, 0.012, -6)); s.add(Object.assign(M(mergeGeos(stripes.map((g) => vcol(g, (c) => c.set('#c9c9d6')))), blendKeepAlpha(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, transparent: true, opacity: 0.75 })), false, true), { renderOrder: 2 }));
  for (const [c, x, y, z] of [['#ff3fa4', -5, 5, -10], ['#35e8ff', 5, 5, -16], ['#ffd23f', -5, 6, -26]]) { const pl = new THREE.PointLight(c, 70, 28, 2); pl.position.set(x, y, z); s.add(pl); }
  for (let i = 0; i < 5; i++) { const z = -8 - i * 12, c = new THREE.CatmullRomCurve3([V(-7.4, 11, z), V(0, 9.4, z - 0.5), V(7.4, 11.2, z)]); s.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.03, 4), L('#08080c'))); }
  s.add(smokePlume({ at: [2.2, 0.05, -13], n: 18, rise: 3.2, spread: 0.6, size: 0.9, color: '#b8a8d8', life: 4, wind: [0.3, 0] }));
  s.add(particles({ n: 140, box: [24, 10, 40], vel: [0.1, 0.12, 0], size: 0.04, color: '#ffb8e8', opacity: 0.5, seed: 5, sway: 0.6, additive: true }));
  return { sun };
}
