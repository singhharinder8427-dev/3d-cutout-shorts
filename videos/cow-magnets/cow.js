// A dairy cow sculpted from real anatomy: one smooth skin over muscles and bones, a jaw that opens on a real mouth, ears, lids, tongue, fur.
// cow({ look }) -> Group facing +z, hooves on y = 0. userData.set({...}) poses it, userData.mouth(out) = the point between its lips.
import * as THREE from 'three';
import { fbm, paintedTexture } from 'cutout';
import { clamp01, hash, lerp, M, noRay, rgb, SD, sm, V } from './base.js';
import { cap, ell, smax, smin, surfaceNets } from './sculpt.js';

export const HS = 1.16, HB = [0, 1.5, 1.08];                              // head size, head joint (the head is sculpted level, looking along +z)
const HINGE = [0, -0.045, 0.1], OPEN = 0.27;                             // jaw joint (head space) and how far it is open in the sculpt (radians)
// ================================================================ the head (head space: metres before HS, +z = nose)
const mir = (f) => (x, y, z) => f(Math.abs(x), y, z);
const jawR = (y, z) => { const a = -OPEN * sm(-0.02, 0.07, z - HINGE[2] + 0.04), c = Math.cos(-a), s = Math.sin(-a), dy = y - HINGE[1], dz = z - HINGE[2]; return [HINGE[1] + dy * c + dz * s, HINGE[2] - dy * s + dz * c]; };
const mouthCut = (x, y, z) => { const dz = z - HINGE[2], a = Math.atan2(y - HINGE[1], Math.max(1e-4, dz)), r = Math.hypot(y - HINGE[1], dz), wedge = Math.max((a - 0.0) * r, (-OPEN - a) * r), half = lerp(0.047, 0.2, sm(0.29, 0.325, z)); return smax(smax(wedge, x - half, 0.012), 0.05 - dz, 0.02); };
const throat = (x, y, z) => cap(x, y, z, [0, -0.062, -0.12], [0, -0.066, 0.19], 0.046, 0.034);
const headF = mir((x, y, z) => {
  let d = ell(x, y, z, [0, 0.015, 0.05], [0.112, 0.105, 0.14]);                                            // skull
  d = smin(d, ell(x, y, z, [0, 0.085, 0.0], [0.06, 0.05, 0.065]), 0.06);                                   // poll
  d = smin(d, cap(x, y, z, [0, 0.036, 0.1], [0, 0.008, 0.36], 0.088, 0.066), 0.07);                        // forehead and nose bridge
  d = smin(d, ell(x, y, z, [0.046, -0.052, 0.1], [0.055, 0.085, 0.11]), 0.05);                             // jaw muscle
  d = smin(d, cap(x, y, z, [0.05, -0.02, 0.16], [0.045, -0.018, 0.34], 0.052, 0.05), 0.05);               // cheek
  d = smin(d, ell(x, y, z, [0, -0.004, 0.43], [0.094, 0.066, 0.078]), 0.05);                               // broad muzzle
  d = smin(d, ell(x, y, z, [0.05, 0.004, 0.462], [0.045, 0.05, 0.05]), 0.03);                              // nostril wings
  d = smin(d, cap(x, y, z, [0.07, 0.062, 0.115], [0.074, 0.05, 0.19], 0.03, 0.022), 0.045);               // brow
  d = smin(d, cap(x, y, z, [0.085, 0.0, 0.17], [0.066, -0.008, 0.29], 0.016, 0.012), 0.04);               // cheek bone
  const [jy, jz] = jawR(y, z); let j = cap(x, jy, jz, [0.045, -0.115, 0.1], [0.018, -0.098, 0.38], 0.036, 0.036);  // lower jaw, sculpted open
  j = smin(j, ell(x, jy, jz, [0, -0.084, 0.415], [0.07, 0.034, 0.058]), 0.04); j = smin(j, ell(x, jy, jz, [0, -0.1, 0.22], [0.06, 0.035, 0.16]), 0.05);
  d = smin(d, j, 0.028); d = smin(d, ell(x, y, z, [0, -0.1, 0.02], [0.07, 0.08, 0.11]), 0.06);            // throat latch
  d = smax(d, -ell(x, y, z, [0.106, 0.03, 0.163], [0.03, 0.026, 0.034]), 0.02);                            // eye socket
  d = smax(d, -ell(x, y, z - 0.1 * (y - 0.012), [0.053, 0.014, 0.508], [0.017, 0.022, 0.026]), 0.012); d = smax(d, -cap(x, y, z, [0.066, 0.004, 0.503], [0.079, 0.012, 0.49], 0.012, 0.008), 0.014);   // nostrils
  d = smax(d, -mouthCut(x, y, z), 0.014); return smax(d, -throat(x, y, z), 0.02);
});
// ================================================================ the body (world space of the cow)
export const LEG = {
  f: { hip: [0.17, 1.0, 0.5], el: [0.185, 0.8, 0.4], kn: [0.165, 0.43, 0.46], fe: [0.165, 0.13, 0.45], ho: [0.165, 0.035, 0.49] },
  h: { hip: [0.16, 1.08, -0.72], el: [0.19, 0.78, -0.56], kn: [0.165, 0.5, -0.87], fe: [0.165, 0.13, -0.81], ho: [0.165, 0.035, -0.77] },
};
const bodyF = mir((x, y, z) => {
  let d = ell(x, y, z, [0, 1.0, 0.28], [0.27, 0.36, 0.46]);                                                // ribcage
  d = smin(d, ell(x, y, z, [0.02, 0.93, -0.2], [0.34, 0.4, 0.58]), 0.12);                                  // belly
  d = smin(d, ell(x, y, z, [0, 1.12, -0.66], [0.24, 0.25, 0.36]), 0.1);                                    // rump
  d = smin(d, cap(x, y, z, [0, 1.345, 0.42], [0, 1.315, -0.72], 0.055, 0.05), 0.09);                       // spine
  d = smin(d, ell(x, y, z, [0.185, 1.27, -0.52], [0.055, 0.05, 0.09]), 0.09);                              // hooks (hip bones)
  d = smin(d, ell(x, y, z, [0.09, 1.2, -0.98], [0.05, 0.06, 0.06]), 0.08);                                 // pins
  d = smin(d, ell(x, y, z, [0.17, 1.04, 0.47], [0.095, 0.27, 0.17]), 0.09);                                // shoulder blade
  d = smin(d, ell(x, y, z, [0, 0.74, 0.6], [0.12, 0.17, 0.19]), 0.12);                                     // brisket
  { const u = clamp01((z - 0.45) / 0.65); d = smin(d, cap(x * (1.3 - 0.12 * u), y, z, [0, 1.13, 0.5], [0, 1.475, 1.06], 0.235, 0.118), 0.1); }      // neck, deeper than wide
  d = smin(d, cap(x * 1.8, y, z, [0, 0.8, 0.72], [0, 1.24, 0.98], 0.055, 0.04), 0.1);                      // dewlap
  const f = LEG.f, h = LEG.h; let l = cap(x, y, z, f.hip, f.el, 0.11, 0.088); l = smin(l, cap(x, y, z, f.el, f.kn, 0.082, 0.048), 0.05); l = smin(l, ell(x, y, z, f.kn, [0.052, 0.06, 0.054]), 0.03); l = smin(l, cap(x, y, z, f.kn, f.fe, 0.04, 0.034), 0.03); l = smin(l, ell(x, y, z, f.fe, [0.043, 0.042, 0.046]), 0.03); l = smin(l, cap(x, y, z, f.fe, f.ho, 0.036, 0.05), 0.03);
  d = smin(d, l, 0.06);
  let q = ell(x, y, z, [0.15, 0.98, -0.72], [0.12, 0.3, 0.23]); q = smin(q, cap(x, y, z, h.el, h.kn, 0.115, 0.055), 0.08); q = smin(q, cap(x, y, z, [0.165, 0.78, -0.86], [0.165, 0.55, -0.9], 0.05, 0.034), 0.07); q = smin(q, ell(x, y, z, h.kn, [0.046, 0.075, 0.062]), 0.03); q = smin(q, cap(x, y, z, h.kn, h.fe, 0.044, 0.036), 0.03); q = smin(q, ell(x, y, z, h.fe, [0.044, 0.044, 0.048]), 0.03); q = smin(q, cap(x, y, z, h.fe, h.ho, 0.037, 0.052), 0.03);
  d = smin(d, q, 0.06);
  d = smin(d, ell(x, y, z, [0.055, 0.64, -0.55], [0.12, 0.14, 0.18]), 0.05); d = smin(d, cap(x, y, z, [0.075, 0.55, -0.47], [0.08, 0.46, -0.465], 0.024, 0.017), 0.03); d = smin(d, cap(x, y, z, [0.07, 0.55, -0.62], [0.075, 0.46, -0.625], 0.024, 0.017), 0.03);   // udder and teats
  const hoof = Math.abs(z - (z > 0 ? 0.5 : -0.76)); d = smax(d, -(Math.max(Math.abs(x - 0.165) - 0.006, y - 0.075, 0.02 - (z - (z > 0 ? 0.47 : -0.79)))), 0.006); void hoof;                                       // cloven hooves
  const hy = (y - HB[1]) / HS, hz = (z - HB[2]) / HS, hx = x / HS; if (z > 0.88) d = smin(d, headF(hx, hy, hz) * HS, 0.05); return smax(d, -y, 0.01);
});

// ================================================================ bones and weights
const B = { body: 0, neck1: 1, neck2: 2, head: 3, jaw: 4, earL: 5, earR: 6 }, LB = (k, s, j) => 7 + (k === 'f' ? 0 : 6) + (s > 0 ? 3 : 0) + j;
const N0 = [0, 1.14, 0.52], N1 = [0, 1.32, 0.8];
const segD = (p, a, b) => cap(p[0], p[1], p[2], a, b, 0, 0);
function weights(x, y, z) {
  const W = {}, add = (b, w) => { if (w > 0.002) W[b] = (W[b] || 0) + w; };
  if (z > 0.86 && y > 0.98) {                                              // neck top and head
    const hx = x / HS, hy = (y - HB[1]) / HS, hz = (z - HB[2]) / HS, t = clamp01(((y - N0[1]) * 0.36 + (z - N0[2]) * 0.56) / (0.36 ** 2 + 0.56 ** 2)); void hx;
    const hd = sm(-0.13, 0.03, hz + 0.35 * Math.max(0, hy)), ang = Math.atan2(hy - HINGE[1], Math.max(1e-3, hz - HINGE[2])), low = 1 - sm(-OPEN * 0.95, -0.02, ang), lip = hz > 0.31 ? (ang < -OPEN * 0.5 ? 1 : 0) : low, jw = hy < HINGE[1] + 0.03 ? lip * sm(0.0, 0.1, hz - HINGE[2] + 0.055) : 0;
    add(B.jaw, hd * jw); add(B.head, hd * (1 - jw)); const n = 1 - hd, a = sm(0.42, 0.72, t); add(B.neck2, n * a); add(B.neck1, n * (1 - a)); return W;
  }
  const s = x >= 0 ? 1 : -1, p = [Math.abs(x), y, z], t = ((y - N0[1]) * 0.36 + (z - N0[2]) * 0.56) / (0.36 ** 2 + 0.56 ** 2), nk = sm(0.0, 0.42, t) * sm(0.36, 0.56, z + 0.3 * (y - 1));
  let leg = 0; for (const k of ['f', 'h']) { const L = LEG[k], dd = Math.min(segD(p, L.hip, L.el), segD(p, L.el, L.kn), segD(p, L.kn, L.fe), segD(p, L.fe, L.ho)), w = (k === 'f' ? 1 - sm(0.62, 1.0, y) : 1 - sm(0.68, 1.02, y)) * (1 - sm(0.115, 0.2, dd)); if (w <= 0.002) continue; const lo = 1 - sm(L.kn[1] - 0.05, L.kn[1] + 0.05, y), ft = 1 - sm(L.fe[1] - 0.03, L.fe[1] + 0.03, y); add(LB(k, s, 0), w * (1 - lo)); add(LB(k, s, 1), w * lo * (1 - ft)); add(LB(k, s, 2), w * ft); leg += w; }
  leg = Math.min(1, leg); const a = sm(0.42, 0.72, t); add(B.neck1, (1 - leg) * nk * (1 - a)); add(B.neck2, (1 - leg) * nk * a); add(B.body, (1 - leg) * (1 - nk)); return W;
}

// ================================================================ colours
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], C = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const PINK = C('#d98a86'), GUM = C('#c25a60'), DEEP = C('#3a0c14'), HOOF = C('#4a3c34'), UDD = C('#eeb3a4');
export const LOOKS = {
  caramel: { coat: C('#a8673a'), dark: C('#6e3c20'), pale: C('#dfb68c'), white: C('#f8f1e4'), nose: C('#5a3a34'), blaze: true, patch: 0 },
  holstein: { coat: C('#f7f4ee'), dark: C('#17151a'), pale: C('#ffffff'), white: C('#f7f4ee'), nose: C('#e59a94'), blaze: true, patch: 1, seed: 40 },
  red: { coat: C('#8a3a1c'), dark: C('#5a2412'), pale: C('#b8683c'), white: C('#f4ead8'), nose: C('#8a5a50'), patch: 0 }, cream: { coat: C('#e8d6b4'), dark: C('#b89a6a'), pale: C('#fff4de'), white: C('#fffaf0'), nose: C('#a87a70'), patch: 0 },
  holstein2: { coat: C('#f4f1ea'), dark: C('#1c1a1e'), pale: C('#ffffff'), white: C('#f7f4ee'), nose: C('#4a3a3a'), blaze: true, patch: 1, seed: 90 },
};
/** [r, g, b, fur length 0..1] of the skin at a sculpt-space point. */
function skin(L, x, y, z) {
  const ax = Math.abs(x), n = fbm(x * 6 + 20, y * 6 + z * 5 + 20, 21, 3), hx = ax / HS, hy = (y - HB[1]) / HS, hz = (z - HB[2]) / HS; let c, fur = 1;
  if (L.patch) { const q = fbm(x * 1.7 + 30 + L.seed * 0.13 + (x > 0 ? 7 : 0), y * 1.9 + z * 2.1 + 40 + L.seed, 31, 3) + (z > 0.95 ? 0.1 : 0); c = q > 0.5 ? L.dark : L.coat; if (y < 0.5) c = L.coat; }
  else { c = mixc(L.coat, L.dark, 0.55 * sm(0.45, 0.75, n) + 0.4 * sm(1.24, 1.38, y) * (z < 0.6 ? 1 : 0.4)); c = mixc(c, L.pale, 0.8 * (1 - sm(0.55, 0.85, y)) * (z > -0.6 && z < 0.55 ? 1 : 0.35)); if (y < 0.45) c = mixc(c, L.dark, 0.5 * sm(0.45, 0.2, y)); }
  if (z > 0.95 && y > 1.05) {                                              // the face
    if (L.blaze) { const w = 0.03 + 0.028 * sm(0.1, 0.02, hz) + 0.05 * sm(0.3, 0.42, hz) + 0.006 * Math.sin(hz * 40); if (hy > -0.02) c = mixc(c, L.white, 1 - sm(w - 0.006, w + 0.006, hx)); }
    if (!L.patch) c = mixc(c, L.pale, 0.75 * sm(0.36, 0.4, hz + 0.02 * n) * (1 - sm(0.455, 0.47, hz)));
    const wet = Math.max(sm(0.432, 0.452, hz + 0.4 * Math.max(0, hy - 0.02) + 0.05 * hx) * sm(-0.075, -0.045, hy), 0); c = mixc(c, L.nose, wet); fur *= 1 - wet;
    const dn = ell(hx, hy, hz, [0.053, 0.014, 0.508], [0.017, 0.022, 0.026]); if (dn < 0.007) fur = 0;                 // (its dark inside is painted per pixel in coat(): per vertex it looked saw-toothed)
    const cut = mouthCut(hx, hy, hz), th = throat(hx, hy, hz), de = ell(hx, hy, hz, [0.106, 0.03, 0.163], [0.03, 0.026, 0.034]);
    if (de < 0.014) { c = mixc(c, C('#20120e'), 1 - sm(0.004, 0.014, de)); fur *= sm(0.004, 0.02, de); }
    if (cut < 0.016) { const k = 1 - sm(0.004, 0.016, cut); c = mixc(c, L.patch ? C('#c98a86') : C('#6a4038'), 0.9 * k); fur *= 1 - k; }      // lips
    if (cut < 0.0035 && hz < 0.462) { const ridge = 0.5 + 0.5 * Math.sin(hz * 230); c = mixc(PINK, GUM, 0.35 + 0.35 * ridge * (hy > -0.075 - 0.27 * (hz - 0.1) * 0.5 ? 1 : 0.2)); c = mixc(c, DEEP, 0.85 * (1 - sm(0.13, 0.25, hz))); fur = -1; }
    if (th < 0.006) { c = mixc(DEEP, GUM, 0.35 * sm(0.1, 0.2, hz)); fur = -1; }
  } else {
    const u = ell(ax, y, z, [0.055, 0.64, -0.55], [0.12, 0.14, 0.18]); if (y < 0.72 && z < -0.3 && z > -0.8) { const k = 1 - sm(0.0, 0.035, Math.min(u, ax < 0.12 && y < 0.6 ? 0 : 9)); c = mixc(c, UDD, k); fur *= 1 - 0.95 * k; }
    if (y < 0.085) { c = mixc(HOOF, C('#2a211e'), n); fur = 0; } else if (y < 0.11) fur *= 0.6;
  }
  return [...c, fur];
}

// ================================================================ meshes (shared by every cow of one look)
const GEO = new Map();
export function geometry(look, lod) {
  const key = `${look}|${lod}`; if (GEO.has(key)) return GEO.get(key); const L = LOOKS[look];
  const make = (bnd, h, keep) => { const id = `m|${bnd}|${h}`; if (!GEO.has(id)) { const m = surfaceNets(bodyF, bnd, h), n = m.pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const w = Object.entries(weights(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2])).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((q, e) => q + e[1], 0) || 1; w.forEach(([b, v], k) => { si[i * 4 + k] = +b; sw[i * 4 + k] = v / s; }); } m.si = si; m.sw = sw; m.idx = m.idx.filter((_, i, a) => { const t = i - (i % 3); return keep(m.pos[a[t] * 3 + 2]) || keep(m.pos[a[t + 1] * 3 + 2]); }); GEO.set(id, m); }
    const m = GEO.get(id), n = m.pos.length / 3, col = new Float32Array(n * 3), fur = new Float32Array(n); for (let i = 0; i < n; i++) { const c = skin(L, m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; fur[i] = c[3]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('fur', new THREE.BufferAttribute(fur, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(m.si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(m.sw, 4)); g.setIndex(m.idx); g.boundingSphere = new THREE.Sphere(V(0, 0.9, 0.2), 2.2); return g; };
  const cut = 1.02, r = { body: make([-0.5, 0.5, -0.03, 1.72, -1.14, cut + 0.06], lod ? 0.032 : 0.0165, (z) => z < cut + 0.01), head: make([-0.2, 0.2, 1.08, 1.72, cut - 0.05, 1.72], lod ? 0.016 : 0.0072, (z) => z >= cut) }; GEO.set(key, r); return r;
}
/** Coat material; shell k of n (0 = the skin itself). U: shared uniforms { arch, gulp, xk }. */
function coat(U, k = 0, n = 0, len = 0.011) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uArch = U.arch; s.uniforms.uGulp = U.gulp; s.uniforms.uBreath = U.breath; s.uniforms.uHole = U.hole;
    s.vertexShader = `attribute float fur; varying vec3 vR; varying float vF; uniform float uArch, uGulp, uBreath;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      vR = position; vF = fur; { float up = smoothstep(0.75, 1.15, position.y), b = exp(-pow((position.z + 0.22) / 0.48, 2.0)); transformed.y += uArch * 0.2 * up * b; transformed += objectNormal * uBreath * 0.012 * exp(-pow((position.z + 0.1) / 0.5, 2.0)) * smoothstep(0.6, 0.9, position.y);
        float g = mix(1.02, 0.42, uGulp), under = smoothstep(0.12, -0.05, position.y - (1.14 + (position.z - 0.52) * 0.64) + 0.03); transformed += objectNormal * 0.075 * step(0.001, uGulp) * step(uGulp, 0.999) * exp(-pow((position.z - g) / 0.085, 2.0)) * under * step(0.8, position.y);
        ${k ? `vec3 comb = normalize(vec3(0.0, -0.55, -0.8)); transformed += (objectNormal * 0.62 + (comb - objectNormal * dot(comb, objectNormal)) * ${(0.95 * k / n).toFixed(3)}) * ${((len * k) / n).toFixed(5)} * fur;` : ''} }`);
    s.fragmentShader = `varying vec3 vR; varying float vF; uniform float uHole; float h3(vec3 p){ p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }\n${s.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
      float dist = length(vViewPosition), fine = 1.0 - smoothstep(1.2, 5.0, dist);
      vec3 q = vec3(vR.x * 330.0, (vR.y * 0.8 - vR.z * 0.55) * 330.0, (vR.y * 0.55 + vR.z * 0.8) * 60.0); float st = n3(q), cl = n3(vR * vec3(60.0, 60.0, 26.0));
      if (uHole > 0.5 && vR.y > 1.1 && vR.z < 0.9) discard;      // the lens is in the mouth: nothing of the back may stand in the throat
      ${k ? `if (vF < 0.08 || st * 0.8 + cl * 0.25 < ${(0.3 + 0.52 * (k / n)).toFixed(3)}) discard; diffuseColor.rgb *= ${(0.66 + 0.42 * (k / n)).toFixed(3)} * (0.86 + 0.26 * cl);` : 'if (uHole > 0.5 && vF < -0.4 && vR.z < 1.19) discard; diffuseColor.rgb *= mix(1.0, (0.7 + 0.34 * st) * (0.86 + 0.26 * cl), vF * mix(0.35, 1.0, fine)); if (vF < 0.3) diffuseColor.rgb *= 0.9 + 0.2 * n3(vR * 420.0); if (vR.z > 1.5 && vR.y > 1.35) { vec3 np = (vec3(abs(vR.x), vR.y - HBY, vR.z - HBZ) / HSZ - vec3(0.053, 0.014, 0.508)) / vec3(0.017, 0.022, 0.026), nq = np / vec3(0.017, 0.022, 0.026); float nk = length(np), nd = nk * (nk - 1.0) / max(length(nq), 1e-5); diffuseColor.rgb = mix(diffuseColor.rgb, NOSTRIL, 0.92 * (1.0 - smoothstep(0.0025, 0.0075, nd))); }'.replace(/HBY/, HB[1].toFixed(4)).replace(/HBZ/, HB[2].toFixed(4)).replace(/HSZ/, HS.toFixed(4)).replace(/NOSTRIL/, `vec3(${C('#241012').map((v) => v.toFixed(5)).join(', ')})`)}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(0.62, 0.44, 0.44) * smoothstep(-0.3, -0.9, vF);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.34, 0.78, smoothstep(0.0, 0.4, vF));');
  }; m.customProgramCacheKey = () => `cow${k}/${n}/${len}`; return m;
}

// ================================================================ the cow
export function cow({ look = 'caramel', shells = 9, lod = 0, bell = false, bow = false, horns = false } = {}) {
  const L = LOOKS[look], g = new THREE.Group(), U = { arch: { value: 0 }, gulp: { value: 0 }, breath: { value: 0 }, hole: { value: 0 } }, G = geometry(look, lod), bones = [], bone = (p, par, at) => { const b = new THREE.Bone(); b.position.set(at[0] - p[0], at[1] - p[1], at[2] - p[2]); par.add(b); bones.push(b); return b; }; g.name = 'cow';
  const root = new THREE.Bone(); bones.push(root); g.add(root); const n1 = bone([0, 0, 0], root, N0), n2 = bone(N0, n1, N1), hd = bone(N1, n2, HB), jp = [0, HB[1] + HINGE[1] * HS, HB[2] + HINGE[2] * HS], jw = bone(HB, hd, jp), eP = (s) => [s * 0.105 * HS, HB[1] + 0.06 * HS, HB[2] + 0.03 * HS], eL = bone(HB, hd, eP(1)), eR = bone(HB, hd, eP(-1));
  const legs = []; for (const k of ['f', 'h']) for (const s of [-1, 1]) { const q = LEG[k], m = (p) => [p[0] * s, p[1], p[2]], a = bone([0, 0, 0], root, m(q.hip)), b = bone(m(q.hip), a, m(q.kn)), c = bone(m(q.kn), b, m(q.fe)); legs.push({ k, s, a, b, c, hip: m(q.hip), kn: m(q.kn), fe: m(q.fe) }); }
  g.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones), meshes = [], put = (geo, mat, cast) => { const m = new THREE.SkinnedMesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.raycast = () => {}; g.add(m); m.bind(sk, new THREE.Matrix4()); meshes.push(m); return m; };
  const skinM = coat(U); put(G.body, skinM, true); put(G.head, skinM, true); const shell = []; for (let k = 1; k <= shells; k++) { const m = coat(U, k, shells); for (const q of [G.body, G.head]) { const s = put(q, m, false); s.userData.head = q === G.head; shell.push(s); } }
  // ---- head pieces (children of the head and jaw bones, head space x HS)
  const hx = (o, x, y, z, par = hd) => { o.position.set(x * HS, y * HS, z * HS); if (par === jw) o.position.sub(V(0, HINGE[1] * HS, HINGE[2] * HS)); o.scale.multiplyScalar(HS); par.add(o); return o; };
  const eyes = [1, -1].map((s) => {
    const e = new THREE.Group(), ball = M(new THREE.SphereGeometry(0.0285, 28, 20), new THREE.MeshPhysicalMaterial({ roughness: 0.08, clearcoat: 1, map: paintedTexture('cm-eye', 256, 256, (c, w, h) => { c.fillStyle = '#efe6da'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, gr = c.createRadialGradient(cx, cy, 6, cx, cy, 50); gr.addColorStop(0, '#6a3a1a'); gr.addColorStop(0.7, '#3a1c0c'); gr.addColorStop(1, '#120805'); c.fillStyle = gr; c.beginPath(); c.ellipse(cx, cy, 39, 50, 0, 0, 7); c.fill(); c.fillStyle = '#050304'; c.beginPath(); c.ellipse(cx, cy, 24, 17, 0, 0, 7); c.fill(); }, { repeat: false }) }), false); ball.rotation.y = -Math.PI / 2; e.add(ball); const spin = new THREE.Group(); spin.add(ball);
    const glint = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.0058, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }))); glint.position.set(0.006 * 1, 0.011, 0.0275); glint.lookAt(0.02, 0.04, 0.1); const gl2 = glint.clone(); gl2.scale.setScalar(0.5); gl2.position.set(-0.009, -0.008, 0.0272); e.add(spin, glint, gl2);
    const lm = SD(new THREE.Color().setRGB(...mixc(look.startsWith('hol') ? L.dark : L.coat, L.dark, 0.35)), { roughness: 0.7, side: THREE.DoubleSide }), up = new THREE.Group(), lo = new THREE.Group(); up.add(M(new THREE.SphereGeometry(0.0325, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), lm, false)); lo.add(M(new THREE.SphereGeometry(0.0318, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI), lm, false));
    const lash = []; for (let i = 0; i < 11; i++) { const a = -1.15 + 0.23 * i, q = new THREE.ConeGeometry(0.0013, 0.02 - 0.004 * Math.abs(a), 5).translate(0, 0.009, 0).rotateX(1.25).translate(0, 0.002, 0.0318).rotateY(a); lash.push(q); } for (const q of lash) up.add(M(q, SD('#1a100c'), false)); e.add(up, lo);
    hx(e, s * 0.0915, 0.032, 0.163); e.rotation.y = s * 1.0; return { e, spin, up, lo, s };
  });
  // ears: soft leaves on their own joints
  const earG = (() => { const p = [], N = 20, Mm = 9, idx = [], col = []; for (let i = 0; i <= N; i++) { const u = i / N, w = 0.058 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.09 + u * 0.93)), 0.72) * (1 - 0.15 * u); for (let j = 0; j <= Mm; j++) { const v = (j / Mm) * 2 - 1, cup = 0.03 * (1 - v * v) * (1 - 0.5 * u); p.push(u * 0.205, v * w - 0.035 * u * u, -cup); } } for (let i = 0; i < N; i++) for (let j = 0; j < Mm; j++) { const a = i * (Mm + 1) + j, b = a + Mm + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(idx); q.computeVertexNormals(); void col; return q; })();
  const earC = new THREE.Color().setRGB(...(look.startsWith('hol') ? L.dark : mixc(L.coat, L.dark, 0.35))), hexC = `#${earC.getHexString()}`; { const uv = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 9; j++) uv.push(i / 20, j / 9); if (!earG.attributes.uv) earG.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }
  const earIn = paintedTexture(`cm-ear-${look}`, 512, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, hexC); gr.addColorStop(0.2, '#d8a48e'); gr.addColorStop(0.5, '#b9746a'); gr.addColorStop(0.8, '#d8a48e'); gr.addColorStop(1, hexC); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = hash(i, 1) * w * 0.95, top = hash(i, 2) > 0.5, y0 = top ? hash(i, 3) * h * 0.3 : h - hash(i, 3) * h * 0.3, l = 26 + 40 * hash(i, 4), k = hash(i, 5); c.strokeStyle = k > 0.55 ? 'rgba(250,234,212,0.75)' : k > 0.25 ? 'rgba(214,176,140,0.7)' : hexC; c.lineWidth = 2 + 2 * hash(i, 6); c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + l * 0.6, y0 + (top ? 14 : -14), x + l, y0 + (top ? 34 : -34) * hash(i, 7)); c.stroke(); } }, { repeat: false });
  const earOut = paintedTexture(`cm-earb-${look}`, 256, 128, (c, w, h) => { c.fillStyle = hexC; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h; c.strokeStyle = hash(i, 3) > 0.5 ? 'rgba(255,230,200,0.13)' : 'rgba(20,8,4,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 4 * (hash(i, 4) - 0.5)); c.stroke(); } }, { repeat: false });
  [[eL, 1], [eR, -1]].forEach(([b, s]) => { const e = new THREE.Group(); const im = SD('#ffffff', { map: earIn, side: THREE.FrontSide, roughness: 0.95 }), om = SD('#ffffff', { map: earOut, side: THREE.BackSide, roughness: 0.95 }); if (s < 0) { im.side = THREE.FrontSide; om.side = THREE.BackSide; } const bk = M(earG, om); bk.scale.set(1.06, 1.12, 1.0); bk.position.z = -0.004; e.add(M(earG, im, true, false), bk); bk.receiveShadow = false; const root2 = M(new THREE.SphereGeometry(1, 16, 12), om.clone()); root2.material.side = THREE.FrontSide; root2.scale.set(0.045, 0.026, 0.022); root2.position.set(0.004, 0, -0.012); e.add(root2); e.scale.set(s * HS, HS, HS); b.add(e); });
  const ears = [{ b: eL, s: 1 }, { b: eR, s: -1 }];
  // mouth: lower front teeth only (cows have a pad on top), cheek teeth, a long tongue
  const ivory = SD('#f1e6c8', { roughness: 0.35, emissive: '#8a7a5a', emissiveIntensity: 0.35 }), tooth = new THREE.SphereGeometry(1, 12, 10); { const op = (o) => { const q = new THREE.Group(); q.add(o); return q; };
    const jawRest = (x, y, z) => { const a = -OPEN, dy = y - HINGE[1], dz = z - HINGE[2]; return [x, HINGE[1] + dy * Math.cos(a) + dz * Math.sin(a), HINGE[2] - dy * Math.sin(a) + dz * Math.cos(a)]; };
    for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.2, t = M(tooth, ivory, false); t.scale.set(0.0072, 0.013, 0.005); const o = op(t); hx(o, ...jawRest(Math.sin(a) * 0.062, -0.04, 0.392 + Math.cos(a) * 0.05), jw); o.rotation.set(OPEN + 0.35, a, 0); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { for (const lowr of [0, 1]) { const t = M(tooth, ivory, false); t.scale.set(0.0085, 0.0115, 0.0125); const o = op(t); if (lowr) hx(o, ...jawRest(s * 0.042, -0.042, 0.165 + i * 0.0235), jw); else hx(o, s * 0.043, -0.05, 0.165 + i * 0.0235); } } }
  hd.traverse((o) => o.isMesh && noRay(o)); n1.traverse((o) => o.isMesh && noRay(o));      // the lens lives among the teeth: they are not walls
  const TN = 26, TM = 14, tg = new THREE.BufferGeometry(), tp = new Float32Array((TN + 1) * (TM + 1) * 3); { const id = []; for (let i = 0; i < TN; i++) for (let j = 0; j < TM; j++) { const a = i * (TM + 1) + j, b = a + TM + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setIndex(id); const uv = []; for (let i = 0; i <= TN; i++) for (let j = 0; j <= TM; j++) uv.push(j / TM * 2, i / TN * 2); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }
  const tongueM = SD(look === 'caramel' ? '#c4707a' : '#d0707c', { roughness: 0.32, emissive: '#7a2a34', emissiveIntensity: 0.55, map: paintedTexture('cm-tongue', 128, 256, (c, w, h) => { c.fillStyle = '#f4d4d2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(150,50,60,0.25)'; c.beginPath(); c.arc(hash(i, 1) * w, hash(i, 2) * h, 0.8 + hash(i, 4), 0, 7); c.fill(); } }) }), tongue = noRay(M(tg, tongueM)); tongue.frustumCulled = false; jw.add(tongue);
  const setTongue = (ext, up, side, wave) => { // a curve in jaw space, from the root to the tip
    let x = 0, y = (-0.052 - HINGE[1]) * HS - 0.004, z = 0.045 * HS, a = -OPEN * 0.75, b = 0; const len = (0.27 + 0.34 * ext) * HS, ds = len / TN; const pts = []; for (let i = 0; i <= TN; i++) { const u = i / TN; pts.push([x, y, z, a, u]); const free = sm(0.45, 1, u); a += ((up * 5.2 * free - 1.6 * ext * sm(0.62, 0.9, u) * (up > 0.05 ? 0 : 1)) + wave * Math.sin(u * 9) * 0.8) * ds * 3.2; b += side * free * ds * 7; z += Math.cos(a) * Math.cos(b) * ds; y += Math.sin(a) * ds; x += Math.sin(b) * ds; }
    let q = 0; for (const [px, py, pz, an, u] of pts) { const w = (0.041 - 0.009 * u) * Math.sqrt(Math.max(0.03, 1 - Math.pow(u, 9))) * HS, th = (0.0145 - 0.007 * u) * Math.sqrt(Math.max(0.05, 1 - Math.pow(u, 12))) * HS; for (let j = 0; j <= TM; j++) { const t = (j / TM) * Math.PI * 2, cx = Math.cos(t) * w, cy = Math.sin(t) * th - 0.12 * th * Math.exp(-((cx / w) ** 2) * 9) * (Math.sin(t) > 0 ? 3 : 0); tp[q++] = px + cx; tp[q++] = py + cy * Math.cos(an); tp[q++] = pz - cy * Math.sin(an); } } tg.attributes.position.needsUpdate = true; tg.computeVertexNormals(); };
  // forelock, tail, horns, bell, bow
  { const fl = []; for (let i = 0; i < 60; i++) { const a = (hash(i, 1) - 0.5) * 1.7, q = new THREE.ConeGeometry(0.0042, 0.07 + 0.045 * hash(i, 2), 5).translate(0, 0.036, 0).rotateX(2.0 + 0.5 * (hash(i, 3) - 0.5)).rotateY(a).translate((hash(i, 4) - 0.5) * 0.07, 0.125 + 0.012 * hash(i, 5), 0.005 + 0.05 * hash(i, 6)); fl.push(q); } const m = SD(new THREE.Color().setRGB(...(L.blaze ? mixc(L.white, L.pale, 0.4) : L.dark)), { roughness: 0.95 }); const o = new THREE.Group(); for (const q of fl) o.add(M(q, m, false)); hx(o, 0, 0, 0); if (lod) o.visible = false; }
  const tail = new THREE.Group(); { const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.01, -0.07), V(0, -0.12, -0.12), V(0, -0.4, -0.12), V(0, -0.7, -0.1)]); const tm = SD(new THREE.Color().setRGB(...(L.patch ? L.coat : L.coat)), { roughness: 0.9 }); tail.add(M(new THREE.TubeGeometry(c, 20, 0.019, 8), tm)); const t = SD(new THREE.Color().setRGB(...(L.patch ? L.white : L.dark)), { roughness: 0.95 }); for (let i = 0; i < 16; i++) { const q = M(new THREE.ConeGeometry(0.014, 0.26 + 0.08 * hash(i, 1), 5).rotateX(Math.PI), t, i < 4); q.position.set((hash(i, 2) - 0.5) * 0.045, -0.78, -0.1 + (hash(i, 3) - 0.5) * 0.045); q.rotation.set((hash(i, 4) - 0.5) * 0.3, 0, (hash(i, 5) - 0.5) * 0.3); tail.add(q); } tail.position.set(0, 1.27, -1.0); root.add(tail); noRay(tail); }
  if (horns) for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(s * 0.07, 0.09, 0), V(s * 0.16, 0.12, 0.01), V(s * 0.2, 0.19, 0.05)]), h = M(new THREE.TubeGeometry(c, 12, 0.017, 8), SD('#d8c8a0', { roughness: 0.5 })); hx(h, 0, 0, 0); }
  const bl = new THREE.Group(); if (bell) { const st = SD('#7a3a22', { roughness: 0.7 }), br = SD('#d8a23c', { metalness: 0.75, roughness: 0.34 }), dirv = V(0, 0.36, 0.56).normalize(), ring = M(new THREE.TorusGeometry(1, 0.075, 10, 44), st); ring.scale.set(0.152, 0.186, 0.3); ring.quaternion.setFromUnitVectors(V(0, 0, 1), dirv); const cgp = new THREE.Group(); cgp.add(ring); cgp.position.set(0, 0.105, 0.16); n1.add(cgp);
    const prof = [[0.001, 0], [0.05, -0.004], [0.062, -0.03], [0.068, -0.085], [0.088, -0.13], [0.092, -0.142], [0.082, -0.14], [0.06, -0.085], [0.045, -0.01]].map(([a, b]) => new THREE.Vector2(a, b)); bl.add(M(new THREE.LatheGeometry(prof, 28), br), M(new THREE.SphereGeometry(0.02, 12, 10).translate(0, -0.145, 0), SD('#5a4a3a', { metalness: 0.6, roughness: 0.5 })), M(new THREE.TorusGeometry(0.022, 0.006, 8, 16).translate(0, 0.02, 0), br)); const dent = M(new THREE.SphereGeometry(0.018, 12, 8), SD('#a87420', { metalness: 0.7, roughness: 0.5 }), false); dent.position.set(0.03, -0.075, 0.053); dent.scale.z = 0.3; bl.add(dent); bl.position.set(0, -0.085, 0.29); n1.add(bl); noRay(bl); noRay(cgp); g.userData.strap = cgp; }
  if (bow) { const m = SD('#ff5fa2', { roughness: 0.45, side: THREE.DoubleSide }), o = new THREE.Group(); for (const s of [-1, 1]) { const w = M(new THREE.SphereGeometry(1, 20, 14), m); w.scale.set(0.052, 0.036, 0.018); w.position.set(s * 0.055, 0.008, 0); w.rotation.z = s * 0.35; o.add(w); const t = M(new THREE.ConeGeometry(0.02, 0.075, 4).scale(1, 1, 0.3), m); t.position.set(s * 0.028, -0.04, 0.004); t.rotation.z = s * 0.45; o.add(t); } const k = M(new THREE.SphereGeometry(0.019, 14, 10), SD('#e03a84', { roughness: 0.4 })); k.position.z = 0.012; o.add(k); hx(o, 0.0, 0.135, 0.055); o.rotation.x = -0.25; g.userData.bow = o; }
  // ---- posing
  const S = { neck: 0, neckTurn: 0, head: 0, turn: 0, roll: 0, jaw: 0, tongue: 0, tup: 0, tside: 0, twave: 0, lids: 0.2, low: 0.15, earF: 0, earD: 0, look: [0, 0], arch: 0, gulp: 0, breath: 0, bell: 0, tail: 0, walk: null, near: 0 };
  /** neck/head: pitch in radians (+ = down). jaw 0 shut .. 1 wide open. lids 0 wide open .. 1 shut. earD: ears droop. gulp 0..1 runs a lump down the neck. */
  const set = (o) => { const s = { ...S, ...o };
    n1.rotation.set(s.neck * 0.6, s.neckTurn * 0.55, 0, 'YXZ'); n2.rotation.set(s.neck * 0.4, s.neckTurn * 0.45, 0, 'YXZ'); hd.rotation.set(s.head, s.turn, s.roll, 'YXZ'); jw.rotation.x = lerp(-OPEN * 0.97, 0.36, s.jaw); setTongue(s.tongue, s.tup, s.tside, s.twave);
    for (const e of eyes) { e.up.rotation.x = lerp(-1.02, 0.12, s.lids); e.lo.rotation.x = lerp(0.95, 0.12, s.lids * 0.5 + s.low * 0.5); e.spin.rotation.set(-s.look[1], s.look[0], 0); }
    for (const { b, s: q } of ears) b.rotation.set(0.25 * s.earD, -q * (0.1 + 0.75 * s.earF), q * (0.12 - 0.95 * s.earD), 'YXZ'); U.arch.value = s.arch; U.gulp.value = s.gulp; U.breath.value = s.breath; bl.rotation.x = s.bell - (s.neck * 0.6); bl.rotation.z = 0.5 * s.bell; tail.rotation.z = s.tail; tail.rotation.x = -0.12 * Math.abs(s.tail) + 0.25 * s.arch;
    for (const l of legs) { let sw = 0, li = 0; if (s.walk !== null) { const ph = (s.walk + (l.k === 'f' ? 0 : 0.25) + (l.s > 0 ? 0.5 : 0)) % 1; if (ph < 0.62) sw = lerp(0.5, -0.5, ph / 0.62); else { const u = (ph - 0.62) / 0.38; sw = lerp(-0.5, 0.5, sm(0, 1, u)); li = Math.sin(Math.PI * u); } } const st = 0.62; const L1 = l.hip[1] - l.kn[1], L2 = l.kn[1] - l.fe[1], dz = sw * st, bend = l.k === 'f' ? 1 : -1, reach = Math.hypot(dz, L1 + L2 - 0.09 * li), a0 = Math.atan2(dz, L1 + L2), fold = Math.acos(clamp01(reach / (L1 + L2 + 0.0001))) * 1.25; l.a.rotation.x = -a0 - (l.k === 'f' ? fold * 1.1 : fold * 0.4) * li; l.b.rotation.x = (l.k === 'f' ? 2.3 : 1.1) * fold * li; l.c.rotation.x = a0 * 0.8 * (1 - li) + 0.6 * li; void bend; }
    root.position.y = s.walk !== null ? -0.02 + 0.012 * Math.cos(s.walk * Math.PI * 4) : 0; root.position.y += s.arch * 0; };
  set({}); const mv = V(0, 0, 0);
  g.userData = { ...g.userData, set, bones, legs, hd, jw, n1, n2, meshes, shell, U, skeleton: sk, torso: root, /** world point z metres (head space) along the mouth line */ mouth: (z = 0.44, y = -0.06, out = V(0, 0, 0)) => { g.updateMatrixWorld(true); return hd.localToWorld(out.set(0, y * HS, z * HS)); }, headDir: () => mv.set(0, 0, 1).transformDirection(hd.matrixWorld).clone(), throat: (on) => { U.hole.value = on ? 1 : 0; bl.visible = !on; if (g.userData.strap) g.userData.strap.visible = !on; }, fur: (body, head) => shell.forEach((q) => (q.visible = q.userData.head ? head : body)) };
  return g;
}
void rgb; void fbm;
