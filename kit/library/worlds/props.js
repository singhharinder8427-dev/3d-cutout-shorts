// Props and sets for "Five Worlds": a sunny road trip, a snowy hut at dusk, a sandstone canyon, a beach at sunset and a neon
// night street. Everything is three.js primitives and code-painted textures; every moving part is a function of time.
// Units are metres. Cards face the lens; sets are built around the origin with the camera looking toward -z unless noted.
import * as THREE from 'three';
import { addDaylight } from '../../sets.js';
import { blendKeepAlpha, glow } from '../../core.js';
import { LIT } from '../../light.js';
import { makeClouds, makeSky } from '../../sky.js';
import { merge, place, roundedBox, tint } from '../../geom.js';
import { paintedTexture, rng, sandTexture, valueNoise, woodTexture } from '../../textures.js';
import { puffCloud, strut } from '../../fx.js';

LIT.grades.dusk = { ev: 0.05, contrast: 1.18, sat: 1.12, bloomThr: 0.72, bloomK: 0.6, mul: [1.02, 0.99, 1.0], add: [0.004, 0, 0.006] };
LIT.grades.sunset = { ev: -0.05, contrast: 1.2, sat: 1.15, bloomThr: 0.65, bloomK: 0.75, mul: [1.03, 0.98, 0.98], add: [0.004, 0, 0.004] };

const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const sh = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
const M = (geo, mat, cast = true, recv = true) => sh(new THREE.Mesh(geo, mat), cast, recv);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const wrap = (p, cen, Lm) => cen + ((((p - cen + Lm / 2) % Lm) + Lm) % Lm) - Lm / 2;
const vcolor = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };

// ================================================================ textures
function lightness(key, w, h, f, opts) {
  return paintedTexture(key, w, h, (ctx) => {
    const img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = Math.round(clamp01(f(x / w, y / h, x, y)) * 255), i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = l; d[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }, opts);
}
const softTex = () => paintedTexture('soft-w', 128, 128, (ctx, w) => {
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.clearRect(0, 0, w, w); ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
}, { repeat: false, srgb: false });
const dotTex = () => paintedTexture('dot-w', 64, 64, (ctx, w) => {
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.clearRect(0, 0, w, w); ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
}, { repeat: false, srgb: false });
const grassTex = () => { const a = valueNoise(8, 61), b = valueNoise(32, 62), c = valueNoise(64, 63); return lightness('grass-w', 512, 512, (u, v) => 0.62 + 0.22 * a(u * 8, v * 8) + 0.14 * b(u * 32, v * 32) + 0.1 * c(u * 64, v * 64) * (hash2(Math.floor(u * 512 / 3), Math.floor(v * 512 / 3)) > 0.5 ? 1 : 0.4) - 0.18); };
const snowTex = () => { const a = valueNoise(8, 71), b = valueNoise(32, 72); return lightness('snow-w', 512, 512, (u, v, x, y) => 0.86 + 0.1 * a(u * 8, v * 8) + 0.05 * b(u * 32, v * 32) + (hash2(x, y) > 0.992 ? 0.2 : 0)); };
const logTex = () => { const n = valueNoise(32, 81); return lightness('log-w', 256, 256, (u, v) => { const row = (v * 8) % 1; return (0.55 + 0.45 * Math.pow(Math.sin(row * Math.PI), 0.5)) * (0.85 + 0.15 * n(u * 8, v * 32)); }); };
const asphaltTex = () => paintedTexture('asphalt-w', 1024, 512, (ctx, w, h) => {
  ctx.fillStyle = '#3b3e46'; ctx.fillRect(0, 0, w, h);
  const r = rng(5); for (let i = 0; i < 5000; i++) { ctx.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.06)`; ctx.fillRect(r() * w, r() * h, 2, 2); }
  ctx.fillStyle = '#f0c52a'; for (let i = 0; i < 4; i++) ctx.fillRect(i * w / 4 + 40, h * 0.5 - 6, w / 8, 12);
  ctx.fillStyle = '#eef1f4'; ctx.fillRect(0, h * 0.06, w, 10); ctx.fillRect(0, h * 0.94 - 10, w, 10);
});
function facadeTex(seed, glowMap) {
  return paintedTexture(`facade-${seed}-${glowMap ? 'g' : 'c'}`, 256, 256, (ctx, w, h) => {
    const R = rng(seed); ctx.fillStyle = glowMap ? '#000' : '#1d1b2b'; ctx.fillRect(0, 0, w, h);
    const palette = ['#ffcf7a', '#ffb25a', '#7ae6ff', '#ff7ad6', '#ffe9b0'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
      const lit = R() > 0.62, c = palette[Math.floor(R() * palette.length)];
      ctx.fillStyle = glowMap ? (lit ? c : '#000') : (lit ? '#2a2a3a' : '#121220'); ctx.fillRect(x * 42 + 8, y * 32 + 6, 28, 20);
    }
  });
}
function signTex(text, color, bg = '#12081c') {
  return paintedTexture(`sign-${text}-${color}`, 256, 512, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 96px Montserrat, sans-serif';
    const chars = [...text]; const lh = (h - 80) / chars.length; chars.forEach((c, i) => ctx.fillText(c, w / 2, 40 + lh * (i + 0.5)));
  }, { repeat: false });
}
function frondTex() {
  return paintedTexture('frond-w', 128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.lineCap = 'round'; ctx.strokeStyle = '#6a8f2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w / 2, h); ctx.lineTo(w / 2, 6); ctx.stroke();
    for (let i = 0; i < 38; i++) {
      const t = i / 37, y = h * (0.97 - t * 0.93), len = w * 0.5 * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.1 + 0.08) * Math.PI) ** 0.7);
      for (const s of [-1, 1]) { const g = ctx.createLinearGradient(w / 2, y, w / 2 + s * len, y + len * 0.7); g.addColorStop(0, '#2f7d2a'); g.addColorStop(1, '#8fcf45'); ctx.strokeStyle = g; ctx.lineWidth = 7 * (1 - t * 0.55) + 2; ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.quadraticCurveTo(w / 2 + s * len * 0.6, y - len * 0.18, w / 2 + s * len, y + len * 0.34); ctx.stroke(); }
    }
  }, { repeat: false });
}
function waterNormalTex() {
  return paintedTexture('water-n-w', 256, 256, (ctx, w, h) => {
    const n1 = valueNoise(8, 51), n2 = valueNoise(16, 52), n3 = valueNoise(32, 53);
    const H = (x, y) => { x = (x + w) % w; y = (y + h) % h; return 0.55 * n1(x / w * 8, y / h * 8) + 0.3 * n2(x / w * 16, y / h * 16) + 0.15 * n3(x / w * 32, y / h * 32); };
    const img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let nx = -(H(x + 1, y) - H(x - 1, y)) * 9, ny = -(H(x, y + 1) - H(x, y - 1)) * 9, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }, { srgb: false });
}
const foamTex = () => paintedTexture('foam-w', 512, 64, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.85)'); g.addColorStop(0.8, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * (0.25 + 0.2 * Math.sin(x * 0.07) + 0.12 * Math.sin(x * 0.19))); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
}, { srgb: false });

// ================================================================ generic pieces
/** Billboarded particles in a camera-following box that stays fixed in the world: snow, dust, glitter, sparks. */
export function particles({ n = 400, box = [20, 12, 20], vel = [0, -1, 0], size = 0.08, color = '#ffffff', opacity = 0.9, additive = false, seed = 1, ahead = 0.4, sway = 0.3, twinkle = 0, tex } = {}) {
  const R = rng(seed), mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color, map: tex || dotTex(), transparent: true, opacity, side: THREE.DoubleSide, fog: false }), additive);
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); mesh.name = 'particles'; mesh.frustumCulled = false; mesh.renderOrder = 6;
  const P = Array.from({ length: n }, () => ({ x: R() * 500, y: R() * 500, z: R() * 500, k: 0.7 + R() * 0.6, s: 0.5 + R(), ph: R() * 6 }));
  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), sc = new THREE.Vector3(), fwd = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion();
  mesh.userData.update = (t, world) => {
    const cam = world.camera; cam.getWorldDirection(fwd); c.copy(cam.position).addScaledVector(fwd, box[2] * ahead); q.copy(cam.quaternion);
    for (let i = 0; i < n; i++) {
      const p = P[i];
      pos.set(wrap(p.x + vel[0] * t * p.k + sway * Math.sin(t * 0.9 + p.ph), c.x, box[0]), wrap(p.y + vel[1] * t * p.k, c.y, box[1]), wrap(p.z + vel[2] * t * p.k + sway * Math.cos(t * 0.7 + p.ph), c.z, box[2]));
      const tw = twinkle ? 1 - twinkle + twinkle * (0.5 + 0.5 * Math.sin(t * 4 + p.ph * 3)) : 1;
      sc.setScalar(size * p.s * tw); m.compose(pos, q, sc); mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}
/** A hand lantern: grip at the origin, body hanging below; warm light; flickers. */
export function makeLantern({ light = 16 } = {}) {
  const g = new THREE.Group(), amber = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb04a').multiplyScalar(2.2), fog: false }), 1), metal = L('#1d1a17');
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.2, 10), amber); glass.position.y = -0.2;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.09, 10), metal); cap.position.y = -0.055;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.035, 10), metal); base.position.y = -0.315;
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 5, 14, Math.PI), metal); bail.position.y = -0.01;
  g.add(glass, cap, base, bail);
  const pl = new THREE.PointLight('#ff9d4d', 0, 16, 2); pl.position.y = -0.2; g.add(pl);
  g.userData.update = (t) => { pl.intensity = light * (1 + 0.07 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 23.1)); };
  return g;
}
function bentPlane(w, h, bend, seg = 6) {
  const g = new THREE.PlaneGeometry(w, h, 1, seg).translate(0, h / 2, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = y / h; p.setZ(i, p.getZ(i) + bend * u * u * h); p.setY(i, y * (1 - bend * 0.35 * u)); }
  g.computeVertexNormals(); return g;
}
const hill = (x, z, rx, h, color) => { const g = new THREE.SphereGeometry(1, 28, 10, 0, TAU, 0, Math.PI / 2).scale(rx, h, rx * 0.6); const m = M(g, L(color), false, false); m.position.set(x, -0.5, z); return m; };
const poolOf = (color, w, d, y = 0.06, op = 0.5) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color, map: softTex(), transparent: true, opacity: op, fog: false, side: THREE.DoubleSide }), true)); m.position.y = y; m.renderOrder = 2; return m; };

// ================================================================ the car
/**
 * A convertible (or, with `roof`, a taxi) about 4.5 m long, nose toward +x, standing on y = 0. Wheels spin and the body
 * bobs with `userData.update(t)`; set `userData.speed` (m/s) first. Seat cards at y ≈ 0.3 with contact off.
 */
export function makeCar({ color = '#e8312a', trim = '#f7f1e4', roof = false, taxi = false } = {}) {
  const g = new THREE.Group(); g.name = 'car';
  const body = new THREE.Group(); g.add(body);
  const paint = SD(color, { roughness: 0.32, metalness: 0.2 }), cream = SD(trim, { roughness: 0.6 }), chrome = SD('#dfe7ee', { roughness: 0.15, metalness: 0.9 }), dark = L('#15161a');
  body.add(M(roundedBox(4.5, 0.62, 1.86, 0.16).translate(0, 0.64, 0), paint));
  body.add(M(roundedBox(1.55, 0.22, 1.7, 0.1).translate(1.4, 0.99, 0), paint));
  body.add(M(roundedBox(1.15, 0.24, 1.7, 0.1).translate(-1.55, 0.99, 0), paint));
  if (!taxi) body.add(M(new THREE.BoxGeometry(2.6, 0.012, 0.3).translate(0.2, 1.115, 0), SD('#ffffff', { roughness: 0.4 }), false, false).translateX(1.15));
  body.add(M(new THREE.BoxGeometry(1.1, 0.46, 1.55).translate(-0.05, 0.84, 0), cream, false, true));
  for (const [x, back] of [[0.15, 0], [-0.95, 0]]) { body.add(M(roundedBox(0.5, 0.2, 1.45, 0.06).translate(x, 1.0, 0), cream, false, true)); body.add(M(roundedBox(0.12, 0.62, 1.45, 0.05).translate(x - 0.3, 1.24, 0).rotateZ(0.12), cream, false, true)); }
  body.add(M(new THREE.BoxGeometry(0.3, 0.26, 1.7).translate(0.85, 1.1, 0), dark));
  const wheelMat = L('#1c1d22'), rimMat = SD('#cfd6dd', { roughness: 0.25, metalness: 0.8 }), wheels = [];
  for (const x of [1.42, -1.42]) for (const z of [0.86, -0.86]) {
    const w = new THREE.Group(), tire = M(new THREE.CylinderGeometry(0.39, 0.39, 0.26, 22).rotateX(Math.PI / 2), wheelMat), rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 18).rotateX(Math.PI / 2), rimMat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.3), L('#2a2d33')), bar2 = bar.clone(); bar2.rotation.z = Math.PI / 2; w.add(tire, rim, bar, bar2); w.position.set(x, 0.39, z); g.add(w); wheels.push(w);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.47, 24), L('#0b0b0e')); arch.position.set(x, 0.42, z > 0 ? 0.935 : -0.935); if (z < 0) arch.rotation.y = Math.PI; g.add(arch);
  }
  for (const z of [-0.62, 0.62]) { body.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2b8').multiplyScalar(1.8) }), 0.7)).translateX(2.24).translateY(0.8).translateZ(z)); body.add(M(new THREE.BoxGeometry(0.06, 0.16, 0.3).translate(-2.26, 0.82, z * 1.0), glow(new THREE.MeshBasicMaterial({ color: '#ff2a2a' }), 0.5), false, false)); }
  body.add(M(new THREE.BoxGeometry(0.16, 0.14, 1.95).translate(2.3, 0.44, 0), chrome), M(new THREE.BoxGeometry(0.16, 0.14, 1.95).translate(-2.3, 0.44, 0), chrome));
  const sw = M(new THREE.TorusGeometry(0.17, 0.02, 6, 18).rotateY(Math.PI / 2).rotateZ(0.5), L('#222'), false, false); sw.position.set(0.62, 1.28, 0.38); body.add(sw);
  for (const z of [-0.84, 0.84]) { body.add(M(strut(V(0.74, 1.07, z), V(0.64, 1.34, z), 0.025, 6), chrome, false, false)); }
  body.add(M(strut(V(0.64, 1.34, -0.84), V(0.64, 1.34, 0.84), 0.025, 6), chrome, false, false));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.66), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.07, side: THREE.DoubleSide, fog: false }))); glass.rotation.set(0, Math.PI / 2, 0); glass.rotateX(0); glass.position.set(0.69, 1.2, 0); glass.rotation.order = 'YXZ'; glass.rotation.z = -0.4; glass.renderOrder = 3; body.add(glass);
  body.add(M(roundedBox(0.2, 0.26, 0.08, 0.02).translate(0.7, 1.22, 0.99), paint, false, false), M(new THREE.BoxGeometry(0.1, 0.1, 0.5).translate(-2.3, 0.7, 0), L('#f7f4e8'), false, false));
  if (roof || taxi) {
    for (const [x, z] of [[0.45, 0.82], [0.45, -0.82], [-1.4, 0.82], [-1.4, -0.82]]) body.add(M(strut(V(x, 1.05, z), V(x - (x > 0 ? 0.35 : 0), 1.8, z), 0.045, 6), paint, false, false));
    body.add(M(roundedBox(2.1, 0.1, 1.9, 0.05).translate(-0.55, 1.84, 0), paint));
    if (taxi) body.add(M(new THREE.BoxGeometry(0.7, 0.24, 0.34).translate(-0.55, 2.02, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3a8').multiplyScalar(1.7) }), 0.8), false, false));
  }
  g.userData.speed = 0; g.userData.wheels = wheels;
  g.userData.update = (t) => { const sp = g.userData.speed; body.position.y = 0.012 * Math.sin(t * 11) + 0.006 * Math.sin(t * 17); body.rotation.z = 0.004 * Math.sin(t * 7); for (const w of wheels) w.rotation.z = -sp * t / 0.39; };
  return g;
}

// ================================================================ trees
function roundTreeGeo(seed) {
  const R = rng(seed), parts = [], H = 3.4 + R() * 1.6, brown = new THREE.Color('#6b4a30');
  const trunk = vcolor(new THREE.CylinderGeometry(0.2, 0.3, H, 7).translate(0, H / 2, 0), (c) => c.copy(brown));
  parts.push(trunk);
  const cols = ['#2f9e3f', '#3fb14a', '#58c04e'];
  for (let k = 0; k < 4; k++) { const r = 1.6 + R() * 0.9; const g = new THREE.IcosahedronGeometry(1, 1); place(g, [(R() - 0.5) * 1.6, H + 0.6 + R() * 1.2, (R() - 0.5) * 1.6], [0, R() * 3, 0], [r, r * 0.85, r]); vcolor(g, (c, x, y) => c.set(cols[k % 3]).multiplyScalar(0.8 + 0.25 * clamp01((y - H) / 3) + 0.12 * R())); parts.push(g); }
  return merge(parts);
}
function pineGeo(seed, snow) {
  const R = rng(seed), parts = [], H = 7 + R() * 4;
  parts.push(vcolor(new THREE.CylinderGeometry(0.18, 0.26, H * 0.3, 6).translate(0, H * 0.15, 0), (c) => c.set('#4a3426')));
  for (let k = 0; k < 5; k++) {
    const u = k / 4, r = (2.0 - 1.4 * u) * (H / 9), h = H * 0.3, y = H * (0.2 + 0.17 * k);
    parts.push(vcolor(new THREE.ConeGeometry(r, h, 8).translate(0, y + h / 2, 0), (c, x, yy) => c.set(snow ? '#2c5a46' : '#1f6b3a').multiplyScalar(0.75 + 0.3 * (yy - y) / h)));
    if (snow) parts.push(vcolor(new THREE.ConeGeometry(r * 0.86, h * 0.62, 8).translate(0, y + h * 0.66, 0), (c) => c.set('#f4f8ff')));
  }
  return merge(parts);
}
/** Instanced forest from a geometry factory. `list` = [{ x, z, s }]; returns the mesh and a per-frame update when `onUpdate` is given. */
function forest(geo, list, { groundY = () => 0, mat } = {}) {
  const mesh = new THREE.InstancedMesh(geo, mat || L('#ffffff', { vertexColors: true, flatShading: true }), list.length); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((t, i) => { e.set(0, hash2(t.x, t.z) * TAU, 0); q.setFromEuler(e); m.compose(V(t.x, groundY(t.x, t.z), t.z), q, V(t.s ?? 1, t.s ?? 1, t.s ?? 1)); mesh.setMatrixAt(i, m); });
  return mesh;
}

// ================================================================ 1 · the sunny road
/** A bright country road. The car stays at the origin; the road, verges and trees scroll past at `speed` m/s. */
export function buildDrive(world, { speed = 20 } = {}) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#1f6bff', horizon: '#a8d8ff' }));
  s.fog = new THREE.FogExp2('#bfe0ff', 0.0042);
  const { sun } = addDaylight(s, { dir: [-0.4, 0.8, 0.5] }); world.sun = sun; world.grade = 'exterior';
  const R = rng(4), cl = [];
  for (let i = 0; i < 12; i++) cl.push({ pos: [(R() - 0.5) * 500, 55 + R() * 55, -200 - R() * 200], size: 8 + R() * 8, seed: i + 3 });
  s.add(makeClouds(cl));
  for (const [x, z, rx, h, c] of [[-120, -230, 110, 40, '#6fb85a'], [60, -260, 140, 55, '#5aa86a'], [220, -240, 120, 35, '#7ac05a'], [-260, -250, 130, 48, '#4f9d6a'], [0, -300, 180, 70, '#63ad8c']]) s.add(hill(x, z, rx, h, c));
  const gt = grassTex().clone(); gt.needsUpdate = true; gt.repeat.set(60, 60);
  const grass = M(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), L('#6cc04a', { map: gt }), false, true); grass.position.y = -0.02; s.add(grass);
  const rt = asphaltTex().clone(); rt.needsUpdate = true; rt.repeat.set(30, 1);
  const road = M(new THREE.PlaneGeometry(480, 8).rotateX(-Math.PI / 2), SD('#ffffff', { map: rt, roughness: 0.8 }), false, true); road.position.y = 0.01; s.add(road);
  // verge flowers (instanced dots) and scrolling trees/posts
  const LEN = 160, N = 36, treeList = [], rr = rng(9);
  for (let i = 0; i < N; i++) treeList.push({ x: -LEN / 2 + (i / N) * LEN + rr() * 3, z: i % 2 ? 16 + rr() * 22 : -(7 + rr() * 22), s: 0.8 + rr() * 0.8 });
  const trees = new THREE.Group(), tv = [0, 1, 2].map((k) => forest(roundTreeGeo(5 + k * 3), treeList.filter((_, i) => i % 3 === k)));
  tv.forEach((t) => trees.add(t)); s.add(trees);
  const fence = forest(vcolor(new THREE.BoxGeometry(0.12, 1.1, 0.12).translate(0, 0.55, 0), (c) => c.set('#f2efe6')), Array.from({ length: 54 }, (_, i) => ({ x: -LEN / 2 + i * (LEN / 54), z: -5.4, s: 1 })), { mat: L('#ffffff', { vertexColors: true }) });
  s.add(fence);
  const posts = []; for (let i = 0; i < 6; i++) posts.push({ x: -LEN / 2 + i * (LEN / 6) + 6, z: -5.2, s: 1 });
  const poleGeo = merge([vcolor(new THREE.CylinderGeometry(0.1, 0.13, 8, 6).translate(0, 4, 0), (c) => c.set('#7a5a3a')), vcolor(new THREE.BoxGeometry(0.15, 0.15, 2).translate(0, 7.5, 0), (c) => c.set('#7a5a3a'))]);
  const poles = forest(poleGeo, posts, { mat: L('#ffffff', { vertexColors: true }) }); poles.castShadow = true; s.add(poles);
  const speedLines = particles({ n: 50, box: [30, 2, 10], vel: [-speed * 1.6, 0, 0], size: 1.2, color: '#ffffff', opacity: 0.14, additive: false, seed: 5, ahead: 0.5, sway: 0 });
  speedLines.geometry = new THREE.PlaneGeometry(1, 0.025); s.add(speedLines);
  const dust = particles({ n: 60, box: [20, 3, 8], vel: [-speed * 0.9, 0.3, 0], size: 0.09, color: '#e8d9b0', opacity: 0.4, seed: 8, ahead: 0.3, sway: 0.2 });
  s.add(dust);
  const car = makeCar(); car.userData.speed = speed; s.add(car);
  const pos = new THREE.Vector3(), m = new THREE.Matrix4();
  const scroll = (mesh, list) => (t) => {
    list.forEach((it, i) => { mesh.getMatrixAt(i, m); const q = new THREE.Quaternion(), sc = new THREE.Vector3(); m.decompose(pos, q, sc); pos.x = wrap(it.x - speed * t, 0, LEN); m.compose(pos, q, sc); mesh.setMatrixAt(i, m); }); mesh.instanceMatrix.needsUpdate = true;
  };
  const ups = [...tv.map((t, k) => scroll(t, treeList.filter((_, i) => i % 3 === k))), scroll(fence, Array.from({ length: 54 }, (_, i) => ({ x: -LEN / 2 + i * (LEN / 54) }))), scroll(poles, posts)];
  world.onUpdate((t) => { ups.forEach((f) => f(t)); rt.offset.x = (speed * t) / (480 / 30); gt.offset.x = (speed * t) / 10; });
  return { sun, car, speed };
}

// ================================================================ 2 · the snowy hut at dusk
export function buildSnow(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#3b2f95', horizon: '#ff9fb2' }));
  s.fog = new THREE.FogExp2('#d9a6c6', 0.0065);
  const { sun } = addDaylight(s, { dir: [0.75, 0.28, 0.45], sun: 1.5, hemi: 1.0, color: '#ffa86a', sky: '#9aa8f0', ground: '#aab4e8' }); world.sun = sun; world.grade = 'dusk';
  const nz = valueNoise(16, 91), gy = (x, z) => 0.7 * (nz(x / 14 + 20, z / 14 + 20) - 0.5) + 0.25 * (nz(x / 4 + 5, z / 4 + 5) - 0.5) + Math.max(0, (-z - 60)) * 0.04;
  const g = new THREE.PlaneGeometry(400, 400, 160, 160).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const st = snowTex().clone(); st.needsUpdate = true; st.repeat.set(50, 50);
  s.add(M(g, L('#d8e0f6', { map: st }), false, true));
  // mountains
  const R = rng(12);
  for (let i = 0; i < 9; i++) {
    const r = 40 + R() * 40, h = 50 + R() * 50, geo = new THREE.ConeGeometry(r, h, 7, 4).translate(0, h / 2, 0), q = geo.attributes.position;
    for (let k = 0; k < q.count; k++) { q.setX(k, q.getX(k) + (R() - 0.5) * 6); q.setZ(k, q.getZ(k) + (R() - 0.5) * 6); }
    vcolor(geo, (c, x, y) => c.set('#6f6a9a').lerp(new THREE.Color('#f6f4ff'), smooth(0.35, 0.62, y / h)));
    geo.computeVertexNormals();
    const mt = M(geo, L('#ffffff', { vertexColors: true, flatShading: true }), false, false); mt.position.set(-190 + i * 48 + R() * 20, -2, -150 - R() * 60); s.add(mt);
  }
  // pines
  const rr = rng(3), list = []; while (list.length < 70) { const x = (rr() - 0.5) * 120, z = -4 - rr() * 70; if (Math.abs(x - 3) < 9 && z > -22) continue; list.push({ x, z, s: 0.8 + rr() * 0.9 }); }
  s.add(forest(pineGeo(2, true), list.filter((_, i) => i % 2 === 0), { groundY: gy }), forest(pineGeo(5, true), list.filter((_, i) => i % 2 === 1), { groundY: gy }));
  // the hut
  const hut = new THREE.Group(); hut.position.set(3.2, 0, -7);
  const lt = logTex().clone(); lt.needsUpdate = true; lt.repeat.set(2, 1);
  hut.add(M(new THREE.BoxGeometry(5.4, 2.8, 4.2).translate(0, 1.4, 0), SD('#8b5a36', { map: lt, roughness: 0.85 })));
  const roofM = SD('#4a2f22', { roughness: 0.8 }), snowM = L('#eef3ff');
  for (const sd of [-1, 1]) { const r = M(new THREE.BoxGeometry(5.9, 0.18, 2.9), roofM); r.position.set(0, 3.45, sd * 1.15); r.rotation.x = -sd * 0.55; hut.add(r); const sn = M(roundedBox(5.9, 0.3, 2.95, 0.1), snowM); sn.position.set(0, 3.62, sd * 1.15); sn.rotation.x = -sd * 0.55; hut.add(sn); }
  hut.add(M(new THREE.BoxGeometry(0.85, 1.85, 0.12).translate(-1.1, 0.95, 2.12), SD('#5a3a22')));
  const win = M(new THREE.BoxGeometry(1.2, 1.0, 0.1).translate(1.0, 1.6, 2.12), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb25a').multiplyScalar(2.0) }), 0.8), false, false); hut.add(win);
  for (const [w, h, x, y] of [[1.28, 0.08, 1.0, 1.6], [0.08, 1.08, 1.0, 1.6]]) hut.add(M(new THREE.BoxGeometry(w, h, 0.14).translate(x, y, 2.14), SD('#3a2418'), false, false));
  hut.add(M(new THREE.BoxGeometry(0.7, 1.6, 0.7).translate(1.6, 4.0, -0.6), SD('#6a6a74')));
  const wl = new THREE.PointLight('#ffb35c', 40, 16, 2); wl.position.set(1.0, 1.6, 3.4); hut.add(wl);
  const glowPool = poolOf('#ffb35c', 7, 5, 0.1, 0.22); glowPool.position.set(1.0, 0.1, 4.6); hut.add(glowPool);
  const lan = makeLantern({ light: 12 }); lan.position.set(-1.1, 2.3, 2.3); hut.add(lan);
  const smoke = puffCloud({ at: [1.6, 4.6, -0.6], r: 0.8, h: 7, n: 24, size: 0.75, color: '#efe8f2', shade: '#9d8fb2', keys: [[0, 1]], seed: 6 }); hut.add(smoke);
  for (let i = 0; i < 9; i++) hut.add(M(new THREE.CylinderGeometry(0.15, 0.15, 1.3, 8).rotateZ(Math.PI / 2).translate(2.6 - (i % 3) * 0.1, 0.18 + Math.floor(i / 3) * 0.3, 1.3 + (i % 3) * 0.28 - 0.3 + 0.2), SD('#9a6a3a')));
  s.add(hut);
  // a snowman, footprints, hanging snowfall
  const sm = new THREE.Group(); sm.position.set(-4.5, 0, -1.5);
  for (const [r, y] of [[0.6, 0.55], [0.42, 1.38], [0.3, 2.0]]) sm.add(M(new THREE.SphereGeometry(r, 16, 12).translate(0, y, 0), SD('#f8fbff')));
  sm.add(M(new THREE.ConeGeometry(0.05, 0.35, 6).rotateX(Math.PI / 2).translate(0, 2.0, 0.34), SD('#ff7a1a')));
  for (const x of [-0.1, 0.1]) sm.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6).translate(x, 2.08, 0.28), L('#111')));
  const hat = M(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 12).translate(0, 2.4, 0), L('#222')); sm.add(hat, M(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14).translate(0, 2.26, 0), L('#222')));
  s.add(sm);
  const prints = new THREE.InstancedMesh(new THREE.CircleGeometry(0.17, 8).rotateX(-Math.PI / 2).scale(1, 1, 1.5), new THREE.MeshBasicMaterial({ color: '#8f9bd0', transparent: true, opacity: 0.55, fog: true }), 26); prints.frustumCulled = false;
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion();
  for (let i = 0; i < 26; i++) { const u = i / 25, x = 1.0 - 6.2 * (1 - u) * (1 - u) - 0.3 * u + (i % 2 ? 0.18 : -0.18), z = -5.0 + 5.8 * (1 - u) + 0.2; pm.compose(V(x + 3.2 * (1 - u) * 0, gy(x, z) + 0.05, z), pq, V(1, 1, 1)); prints.setMatrixAt(i, pm); }
  s.add(prints);
  s.add(particles({ n: 500, box: [26, 14, 26], vel: [0.5, -1.1, 0.2], size: 0.08, color: '#ffffff', opacity: 0.9, seed: 21, sway: 0.4 }));
  return { sun, gy };
}

// ================================================================ 3 · the sandstone canyon
function strataWall(side, n = 150, m = 56) {
  const nz = valueNoise(32, 101), nz2 = valueNoise(16, 102), cols = ['#c4562a', '#d97b3a', '#b8431f', '#e4a15b', '#9a3a1e', '#d88a4a'];
  const pos = new Float32Array((n + 1) * (m + 1) * 3), col = new Float32Array((n + 1) * (m + 1) * 3), idx = [], c = new THREE.Color();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const z = 40 - (i / n) * 260, y = (j / m) * 70, band = Math.floor(y / 7), fr = (y / 7) % 1;
    const x = side * (9 + band * 2.2 + fr * 0.5 + 1.6 * (nz(z / 9 + 50, y / 6) - 0.5) + 0.5 * (nz2(z / 3, y / 2) - 0.5) + 2.5 * Math.sin(z * 0.045 + side));
    const o = (i * (m + 1) + j) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
    c.set(cols[(band + (side > 0 ? 2 : 0)) % cols.length]).multiplyScalar(0.8 + 0.35 * nz(z / 5 + 9, y / 2.5)); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, d = (i + 1) * (m + 1) + j, e = d + 1; if (side > 0) idx.push(a, b, d, b, e, d); else idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return M(g, L('#ffffff', { vertexColors: true, flatShading: true, side: THREE.DoubleSide }), true, true);
}
function cactus(seed) {
  const R = rng(seed), parts = [], col = '#2fa14a', body = (r, h, x, y, z, rz = 0) => vcolor(new THREE.CapsuleGeometry(r, h, 4, 10).rotateZ(rz).translate(x, y, z), (c) => c.set(col).multiplyScalar(0.85 + 0.3 * R()));
  const H = 2.4 + R() * 1.6; parts.push(body(0.32, H, 0, H / 2 + 0.3, 0));
  parts.push(body(0.2, 0.7, 0.62, H * 0.55, 0, Math.PI / 2), body(0.2, 0.9, 0.9, H * 0.55 + 0.55, 0)); if (R() > 0.4) parts.push(body(0.2, 0.6, -0.55, H * 0.4, 0, Math.PI / 2), body(0.2, 0.7, -0.8, H * 0.4 + 0.45, 0));
  return M(merge(parts), L('#ffffff', { vertexColors: true }));
}
export function buildCanyon(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#1a78ff', horizon: '#c2e6ff' }));
  s.fog = new THREE.FogExp2('#ebcaa0', 0.0055);
  const { sun } = addDaylight(s, { dir: [-0.35, 0.85, 0.3], sun: 3.8 }); world.sun = sun; world.grade = 'exterior';
  s.add(strataWall(1), strataWall(-1));
  const sandT = sandTexture().clone(); sandT.needsUpdate = true; sandT.repeat.set(30, 40);
  const floor = M(new THREE.PlaneGeometry(60, 300).rotateX(-Math.PI / 2), L('#e6a96d', { map: sandT }), false, true); floor.position.set(0, 0, -100); s.add(floor);
  const R = rng(5), rocks = [];
  for (let i = 0; i < 40; i++) { const g = new THREE.IcosahedronGeometry(1, 1), r = 0.3 + R() * 1.3; place(g, [(R() - 0.5) * 17, r * 0.3, -9 - R() * 140], [R() * 3, R() * 3, R() * 3], [r, r * 0.7, r * 0.9]); vcolor(g, (c) => c.set(R() > 0.5 ? '#c4562a' : '#b5653a').multiplyScalar(0.8 + 0.4 * R())); rocks.push(g); }
  s.add(M(merge(rocks), L('#ffffff', { vertexColors: true, flatShading: true })));
  for (let i = 0; i < 12; i++) { const c = cactus(i + 1); c.position.set((R() - 0.5) * 15, 0, -8 - R() * 90); c.rotation.y = R() * 3; s.add(c); }
  // the arch across the canyon, far away, and mesas behind it
  const arch = new THREE.TorusGeometry(15, 5, 14, 30, Math.PI).scale(1, 1.2, 1), ap = arch.attributes.position;
  for (let i = 0; i < ap.count; i++) { const k = 1 + 0.12 * Math.sin(ap.getX(i) * 0.7 + ap.getY(i) * 0.4) + 0.08 * Math.sin(ap.getZ(i) * 2); ap.setX(i, ap.getX(i) * k); ap.setY(i, ap.getY(i) * k); }
  vcolor(arch, (c, x, y) => c.set(['#c4562a', '#d97b3a', '#e4a15b'][Math.floor(y / 4.5) % 3]).multiplyScalar(0.85 + 0.2 * Math.sin(y * 2))); arch.computeVertexNormals();
  const am = M(arch, L('#ffffff', { vertexColors: true, flatShading: true }), true, true); am.position.set(0, -1, -120); s.add(am);
  for (const [x, z, w, h, c] of [[-40, -190, 40, 30, '#d98a4a'], [50, -200, 50, 38, '#c4562a'], [0, -230, 70, 26, '#e4a15b']]) { const mm = M(new THREE.BoxGeometry(w, h, 20).translate(0, h / 2, 0), L(c), false, false); mm.position.set(x, 0, z); s.add(mm); }
  s.add(particles({ n: 120, box: [30, 10, 30], vel: [0.5, 0.05, 0.2], size: 0.06, color: '#fff0cc', opacity: 0.55, seed: 4, sway: 0.5 }));
  return { sun };
}

// ================================================================ 4 · the beach at sunset
function palmGeo(seed) {
  const R = rng(seed), parts = [], H = 6 + R() * 2, lean = 1.4 + R();
  const pt = (u) => V(lean * u * u, H * u, 0.3 * Math.sin(u * 3));
  for (let i = 0; i < 10; i++) { const a = pt(i / 10), b = pt((i + 1) / 10); parts.push(vcolor(strut(a, b, 0.24 - i * 0.012, 7), (c) => c.set('#8a6a44').multiplyScalar(0.85 + 0.25 * ((i % 2) ? 1 : 0.7)))); }
  const top = pt(1), fr = [];
  for (let k = 0; k < 9; k++) { const f = bentPlane(1.0, 3.6, 0.9, 8); place(f, [0, 0, 0], [-1.0 - R() * 0.5, 0, 0]); const a = (k / 9) * TAU + R() * 0.3; f.applyMatrix4(new THREE.Matrix4().makeRotationY(a)); f.translate(top.x, top.y, top.z); fr.push(f); }
  for (let k = 0; k < 3; k++) parts.push(vcolor(new THREE.SphereGeometry(0.2, 8, 6).translate(top.x + (k - 1) * 0.25, top.y - 0.25, top.z + 0.1 * k), (c) => c.set('#6a4a2a')));
  return { trunk: merge(parts), fronds: merge(fr), top };
}
export function buildBeach(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#4b36c9', horizon: '#ff8fae' }));
  s.fog = new THREE.FogExp2('#f49a9e', 0.0032);
  const { sun } = addDaylight(s, { dir: [-0.12, 0.13, -1], sun: 1.5, hemi: 1.0, color: '#ff9a5a', sky: '#c9a2ff', ground: '#b8706a' }); world.sun = sun; world.grade = 'sunset';
  // sun disc and glare
  const disc = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c0').multiplyScalar(2.4), fog: false }), 1)); disc.position.set(-22, 14, -330); s.add(disc);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ff9a5a', map: softTex(), transparent: true, opacity: 0.9, fog: false }), true)); halo.position.set(-22, 14, -325); s.add(halo);
  const R = rng(7);
  for (let i = 0; i < 16; i++) { const g = new THREE.SphereGeometry(1, 14, 8).scale(25 + R() * 40, 3 + R() * 4, 6 + R() * 5); const c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(R() > 0.5 ? '#ff7a8a' : '#ffb27a').multiplyScalar(1.1), fog: false })); c.position.set((R() - 0.5) * 520, 30 + R() * 90, -300 - R() * 120); s.add(c); }
  // sea and sand
  const nm = waterNormalTex().clone(); nm.needsUpdate = true; nm.repeat.set(200, 200);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5b3f96', roughness: 0.22, metalness: 0.1, normalMap: nm, normalScale: new THREE.Vector2(0.5, 0.5), emissive: '#32185e' })); sea.position.set(0, 0, -700); sea.receiveShadow = true; s.add(sea);
  const sandT = sandTexture().clone(); sandT.needsUpdate = true; sandT.repeat.set(60, 20);
  const sg = new THREE.PlaneGeometry(500, 80, 40, 20).rotateX(-Math.PI / 2), sp = sg.attributes.position;
  vcolor(sg, (c, x, y, z) => c.set('#cf9566')); for (let i = 0; i < sp.count; i++) sp.setY(i, 0.12 - 0.12 * smooth(-40, 40, sp.getZ(i)));
  sg.computeVertexNormals();
  const sand = M(sg, L('#ffffff', { map: sandT, vertexColors: true, emissive: '#6a3722' }), false, true); sand.position.set(0, 0, 32); s.add(sand);
  const wet = poolOf('#8a4a5a', 500, 6, 0.14, 0.35); wet.position.set(0, 0.14, -6.5); s.add(wet); const sheen = poolOf('#ff9a7a', 500, 10, 0.15, 0.28); sheen.position.set(0, 0.15, -6); s.add(sheen);
  const foamM = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#fff5f2', map: foamTex(), transparent: true, opacity: 0.9, fog: false, side: THREE.DoubleSide })), foams = [];
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(220, 3.4).rotateX(-Math.PI / 2), foamM.clone()); f.position.y = 0.16 + i * 0.002; f.renderOrder = 2; f.userData.i = i; foams.push(f); s.add(f); }
  const GN = 520, glit = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.22).rotateX(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ffe0a0', map: softTex(), transparent: true, side: THREE.DoubleSide, fog: false }), true), GN);
  glit.frustumCulled = false; glit.renderOrder = 3; const GP = Array.from({ length: GN }, () => { const z = -14 - Math.pow(R(), 1.6) * 300; return { x: -22 + (R() - 0.5) * (14 + -z * 0.35), z, s: 0.6 + R() * 1.4, ph: R() * 6 }; });
  const gm = new THREE.Matrix4(), gq = new THREE.Quaternion(), gc = new THREE.Color();
  glit.userData.update = (t) => { GP.forEach((p, i) => { const k = 0.5 + 0.5 * Math.sin(t * 3.2 + p.ph), sc = p.s * (0.7 + 0.2 * -p.z / 60) * k; gm.compose(V(p.x, 0.12, p.z), gq, V(sc * (1 + -p.z / 40), 1, sc)); glit.setMatrixAt(i, gm); glit.setColorAt(i, gc.setScalar(0.4 + 0.6 * k)); }); glit.instanceMatrix.needsUpdate = true; glit.instanceColor.needsUpdate = true; };
  glit.userData.update(0); s.add(glit);
  // palms, umbrella, board, towel, chair
  const palm = palmGeo(3), trunkMat = L('#ffffff', { vertexColors: true }), frondMat = L('#7fc44a', { map: frondTex(), alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#2a3a10' });
  const pms = new THREE.Group();
  for (const [x, z, sc, ry] of [[-9, -2, 1.15, 0.3], [10.5, -4, 1.0, 2.6], [-17, -9, 1.3, 4], [20, -10, 1.2, 1]]) { const gp = new THREE.Group(); gp.add(M(palm.trunk, trunkMat, true, true), M(palm.fronds, frondMat, true, true)); gp.position.set(x, 0, z); gp.rotation.y = ry; gp.scale.setScalar(sc); pms.add(gp); }
  s.add(pms);
  const umb = new THREE.Group(); umb.position.set(6, 0, 1.5); umb.rotation.z = 0.12;
  umb.add(M(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6).translate(0, 1.2, 0), L('#e8e8e8')));
  const cone = new THREE.ConeGeometry(1.5, 0.7, 12, 1, true).translate(0, 2.55, 0); vcolor(cone, (c, x, y, z) => c.set(Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 8) % 2 ? '#ffffff' : '#ff4f6a')); umb.add(M(cone, L('#ffffff', { vertexColors: true, side: THREE.DoubleSide }))); s.add(umb);
  const board = new THREE.Group(); board.position.set(-3.4, 0, 0.4); board.rotation.set(0.08, 0.3, -0.06);
  const bg = new THREE.SphereGeometry(1, 20, 12).scale(0.28, 1.1, 0.05).translate(0, 1.05, 0); vcolor(bg, (c, x, y) => c.set(Math.floor(y * 6) % 2 ? '#ffd23f' : '#14b8ad')); board.add(M(bg, L('#ffffff', { vertexColors: true }))); s.add(board);
  const towel = M(new THREE.PlaneGeometry(1.6, 2.4).rotateX(-Math.PI / 2), L('#ff6a8a'), false, true); towel.position.set(4.2, 0.16, 3.2); towel.rotation.y = 0.4; s.add(towel);
  s.add(particles({ n: 90, box: [30, 12, 30], vel: [0.35, 0.05, -0.2], size: 0.07, color: '#ffe0b0', opacity: 0.55, seed: 3, sway: 0.5, additive: true }));
  world.onUpdate((t) => { nm.offset.set(t * 0.004, t * 0.012); foams.forEach((f, i) => { const ph = (t * 0.22 + i / 3) % 1; f.position.z = -10 + 2.6 * Math.sin(Math.min(1, ph * 1.2) * Math.PI * 0.5) + (ph > 0.85 ? -(ph - 0.85) * 6 : 0); f.material.opacity = 0.8 * Math.sin(ph * Math.PI); }); });
  return { sun };
}

// ================================================================ 5 · the neon night street
function slab(parts, x, z, w, d, h, seed) {
  const g = new THREE.BoxGeometry(w, h, d).translate(x, h / 2, z), uv = g.attributes.uv, R = rng(seed), ox = R(), oy = R();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 6) + ox, uv.getY(i) * (h / 8) + oy);
  vcolor(g, (c) => c.setHSL(0.65 + R() * 0.15, 0.25, 0.5 + R() * 0.3)); parts.push(g);
}
export function buildNeon(world) {
  const s = world.scene;
  s.add(makeSky({ zenith: '#080620', horizon: '#3a1a5a' }));
  s.fog = new THREE.FogExp2('#1c1034', 0.012);
  const { sun } = addDaylight(s, { dir: [0.3, 0.6, 0.7], sun: 1.1, hemi: 1.6, color: '#8a98e0', sky: '#4a3a9a', ground: '#140c26' }); world.sun = sun; world.grade = 'night';
  const R = rng(3), parts = [];
  for (const sd of [-1, 1]) { let z = 12; while (z > -150) { const d = 8 + R() * 8, w = 12 + R() * 10, h = 18 + R() * 40; slab(parts, sd * (7.4 + w / 2), z - d / 2, w, d, h, Math.floor(R() * 1000)); z -= d + R() * 1.5; } }
  const face = facadeTex(5, false).clone(), gl = facadeTex(5, true).clone(); face.needsUpdate = gl.needsUpdate = true;
  s.add(M(merge(parts), L('#ffffff', { vertexColors: true, map: face, emissive: '#ffffff', emissiveMap: gl, emissiveIntensity: 0.7 }), false, false));
  // road, sidewalks, crossing
  const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 260).rotateX(-Math.PI / 2), SD('#15151f', { roughness: 0.16, metalness: 0.35 })); road.position.set(0, 0, -100); road.receiveShadow = true; s.add(road);
  for (const sd of [-1, 1]) { const sw = M(new THREE.BoxGeometry(2.6, 0.22, 260).translate(sd * 8.3, 0.11, -100), SD('#34324a', { roughness: 0.4 }), false, true); s.add(sw); }
  const stripes = []; for (let i = 0; i < 9; i++) stripes.push(new THREE.BoxGeometry(0.7, 0.012, 3.4).translate(-4 + i * 1.0, 0.012, -6)); s.add(M(merge(stripes), SD('#c9c9d6', { roughness: 0.3 }), false, true));
  const dash = []; for (let i = 0; i < 24; i++) dash.push(new THREE.BoxGeometry(0.15, 0.012, 2).translate(0, 0.012, -12 - i * 5)); s.add(M(merge(dash), SD('#e8c84a', { roughness: 0.3 }), false, false));
  // neon signs on the buildings (blade signs and wall signs), with light pools on the wet road
  const SIGNS = [['RAMEN', '#ff3fa4', -7.0, 7.2, -14], ['BAR', '#35e8ff', 7.0, 6.4, -20], ['HOTEL', '#ffd23f', -7.0, 8.5, -30], ['24H', '#7a5cff', 7.0, 7.6, -38], ['PIZZA', '#ff6a3a', -7.0, 6.6, -48], ['KARAOKE', '#3dff9a', 7.0, 8.0, -58]];
  for (const [txt, col, x, y, z] of SIGNS) {
    const sg = M(new THREE.PlaneGeometry(1.5, 3.2), glow(new THREE.MeshBasicMaterial({ map: signTex(txt, col), side: THREE.DoubleSide, fog: false }), 0.8), false, false); sg.position.set(x * 0.9, y, z); sg.rotation.y = x > 0 ? -1.2 : 1.2; s.add(sg);
    const pool = poolOf(col, 7, 12, 0.02, 0.5); pool.position.set(x * 0.3, 0.025, z); s.add(pool);
  }
  const big = M(new THREE.PlaneGeometry(6, 2.2), glow(new THREE.MeshBasicMaterial({ map: signTex('NEON', '#ff3fa4', '#12081c').clone(), fog: false }), 0.8), false, false); big.visible = false; s.add(big);
  const lights = [['#ff3fa4', -5, 5, -10], ['#35e8ff', 5, 5, -16], ['#ffd23f', -5, 6, -26]];
  for (const [c, x, y, z] of lights) { const pl = new THREE.PointLight(c, 70, 28, 2); pl.position.set(x, y, z); s.add(pl); }
  // lamp posts with warm heads
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const lp = new THREE.Group(); lp.position.set(sd * 6.9, 0, -4 - i * 13);
    lp.add(M(new THREE.CylinderGeometry(0.07, 0.1, 6, 8).translate(0, 3, 0), SD('#2a2a36')), M(strut(V(0, 6, 0), V(-sd * 1.0, 6.2, 0), 0.05, 6), SD('#2a2a36')));
    lp.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8).translate(-sd * 1.0, 6.1, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc27a').multiplyScalar(2.0), fog: false }), 0.9)));
    const pl = poolOf('#ffb25a', 5, 5, 0.02, 0.55); pl.position.set(-sd * 1.0, 0.03, 0); lp.add(pl); s.add(lp);
  }
  // power cables
  for (let i = 0; i < 5; i++) { const z = -8 - i * 12, c = new THREE.CatmullRomCurve3([V(-7.4, 11, z), V(0, 9.4, z - 0.5), V(7.4, 11.2, z)]); s.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, 0.035, 4), L('#08080c'))); }
  // a parked taxi, steam from a vent
  const taxi = makeCar({ color: '#ffc21a', roof: true, taxi: true }); taxi.position.set(4.2, 0, -9); taxi.rotation.y = Math.PI * 0.5 + 0.05; s.add(taxi);
  const steam = puffCloud({ at: [2.0, 0.3, -13], r: 0.5, h: 2.6, n: 14, size: 0.3, color: '#cfc4dc', shade: '#7a6a9a', keys: [[0, 1]], seed: 12 }); s.add(steam);
  s.add(particles({ n: 140, box: [24, 10, 40], vel: [0.1, 0.12, 0], size: 0.05, color: '#ffb8e8', opacity: 0.55, seed: 5, sway: 0.6, additive: true }));
  return { sun };
}

// shared with worlds.js (the realistic pass)
export { softTex, dotTex, signTex, frondTex, waterNormalTex, foamTex, vcolor, poolOf, wrap, facadeTex };
