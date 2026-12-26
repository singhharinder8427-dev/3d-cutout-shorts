// Opt-in render techniques (26 Dec 2026, user): PCSS soft shadows, GTAO ambient occlusion, planar reflections, flow-mapped water.
// Off unless a film asks: film({ ..., tech: { pcss: true, ao: true } }) and world.mirror = planarMirror(...). Older Shorts draw exactly as before.
import * as THREE from 'three';

// ---------------------------------------------------------------- PCSS: a contact-hard, distance-soft sun shadow
/** Swap three's plain shadow test for percentage-closer soft shadows. light.shadow.radius = texels of penumbra per unit of depth (set by pcssRadius each frame). Call before any material compiles. */
export function installPCSS() {
  const C = THREE.ShaderChunk; if (C.shadowmap_pars_fragment.includes('PCSS_SHADOW')) return;
  const src = C.shadowmap_pars_fragment, a = src.lastIndexOf('float getShadow('); if (a < 0 || !/^float getShadow\(\s*sampler2D\s/.test(src.slice(a, a + 60))) throw new Error('installPCSS: three changed its shadow chunk');
  const open = src.indexOf('{', a); let d = 0, i = open; do { if (src[i] === '{') d++; if (src[i] === '}') d--; i++; } while (d);
  const fn = `float pcssIGN( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
		vec2 pcssDisk( int i, int n, float phi ) { float r = sqrt( ( float( i ) + 0.5 ) / float( n ) ), t = float( i ) * 2.399963 + phi; return vec2( cos( t ), sin( t ) ) * r; }
		float pcssTap( sampler2D m, vec2 uv, float z, vec2 size ) { vec2 p = uv * size - 0.5, f = fract( p ), b = ( floor( p ) + 0.5 ) / size, e = 1.0 / size; vec4 s = vec4( step( z, texture2D( m, b ).r ), step( z, texture2D( m, b + vec2( e.x, 0.0 ) ).r ), step( z, texture2D( m, b + vec2( 0.0, e.y ) ).r ), step( z, texture2D( m, b + e ).r ) ); return mix( mix( s.x, s.y, f.x ), mix( s.z, s.w, f.x ), f.y ); }
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) { // PCSS_SHADOW
			shadowCoord.xyz /= shadowCoord.w; shadowCoord.z += shadowBias; vec2 uv = shadowCoord.xy; float z = shadowCoord.z;
			if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || z > 1.0 ) return 1.0;
			vec2 texel = 1.0 / shadowMapSize; float phi = pcssIGN( gl_FragCoord.xy ) * 6.2831853, search = clamp( shadowRadius * 0.045, 3.0, 40.0 ), sum = 0.0, n = 0.0;
			for ( int i = 0; i < 10; i ++ ) { float dB = texture2D( shadowMap, uv + pcssDisk( i, 10, phi ) * search * texel ).r; if ( dB < z ) { sum += dB; n += 1.0; } }
			if ( n < 0.5 ) return 1.0;
			float pen = clamp( ( z - sum / n ) * shadowRadius, 1.3, 46.0 ), lit = 0.0; int taps = pen < 5.0 ? 8 : 18;
			for ( int i = 0; i < 18; i ++ ) { if ( i >= taps ) break; lit += pcssTap( shadowMap, uv + pcssDisk( i, taps, phi ) * pen * texel, z, shadowMapSize ); }
			return mix( 1.0, lit / float( taps ), shadowIntensity );
		}`;
  C.shadowmap_pars_fragment = src.slice(0, a) + fn + src.slice(i);
}
/** Texels of penumbra per unit of shadow depth for a sun of angular size `size` (tangent; the real sun is 0.009, 0.03 reads softer on a phone). */
export const pcssRadius = (light, size = 0.03) => { const c = light.shadow.camera; return ((c.far - c.near) * size * light.shadow.mapSize.x) / (c.right - c.left); };

// ---------------------------------------------------------------- GTAO: ground-truth style ambient occlusion from the depth of the frame
const FS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COMMON = `uniform sampler2D tD; uniform float cn, cf; uniform vec2 proj; varying vec2 vUv;
#include <packing>
float vz(vec2 uv){ return perspectiveDepthToViewZ(texture2D(tD, uv).x, cn, cf); }
vec3 vp(vec2 uv){ float z = vz(uv); return vec3((uv * 2.0 - 1.0) * proj * -z, z); }`;
const GTAO = `${COMMON}
uniform vec2 px; uniform float radius, power;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){ vec3 P = vp(vUv); if (-P.z > 60.0) { gl_FragColor = vec4(1.0, -P.z, 0.0, 1.0); return; }
  vec3 r1 = vp(vUv + vec2(px.x, 0.0)) - P, r2 = P - vp(vUv - vec2(px.x, 0.0)), u1 = vp(vUv + vec2(0.0, px.y)) - P, u2 = P - vp(vUv - vec2(0.0, px.y));
  vec3 N = normalize(cross(abs(r1.z) < abs(r2.z) ? r1 : r2, abs(u1.z) < abs(u2.z) ? u1 : u2)), Vw = normalize(-P);
  float rs = clamp(radius / (-P.z * proj.y * 2.0), 0.004, 0.16), jit = ign(gl_FragCoord.xy), occ = 0.0; float asp = px.x / px.y;
  for (int s = 0; s < 3; s++) { float phi = (float(s) + jit) * 1.0471976; vec2 dir = vec2(cos(phi) * asp, sin(phi)); vec3 D = vec3(cos(phi), sin(phi), 0.0), O = D - dot(D, Vw) * Vw, A = normalize(cross(O, Vw)); vec3 pN = N - A * dot(N, A); float pl = max(length(pN), 1e-4), g = sign(dot(O, pN)) * acos(clamp(dot(pN, Vw) / pl, -1.0, 1.0));
    float h1 = -1.0, h2 = -1.0;
    for (int k = 1; k <= 4; k++) { float t = (float(k) - 0.35 + 0.35 * jit) / 4.0; vec2 o = dir * rs * t * t; vec3 a = vp(vUv + o) - P, b = vp(vUv - o) - P; float la = length(a), lb = length(b);
      h1 = max(h1, mix(-1.0, dot(a, Vw) / la, clamp(1.6 - la / radius * 1.4, 0.0, 1.0))); h2 = max(h2, mix(-1.0, dot(b, Vw) / lb, clamp(1.6 - lb / radius * 1.4, 0.0, 1.0))); }
    float a1 = g + min(acos(clamp(h1, -1.0, 1.0)) - g, 1.5707963), a2 = g + max(-acos(clamp(h2, -1.0, 1.0)) - g, -1.5707963);
    occ += pl * 0.25 * ((cos(g) + 2.0 * a1 * sin(g) - cos(2.0 * a1 - g)) + (cos(g) + 2.0 * a2 * sin(g) - cos(2.0 * a2 - g))); }
  float ao = pow(clamp(occ / 3.0, 0.0, 1.0), power); gl_FragColor = vec4(mix(ao, 1.0, smoothstep(30.0, 60.0, -P.z)), -P.z, 0.0, 1.0); }`;
const AOBLUR = `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec2 c = texture2D(t, vUv).rg; float s = c.r, w = 1.0; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(t, vUv + dir * float(i)).rg; float k = exp(-float(i * i) / 6.0) * exp(-abs(q.g - c.g) / (0.05 + 0.02 * c.g)); s += q.r * k; w += k; } gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }`;
const AOMIX = `uniform sampler2D tS, tA; uniform vec2 apx; uniform float amount; varying vec2 vUv; void main(){ vec4 s = texture2D(tS, vUv); float a = texture2D(tA, vUv).r; vec3 tint = mix(vec3(0.16, 0.12, 0.26), vec3(1.0), a); gl_FragColor = vec4(s.rgb * mix(vec3(1.0), tint, amount * (1.0 - clamp(s.a, 0.0, 1.0) * AOGLOW)), s.a); }`;
/** pass(world, src) -> target with contact shade multiplied in. `glowMask`: how much the glow alpha protects a pixel. */
export function makeAO({ renderer, fsPass, W, H, depthTex, rtOpts }) {
  const w2 = Math.round(W / 2), h2 = Math.round(H / 2), o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace, depthBuffer: false };
  const A = new THREE.WebGLRenderTarget(w2, h2, o), B = new THREE.WebGLRenderTarget(w2, h2, o), out = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, depthBuffer: false });
  const mat = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const gt = mat(GTAO, { tD: { value: depthTex }, cn: { value: 0.1 }, cf: { value: 1500 }, proj: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2(1 / w2, 1 / h2) }, radius: { value: 0.7 }, power: { value: 1.6 } });
  const bl = mat(AOBLUR, { t: { value: null }, dir: { value: new THREE.Vector2() } }), mx = mat(AOMIX.replace('AOGLOW', '0.0'), { tS: { value: null }, tA: { value: A.texture }, apx: { value: new THREE.Vector2(1 / w2, 1 / h2) }, amount: { value: 1 } });
  void renderer;
  return (world, src) => {
    const a = world.ao; if (a === false) return src; const c = world.camera, th = Math.tan((c.fov * Math.PI) / 360), u = gt.uniforms; u.cn.value = c.near; u.cf.value = c.far; u.proj.value.set(th * c.aspect, th); u.radius.value = a?.radius ?? 0.7; u.power.value = a?.power ?? 1.5;
    fsPass(gt, A); bl.uniforms.t.value = A.texture; bl.uniforms.dir.value.set(1 / w2, 0); fsPass(bl, B); bl.uniforms.t.value = B.texture; bl.uniforms.dir.value.set(0, 1 / h2); fsPass(bl, A);
    mx.uniforms.tS.value = src.texture; mx.uniforms.amount.value = a?.amount ?? 0.8; fsPass(mx, out); return out;
  };
}

// ---------------------------------------------------------------- planar reflection for flat water, with a flow map that carries the ripples
/** One mirror plane at height y. `materials` made with waterMaterial(mirror) read it. The renderer draws the mirrored view once per frame while on(world) is true. */
export function planarMirror({ y = 0, scale = 0.4, on = () => true } = {}) {
  return { y, scale, on, rt: null, matrix: new THREE.Matrix4(), cam: new THREE.PerspectiveCamera(), tex: { value: null }, hide: [], k: { value: 0 } };
}
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), _pl = new THREE.Plane(), _c4 = new THREE.Vector4(), _q4 = new THREE.Vector4();
export function drawMirror(renderer, world, W, H) {
  const m = world.mirror; if (!m) return false; const cam = world.camera; cam.updateMatrixWorld(); m.k.value = 0; if (!m.on(world) || cam.position.y < m.y + 0.05) return false;
  if (!m.rt || m.rt.width !== Math.round(W * m.scale)) { m.rt?.dispose(); m.rt = new THREE.WebGLRenderTarget(Math.round(W * m.scale), Math.round(H * m.scale), { type: THREE.HalfFloatType, colorSpace: THREE.NoColorSpace, depthBuffer: true, samples: 0 }); m.tex.value = m.rt.texture; }
  const v = m.cam; v.fov = cam.fov; v.aspect = cam.aspect; v.near = cam.near; v.far = cam.far; v.position.copy(cam.position); v.position.y = 2 * m.y - v.position.y;
  cam.getWorldDirection(_d); _p.copy(cam.position).add(_d); _p.y = 2 * m.y - _p.y; v.up.set(0, 1, 0).applyQuaternion(cam.quaternion); v.up.y *= -1; v.up.negate(); v.lookAt(_p); v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
  m.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // clip everything under the water with an oblique near plane
  _pl.set(new THREE.Vector3(0, 1, 0), -(m.y + 0.01)).applyMatrix4(v.matrixWorldInverse); _c4.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant); const pm = v.projectionMatrix, e = pm.elements;
  _q4.set((Math.sign(_c4.x) + e[8]) / e[0], (Math.sign(_c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); _c4.multiplyScalar(2 / _c4.dot(_q4)); e[2] = _c4.x; e[6] = _c4.y; e[10] = _c4.z + 1; e[14] = _c4.w; v.projectionMatrixInverse.copy(pm).invert();
  const vis = m.hide.map((o) => o.visible); m.hide.forEach((o) => (o.visible = false)); renderer.setRenderTarget(m.rt); renderer.clear(); renderer.render(world.scene, v); m.hide.forEach((o, i) => (o.visible = vis[i])); m.k.value = 1; return true;
}
/** Water that mirrors the world. The flow map (flowTex: rg = direction, 0.5 = still; else `push` = [x, z, strength] blows outward from a point) carries the ripples with two crossfaded phases, so they move without stretching. */
export function waterMaterial(mirror, { color = '#5f86a8', ripple, flowTex = null, clear = 0.5, tile = 1.6, strength = 0.05, most = 1 } = {}) {
  const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tM: mirror.tex, mK: mirror.k, tMat: { value: mirror.matrix }, col: { value: new THREE.Color(color) }, sky: { value: new THREE.Color('#bcd8f4') }, tR: { value: ripple }, tF: { value: flowTex }, hasF: { value: flowTex ? 1 : 0 }, uT: { value: 0 }, push: { value: new THREE.Vector4(0, 0, 0, 6) }, rough: { value: strength }, clear: { value: clear }, tile: { value: tile }, most: { value: most } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, fog: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `uniform mat4 tMat; varying vec4 vM; varying vec3 vP; varying vec2 vU;
#include <fog_pars_vertex>
void main(){ vU = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz; vM = tMat * wp; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform sampler2D tM, tR, tF; uniform float mK, hasF, uT, rough, clear, tile, most; uniform vec3 col, sky; uniform vec4 push; varying vec4 vM; varying vec3 vP; varying vec2 vU;
#include <fog_pars_fragment>
void main(){ vec2 g = vP.xz; vec2 r = g - push.xy; float d = length(r); vec2 fl = hasF > 0.5 ? (texture2D(tF, vU).rg - 0.5) * 2.0 : vec2(0.16, 0.05); float w = push.z * exp(-d * d / (push.w * push.w)); fl += r / max(d, 0.1) * w * 1.6;
  float p1 = fract(uT * 0.7), p2 = fract(uT * 0.7 + 0.5), k = abs(p1 * 2.0 - 1.0); vec2 q = g / tile; vec2 n = mix(texture2D(tR, q - fl * p1).rg, texture2D(tR, q * 1.03 + 0.37 - fl * p2).rg, k) * 2.0 - 1.0; float amp = rough * (1.0 + 5.0 * w);
  vec3 V = normalize(cameraPosition - vP); float fr = clear + (1.0 - clear) * pow(1.0 - max(V.y, 0.0), 3.0); vec2 uv = vM.xy / vM.w + n * amp; vec3 refl = mK > 0.5 ? texture2D(tM, clamp(uv, 0.002, 0.998)).rgb : sky; refl += sky * 0.5 * max(0.0, n.x * n.y) * w;
  gl_FragColor = vec4(mix(col, refl, clamp(fr, 0.0, most)), 0.94);
#include <fog_fragment>
}` });
  m.userData.u = u; return m;
}
