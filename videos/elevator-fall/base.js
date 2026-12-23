// Helpers copied from the Clasped Graves Short: small maths, merged-geometry kit, dust, bursts, ground rings.
import * as THREE from 'three';
import { blendKeepAlpha, fbm, merge, paintedTexture, roundedBox, softSprite } from 'cutout';

export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Piecewise value of film time: [[t, v], ...] with smooth steps. */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
/** A cylinder lying along x. */
export const tubeX = (r0, r1, l, x = 0, y = 0, z = 0, seg = 18, open = false) => new THREE.CylinderGeometry(r1, r0, l, seg, 1, open).rotateZ(-Math.PI / 2).translate(x, y, z);
/** A cylinder lying along z. */
export const tubeZ = (r, l, x = 0, y = 0, z = 0, seg = 18) => new THREE.CylinderGeometry(r, r, l, seg).rotateX(Math.PI / 2).translate(x, y, z);
export class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}

const BB = new THREE.PlaneGeometry(1, 1);
/** Soft sprites that rise, spread and fade (steam, dust, mist). on(T) 0..1. */
export function steam({ at, on = () => 1, n = 26, rise = 5, spread = 1.5, size = 1.1, life = 3, color = '#e6ecf6', opacity = 0.4, wind = [0.6, -0.6], seed = 3, order = 6 }) {
  const m = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: false, side: THREE.DoubleSide })), n); m.frustumCulled = false; m.renderOrder = order; m.name = 'steam';
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V(0, 0, 1), r = new THREE.Quaternion();
  m.userData.step = (T, w) => { let any = false; q.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const ph = hash(i, seed) + T / life, u = ph - Math.floor(ph), born = T - u * life, k = on(born, i); if (k > 0.01) any = true; const a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)), kk = Math.sqrt(u), p = at(born, i), sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * (0.35 + 2.1 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * k; r.setFromAxisAngle(z, a + T * 0.2 * (hash(i, 9) - 0.5)); mx.compose(V(p[0] + Math.cos(a) * spread * rr * kk + wind[0] * u * 2, p[1] + rise * u, p[2] + Math.sin(a) * spread * rr * kk + wind[1] * u * 2), q.clone().multiply(r), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.visible = any; m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** One burst of little solids thrown from a point at t0: drops, sand, splinters. They fall, bounce once and stay (or vanish). */
export function burst({ at, t0, n = 60, v = [2, 5], up = [2, 6], size = [0.02, 0.06], color = '#dcebff', stay = false, floor = 0.02, seed = 1, g = 9.8, life = 1.6, cone = null, mat = null, geo = null, keepOff = 1.2 }) {
  const m = new THREE.InstancedMesh(geo || new THREE.IcosahedronGeometry(1, 0), mat || (() => { const k = blendKeepAlpha(SD(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.25 })); k.depthWrite = true; return k; })(), n); m.frustumCulled = false; m.castShadow = true; m.name = 'burst'; const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  m.userData.step = (T, w) => { const t = T - t0; m.visible = t >= 0 && (stay || t < life); if (!m.visible) return; const o = typeof at === 'function' ? at(t0) : at; for (let i = 0; i < n; i++) { const a = cone ? cone[0] + (hash(i, seed) - 0.5) * cone[1] : hash(i, seed) * TAU, s = lerp(v[0], v[1], hash(i, seed + 1)), vy = lerp(up[0], up[1], hash(i, seed + 2)), h0 = o[1] - floor, tl = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g, k = Math.min(t, tl), sl = Math.max(0, t - tl), d = 0.35 * hash(i, 11) + s * k + s * 0.25 * (1 - Math.exp(-sl * 5)); const y = t < tl ? o[1] + 0.35 * (hash(i, 12) - 0.3) * Math.min(1, k * 12) + vy * k - 0.5 * g * k * k : floor; const p = V(o[0] + Math.cos(a) * d, y, o[2] + Math.sin(a) * d); let sc = lerp(size[0], size[1], hash(i, seed + 3) ** 2) * (stay ? 1 : 1 - sm(life * 0.6, life, t)); if (w && w.camera.position.distanceTo(p) < keepOff) sc = 0; e.set(k * 9 * hash(i, 5), k * 7, i); q.setFromEuler(e); mx.compose(p, q, V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** A flat ring of sand that races out along the ground from a blast. */
export function sandRing({ at, t0, r = 14, life = 1.5, color = '#d8a878', n = 70, size = 1.5, seed = 4 }) {
  const m = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity: 0.62, fog: false })), n); m.frustumCulled = false; m.renderOrder = 6; m.name = 'steam'; const mx = new THREE.Matrix4();
  m.userData.step = (T, w) => { const u = (T - t0) / life; m.visible = u >= 0 && u < 1; if (!m.visible) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(i, seed) * 0.2, R = r * (1 - (1 - u) ** 3) * (0.8 + 0.3 * hash(i, seed + 1)), p = V(at[0] + Math.cos(a) * R, 0.25 + 1.1 * u * hash(i, seed + 2), at[2] + Math.sin(a) * R); let s = size * (0.5 + 1.6 * u) * (0.6 + 0.8 * hash(i, 8)) * (1 - u) ** 0.7; s *= sm(1.0, 3.5, w.camera.position.distanceTo(p)); mx.compose(p, w.camera.quaternion, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}


// ================================================================ fire and rolling smoke (from the Jet Tank Short)
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.9375; }`;
export function wellFire({ h = 24, w = 4.6, seed = 1, speed = 1.35, on = () => 1, lift = () => 0, tear = () => 0, bend = () => 0.04, dir = [1, 0, 0], narrow = 0.05, bright = 1 }) {
  const u = { T: { value: 0 }, H: { value: h }, Wd: { value: w }, sd: { value: seed * 7.31 }, on: { value: 1 }, lift: { value: 0 }, tear: { value: 0 }, bend: { value: 0 }, dir: { value: V(...dir) }, nar: { value: narrow }, sp: { value: speed }, br: { value: bright }, asp: { value: h / w }, layer: { value: 0 } };
  const vs = `uniform float H, Wd, on, bend, T, sd; uniform vec3 dir; varying vec2 vP;
    void main(){ float y = uv.y, L = H * (0.25 + 0.75 * on); vec3 b = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      float sway = (0.018 * sin(T * 1.7 + sd) + 0.012 * sin(T * 3.1 + sd * 2.0)) * y * y;
      vec3 up = vec3(0.0, 1.0, 0.0), D = normalize(dir);
      vec3 p = b + L * (up * (y * (1.0 - bend) + 0.30 * bend * y * y) + D * (bend * y * 0.95 + sway));
      vec3 ax = normalize(up * ((1.0 - bend) + 0.60 * bend * y) + D * (bend * 0.95 + 0.001));
      vec3 rt = normalize(cross(ax, cameraPosition - p) + vec3(1e-5));
      p += rt * (uv.x - 0.5) * 2.0 * Wd * (0.35 + 0.65 * on);
      vP = vec2((uv.x - 0.5) * 2.0, y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
  const fs = `uniform float T, sd, sp, nar, tear, lift, br, asp, layer; varying vec2 vP; ${NOISE}
    void main(){ float v = vP.y, x = vP.x; float t = T * sp;
      float n0 = fb(vec2(x * 1.3 + sd, v * asp * 0.55 - t * 1.7)); 
      x += (n0 - 0.5) * 0.75 * smoothstep(0.02, 0.5, v);
      float n = fb(vec2(x * 3.0 + sd * 1.7, v * asp * 1.25 - t * 3.0)), n2 = fb(vec2(x * 7.0 - sd, v * asp * 2.8 - t * 4.6));
      float wd = mix(nar, 0.74, pow(v, 0.62)) * (1.0 - 0.30 * smoothstep(0.62, 1.0, v));
      float d = 1.0 - abs(x) / wd;
      float heat = d * 0.95 + (n - 0.5) * 1.75 * smoothstep(0.0, 0.32, v) + (n2 - 0.5) * 0.65 * smoothstep(0.02, 0.2, v) + 0.16 - 1.05 * v * v * v;
      heat -= 2.2 * smoothstep(lift + 0.02, lift - 0.10, v) * step(0.001, lift);
      heat -= tear * (0.25 + 2.3 * smoothstep(0.32, 0.62, fb(vec2(x * 2.2 + 9.0, v * asp * 0.8 - t * 1.2))));
      float a = smoothstep(0.0, 0.10, heat); if (a < 0.01) discard;
      vec3 deep = vec3(0.62, 0.055, 0.008), org = vec3(1.55, 0.36, 0.025), yel = vec3(2.1, 1.12, 0.20), hot = vec3(2.5, 2.0, 1.0);
      vec3 c = mix(deep, org, smoothstep(0.03, 0.26, heat)); c = mix(c, yel, smoothstep(0.34, 0.66, heat)); c = mix(c, hot, smoothstep(0.78, 1.15, heat));
      float soot = smoothstep(0.42, 1.0, v) * smoothstep(0.50, 0.66, fb(vec2(x * 2.6 - sd, v * asp * 0.9 - t * 1.9)));
      c = mix(c, vec3(0.045, 0.026, 0.022), soot * 0.92);
      gl_FragColor = vec4(c * br, a * (0.96 - 0.3 * layer)); }`;
  const g = new THREE.Group(); g.name = 'fire';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 28).translate(0, 0.5, 0), blendKeepAlpha(new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide, fog: false })));
  m.frustumCulled = false; m.renderOrder = 5; g.add(m);
  g.userData.step = (T) => { const k = on(T); g.visible = k > 0.02; u.T.value = T; u.on.value = k; u.lift.value = lift(T); u.tear.value = tear(T); u.bend.value = bend(T); };
  return g;
}
/** A small shader flame (candle, pants, spark trail). */
export const littleFire = (size, seed, on, o = {}) => wellFire({ h: size, w: size * 0.42, seed, speed: 2.4, narrow: 0.42, on, ...o });

export const billowTex = () => paintedTexture('jt-billow', 256, 256, (ctx, W, H) => {
  const im = ctx.createImageData(W, H), L = Array.from({ length: 26 }, (_, i) => { const a = hash(i, 1) * TAU, r = 0.30 * Math.sqrt(hash(i, 2)); return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.10 + 0.10 * hash(i, 3)]; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W + 0.05 * (fbm(x / 26, y / 26, 701, 3) - 0.5), v = y / H + 0.05 * (fbm(x / 26 + 9, y / 26, 703, 3) - 0.5); let S = 0, nx = 0, ny = 0; for (const [cx, cy, r] of L) { const dx = (u - cx) / r, dy = (v - cy) / r, d = dx * dx + dy * dy; if (d < 1.7) { const e = Math.exp(26 * (Math.sqrt(Math.max(0, 1.7 - d)) * r)) - 1; S += e; nx += dx * e; ny += dy * e; } } const z = Math.log(1 + S) / 26; if (S > 0) { nx /= S; ny /= S; } const gr = fbm(x / 12, y / 12, 707, 3) - 0.5;
    const R = Math.hypot(u - 0.5, v - 0.5), a = z > 0 ? sm(0.06, 0.16, z + 0.05 * gr) * (1 - sm(0.36, 0.47, R)) : 0, lit = clamp01(0.5 - 0.36 * nx - 0.55 * ny + 0.45 * gr), o = (y * W + x) * 4, k = 255 * (0.30 + 0.70 * lit); im.data[o] = im.data[o + 1] = im.data[o + 2] = k; im.data[o + 3] = 255 * a; } ctx.putImageData(im, 0, 0); }, { repeat: false });
export function smoke({ at, n = 60, rise = 40, spread = 2, size = 5, grow = 2.6, life = 9, wind = [14, -5], lit = '#d0602a', col = '#3a3036', top = '#5a4e54', opacity = 0.95, on = () => 1, seed = 5, order = 3, pow = 1, near0 = 1.1 }) {
  const g = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: billowTex(), transparent: true, opacity, fog: false, side: THREE.DoubleSide })), n); g.frustumCulled = false; g.renderOrder = order; g.name = 'smoke';
  const A = new THREE.Color(lit), B = new THREE.Color(col), C = new THREE.Color(top), c = new THREE.Color(), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), z = V(0, 0, 1); g.setColorAt(0, c);
  const list = Array.from({ length: n }, (_, i) => i);
  g.userData.step = (T, w) => {
    q.copy(w.camera.quaternion); const cp = w.camera.position; let any = false; const items = [];
    for (const i of list) { const ph = hash(i, seed) + T / life, u = ph - Math.floor(ph), born = T - u * life, k = on(born, i); if (k > 0.01) any = true; const p = at(born, i), a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)) * spread * (0.35 + 1.6 * u); const y = rise * Math.pow(u, pow); items.push([i, V(p[0] + Math.cos(a) * rr + wind[0] * u * (0.35 + 0.65 * u), p[1] + y + 0.4 * rr * Math.sin(a * 3), p[2] + Math.sin(a) * rr + wind[1] * u * (0.35 + 0.65 * u)), u, k, a]); }
    g.visible = any; if (!any) return;
    items.sort((p, o) => o[1].distanceToSquared(cp) - p[1].distanceToSquared(cp));
    items.forEach(([i, p, u, k, a], j) => { const s = size * (0.65 + 0.7 * hash(i, seed + 3)) * (0.35 + grow * u) * k * Math.min(1, u * 9) * Math.min(1, (1 - u) * 3) * sm(near0, near0 * 2.4, p.distanceTo(cp)); r.setFromAxisAngle(z, 0.9 * (hash(i, seed + 4) - 0.5) + T * 0.25 * (hash(i, seed + 5) - 0.5)); mx.compose(p, q.clone().multiply(r), V(s, s, s)); g.setMatrixAt(j, mx); c.lerpColors(A, B, sm(0.0, 0.16, u)).lerp(C, sm(0.3, 1, u)); g.setColorAt(j, c); });
    g.instanceMatrix.needsUpdate = true; g.instanceColor.needsUpdate = true;
  };
  return g;
}

// ================================================================ bars, metre textures, a 1930s-40s car (from the Turning Office Short)
export const noRay = (m) => { m.traverse((o) => { o.raycast = () => {}; }); return m; };
const along = (g, p, q) => { const A = V(...p), B = V(...q); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const bar = (p, q, w = 0.06, d = w) => along(new THREE.BoxGeometry(w, dist(p, q), d), p, q);
export const rod = (p, q, r = 0.03, seg = 8) => along(new THREE.CylinderGeometry(r, r, dist(p, q), seg), p, q);
/** Texture coordinates in metres, by the way each face looks: brick courses line up across every box. */
export function metres(g, s = 1) { const n = g.index ? g.toNonIndexed() : g; const p = n.attributes.position, q = n.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(q.getX(i)), ay = Math.abs(q.getY(i)), az = Math.abs(q.getZ(i)); const [a, b] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]; uv[i * 2] = a / s; uv[i * 2 + 1] = b / s; } n.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return n; }
const spoke = (r) => { const k = []; k.push(new THREE.TorusGeometry(r - 0.055, 0.06, 10, 28)); const s = [new THREE.TorusGeometry(r - 0.13, 0.018, 6, 28), cyl(0.06, 0.06, 0.16, 0, 0, 0, 14).rotateX(Math.PI / 2)]; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.push(rod([Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0], [Math.cos(a) * (r - 0.13), Math.sin(a) * (r - 0.13), 0], 0.013, 5)); } return [merge(k), merge(s)]; };
const fender = (x, z, r = 0.56, w = 0.34) => { const s = new THREE.Shape(); s.absarc(0, 0, r, -0.12, Math.PI + 0.12, false); s.absarc(0, 0, r - 0.05, Math.PI + 0.12, -0.12, true); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 22 }).translate(x, 0.42, z - w / 2); };
/** A 1930 car or flatbed truck, nose toward +x, standing on y = 0. kind 'truck' carries the boss's sign on its flank. */
export function oldCar({ color = '#2f5a78', kind = 'sedan', top = '#24222a' } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), paint = SD(color, { roughness: 0.32, metalness: 0.15 }), blk = SD('#201e24', { roughness: 0.4, metalness: 0.2 }), chrome = SD('#d8dce2', { roughness: 0.2, metalness: 0.9 }), tp = SD(top, { roughness: 0.75 }), glass = SD('#a8c8dc', { roughness: 0.1, metalness: 0.2 }), wood = SD('#c89a5c', { roughness: 0.85 }), truck = kind === 'truck', L = truck ? 2.35 : 1.95, xf = truck ? 1.45 : 1.2, xr = truck ? -1.35 : -1.2; g.name = kind; g.add(body);
  const k = new Kit(); k.add(blk, box(L * 2 - 0.3, 0.12, 0.7, 0, 0.5, 0), ...[-1, 1].flatMap((s) => [fender(xf, s * 0.72), ...(truck ? [] : [fender(xr, s * 0.72)]), box(xf - xr - 0.9, 0.05, 0.3, (xf + xr) / 2, 0.36, s * 0.78)]));
  k.add(paint, roundedBox(1.15, 0.52, 0.86, 0.09).translate(xf + 0.02, 0.96, 0)); k.add(blk, ...Array.from({ length: 7 }, (_, i) => box(0.03, 0.26, 0.9, xf - 0.34 + i * 0.1, 0.94, 0))); k.add(chrome, roundedBox(0.09, 0.62, 0.74, 0.04).translate(xf + 0.64, 0.94, 0), cyl(0.035, 0.05, 0.12, xf + 0.62, 1.3, 0, 12)); k.add(blk, box(0.05, 0.5, 0.6, xf + 0.68, 0.94, 0)); for (let i = 0; i < 9; i++) k.add(chrome, box(0.02, 0.5, 0.016, xf + 0.71, 0.94, -0.26 + i * 0.065));
  k.add(chrome, rod([xf + 0.62, 0.92, -0.62], [xf + 0.62, 0.92, 0.62], 0.02), box(0.05, 0.08, 1.5, xf + 0.98, 0.52, 0), box(0.4, 0.05, 0.05, xf + 0.8, 0.5, -0.4), box(0.4, 0.05, 0.05, xf + 0.8, 0.5, 0.4)); for (const s of [-1, 1]) k.add(chrome, cyl(0.15, 0.1, 0.16, 0, 0, 0, 20).rotateZ(-Math.PI / 2).translate(xf + 0.66, 0.98, s * 0.5));
  const cx = truck ? 0.18 : -0.45, cw = truck ? 1.15 : 1.9; k.add(paint, roundedBox(cw, 0.72, 1.36, 0.08).translate(cx, 1.02, 0)); k.add(tp, roundedBox(cw + 0.14, 0.12, 1.42, 0.06).translate(cx, 1.98, 0)); for (const s of [-1, 1]) for (const x of truck ? [cx - cw / 2 + 0.05, cx + cw / 2 - 0.05] : [cx - cw / 2 + 0.05, cx, cx + cw / 2 - 0.05]) k.add(paint, box(0.08, 0.66, 0.07, x, 1.66, s * 0.63)); k.add(glass, box(cw - 0.16, 0.52, 0.03, cx, 1.65, -0.62), box(cw - 0.16, 0.52, 0.03, cx, 1.65, 0.62), box(0.03, 0.52, 1.16, cx + cw / 2 - 0.04, 1.65, 0), box(0.03, 0.5, 1.16, cx - cw / 2 + 0.04, 1.65, 0));
  if (truck) { k.add(wood, box(2.05, 0.1, 1.7, -1.36, 0.92, 0), ...[-1, 1].flatMap((s) => [box(2.05, 0.7, 0.06, -1.36, 1.32, s * 0.82)]), box(0.06, 0.7, 1.64, -2.36, 1.32, 0)); k.add(blk, box(1.9, 0.1, 0.8, -1.35, 0.8, 0), ...[-2.2, -1.36, -0.5].flatMap((x) => [-1, 1].map((s) => box(0.07, 0.78, 0.09, x, 1.3, s * 0.86)))); }
  body.add(k.build()); body.add(noRay(M(merge([-1, 1].map((s) => new THREE.SphereGeometry(0.135, 16, 8, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.5, 1, 1).translate(xf + 0.74, 0.98, s * 0.5))), SD('#fff6d8', { emissive: '#ffe8b0', emissiveIntensity: 0.6, roughness: 0.2 }), false)));
  const [tyre, sp] = spoke(0.42), wheels = [xf, xr].flatMap((x) => [-1, 1].map((s) => { const a = new THREE.Group(); a.add(M(tyre, SD('#2a282c', { roughness: 0.95 })), M(sp, SD(truck ? '#d8a030' : '#e8dcc0', { roughness: 0.5 }))); a.position.set(x, 0.42, s * 0.78); g.add(a); return a; }));
  Object.assign(g.userData, { body, wheels, roll: (d) => { for (const a of wheels) a.rotation.z = -d / 0.42; } }); return g;
}
