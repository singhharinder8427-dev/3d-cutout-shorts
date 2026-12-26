// The family: looks drawn in the cards' own ink. Kutchi clothes; no legs and no arms on the cards (those are jointed and 3D, see folk.js).
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO } from 'cutout';
import '/kit/horror.js';
import { hash } from './base.js';
const { R, CX, CY, BODY_TOP: BT, BODY_BOT: BB, INK, stroke } = GEO, TAU = Math.PI * 2;
export const SY = 0.68, SM = 0.8, SD_ = 0.74;
export const CAST = {
  you: { id: 'cr-you', cr: 'you', body: '#f1e8d6', skin: '#bd7b4d', hairColor: '#17100d' },
  maa: { id: 'cr-maa', cr: 'maa', body: '#1f7168', skin: '#b9764a', hairColor: '#130d0c', skirt: '#d8982c', hem: '#a3242f', shawl: '#96213a' },
  maaSit: { id: 'cr-maa-s', cr: 'maa', body: '#1f7168', skin: '#b9764a', hairColor: '#130d0c', skirt: '#d8982c', hem: '#a3242f', plait: true, sit: 'cross' },
  dadi: { id: 'cr-dadi', cr: 'dadi', body: '#3b4a86', skin: '#a8704a', hairColor: '#ece7de', skirt: '#5a2a3c', hem: '#d8982c', shawl: '#2a2433', glasses: 'round' },
  dadiSit: { id: 'cr-dadi-s', cr: 'dadi', body: '#3b4a86', skin: '#a8704a', hairColor: '#ece7de', skirt: '#5a2a3c', hem: '#d8982c', shawl: '#2a2433', glasses: 'round', sit: 'stool' },
  baby: { id: 'cr-baby', cr: 'baby', body: '#f2c14e', skin: '#c98a5c', hairColor: '#17100d' },
};
Object.assign(EXPRESSIONS, {
  peep: { eyes: 'bulge', brow: [-0.5, 14], mouth: 'o' }, waking: { eyes: 'half', brow: [-0.3, 8], mouth: 'wavy' }, puzzled: { eyes: 'oval', brow: [-0.12, 8], browUp: true, mouth: 'wavy' }, relief: { eyes: 'arc', brow: [-0.3, 12], mouth: 'o', cheeks: true },
  fond: { eyes: 'half', brow: [-0.42, 10], mouth: 'smirk', cheeks: true }, thanks: { eyes: 'oval', brow: [-0.4, 12], mouth: 'smirk', cheeks: true }, yawn: { eyes: 'closed', brow: [-0.3, 10], mouth: 'laugh' }, tired: { eyes: 'half', brow: [-0.35, 4], mouth: 'smirk' }, squint: { eyes: 'squeeze', brow: [0.1, 0], mouth: 'puff' }, asleep: { eyes: 'closed', brow: [0, 0], mouth: 'o' }, dream: { eyes: 'closed', brow: [-0.1, 2], mouth: 'smirk' },
  dozy: { eyes: 'half', brow: [-0.15, 4], mouth: 'smirk', cheeks: true }, dozyA: { eyes: 'half', brow: [-0.15, 5], mouth: 'talkS', cheeks: true }, dozyO: { eyes: 'half', brow: [-0.15, 5], mouth: 'o', cheeks: true }, slideE: { eyes: 'corner', brow: [-0.3, 8], mouth: 'smirk' }, slideD: { eyes: 'corner', brow: [-1.0, 10], mouth: 'dread' },
  laughA: { eyes: 'arc', brow: [-0.2, 12], mouth: 'shout', cheeks: true }, laughO: { eyes: 'arc', brow: [-0.2, 12], mouth: 'o', cheeks: true }, laughM: { eyes: 'arc', brow: [-0.18, 10], mouth: 'smirk', cheeks: true },
  calmA: { eyes: 'oval', brow: [-0.28, 8], mouth: 'talkS' }, calmO: { eyes: 'oval', brow: [-0.28, 8], mouth: 'o' }, calmM: { eyes: 'oval', brow: [-0.28, 8], mouth: 'smirk' }, uneasy: { eyes: 'bulge', brow: [-0.6, 10], mouth: 'wavy' }, tooLoud: { eyes: 'oval', brow: [-0.45, 12], mouth: 'laugh', cheeks: true },
});
EXTRA.mouths.talkS = (ctx, mx, my) => { ctx.beginPath(); ctx.ellipse(mx, my + 4, R * 0.15, R * 0.1, 0, 0, TAU); ctx.fillStyle = '#3a0f12'; ctx.fill(); stroke(ctx, 7); ctx.beginPath(); ctx.ellipse(mx, my + 12, R * 0.08, R * 0.04, 0, 0, TAU); ctx.fillStyle = '#c95a5a'; ctx.fill(); };
Object.assign(EXTRA.arms, { none: { L: EXTRA.arms.stand.L, omit: 'both' } });

const fill = (ctx, col, w = 7) => { ctx.fillStyle = col; ctx.fill(); if (w) stroke(ctx, w); };
const mirrorDot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, TAU); ctx.fillStyle = '#f0b83a'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#eef6ff'; ctx.fill(); stroke(ctx, 2.2); };
/** the opening of the shawl round a face */
const opening = (ctx) => ctx.ellipse(CX, CY + R * 0.14, R * 0.85, R * 0.93, 0, 0, TAU, true);

// ================================================================ behind the head: shawl, plait, curls
EXTRA.under.push((ctx, cfg, marks) => {
  if (!cfg.cr) return;
  if (cfg.shawl) { ctx.beginPath(); ctx.moveTo(CX - R * 1.08, CY + R * 0.2); ctx.bezierCurveTo(CX - R * 1.2, CY - R * 1.5, CX + R * 1.2, CY - R * 1.5, CX + R * 1.08, CY + R * 0.2); ctx.quadraticCurveTo(CX + R * 1.06, BT + 60, CX + 158, BT + 236); ctx.lineTo(CX - 158, BT + 236); ctx.quadraticCurveTo(CX - R * 1.06, BT + 60, CX - R * 1.08, CY + R * 0.2); ctx.closePath(); fill(ctx, cfg.shawl, 9); }
  if (cfg.plait) { for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(CX + 118 + 7 * Math.sin(i * 2), BT - 26 + i * 40, 27 - i * 2, 25, 0.5 * (i % 2 ? 1 : -1), 0, TAU); fill(ctx, cfg.hairColor, 6); } ctx.beginPath(); ctx.arc(CX + 118, BT + 204, 13, 0, TAU); fill(ctx, '#c8283a', 5); }
  if (cfg.cr === 'you') for (let i = 0; i < 11; i++) { const a = Math.PI * (0.93 + i * 0.114); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 1.0, CY + Math.sin(a) * R * 1.0, 40, 0, TAU); fill(ctx, cfg.hairColor, 7); }
  void marks;
});
// ================================================================ clothes (drawn after the body, before the face)
EXTRA.skin.push((ctx, cfg) => {
  if (!cfg.cr || cfg.cr === 'baby') return;
  ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, 600, 1400); ctx.arc(CX, CY, R * 1.03, 0, TAU, true); ctx.clip('evenodd');
  if (cfg.cr === 'you') {      // a kediyu: short embroidered yoke, then a full gathered skirt that flares at the hip
    ctx.beginPath(); ctx.moveTo(CX - 100, BT + 118); ctx.lineTo(CX + 100, BT + 118); ctx.quadraticCurveTo(CX + 128, BT + 200, CX + 168, BB + 14); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(CX + 168 - (i + 0.5) * 37.3, BB + 40, CX + 168 - (i + 1) * 37.3, BB + 14); ctx.closePath(); fill(ctx, cfg.body, 8);
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(CX + i * 17, BT + 124); ctx.quadraticCurveTo(CX + i * 21, BT + 200, CX + i * 29, BB + 12); stroke(ctx, 3.5, 'rgba(90,66,50,0.5)'); }
    ctx.beginPath(); ctx.moveTo(CX - 86, BT + 42); ctx.quadraticCurveTo(CX, BT + 78, CX + 86, BT + 42); ctx.lineTo(CX + 101, BT + 120); ctx.quadraticCurveTo(CX, BT + 148, CX - 101, BT + 120); ctx.closePath(); fill(ctx, '#b3222f', 6);
    for (let i = 0; i < 5; i++) mirrorDot(ctx, CX - 68 + i * 34, BT + 98 + 9 * (1 - ((i - 2) / 2) ** 2), 6.5); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(CX - 74 + i * 18.5, BT + 72 + 7 * (1 - ((i - 4) / 4) ** 2), 4, 0, TAU); ctx.fillStyle = i % 2 ? '#f2c14e' : '#2f8d80'; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(CX - 52, BT + 36); ctx.quadraticCurveTo(CX, BT + 112, CX + 52, BT + 36); stroke(ctx, 7, '#d5dbe2'); ctx.beginPath(); ctx.rect(CX - 11, BT + 72, 22, 18); fill(ctx, '#d5dbe2', 4);
  } else {
    // the skirt: to the ankles, or spread over the knees when she sits
    ctx.beginPath(); const w0 = 96, y0 = BT + 150;
    if (cfg.sit === 'cross') { ctx.moveTo(CX - w0, y0); ctx.bezierCurveTo(CX - 170, y0 + 30, CX - 246, BB - 10, CX - 236, BB + 42); ctx.quadraticCurveTo(CX, BB + 92, CX + 236, BB + 42); ctx.bezierCurveTo(CX + 246, BB - 10, CX + 170, y0 + 30, CX + w0, y0); }
    else if (cfg.sit) { ctx.moveTo(CX - w0, y0); ctx.bezierCurveTo(CX - 150, y0 + 40, CX - 196, BB - 40, CX - 190, BB + 20); ctx.lineTo(CX - 168, BB + 176); ctx.quadraticCurveTo(CX, BB + 206, CX + 168, BB + 176); ctx.lineTo(CX + 190, BB + 20); ctx.bezierCurveTo(CX + 196, BB - 40, CX + 150, y0 + 40, CX + w0, y0); }
    else { ctx.moveTo(CX - w0, y0); ctx.bezierCurveTo(CX - 130, BB - 40, CX - 168, BB + 120, CX - 186, 1216); ctx.quadraticCurveTo(CX, 1250, CX + 186, 1216); ctx.bezierCurveTo(CX + 168, BB + 120, CX + 130, BB - 40, CX + w0, y0); }
    ctx.closePath(); fill(ctx, cfg.skirt, 8); ctx.save(); ctx.clip(); const hb = cfg.sit === 'cross' ? BB + 42 : cfg.sit ? BB + 176 : 1216, sp = cfg.sit === 'cross' ? 0.95 : 0.78;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(CX + i * 18, y0); ctx.quadraticCurveTo(CX + i * 34 * sp, (y0 + hb) / 2, CX + i * 47 * sp, hb + 30); stroke(ctx, 5, 'rgba(40,14,10,0.3)'); }
    ctx.beginPath(); ctx.moveTo(CX - 260, hb - 34); ctx.quadraticCurveTo(CX, hb + 6, CX + 260, hb - 34); stroke(ctx, 46, cfg.hem); for (let i = 0; i < 11; i++) { const u = (i - 5) / 5, x = CX + u * 215 * (cfg.sit === 'cross' ? 1.05 : 0.82), y = hb - 14 - 20 * u * u; mirrorDot(ctx, x, y, 6); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(CX - w0 - 4, y0 + 4); ctx.quadraticCurveTo(CX, y0 + 26, CX + w0 + 4, y0 + 4); stroke(ctx, 14, cfg.hem);
    // blouse front: a square of mirror work
    ctx.beginPath(); ctx.moveTo(CX - 56, BT + 40); ctx.lineTo(CX + 56, BT + 40); ctx.lineTo(CX + 64, BT + 132); ctx.quadraticCurveTo(CX, BT + 154, CX - 64, BT + 132); ctx.closePath(); fill(ctx, cfg.cr === 'maa' ? '#c42e4a' : '#7b2640', 5); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) mirrorDot(ctx, CX - 40 + i * 27, BT + 74 + j * 34, 5.5);
    ctx.beginPath(); ctx.moveTo(CX - 60, BT + 28); ctx.quadraticCurveTo(CX, BT + 100, CX + 60, BT + 28); stroke(ctx, 9, cfg.cr === 'maa' ? '#e8b23c' : '#c9d2da');
  }
  ctx.restore();
});
// ================================================================ over the face: hair, shawl, jewellery
EXTRA.over.push((ctx, cfg, marks) => {
  if (!cfg.cr || cfg.cr === 'baby') return; const back = marks.hair === 'back', t = marks.turn ?? 0.4, fx = CX + t * R * 0.12;
  if (cfg.cr === 'you') {
    if (!back) { ctx.beginPath(); ctx.moveTo(CX - R * 0.98, CY - R * 0.1); ctx.bezierCurveTo(CX - R * 1.1, CY - R * 1.3, CX + R * 1.1, CY - R * 1.3, CX + R * 0.98, CY - R * 0.1); for (let i = 0; i <= 7; i++) { const u = 1 - i / 7, x = CX - R * 0.86 + u * R * 1.72; ctx.quadraticCurveTo(x + 24, CY - R * (0.44 + 0.2 * Math.sin(u * 3.1)) + 22, x, CY - R * (0.5 + 0.17 * Math.sin(u * 3.1))); } ctx.closePath(); fill(ctx, cfg.hairColor, 0); }
    const n = back ? 51 : 17; for (let i = 0; i < n; i++) { const a = Math.PI * (1.05 + (i % 17) * 0.056), k = back ? 0.92 - 0.42 * Math.floor(i / 17) : 0.82 + 0.14 * hash(i, 3), x = CX + Math.cos(a) * R * k, y = CY + Math.sin(a) * R * (k + 0.02) + (back ? 30 * Math.floor(i / 17) : 0); ctx.beginPath(); ctx.arc(x, y, 31 + 9 * hash(i, 4), 0, TAU); fill(ctx, cfg.hairColor, 0); ctx.beginPath(); ctx.arc(x, y, 17, 3.5, 5.5); stroke(ctx, 4, 'rgba(214,170,150,0.34)'); }
    if (!back) for (let i = 0; i < 6; i++) { const x = CX - R * 0.62 + i * R * 0.25; ctx.beginPath(); ctx.arc(x, CY - R * (0.56 + 0.13 * Math.sin((i / 5) * 3.1)), 23, 0, TAU); fill(ctx, cfg.hairColor, 0); ctx.beginPath(); ctx.arc(x, CY - R * (0.56 + 0.13 * Math.sin((i / 5) * 3.1)), 12, 0.3, 2.4); stroke(ctx, 3.5, 'rgba(214,170,150,0.3)'); }
    return;
  }
  // centre-parted hair
  ctx.save(); if (cfg.shawl) { ctx.beginPath(); opening(ctx); ctx.clip(); }
  ctx.beginPath(); ctx.moveTo(CX - R * 1.03, CY + R * 0.12); ctx.bezierCurveTo(CX - R * 1.16, CY - R * 1.36, CX + R * 1.16, CY - R * 1.36, CX + R * 1.03, CY + R * 0.12); ctx.bezierCurveTo(CX + R * 0.86, CY - R * 0.3, CX + R * 0.5, CY - R * 0.58, fx, CY - R * 0.84); ctx.bezierCurveTo(CX - R * 0.5, CY - R * 0.58, CX - R * 0.86, CY - R * 0.3, CX - R * 1.03, CY + R * 0.12); ctx.closePath(); fill(ctx, cfg.hairColor, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx + s * 8, CY - R * (0.9 + i * 0.05)); ctx.quadraticCurveTo(CX + s * R * (0.5 + i * 0.1), CY - R * (0.74 + i * 0.05), CX + s * R * (0.88 + i * 0.04), CY - R * 0.2); stroke(ctx, 3.5, cfg.cr === 'dadi' ? 'rgba(120,110,120,0.5)' : 'rgba(190,170,190,0.25)'); } ctx.restore();
  if (cfg.cr === 'maa') { ctx.beginPath(); ctx.moveTo(fx, CY - R * 0.98); ctx.lineTo(fx, CY - R * 0.8); stroke(ctx, 10, '#c8202a'); ctx.beginPath(); ctx.arc(fx + t * R * 0.07, CY - R * 0.46, 13, 0, TAU); ctx.fillStyle = '#c8202a'; ctx.fill(); ctx.beginPath(); ctx.arc(fx + R * 0.14 + t * 8, CY + R * 0.27, 12, 0, TAU); stroke(ctx, 5, '#e8b23c'); }
  else { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(fx + s * R * 0.54, CY + R * (0.1 + i * 0.07)); ctx.quadraticCurveTo(fx + s * R * 0.64, CY + R * (0.12 + i * 0.07), fx + s * R * 0.71, CY + R * (0.06 + i * 0.09)); stroke(ctx, 3.5, 'rgba(70,34,22,0.6)'); } for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + s * R * 0.2, CY + R * 0.3); ctx.quadraticCurveTo(fx + s * R * 0.38, CY + R * 0.42, fx + s * R * 0.35, CY + R * 0.62); stroke(ctx, 3.5, 'rgba(70,34,22,0.55)'); } ctx.beginPath(); ctx.arc(fx, CY - R * 0.5, 8, 0, TAU); ctx.fillStyle = '#3d6b4a'; ctx.fill(); }
  // the shawl over the head, its border and mirrors, and one end thrown across the front
  if (cfg.shawl) {
    ctx.beginPath(); ctx.moveTo(CX - R * 1.1, CY + R * 0.3); ctx.bezierCurveTo(CX - R * 1.24, CY - R * 1.52, CX + R * 1.24, CY - R * 1.52, CX + R * 1.1, CY + R * 0.3); ctx.quadraticCurveTo(CX + R * 1.02, CY + R * 0.95, CX + R * 0.56, CY + R * 1.12); ctx.lineTo(CX - R * 0.56, CY + R * 1.12); ctx.quadraticCurveTo(CX - R * 1.02, CY + R * 0.95, CX - R * 1.1, CY + R * 0.3); ctx.closePath(); opening(ctx); ctx.save(); ctx.clip('evenodd'); ctx.fillStyle = cfg.shawl; ctx.fillRect(0, 0, 512, 1280);
    for (let i = 0; i < 46; i++) { const a = hash(i, 5) * TAU, r = R * (0.98 + 0.24 * hash(i, 6)); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 4.5, 0, TAU); ctx.fillStyle = cfg.cr === 'maa' ? '#f6d9b0' : '#b8455a'; ctx.fill(); } ctx.restore(); ctx.beginPath(); opening(ctx); stroke(ctx, 24, cfg.cr === 'maa' ? '#e0a43a' : '#a3293f'); ctx.beginPath(); opening(ctx); stroke(ctx, 4); for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i * 0.0815); mirrorDot(ctx, CX + Math.cos(a) * R * 0.88, CY + R * 0.14 + Math.sin(a) * R * 0.96, 5); }
    ctx.beginPath(); ctx.moveTo(CX - R * 0.98, CY + R * 0.72); ctx.quadraticCurveTo(CX - R * 0.3, CY + R * 1.24, CX + R * 0.5, CY + R * 1.02); ctx.lineTo(CX + 104, BT + 86); ctx.quadraticCurveTo(CX - 20, BT + 132, CX - 142, BT + 226); ctx.lineTo(CX - 176, BT + 214); ctx.quadraticCurveTo(CX - R * 0.98, BT + 70, CX - R * 0.98, CY + R * 0.72); ctx.closePath(); fill(ctx, cfg.shawl, 8); ctx.beginPath(); ctx.moveTo(CX + 100, BT + 82); ctx.quadraticCurveTo(CX - 20, BT + 124, CX - 146, BT + 216); stroke(ctx, 13, cfg.cr === 'maa' ? '#e0a43a' : '#a3293f'); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(CX - 110 + i * 22, BT + 70 + 40 * Math.abs(Math.sin(i * 1.7)), 4.5, 0, TAU); ctx.fillStyle = cfg.cr === 'maa' ? '#f6d9b0' : '#b8455a'; ctx.fill(); }
  }
});
void INK;
/** Light one card by film time. card.lightNow = { level, tint, side, shade, rim, rimTint, cast }. */
export function cardLight(card) {
  const base = card.light.bind(card), col = new THREE.Color();
  card.light = (sun, grade) => { base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms, H = card.lightNow || { level: 1, tint: '#ffffff', side: 0.3 }; u.keyDir.value.set(H.side * 0.8, 0.45, 0.62).normalize(); u.castK.value = H.cast ?? 1.3; u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(col.set(H.shade || '#6f86c8').convertLinearToSRGB()).multiplyScalar(H.level * (H.shadeK ?? 0.62)); u.rimAmt.value = H.rim ?? 0; if (H.rim) u.rimCol.value.set(H.rimTint || '#ffb060'); };
  return card;
}
