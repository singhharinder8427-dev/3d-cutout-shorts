// The village of "The Second Lamp": everything here is new (no milk-packet sets or people).
// Techniques: displacement maps, a recursive (fractal) peepal, procedural textures, baked ambient occlusion, particles, emissive + bloom.
import * as THREE from 'three';
import { CARD_H, GEO, glow, PX_M } from 'cutout';
import { colorTex, fbm, foliageMat, hash2, leafAtlas, mergeGeos, normalTex, ridged, smooth, softSprite, taperTube } from '/kit/nature.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o });

// ---------- procedural textures: each has a height H(u,v) used for colour, normal and displacement
const HMUD = (u, v) => 0.6 * fbm(u * 6, v * 6, 11) + 0.4 * fbm(u * 24, v * 24, 12) - 0.5 * smooth(0.9, 0.99, ridged(u * 5, v * 4, 13));
const HGND = (u, v) => 0.7 * fbm(u * 8, v * 8, 21) + 0.3 * smooth(0.62, 0.8, fbm(u * 30, v * 30, 22));
function surface(key, H, lo, hi, { repeat = [1, 1], disp = 0, k = 4, ao } = {}) {
  const c = colorTex(key, 512, 512, (u, v) => { let col = mix(lo, hi, Math.max(0, Math.min(1, H(u, v)))); if (hash2(Math.floor(u * 260), Math.floor(v * 60)) > 0.985) col = mix(col, [196, 164, 100], 0.6); return col; });
  const n = normalTex(key + '-n', 512, H, k), d = colorTex(key + '-h', 512, 512, (u, v) => { const h = 255 * Math.max(0, Math.min(1, H(u, v))); return [h, h, h]; }, { srgb: false });
  for (const t of [c, n, d]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return std('#ffffff', { map: c, normalMap: n, displacementMap: d, displacementScale: disp, displacementBias: -disp / 2, vertexColors: !!ao });
}
/** A dense plane with ambient occlusion baked into its vertices: shade(x, y) in the plane's own metres. */
function sheet(w, h, shade, seg = 40) {
  const g = new THREE.PlaneGeometry(w, h, Math.ceil(w * seg), Math.ceil(h * seg)), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(shade(p.getX(i), p.getY(i)), i * 3, i * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}

export function ground(s) {
  // darker where the ground meets the house (z = 0) and the tree
  const g = sheet(16, 14, (x, y) => { const wz = -y + 3, wall = x > -2.4 && x < 2.4 ? 0.45 + 0.55 * smooth(0, 0.7, wz) : 1, tree = 0.5 + 0.5 * smooth(0.3, 1.6, Math.hypot(x + 3.6, wz - 0.6)); return wall * tree; }, 14);
  const m = mesh(g, surface('vg-ground', HGND, [62, 44, 34], [138, 104, 74], { repeat: [6, 5], disp: 0.07, k: 5, ao: true }), 0, 0, 3, false); m.rotation.x = -Math.PI / 2; s.add(m);
}

export function house(s) {
  const mud = surface('vg-mud', HMUD, [120, 74, 48], [196, 138, 92], { repeat: [1.4, 1.2], disp: 0.05, k: 5, ao: true });
  const lime = std('#d9cfbb'), wood = std('#4a2f1d'), dark = std('#0d0807');
  const wall = (x0, x1) => { const w = x1 - x0, cx = (x0 + x1) / 2; s.add(mesh(sheet(w, 2.6, (x, y) => (0.5 + 0.5 * smooth(0, 0.5, y + 1.3)) * (0.42 + 0.58 * smooth(0, 0.55, 1.3 - y))), mud, cx, 1.3, 0)); };
  wall(-2.4, -0.55); wall(0.55, 2.4);
  s.add(mesh(sheet(1.1, 0.55, (x, y) => 0.5 + 0.5 * smooth(0, 0.4, 0.27 - y)), mud, 0, 2.33, 0));
  s.add(mesh(new THREE.BoxGeometry(4.8, 2.6, 0.2), std('#6d442c'), -0.0, 1.3, -1.9));
  // lime-washed band with painted red triangles (mandana)
  const art = colorTex('vg-art', 1024, 96, (u, v) => { const tri = Math.abs(((u * 40) % 1) - 0.5) * 2; return v > 0.25 && v < 0.85 && tri < (v - 0.25) / 0.6 ? [150, 46, 30] : [214, 202, 178]; });
  for (const [x, w] of [[-1.475, 1.85], [1.475, 1.85]]) s.add(mesh(new THREE.PlaneGeometry(w, 0.17), std('#ffffff', { map: art }), x, 0.42, 0.04, false));
  for (const x of [-0.6, 0.6]) s.add(mesh(new THREE.BoxGeometry(0.11, 2.14, 0.16), wood, x, 1.07, 0.02));
  s.add(mesh(new THREE.BoxGeometry(1.42, 0.13, 0.18), wood, 0, 2.11, 0.02)); s.add(mesh(new THREE.BoxGeometry(1.4, 0.09, 0.3), lime, 0, 0.045, 0.1));
  s.add(mesh(new THREE.PlaneGeometry(1.1, 2.05), dark, 0, 1.03, -0.12, false));
  // small barred window
  s.add(mesh(new THREE.PlaneGeometry(0.62, 0.5), glow(std('#1a0e06', { emissive: '#ff9a3c', emissiveIntensity: 0.35 }), 0.35), -1.5, 1.45, 0.045, false));
  for (let i = -2; i <= 2; i++) s.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8), dark, -1.5 + i * 0.12, 1.45, 0.07));
  for (const [w, h, y] of [[0.74, 0.07, 1.74], [0.74, 0.09, 1.16]]) s.add(mesh(new THREE.BoxGeometry(w, h, 0.14), wood, -1.5, y, 0.05));
  // khaprail roof: rows of half-round clay tiles, one instance each
  const tile = new THREE.CylinderGeometry(0.075, 0.09, 0.3, 10, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), tm = new THREE.InstancedMesh(tile, std('#ffffff', { side: THREE.DoubleSide }), 34 * 6), o = new THREE.Object3D(), col = new THREE.Color();
  let n = 0; for (let r = 0; r < 6; r++) for (let i = 0; i < 34; i++) { o.position.set(-2.55 + i * 0.155, 3.07 - r * 0.095 + 0.01 * hash2(i, r), -0.55 + r * 0.22); o.rotation.set(0.4, (hash2(r, i) - 0.5) * 0.1, 0); o.updateMatrix(); tm.setMatrixAt(n, o.matrix); tm.setColorAt(n, col.set('#8d4128').offsetHSL(0.02 * (hash2(i, r + 9) - 0.5), 0, 0.14 * (hash2(i + 3, r) - 0.5))); n++; }
  tm.castShadow = tm.receiveShadow = true; tm.userData.openings = true; s.add(tm);
  for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) s.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.75, 8).rotateX(Math.PI / 2 + 0.4), wood, x, 2.62, 0.22));
  // matka (clay pots) and a charpai
  const pot = new THREE.LatheGeometry([[0, 0], [0.13, 0.02], [0.21, 0.17], [0.17, 0.3], [0.08, 0.35], [0.1, 0.39]].map(([x, y]) => new THREE.Vector2(x, y)), 24), clay = std('#9a4f2e', { side: THREE.DoubleSide, roughness: 0.8 });
  s.add(mesh(pot, clay, 1.25, 0.0, 0.35)); s.add(mesh(pot, clay, 1.27, 0.37, 0.35)); const p3 = mesh(pot, clay, 1.62, 0, 0.45); p3.scale.setScalar(0.8); s.add(p3);
  for (const [x, z] of [[1.55, 1.0], [2.65, 1.0], [1.55, 1.55], [2.65, 1.55]]) s.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.45, 8), wood, x, 0.22, z));
  for (let i = 0; i <= 12; i++) s.add(mesh(new THREE.BoxGeometry(0.04, 0.02, 0.55), std('#b49a66'), 1.55 + i * 0.092, 0.44, 1.275));
  for (const z of [1.0, 1.55]) s.add(mesh(new THREE.BoxGeometry(1.18, 0.06, 0.06), wood, 2.1, 0.44, z));
}

/** A fractal peepal: every limb splits into smaller copies of itself, five times over. */
export function peepal(s, at, seed = 5) {
  const wood = [], tips = []; let k = seed; const R = () => hash2(++k, seed);
  (function limb(p, d, len, r, depth) {
    const mid = p.clone().addScaledVector(d, len / 2).add(V(R() - 0.5, 0.2, R() - 0.5).multiplyScalar(len * 0.18)), end = p.clone().addScaledVector(d, len);
    wood.push(taperTube([p, mid, end], r, r * 0.62, { radial: 6, tub: 6 }));
    if (depth === 0) { tips.push(end); return; }
    const kids = depth > 3 ? 3 : 2;
    for (let i = 0; i < kids; i++) { const a = (i / kids) * Math.PI * 2 + R() * 2, nd = d.clone().multiplyScalar(0.72).add(V(Math.cos(a), 0.15 + 0.35 * R(), Math.sin(a)).multiplyScalar(0.75)).normalize(); limb(end, nd, len * 0.74, r * 0.6, depth - 1); }
  })(V(...at), V(0.08, 1, 0).normalize(), 1.55, 0.3, 5);
  const bark = mesh(mergeGeos(wood), std('#4d3a2c')); bark.userData.openings = true; s.add(bark);
  const per = 16, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.34), foliageMat(leafAtlas(), { side: THREE.DoubleSide, vertexColors: false }), tips.length * per), o = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
  for (const t of tips) for (let i = 0; i < per; i++) { o.position.copy(t).add(V(R() - 0.5, R() - 0.55, R() - 0.5).multiplyScalar(0.7)); o.rotation.set(R() * 6, R() * 6, R() * 6); o.updateMatrix(); leaves.setMatrixAt(n, o.matrix); leaves.setColorAt(n, col.setScalar(0.45 + 0.55 * R())); n++; }
  leaves.castShadow = true; leaves.userData.openings = true; s.add(leaves);
}

/** The diya in its niche: emissive flame that blooms, its warm light, and rising embers and smoke. */
export function diya(w, at, { strength = 1 } = {}) {
  const s = w.scene, [x, y, z] = at;
  s.add(mesh(new THREE.BoxGeometry(0.3, 0.34, 0.03), std('#2a1710'), x, y + 0.1, z - 0.04, false));
  s.add(mesh(new THREE.BoxGeometry(0.34, 0.04, 0.18), std('#d9cfbb'), x, y - 0.07, z + 0.02));
  s.add(mesh(new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.6, 1), std('#a4532c', { side: THREE.DoubleSide }), x, y - 0.0, z + 0.03));
  const flame = mesh(new THREE.SphereGeometry(0.028, 16, 14).scale(1, 2.2, 1), glow(std('#ffb040', { emissive: '#ffb648', emissiveIntensity: 2 }), 0.7), x, y + 0.075, z + 0.05, false); s.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(), color: '#ff9a30', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(0.55); halo.position.set(x, y + 0.08, z + 0.08); s.add(halo);
  const light = new THREE.PointLight('#ff9d45', 3.2 * strength, 6, 1.8); light.position.set(x + 0.05, y + 0.15, z + 0.35); s.add(light);
  particles(w, 26, '#ffb060', 0.006, (i, t) => { const u = (t * 0.45 + hash2(i, 3)) % 1; return [x + 0.09 * Math.sin(u * 9 + i) * u, y + 0.1 + u * 0.75, z + 0.06 + 0.06 * Math.cos(i), 1 - u]; });
  w.onUpdate((t) => { const f = 0.88 + 0.12 * Math.sin(t * 23) * Math.sin(t * 7.3); flame.scale.set(1, f, 1); light.intensity = 3.2 * strength * f; });
}

/** Glowing particles; where(i, t) -> [x, y, z, size 0..1]. Same time gives the same picture. */
export function particles(w, n, color, size, where) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), glow(new THREE.MeshBasicMaterial({ color }), 1), n), o = new THREE.Object3D(); m.frustumCulled = false; m.userData.openings = true; w.scene.add(m);
  w.onUpdate((t) => { for (let i = 0; i < n; i++) { const [x, y, z, k] = where(i, t); o.position.set(x, y, z); o.scale.setScalar(Math.max(0.01, k)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; });
}

export function night(w) {
  const s = w.scene; s.background = new THREE.Color('#0b1230'); s.fog = new THREE.Fog('#0b1230', 7, 24);
  const moon = new THREE.DirectionalLight('#8ea6ff', 0.95); moon.position.set(4, 7, 5); moon.userData.dir = moon.position.clone().normalize(); moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 24 }); moon.shadow.mapSize.set(4096, 4096); s.add(moon); w.sun = moon;
  s.add(new THREE.HemisphereLight('#3d4f92', '#241510', 0.75));
  s.add(mesh(new THREE.SphereGeometry(0.75, 32, 20), glow(new THREE.MeshBasicMaterial({ color: '#e8eeff', fog: false }), 0.8), 5.5, 8.5, -16, false));
  particles(w, 130, '#ffffff', 0.035, (i, t) => [-14 + 28 * hash2(i, 1), 4 + 11 * hash2(i, 2), -18, (0.4 + 0.6 * hash2(i, 4)) * (0.8 + 0.2 * Math.sin(t * 3 + i))]);
  particles(w, 34, '#d8ff70', 0.011, (i, t) => [-3.8 + 7.6 * hash2(i, 5) + 0.25 * Math.sin(t * 0.9 + i), 0.25 + 1.9 * hash2(i, 6) + 0.18 * Math.sin(t * 1.3 + i * 2), 0.3 + 2.6 * hash2(i, 7) + 0.2 * Math.cos(t * 0.7 + i), 0.5 + 0.5 * Math.sin(t * 4 + i * 3)]);
}

/** Legs and new footwear for a card (the card is drawn without legs): 'chappal' rubber sandals or 'jutti' leather shoes. */
export function feet(card, kind) {
  const g = new THREE.Group(), ink = std('#14100f'), hip = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M;
  for (const sd of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.0065, 0.0065, hip, 8), ink, sd * 0.075, hip / 2 + 0.02, -0.012));
    if (kind === 'chappal') { g.add(mesh(new THREE.CapsuleGeometry(0.032, 0.085, 4, 12).rotateX(Math.PI / 2).scale(1.25, 0.35, 1), std('#1f9a8a'), sd * 0.08, 0.014, 0.035)); for (const k of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 8).rotateZ(k * 0.9).rotateX(-0.5), std('#d0402c'), sd * 0.08 + k * 0.022, 0.042, 0.05)); g.add(mesh(new THREE.SphereGeometry(0.026, 12, 8).scale(1, 0.75, 1.5), ink, sd * 0.08, 0.034, 0.02)); }
    else { g.add(mesh(new THREE.CapsuleGeometry(0.036, 0.075, 6, 14).rotateX(Math.PI / 2).scale(1.1, 0.85, 1), std('#a4632a', { roughness: 0.55 }), sd * 0.08, 0.032, 0.035)); g.add(mesh(new THREE.TorusGeometry(0.024, 0.008, 8, 12, Math.PI * 1.1).rotateY(Math.PI / 2), std('#a4632a'), sd * 0.08, 0.055, 0.12)); }
  }
  card.pivot.add(g);
}
