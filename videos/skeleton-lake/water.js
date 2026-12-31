// The lake: one sheet that mirrors the scene, lets the bones show through, freezes, cracks into plates and opens. Everything from film time.
import * as THREE from 'three';
import { noRay } from './base.js';
import { HOLE, LAKE } from './time.js';
const VERT = `uniform mat4 tMat; varying vec4 vM; varying vec3 vP;
#include <fog_pars_vertex>
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; vM = tMat * wp; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const FRAG = `uniform sampler2D tM; uniform float mK, uT, uRefl, uRip, uHail, uIceMode, uMelt, uGrow, uSnow, uRing; uniform vec2 uRingAt; uniform vec3 uTint, uLight, uSky; uniform vec4 uLake; uniform vec2 uHole; varying vec4 vM; varying vec3 vP;
#include <fog_pars_fragment>
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 17.31)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return 0.5 * vn(p) + 0.27 * vn(p * 2.1 + 3.7) + 0.15 * vn(p * 4.3 + 9.1) + 0.08 * vn(p * 8.7); }
float outsideL(vec2 q){ vec2 d = (q - uLake.xy); vec2 a = d / uLake.zw; float k = length(a), an = atan(a.y, a.x); return (k - 1.0) * length(d) / max(k, 0.05) + 0.6 * (0.18 * sin(3.0 * an + 0.6) + 0.1 * sin(7.0 * an)); }
/** nearest plate: xy = its middle, z = distance to its edge */
vec3 plate(vec2 p){ vec2 n = floor(p), f = fract(p), mg, mr; float md = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + 0.12 + 0.76 * h2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float e = 9.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(float(i), float(j)), r = g + 0.12 + 0.76 * h2(n + g) - f; if (dot(mr - r, mr - r) > 1e-5) e = min(e, dot(0.5 * (mr + r), normalize(r - mr))); } return vec3(n + mg + 0.12 + 0.76 * h2(n + mg), e); }
float ice(vec2 q){ return uIceMode < 0.5 ? length(q - uHole) + 0.55 * (fb(q * 1.7) - 0.5) - uMelt : uGrow + outsideL(q) + 1.6 * (fb(q * 0.9) - 0.5) + 0.5 * (vn(q * 5.0) - 0.5); }
void main(){
  vec2 g = vP.xz; float o = outsideL(g); if (o > 0.7) discard; vec3 V = normalize(cameraPosition - vP);
  // ---- ripples: two crossing trains of small waves, and rings where hail strikes
  vec2 n = vec2(0.0); for (int i = 0; i < 4; i++) { float a = 0.7 + 1.9 * float(i), k = 3.0 + 2.3 * float(i); vec2 d = vec2(cos(a), sin(a)); n += d * cos(dot(g, d) * k + uT * (0.9 + 0.35 * float(i)) + 3.0 * vn(g * 0.8 + float(i))) / (1.0 + float(i)); } n *= uRip;
  if (uHail > 0.01) for (int L = 0; L < 2; L++) { float s = 0.55 + 0.35 * float(L); vec2 q = g / s + 7.3 * float(L), c = floor(q); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 cc = c + vec2(float(i), float(j)); float ph = uT * 1.7 + h1(cc) * 3.0, u = fract(ph), id = floor(ph); vec2 at = cc + 0.2 + 0.6 * h2(cc + id * 1.7), r = q - at; float R = length(r), w = R - u * 0.95; n += normalize(r + 1e-4) * sin(w * 34.0) * exp(-w * w * 90.0) * (1.0 - u) * 0.05 * uHail; } }
  vec2 uv = vM.xy / vM.w + n * vec2(0.8, 1.0); vec3 refl = mK > 0.5 ? texture2D(tM, clamp(uv, 0.002, 0.998)).rgb : uSky;
  float fr = 0.05 + 0.95 * pow(1.0 - max(V.y, 0.0), 2.6), r = clamp(fr * uRefl, 0.0, 0.97), a0 = 0.16; vec3 col = mix(uTint * uLight, refl, r / (r + a0 * (1.0 - r))); float al = r + a0 * (1.0 - r);
  float edge = smoothstep(0.05, -0.06, o); al *= mix(0.55, 1.0, edge); col += 0.10 * uLight * smoothstep(0.09, 0.0, abs(o + 0.02 + 0.03 * sin(uT * 1.3 + g.x * 3.0)));
  // ---- ice
  float k = 9.0; vec3 P = plate(g * 1.65); vec2 mid = P.xy / 1.65; k = ice(mix(mid, g, uIceMode < 0.5 ? 0.0 : 0.65)); float kk = clamp(k / 1.3, 0.0, 1.0), w = mix(0.6, -0.02, pow(kk, 0.38)); float in_ = P.z - w, here = smoothstep(0.0, 0.022, in_) * step(-0.0, k + 0.0001);
  if (here > 0.001) {
    float f = fb(g * 3.1), big = fb(g * 0.7 + 4.0), crack = 1.0 - smoothstep(0.004, 0.02, P.z), rim = 1.0 - smoothstep(0.01, 0.075, in_), veins = smoothstep(0.035, 0.0, abs(fb(g * 2.3 + 11.0) - 0.45)) * 0.45, bub = smoothstep(0.80, 0.95, vn(g * 26.0)) * 0.4;
    float sn = smoothstep(0.62 - 0.62 * uSnow, 0.8 - 0.55 * uSnow, 0.65 * big + 0.45 * f + 0.03); float ring = 0.0; if (uRing > 0.001) { float d = length((g - uRingAt) * vec2(1.0, 1.0)) + 0.05 * (vn(g * 14.0) - 0.5); ring = smoothstep(uRing, uRing * 0.55, d); sn = max(sn * (1.0 - ring), smoothstep(0.05, 0.0, abs(d - uRing)) * 0.75); }
    vec3 ic = mix(vec3(0.24, 0.40, 0.50), vec3(0.60, 0.74, 0.82), 0.35 + 0.5 * f + veins + bub); ic = mix(ic, vec3(0.86, 0.91, 0.96), max(sn, rim * 0.75)); ic = mix(ic, vec3(0.10, 0.19, 0.26), crack * (1.0 - rim) * (1.0 - sn * 0.6)); ic *= uLight * (0.86 + 0.16 * h1(floor(mid * 9.0)));
    float ia = clamp(0.80 + 0.2 * max(sn, rim) - 0.52 * ring, 0.0, 1.0); ic = mix(ic, refl, 0.16 * fr * (1.0 - sn)); col = mix(col, ic, here); al = mix(al, ia, here); }
  gl_FragColor = vec4(col, al);
#include <fog_fragment>
}`;
export function lake(mirror) {
  const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tM: mirror.tex, mK: mirror.k, tMat: { value: mirror.matrix } }; for (const [k, v] of Object.entries({ uT: 0, uRefl: 1, uRip: 0.01, uHail: 0, uIceMode: 0, uMelt: 0.4, uGrow: 9, uSnow: 0.3, uRing: 0 })) u[k] = { value: v };
  Object.assign(u, { uRingAt: { value: new THREE.Vector2(...HOLE) }, uHole: { value: new THREE.Vector2(...HOLE) }, uTint: { value: new THREE.Color('#123038') }, uLight: { value: new THREE.Color('#ffffff') }, uSky: { value: new THREE.Color('#7088a8') }, uLake: { value: new THREE.Vector4(LAKE.x, LAKE.z, LAKE.rx, LAKE.rz) } });
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, fog: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 15).rotateX(-Math.PI / 2).translate(LAKE.x, 0, LAKE.z), m); g.name = 'water'; g.renderOrder = 2; g.userData.u = u; g.userData.popOk = g.userData.flies = 'the lake'; return noRay(g);
}
