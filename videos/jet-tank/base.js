// Helpers for "Why Hungary Put Jet Engines on a Tank": small maths, merged-geometry kit (from the Iceland Short) and the effects:
// the shader fire of a burning oil well, rolling smoke, steam, falling drops and the jet tank's water blast. All are functions of film time.
import * as THREE from 'three';
import { blendKeepAlpha, fbm, merge, paintedTexture, softSprite } from 'cutout';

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

// ================================================================ fire
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.9375; }`;
/**
 * A burning well: a sheet of fire that always faces the lens, roaring up out of a pipe. Controls are functions of film time:
 *  on 0..1 (height), lift 0..1 (the root leaves the pipe), tear 0..1 (breaks into rags), bend 0..1 toward `dir` (blown flat).
 */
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

// ================================================================ smoke, steam, drops
const BB = new THREE.PlaneGeometry(1, 1);
/** A dense billow of oil smoke: cauliflower lobes lit from the upper left, solid in the middle, ragged at the edge. */
export const billowTex = () => paintedTexture('jt-billow', 256, 256, (ctx, W, H) => {
  const im = ctx.createImageData(W, H), L = Array.from({ length: 26 }, (_, i) => { const a = hash(i, 1) * TAU, r = 0.30 * Math.sqrt(hash(i, 2)); return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.10 + 0.10 * hash(i, 3)]; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W + 0.05 * (fbm(x / 26, y / 26, 701, 3) - 0.5), v = y / H + 0.05 * (fbm(x / 26 + 9, y / 26, 703, 3) - 0.5); let S = 0, nx = 0, ny = 0; for (const [cx, cy, r] of L) { const dx = (u - cx) / r, dy = (v - cy) / r, d = dx * dx + dy * dy; if (d < 1.7) { const e = Math.exp(26 * (Math.sqrt(Math.max(0, 1.7 - d)) * r)) - 1; S += e; nx += dx * e; ny += dy * e; } } const z = Math.log(1 + S) / 26; if (S > 0) { nx /= S; ny /= S; } const gr = fbm(x / 12, y / 12, 707, 3) - 0.5;
    const R = Math.hypot(u - 0.5, v - 0.5), a = z > 0 ? sm(0.06, 0.16, z + 0.05 * gr) * (1 - sm(0.36, 0.47, R)) : 0, lit = clamp01(0.5 - 0.36 * nx - 0.55 * ny + 0.45 * gr), o = (y * W + x) * 4, k = 255 * (0.30 + 0.70 * lit); im.data[o] = im.data[o + 1] = im.data[o + 2] = k; im.data[o + 3] = 255 * a; } ctx.putImageData(im, 0, 0); }, { repeat: false });
/** Rolling smoke: big cloud-textured puffs that rise, grow and lean with the wind. lit = colour near the fire, col = colour higher up. */
export function smoke({ at, n = 60, rise = 40, spread = 2, size = 5, grow = 2.6, life = 9, wind = [14, -5], lit = '#d0602a', col = '#3a3036', top = '#5a4e54', opacity = 0.95, on = () => 1, seed = 5, order = 3, pow = 1 }) {
  const g = new THREE.InstancedMesh(BB, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: billowTex(), transparent: true, opacity, fog: false, side: THREE.DoubleSide })), n); g.frustumCulled = false; g.renderOrder = order; g.name = 'smoke';
  const A = new THREE.Color(lit), B = new THREE.Color(col), C = new THREE.Color(top), c = new THREE.Color(), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), z = V(0, 0, 1); g.setColorAt(0, c);
  const list = Array.from({ length: n }, (_, i) => i);
  g.userData.step = (T, w) => {
    q.copy(w.camera.quaternion); const cp = w.camera.position; let any = false; const items = [];
    for (const i of list) { const ph = hash(i, seed) + T / life, u = ph - Math.floor(ph), born = T - u * life, k = on(born, i); if (k > 0.01) any = true; const p = at(born, i), a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)) * spread * (0.35 + 1.6 * u); const y = rise * Math.pow(u, pow); items.push([i, V(p[0] + Math.cos(a) * rr + wind[0] * u * (0.35 + 0.65 * u), p[1] + y + 0.4 * rr * Math.sin(a * 3), p[2] + Math.sin(a) * rr + wind[1] * u * (0.35 + 0.65 * u)), u, k, a]); }
    g.visible = any; if (!any) return;
    items.sort((p, o) => o[1].distanceToSquared(cp) - p[1].distanceToSquared(cp));
    items.forEach(([i, p, u, k, a], j) => { const s = size * (0.65 + 0.7 * hash(i, seed + 3)) * (0.35 + grow * u) * k * Math.min(1, u * 9) * Math.min(1, (1 - u) * 3); r.setFromAxisAngle(z, 0.9 * (hash(i, seed + 4) - 0.5) + T * 0.25 * (hash(i, seed + 5) - 0.5)); mx.compose(p, q.clone().multiply(r), V(s, s, s)); g.setMatrixAt(j, mx); c.lerpColors(A, B, sm(0.0, 0.16, u)).lerp(C, sm(0.3, 1, u)); g.setColorAt(j, c); });
    g.instanceMatrix.needsUpdate = true; g.instanceColor.needsUpdate = true;
  };
  return g;
}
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

// ================================================================ the water-loaded jet blast, in the tank's own space along +x
const stormTex = () => paintedTexture('jt-storm', 256, 256, (ctx, w, h) => { const im = ctx.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, th = u * TAU, a = fbm(8 + 3.2 * Math.cos(th), 8 + 3.2 * Math.sin(th) + v * 4, 691, 3) * 0.6 + 0.4 * fbm(20 + 9 * Math.cos(th), 20 + 9 * Math.sin(th) + v * 5, 693, 2), k = sm(0.32, 0.68, a), o = (y * w + x) * 4; im.data[o] = 214 + 41 * k; im.data[o + 1] = 226 + 29 * k; im.data[o + 2] = 240 + 15 * k; im.data[o + 3] = 255 * (0.34 + 0.66 * sm(0.34, 0.56, a)); } ctx.putImageData(im, 0, 0); });
/** power(T) 0..1 = engine flame, water(T) 0..1 = the storm, reach(T) metres. Origin at the nozzles. */
export function blast({ power, water, reach, z = [-0.5, 0.5] }) {
  const g = new THREE.Group(); g.name = 'blast'; const shells = [];
  for (let k = 0; k < 4; k++) { const tex = stormTex().clone(); tex.needsUpdate = true; tex.repeat.set(1, 1.1 + 0.4 * k); const geo = new THREE.CylinderGeometry(1, 0.2, 1, 36, 10, true).translate(0, 0.5, 0).rotateZ(-Math.PI / 2), p = geo.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(1, 1, 1, sm(0, 0.05, p.getX(i)) * (1 - sm(0.62, 0.98, p.getX(i)))); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const m = new THREE.Mesh(geo, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: tex, color: ['#ffffff', '#ffffff', '#f4f8ff', '#e6eefa'][k], transparent: true, opacity: [1, 0.95, 0.8, 0.5][k], side: THREE.DoubleSide, vertexColors: true, fog: false }))); m.renderOrder = 7 + k; m.frustumCulled = false; g.add(m); shells.push({ m, tex, r: [0.55, 0.85, 1.2, 1.6][k], sp: [3.6, 3.0, 2.5, 2.0][k] }); }
  const flames = z.flatMap((q) => [0, 1].map((j) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, j ? 0.2 : 0.34, 1, 20, 1, true).translate(0, 0.5, 0).rotateZ(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: j ? new THREE.Color(1.5, 1.9, 3.2) : new THREE.Color(2.0, 0.75, 0.16), transparent: true, opacity: j ? 0.9 : 0.75, side: THREE.DoubleSide, fog: false }), true)); m.position.z = q; m.renderOrder = 6; g.add(m); return { m, j, q }; }));
  const nd = 260, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: '#f2f8ff' }), nd), mx = new THREE.Matrix4(), q0 = new THREE.Quaternion(); drops.frustumCulled = false; g.add(drops);
  g.userData.step = (T) => { const p = power(T), w = water(T), L = reach(T); g.visible = p > 0.01 || w > 0.01; shells.forEach(({ m, tex, r, sp }, i) => { m.visible = w > 0.02; const f = 1 + 0.05 * Math.sin(T * (31 + i * 7)); m.scale.set(L * (0.94 + 0.05 * i), r * (0.35 + 0.65 * w) * f, (r + 0.35) * (0.35 + 0.65 * w) * f); tex.offset.set(0.07 * T * (i % 2 ? 1 : -1), -((T * sp) % 1)); });
    flames.forEach(({ m, j }, i) => { const f = 1 + 0.16 * Math.sin(T * 61 + i * 2) + 0.1 * Math.sin(T * 97 + i); m.visible = p > 0.02; m.scale.set((j ? 1.2 : 1.6) * p * f * (1 - 0.45 * w), 0.5 + 0.5 * p, 0.5 + 0.5 * p); });
    drops.visible = w > 0.02; for (let i = 0; i < nd; i++) { const u = (hash(i, 1) + T * (2.2 + hash(i, 2))) % 1, a = hash(i, 3) * TAU, rr = (0.25 + 1.75 * u * hash(i, 4)) * (0.4 + 0.6 * w), s = (0.010 + 0.024 * hash(i, 5) ** 2) * w; mx.compose(V(u * L * 1.03, Math.sin(a) * rr - 0.9 * u * u, Math.cos(a) * rr), q0, V(s * 2.4, s, s)); drops.setMatrixAt(i, mx); } drops.instanceMatrix.needsUpdate = true; };
  return g;
}
