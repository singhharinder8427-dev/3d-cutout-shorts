// Props and the one connected world for "Why Farmers Paint Eyes on Cow Butts": a savanna valley in Botswana with two pastures
// either side of one long fence, the chief's green pasture on the hill to the north, and the dirt road to the south with the
// research camp and the village school. Animals (cows, lions, a donkey) are code-built quadrupeds with two-joint legs so their
// feet stay planted, cartoon eyes, lids and brows, and the painted eyes on the cows' rumps.
// Units are metres. Every beat builds this same valley at the same coordinates, so the camera can travel between beats.
import * as THREE from 'three';
import { addDaylight, aimSun, fitSun, makePoster } from '../../sets.js';
import { barkMat, cloudSprites, colorTex, fbm, foliageMat, grassTufts, leafAtlas, normalTex, plant, realTree } from '../../nature.js';
import { blendKeepAlpha, glow } from '../../core.js';
import { makeSky } from '../../sky.js';
import { paintedTexture, rng, woodTexture } from '../../textures.js';
import { roundedBox } from '../../geom.js';

export const TAU = Math.PI * 2;
/** roundedBox at its true size: the kit's bevel grows 0.9·r past w and h on every side, so shrink first (corner r clamped). */
export const rbox = (w, h, d, r = 0.05) => { r = Math.max(0.005, Math.min(r, w / 3.8, h / 3.8, d / 2 - 0.002)); return roundedBox(w - 1.8 * r, h - 1.8 * r, d, r); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
export const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const woodM = (hex, rep = [1, 1]) => { const t = woodTexture().clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD(hex, { map: t, roughness: 0.9 }); };
export const tube = (pts, r, mat, seg = 16) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 8), mat);

// ================================================================ the valley map (shared by every beat)
export const MAP = {
  fenceX: 0, fenceZ: [-31, 12],                 // the long fence between the two pastures, north-south
  hero: { x: -5, z: -1.5 }, neigh: { x: 5, z: -1.5 },
  grass: [-15, -8],                             // the band of tall grass behind both herds (z range)
  lionHero: [-2.6, -10.2], lionNeigh: [2.8, -10.4],
  hill: { z0: -22, top: -40 },                  // ground rises north of z0
  green: { x: [-11, 11], z: [-54, -37] },       // the chief's fenced green pasture on the hilltop
  gate: [0, -37], chief: [-2.2, -35.6], tally: [-4.2, -35.2], hut: [8.5, -43],
  acacia: [6.4, -31.2],                         // the big tree on the neighbour's side, by the green pasture's gate
  road: { z: 15, width: 4.2 },
  camp: { jeep: [-7.5, 16.6], tent: [-12, 19.5], board: [-3.6, 18.2], scientist: [-5.2, 17.2] },
  school: { x: 8.5, z: 21.5, w: 8, d: 6 },      // front (window) wall faces north at z = 18.5
};
/** Ground height: flat valley floor, a gentle rise to the chief's hill in the north, a shallow dip for the road. */
export function gy(x, z) {
  let y = 0.35 * (fbm(x / 30 + 3, z / 30 + 7, 211, 3) - 0.5);
  const h = MAP.hill; if (z < h.z0) y += 4.2 * smooth(h.z0, h.top, z);
  const d = Math.abs(z - MAP.road.z); if (d < MAP.road.width / 2 + 1) y = y * smooth(MAP.road.width / 2 - 0.2, MAP.road.width / 2 + 1, d) - 0.02;
  if (x > MAP.school.x - 6 && x < MAP.school.x + 6 && z > 17.5 && z < 25.5) y = -0.02;
  return y;
}
export const P = (x, z, dy = 0) => [x, gy(x, z) + dy, z];

// ================================================================ textures
export const savannaTex = () => colorTex('ce-savanna', 512, 512, (u, v, x, y) => {
  const n = fbm(u * 7, v * 7, 31, 4), m = fbm(u * 36, v * 36, 41, 2), blade = hash(x, Math.floor(y / 3)) > 0.58 ? 1 : 0;
  let c = lerp3(rgb('#b89a52'), rgb('#dcc078'), n); c = lerp3(c, rgb('#8a7a3a'), 0.38 * blade * m);
  if (fbm(u * 3, v * 3, 47, 2) > 0.62) c = lerp3(c, rgb('#9a7a52'), 0.5);          // bare earth patches
  if (hash(Math.floor(x / 3), Math.floor(y / 3)) > 0.996) c = rgb('#f2eed8');        // pale pebbles
  return c;
});
const greenTex = () => colorTex('ce-green', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 61, 4), blade = hash(x, Math.floor(y / 3)) > 0.6 ? 1 : 0; let c = lerp3(rgb('#4f8a2c'), rgb('#8cc24a'), n); c = lerp3(c, rgb('#3a6a20'), 0.35 * blade); if (hash(Math.floor(x / 4), Math.floor(y / 4)) > 0.996) c = rgb('#ffe060'); return c; });
const dirtTex = () => colorTex('ce-dirt', 256, 256, (u, v, x, y) => { const n = fbm(u * 10, v * 10, 51, 4); const c = lerp3(rgb('#9a6a44'), rgb('#c89a6a'), n); return hash(x, y) > 0.97 ? lerp3(c, [230, 210, 180], 0.5) : c; });
const mudTex = () => colorTex('ce-mud', 256, 256, (u, v, x, y) => { const row = Math.floor(v * 8), off = row % 2 ? 0.5 : 0, b = Math.floor(u * 4 + off), f = (v * 8) % 1, g = (u * 4 + off) % 1; const base = lerp3(rgb('#b8805a'), rgb('#d8a878'), hash(b, row)); const mortar = f < 0.06 || g < 0.03 ? 0.78 : 1; return base.map((k) => k * mortar * (0.9 + 0.1 * fbm(u * 20, v * 20, 73, 2))); });
const thatchTex = () => colorTex('ce-thatch', 256, 256, (u, v, x) => { const s = 0.75 + 0.25 * Math.sin(x * 1.7 + fbm(u * 6, v * 30, 81, 2) * 6); return lerp3(rgb('#8a6a32'), rgb('#d8b866'), fbm(u * 4, v * 40, 82, 3)).map((k) => k * s); });
const tinTex = () => colorTex('ce-tin', 256, 256, (u, v) => { const r = 0.8 + 0.2 * Math.cos(u * TAU * 12); return lerp3(rgb('#8a9098'), rgb('#c4c8cc'), fbm(u * 5, v * 5, 91, 3)).map((k) => k * r * (fbm(u * 3, v * 3, 92, 2) > 0.6 ? 0.85 : 1)); });
const canvasTex = () => colorTex('ce-canvas', 256, 256, (u, v, x, y) => { const w = (x + y) % 3 ? 1 : 0.94; return lerp3(rgb('#a89a6a'), rgb('#cfc08a'), fbm(u * 12, v * 12, 101, 3)).map((k) => k * w); });
export const coatTex = (key, base, spot, seed) => paintedTexture(`ce-coat-${key}`, 512, 256, (ctx, w, h) => {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); const R = rng(seed);
  if (spot) { ctx.fillStyle = spot; for (let i = 0; i < 9; i++) { ctx.beginPath(); const cx = R() * w, cy = R() * h, r = 30 + R() * 60; for (let k = 0; k <= 18; k++) { const a = (k / 18) * TAU, rr = r * (0.7 + 0.5 * R()); k ? ctx.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); } }
  const img = ctx.getImageData(0, 0, w, h), d = img.data; for (let i = 0; i < d.length; i += 4) { const k = 0.93 + 0.07 * hash(i, seed); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } ctx.putImageData(img, 0, 0);
});
export const furTex = (key, base, dark) => colorTex(`ce-fur-${key}`, 256, 256, (u, v, x, y) => { const s = 0.88 + 0.12 * Math.sin(y * 0.9 + fbm(u * 8, v * 8, 111, 2) * 5); return lerp3(rgb(dark), rgb(base), 0.55 + 0.45 * fbm(u * 6, v * 6, 112, 3)).map((k) => k * s); });
/** Big painted eye on a cow's rump: rough white disc, ink outline, black pupil looking slightly up, a glint and paint drips. */
const paintedEyeTex = () => paintedTexture('ce-painted-eye', 256, 320, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); const cx = w / 2, cy = 128, R = rng(9);
  const blob = (r, jit) => { ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = r * (1 + (R() - 0.5) * jit); k ? ctx.lineTo(cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 0.92) : ctx.moveTo(cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 0.92); } ctx.closePath(); };
  ctx.fillStyle = '#141414'; blob(112, 0.05); ctx.fill();
  ctx.fillStyle = '#fbfaf2'; blob(98, 0.04); ctx.fill();
  ctx.fillStyle = '#fbfaf2'; for (const [x, l] of [[-40, 70], [18, 105], [52, 55]]) { ctx.fillRect(cx + x - 6, cy + 60, 12, l); ctx.beginPath(); ctx.arc(cx + x, cy + 60 + l, 8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.ellipse(cx + 4, cy - 10, 46, 52, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx - 12, cy - 30, 15, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + 22, cy + 8, 6, 0, TAU); ctx.fill();
}, { repeat: false });

// ================================================================ sky and light
/** 'morning' (warm low sun from the east) or 'afternoon' (golden sun from the west). Sets world.sun. */
export function sky(w, time = 'morning') {
  const s = w.scene, am = time === 'morning';
  s.add(makeSky({ zenith: am ? '#2f78e6' : '#2a62d0', horizon: am ? '#e2eef6' : '#f6dcb0' }));
  s.fog = new THREE.FogExp2(am ? '#d6e6ee' : '#f0d8b4', 0.0045);
  const dir = am ? [0.62, 0.62, 0.48] : [-0.66, 0.55, 0.5];
  const { sun } = addDaylight(s, { dir, sun: am ? 3.7 : 3.4, color: am ? '#fff0d8' : '#ffd29a' }); w.sun = sun; w.grade = 'exterior';
  s.add(cloudSprites(Array.from({ length: 20 }, (_, i) => ({ pos: [(hash(i, 9) - 0.5) * 1100, 90 + hash(i, 10) * 90, -260 - hash(i, 11) * 380], size: 90 + hash(i, 12) * 150, v: i % 3, drift: 0 })), { warm: !am }));
  s.add(cloudSprites(Array.from({ length: 8 }, (_, i) => ({ pos: [(hash(i, 19) - 0.5) * 900, 80 + hash(i, 20) * 60, 260 + hash(i, 21) * 200], size: 90 + hash(i, 22) * 120, v: i % 3, drift: 0 })), { warm: !am }));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(am ? '#fff6dc' : '#ffd890').multiplyScalar(2.2), fog: false }), 1));
  disc.userData.update = (t, ww) => { disc.position.copy(ww.camera.position).addScaledVector(sun.userData.dir, 700); };
  s.add(disc);
  return sun;
}
/** Swing the sun between morning and afternoon (beat 7: on screen, no fade). k: 0 morning → 1 afternoon. */
export function swingSun(sun, k) {
  const a = V(0.62, 0.62, 0.48), b = V(-0.66, 0.55, 0.5), up = Math.sin(k * Math.PI) * 0.35;
  sun.userData.dir.copy(a).lerp(b, k).add(V(0, up, 0)).normalize();
  sun.color.set('#fff0d8').lerp(new THREE.Color('#ffd29a'), k);
}
/** Fit the shadow camera round [x, z] and, with a camera key, put the sun beyond the subject (shadows toward the lens, the kit's
 * lit look; the cool fill moves to the camera's side so faces and animals toward the lens read). */
export function lightShot(w, [x, z], r = 16, key = null, o = {}) { fitSun(w.sun, [x, z], r, gy(x, z)); if (key) { aimSun(w.sun, key.pos, key.look, { az: 1.9, el: 0.7, ...o }); fitSun(w.sun, [x, z], r, gy(x, z)); } }

// ================================================================ the valley
/** Build the whole valley into world `w`: ground, pastures, fence, tall grass, trees, the hill, road, camp and school shells. */
export function valley(w, { time = 'morning', seed = 1, tuftsNear = [] } = {}) {
  sky(w, time);
  const s = w.scene, size = 520;
  // ground
  const g = new THREE.PlaneGeometry(size, size, 240, 240).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const gt = savannaTex().clone(); gt.needsUpdate = true; gt.repeat.set(size / 6, size / 6);
  s.add(M(g, SD('#ffffff', { map: gt, roughness: 0.96 }), false, true));
  // the green pasture on the hilltop
  const G = MAP.green, gw = G.x[1] - G.x[0], gd = G.z[1] - G.z[0], gg = new THREE.PlaneGeometry(gw, gd, 40, 40).rotateX(-Math.PI / 2), gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i) + (G.x[0] + G.x[1]) / 2, z = gp.getZ(i) + (G.z[0] + G.z[1]) / 2; gp.setY(i, gy(x, z) + 0.03); } gg.computeVertexNormals();
  const grt = greenTex().clone(); grt.needsUpdate = true; grt.repeat.set(gw / 4, gd / 4);
  const green = M(gg, SD('#ffffff', { map: grt, roughness: 0.95 }), false, true); green.position.set((G.x[0] + G.x[1]) / 2, 0, (G.z[0] + G.z[1]) / 2); s.add(green);
  // road
  const dt = dirtTex().clone(); dt.needsUpdate = true; dt.repeat.set(size / 4, 1);
  s.add(M(new THREE.PlaneGeometry(size, MAP.road.width).rotateX(-Math.PI / 2).translate(0, 0.01, MAP.road.z), SD('#ffffff', { map: dt, roughness: 0.95 }), false, true));
  // fences: the long one between the pastures, the green pasture's fence with its gate, low kraal fences
  s.add(fenceLine([[0, MAP.fenceZ[1]], [0, MAP.fenceZ[0]]]));
  s.add(fenceLine([[G.x[0], G.z[1]], [-1.6, G.z[1]]]), fenceLine([[1.6, G.z[1]], [G.x[1], G.z[1]]]), fenceLine([[G.x[0], G.z[1]], [G.x[0], G.z[0]]]), fenceLine([[G.x[1], G.z[1]], [G.x[1], G.z[0]]]));
  s.add(fenceLine([[-16, 9], [-2, 9]], { rails: 2 }), fenceLine([[2, 9], [16, 9]], { rails: 2 }));
  // trees: flat-topped acacias around the valley, the big one on the neighbour's side
  acacias(w, [[MAP.acacia[0], MAP.acacia[1], 1.1], [9.5, 4.6, 1.2], [-16, -6, 1.0], [17, -13, 1.1], [-22, -20, 0.9], [24, 3, 1.0], [-9, -30, 0.85], [14, -28, 0.9], [-30, 6, 1.1], [32, -18, 1.2], [-6, 28, 1.0], [22, 26, 0.9], [-26, 30, 1.0]], seed);
  bushes(w, seed);
  // grass: dense tall grass band behind the herds, scattered tufts elsewhere, a few in the green pasture
  const R = rng(seed + 3), tall = [], dry = [], lush = [];
  for (let i = 0; i < 900; i++) { const x = -26 + R() * 52, z = MAP.grass[0] + R() * (MAP.grass[1] - MAP.grass[0]); if (Math.abs(x) < 0.4) continue; tall.push({ x, z, y: gy(x, z) - 0.03, s: 1.0 + R() * 0.55 }); }
  for (let i = 0; i < 700; i++) { const x = -30 + R() * 60, z = -30 + R() * 58; if (z > MAP.grass[0] && z < MAP.grass[1]) continue; if (Math.abs(z - MAP.road.z) < 2.6) continue; if (x > MAP.school.x - 5 && x < MAP.school.x + 5 && z > 17 && z < 25) continue; if (tuftsNear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue; dry.push({ x, z, y: gy(x, z) - 0.03, s: 0.55 + R() * 0.6 }); }
  for (let i = 0; i < 160; i++) { const x = G.x[0] + 0.5 + R() * (gw - 1), z = G.z[0] + 0.5 + R() * (gd - 1); lush.push({ x, z, y: gy(x, z), s: 0.5 + R() * 0.5 }); }
  const tg = grassTufts(tall, { dry: true, h: 0.9, w: 0.8, tint: [0.12, 0.45, 0.62] }); tg.userData.dressing = true; s.add(tg);   // the lens clears it near the camera's path
  const dg = grassTufts(dry, { dry: true, h: 0.5, w: 0.6, tint: [0.12, 0.4, 0.62] }); dg.userData.dressing = true; s.add(dg);
  const lg = grassTufts(lush, { h: 0.45, w: 0.55 }); lg.userData.dressing = true; s.add(lg);
  // rocks
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), SD('#a8927a', { flatShading: true }), 40), mx = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) { const x = -40 + R() * 80, z = -30 + R() * 70, sc = 0.25 + R() * 0.6; mx.compose(V(x, gy(x, z) + sc * 0.12, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R(), R() * TAU, R())), V(sc, sc * 0.6, sc)); rocks.setMatrixAt(i, mx); }
  rocks.castShadow = rocks.receiveShadow = true; rocks.userData.dressing = true; s.add(rocks);
  // far hills ring
  const hills = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = 230 + hash(i, 3) * 40, hgt = 14 + hash(i, 4) * 22; const m = M(new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2).scale(60 + hash(i, 5) * 40, hgt, 40), SD(time === 'morning' ? '#8a9a7a' : '#a89070', { roughness: 1 }), false, false); m.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); hills.add(m); } s.add(hills);
  // the chief's hut and tally board, the research camp, the school
  const hut = rondavel(); hut.position.set(...P(...MAP.hut)); hut.rotation.y = 0.6; s.add(hut);
  const hut2 = rondavel({ r: 2.2 }); hut2.position.set(...P(-26, -12)); s.add(hut2);
  const hut3 = rondavel({ r: 2.0 }); hut3.position.set(...P(26, 10)); hut3.rotation.y = 2; s.add(hut3);
  const gate = gateMesh(); gate.position.set(...P(...MAP.gate)); s.add(gate);
  const tally = tallyBoard(); tally.position.set(...P(...MAP.tally)); tally.rotation.y = 0.25; s.add(tally);
  const camp = researchCamp(); s.add(camp);
  const school = schoolhouse(); school.position.set(MAP.school.x, 0, MAP.school.z); s.add(school);
  const birds = fenceBirds(); s.add(birds);
  return { gate, tally, camp, school, birds };
}

/** A wooden ranch fence along a polyline of [x, z] points: posts every 2.4 m, 3 rails. */
export function fenceLine(pts, { rails = 3, h = 1.25, every = 2.4 } = {}) {
  const g = new THREE.Group(), post = woodM('#7a5a3a'), rail = woodM('#9a7a52', [3, 1]);
  const posts = [], rl = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / every));
    for (let k = 0; k <= n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; posts.push([x, z, hash(x, z)]); }
    for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, xa = x0 + (x1 - x0) * u0, za = z0 + (z1 - z0) * u0, xb = x0 + (x1 - x0) * u1, zb = z0 + (z1 - z0) * u1; for (let r = 0; r < rails; r++) rl.push([xa, za, xb, zb, 0.35 + r * ((h - 0.45) / Math.max(1, rails - 1))]); }
  }
  const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.09, h + 0.15, 7).translate(0, (h + 0.15) / 2 - 0.05, 0), post, posts.length), mx = new THREE.Matrix4();
  posts.forEach(([x, z, k], i) => { mx.compose(V(x, gy(x, z), z), new THREE.Quaternion().setFromEuler(new THREE.Euler((k - 0.5) * 0.06, k * 3, (k - 0.5) * 0.05)), V(1, 0.95 + 0.1 * k, 1)); pm.setMatrixAt(i, mx); });
  const rm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.09, 0.05), rail, rl.length);
  rl.forEach(([xa, za, xb, zb, y], i) => { const ya = gy(xa, za) + y, yb = gy(xb, zb) + y, L = Math.hypot(xb - xa, zb - za, yb - ya); const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(xb - xa, yb - ya, zb - za).normalize()); mx.compose(V((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2), q, V(L + 0.1, 1, 1)); rm.setMatrixAt(i, mx); });
  for (const m of [pm, rm]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  g.name = 'fence'; return g;
}
function acacias(w, list, seed) {
  const tree = realTree(seed + 21, { H: 6, crown: 4.6, density: 0.9 }), fm = foliageMat(leafAtlas('summer'), { color: '#c8d890' }), bm = barkMat({ color: '#9a8a7a' });
  const foliage = tree.foliage.clone().scale(1.35, 0.5, 1.35).translate(0, 2.6, 0), trunk = tree.trunk.clone().scale(1, 0.95, 1);
  const pl = list.map(([x, z, s]) => ({ x, z, y: gy(x, z) - 0.1, s }));
  w.scene.add(plant(trunk, bm, pl, { cast: true }), plant(foliage, fm, pl, { cast: true }));
}
function bushes(w, seed) {
  const b = realTree(seed + 5, { H: 1.8, crown: 1.3, density: 0.6 }), fm = foliageMat(leafAtlas('summer'), { color: '#a8b870' }), bm = barkMat();
  const R = rng(seed + 8), list = [];
  for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 90, z = -32 + R() * 70; if (Math.abs(x) < 3 || Math.abs(z - MAP.road.z) < 3.5 || (z > MAP.grass[0] - 1 && z < 3 && Math.abs(x) < 12)) continue; if (x > MAP.school.x - 6 && x < MAP.school.x + 6 && z > 16 && z < 26) continue; list.push({ x, z, y: gy(x, z) - 0.1, s: 0.7 + R() * 0.6 }); }
  const fl = plant(b.foliage, fm, list, { cast: true }); fl.userData.dressing = true; w.scene.add(plant(b.trunk, bm, list), fl);
}
/** A round mud hut with a conical thatched roof and a door (the rondavel). */
export function rondavel({ r = 2.6 } = {}) {
  const g = new THREE.Group(), mt = mudTex().clone(), tt = thatchTex().clone(); mt.needsUpdate = tt.needsUpdate = true; mt.repeat.set(4, 1); tt.repeat.set(4, 2);
  g.add(M(new THREE.CylinderGeometry(r, r * 1.03, 2.4, 28, 1).translate(0, 1.2, 0), SD('#ffffff', { map: mt })));
  g.add(M(new THREE.ConeGeometry(r * 1.32, 2.5, 28, 1).translate(0, 3.55, 0), SD('#ffffff', { map: tt, roughness: 1 })));
  g.add(M(box(0.9, 1.75, 0.12, 0, 0.88, r - 0.02), woodM('#5a3a22')));
  g.add(M(new THREE.TorusGeometry(r * 1.0, 0.08, 6, 28).rotateX(Math.PI / 2).translate(0, 0.08, 0), SD('#7a5232')));
  return g;
}
/** The green pasture's wooden gate, hinged on screen left; userData.open(k 0..1). */
function gateMesh() {
  const g = new THREE.Group(), leaf = new THREE.Group(), wd = woodM('#8a6a44', [2, 1]);
  for (const x of [-1.65, 1.65]) g.add(M(new THREE.CylinderGeometry(0.11, 0.12, 1.7, 8).translate(x, 0.85, 0), woodM('#6a4a2a')));
  for (const y of [0.35, 0.75, 1.15]) leaf.add(M(box(3.1, 0.1, 0.06, 1.55, y, 0), wd));
  leaf.add(M(box(0.09, 1.0, 0.06, 0.05, 0.75, 0), wd), M(box(0.09, 1.0, 0.06, 3.05, 0.75, 0), wd));
  const br = M(box(3.3, 0.09, 0.05), wd); br.position.set(1.55, 0.75, 0.01); br.rotation.z = 0.24; leaf.add(br);
  leaf.position.set(-1.6, 0, 0); g.add(leaf);
  g.userData.open = (k) => { leaf.rotation.y = -k * 1.5; };
  return g;
}
/** The chief's tally board: two columns of carved notches (HERO | NEIGHBOUR herds). userData.marks(nHero, nNeigh). */
function tallyBoard() {
  const g = new THREE.Group();
  const tex = paintedTexture('ce-tally', 512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#b08858'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { ctx.strokeStyle = `rgba(80,50,20,${0.08 + 0.1 * hash(i, 2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, i * 10 + hash(i, 1) * 6); ctx.lineTo(w, i * 10 + hash(i, 3) * 6); ctx.stroke(); }
    ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16); ctx.beginPath(); ctx.moveTo(w / 2, 20); ctx.lineTo(w / 2, h - 20); ctx.stroke();
    ctx.fillStyle = '#2a1a0a'; ctx.font = '900 44px Montserrat, sans-serif'; ctx.textAlign = 'center';
    // a painted eye over one column, a plain cow over the other
    ctx.fillText('LOST', w / 4, 70); ctx.fillText('LOST', (3 * w) / 4, 70);
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(w / 4 - 70 + i * 32, 120); ctx.lineTo(w / 4 - 70 + i * 32, 200); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(w / 4 - 85, 190); ctx.lineTo(w / 4 + 70, 125); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(w / 4 - 70 + i * 32, 240); ctx.lineTo(w / 4 - 70 + i * 32, 320); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo((3 * w) / 4 - 70 + i * 32, 120); ctx.lineTo((3 * w) / 4 - 70 + i * 32, 200); ctx.stroke(); }
  }, { repeat: false });
  g.add(M(box(1.6, 1.2, 0.08, 0, 1.45, 0), [SD('#7a5232'), SD('#7a5232'), SD('#7a5232'), SD('#7a5232'), SD('#ffffff', { map: tex }), SD('#7a5232')]));
  for (const x of [-0.65, 0.65]) g.add(M(new THREE.CylinderGeometry(0.06, 0.07, 2.1, 8).translate(x, 1.0, -0.06), woodM('#5a3a22')));
  return g;
}
/** The research camp on the road: a safari jeep, a canvas tent, a study board with a flip counter, and the study tag. */
function researchCamp() {
  const g = new THREE.Group(), C = MAP.camp;
  const j = jeep(); j.position.set(...P(...C.jeep)); j.rotation.y = 0.35; g.add(j);
  const t = tent(); t.position.set(...P(...C.tent)); t.rotation.y = Math.PI + 0.5; g.add(t);
  const b = studyBoard(); b.position.set(...P(...C.board)); b.rotation.y = Math.PI + 0.2; g.add(b); g.userData.board = b;
  const tag = makePoster({ lines: [['BOTSWANA', '#1a3a1a', 80], ['CATTLE STUDY', '#1a3a1a', 64], ['2020', '#8a2a1a', 70]], bg: '#f2ead0', w: 1.0, h: 0.75 }); tag.position.set(...P(-1.6, 17.4)); tag.rotation.y = Math.PI + 0.35; g.add(tag);
  const cal = calendar(); cal.position.set(...P(-2.0, 18.9)); cal.rotation.y = Math.PI + 0.25; g.add(cal); g.userData.cal = cal;
  return g;
}
function jeep() {
  const g = new THREE.Group(), paint = SD('#6a7a4a', { roughness: 0.55, metalness: 0.15 }), dark = SD('#2a2a26', { roughness: 0.7 }), glass = SD('#9ac0d8', { roughness: 0.1, metalness: 0.4 });
  g.add(M(rbox(3.9, 0.9, 1.8, 0.12).translate(0, 0.95, 0), paint), M(rbox(2.0, 0.85, 1.75, 0.1).translate(-0.7, 1.8, 0), paint));
  g.add(M(box(0.05, 0.6, 1.5, 0.32, 1.85, 0), glass), M(box(1.6, 0.06, 1.85, -0.6, 2.28, 0), dark));
  for (let i = 0; i < 5; i++) g.add(M(box(0.05, 0.25, 1.7, -1.4 + i * 0.35, 2.43, 0), dark));
  g.add(M(box(0.12, 0.4, 1.4, 1.98, 0.95, 0), dark));
  for (const z of [-0.6, 0.6]) g.add(M(new THREE.SphereGeometry(0.12, 12, 8).translate(1.98, 1.15, z), glow(SD('#fff6d8', { emissive: '#fff0c0', emissiveIntensity: 0.3 }), 0.3)));
  for (const [x, z] of [[1.25, -0.92], [1.25, 0.92], [-1.25, -0.92], [-1.25, 0.92]]) { g.add(M(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 20).rotateX(Math.PI / 2).translate(x, 0.46, z), dark)); g.add(M(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12).rotateX(Math.PI / 2).translate(x, 0.46, z), SD('#b8b8b0', { metalness: 0.5 }))); }
  g.add(M(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 18).rotateZ(Math.PI / 2).translate(-2.08, 1.2, 0), dark));
  return g;
}
function tent() {
  const g = new THREE.Group(), ct = canvasTex().clone(); ct.needsUpdate = true; ct.repeat.set(2, 2); const cv = SD('#ffffff', { map: ct, side: THREE.DoubleSide, roughness: 0.95 });
  const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(0, 2.2); sh.closePath();
  g.add(M(new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }).translate(0, 0, -1.7), cv));
  g.add(M(box(0.9, 1.3, 0.02, 0, 0.65, 1.71), SD('#3a2a1a')));
  return g;
}
/** The study board: "CATTLE PAINTED" with a flip counter (userData.count(n)) and "CATTLE KILLED" with a chalk 0 (userData.zero(k)). */
function studyBoard() {
  const g = new THREE.Group();
  const head = paintedTexture('ce-board-head', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#20402a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#7a5232'; ctx.lineWidth = 26; ctx.strokeRect(13, 13, w - 26, h - 26);
    ctx.fillStyle = '#f2f0e0'; ctx.font = '900 46px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EYES PAINTED', w / 2, 88); ctx.fillText('CATTLE KILLED', w / 2, 330);
    ctx.strokeStyle = 'rgba(242,240,224,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(50, 270); ctx.lineTo(w - 50, 270); ctx.stroke();
  }, { repeat: false });
  g.add(M(box(2.0, 2.0, 0.1, 0, 1.75, 0), [SD('#5a3a22'), SD('#5a3a22'), SD('#5a3a22'), SD('#5a3a22'), SD('#ffffff', { map: head, roughness: 0.9 }), SD('#5a3a22')]));
  for (const x of [-0.85, 0.85]) g.add(M(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 8).translate(x, 1.4, -0.08), woodM('#5a3a22')));
  // flip counter: three digit tiles
  const digitTex = (d) => paintedTexture(`ce-digit-${d}`, 128, 160, (ctx, w, h) => { ctx.fillStyle = '#141414'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.font = '900 130px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(d), w / 2, h / 2 + 6); ctx.fillStyle = '#000'; ctx.fillRect(0, h / 2 - 2, w, 4); }, { repeat: false });
  const tiles = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.48), new THREE.MeshLambertMaterial({ map: digitTex(0) })); m.position.set(-0.42 + i * 0.42, 2.18, 0.06); g.add(m); return m; });
  let shown = -1;
  g.userData.count = (n) => { n = Math.max(0, Math.min(999, Math.round(n))); if (n === shown) return; shown = n; const s = String(n).padStart(3, '0'); tiles.forEach((m, i) => { m.material.map = digitTex(+s[i]); m.material.needsUpdate = true; }); };
  g.userData.count(0);
  const zeroTex = paintedTexture('ce-chalk-zero', 256, 256, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 70, 100, 0, 0.15, TAU + 0.2); ctx.stroke(); }, { repeat: false });
  const zero = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshLambertMaterial({ map: zeroTex, transparent: true, emissive: '#ffffff', emissiveMap: zeroTex, emissiveIntensity: 0.2 })); zero.position.set(0, 1.12, 0.06); g.add(zero);
  g.userData.zero = (k) => { zero.visible = k > 0.01; zero.scale.set(1, Math.max(0.01, k), 1); zero.position.y = 1.12 + 0.31 * (1 - k); };
  g.userData.zero(0); g.userData.tiles = tiles;
  return g;
}
/** A wall calendar on a post that flips through years: userData.flip(n). */
function calendar() {
  const g = new THREE.Group(); const years = ['2016', '2017', '2018', '2019', '2020'];
  const tex = (y) => paintedTexture(`ce-cal-${y}`, 256, 320, (ctx, w, h) => { ctx.fillStyle = '#fbfaf4'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c8302a'; ctx.fillRect(0, 0, w, 90); ctx.fillStyle = '#fff'; ctx.font = '900 64px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(y, w / 2, 70); ctx.fillStyle = '#333'; ctx.font = '700 20px Montserrat, sans-serif'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillText(String(1 + r * 7 + c), 22 + c * 35, 130 + r * 40); }, { repeat: false });
  g.add(M(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 8).translate(0, 1.0, -0.05), woodM('#5a3a22')));
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62).translate(0, -0.31, 0), new THREE.MeshLambertMaterial({ map: tex(years[0]), side: THREE.DoubleSide })); page.position.set(0, 2.0, 0.01); g.add(page);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62).translate(0, -0.31, 0), new THREE.MeshLambertMaterial({ map: tex(years[1]) })); under.position.set(0, 2.0, 0.0); g.add(under);
  g.userData.flip = (f) => { const i = Math.max(0, Math.min(years.length - 2, Math.floor(f))), u = Math.min(1, Math.max(0, f - i)); page.material.map = tex(years[i]); under.material.map = tex(years[Math.min(years.length - 1, i + 1)]); page.material.needsUpdate = under.material.needsUpdate = true; page.rotation.x = -u * Math.PI * 0.95; page.visible = !(f >= years.length - 1); if (f >= years.length - 1) { under.material.map = tex(years[years.length - 1]); } };
  g.userData.flip(0);
  return g;
}
/** The village school: mud-brick walls, a tin roof, an open window in the north wall, a chalkboard, desks. Origin: floor centre. */
function schoolhouse() {
  const S = MAP.school, g = new THREE.Group(), mt = mudTex().clone(), tt = tinTex().clone(); mt.needsUpdate = tt.needsUpdate = true; mt.repeat.set(3, 1.2); tt.repeat.set(3, 2);
  const wall = SD('#ffffff', { map: mt, roughness: 0.95, side: THREE.DoubleSide }), inner = SD('#e8d2a8', { roughness: 0.95 });
  const W = S.w, D = S.d, H = 3.2, hw = W / 2, hd = D / 2;
  // north wall (facing the valley) with a window opening x -1.1..1.1, y 1.0..2.1 (world x = S.x)
  const north = new THREE.Shape(); north.moveTo(-hw, 0); north.lineTo(hw, 0); north.lineTo(hw, H); north.lineTo(-hw, H); north.closePath();
  const hole = new THREE.Path(); hole.moveTo(-1.1, 1.0); hole.lineTo(1.1, 1.0); hole.lineTo(1.1, 2.1); hole.lineTo(-1.1, 2.1); hole.closePath(); north.holes.push(hole);
  const nw = M(new THREE.ExtrudeGeometry(north, { depth: 0.25, bevelEnabled: false }).translate(0, 0, -hd - 0.25), wall); g.add(nw);
  // door in the north wall, right of the window
  g.add(M(box(1.0, 2.1, 0.06, 2.6, 1.05, -hd - 0.27), woodM('#2a5a8a')));
  g.add(M(box(0.25, H, D, -hw - 0.12, H / 2, 0), wall), M(box(0.25, H, D, hw + 0.12, H / 2, 0), wall), M(box(W + 0.5, H, 0.25, 0, H / 2, hd + 0.12), wall));
  const roof = M(box(W + 1.4, 0.08, D + 1.6, 0, H + 0.35, 0), SD('#ffffff', { map: tt, roughness: 0.5, metalness: 0.5 })); roof.rotation.x = 0.1; g.add(roof);
  g.add(M(box(W, 0.04, D, 0, 0.02, 0), SD('#b89a78', { roughness: 0.95 }), false, true));
  // window frame (blue painted wood)
  const fr = SD('#2a6aa8', { roughness: 0.6 });
  g.add(M(box(2.4, 0.1, 0.32, 0, 0.95, -hd - 0.12), fr), M(box(2.4, 0.1, 0.32, 0, 2.15, -hd - 0.12), fr), M(box(0.1, 1.3, 0.32, -1.15, 1.55, -hd - 0.12), fr), M(box(0.1, 1.3, 0.32, 1.15, 1.55, -hd - 0.12), fr));
  // chalkboard on the south wall (inside), facing north
  const cb = new THREE.Group(); cb.position.set(0, 0, hd - 0.02);
  const boardTex = paintedTexture('ce-chalkboard', 1024, 400, (ctx, w, h) => { ctx.fillStyle = '#23382e'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.03 * hash(i, 4)})`; ctx.fillRect(hash(i, 1) * w, hash(i, 2) * h, 80 * hash(i, 3), 30); } }, { repeat: false });
  cb.add(M(box(3.6, 1.4, 0.06, 0, 1.75, 0), [SD('#5a3a22'), SD('#5a3a22'), SD('#5a3a22'), SD('#5a3a22'), SD('#5a3a22'), SD('#ffffff', { map: boardTex, roughness: 0.9 })]));
  const writeTex = paintedTexture('ce-chalk-words', 1024, 400, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f4f2ea'; ctx.font = '700 120px "Comic Sans MS", Montserrat, sans-serif'; ctx.fillText('2 + 2 = 4', 120, 170); ctx.font = '700 90px Montserrat, sans-serif'; ctx.fillText('A  B  C', 160, 320); }, { repeat: false });
  const words = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.33), new THREE.MeshLambertMaterial({ map: writeTex, transparent: true, emissive: '#ffffff', emissiveMap: writeTex, emissiveIntensity: 0.15 }));
  words.position.set(0, 1.75, -0.04); words.rotation.y = Math.PI; cb.add(words); g.add(cb);
  g.userData.write = (k) => { words.scale.x = Math.max(0.001, k); words.position.x = 1.7 * (1 - k); };
  // desks: two rows of three, benches
  const desk = woodM('#9a6a3a', [1, 1]);
  for (const z of [-0.6, 0.9]) for (const x of [-2.4, 0, 2.4]) { g.add(M(box(1.5, 0.06, 0.6, x, 0.76, z), desk)); for (const sx of [-0.65, 0.65]) g.add(M(box(0.06, 0.74, 0.5, x + sx, 0.37, z), desk)); g.add(M(box(1.4, 0.05, 0.3, x, 0.45, z - 0.55), desk)); }
  // a warm lamp inside so the room reads
  const lamp = new THREE.PointLight('#ffd8a0', 9, 9, 1.6); lamp.position.set(0, 2.8, 0); g.add(lamp);
  g.add(M(new THREE.SphereGeometry(0.12, 12, 8).translate(0, 2.85, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c8').multiplyScalar(1.6) }), 1), false, false));
  return g;
}
/** Three small birds sitting on the long fence (they hop off when things get loud: userData.fly(k)). */
function fenceBirds() {
  const g = new THREE.Group(), mat = SD('#3a3a46'), beak = SD('#e8a030'), birds = [];
  for (const [z, k] of [[-3.2, 0], [-2.6, 1], [5.5, 2]]) { const b = new THREE.Group(); b.add(M(new THREE.SphereGeometry(0.08, 10, 8).scale(1.4, 1, 1), mat), M(new THREE.SphereGeometry(0.055, 10, 8).translate(0.1, 0.06, 0), mat), M(new THREE.ConeGeometry(0.02, 0.06, 6).rotateZ(-Math.PI / 2).translate(0.17, 0.06, 0), beak)); b.position.set(0, gy(0, z) + 1.36, z); b.rotation.y = k; g.add(b); birds.push(b); }
  g.userData.birds = birds; return g;
}

// ================================================================ small props
/** A paint pot (white paint, wire handle). */
export function paintPot() {
  const g = new THREE.Group(), tin = SD('#c8ccd0', { metalness: 0.6, roughness: 0.35 });
  g.add(M(new THREE.CylinderGeometry(0.13, 0.12, 0.24, 18).translate(0, 0.12, 0), tin), M(new THREE.CylinderGeometry(0.12, 0.12, 0.01, 18).translate(0, 0.235, 0), SD('#fbfaf2', { roughness: 0.3 })));
  g.add(M(new THREE.TorusGeometry(0.13, 0.008, 6, 20, Math.PI).translate(0, 0.24, 0), tin));
  const drip = M(box(0.03, 0.08, 0.01, 0.06, 0.2, 0.125), SD('#fbfaf2')); g.add(drip);
  return g;
}
/** A paintbrush, grip at the origin, bristles up +y (wet white tip). */
export function brush() {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.016, 0.02, 0.32, 10).translate(0, 0.08, 0), SD('#a8582a')), M(box(0.07, 0.05, 0.03, 0, 0.26, 0), SD('#b8b8b8', { metalness: 0.6 })), M(box(0.065, 0.08, 0.026, 0, 0.32, 0), SD('#2a2018')), M(box(0.066, 0.035, 0.027, 0, 0.37, 0), SD('#fbfaf2')));
  return g;
}
/** Dark sunglasses (grip at the left hinge). */
export function sunglasses() {
  const g = new THREE.Group(), frame = SD('#141414', { roughness: 0.3 }), lens = SD('#20242c', { roughness: 0.05, metalness: 0.6 });
  for (const x of [0.06, 0.2]) { g.add(M(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 18).rotateX(Math.PI / 2).translate(x, 0.0, 0), lens)); g.add(M(new THREE.TorusGeometry(0.056, 0.008, 6, 20).translate(x, 0, 0), frame)); }
  g.add(M(box(0.04, 0.012, 0.012, 0.13, 0.02, 0), frame), M(box(0.012, 0.012, 0.16, -0.0, 0.01, -0.08), frame));
  g.scale.setScalar(1.6); return g;
}
/** A tin cup. */
export function cup() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14).translate(0, 0.05, 0), SD('#3a6ab8', { metalness: 0.3, roughness: 0.4 })), M(new THREE.TorusGeometry(0.03, 0.006, 6, 12).translate(0.05, 0.05, 0), SD('#3a6ab8'))); return g; }
/** A three-legged stool. */
export function stool() { const g = new THREE.Group(), wd = woodM('#7a5232'); g.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16).translate(0, 0.45, 0), wd)); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, l = M(new THREE.CylinderGeometry(0.025, 0.025, 0.47, 6).translate(0, 0.22, 0), wd); l.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); g.add(l); } return g; }
/** The chief's walking stick, grip at the origin, along +y. */
export function stick() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.018, 0.022, 1.5, 8).translate(0, -0.4, 0), SD('#5a3a1e')), M(new THREE.SphereGeometry(0.04, 10, 8).translate(0, 0.36, 0), SD('#3a2210'))); return g; }
/** A clipboard (held at the chest). */
export function clipboard() { const g = new THREE.Group(); g.add(M(box(0.24, 0.32, 0.012, 0, 0.12, 0), SD('#8a5a2a')), M(box(0.2, 0.26, 0.004, 0, 0.11, 0.008), SD('#fbfaf2')), M(box(0.08, 0.03, 0.02, 0, 0.27, 0.01), SD('#b8b8b8', { metalness: 0.6 }))); g.userData.grips = [[-0.12, 0.08], [0.12, 0.08]]; return g; }
/** A spray can for the stencil (grip at origin). */
export function sprayCan() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 14).translate(0, 0.05, 0), SD('#f2f2ea', { metalness: 0.4, roughness: 0.3 })), M(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8).translate(0, 0.165, 0), SD('#c8302a'))); return g; }
/** A folded paper plane (nose +x). */
export function paperPlane() {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: '#fbfaf4', side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.15 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0.16, 0, 0, -0.12, 0, 0.09, -0.12, 0.02, 0, 0.16, 0, 0, -0.12, 0.02, 0, -0.12, 0, -0.09, 0.16, 0, 0, -0.12, 0.02, 0, -0.12, -0.04, 0], 3)); geo.computeVertexNormals();
  g.add(M(geo, mat)); return g;
}
/** A pink cartoon spray mist burst for the stencil (userData.on(k)). */
export function mist() { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })); m.userData.on = (k) => { m.visible = k > 0.02; m.scale.setScalar(0.4 + 1.2 * k); m.material.opacity = 0.55 * (1 - k * 0.6); }; return m; }
/** A dust puff that grows and fades (userData.at(k)). */
export function dustPuff(color = '#d8c09a') {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }), balls = [];
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat); g.add(b); balls.push([b, (i / 7) * TAU, 0.6 + hash(i, 3) * 0.6]); }
  g.userData.at = (k) => { g.visible = k > 0.001 && k < 0.999; mat.opacity = 0.75 * (1 - k); balls.forEach(([b, a, s]) => { b.position.set(Math.cos(a) * k * 0.7 * s, 0.1 + k * 0.35 * s, Math.sin(a) * k * 0.5 * s); b.scale.setScalar(0.5 + k * 1.4 * s); }); };
  g.userData.at(0); return g;
}

// ================================================================ animals
// A quadruped: nose toward local +x, origin on the ground under the body centre. Legs are hip → knee → foot with two joints,
// so poses keep the feet on the ground (body height follows the stance legs). API on group.userData:
//   gait(phase, amp, lift)  phase in cycles (walk: diagonal pairs), amp = hip swing (rad), lift = knee lift in swing
//   crouch(k)               0 stand → 1 flat crouch (body drops, knees fold)
//   look(yaw, pitch)        head turn (rad)
//   face({ lids, brow, pupil:[x,y], mouth, ears })   cartoon face state
//   tail(a)                 tail swing angle
//   stride(amp, period)     ground speed (m/s) that matches a walk with this amp and period (no foot sliding)
export function quadruped({ len = 1.6, hip = 0.8, wid = 0.5, upper = 0.42, lower = 0.4, legR = 0.07, body, coat, belly, hoof = '#2a2420', head, tailLen = 0.7, tuft = '#2a1e14', tailRest = -0.25, name = 'animal' }) {
  const g = new THREE.Group(); g.name = name;
  const root = new THREE.Group(); g.add(root);                 // body root at hip height (moves with crouch and bob)
  const torso = new THREE.Group(); root.add(torso); body(torso);
  const legs = [];
  const legMat = coat, footMat = SD(hoof, { roughness: 0.6 });
  for (const [fx, side] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // FL, FR, BL, BR (side +1 = +z)
    const hp = new THREE.Group(); hp.position.set(fx * len * 0.36, -0.06, side * wid * 0.36); root.add(hp);
    hp.add(M(new THREE.CylinderGeometry(legR * 1.7, legR, upper, 12).translate(0, -upper / 2, 0), legMat), M(new THREE.SphereGeometry(legR * 1.9, 12, 10).scale(1.2, 1.3, 1).translate(0, 0.02, 0), legMat));
    const kn = new THREE.Group(); kn.position.y = -upper; hp.add(kn);
    kn.add(M(new THREE.SphereGeometry(legR * 1.05, 10, 8), legMat), M(new THREE.CylinderGeometry(legR, legR * 0.85, lower, 10).translate(0, -lower / 2, 0), legMat));
    kn.add(M(new THREE.CylinderGeometry(legR * 1.05, legR * 1.15, 0.09, 10).translate(0, -lower + 0.03, 0), footMat));
    legs.push({ hp, kn, front: fx > 0, side });
  }
  // head on a neck pivot at the front
  const neck = new THREE.Group(); neck.position.set(len * 0.5, 0.18, 0); root.add(neck);
  const hd = new THREE.Group(); neck.add(hd); const faceApi = head(hd);
  // tail: two segments from the back
  const tl = new THREE.Group(); tl.position.set(-len * 0.52, 0.12, 0); root.add(tl);
  tl.add(M(new THREE.CylinderGeometry(0.025, 0.02, tailLen, 6).translate(0, -tailLen / 2, 0), coat));
  tl.add(M(new THREE.SphereGeometry(0.07, 8, 6).scale(0.8, 1.6, 0.8).translate(0, -tailLen - 0.05, 0), SD(tuft)));
  tl.rotation.z = tailRest;
  const L0 = upper + lower;
  let crouchK = 0, bob = 0, hips = [0, 0, 0, 0], knees = [0, 0, 0, 0];
  const apply = () => {
    let hsum = 0;
    legs.forEach((l, i) => {
      const c = crouchK, sgn = l.front ? -1 : 1;              // front knees bend back, hind knees (hocks) bend forward
      const ch = sgn * -1.1 * c, ck = sgn * 2.2 * c;
      l.hp.rotation.z = hips[i] + ch; l.kn.rotation.z = knees[i] * sgn + ck;
      const a = l.hp.rotation.z, b = a + l.kn.rotation.z;
      if (i === 0 || i === 2) hsum += upper * Math.cos(a) + lower * Math.cos(b);
    });
    root.position.y = hsum / 2 + 0.06 + bob;
  };
  g.userData.gait = (phase, amp = 0.35, lift = 0.6) => {
    const off = [0.0, 0.5, 0.5, 0.0];                          // trot-like diagonal pairs: FL+BR, FR+BL
    legs.forEach((l, i) => {
      const ph = TAU * (phase + off[i]), s = Math.sin(ph);
      hips[i] = amp * s;
      knees[i] = lift * Math.max(0, Math.cos(ph)) * Math.min(1, amp * 4);   // bend only while the leg swings forward
    });
    bob = 0.02 * Math.abs(Math.sin(TAU * phase)) * Math.min(1, amp * 3);
    apply();
  };
  g.userData.crouch = (k) => { crouchK = k; apply(); };
  g.userData.stride = (amp, period) => (4 * L0 * Math.sin(amp)) / period;
  g.userData.look = (yaw = 0, pitch = 0) => { neck.rotation.y = yaw; neck.rotation.z = pitch; };
  g.userData.face = faceApi;
  g.userData.tail = (a) => { tl.rotation.x = a; };
  g.userData.root = root; g.userData.neck = neck; g.userData.legs = legs; g.userData.torso = torso; g.userData.head = hd;
  g.userData.gait(0, 0, 0);
  return g;
}
/** Cartoon eyes on a head: white ellipsoids, black pupils, glints, lids in `lidColor`, thick brows. Returns a face(state) setter. */
export function cartoonEyes(hd, { at = [0.2, 0.1], sep = 0.11, r = 0.065, lidColor = '#ffffff', fwd = 0.35, mouth } = {}) {
  const white = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 }), ink = SD('#111111', { roughness: 0.3 }), lid = SD(lidColor);
  const eyes = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(at[0], at[1], s * sep); e.rotation.y = -s * fwd; hd.add(e);
    e.add(M(new THREE.SphereGeometry(r, 16, 12).scale(0.55, 1.15, 1), white, false));
    const pupil = M(new THREE.SphereGeometry(r * 0.5, 12, 10).scale(0.4, 1.1, 1), ink, false); e.add(pupil);
    const glint = M(new THREE.SphereGeometry(r * 0.15, 8, 6), white, false); e.add(glint);
    const top = M(new THREE.SphereGeometry(r * 1.08, 16, 12).scale(0.62, 1.18, 1.06), lid, false); e.add(top);
    const brow = M(new THREE.CapsuleGeometry(r * 0.16, r * 1.1, 4, 8).rotateX(Math.PI / 2), ink, false); brow.position.set(0.01, r * 1.55, 0); e.add(brow);
    eyes.push({ e, pupil, glint, top, brow, s });
  }
  let st = {};
  return (o = {}) => {
    st = { ...st, ...o }; const { lids = 0, brow = 0, pupil = [0, 0], browY = 0, squash = 1 } = st;
    for (const E of eyes) {
      E.e.scale.set(1, squash, 1);
      E.pupil.position.set(r * 0.5, pupil[1] * r * 0.45, -E.s * pupil[0] * r * 0.45 * -1);
      E.glint.position.set(r * 0.62, pupil[1] * r * 0.45 + r * 0.3, -E.s * pupil[0] * r * 0.45 * -1 + r * 0.18);
      // lids: 0 open (lid folded above the eye) → 1 shut; the cap rotates down over the eye
      E.top.visible = lids > 0.02; E.top.position.set(0.004, r * 2.36 * (1 - lids), 0);   // a lid sphere slides down over the eye
      // brow: + = inner end down (angry / squint), − = inner end up (worried)
      E.brow.rotation.x = E.s * brow; E.brow.position.y = r * (1.55 + browY);
    }
    if (mouth) mouth(st);
  };
}
/** A cow: Tswana-style cattle, coat `look`: 'brown' | 'black' | 'red', `painted` gives the rump eyes (userData.paint(k1, k2)). */
export function cow({ look = 'brown', painted = false, seed = 1 } = {}) {
  const base = { brown: '#8a5a32', black: '#2a2622', red: '#a8482a' }[look] || look, spot = '#f2ece0';
  const ct = coatTex(`${look}-${seed}`, base, spot, seed); const coat = SD('#ffffff', { map: ct, roughness: 0.85 });
  const legCoat = SD('#ffffff', { map: ct, roughness: 0.85 });
  const muzzle = SD('#e8b8a0', { roughness: 0.7 }), hornM = SD('#efe6cc', { roughness: 0.5 });
  let paintApi = null;
  const g = quadruped({
    name: 'cow', len: 1.55, wid: 0.6, upper: 0.36, lower: 0.36, legR: 0.075, coat: legCoat, tailLen: 0.75, tuft: '#2a1e14',
    body(t) {
      const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20).rotateZ(Math.PI / 2);
      t.add(M(cap(0.37, 1.0).scale(1, 1.0, 0.9).translate(0, 0.3, 0), coat));                                     // barrel
      t.add(M(new THREE.SphereGeometry(0.36, 20, 14).scale(1.0, 1.05, 0.9).translate(0.55, 0.36, 0), coat));          // shoulders
      for (const z of [-0.17, 0.17]) t.add(M(new THREE.SphereGeometry(0.2, 14, 10).translate(-0.56, 0.5, z), coat));   // hip bones
      t.add(M(new THREE.SphereGeometry(0.13, 12, 8).scale(1, 0.75, 1.25).translate(-0.4, -0.05, 0), muzzle));        // udder
      t.add(M(new THREE.CylinderGeometry(0.17, 0.25, 0.55, 14).rotateZ(-1.15).translate(0.86, 0.42, 0), coat));        // neck
      t.add(M(new THREE.SphereGeometry(0.16, 12, 8).scale(1.4, 0.6, 0.6).translate(0.78, 0.06, 0), coat));              // dewlap
      if (painted) {
        const tex = paintedEyeTex(), mats = [0, 1].map(() => new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.05, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2 }));
        const planes = [-1, 1].map((sd, i) => {
          const z = 0.15 * sd, x = -0.5 - Math.sqrt(0.37 ** 2 - (z / 0.9) ** 2) - 0.012, a = Math.asin(z / 0.9 / 0.37);
          const pv = new THREE.Group(); pv.position.set(x, 0.38, z); pv.rotation.y = -Math.PI / 2 - a; t.add(pv);
          const p = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.34).translate(0, -0.05, 0), mats[i]); pv.add(p); return p;
        });
        paintApi = (k1 = 1, k2 = 1) => { [k1, k2].forEach((k, i) => { const p = planes[i]; p.visible = k > 0.01; p.scale.set(1, Math.max(0.01, k), 1); p.position.y = 0.17 * (1 - k); }); };
        paintApi(1, 1);
      }
    },
    head(hd) {
      hd.position.set(0.32, 0.38, 0); hd.rotation.z = -0.35;
      hd.add(M(new THREE.SphereGeometry(0.2, 18, 14).scale(1.15, 0.95, 0.85).translate(0.12, 0.02, 0), coat));
      hd.add(M(new THREE.SphereGeometry(0.15, 16, 12).scale(1.2, 0.85, 1.0).translate(0.36, -0.08, 0), muzzle));
      for (const s of [1, -1]) {
        hd.add(M(new THREE.SphereGeometry(0.022, 8, 6).translate(0.53, -0.06, s * 0.06), SD('#3a2018')));
        hd.add(M(new THREE.SphereGeometry(0.1, 10, 8).scale(0.35, 0.5, 1.15).translate(0.02, 0.1, s * 0.22), coat));
        hd.add(tube([[0.04, 0.16, s * 0.1], [0.0, 0.26, s * 0.24], [0.1, 0.36, s * 0.29]], 0.028, hornM, 10));
      }
      const tongue = M(new THREE.SphereGeometry(0.06, 10, 8).scale(1.2, 0.4, 1).translate(0.47, -0.17, 0), SD('#e86a8a'), false); tongue.visible = false; hd.add(tongue);
      return cartoonEyes(hd, { at: [0.25, 0.09], sep: 0.115, r: 0.055, lidColor: base, fwd: 0.55, mouth: (s) => { tongue.visible = !!s.mouth; } });
    },
  });
  g.userData.paint = (k1, k2) => paintApi?.(k1, k2);
  g.userData.painted = painted;
  g.userData.face({ lids: 0.25, pupil: [0, 0] });
  return g;
}
/** A lion: tawny body, dark mane round the head, ears that can flatten (face({ ears })), a tongue for licking lips. */
export function lion({ seed = 1 } = {}) {
  const fur = SD('#ffffff', { map: furTex('lion', '#e0aa58', '#b8803a'), roughness: 0.9 }), legFur = SD('#d8a050', { roughness: 0.9 }), cream = SD('#f2dcb0', { roughness: 0.9 });
  const mane = SD('#ffffff', { map: furTex('mane', '#9a5222', '#5a2a10'), roughness: 1 });
  let ears = [];
  const g = quadruped({
    name: 'lion', len: 1.4, wid: 0.46, upper: 0.32, lower: 0.32, legR: 0.07, coat: legFur, hoof: '#c8904a', tailLen: 0.8, tuft: '#4a2410', tailRest: -0.95,
    body(t) {
      t.add(M(new THREE.CapsuleGeometry(0.25, 0.85, 8, 18).rotateZ(Math.PI / 2).scale(1, 1.0, 0.9).translate(-0.05, 0.2, 0), fur));
      t.add(M(new THREE.SphereGeometry(0.3, 18, 14).scale(1, 1.05, 0.88).translate(0.45, 0.25, 0), fur));           // chest
      t.add(M(new THREE.CapsuleGeometry(0.17, 0.7, 6, 14).rotateZ(Math.PI / 2).translate(-0.05, 0.02, 0), cream));   // belly
    },
    head(hd) {
      hd.position.set(0.1, 0.36, 0);
      const R = rng(seed + 4);
      // the mane: a ring of tufts round the face, thicker on top and at the neck, never in front of the face
      for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, rr = 0.25 + 0.03 * R(), sz = 0.1 + 0.035 * R() + (Math.sin(a) > 0.3 ? 0.02 : 0); hd.add(M(new THREE.SphereGeometry(sz, 10, 8).scale(0.8, 1, 1).translate(-0.04, Math.sin(a) * rr, Math.cos(a) * rr), mane)); }
      hd.add(M(new THREE.SphereGeometry(0.27, 16, 12).scale(0.75, 1, 1).translate(-0.14, -0.02, 0), mane));
      hd.add(M(new THREE.SphereGeometry(0.19, 18, 14).scale(1.0, 0.98, 0.95).translate(0.08, 0.02, 0), fur));
      hd.add(M(new THREE.SphereGeometry(0.11, 14, 10).scale(1.15, 0.78, 1.15).translate(0.24, -0.06, 0), cream));
      hd.add(M(new THREE.SphereGeometry(0.042, 10, 8).scale(0.8, 0.7, 1.3).translate(0.35, -0.0, 0), SD('#3a2018')));
      for (const s of [1, -1]) { const e = new THREE.Group(); e.position.set(0.02, 0.17, s * 0.13); const m = M(new THREE.SphereGeometry(0.06, 10, 8).scale(0.45, 1, 0.9), fur); m.position.y = 0.04; e.add(m); hd.add(e); ears.push([e, s]); }
      const tongue = M(new THREE.SphereGeometry(0.06, 12, 8).scale(1.1, 0.35, 0.8).translate(0.31, -0.15, 0), SD('#e86a8a'), false); tongue.visible = false; hd.add(tongue);
      const face = cartoonEyes(hd, { at: [0.21, 0.07], sep: 0.085, r: 0.05, lidColor: '#e0aa58', fwd: 0.55, mouth: (s) => { tongue.visible = !!s.mouth; tongue.position.z = s.mouth === 'lick' ? 0.05 * Math.sin((s.lickT || 0) * 14) : 0; ears.forEach(([e, sd]) => { e.rotation.x = -sd * 1.2 * (s.ears || 0); }); } });
      return face;
    },
  });
  g.userData.face({ lids: 0.15 });
  return g;
}
/** A donkey: grey, long ears, white muzzle, a short dark mane, a red saddle blanket. */
export function donkey() {
  const fur = SD('#ffffff', { map: furTex('donkey', '#b8b2aa', '#9a948e'), roughness: 0.95 }), leg = SD('#a8a29a', { roughness: 0.9 }), white = SD('#ece6dc', { roughness: 0.9 }), dark = SD('#3a3634');
  const g = quadruped({
    name: 'donkey', len: 1.4, wid: 0.5, upper: 0.42, lower: 0.38, legR: 0.06, coat: leg, hoof: '#2a2420', tailLen: 0.6,
    body(t) {
      t.add(M(new THREE.CapsuleGeometry(0.29, 0.8, 8, 18).rotateZ(Math.PI / 2).scale(1, 1, 0.92).translate(0, 0.27, 0), fur));
      t.add(M(rbox(0.7, 0.08, 0.62, 0.03).translate(-0.05, 0.6, 0), SD('#b8302a')), M(rbox(0.72, 0.03, 0.64, 0.01).translate(-0.05, 0.55, 0), SD('#f2c230')));
    },
    head(hd) {
      hd.position.set(0.05, 0.25, 0); hd.rotation.z = 0.35;
      hd.add(M(rbox(0.36, 0.5, 0.26, 0.11).translate(0.0, 0.18, 0), fur));
      hd.add(M(rbox(0.4, 0.26, 0.24, 0.1).translate(0.12, 0.42, 0).rotateZ(-0.6), fur));
      hd.add(M(rbox(0.2, 0.2, 0.22, 0.08).translate(0.42, 0.18, 0), white));
      hd.add(M(box(0.5, 0.06, 0.05, -0.12, 0.42, 0), dark));
      for (const s of [1, -1]) { const e = M(new THREE.SphereGeometry(0.06, 10, 8).scale(0.6, 3.2, 1).translate(0, 0.2, 0), fur); e.position.set(0.12, 0.6, s * 0.08); e.rotation.x = s * 0.35; hd.add(e); }
      return cartoonEyes(hd, { at: [0.22, 0.47], sep: 0.09, r: 0.05, lidColor: '#9a9490', fwd: 0.5 });
    },
  });
  g.userData.face({ lids: 0.45 });
  return g;
}
/** Place an animal at ground point [x, z] heading `yaw` (rad; 0 = nose toward +x, π/2 = toward −z). */
export function putAnimal(a, x, z, yaw = 0) { a.position.set(x, gy(x, z), z); a.rotation.y = yaw; return a; }

// ================================================================ the teacher's "back of the head" (cards always face the lens)
/** A mask that covers a card's face with the back of a bob haircut and two cartoon eyes drawn on it. userData.blink(k). */
export function backOfHead(card, { hair = '#2a1a12' } = {}) {
  const r = card.headRadius() * 1.12, g = new THREE.Group();
  const tex = (blink) => paintedTexture(`ce-backhead-${blink ? 'b' : 'o'}`, 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx, cy, 124, 0, TAU); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(cx, cy, 116, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 22, cy - 105); ctx.quadraticCurveTo(cx + i * 30, cy, cx + i * 26, cy + 110); ctx.stroke(); }
    for (const s of [-1, 1]) {
      const x = cx + s * 40, y = cy - 6;
      if (blink) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.quadraticCurveTo(x, y + 12, x + 24, y); ctx.stroke(); continue; }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(x, y, 30, 36, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 25, 31, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(x - s * 4, y + 4, 12, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - s * 8, y - 2, 4, 0, TAU); ctx.fill();
    }
  }, { repeat: false });
  const open = tex(false), shut = tex(true);
  const mat = new THREE.MeshLambertMaterial({ map: open, transparent: true, alphaTest: 0.1, emissive: '#ffffff', emissiveMap: open, emissiveIntensity: 0.35 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), mat); g.add(m);
  card.update(0); const hc = card.headCenter().sub(card.group.position);
  g.position.set(0, hc.y - card.pivot.position.y, 0.03); card.pivot.add(g);
  g.userData.blink = (b) => { const t = b ? shut : open; if (mat.map !== t) { mat.map = t; mat.emissiveMap = t; mat.needsUpdate = true; } };
  return g;
}
