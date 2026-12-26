// Inside the cow: a ribbed throat that opens into the second stomach, a glowing hall with honeycomb walls. Local space: the lens enters at the origin
// and travels along -z. inside() -> Group; userData.set({ sq, heart, tip, push, tilt }) and userData.C = the hall's centre, R = its radii.
import * as THREE from 'three';
import { glow } from 'cutout';
import { hash, lerp, noRay, SD, sm, V } from './base.js';
export const C = V(0, -0.1, -3.9), R = [1.5, 1.28, 1.5];
const prof = (z) => { const th = 0.066 + 0.166 * sm(0, -0.75, z) + 0.05 * sm(-0.8, -2.0, z), dz = (z - C.z) / R[2], hall = Math.abs(dz) < 1 ? Math.sqrt(1 - dz * dz) : 0; return z > -2.35 ? Math.max(th, lerp(th, hall * 1.35, sm(-2.2, -3.1, z))) : Math.max(th * sm(-2.9, -2.4, z), hall * 1.35); };
const FRAG = `uniform vec3 uC, uR, uTip, uLamp; uniform float uSq, uHeart, uPush, uT, uCalm, uSeen; varying vec3 vP; varying vec3 vW; varying vec3 vN;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p){ return mix(n2(p.xy + 7.0 * floor(p.z)), n2(p.xy + 7.0 * floor(p.z) + 7.0), smoothstep(0.0, 1.0, fract(p.z))); }
// staggered cells on a sphere: rows of latitude, each with its own count, F1 and F2 to the nearest centres
vec3 cells(vec3 d){ const float N = 15.0; float la = asin(clamp(d.y, -1.0, 1.0)), row = la / 3.14159265 * N; float f1 = 9.0, f2 = 9.0, id = 0.0; float r0 = floor(row);
  for (int j = -1; j <= 2; j++) { float r = r0 + float(j), l = (r + 0.5) / N * 3.14159265, n = max(3.0, floor(2.0 * N * cos(l) * 0.866)); float lo = atan(d.x, d.z) / 6.2831853 * n + (mod(r, 2.0) < 0.5 ? 0.5 : 0.0);
    for (int i = 0; i <= 1; i++) { float c = floor(lo) + float(i); vec2 jit = (vec2(h1(vec2(mod(c, n), r)), h1(vec2(r, mod(c, n) + 9.0))) - 0.5) * 0.26; float a = (c + jit.x - (mod(r, 2.0) < 0.5 ? 0.5 : 0.0)) / n * 6.2831853, b = l + jit.y * 0.2; vec3 q = vec3(cos(b) * sin(a), sin(b), cos(b) * cos(a)); float e = distance(q, d) * N * 0.5; if (e < f1) { f2 = f1; f1 = e; id = h1(vec2(mod(c, n), r + 3.0)); } else if (e < f2) f2 = e; } }
  return vec3(f1, f2, id); }
float ridge(vec3 d){ vec3 c = cells(d); float e = (c.y - c.x) + 0.05 * (n3(d * 34.0) - 0.5); return 1.0 - smoothstep(0.02, 0.3, e); }
float heartS(vec2 p){ p.y -= 0.02; p.x += 0.10 * p.y; p.x = abs(p.x); p *= 1.0; if (p.y + p.x > 1.0) return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
void main(){
  vec3 q = (vP - uC) / uR, d = normalize(q); float hall = smoothstep(-2.35, -2.95, vP.z);
  vec3 N = normalize(vN); vec3 Vv = normalize(cameraPosition - vW); if (dot(N, Vv) < 0.0) N = -N;
  vec3 col; float wetS = 0.0;
  float dist = length(cameraPosition - vW);
  // ---- the hall
  float e = 0.012; vec3 t1 = normalize(cross(d, vec3(0.02, 1.0, 0.03))), t2 = cross(d, t1); vec3 cc = cells(d); float r0 = ridge(d), rx = ridge(normalize(d + t1 * e)), ry = ridge(normalize(d + t2 * e));
  vec3 inn = -d; vec3 hn = normalize(inn - t1 * (rx - r0) * 1.5 - t2 * (ry - r0) * 1.5);
  float floorN = n3(d * 60.0), pap = smoothstep(0.55, 0.9, n3(d * 95.0));
  vec3 deep = mix(vec3(0.34, 0.045, 0.075), vec3(0.50, 0.10, 0.09), cc.z), rim = mix(vec3(1.0, 0.50, 0.28), vec3(1.0, 0.64, 0.42), n3(d * 9.0));
  vec3 L1 = normalize(uLamp - vW), H = normalize(L1 + Vv);
  float dif = 0.35 + 0.65 * max(0.0, dot(hn, L1)), at = 1.0 / (1.0 + 0.16 * dot(uLamp - vW, uLamp - vW));
  vec3 hc = mix(deep * (0.8 + 0.5 * floorN + 0.7 * pap), rim, r0); hc *= dif * (0.55 + 1.1 * at) * mix(0.72 + 0.5 * smoothstep(0.0, 0.7, cc.x), 1.0, r0);
  wetS = pow(max(0.0, dot(hn, H)), 60.0) * (0.3 + 0.9 * r0) * at * 1.6 + pow(max(0.0, dot(hn, normalize(vec3(-0.3, 0.8, 0.5) + Vv))), 40.0) * 0.18;
  hc += vec3(1.0, 0.36, 0.14) * 0.16 * pow(1.0 - max(0.0, dot(hn, Vv)), 2.0); hc *= 0.62 + 0.5 * smoothstep(-1.0, 0.7, d.y);
  // the heart beating behind the thin far wall
  if (d.z < -0.2) { vec2 p = d.xy / -d.z; float beat = 1.0 + 0.09 * uHeart; vec2 hp = (p - vec2(0.03, -0.12)) / (0.43 * beat); float s = heartS(hp), body = 1.0 - smoothstep(-0.12, 0.05, s), halo = exp(-max(0.0, s) * 5.0); float vein = 1.0 - smoothstep(0.0, 0.05, abs(n2(hp * 5.0 + 3.0) - 0.5)); float far = smoothstep(-0.2, -0.6, d.z);
    float sn = far * uSeen, edge = exp(-pow(s * 13.0, 2.0)); hc *= mix(vec3(1.0), vec3(0.50, 0.40, 0.46), sn * (1.0 - body) * 0.9); hc = mix(hc, vec3(0.80 + 0.45 * uHeart, 0.012, 0.03) * (0.72 + 0.4 * smoothstep(0.1, -0.45, s)) * mix(1.0, 1.25, r0) + vec3(0.32, 0.09, 0.06) * r0, sn * body * 0.94); hc += sn * (vec3(1.0, 0.10, 0.08) * (0.22 + 0.5 * uHeart) * halo * (1.0 - body) + vec3(1.0, 0.42, 0.30) * edge * 0.35); hc -= sn * body * vein * vec3(0.30, 0.0, 0.0) * 0.8; }
  // the wire's point pressing into the wall
  float td = distance(vP, uTip); hc += uPush * (vec3(1.0, 0.75, 0.35) * 0.9 * exp(-td * td * 90.0) + vec3(0.8, 0.05, 0.05) * 0.9 * exp(-pow((td - 0.22 - 0.05 * uPush) * 11.0, 2.0)));
  // ---- the throat: soft pink rings with lengthwise folds
  float a = atan(vP.y - uC.y * smoothstep(0.0, -3.0, vP.z), vP.x), fold = 0.5 + 0.5 * sin(a * 9.0 + 2.0 * n2(vec2(a * 2.0, vP.z * 3.0))), ring = 0.5 + 0.5 * sin(vP.z * 34.0 + 1.6 * n2(vec2(a * 3.0, vP.z * 2.0)) - uT * 6.0);
  vec3 tc = mix(vec3(0.42, 0.05, 0.09), vec3(0.96, 0.42, 0.40), 0.25 + 0.45 * ring + 0.3 * fold); float ld = max(0.0, dot(N, normalize(uLamp - vW))); tc *= (0.28 + 0.9 * ld) * (0.35 + 1.5 / (1.0 + 2.2 * dist * dist) + 0.35 * smoothstep(-1.0, -2.4, vP.z)); tc += pow(max(0.0, dot(N, normalize(normalize(uLamp - vW) + Vv))), 40.0) * 0.5 * ring;
  tc *= mix(0.55, 1.0, smoothstep(0.0, -0.45, vP.z));
  col = mix(tc, hc + wetS, hall); gl_FragColor = vec4(col, clamp(uPush * exp(-td * td * 120.0) * 0.8 + wetS * 0.12, 0.0, 1.0)); }`;
/** straw: how much loose hay lies in the hall. */
export function inside({ straw = 340, floaty = 46, seed = 1, calm = false, only = false } = {}) {
  const g = new THREE.Group(), NZ = 220, NA = 128, p = [], id = []; for (let i = 0; i <= NZ; i++) { const u = i / NZ, z = u < 0.4 ? lerp(0.24, -2.45, u / 0.4) : C.z + R[2] * Math.cos(lerp(0.25, Math.PI, (u - 0.4) / 0.6)); const r = prof(Math.min(0, z)), cy = C.y * sm(0, -3, z); for (let j = 0; j <= NA; j++) { const a = (j / NA) * Math.PI * 2, k = lerp(1, 0, sm(-2.4, -3, z)), rx = lerp(r, r * (R[0] / 1.35), 1 - k), ry = lerp(r * 0.92, r * (R[1] / 1.35), 1 - k), fo = 1 + 0.07 * k * Math.sin(a * 9 + z * 3); p.push(Math.cos(a) * rx * fo, cy + Math.sin(a) * ry * fo, z); } }
  for (let i = only ? Math.round(NZ * 0.46) : 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(id); geo.computeVertexNormals();
  const U = { uC: { value: C.clone() }, uR: { value: V(...R) }, uTip: { value: V(0, 0, -9) }, uLamp: { value: V(0, 0, 0) }, uSq: { value: 0 }, uHeart: { value: 0 }, uPush: { value: 0 }, uT: { value: 0 }, uCalm: { value: calm ? 1 : 0 }, uSeen: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, fragmentShader: FRAG, vertexShader: `uniform vec3 uC, uTip; uniform float uSq, uPush, uT; varying vec3 vP, vW, vN; void main(){ vP = position; { float rk = 0.8 * cos(position.z * 34.0 - uT * 6.0) * smoothstep(-0.3, -0.7, position.z) * (1.0 - smoothstep(-2.0, -2.4, position.z) ); vN = mat3(modelMatrix) * normalize(normal + vec3(0.0, 0.0, 1.0) * rk * 0.5); } vec3 q = position - uC; float hall = smoothstep(-2.4, -3.0, position.z), a = atan(q.y, q.x); q *= 1.0 - hall * uSq * vec3(0.24 + 0.05 * sin(a * 3.0 + uT), 0.2 + 0.05 * sin(a * 2.0 + 1.0), 0.10); vec3 t = uC + q; vec3 d = position - uTip; t.z -= uPush * 0.2 * exp(-dot(d, d) * 26.0); if (position.z > -2.4 && position.z < -0.3) { float rg = 1.0 + 0.06 * sin(position.z * 34.0 - uT * 6.0) * smoothstep(-0.3, -0.7, position.z); t.xy = (t.xy - vec2(0.0, uC.y * smoothstep(0.0, -3.0, position.z))) * rg + vec2(0.0, uC.y * smoothstep(0.0, -3.0, position.z)); } vec4 w = modelMatrix * vec4(t, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }` });
  const wall = noRay(new THREE.Mesh(geo, mat)); wall.frustumCulled = false; wall.userData.openings = true; g.add(wall);
  // hay: a soft heap on the floor, a few straws adrift in the warm air
  const sg = new THREE.CylinderGeometry(0.0085, 0.0065, 1, 5), sm2 = SD('#ffffff', { roughness: 0.8 }), n = straw, S = new THREE.InstancedMesh(sg, sm2, n + floaty), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cl = new THREE.Color(); S.frustumCulled = false; S.castShadow = S.receiveShadow = true; S.userData.openings = true; g.add(noRay(S)); for (let i = 0; i < n + floaty; i++) S.setColorAt(i, cl.set(['#e8b84a', '#d8a038', '#f2cf74', '#b8b04a', '#c88a34'][i % 5]));
  const heap = Array.from({ length: n }, (_, i) => { const a = hash(i, seed) * 6.283, r = Math.sqrt(hash(i, seed + 1)) * 1.02, x = Math.cos(a) * r, z = Math.sin(a) * r, y = -R[1] * Math.sqrt(Math.max(0.05, 1 - (r * r) / 2.1)) + 0.05 + 0.24 * hash(i, seed + 2) * (1 - r * 0.6); return [x, y, z, hash(i, seed + 3) * 6.283, 1.25 + 0.6 * (hash(i, seed + 4) - 0.5), 0.2 + 0.32 * hash(i, seed + 5)]; });
  const lamp = V(0, 0, 0), wp = V(0, 0, 0); let P = {};
  const set = (o = {}) => { P = { t: 0, sq: 0, heart: 0, tip: null, push: 0, tilt: 0, seen: 1, camera: null, kick: 0, ...o }; U.uSq.value = P.sq; U.uHeart.value = P.heart; U.uPush.value = P.push; U.uT.value = P.t; U.uSeen.value = P.seen; if (P.tip) U.uTip.value.copy(P.tip); g.updateMatrixWorld(true); if (P.camera) { wp.copy(P.camera.position); lamp.copy(wp).add(V(-0.12, 0.2, 0.05)); } const hallK = P.camera ? sm(1.0, 3.0, g.worldToLocal(wp.clone()).z * -1) : 1; U.uLamp.value.copy(lamp).lerp(g.localToWorld(V(-0.45, 0.62, C.z + 0.5)), hallK * 0.75);
    for (let i = 0; i < n; i++) { const [x, y, z, a, b, l] = heap[i], sl = P.tilt * (0.6 + 0.8 * hash(i, 31)), k = 1 - P.sq * 0.2, jump = P.kick * 0.25 * hash(i, 33); q.setFromEuler(e.set(b, a + 0.2 * sl, 0, 'YXZ')); mx.compose(V(C.x + x * k, C.y + y * (1 - 0.18 * P.sq) + 0.35 * Math.max(0, sl) * (z + 0.6) * 0.6 + jump, C.z + z * k + sl * 0.7), q, V(1, l, 1)); S.setMatrixAt(i, mx); }
    const eye = P.camera ? g.worldToLocal(P.camera.position.clone()) : null;      // no straw across the lens
    for (let i = 0; i < floaty; i++) { const h = (k) => hash(i, 50 + k), u = (h(1) + P.t * (0.05 + 0.05 * h(2))) % 1, a = h(3) * 6.283 + P.t * 0.25 * (h(4) - 0.5), r = 0.35 + 0.75 * h(5); q.setFromEuler(e.set(P.t * (0.6 + h(6)) + 6 * h(7), P.t * (0.4 + h(8)), 6 * h(9))); const at = V(C.x + Math.cos(a) * r, C.y + lerp(0.85, -0.95, u), C.z + Math.sin(a) * r * 0.9 + P.tilt * 0.5), s = Math.min(1, 8 * u, 8 * (1 - u)) * (eye ? sm(0.75, 1.25, at.distanceTo(eye)) : 1) + 1e-3; const tk = Math.min(1, 3 * s); mx.compose(at, q, V(tk, (0.12 + 0.12 * h(10)) * s, tk)); S.setMatrixAt(n + i, mx); } S.instanceMatrix.needsUpdate = true; };
  set(); g.userData = { set, U, C, R, wall }; return g;
}
void glow;
