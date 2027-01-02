// Ground, clay, rock and stones: how the land is made, for "Why Engineers Froze a Hill in Summer".
import * as THREE from 'three';
import { colorTex, fbm, normalTex, paintedTexture, ridged, woodTexture } from 'cutout';
import { hash, M, mix3, rgb, SD, sm, V } from './base.js';
/** Dry bunch grass and sagebrush seen from above. */
export const grassTex = () => colorTex('fh-grass', 512, 512, (u, v, x, y) => { const n = fbm(u * 12, v * 12, 301, 4), f = fbm(u * 60, v * 60, 303, 2); let c = mix3(rgb('#b0a06c'), rgb('#c8b886'), n); c = mix3(c, rgb('#8b9170'), 0.55 * sm(0.55, 0.72, fbm(u * 8, v * 8, 305, 3))); c = mix3(c, rgb('#94713f'), 0.45 * sm(0.55, 0.3, f)); const p = hash(x >> 1, y >> 1); if (p > 0.998) c = [245, 205, 70]; return c; });
export const rockTex = () => colorTex('fh-rock', 512, 512, (u, v) => { const n = fbm(u * 7, v * 7, 311, 5), s = ridged(u * 9, v * 5, 313, 4), t = fbm(u * 34, v * 30, 315, 3); let c = mix3(rgb('#8f8b88'), rgb('#bdb8b0'), n); c = mix3(c, rgb('#605c60'), 0.75 * sm(0.72, 0.92, s)); return mix3(c, rgb('#dcd5c8'), 0.35 * sm(0.55, 0.8, t)); });
export const rockN = () => normalTex('fh-rock-n', 512, (u, v) => 0.7 * ridged(u * 9, v * 5, 313, 4) + 0.4 * fbm(u * 26, v * 26, 319, 3), 5);
/** Trodden dry earth of the yard and the ledge. */
export const dirtTex = () => colorTex('fh-dirt', 512, 512, (u, v) => { const n = fbm(u * 10, v * 10, 321, 4), f = fbm(u * 70, v * 70, 325, 2); let c = mix3(rgb('#9c8468'), rgb('#bfa686'), n); c = mix3(c, rgb('#786048'), 0.3 * sm(0.55, 0.3, f)); return mix3(c, rgb('#d2bfa2'), 0.28 * sm(0.55, 0.85, fbm(u * 60, v * 60, 327, 3))); });
/** The wet clay: fat folds, streaks that run downhill, small stones. */
export const clayTex = () => colorTex('fh-clay', 512, 512, (u, v, x, y) => { const n = fbm(u * 8, v * 6, 341, 5), s = ridged(u * 10, v * 4, 343, 4), f = fbm(u * 48, v * 40, 345, 2), p = hash(x >> 2, y >> 2); let c = mix3(rgb('#70492f'), rgb('#996a48'), n); c = mix3(c, rgb('#4b3222'), 0.7 * sm(0.68, 0.95, s)); c = mix3(c, rgb('#b08a68'), 0.3 * sm(0.55, 0.8, f)); if (p > 0.992) c = mix3(c, rgb('#b9a68e'), 0.7); return c; });
export const clayN = () => normalTex('fh-clay-n', 512, (u, v) => 0.6 * ridged(u * 10, v * 4, 343, 4) + 0.5 * fbm(u * 16, v * 14, 347, 4), 4.5);
export const plankM = (c, rep = [1, 1], o = {}) => { const t = woodTexture().clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD(c, { map: t, ...o }); };
/** A beam: the grain runs along its length (y). */
export const beamM = (c) => { const t = woodTexture().clone(); t.needsUpdate = true; t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.repeat.set(1, 0.115); return SD(c, { map: t }); };
export const signTex = (key, lines, bg, fg, w = 512, h = 256, extra) => paintedTexture(key, w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([t, px, y]) => { c.font = `900 ${px}px Montserrat, Arial`; c.fillText(t, w / 2, y * h); }); if (extra) extra(c, w, h); }, { repeat: false });
export const ironM = (c = '#aeb4b8', rep = [1, 1]) => SD(c, { map: colorTex('fh-iron', 256, 256, (u, v) => { const rib = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 10), n = fbm(u * 6, v * 9, 351, 4), ru = sm(0.56, 0.8, fbm(u * 5 + 3, v * 7, 353, 4)) * (0.4 + 0.6 * sm(0.5, 1, v)); return mix3(mix3([196, 202, 206], [238, 241, 242], rib * 0.7 + n * 0.3), [176, 98, 48], ru * 0.8); }).clone(), roughness: 0.45, metalness: 0.35, ...(rep ? {} : {}) });
const NOISE = 'float hq(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vq(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hq(i), hq(i + vec2(1, 0)), f.x), mix(hq(i + vec2(0, 1)), hq(i + vec2(1, 1)), f.x), f.y); }\n';
/** Grass, rock and earth blended by weights on the vertices; `green` and `snow` move with the season. splat = [rock, earth, wet clay]. */
export function splatMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 }), u = { tG: { value: grassTex() }, tR: { value: rockTex() }, tD: { value: dirtTex() }, tC: { value: clayTex() }, tN: { value: rockN() }, green: { value: 0 }, snow: { value: 0 } }; m.userData.u = u;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 splat; varying vec3 vS; varying vec3 vW; varying vec3 vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = splat; vW = (modelMatrix * vec4(position, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = 'uniform sampler2D tG, tR, tD, tC, tN; uniform float green, snow; varying vec3 vS; varying vec3 vW; varying vec3 vNw;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', `
      vec3 an = abs(normalize(vNw)); an = pow(an, vec3(4.0)); an /= an.x + an.y + an.z;
      vec3 g1 = texture2D(tG, vW.xz * 0.23).rgb, g2 = texture2D(tG, vW.xz * 0.047 + 0.3).rgb, gg = mix(g1, g2, 0.45); float gl = dot(gg, vec3(0.3, 0.6, 0.1)); gg = mix(gg, vec3(gl * 0.62, gl * 0.98, gl * 0.36), green * (0.55 + 0.45 * smoothstep(0.35, 0.65, g2.g)));
      vec3 rr = texture2D(tR, vW.xz * 0.21).rgb * an.y + texture2D(tR, vW.xy * 0.21).rgb * an.z + texture2D(tR, vW.zy * 0.21).rgb * an.x;
      vec3 dd = mix(texture2D(tD, vW.xz * 0.42).rgb, texture2D(tD, vW.xz * 0.09).rgb, 0.35), kk = texture2D(tC, vW.xz * 0.2).rgb; float br = (rr.r - 0.4) * 0.6;
      float wr = smoothstep(0.35, 0.65, vS.x + br), wd = smoothstep(0.3, 0.7, vS.y + (dd.r - 0.4) * 0.5), wc = smoothstep(0.3, 0.7, vS.z + (dd.r - 0.5) * 0.5);
      vec3 cc = mix(mix(mix(gg, rr, wr), dd, wd), kk, wc); float sn = snow * smoothstep(0.55, 0.85, vNw.y) * smoothstep(0.30, 0.52, vq(vW.xz * 1.1) * 0.5 + vq(vW.xz * 3.7) * 0.3 + 0.28); cc = mix(cc, vec3(0.90, 0.93, 0.97), sn * 0.92); diffuseColor.rgb *= cc;`)
      .replace('#include <normal_fragment_maps>', `vec3 nn = (texture2D(tN, vW.xz * 0.21).xyz * an.y + texture2D(tN, vW.xy * 0.21).xyz * an.z + texture2D(tN, vW.zy * 0.21).xyz * an.x) * 2.0 - 1.0; normal = normalize(normal + 0.55 * wr * (viewMatrix * vec4(nn.x, 0.0, nn.y, 0.0)).xyz);`); };
  return m;
}
/** The moving clay: its picture travels with it (`flow` on the vertices), frost turns it white, dry and sparkling. */
export function clayMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0 }), u = { tC: { value: clayTex() }, tN: { value: clayN() }, snow: { value: 0 } }; m.userData.u = u;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec2 fz; varying vec2 vF; varying vec3 vW; varying vec3 vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vF = fz; vW = position; vNw = normal;');
    s.fragmentShader = 'uniform sampler2D tC, tN; uniform float snow; varying vec2 vF; varying vec3 vW; varying vec3 vNw;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', `
      vec2 uv1 = vec2(vW.x, vW.z - vF.y - vW.y * 0.9) * 0.27, uv2 = vec2(vW.x, vW.z - vF.y) * 0.07 + 0.37; vec3 kk = mix(texture2D(tC, uv1).rgb, texture2D(tC, uv2).rgb, 0.4); kk *= 1.05;
      float fr = smoothstep(0.30, 0.62, vF.x + 0.32 * (vq(vW.xz * 5.0 + vW.y * 3.0) - 0.5) + 0.2 * (vq(vW.xz * 17.0) - 0.5)); float fur = 0.84 + 0.16 * vq(vec2(vW.x * 30.0, vW.z * 30.0 + vW.y * 38.0)); vec3 ice = mix(vec3(0.56, 0.68, 0.80), vec3(0.78, 0.84, 0.90), vq(vec2(vW.x * 2.3, vW.z * 2.3 + vW.y * 3.1))) * fur; ice = mix(ice, kk * 1.5, 0.16);
      float sn = snow * smoothstep(0.6, 0.9, vNw.y) * smoothstep(0.42, 0.66, vq(vW.xz * 0.9) * 0.6 + vq(vW.xz * 3.1) * 0.35); vec3 cc = mix(mix(kk, ice, fr), vec3(0.91, 0.94, 0.98), sn * 0.8); diffuseColor.rgb *= cc;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = max(mix(roughnessFactor, 0.9, fr), mix(0.95, 0.44, smoothstep(0.25, 0.65, vNw.y)));')
      .replace('#include <normal_fragment_maps>', `vec3 nn = texture2D(tN, uv1).xyz * 2.0 - 1.0; normal = normalize(normal + mix(0.75, 0.35, fr) * (viewMatrix * vec4(nn.x, 0.0, nn.y, 0.0)).xyz);`)
      .replace('#include <opaque_fragment>', 'outgoingLight = totalDiffuse + min(totalSpecular, vec3(0.15)) + totalEmissiveRadiance;\n#include <opaque_fragment>'); };       // wet, but no glare along its edges
  return m;
}
/** A grid mesh over uneven x and z lines, heights from f. */
export function terrain(xs, zs, f, splat, mat) {
  const nx = xs.length, nz = zs.length, p = new Float32Array(nx * nz * 3), sp = new Float32Array(nx * nz * 3), id = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3; p[k] = xs[i]; p[k + 1] = f(xs[i], zs[j]); p[k + 2] = zs[j]; if (i && j) { const a = (j - 1) * nx + i - 1; id.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); const n = g.attributes.normal;
  for (let k = 0; k < nx * nz; k++) { const s = splat(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], n.getY(k)); sp.set(s, k * 3); } g.setAttribute('splat', new THREE.BufferAttribute(sp, 3));
  const m = M(g, mat, true, true); m.userData.terrain = true; return m;
}
export const lines = (a, b, fine, at = []) => { const out = []; let x = a; while (x < b) { out.push(x); let st = 3; for (const [p, q, d, soft = 0.12] of fine) { const o = x < p ? p - x : x > q ? x - q : 0; st = Math.min(st, d + o * soft); } x += st; } out.push(b); for (const q of at) out.push(q - 0.015, q + 0.015); return out.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 0.004); };
/** Rocks: lumpy stones as instances. */
export function rocks(list, seed = 1, color = '#d8d2c8') { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 0.78 + 0.42 * fbm(v.x * 1.3 + 5 + seed, v.y * 1.3 + v.z * 1.7 + 5, 331, 3); p.setXYZ(i, v.x * k, v.y * k * 0.72, v.z * k); } g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.4 + p.getZ(i) * 0.2, p.getY(i) * 0.5 + p.getZ(i) * 0.2);
  const m = new THREE.InstancedMesh(g, SD(color, { map: rockTex(), normalMap: rockN(), roughness: 0.95 }), list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach(([x, y, z, s, flat = 1], i) => { q.setFromEuler(new THREE.Euler(0.3 * hash(i, seed), 6.28 * hash(i, seed + 1), 0.3 * hash(i, seed + 2))); mx.compose(V(x, y, z), q, V(s, s * flat, s)); m.setMatrixAt(i, mx); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.openings = true; return m; }
