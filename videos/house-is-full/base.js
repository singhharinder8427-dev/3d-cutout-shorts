// Helpers shared by the sets, the props and the scene.
import * as THREE from 'three';
import { colorTex, fbm, hash2, normalTex, ridged, smooth, softSprite } from '/kit/nature.js';
export { colorTex, fbm, hash2, ridged, smooth, softSprite };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
export const lathe = (pts, n = 22) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const group = (s, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g); return g; };
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** A painted, bumpy surface. H(u, v) 0..1 is its height; paint(u, v, h) -> [r, g, b]. */
export function surface(key, H, paint, { repeat = [1, 1], k = 4, size = 512, rough = 0.95, ...o } = {}) {
  const c = colorTex(key, size, size, (u, v) => paint(u, v, H(u, v))), n = normalTex(key + '-n', size, H, k);
  for (const t of [c, n]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return new THREE.MeshStandardMaterial({ color: '#ffffff', map: c, normalMap: n, roughness: rough, ...o });
}
/** The same material with its own tiling. */
export const tiled = (m, x, y) => { const c = m.clone(); for (const k of ['map', 'normalMap']) { c[k] = m[k].clone(); c[k].repeat.set(x, y); c[k].needsUpdate = true; } return c; };
/** A sheet with shade baked into its vertices: shade(x, y) in its own metres. */
export function sheet(w, h, shade, seg = 6) {
  const g = new THREE.PlaneGeometry(w, h, Math.max(1, Math.ceil(w * seg)), Math.max(1, Math.ceil(h * seg))), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(shade(p.getX(i), p.getY(i)), i * 3, i * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
let AO; /** Soft contact shade on the floor under a thing. */
export const under = (g, w, d, y = 0.012, k = 0.7) => { AO ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 16, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(); const m = mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: AO, transparent: true, opacity: k, depthWrite: false }), 0, y, 0, false); m.receiveShadow = false; g.add(m); return m; };
/** Text or a drawing on a canvas, as a texture. */
export function sign(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
