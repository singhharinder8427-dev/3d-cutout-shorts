// Flat costume pieces drawn in the cards' own ink-outline style and added to a card's pivot (card-local metres: origin at the feet,
// head centre about (0, 1.35), head radius about 0.33). Each piece is a canvas drawing on a plane just in front of (+z) or behind (-z)
// the card's picture, lit by the card's own key and shade colours (copied from the card every frame), alpha-masked, and noRay.
// Give the card `hair: 'bald'` and no hat where a piece replaces them.
import * as THREE from 'three';
import { CARD_H, GEO, litCardMaterial, PX_M } from 'cutout';
import { hash, noRay } from './base.js';
import { INK, inkMaps } from './ink.js';

const { R, CX, CY } = GEO, ZF = 0.012;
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



const flat = (card, key, x0, y0, w, h, draw, z = ZF) => { const g = new THREE.Group(), m = piece(card, x0, y0, w, h, z); m.userData.set(maps(key, x0, y0, w, h, draw)); g.add(m); card.pivot.add(g); return g; };
/** The burglar's eye mask: a dark band under his own eyes' whites; it slides with the face. */
export function domino(card) {
  const g = new THREE.Group(), y = CY + R * 0.06, m = piece(card, CX - 230, y - 90, 460, 180, ZF); m.userData.set(maps('pg-domino', CX - 230, y - 90, 460, 180, (c) => {
    const P = new Path2D(); P.moveTo(CX - R * 0.98, y - 34); P.quadraticCurveTo(CX, y - 72, CX + R * 0.98, y - 34); P.quadraticCurveTo(CX + R * 0.99, y + 30, CX + R * 0.62, y + 46); P.quadraticCurveTo(CX + 26, y + 56, CX, y + 14); P.quadraticCurveTo(CX - 26, y + 56, CX - R * 0.62, y + 46); P.quadraticCurveTo(CX - R * 0.99, y + 30, CX - R * 0.98, y - 34); P.closePath();
    for (const s of [-1, 1]) P.ellipse(CX + s * R * 0.40, y - 4, 45, 42, 0, 0, Math.PI * 2); c.fillStyle = '#26324a'; c.fill(P, 'evenodd'); inkP(c, P, 5); }, 8)); g.add(m); card.pivot.add(g); const f = m.onBeforeRender; m.onBeforeRender = (...a) => { f(...a); }; g.userData.step = () => { g.position.x = ((card.marks && card.marks.turn) || 0) * R * 0.24 * PX_M; }; return g;
}
/** A gull's feather in the trapper's hat band. */
export const feather = (card) => flat(card, 'pg-feather', CX + 60, CY - R - 170, 170, 230, (c) => { const x = CX + 96, y = CY - R + 26; c.save(); c.translate(x, y); c.rotate(0.38); const P = new Path2D(); P.moveTo(0, 0); P.bezierCurveTo(-34, -46, -26, -118, 6, -158); P.bezierCurveTo(32, -116, 34, -44, 0, 0); P.closePath(); c.fillStyle = '#f4f8fc'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#5d7086'; c.fillRect(-60, -180, 120, 62); c.restore(); inkP(c, P, 6); c.beginPath(); c.moveTo(0, 6); c.lineTo(5, -132); ink(c, 4, '#7f92a6'); c.restore(); });
void hash; void inkP; void mixHex; void poly; void weave; void faceGroup;
