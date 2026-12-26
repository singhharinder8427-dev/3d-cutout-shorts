// The open ground: one material for every kind of soil (read from the side as well as from above), the cut face with its planting holes, and the earth that fills them.
import * as THREE from 'three';
import { colorTex, fbm, normalTex } from 'cutout';
import { cells, clamp01, hash, lerp, M, mix3, noRay, rgb, sm, SD, scatter, V, wob } from './base.js';
import { FLOOR, H1, H2, HS, SLOT, SW } from './map.js';

/** The holes along the cut face: x, width, depth below the surface, depth behind the face. */
export const HOLES = { his: { x: H1, ...SLOT }, hers: { x: H2, ...SLOT }, sock: { x: HS, w: 0.24, h: 0.34, d: 0.2 }, ...Object.fromEntries(SW.map((x, i) => [`sw${i}`, { x, w: 0.62, h: 0.48, d: 0.34 }])) };

// dark loam: round crumbs with black gaps, bits of straw; pale clay: plates with cracks; black garden earth: fine crumbs, shell, compost
const loam = () => colorTex('bu-loam', 1024, 1024, (u, v) => { const [a, b] = cells(u, v, 34, 3), [c] = cells(u, v, 90, 7), n = fbm(u * 6, v * 6, 701, 4), f = fbm(u * 70, v * 70, 703, 2); const g = fbm(u * 18, v * 18, 707, 4), mk = sm(0.42, 0.62, g); let k = mix3(rgb('#452e1f'), rgb('#7d583b'), n * 0.7 + 0.5 * (g - 0.3)); k = mix3(k, rgb('#1f140d'), 0.55 * mk * sm(0.14, 0.02, b - a)); k = mix3(k, rgb('#22160e'), 0.7 * sm(0.36, 0.2, g)); k = mix3(k, rgb('#a87c52'), 0.35 * sm(0.62, 0.85, f)); k = mix3(k, rgb('#24170f'), 0.3 * sm(0.45, 0.7, c) * (1 - mk)); return hash(Math.floor(u * 260), Math.floor(v * 300)) > 0.992 ? mix3(k, rgb('#d8b888'), 0.7) : k; });
const loamN = () => normalTex('bu-loam-n', 1024, (u, v) => { const [a, b] = cells(u, v, 34, 3), [c] = cells(u, v, 90, 7); const g = fbm(u * 18, v * 18, 707, 4), mk = sm(0.42, 0.62, g); return 0.55 * mk * sm(0.0, 0.35, b - a) * (1 - a * a) + 1.3 * g + 0.22 * (1 - c) + 0.45 * fbm(u * 44, v * 44, 705, 3); }, 6);
const clay = () => colorTex('bu-clay', 1024, 1024, (u, v) => { const w = 0.03 * (fbm(u * 9, v * 9, 711, 3) - 0.5), [a, b] = cells(u + w, v - w, 7, 5), [c, d] = cells(u - w, v + w, 19, 9), n = fbm(u * 5, v * 5, 713, 4), f = fbm(u * 80, v * 80, 715, 2); let k = mix3(rgb('#b79c78'), rgb('#d9c4a0'), n); k = mix3(k, rgb('#e8dcc4'), 0.35 * sm(0.55, 0.8, f)); k = mix3(k, rgb('#6e573e'), 0.9 * sm(0.055, 0.012, b - a)); k = mix3(k, rgb('#86704f'), 0.55 * sm(0.05, 0.01, d - c)); return mix3(k, rgb('#a08462'), 0.3 * a); });
const clayN = () => normalTex('bu-clay-n', 1024, (u, v) => { const w = 0.03 * (fbm(u * 9, v * 9, 711, 3) - 0.5), [a, b] = cells(u + w, v - w, 7, 5), [c, d] = cells(u - w, v + w, 19, 9); return 1.0 * sm(0.0, 0.09, b - a) + 0.45 * sm(0, 0.07, d - c) + 0.2 * fbm(u * 60, v * 60, 717, 2) + 0.1 * (1 - a) + 0.05 * c; }, 6);
export const TEX = { loam, clay };

let MAT = null;
/** Every soil surface shares it. x decides the kind: his loam (west), her clay (0.05 .. 5.2), black garden earth (Swiss side). Deeper = paler subsoil, with a damp line. */
export function soilMat() {
  if (MAT) return MAT; const m = MAT = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.96, metalness: 0, side: THREE.DoubleSide }), u = { tA: { value: loam() }, tB: { value: clay() }, nA: { value: loamN() }, nB: { value: clayN() } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vW; varying vec3 vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = `uniform sampler2D tA, tB, nA, nB; varying vec3 vW; varying vec3 vNw;
vec2 sUv(){ vec3 a = abs(vNw); return a.z >= a.x && a.z >= a.y ? vW.xy : a.x >= a.y ? vW.zy + 0.37 : vW.xz + 0.61; }
float kindClay(){ float w = 0.12 * sin(vW.y * 9.0) + 0.07 * sin(vW.y * 23.0 + 1.0); return smoothstep(-0.05, 0.12, vW.x + w) * (1.0 - smoothstep(5.05, 5.35, vW.x + w)); }
` + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = sUv(); q += 0.05 * vec2(sin(q.y * 7.0 + q.x * 3.0), sin(q.x * 6.0)); float kc = kindClay(), garden = smoothstep(5.05, 5.4, vW.x);
  vec3 a1 = texture2D(tA, q * 0.83).rgb, a2 = texture2D(tA, q * 0.31 + 0.4).rgb, b1 = texture2D(tB, q * 0.62).rgb, b2 = texture2D(tB, q * 0.21 + 0.3).rgb;
  vec3 ca = mix(a1, a1 * (0.55 + 1.3 * a2.r), 0.7), cb = mix(b1, b1 * (0.7 + 0.45 * b2.r), 0.6); ca = mix(ca, ca * vec3(0.52, 0.50, 0.52), garden);
  float dp = clamp(-vW.y, 0.0, 2.0), wavy = 0.07 * sin(vW.x * 2.1) + 0.05 * sin(vW.x * 5.3 + 1.0), sub = smoothstep(0.82, 1.12, dp + wavy + (a2.r - 0.3) * 0.3);
  ca = mix(ca, mix(ca, vec3(0.42, 0.25, 0.12), 0.75) * 1.25, sub * (1.0 - 0.4 * garden)); ca *= mix(0.86, 1.0, smoothstep(0.0, 0.16, dp)); cb = mix(cb, cb * vec3(0.86, 0.76, 0.66), sub);
  diffuseColor.rgb *= mix(ca, cb, kc);`)
      .replace('#include <normal_fragment_maps>', `vec3 nt = mix(texture2D(nA, sUv() * 0.83).xyz, texture2D(nB, sUv() * 0.62).xyz, kindClay()) * 2.0 - 1.0; vec3 aa = abs(vNw); vec3 tw = aa.z >= aa.x && aa.z >= aa.y ? vec3(nt.x, nt.y, 0.0) : aa.x >= aa.y ? vec3(0.0, nt.y, nt.x) : vec3(nt.x, 0.0, nt.y); normal = normalize(normal + 0.62 * (viewMatrix * vec4(tw, 0.0)).xyz);`); };
  m.customProgramCacheKey = () => 'bu-soil'; return m;
}
const relief = (x, y) => -0.055 * fbm(x * 1.9 + 60, y * 2.3 + 60, 721, 4) - 0.012 * fbm(x * 11 + 60, y * 11 + 60, 723, 2);
/** The cut face from x0 to x1 with every hole left open, and the inside of the holes. */
export function cutFace(x0, x1) {
  const g = new THREE.Group(), holes = Object.values(HOLES), xs = new Set(), ys = new Set(), st = 0.07; for (let x = x0; x <= x1 + 1e-6; x += st) xs.add(+x.toFixed(4)); for (let y = 0; y >= FLOOR - 0.2; y -= st) ys.add(+y.toFixed(4));
  for (const h of holes) { for (const x of [h.x - h.w / 2, h.x + h.w / 2]) xs.add(+x.toFixed(4)); ys.add(-h.h); }
  const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => b - a), P = [], I = [], inHole = (x, y) => holes.some((h) => Math.abs(x - h.x) < h.w / 2 - 1e-3 && y > -h.h + 1e-3), edge = (x, y) => holes.reduce((m, h) => Math.min(m, Math.max(Math.abs(Math.abs(x - h.x) - h.w / 2) * (y > -h.h - 0.05 ? 1 : 99), 0), Math.abs(x - h.x) < h.w / 2 + 0.05 ? Math.abs(y + h.h) : 99), 99);
  Y.forEach((y) => X.forEach((x) => P.push(x, y, relief(x, y) * sm(0.0, 0.14, edge(x, y)) - 0.004)));
  for (let j = 1; j < Y.length; j++) for (let i = 1; i < X.length; i++) { if (inHole((X[i - 1] + X[i]) / 2, (Y[j - 1] + Y[j]) / 2)) continue; const a = (j - 1) * X.length + i - 1, b = a + 1, c = a + X.length, d = c + 1; I.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((P.length / 3) * 2).fill(0), 2)); geo.setIndex(I); geo.computeVertexNormals(); const face = M(geo, soilMat(), true, true); face.userData.openings = true; face.name = 'cut face'; g.add(face);
  for (const h of holes) { const w = h.w, d = h.d, y = -h.h, wall = (pw, ph, fx) => { const q = new THREE.PlaneGeometry(pw, ph, 8, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const e = Math.min(pw / 2 - Math.abs(p.getX(i)), ph / 2 - Math.abs(p.getY(i))); p.setZ(i, 0.035 * sm(0, 0.08, e) * (fbm(p.getX(i) * 7 + h.x * 3 + 40, p.getY(i) * 7 + 40, 725, 3) - 0.35)); } fx(q); q.computeVertexNormals(); const m = M(q, soilMat(), false, true); m.userData.openings = true; g.add(m); };
    wall(w, h.h, (q) => q.translate(h.x, y / 2, -d)); wall(d, h.h, (q) => q.rotateY(Math.PI / 2).translate(h.x - w / 2, y / 2, -d / 2)); wall(d, h.h, (q) => q.rotateY(-Math.PI / 2).translate(h.x + w / 2, y / 2, -d / 2)); wall(w, d, (q) => q.rotateX(-Math.PI / 2).translate(h.x, y, -d / 2)); }
  return noRay(g);
}
/** Earth that fills a hole from the bottom. userData.level(k, T): 0 empty .. 1 level with the field; the open side and the top are lumpy, the last part slumps in like a mouth closing. */
export function filling(h, seed = 1) {
  const g = new THREE.Group(), n = 14, m = 12, front = new THREE.PlaneGeometry(h.w, 1, n, m), top = new THREE.PlaneGeometry(h.w, h.d, n, 8).rotateX(-Math.PI / 2), F = M(front, soilMat(), false, true), U = M(top, soilMat(), true, true); g.add(F, U); g.position.x = h.x; F.frustumCulled = U.frustumCulled = false; F.userData.openings = U.userData.openings = true;
  const fp = front.attributes.position, up = top.attributes.position, bx = Float32Array.from({ length: fp.count }, (_, i) => fp.getX(i)), by = Float32Array.from({ length: fp.count }, (_, i) => fp.getY(i) + 0.5), ux = Float32Array.from({ length: up.count }, (_, i) => up.getX(i)), uz = Float32Array.from({ length: up.count }, (_, i) => up.getZ(i) - h.d / 2); let last = -1;
  const surf = (x, z, k) => { const e = Math.abs(x) / (h.w / 2), pile = 0.055 * (1 - k) * (1 - k * 0.5), lump = 0.03 * (fbm((x + h.x) * 9 + 40 + seed, z * 9 + 40, 731, 3) - 0.5) * 2; return -h.h * (1 - k) + (k > 0.02 ? lump * (k > 0.98 ? 0.7 : 1) : 0) + pile * (e * e * 1.6 - 0.4) + 0.02 * sm(0.9, 1, k); };
  g.userData.level = (k) => { g.visible = k > 0.004; if (!g.visible || Math.abs(k - last) < 1e-5) return; last = k; for (let i = 0; i < fp.count; i++) { const x = bx[i], y1 = Math.min(surf(x, 0, k), 0.05); fp.setXYZ(i, x, lerp(-h.h, y1, by[i]), -0.026 + 0.018 * (fbm((x + h.x) * 12 + 40, by[i] * 9 + 40 + seed, 733, 2) - 0.5)); } for (let i = 0; i < up.count; i++) up.setXYZ(i, ux[i], surf(ux[i], uz[i], k), uz[i] - 0.012); fp.needsUpdate = up.needsUpdate = true; front.computeVertexNormals(); top.computeVertexNormals(); };
  g.userData.level(0); return noRay(g);
}
let CLOD = null; export const clodGeo = () => { if (CLOD) return CLOD; const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.72 + 0.6 * fbm(p.getX(i) * 1.6 + 5, p.getY(i) * 1.6 + p.getZ(i) + 5, 741, 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); } g.computeVertexNormals(); return (CLOD = g); };
/** Stones in the face, roots hanging from the turf and thin rootlets through the living soil. */
export function inTheSoil(x0, x1, taper) {
  const g = new THREE.Group(), st = [], clear = (x, y, r) => Object.values(HOLES).every((h) => Math.abs(x - h.x) > h.w / 2 + r || y < -h.h - r);
  for (let i = 0; i < 420; i++) { const x = lerp(x0, x1, hash(i, 1)), y = -0.12 - 1.6 * Math.pow(hash(i, 2), 0.6), r = 0.012 + 0.075 * hash(i, 3) ** 3 * (y < -0.8 ? 1.5 : 1); if (!clear(x, y, r * 1.4) || (x > 2.0 && x < 3.5 && y > -1.0)) continue; st.push({ x, y, z: relief(x, y) - r * 0.35, s: [r * 1.25, r * 0.85, r], r: [hash(i, 4), hash(i, 5) * 6, hash(i, 6)], c: ['#b9b2a6', '#8f8a86', '#cfc3ae', '#9a8470'][i % 4] }); }
  g.add(scatter(clodGeo(), SD('#ffffff', { roughness: 0.8 }), st));
  const mat = SD('#ffffff', { vertexColors: true, roughness: 0.8 }), geos = [], root = (x, y, L, r, a, seed, tone, lv) => { const P = []; let px = x, py = y, d = a; const n = 7; for (let i = 0; i <= n; i++) { P.push(V(px, py, relief(px, py) + r * 0.35 + 0.004)); d += 0.7 * (hash(seed, i) - 0.5); d = lerp(d, 0, 0.12); px += (Math.sin(d) * L) / n; py -= (Math.cos(d) * L) / n; if (!clear(px, py, 0.012)) break; } if (P.length < 3) return; geos.push(taper(P, r, r * 0.25, { radial: 5, tub: 12, shade: tone })); if (lv > 0) for (let k = 0; k < 3; k++) { const q = P[Math.min(P.length - 1, 1 + Math.floor(hash(seed, k + 20) * (P.length - 2)))]; root(q.x, q.y, L * (0.35 + 0.3 * hash(seed, k + 30)), r * 0.5, (k % 2 ? 1 : -1) * (0.7 + 0.6 * hash(seed, k + 40)), seed * 3 + k + 1, tone, lv - 1); } };
  for (let i = 0; i < 190; i++) { const x = lerp(x0, x1, (i + hash(i, 11)) / 190), dead = x > 0.06 && x < 5.1; if (dead && (hash(i, 12) > 0.22 || (x > 2 && x < 3.5))) continue; root(x, -0.01, dead ? 0.12 + 0.18 * hash(i, 13) : 0.25 + 0.75 * hash(i, 13) ** 1.5, dead ? 0.0035 : 0.004 + 0.007 * hash(i, 14), 0.5 * (hash(i, 15) - 0.5), i * 7 + 3, dead ? '#8a7354' : ['#e2cfa8', '#c9ab7c', '#efe2c6'][i % 3], dead ? 0 : 2); }
  return { g, geos, mat };
}
void clamp01; void wob;
