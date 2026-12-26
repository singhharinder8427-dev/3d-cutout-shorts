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
/** His round straw hat with a green band. */
export function strawHat(card) {
  const yb = CY - R * 0.52, top = CY - R - 74; return flat(card, 'da-straw', CX - 340, top - 30, 680, 420, (c) => {
    const B = new Path2D(); B.ellipse(CX, yb + 12, R * 1.42, 62, 0, 0, TAU); c.fillStyle = '#e9bf62'; c.fill(B); c.save(); c.clip(B); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(CX, yb + 12 - 3, R * (0.72 + 0.09 * i), 26 + 5 * i, 0, 0, TAU); ink(c, 3, i % 2 ? '#c8963c' : '#f7dc92'); } for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU; c.beginPath(); c.moveTo(CX + Math.cos(a) * R * 0.8, yb + 10 + Math.sin(a) * 30); c.lineTo(CX + Math.cos(a) * R * 1.42, yb + 12 + Math.sin(a) * 60); ink(c, 1.8, 'rgba(140,90,30,.45)'); } c.restore(); inkP(c, B, 8);
    const K = new Path2D(); K.moveTo(CX - R * 0.84, yb + 6); K.bezierCurveTo(CX - R * 0.9, yb - 120, CX - R * 0.62, top, CX, top); K.bezierCurveTo(CX + R * 0.62, top, CX + R * 0.9, yb - 120, CX + R * 0.84, yb + 6); K.quadraticCurveTo(CX, yb + 44, CX - R * 0.84, yb + 6); K.closePath(); c.fillStyle = '#f2cd76'; c.fill(K); c.save(); c.clip(K); for (let y = top; y < yb + 40; y += 13) { c.beginPath(); c.moveTo(CX - R, y); c.quadraticCurveTo(CX, y + 30, CX + R, y); ink(c, 3, 'rgba(176,120,40,.55)'); } for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(CX + i * 24, top - 6); c.quadraticCurveTo(CX + i * 31, yb - 60, CX + i * 28, yb + 40); ink(c, 2, 'rgba(255,240,190,.6)'); }
    c.beginPath(); c.moveTo(CX - R, yb - 26); c.quadraticCurveTo(CX, yb + 12, CX + R, yb - 26); c.lineTo(CX + R, yb + 14); c.quadraticCurveTo(CX, yb + 52, CX - R, yb + 14); c.closePath(); c.fillStyle = '#3f8a4e'; c.fill(); ink(c, 5); c.restore(); inkP(c, K, 8);
  });
}
/** A striped sleeping mask pushed up on her forehead. */
export function sleepMask(card) {
  const y = CY - R * 0.66; return flat(card, 'da-mask', CX - 300, y - 120, 600, 240, (c) => { c.beginPath(); c.moveTo(CX - R * 1.0, y + 34); c.quadraticCurveTo(CX, y - 30, CX + R * 1.0, y + 34); ink(c, 24); c.beginPath(); c.moveTo(CX - R * 0.99, y + 34); c.quadraticCurveTo(CX, y - 30, CX + R * 0.99, y + 34); ink(c, 11, '#f7a8c0'); const P = new Path2D(); P.moveTo(CX - 150, y - 34); P.bezierCurveTo(CX - 80, y - 66, CX + 80, y - 66, CX + 150, y - 34); P.bezierCurveTo(CX + 172, y + 36, CX + 60, y + 60, CX + 18, y + 22); P.quadraticCurveTo(CX, y + 8, CX - 18, y + 22); P.bezierCurveTo(CX - 60, y + 60, CX - 172, y + 36, CX - 150, y - 34); P.closePath(); c.fillStyle = '#f7c0d2'; c.fill(P); inkP(c, P, 8); for (const s of [-1, 1]) { c.beginPath(); c.arc(CX + s * 78, y - 12, 34, 0.25, Math.PI - 0.25); ink(c, 6, '#7a3a56'); for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(CX + s * 78 + k * 20, y + 18 - 5 * Math.abs(k)); c.lineTo(CX + s * 78 + k * 27, y + 31 - 6 * Math.abs(k)); ink(c, 5, '#7a3a56'); } } });
}
/** The marching cap: a yellow cap with two round eyes and an orange duck bill for a peak. */
export function billCap(card) {
  const yb = CY - R * 0.40, top = CY - R - 96; return flat(card, 'da-billcap', CX - 330, top - 90, 660, 520, (c) => { const K = new Path2D(); K.moveTo(CX - R * 1.03, yb + 6); K.bezierCurveTo(CX - R * 1.14, yb - 190, CX - R * 0.6, top, CX, top); K.bezierCurveTo(CX + R * 0.6, top, CX + R * 1.14, yb - 190, CX + R * 1.03, yb + 6); K.quadraticCurveTo(CX, yb - 40, CX - R * 1.03, yb + 6); K.closePath(); c.fillStyle = '#ffd331'; c.fill(K); c.save(); c.clip(K); for (let i = 0; i < 46; i++) { const x = CX - R + 2 * R * hash(i, 3), y = lerp(top + 20, yb, hash(i, 4)); c.beginPath(); c.arc(x, y, 16, 0.4, 2.4); ink(c, 3.5, 'rgba(214,140,10,.5)'); } c.restore(); inkP(c, K, 9); for (const [dx, k] of [[-14, -0.5], [6, 0.1], [22, 0.6]]) { c.beginPath(); c.moveTo(CX + dx * 0.3, top + 6); c.quadraticCurveTo(CX + dx, top - 40, CX + dx + k * 50, top - 62); ink(c, 13); c.beginPath(); c.moveTo(CX + dx * 0.3, top + 6); c.quadraticCurveTo(CX + dx, top - 40, CX + dx + k * 50, top - 62); ink(c, 5, '#ffd331'); }
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(CX + s * 88, yb - 124, 47, 54, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); ink(c, 8); c.beginPath(); c.arc(CX + s * 88 - s * 12, yb - 116, 21, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(CX + s * 88 - s * 12 - 7, yb - 125, 7, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
    const L = new Path2D(); L.moveTo(CX - R * 1.0, yb - 14); L.bezierCurveTo(CX - R * 0.7, yb - 84, CX + R * 0.7, yb - 84, CX + R * 1.0, yb - 14); L.bezierCurveTo(CX + R * 1.3, yb + 40, CX + R * 0.8, yb + 74, CX, yb + 62); L.bezierCurveTo(CX - R * 0.8, yb + 74, CX - R * 1.3, yb + 40, CX - R * 1.0, yb - 14); L.closePath(); c.fillStyle = '#ff9420'; c.fill(L); c.save(); c.clip(L); c.beginPath(); c.moveTo(CX - R * 1.2, yb + 44); c.quadraticCurveTo(CX, yb + 6, CX + R * 1.2, yb + 44); c.lineTo(CX + R * 1.2, yb + 90); c.lineTo(CX - R * 1.2, yb + 90); c.closePath(); c.fillStyle = '#e0700e'; c.fill(); c.restore(); inkP(c, L, 9); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(CX + s * 26, yb - 36, 7, 11, s * 0.4, 0, TAU); c.fillStyle = '#a84a06'; c.fill(); } });
}
/** The rival from behind: a full head of brown waves down to the collar. */
export function backHair(card, hair) {
  const g = flat(card, 'da-backhair', CX - R * 1.25, CY - R * 1.1, R * 2.5, R * 2.75, (c) => { const K = new Path2D(); K.moveTo(CX - R * 0.99, CY - R * 0.1); K.bezierCurveTo(CX - R * 0.99, CY - R * 1.3, CX + R * 0.99, CY - R * 1.3, CX + R * 0.99, CY - R * 0.1); K.bezierCurveTo(CX + R * 1.06, CY + R * 0.5, CX + R * 0.92, CY + R * 0.95, CX + R * 0.62, CY + R * 1.04); for (let i = 0; i < 5; i++) { const x0 = CX + R * (0.62 - 0.248 * i), x1 = x0 - R * 0.248; K.quadraticCurveTo((x0 + x1) / 2, CY + R * 1.24, x1, CY + R * 1.04); } K.bezierCurveTo(CX - R * 0.92, CY + R * 0.95, CX - R * 1.06, CY + R * 0.5, CX - R * 0.99, CY - R * 0.1); K.closePath(); c.fillStyle = hair; c.fill(K); c.save(); c.clip(K); for (let i = 0; i < 15; i++) { const u = ((i + 0.5) / 15) * 2 - 1; c.beginPath(); c.moveTo(CX + u * R * 0.25, CY - R * 1.0); c.bezierCurveTo(CX + u * R * 1.0, CY - R * 0.4, CX + u * R * 0.9 + 16 * Math.sin(i * 2), CY + R * 0.4, CX + u * R * 0.84, CY + R * 1.2); ink(c, i % 3 ? 5 : 8, i % 3 ? mixHex(hair, '#3a140a', 0.35) : mixHex(hair, '#e0a070', 0.3)); } c.restore(); inkP(c, K, 9); }, 0.008); return [g];
}
/** A yellow rain hat, wide at the back. */
export function rainHat(card) {
  const yb = CY - R * 0.42, top = CY - R - 60; return flat(card, 'da-rainhat', CX - 350, top - 20, 700, 460, (c) => { const B = new Path2D(); B.moveTo(CX - R * 0.96, yb - 20); B.bezierCurveTo(CX - R * 1.4, yb + 10, CX - R * 1.6, yb + 90, CX - R * 1.34, yb + 104); B.bezierCurveTo(CX - R * 0.9, yb + 66, CX - R * 0.5, yb + 36, CX, yb + 34); B.bezierCurveTo(CX + R * 0.5, yb + 36, CX + R * 0.9, yb + 66, CX + R * 1.34, yb + 104); B.bezierCurveTo(CX + R * 1.6, yb + 90, CX + R * 1.4, yb + 10, CX + R * 0.96, yb - 20); B.closePath(); c.fillStyle = '#f0b81c'; c.fill(B); inkP(c, B, 9); const K = new Path2D(); K.moveTo(CX - R * 1.0, yb + 4); K.bezierCurveTo(CX - R * 1.08, yb - 160, CX - R * 0.56, top, CX, top); K.bezierCurveTo(CX + R * 0.56, top, CX + R * 1.08, yb - 160, CX + R * 1.0, yb + 4); K.quadraticCurveTo(CX, yb - 30, CX - R * 1.0, yb + 4); K.closePath(); c.fillStyle = '#ffd22e'; c.fill(K); c.save(); c.clip(K); for (const s of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(CX, top); c.quadraticCurveTo(CX + s * R * 1.3, top + 60, CX + s * R * 1.5, yb + 10); ink(c, 5, '#d99c10'); } c.beginPath(); c.moveTo(CX - R * 0.6, top + 60); c.quadraticCurveTo(CX - R * 0.8, yb - 100, CX - R * 0.78, yb - 50); ink(c, 13, 'rgba(255,255,255,.75)'); for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(CX - R * 0.9 + R * 1.8 * hash(i, 5), lerp(top + 30, yb - 10, hash(i, 6)), 5 + 4 * hash(i, 7), 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); } c.restore(); inkP(c, K, 9); });
}
void furPath; void ell; void spline; void weave; void poly; void clamp01; void mixHex; void faceGroup; void BODY_TOP; void lerp;
