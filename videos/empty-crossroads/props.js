// Props and the one connected world for "Why Cars Keep Crashing at an Empty Crossroads". Units are metres.
// Two straight roads cross at the origin in flat farmland: x = east, z = south, y = up. No trees and no hills anywhere (the voice says so).
// NW green wheat behind the hubcap fence, NE pumpkin field, SW lavender (the new road will cross it), SE gold stubble.
// Everything that moves is a pure function of chapter time T.
import * as THREE from 'three';
import { addDaylight, blendKeepAlpha, cardTextures, CARD_H, chromeMaterial, cloudSprites, colorTex, fbm, glow, makeSky, merge, normalTex, paintedTexture, rng, roundedBox, softSprite, woodTexture } from 'cutout';

export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Piecewise value of chapter time: [[t, v, ease?], ...]; ease 'lin' | 'in' | 'out' | default smooth. */
export const track = (keys) => (t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const u = clamp01((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])), e = keys[i][2], k = e === 'lin' ? u : e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u); return lerp(keys[i - 1][1], keys[i][1], k); }
  return keys[keys.length - 1][1];
};
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const mapped = (tex, rep, o = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, ...o }); };
/** A straight bar between two points (square section w x d). */
export function bar(p, q, w = 0.06, d = w) { const A = V(...p), B = V(...q), dir = B.clone().sub(A), g = new THREE.BoxGeometry(w, dir.length(), d); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); }
const rod = (p, q, r = 0.03, seg = 8) => { const A = V(...p), B = V(...q), dir = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, dir.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
const noRay = (m) => { m.raycast = () => {}; return m; };

// ================================================================ map
export const MAP = {
  road: 3.2,                                   // half width of the asphalt
  fence: { z: -4.7, x52: -6.0, step: 0.43 },   // hubcap n hangs at x52 - (52 - n) * step
  boss: [-41.4, 7.4], bossCar: [-42.6, 6.0],
  sign: [-5.0, 4.3], bend: { x0: -36, x1: -12, z: 16 },
};
export const hubX = (n) => MAP.fence.x52 - (52 - n) * MAP.fence.step;
/** z of the bent road's centre at x (its final shape): leaves the old line at x0, runs parallel 16 m further south from x1 on. */
export const bendZ = (x) => { const u = clamp01((x - MAP.bend.x0) / (MAP.bend.x1 - MAP.bend.x0)); return MAP.bend.z * u * u * u * (u * (u * 6 - 15) + 10); };

// ================================================================ textures
const rows = (v, n, sharp = 2) => Math.pow(0.5 + 0.5 * Math.cos(v * n * TAU), sharp);
const patchTex = () => colorTex('ec-patch', 1024, 1024, (u, v) => {
  const N = 6, cx = Math.floor(u * N), wob = 0.0, cy = Math.floor(v * N + wob), k = hash(cx + 3, cy + 11), pal = [['#8fb04a', '#6f9438'], ['#d9b556', '#c49a40'], ['#8d74b8', '#6f5a9a'], ['#a9bf62', '#8aa64a'], ['#b98a4e', '#9c7340'], ['#dcc75c', '#c9a93c'], ['#7ea650', '#64903e']][Math.floor(k * 7)];
  const along = hash(cx, cy + 40) > 0.5 ? u : v, r = rows(along, 6 * 14, 1), n = fbm(u * 10, v * 10, 611, 4), fx = (u * N) % 1, fy = (v * N) % 1, edge = Math.min(fx, 1 - fx, fy, 1 - fy);
  let c = mix3(rgb(pal[1]), rgb(pal[0]), 0.25 + 0.5 * r + 0.35 * (n - 0.5)); if (edge < 0.018) c = mix3(c, rgb('#6a7a3a'), 0.7); return c;
});
const soilTex = (key, a, b, rowCol, n = 8, k = 0.6) => colorTex(key, 512, 512, (u, v, x, y) => { const f = fbm(u * 9, v * 9, 621, 4), r = rows(v, n, 1.5); let c = mix3(rgb(a), rgb(b), f); c = mix3(c, rgb(rowCol), k * r * (0.7 + 0.6 * (fbm(u * 30, v * 30, 623, 2) - 0.4))); if (hash(x, y) > 0.97) c = mix3(c, [255, 240, 200], 0.18); return c; });
const vergeTex = () => colorTex('ec-verge', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 631, 4), b = hash(x, Math.floor(y / 3)) > 0.6 ? 1 : 0; let c = mix3(rgb('#6f8f3a'), rgb('#a3b85a'), n); c = mix3(c, rgb('#4f7030'), 0.3 * b); return mix3(c, rgb('#b09a64'), 0.6 * sm(0.6, 0.74, fbm(u * 4, v * 4, 633, 3))); });
/** Old asphalt, 6.4 m across (u) by 12.8 m along (v): cracks, tar lines, patches, worn edge lines and a dashed centre line. */
const asphaltTex = (fresh = false) => paintedTexture(fresh ? 'ec-asphalt-new' : 'ec-asphalt', 512, 1024, (ctx, w, h) => {
  const im = ctx.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, n = fbm(u * 6, v * 12, 641, 4), g = hash(x, y), wear = Math.exp(-(((u - 0.27) / 0.07) ** 2)) + Math.exp(-(((u - 0.73) / 0.07) ** 2)); let l = fresh ? 74 + 16 * n + 18 * (g - 0.5) : 104 + 34 * (n - 0.5) + 26 * (g - 0.5) - 12 * wear; if (g > 0.985) l += fresh ? 30 : 44; const i = (y * w + x) * 4; d[i] = l * (fresh ? 1.0 : 1.03); d[i + 1] = l; d[i + 2] = l * (fresh ? 1.08 : 1.0); d[i + 3] = 255; }
  ctx.putImageData(im, 0, 0); const R = rng(17);
  if (!fresh) {
    ctx.lineCap = 'round'; for (let k = 0; k < 9; k++) { let x = R() * w, y = R() * h; ctx.strokeStyle = `rgba(30,28,30,${0.5 + 0.35 * R()})`; ctx.lineWidth = 2 + R() * 3.5; ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (R() - 0.5) * 90; y += 30 + R() * 50; ctx.lineTo(x, y); } ctx.stroke(); }
    for (let k = 0; k < 14; k++) { let x = R() * w, y = R() * h; ctx.strokeStyle = 'rgba(40,38,40,0.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i < 6; i++) { x += (R() - 0.5) * 44; y += (R() - 0.5) * 44; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(66,64,68,0.55)'; ctx.fillRect(w * 0.58, h * 0.2, w * 0.24, h * 0.09); ctx.fillRect(w * 0.12, h * 0.66, w * 0.2, h * 0.07);
  }
  const a = fresh ? 0.96 : 0.62, line = (x, y, ww, hh) => { ctx.fillStyle = `rgba(250,246,232,${a})`; ctx.fillRect(x, y, ww, hh); if (!fresh) { ctx.fillStyle = 'rgba(104,100,100,0.5)'; for (let k = 0; k < hh / 7; k++) ctx.fillRect(x + R() * ww, y + R() * hh, 3 + R() * 5, 2 + R() * 5); } };
  line(w * 0.045, 0, w * 0.022, h); line(w * 0.933, 0, w * 0.022, h);
  ctx.globalAlpha = 1; for (const y of [0.08, 0.58]) { const x = w * 0.487, c = fresh ? 'rgba(255,205,60,0.98)' : 'rgba(236,190,84,0.72)'; ctx.fillStyle = c; ctx.fillRect(x, h * y, w * 0.026, h * 0.26); }
});
const plainAsphalt = () => colorTex('ec-asph-plain', 512, 512, (u, v, x, y) => { const n = fbm(u * 6, v * 6, 641, 4), g = hash(x, y); let l = 102 + 34 * (n - 0.5) + 26 * (g - 0.5); if (g > 0.985) l += 44; const c = fbm(u * 16, v * 16, 645, 3); if (Math.abs(c - 0.5) < 0.012) l -= 46; return [l * 1.03, l, l]; });
const skidTex = () => paintedTexture('ec-skid', 128, 512, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); for (const x of [0.12, 0.72]) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(18,16,18,0)'); g.addColorStop(0.25, 'rgba(18,16,18,0.62)'); g.addColorStop(1, 'rgba(18,16,18,0.75)'); ctx.fillStyle = g; for (let i = 0; i < 5; i++) ctx.fillRect(w * x + i * 4.4, 0, 3, h); } }, { repeat: false });
/** One sprite sheet of plants (4 cells): wheat ears, lavender, dry stubble, verge grass with flowers. */
const plantTex = () => paintedTexture('ec-plants', 1024, 512, (ctx, W, h) => {
  ctx.clearRect(0, 0, W, h); const R = rng(23), w = W / 4, stem = (x0, y0, x1, y1, lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1); ctx.stroke(); };
  for (let i = 0; i < 30; i++) { const x = 20 + R() * (w - 40), tx = x + (R() - 0.5) * 60, ty = 40 + R() * 150, g = 120 + R() * 60; stem(x, h, tx, ty, 5, `rgb(${g * 0.72},${g},${g * 0.36})`); if (i % 2) { ctx.fillStyle = `rgb(${200 + R() * 40},${196 + R() * 34},${96 + R() * 30})`; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(tx + (k % 2 ? 5 : -5), ty + k * 9, 5, 9, 0, 0, 7); ctx.fill(); } } }
  for (let i = 0; i < 26; i++) { const x = w + 26 + R() * (w - 52), tx = x + (R() - 0.5) * 90, ty = 30 + R() * 130; stem(x * 0.6 + (w * 1.5) * 0.4, h, tx, ty + 60, 4, '#5f8048'); for (let k = 0; k < 9; k++) { const t = R(); ctx.fillStyle = t > 0.6 ? '#b79aec' : t > 0.25 ? '#8f6ed6' : '#6d4fb4'; ctx.beginPath(); ctx.ellipse(tx + (k % 2 ? 7 : -7) * (1 - k * 0.05), ty + k * 11, 8, 8, 0, 0, 7); ctx.fill(); } }
  for (let i = 0; i < 34; i++) { const x = 2 * w + 16 + R() * (w - 32), ty = 170 + R() * 170, k = R(); stem(x, h, x + (R() - 0.5) * 50, ty, 6, k > 0.5 ? '#e6c25c' : k > 0.2 ? '#cfa440' : '#a8802e'); }
  for (let i = 0; i < 40; i++) { const x = 3 * w + 16 + R() * (w - 32), ty = 120 + R() * 240, g = 110 + R() * 70; stem(x, h, x + (R() - 0.5) * 80, ty, 5, `rgb(${g * 0.75},${g},${g * 0.4})`); }
  for (let i = 0; i < 9; i++) { const x = 3 * w + 40 + R() * (w - 80), y = 90 + R() * 150, c = ['#ffffff', '#ff5a4a', '#ffd23c', '#7aa8ff'][i % 4]; stem(x, h, x, y, 4, '#6f9438'); ctx.fillStyle = c; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(k * 1.05) * 12, y + Math.sin(k * 1.05) * 12, 9, 9, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffca3a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
}, { repeat: false });
const leafTex = () => paintedTexture('ec-vine', 256, 256, (ctx, w) => { ctx.clearRect(0, 0, w, w); const R = rng(31); for (let i = 0; i < 9; i++) { const a = R() * TAU, r = R() * 74, x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r, s = 34 + R() * 22; ctx.save(); ctx.translate(x, y); ctx.rotate(R() * TAU); ctx.fillStyle = ['#4f8a35', '#66a142', '#3f7430'][i % 3]; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const t = (k / 40) * TAU, rr = s * (0.78 + 0.22 * Math.cos(t * 5)); ctx.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } ctx.fill(); ctx.strokeStyle = 'rgba(190,220,130,0.8)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos((k * TAU) / 5) * s * 0.8, Math.sin((k * TAU) / 5) * s * 0.8); ctx.stroke(); } ctx.restore(); } }, { repeat: false });

// ================================================================ crops (crossed alpha cards that sway in one wind)
const windU = { value: 0 };
function sway(mat, amp = 0.09) { mat.onBeforeCompile = (sh) => { sh.uniforms.uWind = windU; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float a = ${amp.toFixed(3)} * position.y * (sin(uWind * 1.7 + ip.x * 0.35 + ip.z * 0.22) + 0.5 * sin(uWind * 3.1 + ip.x * 0.9)); transformed.x += a; transformed.z += a * 0.6; }`); }; mat.customProgramCacheKey = () => 'ec-sway' + amp; return mat; }
/** n crossed cards using cell c of the plant sheet. */
function crossGeo(c, w, h, n = 3) { const g = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI + 0.2, p = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), uv = p.attributes.uv, nn = p.attributes.normal; for (let k = 0; k < uv.count; k++) { uv.setX(k, (c + 0.02 + 0.96 * uv.getX(k)) / 4); } p.rotateY(a); const b = p.toNonIndexed(), f = b.clone(), P2 = f.attributes.position.array, U2 = f.attributes.uv.array; for (let k = 0; k < f.attributes.position.count; k += 3) { for (let j = 0; j < 3; j++) { const t = P2[k * 3 + j]; P2[k * 3 + j] = P2[(k + 1) * 3 + j]; P2[(k + 1) * 3 + j] = t; } for (let j = 0; j < 2; j++) { const t = U2[k * 2 + j]; U2[k * 2 + j] = U2[(k + 1) * 2 + j]; U2[(k + 1) * 2 + j] = t; } } g.push(b, f); } const o = merge(g), N = o.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, 0, 1, 0); return o; }
function crop(c, list, { w = 0.6, h = 0.5, n = 3, tint = ['#ffffff', '#d8d8d8'], amp = 0.09, seed = 1 } = {}) {
  const mat = sway(new THREE.MeshLambertMaterial({ map: plantTex(), alphaTest: 0.42, side: THREE.FrontSide }), amp), m = new THREE.InstancedMesh(crossGeo(c, w, h, n), mat, Math.max(1, list.length)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Color(tint[0]), b = new THREE.Color(tint[1]), col = new THREE.Color();
  list.forEach(([x, z, s = 1], i) => { e.set(0, hash(i, seed) * TAU, 0); q.setFromEuler(e); const k = s * (0.82 + 0.4 * hash(i, seed + 1)); mx.compose(V(x, -0.02, z), q, V(k, k * (0.9 + 0.25 * hash(i, seed + 2)), k)); m.setMatrixAt(i, mx); col.lerpColors(a, b, hash(i, seed + 3)); m.setColorAt(i, col); });
  m.count = list.length; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.userData.dressing = true; m.userData.list = list; return noRay(m);
}
let pumpGeoHi = null, pumpGeoLo = null;
/** A ribbed pumpkin, about 0.5 m across, sitting on y = 0, with a stem. */
export function pumpkinGeo(lo = false) {
  if (lo ? pumpGeoLo : pumpGeoHi) return lo ? pumpGeoLo : pumpGeoHi;
  const g = new THREE.SphereGeometry(0.25, lo ? 12 : 30, lo ? 7 : 14), p = g.attributes.position, col = []; const O = new THREE.Color('#ff8a1e'), D = new THREE.Color('#d9600a');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rb = Math.abs(Math.cos(a * 5)), k = 1 - 0.13 * (1 - rb) * Math.sqrt(1 - Math.min(1, (y / 0.25) ** 2) * 0.6), dip = Math.abs(y) > 0.2 ? 0.86 : 1; p.setXYZ(i, x * k * 1.08, (y * 0.78) * dip + 0.19, z * k * 1.08); const c = D.clone().lerp(O, Math.pow(rb, 0.6)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const s = new THREE.CylinderGeometry(0.018, 0.036, 0.1, 6).translate(0.01, 0.41, 0); s.rotateZ(-0.08); const sc = new THREE.Color('#5f7a34'), n = s.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([sc.r, sc.g, sc.b], i * 3); s.setAttribute('color', new THREE.BufferAttribute(a, 3));
  const out = merge([g, s]); if (lo) pumpGeoLo = out; else pumpGeoHi = out; return out;
}
export const pumpkinMat = () => SD('#ffffff', { vertexColors: true, roughness: 0.55 });
function pumpkins(list, lo = true) { const m = new THREE.InstancedMesh(pumpkinGeo(lo), pumpkinMat(), list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); list.forEach(([x, y, z, s, rz = 0], i) => { e.set(rz * 0.7, hash(i, 3) * TAU, rz); q.setFromEuler(e); mx.compose(V(x, y, z), q, V(s, s * (0.85 + 0.3 * hash(i, 4)), s)); m.setMatrixAt(i, mx); m.setColorAt(i, new THREE.Color().setHSL(0.09 + 0.02 * hash(i, 5), 0.3 * hash(i, 6), 0.86 + 0.14 * hash(i, 7))); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }

// ================================================================ hubcaps
/** Polished steel: a neutral silver matcap with a dark horizon and a soft warm floor. */
export function steelMaterial(o = {}) { const t = paintedTexture('ec-steel', 256, 256, (ctx, w, h) => { ctx.save(); ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, 7); ctx.clip(); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6fbff'); g.addColorStop(0.36, '#b9cadb'); g.addColorStop(0.49, '#5d6674'); g.addColorStop(0.55, '#8c8a88'); g.addColorStop(0.8, '#d8ccbc'); g.addColorStop(1, '#efe2ce'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(w * 0.34, h * 0.24, w * 0.2, h * 0.07, -0.6, 0, 7); ctx.fill(); ctx.restore(); }, { repeat: false }); return new THREE.MeshMatcapMaterial({ matcap: t, ...o }); }
let hubGeo = null;
export function hubcapGeo() {
  if (hubGeo) return hubGeo;
  const prof = [[0.0, 0.052], [0.045, 0.05], [0.062, 0.036], [0.07, 0.04], [0.115, 0.03], [0.128, 0.012], [0.165, 0.016], [0.182, 0.03], [0.196, 0.022], [0.2, 0.0]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const parts = [new THREE.LatheGeometry(prof, 30).rotateX(Math.PI / 2)]; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; parts.push(new THREE.BoxGeometry(0.05, 0.016, 0.012).rotateZ(a).translate(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0.036)); }
  parts.push(new THREE.CircleGeometry(0.2, 24).rotateY(Math.PI)); hubGeo = merge(parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; return n; })); return hubGeo;
}
/** One hubcap, facing +z, centred on the origin. */
export function hubcap(tint = '#ffffff') { const g = new THREE.Group(), m = steelMaterial(); m.color = new THREE.Color(tint); const b = M(hubcapGeo(), m); b.rotation.y = Math.PI; b.scale.set(0.985, 0.985, 0.7); b.position.z = -0.004; g.add(M(hubcapGeo(), m), b); return g; }
const plateTex = () => paintedTexture('ec-plates', 1024, 1024, (ctx, W) => { const s = W / 8; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let n = 1; n <= 56; n++) { const x = ((n - 1) % 8) * s, y = Math.floor((n - 1) / 8) * s, old = 1 - n / 52; ctx.fillStyle = `rgb(${lerp(255, 206, old)},${lerp(248, 184, old)},${lerp(226, 146, old)})`; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 7; ctx.strokeRect(x + 5, y + 14, s - 10, s - 28); ctx.fillStyle = '#20181a'; ctx.font = '900 70px Montserrat, Arial, sans-serif'; ctx.fillText(String(n), x + s / 2, y + s / 2 + 4); } }, { repeat: false });
function plateGeo(n, w = 0.3) { const g = new THREE.PlaneGeometry(w, w), uv = g.attributes.uv, c = (n - 1) % 8, r = Math.floor((n - 1) / 8); for (let i = 0; i < 4; i++) uv.setXY(i, (c + uv.getX(i)) / 8, 1 - (r + 1 - (0.12 + 0.76 * uv.getY(i))) / 8); const p = g.attributes.position; for (let i = 0; i < 4; i++) p.setY(i, p.getY(i) * 0.76); return g; }
/** The fence on the north side of the old road with a hubcap and a number for every crash. api.show(n): hubcaps 1..n hang. */
function hubFence(s) {
  const F = MAP.fence, api = {}, x0 = hubX(1) - 0.5, x1 = F.x52 + 1.5, wt = woodTexture().clone(); wt.needsUpdate = true; const wd = SD('#c9a57c', { map: wt }), post = [];
  for (let x = x1; x > x0 - 0.1; x -= 2.15) post.push(box(0.15, 1.72, 0.15, x, 0.86, F.z - 0.1), new THREE.ConeGeometry(0.115, 0.1, 4).rotateY(Math.PI / 4).translate(x, 1.77, F.z - 0.1));
  const pm = M(merge(post), wd), rail = M(merge([box(x1 - x0 + 0.3, 0.13, 0.05, (x0 + x1) / 2, 1.36, F.z), box(x1 - x0 + 0.3, 0.13, 0.05, (x0 + x1) / 2, 0.62, F.z)]), wd); s.add(pm, rail);
  const n = 50, m = new THREE.InstancedMesh(hubcapGeo(), steelMaterial(), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), rust = new THREE.Color('#9a5a32'), mid = new THREE.Color('#d2b092'), wh = new THREE.Color('#ffffff'), c = new THREE.Color();
  for (let i = 0; i < n; i++) { q.setFromEuler(new THREE.Euler(0.06, 0, hash(i, 2) * TAU)); mx.compose(V(hubX(i + 1), 1.36 + 0.02 * (hash(i, 5) - 0.5), F.z + 0.05), q, V(1, 1, 1).multiplyScalar(0.92 + 0.1 * hash(i, 7))); m.setMatrixAt(i, mx); const k = i / 49; if (k < 0.55) c.lerpColors(rust, mid, k / 0.55 * (0.8 + 0.4 * hash(i, 9))); else c.lerpColors(mid, wh, (k - 0.55) / 0.45); m.setColorAt(i, c); }
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.add(m);
  const pmatt = SD('#ffffff', { map: plateTex(), roughness: 0.8 }); s.add(M(merge(Array.from({ length: n }, (_, i) => plateGeo(i + 1).translate(hubX(i + 1), 0.93, F.z + 0.035))), pmatt, false));
  api.last = [51, 52].map((k) => { const g = new THREE.Group(), h = hubcap(); h.rotation.set(0.06, 0, k); h.position.set(hubX(k), 1.36, F.z + 0.05); const p = M(plateGeo(k).translate(hubX(k), 0.93, F.z + 0.036), pmatt, false); g.add(h, p); g.userData.hub = h; g.userData.plate = p; g.visible = false; s.add(g); return g; });
  api.show = (k) => { api.last[0].visible = k >= 51; api.last[1].visible = k >= 52; };
  // a rusty bird's nest in the first hubcap: thirty years
  const nest = M(new THREE.TorusGeometry(0.1, 0.045, 6, 14).rotateX(Math.PI / 2), SD('#8a6a3c', { roughness: 1 })); nest.position.set(hubX(1), 1.47, F.z + 0.02); s.add(nest); for (const dx of [-0.04, 0.03]) { const e = M(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1.25, 1), SD('#a8dce8')); e.position.set(hubX(1) + dx, 1.5, F.z + 0.02); s.add(e); }
  // the header board at the road end
  const hb = M(roundedBox(1.06, 0.36, 0.04, 0.03), SD('#ffffff', { map: signTex('CRASHES', '#f4e6c4', '#b8301c', 'ec-crashes') })); boxUV(hb.geometry, 1.06, 0.36); hb.position.set(F.x52 + 0.92, 0.96, F.z + 0.05); s.add(hb);
  return api;
}
function signTex(text, bg, fg, key) { return paintedTexture(key, 512, 160, (ctx, w, h) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = fg; ctx.lineWidth = 9; ctx.strokeRect(10, 10, w - 20, h - 20); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let px = 96; ctx.font = `900 ${px}px Montserrat, Arial, sans-serif`; while (ctx.measureText(text).width > w - 60) { px -= 4; ctx.font = `900 ${px}px Montserrat, Arial, sans-serif`; } ctx.fillText(text, w / 2, h / 2 + 4); }, { repeat: false }); }
/** Planar uv over a w x h face (front) for extruded boxes. */
function boxUV(g, w, h) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, clamp01(p.getX(i) / w + 0.5), clamp01(p.getY(i) / h + 0.5)); return g; }

// ================================================================ cars: a solid body, a real cabin with glass, wheels that roll and steer, a dented version
const glassTex = () => paintedTexture('ec-glass', 256, 256, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(205,232,255,0.2)'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.moveTo(w * 0.1, h); ctx.lineTo(w * 0.26, h); ctx.lineTo(w * 0.56, 0); ctx.lineTo(w * 0.4, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(w * 0.34, h); ctx.lineTo(w * 0.39, h); ctx.lineTo(w * 0.69, 0); ctx.lineTo(w * 0.64, 0); ctx.fill(); }, { repeat: false });
const glassM = () => blendKeepAlpha(new THREE.MeshBasicMaterial({ map: glassTex(), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
function wheel(r = 0.42, wd = 0.27) {
  const g = new THREE.Group(), t = M(merge([new THREE.TorusGeometry(r * 0.76, r * 0.25, 10, 28).scale(1, 1, wd / (r * 0.5)), new THREE.CylinderGeometry(r * 0.72, r * 0.72, wd * 0.7, 24).rotateX(Math.PI / 2)]), SD('#1d1d22', { roughness: 0.95 })); g.add(t);
  const rim = M(new THREE.CylinderGeometry(r * 0.58, r * 0.58, wd * 0.86, 22).rotateX(Math.PI / 2), SD('#c9cdd4', { roughness: 0.4 })), caps = [1, -1].map((sd) => { const c = M(hubcapGeo(), steelMaterial()); c.scale.setScalar((r * 0.6) / 0.2); c.position.z = sd * wd * 0.42; if (sd < 0) c.rotation.y = Math.PI; g.add(c); return c; }); g.add(rim); g.userData.caps = caps; return g;
}
const PROFILES = {
  sedan: { L: 4.5, belt: 1.12, hood: 1.02, wx: [-1.36, 1.4], cab: [-1.35, 0.95, -0.95, 0.35], roof: 2.12, seat: -0.12, trunk: 1.04 },
  hatch: { L: 3.9, belt: 1.14, hood: 1.02, wx: [-1.2, 1.24], cab: [-1.72, 0.95, -1.25, 0.32], roof: 2.12, seat: -0.12, trunk: 1.14 },
  van: { L: 4.6, belt: 1.24, hood: 1.16, wx: [-1.42, 1.48], cab: [-2.12, 1.45, -2.05, 0.92], roof: 2.42, seat: 0.42, trunk: 1.24, panel: true },
  open: { L: 4.6, belt: 1.1, hood: 1.06, wx: [-1.42, 1.44], cab: [-1.05, 0.86, -1.0, 0.45], roof: 1.62, seat: -0.2, trunk: 1.06, open: true },
};
function sideShape(P) {
  const s = new THREE.Shape(), hL = P.L / 2, y0 = 0.36, R = 0.52, [wr, wf] = P.wx;
  s.moveTo(-hL + 0.06, y0 + 0.05); s.lineTo(wr - R, y0); s.absarc(wr, 0.42, R, Math.PI + 0.1, -0.1, true); s.lineTo(wf - R, y0); s.absarc(wf, 0.42, R, Math.PI + 0.1, -0.1, true); s.lineTo(hL - 0.08, y0 + 0.02);
  s.quadraticCurveTo(hL + 0.02, y0 + 0.06, hL, 0.62); s.lineTo(hL - 0.05, P.hood - 0.2); s.quadraticCurveTo(hL - 0.1, P.hood - 0.04, hL - 0.36, P.hood - 0.02);
  s.quadraticCurveTo(P.cab[1] + 0.5, P.hood + 0.05, P.cab[1], P.belt); s.lineTo(P.cab[0], P.belt); s.quadraticCurveTo(P.cab[0] - 0.4, P.trunk + 0.03, -hL + 0.2, P.trunk - 0.02); s.quadraticCurveTo(-hL, P.trunk - 0.06, -hL, P.trunk - 0.24); s.lineTo(-hL + 0.02, 0.62); s.closePath(); return s;
}
/** Push a crash dent into a body geometry: `dent` = [x, y, z, radius, depth, dirx, dirz] in car metres. */
function dentGeo(g, dents) { const n = g.clone(), p = n.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const [dx, dy, dz, r, k, ux, uz] of dents) { const d = Math.hypot(x - dx, (y - dy) * 0.8, z - dz), f = Math.max(0, 1 - d / r); if (f > 0) { const w = f * f * (3 - 2 * f) * k * (0.75 + 0.5 * hash(Math.round(x * 9), Math.round(z * 9) + Math.round(y * 9) * 7)); x += ux * w; z += uz * w; y += 0.2 * w * (hash(Math.round(x * 7), Math.round(z * 7)) - 0.35); } } p.setXYZ(i, x, y, z); } n.computeVertexNormals(); return n; }
/**
 * A car, nose toward +x, standing on y = 0. userData: body (pitch/roll it), front/rear wheel groups, seat [x, y, z] for the driver card (z on the
 * left, -z), roll(distance, steer), crash(k 0|1) swaps in the dented body, loses a hubcap and pops the bonnet.
 */
export function car({ kind = 'sedan', color = '#2f7fd6', color2 = '#fff6e4', dents = [[2.2, 0.8, 0, 1.6, 0.62, -1, 0]], lostCap = 0 } = {}) {
  const P = PROFILES[kind], g = new THREE.Group(), body = new THREE.Group(), HW = 0.9; g.name = 'car'; g.add(body);
  const paint = SD(color, { roughness: 0.3, metalness: 0.12 }), two = SD(color2, { roughness: 0.35, metalness: 0.08 }), chrome = chromeMaterial(), dark = SD('#1a1b21', { roughness: 0.8 }), trim = SD('#34343c', { roughness: 0.6 }), seatM = SD('#7a4a34', { roughness: 0.8 });
  const shell = new THREE.ExtrudeGeometry(sideShape(P), { depth: HW * 2 - 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.085, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -(HW - 0.12)); shell.computeVertexNormals();
  const b0 = M(shell, paint), b1 = M(dentGeo(shell, dents), paint); b1.visible = false; body.add(b0, b1);
  // wheel wells, floor, seats, dash
  body.add(M(merge(P.wx.map((x) => new THREE.CylinderGeometry(0.5, 0.5, 1.5, 20).rotateX(Math.PI / 2).translate(x, 0.44, 0))), dark, false));
  body.add(M(box(P.cab[1] - P.cab[0] - 0.2, 0.05, 1.62, (P.cab[0] + P.cab[1]) / 2, P.belt + 0.075, 0), trim, false));
  const L = [], add = (mat, geo, cast = true) => body.add(M(geo, mat, cast));
  add(seatM, merge([-0.42, 0.42].map((z) => roundedBox(0.16, 0.3, 0.56, 0.06).translate(P.seat - 0.36, P.belt + 0.14, z))));
  add(trim, roundedBox(0.3, 0.16, 1.6, 0.06).translate(P.cab[1] - 0.28, P.belt + 0.14, 0)); add(dark, new THREE.TorusGeometry(0.19, 0.022, 8, 24).rotateY(Math.PI / 2).rotateZ(0.45).translate(P.cab[1] - 0.52, P.belt + 0.24, -0.42));
  // bumpers, grille, lamps, plates, handles, side strip
  const hL = P.L / 2, bf = M(merge([roundedBox(0.1, 0.13, 1.8, 0.045).translate(hL + 0.14, 0.52, 0), box(0.12, 0.1, 0.1, hL + 0.08, 0.52, -0.5), box(0.12, 0.1, 0.1, hL + 0.08, 0.52, 0.5)]), chrome), br = M(merge([roundedBox(0.1, 0.13, 1.8, 0.045).translate(-hL - 0.14, 0.55, 0), box(0.12, 0.1, 0.1, -hL - 0.08, 0.55, -0.5), box(0.12, 0.1, 0.1, -hL - 0.08, 0.55, 0.5)]), chrome); body.add(bf, br);
  add(chrome, merge([box(0.05, 0.028, 0.96, hL + 0.1, 0.71, 0), box(0.05, 0.028, 0.96, hL + 0.1, 0.77, 0), box(0.05, 0.028, 0.96, hL + 0.1, 0.83, 0), box(P.L * 0.84, 0.035, 0.03, 0, 0.78, HW + 0.07), box(P.L * 0.84, 0.035, 0.03, 0, 0.78, -HW - 0.07), ...[-1, 1].map((k) => box(0.16, 0.035, 0.05, P.cab[0] + 1.1, 0.98, k * (HW + 0.07)))])); add(dark, box(0.06, 0.22, 1.0, hL + 0.065, 0.77, 0));
  const lamp = (x, y, z, r, c, e, dir) => { const m = M(new THREE.SphereGeometry(r, 16, 10).scale(0.45, 1, 1).translate(x, y, z), SD(c, { emissive: e, emissiveIntensity: 0.55, roughness: 0.25 }), false); body.add(m, M(new THREE.TorusGeometry(r * 1.06, 0.022, 8, 22).rotateY(Math.PI / 2).translate(x, y, z), chrome, false)); void dir; return m; };
  const lamps = [-0.64, 0.64].map((z) => lamp(hL + 0.075, 0.79, z, 0.135, '#fff7dc', '#fff0c0')); [-0.68, 0.68].forEach((z) => lamp(-hL - 0.085, 0.82, z, 0.1, '#d8281c', '#c01810'));
  add(two, merge([box(0.02, 0.13, 0.42, -hL - 0.1, 0.74, 0), box(0.02, 0.12, 0.38, hL + 0.2, 0.52, 0)]), false);
  // door seams
  add(trim, merge([-1, 1].flatMap((k) => [box(0.018, P.belt - 0.5, 0.02, P.cab[1] - 0.28, (P.belt + 0.5) / 2, k * (HW + 0.004)), box(0.018, P.belt - 0.5, 0.02, P.cab[1] - 1.42, (P.belt + 0.5) / 2, k * (HW + 0.004))])), false);
  // cabin: roof, pillars, glass
  const [x0, x1, r0, r1] = P.cab, yb = P.belt + 0.06, yr = P.roof, zb = HW - 0.07, zr = P.open ? HW - 0.12 : HW - 0.19, pil = [];
  const quad = (a, b, c, d) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); q.computeVertexNormals(); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); return q; };
  if (P.open) {
    for (const k of [-1, 1]) pil.push(bar([x1, yb, k * zb], [r1 + 0.1, yr, k * zr], 0.05)); pil.push(bar([r1 + 0.1, yr, -zr - 0.02], [r1 + 0.1, yr, zr + 0.02], 0.05)); add(chrome, merge(pil)); body.add(noRay(M(quad([x1, yb, -zb], [x1, yb, zb], [r1 + 0.1, yr, zr], [r1 + 0.1, yr, -zr]), glassM(), false, false)));
    add(seatM, roundedBox(0.22, 0.26, 1.5, 0.08).translate(P.cab[0] + 0.12, P.belt + 0.14, 0));
  } else {
    const mid = kind === 'van' ? 0.05 : -0.42; for (const k of [-1, 1]) { pil.push(bar([x1, yb, k * zb], [r1, yr - 0.04, k * zr], 0.085), bar([x0, yb, k * zb], [r0, yr - 0.04, k * zr], 0.1), bar([mid, yb, k * zb], [mid, yr - 0.04, k * zr], 0.075)); }
    pil.push(bar([r1, yr - 0.05, -zr], [r1, yr - 0.05, zr], 0.09), bar([r0, yr - 0.05, -zr], [r0, yr - 0.05, zr], 0.09)); add(kind === 'van' ? two : paint, merge(pil)); add(two, roundedBox(r1 - r0 + 0.16, 0.11, zr * 2 + 0.14, 0.05).translate((r0 + r1) / 2, yr, 0));
    const gl = [quad([x1, yb, -zb], [x1, yb, zb], [r1, yr - 0.05, zr], [r1, yr - 0.05, -zr]), quad([x0, yb, zb], [x0, yb, -zb], [r0, yr - 0.05, -zr], [r0, yr - 0.05, zr])];
    for (const k of [-1, 1]) if (!P.panel) gl.push(quad([x0, yb, k * zb], [x1, yb, k * zb], [r1, yr - 0.05, k * zr], [r0, yr - 0.05, k * zr])); else { gl.push(quad([mid, yb, k * zb], [x1, yb, k * zb], [r1, yr - 0.05, k * zr], [mid, yr - 0.05, k * zr])); const pn = quad([x0, yb, k * zb], [mid, yb, k * zb], [mid, yr - 0.05, k * zr], [r0, yr - 0.05, k * zr]); const pm = SD(color2, { roughness: 0.35, side: THREE.DoubleSide }); body.add(M(pn, pm)); }
    body.add(noRay(M(merge(gl), glassM(), false, false)));
  }
  // bonnet that pops open after a crash
  const bon = new THREE.Group(); bon.position.set(P.cab[1] + 0.12, P.hood + 0.02, 0); bon.add(M(roundedBox(hL - P.cab[1] - 0.42, 0.05, 1.5, 0.025).translate((hL - P.cab[1] - 0.42) / 2, 0.045, 0), paint)); bon.visible = false; body.add(bon);
  const wheels = P.wx.flatMap((x, i) => [-1, 1].map((k) => { const a = new THREE.Group(), w = wheel(); a.position.set(x, 0.42, k * (HW - 0.09)); a.add(w); a.userData = { w, front: i === 1 }; g.add(a); return a; }));
  Object.assign(g.userData, { body, wheels, seat: [P.seat, P.open ? 0.34 : 0.3 + (P.roof - 2.12), -0.42], P, belt: P.belt,
    roll: (d, steer = 0) => { for (const a of wheels) { a.userData.w.rotation.z = -d / 0.42; a.rotation.y = a.userData.front ? steer : 0; } },
    crash: (k, hood = 0.62) => { b0.visible = !k; b1.visible = !!k; bon.visible = !!k; bon.rotation.z = k ? hood : 0; bf.position.set(k ? -0.34 : 0, k ? -0.12 : 0, 0); bf.rotation.x = k ? 0.12 : 0; bf.rotation.y = k ? 0.07 : 0; lamps[lostCap % 2].visible = !k; const c = wheels[2 + (lostCap % 2)].userData.w.userData.caps; c[0].visible = c[1].visible = !k; } });
  void L; return g;
}

// ================================================================ her work truck: a cab you can ride in, nose toward +x
/** Cab numbers (truck metres): the eye point, the left windshield pillar, and the bearing from the eye to that pillar. */
export const CAB = { eye: [0.32, 1.8, -0.4], base: [1.5, 1.25, -0.94], top: [0.85, 2.28, -0.86], thick: 0.17, driver: [-0.1, 0.42, -0.42], lane: 1.5 };
{ const u = (CAB.eye[1] - CAB.base[1]) / (CAB.top[1] - CAB.base[1]), px = lerp(CAB.base[0], CAB.top[0], u), pz = lerp(CAB.base[2], CAB.top[2], u); CAB.pillar = [px, CAB.eye[1], pz]; CAB.bearing = Math.atan2(CAB.eye[2] - pz, px - CAB.eye[0]); }
export function workTruck({ face = null } = {}) {
  const g = new THREE.Group(), C = CAB, or = SD('#f0851c', { roughness: 0.34, metalness: 0.1 }), wh = SD('#fff4e0', { roughness: 0.45 }), dark = SD('#1c1d24', { roughness: 0.85 }), dash = SD('#39405a', { roughness: 0.7 }), seatM = SD('#2f8f8c', { roughness: 0.8 }), chrome = chromeMaterial(); g.name = 'truck';
  const add = (geo, mat, cast = true) => { const m = M(geo, mat, cast); g.add(m); return m; };
  // hood, grille, bumper, lamps
  add(roundedBox(1.3, 0.58, 1.84, 0.16).translate(2.12, 0.93, 0), or); add(roundedBox(0.12, 0.5, 1.5, 0.05).translate(2.78, 0.9, 0), dark); add(merge([0, 1, 2, 3].map((i) => box(0.05, 0.04, 1.36, 2.86, 0.74 + i * 0.1, 0))), chrome); add(roundedBox(0.2, 0.22, 2.0, 0.08).translate(2.86, 0.5, 0), chrome);
  for (const z of [-0.72, 0.72]) { add(new THREE.SphereGeometry(0.15, 16, 12).scale(0.5, 1, 1).translate(2.84, 1.0, z), SD('#fff7dc', { emissive: '#fff0c0', emissiveIntensity: 0.6 }), false); add(new THREE.TorusGeometry(0.16, 0.025, 8, 22).rotateY(Math.PI / 2).translate(2.84, 1.0, z), chrome, false); }
  // lower body, floor, doors (thin separate panels, so the lens inside the cab is never "inside" a solid)
  add(box(2.3, 0.1, 1.84, 0.35, 0.55, 0), dark); for (const k of [-1, 1]) { add(box(2.3, 0.72, 0.09, 0.36, 0.89, k * 0.95), or); add(box(1.5, 0.09, 0.012, 0.3, 0.98, k * 1.0), wh, false); add(box(0.18, 0.04, 0.05, -0.35, 1.12, k * 1.015), chrome, false); add(box(2.32, 0.07, 0.13, 0.36, 1.26, k * 0.94), or); }
  add(box(0.08, 0.75, 1.86, -0.8, 0.9, 0), or); add(box(0.08, 0.3, 1.8, -0.8, 2.12, 0), or); for (const k of [-1, 1]) add(box(0.1, 1.05, 0.14, -0.8, 1.76, k * 0.86), or);
  // windshield frame: the two pillars (the left one is the story), header, roof, visor
  for (const k of [-1, 1]) add(bar([C.base[0], C.base[1], k * -C.base[2]], [C.top[0], C.top[1], k * -C.top[2]], 0.1, C.thick), or).name = k < 0 ? 'pillar' : 'pillar-right';
  add(box(0.12, 0.1, 1.8, C.top[0], C.top[1], 0), or); add(roundedBox(1.86, 0.1, 1.9, 0.05).translate(0.04, 2.36, 0), SD('#f0851c', { roughness: 0.7 })); add(box(1.6, 0.02, 1.68, 0.04, 2.29, 0), SD('#f3e4c8'), false);
  const bc = add(new THREE.CylinderGeometry(0.13, 0.16, 0.16, 16).translate(0.62, 2.49, 0), SD('#ffb020', { emissive: '#ff9010', emissiveIntensity: 0.9 })); g.userData.beacon = bc;
  // dash, gauges, wheel, seat
  add(roundedBox(0.46, 0.3, 1.76, 0.08).translate(1.36, 1.1, 0), dash); add(roundedBox(0.5, 0.06, 1.8, 0.03).translate(1.38, 1.27, 0), or);
  const gt = paintedTexture('ec-gauge', 256, 128, (ctx, w, h) => { ctx.fillStyle = '#20263a'; ctx.fillRect(0, 0, w, h); for (const x of [66, 190]) { ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(x, 64, 48, 0, 7); ctx.fill(); ctx.strokeStyle = '#20263a'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.8 + i * 0.175); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 34, 64 + Math.sin(a) * 34); ctx.lineTo(x + Math.cos(a) * 45, 64 + Math.sin(a) * 45); ctx.stroke(); } } }, { repeat: false });
  const ga = add(new THREE.PlaneGeometry(0.44, 0.22).rotateY(-Math.PI / 2).translate(1.125, 1.13, -0.4), SD('#ffffff', { map: gt, emissive: '#ffffff', emissiveMap: gt, emissiveIntensity: 0.3 }), false); void ga;
  const nd = new THREE.Group(); nd.position.set(1.115, 1.13, -0.51); nd.add(M(box(0.006, 0.075, 0.01, 0, 0.034, 0), SD('#e02818', { emissive: '#e02818', emissiveIntensity: 0.6 }), false)); g.add(nd);
  const sw = new THREE.Group(); sw.position.set(0.98, 1.3, -0.4); sw.rotation.z = 0.42; const wr = new THREE.Group(); sw.add(wr); wr.add(M(new THREE.TorusGeometry(0.2, 0.022, 10, 34).rotateY(Math.PI / 2), dark), M(merge([box(0.03, 0.035, 0.38), box(0.03, 0.19, 0.035, 0, -0.095, 0), new THREE.CylinderGeometry(0.05, 0.05, 0.05, 14).rotateZ(Math.PI / 2)]), dark)); g.add(sw); g.add(M(rod([1.0, 1.3, -0.4], [1.3, 1.14, -0.4], 0.03), dark));
  add(roundedBox(0.52, 0.2, 1.6, 0.08).translate(-0.4, 0.86, 0), seatM); add(roundedBox(0.16, 0.72, 1.6, 0.07).translate(-0.68, 1.2, 0), seatM);
  // clip-on mirror: shows her eyes while we look out of the windshield
  if (face) { const mg = new THREE.Group(); mg.position.set(1.0, 2.13, -0.36); mg.rotation.y = -Math.PI / 2 - 0.05; mg.scale.setScalar(0.74); const fr = M(roundedBox(0.5, 0.2, 0.04, 0.05), dark, false); const mat = new THREE.MeshBasicMaterial({ color: '#f4f4f4', side: THREE.DoubleSide }), pl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17), mat), uv = pl.geometry.attributes.uv; const bgM = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17).translate(0, 0, 0.001), new THREE.MeshBasicMaterial({ color: '#a9c8e4', side: THREE.DoubleSide })); const cw = 512, ch = CARD_H, u0 = (256 - 205) / cw, u1 = (256 + 205) / cw, yc = 256 + 40 + 194 - 26, hh = 76, v0 = 1 - (yc + hh) / ch, v1 = 1 - (yc - hh) / ch; for (let i = 0; i < 4; i++) uv.setXY(i, lerp(u1, u0, uv.getX(i)), lerp(v0, v1, uv.getY(i))); mat.transparent = false; mat.alphaTest = 0.4; bgM.position.z = 0.024; pl.position.z = 0.027; mg.add(fr, bgM, pl, M(rod([0, 0.08, 0.0], [0, 0.2, 0.04], 0.012), dark, false)); mg.children.forEach((c) => { c.userData.mirror = true; }); g.add(mg); let cur = ''; g.userData.mirror = mg; g.userData.face = (expr, marks) => { const k = expr + (marks?.turn ?? ''); if (k === cur) return; cur = k; mat.map = cardTextures(face, 'stand', expr, marks || {}).map; mat.needsUpdate = true; }; g.userData.face('neutral', { turn: 0 }); }
  // glass
  { const q = new THREE.BufferGeometry(), B = C.base, T2 = C.top; q.setAttribute('position', new THREE.Float32BufferAttribute([B[0], B[1], -B[2], B[0], B[1], B[2], T2[0], T2[1], T2[2], B[0], B[1], -B[2], T2[0], T2[1], T2[2], T2[0], T2[1], -T2[2]], 3)); q.computeVertexNormals(); const m = noRay(M(q, glassM(), false, false)); m.material.opacity = 0.0; m.visible = false; g.add(m); }
  // bed with sides, cones, sign poles, a tool box
  add(box(1.9, 0.09, 1.84, -1.8, 0.8, 0), dark); for (const k of [-1, 1]) add(roundedBox(1.92, 0.5, 0.1, 0.03).translate(-1.8, 1.04, k * 0.93), or); add(roundedBox(0.1, 0.5, 1.9, 0.03).translate(-2.74, 1.04, 0), or); add(roundedBox(0.16, 0.18, 1.9, 0.06).translate(-2.86, 0.56, 0), chrome);
  for (const z of [-0.5, 0.15]) { add(new THREE.ConeGeometry(0.17, 0.55, 16).translate(-2.3, 1.13, z), SD('#ff5a1c')); add(new THREE.CylinderGeometry(0.105, 0.125, 0.09, 16).translate(-2.3, 1.13, z), wh, false); } add(roundedBox(0.5, 0.36, 0.9, 0.04).translate(-1.25, 1.02, 0.35), SD('#2f7fd6'));
  // wheels and arches
  const wheels = [[-1.8, 0], [1.95, 1]].flatMap(([x, f]) => [-1, 1].map((k) => { const a = new THREE.Group(), w = wheel(0.46, 0.3); a.position.set(x, 0.46, k * 0.86); a.add(w); a.userData = { w, front: !!f }; g.add(a); g.add(M(new THREE.TorusGeometry(0.55, 0.06, 8, 20, Math.PI).translate(x, 0.5, k * 0.98), dark, false)); return a; }));
  Object.assign(g.userData, { wheels, sw: wr, needle: nd, roll: (d, steer = 0) => { for (const a of wheels) { a.userData.w.rotation.z = -d / 0.46; a.rotation.y = a.userData.front ? steer : 0; } wr.rotation.x = steer * 3; }, speed: (k) => { nd.rotation.x = 1.9 - 3.4 * k; } });
  return g;
}

// ================================================================ the tractor, nose toward +x, loaded with pumpkins
export function tractor() {
  const g = new THREE.Group(), gr = SD('#2f9e58', { roughness: 0.38, metalness: 0.08 }), ye = SD('#ffd23c', { roughness: 0.5 }), dark = SD('#1c1d24', { roughness: 0.9 }), wt = woodTexture().clone(); wt.needsUpdate = true; const wd = SD('#cfa070', { map: wt }), chrome = chromeMaterial(); g.name = 'tractor';
  const add = (geo, mat, cast = true) => { const m = M(geo, mat, cast); g.add(m); return m; };
  add(roundedBox(1.5, 0.6, 0.72, 0.14).translate(1.0, 1.12, 0), gr); add(roundedBox(0.1, 0.52, 0.62, 0.04).translate(1.76, 1.1, 0), dark); add(merge([0, 1, 2, 3].map((i) => box(0.04, 0.035, 0.54, 1.82, 0.94 + i * 0.1, 0))), ye); add(box(2.6, 0.24, 0.42, 0.2, 0.72, 0), dark); add(box(1.3, 0.05, 0.03, 1.0, 1.2, 0.37), ye, false); add(box(1.3, 0.05, 0.03, 1.0, 1.2, -0.37), ye, false);
  for (const z of [-0.24, 0.24]) add(new THREE.SphereGeometry(0.1, 12, 10).scale(0.5, 1, 1).translate(1.8, 1.36, z), SD('#fff7dc', { emissive: '#fff0c0', emissiveIntensity: 0.6 }), false);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 10).translate(1.15, 1.75, 0.2), chrome); add(new THREE.CylinderGeometry(0.075, 0.06, 0.1, 10).translate(1.15, 2.14, 0.2), dark);
  add(new THREE.TorusGeometry(0.19, 0.022, 8, 24).rotateY(Math.PI / 2).rotateZ(0.6).translate(0.3, 1.5, 0), dark); add(rod([0.32, 1.5, 0], [0.6, 1.2, 0], 0.025), dark);
  add(roundedBox(0.5, 0.12, 0.56, 0.05).translate(-0.3, 1.0, 0), dark); add(roundedBox(0.1, 0.5, 0.56, 0.05).translate(-0.56, 1.26, 0), dark);
  // big rear wheels with lugs, mudguards, small front wheels
  const wheels = []; const big = (x, z, r, w2, lug) => { const a = new THREE.Group(), w = new THREE.Group(); w.add(M(new THREE.TorusGeometry(r * 0.76, r * 0.25, 10, 30).scale(1, 1, w2 / (r * 0.5)), dark), M(new THREE.CylinderGeometry(r * 0.6, r * 0.6, w2 * 0.66, 24).rotateX(Math.PI / 2), ye), M(new THREE.CylinderGeometry(r * 0.2, r * 0.2, w2 * 0.9, 12).rotateX(Math.PI / 2), dark)); const lg = []; for (let i = 0; i < lug; i++) { const t = (i / lug) * TAU; lg.push(box(0.1, 0.07, w2 * 0.92).rotateX(0).translate(0, r * 0.985, 0).rotateZ(t)); } w.add(M(merge(lg), dark)); a.position.set(x, r, z); a.add(w); a.userData = { w, r }; g.add(a); wheels.push(a); };
  for (const k of [-1, 1]) { big(-0.72, k * 0.72, 0.8, 0.42, 18); big(1.3, k * 0.6, 0.44, 0.26, 14); add(new THREE.CylinderGeometry(0.94, 0.94, 0.44, 22, 1, true, -0.2, 2.2).rotateX(Math.PI / 2).translate(-0.72, 0.8, k * 0.74), SD('#2f9e58', { side: THREE.DoubleSide, roughness: 0.4 })); }
  // the crate of pumpkins behind the seat, and a bucket of them in front
  const cx = -1.45, by = 0.98; add(box(1.25, 0.08, 1.84, cx, by, 0), wd); for (const k of [-1, 1]) for (const y of [0.18, 0.4, 0.62]) add(box(1.3, 0.15, 0.05, cx, by + y, k * 0.94), wd); for (const x of [-0.65, 0.65]) for (const y of [0.18, 0.4, 0.62]) add(box(0.05, 0.15, 1.88, cx + x, by + y, 0), wd); for (const x of [-0.62, 0.62]) for (const k of [-1, 1]) add(box(0.08, 0.86, 0.08, cx + x, by + 0.4, k * 0.9), wd);
  const L = []; for (let i = 0; i < 46; i++) { const lay = i < 14 ? 0 : i < 26 ? 1 : i < 38 ? 2 : 3, a = hash(i, 1), b = hash(i, 2), sp = [1, 1, 0.92, 0.55][lay]; L.push([cx + (a - 0.5) * 1.0 * sp, by + 0.06 + lay * 0.27, (b - 0.5) * 1.5 * sp, 0.86 + 0.36 * hash(i, 3), (hash(i, 4) - 0.5) * 1.1]); }
  const load = pumpkins(L, false); g.add(load);
  const FR = []; for (let i = 0; i < 9; i++) FR.push([2.12 + (hash(i, 11) - 0.5) * 0.26, 0.62 + (i > 5 ? 0.26 : 0), (i % 6 - 2.5) * 0.28 * (i > 5 ? 1.6 : 1) + (i > 5 ? 0.2 : 0), 0.8 + 0.2 * hash(i, 12), (hash(i, 13) - 0.5)]); add(roundedBox(0.62, 0.1, 1.76, 0.04).translate(2.1, 0.56, 0), gr); add(box(0.06, 0.3, 1.76, 2.4, 0.68, 0), gr); const fl = pumpkins(FR, false); g.add(fl);
  Object.assign(g.userData, { wheels, load, frontLoad: fl, seat: [-0.28, 0.72, 0], roll: (d) => { for (const a of wheels) a.userData.w.rotation.z = -d / a.userData.r; } });
  return g;
}

// ================================================================ signs, arch, barrier
const stopTex = () => paintedTexture('ec-stop', 512, 512, (ctx, w) => { const c = w / 2, oct = (r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } ctx.closePath(); }; ctx.clearRect(0, 0, w, w); oct(254); ctx.fillStyle = '#fff'; ctx.fill(); oct(232); ctx.fillStyle = '#d6201c'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 158px Montserrat, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STOP', c, c + 8); }, { repeat: false });
/** A stop sign on a post facing -x (toward the cars from the west), foot at the origin. d = plate size, h = plate centre height. */
export function stopSign(d = 0.8, h = 1.9) { const g = new THREE.Group(), r = d / 2 / Math.cos(Math.PI / 8); g.add(M(new THREE.CylinderGeometry(0.035 * (0.6 + d * 0.5), 0.035 * (0.6 + d * 0.5), h + d * 0.3, 10).translate(0.05, (h + d * 0.3) / 2, 0), SD('#b8bec8', { roughness: 0.5, metalness: 0.2 }))); const pl = M(new THREE.CylinderGeometry(r, r, 0.03, 8).rotateY(Math.PI / 8).rotateZ(Math.PI / 2).translate(0, h, 0), SD('#c8ccd4')); g.add(pl); const f = M(new THREE.PlaneGeometry(d * 1.0, d * 1.0).rotateY(-Math.PI / 2).translate(-0.02, h, 0), SD('#ffffff', { map: stopTex(), alphaTest: 0.5, roughness: 0.45, emissive: '#ffffff', emissiveMap: stopTex(), emissiveIntensity: 0.42 }), false); g.add(f); g.userData.face = f; return g; }
/** An arch of flashing amber lights over the west arm, facing west. userData.on(k, T): k 0..1 power. */
export function lightArch() {
  const g = new THREE.Group(), st = SD('#3a3f4c', { roughness: 0.6 }), ye = SD('#ffcf2e', { roughness: 0.5 }), W2 = 3.75; g.add(M(merge([box(0.2, 4.7, 0.2, 0, 2.35, -W2), box(0.2, 4.7, 0.2, 0, 2.35, W2), box(0.24, 1.0, W2 * 2 + 0.3, 0, 4.6, 0)]), st)); const st2 = paintedTexture('ec-hazard', 512, 64, (ctx, w, h) => { ctx.fillStyle = '#ffcf2e'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#17171c'; for (let i = -1; i < 17; i++) { ctx.beginPath(); ctx.moveTo(i * 32, h); ctx.lineTo(i * 32 + 16, h); ctx.lineTo(i * 32 + 48, 0); ctx.lineTo(i * 32 + 32, 0); ctx.fill(); } });
  for (const y of [4.17, 5.03]) g.add(M(new THREE.PlaneGeometry(W2 * 2 + 0.3, 0.14).rotateY(-Math.PI / 2).translate(-0.13, y, 0), SD('#ffffff', { map: st2, emissive: '#ffffff', emissiveMap: st2, emissiveIntensity: 0.35 }), false)); void ye;
  const wt = paintedTexture('ec-stoparch', 1024, 128, (ctx, w, h) => { ctx.fillStyle = '#17171c'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ff4a2a'; ctx.font = '900 92px Montserrat, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STOP  STOP  STOP', w / 2, h / 2 + 6); }, { repeat: false });
  const txt = M(new THREE.PlaneGeometry(6.6, 0.62).rotateY(-Math.PI / 2).translate(-0.135, 4.6, 0), SD('#ffffff', { map: wt, emissive: '#ffffff', emissiveMap: wt, emissiveIntensity: 0 }), false); g.add(txt);
  const pos = [[5.3, -3.3], [5.3, -1.1], [5.3, 1.1], [5.3, 3.3], [3.5, -W2], [3.5, W2], [2.4, -W2], [2.4, W2]], bulbs = pos.map(([y, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), glow(new THREE.MeshBasicMaterial({ color: '#7a4a10' }), 0.9)); m.position.set(-0.12, y, z); g.add(m); return m; }), on = new THREE.Color(2.4, 1.25, 0.2), off = new THREE.Color('#7a4a10');
  g.userData.on = (k, T) => { txt.material.emissiveIntensity = k * (Math.sin(T * 13) > 0 ? 1.6 : 0.5); bulbs.forEach((b, i) => { const f = Math.sin(T * 13 + (i % 2) * Math.PI) > 0; b.material.color.copy(off).lerp(on, k * (f ? 1 : 0.1)); }); }; return g;
}
/** A plank barrier across the old road: two trestles and a striped plank reading CLOSED, facing west (-x). userData.smash(u): 0 whole .. seconds after the hit. */
export function barrier(seed = 1) {
  const g = new THREE.Group(), wt = woodTexture().clone(); wt.needsUpdate = true; const wd = SD('#d8b088', { map: wt }), tx = paintedTexture('ec-closed', 1024, 128, (ctx, w, h) => { ctx.fillStyle = '#fff4e0'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d6301c'; for (let i = 0; i < 12; i++) if (i < 3 || i > 8) { ctx.beginPath(); ctx.moveTo(i * 85, h); ctx.lineTo(i * 85 + 44, h); ctx.lineTo(i * 85 + 84, 0); ctx.lineTo(i * 85 + 40, 0); ctx.fill(); } ctx.fillStyle = '#20181a'; ctx.font = '900 104px Montserrat, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CLOSED', w / 2, h / 2 + 6); }, { repeat: false });
  const parts = []; const mk = (geo, mat, x, y, z) => { const m = M(geo, mat); m.position.set(x, y, z); m.userData.home = [x, y, z]; g.add(m); parts.push(m); return m; };
  const half = (sd) => { const a = new THREE.BoxGeometry(0.05, 0.36, 2.9), uv = a.attributes.uv, n = a.attributes.normal, p = a.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(n.getX(i)) > 0.5) { const q = (sd < 0 ? 0 : 0.5) + 0.5 * (p.getZ(i) / 2.9 + 0.5); uv.setXY(i, n.getX(i) < 0 ? q : 1 - q, p.getY(i) / 0.36 + 0.5); } else uv.setXY(i, 0.01, 0.95); return a; };
  mk(half(-1), SD('#ffffff', { map: tx }), 0, 1.05, -1.45); mk(half(1), SD('#ffffff', { map: tx }), 0, 1.05, 1.45); mk(new THREE.BoxGeometry(0.05, 0.2, 5.8), wd, 0, 0.6, 0);
  for (const k of [-1, 1]) for (const a of [-1, 1]) mk(bar([a * 0.42, -0.62, 0], [0, 0.62, 0], 0.09), wd, 0, 0.62, k * 2.4);
  g.userData.smash = (u, side = 0, low = false) => { parts.forEach((m, i) => { const [x, y, z] = m.userData.home; if (u <= 0) { m.position.set(x, y, z); m.rotation.set(0, 0, 0); m.visible = true; return; } const dn = low && (i < 3 || z > 0), vx = (dn ? 11 : 7) + 6 * hash(i, seed), vy = dn ? 0.7 + 0.9 * hash(i, seed + 1) : 3.2 + 3 * hash(i, seed + 1), vz = (side || (z > 0 ? 1 : z < 0 ? -1 : hash(i, 8) - 0.5)) * (2.5 + 3 * hash(i, seed + 2)), yy = y + vy * u - 4.9 * u * u; m.position.set(x + vx * u, Math.max(0.06, yy), z + vz * u); const k = yy > 0.06 ? u : Math.min(u, (vy + Math.sqrt(vy * vy + 19.6 * y)) / 9.8); m.rotation.set(5 * k * (hash(i, 3) - 0.3), 6 * k * (hash(i, 4) - 0.5), 7 * k); }); }; return g;
}

// ================================================================ hand tools and small things
export function broom() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.014, 0.014, 1.15, 10).translate(0, 0.42, 0), SD('#c89458'))); const b = new THREE.Group(); b.add(M(roundedBox(0.4, 0.06, 0.08, 0.02).translate(0, 0.99, 0), SD('#d6402c')), M(merge(Array.from({ length: 26 }, (_, i) => bar([-0.18 + (i % 13) * 0.03, 1.0, i < 13 ? -0.02 : 0.02], [-0.21 + (i % 13) * 0.035, 1.15, i < 13 ? -0.035 : 0.035], 0.014))), SD('#e8cc82'))); g.add(b); return g; }
export function mallet() { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 10).translate(0, 0.26, 0), SD('#c89458')), M(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 16).rotateZ(Math.PI / 2).translate(0, 0.6, 0), SD('#4a4e5a', { roughness: 0.5 }))); return g; }
/** Field binoculars held at the eyes (tubes along +z). */
export function binoculars() { const g = new THREE.Group(), m = SD('#2a2a30', { roughness: 0.4, metalness: 0.4 }), rim = SD('#b0b0b8', { metalness: 0.5, roughness: 0.3 }), glass = SD('#7ab8f0', { roughness: 0.05, emissive: '#2a5a90', emissiveIntensity: 0.4 }); for (const x of [-0.1, 0.1]) { g.add(M(new THREE.CylinderGeometry(0.068, 0.084, 0.24, 18).rotateX(Math.PI / 2).translate(x, 0, 0), m), M(new THREE.TorusGeometry(0.084, 0.013, 8, 22).translate(x, 0, 0.12), rim), M(new THREE.CircleGeometry(0.076, 20).translate(x, 0, 0.123), glass, false)); } g.add(M(new THREE.BoxGeometry(0.12, 0.04, 0.1), m)); g.userData.grips = [[-0.155, -0.075], [0.155, -0.075]]; return g; }
/** The pink slip the boss slaps on the fence post. */
export function pinkSlip() { const t = paintedTexture('ec-slip', 384, 480, (ctx, w, h) => { ctx.fillStyle = '#ff8fb4'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#b8285a'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28); ctx.fillStyle = '#7a1438'; ctx.textAlign = 'center'; ctx.font = '900 92px Montserrat, Arial, sans-serif'; ctx.fillText('FIRED?', w / 2, 150); ctx.fillRect(56, 206, w - 112, 12); ctx.fillRect(56, 254, w - 112, 12); ctx.fillRect(56, 302, w - 180, 12); ctx.font = '900 54px Montserrat, Arial, sans-serif'; ctx.fillText('1 MORE', w / 2, 396); ctx.fillText('CRASH', w / 2, 448); }, { repeat: false }); const g = new THREE.Group(); g.add(M(new THREE.BoxGeometry(0.44, 0.55, 0.012), [SD('#ff8fb4'), SD('#ff8fb4'), SD('#ff8fb4'), SD('#ff8fb4'), SD('#ffffff', { map: t }), SD('#ff8fb4')])); return g; }
/** Her work glove, thumb up along +y, about 0.24 m tall: held close to the lens the thumb covers the moon. */
export function bigThumb() {
  const g = new THREE.Group(), k = SD('#ffb02e', { roughness: 0.8 }), d = SD('#d9801a', { roughness: 0.85 }), ink = new THREE.MeshBasicMaterial({ color: '#1d1a1e', side: THREE.BackSide }), parts = [];
  parts.push(new THREE.CapsuleGeometry(0.024, 0.062, 8, 20).rotateZ(0.06).translate(-0.014, 0.075, 0.004));                                  // thumb
  parts.push(new THREE.SphereGeometry(0.036, 18, 14).scale(1.0, 0.9, 0.95).translate(-0.012, 0.026, 0));                                     // its base
  parts.push(roundedBox(0.1, 0.112, 0.062, 0.028).translate(0.012, -0.036, -0.008));                                                          // palm
  for (let i = 0; i < 4; i++) parts.push(new THREE.CapsuleGeometry(0.0165, 0.052, 6, 14).rotateZ(Math.PI / 2).translate(0.012, 0.008 - i * 0.0285, 0.034));   // curled fingers
  parts.forEach((p, n) => { g.add(M(p, k, false)); if (n === 2) { const o = p.clone().translate(-0.012, 0.036, 0.008).scale(1.075, 1.07, 1.05).translate(0.012, -0.036, -0.009); g.add(new THREE.Mesh(o, ink)); return; } const o = p.clone(), P = o.attributes.position; o.computeVertexNormals(); const N = o.attributes.normal; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * 0.0042, P.getY(i) + N.getY(i) * 0.0042, P.getZ(i) + N.getZ(i) * 0.0042); g.add(new THREE.Mesh(o, ink)); });
  g.scale.setScalar(0.88); g.add(M(new THREE.TorusGeometry(0.025, 0.0022, 6, 22).rotateX(Math.PI / 2).translate(-0.0125, 0.06, 0.004), d, false)); g.add(M(roundedBox(0.112, 0.026, 0.072, 0.012).translate(0.014, -0.106, -0.008), d, false));
  g.add(M(new THREE.CylinderGeometry(0.042, 0.054, 0.3, 20).translate(0.016, -0.262, -0.012), SD('#1f9a94', { roughness: 0.85 }), false)); return g;
}

// ================================================================ effects
export function steam({ at, on = () => 1, n = 26, rise = 5, spread = 1.5, size = 1.1, life = 3, color = '#d9dfee', opacity = 0.34, wind = [0.6, -0.6], seed = 3 }) {
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: false, side: THREE.DoubleSide, depthWrite: false })), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); m.frustumCulled = false; m.renderOrder = 6;
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V(0, 0, 1), r = new THREE.Quaternion();
  m.userData.step = (T, w) => { const k = on(T); m.visible = k > 0.01; if (!m.visible) return; q.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const u = (hash(i, seed) + T / life) % 1, a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)), kk = Math.sqrt(u), p = at(T, i); const sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * (0.35 + 2.1 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * k; r.setFromAxisAngle(z, a); mx.compose(V(p[0] + Math.cos(a) * spread * kk * rr + wind[0] * u * u * 2, p[1] + rise * u, p[2] + Math.sin(a) * spread * kk * rr + wind[1] * u * u * 2), r.premultiply(q), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return noRay(m);
}
/** One-shot burst at T0: glass shards and bits of trim fly out and stay on the road; a puff of dust; a short comic impact star. */
export function crashBurst({ at, T0, n = 70, dir = [0.4, 0.2], seed = 1, colors = ['#cfeaff', '#ffffff', '#ffd86a', '#5a5f6c'], star = true, reach = 1, lift = 1, puff: pf = 1 }) {
  const g = new THREE.Group(), geo = new THREE.TetrahedronGeometry(0.07), m = new THREE.InstancedMesh(geo, SD('#ffffff', { roughness: 0.25, flatShading: true }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(colors[i % colors.length])); g.add(noRay(m));
  const st = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r = i % 2 ? 0.52 : 1 + 0.35 * hash(i, 3); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return s; })()), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.3), side: THREE.DoubleSide, fog: false }), 0.4)); const st2 = new THREE.Mesh(st.geometry, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, fog: false })); st2.scale.setScalar(0.62); st2.position.z = 0.02; st.add(st2); noRay(st); noRay(st2); g.add(st);
  const puff = steam({ at: () => [at[0], 0.3, at[2]], n: 22, rise: 2.2 * Math.max(0.3, pf), spread: 2.6 * pf, size: 1.2 * pf, life: 1.1, color: '#e6d8c0', opacity: 0.5, wind: [0.3, 0], seed: seed + 5, on: (T) => sm(T0 - 0.02, T0 + 0.08, T) * (1 - sm(T0 + 0.5, T0 + 1.3, T)) }); g.add(puff);
  g.userData.step = (T, w) => { const u0 = T - T0; m.visible = u0 > 0; st.visible = star && u0 > 0 && u0 < 0.2; if (st.visible) { st.position.set(at[0], at[1] + 0.35, at[2]); st.quaternion.copy(w.camera.quaternion); st.rotateZ(u0 * 3); st.scale.setScalar(0.5 + 1.5 * Math.min(1, u0 / 0.08) * (1 - Math.max(0, (u0 - 0.12) / 0.08))); }
    if (m.visible) for (let i = 0; i < n; i++) { const a = hash(i, seed) * TAU, v = (1.6 + 5.4 * hash(i, seed + 1)) * reach, vy = (2 + 5.5 * hash(i, seed + 2)) * lift, fl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * at[1])) / 9.8, u = Math.min(u0, fl), sl = u0 > fl ? 0.25 * v * (1 - Math.exp(-(u0 - fl) * 5)) / 5 : 0, x = at[0] + (Math.cos(a) * v + dir[0] * 4) * u + Math.cos(a) * sl, z = at[2] + (Math.sin(a) * v + dir[1] * 4) * u + Math.sin(a) * sl, y = Math.max(0.03, at[1] + vy * u - 4.9 * u * u); e.set(9 * u * hash(i, 5) + i, 8 * u * hash(i, 6), 7 * u); q.setFromEuler(e); const s = 0.5 + 1.0 * hash(i, seed + 4); mx.compose(V(x, y, z), q, V(s, s * 0.5, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; puff.userData.step(T, w); };
  return g;
}
/** Something heavy lands at T0: earth jumps, a low roll of dust goes out, the clods stay where they fell. `r` = size of the hit in metres. */
export const thud = ({ at: [x, z], T0, r = 0.5, n = 24, seed = 1, colors = ['#7a5a3a', '#5e4630', '#94b450', '#b08a5c'] }) => crashBurst({ at: [x, 0.1, z], T0, n, seed, colors, star: false, reach: 0.55 * r, lift: 0.3 + 0.35 * r, dir: [0, 0], puff: 0.75 * r });
/** A pumpkin that falls and bursts at T0: wet pulp splashes flat, shell pieces fly and rock to rest, seeds scatter; all of it stays. */
export function burstPumpkin({ at: [x, z], T0, seed = 1, fall = 0.6, size = 1 }) {
  const g = new THREE.Group(), whole = M(pumpkinGeo(), pumpkinMat()), skin = SD('#f07a18', { roughness: 0.55 }), pulp = SD('#ffb23e', { roughness: 0.3, side: THREE.DoubleSide }), pt = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, r = (i % 2 ? 0.26 + 0.1 * hash(i, seed) : 0.46 + 0.3 * hash(i, seed + 1)) * size; return V(Math.cos(a) * r, Math.sin(a) * r, 0); });
  const blob = M(new THREE.ShapeGeometry(new THREE.Shape(new THREE.CatmullRomCurve3(pt, true).getPoints(70).map((p) => new THREE.Vector2(p.x, p.y)))).rotateX(-Math.PI / 2), pulp, false); blob.position.set(x, 0.022, z); blob.receiveShadow = true; whole.scale.setScalar(size); g.add(whole, blob);
  const bits = Array.from({ length: 6 }, (_, i) => { const c = new THREE.Group(), geo = new THREE.SphereGeometry(0.25 * size, 7, 7, 0, TAU / 6, 0.35, 1.7).scale(1, 0.85, 1).rotateY(-TAU / 12); c.add(M(geo, skin), M(geo.clone().scale(0.93, 0.93, 0.93), pulp, false)); g.add(c); return c; });
  const n = 18, sd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 7, 5).scale(1, 0.4, 0.62), SD('#fff0c4', { roughness: 0.5 }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); sd.frustumCulled = false; g.add(sd);
  const fly = (u, a, v, vy, y0) => { const fl = (vy + Math.sqrt(vy * vy + 19.6 * y0)) / 9.8, t = Math.min(u, fl), sl = u > fl ? 0.12 * v * (1 - Math.exp(-(u - fl) * 6)) : 0; return [Math.cos(a) * (v * t + sl), Math.max(0, y0 + vy * t - 4.9 * t * t), Math.sin(a) * (v * t + sl), t, Math.max(0, u - fl)]; };
  g.userData.step = (T) => { const u = T - T0; whole.visible = u < 0 && u > -fall; whole.position.set(x + 0.7 * u, 0.05 - 8.5 * u, z); whole.rotation.set(u * 6, seed, u * 5); const on = u >= 0; blob.visible = sd.visible = on; for (const b of bits) b.visible = on; if (!on) return;
    const k = 1 - Math.exp(-u * 16), s = k * (1 + 0.12 * Math.exp(-u * 5) * Math.sin(u * 24)); blob.scale.set(s, 1, s);
    bits.forEach((b, i) => { const a = (i / 6) * TAU + 0.4 * hash(i, seed + 3), p = fly(u, a, 0.7 + 0.8 * hash(i, seed + 4), 1.4 + 1.8 * hash(i, seed + 5), 0.15); b.position.set(x + p[0], p[1] + 0.03, z + p[2]); b.rotation.set(0, -a, -1.25 - 5 * p[3] * (hash(i, seed + 6) - 0.3) * Math.exp(-p[4] * 5) + 0.35 * Math.exp(-p[4] * 4) * Math.sin(p[4] * 15) * (p[4] > 0 ? 1 : 0), 'YXZ'); });
    for (let i = 0; i < n; i++) { const a = hash(i, seed + 7) * TAU, p = fly(u, a, 0.8 + 2.4 * hash(i, seed + 8), 1.2 + 2.6 * hash(i, seed + 9), 0.2); e.set(0, a, p[4] > 0 ? 0 : u * 12); q.setFromEuler(e); mx.compose(V(x + p[0], p[1] + 0.034, z + p[2]), q, V(1, 1, 1)); sd.setMatrixAt(i, mx); } sd.instanceMatrix.needsUpdate = true; };
  g.traverse((o) => { if (o.isMesh) noRay(o); }); return g;
}
/** Glass and trim left on the road in a patch (static). sweep(T) → [x, z, r] pushes pieces near the broom along. */
export function litter(list, seed = 1) { const n = list.length, m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.055), SD('#ffffff', { roughness: 0.2, flatShading: true }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(['#cfeaff', '#ffffff', '#a8d8f8', '#ffd86a'][i % 4])); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.pose = (f) => { list.forEach(([x, z], i) => { const [ax, az, y = 0] = f ? f(x, z, i) : [x, z]; q.setFromEuler(new THREE.Euler(i, i * 2.3, i * 1.1)); const s = 0.5 + 1.1 * hash(i, seed); mx.compose(V(ax, 0.03 + y, az), q, V(s, s * 0.6, s)); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; }; m.userData.pose(); return noRay(m); }
/** Pumpkins thrown from `from` that rain down, bounce once and pile up round `pile`. */
export function pumpkinShower({ from, pile, T0, n = 120, seed = 4, r = 1.7, rest = null }) {
  const m = new THREE.InstancedMesh(pumpkinGeo(false), pumpkinMat(), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = []; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const inPile = i < n * 0.72, a = hash(i, seed) * TAU, k = Math.sqrt(hash(i, seed + 1)), R = inPile ? r * k : 2.2 + 4.2 * hash(i, seed + 2), h = inPile ? Math.max(0, 0.95 * (1 - k)) * hash(i, seed + 7) : 0; const rs = rest && rest(i); P.push({ ...(rs ? { rs } : {}), a: [from[0] + (hash(i, 21) - 0.5) * 1.2, from[1] + (hash(i, 22) - 0.5) * 0.8, from[2] + (hash(i, 23) - 0.5) * 1.6], b: rs || [pile[0] + Math.cos(a) * R, h, pile[1] + Math.sin(a) * R], d: (rs && rs[3]) || 0.5 + 0.95 * hash(i, seed + 3), up: 2.2 + 4.2 * hash(i, seed + 4), s: 0.72 + 0.5 * hash(i, seed + 5), w: 5 + 7 * hash(i, seed + 6) }); m.setColorAt(i, new THREE.Color().setHSL(0.09, 0.25 * hash(i, 6), 0.86 + 0.14 * hash(i, 7))); }
  m.userData.step = (T) => { const u = T - T0; m.visible = u > 0; if (!m.visible) return; P.forEach((p, i) => { const k = Math.min(1, u / p.d), y = lerp(p.a[1], p.b[1], k) + p.up * 4 * k * (1 - k), af = Math.max(0, u - p.d), bo = af > 0 && af < 0.4 ? 0.28 * p.s * 4 * (af / 0.4) * (1 - af / 0.4) : 0, sp = p.w * Math.min(u, p.d) + 1.2 * (1 - Math.exp(-af * 4)); e.set(sp * 0.7, i, sp); q.setFromEuler(e); mx.compose(V(lerp(p.a[0], p.b[0], k), Math.max(p.b[1] > 0.3 ? 0.3 : 0, y) + bo + 0.02, lerp(p.a[2], p.b[2], k)), q, V(p.s, p.s, p.s)); m.setMatrixAt(i, mx); }); m.instanceMatrix.needsUpdate = true; };
  return m;
}

// ================================================================ the bent road: a ribbon whose free end is dragged 16 m south
export function ribbonRoad() {
  const N = 90, g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 4 * 3), uv = new Float32Array((N + 1) * 4 * 2), id = []; for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; id.push(a, a + 1, b, a + 1, b + 1, b, a + 2, a, b + 2, a, b, b + 2, a + 1, a + 3, b + 1, a + 3, b + 3, b + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id); const tex = asphaltTex(true).clone(); tex.needsUpdate = true; const m = M(g, SD('#ffffff', { map: tex, roughness: 0.9, side: THREE.DoubleSide }), false, true); m.frustumCulled = false; m.name = 'new-road';
  const api = { mesh: m, end: [0, 0], k: 0 }; let cur = -1;
  api.set = (k) => { if (k === cur) return; cur = k; api.k = k; const xe = lerp(-8.6, -3.2, k), P = [], x0 = MAP.bend.x0 - 2; for (let i = 0; i <= N; i++) { const x = lerp(x0, xe, i / N); P.push([x, bendZ(x) * k]); } let len = 0; for (let i = 0; i <= N; i++) { const [x, z] = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; if (i) len += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); const y = 0.075 + (k < 1 ? 0.5 * Math.pow(i / N, 24) * Math.min(1, k * 6 + 0.0) * (1 - sm(0.93, 1, k)) : 0) + (k > 0 && k < 1 ? 0.05 * Math.max(0, Math.sin(i * 0.55 - k * 26)) * Math.min(1, i / 20) * (1 - sm(0.9, 1, k)) : 0); const h = MAP.road; [[-h, y, 0], [h, y, 1], [-h, 0.0, 0.02], [h, 0.0, 0.98]].forEach(([s, yy, u], j) => { const o = (i * 4 + j) * 3; pos[o] = x + nx * s; pos[o + 1] = yy; pos[o + 2] = z + nz * s; uv[(i * 4 + j) * 2] = u; uv[(i * 4 + j) * 2 + 1] = len / 12.8; }); } api.end = [xe, 16 * k]; g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeVertexNormals(); }; api.set(0); return api;
}

// ================================================================ the world
export const MOON = V(-0.62, 0.36, -0.7).normalize();
/**
 * Build the whole crossroads into `w`. T(t) turns shot-local time into chapter time. o.bent: the new road exists (T >= its time); o.at/r: where the
 * sun's shadow map looks. Returns the parts the beats animate and `step(obj)` / `steps` for per-frame work.
 */
export function crossroads(w, T, { at = [0, 0], r = 14, crops = true, evening } = {}) {
  const s = w.scene, api = { steps: [] }, step = (o) => { s.add(o); api.steps.push((t, ww) => o.userData.step(t, ww)); return o; }; api.step = step; api.aim = { at, r };
  // ---- sky and light through one day
  const mood = evening || track([[0, 0], [19, 0.06], [30, 0.24], [39.4, 0.5], [43, 0.8], [50, 0.95], [58, 1], [58.2, 1], [58.86, 0]]), C2 = (a, b, c) => [a, b, c].map((h) => new THREE.Color(h)), pick = (o, [a, b, c], m) => (m < 0.6 ? o.lerpColors(a, b, m / 0.6) : o.lerpColors(b, c, (m - 0.6) / 0.4));
  const Z = C2('#2a78e4', '#3478d8', '#4a78cc'), Hz = C2('#dcf0fc', '#f8e6c8', '#ffd296'), Fg = C2('#cfe4f2', '#ecdcc4', '#f4d0a6'), Su = C2('#fff2d8', '#ffdfa8', '#ffcd8c'), Hm = C2('#c4dcff', '#ccd6f0', '#d6d0e8'), Ct = C2('#ffffff', '#fff2e2', '#ffe0c4');
  const sky = makeSky({ zenith: '#2a78e4', horizon: '#dcf0fc' }); s.add(sky); s.fog = new THREE.FogExp2('#cfe4f2', 0.0032);
  const dl = addDaylight(s, { dir: [0.4, 0.8, 0.45], sun: 2.75, hemi: 4.6, color: '#fff2d8' }), sun = dl.sun; w.sun = sun; w.grade = 'exterior'; dl.hemi.groundColor.set('#9a8450'); sun.userData.i0 = sun.intensity; dl.hemi.userData.i0 = dl.hemi.intensity;
  const D0 = V(0.38, 0.8, 0.46).normalize(), D1 = V(-0.42, 0.5, 0.76).normalize(), D2 = V(-0.42, 0.44, 0.8).normalize();
  const cl = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + hash(i, 1) * 0.16, d = 420 + hash(i, 2) * 320; cl.push({ pos: [Math.cos(a) * d, 60 + hash(i, 3) * 60, Math.sin(a) * d], size: 190 + hash(i, 4) * 210, v: i % 3, drift: 1.4 }); } for (let i = 0; i < 13; i++) { const a = hash(i, 5) * TAU, d = 260 + hash(i, 6) * 260; cl.push({ pos: [Math.cos(a) * d, 150 + hash(i, 7) * 120, Math.sin(a) * d], size: 130 + hash(i, 8) * 170, v: (i + 1) % 3, drift: 1.4 }); }
  const mz = Math.atan2(MOON.z, MOON.x), clear = cl.filter((c) => { const a = Math.atan2(c.pos[2], c.pos[0]), da = Math.abs(((a - mz + Math.PI * 3) % TAU) - Math.PI); return da > 0.26 || c.pos[1] < 86; }), clouds = cloudSprites(clear, { opacity: 0.97 }); s.add(clouds); clouds.children.forEach((m) => { noRay(m); api.steps.push((t, ww) => m.userData.update(t, ww)); });
  // the pale daytime moon that becomes the big evening moon
  const mt = paintedTexture('ec-moon', 256, 256, (ctx, W) => { ctx.clearRect(0, 0, W, W); const g = ctx.createRadialGradient(W * 0.42, W * 0.4, 10, W / 2, W / 2, W * 0.49); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#efe6cc'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, W / 2, W * 0.48, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(196,186,166,0.55)'; for (const [x, y, q] of [[0.36, 0.34, 0.1], [0.58, 0.3, 0.07], [0.62, 0.55, 0.12], [0.4, 0.62, 0.08], [0.3, 0.5, 0.05], [0.52, 0.74, 0.06]]) { ctx.beginPath(); ctx.ellipse(W * x, W * y, W * q, W * q * 0.8, 0.4, 0, 7); ctx.fill(); } }, { repeat: false });
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: mt, transparent: true, opacity: 0.5, fog: false, depthWrite: false }))); moon.renderOrder = -3; moon.frustumCulled = false; noRay(moon); s.add(moon); api.moon = moon; api.moonSize = track([[0, 40], [33, 42], [39.5, 62], [46, 62]]);
  const disc = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4d0').multiplyScalar(2.0), fog: false }), 0.9)); noRay(disc); disc.frustumCulled = false; s.add(disc);
  api.steps.push((t, ww) => {
    const m = mood(t); pick(sky.material.uniforms.zen.value, Z, m); pick(sky.material.uniforms.hor.value, Hz, m); pick(s.fog.color, Fg, m); pick(sun.color, Su, m); pick(dl.hemi.color, Hm, m); sun.intensity = sun.userData.i0 * lerp(1, 1.3, m); dl.hemi.intensity = dl.hemi.userData.i0 * lerp(1, 2.1, m); clouds.children.forEach((c) => pick(c.material.color, Ct, m));
    const d = sun.userData.dir; if (m < 0.6) d.lerpVectors(D0, D1, m / 0.6).normalize(); else d.lerpVectors(D1, D2, (m - 0.6) / 0.4).normalize();
    const a = typeof api.aim.at === 'function' ? api.aim.at(t) : api.aim.at, rr = typeof api.aim.r === 'function' ? api.aim.r(t) : api.aim.r, tx = 2 * rr / 4096 * 8; sun.target.position.set(Math.round(a[0] / tx) * tx, 0, Math.round(a[1] / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(d, 120); const c = sun.shadow.camera; if (c.right !== rr) { c.left = -rr; c.right = rr; c.top = rr; c.bottom = -rr; c.near = 40; c.far = 210; c.updateProjectionMatrix(); } sun.target.updateMatrixWorld();
    const cp = ww.camera.position; disc.position.copy(cp).addScaledVector(d, 760); moon.position.copy(cp).addScaledVector(MOON, 700); moon.quaternion.copy(ww.camera.quaternion); moon.scale.setScalar(api.moonSize(t)); moon.material.opacity = 0.55 + 0.45 * sm(0.3, 0.6, m); windU.value = t;
  });
  // ---- ground: patchwork to the horizon, four near fields, verges, roads
  const flat = (x0, x1, z0, z1, y, mat) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), m = M(g, mat, false, true); s.add(m); return m; };
  flat(-800, 800, -800, 800, -0.03, mapped(patchTex(), [3.6, 3.6], { roughness: 1 }));
  const Q = 64; flat(-Q, -4.4, -Q, -4.9, 0, mapped(soilTex('ec-wheat', '#6d8a34', '#93ad4c', '#5a7a2c', 10, 0.55), [6, 6], { roughness: 1 })); flat(4.4, Q, -Q, -4.4, 0, mapped(soilTex('ec-pump', '#6a5630', '#8a7040', '#5c8a3a', 6, 0.85), [6, 6], { roughness: 1 })); flat(-Q, -4.4, 4.4, Q, 0, mapped(soilTex('ec-lav', '#7a6644', '#93805a', '#7a62b0', 8, 0.95), [6, 6], { roughness: 1 })); flat(4.4, Q, 4.4, Q, 0, mapped(soilTex('ec-stub', '#c79c42', '#e0bc62', '#a87c30', 12, 0.55), [6, 6], { roughness: 1 }));
  const vg = mapped(vergeTex(), [40, 0.6], { roughness: 1 }), vg2 = mapped(vergeTex(), [0.6, 40], { roughness: 1 }); for (const k of [-1, 1]) { flat(-200, 200, k > 0 ? 3.1 : -5.0, k > 0 ? 5.0 : -3.1, 0.012, vg); flat(k > 0 ? 3.1 : -5.0, k > 0 ? 5.0 : -3.1, -200, 200, 0.014, vg2); }
  const strip = (x0, x1, z0, z1, alongX, y) => { const m = flat(x0, x1, z0, z1, y, (() => { const t = asphaltTex().clone(); t.needsUpdate = true; return SD('#ffffff', { map: t, roughness: 0.93 }); })()), p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, ((alongX ? p.getZ(i) : p.getX(i)) + 3.2) / 6.4, (alongX ? p.getX(i) : p.getZ(i)) / 12.8); return m; };
  const RW = MAP.road; strip(-260, -RW, -RW, RW, true, 0.03); strip(RW, 260, -RW, RW, true, 0.03); strip(-RW, RW, -260, -RW, false, 0.03); strip(-RW, RW, RW, 260, false, 0.03); flat(-RW, RW, -RW, RW, 0.031, mapped(plainAsphalt(), [1, 1], { roughness: 0.93 }));
  const sk = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: skidTex(), transparent: true, opacity: 0.8, depthWrite: false })); api.skid = (x, z, yaw, len, wd = 1.9, o = 1) => { const m = noRay(new THREE.Mesh(new THREE.PlaneGeometry(wd, len).rotateX(-Math.PI / 2), o === 1 ? sk : (() => { const q = sk.clone(); q.opacity = o; return blendKeepAlpha(q); })())); m.position.set(x, 0.042, z); m.rotation.y = yaw; m.renderOrder = 1; s.add(m); return m; };
  for (const [x, z, a, l, o] of [[-3.5, 1.3, -Math.PI / 2, 9, 0.6], [1.5, -4.6, Math.PI, 8, 0.5], [2.4, -1.0, 0.9, 6, 0.45], [-1.4, 3.6, -0.5, 7, 0.5], [0.6, 0.4, 2.2, 7, 0.4]]) api.skid(x, z, a, l, 1.8, o);
  // ---- crops
  if (crops) {
    const R = rng(5), wh = [], lv = [], co = [], st = [], vgr = [], vgc = [], vine = [], pk = [];
    for (let x = -4.9; x > -47; x -= 0.52) for (let z = -5.6; z > -27; z -= 0.52) { const k = Math.min(1, 9 / Math.max(1, -z - 5)); if (R() < 0.55 + 0.45 * k) wh.push([x + (R() - 0.5) * 0.34, z + (R() - 0.5) * 0.3]); }
    for (let z = 5.7; z < 34; z += 1.15) for (let x = -5.4; x > -50; x -= 0.62) { const px = x + (R() - 0.5) * 0.2, pz = z + (R() - 0.5) * 0.16; if (px < -37.4 && px > -47 && pz < 11) continue; (Math.abs(pz - bendZ(px)) < 4.6 && px > MAP.bend.x0 - 1 ? co : lv).push([px, pz]); }
    for (let i = 0; i < 1300; i++) { const x = 5.4 + R() * 38, z = 5.4 + R() * 30; st.push([x, Math.round(z / 0.62) * 0.62 + (R() - 0.5) * 0.16]); }
    for (let i = 0; i < 1500; i++) { const al = (R() - 0.5) * 96, sd = R() > 0.5 ? 1 : -1, off = sd * (3.55 + R() * 1.3); if (Math.abs(al) < 4.4) continue; const q = R() > 0.42 ? [al, off, 0.75] : [off, al, 0.75]; (q[1] > 0 && q[0] < 0 && q[0] > MAP.bend.x0 - 2 && Math.abs(q[1] - bendZ(q[0])) < 3.7 ? vgc : vgr).push(q); }
    for (let z = -6.4; z > -40; z -= 1.75) for (let x = 5.8; x < 44; x += 0.95) { const px = x + (R() - 0.5) * 0.5, pz = z + (R() - 0.5) * 0.5; vine.push([px, pz]); if (R() < 0.5) pk.push([px + 0.2, 0.02, pz + 0.24, 0.72 + 0.62 * R()]); }
    s.add(crop(0, wh, { w: 0.66, h: 0.62, n: 3, tint: ['#ffffff', '#dfe6c4'], amp: 0.13, seed: 2 }), crop(1, lv, { w: 0.82, h: 0.62, n: 3, tint: ['#ffffff', '#e2d8ff'], amp: 0.07, seed: 6 }), crop(2, st, { w: 0.5, h: 0.32, n: 2, tint: ['#ffffff', '#f0dcb0'], amp: 0.03, seed: 9 }), crop(3, vgr, { w: 0.6, h: 0.42, n: 2, tint: ['#ffffff', '#e4ecc8'], amp: 0.11, seed: 12 }));
    // lavender in the way of the new road: springs flat under the moving ribbon, gone where the road ends up
    const vc = crop(3, vgc, { w: 0.6, h: 0.42, n: 2, tint: ['#ffffff', '#e4ecc8'], amp: 0.11, seed: 13 }); s.add(vc); const cm = crop(1, co, { w: 0.82, h: 0.62, n: 3, tint: ['#ffffff', '#e2d8ff'], amp: 0.07, seed: 7 }); s.add(cm); const base = cm.instanceMatrix.array.slice(); api.flatten = (k) => { vc.visible = k < 0.55; const a = cm.instanceMatrix.array; for (let i = 0; i < co.length; i++) { const [x, z] = co[i], zr = bendZ(x) * k, hide = k > 0 && Math.abs(z - zr) < 3.5 ? 0 : k >= 1 && Math.abs(z - bendZ(x)) < 3.8 ? 0 : 1; for (let j = 0; j < 12; j++) a[i * 16 + j] = base[i * 16 + j] * hide; } cm.instanceMatrix.needsUpdate = true; };
    const vm = new THREE.InstancedMesh(merge([new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2 + 0.16).translate(0, 0.16, 0), new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2 - 0.3).rotateY(1.2).translate(0.1, 0.22, 0.1)]), new THREE.MeshLambertMaterial({ map: leafTex(), alphaTest: 0.4, side: THREE.DoubleSide }), vine.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); vine.forEach(([x, z], i) => { q.setFromEuler(new THREE.Euler(0, hash(i, 1) * TAU, 0)); const k = 0.8 + 0.5 * hash(i, 2); mx.compose(V(x, 0, z), q, V(k, k, k)); vm.setMatrixAt(i, mx); vm.setColorAt(i, new THREE.Color().setHSL(0.27, 0.12, 0.78 + 0.2 * hash(i, 3))); }); vm.frustumCulled = false; vm.receiveShadow = true; vm.userData.dressing = true; s.add(noRay(vm));
    const pm = pumpkins(pk, true); pm.userData.dressing = true; s.add(noRay(pm)); api.pumpkinField = pm;
  } else api.flatten = () => {};
  // ---- the fence of hubcaps, background pickers, a mailbox, birds
  api.fence = hubFence(s); step(pickers()); { const mb = new THREE.Group(); mb.add(M(box(0.09, 1.1, 0.09, 0, 0.55, 0), SD('#a8845c')), M(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(0).translate(0, 1.18, 0), SD('#3a6ea8', { roughness: 0.5 })), M(box(0.3, 0.14, 0.5, 0, 1.14, 0), SD('#3a6ea8', { roughness: 0.5 })), M(box(0.02, 0.2, 0.05, 0.17, 1.36, 0.1), SD('#e0301c'))); mb.position.set(4.7, 0, -6.4); s.add(mb); }
  step(birds());
  const base = w.update.bind(w); w.after = []; w.update = (t) => { if (w.cameraFn) w.cameraFn(t, w.camera); const Tt = T(t); w.camera.updateMatrixWorld(); for (const f of api.steps) f(Tt, w); base(t); for (const f of w.after) f(Tt, w); };
  return api;
}
/** Dark cut-out pumpkin pickers far out in the field, a lit rim on one side: they pick, and at every crash they jump and throw their arms up. */
function pickers() {
  const people = [], g = new THREE.Group(), body = new THREE.MeshBasicMaterial({ color: '#4a5030' }), rim = new THREE.MeshBasicMaterial({ color: '#e8d49a' }), mk = (x, z, bend, s, f) => { const p = new THREE.Group(); for (const [m, dx, dz] of [[rim, 0.035, -0.01], [body, 0, 0]]) { const h = new THREE.Shape(); h.moveTo(-0.16, 0); h.lineTo(-0.2, 0.75); h.quadraticCurveTo(-0.26, 1.2, bend * 0.3 - 0.12, 1.36); h.lineTo(bend * 0.62 + 0.1, 1.32 - bend * 0.3); h.quadraticCurveTo(0.24, 0.9, 0.18, 0.7); h.lineTo(0.16, 0); h.closePath(); const a = new THREE.Mesh(new THREE.ShapeGeometry(h), m), b = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), m), c = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20).scale(1, 0.28, 1), m); a.position.set(dx, 0, dz); b.position.set(bend * 0.55 + dx, 1.5 - bend * 0.28, dz); c.position.set(bend * 0.55 + dx, 1.62 - bend * 0.28, dz); p.add(a, b, c); for (const sd of [-1, 1]) { const arm = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.66).translate(0, -0.33, 0), m); arm.position.set(bend * 0.34 + sd * 0.17 + dx, 1.26 - bend * 0.14, dz + 0.006); arm.userData.sd = sd; p.add(arm); (p.userData.arms ||= []).push(arm); } } p.userData.arm0 = 0.2 + bend * 0.5; people.push(p); p.position.set(x, 0, z); p.scale.set(s * f, s, s); p.lookAt(0, 0, 6); p.scale.set(s * f, s, s); g.add(p); };
  [[19, -20, 0.9, 1.02, 1], [22.5, -21.5, 0.1, 1.06, -1], [28, -30, 0.8, 1, -1], [14.5, -31, 0.2, 1.04, 1], [34, -17, 0.9, 1, 1], [36, -18.2, 0.1, 1.05, -1]].forEach((a) => mk(...a)); g.traverse((o) => { if (o.isMesh) noRay(o); });
  g.userData.step = (T) => people.forEach((p, i) => { const d = 0.2 + 0.35 * hash(i, 61); let k = 0; for (const t0 of [0.8, 18.23, 54.35]) k = Math.max(k, sm(t0 + d, t0 + d + 0.16, T) * (1 - sm(t0 + d + 2.6, t0 + d + 3.1, T))); p.position.y = 0.3 * k * Math.abs(Math.sin((T + i * 0.3) * 8)); for (const a of p.userData.arms) a.rotation.z = a.userData.sd * lerp(p.userData.arm0 + 0.16 * Math.sin(T * 3.1 + i), 2.65 + 0.3 * Math.sin(T * 15 + i), k); }); return g;
}
function birds() { const n = 9, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.14, -0.55, 0.12, -0.02, 0, 0, 0.12, 0.55, 0.12, -0.02, 0, 0, -0.14], 3)); geo.computeVertexNormals(); const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#3a3f52', side: THREE.DoubleSide, fog: false }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.userData.step = (T) => { for (let i = 0; i < n; i++) { const a = T * 0.11 + i * 0.13 + (i > 5 ? 2.6 : 0), rr = 46 + 7 * hash(i, 2) + (i > 5 ? 14 : 0), f = Math.sin(T * 9 + i * 1.7); q.setFromEuler(new THREE.Euler(0, -a, 0.18)); mx.compose(V(Math.cos(a) * rr - 6, 15 + 3 * hash(i, 3) + 0.6 * Math.sin(T + i), Math.sin(a) * rr - 4), q, V(1.1, 0.25 + 1.7 * f, 1.1)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }; return noRay(m); }
/** The boss's lazy corner: striped parasol, deckchair, cool box, a flask. */
export function bossCorner() {
  const g = new THREE.Group(), pt = paintedTexture('ec-parasol', 512, 64, (ctx, w, h) => { for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#fff6e4' : '#e0382a'; ctx.fillRect((i * w) / 16, 0, w / 16 + 1, h); } }); g.add(M(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 10).translate(0, 1.25, 0), SD('#f0e4cc')), M(new THREE.ConeGeometry(1.5, 0.6, 16, 1, true).translate(0, 2.55, 0), SD('#ffffff', { map: pt, side: THREE.DoubleSide, roughness: 0.9 })));
  const wd = SD('#c89a64'); g.add(M(merge([bar([-0.95, 0.05, 0.6], [-0.1, 0.95, 0.6], 0.06), bar([-0.95, 0.05, 1.2], [-0.1, 0.95, 1.2], 0.06), bar([-0.2, 0.05, 0.6], [-0.9, 0.55, 0.6], 0.06), bar([-0.2, 0.05, 1.2], [-0.9, 0.55, 1.2], 0.06)]), wd)); const cl = M(new THREE.PlaneGeometry(1.2, 0.58, 10, 1).rotateX(-Math.PI / 2), SD('#ffffff', { map: pt, side: THREE.DoubleSide })), p = cl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.2 + 0.5; p.setXYZ(i, -0.92 + 0.84 * u, 0.55 - 0.32 * Math.sin(u * Math.PI) + 0.4 * u * u, 0.9 + p.getZ(i)); } cl.geometry.computeVertexNormals(); g.add(cl);
  g.add(M(roundedBox(0.6, 0.36, 0.4, 0.05).translate(0.75, 0.18, 0.9), SD('#2f9ad6')), M(roundedBox(0.62, 0.08, 0.42, 0.03).translate(0.75, 0.4, 0.9), SD('#ffffff')), M(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12).translate(0.62, 0.54, 0.85), SD('#e0382a')), M(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12).translate(0.62, 0.67, 0.85), SD('#ffffff'))); return g;
}
