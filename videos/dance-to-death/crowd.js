// The four hundred: whole people on cards from one painted sheet, each with ink arms, two legs in hose and shoes that step on the common pulse. Instanced: a few draw calls for all.
import * as THREE from 'three';
import { cardTextures, CARD_H, CARD_W, PX_M } from 'cutout';
import { FOLK } from './cast.js';
import { hash, noRay, SD, TAU, V } from './base.js';
import { beat, clamp01, sm, STAGE, stopAt } from './time.js';
import { LVL, TINT } from './town.js';
const ROWS = ['lost', 'sobbing', 'bawl', 'shriek', 'relief'], CW = 256, CH = 640; let SHEET = null;
function sheet() {
  if (SHEET) return SHEET; const c = document.createElement('canvas'); c.width = CW * FOLK.length; c.height = CH * ROWS.length; const x = c.getContext('2d');
  ROWS.forEach((e, j) => FOLK.forEach((f, i) => { const t = cardTextures(f, 'none', e, { noLegs: true, turn: i % 2 ? 0.35 : -0.35, ...(j === 3 ? { fear: 1 } : {}) }); x.drawImage(t.map.image, i * CW, j * CH, CW, CH); for (const k in t) if (t[k]) { t[k].dispose(); if (t[k].image?.getContext) t[k].image.width = t[k].image.height = 1; } }));
  SHEET = new THREE.CanvasTexture(c); SHEET.colorSpace = THREE.SRGBColorSpace; SHEET.anisotropy = 4; return SHEET;
}
/** where they stand: [x, z, floor, group]. Groups: lane (21.9-32), square (32.5-59.6), yard (57-67.6) */
export const SPOTS = (() => {
  const L = [[-1.4, -3.4, 0, 'laneL'], [1.36, -3.1, 0, 'laneR'], [1.05, -4.0, 0, 'laneR'], [1.5, -4.7, 0, 'laneR'], [-1.52, -2.0, 0, 'laneL'], [1.55, -1.75, 0, 'laneR'], [-1.55, 0.75, 0, 'laneL'], [1.6, 1.35, 0, 'laneR'], [0.95, -5.4, 0, 'laneR'], [-1.5, -4.1, 0, 'laneL']];
  const S = STAGE, inS = (x, z, m) => Math.abs(x - S.x) < S.w / 2 + m && Math.abs(z - S.z) < S.d / 2 + m; let n = 0;
  for (let j = 0; j < 23; j++) for (let i = 0; i < 31; i++) { const x = -8.3 + i * 0.66 + (j % 2) * 0.33 + 0.24 * (hash(i, j) - 0.5), z = -8.6 - j * 0.6 + 0.22 * (hash(j, i + 7) - 0.5); if (x > 11.6 || inS(x, z, 0.45) || hash(i * 3, j * 5) < 0.12) continue; if (z > -12.75 && x > -1.9 && x < 2.6) continue; if (x > 2.2 && x < 4.9 && z > -13.0) continue; if (x > -3.3 && x < 0.2 && z > -12.3) continue; if (z > -9.5 && x > 1.8) continue; if (Math.hypot(x - 5.1, z + 10.2) < 0.95 || Math.hypot(x - 4.05, z + 11.05) < 0.6 || Math.hypot(x + 5.4, z + 10.2) < 0.95 || Math.hypot(x + 4.3, z + 9.2) < 0.7 || Math.hypot(x + 3.6, z + 10.6) < 0.5) continue; if (x > 1.8 && x < 3.4 && z > -10.4) continue; if (Math.hypot(x + 6.4, z + 13.4) < 1.0 || Math.hypot(x - 8.6, z + 14.6) < 1.0 || Math.hypot(x - 9.6, z + 9.6) < 1.1) continue; L.push([x, z, 0, 'square']); n++; }
  for (const [x, z] of [[-0.6, -15.3], [0.2, -15.7], [1.2, -15.4], [2.0, -15.8], [2.9, -15.2], [3.7, -15.6], [3.5, -14.3]]) L.push([x, z, S.h, 'stage']);
  for (const [x, z] of [[9.6, -0.6], [10.1, 2.3], [7.0, 3.3], [8.0, 4.1], [9.3, 3.7], [6.9, 5.4], [8.5, 5.6], [10.3, 0.7]]) L.push([x, z, 0, 'yard']); void n; return L;
})();
const WHEN = { laneR: [18.5, 32], laneL: [22.2, 32], square: [32.5, 59.6], stage: [32.5, 59.6], yard: [57, 67.6] };
export function crowd(w, from, to) {
  const list = SPOTS.map((p, i) => ({ p, i })).filter(({ p }) => WHEN[p[3]][0] < to + 0.1 && WHEN[p[3]][1] > from - 0.1); if (!list.length) return () => {};
  const N = list.length, g = new THREE.Group(); g.name = 'crowd'; w.scene.add(g);
  const geo = new THREE.PlaneGeometry(CARD_W * PX_M, CARD_H * PX_M).translate(0, (CARD_H * PX_M) / 2, 0), cell = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); geo.setAttribute('cell', cell);
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: sheet() }, tint: { value: new THREE.Color() }, fogColor: { value: new THREE.Color() }, near: { value: 9 }, far: { value: 70 } }, vertexShader: 'attribute vec2 cell; varying vec2 vUv; varying vec2 vC; varying float vZ; void main(){ vUv = uv; vC = cell; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vZ = -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform vec3 fogColor; uniform float near; uniform float far; varying vec2 vUv; varying vec2 vC; varying float vZ; void main(){ vec4 t = texture2D(map, vec2((vC.x + clamp(vUv.x, 0.004, 0.996)) / ${FOLK.length}.0, 1.0 - (vC.y + 1.0 - clamp(vUv.y, 0.002, 0.998)) / ${ROWS.length}.0)); if (t.a < 0.5) discard; vec3 c = t.rgb * tint * (0.78 + 0.26 * smoothstep(0.2, 0.7, vUv.x)) * (0.7 + 0.3 * smoothstep(0.1, 0.6, vUv.y)); c = mix(c, fogColor, smoothstep(near, far, vZ)); gl_FragColor = vec4(c, 0.0); }` });
  const body = new THREE.InstancedMesh(geo, mat, N), leg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.034, 0.021, 1, 7), SD('#ffffff', { roughness: 1 }), N * 2), shoe = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7).scale(0.046, 0.03, 0.1).translate(0, 0.028, 0.02), SD('#ffffff', { roughness: 0.7 }), N * 2), arm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0085, 0.0085, 1, 5), SD('#17151c'), N * 4), hnd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.032, 8, 6), SD('#17151c'), N * 2), sh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.24, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0610', transparent: true, opacity: 0.3, depthWrite: false }), N);
  for (const m of [body, leg, shoe, arm, hnd, sh]) { m.frustumCulled = false; m.castShadow = m === leg || m === shoe; m.receiveShadow = m !== body; m.name = 'crowd'; m.userData.flies = m.userData.popOk = 'the crowd: every one stands on their own spot'; m.userData.openings = true; g.add(noRay(m)); }
  const col = new THREE.Color(), SHO = ['#4a3526', '#7a4a2a', '#2f2622', '#8d6844']; list.forEach(({ p, i }, n) => { const f = FOLK[i % FOLK.length]; for (const q of [0, 1]) { leg.setColorAt(n * 2 + q, col.set(f.hose || '#c9b48e')); shoe.setColorAt(n * 2 + q, col.set(p[3] === 'yard' ? '#c0202a' : SHO[i % 4])); } });
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), one = V(1, 1, 1), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), a = V(0, 0, 0), d = V(0, 0, 0), stick = (m, i, p0, p1) => { d.copy(p0).sub(p1); const l = Math.max(1e-4, d.length()); a.copy(p0).add(p1).multiplyScalar(0.5); m.setMatrixAt(i, mx.compose(a, q.setFromUnitVectors(up, d.divideScalar(l)), V(1, l, 1))); };
  const order = list.map((_, n) => n);
  return (T, cam) => {
    const tn = TINT(T), lv = LVL(T); mat.uniforms.tint.value.set(tn).multiplyScalar(lv * lv * 0.92); mat.uniforms.fogColor.value.copy(w.scene.fog.color); mat.uniforms.near.value = w.scene.fog.near; mat.uniforms.far.value = w.scene.fog.far;
    const uni = sm(52.0, 54.2, T); void order;
    list.forEach(({ p, i }, n) => {
      const [x0, z0, fl, k] = p, [t0, t1] = WHEN[k], on = T >= t0 && T <= t1; if (!on) { for (const m of [body, sh]) m.setMatrixAt(n, ZERO); for (const m of [leg, shoe, hnd]) for (const e of [0, 1]) m.setMatrixAt(n * 2 + e, ZERO); for (let e = 0; e < 4; e++) arm.setMatrixAt(n * 4 + e, ZERO); return; }
      const s = 0.7 + 0.12 * hash(i, 5), f = FOLK[i % FOLK.length], off = hash(i, 9) * 2 * (1 - uni), lane = k[0] === 'l', amp = lane ? sm(24.2 + hash(i, 2), 25.2 + hash(i, 2), T) : 1, stA = 62.7 + 0.5 * hash(i, 3), stB = stopAt(stA, 64.2 + 1.0 * hash(i, 4)), ph = k === 'yard' ? beat(T, stA, stB) : beat(T) + off, end = k === 'yard' ? 1 - sm(stB - 0.8, stB, T) : 1, A = amp * (k === 'yard' ? 0.35 + 0.65 * end : 1), st = Math.floor(ph), u = ph - st, sn = Math.sin(Math.PI * u);
      const yaw = Math.atan2(cam.position.x - x0, cam.position.z - z0), rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), sway = 0.045 * A * end * Math.sin(Math.PI * ph + i), x = x0 + rx * sway, z = z0 + rz * sway, y = fl - 0.03 * A * end * Math.cos(Math.PI * u) ** 2;
      const row = lane && T < 24.6 + hash(i, 6) ? 0 : k === 'yard' && T > stB - 0.2 ? 4 : 1 + Math.floor(hash(i, Math.floor(T * 0.45 + hash(i, 8) * 3)) * 2.99); cell.setXY(n, i % FOLK.length, row);
      q.setFromAxisAngle(up, yaw); const lean = 0.09 * A * end * Math.sin(Math.PI * ph + i * 2); body.setMatrixAt(n, mx.compose(V(x, y, z), q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lean)), V(s, s, s))); sh.setMatrixAt(n, mx.compose(V(x0, fl + 0.013, z0), q.identity(), one));
      for (const e of [0, 1]) {
        const sd = e ? 1 : -1, mv = (st + e) % 2 === 0, lift = mv ? sn * (0.06 + 0.13 * hash(i, st)) * A * end : 0, kick = mv ? sn * 0.12 * hash(i, st + 3) * A * end : 0, px = x0 + rx * sd * 0.085 + fx * kick, pz = z0 + rz * sd * 0.085 + fz * kick, ank = V(px, fl + lift + 0.075 * s, pz), hip = V(x + rx * sd * 0.05, y + (f.skirt ? 0.22 : 0.5) * s, z + rz * sd * 0.05);
        stick(leg, n * 2 + e, hip, ank); shoe.setMatrixAt(n * 2 + e, mx.compose(V(px, fl + lift, pz), q.setFromAxisAngle(up, yaw + sd * 0.25), V(s / 0.76, s / 0.76, s / 0.76)));
        const w0 = hash(i, 12 + e), an = (lane && T < 24.4 ? -0.95 : 0.35 + 0.85 * w0) + 0.6 * A * end * Math.sin(Math.PI * ph + e * Math.PI * (w0 > 0.5 ? 1 : 0.4)) - (k === 'yard' ? 1.0 * (1 - end) : 0), S0 = V(x + rx * (sd * 0.15 * s - lean * 0.95 * s), y + 0.955 * s, z + rz * (sd * 0.15 * s - lean * 0.95 * s)), L = 0.25 * s, el = S0.clone().add(V(rx * sd * Math.cos(an) * L, Math.sin(an) * L, rz * sd * Math.cos(an) * L)).add(V(fx * 0.03, 0, fz * 0.03)), a2 = an + 0.7 * sd * (w0 - 0.2) * sd, H = el.clone().add(V(rx * sd * Math.cos(a2) * L, Math.sin(a2) * L, rz * sd * Math.cos(a2) * L)).add(V(fx * 0.05, 0, fz * 0.05)); stick(arm, n * 4 + e * 2, S0, el); stick(arm, n * 4 + e * 2 + 1, el, H); hnd.setMatrixAt(n * 2 + e, mx.compose(H, q.identity(), one));
      }
    });
    for (const m of [body, leg, shoe, arm, hnd, sh]) m.instanceMatrix.needsUpdate = true; cell.needsUpdate = true;
  };
}
void clamp01; void TAU;
