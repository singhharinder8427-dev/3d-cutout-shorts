// The bones of Roopkund, as they are: old, still, half sunk in gravel. Human remains: never moved, never touched, never a joke.
import * as THREE from 'three';
import { merge } from 'cutout';
import { hash, lerp, M, noRay, SD, sm, TAU, V } from './base.js';
import { ground, HOLE } from './time.js';
const g2 = (x, y, s) => Math.exp(-(x * x + y * y) / (2 * s * s));
/** A skull without its lower jaw, 19 cm, face towards +z, resting on its base at y 0. */
export function skullGeo(seg = 72) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(), dark = new THREE.Color('#0d0907'), bone = new THREE.Color('#ffffff'), stain = new THREE.Color('#b79a78');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(x, z), f = z > 0 ? 1 : 0; let r = 1, d = 0;
    const eye = Math.max(g2(Math.abs(x) - 0.36, (y + 0.12) * 1.1, 0.135), 0) * f, core = sm(0.35, 0.85, eye), nose = f * Math.exp(-((x / 0.075) ** 2)) * sm(-0.62, -0.5, y) * (1 - sm(-0.36, -0.22, y)), brow = f * Math.exp(-(((y - 0.1) / 0.07) ** 2)) * Math.exp(-(((Math.abs(x) - 0.34) / 0.26) ** 2)), cheek = f * g2(Math.abs(x) - 0.6, y + 0.4, 0.13), temple = g2(Math.abs(x) - 0.88, y - 0.02, 0.2) * (z > -0.2 ? 1 : 0), jaw = f * Math.exp(-((x / 0.36) ** 2)) * sm(-0.98, -0.72, y) * (1 - sm(-0.5, -0.36, y));
    r += -0.42 * core - 0.3 * nose + 0.06 * brow + 0.1 * cheek - 0.1 * temple + 0.2 * jaw; r += 0.012 * Math.sin(az * 5 + y * 7) + 0.03 * Math.max(0, -z) * (1 - y * y); d = Math.max(core, nose * 1.1);
    let Y = y * r * 0.082, X = x * r * 0.077, Z = z * r * 0.092 + (y > 0 ? -0.008 * y : 0); if (Y < -0.071) Y = lerp(Y, -0.071, 0.75); p.setXYZ(i, X, Y + 0.074, Z);
    const sut = Math.exp(-(((x + 0.03 * Math.sin(z * 40)) / 0.018) ** 2)) * (y > 0.3 && z < 0.5 ? 0.5 : 0) + Math.exp(-(((z - 0.12 + 0.03 * Math.sin(x * 44)) / 0.02) ** 2)) * (y > 0.35 ? 0.5 : 0); a.copy(bone).lerp(stain, 0.35 + 0.4 * hash(Math.round(x * 6), Math.round(y * 7) + Math.round(z * 5)) * (1 - y)).multiplyScalar(1 - 0.5 * sut).lerp(dark, Math.min(1, d * 1.15)); c.set([a.r, a.g, a.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const parts = [g.toNonIndexed()];
  for (let i = 0; i < 10; i++) { const an = (i - 4.5) * 0.17, t = new THREE.SphereGeometry(1, 8, 6).scale(0.0043, 0.0075, 0.004).translate(Math.sin(an) * 0.042, 0.0045, 0.062 + Math.cos(an) * 0.036); const cc = new Float32Array(t.attributes.position.count * 3).fill(0.93); t.setAttribute('color', new THREE.BufferAttribute(cc, 3)); parts.push(t.toNonIndexed()); }
  for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(0.026, 0.0042, 6, 14, Math.PI * 0.9).rotateX(Math.PI / 2).rotateY(s > 0 ? 0.2 : Math.PI - 0.2).translate(s * 0.052, 0.036, 0.03); t.setAttribute('color', new THREE.BufferAttribute(new Float32Array(t.attributes.position.count * 3).fill(0.85), 3)); parts.push(t.toNonIndexed()); }
  return merge(parts);
}
const white = (g) => { g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.92), 3)); return g.index ? g.toNonIndexed() : g; };
/** thigh bone lying along x, 42 cm */
function longGeo() { const s = [[0, 0.014], [0.15, 0.0125], [0.35, 0.0115], [0.5, 0.0112], [0.65, 0.0118], [0.85, 0.0145], [1, 0.019]].map(([u, r]) => new THREE.Vector2(r, u * 0.38 - 0.19)); return merge([white(new THREE.LatheGeometry(s, 12).rotateZ(Math.PI / 2)), white(new THREE.SphereGeometry(0.0225, 12, 9).translate(0.2, 0.012, 0.018)), white(new THREE.SphereGeometry(0.018, 10, 8).translate(0.196, 0.0, -0.013)), white(new THREE.SphereGeometry(0.0195, 10, 8).translate(-0.198, 0, 0.014)), white(new THREE.SphereGeometry(0.0195, 10, 8).translate(-0.198, 0, -0.014))]); }
const ribGeo = () => white(new THREE.TorusGeometry(0.105, 0.0055, 6, 22, Math.PI * 0.85).scale(1, 0.8, 1).rotateX(Math.PI / 2 - 0.2));
const spineGeo = () => merge(Array.from({ length: 5 }, (_, i) => [white(new THREE.CylinderGeometry(0.0165, 0.0165, 0.019, 10).rotateZ(Math.PI / 2).translate(i * 0.0255 - 0.05, 0.016, 0.004 * Math.sin(i * 2))), white(new THREE.BoxGeometry(0.008, 0.026, 0.006).translate(i * 0.0255 - 0.05, 0.038, 0))]).flat());
/** Hand-placed skulls near the first hole and along the shore: x, z, turn, tilt, roll, tone (0 pale .. 1 brown). */
export const HERO = [[0.05, -1.62, 0.15, -0.35, 0.05, 0.2], [-0.27, -1.86, 0.55, -0.2, -0.35, 0.7], [0.36, -1.98, -0.5, -0.3, 0.3, 0.1], [-0.6, -1.5, 0.9, -0.1, 0.9, 0.9], [0.68, -1.55, -0.9, -0.25, -0.2, 0.5], [0.02, -2.32, -0.2, -0.3, 0.12, 0.8], [-0.46, -2.42, 0.35, -0.15, 0.5, 0.25], [0.5, -2.52, -0.25, -0.35, -0.15, 0.6], [-0.95, -2.05, 0.6, -0.2, -0.1, 0.35], [1.0, -2.12, -0.6, -0.1, 0.4, 0.9], [-0.16, -1.24, 0.3, -0.45, -0.6, 0.55], [0.4, -1.2, -0.3, -0.5, 0.25, 0.3], [-1.3, -2.5, 0.4, -0.2, 0.2, 0.7], [1.35, -2.55, -0.5, -0.2, -0.4, 0.2]];
export function bones() {
  const g = new THREE.Group(), mat = SD('#f2e8d2', { emissive: '#2a2620', vertexColors: true, roughness: 0.82 }), moss = new THREE.Color('#7d6a48'), pale = new THREE.Color('#f0e8d6'), col = new THREE.Color(), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const put = (geo, list, name) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, ry, rx, rz, tone, s = 1, sink = 0.012], i) => { e.set(rx, ry, rz, 'YXZ'); mx.compose(V(x, ground(x, z) - sink, z), q.setFromEuler(e), V(s, s, s)); m.setMatrixAt(i, mx); m.setColorAt(i, col.copy(pale).lerp(moss, tone * 0.75)); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = name; m.userData.openings = true; g.add(noRay(m)); return m; };
  put(skullGeo(84), HERO, 'skulls near'); const far = [], long = [], rib = [], sp = [], clear = (x, z, r) => HERO.every((h) => Math.hypot(h[0] - x, h[1] - z) > r);
  for (let i = 0; far.length < 58 && i < 900; i++) { const x = -5.6 + 11.2 * hash(i, 1), z = -2.75 + 5.2 * hash(i, 2) ** 1.5; if (clear(x, z, 0.24) && ground(x, z) < -0.08 && Math.abs(x) < 5.4) far.push([x, z, (hash(i, 3) - 0.5) * 3, -0.5 * hash(i, 4), (hash(i, 5) - 0.5) * 2, hash(i, 6), 0.92 + 0.14 * hash(i, 7), 0.02]); }
  put(skullGeo(30), far, 'skulls far');
  for (let i = 0; long.length < 150 && i < 900; i++) { const near = i < 260, x = near ? -2 + 4 * hash(i, 11) : -5.4 + 10.8 * hash(i, 11), z = near ? -2.95 + 2.3 * hash(i, 12) : -2.9 + 5.5 * hash(i, 12) ** 1.4; if (clear(x, z, 0.13) && ground(x, z) < -0.05) long.push([x, z, hash(i, 13) * TAU, 0, (hash(i, 14) - 0.5) * 0.16, hash(i, 15), 0.62 + 0.42 * hash(i, 16), 0.002]); }
  put(longGeo(), long, 'long bones'); for (let i = 0; rib.length < 84 && i < 700; i++) { const k = Math.floor(i / 5), x = -2.6 + 5.2 * hash(k, 21) + 0.035 * (i % 5), z = -2.85 + 2.6 * hash(k, 22) + 0.03 * (i % 5) * (hash(k, 24) - 0.5); if (clear(x, z, 0.16) && ground(x, z) < -0.05) rib.push([x, z, hash(k, 23) * TAU + 0.12 * (i % 5), 0.1, (hash(i, 25) - 0.5) * 0.3, hash(k, 26), 0.8 + 0.3 * hash(k, 27), -0.004]); }
  put(ribGeo(), rib, 'ribs'); for (let i = 0; sp.length < 26; i++) { const x = -2.4 + 4.8 * hash(i, 31), z = -2.8 + 2.4 * hash(i, 32); if (clear(x, z, 0.16) && ground(x, z) < -0.05) sp.push([x, z, hash(i, 33) * TAU, 0, 0, hash(i, 34), 1, 0.004]); } put(spineGeo(), sp, 'spines'); void M; void HOLE;
  return g;
}
