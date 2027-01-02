// The place: a small 1950s harbour street on a windy spring day. Office (open front) west, post office east, postbox and barrel between, sea behind and to the west.
import * as THREE from 'three';
import { addDaylight, makeSky, cloudSprites, grassTufts, realTree, barkMat, foliageMat, leafAtlas, paintedTexture, rng } from 'cutout';
import { BS, box, cyl, group, hash, LEN, M, noRay, SD, sheet, sm, text, V } from './base.js';

export const POST = [-1.9, -1.55], BARREL = [-3.0, -0.55], DESK = [-5.1, -3.55], DOOR = [0.75, -2.9], NOTICE = [0.75, 1.45, -2.86];
const tex = (key, w, h, draw, rep) => { const t = paintedTexture(key, w, h, draw); const c = t.clone(); c.needsUpdate = true; c.repeat.set(...rep); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c; };
const planks = (rep) => SD('#ffffff', { map: tex('el-plank', 256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#b07b4a', '#a06c3e', '#bb8856', '#986436'][i % 4]; x.fillRect(0, i * 32, 256, 32); x.fillStyle = '#6a4326'; x.fillRect(0, i * 32, 256, 2); x.fillRect((i * 97) % 256, i * 32, 2, 32); } }, rep) });
const cobble = (rep) => SD('#ffffff', { map: tex('el-cobble', 256, 256, (x) => { x.fillStyle = '#8f8a86'; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const r = hash(i, j); x.fillStyle = `hsl(${24 + 20 * r},${8 + 10 * r}%,${54 + 16 * hash(j, i)}%)`; x.beginPath(); x.roundRect(i * 32 + (j % 2) * 16 + 2, j * 32 + 2, 28, 28, 9); x.fill(); } }, rep) });
const brick = (col, rep) => SD('#ffffff', { map: tex(`el-brick-${col}`, 256, 256, (x) => { x.fillStyle = '#e8dcc8'; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 12; j++) for (let i = -1; i < 6; i++) { x.fillStyle = col; x.globalAlpha = 0.82 + 0.18 * hash(i, j); x.fillRect(i * 48 + (j % 2) * 24 + 2, j * 21 + 2, 44, 17); } x.globalAlpha = 1; }, rep) });
const board = (col, rep) => SD('#ffffff', { map: tex(`el-board-${col}`, 128, 128, (x) => { x.fillStyle = col; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(40,20,30,0.18)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16, 128, 2); }, rep) });

export function buildTown(w) {
  const s = w.scene, add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); s.add(o); return o; }, B = (mat, gw, gh, gd, x, y, z, cast = true) => add(M(new THREE.BoxGeometry(gw, gh, gd), mat.isMaterial ? mat : SD(mat), cast), x, y, z);
  s.add(makeSky({ zenith: '#3f86d8', horizon: '#cfe6f6', radius: 500 }));
  const clouds = cloudSprites(Array.from({ length: 16 }, (_, i) => ({ pos: [-140 + 19 * i + 9 * hash(i), 24 + 30 * hash(i, 2), -120 - 50 * hash(i, 3)], size: 24 + 18 * hash(i, 4), v: i % 3, drift: 1.6 })), {}); s.add(clouds);
  s.fog = new THREE.Fog('#cfe2ee', 60, 260);
  const { sun } = addDaylight(s, { dir: [-0.45, 0.72, 0.55], sun: 3.4, hemi: 0.5, color: '#eaf2ff' }); w.sun = sun;
  // ground: pavement, road, quay, sea
  const plane = (mat, gw, gd, x, y, z) => { const m = M(new THREE.PlaneGeometry(gw, gd).rotateX(-Math.PI / 2), mat, false, true); return add(m, x, y, z); };
  plane(cobble([16, 3]), 34, 5.6, 2, 0, -0.9); plane(cobble([10, 10]), 34, 4, 2, -0.012, 3.8); plane(SD('#c9b79a'), 34, 1.2, 2, 0.004, 2.0);
  const sea = plane(SD('#2f86a6', { roughness: 0.25, metalness: 0.1 }), 500, 500, -265, -0.6, 0); plane(SD('#2f86a6', { roughness: 0.25 }), 500, 260, 0, -0.62, 138); void sea;
  B(brick('#9a8f86', [20, 1]), 34, 0.8, 0.3, 2, -0.35, 5.9, false);
  for (let i = 0; i < 24; i++) { B('#f4f1e8', 0.09, 0.8, 0.09, -14 + i * 1.4, 0.4, 5.75); } B('#f4f1e8', 33, 0.09, 0.11, 2.1, 0.8, 5.75);
  B(brick('#9a8f86', [1, 1]), 0.3, 0.8, 9, -15, -0.35, 1.5, false);
  // land behind the street and the hill with its houses and lighthouse
  plane(SD('#7fb35a'), 140, 60, 40, -0.02, -34);
  const tufts = grassTufts(Array.from({ length: 220 }, (_, i) => ({ x: -14 + 40 * hash(i, 11), z: -7.6 - 12 * hash(i, 12), s: 0.8 + hash(i, 13) })), {}); s.add(tufts);
  for (let i = 0; i < 90; i++) add(M(new THREE.SphereGeometry(0.09, 6, 5), SD(['#ffd23f', '#ff6f91', '#ffffff'][i % 3], { emissive: ['#ffd23f', '#ff6f91', '#ffffff'][i % 3], emissiveIntensity: 0.25 }), false), -13 + 38 * hash(i, 21), 0.18, -8 - 10 * hash(i, 22));
  for (const [x, z, r, h] of [[22, -55, 30, 13], [-4, -70, 34, 16], [48, -48, 24, 10]]) add(M(new THREE.SphereGeometry(1, 28, 16), SD('#6fa550'), false), x, -3, z).scale.set(r, h, r * 0.6);
  for (let i = 0; i < 22; i++) { const x = -18 + 52 * hash(i, 31), z = -38 - 14 * hash(i, 32), y = Math.max(...[[22, -55, 30, 13], [-4, -70, 34, 16], [48, -48, 24, 10]].map(([cx, cz, r, h]) => -3 + h * Math.sqrt(Math.max(0, 1 - ((x - cx) / r) ** 2 - ((z - cz) / (0.6 * r)) ** 2)))) + 0.6; if (y < 0.5) continue; B(['#f6e7cf', '#f2b5a0', '#a8d0e8', '#f6d878'][i % 4], 2.2, 1.8, 2, x, y, z, false); add(M(new THREE.ConeGeometry(1.8, 1.2, 4).rotateY(Math.PI / 4), SD(['#b8503a', '#4a5a7a'][i % 2]), false), x, y + 1.5, z); }
  { const bm = barkMat(), fm = foliageMat(leafAtlas()); for (let i = 0; i < 6; i++) { const t = realTree(40 + i, { H: 4.6 + hash(i, 40), crown: 2.6 }), g = new THREE.Group(); g.add(M(t.trunk, bm), M(t.foliage, fm)); add(g, [-12, -9.9, 6.2, 9, 13, 18][i], 0, [-9, -11, -8, -10, -7.5, -9][i]); } }
  { const lx = -26, lz = -14; B('#8d877f', 7, 1.2, 5, lx, -0.3, lz, false); add(M(cyl(0.9, 1.4, 7), SD('#f4f1e8'), false), lx, 3.8, lz); for (const y of [2.2, 5]) add(M(cyl(1.17 - y * 0.03, 1.22 - y * 0.03, 1.0), SD('#c8392f'), false), lx, y, lz); add(M(cyl(0.8, 0.8, 1), SD('#ffe9a0', { emissive: '#ffd257', emissiveIntensity: 0.5 }), false), lx, 7.8, lz); add(M(new THREE.ConeGeometry(1.1, 1, 16), SD('#c8392f'), false), lx, 8.8, lz); }
  // boats rocking on the sea
  const boats = [[-22, 3, '#c8392f'], [-31, -6, '#2f7d5b'], [-19, 12, '#f2c230'], [4, 20, '#3f6fd0']].map(([x, z, col], i) => { const g = group(`boat ${i}`, [[col, new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.9, 0.8, 0.8)], ['#f4f1e8', box(3.4, 0.12, 1.3, 0, 0, 0)], ['#8a5a34', cyl(0.05, 0.05, 3, 0, 1.5, 0)], ['#fff8ea', new THREE.ConeGeometry(0.9, 2.4, 3).scale(1, 1, 0.08).translate(0.5, 1.7, 0)]]); g.userData.flies = 'bobs on the water'; return add(g, x, -0.3, z); });
  // ------------------------------------------------ the office: open front at z = -3, x -8.8 .. -3.9
  plane(planks([3, 2]), 5.8, 3.8, -6.05, 0.012, -4.9);
  const wall = board('#9fdccb', [3, 2]); wall.emissive = new THREE.Color('#ffffff'); wall.emissiveMap = wall.map; wall.emissiveIntensity = 0.2;
  B(wall, 5.9, 3.4, 0.16, -6.05, 1.7, -6.85); B(wall, 0.16, 3.4, 3.9, -9.0, 1.7, -4.9); B(wall, 0.16, 3.4, 3.9, -3.12, 1.7, -4.9);
  B('#5f8f85', 6.0, 0.5, 0.35, -6.05, 3.3, -3.0); for (const x of [-9.0, -3.12]) B('#f4efe2', 0.22, 3.4, 0.22, x, 1.7, -3.0);
  B(SD('#b8503a'), 6.5, 0.2, 4.4, -6.05, 3.7, -4.9, false); { const ceil = M(new THREE.PlaneGeometry(5.9, 3.9).rotateX(Math.PI / 2), BS('#cfeadf'), false, false); ceil.position.set(-6.05, 3.52, -4.9); s.add(ceil); } B(BS('#5f9f92'), 6.0, 0.42, 0.06, -6.05, 3.3, -2.79, false);
  { const sg = sheet(3.2, 0.36, (x, W2, H) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, W2, H); text(x, 'HARBOUR CHANDLERS', W2 / 2, H / 2, 38, '#25406f'); }); add(sg, -6.35, 3.3, -2.74); }
  // back wall: window on the sea, shelves with ledgers and coiled rope, clock, calendar, coat pegs
  { const win = sheet(1.4, 1.1, (x, W2, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fc4f0'); g.addColorStop(0.6, '#d8ecf8'); g.addColorStop(0.6, '#2f86a6'); g.addColorStop(1, '#1f6a88'); x.fillStyle = g; x.fillRect(0, 0, W2, H); x.strokeStyle = '#f4efe2'; x.lineWidth = 26; x.strokeRect(0, 0, W2, H); x.lineWidth = 12; x.beginPath(); x.moveTo(W2 / 2, 0); x.lineTo(W2 / 2, H); x.stroke(); }); add(win, -6.5, 2.05, -6.75); }
  for (const y of [1.5, 2.15, 2.8]) { B('#8a5a34', 1.35, 0.06, 0.3, -8.15, y - 0.24, -6.62); for (let i = 0; i < 9; i++) B(['#c8392f', '#2f7d5b', '#3f6fd0', '#f2c230', '#6a2f86'][(i + Math.round(y * 3)) % 5], 0.11, 0.34 + 0.08 * hash(i, y), 0.22, -8.7 + i * 0.135, y - 0.02, -6.62); }
  { const clock = sheet(0.6, 0.6, (x, W2) => { x.clearRect(0, 0, W2, W2); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(W2 / 2, W2 / 2, W2 * 0.46, 0, 7); x.fill(); x.lineWidth = 30; x.strokeStyle = '#8a5a34'; x.stroke(); x.strokeStyle = '#33262a'; x.lineWidth = 18; x.beginPath(); x.moveTo(W2 / 2, W2 / 2); x.lineTo(W2 / 2, W2 * 0.18); x.moveTo(W2 / 2, W2 / 2); x.lineTo(W2 * 0.72, W2 * 0.6); x.stroke(); }, { alpha: true }); add(clock, -4.9, 2.45, -6.74); }
  { const cal = sheet(0.46, 0.6, (x, W2, H) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W2, H); x.fillStyle = '#c8392f'; x.fillRect(0, 0, W2, H * 0.24); text(x, 'APRIL', W2 / 2, H * 0.13, 90, '#fff'); text(x, '1954', W2 / 2, H * 0.62, 150); }); add(cal, -4.25, 1.75, -6.74); }
  for (const [x, col] of [[-8.9, '#3a4a7a'], [-8.9, '#8a7a55']]) { B(col, 0.14, 0.9, 0.5, x, 1.25, x < -8 && col === '#3a4a7a' ? -4.5 : -5.3); }
  for (let i = 0; i < 3; i++) add(M(new THREE.TorusGeometry(0.3 - i * 0.05, 0.05, 8, 20).rotateX(Math.PI / 2), SD('#d8b878')), -8.4, 0.06 + i * 0.09, -6.3);
  add(M(cyl(0.34, 0.3, 0.85), SD('#8a5a34')), -4.2, 0.43, -6.2);
  // two desks; chair behind the clerk's
  const desk = (x, z, dw) => { B('#9a5f34', dw, 0.09, 0.75, x, 0.86, z); B('#8a5430', dw - 0.1, 0.5, 0.06, x, 0.57, z + 0.32); for (const dx of [-1, 1]) B('#6a3f22', 0.1, 0.84, 0.66, x + dx * (dw / 2 - 0.08), 0.42, z); };
  desk(DESK[0], DESK[1], 1.5); desk(-7.75, -4.9, 1.4);
  B('#6a3f22', 0.55, 0.07, 0.5, DESK[0], 0.38, DESK[1] - 0.62); B('#6a3f22', 0.55, 0.7, 0.07, DESK[0], 0.75, DESK[1] - 0.86);
  for (const [x, z] of [[-7.4, -4.9], [-8.1, -4.85]]) B('#fffaf0', 0.36, 0.02, 0.3, x, 0.915, z);
  B('#3a3440', 0.3, 0.18, 0.2, -8.0, 0.99, -5.05);
  { const lamp = group('desk lamp', [['#2f7d5b', new THREE.ConeGeometry(0.17, 0.16, 16, 1, true).translate(0, 0.42, 0), { side: THREE.DoubleSide }], ['#c9a24a', cyl(0.015, 0.015, 0.36, 0, 0.2, 0)], ['#c9a24a', cyl(0.11, 0.12, 0.03, 0, 0.015, 0)]]); add(lamp, DESK[0] - 0.62, 0.9, DESK[1] - 0.15); }
  // ------------------------------------------------ the post office, x -1.1 .. 4.9
  B(brick('#b8553c', [5, 3]), 6.0, 4.1, 0.3, 1.9, 2.05, -3.2); B('#f4efe2', 6.3, 0.22, 0.6, 1.9, 4.15, -3.15); B('#4a5a7a', 6.4, 0.5, 2.6, 1.9, 4.5, -4.3);
  B('#25406f', 1.25, 2.45, 0.1, DOOR[0], 1.22, -3.02); B('#f4efe2', 1.45, 0.1, 0.14, DOOR[0], 2.5, -3.0); for (const dx of [-0.7, 0.7]) B('#f4efe2', 0.1, 2.5, 0.14, DOOR[0] + dx, 1.25, -3.0); add(M(new THREE.SphereGeometry(0.05, 10, 8), SD('#f2c230', { metalness: 0.5 })), DOOR[0] + 0.48, 1.02, -2.94);
  { const sg = sheet(2.9, 0.55, (x, W2, H) => { x.fillStyle = '#c8392f'; x.fillRect(0, 0, W2, H); text(x, 'POST OFFICE', W2 / 2, H / 2 + 3, 62, '#fff6e0'); }); add(sg, 1.9, 3.15, -3.0); }
  for (const x of [2.55, 3.95]) { B('#9fd0e8', 1.0, 1.25, 0.06, x, 1.6, -3.02); B('#f4efe2', 1.14, 0.1, 0.2, x, 0.95, -2.98); B('#f4efe2', 0.07, 1.25, 0.1, x, 1.6, -2.98); B('#f4efe2', 1.1, 0.08, 0.1, x, 2.26, -2.98); B('#8a5a34', 1.1, 0.18, 0.24, x, 0.8, -2.9); for (let i = 0; i < 9; i++) add(M(new THREE.SphereGeometry(0.07, 8, 6), SD(['#ff6f91', '#ffd23f', '#ffffff'][i % 3]), false), x - 0.44 + i * 0.11, 0.96 + 0.03 * hash(i, x), -2.88); }
  // neighbours further along: narrow houses, and a flower stall
  for (const [x, dw, h, col] of [[6.6, 3.2, 3.4, '#f6d878'], [10, 3.4, 4.4, '#a8d0e8'], [13.6, 3.6, 3.6, '#f2b5a0'], [-11.4, 2.6, 3.0, '#f6e7cf']]) { B(board(col, [2, 2]), dw, h, 2.2, x, h / 2, -4.6); add(M(new THREE.ConeGeometry(dw * 0.75, 1.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.7), SD('#b8503a')), x, h + 0.6, -4.6); for (const dx of [-0.8, 0.8]) { B('#5f86a8', 0.62, 0.8, 0.05, x + dx * dw / 3.4, h * 0.62, -3.48); B('#f4efe2', 0.74, 0.08, 0.14, x + dx * dw / 3.4, h * 0.62 - 0.44, -3.44); } B('#6a3f22', 0.9, 1.9, 0.08, x, 0.95, -3.48); }
  B('#8a5a34', 1.5, 0.7, 0.6, 6.4, 0.35, -2.5); B('#e8574c', 1.9, 0.12, 0.9, 6.4, 2.25, -2.6); for (const dx of [-0.72, 0.72]) B('#f4efe2', 0.07, 2.2, 0.07, 6.4 + dx, 1.1, -2.3);
  for (let i = 0; i < 26; i++) { const x = 5.75 + 0.052 * i; add(M(new THREE.SphereGeometry(0.075, 8, 6), SD(['#ff4f6f', '#ffd23f', '#b06ad8', '#ff8a2a'][i % 4]), false), x, 0.92 + 0.1 * hash(i, 5), -2.42 - 0.2 * hash(i, 6)); }
  // bench, bollards, crates, lamp post, washing line, bunting
  for (const [x, z] of [[3.35, -2.45]]) { B('#8a5a34', 1.4, 0.08, 0.45, x, 0.45, z); B('#8a5a34', 1.4, 0.4, 0.07, x, 0.75, z - 0.22); for (const dx of [-0.6, 0.6]) B('#3a3440', 0.08, 0.45, 0.4, x + dx, 0.22, z); }
  for (const x of [-12.5, -8.6, -4.6, 5.2, 9.4]) add(M(cyl(0.12, 0.16, 0.65), SD('#33303a')), x, 0.32, 4.9);
  for (const [x, z, k] of [[-9.7, -2.5, 0.55], [-9.9, -2.4, 0.35], [4.95, -2.65, 0.45]]) B('#b07b4a', k, k, k, x, k / 2 + (k < 0.4 ? 0.55 : 0), z);
  const lampGlow = SD('#fff3c8', { emissive: '#ffd257', emissiveIntensity: 0.05 }); add(M(cyl(0.05, 0.08, 3.1), SD('#33303a')), -9.15, 1.55, 0.7); add(M(new THREE.SphereGeometry(0.17, 14, 10), lampGlow, false), -9.15, 3.22, 0.7); add(M(new THREE.ConeGeometry(0.22, 0.16, 12), SD('#33303a')), -9.15, 3.42, 0.7);
  const lampLight = new THREE.PointLight('#ffcf7a', 0, 9, 1.6); lampLight.position.set(-1.6, 3.0, 0.3); s.add(lampLight);
  // bunting across the street, flapping
  const flags = []; for (let i = 0; i < 40; i++) { const u = i / 39, x = -9 + 17 * u, y = 4.35 - 0.5 * Math.sin(Math.PI * ((u * 3) % 1)); const f = M(new THREE.ConeGeometry(0.16, 0.34, 3).rotateX(Math.PI).scale(1, 1, 0.08), SD(['#e8574c', '#ffd23f', '#3f8fd0', '#4f9a6a', '#fff6e0'][i % 5]), false); f.position.set(x, y - 0.17, -2.6); f.userData.flies = 'bunting in the wind'; s.add(f); flags.push(f); }
  // the postbox and the fish barrel
  const pbox = group('postbox', [['#c9302c', cyl(0.27, 0.27, 1.25, 0, 0.72, 0, 24)], ['#2a2630', cyl(0.3, 0.31, 0.14, 0, 0.07, 0, 24)], ['#c9302c', new THREE.SphereGeometry(0.31, 24, 10, 0, 6.3, 0, Math.PI / 2).scale(1, 0.55, 1).translate(0, 1.36, 0)], ['#a82622', cyl(0.32, 0.32, 0.07, 0, 1.35, 0, 24)], ['#1c1418', box(0.3, 0.05, 0.05, 0, 1.17, 0.26)], ['#f4efe2', box(0.22, 0.17, 0.02, 0, 0.88, 0.272)]]); add(pbox, POST[0], 0, POST[1]);
  const barrel = group('fish barrel', [[SD('#9a6a3a', { side: THREE.DoubleSide }), new THREE.CylinderGeometry(0.42, 0.36, 0.95, 26, 1, true).translate(0, 0.475, 0)], ['#4a4a55', new THREE.TorusGeometry(0.42, 0.028, 8, 32).rotateX(Math.PI / 2).translate(0, 0.9, 0)], ['#4a4a55', new THREE.TorusGeometry(0.405, 0.028, 8, 32).rotateX(Math.PI / 2).translate(0, 0.5, 0)], ['#4a4a55', new THREE.TorusGeometry(0.37, 0.028, 8, 32).rotateX(Math.PI / 2).translate(0, 0.1, 0)]]); add(barrel, BARREL[0], 0, BARREL[1]);
  { const f = sheet(0.46, 0.2, (x, W2, H) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, W2, H); text(x, 'HERRING', W2 / 2, H / 2, 96, '#25406f'); }); add(f, BARREL[0], 0.68, BARREL[1] + 0.43); }
  // the notice on the post office door: the wind keeps its lower part blown up over itself until the reveal
  const paper = (from, to) => (x, W2, H) => { const F = W2 / 512, full = 556 * F; x.save(); x.translate(0, -from * F); x.fillStyle = '#fffbe8'; x.fillRect(0, 0, W2, full); x.fillStyle = '#c8392f'; x.fillRect(0, 0, W2, 100 * F); x.save(); x.scale(F, F); text(x, 'NOTICE', 256, 54, 70, '#fff'); text(x, 'TOO FEW', 256, 158, 78); text(x, 'LETTERS?', 256, 240, 78); text(x, 'NO MORE', 256, 346, 78, '#c8392f'); text(x, 'POSTMAN.', 256, 428, 78, '#c8392f'); text(x, 'Round closes Friday', 256, 512, 40, '#33262a', 700); x.restore(); x.restore(); void to; };
  const notice = new THREE.Group(), flap = new THREE.Group(); { const H = 0.93, top = 0.86 * 100 / 512; const head = sheet(0.86, top, paper(0, 100)); head.position.y = H / 2 - top / 2; notice.add(head); const body = sheet(0.86, H - top, paper(100, 556), { side: THREE.FrontSide }); body.position.y = -(H - top) / 2; const back = sheet(0.86, H - top, (x, W2, H2) => { x.fillStyle = '#f3ecd2'; x.fillRect(0, 0, W2, H2); x.strokeStyle = 'rgba(120,100,70,0.28)'; x.lineWidth = 5; for (const [a, b, c, d] of [[0, 60, W2, 130], [90, 0, 170, H2], [W2 - 60, 0, W2 - 190, H2]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.fillStyle = 'rgba(70,60,70,0.28)'; for (let i = 0; i < 6; i++) x.fillRect(W2 * 0.14 + (i % 2) * 20, 40 + i * (H2 - 190) / 6, W2 * (0.72 - (i % 3) * 0.08), 24); x.fillStyle = '#c8392f'; x.fillRect(0, H2 - 110, W2, 110); x.save(); x.translate(W2 / 2, H2 - 55); x.rotate(Math.PI); text(x, 'NOTICE', 0, 0, 76, '#fff'); x.restore(); }, { side: THREE.FrontSide }); back.rotation.y = Math.PI; back.position.y = -(H - top) / 2; flap.add(body, back); flap.position.set(0, H / 2 - top, 0.006); notice.add(flap); const pin = M(new THREE.SphereGeometry(0.03, 8, 6), SD('#25406f')); pin.position.set(0, H / 2 - 0.04, 0.03); notice.add(pin); notice.name = 'notice'; notice.userData.flies = 'pinned paper flapping in the wind'; add(notice, ...NOTICE); }
  // gulls, loose papers and petals in the wind
  const gulls = Array.from({ length: 7 }, (_, i) => { const g = group(`gull ${i}`, [['#ffffff', new THREE.SphereGeometry(0.13, 10, 8).scale(1.8, 0.8, 0.8)], ['#f2b230', new THREE.ConeGeometry(0.035, 0.12, 6).rotateZ(-Math.PI / 2).translate(0.28, 0, 0)]]); const wl = M(box(0.18, 0.02, 0.55, 0, 0, 0.3), SD('#e8eef4'), false), wr = M(box(0.18, 0.02, 0.55, 0, 0, -0.3), SD('#e8eef4'), false); g.add(wl, wr); g.userData.flies = 'a gull'; g.wings = [wl, wr]; noRay(g); s.add(g); return g; });
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.035), BS('#ffc9dc', { side: THREE.DoubleSide }), 90); petals.frustumCulled = false; petals.userData.flies = true; petals.name = 'petals'; noRay(petals); s.add(petals);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1);
  return {
    sun, lampGlow, lampLight, notice, barrel, pbox,
    step(T, cam) {
      for (const m of clouds.children) m.userData.update(T, { camera: cam });
      flags.forEach((f, i) => { f.rotation.set(0.5 * Math.sin(T * 7 + i * 0.9), 0, 0.28 + 0.22 * Math.sin(T * 9 + i * 1.7)); });
      const calm = sm(54.15, 54.75, T) * (1 - sm(LEN - 0.5, LEN, T)); flap.rotation.x = -(2.88 + 0.16 * Math.sin(T * 11) + 0.07 * Math.sin(T * 17)) * (1 - calm); notice.rotation.z = 0.02 * Math.sin(T * 7.7) * (1 - calm);
      boats.forEach((b, i) => { b.position.y = -0.3 + 0.08 * Math.sin(T * 1.7 + i); b.rotation.z = 0.06 * Math.sin(T * 1.4 + i * 2); });
      gulls.forEach((g, i) => { const a = T * (0.22 + 0.03 * i) + i * 2.1, r = 5 + i * 1.1; g.position.set(-6 + i * 2.4 + Math.cos(a) * r, 6.2 + 0.5 * i + 0.4 * Math.sin(T * 1.3 + i), -7 + Math.sin(a) * r * 0.45); g.rotation.y = -a - Math.PI / 2; g.wings.forEach((w2, k) => (w2.rotation.x = (k ? 1 : -1) * 0.5 * Math.sin(T * 8 + i))); });
      for (let i = 0; i < 90; i++) { const u = (T * (0.9 + 0.5 * hash(i, 1)) + 22 * hash(i, 2)) % 22; e.set(T * 5 + i, T * 3 + i * 2, i); q.setFromEuler(e); const p = V(11 - u, 0.15 + 2.9 * hash(i, 3) + 0.2 * Math.sin(T * 3 + i), -2.6 + 5 * hash(i, 4)); mx.compose(p, q, cam && p.distanceTo(cam.position) < 2.2 ? V(0.001, 0.001, 0.001) : one); petals.setMatrixAt(i, mx); } petals.instanceMatrix.needsUpdate = true;
    },
  };
}
void box; void rng;
