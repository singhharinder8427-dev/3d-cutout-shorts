// Shared materials: wood, paint, stone, cloth; and the cutting plane that every sliced thing obeys.
import * as THREE from 'three';
import { colorTex, fbm, paintedTexture, ridged } from 'cutout';
import { hash, mix3, rgb, SD, sm } from './base.js';
/** World z of the cutting plane: everything of a sliced material nearer to the lens than this is not drawn. */
export const CUT = { value: 99 };
export function sliced(m, key = 'cut', extra = null) {
  const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (old) old.call(m, s, r); s.uniforms.uCut = CUT; if (extra) Object.assign(s.uniforms, extra.uniforms || {});
    s.vertexShader = `varying vec3 vCW; varying vec3 vCL;\n${extra?.vpars || ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vCL = position;
#ifdef USE_INSTANCING
 vCW = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
#else
 vCW = (modelMatrix * vec4(position, 1.0)).xyz;
#endif
${extra?.vmain || ''}`);
    s.fragmentShader = `uniform float uCut; varying vec3 vCW; varying vec3 vCL;\n${extra?.fpars || ''}\n` + s.fragmentShader.replace('void main() {', `void main() { if (vCW.z > uCut) discard;\n${extra?.fcut || ''}`); if (extra?.fcol) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${extra.fcol}`); };
  m.customProgramCacheKey = () => `hb-${key}`; return m; }
/** The same slice for the shadow it throws. */
export const slicedDepth = (key, extra) => sliced(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), `d-${key}`, extra ? { ...extra, fcol: '' } : null);
export const woodTex = () => colorTex('hb-wood', 512, 512, (u, v) => { const g = fbm(u * 3, v * 46, 611, 4), k = ridged(u * 2 + 0.3 * fbm(u * 3, v * 3, 613, 2), v * 14, 612, 3); let c = mix3(rgb('#98856f'), rgb('#bfae98'), g); c = mix3(c, rgb('#6f6052'), 0.55 * sm(0.72, 0.95, k)); return c; });
/** Planks laid along u: eight across v, with seams, pegs and butt joints; nearly white, so a colour can be painted over it. */
export const plankTex = () => colorTex('hb-plank', 1024, 512, (u, v) => { const n = 8, r = Math.floor(v * n), f = v * n - r, jo = (u * 3 + 0.37 * r) % 1, g = fbm(u * 5 + r * 3, v * 90, 621, 4), d = fbm(u * 9, v * 9, 623, 3); let k = 0.80 + 0.26 * g - 0.10 * sm(0.62, 0.8, d); k *= 1 - 0.55 * sm(0.055, 0.02, Math.min(f, 1 - f)); k *= 1 - 0.45 * sm(0.006, 0.002, Math.min(jo, 1 - jo)); for (const q of [0.03, 0.97]) for (const y of [0.28, 0.72]) { const a = Math.hypot((jo - q) * 5.2, f - y); k *= 1 - 0.5 * sm(0.09, 0.05, a); } return [k * 255, k * 252, k * 246]; });
export const stoneTex = () => colorTex('hb-stone', 512, 512, (u, v) => { const n = 7, r = Math.floor(v * n), f = v * n - r, m = 5, uu = u * m + (r % 2) * 0.5 + 0.12 * Math.sin(r * 3), c0 = Math.floor(uu), g = uu - c0, q = hash((c0 % m + m) % m, r), l = fbm(u * 24, v * 24, 631, 4), e = Math.min(f / 0.10, (1 - f) / 0.10, g / 0.07, (1 - g) / 0.07); let c = mix3(rgb('#8c8b85'), rgb('#b9b6ab'), 0.25 + 0.5 * q + 0.35 * (l - 0.5)); c = mix3(c, rgb('#7f8f6b'), 0.35 * sm(0.6, 0.75, fbm(u * 6 + 3, v * 6, 633, 3))); return mix3(rgb('#5b5a55'), c, sm(0.2, 1, e)); });
export const tileTex = () => colorTex('hb-tile', 512, 512, (u, v) => { const n = 12, r = Math.floor(v * n), f = v * n - r, uu = u * 14 + (r % 2) * 0.5, c0 = Math.floor(uu), g = uu - c0, q = hash(((c0 % 14) + 14) % 14, r); let c = mix3(rgb('#8f4a42'), rgb('#b26a5e'), q); c = mix3(c, rgb('#6e5a55'), 0.5 * sm(0.6, 0.8, fbm(u * 7, v * 7, 641, 3))); const k = (0.62 + 0.38 * sm(0, 0.3, f)) * (0.8 + 0.2 * Math.sin(Math.PI * g)); return c.map((x) => x * k); });
export const clothTex = () => colorTex('hb-cloth', 512, 512, (u, v) => { const p = (u * 7) % 1, w = 0.96 + 0.04 * Math.sin(v * 900) + 0.05 * (fbm(u * 6, v * 6, 651, 3) - 0.5), s = 1 - 0.22 * sm(0.03, 0.012, Math.min(p, 1 - p)); return [248 * w * s, 243 * w * s, 229 * w * s]; });
export const rep = (t, x, y) => { const q = t.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(x, y); q.needsUpdate = true; return q; };
let W0; export const wood = (color = '#ffffff', rx = 1, ry = 1) => SD(color, { map: rep(W0 || (W0 = woodTex()), rx, ry), roughness: 0.82 });
export const rope = SD('#b79a66', { roughness: 1 }), iron = SD('#3f434a', { roughness: 0.5, metalness: 0.4 }), brass = SD('#d8a640', { roughness: 0.35, metalness: 0.5 });
export const sign = (key, w, h, draw) => paintedTexture(key, w, h, draw, { repeat: false });
