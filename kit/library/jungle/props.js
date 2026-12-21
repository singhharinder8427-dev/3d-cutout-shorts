// Props and sets for "The Thing in the River": a jungle river in a thunderstorm, a wooden jetty, a fisherman on it.
// Everything is built from three.js primitives and code-painted textures, and every moving part is a pure function of time.
// Units are metres. The jetty runs along +x at z = JETTY.z, its deck at y = JETTY.y, the water is y = 0.
import * as THREE from 'three';
import { addDaylight } from '../../sets.js';
import { blendKeepAlpha, glow } from '../../core.js';
import { contactShadow, merge, place, roundedBox, tint } from '../../geom.js';
import { LIT } from '../../light.js';
import { makeSky } from '../../sky.js';
import { paintedTexture, rng, valueNoise, woodTexture } from '../../textures.js';
import { strut } from '../../fx.js';

// A dark storm grade for cards and sets: cooler, a little desaturated, heavy contrast. Cards treat any grade but
// 'interior' and 'night' as daylight, so their key follows the sun colour we set (dim blue-grey, white in a flash).
LIT.grades.storm = { ev: 0.0, contrast: 1.22, sat: 0.94, bloomThr: 0.72, bloomK: 0.55, mul: [0.95, 1.0, 1.04], add: [0, 0.004, 0.01] };

export const JETTY = { x0: -9.6, x1: 3.5, z: -2.0, w: 2.3, y: 0.62 };
export const FOG = '#2f524c';
const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const sh = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ================================================================ textures
/** A greyscale texture from a per-pixel function f(u, v, x, y) → 0..1. */
function lightness(key, w, h, f, opts) {
  return paintedTexture(key, w, h, (ctx) => {
    const img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const l = Math.round(clamp01(f(x / w, y / h, x, y)) * 255), i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = l; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, opts);
}
/** Bark: vertical ridges and furrows, no vertical repeat (u wraps round the trunk). */
function barkTex() {
  const n = valueNoise(32, 5), m = valueNoise(8, 6);
  return lightness('bark-j', 256, 512, (u, v) => {
    const ridge = Math.pow(Math.abs(Math.sin(u * Math.PI * 14 + n(u * 32, v * 4) * 6)), 7);
    return 0.62 + 0.26 * (n(u * 32, v * 6) - 0.5) * 2 + 0.14 * (m(u * 8, v * 24) - 0.5) * 2 - 0.3 * ridge;
  });
}
/** Wet mud and leaf litter with pebbles; tiles. */
function mudTex() {
  const a = valueNoise(8, 41), b = valueNoise(32, 42), c = valueNoise(64, 43);
  return lightness('mud-j', 512, 512, (u, v, x, y) => {
    const peb = hash2(Math.floor(x / 7), Math.floor(y / 7)) > 0.94 ? 0.24 : 0;
    return 0.5 + 0.26 * a(u * 8, v * 8) + 0.16 * b(u * 32, v * 32) + 0.1 * c(u * 64, v * 64) + peb;
  });
}
/** Water normal map (tiles): layered noise → tangent-space normals. */
function waterNormalTex() {
  return paintedTexture('water-n-j', 256, 256, (ctx, w, h) => {
    const n1 = valueNoise(8, 51), n2 = valueNoise(16, 52), n3 = valueNoise(32, 53);
    const H = (x, y) => { x = (x + w) % w; y = (y + h) % h; return 0.55 * n1(x / w * 8, y / h * 8) + 0.3 * n2(x / w * 16, y / h * 16) + 0.15 * n3(x / w * 32, y / h * 32); };
    const img = ctx.createImageData(w, h), d = img.data, k = 9;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let nx = -(H(x + 1, y) - H(x - 1, y)) * k, ny = -(H(x, y + 1) - H(x, y - 1)) * k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, { srgb: false });
}
/** A broad "elephant ear" leaf, alpha-cut, pointing up the texture. */
function broadLeafTex() {
  return paintedTexture('leaf-broad-j', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#1b5428'); g.addColorStop(0.55, '#2f7d36'); g.addColorStop(1, '#5fb24a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.99);
    ctx.bezierCurveTo(w * 0.04, h * 0.82, -w * 0.02, h * 0.22, w * 0.5, h * 0.01);
    ctx.bezierCurveTo(w * 1.02, h * 0.22, w * 0.96, h * 0.82, w * 0.5, h * 0.99); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(205,240,160,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.98); ctx.lineTo(w * 0.5, h * 0.07); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(190,235,150,0.7)';
    for (let i = 0; i < 9; i++) { const y = h * (0.88 - i * 0.092), r = 0.42 - i * 0.028;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w * 0.5, y); ctx.quadraticCurveTo(w * (0.5 + s * r * 0.6), y - h * 0.02, w * (0.5 + s * r * 0.95), y - h * 0.11 - i * 0.004 * h); ctx.stroke(); } }
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(0,20,10,0.18)'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
  }, { repeat: false });
}
/** A palm frond: a rib with paired drooping leaflets. */
function frondTex() {
  return paintedTexture('frond-j', 128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.lineCap = 'round';
    ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w / 2, h); ctx.lineTo(w / 2, 6); ctx.stroke();
    for (let i = 0; i < 38; i++) {
      const t = i / 37, y = h * (0.97 - t * 0.93), len = w * 0.5 * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.1 + 0.08) * Math.PI) ** 0.7);
      for (const s of [-1, 1]) {
        const g = ctx.createLinearGradient(w / 2, y, w / 2 + s * len, y + len * 0.7);
        g.addColorStop(0, '#2a6b2f'); g.addColorStop(1, '#5aa845');
        ctx.strokeStyle = g; ctx.lineWidth = 7 * (1 - t * 0.55) + 2;
        ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.quadraticCurveTo(w / 2 + s * len * 0.6, y - len * 0.18, w / 2 + s * len, y + len * 0.34); ctx.stroke();
      }
    }
  }, { repeat: false });
}
/** Fish scales: a grid of overlapping arcs, light centres, dark rims (multiplied by the body's vertex colours). */
function scalesTex() {
  return paintedTexture('scales-j', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9ea58f'; ctx.fillRect(0, 0, w, h);
    const rows = 14, cw = w / 10;
    for (let r = rows - 1; r >= 0; r--) for (let c = -1; c <= 10; c++) {
      const x = c * cw + (r % 2 ? cw / 2 : 0), y = (r + 0.5) * (h / rows);
      const g = ctx.createRadialGradient(x, y - 4, 2, x, y, cw * 0.62); g.addColorStop(0, '#dfe4cf'); g.addColorStop(0.7, '#b9c0a8'); g.addColorStop(1, '#6f7766');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, cw * 0.58, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(25,32,24,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    }
  });
}
function rainTex() {
  return paintedTexture('rain-j', 8, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }, { repeat: false, srgb: false });
}
function softTex() {
  return paintedTexture('soft-j', 128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.clearRect(0, 0, w, w); ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
  }, { repeat: false, srgb: false });
}

// ================================================================ terrain: banks of the river
const nTer = valueNoise(16, 77);
const edgeL = (z) => -7.6 + 1.4 * Math.sin(z * 0.23 + 0.5) + 0.8 * Math.sin(z * 0.61 + 2);          // inland where x < edge
const edgeF = (x) => -29 + 2.0 * Math.sin(x * 0.17) + 1.2 * Math.sin(x * 0.43 + 1);                  // inland where z < edge
const edgeR = (z) => 42 + 2.2 * Math.sin(z * 0.19 + 1) + 1.0 * Math.sin(z * 0.5);                    // inland where x > edge
/** How far inland (m) a point is: negative on the water side. */
export const inland = (x, z) => Math.max(edgeL(z) - x, edgeF(x) - z, x - edgeR(z));
/** Ground height under (x, z): shelves into the river, climbs inland. */
export function groundY(x, z) {
  const d = inland(x, z);
  return Math.min(2.6, Math.max(-1.6, d * 0.2 - 0.15)) + (d > 0 ? 0.28 * (nTer(x / 6 + 40, z / 6 + 40) - 0.5) * Math.min(1, d / 3) : 0);
}
function terrain() {
  const x0 = -120, x1 = 120, z0 = -120, z1 = 50, sx = 200, sz = 142;
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), wet = new THREE.Color('#251d15'), dry = new THREE.Color('#3a2f21'), moss = new THREE.Color('#2a4a22'), deep = new THREE.Color('#183a1c');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = groundY(x, z), d = inland(x, z);
    p.setY(i, y);
    c.copy(wet).lerp(dry, smooth(0.4, 2.2, d)).lerp(moss, smooth(2.5, 6, d)).lerp(deep, smooth(8, 18, d) * (0.6 + 0.4 * nTer(x / 3, z / 3)));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const map = mudTex().clone(); map.needsUpdate = true; map.repeat.set((x1 - x0) / 5, (z1 - z0) / 5);
  const m = sh(new THREE.Mesh(g, SD('#ffffff', { map, vertexColors: true, roughness: 0.55 })), false); m.name = 'terrain';
  return m;
}

// ================================================================ jungle: trees and leaves
/** One tree shape (trunk with buttress roots, and a crown of faceted blobs with hanging vines) as two geometries. */
function treeVariant(seed) {
  const R = rng(seed), H = 20 + R() * 9, r0 = 0.75 + R() * 0.35, lean = (R() - 0.5) * 2.4;
  const sway = (y) => ({ x: lean * (y / H) ** 1.6 + Math.sin(y * 0.2 + seed) * 0.5 * (y / H), z: Math.cos(y * 0.17 + seed) * 0.5 * (y / H) });
  const t = new THREE.CylinderGeometry(r0 * 0.5, r0, H, 11, 10, false);
  t.translate(0, H / 2, 0);
  const p = t.attributes.position, tc = new Float32Array(p.count * 3), moss = new THREE.Color('#33502a'), bark = new THREE.Color('#5a4632'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), s = sway(y); p.setX(i, p.getX(i) + s.x); p.setZ(i, p.getZ(i) + s.z);
    c.copy(bark).lerp(moss, smooth(3.5, 0.2, y) * 0.8).multiplyScalar(0.8 + 0.4 * R()); tc.set([c.r, c.g, c.b], i * 3);
  }
  t.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const parts = [t];
  for (let k = 0; k < 5; k++) {      // buttress roots
    const a = (k / 5) * TAU + R();
    const root = new THREE.ConeGeometry(0.5 * r0, 3.4 + R() * 1.4, 4, 1).translate(0, 1.8, 0);
    place(root, [Math.cos(a) * r0 * 1.15, -0.1, Math.sin(a) * r0 * 1.15], [Math.sin(a) * 0.65, -a, -Math.cos(a) * 0.65 * 0 + 0], [1, 1, 0.5]);
    parts.push(root);
  }
  for (const g of parts.slice(1)) {
    const q = g.attributes.position, cc = new Float32Array(q.count * 3);
    for (let i = 0; i < q.count; i++) { c.copy(bark).lerp(moss, 0.5).multiplyScalar(0.75 + 0.3 * R()); cc.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  }
  const trunk = merge(parts);
  // crown
  const top = sway(H), blobs = [], dark = new THREE.Color('#12452a'), light = new THREE.Color('#58b24a'), tint2 = new THREE.Color();
  const nb = 8 + Math.floor(R() * 3);
  for (let k = 0; k < nb; k++) {
    const a = R() * TAU, rr = Math.sqrt(R()) * 5.2, cx = top.x + Math.cos(a) * rr, cz = top.z + Math.sin(a) * rr, cy = H * (0.86 + R() * 0.14) + R() * 1.6 - rr * 0.18;
    const sxz = 3.0 + R() * 2.6, sy = 1.3 + R() * 1.1;
    const g = new THREE.IcosahedronGeometry(1, 1); place(g, [cx, cy, cz], [0, R() * 3, 0], [sxz, sy, sxz * (0.8 + R() * 0.4)]);
    const q = g.attributes.position, cc = new Float32Array(q.count * 3), hue = R();
    for (let i = 0; i < q.count; i++) {
      const k2 = clamp01((q.getY(i) - (cy - sy)) / (2 * sy));
      c.copy(dark).lerp(light, smooth(0.05, 0.95, k2)); tint2.setHSL(0.31 + 0.04 * hue, 0.5, 0.2).lerp(c, 0.55); c.copy(tint2).lerp(light, k2 * 0.25).multiplyScalar(0.88 + 0.24 * R());
      cc.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); blobs.push(g);
  }
  for (let k = 0; k < 7; k++) {      // hanging vines
    const a = R() * TAU, rr = 0.8 + R() * 4.2, x = top.x + Math.cos(a) * rr, z = top.z + Math.sin(a) * rr, len = 4 + R() * 7, y0 = H * 0.86;
    const g = strut(V(x, y0, z), V(x + (R() - 0.5) * 0.8, y0 - len, z + (R() - 0.5) * 0.8), 0.045, 5);
    const q = g.attributes.position, cc = new Float32Array(q.count * 3); c.set('#1f4a26');
    for (let i = 0; i < q.count; i++) cc.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); blobs.push(g);
  }
  return { trunk, crown: merge(blobs), H };
}
/** A forest: `list` = [{ x, z, s, v }] planted on the ground, three tree shapes, each drawn as two instanced meshes. */
export function jungle(list) {
  const g = new THREE.Group(); g.name = 'jungle';
  const bark = barkTex().clone(); bark.needsUpdate = true; bark.repeat.set(3, 1);
  const tm = SD('#ffffff', { map: bark, vertexColors: true, roughness: 0.9 }), fm = L('#ffffff', { vertexColors: true, flatShading: true });
  for (let v = 0; v < 3; v++) {
    const mine = list.filter((t) => (t.v ?? 0) % 3 === v); if (!mine.length) continue;
    const { trunk, crown } = treeVariant(11 + v * 7);
    const a = new THREE.InstancedMesh(trunk, tm, mine.length), b = new THREE.InstancedMesh(crown, fm, mine.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    mine.forEach((t, i) => {
      e.set(0, hash2(t.x, t.z) * TAU, 0); q.setFromEuler(e);
      m.compose(V(t.x, groundY(t.x, t.z) - 0.3, t.z), q, V(t.s ?? 1, t.s ?? 1, t.s ?? 1)); a.setMatrixAt(i, m); b.setMatrixAt(i, m);
    });
    a.castShadow = true; a.receiveShadow = true; a.frustumCulled = b.frustumCulled = false; b.castShadow = false; b.receiveShadow = true;
    g.add(a, b);
  }
  return g;
}
function bentPlane(w, h, bend, seg = 6) {
  const g = new THREE.PlaneGeometry(w, h, 1, seg).translate(0, h / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = y / h; p.setZ(i, p.getZ(i) + bend * u * u * h); p.setY(i, y * (1 - bend * 0.35 * u)); }
  g.computeVertexNormals(); return g;
}
/** Ground cover: broad leaves and palm fronds scattered where `pick()` says, instanced; named fg- so the lens stays clear. */
export function groundCover({ seed = 3, broad = 70, fronds = 40, area = [-30, -8, -14, 14], onlyInland = true } = {}) {
  const R = rng(seed), g = new THREE.Group(); g.name = 'cover';
  const mk = (geo, tex, n, sMin, sMax, tilt, name, tintHsl) => {
    const mat = L('#ffffff', { map: tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#0a2a12' });
    const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.name = name; mesh.frustumCulled = false; mesh.receiveShadow = true;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      let x, z, tries = 0;
      do { x = area[0] + R() * (area[1] - area[0]); z = area[2] + R() * (area[3] - area[2]); tries++; } while (onlyInland && inland(x, z) < 1.2 && tries < 30);
      const s = sMin + R() * (sMax - sMin); e.set(-(tilt * (0.5 + R())), R() * TAU, (R() - 0.5) * 0.5, 'YXZ'); q.setFromEuler(e);
      m.compose(V(x, groundY(x, z) - 0.05, z), q, V(s, s, s)); mesh.setMatrixAt(i, m);
      c.setHSL(tintHsl[0] + (R() - 0.5) * 0.06, tintHsl[1], tintHsl[2] * (0.75 + R() * 0.45)); mesh.setColorAt(i, c);
    }
    g.add(mesh);
  };
  mk(bentPlane(1.5, 1.5, 0.35), broadLeafTex(), broad, 0.7, 1.7, 0.55, 'fg-broad', [0.3, 0.5, 0.85]);
  mk(bentPlane(0.9, 3.2, 0.55, 10), frondTex(), fronds, 0.8, 1.5, 0.7, 'fg-fronds', [0.3, 0.45, 0.85]);
  return g;
}

// ================================================================ water
/** The river: a see-through dark surface with moving normals, a deep bed beneath, expanding rain rings. */
export function river({ size = 700 } = {}) {
  const g = new THREE.Group(); g.name = 'river';
  const nm = waterNormalTex().clone(); nm.needsUpdate = true; nm.repeat.set(size / 7, size / 7);
  const mat = blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#17383b', roughness: 0.3, metalness: 0.05, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55), emissive: '#06191c', transparent: true, opacity: 0.82 }));
  const w = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), mat); w.receiveShadow = true; w.name = 'water'; w.renderOrder = 1;
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2).translate(0, -3.2, 0), L('#0a1f21')); bed.name = 'riverbed';
  g.add(bed, w);
  g.userData.update = (t) => { nm.offset.set(t * 0.012, t * 0.02); };
  return g;
}
/** Rain rings on the water: n flat rings in a rectangle [x0, x1, z0, z1] that grow and fade, each on its own cycle. */
export function rainRipples({ area = [-14, 18, -16, 8], n = 320, y = 0.03, seed = 4, rate = 1.5 } = {}) {
  const R = rng(seed), geo = new THREE.RingGeometry(0.88, 1, 20).rotateX(-Math.PI / 2);
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide, fog: false }), true);
  const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.name = 'ripples'; mesh.frustumCulled = false; mesh.renderOrder = 2;
  const P = Array.from({ length: n }, () => ({ x: area[0] + R() * (area[1] - area[0]), z: area[2] + R() * (area[3] - area[2]), o: R(), s: 0.6 + R() * 0.9, r: rate * (0.7 + R() * 0.6) }));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  mesh.userData.update = (t) => {
    P.forEach((p, i) => {
      const u = (p.o + t * p.r) % 1, r = 0.03 + 0.26 * p.s * Math.sqrt(u);
      m.compose(V(p.x, y, p.z), q, V(r, 1, r)); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.setScalar(0.6 * (1 - u) ** 1.8));
    });
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  };
  mesh.userData.update(0);
  return mesh;
}
/** Low sheets of mist standing on the river, drifting slowly. `list` = [{ x, z, w, h, y, o }]. */
export function mist(list, color = '#9db8b3') {
  const g = new THREE.Group(); g.name = 'mist';
  const tex = softTex();
  list.forEach((s, i) => {
    const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color, map: tex, transparent: true, opacity: s.o ?? 0.5, fog: false, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat); m.position.set(s.x, s.y ?? s.h / 2 - 0.5, s.z); m.renderOrder = 3; m.userData.base = s.x; m.userData.sp = 0.25 + 0.1 * i;
    m.userData.update = (t) => { m.position.x = m.userData.base + Math.sin(t * 0.07 * m.userData.sp * 4 + i) * 3; };
    g.add(m);
  });
  return g;
}

// ================================================================ rain
/**
 * Falling rain: n thin streaks in a box that follows the camera but stays fixed in the world (each streak wraps round the
 * box), tilted by the wind, each turned to face the lens. `update` reads the world's camera.
 */
export function rain({ n = 2200, box = [18, 15, 18], speed = 11, wind = [2.4, 0.6], width = 0.014, length = 0.85, opacity = 0.5, color = '#d4e8f1', seed = 2, ahead = 0.35 } = {}) {
  const R = rng(seed), geo = new THREE.PlaneGeometry(width, length);
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color, map: rainTex(), transparent: true, opacity, side: THREE.DoubleSide, fog: false }));
  const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.name = 'rain'; mesh.frustumCulled = false; mesh.renderOrder = 6;
  const P = Array.from({ length: n }, () => ({ x: R() * 400, y: R() * 400, z: R() * 400, k: 0.85 + R() * 0.3, l: 0.7 + R() * 0.7 }));
  const vel = V(wind[0], -speed, wind[1]), yA = vel.clone().normalize().negate();
  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), zA = new THREE.Vector3(), xA = new THREE.Vector3(), zz = new THREE.Vector3(), yy = new THREE.Vector3(), fwd = new THREE.Vector3(), c = new THREE.Vector3();
  const wrap = (p, cen, Lm) => cen + ((((p - cen + Lm / 2) % Lm) + Lm) % Lm) - Lm / 2;
  mesh.userData.update = (t, world) => {
    const cam = world.camera; cam.getWorldDirection(fwd); c.copy(cam.position).addScaledVector(fwd, box[2] * ahead); c.y = cam.position.y + 1;
    for (let i = 0; i < n; i++) {
      const p = P[i];
      pos.set(wrap(p.x + vel.x * t * p.k, c.x, box[0]), wrap(p.y + vel.y * t * p.k, c.y, box[1]), wrap(p.z + vel.z * t * p.k, c.z, box[2]));
      zA.copy(cam.position).sub(pos).normalize(); xA.crossVectors(yA, zA).normalize(); zz.crossVectors(xA, yA);
      yy.copy(yA).multiplyScalar(p.l); m.makeBasis(xA, yy, zz); m.setPosition(pos); mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}

// ================================================================ the storm: sky, light, lightning
/**
 * Sky, fog, the storm light (a dim cold sun that kits the cards) and the river with its banks. Returns the parts; `flash(f)`
 * (f 0..1) pushes lightning through the sky, fog, sun and hemisphere together.
 */
export function buildStorm(world) {
  const s = world.scene, zen = '#071013', hor = '#3a625b';
  const sky = makeSky({ zenith: zen, horizon: hor }); s.add(sky);
  s.fog = new THREE.FogExp2(FOG, 0.0105);
  const { sun, hemi } = addDaylight(s, { dir: [-0.3, 0.5, 0.8], sun: 3.1, hemi: 2.6, color: '#5a86a6', sky: '#7fb0b2', ground: '#13261b' });
  world.sun = sun; world.grade = 'storm';
  const base = { sun: sun.intensity, hemi: hemi.intensity, fill: sun.userData.fill ? sun.userData.fill.intensity : 0, sunC: new THREE.Color('#5a86a6'), white: new THREE.Color('#e3ebff') };
  const zenC = new THREE.Color(zen), horC = new THREE.Color(hor), fogC = new THREE.Color(FOG), flashZ = new THREE.Color('#6c78b8'), flashH = new THREE.Color('#aeb9ee'), flashF = new THREE.Color('#738098');
  const parts = { sky, sun, hemi };
  parts.flash = (f) => {
    sun.color.copy(base.sunC).lerp(base.white, f); sun.intensity = base.sun * (1 + 2.4 * f); hemi.intensity = base.hemi * (1 + 1.6 * f);
    if (sun.userData.fill) sun.userData.fill.intensity = base.fill * (1 + f);
    sky.material.uniforms.zen.value.copy(zenC).lerp(flashZ, f); sky.material.uniforms.hor.value.copy(horC).lerp(flashH, f); s.fog.color.copy(fogC).lerp(flashF, f);
  };
  s.add(terrain()); parts.water = river(); s.add(parts.water);
  return parts;
}
/** Flash strength 0..1 over time for flashes starting at `times`: a hard hit then two weaker flickers. */
export const flashEnv = (times) => (t) => {
  let f = 0;
  for (const t0 of times) for (const [d0, a] of [[0, 1], [0.2, 0.7], [0.34, 0.4]]) { const d = t - t0 - d0; if (d >= 0 && d < 0.6) f = Math.max(f, a * (d < 0.04 ? d / 0.04 : Math.exp(-(d - 0.04) / 0.075))); }
  return f;
};
/** A jagged bolt from `from` down to `to` with a few branches; glows white-blue, drawn only while `visible`. */
export function lightningBolt({ from = [20, 70, -70], to = [14, 0, -70], seed = 1, r = 0.22 } = {}) {
  const R = rng(seed), parts = [], A = V(...from), B = V(...to);
  const seg = (a, b, w) => parts.push(strut(a, b, w, 4));
  const run = (a, b, w, depth) => {
    const pts = [a.clone()], n = 9 + Math.floor(R() * 4);
    for (let i = 1; i < n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.x += (R() - 0.5) * 7 * (1 - u * 0.4); p.z += (R() - 0.5) * 2; pts.push(p); }
    pts.push(b.clone());
    for (let i = 0; i < pts.length - 1; i++) { seg(pts[i], pts[i + 1], w); if (depth < 2 && R() < 0.3) run(pts[i], pts[i].clone().add(V((R() - 0.5) * 28, -(10 + R() * 14), (R() - 0.5) * 6)), w * 0.55, depth + 1); }
  };
  run(A, B, r, 0);
  const mat = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#dfe8ff').multiplyScalar(2.6), fog: false }), 1);
  const m = new THREE.Mesh(merge(parts), mat); m.name = 'bolt'; m.frustumCulled = false; m.visible = false;
  return m;
}

// ================================================================ the jetty
function lanternBody(hang = true) {
  const g = new THREE.Group(), amber = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb04a').multiplyScalar(2.2), fog: false }), 1);
  const metal = L('#1d1a17');
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.2, 10), amber); glass.position.y = -0.2;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.09, 10), metal); cap.position.y = -0.055;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.035, 10), metal); base.position.y = -0.315;
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 5, 14, Math.PI), metal); bail.position.y = -0.01;
  g.add(glass, cap, base, bail);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), metal); b.position.set(Math.cos(a) * 0.08, -0.2, Math.sin(a) * 0.08); g.add(b); }
  const light = new THREE.PointLight('#ff9d4d', 0, 16, 2); light.position.y = -0.2; g.add(light);
  g.userData.light = light; g.userData.update = (t) => { light.intensity = (hang ? 12 : 16) * (1 + 0.07 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 23.1)); };
  g.name = 'lantern'; return g;
}
/** A hand lantern whose grip is the origin (the card's prop hand), hanging below it. */
export const makeLantern = () => lanternBody(false);
/** The wooden jetty: planks, beams, posts into the water, a lantern post, a crate and a bucket. */
export function makeJetty() {
  const { x0, x1, z, w, y } = JETTY, g = new THREE.Group(); g.name = 'jetty';
  const R = rng(9), wood = woodTexture().clone(); wood.needsUpdate = true;
  const planks = [], c1 = new THREE.Color('#4d3a29'), c2 = new THREE.Color('#7b5c3d');
  for (let x = x0; x < x1; x += 0.35) {
    const len = 0.31, pl = new THREE.BoxGeometry(len, 0.07, w + (R() - 0.5) * 0.06).translate(x + len / 2, y - 0.035, z + (R() - 0.5) * 0.03);
    tint(pl, `#${c1.clone().lerp(c2, R()).getHexString()}`); planks.push(pl);
  }
  g.add(sh(new THREE.Mesh(merge(planks), SD('#ffffff', { map: wood, vertexColors: true, roughness: 0.5 }))));
  const frame = [];
  for (const dz of [-0.85, 0.85]) frame.push(tint(new THREE.BoxGeometry(x1 - x0, 0.16, 0.14).translate((x0 + x1) / 2, y - 0.15, z + dz), '#2e2218'));
  for (let x = x0 + 1; x < x1; x += 2.4) for (const dz of [-1.0, 1.0]) frame.push(tint(new THREE.CylinderGeometry(0.11, 0.12, 2.4, 8).translate(x, y - 0.5, z + dz), '#38291d'));
  for (let x = x0 + 1; x < x1; x += 2.4) frame.push(tint(new THREE.BoxGeometry(0.1, 0.1, w + 0.2).translate(x, y - 0.3, z), '#2e2218'));
  g.add(sh(new THREE.Mesh(merge(frame), SD('#ffffff', { vertexColors: true, roughness: 0.8 }))));
  // lantern post at the end, back corner
  const px = x1 - 0.35, pz = z - 0.95;
  const post = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 2.5, 8).translate(px, y + 1.25, pz), SD('#3a2b1e')));
  const arm = sh(new THREE.Mesh(strut(V(px, y + 2.4, pz), V(px + 0.34, y + 2.4, pz), 0.03, 5), SD('#3a2b1e')));
  const lan = lanternBody(true); lan.position.set(px + 0.34, y + 2.38, pz);
  g.add(post, arm, lan);
  // a crate, a bucket, a coil of rope
  const crate = sh(new THREE.Mesh(roundedBox(0.7, 0.42, 0.5, 0.03).translate(x1 - 4.6, y + 0.21, z + 0.68), SD('#7a5836')));
  const bucket = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 12).translate(x1 - 3.7, y + 0.15, z + 0.78), SD('#3d6e96', { roughness: 0.4 })));
  const rope = sh(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 18).rotateX(Math.PI / 2).translate(x1 - 6.0, y + 0.05, z - 0.55), SD('#b6a070')));
  g.add(crate, bucket, rope);
  return g;
}

// ================================================================ the rod, the line, the bobber
/**
 * A fishing rod whose origin is the grip (hand) and whose long axis is +y; bends toward +x as `setBend(b)` grows (b ≈ 0 → 2.2).
 * `userData.tip` is the tip in the rod's own space after each bend.
 */
export function makeRod({ len = 3.6, butt = 0.38, r0 = 0.03, r1 = 0.006 } = {}) {
  const g = new THREE.Group(); g.name = 'rod';
  const S = 26, RS = 6, pos = new Float32Array((S + 1) * RS * 3), idx = [];
  for (let i = 0; i < S; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = i * RS + ((j + 1) % RS), c = (i + 1) * RS + j, d = (i + 1) * RS + ((j + 1) % RS); idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mesh = sh(new THREE.Mesh(geo, L('#1d2127', { side: THREE.DoubleSide }))); mesh.frustumCulled = false; g.add(mesh);
  const grip = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 8).translate(0, 0.02, 0), L('#c99a55'))); g.add(grip);
  const reel = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 12).rotateX(Math.PI / 2).translate(0, 0.17, 0.07), L('#9aa5ae'))); g.add(reel);
  const tip = new THREE.Vector3(0, len - butt, 0); g.userData.tip = tip;
  g.userData.setBend = (b) => {
    let x = 0, y = -butt; const ds = len / S;
    for (let i = 0; i <= S; i++) {
      const s = i * ds, th = b * Math.pow(Math.max(0, (s - 0.55) / (len - 0.55)), 1.8), r = r0 + (r1 - r0) * (s / len), cs = Math.cos(th), sn = Math.sin(th);
      for (let j = 0; j < RS; j++) { const a = (j / RS) * TAU, ca = Math.cos(a), sa = Math.sin(a); const o = (i * RS + j) * 3; pos[o] = x + r * ca * cs; pos[o + 1] = y - r * ca * sn; pos[o + 2] = r * sa; }
      x += Math.sin(th) * ds; y += Math.cos(th) * ds;
    }
    tip.set(x, y, 0); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  g.userData.setBend(0);
  return g;
}
/**
 * A taut or slack fishing line from `rod`'s tip to `end(t)` (a world point), sagging by `slack(t)` metres. It rebuilds its
 * vertices as it is drawn, so it always meets the tip wherever the card and rod are this frame. `time()` gives the shot time.
 */
export function makeLine({ rod, end, slack = () => 0, time }) {
  const N = 16, RS = 4, pos = new Float32Array((N + 1) * RS * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = i * RS + ((j + 1) % RS), c = (i + 1) * RS + j, d = (i + 1) * RS + ((j + 1) % RS); idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#dbeff7', fog: false, side: THREE.DoubleSide })); m.name = 'line'; m.frustumCulled = false;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), tg = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), up = V(0, 1, 0), side = V(1, 0, 0);
  m.onBeforeRender = () => {
    const t = time(); a.copy(rod.userData.tip); rod.localToWorld(a); b.set(...end(t)); const sag = slack(t);
    for (let i = 0; i <= N; i++) {
      const u = i / N; p.lerpVectors(a, b, u); p.y -= sag * 4 * u * (1 - u);
      const u2 = Math.min(1, u + 0.05), u1 = Math.max(0, u - 0.05);
      tg.lerpVectors(a, b, u2).sub(n2.lerpVectors(a, b, u1)).normalize(); n1.crossVectors(tg, Math.abs(tg.y) > 0.9 ? side : up).normalize(); n2.crossVectors(tg, n1);
      for (let j = 0; j < RS; j++) { const an = (j / RS) * TAU, o = (i * RS + j) * 3, r = 0.0085; pos[o] = p.x + (n1.x * Math.cos(an) + n2.x * Math.sin(an)) * r; pos[o + 1] = p.y + (n1.y * Math.cos(an) + n2.y * Math.sin(an)) * r; pos[o + 2] = p.z + (n1.z * Math.cos(an) + n2.z * Math.sin(an)) * r; }
    }
    geo.attributes.position.needsUpdate = true;
  };
  return m;
}
export function makeBobber() {
  const g = new THREE.Group(), top = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8, 0, TAU, 0, Math.PI / 2), L('#e8321f', { emissive: '#4a0d06' })), bot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8, 0, TAU, Math.PI / 2, Math.PI / 2), L('#f2f2ee'));
  g.add(top, bot); g.name = 'bobber'; return g;
}

// ================================================================ the monster
/**
 * The river monster: a huge scaled fish, about `len` metres, head toward +x, origin at its middle. Gold eyes, a hinged lower jaw
 * full of teeth, whiskers, a fiery dorsal fin and a crescent tail. `userData.set({ open, wag })` works the jaw (radians) and tail.
 */
export function makeMonster({ len = 5.4 } = {}) {
  const g = new THREE.Group(); g.name = 'monster';
  const H = 1.45, Wd = 1.15, tc = new THREE.Color();
  const bg = new THREE.SphereGeometry(1, 40, 24).rotateZ(Math.PI / 2); const p = bg.attributes.position, col = new Float32Array(p.count * 3);
  const back = new THREE.Color('#27472b'), flank = new THREE.Color('#6d7f34'), belly = new THREE.Color('#d6d3a2');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (x + 1) / 2;
    let f = Math.pow(Math.sin(clamp01(t) * Math.PI * 0.93 + 0.1), 0.72); f *= 1 + 0.2 * Math.exp(-(((t - 0.8) / 0.16) ** 2)); if (t < 0.45) f = Math.max(f, 0.15);
    p.setXYZ(i, x * len / 2, y * (H / 2) * f * (y < 0 ? 1.12 : 1), z * (Wd / 2) * f);
    tc.copy(belly).lerp(flank, smooth(-0.45, 0.1, y)).lerp(back, smooth(0.15, 0.8, y)); const k = 0.92 + 0.16 * hash2(i, 3); col.set([tc.r * k, tc.g * k, tc.b * k], i * 3);
  }
  bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.computeVertexNormals();
  const scales = scalesTex().clone(); scales.needsUpdate = true; scales.repeat.set(7, 3.5);
  const body = sh(new THREE.Mesh(bg, L('#ffffff', { map: scales, vertexColors: true, emissive: '#0b1a10' }))); g.add(body);
  const gold = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc928').multiplyScalar(1.7), fog: false }), 0.8), black = L('#050505');
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), gold); e.position.set(len * 0.31, 0.3, s * 0.43); g.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10).scale(0.22, 1, 0.5), black); pu.position.set(len * 0.31 + 0.15, 0.3, s * 0.43 + s * 0.12); pu.rotation.y = -s * 0.5; g.add(pu);
    const br = sh(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.12).translate(0, 0, 0), L('#2a3a1c'))); br.position.set(len * 0.31 - 0.02, 0.52, s * 0.4); br.rotation.set(0, 0, 0.3); g.add(br);
    const wh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(len * 0.47, -0.18, s * 0.28), V(len * 0.58, -0.3, s * 0.65), V(len * 0.5, -0.85, s * 1.1), V(len * 0.32, -1.2, s * 1.2)]), 14, 0.03, 5), L('#e6dfb0')); g.add(wh);
  }
  // mouth: a dark palate on the head's underside, upper teeth, and a hinged lower jaw with teeth
  const palate = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10).scale(0.9, 0.07, 0.55), L('#7a1522', { emissive: '#2a0509' })); palate.position.set(len * 0.37, -0.17, 0); g.add(palate);
  const toothMat = L('#f1ecd5', { emissive: '#3a3a30' }), up = [], lo = [];
  for (let i = 0; i < 11; i++) {
    const u = i / 10, a = -0.72 + 1.44 * u, sz = 0.16 + 0.07 * Math.sin(u * Math.PI);
    up.push(place(new THREE.ConeGeometry(0.035, sz, 5).rotateX(Math.PI), [len * 0.485 - Math.abs(a) * 0.16, -0.2 - sz / 2, a * 0.46]));
    lo.push(place(new THREE.ConeGeometry(0.037, sz * 1.15, 5), [0.88 - Math.abs(a) * 0.2, 0.17 + sz * 0.5, a * 0.46]));
  }
  g.add(sh(new THREE.Mesh(merge(up), toothMat)));
  const jaw = new THREE.Group(); jaw.position.set(len * 0.2, -0.3, 0);
  const jg = new THREE.SphereGeometry(1, 24, 14).scale(0.78, 0.15, 0.52).translate(0.74, 0, 0), jp = jg.attributes.position, jc = new Float32Array(jp.count * 3), jcol = new THREE.Color();
  for (let i = 0; i < jp.count; i++) { jcol.copy(belly).lerp(flank, smooth(-0.1, 0.12, jp.getY(i))); const k = 0.85 + 0.15 * hash2(i, 5); jc.set([jcol.r * k, jcol.g * k, jcol.b * k], i * 3); }
  jg.setAttribute('color', new THREE.BufferAttribute(jc, 3));
  const jm = sh(new THREE.Mesh(jg, L('#ffffff', { vertexColors: true, emissive: '#101a0c' }))); jaw.add(jm);
  jaw.add(sh(new THREE.Mesh(merge(lo), toothMat)));
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.5).translate(0.62, 0.13, 0), L('#c4344a')); jaw.add(tongue);
  g.add(jaw);
  // fins and tail
  const finMat = L('#ffffff', { vertexColors: true, side: THREE.DoubleSide, emissive: '#8a3c10' });
  const fin = (pts, depth, c0, c1) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); geo.translate(0, 0, -depth / 2);
    const q = geo.attributes.position, cc = new Float32Array(q.count * 3), a = new THREE.Color(c0), b = new THREE.Color(c1), c = new THREE.Color();
    for (let i = 0; i < q.count; i++) { c.copy(a).lerp(b, clamp01(q.getY(i) / 1.1)); cc.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); return sh(new THREE.Mesh(geo, finMat));
  };
  const dors = fin([[-0.9, 0], [-0.7, 0.55], [-0.5, 0.35], [-0.25, 0.95], [-0.05, 0.5], [0.2, 1.05], [0.45, 0.55], [0.7, 0.95], [0.95, 0.12], [1.1, 0]], 0.05, '#2f6a4a', '#ff8a24'); dors.position.set(-0.1, H * 0.46, 0); g.add(dors);
  for (const s of [-1, 1]) { const pec = fin([[0, 0], [0.7, 0.18], [0.25, 0.62], [-0.45, 0.4], [-0.35, 0.05]], 0.04, '#2f6a4a', '#ff9a30'); pec.position.set(len * 0.1, -0.45, s * 0.5); pec.rotation.set(s * 0.9, s * 0.3, -0.7); pec.scale.set(1.25, -1.25, 1); g.add(pec); }
  const tail = new THREE.Group(); tail.position.set(-len * 0.45, 0, 0);
  const tf = fin([[0.2, 0], [-0.55, 0.55], [-1.2, 1.35], [-0.95, 0.4], [-1.0, 0], [-0.95, -0.4], [-1.2, -1.35], [-0.55, -0.55]], 0.06, '#2f6a4a', '#ff9a30');
  tf.geometry.translate(0, 0, 0); tail.add(tf); g.add(tail);
  g.userData.set = ({ open = 0, wag = 0 } = {}) => { jaw.rotation.z = -open; tail.rotation.y = wag; };
  return g;
}

// ================================================================ splashes
/**
 * A splash at `at` starting at t0: a flat ring that spreads, a short crown of water, droplets that fly out and fall back.
 * `power` scales the size. Every part is a function of time.
 */
export function makeSplash({ at = [0, 0, 0], t0 = 0, n = 70, power = 1, seed = 1 } = {}) {
  const g = new THREE.Group(); g.name = 'splash'; g.position.set(...at);
  const R = rng(seed);
  const ringMat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#e8f6f8', transparent: true, side: THREE.DoubleSide, fog: false }), true);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), ringMat); ring.position.y = 0.04; ring.renderOrder = 3; g.add(ring);
  const crownMat = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#dff0f2', transparent: true, side: THREE.DoubleSide, fog: false }), false);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1, 1, 18, 1, true).translate(0, 0.5, 0), crownMat); crown.renderOrder = 4; g.add(crown);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), glow(new THREE.MeshBasicMaterial({ color: '#dfeef2', fog: false }), 0.12), n); drops.frustumCulled = false;
  const D = Array.from({ length: n }, () => { const a = R() * TAU, sp = (0.7 + R() * 2.4) * power; return { vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: (2.5 + R() * 5.5) * Math.sqrt(power), s: (0.022 + R() * 0.04) * Math.sqrt(power), d: R() * 0.12 }; });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  g.userData.update = (t) => {
    const a = t - t0, on = a >= 0;
    ring.visible = on && a < 1.6; if (ring.visible) { const u = a / 1.6, r = (0.3 + 3.2 * Math.sqrt(u)) * power; ring.scale.set(r, 1, r); ringMat.opacity = (1 - u) ** 1.5; }
    crown.visible = on && a < 0.7; if (crown.visible) { const u = a / 0.7, h = (2.4 * power) * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7; crown.scale.set((0.7 + 1.1 * u) * power, Math.max(0.01, h), (0.7 + 1.1 * u) * power); crownMat.opacity = 0.42 * (1 - u * u); }
    D.forEach((d, i) => {
      const k = a - d.d; if (!on || k < 0) { sc.setScalar(0); pos.set(0, -9, 0); m.compose(pos, q, sc); drops.setMatrixAt(i, m); return; }
      const y = d.vy * k - 4.9 * k * k;
      if (y < -0.05) sc.setScalar(0); else sc.setScalar(d.s);
      m.compose(pos.set(d.vx * k, Math.max(0, y), d.vz * k), q, sc); drops.setMatrixAt(i, m);
    });
    drops.instanceMatrix.needsUpdate = true;
  };
  g.add(drops); g.userData.update(0);
  return g;
}

/** Big leaves drooping into the frame from above/aside: `boxes` = [{ x:[a,b], y:[a,b], z:[a,b], n }]; instanced, named fg- so the lens stays clear. */
export function hangingLeaves(boxes, { seed = 21 } = {}) {
  const R = rng(seed), g = new THREE.Group(); g.name = 'hanging';
  const geo = bentPlane(1.6, 1.8, 0.3), mat = L('#ffffff', { map: broadLeafTex(), alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#0d3a18' });
  const total = boxes.reduce((a, b) => a + b.n, 0), mesh = new THREE.InstancedMesh(geo, mat, total); mesh.name = 'fg-hang'; mesh.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let i = 0;
  for (const b of boxes) for (let k = 0; k < b.n; k++, i++) {
    const s = (b.s ?? 0.8) * (0.7 + R() * 0.7); e.set(Math.PI - 0.5 - R() * 0.6, R() * TAU, (R() - 0.5) * 0.6, 'YXZ'); q.setFromEuler(e);
    m.compose(V(b.x[0] + R() * (b.x[1] - b.x[0]), b.y[0] + R() * (b.y[1] - b.y[0]), b.z[0] + R() * (b.z[1] - b.z[0])), q, V(s, s, s)); mesh.setMatrixAt(i, m);
    c.setHSL(0.31 + (R() - 0.5) * 0.05, 0.5, 0.3 * (0.7 + R() * 0.5)); mesh.setColorAt(i, c);
  }
  g.add(mesh); return g;
}
