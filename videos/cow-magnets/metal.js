// The small metal things: the cow magnet, wire, nails. Built at stomach scale (metres in the inside world); scale down for the outside.
import * as THREE from 'three';
import { paintedTexture } from 'cutout';
import { box, cyl, hash, Kit, M, SD, V } from './base.js';
const env = () => paintedTexture('cm-env', 256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.42, '#dfe8f2'); g.addColorStop(0.5, '#59626e'); g.addColorStop(0.62, '#8a7466'); g.addColorStop(1, '#3a2c2a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(w * 0.2, h * 0.1, w * 0.12, h * 0.25); c.fillRect(w * 0.66, h * 0.05, w * 0.05, h * 0.35); });
export const envT = () => { const t = env(); t.mapping = THREE.EquirectangularReflectionMapping; return t; };
/** Silver rod with a red end; long axis x, length L, radius r. */
export function magnet({ L = 0.46, r = 0.062 } = {}) {
  const g = new THREE.Group(), sil = new THREE.MeshStandardMaterial({ color: '#e4e9ef', metalness: 0.85, roughness: 0.18, envMap: envT(), envMapIntensity: 1.35 }), red = new THREE.MeshPhysicalMaterial({ color: '#d8202a', roughness: 0.28, clearcoat: 1, envMap: envT(), envMapIntensity: 0.4 });
  const prof = (x0, x1, a, b) => { const p = []; if (a) for (let i = 0; i <= 6; i++) { const q = (i / 6) * Math.PI / 2; p.push([r * Math.sin(q) + 1e-4, x0 + r * 0.8 * (1 - Math.cos(q))]); } else p.push([r, x0]); if (b) for (let i = 6; i >= 0; i--) { const q = (i / 6) * Math.PI / 2; p.push([r * Math.sin(q) + 1e-4, x1 - r * 0.8 * (1 - Math.cos(q))]); } else p.push([r, x1]); return new THREE.LatheGeometry(p.map(([a2, b2]) => new THREE.Vector2(a2, b2)), 36).rotateZ(-Math.PI / 2); };
  g.add(M(prof(-L / 2, L * 0.2, true, false), sil), M(prof(L * 0.2, L / 2, false, true), red)); const ring = M(new THREE.TorusGeometry(r * 1.005, r * 0.06, 8, 36).rotateY(Math.PI / 2), SD('#8a929c', { metalness: 0.7, roughness: 0.3 })); ring.position.x = L * 0.2; g.add(ring); return g;
}
const rust = (k = 0) => SD(['#a4552a', '#8c4a2c'][k], { roughness: 0.62, metalness: 0.35, map: paintedTexture('cm-rust', 256, 64, (c, w, h) => { c.fillStyle = '#e8d8cc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const q = hash(i, 1); c.fillStyle = q > 0.6 ? 'rgba(255,170,90,0.5)' : q > 0.3 ? 'rgba(90,40,20,0.45)' : 'rgba(200,205,210,0.5)'; c.fillRect(hash(i, 2) * w, hash(i, 3) * h, 3 + 9 * hash(i, 4), 2 + 3 * hash(i, 5)); } }) });
/** A bent piece of fence wire with one barb and a sharp cut tip at +x. */
export function wire({ L = 0.62, r = 0.0135, barb = true } = {}) {
  const g = new THREE.Group(), m = rust(), P = [V(-0.5, 0.13, 0.03), V(-0.52, 0.03, 0), V(-0.4, -0.03, 0.0), V(-0.18, 0.018, 0.02), V(0.1, -0.012, 0), V(0.34, 0.004, 0), V(0.46, 0, 0)].map((v) => v.multiplyScalar(L)), c = new THREE.CatmullRomCurve3(P); g.add(M(new THREE.TubeGeometry(c, 60, r, 9), m));
  const tip = M(new THREE.ConeGeometry(r, L * 0.09, 9).rotateZ(-Math.PI / 2), SD('#e8dccf', { metalness: 0.7, roughness: 0.25 })); tip.position.set(L * 0.505, 0, 0); g.add(tip);
  if (barb) { const h = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI * 5; h.push(V(-0.03 * L + i * 0.0016, Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9)); } g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h), 60, r * 0.72, 7), m)); for (const s of [-1, 1]) { const q = M(new THREE.ConeGeometry(r * 0.75, 0.13 * L, 7), m); q.position.set((s > 0 ? 0.03 : -0.03) * L, s * 0.06 * L, 0); q.rotation.z = s > 0 ? -0.35 : Math.PI - 0.35; g.add(q); } }
  g.userData.tip = V(L * 0.55, 0, 0); return g;
}
/** A bent old nail, head at -x, point at +x. */
export function nail({ L = 0.4, r = 0.02, bend = 0.05 } = {}) { const g = new THREE.Group(), m = rust(1), c = new THREE.CatmullRomCurve3([V(-L / 2, 0, 0), V(-L * 0.1, bend * 0.6, 0), V(L * 0.36, -bend * 0.4, 0)]); g.add(M(new THREE.TubeGeometry(c, 24, r, 10), m)); const h = M(cyl(r * 2.5, r * 2.3, r * 0.7, 0, 0, 0, 18).rotateZ(Math.PI / 2), m); h.position.set(-L / 2, 0, 0); h.rotation.z = 0.12; const t = M(new THREE.ConeGeometry(r, L * 0.2, 10).rotateZ(-Math.PI / 2), m); t.position.set(L * 0.45, -bend * 0.62, 0); t.rotation.z = -0.22; g.add(h, t); return g; }
void box; void Kit;
