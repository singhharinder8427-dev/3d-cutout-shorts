// Hand props and loose things for "Why Farmers Blow-Dry Their Cherries". Each is a Group built for card.hold(): its origin is where
// the hand closes (userData.grips names the fists), its long axis is +y, its front faces +z. People have 0.66 m heads, so props are chunky.
// Animated ones are pure functions of film time: userData.step(T, ...) or a setter (open, pour, hand, flutter, heat).
// Techniques: procedural textures on every surface, particle systems (hot air, spilled fruit), emissive + bloom (the dryer's coil, the tea),
// alpha masking (the straw hat's frayed edge, the crate's stencil).
import * as THREE from 'three';
import { blendKeepAlpha, glow, paintedTexture, roundedBox, softSprite, woodTexture } from 'cutout';
import { box, clamp01, cyl, hash, Kit, lerp, M, mapped, noRay, rod, SD, sm, TAU, UP, V } from './base.js';

const FONT = (px) => `900 ${px}px Montserrat, Arial, sans-serif`;
const CHROME = () => SD('#dfe5ee', { roughness: 0.18, metalness: 0.85 }), STEEL = () => SD('#9aa4b2', { roughness: 0.4, metalness: 0.6 }), DARK = () => SD('#1c1c22', { roughness: 0.6 });
const CHERRY = () => SD('#b5142b', { roughness: 0.2, emissive: '#48040c', emissiveIntensity: 0.5 }), STEM = () => SD('#6f8f3a', { roughness: 0.8 }), CR = 0.03;
const WOOD = (c, rep = [1, 1]) => mapped(woodTexture(), rep, { color: c, roughness: 0.9 });
const tube = (pts, r, seg = 40, rad = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rad, false);
const lathe = (prof, seg = 28) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg);
/** Procedural surface: a base colour with n specks / strokes scattered by hash (paint wear, enamel chips, velvet nap). */
const speckTex = (key, base, marks, S = 256) => paintedTexture(key, S, S, (c) => { c.fillStyle = base; c.fillRect(0, 0, S, S); for (const [n, col, w, h, sd] of marks) for (let i = 0; i < n; i++) { c.fillStyle = col(hash(i, sd + 9)); c.fillRect(hash(i, sd) * S, hash(i, sd + 1) * S, w * (0.4 + hash(i, sd + 2)), h * (0.4 + hash(i, sd + 3))); } });
/** A heap of cherries with a few stems, added to a Kit: a dome of half-widths rx, rz and height h on y0. */
function heap(k, { n = 46, rx = 0.16, rz = 0.16, h = 0.1, y0 = 0, r = CR, seed = 1, ch = CHERRY(), st = STEM() }) {
  for (let i = 0; i < n; i++) { const a = hash(i, seed) * TAU, q = Math.sqrt(hash(i, seed + 1)), x = Math.cos(a) * rx * q, z = Math.sin(a) * rz * q, y = y0 + h * (1 - q * q) * (0.55 + 0.45 * hash(i, seed + 2)) + r * 0.6, s = r * (0.85 + 0.3 * hash(i, seed + 3));
    k.add(ch, new THREE.SphereGeometry(s, 12, 9).scale(1, 0.92, 1).translate(x, y, z)); if (q < 0.75 && i % 2 === 0) k.add(st, rod([x, y + s * 0.8, z], [x + 0.03 * (hash(i, seed + 4) - 0.5), y + s * 0.8 + 0.06, z + 0.03 * (hash(i, seed + 5) - 0.5)], 0.0035, 5)); }
  return k;
}

// ================================================================ the sister's pink hair dryer and its hot air
/**
 * A hot-pink 1960s pistol dryer: chrome nozzle toward +x, a glowing heating coil inside it (emissive + bloom), curly cord.
 * Origin: the handle. userData.nozzle = the mouth (local); userData.heat(k) 0..1 = how hot the coil glows (default 1).
 */
export function hairDryer() {
  const g = new THREE.Group(), k = new Kit(), pink = mapped(speckTex('ch-pinkpaint', '#ff4a98', [[70, (h) => `rgba(255,255,255,${0.1 * h})`, 26, 2, 1], [24, (h) => `rgba(120,10,60,${0.12 * h})`, 3, 3, 5]]), [1, 1], { roughness: 0.28, emissive: '#7a0a3c', emissiveIntensity: 0.25 }), deep = SD('#e0207a', { roughness: 0.3 }), ch = CHROME(), dk = DARK(), X = (geo) => geo.rotateZ(-Math.PI / 2), by = 0.165;
  k.add(pink, X(cyl(0.092, 0.092, 0.24, 0, 0, 0, 24)).translate(0.05, by, 0), new THREE.SphereGeometry(0.092, 24, 14).scale(0.7, 1, 1).translate(-0.07, by, 0), X(cyl(0.064, 0.092, 0.09, 0, 0, 0, 24)).translate(0.215, by, 0));
  k.add(ch, X(new THREE.CylinderGeometry(0.056, 0.066, 0.1, 24, 1, true)).translate(0.305, by, 0), new THREE.TorusGeometry(0.093, 0.009, 8, 28).rotateY(Math.PI / 2).translate(0.17, by, 0), new THREE.TorusGeometry(0.07, 0.01, 8, 28).rotateY(Math.PI / 2).translate(-0.118, by, 0), new THREE.TorusGeometry(0.057, 0.006, 8, 24).rotateY(Math.PI / 2).translate(0.355, by, 0));
  k.add(dk, new THREE.CircleGeometry(0.062, 20).rotateY(Math.PI / 2).translate(0.27, by, 0), new THREE.CircleGeometry(0.066, 20).rotateY(-Math.PI / 2).translate(-0.132, by, 0)); for (let i = -2; i <= 2; i++) k.add(ch, box(0.006, 0.12 * Math.sqrt(1 - (i * 0.4) ** 2 * 0.9), 0.008, -0.134, by, i * 0.024));
  k.add(deep, rod([0.03, by - 0.06, 0], [-0.03, -0.14, 0], 0.04, 16), new THREE.SphereGeometry(0.04, 14, 10).translate(-0.03, -0.14, 0), box(0.02, 0.07, 0.085, 0.0, by + 0.092, 0));
  k.add(SD('#fff6e6', { roughness: 0.4 }), box(0.026, 0.05, 0.03, 0.034, 0.02, 0), box(0.012, 0.03, 0.06, 0.004, by + 0.105, 0)); k.add(SD('#ffd23c', { roughness: 0.4, metalness: 0.3 }), new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20).rotateX(Math.PI / 2).translate(0.05, by, 0.092));
  const cord = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * TAU * 7, r = 0.028 * Math.sin(Math.min(1, u * 5) * Math.PI / 2); cord.push([-0.035 - 0.05 * u + Math.cos(a) * r, -0.18 - 0.5 * u, Math.sin(a) * r]); } k.add(dk, tube(cord, 0.008, 150, 6), cyl(0.014, 0.02, 0.05, -0.032, -0.185, 0, 10));
  g.add(k.build());
  // the heating coil: three red-hot rings and a cross inside the nozzle
  const cm = glow(new THREE.MeshStandardMaterial({ color: '#ff8a2a', emissive: '#ff5a12', emissiveIntensity: 1.5, roughness: 0.5 }), 0.7), ck = new Kit(); for (const r of [0.016, 0.031, 0.046]) ck.add(cm, new THREE.TorusGeometry(r, 0.0045, 6, 22).rotateY(Math.PI / 2).translate(0.318, by, 0)); ck.add(cm, box(0.004, 0.1, 0.004, 0.316, by, 0), box(0.004, 0.004, 0.1, 0.316, by, 0)); g.add(noRay(ck.build(false)));
  g.userData.heat = (kk = 1) => { cm.emissiveIntensity = 0.1 + 1.4 * clamp01(kk); cm.color.set('#5a2a1a').lerp(new THREE.Color('#ff8a2a'), clamp01(kk)); };
  g.userData.nozzle = V(0.36, by, 0); g.userData.grips = [[-0.005, -0.02]]; return g;
}
/**
 * A visible stream of warm air: a particle system of soft glowing puffs plus three wavy ribbons leaving a nozzle.
 * userData.step(T, { from: [x, y, z], dir: [x, y, z], power = 1, len = 1.3, camera }) in the space the object is added to (the scene);
 * camera (optional) turns the puffs to the lens.
 */
export function hotAir({ n = 26 } = {}) {
  const g = new THREE.Group(), pm = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#ffc27a', transparent: true, opacity: 0.3, fog: false, side: THREE.DoubleSide }), true), puffs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), pm, n); puffs.frustumCulled = false; puffs.renderOrder = 6;
  const NR = 3, NS = 22, pos = new Float32Array(NR * (NS + 1) * 2 * 3), col = new Float32Array(NR * (NS + 1) * 2 * 4), idx = []; for (let r = 0; r < NR; r++) for (let s = 0; s < NS; s++) { const a = (r * (NS + 1) + s) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.BufferAttribute(col, 4)); rg.setIndex(idx);
  const rib = new THREE.Mesh(rg, blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#fff0d0', vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false }))); rib.frustumCulled = false; rib.renderOrder = 7; g.add(puffs, rib);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), D = V(1, 0, 0), A = V(0, 1, 0), B = V(0, 0, 1), F = V(0, 0, 0), P = V(0, 0, 0), sc = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  g.userData.step = (T, { from = [0, 0, 0], dir = [1, 0, 0], power = 1, len = 1.3, camera = null } = {}) => {
    g.visible = power > 0.01; if (!g.visible) return; F.set(...from); D.set(...dir).normalize(); A.copy(UP).addScaledVector(D, -UP.dot(D)); if (A.lengthSq() < 1e-4) A.set(1, 0, 0); A.normalize(); B.crossVectors(D, A); if (camera) q.copy(camera.quaternion); else q.identity();
    const L = len * (0.5 + 0.5 * power);
    for (let i = 0; i < n; i++) { const u = (T * 1.9 + i / n + 0.37 * hash(i, 3)) % 1, wv = 0.07 * u * Math.sin(u * 9 - T * 15 + i), s = (0.07 + 0.34 * u) * (0.8 + 0.4 * hash(i, 5)) * Math.min(1, u * 8) * (1 - sm(0.65, 1, u)) * power; P.copy(F).addScaledVector(D, u * L).addScaledVector(A, wv + 0.05 * u * (hash(i, 6) - 0.5)).addScaledVector(B, 0.07 * u * Math.cos(u * 8 - T * 13 + i * 2)); sc.set(s, s, s); mx.compose(P, q, sc); puffs.setMatrixAt(i, s > 0.002 ? mx : zero); }
    puffs.instanceMatrix.needsUpdate = true;
    for (let r = 0; r < NR; r++) for (let s = 0; s <= NS; s++) { const u = s / NS, ph = u * 10 - T * 17 + r * 2.1, amp = (0.012 + 0.075 * u) * power, hw = 0.006 + 0.016 * u, o = (r * (NS + 1) + s) * 2; P.copy(F).addScaledVector(D, 0.02 + u * L * (0.82 + 0.08 * r)).addScaledVector(A, amp * Math.sin(ph) + (r - 1) * 0.035 * u).addScaledVector(B, amp * 0.5 * Math.cos(ph * 0.8));
      for (const [j, sd] of [[0, 1], [1, -1]]) { pos[(o + j) * 3] = P.x + A.x * hw * sd; pos[(o + j) * 3 + 1] = P.y + A.y * hw * sd; pos[(o + j) * 3 + 2] = P.z + A.z * hw * sd; col[(o + j) * 4] = col[(o + j) * 4 + 1] = col[(o + j) * 4 + 2] = 1; col[(o + j) * 4 + 3] = 0.75 * Math.min(1, u * 6) * (1 - sm(0.55, 1, u)) * power; } }
    rg.attributes.position.needsUpdate = true; rg.attributes.color.needsUpdate = true;
  };
  return noRay(g);
}

// ================================================================ the helicopter bill
/** A long invoice: HELICOPTER, flying time, $1,600 in red. Held at its foot, it stands up from the hand. userData.flutter(T, k). */
export function bill() {
  const w = 0.27, h = 0.58, tex = paintedTexture('ch-bill', 432, 928, (c, W, H) => {
    c.fillStyle = '#fbf3dc'; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(150,120,70,${0.05 * hash(i, 3)})`; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 14 * hash(i, 4), 2); }       // paper fibres
    c.strokeStyle = '#1f2a44'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = '#1f2a44'; c.fillRect(14, 14, W - 28, 118); c.fillStyle = '#fbf3dc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(54); c.fillText('HELICOPTER', W / 2, 62); c.font = FONT(24); c.fillText('CHERRY DRYING · INVOICE', W / 2, 108);
    // a little helicopter mark
    c.fillStyle = '#1f2a44'; c.beginPath(); c.ellipse(W / 2 - 16, 196, 52, 32, 0, 0, TAU); c.fill(); c.fillRect(W / 2 + 20, 186, 110, 12); c.fillRect(W / 2 - 120, 150, 210, 9); c.fillRect(W / 2 - 20, 150, 9, 22); c.strokeStyle = '#1f2a44'; c.beginPath(); c.arc(W / 2 + 134, 190, 20, 0, TAU); c.lineWidth = 7; c.stroke(); c.fillRect(W / 2 - 70, 236, 110, 8);
    c.textAlign = 'left'; c.font = FONT(26); const rows = [['FLYING TIME', '1 HR'], ['ORCHARD', '1'], ['PILOT', '1'], ['FUEL', 'YES'], ['WET CHERRIES', 'LOTS']]; rows.forEach(([a, b], i) => { const y = 300 + i * 58; c.fillStyle = '#1f2a44'; c.fillText(a, 40, y); c.textAlign = 'right'; c.fillText(b, W - 40, y); c.textAlign = 'left'; c.fillStyle = 'rgba(31,42,68,0.35)'; for (let x = 40; x < W - 40; x += 12) c.fillRect(x, y + 22, 6, 3); });
    c.fillStyle = '#1f2a44'; c.fillRect(40, 600, W - 80, 6); c.font = FONT(30); c.fillText('PER HOUR', 40, 648); c.save(); c.translate(W / 2, 752); c.rotate(-0.07); c.fillStyle = '#d9241c'; c.textAlign = 'center'; c.font = FONT(124); c.fillText('$1,600', 0, 0); c.strokeStyle = '#d9241c'; c.lineWidth = 9; c.strokeRect(-200, -78, 400, 152); c.restore();
    c.fillStyle = '#d9241c'; c.textAlign = 'center'; c.font = FONT(30); c.fillText('PAY ON LANDING', W / 2, 878);
  }, { repeat: false });
  const geo = new THREE.PlaneGeometry(w, h, 4, 16).translate(0, h / 2 - 0.035, 0), base = geo.attributes.position.array.slice(), m = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }), true, false), g = new THREE.Group(); g.add(m);
  g.userData.flutter = (T, k = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = clamp01((y + 0.035) / h), a = k * u * u; p.setXYZ(i, x + a * 0.05 * Math.sin(T * 19 + y * 7), y - a * 0.03 * (1 - Math.cos(T * 23 + x * 9)), a * (0.09 * Math.sin(T * 27 + y * 11 + x * 6) + 0.05 * Math.sin(T * 41 + x * 14))); } p.needsUpdate = true; geo.computeVertexNormals(); };
  g.userData.grips = [[0, 0]]; g.userData.size = [w, h]; return g;
}

// ================================================================ fuel can
/** A red steel jerrycan with a yellow spout and a FUEL label, hanging from its top handle (the origin). userData.pour(k) 0..1 tips it and runs the stream. */
export function fuelCan() {
  const g = new THREE.Group(), can = new THREE.Group(), k = new Kit(), paint = speckTex('ch-canpaint', '#d22a1e', [[60, (h) => `rgba(255,220,200,${0.14 * h})`, 30, 2, 1], [26, (h) => `rgba(90,30,12,${0.3 * h})`, 6, 5, 4], [40, (h) => `rgba(40,10,8,${0.12 * h})`, 2, 22, 7]]), red = mapped(paint, [3, 3], { roughness: 0.42, metalness: 0.25 }), rd2 = SD('#b01f16', { roughness: 0.5, metalness: 0.25 }), yel = SD('#ffcf2a', { roughness: 0.45 }), dk = DARK(), W = 0.36, H = 0.46, D = 0.17, top = -0.075, cy = top - H / 2;
  k.add(red, roundedBox(W, H, D, 0.035).translate(0, cy, 0), box(0.2, 0.05, D * 0.82, -0.06, top + 0.012, 0));
  for (const sz of [1, -1]) { for (const a of [0.62, -0.62]) k.add(rd2, box(0.03, 0.36, 0.012).rotateZ(a).translate(0, cy - 0.01, sz * (D / 2 + 0.002))); k.add(rd2, box(W - 0.07, 0.018, 0.012, 0, cy + H / 2 - 0.04, sz * (D / 2 + 0.002)), box(W - 0.07, 0.018, 0.012, 0, cy - H / 2 + 0.04, sz * (D / 2 + 0.002))); }
  for (const z of [-0.05, 0, 0.05]) k.add(rd2, rod([-0.13, 0, z], [0.07, 0, z], 0.013, 10)); for (const x of [-0.13, 0.07]) k.add(rd2, box(0.03, 0.08, 0.14, x, -0.035, 0));
  k.add(yel, rod([0.11, top - 0.005, 0], [0.24, top + 0.13, 0], 0.03, 14), cyl(0.036, 0.036, 0.03, 0, 0, 0, 14).rotateZ(-0.78).translate(0.12, top + 0.005, 0)); k.add(dk, cyl(0.034, 0.034, 0.02, 0, 0, 0, 14).rotateZ(-0.78).translate(0.245, top + 0.135, 0));
  can.add(k.build());
  const lab = M(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: paintedTexture('ch-fuel', 256, 256, (c, S) => { c.fillStyle = '#e4dcc8'; c.fillRect(0, 0, S, S); c.fillStyle = '#18181c'; c.fillRect(0, 0, S, 96); c.fillStyle = '#ffd22e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(74); c.fillText('FUEL', S / 2, 52); c.fillStyle = '#d9241c'; c.beginPath(); c.moveTo(128, 106); c.bezierCurveTo(190, 160, 186, 236, 128, 240); c.bezierCurveTo(70, 236, 66, 170, 104, 150); c.bezierCurveTo(108, 176, 124, 168, 128, 106); c.fill(); c.fillStyle = '#ffd22e'; c.beginPath(); c.moveTo(130, 170); c.bezierCurveTo(158, 200, 150, 234, 128, 236); c.bezierCurveTo(104, 232, 104, 204, 130, 170); c.fill(); }, { repeat: false }), roughness: 0.7 }), false, true); lab.position.set(-0.01, cy - 0.01, D / 2 + 0.012); can.add(lab); const lb = lab.clone(); lb.rotation.y = Math.PI; lb.position.z = -D / 2 - 0.012; can.add(lb);
  const stream = noRay(new THREE.Mesh(cyl(0.013, 0.008, 0.42, 0, -0.21, 0, 8), blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#f4b23c', roughness: 0.15, emissive: '#b86a10', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 })))); stream.visible = false; g.add(can, stream);
  g.userData.pour = (kk = 0) => { const a = -1.9 * clamp01(kk); can.rotation.z = a; const tx = 0.25, ty = top + 0.14; stream.position.set(tx * Math.cos(a) - ty * Math.sin(a), tx * Math.sin(a) + ty * Math.cos(a), 0); stream.visible = kk > 0.6; stream.scale.set(1, sm(0.6, 0.85, kk), 1); };
  g.userData.grips = [[-0.03, 0]]; g.userData.foot = top - H; return g;
}

// ================================================================ bowl of cherries, tea, umbrella
/** A white enamel bowl with a blue rim, heaped with cherries. Origin: the middle of the bowl; held by both sides of the rim. */
export function cherryBowl() {
  const g = new THREE.Group(), k = new Kit(), en = mapped(speckTex('ch-enamel', '#f6f2ea', [[90, (h) => `rgba(40,70,150,${0.35 * h})`, 3, 3, 1], [7, () => '#23232a', 9, 6, 4], [40, (h) => `rgba(160,150,130,${0.16 * h})`, 20, 2, 7]]), [2, 1], { roughness: 0.22, emissive: '#9a9aa2', emissiveIntensity: 0.4 });
  k.add(en, lathe([[0, -0.06], [0.085, -0.06], [0.09, -0.05], [0.15, 0.0], [0.195, 0.05], [0.2, 0.058], [0.19, 0.05], [0.14, 0.0], [0.08, -0.04], [0, -0.045]], 32)); k.add(SD('#2a4aa0', { roughness: 0.25 }), new THREE.TorusGeometry(0.199, 0.009, 8, 36).rotateX(Math.PI / 2).translate(0, 0.056, 0), new THREE.TorusGeometry(0.087, 0.006, 6, 28).rotateX(Math.PI / 2).translate(0, -0.058, 0));
  heap(k, { n: 54, rx: 0.165, rz: 0.165, h: 0.11, y0: 0.0, seed: 7 }); g.add(k.build()); g.userData.grips = [[-0.2, 0.03], [0.2, 0.03]]; g.userData.foot = -0.06; return g;
}
/** A china cup of tea on its saucer, with steam; the tea glows a little warm. Origin: under the saucer; held by the saucer's edge. userData.step(T) moves the steam. */
export function teaCup() {
  const g = new THREE.Group(), k = new Kit(), ch = mapped(speckTex('ch-china', '#fbf8f0', [[26, (h) => `rgba(25,176,170,${0.5 * h})`, 5, 5, 2], [30, (h) => `rgba(200,190,170,${0.2 * h})`, 16, 2, 6]]), [3, 1], { roughness: 0.2 }), band = SD('#19b0aa', { roughness: 0.3 }), gold = SD('#d8a838', { roughness: 0.3, metalness: 0.6 });
  k.add(ch, lathe([[0, 0.006], [0.05, 0.004], [0.1, 0.016], [0.108, 0.022], [0.1, 0.024], [0.05, 0.014], [0, 0.014]], 30), lathe([[0, 0.02], [0.034, 0.02], [0.04, 0.028], [0.062, 0.075], [0.068, 0.1], [0.062, 0.1], [0.056, 0.075], [0.034, 0.034], [0, 0.032]], 26), new THREE.TorusGeometry(0.028, 0.008, 8, 16, Math.PI * 1.1).rotateZ(-Math.PI * 0.55).translate(0.074, 0.062, 0));
  k.add(band, new THREE.TorusGeometry(0.066, 0.005, 6, 28).rotateX(Math.PI / 2).translate(0, 0.088, 0), new THREE.TorusGeometry(0.104, 0.004, 6, 30).rotateX(Math.PI / 2).translate(0, 0.022, 0)); k.add(gold, new THREE.TorusGeometry(0.066, 0.003, 6, 28).rotateX(Math.PI / 2).translate(0, 0.1, 0)); k.add(glow(SD('#b85a20', { roughness: 0.1, emissive: '#c2601c', emissiveIntensity: 0.9 }), 0.35), new THREE.CircleGeometry(0.06, 24).rotateX(-Math.PI / 2).translate(0, 0.09, 0)); g.add(k.build());
  const NR = 2, NS = 14, pos = new Float32Array(NR * (NS + 1) * 6), col = new Float32Array(NR * (NS + 1) * 8), idx = []; for (let r = 0; r < NR; r++) for (let s = 0; s < NS; s++) { const a = (r * (NS + 1) + s) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 4)); sg.setIndex(idx); const steam = noRay(new THREE.Mesh(sg, blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, side: THREE.DoubleSide, fog: false })))); steam.frustumCulled = false; g.add(steam);
  g.userData.step = (T) => { for (let r = 0; r < NR; r++) for (let s = 0; s <= NS; s++) { const u = s / NS, o = (r * (NS + 1) + s) * 2, x = (r ? 0.02 : -0.018) + 0.022 * Math.sin(u * 7 - T * 3.2 + r * 2.4) * (0.3 + u), y = 0.1 + u * 0.24, hw = 0.006 + 0.012 * Math.sin(u * Math.PI); for (const [j, sd] of [[0, 1], [1, -1]]) { pos[(o + j) * 3] = x + hw * sd; pos[(o + j) * 3 + 1] = y; pos[(o + j) * 3 + 2] = 0.01 * Math.cos(u * 5 - T * 2.6 + r); col[(o + j) * 4] = col[(o + j) * 4 + 1] = col[(o + j) * 4 + 2] = 1; col[(o + j) * 4 + 3] = 0.6 * Math.sin(u * Math.PI) ** 1.4; } } sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true; };
  g.userData.step(0); g.userData.grips = [[0.085, 0.012]]; return g;
}
/** A turquoise umbrella with white dots. Origin: the hooked handle; the shaft goes up +y. userData.open(k): 0 = furled, 1 = open. */
export function umbrella(k0 = 1) {
  const g = new THREE.Group(), k = new Kit(), L = 0.92, RB = 0.72, N = 8, RG = 6, SUB = 2;
  k.add(CHROME(), cyl(0.011, 0.011, L + 0.06, 0, (L + 0.06) / 2 - 0.02, 0, 10), cyl(0.004, 0.012, 0.09, 0, L + 0.085, 0, 8), cyl(0.022, 0.022, 0.02, 0, L + 0.01, 0, 12)); k.add(WOOD('#8a5a30'), cyl(0.02, 0.02, 0.17, 0, -0.03, 0, 12), new THREE.TorusGeometry(0.05, 0.02, 10, 18, Math.PI).rotateZ(Math.PI).translate(0.05, -0.115, 0), new THREE.SphereGeometry(0.021, 10, 8).translate(0.1, -0.115, 0)); g.add(k.build());
  const tex = paintedTexture('ch-brolly', 512, 512, (c, S) => { c.fillStyle = '#19b5ae'; c.fillRect(0, 0, S, S); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,60,70,${0.07 * hash(i, 3)})`; c.fillRect(hash(i, 1) * S, hash(i, 2) * S, 2, 9); }      // cloth weave
    c.fillStyle = '#ffffff'; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { c.beginPath(); c.arc(x * 42 + (y % 2 ? 21 : 0), y * 42 + 8, 10, 0, TAU); c.fill(); } c.strokeStyle = '#0f8f8a'; c.lineWidth = 5; for (let i = 0; i < N; i++) { c.beginPath(); c.moveTo(S / 2, S / 2); c.lineTo(S / 2 + Math.cos((i / N) * TAU) * S, S / 2 + Math.sin((i / N) * TAU) * S); c.stroke(); } c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 8, 0, TAU); c.stroke(); }, { repeat: false });
  const cols = N * SUB, pos = new Float32Array((RG + 1) * (cols + 1) * 3), uv = new Float32Array((RG + 1) * (cols + 1) * 2), idx = []; for (let j = 0; j < RG; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); cg.setIndex(idx); const canopy = M(cg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }), true, false); canopy.frustumCulled = false; g.add(canopy);
  const lp = new Float32Array(N * 4 * 3), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); const ribs = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#3a3f4a' })); ribs.frustumCulled = false; g.add(noRay(ribs));
  g.userData.open = (kk = 1) => { const kc = clamp01(kk), thH = lerp(0.1, 1.5, kc), thT = lerp(0.1, 0.92, kc), run = L - lerp(0.62, 0.2, kc);
    const at = (a, f, sag) => { const t = thH + (thT - thH) * f * 0.5, r = RB * f * Math.sin(t) * (1 - sag), y = L - RB * f * Math.cos(t) * (1 - sag * 0.3); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    for (let j = 0; j <= RG; j++) for (let i = 0; i <= cols; i++) { const a = (i / cols) * TAU, f = j / RG, mid = i % SUB ? 1 : 0, p = at(a, f, mid * (0.05 + 0.1 * (1 - clamp01(kk))) * f), o = j * (cols + 1) + i; pos[o * 3] = p[0]; pos[o * 3 + 1] = p[1]; pos[o * 3 + 2] = p[2]; uv[o * 2] = 0.5 + 0.49 * f * Math.cos(a); uv[o * 2 + 1] = 0.5 + 0.49 * f * Math.sin(a); }
    for (let i = 0; i < N; i++) { const a = (i / N) * TAU, m = at(a, 0.55, 0), o = i * 12; lp.set([0, run, 0, m[0], m[1] - 0.004, m[2], 0, L, 0, ...at(a, 1, 0)], o); }
    cg.attributes.position.needsUpdate = true; cg.attributes.uv.needsUpdate = true; lg.attributes.position.needsUpdate = true; cg.computeVertexNormals(); };
  g.userData.open(k0); g.userData.grips = [[0, -0.03]]; g.userData.hub = V(0, L, 0); g.userData.radius = RB; return g;
}

// ================================================================ the ten-foot pole, the stopwatch, the sprayer
/** A 10-foot (3.05 m) red-and-white surveyor's pole with a 10 FT flag. Origin: the grip, 1.0 m above its foot (userData.foot = -1, userData.top = 2.05). */
export function pole() {
  const g = new THREE.Group(), k = new Kit(), wear = (c, key) => mapped(speckTex(key, c, [[40, (h) => `rgba(60,40,30,${0.2 * h})`, 3, 14, 1], [30, (h) => `rgba(255,255,255,${0.14 * h})`, 2, 30, 5]]), [1, 1], { roughness: 0.5 }), rd = wear('#d9281e', 'ch-polered'), wh = wear('#f8f4ea', 'ch-polewhite'), FT = 0.3048, y0 = -1;
  for (let i = 0; i < 10; i++) k.add(i % 2 ? wh : rd, cyl(0.03, 0.03, FT, 0, y0 + FT * (i + 0.5), 0, 14)); const dkp = DARK(); for (let i = 1; i < 10; i++) k.add(dkp, cyl(0.0315, 0.0315, 0.008, 0, y0 + FT * i, 0, 14));
  k.add(STEEL(), cyl(0.03, 0.004, 0.1, 0, y0 - 0.05, 0, 12)); k.add(SD('#e8b830', { roughness: 0.3, metalness: 0.6 }), new THREE.SphereGeometry(0.045, 14, 10).translate(0, y0 + 3.048 + 0.035, 0)); g.add(k.build());
  const tex = paintedTexture('ch-10ft', 384, 224, (c, W, H) => { c.fillStyle = '#ffd22e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#18181c'; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#18181c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(118); c.fillText('10 FT', W / 2, H / 2 + 6); }, { repeat: false }), fm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  for (const s of [1, -1]) { const f = M(new THREE.PlaneGeometry(0.5, 0.29, 6, 2), fm, true, false), p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, s * 0.02 * Math.sin((p.getX(i) + 0.25) * 9)); f.geometry.computeVertexNormals(); f.position.set(0.28, y0 + 3.048 - 0.19, s * 0.002); if (s < 0) f.rotation.y = Math.PI; g.add(f); }
  g.userData.grips = [[0, 0]]; g.userData.foot = y0; g.userData.top = y0 + 3.048; g.userData.len = 3.048; return g;
}
/** A big chrome stopwatch (0.26 m across). Origin: its centre; held by its lower rim. userData.hand(angle): the red hand, radians clockwise from 12. */
export function stopwatch() {
  const g = new THREE.Group(), k = new Kit(), ch = CHROME(), R0 = 0.13;
  k.add(ch, new THREE.CylinderGeometry(R0, R0, 0.05, 40).rotateX(Math.PI / 2), new THREE.TorusGeometry(R0 - 0.004, 0.014, 10, 44).translate(0, 0, 0.025), cyl(0.022, 0.026, 0.05, 0, R0 + 0.02, 0, 16), cyl(0.03, 0.03, 0.022, 0, R0 + 0.052, 0, 18), new THREE.TorusGeometry(0.036, 0.007, 8, 22).translate(0, R0 + 0.095, 0));
  for (const a of [0.62, -0.62]) k.add(ch, cyl(0.014, 0.014, 0.04, 0, 0, 0, 10).translate(0, R0 + 0.012, 0).rotateZ(a)); g.add(k.build());
  const face = M(new THREE.CircleGeometry(R0 - 0.014, 44), new THREE.MeshStandardMaterial({ map: paintedTexture('ch-watch', 512, 512, (c, S) => { c.fillStyle = '#fffbef'; c.fillRect(0, 0, S, S); c.translate(S / 2, S / 2); c.fillStyle = '#18181c'; for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * TAU); c.fillRect(-(i % 5 ? 2 : 5), -236, i % 5 ? 4 : 10, i % 5 ? 18 : 34); c.restore(); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(50); for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; c.fillText(String(i * 5), Math.sin(a) * 168, -Math.cos(a) * 168 + 3); } c.fillStyle = '#d9241c'; c.font = FONT(30); c.fillText('MINUTES', 0, 78); c.strokeStyle = '#18181c'; c.lineWidth = 4; c.beginPath(); c.arc(0, -70, 44, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.translate(0, -70); c.rotate((i / 12) * TAU); c.fillRect(-2, -44, 4, 10); c.restore(); } }, { repeat: false }), roughness: 0.5 }), false, true); face.position.z = 0.027; g.add(face);
  const hand = new THREE.Group(), hk = new Kit(), rd = SD('#e0241c', { roughness: 0.4, emissive: '#5a0a08', emissiveIntensity: 0.4 }); hk.add(rd, box(0.008, 0.118, 0.004, 0, 0.042, 0), box(0.016, 0.03, 0.004, 0, -0.022, 0), new THREE.CylinderGeometry(0.013, 0.013, 0.008, 14).rotateX(Math.PI / 2)); hand.add(hk.build(false)); hand.position.z = 0.033; g.add(hand);
  const glass = noRay(new THREE.Mesh(new THREE.CircleGeometry(R0 - 0.014, 36), blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#dff0ff', roughness: 0.05, transparent: true, opacity: 0.16 })))); glass.position.z = 0.04; g.add(glass);
  g.userData.hand = (a = 0) => { hand.rotation.z = -a; }; g.userData.grips = [[0, -R0 - 0.005]]; g.userData.radius = R0; return g;
}
/** An old brass pump sprayer with its wand, the kind used on fruit trees. Origin: the pump's T handle; the tank's foot is userData.foot below it. */
export function sprayCan() {
  const g = new THREE.Group(), k = new Kit(), tex = paintedTexture('ch-brass', 256, 256, (c, S) => { c.fillStyle = '#c9983c'; c.fillRect(0, 0, S, S); for (let i = 0; i < 90; i++) { const x = hash(i, 1) * S, y = hash(i, 2) * S, l = 20 + 90 * hash(i, 3); c.fillStyle = i % 4 ? `rgba(90,60,20,${0.08 + 0.12 * hash(i, 4)})` : `rgba(70,150,120,${0.18 + 0.2 * hash(i, 5)})`; c.fillRect(x, y, 3 + 5 * hash(i, 6), l); } for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,236,170,${0.2 * hash(i, 7)})`; c.fillRect(hash(i, 8) * S, 0, 2, S); } }), brass = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.75 }), br2 = SD('#a87826', { roughness: 0.4, metalness: 0.7 }), dk = DARK(), lea = SD('#6a3f22', { roughness: 0.9 }), top = -0.2, Rt = 0.14, Ht = 0.46;
  k.add(brass, lathe([[0, top - Ht], [Rt, top - Ht], [Rt + 0.008, top - Ht + 0.012], [Rt, top - Ht + 0.03], [Rt, top - 0.06], [Rt * 0.92, top - 0.025], [Rt * 0.6, top - 0.004], [0.04, top], [0, top]], 30)); for (const y of [top - 0.1, top - Ht + 0.11]) k.add(br2, new THREE.TorusGeometry(Rt + 0.003, 0.009, 6, 30).rotateX(Math.PI / 2).translate(0, y, 0));
  k.add(br2, cyl(0.03, 0.036, 0.05, 0, top + 0.022, 0, 14), cyl(0.011, 0.011, 0.16, 0, top + 0.12, 0, 10), cyl(0.02, 0.02, 0.03, 0.08, top - 0.005, 0, 12)); k.add(WOOD('#7a4a26'), cyl(0.022, 0.022, 0.2, 0, 0, 0, 12).rotateZ(Math.PI / 2));
  k.add(SD('#f4f0e4', { roughness: 0.4 }), new THREE.CylinderGeometry(0.036, 0.036, 0.012, 18).rotateX(Math.PI / 2).translate(0.08, top + 0.04, 0.012)); k.add(br2, new THREE.TorusGeometry(0.037, 0.006, 6, 18).translate(0.08, top + 0.04, 0.016), cyl(0.008, 0.008, 0.03, 0.08, top + 0.015, 0, 8));
  k.add(lea, tube([[-0.1, top - 0.07, -0.1], [-0.2, top - 0.2, -0.13], [-0.2, top - 0.36, -0.13], [-0.1, top - Ht + 0.06, -0.1]], 0.014, 20, 6));
  // hose from the tank's foot round to the wand; the wand clipped up the side with its trigger and nozzle
  k.add(dk, tube([[Rt - 0.01, top - Ht + 0.07, 0.03], [Rt + 0.1, top - Ht + 0.04, 0.07], [Rt + 0.17, top - Ht + 0.16, 0.06], [Rt + 0.1, top - Ht + 0.3, 0.03], [Rt + 0.06, top - 0.24, 0.02]], 0.012, 30, 7));
  const w0 = [Rt + 0.055, top - 0.26, 0.02], w1 = [Rt + 0.2, top + 0.5, 0.02]; k.add(brass, rod(w0, w1, 0.011, 10)); k.add(br2, rod(w0, [w0[0] + 0.022, w0[1] + 0.12, w0[2]], 0.02, 12), cyl(0.008, 0.02, 0.05, 0, 0, 0, 10).rotateZ(-0.19).translate(w1[0] + 0.005, w1[1] + 0.022, 0.02), box(0.012, 0.09, 0.012, 0, 0, 0).rotateZ(0.5).translate(w0[0] + 0.06, w0[1] + 0.1, 0.02)); k.add(STEEL(), box(0.05, 0.012, 0.03, Rt + 0.045, top - 0.14, 0.02));
  const plate = M(new THREE.PlaneGeometry(0.15, 0.085), new THREE.MeshStandardMaterial({ map: paintedTexture('ch-sprayplate', 256, 144, (c, W, H) => { c.fillStyle = '#2a2018'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c05a'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#e8c05a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(40); c.fillText('ORCHARD', W / 2, 50); c.fillText('SPRAY', W / 2, 98); }, { repeat: false }), roughness: 0.5, metalness: 0.4 }), false, true); plate.position.set(0, top - 0.24, Rt + 0.004); g.add(k.build(), plate);
  g.userData.grips = [[0, 0]]; g.userData.foot = top - Ht; g.userData.nozzle = V(w1[0] + 0.01, w1[1] + 0.05, 0.02); return g;
}

// ================================================================ the porch cushion and the buyer's spoon
/** A plum velvet cushion with gold piping, a button and four tassels (0.52 m square). Origin: under its middle. */
export function cushion() {
  const g = new THREE.Group(), S = 0.52, T = 0.19, geo = new THREE.BoxGeometry(S, T, S, 14, 6, 14), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const nx = p.getX(i) / (S / 2), nz = p.getZ(i) / (S / 2), e = Math.max(Math.abs(nx), Math.abs(nz)), c = Math.hypot(nx, nz), y = p.getY(i) * (1 - 0.86 * e ** 3.2) * (1 - 0.45 * Math.exp(-c * c * 26)), pull = 1 - 0.07 * (1 - Math.abs(Math.abs(nx) - Math.abs(nz))) * (1 - e) - 0.05 * e * (1 - Math.abs(nx * nz)); p.setXYZ(i, p.getX(i) * pull, y, p.getZ(i) * pull); }
  geo.computeVertexNormals(); geo.translate(0, T / 2, 0);
  const nap = speckTex('ch-velvet', '#742468', [[900, (h) => `rgba(255,190,240,${0.1 * h})`, 2, 7, 1], [900, (h) => `rgba(30,0,30,${0.16 * h})`, 2, 8, 5], [14, (h) => `rgba(255,220,250,${0.08 * h})`, 60, 40, 9]]); g.add(M(geo, mapped(nap, [2, 2], { roughness: 0.95, emissive: '#3a0c34', emissiveIntensity: 0.45 })));
  const k = new Kit(), gold = SD('#e2b03a', { roughness: 0.35, metalness: 0.55 }), h = S / 2 - 0.012; for (const [a, b] of [[[-h, h], [h, h]], [[h, h], [h, -h]], [[h, -h], [-h, -h]], [[-h, -h], [-h, h]]]) k.add(gold, rod([a[0], T / 2, a[1]], [b[0], T / 2, b[1]], 0.011, 8));
  k.add(gold, new THREE.SphereGeometry(0.03, 12, 8).scale(1, 0.5, 1).translate(0, T * 0.56, 0));
  for (const sx of [1, -1]) for (const sz of [1, -1]) { const x = sx * (h + 0.005), z = sz * (h + 0.005); k.add(gold, new THREE.SphereGeometry(0.022, 10, 8).translate(x, T / 2, z), cyl(0.012, 0.022, 0.03, x + sx * 0.02, T / 2 - 0.02, z + sz * 0.02, 8)); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; k.add(gold, rod([x + sx * 0.02, T / 2 - 0.03, z + sz * 0.02], [x + sx * 0.03 + Math.cos(a) * 0.014, 0.012, z + sz * 0.03 + Math.sin(a) * 0.014], 0.004, 4)); } }
  g.add(k.build()); g.userData.top = T * 0.56; g.userData.size = S; return g;
}
/** A tiny silver tasting spoon (0.2 m). Origin: the handle; the bowl is up. */
export function spoon() {
  const g = new THREE.Group(), k = new Kit(), s = SD('#e6ebf2', { roughness: 0.16, metalness: 0.9 });
  k.add(s, new THREE.SphereGeometry(1, 16, 10).scale(0.021, 0.03, 0.007).translate(0, 0.135, 0), cyl(0.0035, 0.006, 0.12, 0, 0.05, 0, 8), new THREE.SphereGeometry(0.009, 10, 8).scale(1, 1.6, 0.6).translate(0, -0.012, 0)); g.add(k.build()); g.userData.grips = [[0, 0.01]]; return g;
}

// ================================================================ ladder, crates, spilled cherries
/** A 2.6 m wooden tripod orchard ladder. Origin: on the ground between the feet of its two rails (rotate about it to topple). Leans back toward -z on its third leg. */
export function ladder() {
  const g = new THREE.Group(), k = new Kit(), wd = WOOD('#d0a868', [1, 3]), w2 = WOOD('#b98f54', [1, 1]), st = STEEL(), H = 2.6, zt = -0.5, wb = 0.5, wt = 0.15, rail = (s) => [[s * wb, 0, 0], [s * wt, H, zt]];
  for (const s of [1, -1]) { const [a, b] = rail(s), d = V(...b).sub(V(...a)), geo = new THREE.BoxGeometry(0.05, d.length(), 0.085); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); k.add(wd, geo.translate((a[0] + b[0]) / 2, H / 2, zt / 2)); k.add(st, cyl(0.035, 0.02, 0.07, a[0], 0.035, 0.0, 8)); }
  for (let i = 1; i <= 8; i++) { const u = (i * 0.3) / H, w = lerp(wb, wt, u) * 2 - 0.03; k.add(w2, box(w, 0.035, 0.11, 0, i * 0.3, zt * u + 0.005)); }
  k.add(wd, box(wt * 2 + 0.12, 0.04, 0.2, 0, H + 0.01, zt)); k.add(wd, rod([0, H - 0.03, zt - 0.03], [0, 0, -1.75], 0.032, 8)); k.add(st, cyl(0.03, 0.012, 0.08, 0, 0.04, -1.75, 8), box(wt * 2 + 0.06, 0.07, 0.03, 0, H - 0.05, zt - 0.045), rod([wt * 0.9, H - 0.05, zt - 0.06], [-wt * 0.9, H - 0.05, zt - 0.06], 0.012, 8), rod([0.3, 0.92, -0.18], [0, 0.95, -1.12], 0.006, 5), rod([-0.3, 0.92, -0.18], [0, 0.95, -1.12], 0.006, 5));
  g.add(k.build()); g.userData.top = V(0, H, zt); g.userData.height = H; return g;
}
/** A slatted wooden cherry crate, 0.62 x 0.32 x 0.42 m, stencilled CHERRIES (alpha-masked), heaped with fruit when full. Origin: under its middle. */
export function crate({ full = true, seed = 1 } = {}) {
  const g = new THREE.Group(), k = new Kit(), wd = WOOD('#d6b278', [1, 1]), w2 = WOOD('#c29a5e', [1, 1]), X = 0.62, Y = 0.32, Z = 0.42, t = 0.018;
  for (const sx of [1, -1]) for (const sz of [1, -1]) k.add(w2, box(0.04, Y, 0.04, sx * (X / 2 - 0.02), Y / 2, sz * (Z / 2 - 0.02)));
  for (let i = 0; i < 3; i++) { const y = 0.055 + i * 0.105; for (const sz of [1, -1]) k.add(i % 2 ? w2 : wd, box(X, 0.085, t, 0, y, sz * (Z / 2 + t / 2))); for (const sx of [1, -1]) { if (i === 2) { for (const s of [1, -1]) k.add(wd, box(t, 0.085, Z * 0.26, sx * (X / 2 + t / 2), y, s * Z * 0.37)); k.add(w2, box(t, 0.03, Z, sx * (X / 2 + t / 2), y + 0.0275, 0)); } else k.add(i % 2 ? wd : w2, box(t, 0.085, Z, sx * (X / 2 + t / 2), y, 0)); } }
  for (let i = 0; i < 5; i++) k.add(i % 2 ? wd : w2, box(X - 0.02, t, Z / 5 - 0.012, 0, t / 2 + 0.004, -Z / 2 + (i + 0.5) * (Z / 5))); const nail = STEEL(); for (const sx of [1, -1]) for (const sz of [1, -1]) k.add(nail, new THREE.SphereGeometry(0.009, 6, 5).translate(sx * (X / 2 - 0.02), 0.16, sz * (Z / 2 + t)));
  if (full) heap(k, { n: 84, rx: X / 2 - 0.05, rz: Z / 2 - 0.05, h: 0.13, y0: Y - 0.07, seed: seed + 11 }); g.add(k.build());
  const dec = new THREE.MeshStandardMaterial({ map: paintedTexture('ch-stencil', 512, 96, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#7a1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(72); c.fillText('CHERRIES', W / 2, H / 2 + 4); }, { repeat: false }), transparent: true, alphaTest: 0.4, roughness: 0.9 });
  for (const s of [1, -1]) { const m = M(new THREE.PlaneGeometry(0.44, 0.08), dec, false, true); m.position.set(0, 0.16, s * (Z / 2 + t + 0.002)); if (s < 0) m.rotation.y = Math.PI; g.add(noRay(m)); }
  g.userData.size = [X, Y, Z]; g.userData.top = Y; return g;
}
/**
 * A particle system of cherries that burst out of a crate, bounce once, roll and stop.
 * userData.step(T, { at: [x, y, z], t0, dir = [1, 0], power = 1, floor = 0 }). Before t0 nothing shows; long after, they lie where they stopped.
 */
export function spill({ n = 40, r = CR, seed = 3 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), CHERRY(), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = V(0, 0, 0), S1 = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  m.userData.step = (T, { at = [0, 0.3, 0], t0 = 0, dir = [1, 0], power = 1, floor = 0 } = {}) => {
    const dl = Math.hypot(dir[0], dir[1]) || 1, base = Math.atan2(dir[1] / dl, dir[0] / dl);
    for (let i = 0; i < n; i++) {
      const tau = T - t0 - 0.12 * hash(i, seed); if (tau <= 0) { m.setMatrixAt(i, zero); continue; }
      const a = base + (hash(i, seed + 1) - 0.5) * 2.6, sp = (0.7 + 1.9 * hash(i, seed + 2)) * power, vx = Math.cos(a) * sp, vz = Math.sin(a) * sp, vy = (1.4 + 1.8 * hash(i, seed + 3)) * power, y0 = Math.max(0.02, at[1] - floor - r), t1 = (vy + Math.sqrt(vy * vy + 19.6 * y0)) / 9.8, vy2 = 0.36 * (9.8 * t1 - vy), t2 = (2 * vy2) / 9.8, tr = sp / 2.6;
      let d, y; if (tau < t1) { d = tau; y = y0 + vy * tau - 4.9 * tau * tau; } else if (tau < t1 + t2) { const b = tau - t1; d = t1 + b * 0.8; y = vy2 * b - 4.9 * b * b; } else { const c = Math.min(tau - t1 - t2, tr); d = t1 + t2 * 0.8 + 0.6 * (c - (c * c) / (2 * tr)); y = 0; }
      P.set(at[0] + (hash(i, seed + 4) - 0.5) * 0.3 + vx * d, floor + r + y, at[2] + (hash(i, seed + 5) - 0.5) * 0.2 + vz * d); e.set(-vz * d * 14, i, vx * d * 14); q.setFromEuler(e); mx.compose(P, q, S1); m.setMatrixAt(i, mx);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// ================================================================ hats blown off heads
/**
 * A hat off a picker's head, sized for the cards' 0.66 m heads: 'straw' (wide straw hat with a ribbon and a frayed, alpha-masked edge),
 * 'cap' (a peaked cap), 'scarf' (a spotted headscarf; userData.flutter(T) ripples it). Origin: the middle of the crown's base.
 * The scene throws and tumbles it.
 */
export function looseHat(kind = 'straw', { color } = {}) {
  const g = new THREE.Group(), k = new Kit();
  if (kind === 'straw') {
    const tex = paintedTexture(`ch-straw-${color || 'd'}`, 512, 512, (c, S) => { c.fillStyle = color || '#e6c06a'; c.fillRect(0, 0, S, S); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? 'rgba(120,80,20,0.22)' : 'rgba(255,240,180,0.25)'; c.fillRect(0, i * 8, S, 4); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(110,70,20,0.16)'; c.fillRect(i * 13, 0, 3, S); } for (let y = 0; y < 64; y++) for (let x = 0; x < 40; x++) if ((x + y) % 2) { c.fillStyle = 'rgba(90,55,10,0.12)'; c.fillRect(x * 13 + 3, y * 8, 10, 4); } }), sm2 = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
    const wave = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + 0.035 * sm(0.3, 0.56, r) * Math.sin(a * 2 + 0.6) + 0.012 * sm(0.4, 0.56, r) * Math.sin(a * 7)); } geo.computeVertexNormals(); return geo; };
    k.add(sm2, wave(lathe([[0.3, 0.0], [0.4, -0.012], [0.5, -0.006], [0.56, 0.022], [0.565, 0.03]], 40)), lathe([[0.3, 0.0], [0.305, 0.06], [0.29, 0.16], [0.24, 0.215], [0.12, 0.235], [0, 0.24]], 36)); k.add(SD('#d2342a', { roughness: 0.6 }), cyl(0.309, 0.306, 0.06, 0, 0.04, 0, 36), box(0.02, 0.07, 0.11, 0.31, 0.04, 0));
    // frayed edge: a ring of loose straw ends, cut out by an alpha mask
    const fr = paintedTexture('ch-strawfray', 512, 512, (c, S) => { c.clearRect(0, 0, S, S); c.lineCap = 'round'; for (let i = 0; i < 260; i++) { const a = (i / 260) * TAU + 0.02 * hash(i, 1), r0 = S * 0.42, r1 = S * (0.44 + 0.055 * hash(i, 2)), b = 0.05 * (hash(i, 3) - 0.5); c.strokeStyle = i % 3 ? '#d8b05a' : '#f0d488'; c.lineWidth = 3 + 2 * hash(i, 4); c.beginPath(); c.moveTo(S / 2 + Math.cos(a) * r0, S / 2 + Math.sin(a) * r0); c.lineTo(S / 2 + Math.cos(a + b) * r1, S / 2 + Math.sin(a + b) * r1); c.stroke(); } }, { repeat: false });
    const ring = wave(new THREE.RingGeometry(0.53, 0.64, 64, 2).rotateX(-Math.PI / 2).translate(0, 0.028, 0)), uv = ring.attributes.uv, rp = ring.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (rp.getX(i) / 0.64) * 0.5, 0.5 + (rp.getZ(i) / 0.64) * 0.5);
    g.add(noRay(M(ring, new THREE.MeshStandardMaterial({ map: fr, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), false, false))); g.userData.radius = 0.6;
  } else if (kind === 'cap') {
    const cloth = speckTex(`ch-cap-${color || 'd'}`, color || '#3f8a4a', [[500, (h) => `rgba(0,0,0,${0.1 * h})`, 2, 6, 1], [500, (h) => `rgba(255,255,255,${0.08 * h})`, 6, 2, 5]]), cm = mapped(cloth, [3, 2], { roughness: 0.75, side: THREE.DoubleSide }), dome = new THREE.SphereGeometry(0.335, 28, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.62, 1); k.add(cm, dome); const seam = SD(new THREE.Color(color || '#3f8a4a').multiplyScalar(0.6), { roughness: 0.8 }); for (let i = 0; i < 6; i++) k.add(seam, rod([0, 0.208, 0], [Math.cos((i / 6) * TAU) * 0.333, 0.004, Math.sin((i / 6) * TAU) * 0.333], 0.005, 4));
    const peak = new THREE.Shape(); peak.absellipse(0, 0, 0.3, 0.27, -0.15, Math.PI + 0.15, false); const pg = new THREE.ExtrudeGeometry(peak, { depth: 0.014, bevelEnabled: false, curveSegments: 20 }).rotateX(Math.PI / 2 + 0.12).translate(0, 0.02, 0.22); k.add(SD(new THREE.Color(color || '#3f8a4a').multiplyScalar(0.8), { roughness: 0.7 }), pg); k.add(SD('#f4f0e4', { roughness: 0.6 }), new THREE.SphereGeometry(0.028, 10, 8).scale(1, 0.6, 1).translate(0, 0.208, 0)); g.userData.radius = 0.34;
  } else {
    const S0 = 0.78, tex = paintedTexture(`ch-scarf-${color || 'r'}`, 256, 256, (c, S) => { c.fillStyle = color || '#d8342c'; c.fillRect(0, 0, S, S); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(0,0,0,${0.06 * hash(i, 3)})`; c.fillRect(hash(i, 1) * S, hash(i, 2) * S, 8, 1.5); } c.fillStyle = '#fff6e6'; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { c.beginPath(); c.arc(x * 40 + (y % 2 ? 20 : 0) + 10, y * 40 + 10, 8, 0, TAU); c.fill(); } c.strokeStyle = '#fff6e6'; c.lineWidth = 14; c.strokeRect(7, 7, S - 14, S - 14); }, { repeat: false });
    const geo = new THREE.PlaneGeometry(S0, S0, 12, 12).rotateX(-Math.PI / 2), base = geo.attributes.position.array.slice(), m = M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }), true, false); m.frustumCulled = false; g.add(m);
    g.userData.flutter = (T = 0) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.setXYZ(i, x * (1 - 0.12 * Math.abs(Math.sin(T * 9 + z * 5))), 0.09 * Math.sin(T * 17 + x * 9 + z * 4) + 0.06 * Math.sin(T * 29 + z * 12) - 0.5 * (x * x + z * z) * (0.6 + 0.4 * Math.sin(T * 7)), z); } p.needsUpdate = true; geo.computeVertexNormals(); };
    g.userData.flutter(0); g.userData.radius = S0 / 2; return g;
  }
  g.add(k.build()); return g;
}
