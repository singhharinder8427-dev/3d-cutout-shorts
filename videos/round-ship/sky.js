// Light, sky and sea, all on film time. Summer day -> open sea -> low polar sun -> midnight sun -> polar night with aurora -> sunrise -> the same summer day.
import { cloudSprites, LIT, paintedTexture, blendKeepAlpha, normalTex, softSprite, fbm } from 'cutout';
import * as THREE from 'three';
import { clamp01, hash, lerp, M, noRay, sm, TAU, track, V, W } from './base.js';
import { EV, haze, heaveSea, ship } from './map.js';

const C = (h) => new THREE.Color(h);
//            zenith     horizon    glow      sun colour  sun  hemi sky   ground   hemi  sea deep  sea light  fog
const LOOK = {
  day:   ['#2f78d0', '#c6e2f4', '#fff6dc', '#fff6e6', 2.0, '#c0d6f6', '#8f9a74', 1.65, '#0f4f5c', '#5fb0b0', 0.0016],
  sea:   ['#2c70c4', '#bcd9ea', '#fff6dc', '#fff6e8', 2.0, '#c0d6f6', '#86a0a8', 1.6, '#0d4a66', '#4aa3b2', 0.0022],
  low:   ['#4a86cc', '#f1dfc4', '#ffdf9e', '#ffe6bc', 2.0, '#b2c8f0', '#b9c6d8', 1.2, '#123f58', '#5d9db4', 0.0024],
  mid:   ['#5583c6', '#f3cdb0', '#ffc988', '#ffdcae', 1.95, '#a9bfee', '#b4bfda', 1.15, '#12364f', '#6d93b0', 0.0026],
  night: ['#071434', '#234a78', '#5f8fd0', '#a9c2ff', 1.5, '#86a6ea', '#5f78b4', 1.75, '#071a30', '#234a68', 0.0034],
  dawn:  ['#4d74b8', '#f6cbbb', '#ffd9a8', '#ffd9bc', 1.75, '#a8bbe8', '#a9b0cc', 1.15, '#143a54', '#7fa0b6', 0.0030],
};
const PLAN = [[0, 'day'], [W(76), 'day'], [W(99), 'sea'], [W(127), 'sea'], [W(132), 'low'], [W(144), 'low'], [W(150), 'mid'], [W(188), 'mid'], [W(196), 'night'], [W(213) + 0.15, 'night'], [W(216), 'dawn'], [W(221), 'dawn'], [W(226), 'day']];
const mix = [C('#000'), C('#000'), C('#000'), C('#000'), 0, C('#000'), C('#000'), 0, C('#000'), C('#000'), 0];
/** The look of the light at T: colours and numbers in the order of LOOK. */
export function lookAt(T) { let i = 0; while (i + 1 < PLAN.length && PLAN[i + 1][0] <= T) i++; const a = LOOK[PLAN[i][1]], b = LOOK[(PLAN[i + 1] || PLAN[i])[1]], u = PLAN[i + 1] ? sm(PLAN[i][0], PLAN[i + 1][0], T) : 0; a.forEach((v, k) => { if (typeof v === 'number') mix[k] = lerp(v, b[k], u); else mix[k].set(v).lerp(tmp.set(b[k]), u); }); return mix; }
const tmp = C('#000');
/** Toward the sun (or the moon). It stands east of north by day, then goes round low in the north: midnight sun. */
const DIR = track([[0, [0.32, 0.74, -0.58]], [W(128), [0.32, 0.74, -0.58]], [W(133), [-0.52, 0.40, -0.66]], [W(144), [-0.50, 0.38, -0.68]], [W(149), [0.56, 0.36, -0.66]], [W(188), [0.60, 0.38, -0.62]], [W(196), [0.45, 0.62, -0.62]], [W(213), [0.45, 0.62, -0.62]], [W(216), [0.66, 0.30, -0.62]], [W(222), [0.66, 0.36, -0.60]], [W(228), [0.32, 0.74, -0.58]]]);
export const sunDir = (T, v = V(0, 0, 0)) => v.set(...DIR(T)).normalize();
export const night = (T) => sm(W(189), W(196), T) * (1 - sm(W(213) + 0.15, W(216), T));

export function sky(w, api) {
  const s = w.scene, U = { top: { value: C('#000') }, hor: { value: C('#000') }, glow: { value: C('#000') }, sun: { value: V(0, 1, 0) }, uN: { value: 0 }, uT: { value: 0 }, uH: { value: 0 }, fogC: { value: s.fog ? s.fog.color : C('#000') } };
  const dome = noRay(new THREE.Mesh(new THREE.SphereGeometry(700, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; }',
    fragmentShader: `uniform vec3 top, hor, glow, sun, fogC; uniform float uN, uT, uH; varying vec3 vD;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0); vec3 c = mix(hor, top, pow(smoothstep(0.0, 0.62, y), 0.72)); float s = max(dot(d, normalize(sun)), 0.0);
  c += glow * (0.55 * pow(s, 340.0) * 6.0 + 0.22 * pow(s, 22.0) + 0.16 * pow(s, 5.0) * (1.0 - y)) * (1.0 - 0.75 * uN); c = mix(c, vec3(1.0, 0.98, 0.9) * 1.6, smoothstep(0.9993, 0.9996, s) * (1.0 - uN * 0.2));
  if (uN > 0.0) { vec2 g = vec2(atan(d.x, d.z) * 90.0, d.y * 170.0), i = floor(g); float r = h(i); vec2 f = fract(g) - 0.5 - 0.6 * (vec2(h(i + 3.1), h(i + 7.7)) - 0.5); float st = step(0.955, r) * smoothstep(0.17, 0.0, length(f)) * (0.6 + 0.4 * sin(uT * (2.0 + 5.0 * h(i + 1.3)) + r * 90.0)); c += uN * st * vec3(0.85, 0.92, 1.0) * smoothstep(0.03, 0.2, d.y);
    // three curtains of green light that wave slowly; rays in them; violet at the top
    float a = atan(d.x, d.z); for (int k = 0; k < 3; k++) { float q = float(k), base = 0.20 + 0.13 * q + 0.075 * sin(a * (2.0 + q) + uT * 0.35 + q * 2.1) + 0.03 * sin(a * 7.0 - uT * 0.6 + q); float t = (d.y - base) / (0.24 + 0.05 * q); float ray = 0.55 + 0.45 * n(vec2(a * 34.0 + uT * 0.8 + q * 9.0, q * 5.0)); float body = smoothstep(0.0, 0.06, t) * exp(-max(t, 0.0) * 3.4) * ray * (0.65 + 0.35 * sin(a * 3.0 + q * 1.7 + uT * 0.5)); c += uN * body * mix(vec3(0.16, 1.0, 0.52), vec3(0.55, 0.32, 0.95), smoothstep(0.25, 0.95, t)) * (0.85 - 0.17 * q); } }
  c = mix(c, fogC, 1.0 - pow(1.0 - clamp(uH, 0.0, 1.0), 4.0)); gl_FragColor = vec4(c, 0.0); }` }))); dome.name = 'sky'; dome.renderOrder = -10; dome.frustumCulled = false; s.add(dome);
  s.fog = new THREE.FogExp2('#cfe0ee', 0.002);
  const sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.userData.dir = V(0, 1, 0); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; s.add(sun, sun.target); const hemi = new THREE.HemisphereLight('#fff', '#888', 1); s.add(hemi); w.sun = sun; w.grade = 'exterior'; api.sun = sun;
  // clouds: big soft ones, far round the horizon; they drift, and fade for the night and in the haze
  const puffs = noRay(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex2(), transparent: true, depthWrite: false, fog: false, opacity: 0.9 }), 34)); blendKeepAlpha(puffs.material); puffs.name = 'clouds'; puffs.renderOrder = -9; puffs.frustumCulled = false; puffs.userData.flies = true; s.add(puffs); const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  api.steps.push((T, ww) => { const L = lookAt(T), nn = night(T), hz = haze(T); dome.position.copy(ww.camera.position); U.top.value.copy(L[0]); U.hor.value.copy(L[1]); U.glow.value.copy(L[2]); sunDir(T, U.sun.value); U.uN.value = nn; U.uT.value = T; U.uH.value = hz; s.fog.color.copy(L[1]).lerp(tmp.copy(L[0]), 0.12); U.fogC.value.copy(s.fog.color); s.fog.density = L[10] + 0.03 * hz;
    sunDir(T, sun.userData.dir); sun.color.copy(L[3]); sun.intensity = L[4] * LIT.daylight.sunK; hemi.color.copy(L[5]); hemi.groundColor.copy(L[6]); hemi.intensity = L[7];
    puffs.material.opacity = 0.92 * (1 - nn) * (1 - 0.7 * hz) * (1 - 0.45 * sm(W(131), W(136), T) * (1 - sm(W(224), W(228), T))); puffs.visible = puffs.material.opacity > 0.01; puffs.material.color.copy(L[2]).lerp(tmp.set('#ffffff'), 0.72);
    for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU + 0.12 * hash(i, 2) + T * 0.0016, el = 0.07 + 0.42 * hash(i, 3) ** 1.7, R = 560, wd = 120 + 170 * hash(i, 4); e.set(0, a + Math.PI, 0); q.setFromEuler(e); mx.compose(V(ww.camera.position.x + Math.sin(a) * R * Math.cos(el), ww.camera.position.y + R * Math.sin(el), ww.camera.position.z + Math.cos(a) * R * Math.cos(el)), q, V(wd * (i % 2 ? 1 : -1), wd * (0.3 + 0.14 * hash(i, 6)), 1)); puffs.setMatrixAt(i, mx); } puffs.instanceMatrix.needsUpdate = true; });
}
const cloudTex2 = () => paintedTexture('rs-cloud', 512, 256, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const u = hash(i, 1), x = w * (0.12 + 0.76 * u), top = 0.72 - 0.42 * Math.sin(Math.PI * u) * (0.55 + 0.45 * hash(i, 2)), y = h * lerp(top, 0.78, hash(i, 3)), r = 16 + 34 * hash(i, 4) * Math.sin(Math.PI * u); const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.3, 0, x, y, r); const c = Math.round(lerp(255, 214, clamp01((y / h - 0.4) * 2.2))); g.addColorStop(0, `rgba(${c},${c + 2 > 255 ? 255 : c + 2},255,0.5)`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } }, { repeat: false });

// ================================================================ the sea
export const ripple = () => normalTex('rs-ripple', 256, (x, y) => fbm(x * 8, y * 8, 5, 4) * 0.7 + 0.3 * Math.sin((x * 6 + fbm(x * 4, y * 4, 9, 2)) * TAU), 3);
/** Height of the sea at (x, z): the same numbers move the water, the ships and the floes. */
export const seaY = (T, x, z) => { const a = heaveSea(T); return a * (0.30 * Math.sin(x * 0.22 + z * 0.33 + T * 1.6) + 0.2 * Math.sin(-x * 0.41 + z * 0.24 + T * 2.1) + 0.12 * Math.sin(x * 0.8 - z * 0.7 + T * 2.9)); };
export function sea(w, api) {
  const n = 170, g = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * (14 * Math.abs(v) + 486 * Math.abs(v) ** 3.6); p.setXYZ(i, f(p.getX(i)), 0, f(p.getZ(i))); }
  const U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tR: { value: ripple() }, deep: { value: C('#000') }, light: { value: C('#000') }, top: { value: C('#000') }, hor: { value: C('#000') }, sunC: { value: C('#fff') }, sun: { value: V(0, 1, 0) }, uT: { value: 0 }, amp: { value: 0 }, flow: { value: new THREE.Vector2() }, hull: { value: new THREE.Vector4(0, 0, 0, 1) }, hull2: { value: new THREE.Vector4(-9.7, 0, 0, 1) }, ring: { value: new THREE.Vector4(0, 0, 0, 0) }, tM: api.mirror.tex, mK: api.mirror.k, tMat: { value: api.mirror.matrix }, glit: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, fog: true, vertexShader: `uniform float uT, amp; uniform mat4 tMat; uniform vec4 ring; varying vec3 vP; varying vec4 vM; varying float vH;
#include <fog_pars_vertex>
void main(){ vec3 q = position; float h = amp * (0.30 * sin(q.x * 0.22 + q.z * 0.33 + uT * 1.6) + 0.2 * sin(-q.x * 0.41 + q.z * 0.24 + uT * 2.1) + 0.12 * sin(q.x * 0.8 - q.z * 0.7 + uT * 2.9)); float r = length(q.xz - ring.xy); h += ring.w * exp(-pow((r - ring.z) / 1.5, 2.0)) * smoothstep(0.5, 3.0, r); h *= smoothstep(260.0, 60.0, length(q.xz)); q.y += h; vH = h; vec4 wp = modelMatrix * vec4(q, 1.0); vP = wp.xyz; vM = tMat * wp; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform sampler2D tR, tM; uniform vec3 deep, light, top, hor, sunC, sun; uniform float uT, amp, mK, glit; uniform vec2 flow; uniform vec4 hull, hull2, ring; varying vec3 vP; varying vec4 vM; varying float vH;
#include <fog_pars_fragment>
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float edge(vec4 h, float hw, float hl){ vec2 q = (vP.xz - h.xy) / vec2(hw, hl); return (length(vec2(q.x, sign(q.y) * pow(abs(q.y), 1.25))) - 1.0) * hw; }
void main(){ vec2 g = vP.xz + flow; float dist = length(vP - cameraPosition), far = smoothstep(18.0, 130.0, dist); vec2 a = texture2D(tR, g * 0.21 + vec2(uT * 0.035, uT * 0.02)).rg + texture2D(tR, g * 0.085 - vec2(uT * 0.018, uT * 0.03)).rg - 1.0; vec2 b = texture2D(tR, g * 0.017 + uT * 0.006).rg - 0.5; vec2 nn = (a * (0.16 + 0.42 * amp) + b * (0.12 + 0.3 * amp)) * mix(1.0, 0.35, far); vec3 N = normalize(vec3(nn.x, 1.0, nn.y)), V = normalize(cameraPosition - vP); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.2); vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 rs = mix(hor, top, pow(smoothstep(0.0, 0.62, R.y), 0.72));
  if (mK > 0.5) { vec2 uv = vM.xy / vM.w + nn * vec2(0.10, 0.16); rs = mix(rs, texture2D(tM, clamp(uv, 0.002, 0.998)).rgb, 0.92); fr = min(1.0, fr * 1.25 + 0.10); }
  vec3 base = mix(deep, light, clamp(0.30 + 0.5 * nn.x + 0.9 * vH + 0.25 * pow(1.0 - max(V.y, 0.0), 2.0), 0.0, 1.0)); vec3 c = mix(base, rs, clamp(fr, 0.0, 1.0)); vec3 H = normalize(V + normalize(sun)); c += sunC * glit * pow(max(dot(N, H), 0.0), 420.0) * 2.2 * (1.0 - 0.5 * far);
  float f = ns(g * 1.6) * 0.55 + ns(g * 4.1 + 3.0) * 0.30 + ns(g * 9.0) * 0.15, foam = smoothstep(0.66, 0.80, f + 0.55 * vH * amp + 0.05 * amp) * smoothstep(0.12, 0.35, amp) * (1.0 - 0.7 * far);
  float e1 = edge(hull, 4.05, 8.6), e2 = edge(hull2, 2.3, 10.2); foam = max(foam, hull.w * smoothstep(0.75 + 0.7 * hull.z, 0.0, abs(e1 - 0.1)) * smoothstep(0.30, 0.62, f)); foam = max(foam, hull2.w * smoothstep(0.75 + 0.7 * hull2.z, 0.0, abs(e2 - 0.1)) * smoothstep(0.30, 0.62, f));
  float wk = hull.z * smoothstep(4.2, 1.0, abs(vP.x - hull.x)) * smoothstep(5.0, 10.0, (vP.z - hull.y)) * exp(-max(0.0, vP.z - hull.y - 9.0) * 0.045), w2 = hull2.z * hull2.w * smoothstep(2.6, 0.6, abs(vP.x - hull2.x)) * smoothstep(6.0, 11.0, vP.z - hull2.y) * exp(-max(0.0, vP.z - hull2.y - 10.0) * 0.045); foam = max(foam, max(wk, w2) * smoothstep(0.34, 0.60, f));
  float r = length(vP.xz - ring.xy); foam = max(foam, clamp(ring.w * 1.4, 0.0, 1.0) * smoothstep(2.4, 0.2, abs(r - ring.z)) * smoothstep(0.30, 0.55, f)); foam = max(foam, clamp(ring.w, 0.0, 1.0) * step(r, ring.z) * smoothstep(0.52, 0.70, f) * 0.8);
  c = mix(c, vec3(0.93, 0.97, 0.98) * mix(vec3(1.0), hor + 0.25, 0.4), clamp(foam, 0.0, 1.0) * 0.92); gl_FragColor = vec4(c, 0.0);
#include <fog_fragment>
}` }); Object.assign(U.tM, api.mirror.tex); U.tM = api.mirror.tex; U.mK = api.mirror.k;
  const o = new THREE.Mesh(g, m); o.name = 'sea'; o.frustumCulled = false; o.receiveShadow = false; o.userData.terrain = true; o.userData.openings = true; w.scene.add(o); api.sea = o; api.mirror.hide.push(o);
  api.steps.push((T) => { const L = lookAt(T), S = ship(T); U.deep.value.copy(L[8]); U.light.value.copy(L[9]); U.top.value.copy(L[0]); U.hor.value.copy(L[1]); U.sunC.value.copy(L[3]); sunDir(T, U.sun.value); U.uT.value = T; U.amp.value = heaveSea(T); U.glit.value = 1 - 0.6 * night(T);
    const sail = sm(EV.sail, EV.sail + 3, T) * (1 - sm(W(129), W(131), T)), home = sm(EV.home, EV.home + 0.4, T) * (1 - sm(EV.dock - 0.5, EV.dock, T)), run = sm(EV.bow, EV.bow + 0.3, T) * (1 - sm(EV.bow + 1.4, EV.bow + 3.2, T)), fl = (t) => 7 * Math.max(0, Math.min(t, W(131)) - EV.sail) - 7 * Math.max(0, Math.min(t, EV.dock) - EV.home); U.flow.value.set(0, -fl(T)); U.hull.value.set(0, S.z, Math.max(sail, run, home * 0.01), 0.35 + 0.65 * Math.max(sail, run, home)); });
  api.seaU = U; return o;
}
void M; void softSprite; void cloudSprites; void clamp01;
