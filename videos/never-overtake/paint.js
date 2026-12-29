// The board on the back: words in wet enamel that run off and climb up into other words (storyboard.md, "The paint"). One canvas a board, a pure function of its state.
import * as THREE from 'three';
import { clamp01, hash, lerp, sm } from './base.js';
export const BW = 1024, BH = 784;
const INK = '#ffd42a', CACHE = {};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** black enamel, scratched, with a painted border: the same on the truck and on the jeep */
function ground() {
  if (CACHE.ground) return CACHE.ground; const c = cv(BW, BH), x = c.getContext('2d'); x.fillStyle = '#121319'; x.fillRect(0, 0, BW, BH);
  for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${hash(i, 1) > 0.5 ? '150,160,185' : '0,0,0'},${0.05 + 0.1 * hash(i, 2)})`; x.lineWidth = 1 + 2 * hash(i, 3); const a = BW * hash(i, 4), b = BH * hash(i, 5); x.beginPath(); x.moveTo(a, b); x.lineTo(a + 90 * (hash(i, 6) - 0.5), b + 40 * (hash(i, 7) - 0.3)); x.stroke(); }
  x.lineWidth = 34; x.strokeStyle = '#c0271f'; x.strokeRect(17, 17, BW - 34, BH - 34); x.lineWidth = 8; x.strokeStyle = '#f3e7c4'; x.strokeRect(40, 40, BW - 80, BH - 80);
  for (let i = 0; i < 44; i++) { const u = i / 44 * 2 * (BW + BH), s = 17; let p; if (u < BW) p = [u, s]; else if (u < BW + BH) p = [BW - s, u - BW]; else if (u < 2 * BW + BH) p = [2 * BW + BH - u, BH - s]; else p = [s, 2 * (BW + BH) - u]; x.fillStyle = i % 2 ? '#f6c62c' : '#f3e7c4'; x.beginPath(); x.arc(p[0], p[1], 7, 0, 7); x.fill(); }
  return (CACHE.ground = c);
}
const LAY = { 2: { px: 330, y: [226, 540] }, 3: { px: 226, y: [168, 392, 616] } };
/** one line of a phrase as a mask, with the lowest painted point of every column (where drips start) */
function line(text, n, i) {
  const key = text + n; if (CACHE[key]) return CACHE[key]; const L = LAY[n]; let px = L.px; const c = cv(BW, 460), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; do { x.font = `800 ${px}px Montserrat`; px -= 6; } while (x.measureText(text).width > BW - 170);
  x.fillStyle = INK; x.fillText(text, BW / 2, 330); const d = x.getImageData(0, 0, BW, 460).data, low = new Int16Array(BW).fill(-1); let top = 460, bot = 0; for (let a = 0; a < BW; a++) for (let b = 459; b >= 0; b--) if (d[(b * BW + a) * 4 + 3] > 130) { if (low[a] < 0) low[a] = b; top = Math.min(top, b); bot = Math.max(bot, b); }
  // brush strokes: a lighter streak inside the letters
  x.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 70; k++) { x.strokeStyle = k % 3 ? 'rgba(255,244,170,0.35)' : 'rgba(196,128,0,0.35)'; x.lineWidth = 2 + 3 * hash(k, 1); const b = top + (bot - top) * hash(k, 2); x.beginPath(); x.moveTo(BW * hash(k, 3) - 60, b); x.quadraticCurveTo(BW * hash(k, 3) + 40, b - 8, BW * hash(k, 3) + 190, b + 6); x.stroke(); }
  return (CACHE[key] = { c, low, top, bot, mid: (top + bot) / 2, i });
}
/** One line: m 0 = whole, 1 = run off the board. age = seconds it has been wet (its drips grow). */
function drawLine(x, text, n, i, m, age) {
  const q = line(text, n, i), y0 = LAY[n].y[i] - q.mid; if (m >= 1) return; const s = 8;
  if (m <= 0.001) x.drawImage(q.c, 0, y0);
  else for (let a = 0; a < BW; a += s) { const h = 0.35 + 0.65 * (0.55 * hash(Math.floor(a / 40), i + 3) + 0.45 * hash(a / s, i + 9)), fall = 620 * m * m * h, st = 1 + 2.2 * m * h, H = q.bot - q.top + 8, al = clamp01((1 - m) / 0.3) * (hash(a / s, i) > m * 0.75 ? 1 : 0.35); x.globalAlpha = al; x.drawImage(q.c, a, q.top - 4, s, H, a, y0 + q.top - 4 + fall, s * (1 - 0.35 * m), H * st); }
  x.globalAlpha = 1; const k = 1 - sm(0, 0.5, m); if (k <= 0) return;
  for (let d = 0; d < 11; d++) { const a = Math.round(120 + 784 * ((d + 0.2 + 0.6 * hash(d, i + 21)) / 11)); if (q.low[a] < 0) continue; const len = (26 + 120 * hash(d, i + 5)) * (1 - Math.exp(-Math.max(0, age - 0.25 * hash(d, 8)) / (1.4 + 2 * hash(d, i + 2)))) * k, r = 5 + 4 * hash(d, i + 6), y = y0 + q.low[a] - 4; if (len < 3) continue; x.fillStyle = INK; x.beginPath(); x.moveTo(a - r * 0.9, y); x.lineTo(a - r * 0.55, y + len); x.arc(a, y + len, r, Math.PI, 0, true); x.lineTo(a + r * 0.9, y); x.fill(); x.fillStyle = 'rgba(255,252,220,0.85)'; x.beginPath(); x.ellipse(a - r * 0.3, y + len + 1, r * 0.25, r * 0.45, 0, 0, 7); x.fill(); }
}
/** state: [{ lines: ['...'], m: [per line], age }]; painted only when it changed */
export function board(w, h, name) {
  const c = cv(BW, BH), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; const e = cv(BW / 2, BH / 2), ex = e.getContext('2d'), et = new THREE.CanvasTexture(e); et.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: t, emissiveMap: et, emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.34, metalness: 0 }), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); o.receiveShadow = true; o.name = name; let last = null; const lay = cv(BW, BH), lx = lay.getContext('2d');
  o.userData.paint = (st) => { const key = st.map((p) => p.lines.join('|') + p.m.map((v) => v.toFixed(3)).join() + p.age.toFixed(1)).join('#'); if (key === last) return; last = key; lx.clearRect(0, 0, BW, BH); for (const p of st) p.lines.forEach((l, i) => drawLine(lx, l, p.lines.length, i, p.m[i], p.age));
    x.drawImage(ground(), 0, 0); x.save(); x.beginPath(); x.rect(46, 46, BW - 92, BH - 92); x.clip(); x.shadowColor = 'rgba(0,0,0,0.85)'; x.shadowBlur = 6; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.drawImage(lay, 0, 0); x.restore(); t.needsUpdate = true;
    ex.fillStyle = '#000'; ex.fillRect(0, 0, BW / 2, BH / 2); ex.save(); ex.beginPath(); ex.rect(23, 23, BW / 2 - 46, BH / 2 - 46); ex.clip(); ex.drawImage(lay, 0, 0, BW / 2, BH / 2); ex.restore(); et.needsUpdate = true; };
  o.userData.paint([]); return o;
}
void lerp;
