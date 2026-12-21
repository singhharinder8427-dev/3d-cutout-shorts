// Props and sets for "Why Four Soldiers Could Lift a Tank" (the Ghost Army, 1944–45). Code-built: a Normandy field and lane,
// the Rhine by day, night and dawn, a map tent, a German watchtower and gun pit, a pontoon bridge, a records office and a stage.
// Units are metres; tanks and trucks point their noses toward +x; the camera usually looks toward -z.
import * as THREE from 'three';
import { addDaylight, fitSun } from '../../sets.js';
import { barkMat, cloudSprites, colorTex, fbm, foliageMat, grassTufts, leafAtlas, mergeGeos, normalTex, plant, realTree, smokePlume } from '../../nature.js';
import { blendKeepAlpha, glow } from '../../core.js';
import { makeSky } from '../../sky.js';
import { paintedTexture, rng, woodTexture } from '../../textures.js';
import { roundedBox } from '../../geom.js';
import { soundRings, strut } from '../../fx.js';

const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
const vcol = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const tinted = (g, h) => vcol(g, (c) => c.set(h));
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const woodM = (hex) => { const t = woodTexture().clone(); t.needsUpdate = true; return SD(hex, { map: t, roughness: 0.85 }); };

// ================================================================ textures
const grassTex = () => colorTex('ga-grass', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 31, 4), m = fbm(u * 40, v * 40, 41, 2), blade = hash(x, Math.floor(y / 3)) > 0.6 ? 1 : 0; let c = lerp3(rgb('#4a7a2a'), rgb('#8ab848'), n); c = lerp3(c, rgb('#335a1e'), 0.35 * blade * m); if (hash(Math.floor(x / 4), Math.floor(y / 4)) > 0.997) c = rgb(hash(x, y) > 0.5 ? '#fff6c8' : '#ffd84a'); return c; });
const dirtTex = () => colorTex('ga-dirt', 256, 256, (u, v, x, y) => { const n = fbm(u * 10, v * 10, 51, 4); const c = lerp3(rgb('#7a6248'), rgb('#a8906c'), n); return hash(x, y) > 0.97 ? lerp3(c, [200, 190, 170], 0.5) : c; });
const waterN = () => normalTex('ga-water-n', 256, (u, v) => 0.55 * fbm(u * 8, v * 8, 61, 4) + 0.45 * (0.5 + 0.5 * Math.sin((v * 6 + fbm(u * 4, v * 4, 62, 2) * 1.5) * TAU)), 4);
const stoneTex = () => colorTex('ga-stone', 256, 256, (u, v, x, y) => { const row = Math.floor(v * 6), off = row % 2 ? 0.5 : 0, st = Math.floor(u * 4 + off), f = (v * 6) % 1, g = (u * 4 + off) % 1; const base = lerp3(rgb('#8a7e6a'), rgb('#c2b49a'), hash(st, row)); const mortar = f < 0.07 || g < 0.04 ? 0.55 : 1; return base.map((k) => k * mortar * (0.85 + 0.15 * fbm(u * 16, v * 16, 71, 2))); });
const slateTex = () => colorTex('ga-slate', 256, 256, (u, v) => { const row = Math.floor(v * 10), off = row % 2 ? 0.5 : 0, t = Math.floor(u * 8 + off), f = (v * 10) % 1; const base = lerp3(rgb('#3a3e48'), rgb('#5a5e6a'), hash(t, row)); return base.map((k) => k * (f > 0.86 ? 0.6 : 1)); });
const canvasTex = () => colorTex('ga-canvas', 256, 256, (u, v, x, y) => { const w = (x + y) % 3 ? 1 : 0.94; return lerp3(rgb('#6a6a44'), rgb('#8a8a5a'), fbm(u * 12, v * 12, 81, 3)).map((k) => k * w); });
const starTex = () => paintedTexture('ga-star', 128, 128, (ctx, w) => { ctx.clearRect(0, 0, w, w); ctx.fillStyle = '#f4f2e6'; ctx.beginPath(); ctx.arc(64, 64, 58, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#f4f2e6'; ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 50; ctx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }, { repeat: false });
const mapTex = () => paintedTexture('ga-map', 1024, 768, (ctx, w, h) => {
  ctx.fillStyle = '#e8dcb4'; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(110,150,80,0.35)'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(80 + (i * 197) % 900, 60 + (i * 113) % 650, 60 + (i % 4) * 25, 35 + (i % 3) * 20, i, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2a6ad8'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(640, -10); ctx.bezierCurveTo(560, 200, 720, 380, 610, 560); ctx.bezierCurveTo(560, 660, 640, 720, 600, 780); ctx.stroke();
  ctx.fillStyle = '#1a3a8a'; ctx.font = '900 58px Montserrat, sans-serif'; ctx.save(); ctx.translate(700, 330); ctx.rotate(1.25); ctx.fillText('RHINE', 0, 0); ctx.restore();
  ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(150, 600); ctx.quadraticCurveTo(380, 520, 560, 300); ctx.stroke();
  ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.moveTo(585, 268); ctx.lineTo(520, 290); ctx.lineTo(565, 340); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, i * 70); ctx.lineTo(w, i * 70); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 90, 0); ctx.lineTo(i * 90, h); ctx.stroke(); }
  ctx.fillStyle = '#3a3a3a'; ctx.font = '700 26px Montserrat, sans-serif'; ctx.fillText('WESEL', 520, 250); ctx.fillText('DÜSSELDORF', 470, 640);
}, { repeat: false });
const folderTex = () => paintedTexture('ga-folder', 512, 384, (ctx, w, h) => {
  ctx.fillStyle = '#d8b878'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(80,50,20,0.4)'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = '#2a2a2a'; ctx.font = '900 54px Montserrat, sans-serif'; ctx.fillText('GHOST ARMY', 40, 110); ctx.font = '700 28px Montserrat, sans-serif'; ctx.fillText('23rd HQ SPECIAL TROOPS', 40, 160);
  ctx.fillStyle = '#2a2a2a'; ctx.font = '700 24px Montserrat, sans-serif'; ctx.fillText('RHINE DECEPTION · MARCH 1945', 40, 205);
}, { repeat: false });
const stampTex = () => paintedTexture('ga-stamp', 512, 160, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28); ctx.fillStyle = '#c8202a'; ctx.font = '900 86px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TOP SECRET', w / 2, h / 2 + 4);
  ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { const x = (hash(i, 1) * w) | 0, y = (hash(i, 2) * h) | 0; ctx.fillRect(x, y, 3 + hash(i, 3) * 6, 2 + hash(i, 4) * 4); }
}, { repeat: false });
const calendarTex = (year) => paintedTexture(`ga-cal-${year}`, 256, 320, (ctx, w, h) => {
  ctx.fillStyle = '#fbfaf4'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c8302a'; ctx.fillRect(0, 0, w, 90); ctx.fillStyle = '#fff'; ctx.font = '900 64px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(year), w / 2, 70);
  ctx.fillStyle = '#333'; ctx.font = '700 20px Montserrat, sans-serif'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillText(String(1 + r * 7 + c), 22 + c * 35, 130 + r * 40);
}, { repeat: false });
const velvetTex = () => colorTex('ga-velvet', 256, 256, (u, v) => { const fold = 0.65 + 0.35 * Math.cos(u * TAU * 6); return lerp3(rgb('#4a0a12'), rgb('#c8202a'), fold * (0.85 + 0.15 * fbm(u * 8, v * 16, 91, 2))); });

// ================================================================ skies and light
/** Day, night or dawn sky with clouds, fog and the key light (world.sun). */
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
/** Indoor key light (cards take their key from it) with a fill and the interior grade. */
export function indoor(w, { dir = [0.4, 0.8, 0.5], color = '#ffe2b8', k = 3, hemi = ['#ffe8cc', '#4a3a2a', 1.0], fit = [0, 0, 7] } = {}) {
  const s = w.scene, sun = new THREE.DirectionalLight(color, k); sun.userData.dir = V(...dir).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  s.add(sun, sun.target); fitSun(sun, [fit[0], fit[1]], fit[2]); s.add(new THREE.HemisphereLight(...hemi)); w.sun = sun; w.grade = 'interior'; return sun;
}

// ================================================================ ground: fields, lanes, rivers
/** Rolling grass with hedgerow banks; `river` = { z, width } cuts a river along x; `lane` = { z, width } lays a dirt track along x. */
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
/** Hedgerows and trees: a row of bushy leaf-card shrubs along x at `z`, with taller trees mixed in. */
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
/** A Normandy stone farmhouse with a slate roof, a chimney, shutters and a door. */
export function farmhouse() {
  const g = new THREE.Group(), st = stoneTex().clone(), sl = slateTex().clone(); st.needsUpdate = sl.needsUpdate = true; st.repeat.set(3, 2); sl.repeat.set(4, 2);
  g.add(M(box(9, 4.2, 6, 0, 2.1, 0), SD('#ffffff', { map: st, roughness: 0.95 })));
  for (const sd of [-1, 1]) { const r = M(box(10, 0.25, 4.3), SD('#ffffff', { map: sl, roughness: 0.7 })); r.position.set(0, 5.35, sd * 1.6); r.rotation.x = -sd * 0.72; g.add(r); }
  const gable = new THREE.Shape(); gable.moveTo(-3, 0); gable.lineTo(3, 0); gable.lineTo(0, 2.7); gable.closePath();
  for (const x of [-4.5, 4.5]) g.add(M(new THREE.ExtrudeGeometry(gable, { depth: 0.3, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - 0.15, 4.2, 0), SD('#ffffff', { map: st })));
  g.add(M(box(0.9, 2.4, 0.9, 3, 6.4, -1), SD('#ffffff', { map: st })));
  for (const x of [-2.5, 2.5]) { g.add(M(box(1.1, 1.3, 0.1, x, 2.6, 3.02), SD('#2a3a4a', { roughness: 0.2, metalness: 0.3 }))); for (const sx of [-1, 1]) g.add(M(box(0.55, 1.4, 0.08, x + sx * 0.85, 2.6, 3.06), SD('#3a6a4a'))); }
  g.add(M(box(1.2, 2.2, 0.12, 0, 1.1, 3.03), woodM('#6a4a2a')));
  return g;
}

// ================================================================ vehicles
/** An M4 Sherman, nose toward +x, ~5.9 m long. `rubber` makes the inflatable decoy (shiny, soft, can deflate). */
export function sherman({ rubber = false, color = rubber ? '#7d8c4c' : '#6b7744' } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = rubber ? new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.02 }) : SD(color, { roughness: 0.62, metalness: 0.18 });
  const dark = SD(rubber ? '#66703f' : '#3a3c30', { roughness: rubber ? 0.4 : 0.8 }), r = rubber ? 0.28 : 0.08;
  body.add(M(roundedBox(5.0, 0.9, 2.5, r).translate(0, 1.2, 0), paint));
  const glacis = M(roundedBox(1.5, 0.9, 2.45, r), paint); glacis.position.set(2.45, 1.15, 0); glacis.rotation.z = -0.95; body.add(glacis);
  body.add(M(roundedBox(4.4, 0.55, 2.4, r).translate(-0.3, 1.85, 0), paint));
  const turret = new THREE.Group(); turret.position.set(-0.25, 2.1, 0);
  turret.add(M(new THREE.SphereGeometry(1, 28, 16, 0, TAU, 0, Math.PI / 2).scale(1.25, 0.85, 1.1), paint));
  turret.add(M(roundedBox(0.5, 0.55, 0.9, r * 0.6).translate(1.15, 0.3, 0), paint));
  turret.add(M(new THREE.CylinderGeometry(0.09, 0.11, 2.8, 14).rotateZ(Math.PI / 2).translate(2.7, 0.3, 0), rubber ? paint : SD('#44482e', { metalness: 0.3, roughness: 0.5 })));
  turret.add(M(new THREE.CylinderGeometry(0.34, 0.36, 0.14, 18).translate(-0.3, 0.86, 0.25), paint));
  body.add(turret); g.userData.turret = turret;
  const wheels = [];
  for (const sd of [-1, 1]) {
    body.add(M(roundedBox(5.9, 1.0, 0.5, 0.3).translate(-0.05, 0.55, sd * 1.35), dark));
    for (let i = 0; i < 6; i++) { const wh = M(new THREE.CylinderGeometry(0.33, 0.33, 0.12, 16).rotateX(Math.PI / 2).translate(-2.25 + i * 0.85, 0.42, sd * 1.62), SD(rubber ? '#4a4e36' : '#3a3c32', { metalness: rubber ? 0 : 0.3 })); body.add(wh); wheels.push(wh); }
  }
  const sm = L('#ffffff', { map: starTex(), alphaTest: 0.5 });
  for (const sd of [-1, 1]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), sm); st.position.set(-0.2, 1.25, sd * 1.265); if (sd < 0) st.rotation.y = Math.PI; body.add(st); }
  const stt = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), sm); stt.position.set(-0.5, 2.97, 0); stt.rotation.x = -Math.PI / 2; body.add(stt);
  g.userData.inflate = 1;
  /** Inflation 0 (a flat sheet) … 1 (full), with a rubbery wobble as it fills. */
  g.userData.setInflate = (k, t = 0) => { const e = Math.max(0.04, k), wob = rubber ? 0.025 * Math.sin(t * 9) * (1 - Math.min(1, k)) + 0.012 * Math.sin(t * 3.1) : 0; body.scale.set(0.96 + 0.04 * e + wob, e + wob * 2, 0.92 + 0.08 * e - wob); };
  return g;
}
/** A GMC army truck with a canvas-covered bed, nose toward +x (~6.7 m); `tailgate` lowers a step at the rear (top at y = 1.19, x −3.21 … −3.83). */
export function armyTruck({ color = '#6b7744', tailgate = false } = {}) {
  const g = new THREE.Group(), paint = SD(color, { roughness: 0.65, metalness: 0.15 }), dark = SD('#1e2018');
  if (tailgate) { g.add(M(box(0.62, 0.07, 2.1, -3.52, 1.155, 0), paint)); for (const sd of [-1, 1]) g.add(M(strut(V(-3.83, 1.16, sd * 1.0), V(-3.2, 1.95, sd * 1.0), 0.012, 4), SD('#3a3a3a', { metalness: 0.8 }))); }
  g.add(M(box(6.4, 0.3, 2.2, 0, 1.0, 0), dark));
  g.add(M(roundedBox(1.7, 1.0, 2.0, 0.08).translate(2.6, 1.6, 0), paint), M(roundedBox(1.4, 1.5, 2.2, 0.1).translate(1.3, 2.0, 0), paint));
  g.add(M(box(0.06, 0.55, 1.8, 2.02, 2.35, 0), SD('#8ab0c8', { roughness: 0.1, metalness: 0.4 })));
  g.add(M(box(3.6, 0.9, 2.3, -1.4, 1.6, 0), paint));
  const ct = canvasTex().clone(); ct.needsUpdate = true;
  g.add(M(new THREE.CylinderGeometry(1.2, 1.2, 3.6, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(-1.4, 2.05, 0).scale(1, 0.8, 0.95), SD('#ffffff', { map: ct, roughness: 0.95, side: THREE.DoubleSide })));
  for (const x of [2.5, -0.8, -2.2]) for (const sd of [-1, 1]) g.add(M(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18).rotateX(Math.PI / 2).translate(x, 0.5, sd * 1.0), dark));
  const sm = L('#ffffff', { map: starTex(), alphaTest: 0.5 });
  for (const sd of [-1, 1]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), sm); st.position.set(1.3, 2.0, sd * 1.115); if (sd < 0) st.rotation.y = Math.PI; g.add(st); }
  return g;
}
/** The loudspeaker truck: an army truck with three big horn speakers on a rack. */
export function speakerTruck() {
  const g = armyTruck(), horn = SD('#9a9e88', { roughness: 0.35, metalness: 0.55, side: THREE.DoubleSide }), cones = [];
  g.children.filter((c) => c.geometry && c.geometry.type === 'CylinderGeometry' && c.material.map).forEach((c) => { c.visible = false; });
  g.add(M(box(3.4, 0.12, 2.2, -1.4, 2.1, 0), horn));
  for (const [z, s] of [[-0.7, 1], [0.7, 1], [0, 1.25]]) { const h = new THREE.Group(); h.add(M(new THREE.CylinderGeometry(0.55 * s, 0.16 * s, 1.3 * s, 22, 1, true).rotateZ(Math.PI / 2).translate(0.6 * s, 0, 0), horn)); h.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 12).rotateZ(Math.PI / 2).translate(-0.2, 0, 0), horn)); h.position.set(-1.2, 2.75 + (s > 1 ? 0.6 : 0), z); h.rotation.y = Math.PI / 2 - 0.25; g.add(h); cones.push(h); }
  g.userData.cones = cones; return g;
}
/** A German anti-tank gun: long barrel, shield, split trail and wheels; `aim(radians)` turns it. Barrel toward +x. */
export function germanGun() {
  const g = new THREE.Group(), top = new THREE.Group(), grey = SD('#5a5e56', { roughness: 0.6, metalness: 0.25 });
  top.add(M(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 14).rotateZ(Math.PI / 2).translate(2.3, 1.05, 0), grey), M(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 12).rotateZ(Math.PI / 2).translate(4.4, 1.05, 0), grey));
  top.add(M(box(0.08, 1.2, 2.0, 0.4, 1.05, 0), grey), M(roundedBox(0.9, 0.45, 0.5, 0.06).translate(0.1, 1.0, 0), grey));
  g.add(top); g.userData.top = top;
  for (const sd of [-1, 1]) { g.add(M(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 18).rotateX(Math.PI / 2).translate(0.1, 0.45, sd * 0.85), SD('#2a2c28'))); g.add(M(strut(V(0.1, 0.45, sd * 0.4), V(-2.6, 0.08, sd * 1.4), 0.07, 6), grey)); }
  g.userData.aim = (a) => { top.rotation.y = a; };
  return g;
}
export function sandbags(r = 3.2, n = 26, y = 0) {
  const parts = [];
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n; i++) { const a = (i + (layer % 2) * 0.5) / n * TAU * 0.75 - Math.PI * 0.375 - Math.PI / 2; parts.push(tinted(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8).rotateZ(Math.PI / 2).rotateY(-a).translate(Math.cos(a) * r, y + 0.2 + layer * 0.34, Math.sin(a) * r), `#${new THREE.Color('#a89a72').multiplyScalar(0.85 + 0.25 * hash(i, layer)).getHexString()}`)); }
  return M(mergeGeos(parts), SD('#ffffff', { vertexColors: true, roughness: 0.95 }));
}
/** A pontoon bridge across a river along z, deck at y ≈ 0.25, from z0 to z1. */
export function pontoonBridge(z0, z1) {
  const g = new THREE.Group(), boat = SD('#3a4030', { roughness: 0.6, metalness: 0.2 }), parts = [];
  for (let z = z0; z < z1; z += 2.4) g.add(M(roundedBox(4.6, 0.8, 1.6, 0.3).translate(0, -0.25, z), boat));
  for (let z = z0 - 1; z < z1 + 1; z += 0.32) parts.push(tinted(box(4.4, 0.08, 0.28, 0, 0.22, z), `#${new THREE.Color('#7a5a3a').multiplyScalar(0.8 + 0.35 * hash(z, 2)).getHexString()}`));
  g.add(M(mergeGeos(parts), woodM('#ffffff')));
  for (const x of [-2.3, 2.3]) g.add(M(new THREE.CylinderGeometry(0.03, 0.03, z1 - z0 + 2, 6).rotateX(Math.PI / 2).translate(x, 0.9, (z0 + z1) / 2), SD('#b8a070')));
  return g;
}

// ================================================================ small props
export function footPump() {
  const g = new THREE.Group(), red = SD('#9a2a22', { roughness: 0.45, metalness: 0.2 }), black = SD('#1e1e22', { roughness: 0.6 });
  const base = new THREE.Group(); base.position.x = -0.1; g.add(base);
  base.add(M(roundedBox(0.36, 0.03, 0.2, 0.01).translate(0, 0.015, 0), black));
  const bell = M(new THREE.CylinderGeometry(0.075, 0.08, 1, 16).translate(0, 0.5, 0), red); bell.position.set(0.02, 0.03, 0); base.add(bell);
  const pedal = new THREE.Group(); pedal.position.set(-0.16, 0.045, 0); base.add(pedal);
  pedal.add(M(roundedBox(0.34, 0.024, 0.18, 0.008).translate(0.17, 0, 0), black), M(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8).rotateX(Math.PI / 2), SD('#8a8a90', { metalness: 0.8 })));
  /** footY: the height of the sole above the ground (the pedal sits just under it, 0.05 … 0.14 m). */
  g.userData.press = (footY) => { const top = Math.min(0.14, Math.max(0.05, footY - 0.012)); const ang = Math.atan2(top - 0.045, 0.26); pedal.rotation.z = ang; bell.scale.y = Math.max(0.01, 0.045 + 0.18 * Math.tan(ang) - 0.045); };
  g.userData.nozzle = V(-0.1 + 0.02, 0.06, 0.09);
  g.userData.press(0.14); return g;
}
/** A cartoon safety pin, ~16 cm: the coil at the bottom, a straight wire and the pin wire up to the clasp head; long axis +y.
 *  The origin is the middle of the wires, where a hand closes on it (card.hold puts the fist there). */
export function safetyPin() {
  const g = new THREE.Group(), steel = SD('#e8eef6', { roughness: 0.12, metalness: 0.95 }), r = 0.0042, o = -0.075;
  g.add(M(new THREE.TorusGeometry(0.014, r, 6, 18).translate(0, 0.012 + o, 0), steel));
  g.add(M(strut(V(-0.013, 0.014 + o, 0), V(-0.016, 0.142 + o, 0), r, 6), steel), M(strut(V(0.013, 0.016 + o, 0.002), V(0.009, 0.135 + o, 0.002), r * 0.9, 6), steel));
  g.add(M(roundedBox(0.046, 0.03, 0.016, 0.006).translate(-0.004, 0.148 + o, 0), steel));
  return g;
}
export function bicycle() {
  const g = new THREE.Group(), frame = SD('#2a4a8a', { roughness: 0.4, metalness: 0.4 }), tyre = SD('#1a1a1a');
  for (const x of [-0.55, 0.55]) g.add(M(new THREE.TorusGeometry(0.33, 0.025, 8, 28).translate(x, 0.35, 0), tyre));
  const P = (x, y) => V(x, y, 0);
  for (const [a, b] of [[P(-0.55, 0.35), P(0, 0.35)], [P(0, 0.35), P(-0.15, 0.85)], [P(-0.55, 0.35), P(-0.15, 0.85)], [P(-0.15, 0.85), P(0.42, 0.85)], [P(0, 0.35), P(0.42, 0.85)], [P(0.42, 0.85), P(0.55, 0.35)], [P(0.42, 0.85), P(0.38, 1.02)]]) g.add(M(strut(a, b, 0.018, 6), frame));
  g.add(M(strut(V(0.38, 1.02, -0.25), V(0.38, 1.02, 0.25), 0.015, 6), SD('#bbb', { metalness: 0.8 })), M(roundedBox(0.22, 0.05, 0.12, 0.02).translate(-0.17, 0.9, 0), SD('#4a2a1a')));
  return g;
}
/** Field binoculars held at the eyes: tubes along +z (toward whoever they look at), side by side in x; origin between them;
 *  `userData.grips` are the two tube bottoms (card.hold draws the fists there). */
export function binoculars() {
  const g = new THREE.Group(), m = SD('#2a2a30', { roughness: 0.4, metalness: 0.4 }), rim = SD('#8a8a90', { metalness: 0.8, roughness: 0.3 }), glass = SD('#6aa0d8', { roughness: 0.05, metalness: 0.6 });
  for (const x of [-0.048, 0.048]) { g.add(M(new THREE.CylinderGeometry(0.034, 0.042, 0.17, 14).rotateX(Math.PI / 2).translate(x, 0, 0), m), M(new THREE.TorusGeometry(0.042, 0.007, 6, 16).translate(x, 0, 0.086), rim), M(new THREE.CircleGeometry(0.036, 16).translate(x, 0, 0.088), glass)); }
  g.add(M(new THREE.BoxGeometry(0.06, 0.02, 0.06), m)); g.userData.grips = [[-0.068, -0.064], [0.068, -0.064]]; return g;   // fists just under the tubes, where they show
}

// ================================================================ interiors and set pieces
/** The army map tent: canvas walls, a table with the Rhine map, a hanging lamp, crates. Map centre at (0, 0.82, 0). */
export function mapTent(w) {
  const s = w.scene, ct = canvasTex().clone(); ct.needsUpdate = true; ct.repeat.set(3, 2);
  indoor(w, { dir: [0.2, 0.9, 0.35], color: '#ffd8a0', k: 3.2, hemi: ['#ffe8c8', '#3a3020', 1.1], fit: [0, 0, 5] });
  s.background = new THREE.Color('#1a1810');
  s.add(M(new THREE.CylinderGeometry(5.5, 5.5, 4.5, 8, 1, true).translate(0, 2.25, 0), SD('#ffffff', { map: ct, side: THREE.BackSide, roughness: 0.95 }), false, true));
  s.add(M(new THREE.ConeGeometry(5.6, 2.2, 8, 1, true).translate(0, 5.6, 0), SD('#ffffff', { map: ct, side: THREE.BackSide }), false, true));
  const dt = dirtTex().clone(); dt.needsUpdate = true; dt.repeat.set(4, 4); s.add(M(new THREE.CircleGeometry(5.6, 32).rotateX(-Math.PI / 2), SD('#ffffff', { map: dt }), false, true));
  s.add(M(roundedBox(2.4, 0.08, 1.7, 0.02).translate(0, 0.762, 0), woodM('#8a6038')));   // top at 0.82 (the bevel adds 0.018)
  for (const [x, z] of [[-1.1, -0.75], [1.1, -0.75], [-1.1, 0.75], [1.1, 0.75]]) s.add(M(box(0.08, 0.78, 0.08, x, 0.39, z), woodM('#6a4a2a')));
  s.add(M(new THREE.PlaneGeometry(2.2, 1.6).rotateX(-Math.PI / 2).translate(0, 0.825, 0), SD('#ffffff', { map: mapTex(), roughness: 0.8 }), false, true));
  const lamp = new THREE.Group(); lamp.add(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 16, 1, true), SD('#2a3020', { side: THREE.DoubleSide }))); lamp.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8).translate(0, -0.08, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd080').multiplyScalar(2) }), 0.9)));
  const pl = new THREE.PointLight('#ffc070', 14, 9, 2); pl.position.y = -0.15; lamp.add(pl); lamp.position.set(0, 2.4, 0); s.add(lamp);
  for (const [x, z, sz] of [[-3, -2, 0.7], [-2.5, -2.6, 0.55], [3, -2.2, 0.6]]) s.add(M(box(sz, sz, sz, x, sz / 2, z), woodM('#8a6a40')));
}
/** A wooden German watchtower; the platform floor is at y = 6. */
export function watchtower() {
  const g = new THREE.Group(), wd = woodM('#6a5238'), parts = [];
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) parts.push(strut(V(x * 1.15, 0, z * 1.15), V(x, 8.4, z), 0.12, 8));
  for (let y = 1.5; y < 6; y += 1.5) for (const [a, b] of [[V(-1.3, y, -1.3), V(1.3, y + 1.5, -1.3)], [V(1.3, y, 1.3), V(-1.3, y + 1.5, 1.3)], [V(-1.3, y, 1.3), V(-1.3, y + 1.5, -1.3)], [V(1.3, y, -1.3), V(1.3, y + 1.5, 1.3)]]) parts.push(strut(a, b, 0.07, 6));
  g.add(M(mergeGeos(parts.map((p) => tinted(p, '#ffffff'))), wd));
  g.add(M(box(3.2, 0.15, 3.2, 0, 6, 0), wd), M(box(3.2, 0.7, 0.08, 0, 6.42, 1.6), wd), M(box(3.2, 0.7, 0.08, 0, 6.42, -1.6), wd), M(box(0.08, 0.7, 3.2, 1.6, 6.42, 0), wd), M(box(0.08, 0.7, 3.2, -1.6, 6.42, 0), wd), M(box(1.2, 0.35, 0.8, 0, 6.25, 0), wd));
  const roof = M(new THREE.ConeGeometry(2.6, 1.3, 4).rotateY(Math.PI / 4).translate(0, 9.05, 0), SD('#4a4440')); g.add(roof);
  return g;
}
/** A 1940s army records room: plank floor, panelled walls, rows of filing cabinets, a counter (top at y = 0.94) with the
 *  GHOST ARMY folder, a TOP SECRET stamp mark that appears on impact, a banker's lamp, a wall calendar (1945 → 1985) and an
 *  open filing drawer. Returns { folder, mark, drawer, cal: { p1, p2 }, COUNTER }. */
export function recordsRoom(w) {
  const s = w.scene; s.background = new THREE.Color('#2a2218'); s.fog = new THREE.FogExp2('#2a2218', 0.02);
  indoor(w, { dir: [0.55, 0.75, 0.55], color: '#ffe6c0', k: 2.8, hemi: ['#fff0dc', '#4a3a2a', 1.2], fit: [0, -1, 5] });
  const fl = woodTexture().clone(); fl.needsUpdate = true; fl.repeat.set(5, 5);
  s.add(M(new THREE.PlaneGeometry(12, 10).rotateX(-Math.PI / 2).translate(0, 0, 0), SD('#a07850', { map: fl, roughness: 0.7 }), false, true));
  const wall = SD('#cbbb8c', { roughness: 0.95 }), panel = woodM('#6a4a2a');
  s.add(M(box(12, 3.4, 0.1, 0, 1.7, -3.1), wall, false, true), M(box(12, 1.05, 0.12, 0, 0.52, -3.0), panel, false, true));
  s.add(M(box(0.1, 3.4, 10, -4.2, 1.7, 0), wall, false, true), M(box(0.12, 1.05, 10, -4.12, 0.52, 0), panel, false, true));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4).rotateY(Math.PI / 2).translate(-4.13, 1.9, -0.6), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4dc').multiplyScalar(1.6) }), 0.5)); s.add(win);
  const grey = SD('#7e848c', { metalness: 0.45, roughness: 0.45 }), dark = SD('#2a2c30', { metalness: 0.6, roughness: 0.4 });
  const cabinet = () => { const g = new THREE.Group(); g.add(M(roundedBox(0.6, 1.4, 0.7, 0.02).translate(0, 0.7, 0), grey)); for (let i = 0; i < 4; i++) { g.add(M(box(0.54, 0.02, 0.02, 0, 0.32 + i * 0.32, 0.355), dark)); g.add(M(box(0.16, 0.03, 0.04, 0, 0.22 + i * 0.32, 0.37), dark)); } return g; };
  for (const x of [-3.5, -2.85, -2.2, 1.9, 2.55, 3.2]) { const c = cabinet(); c.position.set(x, 0, -2.6); s.add(c); }
  const COUNTER = 0.94;
  s.add(M(box(2.0, COUNTER - 0.06, 0.62, 0, (COUNTER - 0.06) / 2, -0.8), panel), M(roundedBox(2.1, 0.06, 0.7, 0.01).translate(0, COUNTER - 0.039, -0.8), woodM('#8a6038')));
  const folder = M(new THREE.PlaneGeometry(0.46, 0.34).rotateX(-Math.PI / 2), SD('#ffffff', { map: folderTex(), roughness: 0.8 }), false, true); folder.position.set(0.05, COUNTER + 0.004, -0.62); s.add(folder);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.106).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: stampTex(), transparent: true, alphaTest: 0.3, roughness: 0.8 })); mark.position.set(0.07, COUNTER + 0.007, -0.56); mark.rotation.y = 0.16; mark.visible = false; s.add(mark);
  const lamp = new THREE.Group(); lamp.add(M(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 16), SD('#c8a040', { metalness: 0.8, roughness: 0.3 })), M(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).translate(0, 0.15, 0), SD('#c8a040', { metalness: 0.8 })));
  lamp.add(M(new THREE.CylinderGeometry(0.09, 0.16, 0.12, 20, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0.32, 0), SD('#1e6a3a', { side: THREE.DoubleSide, roughness: 0.3 })));
  lamp.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8).translate(0, 0.29, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe0a0').multiplyScalar(2) }), 0.8)));
  const pl = new THREE.PointLight('#ffc880', 3, 4, 2); pl.position.set(0, 0.25, 0); lamp.add(pl); lamp.position.set(-0.75, COUNTER, -0.95); s.add(lamp);
  const drawer = new THREE.Group(), dc = cabinet(); dc.position.set(1.35, 0, -0.95); s.add(dc);
  drawer.add(M(box(0.54, 0.3, 0.6, 0, 0, 0), grey), M(box(0.48, 0.27, 0.56, 0, 0.02, 0), SD('#141416'), false, true), M(box(0.16, 0.03, 0.04, 0, -0.04, 0.31), dark));
  for (let i = 0; i < 7; i++) drawer.add(M(box(0.44, 0.22, 0.01, 0, 0.03, -0.24 + i * 0.07), SD(['#d8b878', '#c8a868', '#e0c890'][i % 3])));
  drawer.position.set(1.35, 1.18, -0.55); s.add(drawer);
  const cal = new THREE.Group(), p1 = M(new THREE.PlaneGeometry(0.5, 0.62), SD('#ffffff', { map: calendarTex(1945) }), false, false), p2 = M(new THREE.PlaneGeometry(0.5, 0.62), SD('#ffffff', { map: calendarTex(1985) }), false, false);
  p2.position.z = -0.004; cal.add(p1, p2); cal.position.set(-1.25, 1.85, -3.03); s.add(cal);
  return { folder, mark, drawer, cal: { p1, p2 }, COUNTER };
}
/** A theatre stage: floorboards, a gold proscenium, red velvet curtains that can open, a spotlight with a visible cone. */
export function stage(w) {
  const s = w.scene; s.background = new THREE.Color('#06040a');
  const sun = indoor(w, { dir: [0.25, 0.95, 0.45], color: '#fff0d8', k: 1.2, hemi: ['#5a3a4a', '#0a060a', 0.5], fit: [0, -1, 6] });
  const fl = woodTexture().clone(); fl.needsUpdate = true; fl.repeat.set(6, 3);
  s.add(M(box(14, 0.4, 8, 0, -0.2, -2), SD('#8a5a34', { map: fl, roughness: 0.6 }), false, true));
  const vt = velvetTex().clone(); vt.needsUpdate = true; vt.repeat.set(3, 1);
  const curtainGeo = (wd, h) => { const gg = new THREE.PlaneGeometry(wd, h, 60, 1), p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getX(i) * 6)); gg.computeVertexNormals(); return gg; };
  const back = M(curtainGeo(14, 8), SD('#ffffff', { map: vt, roughness: 0.9, side: THREE.DoubleSide }), false, true); back.position.set(0, 4, -5.5); s.add(back);
  const left = M(curtainGeo(4, 8), SD('#ffffff', { map: vt, roughness: 0.9, side: THREE.DoubleSide })), right = left.clone(); left.position.set(-5, 4, 0.8); right.position.set(5, 4, 0.8); s.add(left, right);
  s.add(M(curtainGeo(14, 1.6).translate(0, 7.3, 0.9), SD('#ffffff', { map: vt, side: THREE.DoubleSide }), false, false));
  const gold = SD('#c8982a', { metalness: 0.8, roughness: 0.3 }); s.add(M(box(0.5, 8.5, 0.5, -7, 4.2, 1.2), gold), M(box(0.5, 8.5, 0.5, 7, 4.2, 1.2), gold), M(box(14.5, 0.6, 0.5, 0, 8.3, 1.2), gold));
  const spot = new THREE.SpotLight('#fff2d8', 260, 30, 0.32, 0.5, 1.6); spot.position.set(0, 9, 6); spot.target.position.set(0, 0, -1); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); s.add(spot, spot.target);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 10.5, 32, 1, true).translate(0, -5.25, 0), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, fog: false }), true));
  cone.position.copy(spot.position); cone.lookAt(0, 0, -1); cone.rotateX(-Math.PI / 2); cone.renderOrder = 4; s.add(cone);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40).rotateX(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.18, fog: false }), true)); pool.position.set(0, 0.01, -1); s.add(pool);
  return { left, right, sun };
}
/** Sparkles round a point (the magician's hand): twinkling glowing dots, a function of time. */
export function sparkles(n = 24, seed = 4) {
  const R = rng(seed), m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.03), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0a0').multiplyScalar(2.4) }), 1), n); m.frustumCulled = false;
  const P = Array.from({ length: n }, () => ({ a: R() * TAU, r: 0.1 + R() * 0.35, y: (R() - 0.5) * 0.5, ph: R() * 6, s: 0.5 + R() })), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = V(0, 0, 0), sc = V(1, 1, 1);
  m.userData.update = (t) => { P.forEach((p, i) => { const k = Math.max(0, Math.sin(t * 6 + p.ph)); pos.set(Math.cos(p.a + t) * p.r, p.y + 0.1 * Math.sin(t * 2 + p.ph), Math.sin(p.a + t) * p.r); sc.setScalar(p.s * k); mx.compose(pos, q, sc); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** The rolled-up rubber tank: an olive bundle tied with straps, ~1.5 m long. */
export function rubberBundle() {
  const g = new THREE.Group(), rub = new THREE.MeshStandardMaterial({ color: '#7d8c4c', roughness: 0.35 });
  g.add(M(new THREE.CapsuleGeometry(0.34, 0.9, 6, 16).rotateZ(Math.PI / 2).scale(1, 0.8, 1).translate(0, 0.28, 0), rub));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.TorusGeometry(0.29 + 0.02 * hash(i, 1), 0.035, 6, 20).rotateY(Math.PI / 2).scale(1, 0.85, 1).translate(-0.5 + i * 0.25, 0.28, 0), rub));
  for (const x of [-0.35, 0.35]) g.add(M(new THREE.TorusGeometry(0.31, 0.022, 6, 20).rotateY(Math.PI / 2).scale(1, 0.85, 1).translate(x, 0.28, 0), SD('#6a4a2a')));
  g.add(M(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10).translate(0.7, 0.5, 0), SD('#2a2a2a')));
  return g;
}
/** The general's arm for the top-down map shot: olive sleeve, cuff, hand with a pointing finger; the fingertip is the origin, arm along +z. */
export function pointerArm() {
  const g = new THREE.Group(), skin = SD('#f2c8a8', { roughness: 0.7 });
  g.add(M(new THREE.CapsuleGeometry(0.018, 0.09, 4, 8).rotateX(Math.PI / 2).translate(0, 0.02, 0.05), skin));
  g.add(M(new THREE.SphereGeometry(0.06, 14, 10).scale(1.0, 0.6, 1.2).translate(0, 0.04, 0.16), skin));
  g.add(M(new THREE.CylinderGeometry(0.06, 0.065, 0.05, 14).rotateX(Math.PI / 2).translate(0, 0.05, 0.24), SD('#e8b840', { metalness: 0.6, roughness: 0.4 })));
  g.add(M(new THREE.CylinderGeometry(0.07, 0.09, 1.2, 14).rotateX(Math.PI / 2).translate(0, 0.07, 0.86), SD('#59613a')));
  return g;
}
/** A long row of low-cost rubber tanks (one instanced mesh): `xs` positions along x at z; set(i, k) pops tank i to inflation k. */
export function tankRow(xs, z, { gy = () => 0, color = '#7d8c4c', rot = 0 } = {}) {
  const c = new THREE.Color(color), d = new THREE.Color('#4a5034'), parts = [];
  const add = (g, col) => parts.push(vcol(g, (k) => k.copy(col)));
  add(roundedBox(5.0, 0.9, 2.5, 0.25).translate(0, 1.2, 0), c); add(roundedBox(4.4, 0.55, 2.4, 0.2).translate(-0.3, 1.85, 0), c);
  add(new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2).scale(1.25, 0.85, 1.1).translate(-0.25, 2.1, 0), c);
  add(new THREE.CylinderGeometry(0.1, 0.12, 2.8, 8).rotateZ(Math.PI / 2).translate(2.45, 2.4, 0), c);
  for (const sd of [-1, 1]) add(roundedBox(5.9, 1.0, 0.5, 0.25).translate(-0.05, 0.55, sd * 1.35), d);
  const geo = mergeGeos(parts), m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }), xs.length);
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), pos = V(0, 0, 0), sc = V(1, 1, 1);
  m.userData.set = (i, k) => { const e = Math.max(0.03, k); pos.set(xs[i], gy(xs[i], z), z); sc.set(0.96 + 0.04 * e, e, 0.92 + 0.08 * e); mx.compose(pos, q, sc); m.setMatrixAt(i, mx); };
  xs.forEach((_, i) => m.userData.set(i, 1)); m.instanceMatrix.needsUpdate = true;
  return m;
}
/** A binocular view mask fixed to the camera: black with two round holes; open(k) 0 = binocular view … 1 = gone. */
export function binocularMask(world) {
  const tex = paintedTexture('ga-binoc', 512, 910, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'destination-out';
    for (const x of [0.3, 0.7]) { const g = ctx.createRadialGradient(x * w, h * 0.46, w * 0.2, x * w, h * 0.46, w * 0.31); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x * w, h * 0.46, w * 0.31, 0, TAU); ctx.fill(); }
  }, { repeat: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })));
  m.renderOrder = 999; m.frustumCulled = false; world.scene.add(world.camera); world.camera.add(m);
  m.userData.open = (k) => { const cam = world.camera, d = 0.3, hgt = 2 * d * Math.tan((cam.fov * Math.PI) / 360); m.visible = k < 1; const s = 1 + 5 * k * k; m.scale.set(hgt * (1080 / 1920) * s, hgt * s, 1); m.position.set(0, 0, -d); m.material.opacity = 1 - smooth(0.6, 1, k); };
  return m;
}
/** A camp lantern on a post: warm glowing glass and a point light (night scenes). */
export function lantern(range = 9, k = 6) {
  const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6).translate(0, 0.65, 0), woodM('#5a4028')));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10).translate(0, 1.38, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc070').multiplyScalar(2.2) }), 1)));
  const pl = new THREE.PointLight('#ffb060', k, range, 2); pl.position.y = 1.4; g.add(pl); return g;
}
export { smokePlume, soundRings };
