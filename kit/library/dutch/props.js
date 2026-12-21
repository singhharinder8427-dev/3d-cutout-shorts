// Props and the one connected world for "Why the Dutch Flooded Their Own Country" (1672). Units are metres.
// The dike runs north-south along x = 0 (Holland and Amsterdam lie WEST of it, x < 0). East of the dike lies the low polder that the Dutch
// flood (x 1..58); the French army and its camp stand beyond it (x > 58); Naarden's star fort lies far north-east on the causeway road
// (z = -32) that leads west over the dike to Amsterdam's spires on the horizon. Every beat builds this same world at the same coordinates.
import * as THREE from 'three';
import { addDaylight, aimSun, fitSun } from '../../sets.js';
import { barkMat, cloudSprites, colorTex, fbm, foliageMat, grassTufts, leafAtlas, normalTex, plant, realTree } from '../../nature.js';
import { glow } from '../../core.js';
import { makeSky } from '../../sky.js';
import { paintedTexture, rng } from '../../textures.js';
import { M, SD, TAU, V, box, cartoonEyes, hash, quadruped, rbox, smooth, tube, woodM } from '../savanna/base.js';

export { M, SD, V, smooth, TAU };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };

export const MAP = {
  crest: 1.6,                         // dike crest height
  keeper: [0.2, -2.9],                // the dike keeper's spot on the crest (z, see scene)
  breach: [0.0, -4.5],                // the plug in the dike that the spade breaks
  gate: [0.0, 7.0],                   // the sluice gate
  gauge: [7.2, 9.4],                  // the 50 cm gauge post in the flood
  farm: [15.0, -12.0], barn: [14.0, 27.0], mill: [-22.0, -16.0],
  shore: 31.32,                          // east edge of the flood
  road: -32,                          // causeway road z
  naarden: [58, -50], spires: -150,
};
export const gy = () => 0;
export const P = (x, z, dy = 0) => [x, dy, z];
export function putAnimal(a, x, z, yaw = 0) { a.position.set(x, 0, z); a.rotation.y = yaw; return a; }

// ================================================================ textures
const polderTex = () => colorTex('dw-polder', 512, 512, (u, v, x, y) => { const n = fbm(u * 6, v * 6, 301, 4), blade = hash(x, Math.floor(y / 3)) > 0.6 ? 1 : 0; let c = lerp3(rgb('#5f8a3a'), rgb('#9cc25a'), n); c = lerp3(c, rgb('#3f6a28'), 0.35 * blade); if (fbm(u * 3, v * 3, 307, 2) > 0.64) c = lerp3(c, rgb('#8a7a4a'), 0.4); return c; });
const dikeTex = () => colorTex('dw-dike', 256, 256, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 311, 4); const grass = lerp3(rgb('#4f7a30'), rgb('#86b050'), n); return hash(x, y) > 0.985 ? lerp3(grass, [220, 220, 160], 0.5) : grass; });
const mudTex = () => colorTex('dw-mud', 256, 256, (u, v, x, y) => { const n = fbm(u * 9, v * 9, 321, 4); const c = lerp3(rgb('#6a5236'), rgb('#9a7c52'), n); return hash(x, y) > 0.97 ? lerp3(c, [200, 180, 140], 0.4) : c; });
const brickTex = () => colorTex('dw-brick', 256, 256, (u, v) => { const row = Math.floor(v * 12), off = row % 2 ? 0.5 : 0, b = Math.floor(u * 6 + off), f = (v * 12) % 1, g = (u * 6 + off) % 1; const base = lerp3(rgb('#a8482c'), rgb('#c8683c'), hash(b, row)); const m = f < 0.12 || g < 0.06 ? 0.72 : 1; return base.map((k) => k * m); });
const tileTex = () => colorTex('dw-tile', 256, 256, (u, v) => { const r = 0.82 + 0.18 * Math.sin(u * TAU * 14); return lerp3(rgb('#8a2a1c'), rgb('#c8502c'), fbm(u * 5, v * 5, 331, 3)).map((k) => k * r); });
const thatchTex = () => colorTex('dw-thatch', 256, 256, (u, v, x) => { const s = 0.75 + 0.25 * Math.sin(x * 1.7 + fbm(u * 6, v * 30, 341, 2) * 6); return lerp3(rgb('#8a7032'), rgb('#d8bc66'), fbm(u * 4, v * 40, 342, 3)).map((k) => k * s); });
const waterN = () => normalTex('dw-water-n', 256, (u, v) => 0.55 * fbm(u * 8, v * 8, 351, 4) + 0.45 * (0.5 + 0.5 * Math.sin((v * 6 + fbm(u * 4, v * 4, 352, 2) * 1.5) * TAU)), 4);
const mk = (tex, rep, extra = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, roughness: 0.92, ...extra }); };

// ================================================================ sky and light
/** Pale Dutch morning: soft blue sky, cloud sprites, light haze. Sets world.sun. */
export function sky(w) {
  const s = w.scene;
  s.add(makeSky({ zenith: '#3a7ce0', horizon: '#e6eef2' }));
  s.fog = new THREE.FogExp2('#dbe6ec', 0.0036);
  const { sun } = addDaylight(s, { dir: [0.5, 0.6, 0.55], sun: 3.6, color: '#fff0dc' }); w.sun = sun; w.grade = 'exterior';
  s.add(cloudSprites(Array.from({ length: 22 }, (_, i) => ({ pos: [(hash(i, 9) - 0.5) * 1100, 90 + hash(i, 10) * 80, -260 - hash(i, 11) * 380], size: 90 + hash(i, 12) * 150, v: i % 3, drift: 0 })), { warm: false }));
  s.add(cloudSprites(Array.from({ length: 10 }, (_, i) => ({ pos: [(hash(i, 19) - 0.5) * 900, 80 + hash(i, 20) * 60, 260 + hash(i, 21) * 200], size: 90 + hash(i, 22) * 120, v: i % 3, drift: 0 })), { warm: false }));
  const disc = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6dc').multiplyScalar(2.2), fog: false }), 1));
  disc.userData.update = (t, ww) => { disc.position.copy(ww.camera.position).addScaledVector(sun.userData.dir, 700); };
  s.add(disc);
  return sun;
}
export function lightShot(w, [x, z], r = 16, key = null, o = {}) { fitSun(w.sun, [x, z], r, 0); if (key) { aimSun(w.sun, key.pos, key.look, { az: 2.5, el: 0.7, ...o }); fitSun(w.sun, [x, z], r, 0); } }

// ================================================================ the world
/** Build the whole polder into `w`. Returns the parts the beats animate: { flood, dike, plug, gate, gauge, mill, farm, items }. */
export function polder(w, { seed = 1, clear = [] } = {}) {
  const keep = (x, z) => !clear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);   // beat-local clearings (a camera route through the trees)
  sky(w);
  const s = w.scene, R = rng(seed + 5), api = {};
  // ground: a huge green polder with ditches' dark lines, mud under the flood
  const gt = mk(polderTex(), [100, 100]); s.add(M(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), gt, false, true));
  const mudM = mk(mudTex(), [14, 20]); const mud = M(new THREE.PlaneGeometry(30, 90).rotateX(-Math.PI / 2).translate(16, 0.012, 0), mudM, false, true); s.add(mud);
  // the dike: a long grassy embankment along x = 0 with a flat crest; a timber-faced inner slope
  const dk = new THREE.Shape(); dk.moveTo(-5.2, 0); dk.lineTo(-1.5, MAP.crest); dk.lineTo(1.5, MAP.crest); dk.lineTo(4.6, 0); dk.closePath();
  const bz = MAP.breach[1], dikeM = mk(dikeTex(), [0.2, 8], { emissive: '#2a4818', emissiveIntensity: 0.4 });
  const seg = (z0, z1) => { const geo = new THREE.ExtrudeGeometry(dk, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0); geo.computeVertexNormals(); const m = M(geo, dikeM); s.add(m); return m; };
  seg(-60, bz - 0.85); seg(bz + 0.85, 60); api.dike = true;
  // the breach plug: the earth block the keeper breaks through (a box with the dike's grass top and earth sides)
  const plug = new THREE.Group(); plug.position.set(0, 0, MAP.breach[1]);
  const pm = M(new THREE.ExtrudeGeometry(dk, { depth: 1.7, bevelEnabled: false }).translate(0, 0, -0.85), mk(mudTex(), [1, 1], { emissive: '#4a3018', emissiveIntensity: 0.35 })); plug.add(pm); plug.add(M(box(3.4, 0.14, 1.9, 0, MAP.crest + 0.08, 0), woodM('#8a6a3a'))); for (const x of [-1.3, 1.3]) plug.add(M(box(0.16, 0.5, 1.8, x, MAP.crest + 0.3, 0), woodM('#6a4a2a')));
  s.add(plug); api.plug = plug;
  const lumps = []; for (let i = 0; i < 18; i++) { const m = M(new THREE.SphereGeometry(0.09 + 0.07 * hash(i, 1), 6, 5), SD('#6a5236', { roughness: 1 }), true, false); m.visible = false; s.add(m); lumps.push(m); }
  api.debris = (t, strikes) => { lumps.forEach((m, i) => { const t0 = strikes[i % strikes.length]; const u = t - t0 - 0.02 * (i % 4); const on = u > 0 && u < 0.9; m.visible = on; if (on) { const a = hash(i, 5) * 6.28, v = 1.4 + 1.8 * hash(i, 6); m.position.set(0.6 + Math.cos(a) * v * u * 0.8, MAP.crest + 0.4 + 2.6 * u - 4.9 * u * u, MAP.breach[1] + Math.sin(a) * v * u); } }); };
  // water jet through the breach (a sloping translucent ramp that scrolls) and the pool it feeds
  const wn = waterN().clone(); wn.needsUpdate = true; wn.repeat.set(6, 2);
  const waterM = new THREE.MeshStandardMaterial({ color: '#5a9aa4', roughness: 0.16, metalness: 0.15, normalMap: wn, normalScale: new THREE.Vector2(0.5, 0.5), transparent: true, opacity: 0.9, emissive: '#0c2a30', depthWrite: false });
  const jets = [];
  const jetAt = (z, wd) => {
    const g = new THREE.Group(), ramp = M(new THREE.PlaneGeometry(7.5, wd, 8, 2).rotateX(-Math.PI / 2), waterM, false, false); ramp.position.set(3.1, 0.7, 0); ramp.rotation.z = -0.28; g.add(ramp);
    const foam = new THREE.Group(); for (let i = 0; i < 14; i++) foam.add(M(new THREE.SphereGeometry(0.12, 6, 5), new THREE.MeshBasicMaterial({ color: '#eef6f8', transparent: true, opacity: 0.75, fog: true }), false, false)); foam.position.set(0.8, 0.9, 0); g.add(foam);
    g.position.set(0, 0, z); s.add(g);
    const o = { g, set: (k) => { g.visible = k > 0.01; ramp.scale.set(1, 1, Math.min(1, k)); foam.visible = k > 0.01; } };
    w.onUpdate((t) => { foam.children.forEach((b, i) => { const u = ((t * 1.6 + i / 14) % 1); b.position.set(u * 6, 0.05 + 0.5 * Math.sin(u * Math.PI) * (1 - u), (hash(i, 3) - 0.5) * wd * 0.7); b.scale.setScalar(0.5 + 0.5 * (1 - u)); }); });
    o.set(0); jets.push(o); return o;
  };
  api.jetBreach = jetAt(bz, 1.7); api.jetGate = jetAt(MAP.gate[1], 1.9); api.jetGate2 = jetAt(MAP.gate[1] + 5.2, 1.9);
  // the flood: a half-disc from the dike, level rising from 0 to 0.5 m; k = radius fraction, lv = depth
  const flood = M(new THREE.CircleGeometry(29.4, 64, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), waterM, false, true); flood.position.set(1.2, 0.02, MAP.breach[1]); flood.scale.setScalar(0.001); s.add(flood); api.flood = flood;
  api.level = (k, lv) => { flood.visible = k > 0.002; flood.scale.set(Math.max(0.001, k), 1, Math.max(0.001, k)); flood.position.y = 0.02 + lv; };
  api.level(1, 0.5);
  w.onUpdate((t) => { wn.offset.set(t * 0.12, -t * 0.4); });
  // the sluice gate in the dike: timber frame, a sliding gate board and a cranked winch
  const gate = sluiceGate(); gate.position.set(0, 0, MAP.gate[1]); s.add(gate); api.gate = gate;
  const gate2 = sluiceGate(); gate2.position.set(0, 0, MAP.gate[1] + 5.2); s.add(gate2); api.gate2 = gate2;
  // the 50 cm gauge post in the flood
  const gauge = gaugePost(); gauge.position.set(MAP.gauge[0], 0, MAP.gauge[1]); s.add(gauge); api.gauge = gauge;
  // farmhouse, barn, windmill, willows, reeds, canal, road
  const farm = farmhouse(); farm.position.set(MAP.farm[0], 0, MAP.farm[1]); farm.rotation.y = -0.4; s.add(farm); api.farm = farm;
  const barn = barnMesh(); barn.position.set(MAP.barn[0], 0, MAP.barn[1]); barn.rotation.y = 0.3; s.add(barn);
  const mill = windmill(); mill.position.set(MAP.mill[0], 0, MAP.mill[1]); s.add(mill); api.mill = mill;
  const mill2 = windmill(); mill2.position.set(-26, 0, 20); mill2.scale.setScalar(0.9); mill2.rotation.y = 0.5; s.add(mill2);
  willows(w, keep, [[8, -9, 1.0], [-9, 4, 0.9], [-18, -6, 1.0], [-22, 20, 1.0], [-12, -22, 1.0], [-30, 8, 1.1], [18, -20, 1.1], [26, -22, 1.0], [20, 22, 1.0], [30, 20, 1.1]], seed);
  const pop = realTree(seed + 41, { H: 11, crown: 1.5, density: 0.8 }), pfm = foliageMat(leafAtlas('summer'), { color: '#8ab060' }), pbm = barkMat({ color: '#7a6a5a' });
  const pl = []; for (let i = 0; i < 12; i++) pl.push({ x: 8 + i * 2.6, z: -25 + hash(i, 4) * 1.2, y: -0.1, s: 0.9 + 0.3 * hash(i, 2) }); for (let i = 0; i < 10; i++) pl.push({ x: 8 + i * 2.8, z: 29 + hash(i, 6), y: -0.1, s: 0.9 + 0.3 * hash(i, 8) });
  const pk = pl.filter((q) => keep(q.x, q.z)); s.add(plant(pop.trunk, pbm, pk, { cast: true }), plant(pop.foliage, pfm, pk, { cast: true }));
  for (const [x, z, ry, sc] of [[22, -16, 0.6, 0.9], [24, 25, -0.5, 1.0], [10, -26, 1.2, 0.8]]) { const f = farmhouse(); f.position.set(x, 0, z); f.rotation.y = ry; f.scale.setScalar(sc); s.add(f); }
  for (const [x, z] of [[14, -16], [22, -17], [27, -18], [18, 18], [28, 19]]) { const h = M(new THREE.ConeGeometry(1.1, 2.0, 10).translate(0, 1.0, 0), SD('#d8b866', { roughness: 1 })); h.position.set(x, 0, z); s.add(h); }
  const reeds = []; for (let i = 0; i < 260; i++) { const x = 2 + R() * 27, z = -42 + R() * 84; reeds.push({ x, z, y: 0, s: 0.5 + R() * 0.5 }); }
  const rg = grassTufts(reeds, { h: 0.7, w: 0.5, tint: [0.2, 0.4, 0.55] }); rg.userData.dressing = true; s.add(rg);
  const dry = []; for (let i = 0; i < 500; i++) { const x = -46 + R() * 44, z = -42 + R() * 90; dry.push({ x, z, y: 0, s: 0.5 + R() * 0.6 }); }
  const dg = grassTufts(dry, { h: 0.5, w: 0.6, tint: [0.28, 0.5, 0.55] }); dg.userData.dressing = true; s.add(dg);
  // causeway road along z = MAP.road from Naarden (east) west over the dike to Amsterdam
  const road = M(new THREE.PlaneGeometry(400, 4.2).rotateX(-Math.PI / 2).translate(0, 0.02, MAP.road), mk(mudTex(), [60, 1]), false, true); s.add(road);
  // Amsterdam's spires on the western horizon, Naarden's star fort in the north-east, the French camp on the east shore
  s.add(amsterdam()); const nf = starFort(); nf.position.set(MAP.naarden[0], 0, MAP.naarden[1]); s.add(nf); api.fort = nf;
  api.camp = camp(); s.add(api.camp);
  return api;
}

function willows(w, keep, list0, seed) {
  const list = list0.filter(([x, z]) => keep(x, z));
  const tree = realTree(seed + 31, { H: 7, crown: 4.0, density: 0.9 }), fm = foliageMat(leafAtlas('summer'), { color: '#a8c070' }), bm = barkMat({ color: '#8a7a6a' });
  const pl = list.map(([x, z, s]) => ({ x, z, y: -0.1, s }));
  w.scene.add(plant(tree.trunk, bm, pl, { cast: true }), plant(tree.foliage, fm, pl, { cast: true }));
}

// ================================================================ the dike works
function sluiceGate() {
  const g = new THREE.Group(), wd = woodM('#6a4a2a', [1, 1]), dk = woodM('#3a2a1a');
  for (const z of [-1.1, 1.1]) g.add(M(box(3.6, 2.0, 0.34, 0, 1.0, z), wd));              // two timber piers through the dike
  const board = M(box(0.18, 1.8, 1.9, 0, 0.9, 0), woodM('#8a6a3a', [1, 1])); g.add(board); g.userData.board = board;
  const frame = M(box(0.34, 0.3, 2.9, 0, 2.1, 0), wd); g.add(frame);
  const wheel = new THREE.Group(); wheel.position.set(-0.4, 2.35, 0); g.add(wheel);               // the winch: a spoked wheel and a crank
  wheel.add(M(new THREE.TorusGeometry(0.34, 0.035, 8, 20), dk));
  for (let i = 0; i < 4; i++) { const sp = M(box(0.7, 0.05, 0.05), dk); sp.rotation.z = (i / 4) * Math.PI; wheel.add(sp); }
  wheel.rotation.y = Math.PI / 2; g.userData.wheel = wheel;
  g.userData.open = (k) => { board.position.y = 0.9 + 1.5 * k; wheel.rotation.x = k * 9; };
  g.userData.open(0);
  return g;
}
function gaugePost() {
  const g = new THREE.Group();
  g.add(M(box(0.1, 1.6, 0.1, 0, 0.8, 0), woodM('#8a6a3a')));
  const tex = paintedTexture('dw-gauge', 128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f4efe0'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i <= 16; i++) { const y = h - i * (h / 16) * (1 / 1.0) * 0.9 - 14; ctx.fillStyle = i % 5 === 0 ? '#c0302a' : '#202020'; ctx.fillRect(i % 5 === 0 ? 14 : 40, y, i % 5 === 0 ? 100 : 60, 6); }
    ctx.fillStyle = '#c0302a'; ctx.font = 'bold 44px sans-serif'; ctx.fillText('50', 20, h - 0.5 / 1.6 * h * 0.97 - 22);
  }, { repeat: false });
  const board = M(new THREE.PlaneGeometry(0.34, 1.6), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }), false, false); board.position.set(0, 0.8, 0.08); g.add(board);
  const mark = M(box(0.5, 0.05, 0.22, 0, 0.5, 0.07), SD('#d02a22', { roughness: 0.6 }), false, false); g.add(mark);     // the 50 cm line
  return g;
}
export function spade() {
  const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 8).translate(0, -0.2, 0), woodM('#8a6a3a')));
  const blade = M(rbox(0.22, 0.3, 0.025, 0.02).translate(0, -0.95, 0), SD('#8a9098', { metalness: 0.5, roughness: 0.4 })); g.add(blade);
  g.add(M(box(0.16, 0.035, 0.035, 0, 0.42, 0), woodM('#8a6a3a')));
  return g;
}

// ================================================================ buildings
function farmhouse() {
  const g = new THREE.Group(), brick = mk(brickTex(), [2, 1.4]), tile = mk(tileTex(), [3, 2]);
  g.add(M(box(7, 3.4, 4.6, 0, 1.7, 0), brick));
  const roof = new THREE.Shape(); roof.moveTo(-2.6, 0); roof.lineTo(0, 2.2); roof.lineTo(2.6, 0); roof.closePath();
  const rg = M(new THREE.ExtrudeGeometry(roof, { depth: 7.4, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-3.7, 3.4, 0), tile); g.add(rg);
  g.add(M(box(0.8, 1.6, 0.8, 2.2, 4.6, 0.4), brick));                                                  // chimney
  for (const x of [-2, 2]) g.add(M(box(1.1, 1.2, 0.08, x, 2.0, 2.33), SD('#e8e4d0', { emissive: '#203040', emissiveIntensity: 0.15 })), M(box(1.3, 0.12, 0.14, x, 1.38, 2.36), SD('#f4f0e4')));
  g.add(M(box(1.1, 2.1, 0.1, 0, 1.05, 2.33), woodM('#2a5a3a')));
  return g;
}
function barnMesh() {
  const g = new THREE.Group(), wood = woodM('#5a3a2a', [3, 1]), thatch = mk(thatchTex(), [3, 2]);
  g.add(M(box(8, 3.0, 5.4, 0, 1.5, 0), wood));
  const roof = new THREE.Shape(); roof.moveTo(-3.1, 0); roof.lineTo(0, 3.0); roof.lineTo(3.1, 0); roof.closePath();
  g.add(M(new THREE.ExtrudeGeometry(roof, { depth: 8.6, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-4.3, 3.0, 0), thatch));
  g.add(M(box(2.4, 2.4, 0.12, 0, 1.2, 2.74), woodM('#3a2a1a')));
  return g;
}
function windmill() {
  const g = new THREE.Group(), brick = mk(brickTex(), [3, 4]);
  g.add(M(new THREE.CylinderGeometry(1.6, 2.6, 8, 14).translate(0, 4, 0), brick));
  g.add(M(new THREE.ConeGeometry(2.0, 2.2, 14).translate(0, 9.1, 0), mk(thatchTex(), [3, 1])));
  g.add(M(box(4.6, 0.3, 4.6, 0, 1.2, 0).scale(0.7, 1, 0.7), woodM('#4a3220')));
  const rot = new THREE.Group(); rot.position.set(0, 7.0, 2.1); g.add(rot);
  rot.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8).rotateX(Math.PI / 2), SD('#2a2018')));
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group(); arm.rotation.z = (i / 4) * TAU; rot.add(arm);
    arm.add(M(box(0.16, 7.6, 0.16, 0, 3.8, 0.08), woodM('#4a3220')));
    const sail = M(box(1.5, 5.4, 0.04, 0.85, 4.6, 0.12), SD('#f0ead8', { roughness: 0.9, side: THREE.DoubleSide })); arm.add(sail);
    for (let k = 1; k < 7; k++) arm.add(M(box(1.5, 0.05, 0.05, 0.85, 1.9 + k * 0.8, 0.14), woodM('#4a3220')));
  }
  g.userData.update = (t) => { rot.rotation.z = -t * 0.35; };
  return g;
}
function amsterdam() {
  const g = new THREE.Group(), brick = mk(brickTex(), [1, 3]), spireM = SD('#4a6a72', { roughness: 0.6 });
  const spec = [[-40, 20, 8], [-18, 26, 10], [-4, 34, 7], [14, 22, 9], [32, 30, 12], [50, 18, 8], [72, 24, 9]];
  for (const [dz, h, wd] of spec) {
    const x = MAP.spires, z = -30 + dz;
    g.add(M(box(wd, h, wd, x, h / 2, z), brick, false, false));
    g.add(M(new THREE.ConeGeometry(wd * 0.62, h * 0.8, 6).translate(x, h + h * 0.4, z), spireM, false, false));
  }
  for (let i = 0; i < 40; i++) { const z = -34 + i * 4.6, h = 8 + hash(i, 5) * 8, wd = 5 + hash(i, 6) * 3; g.add(M(box(wd, h, wd * 1.4, MAP.spires + 14 + hash(i, 7) * 8, h / 2, z), brick, false, false)); }
  return g;
}
function starFort() {
  const g = new THREE.Group(), wall = mk(brickTex(), [8, 1], { side: THREE.DoubleSide, emissive: '#7a3a22', emissiveIntensity: 0.55 });
  const star = new THREE.Shape(); const n = 5; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, r = i % 2 ? 11 : 20; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
  const geo = new THREE.ExtrudeGeometry(star, { depth: 5, bevelEnabled: false }).rotateX(-Math.PI / 2);
  g.add(M(geo, wall, true, true));
  g.add(M(new THREE.CylinderGeometry(3, 3.4, 9, 12).translate(0, 9.5, 0), wall));
  g.add(M(new THREE.ConeGeometry(3.8, 3.2, 12).translate(0, 15.6, 0), SD('#8a2a1c')));
  const pole = M(new THREE.CylinderGeometry(0.08, 0.08, 7, 6).translate(0, 19.2, 0), SD('#2a2018')); g.add(pole);
  const flag = frenchFlag(3.4, 2.2); flag.position.set(0, 21.5, 0); g.add(flag); g.userData.flag = flag; g.userData.raise = (k) => { pole.scale.y = 1; flag.visible = k > 0.02; flag.position.y = 17 + 4.6 * k; };
  g.userData.raise(0);
  g.userData.update = null;
  return g;
}
/** A French royal flag: white field with gold fleurs-de-lis dots, waving (userData.wave(t) via update). */
export function frenchFlag(wd = 1.2, ht = 0.8) {
  const tex = paintedTexture('dw-flag', 256, 160, (ctx, w, h) => { ctx.fillStyle = '#f6f2e6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d8aa30'; for (const [x, y] of [[64, 50], [128, 50], [192, 50], [96, 110], [160, 110]]) { ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.quadraticCurveTo(x + 22, y, x, y + 22); ctx.quadraticCurveTo(x - 22, y, x, y - 24); ctx.fill(); } ctx.strokeStyle = '#1a3a8a'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10); }, { repeat: false });
  const geo = new THREE.PlaneGeometry(wd, ht, 14, 4).translate(wd / 2, 0, 0), flag = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  const p0 = geo.attributes.position.array.slice();
  flag.userData.update = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p0[i * 3]; p.setZ(i, 0.12 * (x / wd) * wd * Math.sin(x * 5 - t * 6)); } p.needsUpdate = true; };
  return flag;
}
function camp() {
  const g = new THREE.Group(), canvas = SD('#e6dcc0', { roughness: 0.95 });
  const R = rng(77);
  for (let i = 0; i < 16; i++) {
    const x = 36 + R() * 10, z = 8 + R() * 40, sc = 0.9 + R() * 0.4;
    const t = M(new THREE.ConeGeometry(2.2 * sc, 3 * sc, 4).rotateY(Math.PI / 4).translate(x, 1.5 * sc, z), canvas); g.add(t);
    g.add(M(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6).translate(x, 3.4 * sc, z), SD('#2a2018')));
    if (i % 3 === 0) { const f = frenchFlag(1.2, 0.8); f.position.set(x, 3.7 * sc, z); g.add(f); }
  }
  return g;
}

// ================================================================ people's gear
export function musket() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.018, 0.02, 1.5, 6).translate(0, -0.2, 0), SD('#5a4630')), M(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 6).translate(0, 0.35, 0), SD('#2a2c30', { metalness: 0.6, roughness: 0.4 }))); return g; }
export function flagStaff() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6).translate(0, 0.4, 0), SD('#3a2a1a'))); const f = frenchFlag(0.9, 0.6); f.position.set(0, 1.35, 0); g.add(f); g.userData.flag = f; return g; }
export function drum() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 16), SD('#c8302a', { roughness: 0.6 })), M(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 16).translate(0, 0.14, 0), SD('#f2ecd8')), M(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 16).translate(0, -0.14, 0), SD('#f2ecd8'))); return g; }
/** The general's toy boat: a little wooden hull and a blue-white-red sail on a mast, about 22 cm long. */
export function toyBoat() {
  const g = new THREE.Group(), hull = new THREE.Shape(); hull.moveTo(-0.11, 0.035); hull.lineTo(0.12, 0.035); hull.lineTo(0.08, -0.02); hull.lineTo(-0.08, -0.02); hull.closePath();
  g.add(M(new THREE.ExtrudeGeometry(hull, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.035), woodM('#c8903a')));
  g.add(M(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6).translate(0, 0.14, 0), SD('#3a2a1a')));
  const tex = paintedTexture('dw-toysail', 96, 96, (ctx, w, h) => { ctx.fillStyle = '#2a4aa8'; ctx.fillRect(0, 0, 32, 96); ctx.fillStyle = '#f6f2e6'; ctx.fillRect(32, 0, 32, 96); ctx.fillStyle = '#c8302a'; ctx.fillRect(64, 0, 32, 96); }, { repeat: false });
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.17).translate(0, 0.15, 0), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); g.add(sail);
  return g;
}
/** A field gun on a carriage with two big spoked wheels; muzzle toward +x. userData.sink(k) tips it into the mud. */
export function cannon() {
  const g = new THREE.Group(), iron = SD('#2c2e32', { metalness: 0.6, roughness: 0.4 }), wd = woodM('#6a4a2a'), inner = new THREE.Group(); g.add(inner);
  inner.add(M(new THREE.CylinderGeometry(0.17, 0.22, 1.9, 14).rotateZ(-Math.PI / 2).translate(0.2, 0.95, 0), iron));
  inner.add(M(new THREE.SphereGeometry(0.2, 12, 10).translate(-0.78, 0.95, 0), iron));
  inner.add(M(new THREE.TorusGeometry(0.2, 0.03, 6, 14).rotateY(Math.PI / 2).translate(1.1, 0.95, 0), iron));
  for (const z of [-0.34, 0.34]) inner.add(M(box(1.8, 0.14, 0.12, -0.2, 0.7, z), wd));
  inner.add(M(box(1.1, 0.12, 0.12, -1.3, 0.5, 0).rotateZ(0.15), wd));
  const wheels = [];
  for (const z of [-0.6, 0.6]) {
    const wh = new THREE.Group(); wh.position.set(0.0, 0.62, z); inner.add(wh);
    wh.add(M(new THREE.TorusGeometry(0.62, 0.06, 8, 24), wd)); wh.add(M(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 10).rotateX(Math.PI / 2), iron));
    for (let i = 0; i < 6; i++) { const sp = M(box(1.2, 0.07, 0.05), wd); sp.rotation.z = (i / 6) * Math.PI; wh.add(sp); }
    wheels.push(wh);
  }
  g.userData.sink = (k) => { inner.position.y = -0.55 * k; inner.rotation.z = 0.12 * k; };
  g.userData.roll = (d) => wheels.forEach((wh) => { wh.rotation.z = -d / 0.62; });
  return g;
}
/** A flat river boat: planked hull with raised ends, thwarts, a punt pole. Bow toward +x. */
export function riverBoat() {
  const g = new THREE.Group(), pl = woodM('#7a5a34', [3, 1]);
  g.add(M(box(4.2, 0.12, 1.3, 0, 0.14, 0), pl));
  for (const z of [-0.7, 0.7]) g.add(M(box(4.0, 0.5, 0.1, 0, 0.4, z), pl));
  for (const s of [-1, 1]) { const e = M(box(0.7, 0.5, 1.3, s * 2.2, 0.5, 0), pl); e.rotation.z = s * 0.25; g.add(e); }
  for (const x of [-1.1, 0, 1.1]) g.add(M(box(0.14, 0.08, 1.4, x, 0.55, 0), pl));
  const pole = M(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), woodM('#9a7a4a')); pole.position.set(-0.4, 1.9, -0.3); pole.rotation.z = 0.18; g.add(pole); g.userData.pole = pole;
  return g;
}
/** A grounded merchant ship with two masts and furled sails. */
export function merchantShip() {
  const g = new THREE.Group(), hull = woodM('#4a3220', [4, 1]), deck = woodM('#8a6a3a', [3, 1]);
  const sh = new THREE.Shape(); sh.moveTo(-5.5, 1.4); sh.lineTo(5.8, 1.9); sh.lineTo(4.4, -0.4); sh.lineTo(-4.4, -0.4); sh.closePath();
  g.add(M(new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }).translate(0, 0, -1.6), hull));
  g.add(M(box(10.6, 0.1, 2.9, 0.2, 1.65, 0), deck));
  g.add(M(box(2.4, 1.2, 2.8, -4.3, 2.2, 0), hull));
  for (const [x, h] of [[-0.8, 8], [2.6, 7]]) {
    g.add(M(new THREE.CylinderGeometry(0.09, 0.14, h, 8).translate(x, 1.7 + h / 2, 0), SD('#3a2a1a')));
    for (const y of [3.6, 5.6]) { g.add(M(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6).rotateX(Math.PI / 2).translate(x, y + 1.5, 0), SD('#3a2a1a'))); g.add(M(box(0.05, 1.4, 3.0, x + 0.1, y + 0.8, 0), SD('#ebe3cc', { roughness: 0.95, side: THREE.DoubleSide }))); }
  }
  return g;
}

// ================================================================ horses (real proportions: barrel, withers, arched neck, wedge head, jointed legs)
/** A horse: nose toward +x, origin on the ground. Same API as the cow (gait, crouch, look, face, tail), plus userData.sink(m) to mire it. */
export function horse({ coat = '#cfc6b8', dark = '#a49a8c', mane = '#4a423a', blaze = true, seed = 1 } = {}) {
  const ct = colorTex(`dw-horse-${coat}`, 256, 256, (u, v, x, y) => { const n = fbm(u * 7, v * 7, 401 + seed, 3), s = 0.97 + 0.03 * Math.sin(y * 0.35 + n * 5); return lerp3(rgb(dark), rgb(coat), 0.62 + 0.38 * n).map((k) => k * s); });
  const body = SD('#ffffff', { map: ct, roughness: 0.78, emissive: '#9a8470', emissiveMap: ct, emissiveIntensity: 0.9 }), legM = SD('#ffffff', { map: ct, roughness: 0.78, emissive: coat, emissiveMap: ct, emissiveIntensity: 0.28 }), sock = SD('#e8e2d4', { roughness: 0.8 }), maneM = SD(mane, { roughness: 0.9 }), skin = SD('#3a2a24', { roughness: 0.6 });
  let eyeFace = null;
  const g = quadruped({
    name: 'horse', len: 2.1, wid: 0.62, upper: 0.44, lower: 0.46, legR: 0.075, coat: legM, hoof: '#1e1812', tailLen: 0.95, tuft: mane, tailRest: -0.18,
    body(t) {
      const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 28).rotateZ(Math.PI / 2);
      t.add(M(cap(0.4, 0.84).scale(1, 1.0, 0.82).translate(0.0, 0.3, 0), body));                                   // deep barrel
      t.add(M(new THREE.SphereGeometry(0.4, 26, 18).scale(1.12, 1.05, 0.8).translate(0.56, 0.34, 0), body));        // chest and shoulders
      t.add(M(new THREE.SphereGeometry(0.44, 26, 18).scale(1.1, 0.98, 0.84).translate(-0.6, 0.38, 0), body));      // croup and haunches (one smooth mass)
      t.add(M(new THREE.CylinderGeometry(0.14, 0.22, 0.55, 14).rotateZ(Math.PI / 2).translate(0.28, 0.5, 0).scale(1, 0.8, 1), body));  // withers ridge
      for (let i = 0; i < 12; i++) t.add(tube([[0.46 + i * 0.045, 0.78 + i * 0.045, 0.0], [0.48 + i * 0.045, 0.68 + i * 0.045, 0.05 - (i % 3) * 0.04], [0.48 + i * 0.045, 0.52 + i * 0.045, 0.08 - (i % 3) * 0.05]], 0.014, maneM, 4));
      const R = rng(seed + 9); for (let i = 0; i < 9; i++) t.add(tube([[-1.1, 0.66, (R() - 0.5) * 0.12], [-1.24, 0.4, (R() - 0.5) * 0.2], [-1.22 - 0.05 * R(), -0.2 - 0.3 * R(), (R() - 0.5) * 0.28]], 0.016, maneM, 6));
    },
    head(hd) {
      hd.position.set(0.0, 0.0, 0.0);
      // arched neck from the withers (back and below the pivot) up to the poll, built here so it turns with look()
      hd.add(M(new THREE.CylinderGeometry(0.19, 0.3, 0.95, 18).translate(0, 0, 0).rotateZ(-0.78).translate(-0.14, 0.36, 0), body));
      hd.add(M(new THREE.SphereGeometry(0.2, 14, 12).scale(1.0, 1.0, 0.8).translate(0.2, 0.84, 0), body));
      const head = new THREE.Group(); head.position.set(0.22, 0.88, 0); head.rotation.z = -0.95; hd.add(head);
      head.add(M(new THREE.SphereGeometry(0.17, 18, 14).scale(1.1, 0.95, 0.78), body));
      head.add(M(new THREE.CapsuleGeometry(0.075, 0.34, 8, 14).rotateZ(Math.PI / 2).scale(1, 1, 0.9).translate(0.3, -0.01, 0), body));
      head.add(M(new THREE.SphereGeometry(0.085, 12, 10).scale(1.0, 0.85, 0.95).translate(0.5, -0.02, 0), skin));            // muzzle
      for (const s of [1, -1]) {
        head.add(M(new THREE.SphereGeometry(0.014, 6, 5).translate(0.56, 0.0, s * 0.04), SD('#0a0806')));                     // nostrils
        const ear = M(new THREE.ConeGeometry(0.04, 0.17, 8).translate(0, 0.085, 0), body); ear.position.set(-0.06, 0.15, s * 0.07); ear.rotation.z = 0.3; ear.rotation.x = -s * 0.15; head.add(ear);
      }
      if (blaze) head.add(M(new THREE.CapsuleGeometry(0.02, 0.3, 4, 8).rotateZ(Math.PI / 2).translate(0.22, 0.06, 0), sock));
      for (let i = 0; i < 6; i++) head.add(tube([[-0.08 - i * 0.015, 0.14, 0.0], [-0.14 - i * 0.02, 0.1, 0.02 * (i % 2 ? 1 : -1)], [-0.18 - i * 0.02, 0.0, 0.03 * (i % 2 ? 1 : -1)]], 0.012, maneM, 4));   // forelock
      eyeFace = cartoonEyes(head, { at: [0.12, 0.06], sep: 0.115, r: 0.05, lidColor: coat, fwd: 0.5 });
      return eyeFace;
    },
  });
  // white socks on the lower legs
  g.userData.legs.forEach((l, i) => { if (i % 2 === 0) l.kn.add(M(new THREE.CylinderGeometry(0.078, 0.082, 0.2, 10).translate(0, -0.33, 0), sock)); });
  g.userData.hairMat = maneM;
  /** Anatomy ratios in the standing pose, in units of the back height (a real horse: belly at ~0.50, body length ~1.0-1.15, poll ~1.2-1.4). */
  g.userData.measure = () => {
    g.userData.gait(0, 0, 0); g.userData.crouch(0); g.updateMatrixWorld(true);
    const box = (root, skip) => { const b = new THREE.Box3(); root.traverse((o) => { if (o.isMesh && o.material !== skip) b.expandByObject(o); }); return b; };
    const tor = box(g.userData.torso, maneM), hd = box(g.userData.head, maneM), up = g.userData.legs[0].hp, lowLen = 0.46, upLen = 0.44, hoofs = g.userData.legs.map((l) => box(l.hp, maneM).min.y);
    const back = tor.max.y, belly = tor.min.y, len = tor.max.x - tor.min.x;
    return { backTop: +back.toFixed(3), legFrac: +(belly / back).toFixed(3), lenRatio: +(len / back).toFixed(3), pollRatio: +(hd.max.y / back).toFixed(3), legThick: +(0.075 / (upLen + lowLen)).toFixed(3), hoofGap: +Math.max(...hoofs.map(Math.abs)).toFixed(3), hoofSpread: +(Math.max(...hoofs) - Math.min(...hoofs)).toFixed(3) };
  };
  g.userData.face({ lids: 0.3 });
  return g;
}
