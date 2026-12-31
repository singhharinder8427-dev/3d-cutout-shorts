// Ground, rock and stones: how the land is made (from the Fish plane Short), for "Why Britain Wanted a Warship Made of Ice".
import * as THREE from 'three';
import { colorTex, fbm, normalTex, paintedTexture, ridged, woodTexture } from 'cutout';
import { clamp01, hash, M, mix3, rgb, SD, sm, V } from './base.js';
export const grassTex = () => colorTex('iw-grass', 512, 512, (u, v, x, y) => { const n = fbm(u * 12, v * 12, 301, 4), f = fbm(u * 60, v * 60, 303, 2); let c = mix3(rgb('#4d7838'), rgb('#7d9d4e'), n); c = mix3(c, rgb('#a9b869'), 0.4 * sm(0.58, 0.78, f)); c = mix3(c, rgb('#33682a'), 0.45 * sm(0.55, 0.3, f)); const p = hash(x >> 1, y >> 1); if (p > 0.9985) c = p > 0.9995 ? [255, 240, 250] : [250, 214, 90]; return c; });
export const rockTex = () => colorTex('iw-rock', 512, 512, (u, v) => { const n = fbm(u * 7, v * 7, 311, 5), s = ridged(u * 9, v * 5, 313, 4), t = fbm(u * 34, v * 30, 315, 3); let c = mix3(rgb('#9a958f'), rgb('#cfc8bd'), n); c = mix3(c, rgb('#6e6a70'), 0.75 * sm(0.72, 0.92, s)); c = mix3(c, rgb('#e8e0d2'), 0.35 * sm(0.55, 0.8, t)); return mix3(c, rgb('#8d9a5a'), 0.4 * sm(0.62, 0.8, fbm(u * 5, v * 5, 317, 3))); });
export const rockN = () => normalTex('iw-rock-n', 512, (u, v) => 0.7 * ridged(u * 9, v * 5, 313, 4) + 0.4 * fbm(u * 26, v * 26, 319, 3), 5);
export const dirtTex = () => colorTex('iw-dirt', 512, 512, (u, v, x, y) => { const n = fbm(u * 10, v * 10, 321, 4), f = fbm(u * 70, v * 70, 325, 2), p = hash(Math.floor((x + 3 * n) / 5), Math.floor((y + 3 * f) / 5)); let c = mix3(rgb('#77624c'), rgb('#a08a6c'), n); c = mix3(c, rgb('#5f4e3e'), 0.25 * sm(0.55, 0.3, f)); void p; c = mix3(c, rgb('#b3a58e'), 0.22 * sm(0.55, 0.85, fbm(u * 60, v * 60, 327, 3))); return c; });
const plankTex = () => woodTexture();
export const plankM = (c, rep = [1, 1], o = {}) => { const t = plankTex().clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD(c, { map: t, ...o }); };
export const signTex = (key, lines, bg, fg, w = 512, h = 256, extra) => paintedTexture(key, w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([t, px, y]) => { c.font = `900 ${px}px Montserrat, Arial`; c.fillText(t, w / 2, y * h); }); if (extra) extra(c, w, h); }, { repeat: false });

/** Ground, rock and earth blended by weights on the vertices (rock is read from the side too, so cliffs do not smear). */
export function splatMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 }), u = { tG: { value: grassTex() }, tR: { value: rockTex() }, tD: { value: dirtTex() }, tN: { value: rockN() }, dry: { value: 0 } }; m.userData.u = u;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 splat; varying vec3 vS; varying vec3 vW; varying vec3 vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = splat; vW = (modelMatrix * vec4(position, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = 'uniform sampler2D tG, tR, tD, tN; uniform float dry; varying vec3 vS; varying vec3 vW; varying vec3 vNw;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec3 an = abs(normalize(vNw)); an = pow(an, vec3(4.0)); an /= an.x + an.y + an.z;
      vec3 g1 = texture2D(tG, vW.xz * 0.23).rgb, g2 = texture2D(tG, vW.xz * 0.047 + 0.3).rgb, gg = mix(g1, g2, 0.45); gg = mix(gg, vec3(gg.g * 1.12 + 0.05, gg.g * 0.98, gg.g * 0.42), dry * (0.35 + 0.65 * smoothstep(0.3, 0.6, g2.g)));
      vec3 rr = texture2D(tR, vW.xz * 0.21).rgb * an.y + texture2D(tR, vW.xy * 0.21).rgb * an.z + texture2D(tR, vW.zy * 0.21).rgb * an.x;
      vec3 dd = texture2D(tD, vW.xz * 0.42).rgb; float br = (rr.r - 0.4) * 0.6;
      float wr = smoothstep(0.35, 0.65, vS.x + br), wd = smoothstep(0.3, 0.7, vS.y + (dd.r - 0.4) * 0.5);
      vec3 cc = mix(mix(gg, rr, wr), dd, wd); cc *= 1.0 - 0.45 * vS.z; diffuseColor.rgb *= cc;`)
      .replace('#include <normal_fragment_maps>', `vec3 nn = (texture2D(tN, vW.xz * 0.21).xyz * an.y + texture2D(tN, vW.xy * 0.21).xyz * an.z + texture2D(tN, vW.zy * 0.21).xyz * an.x) * 2.0 - 1.0; normal = normalize(normal + 0.55 * wr * (viewMatrix * vec4(nn.x, 0.0, nn.y, 0.0)).xyz);`); };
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
export const lines = (a, b, fine) => { const out = []; let x = a; while (x < b) { out.push(x); let st = 3; for (const [p, q, d, soft = 0.12] of fine) { const o = x < p ? p - x : x > q ? x - q : 0; st = Math.min(st, d + o * soft); } x += st; } out.push(b); return out; };
/** Rocks: lumpy stones as instances. */
export function rocks(list, seed = 1, color = '#d8d2c8') { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 0.78 + 0.42 * fbm(v.x * 1.3 + 5 + seed, v.y * 1.3 + v.z * 1.7 + 5, 331, 3); p.setXYZ(i, v.x * k, v.y * k * 0.72, v.z * k); } g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.4 + p.getZ(i) * 0.2, p.getY(i) * 0.5 + p.getZ(i) * 0.2);
  const m = new THREE.InstancedMesh(g, SD(color, { map: rockTex(), normalMap: rockN(), roughness: 0.95 }), list.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach(([x, y, z, s, flat = 1], i) => { q.setFromEuler(new THREE.Euler(0.3 * hash(i, seed), 6.28 * hash(i, seed + 1), 0.3 * hash(i, seed + 2))); mx.compose(V(x, y, z), q, V(s, s * flat, s)); m.setMatrixAt(i, mx); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.openings = true; return m; }
