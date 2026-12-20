// Textured sets (kit, 20 Dec 2026, from the Ricks Clips study): an open-plan office, a gold mine tunnel and a sailing-ship deck.
// Each builder fills a World, sets world.sun (the light cards take their key from), world.grade and fog, and returns its parts.
// Characters stand near the origin; the camera looks toward -z. Every moving part is a function of time.
import * as THREE from 'three';
import { blendKeepAlpha, glow } from './core.js';
import { roundedBox } from './geom.js';
import { strut } from './fx.js';
import { addDaylight, fitSun } from './sets.js';
import { makeSky } from './sky.js';
import { paintedTexture, rng, woodTexture } from './textures.js';
import { barkMat, cloudSprites, colorTex, fbm, foliageMat, hash2, leafAtlas, mergeGeos, normalTex, plant, realTree, ridged, smooth, taperTube } from './nature.js';

const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const vcol = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const tinted = (g, hex) => vcol(g, (c) => c.set(hex));
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const woodMat = (hex, o = {}) => { const t = woodTexture().clone(); t.needsUpdate = true; return SD(hex, { map: t, roughness: 0.8, ...o }); };

/** The light an interior needs: a shadow-casting key (cards take their key from it), a hemisphere fill and the interior grade. */
function interiorLight(world, { dir = [0.3, 0.6, -0.75], color = '#fff2dc', k = 4, hemi = ['#e8eefc', '#6a5a4a', 0.9], fit = [0, -1, 9], grade = 'interior' } = {}) {
  const s = world.scene, sun = new THREE.DirectionalLight(color, k);
  sun.userData.dir = V(...dir).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  s.add(sun, sun.target); fitSun(sun, [fit[0], fit[1]], fit[2], 0);
  s.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  world.sun = sun; world.grade = grade; return sun;
}
/** A small hanging lamp: glowing glass, a cap, and a warm point light that flickers. Origin at the hook. */
function hangLamp({ light = 10, range = 10, color = '#ffb25a' } = {}) {
  const g = new THREE.Group(), metal = L('#1d1a17');
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.22, 10).translate(0, -0.22, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), fog: false }), 1)));
  g.add(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 10).translate(0, -0.07, 0), metal), new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10).translate(0, -0.35, 0), metal));
  const pl = new THREE.PointLight(color, light, range, 2); pl.position.y = -0.22; g.add(pl);
  g.userData.update = (t) => { pl.intensity = light * (1 + 0.06 * Math.sin(t * 9.1 + light) + 0.04 * Math.sin(t * 21.7)); };
  return g;
}
/** Dust motes drifting in the light: small soft sprites in a box that follows the camera. */
function motes({ n = 160, box: bx = [10, 4, 12], color = '#ffe2b0', size = 0.03, seed = 3, opacity = 0.6 } = {}) {
  const R = rng(seed), tex = paintedTexture('mote-k', 32, 32, (ctx, w) => { const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, w); }, { repeat: false, srgb: false });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ color, map: tex, transparent: true, opacity, fog: false }), true), n); m.frustumCulled = false; m.renderOrder = 6;
  const P = Array.from({ length: n }, () => ({ x: R() * 99, y: R() * 99, z: R() * 99, s: 0.5 + R(), ph: R() * 6 })), mx = new THREE.Matrix4(), pos = V(0, 0, 0), sc = V(1, 1, 1), f = V(0, 0, 0), c = V(0, 0, 0);
  const wrap = (p, cen, Lm) => cen + ((((p - cen + Lm / 2) % Lm) + Lm) % Lm) - Lm / 2;
  m.userData.update = (t, w) => { if (!w) return; const cam = w.camera; cam.getWorldDirection(f); c.copy(cam.position).addScaledVector(f, bx[2] * 0.4); P.forEach((p, i) => { pos.set(wrap(p.x + Math.sin(t * 0.3 + p.ph) * 0.4 + t * 0.05, c.x, bx[0]), wrap(p.y + Math.sin(t * 0.2 + p.ph * 2) * 0.3, c.y, bx[1]), wrap(p.z + Math.cos(t * 0.25 + p.ph) * 0.4, c.z, bx[2])); sc.setScalar(size * p.s); mx.compose(pos, cam.quaternion, sc); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; };
  return m;
}

// ================================================================ the office
const carpetTex = () => colorTex('office-carpet-2', 256, 256, (u, v, x, y) => { const tile = (Math.floor(u * 4) + Math.floor(v * 4)) % 2, n = fbm(u * 30, v * 30, 401, 2), seam = (x % 64 < 1 || y % 64 < 1) ? 0.85 : 1; return lerp3(rgb(tile ? '#6a7a9a' : '#7484a6'), rgb('#8e9ab6'), n * 0.5 + 0.25 * hash2(x, y)).map((k) => k * seam); });
const ceilingTex = () => colorTex('office-ceiling', 256, 256, (u, v, x, y) => { const g = (x % 128 < 2 || y % 128 < 2) ? 0.7 : 1, n = 0.92 + 0.08 * hash2(Math.floor(x / 3), Math.floor(y / 3)); return [240 * g * n, 238 * g * n, 232 * g * n]; });
const fabricTex = () => colorTex('office-fabric', 128, 128, (u, v, x, y) => { const w = ((x + y) % 4 < 2) ? 1 : 0.9; return lerp3(rgb('#5a6f8f'), rgb('#7a8faf'), fbm(u * 20, v * 20, 411, 2) * 0.5).map((k) => k * w); });
const screenTex = (seed) => paintedTexture(`office-screen-${seed}`, 256, 160, (ctx, w, h) => {
  const R = rng(seed); const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1f4fa8'); g.addColorStop(1, '#3a8fd8'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f4f6fa'; ctx.fillRect(16, 14, w * 0.62, h - 34); ctx.fillStyle = '#dfe6f2'; ctx.fillRect(16, 14, w * 0.62, 14);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#2a6ae0', '#8a94a8', '#c8302a'][i % 3]; ctx.fillRect(26, 38 + i * 15, 40 + R() * 90, 6); }
  ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.7, 14, w * 0.25, h * 0.4); ctx.fillStyle = '#2fae5a'; for (let i = 0; i < 5; i++) ctx.fillRect(w * 0.72 + i * 11, 14 + h * 0.4 - 10 - R() * 40, 7, 10 + R() * 40);
  ctx.fillStyle = '#10182a'; ctx.fillRect(0, h - 12, w, 12);
}, { repeat: false });
const skylineTex = () => paintedTexture('office-skyline', 1024, 512, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a9ae8'); g.addColorStop(0.7, '#cfe4f8'); g.addColorStop(1, '#e8f0f6'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const R = rng(7);
  for (const [layer, col, hmax] of [[0, '#9ab4cf', 0.55], [1, '#6f8fb2', 0.75], [2, '#4a6a92', 0.9]]) {
    let x = 0; while (x < w) { const bw = 40 + R() * 90, bh = h * (0.2 + R() * hmax * 0.6) * (0.6 + layer * 0.2); ctx.fillStyle = col; ctx.fillRect(x, h - bh, bw, bh);
      if (layer === 2) { ctx.fillStyle = 'rgba(220,240,255,0.55)'; for (let yy = h - bh + 10; yy < h - 8; yy += 14) for (let xx = x + 6; xx < x + bw - 8; xx += 12) if (R() > 0.3) ctx.fillRect(xx, yy, 6, 7); }
      x += bw + 4 + R() * 12; }
  }
}, { repeat: false });
const whiteboardTex = () => paintedTexture('office-whiteboard', 512, 256, (ctx, w, h) => {
  ctx.fillStyle = '#fbfbf8'; ctx.fillRect(0, 0, w, h); ctx.lineCap = 'round'; ctx.lineWidth = 5;
  ctx.strokeStyle = '#2a6ae0'; ctx.beginPath(); ctx.moveTo(40, 200); ctx.lineTo(120, 150); ctx.lineTo(200, 170); ctx.lineTo(290, 80); ctx.lineTo(360, 110); ctx.lineTo(460, 40); ctx.stroke();
  ctx.strokeStyle = '#c8302a'; ctx.strokeRect(300, 150, 160, 70); ctx.fillStyle = '#1a1a1f'; ctx.font = '900 34px Montserrat, sans-serif'; ctx.fillText('Q3 PLAN', 30, 50);
  ctx.strokeStyle = '#2fae5a'; ctx.beginPath(); ctx.arc(110, 110, 28, 0, TAU); ctx.stroke();
}, { repeat: false });
function chair(x, z, ry) {
  const g = new THREE.Group(), dark = SD('#2a2c34', { roughness: 0.6 }), metal = SD('#9aa0a8', { metalness: 0.7, roughness: 0.3 });
  g.add(M(roundedBox(0.5, 0.08, 0.5, 0.03).translate(0, 0.48, 0), dark), M(roundedBox(0.48, 0.55, 0.07, 0.03).translate(0, 0.82, -0.24).rotateX(-0.08), dark));
  g.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8).translate(0, 0.27, 0), metal));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.add(M(strut(V(0, 0.07, 0), V(Math.cos(a) * 0.3, 0.04, Math.sin(a) * 0.3), 0.02, 5), metal)); }
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
function desk(x, z, ry, seed) {
  const g = new THREE.Group(), metal = SD('#b8bec6', { metalness: 0.6, roughness: 0.35 });
  g.add(M(roundedBox(1.6, 0.05, 0.8, 0.015).translate(0, 0.74, 0), woodMat('#c89a6a')));
  for (const [lx, lz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) g.add(M(box(0.04, 0.72, 0.04, lx, 0.36, lz), metal));
  g.add(M(box(0.22, 0.02, 0.16, 0.1, 0.775, -0.18), SD('#2a2c34')), M(box(0.04, 0.3, 0.04, 0.1, 0.92, -0.2), SD('#2a2c34')));
  g.add(M(roundedBox(0.66, 0.42, 0.035, 0.01).translate(0.1, 1.18, -0.2), SD('#1a1b20', { roughness: 0.4 })));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.36).translate(0.1, 1.18, -0.181), glow(new THREE.MeshBasicMaterial({ map: screenTex(seed), color: new THREE.Color(1.25, 1.25, 1.25) }), 0.25)));
  g.add(M(roundedBox(0.44, 0.02, 0.14, 0.005).translate(0.1, 0.775, 0.12), SD('#e8e8ec')), M(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 12).translate(-0.55, 0.8, 0.1), SD(['#c8302a', '#f4f2ea', '#2a6ae0'][seed % 3])));
  g.add(M(box(0.22, 0.04, 0.3, -0.45, 0.785, -0.1), SD('#f8f8f4')));
  const part = M(box(1.64, 1.25, 0.05, 0, 0.62, -0.43), SD('#ffffff', { map: fabricTex() })); g.add(part);
  g.add(chair(0.1, 0.55, Math.PI + (hash2(seed, 2) - 0.5) * 0.6));
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
/** An open-plan office in daylight: carpet tiles, a drop ceiling with light panels, a wall of windows on a city, desks with glowing monitors, partitions, chairs, plants, a whiteboard and a water cooler. */
export function buildOffice(world, { seed = 1 } = {}) {
  const s = world.scene, W = 14, D0 = -7, D1 = 5, H = 3.2;
  s.background = new THREE.Color('#cfe4f8');
  const sun = interiorLight(world, { dir: [0.35, 0.55, -0.75], color: '#fff4e2', k: 4.5, hemi: ['#f6f8ff', '#a89880', 2.2], fit: [0, -2, 9] });
  const fill = new THREE.DirectionalLight('#fff6ea', 1.6); fill.position.set(-2, 6, 8); s.add(fill);                // the ceiling panels' spill on faces and furniture fronts
  s.fog = new THREE.FogExp2('#e8eef6', 0.012);
  const ct = carpetTex().clone(); ct.needsUpdate = true; ct.repeat.set(W / 2, (D1 - D0) / 2);
  s.add(M(new THREE.PlaneGeometry(W, D1 - D0).rotateX(-Math.PI / 2).translate(0, 0, (D0 + D1) / 2), SD('#ffffff', { map: ct, roughness: 0.95 }), false, true));
  const cl = ceilingTex().clone(); cl.needsUpdate = true; cl.repeat.set(W / 1.2, (D1 - D0) / 1.2);
  s.add(M(new THREE.PlaneGeometry(W, D1 - D0).rotateX(Math.PI / 2).translate(0, H, (D0 + D1) / 2), SD('#ffffff', { map: cl, roughness: 0.9 }), false, true));
  const panel = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.55) }), 0.35);
  for (let x = -4.8; x <= 4.8; x += 2.4) for (let z = -5.6; z <= 3; z += 2.4) s.add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6).rotateX(Math.PI / 2).translate(x, H - 0.01, z), panel));
  const wallM = SD('#e9e5dc', { roughness: 0.9 }), trim = SD('#f8f6f0', { roughness: 0.6 }), frame = SD('#3a3e46', { metalness: 0.5, roughness: 0.4 });
  for (const sd of [-1, 1]) { s.add(M(box(0.2, H, D1 - D0, sd * W / 2, H / 2, (D0 + D1) / 2), wallM)); s.add(M(box(0.03, 0.12, D1 - D0, sd * (W / 2 - 0.11), 0.06, (D0 + D1) / 2), SD('#6a6a72'))); }
  // the window wall: sill, header, mullions; the city behind it
  s.add(M(box(W, 0.8, 0.25, 0, 0.4, D0), wallM), M(box(W, 0.4, 0.25, 0, H - 0.2, D0), wallM), M(box(W, 0.06, 0.4, 0, 0.83, D0 + 0.1), trim));
  for (let x = -W / 2; x <= W / 2 + 0.01; x += 2.8) s.add(M(box(0.12, H - 1.2, 0.18, x, 0.8 + (H - 1.2) / 2, D0), frame));
  for (let x = -W / 2 + 1.4; x < W / 2; x += 2.8) s.add(M(box(0.05, H - 1.2, 0.08, x, 0.8 + (H - 1.2) / 2, D0), frame));
  const city = new THREE.Mesh(new THREE.PlaneGeometry(60, 30).translate(0, 8, -30), new THREE.MeshBasicMaterial({ map: skylineTex(), fog: false })); s.add(city);
  s.add(new THREE.Mesh(new THREE.PlaneGeometry(W, H - 1.2).translate(0, 0.8 + (H - 1.2) / 2, D0 + 0.02), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, fog: false }))));
  // desks in two rows along the walls, a plant in each corner, a whiteboard, a clock, a water cooler, filing cabinets
  let k = seed;
  for (const x of [-4.6, 4.6]) for (const z of [-4.6, -2.2, 0.2]) s.add(desk(x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, k++));
  const potM = SD('#e8e2d6', { roughness: 0.6 }), tree = realTree(seed + 40, { H: 1.5, crown: 0.6, density: 0.5 }), plants = [{ x: -6.2, z: -6.2, s: 1 }, { x: 6.2, z: -6.2, s: 1.1 }, { x: -6.2, z: 3.8, s: 0.9 }];
  for (const p of plants) s.add(M(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 16).translate(p.x, 0.25, p.z), potM));
  s.add(plant(tree.trunk, barkMat(), plants.map((p) => ({ ...p, y: 0.45 }))), plant(tree.foliage, foliageMat(leafAtlas('summer')), plants.map((p) => ({ ...p, y: 0.45 })), { cast: true }));
  s.add(M(new THREE.PlaneGeometry(2.4, 1.2).rotateY(Math.PI / 2).translate(-W / 2 + 0.12, 1.6, 2.6), SD('#ffffff', { map: whiteboardTex(), roughness: 0.3 }), false, true), M(box(0.05, 1.3, 2.5, -W / 2 + 0.1, 1.6, 2.6), SD('#c0c4cc', { metalness: 0.6 })));
  const clockT = paintedTexture('office-clock', 128, 128, (ctx, w) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(64, 64, 60, 0, TAU); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 8; ctx.stroke(); ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); ctx.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); ctx.stroke(); } ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(64, 28); ctx.moveTo(64, 64); ctx.lineTo(90, 76); ctx.stroke(); }, { repeat: false });
  s.add(M(new THREE.CircleGeometry(0.3, 32).rotateY(-Math.PI / 2).translate(W / 2 - 0.11, 2.4, 2.0), SD('#ffffff', { map: clockT }), false, false));
  const wc = new THREE.Group(); wc.position.set(5.9, 0, 3.6); wc.add(M(roundedBox(0.36, 1.0, 0.36, 0.04).translate(0, 0.5, 0), SD('#eef0f4')), M(new THREE.CylinderGeometry(0.15, 0.15, 0.45, 18).translate(0, 1.25, 0), new THREE.MeshStandardMaterial({ color: '#7ec8ff', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.7 }))); s.add(wc);
  for (let i = 0; i < 3; i++) s.add(M(roundedBox(0.5, 1.3, 0.6, 0.02).translate(-6.6, 0.65, -0.6 + i * 0.55), SD('#9aa0aa', { metalness: 0.5, roughness: 0.4 })));
  s.add(motes({ box: [10, 3, 10], color: '#fff6e0', size: 0.018, n: 120, opacity: 0.5 }));
  return { sun };
}

// ================================================================ the gold mine
const rockNormal = () => normalTex('mine-rock-n', 256, (u, v) => 0.6 * ridged(u * 8, v * 8, 421, 4) + 0.4 * fbm(u * 24, v * 24, 422, 3), 7);
const dirtTex = () => colorTex('mine-dirt', 256, 256, (u, v, x, y) => { const n = fbm(u * 10, v * 10, 431, 4), g = hash2(x, y); let c = lerp3(rgb('#4a3a2a'), rgb('#7a6248'), n); if (g > 0.97) c = lerp3(c, [180, 160, 130], 0.5); return c; });
function nugget(r, seed) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.75 + 0.5 * hash2(i + seed, seed * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); } g.computeVertexNormals(); return g; }
/** A gold mine tunnel by lantern light: a rough rock bore with glinting veins, timber supports, rails and sleepers, an ore cart full of gold, barrels, crates and tools. Runs from z = +6 into the dark toward -z. */
export function buildMine(world, { seed = 1, lamps = 5 } = {}) {
  const s = world.scene; s.background = new THREE.Color('#070504');
  const sun = interiorLight(world, { dir: [0.25, 0.75, 0.6], color: '#ffb874', k: 1.6, hemi: ['#8a6a4a', '#1a120c', 0.5], fit: [0, -1, 8] });
  s.fog = new THREE.FogExp2('#120c08', 0.07);
  // the bore: a half cylinder (radius ~2.5 about y = 0.5) displaced into rock, with gold veins in the vertex colours
  const NZ = 180, NA = 48, Z0 = 6, Z1 = -40, pos = [], col = [], uv = [], idx = [], c = new THREE.Color(), rock = new THREE.Color('#6a5644'), rock2 = new THREE.Color('#3e3228'), gold = new THREE.Color('#ffd24a');
  for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NA; j++) {
    const z = Z0 + (Z1 - Z0) * (i / NZ), a = -0.12 + (Math.PI + 0.24) * (j / NA), r = 2.5 + 0.45 * (fbm(z / 3 + 9, a * 2, 441, 4) - 0.5) * 2 + 0.18 * ridged(z * 1.5, a * 6, 442, 2);
    const x = Math.cos(a) * r * 1.0, y = 0.5 + Math.sin(a) * r * 0.95; pos.push(x, Math.max(-0.05, y), z);
    const vein = smooth(0.62, 0.7, fbm(z / 1.6, a * 3.2, 443, 3)) * smooth(0.3, 1.4, y);
    c.copy(rock2).lerp(rock, fbm(z / 2, a * 4, 444, 3)).lerp(gold, vein * 0.85); col.push(c.r, c.g, c.b); uv.push(z / 2.2, a * 1.3);
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, d = (i + 1) * (NA + 1) + j, e = d + 1; idx.push(a, d, b, b, d, e); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals();
  const rn = rockNormal().clone(); rn.needsUpdate = true;
  s.add(M(bg, SD('#ffffff', { vertexColors: true, normalMap: rn, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.85, metalness: 0.15, side: THREE.DoubleSide }), true, true));
  const dt = dirtTex().clone(); dt.needsUpdate = true; dt.repeat.set(3, 30);
  s.add(M(new THREE.PlaneGeometry(6, Z0 - Z1).rotateX(-Math.PI / 2).translate(0, 0, (Z0 + Z1) / 2), SD('#ffffff', { map: dt, roughness: 0.95 }), false, true));
  // rails and sleepers
  const sl = []; for (let z = Z0; z > Z1; z -= 0.6) sl.push(tinted(box(1.6, 0.08, 0.2, 0, 0.04, z), `#${new THREE.Color('#5a3e26').multiplyScalar(0.8 + 0.4 * hash2(z, 1)).getHexString()}`));
  s.add(M(mergeGeos(sl), SD('#ffffff', { vertexColors: true, roughness: 0.9 })));
  for (const x of [-0.55, 0.55]) s.add(M(box(0.07, 0.1, Z0 - Z1, x, 0.13, (Z0 + Z1) / 2), SD('#8a8a90', { metalness: 0.85, roughness: 0.35 })));
  // timber supports and lamps
  const tim = [], wm = woodMat('#7a5432', { vertexColors: true });
  for (let z = Z0 - 1.5, n = 0; z > Z1; z -= 3.5, n++) {
    for (const x of [-1.9, 1.9]) tim.push(tinted(box(0.24, 2.7, 0.24, x, 1.35, z), '#a8a8a8'));
    tim.push(tinted(box(4.1, 0.26, 0.28, 0, 2.75, z), '#b8b8b8'));
    for (const x of [-1.5, 1.5]) tim.push(tinted(new THREE.BoxGeometry(0.14, 0.7, 0.14).rotateZ(x > 0 ? 0.75 : -0.75).translate(x, 2.45, z), '#a0a0a0'));
    if (n < lamps) { const l = hangLamp({ light: 9, range: 9 }); l.position.set(n % 2 ? 1.2 : -1.2, 2.6, z + 0.2); s.add(l); s.add(M(strut(V(n % 2 ? 1.2 : -1.2, 2.62, z + 0.2), V(n % 2 ? 1.2 : -1.2, 2.75, z), 0.008, 4), L('#222'), false, false)); }
  }
  s.add(M(mergeGeos(tim), wm));
  // the ore cart, full of gold, on the rails
  const cart = new THREE.Group(); cart.position.set(0, 0, -2.6);
  const iron = SD('#4a4a52', { metalness: 0.7, roughness: 0.45 }), plank = woodMat('#6a4a2a');
  cart.add(M(box(1.3, 0.62, 1.7, 0, 0.62, 0), plank)); cart.add(M(box(1.36, 0.06, 1.76, 0, 0.95, 0), iron), M(box(1.36, 0.06, 1.76, 0, 0.34, 0), iron));
  for (const x of [-0.55, 0.55]) for (const z of [-0.55, 0.55]) cart.add(M(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 16).rotateZ(Math.PI / 2).translate(x, 0.2, z), iron));
  const goldM = new THREE.MeshStandardMaterial({ color: '#ffcf3a', metalness: 0.95, roughness: 0.28, emissive: '#3a2400' }), R = rng(seed), ng = [];
  for (let i = 0; i < 46; i++) ng.push(nugget(0.08 + R() * 0.1, i).translate((R() - 0.5) * 1.1, 0.93 + R() * 0.18, (R() - 0.5) * 1.5));
  cart.add(M(mergeGeos(ng.map((g) => tinted(g, '#ffffff'))), goldM)); s.add(cart);
  const floorGold = []; for (let i = 0; i < 26; i++) floorGold.push(tinted(nugget(0.04 + R() * 0.05, 100 + i).translate((R() - 0.5) * 3, 0.04, 2 - R() * 10), '#ffffff')); s.add(M(mergeGeos(floorGold), goldM));
  // barrels, crates, a pickaxe and a shovel against the wall
  const barrelG = new THREE.CylinderGeometry(0.32, 0.32, 0.85, 18, 4), bp = barrelG.attributes.position; for (let i = 0; i < bp.count; i++) { const k = 1 + 0.12 * Math.cos((bp.getY(i) / 0.85) * Math.PI); bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); } barrelG.computeVertexNormals();
  for (const [x, z] of [[1.5, 1.2], [1.6, 0.4], [-1.6, -5.5]]) { s.add(M(barrelG.clone().translate(x, 0.43, z), woodMat('#7a5030'))); for (const y of [0.15, 0.7]) s.add(M(new THREE.TorusGeometry(0.34, 0.02, 6, 24).rotateX(Math.PI / 2).translate(x, y, z), iron)); }
  for (const [x, z, sz] of [[-1.55, 1.6, 0.6], [-1.5, 1.0, 0.5], [-1.55, 1.3, 0.45]]) s.add(M(box(sz, sz, sz, x, sz / 2 + (z === 1.3 ? 0.6 : 0), z), woodMat('#9a7040')));
  const pick = new THREE.Group(); pick.add(M(taperTube([V(0, 0, 0), V(0, 0.9, 0)], 0.025, 0.022, { radial: 6, tub: 2, shade: '#8a6a44' }), SD('#ffffff', { vertexColors: true }))); pick.add(M(new THREE.BoxGeometry(0.6, 0.05, 0.05).translate(0, 0.9, 0), iron)); pick.position.set(1.75, 0, -0.6); pick.rotation.set(0, 0.3, 0.35); s.add(pick);
  s.add(motes({ box: [6, 3, 10], color: '#ffd9a0', size: 0.022, n: 160, opacity: 0.55 }));
  return { sun, cart };
}

// ================================================================ the ship deck
const plankTex = () => colorTex('ship-planks', 256, 512, (u, v, x, y) => { const row = Math.floor(u * 8), f = (u * 8) % 1, seam = f < 0.04 ? 0.45 : 1, end = ((v * 3 + row * 0.37) % 1) < 0.008 ? 0.5 : 1, grain = 0.88 + 0.12 * Math.sin(v * 140 + fbm(u * 8, v * 20, 451, 2) * 9), nail = (Math.abs(f - 0.5) < 0.06 && ((v * 3 + row * 0.37) % 1) < 0.03) ? 0.45 : 1; const base = lerp3(rgb('#8a6a48'), rgb('#b08a60'), hash2(row, 7)); return base.map((k) => k * seam * end * grain * nail); });
const canvasTex = () => colorTex('ship-sail', 256, 256, (u, v, x, y) => { const seam = (x % 42 < 2) ? 0.82 : 1, n = 0.92 + 0.08 * fbm(u * 16, v * 16, 461, 2); return [244 * seam * n, 236 * seam * n, 216 * seam * n]; });
function cannon() {
  const g = new THREE.Group(), iron = SD('#26262c', { metalness: 0.8, roughness: 0.4 }), wood = woodMat('#6a4428');
  g.add(M(new THREE.CylinderGeometry(0.14, 0.2, 1.5, 18).rotateZ(Math.PI / 2).translate(0.2, 0.55, 0), iron));
  for (const x of [-0.45, 0.1, 0.85]) g.add(M(new THREE.TorusGeometry(0.19, 0.03, 6, 18).rotateY(Math.PI / 2).translate(x, 0.55, 0), iron));
  g.add(M(box(0.9, 0.3, 0.6, -0.1, 0.32, 0), wood)); for (const x of [-0.4, 0.25]) for (const z of [-0.33, 0.33]) g.add(M(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14).rotateX(Math.PI / 2).translate(x, 0.14, z), wood));
  return g;
}
/** A sailing-ship deck at sea: planked deck with nails, bulwarks and rails, cannons, a mast with yards, bellied sails and rigging, a ship's wheel, barrels and cannonballs; open sea and sky all round. `sunset` for an evening light. The bow points toward -z. */
export function buildShipDeck(world, { sunset = false, seed = 1 } = {}) {
  const s = world.scene;
  s.add(makeSky(sunset ? { zenith: '#4b36c9', horizon: '#ff9a86' } : { zenith: '#2468e0', horizon: '#cfe6f8' }));
  s.fog = new THREE.FogExp2(sunset ? '#f0a090' : '#cfe2f2', 0.004);
  const { sun } = sunset ? addDaylight(s, { dir: [-0.4, 0.3, -0.85], sun: 2.6, hemi: 1.6, color: '#ffb07a', sky: '#c9a2ff', ground: '#b8706a' }) : addDaylight(s, { dir: [-0.45, 0.78, 0.4] }); world.sun = sun; world.grade = sunset ? 'exterior' : 'exterior';
  fitSun(sun, [0, -3], 12);
  s.add(cloudSprites(Array.from({ length: 22 }, (_, i) => ({ pos: [(hash2(i, 1) - 0.5) * 1200, 60 + hash2(i, 2) * 90, -250 - hash2(i, 3) * 400], size: 90 + hash2(i, 4) * 140, v: i % 3 })), { warm: sunset, tint: sunset ? '#ffd0c8' : '#ffffff', opacity: 0.92 }));
  // sea
  const wn = normalTex('ship-sea-n', 256, (u, v) => 0.55 * fbm(u * 8, v * 8, 471, 4) + 0.45 * (0.5 + 0.5 * Math.sin((v * 6 + fbm(u * 4, v * 4, 472, 2) * 1.5) * TAU)), 4).clone(); wn.needsUpdate = true; wn.repeat.set(160, 160);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2).translate(0, -1.6, 0), new THREE.MeshStandardMaterial({ color: sunset ? '#4a3a8a' : '#1d5aa8', roughness: 0.2, metalness: 0.15, normalMap: wn, normalScale: new THREE.Vector2(0.5, 0.5), emissive: sunset ? '#2a1450' : '#082048' })); s.add(sea);
  const hull = woodMat('#5a3a22'); s.add(M(box(7.8, 1.8, 22, 0, -0.95, -4), hull));
  // deck
  const pt = plankTex().clone(); pt.needsUpdate = true; pt.repeat.set(3.5, 7);
  s.add(M(new THREE.PlaneGeometry(7.2, 22).rotateX(-Math.PI / 2).translate(0, 0, -4), SD('#ffffff', { map: pt, roughness: 0.8 }), false, true));
  const bw = woodMat('#6a4428');
  for (const sd of [-1, 1]) { s.add(M(box(0.22, 0.95, 22, sd * 3.72, 0.475, -4), bw), M(box(0.36, 0.1, 22, sd * 3.72, 1.0, -4), woodMat('#8a5a34'))); for (let z = 6.5; z > -15; z -= 1.6) s.add(M(box(0.14, 0.95, 0.14, sd * 3.55, 0.475, z), bw)); }
  for (const sd of [-1, 1]) for (const z of [-1.5, -5.5, -9.5]) { const c = cannon(); c.position.set(sd * 2.7, 0, z); c.rotation.y = sd > 0 ? 0 : Math.PI; s.add(c); }
  // mast, yards, sails, rigging
  const mz = -6.5, mastH = 15;
  s.add(M(taperTube([V(0, 0, mz), V(0, mastH, mz)], 0.3, 0.16, { radial: 14, tub: 4, shade: '#a07a50' }), barkMat({ roughness: 0.8 })));
  const sailT = canvasTex().clone(); sailT.needsUpdate = true;
  for (const [y, w, h] of [[5.8, 7.2, 3.6], [10.0, 5.6, 3.0]]) {
    s.add(M(new THREE.CylinderGeometry(0.1, 0.1, w + 0.8, 10).rotateZ(Math.PI / 2).translate(0, y + h / 2 + 0.1, mz + 0.25), SD('#8a6038')));
    const sg = new THREE.PlaneGeometry(w, h, 16, 10), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const u = sp.getX(i) / (w / 2), v = sp.getY(i) / (h / 2); sp.setZ(i, 0.9 * (1 - u * u) * (1 - 0.35 * v * v)); } sg.computeVertexNormals();
    s.add(M(sg.translate(0, y, mz + 0.35), SD('#ffffff', { map: sailT, roughness: 0.9, side: THREE.DoubleSide })));
  }
  const ropeM = SD('#3a2e22', { roughness: 0.9 }), ropes = [];
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const z = mz + 1.2 - i * 0.8, top = V(0, mastH - 1.5, mz), bot = V(sd * 3.7, 1.0, z); ropes.push(strut(bot, top, 0.018, 4)); }
  for (const sd of [-1, 1]) for (let j = 1; j < 12; j++) { const u = j / 12, a = V(sd * 3.7 * (1 - u), 1.0 + (mastH - 2.5) * u, mz + 1.2 * (1 - u)), b = V(sd * 3.7 * (1 - u), 1.0 + (mastH - 2.5) * u, mz - 1.2 * (1 - u)); ropes.push(strut(a, b, 0.012, 4)); }
  ropes.push(strut(V(0, mastH - 0.5, mz), V(0, 1.2, -15.5), 0.02, 4), strut(V(0, mastH - 0.5, mz), V(0, 1.2, 6.5), 0.02, 4));
  s.add(M(mergeGeos(ropes.map((g) => tinted(g, '#ffffff'))), ropeM, true, false));
  // ship's wheel near the stern, barrels, cannonballs, a coil of rope
  const helm = new THREE.Group(); helm.position.set(0, 0, 4.5); const hw = woodMat('#7a4a28');
  helm.add(M(box(0.3, 1.0, 0.3, 0, 0.5, 0), hw), M(new THREE.TorusGeometry(0.55, 0.05, 8, 28).translate(0, 1.25, 0.2), hw));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; helm.add(M(strut(V(0, 1.25, 0.2), V(Math.cos(a) * 0.78, 1.25 + Math.sin(a) * 0.78, 0.2), 0.025, 5), hw)); }
  s.add(helm);
  const iron = SD('#202026', { metalness: 0.8, roughness: 0.4 }), balls = [];
  for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 3 - l; j++) balls.push(tinted(new THREE.SphereGeometry(0.1, 12, 8).translate(-2.4 + i * 0.2 + l * 0.1, 0.1 + l * 0.17, 1.8 + j * 0.2 + l * 0.1), '#ffffff'));
  s.add(M(mergeGeos(balls), iron));
  const barrelG = new THREE.CylinderGeometry(0.32, 0.32, 0.85, 18, 4), bp = barrelG.attributes.position; for (let i = 0; i < bp.count; i++) { const k = 1 + 0.12 * Math.cos((bp.getY(i) / 0.85) * Math.PI); bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); } barrelG.computeVertexNormals();
  for (const [x, z] of [[2.6, 3.4], [2.9, 2.7], [-2.8, -3.6]]) { s.add(M(barrelG.clone().translate(x, 0.43, z), woodMat('#7a5030'))); for (const y of [0.15, 0.7]) s.add(M(new THREE.TorusGeometry(0.34, 0.02, 6, 24).rotateX(Math.PI / 2).translate(x, y, z), iron)); }
  s.add(M(new THREE.TorusGeometry(0.3, 0.06, 8, 24).rotateX(Math.PI / 2).translate(-2.6, 0.06, 4.0), SD('#b89a6a', { roughness: 0.95 })), M(new THREE.TorusGeometry(0.2, 0.06, 8, 20).rotateX(Math.PI / 2).translate(-2.6, 0.17, 4.0), SD('#b89a6a', { roughness: 0.95 })));
  world.onUpdate((t) => { wn.offset.set(t * 0.01, t * 0.025); });
  return { sun };
}
