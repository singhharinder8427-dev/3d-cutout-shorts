// Props and the one connected world for "The Storm That Wouldn't Let You Fall". Units are metres, y is up, the lens looks toward -z.
// A tower: jet and dark blue sky on top (95 m), a storm cloud (80 down to 22 m) with a hollow, lit heart, then pine trees, a road and a parked car.
// Everything that moves is a pure function of film time T.
import * as THREE from 'three';
import { addDaylight, barkMat, cloudTex, blendKeepAlpha, chromeMaterial, colorTex, fbm, foliageMat, glow, grassTufts, merge, paintedTexture, pineBranchTex, plant, realPine, rng, roundedBox, softSprite, taperTube } from 'cutout';
import { billowTex, box, clamp01, cyl, hash, Kit, lerp, M, SD, sm, smoke, TAU, track, tubeX, V, wellFire } from './base.js';

export { box, burst, clamp01, cyl, hash, Kit, lerp, M, sandRing, SD, sm, smoke, steam, TAU, track, V, wellFire } from './base.js';
export const JET_Y = 96, TOP = 80, BASE = 22;                          // his chest in the cockpit, the cloud's top and floor
const C = (h) => new THREE.Color(h);
/** Piecewise colour of film time. */
export const ctrack = (keys) => { const K = keys.map(([t, c]) => [t, C(c)]), o = new THREE.Color(); return (T) => { if (T <= K[0][0]) return o.copy(K[0][1]); for (let i = 1; i < K.length; i++) if (T < K[i][0]) return o.lerpColors(K[i - 1][1], K[i][1], sm(K[i - 1][0], K[i][0], T)); return o.copy(K[K.length - 1][1]); }; };
const noRay = (m) => { m.traverse((o) => { o.raycast = () => {}; }); return m; };
export const N3 = `
float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float f3(vec3 p){ return 0.52 * n3(p) + 0.28 * n3(p * 2.07 + 11.3) + 0.2 * n3(p * 4.31 + 5.1); }`;

// ================================================================ the sky all round: high altitude, the inside of the storm, an evening
export function skyDome() {
  const u = { hi: { value: 1 }, inn: { value: 0 }, eve: { value: 0 }, hole: { value: 0 }, flash: { value: 0 }, T: { value: 0 }, holeDir: { value: V(0, -1, 0) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform float hi, inn, eve, hole, flash, T; uniform vec3 holeDir; varying vec3 vD; ${N3}
      vec3 land(vec2 q, float haze, float wet){ float e = wet + f3(vec3(q * 0.9, 3.0)) + 0.25 * f3(vec3(q * 4.0, 9.0)), sea = smoothstep(0.60, 0.585, e);
        vec2 c = floor(q * 9.0 + 0.6 * f3(vec3(q * 2.0, 1.0))); float r = h31(vec3(c, 4.0)); vec3 fld = mix(vec3(0.07, 0.17, 0.05), vec3(0.24, 0.25, 0.09), r); fld = mix(fld, vec3(0.05, 0.13, 0.05), smoothstep(0.45, 0.6, f3(vec3(q * 3.0, 7.0))));
        vec3 g = mix(fld, vec3(0.02, 0.10, 0.24), sea); g = mix(g, vec3(0.45, 0.40, 0.26), smoothstep(0.02, 0.0, abs(e - 0.593)) * 0.8); float cl = smoothstep(0.56, 0.75, f3(vec3(q * 2.6 + 4.0, 21.0))); g = mix(g, vec3(0.75, 0.8, 0.88), cl * 0.75); return mix(g, vec3(0.30, 0.50, 0.80), haze); }
      void main(){ vec3 d = normalize(vD), col = vec3(0.0);
        if (hi > 0.001) { float R = 30.0, h = 0.95; vec3 o = vec3(0.0, R + h, 0.0); float b = dot(o, d), c = dot(o, o) - R * R, D = b * b - c; vec3 s;
          float dip = -0.247, e = d.y - dip; s = mix(vec3(0.42, 0.66, 0.95), vec3(0.055, 0.19, 0.56), smoothstep(0.0, 0.32, e)); s = mix(s, vec3(0.008, 0.022, 0.12), smoothstep(0.2, 0.95, e)); s += vec3(0.5, 0.55, 0.6) * exp(-max(e, 0.0) * 26.0);
          if (D > 0.0 && b < 0.0) { float t = -b - sqrt(D); vec3 p = o + d * t; float graze = clamp(t / 7.6, 0.0, 1.0); s = land(p.xz * 1.3 + vec2(0.35, 1.15), 0.12 + 0.88 * pow(graze, 1.7), 0.0); }
          col += s * hi; }
        if (inn > 0.001) { float n = f3(d * 3.0 + vec3(0.0, T * 0.05, 0.0)); vec3 s = mix(vec3(0.030, 0.034, 0.085), vec3(0.115, 0.105, 0.24), smoothstep(-0.7, 0.8, d.y + (n - 0.5) * 0.8)); s = mix(s, vec3(0.42, 0.24, 0.16), 0.55 * smoothstep(0.55, 0.0, abs(d.y + 0.1 + (n - 0.5) * 0.5))); s += flash * vec3(0.35, 0.5, 1.0) * (0.4 + n);
          float hk = hole * smoothstep(0.84, 0.92, dot(d, holeDir) + 0.05 * (n - 0.5)); if (hk > 0.0) { vec2 q = d.xz / max(0.1, -d.y); vec3 g = land(q * 2.4 + vec2(3.1, 0.4), 0.10, 0.10); s = mix(s, g * 1.5 + vec3(0.03, 0.05, 0.08), hk); }
          col += s * inn; }
        if (eve > 0.001) { float e = d.y; vec3 s = mix(vec3(1.0, 0.55, 0.20), vec3(0.86, 0.42, 0.34), smoothstep(0.0, 0.14, e)); s = mix(s, vec3(0.27, 0.33, 0.62), smoothstep(0.10, 0.45, e)); s = mix(s, vec3(0.10, 0.22, 0.55), smoothstep(0.4, 1.0, e)); vec3 sd = normalize(vec3(-0.62, 0.17, -0.77)); float sn = max(dot(d, sd), 0.0); s += vec3(1.0, 0.62, 0.25) * (0.5 * pow(sn, 10.0) + 2.0 * pow(sn, 900.0)); float st = smoothstep(0.52, 0.72, f3(vec3(d.x * 3.0, e * 17.0, d.z * 3.0))); s = mix(s, vec3(1.0, 0.72, 0.52), 0.55 * st * smoothstep(0.02, 0.1, e) * smoothstep(0.6, 0.2, e)); col += s * eve; }
        gl_FragColor = vec4(col, 0.0); }` });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1200, 48, 24), mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 'sky'; m.raycast = () => {};
  m.onBeforeRender = (r, s, cam) => { m.position.copy(cam.position); m.updateMatrixWorld(); }; m.userData.u = u; return m;
}

// ================================================================ the storm: cauliflower billows with a soft, ragged edge, lit from the sun and from inside
const puffGeos = [];
function puffGeo(v) {
  if (puffGeos[v]) return puffGeos[v]; const R = rng(40 + v * 7), parts = [], big = []; const n = 15, lobe = (x, y, z, r, d) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = p.getX(k) + x, b = p.getY(k) + y, c = p.getZ(k) + z, nn = 1 + 0.42 * (1 - Math.abs(2 * fbm(a * 4 + 9 * v + 30, b * 4 + c * 3.1 + 20, 31, 2) - 1) - 0.62); p.setXYZ(k, p.getX(k) * nn, p.getY(k) * nn, p.getZ(k) * nn); } parts.push(g.translate(x, y, z)); };
  for (let i = 0; i < n; i++) { const a = i * 2.399 + R() * 0.5, q = Math.sqrt(i / n), r = i ? 0.42 - 0.2 * q + 0.1 * R() : 0.62, y = (1 - q) * 0.42 + (R() - 0.5) * 0.36, P = [Math.cos(a) * q * 0.72, y, Math.sin(a) * q * 0.72, r]; big.push(P); lobe(...P, 3); }
  for (let i = 0; i < 40; i++) { const [x, y, z, r] = big[Math.floor(R() * n)], th = R() * TAU, u = -0.35 + 1.3 * R(), c = Math.min(1, u), h = Math.sqrt(Math.max(0, 1 - c * c)), k = r * 0.93; lobe(x + Math.cos(th) * h * k, y + c * k, z + Math.sin(th) * h * k, r * (0.34 + 0.3 * R()), 2); }
  const g = merge(parts.map((q) => { const o = q.index ? q.toNonIndexed() : q; o.deleteAttribute('uv'); return o; })); smoothNormals(g); return (puffGeos[v] = g);
}
/** Normals averaged over equal positions (icospheres come unindexed). */
function smoothNormals(g) { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = (i) => `${Math.round(p.getX(i) * 400)},${Math.round(p.getY(i) * 400)},${Math.round(p.getZ(i) * 400)}`; for (let i = 0; i < p.count; i++) { const k = key(i), a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a); } for (let i = 0; i < p.count; i++) { const a = m.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } }
/** Shared light of all cloud meshes (one set of uniforms, written once a frame). */
export const CU = { sunDir: { value: V(-0.4, 0.75, 0.5).normalize() }, lit: { value: C('#ffffff') }, shade: { value: C('#8fa6d6') }, deep: { value: C('#4a5a94') }, haze: { value: C('#bcd4f2') }, hazeK: { value: 0.006 }, heart: { value: C('#ffb070') }, heartK: { value: 0 }, bolt: { value: V(0, 60, -14) }, boltK: { value: 0 }, pit: { value: 0 }, pitAt: { value: V(0, 0, -3) }, T: { value: 0 } };
function cloudMat(o = {}) {
  const u = { ...CU, soft: { value: o.soft ?? 0.55 }, seed: { value: o.seed ?? 0 }, fade: { value: 1 }, tone: { value: o.tone ?? 1 } };
  const m = blendKeepAlpha(new THREE.ShaderMaterial({ uniforms: u, fog: false, side: THREE.FrontSide,
    vertexShader: 'varying vec3 vN, vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 sunDir, lit, shade, deep, haze, heart, bolt; uniform vec3 pitAt; uniform float pit, hazeK, heartK, boltK, T, soft, seed, fade, tone;  varying vec3 vN, vW; ${N3}
      float bl3(vec3 p){ return 1.0 - abs(2.0 * n3(p) - 1.0) + 0.45 * (1.0 - abs(2.0 * n3(p * 2.1 + 4.0) - 1.0)); }
      void main(){ vec3 q = vW * 0.34 + seed; q.y -= T * 0.08; float a = f3(q), b = f3(q * 2.6 + 7.7), c = f3(q * 6.5 + 3.1), dt = 0.62 * a + 0.26 * b + 0.12 * c; vec3 e = vec3(0.35, 0.0, 0.0); vec3 g0 = q * 3.4; float h0 = bl3(g0); vec3 gr = vec3(bl3(g0 + e.xyy), bl3(g0 + e.yxy), bl3(g0 + e.yyx)) - h0;
        vec3 V0 = cameraPosition - vW; float dist = length(V0); V0 /= dist; vec3 N = normalize(vN), n = normalize(N - 0.5 * (gr - dot(gr, N) * N) + 0.25 * (a - 0.5));
        float fr = dot(N, V0), k = dot(n, sunDir), l = smoothstep(-0.55, 1.05, k + 0.75 * (dt - 0.5)); float under = smoothstep(0.45, -0.8, n.y);
        vec3 col = mix(shade, lit, l * l * (1.6 - 0.6 * l)); col = mix(col, deep, 0.7 * under * (1.0 - 0.45 * l)); col *= tone * (0.84 + 0.24 * dt + 0.07 * h0); float pk = pit * smoothstep(34.0, 12.0, length(vW.xz - pitAt.xz) + 5.0 * (a - 0.5)) * smoothstep(91.0, 81.0, vW.y + 3.0 * a); col = mix(col, vec3(0.045, 0.055, 0.15) * (0.6 + 1.2 * l), pk);
        vec3 toH = normalize(vec3(-vW.x, (n3(vec3(vW.y * 0.09, 2.0, seed)) - 0.5) * 4.0, -vW.z)); float pocket = smoothstep(0.42, 0.78, n3(vec3(vW.y * 0.085 + 3.0, vW.x * 0.05, 1.7))); col += heart * heartK * smoothstep(-0.1, 1.0, dot(n, toH)) * (0.12 + 0.95 * pocket);
        vec3 bd = bolt - vW; float bl = length(bd); bd /= bl; col += vec3(0.45, 0.62, 1.0) * boltK * (0.35 + 0.65 * max(dot(n, bd), 0.0)) * 26.0 / (12.0 + bl * bl * 0.35);
        col = mix(haze, col, exp(-hazeK * max(dist - 3.0, 0.0)));
        float al = smoothstep(0.0, soft, fr * 1.05 + (dt - 0.55) * 0.9) * fade * smoothstep(0.6, 2.4, dist); if (al < 0.012) discard; gl_FragColor = vec4(col, al); }` }));
  m.depthWrite = false; return m;
}
/** One billow of radius r. The renderer sorts them back to front; `kind` picks when it is shown. */
export function billow(x, y, z, r, o = {}) { const m = new THREE.Mesh(puffGeo(Math.floor(hash(x, z) * 4)), cloudMat({ ...o, seed: hash(x + y, z) * 40 })); m.position.set(x, y, z); m.scale.set(r * (o.wide ?? 1), r * (o.flat ?? 0.92), r * (o.wide ?? 1)); m.rotation.set(0.5 * (hash(x, 5) - 0.5), hash(z, 6) * TAU, 0.5 * (hash(y, 7) - 0.5)); m.name = 'cloud'; m.raycast = () => {}; m.renderOrder = o.order ?? -3; return m; }

/** The storm: `top` (seen from above), `heart` (the walls of the hollow middle), `floor` (seen from the ground). */
export function storm() {
  const g = new THREE.Group(), top = new THREE.Group(), heart = new THREE.Group(), floor = new THREE.Group(); g.add(top, heart, floor); const R = rng(8);
  // the top: boiling domes round the place where he goes in, big towers behind, an edge on the right with the coast far below
  const T1 = [[0, 71, -4, 9], [-9, 71, -10, 10], [8, 69, -12, 9], [-15, 69, 3, 10], [11, 67, 2, 8], [-3, 69, -21, 12], [-23, 72, -17, 14], [17, 65, -23, 11], [-13, 72, -40, 18], [5, 67, -42, 14], [-37, 76, -44, 22], [-26, 80, -80, 30], [6, 68, -74, 20], [-66, 80, -70, 32], [-46, 68, 6, 20], [3, 65, 14, 10], [-14, 64, 22, 14], [-62, 78, -130, 42], [-10, 66, -140, 30], [-120, 80, -120, 50], [22, 58, -52, 13], [24, 57, -12, 8], [-34, 60, 22, 18]];
  for (const [x, y, z, r] of T1) top.add(billow(x, y, z, r, { soft: 0.8 }));
  for (let i = 0; i < 16; i++) { const a = R() * TAU, d = 5 + 16 * R(); top.add(billow(Math.cos(a) * d - 2, 77.5 + 2.5 * R() - d * 0.12, Math.sin(a) * d - 5, 2.2 + 2.6 * R(), { soft: 0.95 })); }
  // the heart: two rings of towers round the shaft he is thrown up and down in (open toward the lens)
  for (let i = 0; i < 46; i++) { const a = Math.PI * (1.0 + 0.0) + Math.PI * ((i * 0.618) % 1) * 1.16 - 0.08 * Math.PI, y = 20 + (i / 46) * 58 + 3 * R(), far = i % 3 !== 0, d = far ? 21 + 9 * R() : 12.5 + 3.5 * R(), r = far ? 7.5 + 4.5 * R() : 3.4 + 2.4 * R(); heart.add(billow(Math.cos(a) * d, y, Math.sin(a) * d, r, { soft: 0.85, tone: far ? 1.1 : 0.82, flat: 1.15 })); }
  // the floor: a dark, lumpy ceiling over the forest, with a ragged hole he drops out of
  for (let i = 0; i < 54; i++) { const a = i * 2.399, d = 6.5 + Math.sqrt(i / 54) * 105, r = 5 + d * 0.16 + 3 * R(); floor.add(billow(Math.cos(a) * d, BASE + 4 + r * 0.32 + 0.03 * d, Math.sin(a) * d - 8, r, { soft: 0.8, flat: 0.55, order: -4 })); }
  g.userData = { top, heart, floor }; return g;
}

// ================================================================ things in the air round the lens: rain, hail, rags of cloud. off(T) = how far the air has carried them (m up)
const mx = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), UP = V(0, 1, 0), ZZ = V(0, 0, 1);
const wrap = (v, r) => ((v + r) % (2 * r) + 2 * r) % (2 * r) - r;
/** Water: long streaks when it rushes past the lens, round beads when it hangs still. on 0..1, off(T) and drift(T) in metres. */
export function rain({ n = 420, on, off, R = [4.6, 5.2, 4.6], len = 0.045, w = 0.011, seed = 3, color = '#bfd4ff', opacity = 0.62, bead = 1.5, slant = 0.1, near0 = 1.7 }) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, fog: false })), n); m.frustumCulled = false; m.renderOrder = 4; m.name = 'rain'; m.raycast = () => {};
  let camY = null; m.userData.step = (T, wd, camAt) => { const k = on(T); m.visible = k > 0.01; if (!m.visible) return; const c = wd.camera.position, e = 0.012, vy = (off(T + e) - off(T - e)) / (2 * e) - (camAt(T + e).pos.y - camAt(T - e).pos.y) / (2 * e), L = Math.min(0.75, Math.abs(vy) * len), fw = wd.camera.getWorldDirection(V(0, 0, 0)); q1.setFromAxisAngle(ZZ, -slant * Math.sign(vy) * Math.min(1, L * 3)); void camY;
    for (let i = 0; i < n; i++) { const s = hash(i, seed + 4) < k ? 0.6 + 0.8 * hash(i, seed + 3) : 0, y = wrap((hash(i, seed) - 0.5) * 2 * R[1] + off(T) * (0.85 + 0.3 * hash(i, seed + 5)) - c.y, R[1]), p = V(c.x + fw.x * R[2] * 0.9 + wrap(hash(i, seed + 1) * 2 * R[0] - c.x * 0.3, R[0]), c.y + y, c.z + fw.z * R[2] * 0.9 + wrap(hash(i, seed + 2) * 2 * R[2] - c.z * 0.3, R[2])), near = p.distanceTo(c) < near0 ? 0 : 1, b = w * s * near * (1 + bead * (1 - Math.min(1, L * 8))); mx.compose(p, q1, V(b, Math.max(b * 1.25, L * s * near * 0.5), b)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** Hail: lumps of ice that fly past from below and from the sides. */
export function hail({ n = 150, on, off, seed = 9, R = [3.6, 4.4, 3.6] }) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.36 * fbm(p.getX(i) * 2 + 5, p.getY(i) * 2 + p.getZ(i) * 2 + 9, 77, 2); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } smoothNormals(g);
  const m = new THREE.InstancedMesh(g, SD('#eaf4ff', { roughness: 0.25, emissive: '#8fb4e8', emissiveIntensity: 0.35 }), n); m.frustumCulled = false; m.name = 'hail'; m.raycast = () => {};
  m.userData.step = (T, w) => { const k = on(T); m.visible = k > 0.01; if (!m.visible) return; const c = w.camera.position, fw = w.camera.getWorldDirection(V(0, 0, 0)); for (let i = 0; i < n; i++) { const s = (hash(i, seed + 4) < k ? 1 : 0) * (0.018 + 0.05 * hash(i, seed + 3) ** 2), P = V(c.x + fw.x * 3.2 + wrap(hash(i, seed + 1) * 9 + T * (hash(i, seed + 6) - 0.35) * 7, R[0]), c.y + wrap((hash(i, seed) - 0.5) * 9 + off(T) * (0.8 + 0.4 * hash(i, seed + 5)) - c.y, R[1]), c.z + fw.z * 3.2 + wrap(hash(i, seed + 2) * 8, R[2])); q1.setFromAxisAngle(V(hash(i, 1), hash(i, 2), hash(i, 3)).normalize(), T * 9 * (hash(i, 7) - 0.3)); const d = P.distanceTo(c), v = s * sm(0.6, 1.1, d); mx.compose(P, q1, V(v, v, v)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
const BB = new THREE.PlaneGeometry(1, 1);
/** Rags of cloud that rush past: they show how fast the lens moves and which way. */
export function rags({ n = 34, on, off, side = () => 0, tint, seed = 21, R = [7, 7, 6], size = [1.6, 3.6], opacity = 0.42, order = 3, ahead = 6 }) {
  const mat = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: cloudTex(1), transparent: true, opacity, fog: false, side: THREE.DoubleSide })), m = new THREE.InstancedMesh(BB, mat, n); m.frustumCulled = false; m.renderOrder = order; m.name = 'rags'; m.raycast = () => {};
  m.userData.step = (T, w) => { const k = on(T); m.visible = k > 0.01; if (!m.visible) return; mat.color.copy(tint(T)); mat.opacity = opacity * Math.min(1, k); const c = w.camera.position, fw = w.camera.getWorldDirection(V(0, 0, 0)); q0.copy(w.camera.quaternion); for (let i = 0; i < n; i++) { const P = V(c.x + fw.x * ahead + wrap(hash(i, seed + 1) * 2 * R[0] - c.x + side(T) * (0.7 + 0.6 * hash(i, seed + 5)), R[0]), c.y + wrap(hash(i, seed) * 2 * R[1] - c.y + off(T) * (0.7 + 0.5 * hash(i, seed + 5)), R[1]), c.z + fw.z * ahead + wrap(hash(i, seed + 2) * 2 * R[2] - c.z, R[2])), d = P.distanceTo(c), s = lerp(size[0], size[1], hash(i, seed + 3)) * sm(1.0, 3.0, d) * Math.min(1, k * 1.5); q1.setFromAxisAngle(ZZ, hash(i, seed + 4) * 6); mx.compose(P, q0.clone().multiply(q1), V(s * (1 + Math.abs(side(T)) * 0), s * 0.8, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
/** The blue sheet: a curtain of light, metres thick, that slides down between two towers behind him. k(T) 0..1 brightness, slide(T) 0..1. */
export function lightningSheet({ at = [0, 66, -9], w = 11, h = 26, k, slide }) {
  const u = { T: { value: 0 }, k: { value: 0 }, s: { value: 0 } }, g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const mat = blendKeepAlpha(new THREE.ShaderMaterial({ uniforms: { ...u, layer: { value: i } }, side: THREE.DoubleSide, fog: false, vertexShader: 'varying vec2 vU; uniform float T, layer; void main(){ vU = uv; vec3 p = position; p.z += 0.9 * sin(uv.y * 5.0 + layer + T * 3.0) + 0.5 * sin(uv.x * 7.0 + layer * 2.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float T, k, s, layer; varying vec2 vU; ${N3} void main(){ float x = (vU.x - 0.5) * 2.0, y = vU.y; float n = f3(vec3(x * 2.2 + layer * 3.0, y * 5.0 + T * 2.2, T * 1.6 + layer)), v = f3(vec3(x * 9.0 + layer, y * 1.6 + T * 5.0, layer * 2.0)); float ed = 1.0 - smoothstep(0.45, 1.0, abs(x + (n - 0.5) * 0.9)); float front = smoothstep(1.0 - s - 0.16, 1.0 - s + 0.04, y + 0.14 * (v - 0.5)); float vein = pow(1.0 - abs(2.0 * f3(vec3(x * 3.4 + layer * 5.0, y * 2.3 - T * 1.1, T * 0.9)) - 1.0), 14.0); vec3 c = mix(vec3(0.05, 0.22, 1.0), vec3(0.35, 0.72, 1.0), v) * (0.55 + 0.9 * v) + vec3(1.3, 1.5, 1.7) * vein; gl_FragColor = vec4(c * vec3(0.42, 0.5, 0.62), k * ed * front * (0.20 + 0.40 * n)); }` }), true); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 18, 24), mat); m.position.set((i - 1.5) * 0.5, 0, -i * 1.1); m.renderOrder = 1; m.frustumCulled = false; g.add(m); }
  g.position.set(...at); g.name = 'sheet'; noRay(g); g.userData.step = (T) => { u.T.value = T; u.k.value = k(T); u.s.value = slide(T); g.visible = u.k.value > 0.01; }; return g;
}
/** A forked bolt from a to b, visible while on(T). */
export function bolt({ a, b, on, seed = 1, w = 0.09 }) {
  const R = rng(seed), parts = [], branch = (p, q, r, d) => { const pts = [p]; const n = 9; for (let i = 1; i < n; i++) pts.push(p.clone().lerp(q, i / n).add(V((R() - 0.5), (R() - 0.5) * 0.5, (R() - 0.5)).multiplyScalar(p.distanceTo(q) * 0.13))); pts.push(q); for (let i = 0; i < n; i++) { const A = pts[i], B = pts[i + 1], dir = B.clone().sub(A), g = new THREE.CylinderGeometry(r * (1 - 0.6 * i / n), r * (1 - 0.6 * i / n), dir.length() * 1.05, 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); parts.push(g.toNonIndexed()); if (d < 2 && R() > 0.55) branch(B, B.clone().add(dir.clone().multiplyScalar(2.5)).add(V((R() - 0.5) * 5, -2 * R(), (R() - 0.5) * 3)), r * 0.5, d + 1); } };
  branch(V(...a), V(...b), w, 0); const m = new THREE.Mesh(merge(parts), glow(new THREE.MeshBasicMaterial({ color: '#d8ecff', fog: false }), 1)); m.name = 'bolt'; m.frustumCulled = false; m.raycast = () => {}; m.userData.step = (T) => { m.visible = on(T) > 0.05; }; return m;
}

// ================================================================ the parachute: packed, streaming, open, folded over him, caught in a tree
export function parachute() {
  const G = 28, U = 18, geo = new THREE.BufferGeometry(), N = (G + 1) * (U + 1), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), idx = [], id = (a, u) => a * (U + 1) + u, wh = C('#fff6e6'), or = C('#ff7a1a');
  const quads = []; for (let a = 0; a < G; a++) for (let u = 0; u < U; u++) quads.push([a, u]);
  // unshared vertices per gore, so the stripes have clean edges
  const P = new Float32Array(quads.length * 6 * 3), CC = new Float32Array(quads.length * 6 * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(CC, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); void pos; void col; void idx;
  quads.forEach(([a], i) => { const c = Math.floor(a / 2) % 2 ? or : wh; for (let k = 0; k < 6; k++) CC.set([c.r, c.g, c.b], (i * 6 + k) * 3); });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75, emissive: '#ffffff', emissiveIntensity: 0.12 }); mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb;'); };
  const mesh = M(geo, mat, true, true); mesh.frustumCulled = false; mesh.name = 'chute'; const g = new THREE.Group(); g.add(mesh);
  const nl = 14, lines = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), new THREE.MeshBasicMaterial({ color: '#f4ead6' }), nl); lines.frustumCulled = false; lines.raycast = () => {}; g.add(lines);
  const straps = [0, 1].map(() => { const m = M(new THREE.BoxGeometry(0.045, 1, 0.012), new THREE.MeshBasicMaterial({ color: '#e2d2a8' })); m.raycast = () => {}; g.add(m); return m; }), grid = new Array(N), nrm = new Array(N), ta = V(0, 0, 0), cn = V(0, 0, 0), v = V(0, 0, 0);
  /** s = { apex: Vector3 (of the open canopy), up: Vector3, open 0..1, drape 0..1, head: Vector3 (his helmet), risers: [V, V], lift, push, T, show } */
  g.userData.step = (s) => {
    g.visible = s.show; if (!s.show) return; mesh.raycast = s.drape > 0.3 ? () => {} : THREE.Mesh.prototype.raycast; const q = new THREE.Quaternion().setFromUnitVectors(UP, s.up.clone().normalize()), op = s.open, T = s.T, br = 1 + 0.05 * Math.sin(T * 9) * (1 - s.drape), skirt = [];
    const rs = (s.rx ?? 1); for (let a = 0; a <= G; a++) for (let u = 0; u <= U; u++) {
      const an = ((a % G) / G) * TAU, t = u / U, sc = 1 + 0.05 * Math.cos(an * G / 1) * t;
      // open: a deep dome with a gathered skirt; closed: a long flapping tube
      const rO = 2.15 * br * Math.sin(Math.min(1.72, t * 1.86)) * sc, yO = 1.55 * Math.cos(t * 1.7) - 0.1, fl = 0.16 * Math.sin(t * 9 - T * 26 + an) * t, rC = (0.05 + 0.26 * t) * (1 + 0.45 * Math.sin(an * 5 + t * 7)), yC = 1.6 - 3.0 * t;
      v.set(Math.cos(an) * lerp(rC, rO, op) * rs + fl * (1 - op), lerp(yC, yO, op), Math.sin(an) * lerp(rC, rO, op) + fl * (1 - op) * 0.7); v.applyQuaternion(q).add(s.apex);
      if (s.drape > 0) { // wet cloth over a helmet: a dome, then folds hanging to the knees; two fists push from inside, the front hem lifts
        const ca = s.camAz ?? 0, dA = Math.atan2(Math.sin(an - ca), Math.cos(an - ca)), fold = Math.sin(an * 7 + 1.3) * 0.5 + Math.sin(an * 4 + T * 5) * 0.3, dt = Math.max(0, t - 0.32) / 0.68, r = t < 0.32 ? 0.46 * Math.sin((t / 0.32) * Math.PI / 2) : 0.46 + 0.07 * dt + 0.1 * fold * Math.min(1, dt * 1.6) + 0.05 * Math.sin(T * 17 + an * 2) * dt;
        let y = t < 0.32 ? 0.47 * Math.cos((t / 0.32) * Math.PI / 2) : -dt * (1.35 + 0.1 * Math.sin(an * 7)), rr = r; for (const [pa, py, pk] of s.push || []) { const da = Math.atan2(Math.sin(dA - pa), Math.cos(dA - pa)); rr += pk * 0.34 * Math.exp(-(da * da) * 7 - (y - py) * (y - py) * 9); }
        if (s.lift) { const f = Math.exp(-dA * dA * 1.1) * s.lift; y = lerp(y, Math.max(y, 0.27 - 0.03 * dt), f); rr += 0.12 * f * dt; } const hv = V(Math.cos(an) * rr, y, Math.sin(an) * rr).add(s.head); v.lerp(hv, sm(0, 1, s.drape)); }
      const w = grid[id(a, u)] || (grid[id(a, u)] = V(0, 0, 0)); w.copy(v); if (u === U && a % 2 === 0 && a < G) skirt.push(w); }
    const NN = geo.attributes.normal.array; for (let a = 0; a <= G; a++) for (let u = 0; u <= U; u++) { const A = grid[id((a + 1) % G, u)], B = grid[id((a + G - 1) % G, u)], Q = grid[id(a, Math.min(U, u + 1))], D = grid[id(a, Math.max(0, u - 1))], n = nrm[id(a, u)] || (nrm[id(a, u)] = V(0, 0, 0)); n.subVectors(Q, D).cross(ta.subVectors(A, B)); if (u < 1 || n.lengthSq() < 1e-10) n.copy(s.up); n.normalize(); if (n.dot(ta.subVectors(grid[id(a, u)], s.drape > 0.5 ? s.head : cn.copy(s.apex).addScaledVector(s.up, -1.2))) < 0) n.negate(); }
    let o = 0; for (const [a, u] of quads) for (const [da, du] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const w = grid[id(a + da, u + du)]; const nn = nrm[id(a + da, u + du)]; NN[o] = nn.x; P[o++] = w.x; NN[o] = nn.y; P[o++] = w.y; NN[o] = nn.z; P[o++] = w.z; }
    geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); mat.roughness = lerp(0.75, 0.32, s.wet || 0); mat.color.setScalar(lerp(1, 0.78, s.wet || 0)); mat.emissiveIntensity = (s.glow ?? 0.12);
    lines.visible = s.drape < 0.85; for (let i = 0; i < nl; i++) { const A = skirt[i], B = s.risers[Math.cos((i / nl) * TAU) * (s.side ?? 1) > 0 ? 1 : 0], d = V(0, 0, 0).subVectors(A, B), L = d.length(); mx.compose(V(0, 0, 0).addVectors(A, B).multiplyScalar(0.5), q1.setFromUnitVectors(UP, d.multiplyScalar(1 / Math.max(1e-4, L))), V(1, L, 1)); lines.setMatrixAt(i, mx); } lines.instanceMatrix.needsUpdate = true;
    straps.forEach((m, i) => { m.visible = lines.visible && !!s.shoulders; if (!m.visible) return; const A = s.risers[i], B = s.shoulders[i], d = A.clone().sub(B), L = d.length(); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.y = L; m.quaternion.setFromUnitVectors(UP, d.normalize()); });
  };
  return g;
}
/** The pressure dial on his harness: a scale up to 50,000 feet, a green mark at 10,000. userData.set(thousands of feet). */
export function dial() {
  const D = 0.34, face = paintedTexture('sf-dial', 512, 512, (c, W) => { const ctr = W / 2, ang = (k) => Math.PI * (1.25 - 1.5 * (k / 50)), at = (k, r) => [ctr + Math.cos(ang(k)) * r, ctr - Math.sin(ang(k)) * r]; c.fillStyle = '#fdf8ea'; c.beginPath(); c.arc(ctr, ctr, 250, 0, 7); c.fill();
    const wedge = (a, b, col) => { c.beginPath(); c.arc(ctr, ctr, 236, -ang(a), -ang(b)); c.arc(ctr, ctr, 176, -ang(b), -ang(a), true); c.closePath(); c.fillStyle = col; c.fill(); }; wedge(14, 50, '#e2492f'); wedge(6, 14, '#2fae4e'); wedge(0, 6, '#c9c4b4');
    c.strokeStyle = '#1b1a20'; c.lineWidth = 7; for (let k = 0; k <= 50; k += 5) { const [a, b] = at(k, 238), [d, e] = at(k, k % 10 ? 205 : 176); c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } c.fillStyle = '#1b1a20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 40px Montserrat, Arial'; for (let k = 20; k <= 40; k += 10) { const [a, b] = at(k, 140); c.fillText(String(k), a, b); }
    c.fillStyle = '#1f8a3a'; c.font = '900 58px Montserrat, Arial'; c.fillText('10,000', ctr, 348); c.font = '900 30px Montserrat, Arial'; c.fillText('FEET = OPEN', ctr, 396); }, { repeat: false });
  const g = new THREE.Group(), rim = M(new THREE.TorusGeometry(D / 2, 0.022, 10, 40), SD('#3a3f48', { metalness: 0.5, roughness: 0.35 })), back = M(new THREE.CylinderGeometry(D / 2, D / 2, 0.03, 36).rotateX(Math.PI / 2).translate(0, 0, -0.018), SD('#2c3038')), f = M(new THREE.CircleGeometry(D / 2, 40), new THREE.MeshBasicMaterial({ map: face, color: '#e8e8e8' }), false, false), nd = new THREE.Group(); nd.add(M(new THREE.ShapeGeometry(new THREE.Shape([[-0.011, -0.03], [0.011, -0.03], [0.003, 0.135], [-0.003, 0.135]].map(([a, b]) => new THREE.Vector2(a, b)))), new THREE.MeshBasicMaterial({ color: '#14131a' }), false, false), M(new THREE.CircleGeometry(0.019, 18), new THREE.MeshBasicMaterial({ color: '#14131a' }), false, false)); nd.position.z = 0.008;
  g.add(back, f, rim, nd); noRay(g); g.userData.set = (k) => { nd.rotation.z = Math.PI * (1.25 - 1.5 * (k / 50)) - Math.PI / 2; }; g.name = 'dial'; return g;
}
/** The strip on his chest: YOU, then frost over it, then mud, and under the mud the real name. */
export function nameTag() {
  const mk = (key, txt, bg, fg) => paintedTexture(key, 512, 160, (c, w, h) => { c.fillStyle = bg; c.beginPath(); c.roundRect(0, 0, w, h, 22); c.fill(); c.strokeStyle = fg; c.lineWidth = 10; c.beginPath(); c.roundRect(12, 12, w - 24, h - 24, 14); c.stroke(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 104px Montserrat, Arial'; c.fillText(txt, w / 2, h / 2 + 6); }, { repeat: false });
  const over = (key, col, dots, n, big = 1) => paintedTexture(key, 512, 200, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rng(n); for (let i = 0; i < 190; i++) { c.fillStyle = dots[Math.floor(R() * dots.length)]; c.beginPath(); c.ellipse(col + R() * (w - 2 * col), col * 0.9 + R() * (h - 1.8 * col), big * (10 + 17 * R()), big * (8 + 13 * R()), R() * 3, 0, 7); c.fill(); } }, { repeat: false });
  const splat = () => paintedTexture('sf-splat', 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const R = rng(9); c.fillStyle = '#6a4526'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 58 + 24 * Math.sin(a * 5 + 1) * R() + 14 * R(); c.lineTo(128 + Math.cos(a) * r, 118 + Math.sin(a) * r); } c.fill(); for (let i = 0; i < 12; i++) { const a = R() * TAU, d = 78 + 40 * R(); c.beginPath(); c.arc(128 + Math.cos(a) * d, 118 + Math.sin(a) * d, 4 + 9 * R(), 0, 7); c.fill(); } for (const x of [104, 140, 160]) { c.beginPath(); c.roundRect(x, 130, 13, 70 + 40 * R(), 7); c.fill(); } c.fillStyle = '#83592f'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(100 + R() * 56, 90 + R() * 54, 6 + 9 * R(), 4 + 6 * R(), R() * 3, 0, 7); c.fill(); } }, { repeat: false });
  const g = new THREE.Group(), pl = (w, h, t, z) => { const m = M(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, color: '#eeeeee' }), false, false); m.position.z = z; g.add(m); return m; };
  const you = pl(0.215, 0.067, mk('sf-you', 'YOU', '#1f2a4a', '#ffe9a8'), 0), name = pl(0.215, 0.067, mk('sf-rankin', 'RANKIN', '#1f2a4a', '#ffe9a8'), 0.001), fr = pl(0.235, 0.09, over('sf-frost', 46, ['#ffffff', '#e6f3ff', '#cfe4fb'], 5), 0.004), mud = pl(0.27, 0.115, over('sf-mud', 24, ['#6a4526', '#7f5631', '#573719', '#8a6238'], 6, 1.7), 0.006);
  const spl = [[-0.075, -0.17, 0.12], [0.085, -0.26, 0.1], [0.1, -0.1, 0.07], [-0.19, 0.27, 0.12]].map(([x, y, w]) => { const m = pl(w, w, splat(), 0.005); m.position.set(x, y, 0.005); m.rotation.z = x * 20; return m; });
  noRay(g); g.name = 'tag'; g.userData.set = ({ real, frost, dirt, wipe = 0 }) => { you.visible = !real; name.visible = !!real; fr.visible = frost > 0.02; fr.scale.set(1, Math.max(0.02, frost), 1); for (const m of spl) m.visible = dirt > 0; mud.visible = dirt > 0 && wipe < 0.99; mud.scale.x = Math.max(0.01, 1 - wipe); mud.position.x = 0.12 * wipe; mud.material.map.offset.x = 0; }; return g;
}
/** The lost glove, on its own: a fat yellow gauntlet, fingers up, origin in its palm. */
export function gloveProp() { const m = SD('#f2c23c', { roughness: 0.7 }), k = new Kit(), ink = SD('#b98516'); k.add(m, new THREE.SphereGeometry(0.052, 18, 12).scale(1, 1.05, 0.55), ...[-0.5, -0.17, 0.17, 0.5].map((a) => new THREE.CapsuleGeometry(0.014, 0.055, 4, 10).translate(0, 0.078, 0).rotateZ(-a)), new THREE.CapsuleGeometry(0.014, 0.04, 4, 10).translate(0, 0.062, 0).rotateZ(1.25), new THREE.CylinderGeometry(0.044, 0.062, 0.085, 20, 1, true).translate(0, -0.075, 0)); k.add(ink, new THREE.TorusGeometry(0.05, 0.007, 8, 22).rotateX(Math.PI / 2).translate(0, -0.05, 0)); const g = k.build(); g.traverse((o) => { if (o.material) o.material.side = THREE.DoubleSide; }); g.name = 'glove'; return noRay(g); }
