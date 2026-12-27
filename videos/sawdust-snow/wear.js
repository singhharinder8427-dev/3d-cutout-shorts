// Flat costume pieces drawn in the cards' own ink-outline style and added to a card's pivot (card-local metres: origin at the feet,
// head centre about (0, 1.35), head radius about 0.33). Each piece is a canvas drawing on a plane just in front of (+z) or behind (-z)
// the card's picture, lit by the card's own key and shade colours (copied from the card every frame), alpha-masked, and noRay.
// Give the card `hair: 'bald'` and no hat where a piece replaces them.
import * as THREE from 'three';
import { blendKeepAlpha, CARD_H, GEO, litCardMaterial, PX_M, softSprite } from 'cutout';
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
/** Ice-blue fluffy earmuffs on a white band, and a few freckles. */
export function earmuffs(card) {
  return flat(card, 'ss-muffs', CX - R * 1.62, CY - R * 1.42, R * 3.24, R * 2.3, (c) => { c.beginPath(); c.arc(CX, CY - R * 0.02, R * 1.13, Math.PI * 1.04, Math.PI * 1.96); ink(c, 34); c.beginPath(); c.arc(CX, CY - R * 0.02, R * 1.13, Math.PI * 1.04, Math.PI * 1.96); ink(c, 20, '#f4f9ff');
    for (const s of [-1, 1]) { const P = furPath(ell(CX + s * R * 1.13, CY + R * 0.06, R * 0.27, R * 0.38, 26), { sp: 15, len: 15, kn: 1, flow: [0, 0.1], seed: s + 5 }); c.fillStyle = '#a8dcf4'; c.fill(P); c.save(); c.clip(P); for (let i = 0; i < 40; i++) { const x = CX + s * R * 1.13 + (hash(i, 3) - 0.5) * R * 0.6, y = CY + R * 0.06 + (hash(i, 4) - 0.5) * R * 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + 12); ink(c, 4, i % 2 ? '#dff4ff' : '#6fb4d8'); } c.restore(); inkP(c, P, 7); }
    for (const [x, y] of [[-0.52, 0.2], [-0.42, 0.28], [-0.6, 0.3], [0.52, 0.2], [0.42, 0.28], [0.6, 0.3]]) { c.beginPath(); c.arc(CX + x * R, CY + y * R, 5, 0, TAU); c.fillStyle = 'rgba(176,112,92,.55)'; c.fill(); } });
}
/** Headlamp: a strap and a lamp; userData.on(k). */
export function headlamp(card) {
  const y = CY - R * 0.56, g = flat(card, 'ss-lamp', CX - R * 1.1, y - 90, R * 2.2, 190, (c) => { c.save(); c.beginPath(); c.arc(CX, CY, R * 1.0, 0, TAU); c.clip(); c.beginPath(); c.moveTo(CX - R, y + 34); c.quadraticCurveTo(CX, y - 22, CX + R, y + 34); ink(c, 36); c.beginPath(); c.moveTo(CX - R, y + 34); c.quadraticCurveTo(CX, y - 22, CX + R, y + 34); ink(c, 22, '#2f7fae'); c.restore(); const P = new Path2D(); P.roundRect(CX - 52, y - 44, 104, 76, 20); c.fillStyle = '#c8d6e4'; c.fill(P); inkP(c, P, 8); c.beginPath(); c.arc(CX, y - 6, 27, 0, TAU); c.fillStyle = '#fffbe8'; c.fill(); ink(c, 7); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#fff0c4', transparent: true, depthWrite: false, fog: false }), true)); s.position.set(0, (CARD_H - (y - 6)) * PX_M, 0.05); s.renderOrder = 6; noRay(s); g.add(s); s.userData.popOk = 'a lamp'; g.userData.on = (k) => { s.visible = k > 0.01; s.scale.setScalar(0.18 + 0.55 * k); s.material.opacity = 0.75 * k; }; g.userData.glow = s; return g;
}
/** A racer's white head band with a coloured edge. */
export function headBand(card, col) { const y = CY - R * 0.5; return flat(card, `ss-band-${col}`, CX - R * 1.1, y - 90, R * 2.2, 190, (c) => { c.save(); c.beginPath(); c.arc(CX, CY, R * 1.02, 0, TAU); c.clip(); for (const [w, k] of [[62, INK], [48, '#f6fbff'], [16, col]]) { c.beginPath(); c.moveTo(CX - R * 1.05, y + 30); c.quadraticCurveTo(CX, y - 26, CX + R * 1.05, y + 30); ink(c, w, k); } c.restore(); }); }
const onBody = (c, f) => { c.save(); GEO.bodyPath(c, -5); c.clip(); f(); c.restore(); };
/** The ski boss's retro chest: a mint and white zigzag, a zip. */
export function zigzag(card) { return flat(card, 'ss-zigzag', CX - 150, BODY_TOP - 10, 300, 320, (c) => onBody(c, () => { for (const [dy, w, col] of [[74, 34, '#ffffff'], [104, 26, '#7fe0c8'], [130, 14, '#2f2a66']]) { c.beginPath(); for (let i = 0; i <= 10; i++) { const x = CX - 150 + i * 30, y = BODY_TOP + dy + (i % 2 ? 22 : -6); i ? c.lineTo(x, y) : c.moveTo(x, y); } ink(c, w, col); } c.beginPath(); c.moveTo(CX, BODY_TOP - 6); c.lineTo(CX, BODY_TOP + 250); ink(c, 5, '#2f2a66'); }), 0.006); }
/** Mud on his suit after the kneeling. */
export function mud(card) { return flat(card, 'ss-mudspots', CX - 160, BODY_TOP + 90, 320, 240, (c) => onBody(c, () => { for (let i = 0; i < 26; i++) { const x = CX + (hash(i, 1) - 0.5) * 230, y = BODY_TOP + 150 + 140 * hash(i, 2), r = 8 + 24 * hash(i, 3) ** 2; c.beginPath(); c.ellipse(x, y, r * 1.2, r, i, 0, TAU); c.fillStyle = i % 3 ? '#6a6460' : '#85807a'; c.fill(); } }), 0.008); }
/** A white bib with a number. */
export function bib(card, n, col) { return flat(card, `ss-bib-${n}`, CX - 110, BODY_TOP + 20, 220, 200, (c) => onBody(c, () => { c.fillStyle = '#f8fcff'; c.fillRect(CX - 74, BODY_TOP + 58, 148, 112); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(CX - 74, BODY_TOP + 58, 148, 112); c.fillStyle = col; c.fillRect(CX - 71, BODY_TOP + 61, 142, 22); c.fillStyle = INK; c.font = '900 76px Montserrat, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), CX, BODY_TOP + 130); }), 0.006); }
/** Wood chips on somebody's cap and cheeks (beat 2). */
export function chipsOn(card) { return flat(card, 'ss-chips-on', CX - R * 1.2, CY - R * 1.5, R * 2.4, R * 2.6, (c) => { for (let i = 0; i < 46; i++) { const a = hash(i, 1) * TAU, up = i < 30, r = up ? R * (0.98 + 0.14 * hash(i, 2)) : R * (0.55 + 0.4 * hash(i, 2)), x = CX + Math.cos(up ? -Math.PI * hash(i, 1) : a) * r, y = CY + Math.sin(up ? -Math.PI * hash(i, 1) : a) * r; if (!up && Math.abs(x - CX) < R * 0.42) continue; c.save(); c.translate(x, y); c.rotate(i); c.fillStyle = i % 3 ? '#d9cfc0' : '#efe7da'; c.fillRect(-13, -5, 26, 10); c.strokeStyle = 'rgba(70,60,50,.7)'; c.lineWidth = 3; c.strokeRect(-13, -5, 26, 10); c.restore(); } }); }
void furPath; void spline; void weave; void poly; void clamp01; void mixHex; void faceGroup; void lerp;
