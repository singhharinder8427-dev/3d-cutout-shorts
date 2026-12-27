// Materials of the wet cold street: every surface is painted cool (E8). Textures are drawn once and shared.
import * as THREE from 'three';
import { colorTex, fbm, normalTex, paintedTexture, ridged } from 'cutout';
import { hash, mix3, rgb, SD, sm, TAU } from './base.js';

const map = (tex, rep, o) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD('#ffffff', { map: t, ...o }); };
export const signTex = (key, w, h, draw) => paintedTexture(key, w, h, draw, { repeat: false });
const brickTex = () => colorTex('rs-brick', 512, 512, (u, v, x, y) => { const row = Math.floor(v * 24), off = row % 2 ? 0.5 : 0, bu = u * 8 + off, b = Math.floor(bu) % 8, fx = bu % 1, fy = (v * 24) % 1, n = fbm(u * 20, v * 20, 11, 3), mort = Math.min(sm(0, 0.05, fx) * sm(1, 0.95, fx), sm(0, 0.12, fy) * sm(1, 0.88, fy)), t = hash(b + 3, row + 7); let c = mix3([196, 196, 206], [246, 244, 248], t * 0.7 + n * 0.3); if (hash(b, row) > 0.9) c = mix3(c, [140, 146, 168], 0.6); const st = 1 - 0.18 * sm(0.55, 0.8, fbm(u * 3, v * 2, 13, 3)); c = c.map((k) => k * (0.88 + 0.2 * n) * st); return mix3([214, 220, 228], c, mort); });
const brickN = () => normalTex('rs-brickn', 512, (u, v) => { const row = Math.floor(v * 24), off = row % 2 ? 0.5 : 0, fx = (u * 8 + off) % 1, fy = (v * 24) % 1; return Math.min(sm(0, 0.07, fx) * sm(1, 0.93, fx), sm(0, 0.16, fy) * sm(1, 0.84, fy)) * 0.9 + 0.25 * fbm(u * 30, v * 30, 15, 2); }, 2.2);
const plankTex = () => colorTex('rs-plank', 512, 512, (u, v) => { const g = fbm(u * 46, v * 3 + 0.4 * fbm(u * 4, v * 4, 21, 2), 22, 4), k = ridged(u * 30, v * 1.5, 23, 3), n = fbm(u * 6, v * 6, 24, 3); let c = mix3([150, 160, 172], [226, 232, 238], g); c = mix3(c, [104, 114, 130], 0.55 * sm(0.72, 0.95, k)); return c.map((q) => q * (0.86 + 0.2 * n)); });
const mudTex = () => colorTex('rs-mud', 1024, 1024, (u, v, x, y) => { const n = fbm(u * 9, v * 9, 31, 5), m = fbm(u * 34, v * 34, 32, 3), p = hash(x >> 2, y >> 2); let c = mix3(rgb('#3e4a58'), rgb('#76838f'), n); c = mix3(c, rgb('#2c3644'), 0.5 * sm(0.5, 0.75, m)); if (p > 0.99) c = mix3(c, rgb(p > 0.996 ? '#93a1ae' : '#303a46'), 0.35); return c; });
const mudN = () => normalTex('rs-mudn', 512, (u, v) => 0.7 * fbm(u * 10, v * 10, 33, 5) + 0.3 * ridged(u * 6, v * 6, 34, 4), 5);
const plasterTex = () => colorTex('rs-plaster', 256, 256, (u, v) => { const n = fbm(u * 14, v * 14, 41, 4), s = fbm(u * 3, v * 5, 42, 3), k = 0.9 + 0.12 * n - 0.12 * sm(0.55, 0.8, s); return [250 * k, 252 * k, 255 * k]; });
const marbleTex = () => colorTex('rs-marble', 512, 512, (u, v) => { const n = ridged(u * 5 + 2 * fbm(u * 4, v * 4, 51, 3), v * 5, 52, 5), f = fbm(u * 8, v * 8, 53, 3), by = (v * 6) % 1, bx = (u * 4 + (Math.floor(v * 6) % 2) * 0.5) % 1, j = Math.min(sm(0, 0.02, by), sm(0, 0.014, bx)); let c = mix3([236, 241, 247], [212, 221, 232], f); c = mix3(c, [160, 176, 196], 0.55 * sm(0.8, 0.97, n)); return mix3([150, 160, 176], c, 0.35 + 0.65 * j); });
const shingleTex = () => colorTex('rs-shingle', 256, 256, (u, v) => { const row = Math.floor(v * 12), b = Math.floor(u * 14 + (row % 2) * 0.5), fy = (v * 12) % 1, fx = (u * 14 + (row % 2) * 0.5) % 1, t = hash(b % 14, row), k = (0.72 + 0.3 * t) * (0.7 + 0.3 * sm(0, 0.35, fy)) * (0.8 + 0.2 * sm(0, 0.1, fx)); return [172 * k, 186 * k, 204 * k]; });
export const cloudMap = () => colorTex('rs-skyglass', 512, 512, (u, v) => { const n = fbm(u * 5, v * 5, 61, 5), k = sm(0.5, 0.72, n); return mix3([86, 142, 206], [240, 247, 255], k); });

export const brick = (c, rep) => { const m = map(brickTex(), rep, { color: c, roughness: 0.86 }), n = brickN().clone(); n.needsUpdate = true; n.repeat.set(...rep); m.normalMap = n; m.normalScale.set(0.7, 0.7); return m; };
export const plank = (c = '#ffffff', rep = [1, 1], o = {}) => map(plankTex(), rep, { color: c, roughness: 0.8, ...o });
export const marble = (rep) => map(marbleTex(), rep, { color: '#b9c6d4', roughness: 0.6 });
export const plaster = (c, rep = [2, 2]) => map(plasterTex(), rep, { color: c, roughness: 0.92 });
export const shingle = (c, rep) => map(shingleTex(), rep, { color: c, roughness: 0.75 });
export const mud = (rep, o = {}) => { const m = map(mudTex(), rep, { roughness: 0.6, ...o }); m.map.wrapS = m.map.wrapT = THREE.MirroredRepeatWrapping; const n = mudN().clone(); n.wrapS = n.wrapT = THREE.MirroredRepeatWrapping; n.needsUpdate = true; n.repeat.set(rep[0] * 1.3, rep[1] * 1.3); m.normalMap = n; m.normalScale.set(1.1, 1.1); return m; };
export const iron = (c = '#39424f', o = {}) => SD(c, { roughness: 0.38, metalness: 0.55, emissive: c, emissiveIntensity: 0.22, ...o });
export const paint = (c, o = {}) => SD(c, { roughness: 0.55, ...o });
/** Window glass: dark behind, the sky of the moment in front. It mirrors a painted sky by direction, so clouds travel as the lens passes. */
export const SKYU = { tC: { value: null }, sk: { value: new THREE.Color('#ffffff') } };
export function glass(c = '#1e2c3a', k = 0.72) {
  SKYU.tC.value ||= cloudMap(); const m = SD(c, { roughness: 0.2 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, SKYU, { gk: { value: k } }); s.vertexShader = 'varying vec3 gP; varying vec3 gN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n gP = (modelMatrix * vec4(position, 1.0)).xyz; gN = normalize(mat3(modelMatrix) * normal);'); s.fragmentShader = 'uniform sampler2D tC; uniform vec3 sk; uniform float gk; varying vec3 gP; varying vec3 gN;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'vec3 gv = normalize(gP - cameraPosition), gr = reflect(gv, normalize(gN)); vec3 gs = texture2D(tC, gr.xy * 0.42 + gP.xy * 0.021 + 0.3).rgb; gs *= gs; float gf = gk * (0.62 + 0.38 * pow(1.0 - abs(dot(gv, gN)), 2.0)); gs = mix(gs, gs * vec3(0.32, 0.38, 0.46), smoothstep(0.12, -0.1, gr.y)); totalEmissiveRadiance += gs * sk * gf * 1.15;'); };
  m.customProgramCacheKey = () => 'rs-glass' + k; return m;
}
void TAU;
