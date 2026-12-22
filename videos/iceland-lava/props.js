// Props and the one connected world for "Why Iceland Hosed Down a Volcano" (Heimaey, 1973). Units are metres.
// x = east (the lava and the volcano), z = south. The quay edge runs along z = -6: harbour water to the north of it, the town to the south.
// The lava front creeps west (front at x = frontX(T)); its north arm runs west across the harbour's far side (z about -29) and nearly seals the mouth.
// Every beat builds this same world; everything that moves is a pure function of chapter time T.
import * as THREE from 'three';
import { addDaylight, blendKeepAlpha, cloudSprites, colorTex, concreteTexture, fbm, fitSun, glow, makeSky, merge, normalTex, paintedTexture, ridged, rng, softSprite, woodTexture, strut } from 'cutout';

export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Piecewise value of chapter time: [[t, v], ...] with smooth steps. */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };

const mats = new Map();
/** Standard material by colour; shared inside one world via newWorldMats(). */
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 12) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const mapped = (tex, rep, o = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, ...o }); };
/** Collect geometry by material, then one mesh per material (few draw calls). */
class Kit {
  constructor() { this.m = new Map(); }
  add(mat, ...geos) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(...geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; })); return this; }
  build(cast = true) { const g = new THREE.Group(); for (const [mat, list] of this.m) g.add(M(merge(list), mat, cast, true)); return g; }
}

// ================================================================ map
export const MAP = {
  quay: -6, water: -0.75,
  monitor: [-0.75, 4.0], physicist: [-1.45, 4.0],
  merchant: [1.2, -3.6], toast: [4.55, -1.2], last: [3.35, -2.3],
  stall: [0.0, -5.1], post: [5.15, -2.7],
  ramp: { z: 9.6, x0: 0, x1: 9.4, top: 4.7 },
  pumps: [[-6.6, -3.4], [-9.4, -3.4], [-12.2, -3.4], [-15.0, -3.4]], meter: [-4.9, -2.6], crate: [-3.35, -2.1], out: -4.4,
  armZ: -29, volcano: [66, 4],
};
// the lava's motion in chapter seconds (set from words.js by scene.js through setTimes)
export const TIMES = { seal0: 20.6, seal1: 22.6, street0: 29.2, street1: 33.6, stop: 48.26, black: 47.0 };
/** x of the main lava front's foot at chapter time T: it creeps, holds while the crew crosses, then its last push stops at the mooring post. */
export const frontX = (T) => track([[0, 8.9], [24, 7.9], [34, 7.3], [43.7, 7.2], [TIMES.stop, 5.55]])(T);
export const armX = (T) => track([[0, 4.5], [TIMES.seal0, 1.6], [TIMES.seal1, -8.6]])(T);          // the tip of the north arm
export const streetX = (T) => track([[0, 10.5], [TIMES.street0, 9.6], [TIMES.street0 + 1.2, 6.2], [TIMES.street1, 2.6], [48, 2.2]])(T);

// ================================================================ textures
const ashTex = () => colorTex('il-ash', 512, 512, (u, v, x, y) => { const n = fbm(u * 9, v * 9, 501, 4), w = fbm(u * 3, v * 3, 503, 3); let c = mix3([42, 42, 50], [92, 90, 98], n); c = mix3(c, [30, 33, 44], 0.6 * sm(0.52, 0.68, w)); if (hash(x, y) > 0.975) c = mix3(c, [150, 146, 150], 0.6); c = mix3(c, [186, 198, 220], 0.7 * sm(0.62, 0.8, 0.7 * fbm(u * 5, v * 5, 509, 3) + 0.3 * fbm(u * 40, v * 40, 510, 2))); return c; });
const quayTex = () => colorTex('il-quay', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 8, 511, 4), jx = Math.abs(((u * 4) % 1) - 0.5) > 0.49, jy = Math.abs(((v * 4) % 1) - 0.5) > 0.49; let c = mix3([70, 74, 84], [124, 126, 134], n); if (jx || jy) c = mix3(c, [34, 36, 44], 0.8); c = mix3(c, [44, 50, 64], 0.6 * sm(0.54, 0.66, fbm(u * 4, v * 4, 517, 3))); return c; });
const ironTex = () => colorTex('il-iron', 256, 256, (u, v, x) => { const r = 0.8 + 0.2 * Math.cos(u * TAU * 16), n = fbm(u * 6, v * 5, 521, 3); return [255 * r * (0.86 + 0.14 * n), 255 * r * (0.86 + 0.14 * n), 255 * r * (0.86 + 0.14 * n)]; });
const rustTex = () => colorTex('il-paint', 256, 256, (u, v, x, y) => { const n = fbm(u * 6, v * 6, 531, 4), s = fbm(u * 26, v * 4, 533, 2); let k = 0.86 + 0.14 * n; const c = [255 * k, 255 * k, 255 * k]; return mix3(c, [150, 92, 60], 0.55 * sm(0.72, 0.86, s) * sm(0.5, 0.7, n)); });
const cliffTex = () => colorTex('il-cliff', 512, 512, (u, v) => { const n = ridged(u * 8, v * 10, 541, 4), g = fbm(u * 5, v * 5, 543, 3); let c = mix3([38, 40, 50], [104, 104, 112], n); if (g > 0.52) c = mix3(c, [74, 92, 66], 0.65); if (g < 0.36) c = mix3(c, [206, 216, 232], 0.7); return c; });
const waterN = () => normalTex('il-water-n', 256, (u, v) => 0.6 * fbm(u * 8, v * 8, 551, 4) + 0.4 * (0.5 + 0.5 * Math.sin((v * 5 + fbm(u * 4, v * 4, 552, 2) * 1.6) * TAU)), 4);
/** Lava data texture: R = glowing cracks between crust plates (cell edges), G = rock tone, B = fine blotches. Tiles. */
const lavaTex = () => colorTex('il-lava', 512, 512, (u, v) => {
  const N = 7, wx = u * N + 0.35 * Math.sin(v * TAU * 2 + 1) + 0.2 * Math.sin(v * TAU * 5), wy = v * N + 0.35 * Math.sin(u * TAU * 2) + 0.2 * Math.sin(u * TAU * 5 + 2), cx = Math.floor(wx), cy = Math.floor(wy); let d1 = 9, d2 = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = ((cx + i) % N + N) % N, b = ((cy + j) % N + N) % N, px = cx + i + 0.15 + 0.7 * hash(a, b + 50), py = cy + j + 0.15 + 0.7 * hash(a + 70, b), d = Math.hypot(px - wx, py - wy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  const e = d2 - d1, crack = clamp01(1 - e / 0.2), n = fbm(u * 16, v * 16, 561, 4), t = clamp01(0.25 + 0.5 * n + 0.35 * d1);
  return [255 * Math.pow(crack, 1.3) * (0.55 + 0.6 * n), 255 * t, 255 * fbm(u * 5, v * 5, 563, 3)];
}, { srgb: false });

// ================================================================ lava
/** One lava material for a world: glowing cracks over dark crust, brighter on steep faces; `cool` regions turn it black. */
export function lavaMaterial() {
  const u = { lTex: { value: lavaTex() }, lT: { value: 0 }, lCool: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, lGlob: { value: 0 }, lCrack: { value: 0 }, lHeat: { value: 1 } };
  const make = (inst) => {
    const m = SD('#ffffff', { roughness: 0.92, flatShading: true });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lW; varying vec3 lL; varying vec3 lN;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec4 lq = vec4(transformed, 1.0); vec3 ln = objectNormal;
          #ifdef USE_INSTANCING
            lq = instanceMatrix * lq; ln = mat3(instanceMatrix) * ln;
          #endif
          lL = lq.xyz; lW = (modelMatrix * lq).xyz; lN = normalize(mat3(modelMatrix) * ln);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 lW; varying vec3 lL; varying vec3 lN; uniform sampler2D lTex; uniform float lT; uniform vec4 lCool[8]; uniform float lGlob; uniform float lCrack; uniform float lHeat;
        vec3 lTri(float s){ vec3 b = pow(abs(lN), vec3(3.0)); b /= (b.x + b.y + b.z); return texture2D(lTex, lL.zy * s).rgb * b.x + texture2D(lTex, lL.xz * s).rgb * b.y + texture2D(lTex, lL.xy * s).rgb * b.z; }`)
        .replace('#include <map_fragment>', `
          float lfar = lW.x > 42.0 ? 0.24 : 1.0; vec3 lS = lTri(0.2 * lfar), lF = lTri(0.67 * lfar); float lc = lGlob;
          for (int i = 0; i < 8; i++) { vec4 c = lCool[i]; if (c.w > 0.01) { float d = distance(lW, c.xyz) + (lS.b - 0.5) * 2.4 * min(1.0, c.w * 0.3); lc = max(lc, 1.0 - smoothstep(c.w * 0.72, c.w, d)); } }
          lc = clamp(lc, 0.0, 1.0);
          float lsteep = 1.0 - clamp(lN.y, 0.0, 1.0);
          vec3 hotRock = mix(vec3(0.030, 0.016, 0.014), vec3(0.17, 0.085, 0.062), lF.g), coldRock = mix(vec3(0.020, 0.023, 0.032), vec3(0.26, 0.27, 0.31), smoothstep(0.25, 0.95, lF.g * 0.55 + lS.g * 0.45)) * (1.0 - 0.6 * max(lS.r, lF.r * 0.8));
          diffuseColor.rgb = mix(hotRock, coldRock, lc);`)
        .replace('#include <emissivemap_fragment>', `
          float lp = 0.86 + 0.14 * sin(lT * 1.7 + lL.z * 0.7 + lL.x * 0.4);
          float lbig = lTri(0.055).b, lcr = smoothstep(0.30, 0.66, lbig * 0.65 + lS.b * 0.35);
          float heat = (max(lS.r * (0.62 + 0.55 * lcr), lF.r * 0.55 * lcr) * (0.66 + 0.5 * lsteep) + 0.42 * lsteep * smoothstep(0.55, 0.85, lbig * 0.5 + lS.b * 0.5)) * lp;
          vec3 lE = mix(vec3(0.30, 0.012, 0.0), vec3(1.55, 0.27, 0.022), smoothstep(0.08, 0.66, heat)); lE = mix(lE, vec3(2.5, 1.05, 0.2), smoothstep(0.78, 1.2, heat)); lE *= smoothstep(0.03, 0.22, heat);
          totalEmissiveRadiance += lE * lHeat * (1.0 - lc) * (1.0 - lc);
          totalEmissiveRadiance += vec3(2.2, 0.5, 0.05) * lCrack * lc * smoothstep(0.55, 0.95, lS.r) * step(0.35, lsteep);`);
    };
    m.customProgramCacheKey = () => 'il-lava'; return m;
  };
  return { mat: make(false), u };
}
const S = (d) => (d <= 0 ? d * 1.4 : 1 - Math.exp(-d * 1.35));
/** Rubbly ground noise shared by every lobe. */
const rub = (x, z) => 0.9 * (ridged(x * 0.42 + 9, z * 0.42 + 40, 571, 3) - 0.45) + 0.5 * (hash(Math.floor(x * 1.15), Math.floor(z * 1.15)) - 0.5);
const inRamp = (z) => Math.exp(-(((z - MAP.ramp.z) / 2.0) ** 4));
function mainH(x, z) { const d = x - (1.1 * Math.sin(z * 0.31) + 0.8 * Math.sin(z * 0.83 + 1)) * (1 - inRamp(z)) * sm(1.3, 4, Math.abs(z + 3.4)); const k = (1 - 0.93 * inRamp(z)) * (1 - 0.95 * Math.exp(-(((d - 4.9) / 2.1) ** 4)) * sm(-6.6, -5.4, z) * (1 - sm(10.5, 12, z))); return S(d) * 4.5 + (d > 0 ? Math.min(d, 1.4) / 1.4 * rub(x, z) * k + 0.055 * d * k : -0.3); }
/** Height of the lava's top at world (x, z), chapter time T (for crew standing on it). */
export const lavaTop = (x, z, T) => mainH(x - frontX(T), z);
function lobe(nx, nz, x0, x1, z0, z1, H, mat, bias = 1.0) {
  const g = new THREE.BufferGeometry(), p = [], id = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = Math.pow(i / nx, bias), x = lerp(x0, x1, u), z = lerp(z0, z1, j / nz); p.push(x, Math.max(-2.2, H(x, z)), z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; id.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
  const m = M(g, mat); m.userData.terrain = true; m.frustumCulled = false; return m;
}
/** Loose blocks heaped along a front (instanced, same lava material). */
function rubble(list, mat, seed) {
  const g0 = new THREE.IcosahedronGeometry(0.5, 1), q0 = g0.attributes.position; for (let i = 0; i < q0.count; i++) { const k = 0.72 + 0.5 * hash(Math.round(q0.getX(i) * 40) + Math.round(q0.getY(i) * 40) * 3, Math.round(q0.getZ(i) * 40)); q0.setXYZ(i, q0.getX(i) * k, q0.getY(i) * k * 0.85, q0.getZ(i) * k); } g0.computeVertexNormals();
  const m = new THREE.InstancedMesh(g0, mat, list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); list.forEach((b, i) => { e.set(hash(i, seed) * 6, hash(i, seed + 1) * 6, hash(i, seed + 2) * 6); q.setFromEuler(e); mx.compose(V(b[0], b[1], b[2]), q, V(b[3], b[3], b[3])); m.setMatrixAt(i, mx); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
function buildLava(s, L) {
  const api = {}, mat = L.mat;
  const main = new THREE.Group(); main.add(lobe(78, 170, -1.6, 34, -26, 46, mainH, mat, 1.7));
  const R = rng(77), bl = []; for (let i = 0; i < 520; i++) { const z = -25 + R() * 70, d = -0.55 + Math.pow(R(), 1.5) * 3.2, x = d; if (Math.abs(z - MAP.ramp.z) < 2.3 || (Math.abs(z + 3.4) < 1.9 && d < 0.3)) continue; const sz = 0.25 + Math.pow(R(), 2.2) * 1.15; bl.push([x, Math.max(-0.02, mainH(x, z)) + sz * 0.16, z, sz]); }
  main.add(rubble(bl, mat, 3)); s.add(main); api.main = main;
  // the north arm: a ridge across the harbour's outer side, its tip at local x = 0
  const armH = (x, z) => { const dz = Math.abs(z) / 5.0, tip = x < 3.4 ? (3.4 - x) / 3.4 : 0, r = Math.hypot(dz, tip); return S((1 - r) * 4.2) * 5.1 + (r < 1 ? Math.min(1, (1 - r) * 3) * rub(x, z + 60) * 0.9 : 0) - 0.85; };
  const arm = new THREE.Group(); arm.add(lobe(110, 46, -1.2, 46, -6.2, 6.2, armH, mat, 1.25));
  const ab = []; for (let i = 0; i < 330; i++) { const x = 0.2 + Math.pow(R(), 1.3) * 30, sd = R() > 0.5 ? 1 : -1, z = sd * (3.4 + R() * 1.7) * (x < 3 ? x / 3 : 1), sz = 0.3 + Math.pow(R(), 2) * 1.2; ab.push([x, armH(x, z) + sz * 0.15, z, sz]); }
  arm.add(rubble(ab, mat, 9)); arm.position.z = MAP.armZ; s.add(arm); api.arm = arm; api.armTop = (x, z, T) => armH(x - armX(T), z - MAP.armZ);
  // the tongue that pushes down the street
  const stH = (x, z) => { const k = (z - 23) / 8.6, d = x - 5.2 * k * k; return S(d * 0.95) * 5.0 + (d > 0 ? Math.min(d, 1.2) / 1.2 * rub(x + 30, z) : -0.3); };
  const st = new THREE.Group(); st.add(lobe(46, 64, -1, 16, 11.5, 35, stH, mat, 1.5));
  const sb = []; for (let i = 0; i < 210; i++) { const z = 14.5 + R() * 17, k = (z - 23) / 8.6, d = -0.4 + Math.pow(R(), 1.5) * 2.6, x = d + 5.2 * k * k, sz = 0.3 + Math.pow(R(), 2) * 1.0; sb.push([x, Math.max(-0.02, stH(x, z)) + sz * 0.15, z, sz]); }
  st.add(rubble(sb, mat, 15)); s.add(st); api.street = st;
  // the far field up to the cone
  const far = lobe(50, 60, 33, 110, -60, 90, (x, z) => 5.6 + 0.045 * (x - 33) + 1.4 * (fbm(x * 0.12, z * 0.12, 573, 3) - 0.5) + 26 * Math.exp(-(((x - MAP.volcano[0]) ** 2 + (z - MAP.volcano[1]) ** 2) / 300)) - 9 * Math.exp(-(((x - MAP.volcano[0]) ** 2 + (z - MAP.volcano[1]) ** 2) / 22)), mat); s.add(far);
  api.pose = (T) => { main.position.x = frontX(T); arm.position.x = armX(T); st.position.x = streetX(T); L.u.lT.value = T; };
  return api;
}
/** The volcano's fountain: glowing clots thrown up and falling, plus a dark ash column lit from below. */
function fountain(s) {
  const [vx, vz] = MAP.volcano, n = 420, g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(g, glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.5, 0.06), fog: false }), 0.55), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false;
  s.add(m); const api = {};
  const pl = steam({ at: () => [vx + 1, 25, vz], n: 46, rise: 62, spread: 13, size: 11, life: 13, color: '#4a3c48', opacity: 0.5, wind: [-4, -9], seed: 5 }); s.add(pl);
  const pl2 = steam({ at: () => [vx, 25, vz], n: 18, rise: 20, spread: 5, size: 7, life: 5, color: '#e0642a', opacity: 0.4, wind: [-1, -2], seed: 8 }); s.add(pl2);
  api.update = (T, w, k) => { for (let i = 0; i < n; i++) { const L = 2.6 + hash(i, 1) * 1.6, u = ((T / L + hash(i, 2)) % 1) * L, a = hash(i, 3) * TAU, v = 1.4 + 3.4 * hash(i, 4), vy = (13 + 13 * hash(i, 5)) * k; const y = vy * u - 5.4 * u * u; const sc = (0.12 + 0.34 * hash(i, 6) ** 2) * (y < -7 ? 0 : 1), sv = vy - 10.8 * u; q.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * v, sv, Math.sin(a) * v).normalize()); mx.compose(V(vx + Math.cos(a) * v * u, 25 + y, vz + Math.sin(a) * v * u), q, V(sc, sc * (1.2 + 0.16 * Math.abs(sv)), sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; pl.userData.step(T, w); pl2.userData.step(T, w); };
  return api;
}

// ================================================================ steam, water, fire
/** Soft sprites that rise, spread and fade. `on(T)` 0..1 scales them. Call userData.step(T, world). */
export function steam({ at, on = () => 1, n = 26, rise = 5, spread = 1.5, size = 1.1, life = 3, color = '#d9dfee', opacity = 0.34, wind = [0.6, -0.6], seed = 3 }) {
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color, transparent: true, opacity, fog: false, side: THREE.DoubleSide })), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); m.frustumCulled = false; m.renderOrder = 6;
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V(0, 0, 1), r = new THREE.Quaternion();
  m.userData.step = (T, w) => { const k = on(T); m.visible = k > 0.01; if (!m.visible) return; q.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const u = (hash(i, seed) + T / life) % 1, a = hash(i, seed + 1) * TAU, rr = Math.sqrt(hash(i, seed + 2)), kk = Math.sqrt(u), p = at(T, i); const sc = size * (0.6 + 0.8 * hash(i, seed + 3)) * (0.35 + 2.1 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * k; r.setFromAxisAngle(z, a + T * 0.2 * (hash(i, 9) - 0.5)); mx.compose(V(p[0] + Math.cos(a) * spread * rr * kk + wind[0] * u * 2, p[1] + rise * u, p[2] + Math.sin(a) * spread * rr * kk + wind[1] * u * 2), q.clone().multiply(r), V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
const streakTex = () => paintedTexture('il-jet', 128, 256, (ctx, w, h) => { const im = ctx.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, a = fbm(u * 14, v * 3, 591, 3), b = fbm(u * 40, v * 6, 593, 2), k = clamp01(0.62 * a + 0.5 * b), o = (y * w + x) * 4; im.data[o] = 150 + 105 * sm(0.35, 0.75, k); im.data[o + 1] = 190 + 65 * sm(0.3, 0.7, k); im.data[o + 2] = 255; im.data[o + 3] = 255 * (0.3 + 0.7 * sm(0.38, 0.68, k)); } ctx.putImageData(im, 0, 0); });
/** A water jet from `from(T, w)` to `to(T)`: a ballistic, streaked tube that widens, spray around it and a splash where it lands. power(T) 0..1.6. */
export function jet({ from, to, power = () => 1, sag = 1.1, seed = 1, r = 0.055, wide = 1.9 }) {
  const N = 26, K = 9, g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (K + 1) * 3), uv = [], id = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) uv.push(k / K, i / N * 2); for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k; id.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); { const c = []; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) c.push(1, 1, 1, 1 - 0.75 * Math.pow(i / N, 5)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); }
  const tex = streakTex().clone(); tex.needsUpdate = true; const tube = new THREE.Mesh(g, blendKeepAlpha(new THREE.MeshBasicMaterial({ map: tex, color: '#d6e6ff', transparent: true, opacity: 0.92, side: THREE.DoubleSide, fog: true, vertexColors: true, depthWrite: false }))); tube.frustumCulled = false; tube.renderOrder = 4;
  const nd = 190, drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#dcebff' }), nd); drops.frustumCulled = false; const grp = new THREE.Group(); grp.add(tube, drops); grp.name = 'jet';
  const mx = new THREE.Matrix4(), q0 = new THREE.Quaternion(), p = V(0, 0, 0), d = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
  const at = (u, A, B, out) => out.set(lerp(A.x, B.x, u), lerp(A.y, B.y, u) + sag * 4 * u * (1 - u), lerp(A.z, B.z, u));
  grp.userData.step = (T, w) => {
    const k = power(T); grp.visible = k > 0.02; if (!grp.visible) return; const A = V(...from(T, w)), B = V(...to(T));
    for (let i = 0; i <= N; i++) { const u = i / N; at(u, A, B, p); at(Math.min(1, u + 0.02), A, B, d).sub(at(Math.max(0, u - 0.02), A, B, a)).normalize(); a.crossVectors(d, V(0, 1, 0)).normalize(); b.crossVectors(a, d); const rr = r * (1 + wide * u) * (0.35 + 0.65 * k) * (1 + 0.12 * Math.sin(T * 31 + i * 1.7 + seed)); for (let j = 0; j <= K; j++) { const h = (j / K) * TAU, o = (i * (K + 1) + j) * 3, c = Math.cos(h) * rr, e = Math.sin(h) * rr; pos[o] = p.x + a.x * c + b.x * e; pos[o + 1] = p.y + a.y * c + b.y * e; pos[o + 2] = p.z + a.z * c + b.z * e; } }
    g.attributes.position.needsUpdate = true; tex.offset.y = -((T * 3.6) % 1);
    for (let i = 0; i < nd; i++) { if (i < 70) { const u = (hash(i, seed) + T * (1.5 + 0.4 * hash(i, 5))) % 1; at(u, A, B, p); const s2 = 0.05 + 0.34 * u * k; p.x += (hash(i, 11) - 0.5) * s2 * 2; p.y += (hash(i, 12) - 0.5) * s2 * 2 - 0.25 * u * u; p.z += (hash(i, 13) - 0.5) * s2 * 2; const s3 = (0.012 + 0.022 * hash(i, 14)) * (0.6 + 0.4 * k); mx.compose(p, q0, V(s3, s3, s3)); } else { const u = (hash(i, seed) + T * 2.1) % 1, h = hash(i, 21) * TAU, v = 1.2 + 1.8 * hash(i, 22); d.subVectors(A, B).setY(0).normalize(); p.set(B.x + d.x * v * u * 0.8 + Math.cos(h) * v * u * 0.6, B.y + (2.1 * u - 4.2 * u * u) * v * 0.6, B.z + d.z * v * u * 0.8 + Math.sin(h) * v * u * 0.6); const s3 = (0.016 + 0.035 * hash(i, 23)) * k * (1 - u); mx.compose(p, q0, V(s3, s3, s3)); } drops.setMatrixAt(i, mx); }
    drops.instanceMatrix.needsUpdate = true;
  };
  return grp;
}
/** A lively little fire: crossed teardrop tongues. on(T) 0..1; size in metres. */
export function fire({ size = 1, on = () => 1, seed = 1, n = 9 }) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.5, 10, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.5, k = Math.pow(1 - y, 0.65) * 1.25; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y); }
  const col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i); col.set([1, lerp(1, 0.22, sm(0.05, 0.9, y)), lerp(1, 0.12, sm(0, 0.6, y))], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const A = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.5, 0.05), fog: false, vertexColors: true }), 0.35), B = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.15, 0.25), fog: false, vertexColors: true }), 0.4), t = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, i % 3 ? A : B); g.add(m); t.push(m); }
  g.userData.step = (T) => { const k = on(T); g.visible = k > 0.02; t.forEach((m, i) => { const a = hash(i, seed) * TAU, r = 0.24 * size * hash(i, seed + 4) * (i % 3 ? 1 : 0.3), f = 0.62 + 0.38 * Math.sin(T * (11 + 7 * hash(i, 2)) + i * 2 + seed); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); const s2 = size * (i % 3 ? 0.27 : 0.17) * (0.7 + 0.5 * hash(i, 7)); m.scale.set(s2, size * k * (0.35 + 0.8 * f) * (i % 3 ? 1 : 0.7), s2); m.rotation.z = 0.2 * Math.sin(T * 9 + i); }); };
  return g;
}

// ================================================================ buildings and boats
function house(wall, roofC, { w = 5, d = 4.4, h = 2.7, seed = 1 } = {}, share) {
  const k = new Kit(), wm = share(wall, 'iron'), rm = share(roofC, 'iron'), wh = share('#d8dce6'), ash = share('#4c4b56'), dk = share('#5a5f6e');
  k.add(wm, box(w, h, d, 0, h / 2, 0)).add(dk, box(w + 0.16, 0.5, d + 0.16, 0, 0.22, 0));
  const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(0, 1.75); gable.lineTo(d / 2, 0); gable.closePath(); k.add(wm, new THREE.ExtrudeGeometry(gable, { depth: w, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-w / 2, h, 0));
  const L = Math.hypot(d / 2 + 0.3, 1.95), a = Math.atan2(1.95, d / 2 + 0.3);
  for (const s of [1, -1]) { k.add(rm, new THREE.BoxGeometry(w + 0.5, 0.09, L).rotateX(s * a).translate(0, h + 0.86, s * (d / 4 + 0.15))); k.add(ash, new THREE.BoxGeometry(w * 0.72, 0.1, L * 0.55).rotateX(s * a).translate((hash(seed, s + 2) - 0.5) * 1.0, h + 0.8, s * (d / 4 + 0.36))); }
  k.add(dk, box(0.55, 1.3, 0.55, w * 0.25, h + 1.75, 0)).add(wh, box(0.7, 0.12, 0.7, w * 0.25, h + 2.42, 0));
  const win = []; const addWin = (x, y, z, ry, ww = 0.95, hh = 1.05) => { const f = (gw, gh, gd, dz) => new THREE.BoxGeometry(gw, gh, gd).translate(0, 0, dz).rotateY(ry).translate(x, y, z); k.add(wh, f(ww + 0.22, hh + 0.22, 0.09, 0.02)); win.push(f(ww, hh, 0.05, 0.06)); k.add(wh, f(0.06, hh, 0.04, 0.1), f(ww, 0.06, 0.04, 0.1)); };
  for (const x of [-w * 0.3, w * 0.32]) { addWin(x, 1.6, d / 2, 0); addWin(x, 1.6, -d / 2, Math.PI); } for (const s of [1, -1]) { addWin(s * w / 2, 1.6, 0, s * Math.PI / 2); addWin(s * w / 2, h + 0.75, 0, s * Math.PI / 2, 0.6, 0.65); }
  k.add(share(['#7a2a24', '#2a4a6a', '#3a5a42'][seed % 3]), box(0.95, 1.95, 0.1, 0, 1.05, d / 2 + 0.04)); k.add(wh, box(1.2, 0.18, 0.7, 0, 0.1, d / 2 + 0.4));
  const g = k.build(), wmat = SD('#20283a', { emissive: '#ffb45a', emissiveIntensity: 1.5, roughness: 0.3 }); g.add(M(merge(win.map((q) => (q.index ? q.toNonIndexed() : q))), wmat, false, false)); g.userData.win = wmat; return g;
}
/** A 1973 Icelandic fishing boat, bow toward +x, waterline at y = 0. */
export function trawler(hullC, { L = 9 } = {}) {
  const g = new THREE.Group(), NS = 16, NP = 10, hx = L / 2, B = L * 0.16; const wid = (u) => B * (u > 0.62 ? Math.pow(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2), 0.75) : u < 0.14 ? 0.78 + 0.22 * (u / 0.14) : 1), top = (u) => 0.95 + 0.85 * Math.max(0, u - 0.45) ** 1.6 * 2 + 0.18 * Math.max(0, 0.25 - u);
  const strip = (v0, v1, mat, grow = 0) => { const p = [], id = []; for (let i = 0; i <= NS; i++) { const u = i / NS, x = -hx + L * u + (u > 0.9 ? 0.0 : 0), W2 = wid(u) + grow, T = top(u); for (let s = -1; s <= 1; s += 2) for (let j = 0; j <= NP; j++) { const v = lerp(v0, v1, j / NP), y = -0.7 + (T + 0.7) * v, ww = W2 * Math.pow(Math.min(1, 0.25 + v * 0.95), 0.6); p.push(x + (u > 0.8 ? 0.7 * (v - 0.5) * ((u - 0.8) / 0.2) : 0), y, s * ww); } } const row = 2 * (NP + 1); for (let i = 0; i < NS; i++) for (let s = 0; s < 2; s++) for (let j = 0; j < NP; j++) { const a = i * row + s * (NP + 1) + j, b = a + 1, c = a + row, d = c + 1; s ? id.push(a, c, b, b, c, d) : id.push(a, b, c, b, d, c); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((_, i) => (i % 3 === 0 ? [p[i] * 0.2, p[i + 1] * 0.4] : [])), 2)); geo.setIndex(id); geo.computeVertexNormals(); mat.side = THREE.DoubleSide; g.add(M(geo, mat)); };
  strip(0, 0.52, mapped(rustTex(), [2, 1], { color: '#6a2622' })); strip(0.52, 0.9, mapped(rustTex(), [2, 1], { color: hullC, roughness: 0.6 }), 0.005); strip(0.9, 1, SD('#e4e6ea'), 0.03);
  const k = new Kit(), wh = mapped(rustTex(), [1, 1], { color: '#eef0f2', roughness: 0.6 }), wd = SD('#7a5636'), dk = SD('#23262e', { roughness: 0.6 }), or = SD('#e06a22', { roughness: 0.6 }), dg = new THREE.Shape(); for (let i = 0; i <= NS; i++) { const u = i / NS; dg[i ? 'lineTo' : 'moveTo'](-hx + L * u, wid(u) * 0.96); } for (let i = NS; i >= 0; i--) { const u = i / NS; dg.lineTo(-hx + L * u, -wid(u) * 0.96); }
  k.add(wd, new THREE.ExtrudeGeometry(dg, { depth: 0.06, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.58, 0));
  k.add(wh, box(2.1, 1.75, 1.9, -hx + 2.2, 1.45, 0), box(1.5, 1.1, 1.6, -hx + 2.35, 2.85, 0)).add(or, box(1.75, 0.1, 1.85, -hx + 2.35, 3.44, 0)).add(dk, cyl(0.2, 0.24, 1.0, -hx + 1.5, 3.0, 0));
  for (const x of [-hx + 3.7, hx - 1.7]) { k.add(or, cyl(0.055, 0.08, x < 0 ? 4.4 : 3.6, x, x < 0 ? 2.8 : 2.5, 0, 8)); }
  k.add(or, strut(V(-hx + 3.7, 1.6, 0), V(0.9, 3.7, 0.5), 0.045)); for (const [a, b] of [[V(-hx + 3.7, 4.9, 0), V(hx - 0.1, 1.9, 0)], [V(-hx + 3.7, 4.9, 0), V(-hx + 0.2, 1.3, 0)], [V(-hx + 3.7, 4.9, 0), V(0.9, 3.7, 0.5)]]) k.add(dk, strut(a, b, 0.012, 4));
  k.add(SD('#2f5f86'), box(1.1, 0.5, 1.0, 0.7, 0.85, 0)).add(SD('#9fb4c0', { roughness: 0.5 }), box(0.7, 0.35, 0.5, 1.9, 0.8, 0.3), box(0.7, 0.35, 0.5, 1.9, 0.8, -0.4)); for (let i = 0; i < 5; i++) for (const s of [1, -1]) k.add(dk, new THREE.TorusGeometry(0.2, 0.08, 7, 14).translate(-hx + 1.4 + i * 1.35, 0.42, s * (B + 0.09)));
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const u = 0.12 + i * 0.09; k.add(wh, cyl(0.02, 0.02, 0.55, -hx + L * u, top(u) + 0.24, s * wid(u) * 0.99, 5)); }
  g.add(k.build()); const wn = M(merge([box(0.05, 0.55, 1.3, -hx + 3.12, 2.95, 0), box(1.1, 0.5, 0.05, -hx + 2.35, 2.95, 0.82), box(1.1, 0.5, 0.05, -hx + 2.35, 2.95, -0.82), box(0.34, 0.34, 0.05, -hx + 1.8, 1.6, 0.97), box(0.34, 0.34, 0.05, -hx + 2.6, 1.6, 0.97)]), SD('#26324a', { emissive: '#ffc67a', emissiveIntensity: 1.1 }), false, false); g.add(wn);
  g.userData.bob = (T, y = MAP.water, ph = 0) => { g.position.y = y + 0.06 * Math.sin(T * 1.3 + ph); g.rotation.x = 0.025 * Math.sin(T * 1.1 + ph * 2); g.rotation.z = 0.012 * Math.sin(T * 0.9 + ph); };
  return g;
}
/** A big diesel pump on a skid: engine, radiator, belts, intake and outlet pipes, an exhaust stack at local (−0.6, 2.2). */
function pump(share, c) {
  const k = new Kit(), dk = share('#23262e'), pt = share(c), st = share('#8b93a2'), bl = share('#33496a');
  k.add(dk, box(2.3, 0.18, 1.2, 0, 0.12, 0), box(0.2, 0.1, 1.5, -0.9, 0.05, 0), box(0.2, 0.1, 1.5, 0.9, 0.05, 0));
  k.add(pt, box(1.35, 0.8, 0.85, -0.3, 0.72, 0), box(1.15, 0.2, 0.6, -0.3, 1.2, 0)).add(dk, box(0.16, 1.05, 1.0, -1.05, 0.78, 0)); for (let i = 0; i < 6; i++) k.add(st, box(0.03, 0.07, 0.9, -1.15, 0.4 + i * 0.15, 0));
  for (let i = 0; i < 5; i++) k.add(dk, box(0.12, 0.2, 0.06, -0.75 + i * 0.22, 1.02, 0.45)); k.add(st, new THREE.TorusGeometry(0.22, 0.05, 6, 18).translate(-0.55, 0.72, 0.47), cyl(0.07, 0.07, 0.95, -0.6, 1.72, 0.1), new THREE.CylinderGeometry(0.075, 0.075, 0.25, 8).rotateZ(-0.7).translate(-0.68, 2.22, 0.1));
  k.add(bl, new THREE.CylinderGeometry(0.44, 0.44, 0.42, 18).rotateX(Math.PI / 2).translate(0.75, 0.68, 0), new THREE.CylinderGeometry(0.17, 0.17, 0.8, 12).translate(0.95, 1.1, 0)).add(st, new THREE.CylinderGeometry(0.25, 0.25, 0.08, 14).translate(0.95, 1.45, 0), new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12).rotateX(Math.PI / 2).translate(0.75, 0.68, 0.25));
  return k.build();
}
function bollard(share) { const k = new Kit(), m = share('#7a5a48'); k.add(m, cyl(0.2, 0.26, 0.75, 0, 0.37, 0, 14), cyl(0.3, 0.22, 0.16, 0, 0.8, 0, 14)).add(share('#e8e2d0'), cyl(0.235, 0.24, 0.16, 0, 0.5, 0, 14)); return k.build(); }
/** The monitor (fixed fire nozzle) on a tripod with a red valve wheel. Barrel along +x, tip at local (0.85, 1.28). userData.wheel turns. */
export function monitor() {
  const g = new THREE.Group(), k = new Kit(), red = SD('#c42a22', { roughness: 0.45 }), br = SD('#c89a3a', { metalness: 0.6, roughness: 0.35 }), dk = SD('#2a2d35', { roughness: 0.6 });
  for (const a of [0.4, 2.5, 4.6]) k.add(dk, strut(V(0, 0.75, 0), V(Math.cos(a) * 0.55, 0.02, Math.sin(a) * 0.55), 0.035)); k.add(red, cyl(0.11, 0.13, 0.42, 0, 0.85, 0)).add(br, strut(V(-0.05, 1.02, 0), V(0.55, 1.2, 0), 0.085, 12), new THREE.CylinderGeometry(0.05, 0.085, 0.34, 12).rotateZ(-Math.PI / 2 + 0.29).translate(0.7, 1.245, 0)).add(red, new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12).rotateZ(-Math.PI / 2 + 0.29).translate(0.85, 1.29, 0));
  g.add(k.build()); const w = new THREE.Group(); w.position.set(-0.2, 1.0, 0.16); const wk = new Kit(); wk.add(red, new THREE.TorusGeometry(0.17, 0.024, 8, 22), box(0.32, 0.03, 0.03), box(0.03, 0.32, 0.03), new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8).rotateX(Math.PI / 2).translate(0, 0, -0.06)); w.add(wk.build()); g.add(w); g.userData.wheel = w; return g;
}
export function handHose() { const g = new THREE.Group(), k = new Kit(); k.add(SD('#c89a3a', { metalness: 0.6, roughness: 0.35 }), cyl(0.028, 0.045, 0.72, 0, 0.32, 0)).add(SD('#c42a22'), cyl(0.05, 0.05, 0.08, 0, 0.12, 0)); g.add(k.build()); return g; }
/** A herring on a long toasting fork: origin at the rear hand, along +y, the fish near y = 1.55. userData.flop(k) lets the fish hang limp. */
export function fork() {
  const g = new THREE.Group(), k = new Kit(), st = SD('#9aa2b0', { metalness: 0.7, roughness: 0.35 }); k.add(st, cyl(0.013, 0.016, 1.5, 0, 0.62, 0, 8), box(0.17, 0.018, 0.018, 0, 1.36, 0), cyl(0.008, 0.008, 0.26, -0.075, 1.48, 0, 5), cyl(0.008, 0.008, 0.26, 0.075, 1.48, 0, 5)).add(SD('#7a5230'), cyl(0.026, 0.026, 0.36, 0, -0.06, 0, 8)); g.add(k.build());
  const fish = new THREE.Group(); fish.position.set(0, 1.56, 0); const tex = paintedTexture('il-herring', 512, 256, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); const gr = ctx.createLinearGradient(0, 40, 0, 216); gr.addColorStop(0, '#2f5474'); gr.addColorStop(0.36, '#7ba4bf'); gr.addColorStop(0.6, '#dfe9ef'); gr.addColorStop(1, '#f7f9fa'); ctx.fillStyle = gr; ctx.strokeStyle = '#141820'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(28, 132); ctx.bezierCurveTo(90, 44, 270, 34, 390, 118); ctx.lineTo(486, 56); ctx.quadraticCurveTo(452, 128, 488, 204); ctx.lineTo(390, 146); ctx.bezierCurveTo(280, 224, 96, 218, 28, 132); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(196, 60); ctx.lineTo(258, 18); ctx.lineTo(276, 66); ctx.fillStyle = '#48708e'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,70,95,0.5)'; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(150 + i * 32, 112 + j * 24, 13, -1.2, 1.2); ctx.stroke(); } ctx.strokeStyle = '#141820'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(108, 132, 44, -1.0, 1.0); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(78, 112, 19, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.arc(80, 113, 8, 0, TAU); ctx.fill(); }, { repeat: false });
  const mat = SD('#ffffff', { map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.35, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22 }), a = M(new THREE.PlaneGeometry(0.4, 0.42), mat), b = new THREE.Group(), bm = M(new THREE.PlaneGeometry(0.4, 0.42).translate(0.2, 0, 0), mat); const cut = (geo, u0, u1) => { const q = geo.attributes.uv; for (let i = 0; i < q.count; i++) q.setX(i, lerp(u0, u1, q.getX(i))); }; cut(a.geometry, 0, 0.5); cut(bm.geometry, 0.5, 1); a.geometry.translate(-0.2, 0, 0); b.add(bm); fish.add(a, b); fish.position.z = 0.03; g.add(fish);
  g.userData.fish = fish; g.userData.flop = (k2) => { a.rotation.z = 0.75 * k2; b.rotation.z = -0.95 * k2; }; return g;
}
/** The pump meter: a dial board on two legs whose drum counts tons. set(n) writes the number. */
function meter(share) {
  const g = new THREE.Group(), k = new Kit(), dk = share('#2a2d35'), y = share('#d8a02a'); k.add(dk, box(0.09, 1.0, 0.09, -0.55, 0.5, 0), box(0.09, 1.0, 0.09, 0.55, 0.5, 0)).add(y, box(1.62, 0.86, 0.18, 0, 1.3, -0.02)).add(dk, box(1.5, 0.74, 0.03, 0, 1.3, 0.08)); g.add(k.build());
  const c = document.createElement('canvas'); c.width = 768; c.height = 384; const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const mat = SD('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.6, roughness: 0.5 }), pl = M(new THREE.PlaneGeometry(1.44, 0.72), mat, false, false); pl.position.set(0, 1.3, 0.102); g.add(pl); let last = null;
  g.userData.set = (n) => { const s = String(Math.round(n)).padStart(7, '0'); if (s === last) return; last = s; x.fillStyle = '#10131a'; x.fillRect(0, 0, 768, 384); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f2e9d2'; x.font = '900 52px Montserrat'; x.fillText('SEAWATER PUMPED', 384, 56); let px = 24; [...s].forEach((ch, i) => { x.fillStyle = '#f4f1e6'; x.fillRect(px, 104, 88, 168); x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(px, 104, 88, 26); x.fillRect(px, 246, 88, 26); x.fillStyle = '#14161c'; x.font = '900 116px Montserrat'; x.fillText(ch, px + 44, 194); px += 88 + 8; if (i === 0 || i === 3) { x.fillStyle = '#f2e9d2'; x.font = '900 92px Montserrat'; x.fillText(',', px + 5, 236); px += 20; } }); x.fillStyle = '#f2b03a'; x.font = '900 64px Montserrat'; x.fillText('TONS', 384, 330); tex.needsUpdate = true; };
  g.userData.set(0); return g;
}
/** Crate with an enamel bowl of seawater: a wax drop falls and grows a skin. wax(size, hard, bulge), drop(y|null). */
function waxCrate(share) {
  const g = new THREE.Group(), k = new Kit(), wd = share('#8a6440', 'wood'); k.add(wd, box(1.25, 0.09, 0.85, 0, 0.6, 0)); for (let i = 0; i < 4; i++) k.add(wd, box(1.18, 0.11, 0.05, 0, 0.09 + i * 0.14, 0.39), box(1.18, 0.11, 0.05, 0, 0.09 + i * 0.14, -0.39), box(0.05, 0.11, 0.78, -0.58, 0.09 + i * 0.14, 0), box(0.05, 0.11, 0.78, 0.58, 0.09 + i * 0.14, 0)); g.add(k.build());
  const pts = [[0, 0], [0.2, 0], [0.24, 0.03], [0.335, 0.17], [0.36, 0.175], [0.355, 0.19], [0.325, 0.185], [0.225, 0.045], [0, 0.03]].map(([a, b]) => new THREE.Vector2(a, b)), bowl = M(new THREE.LatheGeometry(pts, 36), SD('#eef0f4', { roughness: 0.3, side: THREE.DoubleSide })); const at = V(0.37, 0.645, 0.02); bowl.position.copy(at); g.add(bowl); const rim = M(new THREE.TorusGeometry(0.352, 0.013, 8, 40).rotateX(Math.PI / 2), SD('#2f5f9a', { roughness: 0.35 })); rim.position.set(at.x, at.y + 0.185, at.z); g.add(rim);
  const n = waterN().clone(); n.needsUpdate = true; n.repeat.set(1.4, 1.4); const wt = M(new THREE.CircleGeometry(0.31, 36).rotateX(-Math.PI / 2), SD('#2f7fa6', { roughness: 0.12, normalMap: n, normalScale: new THREE.Vector2(0.25, 0.25), emissive: '#0d3c56', emissiveIntensity: 0.8 }), false, true); wt.position.set(at.x, at.y + 0.142, at.z); g.add(wt);
  const wax = new THREE.Group(); wax.position.set(at.x, at.y + 0.142, at.z); g.add(wax); const wg = new THREE.SphereGeometry(1, 28, 18), wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) { const a = Math.atan2(wp.getZ(i), wp.getX(i)), r = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5); wp.setX(i, wp.getX(i) * r); wp.setZ(i, wp.getZ(i) * r); } wg.computeVertexNormals();
  const skin = SD('#f0a03a', { roughness: 0.35, emissive: '#e0701a', emissiveIntensity: 0.6 }), sk = M(wg, skin), bl = M(wg, skin); wax.add(sk, bl); const ring = M(new THREE.TorusGeometry(1, 0.05, 6, 40).rotateX(Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.6 })), false, false); wax.add(ring);
  const dr = M(new THREE.SphereGeometry(0.034, 12, 10).scale(1, 1.35, 1), SD('#ffb04a', { emissive: '#f08020', emissiveIntensity: 1.0, roughness: 0.3 })); g.add(dr); const H = new THREE.Color('#f0a03a'), C = new THREE.Color('#f6efdc'), HE = new THREE.Color('#e0701a'), CE = new THREE.Color('#4a4030');
  g.userData.wax = (size, hard, bulge, rp = 1) => { sk.scale.set(0.001 + 0.2 * size, 0.001 + 0.05 * size, 0.001 + 0.17 * size); bl.position.set(0.07 * bulge, 0.02 * bulge, 0.06); bl.scale.set(0.1 * bulge + 1e-3, 0.075 * bulge + 1e-3, 0.09 * bulge + 1e-3); skin.color.lerpColors(H, C, hard); skin.emissive.lerpColors(HE, CE, hard); ring.visible = rp > 0 && rp < 1; const rr = 0.08 + 0.2 * rp; ring.scale.set(rr, 0.3, rr); ring.material.opacity = 0.7 * (1 - rp); };
  g.userData.drop = (y) => { dr.visible = y !== null; if (y !== null) dr.position.set(at.x, at.y + 0.15 + y, at.z); }; g.userData.at = at; g.userData.wax(0, 0, 0, 1); g.userData.drop(null); return g;
}
export function candle() { const g = new THREE.Group(), k = new Kit(); k.add(SD('#f3ead2', { roughness: 0.5, emissive: '#7a5a2a', emissiveIntensity: 0.3 }), cyl(0.045, 0.05, 0.4, 0, 0.1, 0, 14)).add(SD('#222'), cyl(0.006, 0.006, 0.05, 0, 0.32, 0, 5)); g.add(k.build()); const f = fire({ size: 0.16, seed: 4, n: 4 }); f.position.y = 0.32; g.add(f); g.userData.fire = f; return g; }
export function notebook() { const g = new THREE.Group(); g.add(M(box(0.26, 0.34, 0.025), SD('#2f4a7a')), M(box(0.24, 0.32, 0.01, 0, 0, 0.016), SD('#f4efe0'))); g.userData.grips = [[-0.13, -0.05], [0.13, -0.05]]; return g; }
export function bundle(c = '#8a5a3a') { const g = new THREE.Group(), k = new Kit(); k.add(SD(c), box(0.52, 0.36, 0.17, 0, -0.24, 0)).add(SD('#3a2a20'), box(0.06, 0.37, 0.18, -0.15, -0.24, 0), box(0.06, 0.37, 0.18, 0.15, -0.24, 0), new THREE.TorusGeometry(0.075, 0.015, 6, 12).translate(0, -0.03, 0)); g.add(k.build()); return g; }

// ================================================================ the world
/** Build the whole harbour town. `T(t)` maps shot-local time to chapter time. */
export function heimaey(w, T, { hide = {} } = {}) {
  const s = w.scene, api = {}, steps = []; const cache = new Map();
  const share = (c, kind = '') => { const id = c + kind; if (!cache.has(id)) cache.set(id, kind === 'iron' ? mapped(ironTex(), [1.6, 1], { color: c, roughness: 0.7 }) : kind === 'wood' ? (() => { const t = woodTexture().clone(); t.needsUpdate = true; return SD(c, { map: t }); })() : SD(c)); return cache.get(id); };
  api.late = [];
  const step = (o) => { s.add(o); steps.push((t, ww) => o.userData.step(t, ww)); return o; }; api.step = step;
  // sky and light: blue dusk lit by the lava from the east; a calm cold dawn as the lava dies
  const sky = makeSky({ zenith: '#15285c', horizon: '#c9735a' }); s.add(sky); s.fog = new THREE.FogExp2('#5a4a62', 0.0085);
  const dl = addDaylight(s, { dir: [0.62, 0.6, 0.5], sun: 2.9, hemi: 2.7, color: '#ffb880' }), sun = dl.sun; w.sun = sun; w.grade = 'exterior'; dl.hemi.color.set('#8fa6e8'); dl.hemi.groundColor.set('#6a4438'); const fl = sun.userData.fill; fl.color.set('#8aa4ff'); fl.position.set(-60, 45, 75); fl.intensity = 1.15;
  const cl = Array.from({ length: 26 }, (_, i) => ({ pos: [(hash(i, 9) - 0.5) * 1000, 70 + hash(i, 10) * 130, -240 - hash(i, 11) * 420], size: 110 + hash(i, 12) * 190, v: i % 3, drift: 1.2 })).concat(Array.from({ length: 16 }, (_, i) => ({ pos: [250 + hash(i, 13) * 320, 70 + hash(i, 14) * 130, (hash(i, 15) - 0.5) * 700], size: 120 + hash(i, 16) * 170, v: i % 3, drift: 1.2 })), Array.from({ length: 12 }, (_, i) => ({ pos: [-420 + hash(i, 23) * 700, 80 + hash(i, 24) * 100, 300 + hash(i, 25) * 200], size: 120 + hash(i, 26) * 170, v: i % 3, drift: 1.2 })));
  const clouds = cloudSprites(cl, { warm: true, opacity: 0.8, tint: '#a888b0' }); s.add(clouds); clouds.children.forEach((m) => steps.push((t, ww) => m.userData.update(t, ww)));
  const mood = track([[44, 0], [62, 1]]), c3 = (a, b) => [new THREE.Color(a), new THREE.Color(b)], Z = c3('#15285c', '#4f86c8'), Hz = c3('#c9735a', '#f2d9c4'), Fg = c3('#5a4a62', '#a9b8cc'), Su = c3('#ffb880', '#fff0d8'), Hm = c3('#8fa6e8', '#b8cdf4'), Ct = c3('#a888b0', '#f6eef2');
  steps.push((t) => { const m = mood(t); sky.material.uniforms.zen.value.lerpColors(Z[0], Z[1], m); sky.material.uniforms.hor.value.lerpColors(Hz[0], Hz[1], m); s.fog.color.lerpColors(Fg[0], Fg[1], m); sun.color.lerpColors(Su[0], Su[1], m); dl.hemi.color.lerpColors(Hm[0], Hm[1], m); clouds.children.forEach((c) => c.material.color.lerpColors(Ct[0], Ct[1], m)); });
  // ground: ash-covered town, wet quay, the quay wall
  const ground = M(new THREE.PlaneGeometry(150, 130).rotateX(-Math.PI / 2).translate(-20, 0, 66), mapped(ashTex(), [22, 19], { roughness: 0.95 }), false, true); s.add(ground);
  const quay = M(new THREE.BoxGeometry(75, 2.4, 7).translate(-22, -1.2, -2.5), mapped(quayTex(), [10, 1], { roughness: 0.42, metalness: 0.05 }), false, true); { const p = quay.geometry.attributes.position, u = quay.geometry.attributes.uv, nn = quay.geometry.attributes.normal; for (let i = 0; i < p.count; i++) if (nn.getY(i) > 0.5) u.setXY(i, p.getX(i) / 60, p.getZ(i) / 6); quay.material.map.repeat.set(9, 1); } s.add(quay);
  const street = M(new THREE.PlaneGeometry(5.2, 60).rotateX(-Math.PI / 2).translate(-3.2, 0.004, 40), mapped(ashTex(), [1.2, 12], { color: '#8088a0', roughness: 0.6 }), false, true); s.add(street);
  const qk = new Kit(), tim = share('#5a4030', 'wood'); qk.add(tim, box(75, 0.28, 0.34, -22, 0.1, -5.95)); for (let i = 0; i < 24; i++) qk.add(share('#22252c'), new THREE.TorusGeometry(0.36, 0.13, 8, 16).translate(-55 + i * 2.7, -0.45, -6.12)); s.add(qk.build());
  // harbour water and the open sea
  const wn = waterN().clone(); wn.needsUpdate = true; wn.repeat.set(26, 26); const wm = new THREE.MeshStandardMaterial({ color: '#24506e', roughness: 0.2, metalness: 0.25, normalMap: wn, normalScale: new THREE.Vector2(0.55, 0.55), emissive: '#12304a', emissiveIntensity: 0.75 });
  const water = M(new THREE.PlaneGeometry(170, 60).rotateX(-Math.PI / 2).translate(-20, MAP.water, -34), wm, false, true); water.geometry.attributes.uv.needsUpdate = true; s.add(water); steps.push((t) => { wn.offset.set(t * 0.013, t * 0.022); });
  const sn = waterN().clone(); sn.needsUpdate = true; sn.repeat.set(30, 20); const sg = new THREE.PlaneGeometry(260, 170, 120, 90).rotateX(-Math.PI / 2).translate(10, MAP.water + 0.05, -121), sp0 = sg.attributes.position.array.slice(), sm2 = new THREE.MeshStandardMaterial({ color: '#2c5a78', roughness: 0.3, metalness: 0.2, normalMap: sn, normalScale: new THREE.Vector2(0.8, 0.8), emissive: '#17384f', emissiveIntensity: 0.8 }), sea = M(sg, sm2, false, true); sea.userData.terrain = true; s.add(sea);
  steps.push((t) => { sn.offset.set(t * 0.02, -t * 0.05); const p = sg.attributes.position, st = 0.5 + 1.0 * sm(56, 61, t); for (let i = 0; i < p.count; i++) { const x = sp0[i * 3], z = sp0[i * 3 + 2], k = sm(-35.5, -44, z); p.setY(i, sp0[i * 3 + 1] + k * st * (0.95 * Math.sin(z * 0.42 - t * -1.9 + 0.12 * x) + 0.45 * Math.sin(x * 0.33 + z * 0.2 + t * 1.3))); } p.needsUpdate = true; sg.computeVertexNormals(); });
  // pumice rafts, net floats and gulls on the harbour water, and the lava's glow lying on it
  { const n = 260, pm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), SD('#6a6872', { flatShading: true }), n), fm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), SD('#f06a24', { roughness: 0.4 }), 40), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); pm.frustumCulled = fm.frustumCulled = false; s.add(pm, fm);
    steps.push((t) => { for (let i = 0; i < n; i++) { const c = i % 7, cx = -14 + 2.6 * c + 3 * hash(c, 51), cz = -13.5 - 1.6 * c - 3 * hash(c, 52), a = hash(i, 53) * TAU, rr = 2.6 * Math.sqrt(hash(i, 54)), sc = 0.06 + 0.26 * hash(i, 55) ** 3; e.set(i, i * 2 + 0.1 * Math.sin(t + i), i); q.setFromEuler(e); mx.compose(V(cx + Math.cos(a) * rr * 1.5, MAP.water + 0.03 * Math.sin(t * 1.4 + i), cz + Math.sin(a) * rr * 0.6), q, V(sc, sc * 0.5, sc)); pm.setMatrixAt(i, mx); } pm.instanceMatrix.needsUpdate = true; for (let i = 0; i < 40; i++) { mx.makeTranslation(-13 + i * 0.42, MAP.water + 0.05 + 0.05 * Math.sin(t * 1.6 + i * 0.5), -17.5 - 2.4 * Math.sin(i * 0.11) - 0.04 * i); fm.setMatrixAt(i, mx); } fm.instanceMatrix.needsUpdate = true; });
    const gr = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#ff6a1e', transparent: true, opacity: 0.5 }), true), g1 = new THREE.Mesh(new THREE.PlaneGeometry(30, 11).rotateX(-Math.PI / 2), gr), g2 = new THREE.Mesh(new THREE.PlaneGeometry(10, 30).rotateX(-Math.PI / 2), gr); g1.renderOrder = g2.renderOrder = 1; s.add(g1, g2); steps.push((t) => { g1.position.set(armX(t) + 9, MAP.water + 0.04, MAP.armZ + 7); g2.position.set(frontX(t) - 1.5, MAP.water + 0.05, -17); gr.opacity = (0.5 + 0.05 * Math.sin(t * 3)) * (1 - sm(46, 52, t)); });
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, 0, 0, -0.16, 0.62, 0.05, -0.04], 3)); wg.computeVertexNormals(); const gm = SD('#f6f8fc', { side: THREE.DoubleSide, emissive: '#8a94a8', emissiveIntensity: 0.6 }), gulls = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), l = new THREE.Mesh(wg, gm), r2 = new THREE.Mesh(wg, gm), b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6).scale(0.8, 0.8, 2.6), gm); r2.scale.x = -1; g.add(l, r2, b); s.add(g); return { g, l, r2, i }; });
    steps.push((t) => { for (const { g, l, r2, i } of gulls) { const a = t * (0.32 + 0.1 * hash(i, 56)) + i * 1.7, R2 = 4 + 5 * hash(i, 57); g.position.set(-16 + Math.cos(a) * R2, 6 + 3 * hash(i, 58) + 0.4 * Math.sin(t + i), -31 + Math.sin(a) * R2 * 0.7); g.rotation.y = -a + Math.PI; const f = 0.5 * Math.sin(t * (6 + i * 0.4) + i); l.rotation.z = f; r2.rotation.z = -f; } }); }
  // the headland across the mouth, and hills behind the town
  const hill = (cx, cz, rx, rz, h, seed) => { const g = new THREE.PlaneGeometry(2 * rx, 2 * rz, 44, 44).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / rx, z = p.getZ(i) / rz, r = Math.hypot(x, z), k = sm(1, 0.42, r); p.setY(i, -2 + (h + 2) * k * (0.62 + 0.55 * ridged(x * 2.6 + seed, z * 2.6, 580 + seed, 4))); } g.computeVertexNormals(); const m = M(g, mapped(cliffTex(), [5, 5], { flatShading: true }), false, true); m.position.set(cx, 0, cz); m.userData.terrain = true; s.add(m); return m; };
  hill(-38, -44, 26, 24, 25, 1); hill(-75, 40, 38, 52, 30, 2); hill(-30, 118, 60, 40, 34, 3); hill(60, -150, 70, 30, 30, 4);
  // town
  const cols = [['#d8d2c4', '#a8322a'], ['#b8433a', '#3a4458'], ['#d9b24a', '#8a2f2a'], ['#5f86a8', '#7a2f2c'], ['#e4e2dc', '#2f5a86'], ['#6a9a78', '#4a4e5c'], ['#c8705a', '#34506e']];
  const lots = [[4.6, 19.2, 0], [5.0, 26.6, 0.06], [-9.4, 9.5, 1.5], [-9.6, 16.4, 1.62], [-9.2, 23.4, 1.55], [-9.7, 30.6, 1.5], [-9.4, 38, 1.6], [3.4, 40, 1.5], [-17.5, 8.4, 0.1], [-18.5, 15.6, 0.0], [-17.8, 24.0, 0.1], [-18.4, 33, 0], [-26.6, 9.6, 0.1], [-27.5, 18.4, 0], [-26.4, 27.5, 0.1], [-35.5, 12, 0], [-36, 23, 0]];
  api.houses = lots.map(([x, z, ry], i) => { const c = cols[i % cols.length], h = house(c[0], c[1], { w: 4.6 + hash(i, 3) * 1.0, seed: i }, share); h.position.set(x, 0, z); h.rotation.y = ry; s.add(h); h.userData.home = [x, z, ry]; return h; });
  const lk = new Kit(), lamps = []; for (const z of [8, 17, 26, 35]) { lk.add(share('#3a3f4c'), cyl(0.05, 0.07, 4.2, -6.2, 2.1, z, 8), box(0.8, 0.06, 0.06, -5.85, 4.2, z)); lamps.push(new THREE.SphereGeometry(0.15, 10, 8).translate(-5.5, 4.1, z)); } s.add(lk.build()); const lampM = SD('#fff', { emissive: '#ffc978', emissiveIntensity: 3 }); s.add(M(merge(lamps), lampM, false, false));
  /** lights(fn(i, T)) -> 0..1 per house. */
  api.lights = (fn) => steps.push((t) => { api.houses.forEach((h, i) => { h.userData.win.emissiveIntensity = 1.7 * fn(i, t); }); lampM.emissiveIntensity = 3 * fn(99, t); });
  // quay furniture
  const pk = new Kit(); const crate = (x, z, y = 0, c = '#9a6f45', ry = 0) => { const m = share(c, 'wood'); for (const g of [box(0.8, 0.06, 0.55, 0, 0.03, 0), box(0.8, 0.3, 0.05, 0, 0.18, 0.26), box(0.8, 0.3, 0.05, 0, 0.18, -0.26), box(0.05, 0.3, 0.55, 0.39, 0.18, 0), box(0.05, 0.3, 0.55, -0.39, 0.18, 0)]) pk.add(m, g.rotateY(ry).translate(x, y, z)); const f = share('#b4c6d2'); for (let i = 0; i < 5; i++) pk.add(f, new THREE.SphereGeometry(0.1, 8, 6).scale(2.2, 0.6, 0.7).rotateY(0.4 * (hash(i, x) - 0.5) + ry).translate(x - 0.12 + 0.12 * (i % 3), y + 0.27, z - 0.18 + i * 0.09)); };
  for (const [x, z, n, ry] of [[-1.8, -5.0, 2, 0], [1.65, -5.2, 1, 0.1], [-17.2, -4.6, 3, 0], [-18.2, -4.4, 2, 0.1], [-7.8, -5.2, 1, 0]]) for (let i = 0; i < n; i++) crate(x, z, i * 0.34, i % 2 ? '#7a8fa0' : '#9a6f45', ry);
  for (const [x, z] of [[-2.9, -4.9], [-16.1, -4.9], [-13.6, -5.2]]) pk.add(share('#2f5f86'), cyl(0.3, 0.3, 0.85, x, 0.43, z, 16)).add(share('#8b93a2'), new THREE.TorusGeometry(0.305, 0.018, 6, 20).rotateX(Math.PI / 2).translate(x, 0.6, z), new THREE.TorusGeometry(0.305, 0.018, 6, 20).rotateX(Math.PI / 2).translate(x, 0.28, z));
  s.add(pk.build()); for (const x of [-4.2, -10.8, -19]) { const b = bollard(share); b.position.set(x, 0, -5.5); s.add(b); } api.post = bollard(share); api.post.position.set(MAP.post[0], 0, MAP.post[1]); s.add(api.post);
  if (!hide.stall) { const k = new Kit(), g = new THREE.Group(); k.add(share('#7a5636', 'wood'), box(2.1, 0.08, 0.8, 0, 0.88, 0), box(0.09, 2.5, 0.09, -1, 1.25, -0.35), box(0.09, 2.5, 0.09, 1, 1.25, -0.35), box(2.0, 0.8, 0.05, 0, 0.45, 0.36)); for (let i = 0; i < 8; i++) k.add(share(i % 2 ? '#e8e4da' : '#2f6a9a'), new THREE.BoxGeometry(0.27, 0.05, 1.25).rotateX(0.32).translate(-0.945 + i * 0.27, 2.45, 0.1)); for (let i = 0; i < 6; i++) k.add(share('#b4c6d2'), new THREE.SphereGeometry(0.13, 8, 6).scale(0.8, 0.5, 2).translate(-0.75 + i * 0.3, 0.97, 0.05)); g.add(k.build()); const sg2 = M(new THREE.PlaneGeometry(1.5, 0.42), SD('#fff', { map: paintedTexture('il-sign', 512, 144, (c, W, H) => { c.fillStyle = '#1f3f66'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f2ead2'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = '#f2ead2'; c.font = '900 84px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FRESH FISH', W / 2, H / 2 + 5, W - 60); }, { repeat: false }), emissive: '#222' })); sg2.position.set(0, 0.5, 0.4); g.add(sg2); g.position.set(MAP.stall[0], 0, MAP.stall[1]); s.add(g); api.stall = g; }
  // pumps, their pipe and the ramp of ash
  api.pumps = MAP.pumps.map(([x, z], i) => { const p = pump(share, ['#d8a02a', '#b8372c', '#d8a02a', '#3f7a56'][i]); p.position.set(x, 0, z); s.add(p); api.late.push(p); return p; });
  const R = MAP.ramp, rs = new THREE.Shape(); rs.moveTo(R.x0 - 1.0, -0.05); rs.lineTo(R.x1 + 1.2, R.top); rs.lineTo(R.x1 + 1.2, -0.05); rs.closePath(); const ramp = M(new THREE.ExtrudeGeometry(rs, { depth: 3.6, bevelEnabled: false }).translate(0, 0, R.z - 1.8), mapped(ashTex(), [0.22, 0.22], { roughness: 1, emissive: '#4a4a5e', emissiveIntensity: 0.55 })); ramp.userData.terrain = true; s.add(ramp); api.late.push(ramp); { const rl = []; for (let i = 0; i < 230; i++) { const x = lerp(R.x0 - 0.6, R.x1 + 1.0, Math.sqrt(hash(i, 81))), top = clamp01((x - (R.x0 - 1)) / (R.x1 + 1.2 - (R.x0 - 1))) * R.top, u = hash(i, 82), sz = 0.3 + 0.75 * hash(i, 83) ** 2; rl.push([x, Math.max(0.05, top * u - 0.2 - sz * 0.3), R.z - 1.8 - 0.35 * (1 - u) * hash(i, 84), sz]); } const rm = rubble(rl, mapped(ashTex(), [1, 1], { roughness: 1, emissive: '#4a4a5e', emissiveIntensity: 0.25, flatShading: true }), 21); s.add(rm); api.late.push(rm); } api.rampY = (x) => clamp01((x - (R.x0 - 1)) / (R.x1 + 1.2 - (R.x0 - 1))) * R.top;
  const pipeM = SD('#7d8896', { roughness: 0.45, metalness: 0.2 }), pipe = (pts, r = 0.13) => { const m = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'catmullrom', 0.2), pts.length * 10, r, 10), pipeM); m.userData.terrain = true; s.add(m); return m; }; api.pipe = pipe;
  api.late.push(pipe([[-15, 1.45, -2.6], [-14, 0.2, -1.7], [-9, 0.16, -1.6], [-5.6, 0.16, -1.3], [-4.4, 0.16, 0.5], [-3.9, 0.16, 6], [-3.2, 0.16, 8.6], [-1.4, 0.2, R.z + 0.95]]));
  api.meter = meter(share); api.meter.position.set(MAP.meter[0], 0, MAP.meter[1]); api.meter.rotation.y = 0.12; s.add(api.meter); api.late.push(api.meter);
  api.monitor = monitor(); api.monitor.position.set(MAP.monitor[0], 0, MAP.monitor[1]); s.add(api.monitor); const hoseM = SD('#b9a987', { roughness: 0.9 }); api.hose = (pts, r = 0.055) => { const m = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 60, r, 8), hoseM); m.userData.terrain = true; s.add(m); return m; }; api.hose([[-0.75, 0.8, 3.95], [-0.95, 0.35, 3.6], [-1.5, 0.06, 2.6], [-2.8, 0.06, 2.9], [-3.4, 0.06, 1.4], [-2.4, 0.06, 0.2], [-2.2, 0.06, -2.4], [-2.35, 0.08, -4.6], [-2.4, 0.44, -5.95], [-2.42, -0.9, -6.4]]);
  api.waxCrate = null; api.addCrate = () => { const c = waxCrate(share); c.position.set(MAP.crate[0], 0, MAP.crate[1]); s.add(c); api.waxCrate = c; return c; };
  // boats
  api.boats = [['#2f5f9a', -9.2, -8.2, 0.02, 9], ['#b8372c', -17.5, -8.4, Math.PI, 10], ['#3a7a56', 0.6, -12.8, 0.3, 8.4], ['#d8a02a', -13.5, -14.6, -0.3, 8.4], ['#40506e', -24.5, -12, 0.2, 10]].map(([c, x, z, ry, L], i) => { const b = trawler(c, { L }); b.position.set(x, MAP.water, z); b.rotation.y = ry; s.add(b); steps.push((t) => b.userData.bob(t, MAP.water, i * 1.7)); return b; });
  if (!hide.moor) { const rk = new Kit(); rk.add(share('#c8b48a'), strut(V(-4.2, 0.6, -5.5), V(-5.0, 0.35, -7.6), 0.03), strut(V(-10.8, 0.6, -5.5), V(-13.2, 0.3, -7.6), 0.03), strut(V(-19, 0.6, -5.5), V(-20.6, 0.4, -7.7), 0.03)); s.add(rk.build(false)); }
  // lava, volcano, standing steam along the water's edge
  api.L = lavaMaterial(); api.lava = buildLava(s, api.L); const F = fountain(s); steps.push((t, ww) => { api.lava.pose(t); F.update(t, ww, 1 + 0.35 * Math.exp(-(((t - 3.1) / 0.7) ** 2)) - 0.55 * sm(48, 60, t)); });
  step(steam({ at: (t, i) => [armX(t) + 1 + hash(i, 31) * 22, -0.6, MAP.armZ + 5.4], n: 40, rise: 5, spread: 1.6, size: 2.0, life: 4, color: '#d8b8b4', opacity: 0.2, on: (t) => 1 - 0.8 * sm(50, 60, t) }));
  step(steam({ at: (t, i) => [frontX(t) - 0.4 + hash(i, 33), -0.6, -7.5 - hash(i, 32) * 16], n: 36, rise: 4.5, spread: 1.5, size: 1.8, life: 3.6, color: '#d8b8b4', opacity: 0.2, on: (t) => 1 - 0.8 * sm(50, 60, t) }));
  // sparks drifting off the front
  const ns = 150, spk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, 0.2), fog: false }), 1), ns), smx = new THREE.Matrix4(), sq = new THREE.Quaternion(); spk.frustumCulled = false; s.add(spk); steps.push((t) => { const k = 1 - sm(44, 49, t); for (let i = 0; i < ns; i++) { const L = 2.5 + 2 * hash(i, 41), u = (hash(i, 42) + t / L) % 1, z = -22 + 60 * hash(i, 43), sc = 0.022 * (0.5 + hash(i, 44)) * (1 - u) * k * (0.6 + 0.4 * Math.sin(t * 20 + i)); smx.compose(V(frontX(t) + 0.6 - 3.5 * u + 0.4 * Math.sin(t * 2 + i), 2.2 + 3.2 * hash(i, 45) + 3.4 * u, z + 0.5 * Math.sin(t * 1.7 + i * 2)), sq, V(sc, sc, sc)); spk.setMatrixAt(i, smx); } spk.instanceMatrix.needsUpdate = true; });
  /** cool(i, fn(T) -> [x, y, z, r]) keeps region i of the lava dark. */
  api.cool = (i, fn) => steps.push((t) => api.L.u.lCool.value[i].set(...fn(t)));
  api.glob = (fn) => steps.push((t) => { api.L.u.lGlob.value = fn(t); });
  api.crack = (fn) => steps.push((t) => { api.L.u.lCrack.value = fn(t); });
  w.onUpdate((t, ww) => { const c = T(t); for (const f of steps) f(c, ww); });
  api.steps = steps; steps.push((t) => { for (const o of api.late) o.visible = t > 26; });
  return api;
}
/** Fit the key light's shadow round a shot. */
export const lightAt = (w, [x, z], r = 12, y = 0) => fitSun(w.sun, [x, z], r, y);
