// Shared helpers and the film's clock for "The Clerk Who Mailed Himself Empty Letters". Metres; x = east, z = south (toward the sea), y = up; camera mostly looks -z.
// Everything that moves is a pure function of film time T. No Math.random(), no clocks.
import * as THREE from 'three';
import WORDS from './words.js';
export { WORDS };
export const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, END = E(WORDS.length - 1), LEN = +(END + 0.5).toFixed(3);
export const clamp01 = (x) => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const within = (T, a, b) => T >= a && T < b;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
export const BS = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (r0, r1, h, x = 0, y = 0, z = 0, seg = 18) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
export const noRay = (m) => { m.traverse((o) => { o.raycast = () => {}; }); return m; };
/** A group of meshes: add(color, geometry, ...). */
export function group(name, parts = []) { const g = new THREE.Group(); g.name = name; for (const [col, geo, o] of parts) g.add(M(geo, col.isMaterial ? col : SD(col, o))); return g; }
/** A flat painted board (sign, paper) with text drawn on a canvas. */
export function sheet(w, h, draw, { px = 512, lit = true, alpha = false, side = THREE.DoubleSide } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d'); draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side, transparent: alpha, alphaTest: alpha ? 0.4 : 0, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22 }) : new THREE.MeshBasicMaterial({ map: t, side, transparent: alpha, alphaTest: alpha ? 0.4 : 0 }));
  m.receiveShadow = true; return m;
}
export const text = (x, s, cx, cy, px, col = '#33262a', weight = 900, font = 'Montserrat, Arial, sans-serif') => { x.fillStyle = col; x.font = `${weight} ${px}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy); };
