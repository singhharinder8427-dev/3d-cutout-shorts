// Flat costume pieces drawn in the cards' own ink-outline style and added to a card's pivot (card-local metres: origin at the feet,
// head centre about (0, 1.35), head radius about 0.33). Each piece is a canvas drawing on a plane just in front of (+z) or behind (-z)
// the card's picture, lit by the card's own key and shade colours (copied from the card every frame), alpha-masked, and noRay.
// Give the card `hair: 'bald'` and no hat where a piece replaces them.
import * as THREE from 'three';
import { CARD_H, GEO, litCardMaterial, PX_M } from 'cutout';
import { clamp01, hash, lerp, noRay, TAU } from './base.js';
import { ell, furPath, INK, inkMaps, spline } from './ink.js';

const { R, CX, CY, BODY_TOP } = GEO, ZF = 0.012;
let BLACK = null; const blackTex = () => { if (!BLACK) { BLACK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); BLACK.needsUpdate = true; } return BLACK; };
const ink = (ctx, w = 8, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const inkP = (ctx, P, w = 8, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(P); };
const mixHex = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
const cache = new Map();
/** Textures for one drawing, cached by key. The canvas covers card pixels [x0, x0 + w] x [y0, y0 + h]; draw() works in card pixels. */
function maps(key, x0, y0, w, h, draw, dome = 16) { if (!cache.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.translate(-x0, -y0); draw(ctx); cache.set(key, inkMaps(c, { dome })); } return cache.get(key); }
/** A plane over card pixels [x0, x0 + w] x [y0, y0 + h] at depth z, shaded with the card's own light. set(maps) swaps the drawing. */
function piece(card, x0, y0, w, h, z) {
  const mat = litCardMaterial(), geo = new THREE.PlaneGeometry(w * PX_M, h * PX_M).translate((x0 + w / 2 - CX) * PX_M, (CARD_H - (y0 + h / 2)) * PX_M, 0), m = new THREE.Mesh(geo, mat); mat.uniforms.emissiveMap.value = blackTex(); m.position.z = z; m.receiveShadow = true; m.castShadow = false; m.renderOrder = z > 0 ? 1 : 0;
  m.onBeforeRender = () => { const u = card.mat && card.mat.uniforms; if (!u || !u.keyDir) return; mat.uniforms.keyDir.value.copy(u.keyDir.value); mat.uniforms.keyCol.value.copy(u.keyCol.value); mat.uniforms.shadowCol.value.copy(u.shadowCol.value); };
  m.userData.set = (mp) => { if (m.userData.maps === mp) return; m.userData.maps = mp; mat.uniforms.map.value = mp.map; mat.uniforms.normalMap.value = mp.normalMap; mat.needsUpdate = true; };
  return noRay(m);
}
/** A group on the card that follows the face as it turns (marks.turn slides the features sideways). */
function faceGroup(card) { const g = new THREE.Group(); g.userData.follow = (mesh) => { const base = mesh.onBeforeRender; mesh.onBeforeRender = (...a) => { base(...a); g.position.x = ((card.marks && card.marks.turn) || 0) * R * 0.12 * PX_M; g.updateMatrixWorld(true); }; return mesh; }; return g; }
const weave = (ctx, x0, y0, w, h, col, n = 500, seed = 1) => { for (let i = 0; i < n; i++) { ctx.fillStyle = col(hash(i, seed + 3)); ctx.fillRect(x0 + hash(i, seed) * w, y0 + hash(i, seed + 1) * h, 2 + 9 * hash(i, seed + 2), 2.5); } };


// ================================================================ the farmer's headwrap
/** A tall print headwrap in orange and indigo, with a knot at the front and small hoop earrings. */
export function headwrap(card, { a = '#f08a1c', b = '#2b2f86', c = '#ffd24a' } = {}) {
  const x0 = CX - 330, y0 = CY - R - 210, w = 660, h = 620, yb = CY - R * 0.42, top = CY - R - 150, m = piece(card, x0, y0, w, h, ZF), g = new THREE.Group(); g.add(m);
  m.userData.set(maps(`wrap|${a}${b}`, x0, y0, w, h, (ctx) => {
    const P = new Path2D(); P.moveTo(CX - R * 0.98, yb + 34); P.bezierCurveTo(CX - R * 1.26, yb - 90, CX - R * 1.12, top + 26, CX - R * 0.42, top + 4); P.bezierCurveTo(CX - R * 0.1, top - 22, CX + R * 0.4, top - 14, CX + R * 0.66, top + 26); P.bezierCurveTo(CX + R * 1.18, top + 70, CX + R * 1.2, yb - 80, CX + R * 0.98, yb + 34); P.bezierCurveTo(CX + R * 0.6, yb - 22, CX - R * 0.6, yb - 22, CX - R * 0.98, yb + 34); P.closePath(); ctx.fillStyle = a; ctx.fill(P); ctx.save(); ctx.clip(P);
    // printed bands that wind round the head
    for (let i = 0; i < 6; i++) { const y = yb + 30 - i * 62; ctx.beginPath(); ctx.moveTo(x0, y - 60); ctx.bezierCurveTo(CX - R * 0.4, y + 26, CX + R * 0.4, y - 10, x0 + w, y - 96); ctx.lineWidth = 26; ctx.strokeStyle = b; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = c; ctx.stroke(); for (let k = 0; k < 13; k++) { const u = k / 12, q = 1 - u, X = q * q * q * x0 + 3 * q * q * u * (CX - R * 0.4) + 3 * q * u * u * (CX + R * 0.4) + u * u * u * (x0 + w), Y = q * q * q * (y - 60) + 3 * q * q * u * (y + 26) + 3 * q * u * u * (y - 10) + u * u * u * (y - 96) - 31; ctx.beginPath(); ctx.moveTo(X, Y - 10); ctx.lineTo(X + 9, Y); ctx.lineTo(X, Y + 10); ctx.lineTo(X - 9, Y); ctx.closePath(); ctx.fillStyle = k % 2 ? '#fff1cc' : '#c8322a'; ctx.fill(); } }
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(CX - R * 0.9 + i * 40, yb + 20); ctx.quadraticCurveTo(CX - R * 0.7 + i * 62, top + 150, CX - R * 0.2 + i * 50, top + 14); ink(ctx, 3.5, 'rgba(60,20,10,.45)'); } ctx.restore(); inkP(ctx, P, 8);
    // the knot: two leaves of cloth and a bud
    for (const s of [-1, 1]) { const L = new Path2D(); L.moveTo(CX + 26, top + 74); L.bezierCurveTo(CX + 26 + s * 40, top - 6, CX + 26 + s * 126, top - 22, CX + 26 + s * 116, top + 44); L.bezierCurveTo(CX + 26 + s * 104, top + 92, CX + 26 + s * 46, top + 104, CX + 26, top + 74); ctx.fillStyle = s < 0 ? b : a; ctx.fill(L); ctx.save(); ctx.clip(L); ctx.beginPath(); ctx.moveTo(CX + 26, top + 76); ctx.quadraticCurveTo(CX + 26 + s * 60, top + 26, CX + 26 + s * 110, top + 22); ctx.lineWidth = 9; ctx.strokeStyle = c; ctx.stroke(); ctx.restore(); inkP(ctx, L, 7); } ctx.beginPath(); ctx.ellipse(CX + 26, top + 72, 26, 23, 0, 0, TAU); ctx.fillStyle = '#c8322a'; ctx.fill(); ink(ctx, 6);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(CX + s * R * 1.0, CY + R * 0.42, 17, 0, TAU); ink(ctx, 11); ctx.beginPath(); ctx.arc(CX + s * R * 1.0, CY + R * 0.42, 17, 0, TAU); ink(ctx, 5, '#ffcf3a'); }
  })); card.pivot.add(g); return g;
}
// ================================================================ the salesman after the bees
/** A swollen red nose and two bumps. userData.show(k): 0 hidden, 1 full size; it throbs with T. */
export function swollen(card) {
  const g = faceGroup(card), s = 230, x0 = CX - s / 2, y0 = CY - s / 2 + 16, m = g.userData.follow(piece(card, x0, y0, s, s, ZF * 1.6)); m.userData.set(maps('swollen', x0, y0, s, s, (ctx) => { const gr = ctx.createRadialGradient(CX - 16, CY + 2, 4, CX, CY + 18, 66); gr.addColorStop(0, '#ff9a86'); gr.addColorStop(0.5, '#ee3a2c'); gr.addColorStop(1, '#b81a1a'); ctx.beginPath(); ctx.ellipse(CX, CY + 18, 58, 53, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill(); ink(ctx, 7); ctx.beginPath(); ctx.ellipse(CX - 20, CY - 4, 13, 9, -0.5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill(); }));
  const y = (CARD_H - (CY + 18)) * PX_M; const h = new THREE.Group(); h.position.y = y; m.position.y = -y; h.add(m); g.add(h); const b = piece(card, CX - 210, CY - 200, 420, 190, ZF * 1.5); b.userData.set(maps('bumps', CX - 210, CY - 200, 420, 190, (ctx) => { for (const [x, yy, r] of [[-120, -112, 27], [96, -140, 23], [150, -70, 18]]) { ctx.beginPath(); ctx.arc(CX + x, CY + yy, r, 0, TAU); ctx.fillStyle = '#e8574a'; ctx.fill(); ink(ctx, 5); ctx.beginPath(); ctx.arc(CX + x - 6, CY + yy - 7, r * 0.28, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); } })); g.add(b);
  card.pivot.add(g); g.userData.show = (k, T) => { g.visible = k > 0.01; h.scale.setScalar(k * (1 + 0.05 * Math.sin(T * 9))); }; return g;
}
void furPath; void ell; void spline; void weave; void poly; void clamp01; void lerp; void inkMaps; void mixHex;
