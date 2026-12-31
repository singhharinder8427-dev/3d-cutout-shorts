// The air: fog you can see light in. Every material in the film gets the same few lines (a short march from the lens to the surface):
// fog with a top, a hot channel between the pipes that opens, light from the two fires and from small lamps inside it, and that same light on the ground and on things.
import * as THREE from 'three';
import { PX } from './map.js';
const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4(0, -99, 0, 1)), v3 = (n) => Array.from({ length: n }, () => new THREE.Vector3());
export const NP = 4;
export const AIR = { aD: { value: 0.06 }, aTop: { value: 13 }, aOpen: { value: 0 }, aCol: { value: new THREE.Color('#4a5870') }, aL: { value: new THREE.Vector2(0, 0) }, aR: { value: new THREE.Vector2(0, 0) }, aFire: { value: new THREE.Vector3(1.0, 0.50, 0.16) }, aH: { value: 2 }, aT: { value: 0 }, aP: { value: v4(NP) }, aPC: { value: v3(NP) } };
export const AIR_PARS = `
uniform float aD, aTop, aOpen, aH, aT; uniform vec3 aCol, aFire; uniform vec2 aL, aR; uniform vec4 aP[${NP}]; uniform vec3 aPC[${NP}]; varying vec3 vAir;
float aSide(vec3 p, float x, vec2 g, float s){ float dz = max(0.0, p.z) + max(0.0, g.y - p.z), dx = p.x - x, dy = p.y - 1.0; return g.x * s / (s + dx * dx + dy * dy + dz * dz); }
float aFires(vec3 p, float s){ return aSide(p, -${PX.toFixed(1)}, aL, s) + aSide(p, ${PX.toFixed(1)}, aR, s); }
vec3 aLamps(vec3 p){ vec3 c = vec3(0.0); for (int i = 0; i < ${NP}; i++) { vec3 q = p - aP[i].xyz; float r2 = aP[i].w * aP[i].w; c += aPC[i] * r2 / (r2 + dot(q, q)); } return c; }
float aDens(vec3 p){ float w = 1.3 * sin(p.x * 0.16 + aT * 0.12 + 1.7 * sin(p.z * 0.09)) + 0.9 * sin(p.z * 0.21 - p.x * 0.07 + aT * 0.1);
  float d = smoothstep(aTop + w + 0.6, aTop + w - 2.6, p.y) * (1.0 + 0.16 * w);
  float ch = smoothstep(${(PX + 3.5).toFixed(1)}, ${(PX - 2.5).toFixed(1)}, abs(p.x)) * smoothstep(24.0, 13.0, p.z) * smoothstep(-176.0, -138.0, p.z);
  return aD * d * (1.0 - aOpen * ch * 0.975); }
vec4 aMarch(vec3 q){ vec3 o = cameraPosition, r = q - o; float L = length(r); r /= max(L, 1e-4); L = min(L, 190.0); if (r.y > 0.001 && o.y < 19.0) L = min(L, (19.0 - o.y) / r.y); if (o.y > 19.0) { if (r.y > -0.001) return vec4(0.0, 0.0, 0.0, 1.0); }
  float s0 = o.y > 17.0 ? min(L, (17.0 - o.y) / min(r.y, -0.001)) : 0.0; if (o.y <= 17.0) s0 = 0.0; float D = L - s0; if (D <= 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
  float tr = 1.0, a = 0.0; vec3 c = vec3(0.0); for (int i = 1; i <= 9; i++) { float u = float(i) / 9.0, b = D * u * u, m = 0.5 * (a + b); vec3 p = o + r * (s0 + m); float t = exp(-aDens(p) * smoothstep(1.5, 9.0, s0 + m) * (b - a)); vec3 e = aCol + aFire * aFires(p, 7.0) * vec3(0.72, 0.80, 0.95) + aLamps(p); c += tr * (1.0 - t) * e; tr *= t; a = b; }
  return vec4(c, tr); }
vec3 aLit(vec3 p, vec3 n){ vec3 c = vec3(0.0); for (int k = 0; k < 2; k++) { float x = k == 0 ? -${PX.toFixed(1)} : ${PX.toFixed(1)}; vec2 g = k == 0 ? aL : aR; if (g.x < 0.002) continue; vec3 d = vec3(x - p.x, 1.0 - p.y, clamp(p.z, g.y, 0.0) - p.z); c += aFire * g.x * 13.0 / (13.0 + dot(d, d)) * (0.42 + 0.58 * max(0.0, dot(normalize(d), n))); }
  for (int i = 0; i < ${NP}; i++) { vec3 d = aP[i].xyz - p; float r2 = aP[i].w * aP[i].w; c += aPC[i] * r2 / (r2 + dot(d, d)) * (0.35 + 0.65 * max(0.0, dot(normalize(d), n))); } return c; }`;
const C = THREE.ShaderChunk; let done = false;
/** Once, before anything is compiled: the fog chunks of three.js now mean this air. */
export function installAir() {
  if (done) return; done = true;
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vAir;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\n { vec4 aw = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n aw = instanceMatrix * aw;\n #endif\n vAir = (modelMatrix * aw).xyz; }\n#endif';
  C.fog_pars_fragment = `#ifdef USE_FOG\n${AIR_PARS}\n#endif`; C.fog_fragment = '#ifdef USE_FOG\n { vec4 am = aMarch(vAir); gl_FragColor.rgb = gl_FragColor.rgb * am.a + am.rgb; }\n#endif';
  C.lights_fragment_end = C.lights_fragment_end + '\n#ifdef USE_FOG\n reflectedLight.indirectDiffuse += diffuseColor.rgb * aLit(vAir, inverseTransformDirection(normal, viewMatrix));\n#endif';
}
/** Give every material in the scene the air's values (shared, so one change moves them all). */
export function breathe(scene) {
  const seen = new Set(); scene.traverse((o) => { for (const m of [o.material].flat()) { if (!m || seen.has(m) || m.fog === false || m.colorWrite === false) continue; seen.add(m); if (m.isShaderMaterial) { if (m.fog) Object.assign(m.uniforms, AIR); continue; } const f = m.onBeforeCompile; m.onBeforeCompile = function (s, r) { f.call(this, s, r); Object.assign(s.uniforms, AIR); }; const own = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null; m.customProgramCacheKey = function () { return (own ? own.call(this) : f.toString()) + '|air'; }; } });
}
const TAU = 6.2832, S = (x) => x * x * (3 - 2 * x), cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => S(cl((x - a) / (b - a)));
/** The same light on a drawn person, in arithmetic: [r, g, b] to add to their key colour. */
export function litAt(x, y, z) {
  const A = AIR, o = [0, 0, 0], f = A.aFire.value; for (const [px, g] of [[-PX, A.aL.value], [PX, A.aR.value]]) { const dz = Math.max(0, z) + Math.max(0, g.y - z), d2 = (x - px) ** 2 + (y - 1) ** 2 + dz * dz, k = (g.x * 13) / (13 + d2); o[0] += f.x * k; o[1] += f.y * k; o[2] += f.z * k; }
  A.aP.value.forEach((p, i) => { const r2 = p.w * p.w, k = r2 / (r2 + (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2), c = A.aPC.value[i]; o[0] += c.x * k; o[1] += c.y * k; o[2] += c.z * k; }); return o;
}
void TAU; void ss;
