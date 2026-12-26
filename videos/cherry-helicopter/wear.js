// Flat costume pieces drawn in the cards' own ink-outline style and added to a card's pivot (card-local metres: origin at the feet,
// head centre about (0, 1.35), head radius about 0.33). Each piece is a canvas drawing on a plane just in front of (+z) or behind (-z)
// the card's picture, lit by the card's own key and shade colours (copied from the card every frame), alpha-masked, and noRay.
// Give the card `hair: 'bald'` and no hat where a piece replaces them (bucket hat, beehive, helmet).
import * as THREE from 'three';
import { CARD_H, GEO, litCardMaterial, PX_M } from 'cutout';
import { clamp01, hash, lerp, noRay, TAU } from './base.js';
import { ell, furPath, INK, inkMaps, spline } from './dog.js';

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

// ================================================================ the sister's beehive
/**
 * A tall red beehive hairdo, about 0.55 m above the head. Returns a Group (a back piece behind the head and a fringe in front);
 * userData.set(state, T): 'up' = tall and perfect, 'flat' = blown flat sideways and shaking (three drawings swapped on T),
 * 'wreck' = collapsed and tangled with twigs and leaves.
 */
export function beehive(card, { color = '#d8402c' } = {}) {
  const x0 = CX - 400, y0 = CY - R - 400, w = 1040, h = 800, top = CY - R, dark = mixHex(color, '#3a0808', 0.4), lite = mixHex(color, '#ffd0a0', 0.4), back = piece(card, x0, y0, w, h, -ZF), front = piece(card, x0, y0, w, h, ZF), g = new THREE.Group(); g.add(back, front);
  const swirl = (ctx, cx, cy, rx, ry, a0 = 0.15, a1 = Math.PI - 0.15, col = dark, lw = 5) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, a0, a1); ink(ctx, lw, col); };
  const sides = (ctx, messy) => { const P = furPath(ell(CX, CY - R * 0.08, R * 1.14, R * 1.08, 30), { sp: messy ? 22 : 40, len: messy ? 26 : 8, flow: messy ? [0.2, 0.8] : [0, 0.4], kn: messy ? 0.8 : 0.3, seed: 3, round: messy ? 0 : 1 }); ctx.fillStyle = color; ctx.fill(P); inkP(ctx, P, 8); };
  const drawBack = (state, f) => (ctx) => {
    if (state === 'up') {
      const T0 = top - 322, P = new Path2D(); P.moveTo(CX - R * 0.98, CY - R * 0.3); P.bezierCurveTo(CX - R * 1.12, top - 60, CX - R * 0.98, top - 210, CX - R * 0.56, T0 + 46); P.bezierCurveTo(CX - R * 0.3, T0 - 8, CX + R * 0.3, T0 - 8, CX + R * 0.56, T0 + 46); P.bezierCurveTo(CX + R * 0.98, top - 210, CX + R * 1.12, top - 60, CX + R * 0.98, CY - R * 0.3); P.closePath();
      sides(ctx, false); ctx.fillStyle = color; ctx.fill(P); ctx.save(); ctx.clip(P); ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(CX - R * 0.42, top - 170, 30, 150, 0.1, 0, TAU); ctx.fill(); weave(ctx, CX - R * 1.1, T0, R * 2.2, 420, (q) => `rgba(90,10,10,${0.16 * q})`, 380, 5);
      for (let i = 0; i < 8; i++) swirl(ctx, CX + 10 * Math.sin(i * 1.7), top - 14 - i * 42, R * (1.08 - 0.06 * i), 34 - i * 1.5, 0.12, Math.PI - 0.12); swirl(ctx, CX, T0 + 52, R * 0.34, 20, 0.3, 4.6, dark, 5); ctx.restore(); inkP(ctx, P, 9);
      // a little blue bow pinned on the side
      const bx = CX + R * 0.76, by = top - 118; for (const s of [-1, 1]) { poly(ctx, [[bx, by], [bx + s * 44, by - 26], [bx + s * 50, by + 22]]); ctx.fillStyle = '#19b5ae'; ctx.fill(); ink(ctx, 5); } ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU); ctx.fillStyle = '#0f8f8a'; ctx.fill(); ink(ctx, 5);
    } else if (state === 'flat') {
      // the tower lies over to the right and streams out; three drawings give the shake
      const tipx = CX + 540 + 26 * Math.sin(f * 2.1), tipy = top - 30 + 44 * Math.sin(f * 2.1 + 1), U = [[CX - R * 0.96, CY - R * 0.3], [CX - R * 1.06, top - 40], [CX - R * 0.5, top - 120 - 8 * f], [CX + R * 0.6, top - 150 + 10 * Math.sin(f * 3)], [CX + R * 1.7, top - 110 + 30 * Math.sin(f * 2 + 2)], [tipx, tipy - 26], [tipx + 8, tipy + 30], [CX + R * 1.8, top + 20 + 24 * Math.sin(f * 2.4)], [CX + R * 1.1, top + 26], [CX + R * 0.98, CY - R * 0.3]];
      sides(ctx, true); const P = furPath(spline(U, 8), { sp: 30, len: 46, flow: [1.5, 0.12 * Math.sin(f * 2)], kn: 0.25, seed: 7 + f, min: 0.2 }); ctx.fillStyle = color; ctx.fill(P); ctx.save(); ctx.clip(P); weave(ctx, x0, y0, w, h, (q) => `rgba(90,10,10,${0.16 * q})`, 600, 9);
      for (let i = 0; i < 9; i++) { const y = top - 130 + i * 17, a = 12 * Math.sin(i * 1.3 + f * 2); ctx.beginPath(); ctx.moveTo(CX - R * 0.7 + i * 12, y + 20); ctx.bezierCurveTo(CX + R * 0.4, y - 18 + a, CX + R * 1.5, y + 30 - a, tipx - 20, tipy - 20 + i * 5); ink(ctx, i % 3 ? 4.5 : 6, i % 3 ? dark : lite); } ctx.restore(); inkP(ctx, P, 9);
      for (let i = 0; i < 5; i++) { const x = tipx - 30 + 16 * i, y = tipy - 60 + i * 30 + 14 * Math.sin(f * 3 + i); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 10 + 16 * Math.sin(i + f), x + 76 + 10 * hash(i, f), y + 8 * Math.sin(i * 2 + f)); ink(ctx, 6, INK); ink(ctx, 3, color); }      // loose strands whipping off the end
      const bx = CX + R * 1.5 + 60 * f, by = top - 210 - 30 * f; for (const s of [-1, 1]) { poly(ctx, [[bx, by], [bx + s * 40, by - 24], [bx + s * 46, by + 20]]); ctx.fillStyle = '#19b5ae'; ctx.fill(); ink(ctx, 5); }      // the bow flying off
    } else {
      // wreck: a lopsided, sagging heap with loops, twigs and leaves; long strands droop down both sides
      const U = [[CX - R * 1.06, CY - R * 0.2], [CX - R * 1.3, top + 10], [CX - R * 1.06, top - 110], [CX - R * 0.5, top - 190], [CX - R * 0.05, top - 130], [CX + R * 0.4, top - 150], [CX + R * 0.9, top - 70], [CX + R * 1.22, top + 30], [CX + R * 1.02, CY - R * 0.2]];
      for (const [sx, len, sw] of [[-1, 250, 26], [1, 190, 20], [-0.86, 150, 14]]) { const xa = CX + sx * R * 1.04, P = new Path2D(); P.moveTo(xa - sw, CY - R * 0.3); P.bezierCurveTo(xa - sw - 14 * sx, CY, xa + sx * 30, CY - R * 0.3 + len * 0.8, xa + sx * 14, CY - R * 0.3 + len); P.bezierCurveTo(xa + sx * 40, CY - R * 0.3 + len * 0.6, xa + sw + 10 * sx, CY, xa + sw, CY - R * 0.3); P.closePath(); ctx.fillStyle = color; ctx.fill(P); inkP(ctx, P, 7); }
      sides(ctx, true); const P = furPath(spline(U, 8), { sp: 24, len: 34, flow: [-0.15, 0.25], kn: 1, seed: 13, min: 0.35 }); ctx.fillStyle = color; ctx.fill(P); ctx.save(); ctx.clip(P); weave(ctx, x0, y0, w, h, (q) => `rgba(90,10,10,${0.18 * q})`, 500, 15);
      for (let i = 0; i < 16; i++) { const x = CX + (hash(i, 31) - 0.5) * R * 2.1, y = top - 150 * hash(i, 32) + 20, r = 20 + 34 * hash(i, 33); ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.5 + 0.4 * hash(i, 34)), hash(i, 35) * 3, 0, TAU * (0.55 + 0.4 * hash(i, 36))); ink(ctx, 4.5, i % 3 ? dark : lite); } ctx.restore(); inkP(ctx, P, 9);
      const twig = (x, y, a, L) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.moveTo(x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55); ctx.lineTo(x + Math.cos(a - 0.7) * L * 0.85, y + Math.sin(a - 0.7) * L * 0.85); ink(ctx, 11, INK); ink(ctx, 5, '#8a5a30'); return [ex, ey]; };
      const leaf = (x, y, a, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26 * s, -20 * s, 56 * s, 0); ctx.quadraticCurveTo(26 * s, 20 * s, 0, 0); ctx.closePath(); ctx.fillStyle = '#5fa83c'; ctx.fill(); ink(ctx, 5); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(46 * s, 0); ink(ctx, 2.5, '#2f5a22'); ctx.restore(); };
      const t1 = twig(CX - R * 0.6, top - 120, -2.0, 120), t2 = twig(CX + R * 0.55, top - 90, -0.75, 110); twig(CX + R * 0.05, top - 110, -1.45, 70); leaf(t1[0], t1[1], -2.4); leaf(t2[0], t2[1], -0.4); leaf(CX - R * 0.2, top - 60, 0.5, 0.9); leaf(CX + R * 0.9, top - 10, 1.0, 0.8);
      ctx.beginPath(); ctx.moveTo(CX - R * 0.9, top - 40); ctx.lineTo(CX - R * 1.5, top - 110); ink(ctx, 9, INK); ink(ctx, 4, '#dfe5ee');                                    // a hairpin hanging out
      for (const s of [-1, 1]) { poly(ctx, [[CX + R * 1.0, top + 96], [CX + R * 1.0 + s * 34, top + 76], [CX + R * 1.0 + s * 40, top + 118]]); ctx.fillStyle = '#19b5ae'; ctx.fill(); ink(ctx, 5); }      // the bow, hanging by a thread
    }
  };
  const drawFront = (state, f) => (ctx) => {
    // the fringe: a swoop across the forehead, cut to the skull's outline
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, R + 7, 0, TAU); ctx.clip(); const P = new Path2D(), wind = state === 'flat' ? 1 : 0, mess = state === 'wreck' ? 1 : 0;
    P.moveTo(CX - R * 1.1, CY - R * 0.02); P.lineTo(CX - R * 1.1, CY - R * 1.2); P.lineTo(CX + R * 1.1, CY - R * 1.2); P.lineTo(CX + R * 1.1, CY - R * 0.12);
    P.bezierCurveTo(CX + R * 0.86, CY - R * (0.22 + 0.1 * wind), CX + R * 0.6, CY - R * 0.62, CX + R * (0.1 + 0.2 * wind), CY - R * (0.6 + 0.08 * Math.sin(f * 2))); P.bezierCurveTo(CX - R * 0.4, CY - R * 0.56, CX - R * 0.76, CY - R * (0.42 - 0.12 * mess), CX - R * 1.1, CY - R * 0.02); P.closePath();
    ctx.fillStyle = color; ctx.fill(P); ctx.save(); ctx.clip(P); weave(ctx, CX - R * 1.1, CY - R * 1.2, R * 2.2, R * 1.2, (q) => `rgba(90,10,10,${0.16 * q})`, 160, 21); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(CX - R * 0.9 + i * 70, CY - R * 1.0); ctx.quadraticCurveTo(CX - R * 0.6 + i * 80 + 30 * wind, CY - R * 0.8, CX - R * 0.7 + i * 84 + 50 * wind, CY - R * 0.56); ink(ctx, 4.5, i % 2 ? dark : lite); } ctx.restore(); inkP(ctx, P, 8); ctx.restore();
    if (mess) for (const [x, L] of [[CX - R * 0.34, 120], [CX - R * 0.12, 84], [CX + R * 0.52, 100]]) { ctx.beginPath(); ctx.moveTo(x, CY - R * 0.62); ctx.bezierCurveTo(x - 20, CY - R * 0.62 + L * 0.5, x + 24, CY - R * 0.62 + L * 0.7, x + 4, CY - R * 0.62 + L); ink(ctx, 12, INK); ink(ctx, 6, color); }      // strands over the face
    if (wind) for (let i = 0; i < 3; i++) { const y = CY - R * (0.5 + 0.14 * i); ctx.beginPath(); ctx.moveTo(CX + R * 0.5, y); ctx.quadraticCurveTo(CX + R * 0.9, y - 14 + 10 * Math.sin(f * 2 + i), CX + R * 1.2 + 14 * i, y - 6 + 12 * Math.sin(f * 3 + i)); ink(ctx, 11, INK); ink(ctx, 5, color); }
  };
  g.userData.set = (state = 'up', T = 0) => { const f = state === 'flat' ? Math.floor(T * 14) % 3 : 0, key = `${color}|${state}|${f}`; back.userData.set(maps(`hiveB|${key}`, x0, y0, w, h, drawBack(state, f))); front.userData.set(maps(`hiveF|${key}`, x0, y0, w, h, drawFront(state, f))); g.rotation.z = state === 'flat' ? 0.018 * Math.sin(T * 43) : 0; g.userData.state = state; };
  g.userData.set('up', 0); card.pivot.add(g); return g;
}

// ================================================================ cat-eye glasses, bow tie
/** Cat-eye glasses with a shine and two rhinestones; they follow the face as it turns. userData.juice(k) 0..1 spatters red juice over the left lens. */
export function catEyes(card, { color = '#12a7a0' } = {}) {
  const ey = CY - R * 0.02, x0 = CX - 170, y0 = ey - 86, w = 340, h = 190, g = faceGroup(card), m = g.userData.follow(piece(card, x0, y0, w, h, ZF + 0.002)), sp = g.userData.follow(piece(card, x0, y0, w, h, ZF + 0.004)); g.add(m, sp);
  m.userData.set(maps(`cateye|${color}`, x0, y0, w, h, (ctx) => {
    const dx = R * 0.3, gr = R * 0.2; for (const s of [-1, 1]) { const cx = CX + s * dx, P = new Path2D(); P.moveTo(cx - s * gr * 1.02, ey - gr * 0.5); P.bezierCurveTo(cx - s * gr * 0.4, ey - gr * 0.98, cx + s * gr * 0.7, ey - gr * 1.0, cx + s * gr * 1.62, ey - gr * 1.42); P.bezierCurveTo(cx + s * gr * 1.34, ey - gr * 0.3, cx + s * gr * 1.1, ey + gr * 0.92, cx, ey + gr * 0.92); P.bezierCurveTo(cx - s * gr * 0.9, ey + gr * 0.92, cx - s * gr * 1.14, ey + gr * 0.2, cx - s * gr * 1.02, ey - gr * 0.5); P.closePath();
      inkP(ctx, P, 15); inkP(ctx, P, 8, color); ctx.beginPath(); ctx.moveTo(cx - gr * 0.5, ey - gr * 0.18); ctx.lineTo(cx - gr * 0.14, ey - gr * 0.5); ink(ctx, 4.5, '#ffffff'); ctx.beginPath(); ctx.arc(cx + s * gr * 1.3, ey - gr * 1.08, 5.5, 0, TAU); ctx.fillStyle = '#fff7c0'; ctx.fill(); ink(ctx, 2.5); }
    ctx.beginPath(); ctx.moveTo(CX - dx + gr * 1.0, ey - gr * 0.35); ctx.quadraticCurveTo(CX, ey - gr * 0.7, CX + dx - gr * 1.0, ey - gr * 0.35); ink(ctx, 13); ink(ctx, 6, color);
  }, 6));
  const splat = (q) => (ctx) => { const cx = CX - R * 0.3, k = q / 3; ctx.fillStyle = '#b3122a'; for (let i = 0; i < 9; i++) { const a = hash(i, 5) * TAU, d = R * 0.2 * hash(i, 6) * k, r = (7 + 20 * hash(i, 7)) * k; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, ey + Math.sin(a) * d * 0.8, r, 0, TAU); ctx.fill(); ink(ctx, 4); } ctx.beginPath(); ctx.arc(cx, ey, R * 0.15 * k, 0, TAU); ctx.fillStyle = '#b3122a'; ctx.fill();
    for (let i = 0; i < 3; i++) { const x = cx - 22 + i * 22, L = (30 + 40 * hash(i, 9)) * k; ctx.beginPath(); ctx.moveTo(x, ey + 10); ctx.lineTo(x + 2, ey + 14 + L); ink(ctx, 13); ink(ctx, 7, '#b3122a'); } ctx.beginPath(); ctx.ellipse(cx - 10, ey - 12 * k, 8 * k, 4 * k, -0.5, 0, TAU); ctx.fillStyle = 'rgba(255,200,210,0.9)'; ctx.fill(); };
  g.userData.juice = (k = 0) => { const q = Math.round(clamp01(k) * 3); sp.visible = q > 0; if (q) sp.userData.set(maps(`juice|${q}`, x0, y0, w, h, splat(q), 6)); };
  g.userData.juice(0); card.pivot.add(g); return g;
}
/** A bow tie at the collar. */
export function bowTie(card, { color = '#8a1c2c' } = {}) {
  const cy = BODY_TOP + 30, x0 = CX - 110, y0 = cy - 60, w = 220, h = 120, m = piece(card, x0, y0, w, h, ZF + 0.002);
  m.userData.set(maps(`bow|${color}`, x0, y0, w, h, (ctx) => { for (const s of [-1, 1]) { const P = new Path2D(); P.moveTo(CX, cy - 8); P.bezierCurveTo(CX + s * 30, cy - 30, CX + s * 70, cy - 50, CX + s * 88, cy - 36); P.bezierCurveTo(CX + s * 96, cy - 10, CX + s * 96, cy + 10, CX + s * 88, cy + 36); P.bezierCurveTo(CX + s * 70, cy + 50, CX + s * 30, cy + 30, CX, cy + 8); P.closePath(); ctx.fillStyle = color; ctx.fill(P); ctx.save(); ctx.clip(P); ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(CX + s * (22 + (i % 4) * 20), cy - 30 + Math.floor(i / 4) * 28 + (i % 2) * 8, 4.5, 0, TAU); ctx.fill(); } ctx.restore(); inkP(ctx, P, 7); ctx.beginPath(); ctx.moveTo(CX + s * 26, cy - 10); ctx.lineTo(CX + s * 58, cy - 20); ctx.moveTo(CX + s * 26, cy + 10); ctx.lineTo(CX + s * 58, cy + 20); ink(ctx, 3.5, mixHex(color, '#000000', 0.45)); }
    ctx.beginPath(); ctx.roundRect(CX - 17, cy - 21, 34, 42, 9); ctx.fillStyle = mixHex(color, '#000000', 0.18); ctx.fill(); ink(ctx, 7); }, 8));
  card.pivot.add(m); return m;
}

// ================================================================ the pilot's helmet
/** A white flight helmet with a red stripe, a tinted visor pushed up, ear cups and a boom mic, plus aviator sunglasses that follow the face. Returns a Group. */
export function pilotHelmet(card, { stripe = '#d9281e' } = {}) {
  const x0 = CX - 300, y0 = CY - R - 60, w = 600, h = 540, g = new THREE.Group(), shell = piece(card, x0, y0, w, h, ZF), fg = faceGroup(card), ey = CY - R * 0.02, gx0 = CX - 170, gy0 = ey - 70, sun = fg.userData.follow(piece(card, gx0, gy0, 340, 170, ZF + 0.002)); fg.add(sun); g.add(shell, fg);
  shell.userData.set(maps(`helmet|${stripe}`, x0, y0, w, h, (ctx) => {
    const O = R + 20, P = new Path2D(), fy = CY + R * 0.14, frx = R * 0.74, fry = R * 0.76;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(CX + s * (R + 8), CY + R * 0.2, R * 0.2, R * 0.33, 0, 0, TAU); ctx.fillStyle = '#5a6270'; ctx.fill(); ink(ctx, 8); ctx.beginPath(); ctx.ellipse(CX + s * (R + 12), CY + R * 0.2, R * 0.09, R * 0.2, 0, 0, TAU); ink(ctx, 4, '#2a2e38'); }      // ear cups
    // shell: everything outside the face opening, down to the cheeks
    P.moveTo(CX - O * 0.86, CY + R * 0.62); P.bezierCurveTo(CX - O * 1.08, CY + R * 0.2, CX - O * 1.04, CY - R * 0.7, CX - O * 0.5, CY - O * 0.92); P.bezierCurveTo(CX - O * 0.2, CY - O * 1.06, CX + O * 0.2, CY - O * 1.06, CX + O * 0.5, CY - O * 0.92); P.bezierCurveTo(CX + O * 1.04, CY - R * 0.7, CX + O * 1.08, CY + R * 0.2, CX + O * 0.86, CY + R * 0.62); P.lineTo(CX + frx * 0.92, CY + R * 0.62); P.ellipse(CX, fy, frx, fry, 0, 0.72, Math.PI - 0.72, true); P.lineTo(CX - O * 0.86, CY + R * 0.62); P.closePath();
    ctx.fillStyle = '#f6f4ee'; ctx.fill(P); ctx.save(); ctx.clip(P); weave(ctx, x0, y0, w, h, (q) => `rgba(120,130,150,${0.12 * q})`, 200, 3); ctx.fillStyle = stripe; ctx.fillRect(CX - 34, y0, 68, 260); ctx.fillStyle = '#ffffff'; ctx.fillRect(CX - 44, y0, 6, 260); ctx.fillRect(CX + 38, y0, 6, 260);
    ctx.fillStyle = 'rgba(150,165,200,0.35)'; ctx.beginPath(); ctx.ellipse(CX + R * 0.9, CY - R * 0.1, R * 0.34, R * 0.9, 0.2, 0, TAU); ctx.fill(); ctx.restore(); inkP(ctx, P, 9);
    // the visor, pushed up on the brow: a dark tinted band with a shine and two pivot bolts
    const V2 = new Path2D(), vy = CY - R * 0.66; V2.moveTo(CX - R * 0.9, vy + 30); V2.bezierCurveTo(CX - R * 0.8, vy - 62, CX + R * 0.8, vy - 62, CX + R * 0.9, vy + 30); V2.bezierCurveTo(CX + R * 0.6, vy + 4, CX - R * 0.6, vy + 4, CX - R * 0.9, vy + 30); V2.closePath(); const gr = ctx.createLinearGradient(0, vy - 50, 0, vy + 30); gr.addColorStop(0, '#2a3a5a'); gr.addColorStop(1, '#0f1626'); ctx.fillStyle = gr; ctx.fill(V2); inkP(ctx, V2, 8);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.6, vy - 16); ctx.quadraticCurveTo(CX - R * 0.3, vy - 36, CX - R * 0.02, vy - 34); ink(ctx, 6, 'rgba(255,255,255,0.75)'); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(CX + s * R * 0.94, vy + 34, 12, 0, TAU); ctx.fillStyle = '#c9d0da'; ctx.fill(); ink(ctx, 5); }
    // boom mic from the left ear cup round to the mouth
    ctx.beginPath(); ctx.moveTo(CX - R * 0.98, CY + R * 0.36); ctx.bezierCurveTo(CX - R * 0.9, CY + R * 0.74, CX - R * 0.56, CY + R * 0.7, CX - R * 0.32, CY + R * 0.56); ink(ctx, 12, INK); ink(ctx, 5, '#8a929e'); ctx.beginPath(); ctx.ellipse(CX - R * 0.26, CY + R * 0.54, 19, 15, -0.3, 0, TAU); ctx.fillStyle = '#22242a'; ctx.fill(); ink(ctx, 5);
  }));
  sun.userData.set(maps('aviators', gx0, gy0, 340, 170, (ctx) => { const dx = R * 0.3, gr = R * 0.21; for (const s of [-1, 1]) { const cx = CX + s * dx, P = new Path2D(); P.moveTo(cx - gr * 1.05, ey - gr * 0.62); P.lineTo(cx + gr * 1.05, ey - gr * 0.62); P.bezierCurveTo(cx + gr * 1.15, ey + gr * 0.5, cx + gr * 0.5, ey + gr * 1.0, cx - s * gr * 0.1, ey + gr * 0.96); P.bezierCurveTo(cx - gr * 0.7, ey + gr * 0.9, cx - gr * 1.15, ey + gr * 0.3, cx - gr * 1.05, ey - gr * 0.62); P.closePath(); const g2 = ctx.createLinearGradient(0, ey - gr, 0, ey + gr); g2.addColorStop(0, '#0e1420'); g2.addColorStop(1, '#3a4660'); ctx.fillStyle = g2; ctx.fill(P); inkP(ctx, P, 9); inkP(ctx, P, 3.5, '#e2b03a'); ctx.beginPath(); ctx.moveTo(cx - gr * 0.6, ey - gr * 0.1); ctx.lineTo(cx - gr * 0.1, ey - gr * 0.42); ink(ctx, 5, 'rgba(255,255,255,0.7)'); }
    ctx.beginPath(); ctx.moveTo(CX - dx + gr, ey - gr * 0.6); ctx.lineTo(CX + dx - gr, ey - gr * 0.6); ctx.moveTo(CX - dx + gr, ey - gr * 0.25); ctx.quadraticCurveTo(CX, ey - gr * 0.5, CX + dx - gr, ey - gr * 0.25); ink(ctx, 9); ink(ctx, 3.5, '#e2b03a'); }, 6));
  card.pivot.add(g); return g;
}
void lerp;
