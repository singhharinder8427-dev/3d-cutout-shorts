// Drawing helpers for costume pieces in the cards' ink style (from the cherry Short's dog.js).
import * as THREE from 'three';
import { LIT } from 'cutout';
import { TAU } from './base.js';
export const INK = '#1a1a1f';
function blur(a, w, h, r) { const t = new Float32Array(w * h), k = 1 / (2 * r + 1); for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = s * k; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s * k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } }
export function inkMaps(c, { dome = 26, k = 1 } = {}) {
  const w = c.width, h = c.height, ctx = c.getContext('2d'), img = ctx.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = img[i * 4 + 3] > 127 ? 1 : 0;
  const m = a.slice(); for (let p = 0; p < 3; p++) blur(a, w, h, dome);
  const nc = document.createElement('canvas'); nc.width = w; nc.height = h; const nd = new ImageData(w, h), K = dome * 3.1 * k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let nx = 0, ny = 0; if (m[i]) { nx = -(a[y * w + Math.min(w - 1, x + 1)] - a[y * w + Math.max(0, x - 1)]) * K; ny = (a[Math.min(h - 1, y + 1) * w + x] - a[Math.max(0, y - 1) * w + x]) * K; } const l = Math.hypot(nx, ny, 1); nd.data[i * 4] = (nx / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[i * 4 + 3] = 255; }
  nc.getContext('2d').putImageData(nd, 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const normalMap = new THREE.CanvasTexture(nc); normalMap.colorSpace = THREE.NoColorSpace;
  const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const sx = sc.getContext('2d'), dr = LIT.card.shadowDilate * 0.6; for (let q = 0; q < 12; q++) sx.drawImage(c, Math.cos((q / 12) * TAU) * dr, Math.min(0, Math.sin((q / 12) * TAU) * dr)); sx.drawImage(c, 0, 0);
  const shadowMap = new THREE.CanvasTexture(sc); shadowMap.generateMipmaps = false; shadowMap.minFilter = THREE.LinearFilter; shadowMap.colorSpace = THREE.SRGBColorSpace;
  return { map, normalMap, shadowMap };
}
