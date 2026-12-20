// Nature and surface helpers (kit, 20 Dec 2026): painted leaf, needle, grass and cloud textures, bark and ground normal maps,
// crowns, pines with needle branches, grass tufts, cloud sprites and sprite smoke. Everything is code-painted and a function of time.
import * as THREE from 'three';
import { blendKeepAlpha } from './core.js';
import { paintedTexture, rng, valueNoise } from './textures.js';

const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const cacheN = new Map();
const noise = (seed, period) => { const k = `${seed}:${period}`; if (!cacheN.has(k)) cacheN.set(k, valueNoise(period, seed)); return cacheN.get(k); };
/** Fractal noise 0..1 (not tiling beyond 64 units). */
export const fbm = (x, y, seed = 1, oct = 4) => { let a = 0.5, f = 1, s = 0, t = 0; for (let i = 0; i < oct; i++) { s += a * noise(seed + i, 64)(x * f, y * f); t += a; a *= 0.5; f *= 2; } return s / t; };
export const ridged = (x, y, seed = 1, oct = 4) => { let a = 0.5, f = 1, s = 0, t = 0; for (let i = 0; i < oct; i++) { s += a * (1 - Math.abs(2 * noise(seed + i, 64)(x * f, y * f) - 1)); t += a; a *= 0.5; f *= 2; } return s / t; };

// ================================================================ painted textures
const col = (h) => new THREE.Color(h);
const mix = (a, b, k) => col(a).lerp(col(b), k).getStyle();
/** Draw one pointed leaf (length `len`, width `wid`) rotated `rot` about its stem end at (x, y). */
function leaf(ctx, x, y, len, wid, rot, c) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(wid * 0.95, -len * 0.18, wid * 0.7, -len * 0.78, 0, -len); ctx.bezierCurveTo(-wid * 0.7, -len * 0.78, -wid * 0.95, -len * 0.18, 0, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-wid, 0, wid, 0); g.addColorStop(0, c[0]); g.addColorStop(0.45, c[2]); g.addColorStop(1, c[1]);
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(5,25,5,0.35)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(235,255,190,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -len * 0.94); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(225,250,170,0.28)';
  for (let k = 1; k <= 5; k++) { const yy = -len * (k / 6.4), w = wid * 0.78 * (1 - k / 7.5); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(s * w, yy - len * 0.12); ctx.stroke(); } }
  ctx.restore();
}
const PALETTES = {
  summer: [['#1d4a1e', '#2f6b25', '#4e9a38'], ['#285c20', '#3f7f2c', '#6fb040'], ['#1f5226', '#36752f', '#5da83e'], ['#356b1c', '#55902a', '#8cc044']],
  dry: [['#6a5a2a', '#8f7a35', '#b59b48'], ['#5a6a2a', '#7f9035', '#a8b848'], ['#7a5a2a', '#9a7435', '#c09848']],
  olive: [['#4a5a3a', '#6f8450', '#9db070'], ['#3f5a45', '#5f8060', '#8fb088']],
};
/** Two leaf-cluster sprites side by side (1024 × 512): each a fan of 50 leaves on twigs, with painted shade. */
export function leafAtlas(kind = 'summer') {
  return paintedTexture(`leaf-atlas-${kind}`, 1024, 512, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H); const R = rng(kind.length * 31 + 7), pal = PALETTES[kind];
    for (let a = 0; a < 2; a++) {
      const ox = a * 512, cx = ox + 256;
      ctx.strokeStyle = '#4a3a22'; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const ang = -Math.PI / 2 + (R() - 0.5) * 2.2, d = 120 + R() * 110; ctx.lineWidth = 3.5 - i * 0.2; ctx.beginPath(); ctx.moveTo(cx, 500); ctx.quadraticCurveTo(cx + Math.cos(ang) * d * 0.4, 500 + Math.sin(ang) * d * 0.5, cx + Math.cos(ang) * d, 500 + Math.sin(ang) * d * 1.9); ctx.stroke(); }
      const L = []; for (let i = 0; i < 54; i++) { const r = Math.sqrt(R()) * 225, ang = R() * TAU, x = cx + Math.cos(ang) * r, y = 270 + Math.sin(ang) * r * 0.9; L.push({ x, y, len: 70 + R() * 55, wid: 20 + R() * 12, rot: Math.atan2(y - 480, x - cx) + Math.PI / 2 + (R() - 0.5) * 1.4, c: pal[Math.floor(R() * pal.length)] }); }
      L.sort((p, q) => p.y - q.y).forEach((l, i) => { ctx.globalAlpha = 1; const k = i / L.length, c = l.c.map((h) => mix(h, '#06140a', 0.35 * (1 - k))); leaf(ctx, l.x, l.y, l.len, l.wid, l.rot, c); });
    }
  });
}
/** A pine branchlet pointing up the texture: a twig with whorls of needles; `snow` dusts the top sides white. */
export function pineBranchTex(snow = false) {
  return paintedTexture(`pine-branch-${snow ? 's' : 'g'}`, 256, 512, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H); const R = rng(snow ? 91 : 90); ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W / 2, H); ctx.lineTo(W / 2, 10); ctx.stroke();
    for (let i = 0; i < 150; i++) {
      const t = i / 150, y = H - 14 - t * (H - 24), len = 18 + 100 * Math.sin(Math.min(1, t * 1.15 + 0.06) * Math.PI) ** 0.8;
      for (const s of [-1, 1]) {
        const a = (Math.PI / 2 - 0.5 - R() * 0.35) * s, ex = W / 2 + Math.sin(a) * len * 0.75, ey = y - len * 0.5 * Math.cos(a);
        const g = ctx.createLinearGradient(W / 2, y, ex, ey); g.addColorStop(0, '#16381f'); g.addColorStop(1, R() > 0.5 ? '#3b7a4a' : '#2d6a3e');
        ctx.strokeStyle = g; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.moveTo(W / 2, y); ctx.lineTo(ex, ey); ctx.stroke();
        if (snow && R() > 0.35) { ctx.strokeStyle = 'rgba(248,250,255,0.95)'; ctx.lineWidth = 3.4 + R() * 3; ctx.beginPath(); ctx.moveTo(W / 2 + s * 4, y - 2); ctx.lineTo(W / 2 + (ex - W / 2) * 0.7, y - 3 - (y - ey) * 0.3); ctx.stroke(); }
      }
    }
    if (snow) { ctx.fillStyle = 'rgba(250,252,255,0.9)'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.ellipse(W / 2 + (R() - 0.5) * 60, 40 + R() * 420, 8 + R() * 14, 4 + R() * 5, 0, 0, TAU); ctx.fill(); } }
  });
}
/** A tuft of grass blades (alpha) with painted gradients; `dry` for straw. */
export function grassTuftTex(dry = false) {
  return paintedTexture(`grass-tuft-${dry ? 'd' : 'g'}`, 256, 256, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H); const R = rng(dry ? 5 : 6);
    for (let i = 0; i < 46; i++) {
      const bx = W / 2 + (R() - 0.5) * 120, h = 90 + R() * 150, lean = (R() - 0.5) * 110, w = 4 + R() * 6;
      const g = ctx.createLinearGradient(bx, H, bx + lean, H - h); g.addColorStop(0, dry ? '#6a5a2a' : '#25521c'); g.addColorStop(0.6, dry ? '#b09a50' : '#5f9a2c'); g.addColorStop(1, dry ? '#d8c27a' : '#a4d048');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, H); ctx.quadraticCurveTo(bx + lean * 0.3 - w * 0.4, H - h * 0.55, bx + lean, H - h); ctx.quadraticCurveTo(bx + lean * 0.3 + w * 0.4, H - h * 0.55, bx + w, H); ctx.closePath(); ctx.fill();
    }
  });
}
/** A volumetric-looking cloud sprite: lit top, shaded blue-grey base, soft edge. `warm` lights the underside for sunset. */
export function cloudTex(variant = 0, warm = false) {
  return paintedTexture(`cloud-${variant}-${warm ? 'w' : 'c'}`, 256, 256, (ctx, W, H) => {
    const img = ctx.createImageData(W, H), d = img.data, ox = variant * 17.3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W - 0.5, v = y / H - 0.5, r = Math.hypot(u * 1.0, v * 1.9);
      const n = fbm(x / 70 + ox, y / 70, 12 + variant, 5), dens = (1 - r * 2.0) * 0.9 + (n - 0.5) * 1.2 - 0.12, a = smooth(0.0, 0.34, dens);
      const lit = clamp01(0.5 - v * 1.2 + (n - 0.5) * 0.9), i = (y * W + x) * 4;
      const top = warm ? [255, 205, 170] : [255, 255, 255], low = warm ? [255, 120, 140] : [150, 168, 200];
      d[i] = low[0] + (top[0] - low[0]) * lit; d[i + 1] = low[1] + (top[1] - low[1]) * lit; d[i + 2] = low[2] + (top[2] - low[2]) * lit; d[i + 3] = a * 255;
    }
    ctx.putImageData(img, 0, 0);
  }, { repeat: false });
}
/** Normal map (tiling, tangent space) from a height function H(u, v) (u, v in 0..1, must tile). */
export function normalTex(key, size, H, k = 8) {
  return paintedTexture(key, size, size, (ctx, W) => {
    const img = ctx.createImageData(W, W), d = img.data, hh = (x, y) => H(((x + W) % W) / W, ((y + W) % W) / W);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      let nx = -(hh(x + 1, y) - hh(x - 1, y)) * k, ny = -(hh(x, y + 1) - hh(x, y - 1)) * k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * W + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, { srgb: false });
}
/** A colour texture from f(u, v, x, y) → [r, g, b] 0..255 (tiling by construction). */
export function colorTex(key, w, h, f, opts) {
  return paintedTexture(key, w, h, (ctx) => {
    const img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x / w, y / h, x, y), i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }, opts);
}
const tn = (seed, period) => noise(seed, period);
/** Bark: colour (ridged furrows, lichen) and normal; u wraps round the trunk. */
export function barkMaps() {
  const n = tn(5, 32), m = tn(6, 8), f = tn(7, 16);
  const H = (u, v) => { const ridge = Math.pow(Math.abs(Math.sin(u * Math.PI * 12 + n(u * 32, v * 8) * 5)), 0.6); return 0.55 * ridge + 0.3 * n(u * 32, v * 10) + 0.15 * m(u * 8, v * 16); };
  const map = colorTex('bark-r', 256, 512, (u, v) => { const h = H(u, v), l = tn(9, 16)(u * 16, v * 8) > 0.72 ? 1 : 0; const k = 0.35 + 0.65 * h; return [(58 + 70 * k) * (1 - 0.15 * l) + 20 * l, (42 + 50 * k) + 40 * l, (30 + 36 * k) * (1 - 0.1 * l)]; });
  return { map, normalMap: normalTex('bark-r-n', 256, H, 5) };
}

// ================================================================ geometry builders
/** A tapered tube along `pts` (radius r0 → r1), bark UVs (u round, v along). */
export function taperTube(pts, r0, r1, { radial = 7, tub = 14, tone = () => 1, shade = '#ffffff' } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, tub, 1, radial, false), p = g.attributes.position, uv = g.attributes.uv, ring = radial + 1, len = curve.getLength();
  const c = new THREE.Color(shade), colors = new Float32Array(p.count * 3), ctr = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const seg = Math.floor(i / ring), u = seg / tub; curve.getPointAt(u, ctr); const r = r0 + (r1 - r0) * Math.pow(u, 0.8);
    q.set(p.getX(i), p.getY(i), p.getZ(i)).sub(ctr).multiplyScalar(r).add(ctr); p.setXYZ(i, q.x, q.y, q.z);
    uv.setXY(i, (i % ring) / radial * 2, u * len / 3.5); const t = tone(u); colors[i * 3] = c.r * t; colors[i * 3 + 1] = c.g * t; colors[i * 3 + 2] = c.b * t;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3)); return g;
}
class CardBuf {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; }
  /** A double-sided quad: corners a, b, c, d (counter-clockwise from the front), shading normal `n`, uv rect [u0, v0, u1, v1], colour `k`. */
  quad(a, b, c, d, n, uvr, k, flip = false) {
    const [u0, v0, u1, v1] = uvr, uvs = flip ? [[u1, v0], [u0, v0], [u0, v1], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], P = [a, b, c, d];
    for (const side of [0, 1]) for (const i of side ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3]) { const v = P[i]; this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.uv.push(...uvs[i]); this.c.push(k.r, k.g, k.b); }
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
export function mergeGeos(list) {
  const gs = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv', 'color']) { const size = gs[0].attributes[k].itemSize, total = gs.reduce((s, g) => s + g.attributes[k].count, 0), arr = new Float32Array(total * size); let off = 0; for (const g of gs) { arr.set(g.attributes[k].array, off); off += g.attributes[k].count * size; } out.setAttribute(k, new THREE.BufferAttribute(arr, size)); }
  out.computeBoundingSphere(); return out;
}
/**
 * A broadleaf tree: a bent, tapered trunk, curving limbs with twigs, and a crown of ~1000 leaf-cluster cards whose shading
 * normals point out from the crown (soft, round light) with darker insides. Returns { trunk, foliage } geometries.
 */
export function realTree(seed, { H = 9, crown = 4.4, density = 1, ground = 0 } = {}) {
  const R = rng(seed), parts = [], tips = [], lean = (R() - 0.5) * 1.2, ang0 = R() * TAU;
  const at = (u) => V(lean * u * u * H * 0.12 + Math.sin(u * 3 + seed) * 0.18 * u, u * H, Math.cos(u * 2.4 + seed) * 0.16 * u);
  parts.push(taperTube([V(0, -0.3, 0), at(0.2), at(0.5), at(0.8), at(1)], 0.36 * (H / 9), 0.07, { radial: 9, tub: 18, tone: (u) => 0.85 + 0.15 * (1 - u) }));
  const nl = 8 + Math.floor(R() * 3);
  for (let i = 0; i < nl; i++) {
    const u = 0.38 + 0.52 * (i / nl) + R() * 0.04, a = ang0 + i * 2.399 + R() * 0.4, s = at(u), up = 0.5 + 0.55 * R(), len = crown * (0.7 + 0.55 * (1 - u) + R() * 0.3);
    const d = V(Math.cos(a), 0, Math.sin(a)), p1 = s.clone().addScaledVector(d, len * 0.3).add(V(0, len * 0.2 * up, 0)), p2 = s.clone().addScaledVector(d, len * 0.65).add(V(0, len * 0.38 * up, 0)), p3 = s.clone().addScaledVector(d, len).add(V(0, len * 0.42 * up + (R() - 0.3) * 0.6, 0));
    parts.push(taperTube([s, p1, p2, p3], 0.11 * (H / 9) * (1.3 - u * 0.5), 0.02, { radial: 6, tub: 10, tone: () => 0.9 }));
    tips.push(p3, p2.clone().lerp(p3, 0.4));
    for (let k = 0; k < 2; k++) { const a2 = a + (k ? 0.9 : -0.9) + (R() - 0.5) * 0.5, d2 = V(Math.cos(a2), 0.5, Math.sin(a2)).normalize(), b = p2.clone(), e = b.clone().addScaledVector(d2, len * 0.38); parts.push(taperTube([b, b.clone().lerp(e, 0.5).add(V(0, 0.15, 0)), e], 0.04, 0.012, { radial: 5, tub: 6 })); tips.push(e); }
  }
  tips.push(at(1).add(V(0, 0.5, 0)), at(0.92).add(V(0.5, 0.3, 0)), at(0.92).add(V(-0.5, 0.3, 0.3)));
  const centre = V(0, H * 0.78, 0), buf = new CardBuf(), cardsPer = Math.round(26 * density), tmp = V(0, 0, 0), up = V(0, 1, 0);
  const crownR = crown * 1.05;
  for (const tip of tips) for (let i = 0; i < cardsPer; i++) {
    const pos = tip.clone().add(V((R() - 0.5) * 2.4, (R() - 0.5) * 1.9, (R() - 0.5) * 2.4));
    const out = pos.clone().sub(centre); out.y *= 0.8; const dist = out.length(); out.normalize();
    const n = out.clone().multiplyScalar(0.8).addScaledVector(up, 0.45).normalize();
    const f = out.clone().multiplyScalar(0.5).add(V(R() - 0.5, (R() - 0.5) * 1.4, R() - 0.5)).normalize();
    const t = new THREE.Vector3().crossVectors(f, R() > 0.5 ? up : V(1, 0.2, 0)).normalize(), b = new THREE.Vector3().crossVectors(f, t).normalize(), s = (0.75 + R() * 0.65) * (H / 9) * 1.05;
    const half = s / 2, a = pos.clone().addScaledVector(t, -half).addScaledVector(b, -half), bb = pos.clone().addScaledVector(t, half).addScaledVector(b, -half), cc = pos.clone().addScaledVector(t, half).addScaledVector(b, half), dd = pos.clone().addScaledVector(t, -half).addScaledVector(b, half);
    const k = 0.5 + 0.62 * smooth(0.2, 1.0, dist / crownR) + 0.18 * Math.max(0, n.y) + (R() - 0.5) * 0.14, col = new THREE.Color(k * (0.96 + 0.08 * R()), k, k * (0.92 + 0.1 * R())), half2 = R() > 0.5 ? 0 : 0.5;
    buf.quad(a, bb, cc, dd, n, [half2, 0, half2 + 0.5, 1], col, R() > 0.5);
  }
  return { trunk: mergeGeos(parts), foliage: buf.geometry(), height: H + 1.5 };
}
/** A pine/spruce: a straight trunk and whorls of needle branches that droop toward the ground, shortest at the top. */
export function realPine(seed, { H = 11, snow = false } = {}) {
  const R = rng(seed), buf = new CardBuf(), trunk = taperTube([V(0, -0.2, 0), V(0.05, H * 0.5, 0.03), V(0, H, 0)], 0.3 * (H / 11), 0.02, { radial: 7, tub: 10 });
  const nw = 12, up = V(0, 1, 0);
  for (let w = 0; w < nw; w++) {
    const u = w / (nw - 1), y = H * (0.16 + 0.8 * u), L = (H * 0.27) * (1 - 0.88 * u) + 0.5, cnt = Math.max(5, 9 - Math.floor(u * 4)), off = R() * TAU;
    for (let i = 0; i < cnt; i++) {
      const a = off + (i / cnt) * TAU + (R() - 0.5) * 0.4, d = V(Math.cos(a), -0.28 - 0.1 * R() + 0.18 * u, Math.sin(a)).normalize(), side = new THREE.Vector3().crossVectors(d, up).normalize(), wd = L * 0.34;
      const base = V(0, y + R() * 0.3, 0), tip = base.clone().addScaledVector(d, L), n = V(Math.cos(a) * 0.5, 0.85, Math.sin(a) * 0.5).normalize();
      const dark = 0.45 + 0.55 * (0.5 + 0.5 * u * 0.6) * (0.9 + 0.2 * R()), c = new THREE.Color(dark, dark, dark);
      buf.quad(base.clone().addScaledVector(side, -wd * 0.3), base.clone().addScaledVector(side, wd * 0.3), tip.clone().addScaledVector(side, wd), tip.clone().addScaledVector(side, -wd), n, [0, 0, 1, 1], c, R() > 0.5);
      const s2 = new THREE.Vector3().crossVectors(d, side).normalize(), mid = base.clone().lerp(tip, 0.5);
      buf.quad(base.clone().addScaledVector(s2, -wd * 0.2), base.clone().addScaledVector(s2, wd * 0.2), tip.clone().addScaledVector(s2, wd * 0.8).add(V(0, wd * 0.2, 0)), tip.clone().addScaledVector(s2, -wd * 0.8).add(V(0, wd * 0.2, 0)), n, [0, 0, 1, 1], c, R() > 0.5); void mid;
    }
  }
  const top = new THREE.Color(0.9, 0.9, 0.9);
  for (const a of [0, Math.PI / 2]) { const t = V(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); buf.quad(V(0, H * 0.9, 0).sub(t), V(0, H * 0.9, 0).add(t), V(0, H * 1.1 + 0.3, 0).add(t.clone().multiplyScalar(0.1)), V(0, H * 1.1 + 0.3, 0).sub(t.clone().multiplyScalar(0.1)), up, [0.2, 0.6, 0.8, 1], top); }
  return { trunk, foliage: buf.geometry(), height: H };
}
/** Instanced meshes for a list of placements ({ x, y?, z, s }) of one geometry; trees take a shadow-casting alpha-cut material. */
export function plant(geo, mat, list, { cast = false, groundY = () => 0 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((t, i) => { e.set(0, t.ry ?? hash2(t.x, t.z) * TAU, 0); q.setFromEuler(e); mx.compose(V(t.x, (t.y ?? groundY(t.x, t.z)), t.z), q, V(t.s ?? 1, t.s ?? 1, t.s ?? 1)); m.setMatrixAt(i, mx); });
  m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; return m;
}
export const foliageMat = (atlas, o = {}) => new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true, alphaTest: 0.42, side: THREE.FrontSide, ...o });
export function barkMat(o = {}) { const { map, normalMap } = barkMaps(); return new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(1.1, 1.1), vertexColors: true, roughness: 0.95, metalness: 0, ...o }); }
/** Grass tufts: crossed alpha quads, instanced; `list` = [{ x, z, y?, s }]; colour jitter per instance. */
export function grassTufts(list, { dry = false, h = 0.55, w = 0.7, tint = [0.28, 0.5, 0.55], groundY = () => 0, seed = 4 } = {}) {
  const geo = (() => { const b = new CardBuf(), c = new THREE.Color(1, 1, 1), n = V(0, 1, 0); for (const a of [0, Math.PI / 3, -Math.PI / 3]) { const t = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(w / 2); b.quad(V(0, 0, 0).sub(t), V(0, 0, 0).add(t), V(0, h, 0).add(t), V(0, h, 0).sub(t), n, [0, 0, 1, 1], c); } return b.geometry(); })();
  const mat = new THREE.MeshLambertMaterial({ map: grassTuftTex(dry), alphaTest: 0.4, vertexColors: true, side: THREE.FrontSide }), R = rng(seed);
  const m = new THREE.InstancedMesh(geo, mat, list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cc = new THREE.Color();
  list.forEach((t, i) => { e.set(0, R() * TAU, 0); q.setFromEuler(e); const s = (t.s ?? 1) * (0.7 + R() * 0.7); mx.compose(V(t.x, t.y ?? groundY(t.x, t.z), t.z), q, V(s, s * (0.8 + R() * 0.5), s)); m.setMatrixAt(i, mx); cc.setHSL(tint[0] + (R() - 0.5) * 0.05, tint[1], tint[2] * (0.75 + R() * 0.5)); m.setColorAt(i, cc); });
  m.name = 'fg-grass'; m.frustumCulled = false; m.receiveShadow = true; return m;
}
/** Cloud sprites: camera-facing soft clouds in the sky, lit on top; `list` = [{ pos, size, v }]. */
export function cloudSprites(list, { warm = false, opacity = 0.95, tint = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.name = 'clouds';
  const byV = new Map(); list.forEach((c) => { const v = (c.v ?? 0) % 3; if (!byV.has(v)) byV.set(v, []); byV.get(v).push(c); });
  for (const [v, items] of byV) {
    const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: cloudTex(v, warm), color: tint, transparent: true, opacity, fog: false, side: THREE.DoubleSide }));
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.62), mat, items.length); mesh.frustumCulled = false; mesh.renderOrder = -4;
    const mx = new THREE.Matrix4(), pos = V(0, 0, 0), sc = V(1, 1, 1), q = new THREE.Quaternion();
    mesh.userData.update = (t, w) => { q.copy(w.camera.quaternion); items.forEach((c, i) => { pos.set(c.pos[0] + t * (c.drift ?? 0.6), c.pos[1], c.pos[2]); sc.setScalar(c.size); mx.compose(pos, q, sc); mesh.setMatrixAt(i, mx); }); mesh.instanceMatrix.needsUpdate = true; };
    g.add(mesh);
  }
  return g;
}
export const softSprite = () => paintedTexture('soft-sprite-r', 128, 128, (ctx, w) => {
  const img = ctx.createImageData(w, w), d = img.data;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const r = Math.hypot(x / w - 0.5, y / w - 0.5) * 2, n = fbm(x / 22, y / 22, 301, 3), a = clamp01((1 - r) * 1.4) * (0.55 + 0.45 * n), i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * a * 255; }
  ctx.putImageData(img, 0, 0);
}, { repeat: false });
/** Smoke rising from a chimney: soft sprites that rise, spread and fade on loops. */
export function smokePlume({ at = [0, 0, 0], n = 26, rise = 7, spread = 1.4, size = 1.0, color = '#cfc4d8', seed = 3, life = 6, wind = [0.5, 0] } = {}) {
  const R = rng(seed), mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity: 0.32, fog: false, side: THREE.DoubleSide }));
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); m.frustumCulled = false; m.renderOrder = 5;
  const P = Array.from({ length: n }, () => ({ o: R(), a: R() * TAU, s: 0.6 + R() * 0.8, r: R() })), mx = new THREE.Matrix4(), pos = V(0, 0, 0), sc = V(1, 1, 1), q = new THREE.Quaternion(), c = new THREE.Color();
  m.userData.update = (t, w) => {
    q.copy(w.camera.quaternion);
    P.forEach((p, i) => { const u = (p.o + t / life) % 1, k = Math.sqrt(u); pos.set(at[0] + Math.cos(p.a) * spread * k * p.r + wind[0] * u * u * 3, at[1] + rise * u, at[2] + Math.sin(p.a) * spread * k * p.r + wind[1] * u * u * 3); sc.setScalar(size * p.s * (0.3 + 2.4 * u) * Math.min(1, (1 - u) * 4)); mx.compose(pos, q, sc); m.setMatrixAt(i, mx); });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
