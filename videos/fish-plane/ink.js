// Drawing helpers for flat ink-outlined cutouts lit like the cards (from the cherry Short's dog).
import * as THREE from 'three';
import { contactShadow, LIT, litCardMaterial, PX_M, shadeCard } from 'cutout';
import { clamp01, hash, lerp, TAU } from './base.js';

// ---------------------------------------------------------------- drawing helpers shared with wear.js
export const INK = '#1a1a1f';
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** A closed Catmull-Rom curve through pts, as a dense polygon. */
export function spline(pts, per = 8) {
  const out = [], N = pts.length;
  for (let i = 0; i < N; i++) { const a = pts[(i - 1 + N) % N], b = pts[i], c = pts[(i + 1) % N], d = pts[(i + 2) % N]; for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3); out.push([f(0), f(1)]); } }
  return out;
}
export const ell = (cx, cy, rx, ry, n = 22, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; });
/** A limb as a polygon: a bowed centre line S -> E -> H with a radius at each of the three. */
export function limb(S, E, H, r0, r1, r2, n = 12) {
  const C = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2], L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * S[0] + 2 * u * t * C[0] + t * t * H[0], y = u * u * S[1] + 2 * u * t * C[1] + t * t * H[1], tx = 2 * u * (C[0] - S[0]) + 2 * t * (H[0] - C[0]), ty = 2 * u * (C[1] - S[1]) + 2 * t * (H[1] - C[1]), l = Math.hypot(tx, ty) || 1, r = t < 0.5 ? lerp(r0, r1, t * 2) : lerp(r1, r2, t * 2 - 1); L.push([x + (ty / l) * r, y - (tx / l) * r]); R.push([x - (ty / l) * r, y + (tx / l) * r]); }
  const ex = H[0] - C[0], ey = H[1] - C[1], el = Math.hypot(ex, ey) || 1; return [...L, [H[0] + (ex / el) * r2 * 0.8, H[1] + (ey / el) * r2 * 0.8], ...R.reverse()];
}
/**
 * The edge of a shaggy shape: the polygon's outline broken into locks of hair. Each lock leaves the edge along
 * (outward normal * kn + flow) and comes back, so hair hangs with gravity, streams in wind or stands out as fluff.
 * round = 1 gives soft cloud scallops, 0 pointed locks. Returns a Path2D.
 */
export function furPath(poly, { sp = 24, len = 26, flow = [0.15, 1], kn = 0.6, seed = 1, round = 0, min = 0.32, flat = 0.4 } = {}) {
  const N = poly.length, P = new Path2D(); let area = 0; const L = [0];
  for (let i = 0; i < N; i++) { const a = poly[i], b = poly[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; L.push(L[i] + dist(a, b)); }
  const sg = area > 0 ? 1 : -1, tot = L[N], n = Math.max(6, Math.round(tot / sp));
  const at = (s) => { s = ((s % tot) + tot) % tot; let i = 0; while (i < N - 1 && L[i + 1] < s) i++; const a = poly[i], b = poly[(i + 1) % N], u = (s - L[i]) / (L[i + 1] - L[i] || 1), tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1; return [a[0] + tx * u, a[1] + ty * u, tx / tl, ty / tl]; };
  const S = (k) => ((k + 0.4 * (hash(k % n, seed) - 0.5)) * tot) / n;
  for (let k = 0; k < n; k++) {
    const A = at(S(k)), B = at(k + 1 === n ? S(0) + tot : S(k + 1)), m = at((S(k) + (k + 1 === n ? S(0) + tot : S(k + 1))) / 2), nx = sg * m[3], ny = -sg * m[2];
    let dx = nx * kn + flow[0], dy = ny * kn + flow[1], dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; let dn = dx * nx + dy * ny;
    if (dn < min) { dx += nx * (min - dn) * 1.7; dy += ny * (min - dn) * 1.7; dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; dn = dx * nx + dy * ny; }
    const l = len * (0.55 + 0.9 * hash(k, seed + 7)) * (flat + (1 - flat) * clamp01(dn * 1.3));
    if (!k) P.moveTo(A[0], A[1]);
    if (round) P.bezierCurveTo(A[0] + dx * l * 1.25, A[1] + dy * l * 1.25, B[0] + dx * l * 1.25, B[1] + dy * l * 1.25, B[0], B[1]);
    else { const tx = m[0] + dx * l + (B[0] - A[0]) * 0.18, ty = m[1] + dy * l + (B[1] - A[1]) * 0.18; P.quadraticCurveTo(A[0] + dx * l * 0.85, A[1] + dy * l * 0.85, tx, ty); P.quadraticCurveTo(B[0] + dx * l * 0.2, B[1] + dy * l * 0.2, B[0], B[1]); }
  }
  P.closePath(); return P;
}
export const ink = (ctx, P, w = 8, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; P ? ctx.stroke(P) : ctx.stroke(); };
export const shadeHex = (hex, k, to = '#000000') => { const a = new THREE.Color(hex), b = new THREE.Color(to); a.lerp(b, k); return `#${a.getHexString()}`; };
/** Fill a furry shape, draw what lies inside it (patches, inner locks), then its ink outline. */
export function fur(ctx, poly, o, inside) {
  const P = furPath(poly, o); ctx.fillStyle = o.fill; ctx.fill(P); ctx.save(); ctx.clip(P); if (inside) inside(ctx);
  if (o.locks) { const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), f = o.flow || [0.15, 1], fl = Math.hypot(f[0], f[1]) || 1;
    for (let i = 0; i < o.locks; i++) { const x = lerp(x0, x1, hash(i, o.seed + 21)), y = lerp(y0, y1, hash(i, o.seed + 22)), l = (o.lockLen || 30) * (0.6 + 0.8 * hash(i, o.seed + 23)), dx = (f[0] / fl) * l, dy = (f[1] / fl) * l, b = (hash(i, o.seed + 24) - 0.5) * l * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx * 0.5 + (dy / l) * b, y + dy * 0.5 - (dx / l) * b, x + dx, y + dy); ink(ctx, null, o.lockW || 3.5, i % 3 ? o.lockCol || shadeHex(o.fill, 0.28) : shadeHex(o.fill, 0.3, '#ffffff')); } }
  ctx.restore(); ink(ctx, P, o.w || 8);
  return P;
}

// ---------------------------------------------------------------- textures: picture, a puffy normal map from its own alpha, a shadow silhouette
let BLACK = null; const blackTex = () => { if (!BLACK) { BLACK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); BLACK.needsUpdate = true; } return BLACK; };
function blur(a, w, h, r) { const t = new Float32Array(w * h), k = 1 / (2 * r + 1); for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = s * k; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s * k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } }
/** { map, normalMap, shadowMap } for a drawn canvas: the three textures the kit's card shader and shadow pass need. */
export function inkMaps(c, { dome = 26, k = 1 } = {}) {
  const w = c.width, h = c.height, ctx = c.getContext('2d'), img = ctx.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = img[i * 4 + 3] > 127 ? 1 : 0;
  const m = a.slice(); for (let p = 0; p < 3; p++) blur(a, w, h, dome);
  const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const nd = new ImageData(w, h), K = dome * 3.1 * k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let nx = 0, ny = 0; if (m[i]) { nx = -(a[y * w + Math.min(w - 1, x + 1)] - a[y * w + Math.max(0, x - 1)]) * K; ny = (a[Math.min(h - 1, y + 1) * w + x] - a[Math.max(0, y - 1) * w + x]) * K; } const l = Math.hypot(nx, ny, 1); nd.data[i * 4] = (nx / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 3] = 255; }
  nc.getContext('2d').putImageData(nd, 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const normalMap = new THREE.CanvasTexture(nc); normalMap.colorSpace = THREE.NoColorSpace;
  const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const sx = sc.getContext('2d'), dr = LIT.card.shadowDilate * 0.6; for (let q = 0; q < 12; q++) sx.drawImage(c, Math.cos((q / 12) * TAU) * dr, Math.min(0, Math.sin((q / 12) * TAU) * dr)); sx.drawImage(c, 0, 0);
  const shadowMap = new THREE.CanvasTexture(sc); shadowMap.generateMipmaps = false; shadowMap.minFilter = THREE.LinearFilter; shadowMap.colorSpace = THREE.SRGBColorSpace;
  return { map, normalMap, shadowMap };
}
/** A flat drawn piece lit like a card: { group, mesh, mat, set(maps), shade(sun, grade) } with a shadow caster. Origin = (ox, oy) px of the canvas. */
export function inkCard(w, h, ox, oy, { shadow = true, contact = null } = {}) {
  const group = new THREE.Group(), pivot = new THREE.Group(); group.add(pivot);
  const geo = (seg) => new THREE.PlaneGeometry(w * PX_M, h * PX_M, 1, seg).translate((w / 2 - ox) * PX_M, (oy - h / 2) * PX_M, 0);
  const mat = litCardMaterial(), mesh = new THREE.Mesh(geo(1), mat); mesh.receiveShadow = true; mesh.castShadow = false; pivot.add(mesh); mat.uniforms.emissiveMap.value = blackTex();
  const rig = { group, pivot, mesh, mat, maps: null };
  if (shadow) {
    const depth = new THREE.MeshDepthMaterial({ alphaTest: 0.5 }), twist = rig.proxyTwist = { value: 0 };
    depth.onBeforeCompile = (sh) => { sh.uniforms.uTwist = twist; sh.vertexShader = 'uniform float uTwist;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float tw = uTwist * smoothstep(0.02, 0.2, position.y); transformed = vec3(position.x * cos(tw), position.y, -position.x * sin(tw)); }'); }; depth.customProgramCacheKey = () => 'fp-ink-shadow-twist';
    const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaTest: 0.5, side: THREE.DoubleSide }), proxy = new THREE.Mesh(geo(40), pm); proxy.castShadow = true; proxy.customDepthMaterial = depth; proxy.name = 'card-shadow'; proxy.raycast = () => {}; pivot.add(proxy); Object.assign(rig, { proxy, proxyMat: pm, depthMat: depth });
  }
  if (contact) { rig.contact = contactShadow(contact[0], contact[1], { strength: LIT.card.contactK }); group.add(rig.contact); }
  rig.set = (maps) => { if (maps === rig.maps) return; rig.maps = maps; mat.uniforms.map.value = maps.map; mat.uniforms.normalMap.value = maps.normalMap; mat.needsUpdate = true; if (rig.proxy) { rig.depthMat.map = maps.shadowMap; rig.proxyMat.map = maps.shadowMap; rig.proxyMat.needsUpdate = true; rig.depthMat.needsUpdate = true; } };
  rig.shade = (sun, grade = 'exterior') => { if (rig.proxy) shadeCard(rig, sun?.userData?.dir, sun?.color, grade, sun?.shadow?.camera); };
  return rig;
}

