// The farm dog: a DRAWN CUTOUT like the people (canvas drawings on one flat card, ink outline, flat colours, lit by the
// kit's card shader, a sun-facing shadow caster and a contact patch). A big shaggy bearded-collie type, drawn facing
// screen-left in three-quarter front view. Every pose is its own drawing (cached). Also: the spray flung off when it shakes.
import * as THREE from 'three';
import { blendKeepAlpha, contactShadow, LIT, litCardMaterial, PX_M, shadeCard } from 'cutout';
import { clamp01, hash, lerp, noRay, sm, TAU, V } from './base.js';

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
function limb(S, E, H, r0, r1, r2, n = 12) {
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
const ink = (ctx, P, w = 8, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; P ? ctx.stroke(P) : ctx.stroke(); };
const shadeHex = (hex, k, to = '#000000') => { const a = new THREE.Color(hex), b = new THREE.Color(to); a.lerp(b, k); return `#${a.getHexString()}`; };
/** Fill a furry shape, draw what lies inside it (patches, inner locks), then its ink outline. */
function fur(ctx, poly, o, inside) {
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
    depth.onBeforeCompile = (sh) => { sh.uniforms.uTwist = twist; sh.vertexShader = 'uniform float uTwist;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float tw = uTwist * smoothstep(0.02, 0.2, position.y); transformed = vec3(position.x * cos(tw), position.y, -position.x * sin(tw)); }'); }; depth.customProgramCacheKey = () => 'ch-ink-shadow-twist';
    const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaTest: 0.5, side: THREE.DoubleSide }), proxy = new THREE.Mesh(geo(40), pm); proxy.castShadow = true; proxy.customDepthMaterial = depth; proxy.name = 'card-shadow'; proxy.raycast = () => {}; pivot.add(proxy); Object.assign(rig, { proxy, proxyMat: pm, depthMat: depth });
  }
  if (contact) { rig.contact = contactShadow(contact[0], contact[1], { strength: LIT.card.contactK }); group.add(rig.contact); }
  rig.set = (maps) => { if (maps === rig.maps) return; rig.maps = maps; mat.uniforms.map.value = maps.map; mat.uniforms.normalMap.value = maps.normalMap; mat.needsUpdate = true; if (rig.proxy) { rig.depthMat.map = maps.shadowMap; rig.proxyMat.map = maps.shadowMap; rig.proxyMat.needsUpdate = true; rig.depthMat.needsUpdate = true; } };
  rig.shade = (sun, grade = 'exterior') => { if (rig.proxy) shadeCard(rig, sun?.userData?.dir, sun?.color, grade, sun?.shadow?.camera); };
  return rig;
}

// ---------------------------------------------------------------- the dog's drawings
const DW = 960, DH = 704, GY = 676, OX = 480;
const rest = { nf: [[394, 452], [384, 662]], ff: [[340, 440], [318, 650]], nh: [[652, 416], [672, 662]], fh: [[606, 408], [612, 650]] };
const legs0 = { nf: [0, 0], ff: [0, 0], nh: [0, 0], fh: [0, 0] };
const BASE = { head: [258, 300], hr: 104, tilt: 0, chest: [404, 408], rump: [640, 394], ...legs0, tail: [0.95, 0], ear: 0.06, mouth: 'pant', eyes: 'open', sw: [0, 0, 0, 0], dy: 0, splay: 0 };
const trot = (a, b, dy, ear, tail, tongue) => ({ nf: a[0], fh: a[1], ff: b[0], nh: b[1], dy, ear, tail: [0.8, tail], mouth: 'pant', tongue, head: [258, 300 + dy * 0.5] });
const brace = { nf: [-0.25, 0], ff: [0.5, 0], nh: [-0.4, 0], fh: [0.45, 0], splay: 1, eyes: 'shut', mouth: 'flap' };
export const POSES = {
  stand: {}, look: { head: [262, 272], tilt: -0.24, mouth: 'shut', ear: 0.3, tail: [1.2, 0.2] },
  trot0: trot([[0.95, 0.28], [0.85, 0.22]], [[-0.9, 0.14], [-0.9, 0.1]], -12, 0.6, 0.35, 1),
  trot1: trot([[0.15, 0], [0.1, 0]], [[-0.05, 1], [-0.1, 0.9]], 7, 0.15, -0.1, -0.5),
  trot2: trot([[-0.9, 0.14], [-0.9, 0.1]], [[0.95, 0.28], [0.85, 0.22]], -12, 0.6, -0.35, 1),
  trot3: trot([[-0.05, 1], [-0.1, 0.9]], [[0.15, 0], [0.1, 0]], 7, 0.15, 0.1, -0.5),
  shake0: { ...brace, tilt: -0.5, sw: [-1, 0.35, 0, 0], ear: 1, tail: [0.7, 0.1] },
  shake1: { ...brace, tilt: 0.48, sw: [1, -1, 0.4, -0.3], ear: -1, tail: [0.7, -0.4] },
  shake2: { ...brace, tilt: -0.34, sw: [-0.7, 1, -1, 0.7], ear: 1, tail: [0.6, 0.9] },
  shake3: { ...brace, tilt: 0.18, sw: [0.45, -0.5, 1, -1], ear: -0.6, tail: [0.5, -1.2] },
  fluff: { head: [262, 262], tilt: -0.1, mouth: 'smile', eyes: 'happy', ear: 0.12, tail: [1.5, 0.15], fluff: 1 },
  eat0: { head: [246, 556], tilt: 0.42, chest: [404, 428], mouth: 'chomp', eyes: 'low', ear: 0.25, tail: [1.3, 0.5], nf: [0.35, 0], ff: [0.5, 0] },
  eat1: { head: [252, 532], tilt: 0.3, chest: [404, 424], mouth: 'lick', eyes: 'happy', ear: 0.1, tail: [1.3, -0.5], nf: [0.35, 0], ff: [0.5, 0] },
  sit: { head: [300, 262], tilt: -0.06, chest: [420, 418], rump: [606, 566], sit: 1, mouth: 'pant', tail: [-0.35, 0], ear: 0.06 },
};
function drawDog(ctx, name, wet) {
  const p = { ...BASE, ...POSES[name] }, fl = p.fluff || 0, dry = 1 - wet;
  const fat = lerp(1, 0.8, wet) * (1 + 0.46 * fl), GREY = shadeHex(fl ? '#a2abbd' : '#8a93a6', 0.3 * wet, '#2c3140'), DARK = shadeHex(fl ? '#8d96a9' : '#6b7488', 0.32 * wet, '#262a36'), WHITE = shadeHex(fl ? '#fffdf6' : '#f6f0e2', 0.3 * wet, '#6f6a66'), PAW = WHITE;
  // how the hair lies: dry = shaggy locks hanging; wet = long thin strands straight down; fluffed = short soft scallops standing out
  const F = (sweep = 0, o = {}) => ({ sp: lerp(26, 15, wet) + 8 * fl, len: (lerp(30, 44, wet) - 12 * fl) * (1 + 0.5 * Math.abs(sweep)), flow: fl ? [0, 0.12] : [0.12 * dry + sweep * 1.5, lerp(1, 1.5, wet) * (1 - 0.6 * Math.abs(sweep))], kn: fl ? 1 : lerp(0.6, 0.2, wet), round: fl, locks: 0, w: lerp(8, 6.5, wet), min: lerp(0.32, 0.14, wet), flat: lerp(0.4, 0.12, wet), lockW: lerp(3.5, 2.6, wet), lockLen: lerp(30, 46, wet), ...o, ...(o.locks ? { locks: Math.round(o.locks * lerp(1, 0.6, wet)) } : {}) });
  const dy = p.dy, C = [p.chest[0] + p.sw[1] * 12, p.chest[1] + dy], Rm = [p.rump[0] + p.sw[2] * 12, p.rump[1] + dy], crx = 102 * fat, cry = 96 * fat, rrx = 92 * fat, rry = 82 * fat, sit = p.sit || 0;
  const drips = (pts, seed) => { if (wet < 0.4) return; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], s = 5 + 4 * hash(i, seed), d = 14 + 40 * hash(i, seed + 1); ctx.beginPath(); ctx.moveTo(x, y + d - s * 1.9); ctx.quadraticCurveTo(x + s, y + d, x, y + d + s * 0.9); ctx.quadraticCurveTo(x - s, y + d, x, y + d - s * 1.9); ctx.closePath(); ctx.fillStyle = '#bfe4ff'; ctx.fill(); ink(ctx, null, 3); } };
  // ---- tail (behind everything): a plume that hangs off a curved bone
  { const b = [Rm[0] + rrx * 0.72, Rm[1] - rry * 0.45], a = -p.tail[0] + p.tail[1] * 0.5 + (sit ? 0.2 : 0), L = 150 * lerp(1, 0.92, wet), tip = [b[0] + Math.cos(a) * L * 0.7 + p.sw[3] * 46, b[1] + Math.sin(a) * L], mid = [b[0] + Math.cos(a * 0.4) * L * 0.55 + p.sw[3] * 14, b[1] + Math.sin(a * 0.4) * L * 0.5 - 6];
    fur(ctx, limb(b, mid, tip, 30 * fat, lerp(30, 13, wet) * (1 + 0.5 * fl), lerp(23, 7, wet) * (1 + 0.6 * fl)), F(p.sw[3], { fill: GREY, len: lerp(54, 40, wet) - 22 * fl, seed: 5, locks: 10 }), (c) => { c.beginPath(); c.arc(tip[0], tip[1], 40, 0, TAU); c.fillStyle = WHITE; c.fill(); }); if (!sit) drips([[tip[0], tip[1]], [mid[0] + 12, mid[1] + 20]], 3); }
  // ---- one leg: a furry column and a big white paw; the far pair is drawn first and darker
  const leg = (k, far) => {
    const [S0, P0] = rest[k], [s, l] = p[k], hind = k[1] === 'h', sp = p.splay * (k === 'nf' || k === 'nh' ? 1 : -1) * 16;
    let S = [S0[0] + (hind ? p.sw[2] : p.sw[1]) * 10, S0[1] + dy], paw = [P0[0] - s * 80 + sp, P0[1] - l * 50];
    if (sit && hind) { const fx = far ? 505 : 548, py = far ? 652 : 664; paw = [fx, py]; S = [Rm[0] - 20 + (far ? -34 : 0), Rm[1] + 20];
      fur(ctx, ell(S[0] + 4, S[1] + 6, 78 * fat, 72 * fat, 20), F(0, { fill: far ? DARK : GREY, seed: far ? 31 : 32, locks: far ? 0 : 12 })); }      // the folded thigh
    if (sit && !hind) { S = [C[0] + (far ? -64 : -12), C[1] + 46]; paw = [far ? 352 : 408, far ? 652 : 664]; }
    const bend = hind ? [26 + l * 26 - s * 10, -6] : [8 + l * 34, -4 - l * 10], E = [(S[0] + paw[0]) / 2 + bend[0], (S[1] + paw[1]) / 2 + bend[1]], w0 = (hind ? 40 : 36) * fat, w1 = lerp(29, 21, wet) * (1 + 0.35 * fl), w2 = lerp(27, 19, wet) * (1 + 0.3 * fl);
    if (!(sit && hind)) fur(ctx, limb(S, E, [paw[0], paw[1] - 8], w0, w1, w2), F(0, { fill: far ? DARK : GREY, len: lerp(22, 30, wet) - 6 * fl, seed: k.charCodeAt(0) + (far ? 3 : 0), locks: far ? 4 : 9, sp: lerp(22, 14, wet) + 6 * fl }), (c) => { c.fillStyle = far ? shadeHex(WHITE, 0.14) : WHITE; c.beginPath(); c.ellipse(paw[0], paw[1] - 30, 60, 62, 0, 0, TAU); c.fill(); });
    // paw: toes pointing at the viewer's left, lifted paws hang
    const tip = l > 0.4 ? 0.5 : 0, prx = lerp(37, 31, wet), pry = 21; ctx.save(); ctx.translate(paw[0] - 6, paw[1]); ctx.rotate(tip); ctx.beginPath(); ctx.ellipse(0, 0, prx, pry, 0, 0, TAU); ctx.fillStyle = far ? shadeHex(PAW, 0.14) : PAW; ctx.fill(); ink(ctx, null, 7);
    for (const tx of [-0.42, 0.02]) { ctx.beginPath(); ctx.moveTo(tx * prx * 1.2 - 6, 2); ctx.quadraticCurveTo(tx * prx * 1.2 - 9, pry * 0.6, tx * prx * 1.2 - 5, pry * 0.92); ink(ctx, null, 4); } ctx.restore();
    if (wet > 0.4 && l < 0.3 && !far) drips([[paw[0] + 30, paw[1] - 70]], k.charCodeAt(1));
  };
  leg('fh', true); leg('ff', true);
  // ---- body: deep chest, tucked belly, round rump (sitting: the back slopes down to the haunches)
  const body = spline([[C[0] - crx * 0.86, C[1] - cry * 0.66], [C[0] - crx * 0.1, C[1] - cry * 1.0], [(C[0] + Rm[0]) / 2, Math.min(C[1] - cry, Rm[1] - rry) + (sit ? 40 : 12) * fat], [Rm[0], Rm[1] - rry], [Rm[0] + rrx * 0.84, Rm[1] - rry * 0.52], [Rm[0] + rrx, Rm[1] + rry * 0.15], [Rm[0] + rrx * 0.62, Rm[1] + rry * 0.92], [Rm[0] - rrx * 0.5, Rm[1] + rry * (sit ? 1 : 0.9)], [(C[0] + Rm[0]) / 2 + 14, Math.max(Rm[1] + rry * 0.8, C[1] + cry * 0.7) - (sit ? 0 : 10 * dry)], [C[0] + crx * 0.2, C[1] + cry * 1.0], [C[0] - crx * 0.62, C[1] + cry * 0.88], [C[0] - crx * 1.0, C[1] + cry * 0.15]], 9);
  const bsw = (p.sw[1] + p.sw[2]) / 2;
  fur(ctx, body, F(bsw, { fill: GREY, seed: 11, locks: 46, len: lerp(34, 50, wet) - 14 * fl }), (c) => {
    c.fillStyle = DARK; c.beginPath(); c.ellipse((C[0] + Rm[0]) / 2 + 30, Math.min(C[1] - cry, Rm[1] - rry) + 10, 190, 62, 0.04, 0, TAU); c.fill();                            // darker saddle along the back
    c.fillStyle = WHITE; c.beginPath(); c.ellipse(C[0] - crx * 0.62, C[1] + cry * 0.3, crx * 0.66, cry * 0.95, 0.12, 0, TAU); c.fill();                                // white bib on the chest
    c.beginPath(); c.ellipse(C[0] - crx * 0.1, C[1] - cry * 0.75, crx * 0.6, cry * 0.36, -0.3, 0, TAU); c.fill();                                                    // white collar over the shoulders
    if (wet > 0.4) for (let i = 0; i < 7; i++) { const x = C[0] - 30 + i * 46, y = C[1] - cry * 0.5 + 16 * hash(i, 9); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 50, x - 2, y + 96); ink(c, null, 4, 'rgba(215,236,255,0.75)'); }   // wet shine
  });
  drips([[C[0] + 40, C[1] + cry * 0.9], [C[0] + 150, C[1] + cry * 0.82], [Rm[0] - 10, Rm[1] + rry * 0.9], [C[0] - 30, C[1] + cry]], 13);
  leg('nh', false); leg('nf', false);
  // ---- head (drawn in its own tilted frame; the hair still hangs toward the ground)
  const hx = p.head[0] + p.sw[0] * 14, hy = p.head[1] + (p.head === BASE.head ? dy * 0.6 : 0), hr = p.hr * lerp(1, 0.86, wet) * (1 + 0.3 * fl), ct = Math.cos(-p.tilt), st = Math.sin(-p.tilt), hs = p.sw[0];
  const HF = (o = {}) => { const f = F(hs, o), fx = f.flow[0], fy = f.flow[1]; return { ...f, flow: [fx * ct - fy * st, fx * st + fy * ct] }; };
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.tilt);
  const ear = (side, far) => { const fl2 = clamp01(side > 0 ? p.ear : -p.ear) + Math.abs(p.ear) * 0.25 * (p.ear * side < 0 ? 1 : 0), a = side * (0.12 + fl2 * 1.25), top = [side * hr * 0.7, -hr * 0.42], L = hr * lerp(1.12, 1.3, wet), mid = [top[0] + Math.sin(a) * L * 0.5 + side * 10, top[1] + Math.cos(a) * L * 0.5], end = [top[0] + Math.sin(a) * L, top[1] + Math.cos(a) * L];
    fur(ctx, limb(top, mid, end, hr * 0.3, hr * lerp(0.34, 0.2, wet) * (1 + 0.4 * fl), hr * lerp(0.22, 0.1, wet) * (1 + 0.5 * fl)), HF({ fill: far ? DARK : shadeHex(DARK, 0.08), len: lerp(30, 40, wet) - 10 * fl, seed: side > 0 ? 41 : 42, locks: 7, flow: fl ? [0, 0.12] : [Math.sin(a) * 1.2 + hs * 1.2, Math.cos(a) * 1.2] })); return end; };
  const e0 = ear(-1, true);
  fur(ctx, ell(0, 0, hr, hr * 0.98, 26), HF({ fill: GREY, seed: 51, locks: 14, len: lerp(26, 34, wet) - 8 * fl }), (c) => {
    c.fillStyle = WHITE; c.beginPath(); c.moveTo(-hr * 0.5, -hr * 1.1); c.quadraticCurveTo(-hr * 0.22, -hr * 0.2, -hr * 0.9, hr * 0.5); c.lineTo(hr * 0.5, hr * 1.2); c.quadraticCurveTo(hr * 0.02, -hr * 0.1, hr * 0.05, -hr * 1.1); c.closePath(); c.fill(); });                 // white blaze up the forehead
  const e1 = ear(1, false);
  // muzzle and beard
  const mz = [-hr * 0.2, hr * 0.5], open = p.mouth === 'pant' || p.mouth === 'flap' || p.mouth === 'chomp' ? 1 : 0;
  fur(ctx, ell(mz[0], mz[1], hr * 0.6, hr * 0.5, 18), HF({ fill: WHITE, seed: 61, locks: 8, len: lerp(34, 52, wet) - 12 * fl, sp: lerp(22, 13, wet) + 6 * fl }), (c) => {
    if (open) { c.fillStyle = '#5a1c26'; c.beginPath(); c.ellipse(mz[0] + 2, mz[1] + hr * 0.22, hr * 0.24, hr * (p.mouth === 'chomp' ? 0.12 : 0.17), 0, 0, TAU); c.fill(); ink(c, null, 5); } });
  if (p.mouth === 'pant' || p.mouth === 'flap' || p.mouth === 'lick') {                 // the tongue hangs out over the beard
    const tl = p.mouth === 'lick' ? hr * 0.42 : hr * (0.5 + 0.12 * (p.tongue || 0)), ta = p.mouth === 'flap' ? -hs * 1.2 : p.mouth === 'lick' ? -1.1 : 0.16 + 0.3 * (p.tongue || 0) * 0.5, bx = mz[0] + 6, by = mz[1] + hr * 0.24;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ta - p.tilt * 0.6); ctx.beginPath(); ctx.moveTo(-hr * 0.15, 0); ctx.bezierCurveTo(-hr * 0.2, tl * 0.7, -hr * 0.16, tl, 0, tl); ctx.bezierCurveTo(hr * 0.16, tl, hr * 0.2, tl * 0.7, hr * 0.15, 0); ctx.closePath(); ctx.fillStyle = '#f2879c'; ctx.fill(); ink(ctx, null, 6); ctx.beginPath(); ctx.moveTo(0, tl * 0.2); ctx.lineTo(0, tl * 0.72); ink(ctx, null, 3.5, '#b9506a'); ctx.restore(); }
  // nose and mouth line
  const nz = [mz[0] - 2, mz[1] - hr * 0.24]; ctx.beginPath(); ctx.moveTo(nz[0] - hr * 0.19, nz[1] - hr * 0.08); ctx.quadraticCurveTo(nz[0], nz[1] - hr * 0.2, nz[0] + hr * 0.19, nz[1] - hr * 0.08); ctx.quadraticCurveTo(nz[0] + hr * 0.16, nz[1] + hr * 0.13, nz[0], nz[1] + hr * 0.16); ctx.quadraticCurveTo(nz[0] - hr * 0.16, nz[1] + hr * 0.13, nz[0] - hr * 0.19, nz[1] - hr * 0.08); ctx.closePath(); ctx.fillStyle = '#17151a'; ctx.fill(); ink(ctx, null, 5);
  ctx.beginPath(); ctx.ellipse(nz[0] - hr * 0.06, nz[1] - hr * 0.05, hr * 0.06, hr * 0.03, -0.3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  if (!open) { ctx.beginPath(); ctx.moveTo(nz[0], nz[1] + hr * 0.16); ctx.lineTo(nz[0], nz[1] + hr * 0.27); const sm2 = p.mouth === 'smile' ? 0.14 : 0.07; ctx.moveTo(nz[0] - hr * 0.26, nz[1] + hr * (0.27 - sm2)); ctx.quadraticCurveTo(nz[0] - hr * 0.12, nz[1] + hr * (0.3 + sm2), nz[0], nz[1] + hr * 0.27); ctx.quadraticCurveTo(nz[0] + hr * 0.12, nz[1] + hr * (0.3 + sm2), nz[0] + hr * 0.26, nz[1] + hr * (0.27 - sm2)); ink(ctx, null, 5); }
  // eyes, then the fringe that hangs half over them
  const EY = [[-hr * 0.52, -hr * 0.12], [hr * 0.22, -hr * 0.14]];
  for (const [i, [ex, ey]] of EY.entries()) {
    if (p.eyes === 'shut') { ctx.beginPath(); ctx.moveTo(ex - hr * 0.13, ey - hr * 0.07); ctx.lineTo(ex + (i ? -1 : 1) * hr * 0.04, ey + hr * 0.02); ctx.lineTo(ex - hr * 0.13 + hr * 0.26 * (i ? 1 : 0) + (i ? 0 : 0), ey + hr * 0.1); ctx.moveTo(ex + hr * 0.13, ey - hr * 0.07); ctx.lineTo(ex + (i ? -1 : 1) * hr * 0.04, ey + hr * 0.02); ctx.lineTo(ex + hr * 0.13, ey + hr * 0.1); ink(ctx, null, 6); }
    else if (p.eyes === 'happy') { ctx.beginPath(); ctx.moveTo(ex - hr * 0.13, ey + hr * 0.05); ctx.quadraticCurveTo(ex, ey - hr * 0.16, ex + hr * 0.13, ey + hr * 0.05); ink(ctx, null, 7); }
    else { const dyE = p.eyes === 'low' ? hr * 0.05 : 0; ctx.beginPath(); ctx.ellipse(ex, ey + dyE, hr * 0.115, hr * 0.13, 0, 0, TAU); ctx.fillStyle = '#231a16'; ctx.fill(); ink(ctx, null, 4); ctx.beginPath(); ctx.arc(ex - hr * 0.035, ey - hr * 0.045 + dyE, hr * 0.04, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); }
  }
  { const n = wet > 0.4 ? 8 : 6, cx = -hr * 0.16;
    for (const layer of [0, 1]) for (let i = 0; i < n - layer; i++) { const u = (i + 0.5 * layer) / (n - 1), x0 = lerp(-hr * 0.8, hr * 0.58, u), w = hr * lerp(0.36, 0.22, wet) * (1 + 0.3 * fl) * (0.8 + 0.5 * hash(i, 70 + layer)), y0 = -hr * (0.66 + 0.3 * Math.sin(u * Math.PI)) + layer * hr * 0.16, L = hr * (0.42 + 0.3 * hash(i, 71 + layer) + 0.14 * wet - 0.14 * fl) * (p.eyes === 'shut' ? 0.8 : 1), near = Math.min(Math.abs(x0 - EY[0][0]), Math.abs(x0 - EY[1][0])) < hr * 0.2 && p.eyes === 'open', tx = x0 + (x0 - cx) * 0.3 + st * L * 0.8 + hs * L * 1.5 + (hash(i, 72 + layer) - 0.5) * 12, ty = Math.min(y0 + L * (1 - 0.5 * Math.abs(hs)), near ? EY[0][1] + hr * 0.01 : 1e9);
      const side = () => { ctx.moveTo(x0 - w / 2, y0); ctx.quadraticCurveTo(x0 - w * 0.62 + (x0 - cx) * 0.12, y0 + (ty - y0) * 0.62, tx, ty); ctx.quadraticCurveTo(x0 + w * 0.6 + (x0 - cx) * 0.12, y0 + (ty - y0) * 0.5, x0 + w / 2, y0); };
      ctx.beginPath(); side(); ctx.closePath(); ctx.fillStyle = Math.abs(x0 - cx) < hr * 0.34 ? WHITE : layer ? GREY : shadeHex(GREY, 0.12, '#ffffff'); ctx.fill(); ctx.beginPath(); side(); ink(ctx, null, 5); } }
  ctx.restore();
  { const c = Math.cos(p.tilt), s = Math.sin(p.tilt), W2 = (q) => [hx + q[0] * c - q[1] * s, hy + q[0] * s + q[1] * c]; if (Math.abs(p.ear) < 0.5) drips([W2(e0), W2(e1), W2([mz[0] - 10, mz[1] + hr * 0.5]), W2([mz[0] + 40, mz[1] + hr * 0.45])], 23); }
  // ---- just dried: little sparkles round the fluff
  if (fl) for (const [x, y, r] of [[120, 170, 20], [820, 250, 24], [560, 150, 16], [880, 470, 14], [150, 470, 13]]) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = '#fff6c8'; ctx.fill(); ink(ctx, null, 3.5); }
}
const dogCache = new Map();
function dogMaps(pose, wet, flip) {
  const key = `${pose}|${wet}|${flip ? 1 : 0}`; if (dogCache.has(key)) return dogCache.get(key);
  const c = document.createElement('canvas'); c.width = DW; c.height = DH; const ctx = c.getContext('2d', { willReadFrequently: true }); if (flip) { ctx.translate(DW, 0); ctx.scale(-1, 1); }
  drawDog(ctx, POSES[pose] ? pose : 'stand', wet); const m = inkMaps(c, { dome: 24 }); dogCache.set(key, m); return m;
}
/**
 * The dog. Group origin: on the ground under the middle of its body. Drawn facing screen-left (flip: true = screen-right).
 * userData.set(pose, { wet: 0 | 0.5 | 1, flip }) picks the drawing; userData.face(camera, sun?, grade?) turns it to the lens
 * (about y only) and, when the sun is given, lights it and turns its shadow like a card. userData.head: the head's centre (local).
 */
export function dog() {
  const rig = inkCard(DW, DH, OX, GY, { contact: [1.25, 0.5] }), g = rig.group, _v = new THREE.Vector3(); g.name = 'dog'; let flip = false;
  g.userData.set = (pose = 'stand', { wet = 0, flip: f = false } = {}) => { flip = f; g.userData.pose = pose; rig.set(dogMaps(pose, Math.round(clamp01(wet) * 2) / 2, f)); const h = ({ ...BASE, ...POSES[pose] }).head; g.userData.head.set(((h[0] - OX) * (f ? -1 : 1)) * PX_M, (GY - h[1]) * PX_M, 0); return g; };
  g.userData.face = (camera, sun, grade) => { camera.getWorldPosition(_v); const p = g.position, el = Math.atan2(_v.y - (p.y + 0.5), Math.hypot(_v.x - p.x, _v.z - p.z)), tilt = Math.max(0, el - 0.3) * 0.8; g.rotation.set(-tilt, Math.atan2(_v.x - p.x, _v.z - p.z), 0, 'YXZ'); g.updateMatrixWorld(true); if (sun) rig.shade(sun, grade); };
  g.userData.head = V(0, 0, 0); g.userData.rig = rig; g.userData.size = { long: 1.15, tall: 0.82 }; g.userData.poses = Object.keys(POSES);
  g.userData.set('stand'); return g;
}
/**
 * Water flung off a shaking dog: drops leave in spiral arms round the spine, arc down and splash on the ground.
 * userData.step(T, { at: [x, y, z], t0, power = 1, axis = [0, 0, 1], dur = 0.75 }): at = the dog's body centre, axis = along its spine.
 */
export function shakeSpray({ n = 90 } = {}) {
  const drop = new THREE.SphereGeometry(1, 7, 5), mat = blendKeepAlpha(new THREE.MeshStandardMaterial({ color: '#d8efff', roughness: 0.1, emissive: '#9ccdf0', emissiveIntensity: 0.55, transparent: true, opacity: 0.9 })), m = new THREE.InstancedMesh(drop, mat, n * 2);
  m.frustumCulled = false; m.renderOrder = 6; m.castShadow = false; const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), UPV = V(0, 1, 0), X = V(1, 0, 0), a1 = V(0, 0, 0), a2 = V(0, 0, 0), ax = V(0, 0, 1), vel = V(0, 0, 0), pos = V(0, 0, 0), sc = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  m.userData.step = (T, { at = [0, 0.4, 0], t0 = 0, power = 1, axis = [0, 0, 1], dur = 0.75 } = {}) => {
    ax.set(...axis).normalize(); a1.copy(UPV).addScaledVector(ax, -UPV.dot(ax)).normalize(); a2.crossVectors(ax, a1); m.visible = T > t0 && T < t0 + dur + 1.6 && power > 0;
    for (let i = 0; i < n; i++) {
      const e = dur * hash(i, 1) , tau = T - t0 - e, arm = i % 5, ang = (arm / 5) * TAU + e * 17 + 0.5 * (hash(i, 2) - 0.5), sp = (2.2 + 2.6 * hash(i, 3)) * power, along = (hash(i, 4) - 0.5) * 1.6;
      vel.copy(a1).multiplyScalar(Math.cos(ang) * sp + 1.1).addScaledVector(a2, Math.sin(ang) * sp).addScaledVector(ax, along); const y0 = at[1] + 0.12 * Math.cos(ang), s = (0.009 + 0.013 * hash(i, 5)) * Math.sqrt(power);
      // time of landing from the launch height and the upward speed
      const tl = (vel.y + Math.sqrt(vel.y * vel.y + 19.6 * Math.max(0.02, y0))) / 9.8;
      if (tau <= 0) { m.setMatrixAt(i, zero); m.setMatrixAt(n + i, zero); continue; }
      if (tau < tl) { pos.set(at[0] + ax.x * along * 0.3 + vel.x * tau, y0 + vel.y * tau - 4.9 * tau * tau, at[2] + ax.z * along * 0.3 + vel.z * tau); vel.y -= 9.8 * tau; q.setFromUnitVectors(X, vel.clone().normalize()); sc.set(s * 2.6, s, s); mx.compose(pos, q, sc); m.setMatrixAt(i, mx); m.setMatrixAt(n + i, zero); }
      else { const d = tau - tl, k = 1 - sm(0, 0.3, d); m.setMatrixAt(i, zero); pos.set(at[0] + ax.x * along * 0.3 + vel.x * tl, 0.012, at[2] + ax.z * along * 0.3 + vel.z * tl); q.identity(); const r = s * (1.5 + 9 * sm(0, 0.3, d)); sc.set(r * k + 1e-5, 0.004 + s * 1.4 * k * (d < 0.12 ? 1 : 0.2), r * k + 1e-5); mx.compose(pos, q, sc); m.setMatrixAt(n + i, k > 0.02 ? mx : zero); }
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return noRay(m);
}
