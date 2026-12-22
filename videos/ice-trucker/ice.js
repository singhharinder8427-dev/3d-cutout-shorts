// The frozen lake: ice you see from above and from below, fishing holes, the big hole with its floating plates, water, sky, shore.
import * as THREE from 'three';
import { addDaylight, blendKeepAlpha, cloudSprites, colorTex, fbm, fitSun, makeSky, merge, normalTex, ridged, softSprite } from 'cutout';
import { clamp01, crackEdge, ground, hash, inHole, lerp, MAP, roadN, roadS, sm, still, TAU, track, TT, wave } from './motion.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
/** Collect geometry by material, then one mesh per material (few draw calls). */
export class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true, terrain = false) { const g = new THREE.Group(); for (const [mat, list] of this.m) { const m = M(merge(list), mat, cast, true); if (terrain) m.userData.terrain = true; g.add(m); } return g; }
}
export const THICK = 0.85;                                       // ice thickness, m
/** Openings in the ice the lens passes through or people fish in: [x0, z0, x1, z1, radius]. */
export const HOLES = { A: [-26.6, -5.5, -26.6, -5.5, 0.62], B: [247.5, -7.2, 249.5, -7.2, 0.8], C: [283, -7.6, 290, -7.3, 1.0] };
const capD = (x, z, [x0, z0, x1, z1, r]) => { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz, u = l ? clamp01(((x - x0) * dx + (z - z0) * dz) / l) : 0; return Math.hypot(x - x0 - dx * u, z - z0 - dz * u) - r; };

// ================================================================ textures: R = white crack web, G = trapped bubbles and cloud, B = depth tone
const wrap = (a, n) => ((a % n) + n) % n;
const web = (u, v, N, seed, warp) => { const wx = u * N + warp * (Math.sin(v * TAU * 2 + seed) + 0.5 * Math.sin(v * TAU * 5 + seed * 2)), wy = v * N + warp * (Math.sin(u * TAU * 3 + seed) + 0.5 * Math.sin(u * TAU * 4 + 2)), cx = Math.floor(wx), cy = Math.floor(wy); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = wrap(cx + i, N), q = wrap(cy + j, N), d = Math.hypot(cx + i + 0.1 + 0.8 * hash(p + seed, q) - wx, cy + j + 0.1 + 0.8 * hash(p, q + seed + 40) - wy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
const iceTex = () => colorTex('ice-data', 1024, 1024, (u, v) => {
  const n = fbm(u * 8, v * 8, 701, 4), big = web(u, v, 5, 3, 0.16), small = web(u, v, 13, 11, 0.1), c = Math.max(clamp01(1 - big / (0.012 + 0.03 * n)), 0.35 * clamp01(1 - big / 0.16) * n, 0.65 * clamp01(1 - small / 0.03) * sm(0.45, 0.62, fbm(u * 4, v * 4, 703, 3)));
  let bub = 0; { const N = 34, x = u * N, y = v * N, i = Math.floor(x), j = Math.floor(y), h = hash(i + 0.5, j + 0.2); if (h > 0.62) { const r = 0.1 + 0.3 * hash(i, j + 9), d = Math.hypot(x - i - 0.5, y - j - 0.5); bub = clamp01((r - d) * 14) * (0.35 + 0.65 * clamp01((d - r * 0.55) * 9)); } }
  return [255 * clamp01(c), 255 * clamp01(Math.max(0.75 * bub, 0.5 * sm(0.5, 0.75, fbm(u * 3, v * 3, 705, 4)))), 255 * fbm(u * 5, v * 5, 707, 4)];
}, { srgb: false });
const causticTex = () => colorTex('ice-caustic', 256, 256, (u, v) => { const a = clamp01(1 - web(u, v, 5, 21, 0.2) / 0.22), b = clamp01(1 - web(u, v, 9, 23, 0.14) / 0.2), k = 95 + 160 * clamp01(0.75 * a * a + 0.5 * b * b); return [k, k, k]; });
const snowN = () => normalTex('ice-snow-n', 512, (u, v) => 0.7 * fbm(u * 7, v * 7, 711, 5) + 0.3 * (0.5 + 0.5 * Math.sin((u * 6 + 1.4 * fbm(u * 3, v * 3, 713, 2)) * TAU)), 5);
const plateTex = () => colorTex('ice-plate', 256, 256, (u, v) => { const w = web(u, v, 4, 5, 0.15), n = fbm(u * 6, v * 6, 731, 4), k = clamp01(1 - w / 0.05); return [120 + 90 * n + 60 * k, 165 + 60 * n + 40 * k, 195 + 45 * n + 20 * k]; });
const rockT = () => colorTex('ice-rock', 256, 256, (u, v) => { const n = ridged(u * 6, v * 6, 721, 4); return [70 + 90 * n, 76 + 92 * n, 92 + 96 * n]; });

const GL_COMMON = `
varying vec3 vWP; uniform sampler2D iTex; uniform vec4 iHole; uniform float iBig; uniform vec4 iCapA[3]; uniform float iCapR[3]; uniform vec4 iMap; uniform vec2 iRad; uniform float iTime;
float capD(vec2 p, vec4 c, float r){ vec2 a = c.xy, b = c.zw - c.xy; float l = dot(b, b); float u = l > 0.0 ? clamp(dot(p - a, b) / l, 0.0, 1.0) : 0.0; return length(p - a - b * u) - r; }
float bigD(vec2 p){ vec2 q = (p - iHole.xy) / iHole.zw; float a = atan(q.y, q.x); return length(q) - (1.0 + 0.07 * sin(5.0 * a + 1.0) + 0.05 * sin(11.0 * a + 2.0) + 0.03 * sin(23.0 * a)); }
float holeD(vec2 p){ float d = 9.0; for (int i = 0; i < 3; i++) d = min(d, capD(p, iCapA[i], iCapR[i])); if (iBig > 0.5) d = min(d, bigD(p) * iHole.w); return d; }
vec3 iS(vec2 u){ const float e = 0.0007; return 0.25 * (texture2D(iTex, u + vec2(e, e)).rgb + texture2D(iTex, u + vec2(-e, e)).rgb + texture2D(iTex, u + vec2(e, -e)).rgb + texture2D(iTex, u - vec2(e, e)).rgb); }
float sst(float a, float b, float x){ return smoothstep(a, b, x); }
float roadE(vec2 p){ float n = 6.2 + 5.5 * (sst(76., 84., p.x) - sst(104., 112., p.x)) + 5.0 * (sst(232., 238., p.x) - sst(iMap.z + 2., iMap.z + 8., p.x)); float s = 6.2 + 7.0 * (sst(74., 82., p.x) - sst(103., 111., p.x)) + 2.5 * (sst(iRad.x - 12., iRad.x - 6., p.x) - sst(iMap.z + 2., iMap.z + 8., p.x)); return p.y < 0.0 ? -p.y - n : p.y - s; }
`;
function iceUniforms() { const H = Object.values(HOLES); return { iTex: { value: iceTex() }, iSnow: { value: snowN() }, iHole: { value: new THREE.Vector4(...MAP.hole) }, iBig: { value: 0 }, iCapA: { value: H.map((h) => new THREE.Vector4(h[0], h[1], h[2], h[3])) }, iCapR: { value: H.map((h) => h[4]) }, iMap: { value: new THREE.Vector4(...MAP.neck, MAP.shore, 0) }, iRad: { value: new THREE.Vector2(MAP.radar, 0) }, iTime: { value: 0 }, iSky: { value: new THREE.Color('#9cc4f0') } }; }
function topMaterial(u) {
  const m = SD('#ffffff', { roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = GL_COMMON + 'uniform sampler2D iSnow; uniform vec3 iSky; float gIce;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
  vec2 p = vWP.xz; float hd = holeD(p); if (hd < 0.0) discard;
  vec3 d1 = iS(p / 13.0), d2 = iS(p / 5.3 + 0.37), nz = texture2D(iTex, p / 41.0).rgb;
  float e = roadE(p) + (d2.b - 0.5) * 1.6, land = sst(iMap.x - 1.0, iMap.x + 2.0, p.x) * (1.0 - sst(iMap.y - 2.0, iMap.y + 1.0, p.x)) + sst(iMap.z - 1.5, iMap.z + 2.0, p.x);
  float blown = sst(0.56, 0.7, nz.b * 0.6 + d1.b * 0.4) * sst(3.0, 5.0, e) * 0.8;
  gIce = clamp((1.0 - sst(-0.5, 0.35, e) + blown) * (1.0 - clamp(land, 0.0, 1.0)), 0.0, 1.0);
  float lane = min(abs(abs(p.y + 2.0) - 1.0), abs(abs(p.y - 1.2) - 1.0));
  vec3 deep = mix(vec3(0.012, 0.075, 0.15), vec3(0.05, 0.27, 0.40), d1.b * 0.75 + d2.b * 0.35);
  vec3 ice = deep + vec3(0.62, 0.78, 0.88) * (d1.r * 0.85 + d2.r * 0.25) + vec3(0.32, 0.5, 0.6) * (d1.g * 0.4 + d2.g * 0.35);
  float frost = sst(0.45, 0.8, d2.b * 0.55 + nz.b * 0.55) * 0.5 + 0.10; frost *= 1.0 - 0.75 * (1.0 - sst(0.18, 0.42, lane));
  frost += 0.35 * sst(-2.0, 0.0, e);
  ice = mix(ice, vec3(0.62, 0.74, 0.84), clamp(frost, 0.0, 0.85));
  ice = mix(vec3(0.75, 0.88, 0.96), ice, sst(0.0, 0.16, hd));                       // a pale rim round every hole
  vec3 snow = mix(vec3(0.66, 0.76, 0.90), vec3(0.93, 0.955, 0.985), 0.35 + 0.65 * d1.b) ;
  float tr = 1.0 - sst(0.16, 0.34, lane); snow = mix(snow, vec3(0.46, 0.5, 0.58), clamp(land, 0.0, 1.0) * tr * 0.55 * (1.0 - sst(-3.5, -1.0, e)));
  diffuseColor.rgb = mix(snow, ice, gIce);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.92, 0.3 + 0.25 * d2.b + 0.3 * clamp(frost, 0.0, 1.0), gIce);')
      .replace('#include <normal_fragment_maps>', `vec3 sn = texture2D(iSnow, p / 6.0).xyz * 2.0 - 1.0; vec3 sn2 = texture2D(iSnow, p / 1.9).xyz * 2.0 - 1.0; vec2 bn = mix(sn.xy * 0.55 + sn2.xy * 0.4, (d1.rg - 0.3) * 0.10 + sn2.xy * 0.06, gIce); normal = normalize(normal + (viewMatrix * vec4(bn.x, 0.0, bn.y, 0.0)).xyz);`)
      .replace('#include <opaque_fragment>', `{ vec3 vd = normalize(cameraPosition - vWP); vec3 wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float fr = 0.04 + 0.96 * pow(1.0 - clamp(dot(vd, wn), 0.0, 1.0), 5.0); outgoingLight -= (reflectedLight.directSpecular) * 0.72; outgoingLight = mix(outgoingLight, iSky, gIce * fr * 0.75 * (1.0 - 0.5 * clamp(frost, 0.0, 1.0))); }
  #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'ice-top'; return m;
}
/** The underside: daylight glowing through bare ice, dark under the snow, cracks shining white. */
function underMaterial(u) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...u, uLight: { value: 1.12 }, uTr: { value: [new THREE.Vector4(), new THREE.Vector4()] } }, side: THREE.BackSide, transparent: true, depthWrite: true,
    vertexShader: 'varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: GL_COMMON + `uniform float uLight; uniform vec4 uTr[2]; float shade(vec2 p, vec4 t){ vec2 q = p - t.xy; float c = cos(t.z), s = sin(t.z); vec2 l = vec2(q.x * c - q.y * s, q.x * s + q.y * c); float b = sst(-9.6, -8.0, l.x) * (1.0 - sst(2.4, 3.6, l.x)) * (1.0 - sst(0.7, 1.7, abs(l.y))); float w = 0.0; float ax[5]; ax[0] = 1.75; ax[1] = -2.5; ax[2] = -3.65; ax[3] = -6.9; ax[4] = -8.0; for (int i = 0; i < 5; i++) w = max(w, 1.0 - sst(0.72, 0.98, length((l - vec2(ax[i], 0.0) - vec2(0.0, sign(l.y) * 0.9)) / vec2(0.52, 0.3)))); return (1.0 - 0.35 * b * t.w) * (1.0 - 0.3 * w * t.w); } void main(){ vec2 p = vWP.xz; float hd = holeD(p); if (hd < 0.0) discard;
      vec3 d1 = iS(p / 13.0), d2 = iS(p / 5.3 + 0.37); float e = roadE(p) + (d2.b - 0.5) * 1.6, ice = 1.0 - sst(-1.2, 1.2, e);
      vec3 c = mix(vec3(0.02, 0.16, 0.24), mix(vec3(0.03, 0.30, 0.40), vec3(0.14, 0.62, 0.72), d1.b * 0.6 + d2.b * 0.5), ice);
      c += vec3(0.8, 0.95, 1.0) * (d1.r * 0.62 + d2.r * 0.2) * (0.25 + 0.75 * ice) + vec3(0.35, 0.6, 0.65) * (d1.g + d2.g) * 0.35 * ice; c = mix(vec3(0.75, 0.97, 1.0), c, sst(0.0, 0.5, hd)); c *= shade(p, uTr[0]) * shade(p, uTr[1]);
      float dist = length(cameraPosition - vWP); vec3 deep = vec3(0.01, 0.13, 0.20); c = mix(deep, c * uLight, exp(-dist * 0.045));
      gl_FragColor = vec4(c, mix(1.0, 0.16 + 0.55 * clamp(d1.r + 0.5 * d2.r, 0.0, 1.0), ice * exp(-dist * 0.05))); }` });
  return blendKeepAlpha(m);
}

/** One grid of ice and snow that follows the lens: fine near it, coarse far away. */
function iceSheet(s, steps) {
  const line = (dense, step, n, max) => { const a = [0]; let x = 0; while (x < dense) { x += step; a.push(x); } const k = Math.pow(max / dense, 1 / n); for (let i = 1; i <= n; i++) a.push(dense * Math.pow(k, i)); return [...a.slice(1).reverse().map((v) => -v), ...a]; };
  const xs = line(36, 0.6, 17, 460), zs = line(13, 0.42, 17, 270), nx = xs.length, nz = zs.length, g = new THREE.BufferGeometry(), pos = new Float32Array(nx * nz * 3), id = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; id.push(a, c, b, b, c, d); }
  g.setIndex(id); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nx * nz * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nx * nz * 2), 2));
  const u = iceUniforms(), top = M(g, topMaterial(u), false, true), und = new THREE.Mesh(g, underMaterial(u)); top.frustumCulled = und.frustumCulled = false; top.userData.terrain = und.userData.terrain = true; top.name = 'ice'; und.name = 'under-ice'; und.position.y = -THICK; und.renderOrder = 2; s.add(top, und);
  // a ray through a hole meets no ice (the QA's clearance rays)
  const cast = THREE.Mesh.prototype.raycast; let now = 0; top.raycast = function (rc, out) { const l = []; cast.call(this, rc, l); for (const h of l) if (!Object.values(HOLES).some((q) => capD(h.point.x, h.point.z, q) < 0) && !inHole(h.point.x, h.point.z, now)) out.push(h); }; und.raycast = () => {};
  const S = new Float32Array(nx * nz); let c0 = 1e9;
  steps.push((t, w) => {
    now = t; const d = w.camera.getWorldDirection(V(0, 0, 0)), f = Math.round((w.camera.position.x + 9 * d.x) / 3) * 3;
    if (f !== c0) { c0 = f; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) S[j * nx + i] = still(f + xs[i], zs[j]); }
    for (let j = 0; j < nz; j++) { const z = zs[j], wavy = Math.abs(z) < 45; for (let i = 0; i < nx; i++) { const o = j * nx + i, x = f + xs[i]; pos[o * 3] = x; pos[o * 3 + 1] = S[o] + (wavy && Math.abs(xs[i]) < 120 ? wave(x, z, t) : 0); pos[o * 3 + 2] = z; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingBox = null; u.iBig.value = t > TT.crack ? 1 : 0; u.iTime.value = t;
  });
  return { top, und, u };
}

// ================================================================ the big hole: plates that fit it exactly, then tip and drift
const clip = (poly, a, b, c) => { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp <= 0) out.push(p); if (dp * dq < 0) { const u = dp / (dp - dq); out.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u)]); } } return out; };
function plates(s, steps) {
  const [cx, cz, a, b] = MAP.hole, rim = Array.from({ length: 84 }, (_, i) => { const t = (i / 84) * TAU, r = crackEdge(t); return [Math.cos(t) * a * r, Math.sin(t) * b * r]; }), seeds = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = (-0.83 + 0.33 * i + 0.17 * (hash(i, j) - 0.5) + (j % 2) * 0.08) * a, z = (-0.75 + 0.5 * j + 0.24 * (hash(i, j + 9) - 0.5)) * b; if (Math.hypot(x / a, z / b) < 0.98) seeds.push([x, z]); }
  const side = SD('#8fd0ea', { roughness: 0.35, emissive: '#1a5a78', emissiveIntensity: 0.5 }), topM = SD('#c9dfec', { roughness: 0.55, map: plateTex() });
  const list = seeds.map((c, i) => { let p = rim; for (let k = 0; k < seeds.length; k++) if (k !== i) { const q = seeds[k], nx = q[0] - c[0], nz = q[1] - c[1]; p = clip(p, nx, nz, (q[0] * q[0] + q[1] * q[1] - c[0] * c[0] - c[1] * c[1]) / 2); } if (p.length < 3) return null;
    const sh = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x - c[0], -(z - c[1])))), g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.42, 0); { const uv = g.attributes.uv, ps = g.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, ps.getX(k) / 6 + 0.13 * i, ps.getZ(k) / 6); } const m = M(g, [topM, side]); m.name = 'plate'; s.add(m); return { m, c, i }; }).filter(Boolean);
  steps.push((t) => { for (const { m, c, i } of list) { const u = t - TT.crack - 0.05 * hash(i, 4); m.visible = t > TT.crack; if (!m.visible) continue; const near = Math.exp(-(((c[0] + 1.6) / 6.2) ** 2 + (c[1] / 1.9) ** 2)), k = sm(0, 0.55, u), kick = Math.sin(Math.min(1, u / 1.1) * Math.PI) * Math.exp(-u * 0.8), set = sm(0.2, 2.5, u), an = hash(i, 3) * TAU, sink = near > 0.3 ? 2.6 * sm(0.15, 1.2, u) : 0, tilt = (0.65 + 0.5 * hash(i, 6)) * kick + (0.05 + 0.12 * hash(i, 7)) * set, y0 = wave(cx + c[0], cz + c[1], t) * (1 - k);
      m.position.set(cx + c[0] * (1 + 0.05 * k), y0 + 0.85 * kick * (0.4 + near) - 0.09 * set - sink + 0.035 * Math.sin(t * 1.6 + i) * set, cz + c[1] * (1 + 0.06 * k)); m.rotation.set(tilt * Math.cos(an) + 0.02 * Math.sin(t * 1.3 + i) * set, 0.12 * set * (hash(i, 8) - 0.5), tilt * Math.sin(an) + 0.02 * Math.sin(t * 1.1 + 2 * i) * set); m.scale.setScalar(1 - 0.1 * k); } });
  return list;
}

/** Soft sprites that rise, spread and fade: steam, exhaust, snow dust, mist. on(T) 0..1; at(T, i, u) -> [x, y, z] where the puff was born. */
export function puffs({ at, on = () => 1, n = 24, rise = 1, spread = 0.5, size = 0.5, life = 1.5, color = '#eef4ff', opacity = 0.4, wind = [0, 0], seed = 3, grow = 2.1, born = false, order = 6 }) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: true, side: THREE.DoubleSide })), n); m.frustumCulled = false; m.renderOrder = order; m.raycast = () => {};
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V(0, 0, 1), r = new THREE.Quaternion(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  m.userData.step = (T, w) => { let any = false; q.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const u = (hash(i, seed) + T / life) % 1, tb = T - u * life, k = on(born ? tb : T, i); if (k < 0.01) { m.setMatrixAt(i, zero); continue; } any = true; const a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)), kk = Math.sqrt(u), p = at(born ? tb : T, i, u), sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * (0.35 + grow * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.2) * k; r.setFromAxisAngle(z, a + T * 0.3 * (hash(i, 9) - 0.5)); mx.compose(V(p[0] + Math.cos(a) * spread * rr * kk + wind[0] * u, p[1] + rise * u, p[2] + Math.sin(a) * spread * rr * kk + wind[1] * u), q.clone().multiply(r), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.visible = any; m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** One burst at T0: drops or chips thrown up that fall under gravity, land and stay or vanish. kind 'water' | 'ice' | 'snow' | 'coffee' | 'soup'. */
export function burst({ at, T0, n = 80, up = 5, out = 2.5, dir = [0, 0], r = 0.05, color = '#dff2ff', g = 9.8, floor = -9, life = 2, area = [0.2, 0.2], seed = 1, chips = false, stay = false, stretch = 1.6, follow = null, emissive = 0.35 }) {
  const geo = chips ? new THREE.TetrahedronGeometry(1.3) : new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(geo, SD(color, { roughness: 0.25, flatShading: chips, emissive: color, emissiveIntensity: emissive }), n); m.frustumCulled = false; m.castShadow = true; m.raycast = () => {};
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), yy = V(0, 1, 0), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  m.userData.step = (T) => { const A = Array.isArray(at) ? at : at(Math.min(T, T0)), t0 = T - T0; m.visible = t0 >= 0 && t0 < (stay ? 99 : life + 0.4); if (!m.visible) return; const F = follow ? follow(T) : [0, 0, 0]; for (let i = 0; i < n; i++) { const t = t0 - 0.12 * hash(i, seed + 8), a = hash(i, seed) * TAU, k = 0.35 + 0.65 * Math.sqrt(hash(i, seed + 1)), v = up * (0.4 + 0.75 * hash(i, seed + 2)), ho = out * k; if (t < 0) { m.setMatrixAt(i, zero); continue; } const fl = floor + 0.02 * hash(i, 5), y0 = A[1]; let tt = t; const land = (v + Math.sqrt(Math.max(0, v * v + 2 * g * (y0 - fl)))) / g; const down = t > land; if (down) tt = land; const vy = v - g * tt, x = A[0] + F[0] + (hash(i, 11) - 0.5) * 2 * area[0] + (Math.cos(a) * ho + dir[0] * (0.5 + k)) * tt, z = A[2] + F[2] + (hash(i, 12) - 0.5) * 2 * area[1] + (Math.sin(a) * ho + dir[1] * (0.5 + k)) * tt, y = y0 + v * tt - 0.5 * g * tt * tt; let s2 = r * (0.45 + 1.1 * hash(i, seed + 4) ** 2); if (down) s2 *= stay ? 1 : Math.max(0, 1 - (t - land) * 5); if (!stay) s2 *= clamp01((life + 0.4 - t0) * 3);
      if (chips) { e.set(i + t * 9 * (down ? 0 : 1), i * 2 + t * 7 * (down ? 0 : 1), i * 3); q.setFromEuler(e); mx.compose(V(x, y, z), q, V(s2, s2 * 0.7, s2)); } else if (down && stay) { q.identity(); mx.compose(V(x, fl, z), q, V(s2 * 1.8, s2 * 0.25, s2 * 1.8)); } else { q.setFromUnitVectors(yy, V(Math.cos(a) * ho + dir[0], vy, Math.sin(a) * ho + dir[1]).normalize()); mx.compose(V(x, y, z), q, V(s2, s2 * (1 + stretch * Math.min(1, Math.abs(vy) / 6)), s2)); } m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** A jagged white crack that shoots along a path between T0 and T1 and stays until T2. */
export function bolt({ pts, T0, T1, T2 = 1e9, w = 0.09, y = 0.02, seed = 1, jag = 0.5, lift = null, under = false }) {
  const P = []; const N = 9; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N; k++) { const u = k / N, x = lerp(pts[i][0], pts[i + 1][0], u), z = lerp(pts[i][1], pts[i + 1][1], u), dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz) || 1, o = k ? (hash(i * N + k, seed) - 0.5) * jag * (k % 2 ? 1 : -1) * Math.min(1, l / 3) * 1.6 : 0; P.push([x - (dz / l) * o, z + (dx / l) * o]); } P.push(pts[pts.length - 1]);
  const n = P.length, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), id = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(id);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: under ? '#f2feff' : '#f4fbff', side: THREE.DoubleSide, fog: !under })); m.frustumCulled = false; m.renderOrder = 3; m.raycast = () => {}; m.userData.terrain = true;
  m.userData.step = (T) => { m.visible = T > T0 && T < T2; if (!m.visible) return; const k = clamp01((T - T0) / (T1 - T0)), seen = Math.max(2, Math.ceil(k * (n - 1)) + 1); g.setDrawRange(0, (seen - 1) * 6); for (let i = 0; i < n; i++) { const [x, z] = P[i], [x1, z1] = P[Math.min(n - 1, i + 1)], [x0, z0] = P[Math.max(0, i - 1)], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, ww = w * (0.5 + 0.8 * hash(i, seed + 3)) * (1 - 0.75 * (i / (n - 1))) * (under ? 1 : 1), yy = y + (lift ? lift(x, z, T) : 0); pos.set([x - (dz / l) * ww, yy, z + (dx / l) * ww, x + (dz / l) * ww, yy, z - (dx / l) * ww], i * 6); } g.attributes.position.needsUpdate = true; };
  return m;
}

// ================================================================ the whole lake
const PINE = () => { const g = []; for (let i = 0; i < 4; i++) g.push(new THREE.ConeGeometry(1.25 - 0.27 * i, 1.75, 9, 1).translate(0, 1.5 + i * 1.05, 0)); return merge(g.map((q) => q.toNonIndexed())); };
const PINE_SNOW = () => { const g = []; for (let i = 0; i < 4; i++) g.push(new THREE.ConeGeometry(0.92 - 0.2 * i, 1.0, 9, 1).translate(0.06, 1.99 + i * 1.06, 0.03)); return merge(g.map((q) => q.toNonIndexed())); };
/** Sky, light, ice, shores, trees, weather. T maps nothing: w.update is called with film time by scene.js. */
export function lake(w, steps, { r = 15 } = {}) {
  const s = w.scene, api = { steps };
  const step = (o) => { s.add(o); steps.push((t, ww) => o.userData.step(t, ww)); return o; }; api.step = step;
  // weather: low golden sun -> snow squall on the last lake -> clear again
  const storm = track([[31, 0], [35, 0.75], [38, 1], [47.4, 0.85], [51.5, 0.1], [56, 0]]); api.storm = storm;
  const sky = makeSky({}); s.add(sky); s.fog = new THREE.FogExp2('#bcd3ee', 0.004);
  const dl = addDaylight(s, { dir: [0.5, 0.42, -0.62], sun: 2.7, hemi: 2.6, color: '#ffdca8' }), sun = dl.sun; w.sun = sun; w.grade = 'exterior'; dl.hemi.color.set('#9dbdf4'); dl.hemi.groundColor.set('#8fa6cc'); const fl = sun.userData.fill; fl.color.set('#9ab4ff'); fl.intensity = 1.5; fl.position.set(-60, 40, 80);
  const C = (a) => new THREE.Color(a), Z = [C('#2f78d8'), C('#93a7c0')], Hz = [C('#ffe3bd'), C('#b4c4d8')], Fg = [C('#cfdff2'), C('#b4c4d8')], Su = [C('#ffd9a0'), C('#dfe8ff')], und = C('#063a50'), undZ = C('#7fe6f2');
  const cl = Array.from({ length: 22 }, (_, i) => ({ pos: [(hash(i, 9) - 0.4) * 1300, 80 + hash(i, 10) * 150, (i % 2 ? 1 : -1) * (300 + hash(i, 11) * 420)], size: 120 + hash(i, 12) * 200, v: i % 3, drift: 1.2 })).concat(Array.from({ length: 10 }, (_, i) => ({ pos: [700 + hash(i, 13) * 320, 80 + hash(i, 14) * 150, (hash(i, 15) - 0.5) * 900], size: 140 + hash(i, 16) * 200, v: i % 3, drift: 1.2 })));
  const clouds = cloudSprites(cl, { warm: false, opacity: 0.85, tint: '#ffe6cf' }); s.add(clouds);
  api.under = false; api.focus = null; const hemi0 = dl.hemi.intensity;
  steps.push((t, ww) => {
    const k = storm(t), cy = ww.camera.position.y, cx = ww.camera.position.x, U = cy < wave(cx, ww.camera.position.z, t) - 0.2; api.under = U; ww.dof = U ? false : ww.dofWant || {};
    sky.material.uniforms.zen.value.lerpColors(Z[0], Z[1], k); sky.material.uniforms.hor.value.lerpColors(Hz[0], Hz[1], k); s.fog.color.lerpColors(Fg[0], Fg[1], k); s.fog.density = lerp(0.0022, 0.02, k) + 0.06 * sm(33.7, 34.95, t) * (1 - sm(35.3, 36.3, t)); clouds.visible = !U && k < 0.75; clouds.children.forEach((c) => { c.material.opacity = 0.85 * (1 - k); c.userData.update(t, ww); });
    if (U) { sky.material.uniforms.zen.value.copy(undZ); sky.material.uniforms.hor.value.copy(und); s.fog.color.copy(und); s.fog.density = 0.1; }
    sun.color.lerpColors(Su[0], Su[1], k); sun.intensity = 2.7 * 1.45 * (1 - 0.42 * k) * (U ? 0.12 : 1); dl.hemi.intensity = hemi0 * (U ? 0.25 : 1); fl.intensity = U ? 0.1 : 1.5; sheet.u.iSky.value.lerpColors(C('#b9d6f6'), C('#aebfd4'), k);
    const f = api.focus ? api.focus(t) : [cx, ww.camera.position.z]; fitSun(sun, [Math.round(f[0] * 20) / 20, f[1]], f[2] || r, 0);
  });
  const sheet = iceSheet(s, steps); api.sheet = sheet; api.shade = (i, p, on) => sheet.und.material.uniforms.uTr.value[i].set(p.x, p.z, p.yaw, on); api.plates = plates(s, steps);
  // water: dark discs in the fishing holes, a rolling surface in the big hole
  const wm = new THREE.MeshStandardMaterial({ color: '#0d4258', roughness: 0.12, metalness: 0.1, emissive: '#0a4a60', emissiveIntensity: 0.55, emissiveMap: causticTex(), side: THREE.DoubleSide, normalMap: snowN(), normalScale: new THREE.Vector2(0.35, 0.35) });
  steps.push(() => { wm.emissive.set(api.under ? '#4fc6dc' : '#0a4a60'); wm.emissiveIntensity = api.under ? 0.85 : 0.55; });
  for (const [x0, z0, x1, z1, rr] of Object.values(HOLES)) { const m = M(new THREE.PlaneGeometry(x1 - x0 + 2 * rr + 0.3, 2 * rr + 0.7).rotateX(-Math.PI / 2), wm, false, true); m.position.set((x0 + x1) / 2, -0.2, (z0 + z1) / 2); m.userData.terrain = true; m.raycast = () => {}; s.add(m); steps.push((t) => { m.position.y = -0.2 + wave(m.position.x, m.position.z, t); });
    const N = 40, L = x1 - x0, ring = (y) => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU; return [x0 + (Math.cos(a) > 0 ? L : 0) + Math.cos(a) * rr * 1.01, y, (z0 + z1) / 2 + Math.sin(a) * rr * 1.01]; }), A = ring(0.02), B = ring(-THICK), p = [], uv = [], id = []; for (let i = 0; i <= N; i++) { p.push(...A[i], ...B[i]); uv.push(i / 8, 0, i / 8, 0.35); } for (let i = 0; i < N; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); const wall = M(g, SD('#b9e6f4', { map: plateTex(), emissiveMap: plateTex(), roughness: 0.4, emissive: '#3a9ab8', emissiveIntensity: 0.55, side: THREE.DoubleSide }), false, true); wall.raycast = () => {}; wall.userData.terrain = true; s.add(wall); steps.push((t) => { wall.position.y = wave((x0 + x1) / 2, z0, t); }); }
  { const [cx, cz, a, b] = MAP.hole, g = new THREE.PlaneGeometry(2.4 * a, 2.4 * b, 44, 30).rotateX(-Math.PI / 2), p0 = g.attributes.position.array.slice(), m = M(g, wm, false, true); m.position.set(cx, -0.3, cz); m.name = 'hole-water'; m.userData.terrain = true; m.raycast = () => {}; s.add(m); api.water = m; steps.push((t) => { m.visible = t > TT.crack; if (!m.visible) return; const p = g.attributes.position, k = 0.32 * Math.exp(-(t - TT.crack) * 0.7) + 0.03 + 0.12 * Math.exp(-(((t - 65.9) / 0.6) ** 2)); for (let i = 0; i < p.count; i++) { const x = p0[i * 3], z = p0[i * 3 + 2], rr = Math.hypot(x, z); p.setY(i, k * Math.sin(rr * 1.7 - t * 6) * Math.exp(-rr * 0.06) + 0.02 * Math.sin(x * 2 + t * 2)); } p.needsUpdate = true; g.computeVertexNormals(); });
    const rim = []; for (let i = 0; i <= 84; i++) { const t = (i / 84) * TAU, rr = crackEdge(t); rim.push([cx + Math.cos(t) * a * rr, cz + Math.sin(t) * b * rr]); } const p = [], id = []; rim.forEach(([x, z]) => p.push(x, 0.0, z, x, -THICK, z)); for (let i = 0; i < 84; i++) { const q = i * 2; id.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); wg.setIndex(id); wg.computeVertexNormals(); const wall = M(wg, SD('#8fd4ec', { roughness: 0.3, emissive: '#2f8fae', emissiveIntensity: 0.45, side: THREE.DoubleSide, flatShading: true }), false, true); wall.raycast = () => {}; wall.userData.terrain = true; s.add(wall); steps.push((t) => { wall.visible = t > TT.crack; }); }
  // trees on the neck, the shores and along the lakes; small ribboned spruces mark the road
  const spots = []; for (let i = 0; i < 900 && spots.length < 330; i++) { const x = -90 + 640 * hash(i, 61), far = hash(i, 62), z = (hash(i, 63) > 0.5 ? 1 : -1) * (i % 4 === 0 ? 9 + 26 * far : 74 + 80 * far), onNeck = x > MAP.neck[0] + 1 && x < MAP.neck[1] - 2, onShore = x > MAP.shore + 9, near = Math.abs(z) < 60; if (near && !onNeck && !onShore) continue; if (onNeck && Math.abs(z) < 10) continue; if (onShore && Math.abs(z) < 13) continue; if (x > MAP.shore + 12 && x < MAP.shore + 85 && z > 5 && z < 48) continue; spots.push([x, z, (near ? 0.75 : 1.5) + 0.9 * hash(i, 64), i]); }
  for (const [x0, n] of [[MAP.neck[0] + 2, 26], [MAP.shore + 11, 30]]) for (let i = 0; i < n; i++) spots.push([x0 + (x0 < 200 ? 10 : 30) * hash(i, x0), (i % 2 ? 1 : -1) * (9.5 + 24 * hash(i, x0 + 1) ** 1.4) - (i % 2 && x0 > 200 ? -40 : 0), 0.7 + 0.7 * hash(i, x0 + 2), i]);
  const mx = new THREE.Matrix4(), qq = new THREE.Quaternion(); const forest = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, spots.length); spots.forEach(([x, z, k, i], j) => { qq.setFromAxisAngle(V(0, 1, 0), i * 2.4); mx.compose(V(x, still(x, z) - 0.2, z), qq, V(k, k * (1 + 0.35 * hash(i, 66)), k)); m.setMatrixAt(j, mx); }); m.castShadow = true; m.frustumCulled = false; m.name = 'pines'; s.add(m); return m; };
  forest(PINE(), SD('#24483e', { flatShading: true, roughness: 1 })); forest(PINE_SNOW(), SD('#eaf2fb', { flatShading: true, roughness: 1 }));
  const mk = []; for (let x = -66; x < MAP.shore - 3; x += 8) for (const sd of [-1, 1]) { const z = sd < 0 ? -roadN(x) - 0.55 : roadS(x) + 0.55; if (x > MAP.neck[0] - 3 && x < MAP.neck[1] + 1) continue; if (Object.values(HOLES).some((q) => capD(x, z, q) < 1.2)) continue; if (sd < 0 && (Math.abs(x - MAP.stop) < 9 || (x > -30 && x < 2) || (x > 226 && x < 312))) continue; mk.push([x, z]); } api.marks = mk;
  const mg = merge([0, 1, 2].map((i) => new THREE.ConeGeometry(0.34 - 0.09 * i, 0.62, 7).translate(0, 0.42 + i * 0.4, 0).toNonIndexed())), rg = merge([box(0.3, 0.09, 0.3, 0, 0.92, 0).toNonIndexed(), new THREE.PlaneGeometry(0.34, 0.09).translate(0.3, 0.88, 0).toNonIndexed()]), mm = [new THREE.InstancedMesh(mg, SD('#2f5a48', { flatShading: true }), mk.length), new THREE.InstancedMesh(rg, SD('#ff7a1e', { side: THREE.DoubleSide, emissive: '#ff5a10', emissiveIntensity: 0.35 }), mk.length)]; mm.forEach((m) => { m.castShadow = true; m.frustumCulled = false; m.name = 'markers'; s.add(m); });
  steps.push((t) => { mk.forEach(([x, z], i) => { const y = ground(x, z, t), sl = (wave(x + 0.6, z, t) - wave(x - 0.6, z, t)) / 1.2; qq.setFromEuler(new THREE.Euler(0.04 * Math.sin(t * 2 + i), i, 0)); const tq = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan(sl) + 0.05 * Math.sin(t * 1.8 + i)); mx.compose(V(x, y - 0.1, z), tq.multiply(qq), V(1, 1, 1)); mm.forEach((m) => m.setMatrixAt(i, mx)); }); mm.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); });
  // mountains far away
  { const pk = []; for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, x = -240 + 40 * i + 30 * hash(i, 71), z = sd * (330 + 150 * hash(i, 72)), h = 70 + 80 * hash(i, 73), g = new THREE.ConeGeometry(h * 1.25, h, 7, 5), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = 1 + 0.22 * (hash(k, i) - 0.5); p.setXYZ(k, p.getX(k) * q, p.getY(k) * (0.92 + 0.16 * hash(k, i + 4)), p.getZ(k) * q); } pk.push(g.rotateY(i).translate(x, h / 2 - 8, z).toNonIndexed()); } for (let i = 0; i < 7; i++) { const h = 90 + 70 * hash(i, 75); pk.push(new THREE.ConeGeometry(h * 1.3, h, 7, 4).rotateY(i).translate(760 + 60 * hash(i, 76), h / 2 - 8, -300 + 105 * i).toNonIndexed()); }
    const g = merge(pk); g.computeVertexNormals(); const c = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = sm(8, 60, p.getY(i) + 18 * (hash(Math.round(p.getX(i)), 3) - 0.5)); c.push(lerp(0.3, 0.93, k), lerp(0.4, 0.95, k), lerp(0.55, 1, k)); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = M(g, SD('#ffffff', { vertexColors: true, flatShading: true }), false, false); m.raycast = () => {}; s.add(m); }
  // falling and blowing snow in a box round the lens
  { const n = 520, m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.55, 9), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, side: THREE.DoubleSide }), n), B = [16, 9, 16]; m.frustumCulled = false; m.name = 'snowfall'; m.raycast = () => {}; s.add(m);
    steps.push((t, ww) => { const k = storm(t), c = ww.camera.position, cq = ww.camera.quaternion; m.visible = !api.under; if (!m.visible) return; const cnt = Math.floor(lerp(70, n, k)), wx = lerp(-0.6, -9, k), wy = -1.1; m.count = cnt; for (let i = 0; i < cnt; i++) { const f = (a, b, o) => { const u = (((a - (b - o / 2)) % o) + o) % o; return b - o / 2 + u; }, x = f(hash(i, 81) * 50 + wx * t, c.x, B[0]), y = f(hash(i, 82) * 50 + wy * t * (0.7 + 0.6 * hash(i, 85)), c.y, B[1]), z = f(hash(i, 83) * 50 + 0.8 * Math.sin(t + i), c.z, B[2]), d = Math.hypot(x - c.x, y - c.y, z - c.z), sc = (0.018 + 0.026 * hash(i, 84)) * sm(0.9, 2, d); mx.compose(V(x, y, z), cq, V(sc * (1 + 1.3 * k), sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); }
  // under the ice: bubbles, specks, light falling through the fishing holes, the lake bed fading away
  { const n = 260, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#c8f4ff', fog: true }), n); m.frustumCulled = false; m.raycast = () => {}; s.add(m); steps.push((t, ww) => { m.visible = api.under; if (!m.visible) return; const c = ww.camera.position; for (let i = 0; i < n; i++) { const f = (a, b, o) => b - o / 2 + ((((a - (b - o / 2)) % o) + o) % o), x = f(hash(i, 91) * 40, c.x, 13), y = f(hash(i, 92) * 40 + t * (0.4 + hash(i, 95)), c.y, 8), z = f(hash(i, 93) * 40 + 0.2 * Math.sin(t * 2 + i), c.z, 13), d = Math.hypot(x - c.x, y - c.y, z - c.z), sc = (0.008 + 0.03 * hash(i, 94) ** 3) * sm(0.6, 1.4, d) * (y < -THICK - 0.05 ? 1 : 0); mx.compose(V(x, y, z), qq.identity(), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; });
    const lg = new THREE.CylinderGeometry(0.75, 1.9, 7, 24, 1, true).translate(0, -4.3, 0), lp = lg.attributes.position, lc = []; for (let i = 0; i < lp.count; i++) { const k = sm(-7.8, -0.8, lp.getY(i)); lc.push(1, 1, 1, k); } lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 4)); const lm = blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0.2, vertexColors: true, side: THREE.DoubleSide, fog: false }), true); for (const q of [HOLES.A]) { const b = new THREE.Mesh(lg, lm); b.position.set((q[0] + q[2]) / 2, 0, q[1]); b.scale.x = 1 + (q[2] - q[0]) * 0.5; b.rotation.z = 0.12; b.renderOrder = 4; b.raycast = () => {}; s.add(b); steps.push(() => { b.visible = api.under; }); } }
  void rockT; return api;
}
