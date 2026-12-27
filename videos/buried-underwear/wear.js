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


// ================================================================ his straw hat
export function strawHat(card, { band = '#3f8a5a' } = {}) {
  const w = 620, h = 330, x0 = CX - w / 2, y0 = CY - R - 150, by = CY - R * 0.5, m = piece(card, x0, y0, w, h, ZF);
  m.userData.set(maps(`straw|${band}`, x0, y0, w, h, (c) => {
    const crown = new Path2D(); crown.moveTo(CX - 128, by - 12); crown.bezierCurveTo(CX - 140, by - 110, CX - 112, by - 178, CX - 40, by - 186); crown.quadraticCurveTo(CX, by - 168, CX + 40, by - 186); crown.bezierCurveTo(CX + 112, by - 178, CX + 140, by - 110, CX + 128, by - 12); crown.closePath();
    const brim = new Path2D(); brim.moveTo(CX - 278, by - 4); brim.bezierCurveTo(CX - 190, by - 62, CX + 190, by - 62, CX + 278, by - 4); brim.bezierCurveTo(CX + 258, by + 34, CX + 120, by + 22, CX, by + 24); brim.bezierCurveTo(CX - 120, by + 22, CX - 258, by + 34, CX - 278, by - 4); brim.closePath();
    const straw = (P, seed) => { c.save(); c.clip(P); for (let i = 0; i < 900; i++) { const x = x0 + hash(i, seed) * w, y = y0 + hash(i, seed + 1) * h, a = (i % 2 ? 0.35 : -0.35) + 0.2 * (hash(i, seed + 2) - 0.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); c.lineWidth = 3; c.strokeStyle = hash(i, seed + 3) > 0.5 ? 'rgba(255,238,170,.6)' : 'rgba(150,98,30,.42)'; c.stroke(); } c.restore(); };
    c.fillStyle = '#e9c163'; c.fill(crown); straw(crown, 3); c.save(); c.clip(crown); c.fillStyle = band; c.fillRect(CX - 160, by - 66, 320, 46); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(CX - 160, by - 64, 320, 9); c.restore(); inkP(c, crown, 8); c.fillStyle = '#edc96f'; c.fill(brim); straw(brim, 9); inkP(c, brim, 8); c.beginPath(); c.moveTo(CX - 250, by + 2); c.bezierCurveTo(CX - 140, by - 26, CX + 140, by - 26, CX + 250, by + 2); ink(c, 3, 'rgba(120,76,20,.55)'); for (const [x, y, dx, dy] of [[-276, -4, -20, 10], [-262, 10, -16, 16], [272, 0, 22, 8], [252, 16, 14, 15]]) { c.beginPath(); c.moveTo(CX + x, by + y); c.lineTo(CX + x + dx, by + y + dy); ink(c, 5); }
  })); const g = faceGroup(card); g.add(g.userData.follow(m)); card.pivot.add(g); return g;
}
// ================================================================ her head scarf, yellow with white dots
export function headScarf(card, { col = '#f5b81f', dot = '#fffbe8' } = {}) {
  const w = 560, h = 420, x0 = CX - w / 2, y0 = CY - R - 70, m = piece(card, x0, y0, w, h, ZF), tie = piece(card, x0, y0, w, h, -ZF);
  m.userData.set(maps(`scarf|${col}`, x0, y0, w, h, (c) => {
    const P = new Path2D(); P.moveTo(CX - R * 1.03, CY - 8); P.bezierCurveTo(CX - R * 1.16, CY - R * 0.9, CX - R * 0.6, CY - R * 1.2, CX, CY - R * 1.18); P.bezierCurveTo(CX + R * 0.6, CY - R * 1.2, CX + R * 1.16, CY - R * 0.9, CX + R * 1.03, CY - 8); P.bezierCurveTo(CX + R * 0.86, CY - R * 0.52, CX + R * 0.5, CY - R * 0.66, CX, CY - R * 0.68); P.bezierCurveTo(CX - R * 0.5, CY - R * 0.66, CX - R * 0.86, CY - R * 0.52, CX - R * 1.03, CY - 8); P.closePath(); c.fillStyle = col; c.fill(P); c.save(); c.clip(P); for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(x0 + 20 + i * 42 + (j % 2) * 21, y0 + 24 + j * 34, 8.5, 0, TAU); c.fillStyle = dot; c.fill(); } for (const s of [-1, 1]) { c.beginPath(); c.moveTo(CX + s * R * 0.98, CY - 30); c.quadraticCurveTo(CX + s * R * 0.62, CY - R * 0.95, CX + s * 8, CY - R * 1.12); ink(c, 4, 'rgba(140,80,0,.4)'); } c.restore(); inkP(c, P, 8);
  }));
  tie.userData.set(maps(`scarftie|${col}`, x0, y0, w, h, (c) => { for (const [a, b, d, e] of [[60, 40, 74, 96], [40, 66, 26, 126]]) { const P = new Path2D(), X = CX + R * 0.96, Y = CY + 8; P.moveTo(X - 26, Y - 18); P.quadraticCurveTo(X + a, Y + b - 40, X + d, Y + e); P.quadraticCurveTo(X + a - 34, Y + b + 20, X - 26, Y + 24); P.closePath(); c.fillStyle = col; c.fill(P); inkP(c, P, 7); } }));
  const g = faceGroup(card); g.add(g.userData.follow(m)); card.pivot.add(g, tie); return g;
}
/** Two braids for the Swiss girl. */
export function braids(card, { col = '#e8b04a', bow = '#e0342c' } = {}) { const w = 560, h = 420, x0 = CX - w / 2, y0 = CY - 40, m = piece(card, x0, y0, w, h, -ZF); m.userData.set(maps(`braids|${col}`, x0, y0, w, h, (c) => { for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(CX + s * (R * 1.0 + 8 + i * 5), CY + 40 + i * 40, 30 - i * 1.5, 28, s * (i % 2 ? 0.5 : -0.3), 0, TAU); c.fillStyle = col; c.fill(); ink(c, 7); } c.beginPath(); c.ellipse(CX + s * (R + 40), CY + 280, 22, 14, 0.4 * s, 0, TAU); c.fillStyle = bow; c.fill(); ink(c, 6); } })); card.pivot.add(m); return m; }
void furPath; void ell; void spline; void weave; void poly; void clamp01; void lerp; void inkMaps; void mixHex;
