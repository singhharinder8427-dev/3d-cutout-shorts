// The hero helicopter and its downwash, the pickers' truck, the buyer's long car and the tractor blower.
// Every prop is a Group with its origin on the ground at the prop's centre (y = 0 is the ground). See BUILD.md.
import * as THREE from 'three';
import { blendKeepAlpha, colorTex, glow, merge, normalTex, paintedTexture, roundedBox, softSprite, woodTexture } from 'cutout';
import { box, clamp01, cyl, hash, Kit, lerp, M, mapped, mix3, noRay, rgb, rod, SD, sm, TAU, V } from './base.js';

// ---------------------------------------------------------------- small geometry helpers
const tube = (pts, r = 0.03, seg = 20, rad = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rad, false);
const capsule = (r, len, axis = 'z') => { const g = new THREE.CapsuleGeometry(r, len, 6, 18); return axis === 'z' ? g.rotateX(Math.PI / 2) : axis === 'x' ? g.rotateZ(Math.PI / 2) : g; };
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 14) => new THREE.SphereGeometry(r, seg, Math.max(6, seg - 4)).scale(sx, sy, sz).translate(x, y, z);
/** A disc or drum whose axis lies along z (wheels, fans) or x. */
const drumZ = (r0, r1, d, x, y, z, seg = 20) => new THREE.CylinderGeometry(r0, r1, d, seg).rotateX(Math.PI / 2).translate(x, y, z);
const drumX = (r0, r1, d, x, y, z, seg = 20) => new THREE.CylinderGeometry(r0, r1, d, seg).rotateZ(Math.PI / 2).translate(x, y, z);
const ringZ = (R, r, x, y, z, seg = 26, rad = 8) => new THREE.TorusGeometry(R, r, rad, seg).translate(x, y, z);
/** The upper half of a drum's skin (a mudguard), axis along z. */
const archZ = (r, d, x, y, z, a0 = Math.PI / 2, len = Math.PI) => new THREE.CylinderGeometry(r, r, d, 18, 1, true, a0, len).rotateX(Math.PI / 2).translate(x, y, z);
const extr = (shape, depth, bevel = 0.04, z0 = -depth / 2) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.85, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, z0);
const chrome = () => SD('#eef1f4', { roughness: 0.22, metalness: 0.3, emissive: '#aab4c0', emissiveIntensity: 0.12 });   // no sky to mirror here, so bright and only a little metallic
const glassDark = () => SD('#27384a', { roughness: 0.08, metalness: 0.5 });
/** Soft sprites with their own fade each (instanced attribute aA): mist, dust, smoke. */
function spriteMat(color, opacity = 0.5) {
  const m = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: false, side: THREE.DoubleSide, shadowSide: THREE.BackSide }));
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aA;\nvarying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); sh.fragmentShader = 'varying float vA;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vA;'); };
  m.customProgramCacheKey = () => 'ch-inst-alpha'; return m;
}
function sprites(n, mat, order = 6) { const geo = new THREE.PlaneGeometry(1, 1), a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('aA', a); const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.renderOrder = order; m.userData.a = a; return noRay(m); }

// ---------------------------------------------------------------- procedural surfaces: one height field gives the colour and the normal
const lat = (i, j, s) => hash(i * 1.37 + s * 7.13, j * 1.91 + s * 3.31);
/** Value noise that tiles every N cells, and its fractal sum (tiles on the unit square). */
const tnoise = (x, y, N, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, w = (a) => ((a % N) + N) % N, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(lat(w(xi), w(yi), s), lat(w(xi + 1), w(yi), s), sx), lerp(lat(w(xi), w(yi + 1), s), lat(w(xi + 1), w(yi + 1), s), sx), sy); };
const tfbm = (u, v, N, s, oct = 4) => { let a = 0.5, f = N, t = 0, q = 0; for (let i = 0; i < oct; i++) { q += a * tnoise(u * f, v * f, f, s + i * 17); t += a; a *= 0.5; f *= 2; } return q / t; };
const withRep = (t, rep) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(...rep); return c; };
/** Old paint: chips down to rust and primer where the height field is low; the chips are dented in the normal map. */
function paintMat(key, base, { rep = [0.9, 0.9], chips = 0.66, o = {} } = {}) {
  const chip = (u, v) => sm(chips, chips + 0.07, tfbm(u, v, 5, 11, 4)) * sm(0.35, 0.6, tfbm(u, v, 3, 29, 2) + 0.25), B = rgb(base), RU = rgb('#7a4428'), PR = rgb('#c9c2b0');
  const map = colorTex(`ch-paint-${key}`, 256, 256, (u, v) => { const c = chip(u, v), e = c * (1 - c) * 4, f = 0.9 + 0.2 * tfbm(u, v, 24, 5, 2), sun = 0.94 + 0.12 * tfbm(u, v, 2, 3, 2); return mix3(mix3(B.map((x) => x * f * sun), PR, e * 0.8), mix3(RU, rgb('#4a2a1c'), tfbm(u, v, 16, 9, 2)), sm(0.5, 1, c)); });
  const nrm = normalTex(`ch-paint-n-${chips}`, 256, (u, v) => -0.5 * chip(u, v) + 0.06 * tfbm(u, v, 32, 7, 2), 7);
  return SD('#ffffff', { map: withRep(map, rep), normalMap: withRep(nrm, rep), roughness: 0.5, ...o });
}
/** Mud: wet and dark in the hollows, dry and pale on the lumps. */
function mudMat(rep = [2, 2], o = {}) {
  const H = (u, v) => tfbm(u, v, 5, 41, 4), map = colorTex('ch-mud', 128, 128, (u, v) => mix3(rgb('#4a3220'), rgb('#9a7650'), sm(0.3, 0.72, H(u, v)))), nrm = normalTex('ch-mud-n', 128, H, 6);
  return SD('#ffffff', { map: withRep(map, rep), normalMap: withRep(nrm, rep), roughness: 0.95, side: THREE.DoubleSide, shadowSide: THREE.BackSide, ...o });
}
function rustMat(rep = [2, 3]) { const H = (u, v) => tfbm(u, v, 6, 53, 4), map = colorTex('ch-rust', 128, 128, (u, v) => mix3(rgb('#4e3226'), rgb('#b0683a'), sm(0.3, 0.75, H(u, v)))), nrm = normalTex('ch-rust-n', 128, H, 5); return SD('#ffffff', { map: withRep(map, rep), normalMap: withRep(nrm, rep), roughness: 0.85, metalness: 0.25 }); }
/** Tyre rubber: chevron tread across the crown (v = 0 on a torus), ribs on the wall; dust lies on the lug tops. */
function tyreMat(lugs = 14) {
  const H = (u, v) => { const vv = Math.min(v, 1 - v), su = v < 0.5 ? 1 : -1, t = (((u * 4 + su * vv * 3.2) % 1) + 1) % 1; return vv < 0.2 ? (t < 0.55 ? 1 : 0) * sm(0.2, 0.17, vv) : 0.25 + 0.2 * (Math.abs(vv - 0.3) < 0.012 ? 1 : 0); };
  const map = colorTex('ch-tyre', 256, 256, (u, v) => { const h = H(u, v), d = tfbm(u, v, 8, 61, 3); return mix3(mix3(rgb('#161412'), rgb('#3a352e'), h), rgb('#6e5a40'), 0.35 * d * h + 0.25 * sm(0.55, 0.8, d)); }), nrm = normalTex('ch-tyre-n', 256, H, 5);
  return SD('#ffffff', { map: withRep(map, [lugs / 4, 1]), normalMap: withRep(nrm, [lugs / 4, 1]), normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.92 });
}
const woodN = () => normalTex('ch-wood-n', 256, (u, v) => 0.5 + 0.5 * Math.sin((u * 26 + 3 * tfbm(u, v, 4, 71, 3)) * TAU) * (0.6 + 0.4 * tfbm(u, v, 16, 73, 2)), 3);
const plankM = (color, rep = [1, 1]) => SD(color, { map: withRep(woodTexture(), rep), normalMap: withRep(woodN(), rep), roughness: 0.9 });
/** A fine wire mesh: an alpha mask over a disc or panel. */
const meshTex = () => paintedTexture('ch-wiremesh', 64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#d4d8de'; c.lineWidth = 7; c.strokeRect(0, 0, w, w); c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, w); c.moveTo(0, w / 2); c.lineTo(w, w / 2); c.stroke(); });

// ---------------------------------------------------------------- lamps that bloom, and their beams in the air
/** A small lamp at `pos` on `g`: returns set(v 0..1). Emissive + bloom, with a soft halo. */
function lampOn(g, pos, color, r = 0.045, size = 0.32, geo = null) {
  const m = glow(SD(color, { emissive: color, emissiveIntensity: 0.1, roughness: 0.3 }), 1), o = M(geo || new THREE.SphereGeometry(r, 14, 10), m, false, false); if (!geo) o.position.copy(pos);
  const h = new THREE.Sprite(blendKeepAlpha(new THREE.SpriteMaterial({ map: softSprite(), color, transparent: true, opacity: 0, fog: false }), true)); h.position.copy(pos); h.renderOrder = 8; h.visible = false; g.add(o, noRay(h));
  return (v = 0) => { const k = clamp01(v); m.emissiveIntensity = 0.1 + 7 * k; h.material.opacity = 0.75 * k; h.scale.setScalar(0.08 + size * k); h.visible = k > 0.01; };
}
const beamTex = () => paintedTexture('ch-beam', 32, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0.95)'); q.addColorStop(0.18, 'rgba(255,255,255,0.4)'); q.addColorStop(0.6, 'rgba(255,255,255,0.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }, { repeat: false });
/** Light in the air: three nested soft additive cones from `from` along `dir`. Returns the mesh; mesh.userData.set(k). */
function beam(from, dir, { len = 9, r0 = 0.1, r1 = 1.6, color = '#fff2c8' } = {}) {
  const geo = merge([1, 0.62, 0.32].map((q) => { const c = new THREE.CylinderGeometry(r0 * q, r1 * q, len, 26, 1, true).translate(0, -len / 2, 0).toNonIndexed(); return c; }));
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: beamTex(), color, transparent: true, opacity: 0, side: THREE.DoubleSide, fog: false }), true), m = new THREE.Mesh(geo, mat); m.position.copy(from); m.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); m.renderOrder = 9; m.visible = false;
  m.userData.set = (k) => { mat.opacity = 0.2 * clamp01(k); m.visible = k > 0.01; }; return noRay(m);
}
/** A wheel: tyre, hub, optional whitewall and tread lugs. Axis along z, centred at (x, r, z). */
function wheel(k, { x, z, R, w, tyre, hub, hubR = R * 0.5, white = null, lugs = 0, lugM = null, lugS = 1, cap = null, side = 1 }) {
  const t = Math.min(w / 2, R * 0.32); k.add(tyre, new THREE.TorusGeometry(R - t, t, 10, 24).scale(1, 1, (w / 2) / t).translate(x, R, z)); k.add(hub, drumZ(hubR, hubR, w * 0.7, x, R, z, 18));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; k.add(cap || hub, drumZ(0.022, 0.022, 0.03, x + Math.cos(a) * hubR * 0.55, R + Math.sin(a) * hubR * 0.55, z + side * (w * 0.35 + 0.012), 6)); }
  if (white) k.add(white, new THREE.RingGeometry(hubR * 1.02, R - t * 0.75, 30).rotateY(side > 0 ? 0 : Math.PI).translate(x, R, z + side * (w * 0.5 - 0.012)));
  if (cap) k.add(cap, ball(hubR * 0.62, x, R, z + side * w * 0.36, 1, 1, 0.4));
  for (let i = 0; i < lugs; i++) { const a = (i / lugs) * TAU; k.add(lugM || tyre, box(0.11 * lugS, 0.06 * lugS, w * 0.98).rotateZ(a + (i % 2 ? 0.35 : -0.35)).translate(x + Math.cos(a + Math.PI / 2) * (R - 0.03 * lugS + 0.01), R + Math.sin(a + Math.PI / 2) * (R - 0.03 * lugS + 0.01), z)); }
}

// ================================================================ the helicopter
const tubTex = () => paintedTexture('ch-heli-tub', 1024, 192, (c, w, h) => {
  c.fillStyle = '#f6c21c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf7ea'; c.fillRect(0, 14, w, 24); c.fillStyle = '#c8281e'; c.fillRect(0, 42, w, 6);
  c.fillStyle = '#1d1c22'; c.font = '900 52px Montserrat, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [0, w / 2, w]) c.fillText('CH-ERY', x, 92);
  c.fillStyle = 'rgba(150,100,10,0.55)'; for (let x = 8; x < w; x += 22) { c.beginPath(); c.arc(x, 58, 2.2, 0, TAU); c.fill(); }
  const g = c.createLinearGradient(0, 110, 0, h); g.addColorStop(0, 'rgba(110,70,20,0)'); g.addColorStop(1, 'rgba(110,70,20,0.55)'); c.fillStyle = g; c.fillRect(0, 110, w, h - 110);
}, { repeat: false });
const discTex = (key, tip) => paintedTexture(key, 512, 512, (c, w) => {
  const im = c.createImageData(w, w), d = im.data;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5) / w * 2 - 1, dy = (y + 0.5) / w * 2 - 1, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), i = (y * w + x) * 4;
    const lobe = Math.pow(0.5 + 0.5 * Math.cos(2 * a), 3), fine = 0.5 + 0.5 * Math.cos(14 * a + r * 5), al = sm(0.04, 0.1, r) * (1 - sm(0.975, 1, r)) * (0.2 + 0.5 * lobe + 0.12 * fine) * (0.55 + 0.45 * r), t = sm(0.9, 0.925, r) * tip;
    d[i] = lerp(52, 250, t); d[i + 1] = lerp(54, 200, t); d[i + 2] = lerp(62, 40, t); d[i + 3] = 255 * clamp01(al * (1 + 0.5 * t)); }
  c.putImageData(im, 0, 0);
}, { repeat: false });
const gaugeTex = () => paintedTexture('ch-heli-gauges', 256, 128, (c, w, h) => { c.fillStyle = '#17181c'; c.fillRect(0, 0, w, h); for (const [x, y, r, col] of [[46, 44, 30, '#f4efe0'], [118, 44, 30, '#f4efe0'], [196, 50, 40, '#f4efe0'], [60, 102, 16, '#e8c040'], [120, 102, 16, '#9ad0a0']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#c8281e'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.7 * Math.cos(x), y - r * 0.7 * Math.abs(Math.sin(x))); c.stroke(); c.fillStyle = '#17181c'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }, { repeat: false });

/**
 * The yellow helicopter. Nose toward -z. userData: rotorR, hubY, seat, cap, lampPos (local Vector3s), lamp(on 0..1),
 * step(T, { speed 0..1, angle rad }): two real blades at low speed, a blurred disc at high speed (tail rotor too).
 */
export function helicopter() {
  const g = new THREE.Group(), k = new Kit(), C = V(0, 1.7, -0.7), R = 1.05, HUB = V(0, 3.2, 0.6), ROTOR = 4.6;
  const yel = SD('#f6c21c', { roughness: 0.38, metalness: 0.05 }), red = SD('#d2281e', { roughness: 0.32 }), dk = SD('#2c2e36', { roughness: 0.55, metalness: 0.3 }), st = SD('#b4bcc8', { roughness: 0.3, metalness: 0.35 }), rust = rustMat([2, 4]), seatM = SD('#7c2b24', { roughness: 0.7 }), rub = SD('#1b1b20', { roughness: 0.9 }), ch = chrome();
  // ---- cabin: the painted tub, floor, seat, firewall, console
  const th0 = Math.acos(-0.62 / (R + 0.02)), tubG = new THREE.SphereGeometry(R + 0.02, 40, 10, 0, TAU, th0, Math.PI - th0).translate(C.x, C.y, C.z), tub = M(tubG, SD('#ffffff', { map: tubTex(), roughness: 0.38, emissive: '#ffffff', emissiveMap: tubTex(), emissiveIntensity: 0.3 })); g.add(tub, M(tubG, SD('#d9a514', { roughness: 0.6, side: THREE.BackSide }), false, true));
  const rimR = Math.sqrt((R + 0.02) ** 2 - 0.62 ** 2), cutR = Math.sqrt(R * R - 0.45 * 0.45);
  k.add(ch, new THREE.TorusGeometry(rimR, 0.028, 8, 44).rotateX(Math.PI / 2).translate(0, C.y - 0.62, C.z), ringZ(cutR, 0.03, 0, C.y, C.z + 0.45, 44));
  k.add(rub, cyl(0.6, 0.6, 0.04, 0, 0.83, C.z, 24));
  k.add(yel, drumZ(cutR, cutR, 0.05, 0, C.y, C.z + 0.47, 36));
  k.add(seatM, roundedBox(1.2, 0.07, 0.5, 0.05).translate(0, 0.9, C.z + 0.16), roundedBox(1.2, 0.72, 0.12, 0.05).translate(0, 1.36, C.z + 0.37));
  for (let i = 0; i < 5; i++) k.add(rub, box(0.012, 0.74, 0.02, -0.5 + i * 0.25, 1.36, C.z + 0.305));
  k.add(dk, box(0.26, 0.42, 0.22, 0, 1.02, C.z - 0.62), roundedBox(0.3, 0.07, 0.2, 0.04).translate(0, 1.22, C.z - 0.62), rod([0.3, 0.84, -1.0], [0.3, 1.2, -0.93], 0.018));
  k.add(rub, ball(0.035, 0.3, 1.22, -0.926, 1, 1.5, 1));
  const gauges = M(new THREE.PlaneGeometry(0.34, 0.15), SD('#ffffff', { map: gaugeTex(), roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.12 }), false, false); gauges.position.set(0, 1.22, C.z - 0.515); g.add(gauges);
  const lampPos = V(0.2, 1.33, C.z - 0.62); k.add(ch, cyl(0.06, 0.07, 0.03, lampPos.x, 1.285, lampPos.z, 14), rod([0.14, 1.26, lampPos.z], [0.2, 1.27, lampPos.z], 0.02));
  const fuelLamp = lampOn(g, lampPos, '#ff3018', 0.052, 0.3), navR = lampOn(g, V(-0.93, 1.13, C.z), '#ff2a1c', 0.045, 0.2), navG = lampOn(g, V(0.93, 1.13, C.z), '#2cff5a', 0.045, 0.2), strobe = lampOn(g, V(0, 2.0, 6.86), '#ffffff', 0.04, 0.6);
  k.add(ch, ball(0.09, 0, 0.9, -1.5, 1, 1, 0.8)); const LAND = V(0, 0.9, -1.58), landing = lampOn(g, LAND, '#fff2c8', 0.07, 0.55, new THREE.CircleGeometry(0.07, 16).rotateY(Math.PI).translate(LAND.x, LAND.y, LAND.z + 0.004)), landBeam = beam(LAND, V(0, -0.42, -1), { len: 9, r0: 0.08, r1: 1.7 }); g.add(landBeam);
  // ---- the glass bubble (open at the back, against the firewall) and its sky shine
  { const prof = []; for (let i = 0; i <= 22; i++) { const a = lerp(-Math.PI / 2, Math.asin(0.45 / R), i / 22); prof.push(new THREE.Vector2(Math.max(0.001, R * Math.cos(a)), R * Math.sin(a))); }
    const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 44).rotateX(Math.PI / 2).translate(C.x, C.y, C.z), blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#cfeefa', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.17, side: THREE.DoubleSide, shadowSide: THREE.BackSide }))); gl.renderOrder = 5; g.add(noRay(gl));
    const shine = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, side: THREE.DoubleSide, shadowSide: THREE.BackSide }));
    for (const [p0, pl, t0, tl] of [[1.27, 0.15, 0.24, 0.2], [1.55, 0.05, 0.27, 0.09], [0.62, 0.1, 0.22, 0.12]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(R + 0.006, 14, 10, p0 * Math.PI, pl * Math.PI, t0 * Math.PI, tl * Math.PI).translate(C.x, C.y, C.z), shine); s.renderOrder = 6; g.add(noRay(s)); } }
  // ---- skids, belly frame, engine deck
  for (const s of [-1, 1]) { k.add(dk, tube([[s * 1.05, 0.34, -2.2], [s * 1.05, 0.12, -1.98], [s * 1.05, 0.055, -1.6], [s * 1.05, 0.055, 0.3], [s * 1.05, 0.055, 2.25]], 0.055, 22)); k.add(yel, rod([s * 0.4, 0.66, -1.1], [s * 0.4, 0.66, 1.95], 0.04), rod([s * 0.4, 0.66, 0.2], [s * 0.45, 0.86, 0.2], 0.03), rod([s * 0.4, 0.66, 1.85], [s * 0.45, 0.86, 1.85], 0.03)); k.add(rub, box(0.14, 0.02, 0.5, s * 1.05, 0.11, 0.3)); }
  for (const z of [-1.05, 1.15]) k.add(yel, tube([[-1.05, 0.06, z], [-0.74, 0.48, z], [-0.32, 0.66, z], [0.32, 0.66, z], [0.74, 0.48, z], [1.05, 0.06, z]], 0.045, 22));
  k.add(dk, box(1.0, 0.05, 2.1, 0, 0.87, 0.9));
  // ---- the engine (upright, as on a Bell 47), gearbox, mast, tanks, exhausts
  const EZ = 0.95; k.add(dk, cyl(0.3, 0.34, 0.74, 0, 1.27, EZ, 20), roundedBox(0.34, 0.24, 0.4, 0.05).translate(0, 1.8, HUB.z), cyl(0.2, 0.3, 0.2, 0, 1.68, 0.8, 16));
  for (let i = 0; i < 7; i++) k.add(st, cyl(0.37, 0.37, 0.018, 0, 1.0 + i * 0.09, EZ, 22));
  k.add(red, cyl(0.1, 0.1, 0.22, -0.2, 1.62, 1.3, 14)); k.add(ch, cyl(0.11, 0.11, 0.03, -0.2, 1.74, 1.3, 14));
  for (const s of [-1, 1]) { k.add(rust, tube([[s * 0.2, 1.2, 1.22], [s * 0.3, 1.16, 1.55], [s * 0.33, 1.02, 1.9], [s * 0.33, 0.97, 2.2]], 0.045, 16)); k.add(red, capsule(0.3, 0.55).translate(s * 0.72, 1.25, EZ)); for (const z of [0.68, 1.22]) { k.add(dk, ringZ(0.305, 0.018, s * 0.72, 1.25, z, 26, 6)); k.add(yel, box(0.5, 0.08, 0.06, s * 0.72, 0.93, z)); } k.add(yel, rod([s * 0.45, 0.88, 0.2], [s * 0.1, 1.95, HUB.z - 0.08], 0.028), rod([s * 0.45, 0.88, 1.85], [s * 0.1, 1.95, HUB.z + 0.08], 0.028)); }
  const cap = V(1.1, 1.25, EZ); k.add(ch, drumX(0.06, 0.06, 0.1, 1.05, 1.25, EZ, 14), drumX(0.085, 0.085, 0.03, 1.105, 1.25, EZ, 16)); k.add(yel, drumX(0.04, 0.04, 0.034, 1.108, 1.25, EZ, 10));
  { const lb = M(new THREE.PlaneGeometry(0.34, 0.12).rotateY(Math.PI / 2), SD('#ffffff', { map: paintedTexture('ch-heli-fuel', 256, 90, (c, w, h) => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d1c22'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#1d1c22'; c.font = '900 54px Montserrat, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FUEL', w / 2, h / 2 + 3); }, { repeat: false }), roughness: 0.5 }), false, false); lb.position.set(1.023, 1.25, EZ); g.add(lb); }
  k.add(st, cyl(0.055, 0.055, 1.4, 0, 2.5, HUB.z, 12), cyl(0.17, 0.17, 0.035, 0, 2.55, HUB.z, 18), cyl(0.15, 0.15, 0.03, 0, 2.63, HUB.z, 18), rod([0.13, 1.95, HUB.z], [0.13, 2.55, HUB.z], 0.014), rod([-0.13, 1.95, HUB.z], [-0.13, 2.55, HUB.z], 0.014));
  // ---- the open lattice tail boom, drive shaft, stabiliser, tail guard
  { const T0 = V(0, 1.95, 1.9), T1 = V(0, 1.9, 6.75), n = 7, low = (u, s) => V(s * lerp(0.36, 0.05, u), lerp(0.95, 1.62, u), lerp(1.9, 6.75, u)), top = (u) => T0.clone().lerp(T1, u), R3 = (a, b, r) => rod(a.toArray(), b.toArray(), r, 6);
    k.add(yel, R3(T0, T1, 0.034), R3(low(0, -1), low(1, -1), 0.032), R3(low(0, 1), low(1, 1), 0.032), R3(V(0, 1.98, HUB.z + 0.15), T0, 0.034));
    for (let i = 0; i <= n; i++) { const u = i / n; k.add(yel, R3(top(u), low(u, -1), 0.022), R3(top(u), low(u, 1), 0.022), R3(low(u, -1), low(u, 1), 0.022)); if (i < n) { const v = (i + 1) / n; k.add(yel, R3(top(u), low(v, i % 2 ? 1 : -1), 0.018), R3(low(u, -1), low(v, 1), 0.018), R3(low(u, i % 2 ? -1 : 1), top(v), 0.018)); } }
    k.add(st, rod([0, 2.03, 0.9], [0, 1.97, 6.75], 0.016, 6)); for (let i = 1; i < n; i++) k.add(dk, box(0.05, 0.07, 0.05, 0, lerp(2.0, 1.955, i / n), lerp(1.9, 6.75, i / n)));
    k.add(yel, roundedBox(0.95, 0.012, 0.32, 0.01).rotateX(Math.PI / 2).translate(0, 1.83, 5.9)); k.add(dk, roundedBox(0.16, 0.2, 0.2, 0.04).translate(0, 1.82, 6.78), drumX(0.035, 0.035, 0.2, 0.1, 1.82, 6.78, 10));
    k.add(st, tube([[0, 1.62, 6.3], [0, 1.2, 6.8], [0, 1.02, 7.2], [0, 1.22, 7.5]], 0.026, 16)); k.add(red, ball(0.045, 0, 1.22, 7.5)); }
  g.add(k.build());
  // ---- main rotor: hub, two blades with yellow tips, the Bell stabiliser bar; then the blur disc
  const fade = (c, o = {}) => blendKeepAlpha(SD(c, { transparent: true, ...o })); const bladeM = fade('#2a2c34', { roughness: 0.5 }), tipM = fade('#f6c21c', { roughness: 0.4 }), barM = fade('#aeb6c2', { roughness: 0.3, metalness: 0.35 }); for (const m of [bladeM, tipM, barM]) m.depthWrite = true;
  const rot = new THREE.Group(); rot.position.copy(HUB); g.add(rot); { const q = new Kit();
    for (const s of [-1, 1]) { q.add(bladeM, box(3.9, 0.036, 0.3, s * 2.3, 0, 0).rotateX(s * 0.05), box(0.36, 0.07, 0.16, s * 0.24, 0, 0)); q.add(tipM, box(0.35, 0.038, 0.3, s * 4.425, 0, 0).rotateX(s * 0.05)); q.add(barM, rod([0, -0.22, s * 0.1], [0, -0.22, s * 0.85], 0.02), new THREE.CylinderGeometry(0.05, 0.05, 0.17, 10).rotateX(Math.PI / 2).translate(0, -0.22, s * 0.86), rod([0, -0.22, s * 0.3], [s * 0.2, -0.02, 0], 0.012)); }
    q.add(barM, cyl(0.1, 0.1, 0.18, 0, -0.02, 0, 14), cyl(0.06, 0.03, 0.1, 0, 0.11, 0, 12)); rot.add(q.build()); }
  const discM = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: discTex('ch-rotor-disc', 1), transparent: true, opacity: 0, side: THREE.DoubleSide, shadowSide: THREE.BackSide })), disc = new THREE.Mesh(new THREE.CircleGeometry(ROTOR + 0.02, 64).rotateX(-Math.PI / 2), discM); disc.renderOrder = 7; rot.add(noRay(disc));
  // ---- tail rotor
  const tr = new THREE.Group(); tr.position.set(0.2, 1.82, 6.78); g.add(tr); { const q = new Kit(); for (const s of [-1, 1]) { q.add(bladeM, box(0.02, 0.6, 0.12, 0, s * 0.36, 0).rotateY(s * 0.2)); q.add(tipM, box(0.022, 0.1, 0.12, 0, s * 0.69, 0).rotateY(s * 0.2)); } q.add(barM, drumX(0.05, 0.05, 0.08, 0, 0, 0, 10)); tr.add(q.build()); }
  const tdM = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: discTex('ch-rotor-disc', 1), transparent: true, opacity: 0, side: THREE.DoubleSide, shadowSide: THREE.BackSide })), td = new THREE.Mesh(new THREE.CircleGeometry(0.75, 36).rotateY(Math.PI / 2), tdM); td.renderOrder = 7; tr.add(noRay(td));
  const solid = [rot.children[0], tr.children[0]];
  g.userData = { rotorR: ROTOR, hubY: HUB.y, hub: HUB.clone(), seat: V(0, 0.34, C.z), cap, lampPos, bubble: C.clone(), bubbleR: R, tail: V(0.2, 1.82, 6.78),
    lamp(on = 0) { fuelLamp(on); },
    /** Navigation lights: red (port, -x) and green (starboard, +x) steady, the white tail strobe flashes twice every 1.2 s. on 0..1 dims them all. */
    nav(T, on = 1) { const u = ((T % 1.2) + 1.2) % 1.2, f = u < 0.07 || (u > 0.16 && u < 0.23) ? 1 : 0; navR(on * (0.85 + 0.15 * Math.sin(T * 9))); navG(on * (0.85 + 0.15 * Math.sin(T * 9 + 2))); strobe(on * f); },
    /** The landing light under the nose and its beam in the air, k 0..1. */
    lights(k = 0) { landing(0.12 + 0.88 * clamp01(k)); landBeam.userData.set(k); },
    step(T, { speed = 1, angle = 0 } = {}) { const s = clamp01(speed), a = 1 - sm(0.3, 0.72, s), d = sm(0.22, 0.8, s); rot.rotation.y = angle; tr.rotation.x = angle * 4.3; for (const m of [bladeM, tipM, barM]) m.opacity = a; for (const o of solid) o.visible = a > 0.02; discM.opacity = 0.82 * d; tdM.opacity = 0.7 * d; disc.visible = td.visible = d > 0.01; } };
  g.userData.lamp(0); g.userData.nav(0, 1); g.userData.lights(0); g.userData.step(0, { speed: 0, angle: 0.5 }); return g;
}

// ================================================================ the rotor's wind on the ground
/** Mist, dust, leaves and drops that roll outward under a hovering helicopter. userData.step(T, { at: [x, z], h, power, wet }, world?). */
export function downwash({ n = 150 } = {}) {
  const g = new THREE.Group(), mistM = spriteMat('#ffffff', 0.5), mist = sprites(n, mistM, 6), nl = Math.round(n * 0.35), nd = Math.round(n * 0.6);
  const leaf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.055), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, shadowSide: THREE.BackSide }), nl), col = new THREE.Color(); for (let i = 0; i < nl; i++) leaf.setColorAt(i, col.set(['#4f8f34', '#6aa53c', '#c8b040', '#3f7a2c', '#8a6a34'][i % 5])); leaf.instanceColor.needsUpdate = true; leaf.frustumCulled = false; leaf.castShadow = true;
  const drop = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshBasicMaterial({ color: '#eaf6ff', fog: false }), nd); drop.frustumCulled = false; g.add(mist, noRay(leaf), noRay(drop));
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), e = new THREE.Euler(), dust = new THREE.Color('#cdb58a'), fog = new THREE.Color('#f2f8ff'), Z = V(0, 0, 0), S = V(1, 1, 1);
  g.userData.step = (T, { at = [0, 0], h = 4, power = 1, wet = 0 } = {}, world) => {
    const P = clamp01(power) * clamp01(1.5 - h / 8), R0 = 0.8 + 0.25 * h, cq = world && world.camera ? world.camera.quaternion : q0; g.visible = P > 0.01; if (!g.visible) return;
    mistM.color.copy(dust).lerp(fog, clamp01(wet)); mistM.opacity = lerp(0.4, 0.55, clamp01(wet));
    for (let i = 0; i < n; i++) { const u = (T * (0.55 + 0.5 * hash(i, 1)) + hash(i, 2)) % 1, a = hash(i, 3) * TAU + 0.7 * u, r = R0 + 6.2 * Math.pow(u, 0.75), s = (0.9 + 2.8 * u) * (0.7 + 0.6 * hash(i, 5)); mx.compose(Z.set(at[0] + Math.cos(a) * r, 0.14 + (0.25 + 0.9 * hash(i, 4)) * u * u * 1.6, at[1] + Math.sin(a) * r), cq, S.set(s, s * 0.62, s)); mist.setMatrixAt(i, mx); mist.userData.a.setX(i, P * Math.min(1, u * 7) * Math.pow(1 - u, 0.7) * (0.4 + 0.4 * hash(i, 6))); }
    mist.instanceMatrix.needsUpdate = true; mist.userData.a.needsUpdate = true;
    for (let i = 0; i < nl; i++) { const u = (T * (0.7 + 0.5 * hash(i, 11)) + hash(i, 12)) % 1, a = hash(i, 13) * TAU + 1.2 * u, r = R0 * 0.6 + 6.5 * u, s = P * Math.min(1, u * 8) * (1 - sm(0.8, 1, u)) * (0.8 + 0.8 * hash(i, 15)) * (i < nl * (1 - 0.3 * wet) ? 1 : 0); q.setFromEuler(e.set(T * 9 + i, T * 7 + i * 2, i)); mx.compose(Z.set(at[0] + Math.cos(a) * r, 0.08 + 1.7 * Math.sin(Math.PI * u) * (0.25 + hash(i, 14)), at[1] + Math.sin(a) * r), q, S.set(s, s, s)); leaf.setMatrixAt(i, mx); }
    leaf.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < nd; i++) { const u = (T * 1.3 * (0.7 + 0.6 * hash(i, 21)) + hash(i, 22)) % 1, a = hash(i, 23) * TAU, r = R0 * 0.5 + 5.2 * u, s = clamp01(wet) * P * (1 - u) * (0.6 + 0.9 * hash(i, 25)); mx.compose(Z.set(at[0] + Math.cos(a) * r, Math.max(0.02, 0.05 + (1.2 + 1.6 * hash(i, 24)) * u - 3.2 * u * u), at[1] + Math.sin(a) * r), q0, S.set(s, s * 1.8, s)); drop.setMatrixAt(i, mx); }
    drop.instanceMatrix.needsUpdate = true;
  };
  g.userData.step(0, { power: 0 }); return g;
}

// ================================================================ the pickers' old farm truck
const mudBlob = (r, seed) => { const s = new THREE.Shape(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, q = r * (0.55 + 0.7 * hash(i % 14, seed)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 0.7); } return new THREE.ShapeGeometry(s); };
function crateGeo(k, wood, fruit, x, y, z, ry = 0, seed = 1) {
  const L = [], w = 0.62, h = 0.3, d = 0.44; for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.push(box(0.04, h, 0.04, sx * (w / 2 - 0.02), h / 2, sz * (d / 2 - 0.02)));
  for (let i = 0; i < 3; i++) { const yy = 0.05 + i * 0.1; for (const sz of [-1, 1]) L.push(box(w, 0.075, 0.016, 0, yy, sz * d / 2)); for (const sx of [-1, 1]) L.push(box(0.016, 0.075, d, sx * w / 2, yy, 0)); } L.push(box(w, 0.016, d, 0, 0.012, 0));
  const F = []; for (let i = 0; i < 46; i++) F.push(new THREE.IcosahedronGeometry(0.036 + 0.008 * hash(i, seed), 1).translate((hash(i, seed + 1) - 0.5) * (w - 0.1), 0.27 + 0.05 * hash(i, seed + 2) + 0.05 * (1 - Math.abs(hash(i, seed + 1) - 0.5) * 2), (hash(i, seed + 3) - 0.5) * (d - 0.1)));
  for (const q of L) k.add(wood, q.rotateY(ry).translate(x, y, z)); for (const q of F) k.add(fruit, q.rotateY(ry).translate(x, y, z));
}
/** The pickers' truck. Length along x, cab toward +x; 0.8 m clear under the bed between the axles. userData.rock(a) rolls the body on its springs. */
export function truck() {
  const g = new THREE.Group(), body = new THREE.Group(), inner = new THREE.Group(), k = new Kit(), wk = new Kit(), PY = 0.55;
  const paint = paintMat('blue', '#5b84b1'), paintD = paintMat('blueD', '#44688f', { chips: 0.6 }), cream = SD('#efe6cf', { roughness: 0.6 }), dk = SD('#26272d', { roughness: 0.7, metalness: 0.2 }), tyre = tyreMat(16), ch = chrome(), gl = glassDark(), mud = mudMat([2.5, 2.5]), fruit = SD('#c4142a', { roughness: 0.25, emissive: '#5a0410', emissiveIntensity: 0.3 });
  const wood = plankM('#c9a06a'), woodD = plankM('#9a7448'), ladderM = SD('#e2c48a', { roughness: 0.8 });
  // wheels and axles (planted)
  for (const s of [-1, 1]) { wheel(wk, { x: 1.85, z: s * 0.84, R: 0.5, w: 0.28, tyre, hub: cream, hubR: 0.26, cap: ch, side: s, lugs: 30, lugS: 0.4, lugM: SD('#231f1c', { roughness: 0.95 }) }); wheel(wk, { x: -1.55, z: s * 0.76, R: 0.5, w: 0.44, tyre, hub: cream, hubR: 0.26, cap: ch, side: s, lugs: 30, lugS: 0.4, lugM: SD('#231f1c', { roughness: 0.95 }) }); wk.add(mud, mudBlob(0.2, 3 + s).rotateY(s > 0 ? 0 : Math.PI).translate(1.85, 0.36, s * 0.985), mudBlob(0.22, 7 + s).rotateY(s > 0 ? 0 : Math.PI).translate(-1.55, 0.34, s * 0.985)); }
  wk.add(dk, new THREE.CylinderGeometry(0.06, 0.06, 1.7, 10).rotateX(Math.PI / 2).translate(1.85, 0.5, 0), new THREE.CylinderGeometry(0.07, 0.07, 1.6, 10).rotateX(Math.PI / 2).translate(-1.55, 0.5, 0), ball(0.17, -1.55, 0.5, 0, 1, 1, 1.1)); g.add(wk.build());
  // frame, bed
  for (const s of [-1, 1]) { k.add(dk, box(4.7, 0.12, 0.09, 0.0, 0.87, s * 0.4), tube([[-2.05, 0.82, s * 0.4], [-1.55, 0.62, s * 0.4], [-1.05, 0.82, s * 0.4]], 0.03, 10, 6), tube([[1.4, 0.82, s * 0.4], [1.85, 0.64, s * 0.4], [2.3, 0.82, s * 0.4]], 0.03, 10, 6)); k.add(woodD, box(3.07, 0.1, 0.05, -1.05, 0.985, s * 0.96)); k.add(dk, box(0.03, 0.4, 0.4, -2.17, 0.66, s * 0.76)); k.add(mud, mudBlob(0.16, 20 + s).rotateY(-Math.PI / 2).translate(-2.19, 0.6, s * 0.76)); }
  for (let i = 0; i < 9; i++) k.add(i % 2 ? wood : woodD, box(3.05, 0.07, 0.2, -1.05, 0.975, -0.84 + i * 0.21)); for (const x of [-2.45, -1.75, -1.05, -0.35, 0.35]) { k.add(dk, box(0.08, 0.09, 1.9, x, 0.895, 0)); for (const s of [-1, 1]) k.add(woodD, box(0.075, 0.78, 0.05, x, 1.39, s * 0.93)); }
  for (const s of [-1, 1]) for (const y of [1.2, 1.46, 1.71]) k.add(wood, box(3.0, 0.13, 0.03, -1.05, y, s * 0.895));
  for (const y of [1.14, 1.36, 1.58, 1.8]) k.add(y > 1.5 ? woodD : wood, box(0.035, 0.17, 1.82, 0.45, y, 0)); k.add(woodD, box(0.035, 0.16, 1.82, -2.56, 1.1, 0));
  // the load: cherry crates and the folded ladder
  crateGeo(k, wood, fruit, -2.1, 1.01, -0.56, 0.06, 1); crateGeo(k, wood, fruit, -2.08, 1.01, 0.56, -0.05, 5); crateGeo(k, wood, fruit, -1.3, 1.01, 0.57, 0.1, 9); crateGeo(k, wood, fruit, -2.08, 1.32, 0.52, 0.25, 13); crateGeo(k, wood, fruit, -0.1, 1.01, -0.58, -0.08, 17);
  for (const s of [-1, 1]) k.add(ladderM, box(2.7, 0.07, 0.035, -1.0, 1.06, 0.02 + s * 0.17)); for (let i = 0; i < 9; i++) k.add(ladderM, box(0.035, 0.03, 0.34, -2.2 + i * 0.3, 1.06, 0.02)); k.add(ladderM, rod([-2.3, 1.12, 0.02], [0.3, 1.12, -0.05], 0.022, 6));
  // cab, hood, mudguards
  k.add(paint, roundedBox(1.0, 0.45, 1.72, 0.1).translate(1.14, 1.24, 0), roundedBox(0.75, 0.3, 1.56, 0.16).translate(1.1, 1.78, 0), roundedBox(0.7, 0.32, 1.2, 0.14).translate(2.15, 1.22, 0));
  k.add(paintD, roundedBox(0.9, 0.03, 1.6, 0.02).translate(1.1, 2.09, 0), box(0.62, 0.02, 0.06, 2.15, 1.512, 0)); k.add(paintMat('blue', '#5b84b1', { o: { side: THREE.DoubleSide, shadowSide: THREE.BackSide } }), archZ(0.64, 0.36, 1.85, 0.5, 0.84), archZ(0.64, 0.36, 1.85, 0.5, -0.84));
  for (const s of [-1, 1]) { k.add(gl, box(0.56, 0.34, 0.02, 1.08, 1.8, s * 0.775)); k.add(dk, box(0.012, 0.62, 0.006, 0.62, 1.26, s * 0.863), box(0.012, 0.62, 0.006, 1.62, 1.26, s * 0.863), box(0.9, 0.05, 0.24, 1.12, 0.83, s * 0.92)); k.add(ch, box(0.13, 0.03, 0.03, 0.78, 1.38, s * 0.872), ball(0.125, 2.4, 1.16, s * 0.68, 1.25, 1, 1), box(0.03, 0.22, 0.03, 1.62, 1.86, s * 0.86), box(0.03, 0.16, 0.12, 1.64, 1.98, s * 0.9)); for (let i = 0; i < 11; i++) k.add(mud, mudBlob(0.03 + 0.07 * hash(i, 31 + s) * hash(i, 37), i * 3 + s).rotateY(s > 0 ? 0 : Math.PI).translate(0.66 + 1.0 * hash(i, 33 + s), 0.96 + 0.3 * hash(i, 35 + s) * hash(i, 39), s * 0.868)); }
  k.add(gl, box(0.02, 0.36, 0.58, 1.625, 1.8, 0.31), box(0.02, 0.36, 0.58, 1.625, 1.8, -0.31), box(0.02, 0.26, 0.9, 0.565, 1.82, 0));
  k.add(ch, box(0.04, 0.44, 0.84, 2.64, 1.16, 0), box(0.09, 0.14, 1.95, 2.76, 0.72, 0), box(0.16, 0.06, 0.06, 2.68, 0.76, 0.5), box(0.16, 0.06, 0.06, 2.68, 0.76, -0.5)); for (let i = 0; i < 7; i++) k.add(dk, box(0.05, 0.38, 0.05, 2.645, 1.16, -0.33 + i * 0.11)); k.add(cream, box(0.012, 0.14, 0.46, 2.81, 0.72, 0));
  inner.add(k.build());
  const lens = (z, ok) => { const m = M(new THREE.CircleGeometry(0.105, 18).rotateY(Math.PI / 2), SD('#ffffff', { map: paintedTexture(ok ? 'ch-lens' : 'ch-lens-x', 96, 96, (c, w) => { c.fillStyle = ok ? '#fff6d2' : '#b8b4a4'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(120,110,80,0.5)'; c.lineWidth = 2; for (let x = 8; x < w; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, w); c.stroke(); } if (!ok) { c.strokeStyle = '#1c1a1a'; c.lineWidth = 3; for (const p of [[48, 44, 6, 4], [48, 44, 90, 20], [48, 44, 70, 92], [48, 44, 20, 80], [48, 44, 40, 2], [62, 30, 92, 50]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); } } }, { repeat: false }), emissive: ok ? '#ffe9a8' : '#000000', emissiveIntensity: ok ? 0.55 : 0, roughness: 0.25 }), false, false); m.position.set(2.558, 1.16, z); inner.add(m); }; lens(0.68, true); lens(-0.68, false);
  inner.position.y = -PY; body.position.y = PY; body.add(inner); g.add(body);
  g.userData = { body, clear: { x0: -1.0, x1: 1.35, y: 0.8 }, bedY: 1.01, rock(a = 0) { body.rotation.x = a; } }; return g;
}

// ================================================================ the buyer's long car
const interiorTex = () => paintedTexture('ch-car-inside', 256, 256, (c, w, h) => { c.fillStyle = '#17100e'; c.fillRect(0, 0, w, h); c.fillStyle = '#6e1f26'; c.fillRect(0, 20, 96, 150); c.fillRect(0, 150, 170, 44); c.fillStyle = '#4c141a'; for (let y = 40; y < 150; y += 34) for (let x = 14; x < 96; x += 30) { c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } c.fillStyle = '#3a2c22'; c.fillRect(0, 214, w, 42); c.fillStyle = '#d8c9a0'; c.fillRect(0, 208, w, 6); }, { repeat: false });
/** The buyer's limousine. Length along x (6.5 m), nose toward +x. userData.door(k 0..1) opens the rear door on the +z side; userData.doorAt = where a person steps out. */
export function longCar() {
  const g = new THREE.Group(), k = new Kit(), cream = SD('#f1e6c8', { roughness: 0.22, metalness: 0.1 }), wine = SD('#6e1423', { roughness: 0.2, metalness: 0.15 }), dk = SD('#1c1a1d', { roughness: 0.6 }), tyre = tyreMat(20), white = SD('#f6f2e8', { roughness: 0.6 }), ch = chrome(), gl = glassDark(), cherry = SD('#d0142a', { roughness: 0.15, emissive: '#5a0410', emissiveIntensity: 0.4 }), leaf = SD('#3f8a34', { roughness: 0.5 });
  const FX = 2.15, RX = -2.0, WR = 0.42;
  // body, greenhouse
  { const s = new THREE.Shape(); s.moveTo(3.0, 0.4); s.lineTo(3.03, 0.94); s.quadraticCurveTo(3.02, 1.08, 2.8, 1.1); s.lineTo(1.0, 1.15); s.lineTo(-2.3, 1.12); s.quadraticCurveTo(-3.0, 1.1, -3.12, 0.8); s.quadraticCurveTo(-3.18, 0.5, -3.0, 0.4); s.closePath(); k.add(cream, extr(s, 1.36, 0.07)); }
  { const s = new THREE.Shape(); s.moveTo(0.96, 1.1); s.lineTo(0.63, 1.52); s.quadraticCurveTo(0.56, 1.6, 0.3, 1.6); s.lineTo(-1.9, 1.6); s.quadraticCurveTo(-2.45, 1.58, -2.62, 1.1); s.closePath(); k.add(wine, extr(s, 1.24, 0.06)); }
  // mudguards and running boards
  for (const sd of [-1, 1]) {
    const f = new THREE.Shape(); f.moveTo(FX + 0.68, 0.36); f.quadraticCurveTo(FX + 0.64, 1.0, FX, 1.02); f.quadraticCurveTo(FX - 0.7, 1.0, FX - 1.15, 0.64); f.quadraticCurveTo(FX - 1.45, 0.42, FX - 1.75, 0.36); f.lineTo(FX - 0.52, 0.36); f.absarc(FX, WR, 0.52, Math.PI, 0, true); f.lineTo(FX + 0.52, 0.36); f.closePath(); k.add(wine, extr(f, 0.3, 0.03).translate(0, 0, sd * 0.79));
    const r = new THREE.Shape(); r.moveTo(RX - 0.78, 0.36); r.quadraticCurveTo(RX - 0.74, 0.96, RX - 0.05, 1.0); r.quadraticCurveTo(RX + 0.56, 0.97, RX + 0.66, 0.36); r.lineTo(RX + 0.52, 0.36); r.absarc(RX, WR, 0.52, 0, Math.PI, false); r.lineTo(RX - 0.52, 0.36); r.closePath(); k.add(wine, extr(r, 0.3, 0.03).translate(0, 0, sd * 0.79));
    k.add(dk, box(2.15, 0.05, 0.3, 0.05, 0.345, sd * 0.84)); k.add(ch, box(2.15, 0.02, 0.02, 0.05, 0.375, sd * 0.985), box(5.3, 0.024, 0.012, 0.25, 1.085, sd * 0.757));
    wheel(k, { x: FX, z: sd * 0.78, R: WR, w: 0.24, tyre, hub: ch, hubR: 0.2, white, cap: ch, side: sd }); wheel(k, { x: RX, z: sd * 0.78, R: WR, w: 0.24, tyre, hub: ch, hubR: 0.2, white, cap: ch, side: sd });
    k.add(gl, box(0.74, 0.3, 0.01, 0.02, 1.36, sd * 0.682), box(0.46, 0.27, 0.01, -1.9, 1.35, sd * 0.682)); if (sd < 0) k.add(gl, box(0.9, 0.3, 0.01, -0.95, 1.36, sd * 0.682));
    for (let i = 0; i < 8; i++) k.add(dk, box(0.022, 0.17, 0.008, 1.35 + i * 0.15, 0.86, sd * 0.752)); for (const x of sd < 0 ? [0.5, -0.45, -1.45] : [0.5, -0.45]) k.add(dk, box(0.012, 0.66, 0.006, x, 0.76, sd * 0.752));
    k.add(ch, box(0.14, 0.03, 0.03, 0.3, 1.0, sd * 0.765), ball(0.17, 2.82, 0.98, sd * 0.52, 1.35, 1, 1), rod([2.75, 0.98, sd * 0.52], [2.75, 0.98, sd * 0.3], 0.03)); if (sd < 0) k.add(ch, box(0.14, 0.03, 0.03, -0.62, 1.0, sd * 0.765)); 
  }
  // windscreen, grille, bumpers, the cherry on the hood
  { const n = V(0.42, 0.33, 0).normalize(), a = Math.atan2(n.y, n.x), c = V(0.795, 1.31, 0).addScaledVector(n, 0.058); k.add(gl, new THREE.PlaneGeometry(1.08, 0.44).rotateY(Math.PI / 2).rotateZ(a).translate(c.x, c.y, c.z)); k.add(ch, box(0.02, 0.5, 0.03).rotateZ(a - Math.PI / 2 + Math.PI / 2).translate(c.x + 0.004, c.y, 0)); }
  k.add(ch, box(0.05, 0.6, 0.66, 3.105, 0.72, 0), box(0.08, 0.11, 1.75, 3.25, 0.43, 0), box(0.08, 0.11, 1.75, -3.3, 0.43, 0), rod([3.1, 0.43, 0.45], [3.25, 0.43, 0.45], 0.025), rod([3.1, 0.43, -0.45], [3.25, 0.43, -0.45], 0.025), rod([-3.12, 0.43, 0.45], [-3.3, 0.43, 0.45], 0.025), rod([-3.12, 0.43, -0.45], [-3.3, 0.43, -0.45], 0.025), box(4.0, 0.014, 0.02, 1.0, 1.165, 0).rotateZ(-0.0));
  k.add(dk, box(0.052, 0.52, 0.56, 3.11, 0.72, 0)); for (let i = 0; i < 9; i++) k.add(ch, box(0.06, 0.52, 0.018, 3.112, 0.72, -0.24 + i * 0.06));
  k.add(ch, rod([2.66, 1.1, 0], [2.7, 1.42, 0], 0.016), ball(0.03, 2.7, 1.42, 0)); for (const s of [-1, 1]) { k.add(leaf, tube([[2.7, 1.42, 0], [2.75, 1.4, s * 0.05], [2.79, 1.33, s * 0.085]], 0.008, 8, 5)); k.add(cherry, ball(0.07, 2.79, 1.27, s * 0.09, 1, 0.95, 1, 16)); }
  g.add(k.build());
  const L = []; for (const z of [0.52, -0.52]) { const p = V(3.054, 0.98, z), set = lampOn(g, p, '#fff2c8', 0.14, 0.7, new THREE.CircleGeometry(0.14, 20).rotateY(Math.PI / 2).translate(p.x, p.y, p.z)), b = beam(p, V(1, -0.07, z * 0.06), { len: 10, r0: 0.13, r1: 1.5 }); g.add(b); L.push((kk) => { set(0.1 + 0.9 * kk); b.userData.set(kk); }); const tl = lampOn(g, V(-3.16, 0.82, z * 0.96), '#ff2418', 0.06, 0.4); L.push((kk) => tl(0.12 + 0.88 * kk)); }
  // the dark inside that shows when the door opens, then the door itself (hinged at its rear edge)
  const voidM = new THREE.MeshBasicMaterial({ map: interiorTex() }), v1 = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.68), voidM), v2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.42), new THREE.MeshBasicMaterial({ color: '#17100e' })); v1.position.set(-0.95, 0.77, 0.7515); v2.position.set(-0.95, 1.37, 0.6815); g.add(v1, v2);
  const door = new THREE.Group(), dq = new Kit(); door.position.set(-1.45, 0, 0.752);
  dq.add(cream, box(1.0, 0.7, 0.04, 0.5, 0.77, 0.02)); dq.add(wine, box(1.0, 0.07, 0.036, 0.5, 1.15, -0.05), box(1.0, 0.06, 0.036, 0.5, 1.57, -0.05), box(0.06, 0.44, 0.036, 0.03, 1.36, -0.05), box(0.06, 0.44, 0.036, 0.97, 1.36, -0.05), box(1.0, 0.08, 0.07, 0.5, 1.13, -0.03)); dq.add(gl, box(0.9, 0.38, 0.012, 0.5, 1.36, -0.045)); dq.add(ch, box(0.14, 0.03, 0.03, 0.84, 1.0, 0.055), box(1.0, 0.024, 0.012, 0.5, 1.085, 0.046)); dq.add(SD('#6e1f26', { roughness: 0.7 }), box(0.92, 0.6, 0.01, 0.5, 0.77, -0.004));
  door.add(dq.build()); g.add(door);
  g.userData = { door(kk = 0) { door.rotation.y = -1.22 * clamp01(kk); }, /** Headlamps with their beams in the air, and the tail lamps; k 0..1. */ lights(kk = 0) { for (const f of L) f(clamp01(kk)); }, doorAt: V(-0.75, 0, 1.5), doorNode: door, len: 6.55 }; g.userData.lights(0); return g;
}

// ================================================================ the old tractor and its orchard fan blower
/** Length along x, tractor nose toward +x, the fan blows toward +z. userData.step(T, on, world?), userData.seat (driver card's feet: hips land on the seat). */
export function tractorBlower() {
  const g = new THREE.Group(), body = new THREE.Group(), k = new Kit(), wk = new Kit(), red = paintMat('red', '#c8322a', { chips: 0.63 }), redD = SD('#9a2620', { roughness: 0.6 }), iron = SD('#4a4c52', { roughness: 0.6, metalness: 0.4 }), dk = SD('#232327', { roughness: 0.8 }), tyre = tyreMat(12), lugM = SD('#221f1c', { roughness: 0.95 }), cream = SD('#efe4c4', { roughness: 0.6 }), grn = paintMat('green', '#4f8a5a', { chips: 0.64 }), grnD = SD('#356544', { roughness: 0.6 }), st = SD('#aab2bc', { roughness: 0.35, metalness: 0.35 }), rust = rustMat(), red2 = paintMat('red', '#c8322a', { chips: 0.63, o: { side: THREE.DoubleSide, shadowSide: THREE.BackSide } }), grn2 = paintMat('green', '#4f8a5a', { chips: 0.64, o: { side: THREE.DoubleSide, shadowSide: THREE.BackSide } });
  // ---- tractor: wheels (planted), then the body that shakes
  for (const s of [-1, 1]) { wheel(wk, { x: 0, z: s * 0.64, R: 0.62, w: 0.3, tyre, hub: cream, hubR: 0.3, lugs: 16, lugM, side: s }); wheel(wk, { x: 1.7, z: s * 0.44, R: 0.3, w: 0.16, tyre, hub: cream, hubR: 0.14, side: s }); wheel(wk, { x: -2.35, z: s * 0.66, R: 0.34, w: 0.2, tyre, hub: cream, hubR: 0.16, side: s }); }
  wk.add(iron, new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8).rotateX(Math.PI / 2).translate(0, 0.62, 0), new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8).rotateX(Math.PI / 2).translate(1.7, 0.3, 0), new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8).rotateX(Math.PI / 2).translate(-2.35, 0.34, 0), rod([-0.35, 0.42, 0], [-1.45, 0.5, 0], 0.035), rod([1.7, 0.3, 0], [1.6, 0.62, 0], 0.04)); g.add(wk.build());
  k.add(iron, box(0.95, 0.4, 0.4, 0.3, 0.7, 0), box(0.95, 0.4, 0.34, 1.2, 0.78, 0), box(0.5, 0.3, 0.5, 0, 0.62, 0), cyl(0.09, 0.09, 0.16, 0.9, 0.86, 0.22, 10)); k.add(st, rod([0.8, 0.7, 0.19], [1.6, 0.7, 0.19], 0.025), rod([0.8, 0.86, -0.19], [1.6, 0.86, -0.19], 0.03));
  k.add(red, roundedBox(1.0, 0.2, 0.46, 0.1).translate(1.25, 1.14, 0), box(0.5, 0.06, 0.3, 0.45, 1.0, 0)); for (const s of [-1, 1]) k.add(red2, archZ(0.76, 0.36, 0, 0.62, s * 0.64, Math.PI * 0.62, Math.PI * 0.9), new THREE.RingGeometry(0.5, 0.76, 20, 1, Math.PI * 0.22, Math.PI * 0.9).translate(0, 0.62, s * 0.46));
  k.add(cream, box(0.04, 0.4, 0.4, 1.86, 0.97, 0)); for (let i = 0; i < 6; i++) k.add(redD, box(0.05, 0.38, 0.03, 1.865, 0.97, -0.15 + i * 0.06)); for (const s of [-1, 1]) { k.add(st, ball(0.075, 1.72, 1.2, s * 0.3, 1.2, 1, 1)); k.add(redD, box(0.7, 0.012, 0.004, 1.25, 1.1, s * 0.232), box(0.7, 0.012, 0.004, 1.25, 1.17, s * 0.232)); }
  k.add(rust, cyl(0.034, 0.034, 0.72, 1.2, 1.68, 0.12, 10)); k.add(st, box(0.1, 0.012, 0.08, 1.22, 2.05, 0.12).rotateZ(0.0)); k.add(dk, cyl(0.05, 0.05, 0.36, 0.85, 1.5, -0.12, 10), cyl(0.07, 0.07, 0.1, 0.85, 1.7, -0.12, 12));
  { const a = V(0.78, 1.18, 0), b = V(0.42, 1.48, 0), d = b.clone().sub(a).normalize(); k.add(iron, rod(a.toArray(), b.toArray(), 0.02)); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d); k.add(dk, new THREE.TorusGeometry(0.19, 0.022, 8, 22).applyQuaternion(q).translate(b.x, b.y, b.z)); for (let i = 0; i < 3; i++) k.add(iron, box(0.36, 0.02, 0.02).rotateZ((i / 3) * Math.PI).applyQuaternion(q).translate(b.x, b.y, b.z)); }
  k.add(cream, new THREE.SphereGeometry(0.24, 16, 8, 0, TAU, Math.PI * 0.55, Math.PI * 0.45).scale(1, 0.5, 1.05).translate(-0.12, 1.2, 0), box(0.04, 0.3, 0.36, -0.36, 1.2, 0).rotateZ(0.0)); k.add(iron, tube([[0.15, 0.9, 0], [0.0, 1.0, 0], [-0.12, 1.07, 0]], 0.022, 8, 6));
  body.add(k.build()); g.add(body);
  // ---- blower trailer: frame, engine, belt guard, tower, the caged fan
  const b = new Kit(), FC = V(-2.6, 1.85, 0), FR = 0.82;
  b.add(iron, box(2.0, 0.1, 0.9, -2.3, 0.56, 0), rod([-1.3, 0.56, 0.3], [-1.45, 0.5, 0], 0.03), rod([-1.3, 0.56, -0.3], [-1.45, 0.5, 0], 0.03), cyl(0.03, 0.03, 0.5, -1.55, 0.3, 0, 8), box(0.14, 0.02, 0.14, -1.55, 0.05, 0));
  b.add(grn, roundedBox(0.66, 0.36, 0.7, 0.06).translate(-1.8, 0.87, 0)); b.add(grnD, box(0.5, 0.012, 0.6, -1.8, 1.11, 0)); for (let i = 0; i < 6; i++) b.add(dk, box(0.4, 0.02, 0.008, -1.8, 0.76 + i * 0.045, 0.352)); b.add(rust, cyl(0.03, 0.03, 0.4, -1.6, 1.3, -0.2, 8)); b.add(dk, box(0.12, 1.0, 0.1, -2.2, 1.35, -0.36).rotateZ(0.0), drumZ(0.14, 0.14, 0.11, -2.05, 0.92, -0.36, 14));
  for (const [x, z] of [[-3.15, 0.34], [-3.15, -0.34], [-2.05, 0.34], [-2.05, -0.34]]) b.add(grnD, rod([x, 0.6, z], [x < -2.6 ? -3.0 : -2.2, FC.y - 0.72, z * 0.9], 0.035, 6)); b.add(grnD, box(1.0, 0.06, 0.7, FC.x, FC.y - FR - 0.06, 0), rod([-3.15, 0.6, 0.34], [-2.2, FC.y - 0.72, 0.3], 0.02, 6), rod([-2.05, 0.6, -0.34], [-3.0, FC.y - 0.72, -0.3], 0.02, 6));
  b.add(grn2, new THREE.CylinderGeometry(FR, FR, 0.5, 30, 1, true).rotateX(Math.PI / 2).translate(FC.x, FC.y, 0), new THREE.CylinderGeometry(FR, FR + 0.14, 0.24, 30, 1, true).rotateX(Math.PI / 2).translate(FC.x, FC.y, 0.37));
  b.add(cream, ringZ(FR, 0.035, FC.x, FC.y, -0.25, 34), ringZ(FR + 0.14, 0.035, FC.x, FC.y, 0.49, 34));
  for (const z of [-0.27, 0.3]) { for (const r of [0.22, 0.44, 0.64]) b.add(st, ringZ(r, 0.012, FC.x, FC.y, z, 28, 5)); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; b.add(st, rod([FC.x, FC.y, z], [FC.x + Math.cos(a) * FR, FC.y + Math.sin(a) * FR, z], 0.012, 5)); } }
  g.add(b.build());
  { const wm = SD('#ffffff', { map: withRep(meshTex(), [22, 22]), alphaTest: 0.5, side: THREE.DoubleSide, shadowSide: THREE.BackSide, metalness: 0.4, roughness: 0.4 }); for (const [z, r] of [[-0.262, FR - 0.01], [0.292, FR - 0.01]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36).translate(FC.x, FC.y, z), wm); g.add(noRay(m)); } }
  const fan = new THREE.Group(), f = new Kit(); fan.position.copy(FC); for (let i = 0; i < 6; i++) f.add(SD('#f2c230', { roughness: 0.5, side: THREE.DoubleSide, shadowSide: THREE.BackSide }), box(0.56, 0.24, 0.018, 0.42, 0, 0).rotateX(0.5).rotateZ((i / 6) * TAU)); f.add(iron, drumZ(0.14, 0.14, 0.16, 0, 0, 0, 14), ball(0.1, 0, 0, 0.1, 1, 1, 0.6)); fan.add(f.build()); g.add(fan);
  const smokeM = spriteMat('#4a4b54', 0.75), smoke = sprites(9, smokeM, 6), mx = new THREE.Matrix4(), q0 = new THREE.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1), top = V(1.2, 2.06, 0.12); g.add(smoke);
  g.userData = { seat: V(-0.12, 0.5, 0), fanAt: FC.clone(), stack: top.clone(), fan,
    step(T, on = 1, world) { const o = clamp01(on), cq = world && world.camera ? world.camera.quaternion.clone().premultiply(g.getWorldQuaternion(q0).invert()) : q0.identity(); fan.rotation.z = -T * 17 * o; body.position.y = 0.006 * o * Math.sin(T * 53); body.rotation.x = 0.004 * o * Math.sin(T * 41);
      for (let i = 0; i < 9; i++) { const u = (T * 1.7 + i / 9) % 1, s = 0.12 + 0.55 * u; mx.compose(P.set(top.x - 0.55 * u * u - 0.05 * Math.sin(i * 2.1), top.y + 0.95 * u, top.z + 0.12 * Math.sin(i * 1.7) * u), cq, S.set(s, s, s)); smoke.setMatrixAt(i, mx); smoke.userData.a.setX(i, o * Math.min(1, u * 6) * (1 - u) * 0.9); } smoke.instanceMatrix.needsUpdate = true; smoke.userData.a.needsUpdate = true; smoke.visible = o > 0.01; } };
  g.userData.step(0, 0); return g;
}
