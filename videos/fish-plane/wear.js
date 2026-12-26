// Flat costume pieces drawn in the cards' own ink-outline style and added to a card's pivot (card-local metres: origin at the feet,
// head centre about (0, 1.35), head radius about 0.33). Each piece is a canvas drawing on a plane just in front of (+z) or behind (-z)
// the card's picture, lit by the card's own key and shade colours (copied from the card every frame), alpha-masked, and noRay.
// Give the card `hair: 'bald'` and no hat where a piece replaces them (bucket hat, beehive, helmet).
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

// ================================================================ the farmer's bucket hat
/** A soft green bucket hat pulled down over the head, with a band and a cherry pin. Returns a Group; userData.blow(k) 0..1 flaps the brim up in rotor wind. */
export function bucketHat(card, { color = '#4f8a3c' } = {}) {
  const x0 = CX - 330, y0 = CY - R - 150, w = 660, h = 400, yb = CY - R * 0.5, m = piece(card, x0, y0, w, h, ZF), g = new THREE.Group(); g.add(m);
  const draw = (k) => (ctx) => {
    const dark = mixHex(color, '#10240c', 0.32), lite = mixHex(color, '#ffffff', 0.22); ctx.save(); ctx.translate(CX, yb); ctx.rotate(-0.07 * k); ctx.translate(-CX, -yb);
    // brim: droops at rest; in the wind the left side flips up and the right side presses down
    const L = [CX - R * 1.3, yb + 58 - 150 * k], Rt = [CX + R * 1.36, yb + 58 + 26 * k], brim = new Path2D(); brim.moveTo(CX - R * 0.9, yb - 10); brim.bezierCurveTo(CX - R * 1.1, yb - 2 - 60 * k, L[0] - 10, L[1] - 26, L[0], L[1]); brim.bezierCurveTo(L[0] + 40 + 50 * k, L[1] + 34 + 60 * k, CX - R * 0.6, yb + 30, CX, yb + 24); brim.bezierCurveTo(CX + R * 0.6, yb + 30, Rt[0] - 40, Rt[1] + 26, Rt[0], Rt[1]); brim.bezierCurveTo(Rt[0] + 10, Rt[1] - 28, CX + R * 1.1, yb - 2, CX + R * 0.9, yb - 10); brim.closePath();
    ctx.fillStyle = dark; ctx.fill(brim); ctx.save(); ctx.clip(brim); ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(CX, yb - 16 - 30 * k, R * 1.5, 54, 0, 0, TAU); ctx.fill(); weave(ctx, x0, yb - 140, w, 240, (q) => `rgba(255,255,255,${0.1 * q})`, 260, 3);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(CX, yb - 6, R * (1.02 + 0.11 * i), 30 + 9 * i, 0, 0.1, Math.PI - 0.1); ctx.setLineDash([10, 8]); ink(ctx, 2.5, lite); ctx.setLineDash([]); } ctx.restore(); inkP(ctx, brim, 8);
    // crown: a soft squashed dome; the wind dents it
    const top = CY - R - 62 + 22 * k, cr = new Path2D(); cr.moveTo(CX - R * 0.93, yb); cr.bezierCurveTo(CX - R * 0.95, yb - 90, CX - R * 0.74, top + 6, CX - R * 0.36, top + 2 + 16 * k); cr.bezierCurveTo(CX - R * 0.1, top - 8, CX + R * 0.3, top + 12 - 10 * k, CX + R * 0.5, top + 8); cr.bezierCurveTo(CX + R * 0.8, top + 14, CX + R * 0.96, yb - 90, CX + R * 0.93, yb); cr.closePath();
    ctx.fillStyle = color; ctx.fill(cr); ctx.save(); ctx.clip(cr); weave(ctx, x0, y0, w, h, (q) => `rgba(255,255,255,${0.11 * q})`, 420, 7); weave(ctx, x0, y0, w, h, (q) => `rgba(0,30,0,${0.12 * q})`, 420, 11);
    ctx.fillStyle = dark; ctx.fillRect(x0, yb - 44, w, 50); ctx.beginPath(); ctx.moveTo(x0, yb - 37); ctx.lineTo(x0 + w, yb - 37); ctx.setLineDash([9, 7]); ink(ctx, 2.5, lite); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.2, top + 30); ctx.quadraticCurveTo(CX - R * 0.1, top + 80, CX - R * 0.26, yb - 60); ink(ctx, 4, dark); ctx.beginPath(); ctx.moveTo(CX + R * 0.42, top + 40); ctx.quadraticCurveTo(CX + R * 0.5, top + 80, CX + R * 0.4, yb - 56); ink(ctx, 4, dark); ctx.restore(); inkP(ctx, cr, 8);
    // a cherry pin on the band
    for (const [dx, dy] of [[-11, 0], [11, 5]]) { ctx.beginPath(); ctx.arc(CX + R * 0.55 + dx, yb - 18 + dy, 11, 0, TAU); ctx.fillStyle = '#d2203a'; ctx.fill(); ink(ctx, 3.5); } ctx.beginPath(); ctx.moveTo(CX + R * 0.55 - 11, yb - 28); ctx.quadraticCurveTo(CX + R * 0.55, yb - 52, CX + R * 0.55 + 16, yb - 46); ctx.moveTo(CX + R * 0.55 + 11, yb - 6 - 17); ctx.quadraticCurveTo(CX + R * 0.55 + 8, yb - 44, CX + R * 0.55 + 16, yb - 46); ink(ctx, 3, '#2f5a22');
    ctx.restore();
  };
  g.userData.blow = (k = 0) => { const q = Math.round(clamp01(k) * 3); m.userData.set(maps(`bucket|${color}|${q}`, x0, y0, w, h, draw(q / 3))); };
  g.userData.blow(0); card.pivot.add(g); return g;
}

// ================================================================ the pilot's leather cap with goggles pushed up
export function leatherCap(card) {
  const x0 = CX - 300, y0 = CY - R - 90, w = 600, h = 560, g = new THREE.Group(), m = piece(card, x0, y0, w, h, ZF), BR = '#8a5530';
  m.userData.set(maps('fp-leathercap', x0, y0, w, h, (c) => {
    const P = new Path2D(); P.moveTo(CX - R * 1.06, CY + R * 0.62); P.bezierCurveTo(CX - R * 1.22, CY - R * 0.4, CX - R * 0.86, CY - R * 1.2, CX, CY - R * 1.2); P.bezierCurveTo(CX + R * 0.86, CY - R * 1.2, CX + R * 1.22, CY - R * 0.4, CX + R * 1.06, CY + R * 0.62); P.quadraticCurveTo(CX + R * 0.94, CY + R * 0.92, CX + R * 0.72, CY + R * 0.7); P.bezierCurveTo(CX + R * 0.86, CY + R * 0.1, CX + R * 0.78, CY - R * 0.42, CX + R * 0.5, CY - R * 0.52); P.quadraticCurveTo(CX, CY - R * 0.66, CX - R * 0.5, CY - R * 0.52); P.bezierCurveTo(CX - R * 0.78, CY - R * 0.42, CX - R * 0.86, CY + R * 0.1, CX - R * 0.72, CY + R * 0.7); P.quadraticCurveTo(CX - R * 0.94, CY + R * 0.92, CX - R * 1.06, CY + R * 0.62); P.closePath();
    c.fillStyle = BR; c.fill(P); c.save(); c.clip(P); weave(c, x0, y0, w, h, (q) => `rgba(255,220,180,${0.1 * q})`, 300, 5); c.setLineDash([9, 8]); for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(CX + s * 30, CY - R * 1.2); c.quadraticCurveTo(CX + s * R * 0.62, CY - R * 0.9, CX + s * R * 0.62, CY - R * 0.5); ink(c, 4, '#5a3218'); } c.setLineDash([]); c.restore(); inkP(c, P, 9);
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(CX + s * R * 0.96, CY + R * 0.3, 20, 30, 0, 0, TAU); c.fillStyle = '#6d4022'; c.fill(); ink(c, 6); }
    const y = CY - R * 0.74; c.beginPath(); c.moveTo(CX - R * 1.02, y + 26); c.quadraticCurveTo(CX, y - 26, CX + R * 1.02, y + 26); ink(c, 30, INK); c.beginPath(); c.moveTo(CX - R * 1.0, y + 26); c.quadraticCurveTo(CX, y - 26, CX + R * 1.0, y + 26); ink(c, 17, '#3f3a3a'); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(CX + s * 62, y, 58, 44, s * 0.08, 0, TAU); c.fillStyle = '#d8a43a'; c.fill(); ink(c, 8); c.beginPath(); c.ellipse(CX + s * 62, y, 43, 31, s * 0.08, 0, TAU); c.fillStyle = '#9fe0ec'; c.fill(); ink(c, 5); c.beginPath(); c.moveTo(CX + s * 62 - 22, y + 10); c.lineTo(CX + s * 62 + 4, y - 20); ink(c, 7, '#ffffff'); }
  })); g.add(m); card.pivot.add(g); return g;
}
// ================================================================ the fish boss: a flat-brimmed ranger hat and a grey bun
export function rangerHat(card) {
  const x0 = CX - 330, y0 = CY - R - 190, w = 660, h = 330, g = new THREE.Group(), m = piece(card, x0, y0, w, h, ZF), b = piece(card, CX - 330, CY - R - 40, 220, 420, -0.012), yb = CY - R * 0.56;
  m.userData.set(maps('fp-ranger', x0, y0, w, h, (c) => { const col = '#b8975e', cr = new Path2D(); cr.moveTo(CX - R * 0.8, yb); cr.bezierCurveTo(CX - R * 0.84, yb - 80, CX - R * 0.62, yb - 150, CX - R * 0.36, yb - 158); cr.quadraticCurveTo(CX - R * 0.16, yb - 130, CX, yb - 176); cr.quadraticCurveTo(CX + R * 0.16, yb - 130, CX + R * 0.36, yb - 158); cr.bezierCurveTo(CX + R * 0.62, yb - 150, CX + R * 0.84, yb - 80, CX + R * 0.8, yb); cr.closePath(); c.fillStyle = col; c.fill(cr); c.save(); c.clip(cr); weave(c, x0, y0, w, h, (q) => `rgba(70,45,10,${0.12 * q})`, 380, 9); c.fillStyle = '#5a3a20'; c.fillRect(CX - R, yb - 46, 2 * R, 50); c.restore(); inkP(c, cr, 9); c.beginPath(); c.moveTo(CX - 26, yb - 24); c.quadraticCurveTo(CX, yb - 48, CX + 26, yb - 24); c.quadraticCurveTo(CX, yb, CX - 26, yb - 24); c.moveTo(CX + 24, yb - 24); c.lineTo(CX + 40, yb - 38); c.lineTo(CX + 40, yb - 10); c.closePath(); c.fillStyle = '#ffd86a'; c.fill(); ink(c, 5);
    const br = new Path2D(); br.ellipse(CX, yb + 6, R * 1.42, 40, 0, 0, TAU); c.fillStyle = col; c.fill(br); c.save(); c.clip(br); c.fillStyle = 'rgba(80,50,15,0.35)'; c.beginPath(); c.ellipse(CX, yb + 26, R * 1.3, 24, 0, 0, TAU); c.fill(); c.restore(); inkP(c, br, 9); }));
  b.userData.set(maps('fp-bun', CX - 330, CY - R - 40, 220, 420, (c) => { c.beginPath(); c.ellipse(CX - R * 1.08, CY + 36, 62, 58, 0, 0, TAU); c.fillStyle = '#c4c2c6'; c.fill(); ink(c, 9); for (const q of [22, 38]) { c.beginPath(); c.arc(CX - R * 1.08, CY + 36, q, 0.4, 4.2); ink(c, 4, '#8a888e'); } })); g.add(m, b); card.pivot.add(g); return g;
}
/** Fishing lures hooked all over the fisherman's hat. */
export function lures(card) { const x0 = CX - 280, y0 = CY - R - 90, w = 560, h = 220, m = piece(card, x0, y0, w, h, ZF + 0.006); m.userData.set(maps('fp-lures', x0, y0, w, h, (c) => { [[-120, -22, '#ff5a3c', 0.5], [-52, -62, '#2fb4d8', -0.3], [22, -30, '#ffd23c', 0.2], [96, -58, '#c85ae0', -0.6], [138, -6, '#5ad06a', 0.7], [-10, -84, '#ff8ab0', 1.1]].forEach(([dx, dy, col, a]) => { c.save(); c.translate(CX + dx, CY - R * 0.62 + dy); c.rotate(a); c.beginPath(); c.moveTo(0, 14); c.arc(12, 20, 12, Math.PI, 0.3, true); ink(c, 5, '#5a5f68'); c.beginPath(); c.ellipse(0, 0, 25, 12, 0, 0, TAU); c.fillStyle = col; c.fill(); ink(c, 5); c.beginPath(); c.moveTo(22, 0); c.lineTo(42, -14); c.lineTo(42, 14); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); ink(c, 4); c.beginPath(); c.arc(-11, -2, 4, 0, TAU); c.fillStyle = INK; c.fill(); c.restore(); }); }, 8)); card.pivot.add(m); return m; }
