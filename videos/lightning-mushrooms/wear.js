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



const flat = (card, key, x0, y0, w, h, draw, z = ZF) => { const g = new THREE.Group(), m = piece(card, x0, y0, w, h, z); m.userData.set(maps(key, x0, y0, w, h, draw)); g.add(m); card.pivot.add(g); return g; };
/** The farmer's wide, shallow sedge hat: pale silver-straw rings from a small point. */
export function sedgeHat(card) {
  const yb = CY - R * 0.34, top = CY - R - 92; return flat(card, 'lm-sedge', CX - 400, top - 20, 800, 420, (c) => { const K = new Path2D(); K.moveTo(CX - 372, yb + 34); K.quadraticCurveTo(CX - 170, yb - 72, CX, top); K.quadraticCurveTo(CX + 170, yb - 72, CX + 372, yb + 34); K.quadraticCurveTo(CX, yb + 92, CX - 372, yb + 34); K.closePath(); c.fillStyle = '#d5dbd6'; c.fill(K); c.save(); c.clip(K); for (let i = -22; i < 23; i++) { c.beginPath(); c.moveTo(CX + i * 2, top); c.quadraticCurveTo(CX + i * 11, yb - 60, CX + i * 19, yb + 100); ink(c, 3, i % 3 ? 'rgba(110,130,140,.4)' : 'rgba(255,255,255,.65)'); } for (let k = 1; k < 7; k++) { const u = k / 7; c.beginPath(); c.moveTo(CX - 372 * u, lerp(top, yb + 34, u ** 0.8)); c.quadraticCurveTo(CX, lerp(top, yb + 92, u) + 16, CX + 372 * u, lerp(top, yb + 34, u ** 0.8)); ink(c, 4, 'rgba(96,116,130,.6)'); } c.beginPath(); c.moveTo(CX - 372, yb + 34); c.quadraticCurveTo(CX, yb + 92, CX + 372, yb + 34); c.lineTo(CX + 372, yb + 14); c.quadraticCurveTo(CX, yb + 66, CX - 372, yb + 14); c.closePath(); c.fillStyle = 'rgba(80,100,130,.35)'; c.fill(); c.restore(); inkP(c, K, 9); c.beginPath(); c.arc(CX, top + 6, 15, 0, TAU); c.fillStyle = '#5a74b8'; c.fill(); ink(c, 6); });
}
/** Big white headphones resting round the neighbour's neck. */
export function headphones(card) { const y = BODY_TOP + 10; return flat(card, 'lm-phones', CX - 200, y - 90, 400, 220, (c) => { c.beginPath(); c.moveTo(CX - 118, y + 18); c.quadraticCurveTo(CX, y + 92, CX + 118, y + 18); ink(c, 30); c.beginPath(); c.moveTo(CX - 118, y + 18); c.quadraticCurveTo(CX, y + 92, CX + 118, y + 18); ink(c, 17, '#f4f8ff'); for (const s of [-1, 1]) { c.save(); c.translate(CX + s * 122, y + 14); c.rotate(s * 0.35); c.beginPath(); c.ellipse(0, 0, 33, 46, 0, 0, TAU); c.fillStyle = '#f4f8ff'; c.fill(); ink(c, 8); c.beginPath(); c.ellipse(s * 7, 0, 17, 28, 0, 0, TAU); c.fillStyle = '#6f8ff0'; c.fill(); ink(c, 5); c.restore(); } }); }
/** Fat blue ear defenders. */
export function earDefenders(card) { return flat(card, 'lm-ears', CX - 290, CY - R - 90, 580, R * 2 + 120, (c) => { c.beginPath(); c.arc(CX, CY - 6, R * 1.1, Math.PI * 1.04, Math.PI * 1.96); ink(c, 34); c.beginPath(); c.arc(CX, CY - 6, R * 1.1, Math.PI * 1.04, Math.PI * 1.96); ink(c, 19, '#3f66d8'); for (const s of [-1, 1]) { const P = new Path2D(); P.ellipse(CX + s * R * 1.08, CY + 16, 44, 74, 0, 0, TAU); c.fillStyle = '#4f7af0'; c.fill(P); inkP(c, P, 9); c.beginPath(); c.ellipse(CX + s * R * 1.14, CY + 16, 17, 46, 0, 0, TAU); c.fillStyle = '#a9c4ff'; c.fill(); ink(c, 5); } }); }
/** A small pile of snow on the hat: k 0..1. */
export function hatSnow(card) { const yb = CY - R * 0.34, top = CY - R - 92; return flat(card, 'lm-hatsnow', CX - 330, top - 70, 660, 300, (c) => { const K = new Path2D(); K.moveTo(CX - 290, yb - 4); K.bezierCurveTo(CX - 210, yb - 90, CX - 110, top - 20, CX, top - 34); K.bezierCurveTo(CX + 110, top - 20, CX + 210, yb - 90, CX + 290, yb - 4); for (let i = 0; i < 6; i++) { const x0 = CX + 290 - i * 96.6, x1 = x0 - 96.6; K.quadraticCurveTo((x0 + x1) / 2, yb - 4 - 60 * Math.sin((i + 0.5) / 6 * Math.PI) + 34, x1, i === 5 ? yb - 4 : yb - 14 - 66 * Math.sin((i + 1) / 6 * Math.PI)); } K.closePath(); c.fillStyle = '#f6faff'; c.fill(K); inkP(c, K, 7, '#8fa8cc'); }, ZF + 0.004); }
void furPath; void ell; void spline; void weave; void poly; void clamp01; void mixHex; void faceGroup; void hash;
