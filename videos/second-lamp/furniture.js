// What a lived-in village house holds (user, 25 Dec 2026: "the house looks empty ... put bed, an old tv, kitchen on the floor").
// Front room: charpai bed, old TV, trunk with quilts, durrie, clock, calendar, clothes, fan. Kitchen on the floor: mud chulha and everything round it.
import * as THREE from 'three';
import { glow } from 'cutout';
import { colorTex, fbm, hash2 } from '/kit/nature.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const group = (s, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g); return g; };
/** Soft contact shade painted on the floor under a thing (baked ambient occlusion). */
let AO; const under = (g, w, d, y = 0.018) => { AO ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 18, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(); const m = mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: AO, transparent: true, depthWrite: false }), 0, y, 0, false); m.receiveShadow = false; g.add(m); };
const stripes = (key, cols, n) => colorTex(key, 256, 256, (u, v) => { const c = cols[Math.floor(u * n) % cols.length], k = 0.82 + 0.3 * fbm(u * 40, v * 40, 5); return c.map((q) => Math.min(255, q * k)); });
const patch = (key) => { const P = [[178, 52, 44], [226, 168, 52], [44, 104, 120], [212, 196, 164], [122, 48, 84], [70, 120, 74]]; return colorTex(key, 512, 512, (u, v) => { const i = Math.floor(u * 6), j = Math.floor(v * 7), fu = (u * 6) % 1, fv = (v * 7) % 1, c = P[Math.floor(hash2(i + 3, j * 5 + 1) * 6) % 6], st = (fu < 0.06 || fv < 0.06) && ((u + v) * 90) % 1 < 0.6, dot = Math.hypot(fu - 0.5, fv - 0.5) < 0.16; return st ? [240, 226, 200] : dot ? c.map((q) => Math.min(255, q * 1.45)) : c.map((q) => q * (0.85 + 0.25 * fbm(u * 30, v * 30, 9))); }); };
const wood = () => std('#5b3822'), dark = () => std('#17100c'), steel = () => std('#c3ccd2', { metalness: 0.6, roughness: 0.3 }), brass = () => std('#c08a34', { metalness: 0.65, roughness: 0.35 });

/** The chair he sits on: seat top at SEAT, facing `yaw`. */
export const CHAIR = { x: -1.62, z: -3.0, yaw: 0.5, seat: 0.42 };
export function chair(s) {
  const g = group(s, CHAIR.x, 0, CHAIR.z, CHAIR.yaw), w = wood(); under(g, 0.6, 0.6);
  for (const x of [-0.24, 0.24]) { g.add(mesh(cyl(0.024, 0.028, CHAIR.seat, 10), w, x, CHAIR.seat / 2, 0.2)); g.add(mesh(cyl(0.024, 0.028, 1.02, 10), w, x, 0.51, -0.22)); g.add(mesh(box(0.03, 0.03, 0.42), w, x, 0.17, -0.01)); }
  g.add(mesh(box(0.56, 0.045, 0.5), std('#ffffff', { map: stripes('sl-cane', [[176, 140, 84], [150, 114, 64]], 24) }), 0, CHAIR.seat - 0.022, 0));
  for (const y of [0.62, 0.78, 0.95]) g.add(mesh(box(0.5, 0.075, 0.028), w, 0, y, -0.23));
  return g;
}

export function furnish(w) {
  const s = w.scene, W = wood(), D = dark(), S = steel(), B = brass(); let g;
  // ---- the bed (charpai) under the front window: rope legs, mattress, patchwork quilt, pillow
  g = group(s, -1.38, 0, -0.52, Math.PI / 2); g.scale.set(0.86, 1, 0.84); under(g, 0.95, 2.0);
  for (const x of [-0.4, 0.4]) for (const z of [-0.92, 0.92]) { g.add(mesh(lathe([[0, 0], [0.03, 0], [0.04, 0.12], [0.028, 0.2], [0.045, 0.32], [0.035, 0.46], [0.045, 0.52], [0, 0.54]], 14), W, x, 0, z)); }
  for (const x of [-0.4, 0.4]) g.add(mesh(cyl(0.028, 0.028, 1.84, 10).rotateX(Math.PI / 2), W, x, 0.38, 0)); for (const z of [-0.92, 0.92]) g.add(mesh(cyl(0.028, 0.028, 0.8, 10).rotateZ(Math.PI / 2), W, 0, 0.38, z));
  g.add(mesh(box(0.78, 0.09, 1.8, 1, 1, 1), std('#ffffff', { map: stripes('sl-matt', [[196, 186, 160], [120, 130, 160], [196, 186, 160], [196, 186, 160]], 20) }), 0, 0.43, 0));
  const q = new THREE.PlaneGeometry(0.98, 1.2, 40, 48).rotateX(-Math.PI / 2), qp = q.attributes.position; for (let i = 0; i < qp.count; i++) { const x = qp.getX(i), z = qp.getZ(i), over = Math.max(0, Math.abs(x) - 0.4); qp.setY(i, 0.5 + 0.022 * Math.sin(x * 14 + z * 5) + 0.018 * Math.sin(z * 17) - over * 2.4); qp.setX(i, Math.sign(x) * Math.min(Math.abs(x), 0.415 + over * 0.12)); } q.computeVertexNormals();
  g.add(mesh(q, std('#ffffff', { map: patch('sl-quilt'), side: THREE.DoubleSide }), 0, 0, 0.32));
  g.add(mesh(new THREE.SphereGeometry(0.2, 24, 16).scale(1.5, 0.42, 0.85), std('#d8cdb6'), 0, 0.53, -0.66));
  // ---- a steel almirah on the right wall, with a suitcase on top
  g = group(s, 1.93, 0, -1.05, -Math.PI / 2); under(g, 0.95, 0.55); const al = std('#4d7480', { metalness: 0.35, roughness: 0.45 }); g.add(mesh(box(0.86, 1.72, 0.42), al, 0, 0.92, 0)); for (const x of [-0.215, 0.215]) { g.add(mesh(box(0.4, 1.6, 0.02), std('#557f8c', { metalness: 0.35, roughness: 0.4 }), x, 0.94, 0.215)); g.add(mesh(box(0.02, 0.16, 0.03), S, x * 0.22, 0.98, 0.235)); } g.add(mesh(new THREE.PlaneGeometry(0.26, 0.95), std('#9fb4bd', { metalness: 0.9, roughness: 0.18 }), 0.215, 1.1, 0.228, false));
  g.add(mesh(box(0.66, 0.2, 0.36), std('#7a3a2a'), 0, 1.88, 0)); for (const x of [-0.2, 0.2]) g.add(mesh(box(0.035, 0.205, 0.37), std('#caa25a'), x, 1.88, 0));
  // ---- the old TV on its table by the left wall: wooden box, curved tube with snow, two knobs, rabbit-ear aerial, crochet cloth
  g = group(s, -1.86, 0, -1.72, Math.PI / 2 - 0.18); under(g, 0.8, 0.5);
  for (const x of [-0.32, 0.32]) for (const z of [-0.17, 0.17]) g.add(mesh(box(0.045, 0.5, 0.045), W, x, 0.25, z)); g.add(mesh(box(0.76, 0.04, 0.46), W, 0, 0.52, 0)); g.add(mesh(box(0.7, 0.025, 0.4), W, 0, 0.2, 0));
  g.add(mesh(new THREE.PlaneGeometry(0.78, 0.13), std('#e6dcc6', { side: THREE.DoubleSide }), 0, 0.475, 0.236, false));
  g.add(mesh(box(0.62, 0.45, 0.36), std('#6d3f22', { roughness: 0.55 }), 0, 0.765, 0)); g.add(mesh(box(0.58, 0.41, 0.02), std('#1b1614'), 0, 0.765, 0.182));
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 72; const cx = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter;
  const tube = new THREE.PlaneGeometry(0.4, 0.33, 16, 12), tp = tube.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i) / 0.2, y = tp.getY(i) / 0.165; tp.setZ(i, 0.03 * (1 - 0.5 * (x * x + y * y))); } tube.computeVertexNormals();
  const scrM = glow(new THREE.MeshBasicMaterial({ map: tx }), 0.25); g.add(mesh(tube, scrM, -0.07, 0.77, 0.192, false));
  for (const y of [0.88, 0.79]) g.add(mesh(cyl(0.028, 0.03, 0.03, 16).rotateX(Math.PI / 2), S, 0.225, y, 0.2)); for (let i = 0; i < 5; i++) g.add(mesh(box(0.08, 0.008, 0.01), S, 0.225, 0.62 + i * 0.022, 0.194));
  for (const k of [-1, 1]) { const a = mesh(cyl(0.005, 0.006, 0.42, 6), S, k * 0.12, 1.18, -0.02); a.rotation.z = -k * 0.55; g.add(a); } g.add(mesh(new THREE.SphereGeometry(0.035, 12, 8), D, 0, 1.0, -0.02));
  const tvLight = new THREE.PointLight('#a9c4ff', 1.6, 3, 1.7); tvLight.position.set(-1.35, 0.85, -1.65); s.add(tvLight);
  const tv = { on: () => true };
  w.onUpdate((t) => { const on = tv.on(t), f = Math.floor(t * 15); for (let y = 0; y < 72; y += 2) for (let x = 0; x < 96; x += 2) { const n = hash2(x + f * 13, y * 7 + f), roll = Math.abs(((y / 72 + t * 0.35) % 1) - 0.5) < 0.05 ? 60 : 0, v = on ? Math.floor(40 + 150 * n + roll) : 8; cx.fillStyle = `rgb(${v * 0.85 | 0},${v * 0.95 | 0},${v})`; cx.fillRect(x, y, 2, 2); } tx.needsUpdate = true; tvLight.intensity = on ? 1.3 + 0.5 * hash2(f, 3) : 0; });
  // ---- tin trunk with folded quilts against the kitchen wall
  g = group(s, -0.42, 0, -3.36); under(g, 0.8, 0.42);
  g.add(mesh(box(0.76, 0.36, 0.36), std('#2f6470', { metalness: 0.35, roughness: 0.5 }), 0, 0.2, 0)); g.add(mesh(box(0.78, 0.07, 0.38), std('#28545e', { metalness: 0.35, roughness: 0.5 }), 0, 0.41, 0)); for (const x of [-0.3, 0.3]) g.add(mesh(box(0.05, 0.44, 0.385), std('#8a8f92', { metalness: 0.6, roughness: 0.4 }), x, 0.225, 0)); g.add(mesh(box(0.08, 0.1, 0.02), B, 0, 0.34, 0.2));
  [['#a83a34', 0.1], ['#d9a640', 0.09], ['#3c6a86', 0.1], ['#cfc4ac', 0.08]].reduce((y, [c, h], i) => { g.add(mesh(new THREE.CapsuleGeometry(h / 2, 0.52 - i * 0.03, 6, 14).rotateZ(Math.PI / 2).scale(1, 1, 2.9), std(c), 0.01 * i, y + h / 2, 0)); return y + h * 0.95; }, 0.445);
  // ---- striped durrie on the floor, wall clock, calendar, clothes on pegs, ceiling fan
  const rug = mesh(new THREE.PlaneGeometry(0.95, 1.5).rotateX(-Math.PI / 2), std('#ffffff', { map: stripes('sl-durrie', [[150, 42, 38], [30, 58, 96], [206, 176, 110], [30, 58, 96]], 14) }), 0.68, 0.02, -2.3, false); s.add(rug);
  for (const z of [-3.05, -1.55]) for (let i = 0; i < 20; i++) s.add(mesh(box(0.008, 0.004, 0.06), std('#d8cdb0'), 0.23 + i * 0.0475, 0.02, z, false));
  g = group(s, -0.55, 1.98, -3.55); g.add(mesh(cyl(0.15, 0.15, 0.04, 32).rotateX(Math.PI / 2), W)); g.add(mesh(cyl(0.125, 0.125, 0.045, 32).rotateX(Math.PI / 2), std('#ece2c8', { emissive: '#ece2c8', emissiveIntensity: 0.08 }))); for (const [l, a] of [[0.07, -2.0], [0.1, -0.6]]) { const h = group(g, 0, 0, 0.028); h.add(mesh(box(0.01, l, 0.004), D, 0, l / 2, 0, false)); h.rotation.z = a; }
  const cal = colorTex('sl-cal', 128, 192, (u, v) => { if (v < 0.55) { const sun = Math.hypot(u - 0.5, (v - 0.27) * 1.5) < 0.17; return sun ? [244, 196, 70] : v > 0.4 ? [66, 122, 70] : [206, 92, 60]; } const cell = ((u * 7) % 1) > 0.25 && ((u * 7) % 1) < 0.7 && ((v * 14) % 1) > 0.3 && ((v * 14) % 1) < 0.75; return cell ? [60, 40, 40] : [236, 228, 206]; });
  s.add(mesh(new THREE.PlaneGeometry(0.3, 0.45), std('#ffffff', { map: cal }), -1.12, 1.62, -3.545, false));
  s.add(mesh(box(0.04, 0.05, 0.9), W, 2.17, 1.62, -2.75)); [['#3f6f8f', -2.45, 0.62], ['#c9b88c', -2.75, 0.74], ['#8c3b4c', -3.05, 0.56]].forEach(([c, z, h], i) => { const c1 = new THREE.PlaneGeometry(0.26, h, 12, 10).rotateY(-Math.PI / 2), p = c1.attributes.position; for (let k = 0; k < p.count; k++) { const v = 0.5 - p.getY(k) / h; p.setX(k, -0.03 - 0.03 * Math.sin(p.getZ(k) * 45 + i) * v); p.setZ(k, p.getZ(k) * (0.35 + 0.65 * Math.min(1, v * 2.2))); } c1.computeVertexNormals(); s.add(mesh(c1, std(c, { side: THREE.DoubleSide }), 2.14, 1.62 - h / 2, z)); });
  const fan = group(s, 0.1, 2.3, -2.3); s.add(mesh(cyl(0.012, 0.012, 0.3, 8), D, 0.1, 2.45, -2.3)); fan.add(mesh(cyl(0.09, 0.1, 0.08, 20), std('#6b5a48'))); for (let i = 0; i < 3; i++) { const b = group(fan, 0, 0, 0, i * Math.PI * 2 / 3); b.add(mesh(box(0.52, 0.01, 0.12), std('#7b6a56'), 0.34, 0, 0)); } w.onUpdate((t) => { fan.rotation.y = t * 1.6; });
  // school bag, books and a lantern by the bed; slippers and a broom at the door
  g = group(s, 1.0, 0, -0.32, Math.PI - 0.3); under(g, 0.4, 0.3); g.add(mesh(box(0.3, 0.32, 0.14), std('#35508c'), 0, 0.17, 0)); g.add(mesh(box(0.22, 0.14, 0.05), std('#2a3f70'), 0, 0.12, 0.09)); [['#b5452f', 0], ['#3a7a55', 1], ['#d8b34a', 2]].forEach(([c, i]) => { const b = mesh(box(0.2, 0.03, 0.15), std(c), 0.02 * i, 0.03 + i * 0.031, 0.27); b.rotation.y = 0.2 * i; g.add(b); });
  // ================= the kitchen, all on the floor
  // back wall: grain drum, water pots on a stand, bucket
  g = group(s, -1.75, 0, -5.6); under(g, 0.6, 0.6); g.add(mesh(cyl(0.24, 0.24, 0.72, 28), std('#9aa5aa', { metalness: 0.55, roughness: 0.4 }), 0, 0.36, 0)); for (const y of [0.2, 0.5]) g.add(mesh(new THREE.TorusGeometry(0.242, 0.012, 8, 32).rotateX(Math.PI / 2), S, 0, y, 0)); g.add(mesh(cyl(0.1, 0.25, 0.06, 28), S, 0, 0.75, 0));
  const matka = lathe([[0, 0], [0.12, 0.02], [0.2, 0.16], [0.17, 0.28], [0.08, 0.34], [0.1, 0.38]]), clay = std('#a4532f', { side: THREE.DoubleSide });
  g = group(s, -1.12, 0, -5.66); under(g, 0.5, 0.5); g.add(mesh(box(0.5, 0.14, 0.42), W, 0, 0.07, 0)); g.add(mesh(matka, clay, 0, 0.14, 0)); g.add(mesh(cyl(0.11, 0.11, 0.015, 20), S, 0, 0.53, 0)); g.add(mesh(lathe([[0, 0], [0.04, 0], [0.05, 0.1], [0.04, 0.11]], 16), S, 0, 0.54, 0));
  g = group(s, 1.9, 0, -3.95); under(g, 0.35, 0.35); g.add(mesh(lathe([[0, 0], [0.11, 0], [0.15, 0.26], [0.16, 0.27]], 24), std('#3b7f9c', { side: THREE.DoubleSide, roughness: 0.5 }))); g.add(mesh(new THREE.TorusGeometry(0.15, 0.007, 6, 24, Math.PI), S, 0, 0.27, 0));
  // round the stove: rolling board and pin, dough plate, flat basket of onions, tins of spice, firewood, tongs, low stool, stacked thalis
  g = group(s, 0.9, 0, -5.35); under(g, 0.4, 0.35); g.add(mesh(cyl(0.14, 0.14, 0.03, 28), std('#c79a62'), 0, 0.045, 0)); for (let i = 0; i < 3; i++) g.add(mesh(box(0.03, 0.03, 0.03), W, 0.09 * Math.cos(i * 2.1), 0.015, 0.09 * Math.sin(i * 2.1))); const pin = mesh(new THREE.CapsuleGeometry(0.016, 0.24, 4, 10).rotateZ(Math.PI / 2), std('#a87845'), 0, 0.077, 0.03); pin.rotation.y = 0.5; g.add(pin); g.add(mesh(cyl(0.09, 0.09, 0.006, 24), std('#ead9ae'), 0, 0.063, -0.03));
  g = group(s, 0.48, 0, -5.45); under(g, 0.42, 0.42); g.add(mesh(lathe([[0, 0.01], [0.15, 0.015], [0.19, 0.06], [0.2, 0.06]], 30), std('#c3ccd2', { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }), 0, 0.01, 0)); for (const [x, z] of [[-0.05, 0], [0.06, 0.04], [0.02, -0.07]]) g.add(mesh(new THREE.SphereGeometry(0.045, 14, 10).scale(1, 0.75, 1), std('#e6d2a2'), x, 0.06, z));
  g = group(s, -0.05, 0, -5.5); under(g, 0.4, 0.4); g.add(mesh(lathe([[0, 0.01], [0.13, 0.01], [0.2, 0.1], [0.21, 0.1]], 24), std('#b08a4c', { side: THREE.DoubleSide }))); for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), std(i % 3 ? '#a8455a' : '#d8b98a'), 0.09 * Math.cos(i * 2.4) * (i % 2 ? 1 : 0.4), 0.07 + (i > 5 ? 0.05 : 0), 0.09 * Math.sin(i * 2.4) * (i % 2 ? 1 : 0.4)));
  g = group(s, 1.93, 0, -5.68); [['#c0392b', 0.0, 0.18], ['#d9a22c', -0.17, 0.15], ['#3f7f56', -0.33, 0.13]].forEach(([c, x, h]) => { g.add(mesh(cyl(0.07, 0.07, h, 20), std(c, { metalness: 0.3, roughness: 0.45 }), x, h / 2, 0)); g.add(mesh(cyl(0.073, 0.073, 0.025, 20), S, x, h + 0.01, 0)); });
  g = group(s, 1.98, 0, -4.55, 0.25); for (let i = 0; i < 9; i++) { const l = mesh(cyl(0.022, 0.028, 0.5, 8).rotateX(Math.PI / 2), W, (i % 4) * 0.055 - 0.08, 0.03 + Math.floor(i / 4) * 0.05, 0); l.rotation.y = 0.12 * (hash2(i, 4) - 0.5); g.add(l); }
  g = group(s, 0.95, 0, -4.88, 0.2); under(g, 0.36, 0.3); g.add(mesh(box(0.34, 0.03, 0.24), W, 0, 0.1, 0)); for (const x of [-0.13, 0.13]) g.add(mesh(box(0.03, 0.09, 0.22), W, x, 0.045, 0));
  g = group(s, -0.55, 0, -5.55); for (let i = 0; i < 5; i++) g.add(mesh(cyl(0.16, 0.14, 0.02, 28), S, 0, 0.012 + i * 0.022, 0)); g.add(mesh(lathe([[0, 0], [0.05, 0], [0.07, 0.06]], 18), S, 0, 0.12, 0));
  // braided garlic and chillies on the wall, a sooty patch above the stove
  for (const [x, c] of [[0.75, '#b3261c'], [0.95, '#e6dcc0']]) for (let i = 0; i < 9; i++) s.add(mesh(new THREE.SphereGeometry(0.026, 8, 6).scale(0.8, 1.3, 0.8), std(c), x + 0.02 * Math.sin(i * 2.2), 1.7 - i * 0.05, -5.95));
  return { tv };
}

/** In front of the house and down the lane: a hand pump, a tulsi planter, a hay stack, firewood, a bicycle, a line of washing. */
export function yard(s) {
  const W = wood(), D = dark(), iron = std('#3f6a4c', { metalness: 0.4, roughness: 0.5 }); let g;
  g = group(s, 1.25, 0, 3.9); under(g, 0.7, 0.7, 0.05); g.add(mesh(box(0.5, 0.62, 0.5), std('#c9b79a'), 0, 0.31, 0)); g.add(mesh(box(0.6, 0.07, 0.6), std('#9a4a34'), 0, 0.64, 0)); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.16 * Math.sqrt(hash2(i, 2)), y = 0.76 + 0.34 * hash2(i, 3); g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 0.55, 1), std(i % 3 ? '#3e7040' : '#5b8f4c'), r * Math.cos(a), y, r * Math.sin(a))); } g.add(mesh(cyl(0.012, 0.016, 0.4, 8), W, 0, 0.8, 0));
  g = group(s, -1.0, 0, 4.4); under(g, 0.8, 0.8, 0.05); g.add(mesh(cyl(0.5, 0.55, 0.08, 28), std('#8d8678'), 0, 0.05, 0)); g.add(mesh(cyl(0.06, 0.07, 0.85, 16), iron, 0, 0.5, 0)); g.add(mesh(cyl(0.085, 0.07, 0.18, 16), iron, 0, 0.98, 0)); const sp = mesh(cyl(0.03, 0.03, 0.26, 12), iron, 0.14, 0.72, 0); sp.rotation.z = 1.15; g.add(sp); const hd = mesh(cyl(0.018, 0.018, 0.75, 10), iron, -0.3, 1.0, 0); hd.rotation.z = -1.05; g.add(hd);
  g = group(s, -2.4, 0, 6.2); g.add(mesh(new THREE.ConeGeometry(1.0, 1.9, 26), std('#a98a4c'), 0, 0.95, 0));
  // washing line between two poles
  for (const x of [0.3, 3.0]) s.add(mesh(cyl(0.03, 0.035, 1.9, 8), W, x, 0.95, 5.6)); s.add(mesh(cyl(0.006, 0.006, 2.7, 6).rotateZ(Math.PI / 2), D, 1.65, 1.85, 5.6)); [['#b8a23c', 0.8], ['#b84a5c', 1.45], ['#5f8fae', 2.15]].forEach(([c, x]) => s.add(mesh(new THREE.PlaneGeometry(0.5, 0.7), std(c, { side: THREE.DoubleSide }), x, 1.5, 5.6)));
  // against the house: firewood, dung cakes on the wall, broom, slippers on the step
  for (let i = 0; i < 14; i++) s.add(mesh(cyl(0.035, 0.042, 0.55, 8).rotateX(Math.PI / 2), W, -2.2 + (i % 5) * 0.085 + 0.04 * Math.floor(i / 5), 0.05 + Math.floor(i / 5) * 0.075, 0.4));
  for (let i = 0; i < 10; i++) s.add(mesh(new THREE.SphereGeometry(0.085, 14, 8).scale(1, 1, 0.25), std('#5c452e'), 1.35 + (i % 5) * 0.2, 1.35 + Math.floor(i / 5) * 0.2, 0.05));
  const br = mesh(new THREE.ConeGeometry(0.06, 0.65, 10), std('#b89a58'), 0.82, 0.33, 0.12); br.rotation.x = -0.15; s.add(br);
  // bicycle leaning on the fence
  g = group(s, 2.85, 0.33, 2.35, Math.PI / 2 + 0.05); for (const x of [-0.5, 0.5]) { g.add(mesh(new THREE.TorusGeometry(0.3, 0.018, 8, 32), D, x, 0, 0)); for (let i = 0; i < 6; i++) { const k = mesh(cyl(0.003, 0.003, 0.58, 4), std('#9aa0a4'), x, 0, 0, false); k.rotation.z = i * Math.PI / 6; g.add(k); } }
  const bar = (x0, y0, x1, y1) => { const m = mesh(cyl(0.016, 0.016, Math.hypot(x1 - x0, y1 - y0), 8), D, (x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(x0 - x1, y1 - y0); g.add(m); }; bar(-0.5, 0, -0.05, -0.02); bar(-0.05, -0.02, -0.18, 0.5); bar(-0.5, 0, -0.16, 0.42); bar(-0.16, 0.42, 0.38, 0.45); bar(-0.05, -0.02, 0.38, 0.42); bar(0.5, 0, 0.36, 0.6); g.add(mesh(box(0.2, 0.05, 0.12), W, -0.2, 0.53, 0)); g.add(mesh(cyl(0.012, 0.012, 0.46, 8).rotateX(Math.PI / 2), D, 0.35, 0.62, 0));
}
