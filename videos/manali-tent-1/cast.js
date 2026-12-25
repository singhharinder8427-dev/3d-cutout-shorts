// The four friends: looks, a Himachali topi, extra poses and faces, and the light on each card.
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO } from 'cutout';
import '/kit/horror.js';
const { R, CX, CY, BODY_TOP: BT, BODY_BOT: BB, INK, stroke, mirror } = GEO, TAU = Math.PI * 2;
export const CAST = {
  you: { id: 'mt-you', mt: 1, body: '#8e2338', trim: '#c9485a', pattern: ['hoodie'], hair: 'sidepart', hairColor: '#16100e', skin: '#c98b5e' },
  rohit: { id: 'mt-rohit', mt: 1, body: '#2f7a4c', trim: '#1c5232', pattern: ['puffer'], hair: 'part2', hairColor: '#120e10', skin: '#b87a50', glasses: 'round' },
  aman: { id: 'mt-aman', mt: 1, body: '#3b5f9e', trim: '#e8c24a', pattern: ['woolly', 'scarf'], accent: '#d8982a', topi: true, hairColor: '#18110f', skin: '#d79c6e' },
  vicky: { id: 'mt-vicky', mt: 1, body: '#c43a22', trim: '#7e1f12', pattern: ['puffer'], hair: 'curls2', hairColor: '#1a1210', skin: '#a66a42' },
};
Object.assign(EXPRESSIONS, {
  callA: { eyes: 'squeeze', brow: [0.2, 6], mouth: 'scream' }, callM: { eyes: 'oval', brow: [-0.2, 10], mouth: 'grin', cheeks: true },
  asleep: { eyes: 'closed', brow: [0, 0], mouth: 'o' }, asleep2: { eyes: 'closed', brow: [-0.05, 0], mouth: 'smirk' }, waking: { eyes: 'half', brow: [-0.3, 8], mouth: 'wavy' },
  listen: { eyes: 'bulge', brow: [-0.8, 14], mouth: 'wavy' }, quiet: { eyes: 'bulge', brow: [-1.0, 12], mouth: 'smirk' }, quietSide: { eyes: 'corner', brow: [-1.1, 10], mouth: 'smirk' }, weep: { eyes: 'wet', brow: [-1.2, 8], mouth: 'smirk' },
  about: { eyes: 'bulge', brow: [-0.4, 14], mouth: 'o' }, puzzled: { eyes: 'oval', brow: [-0.12, 8], browUp: true, mouth: 'wavy' },
});
const far = [[CX - 74, BT + 78], [CX - 134, BT + 160], [CX - 112, BT + 250]];
Object.assign(EXTRA.arms, {
  callout: { L: [[CX - 72, BT + 70], [CX - 216, BT + 60], [CX - R * 0.52, CY + R * 0.62]], over: true }, swing: { L: far, omit: 'both' }, linkR2: { L: far, omit: 'R' },
  chest: { L: [[CX - 74, BT + 78], [CX - 160, BT + 130], [CX - 40, BT + 90]], R: [[CX + 74, BT + 78], [CX + 196, BT + 60], [CX + 214, BT - 20]] },
});
const hairInk = (ctx, col, w = 7) => { ctx.fillStyle = col; ctx.fill(); stroke(ctx, w); };
// clothes, two hair styles and the Kullu topi, in the cards' own ink
EXTRA.under.push((ctx, cfg) => { if (cfg.hair !== 'curls2') return; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.96 + i * 0.135); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 1.02, CY + Math.sin(a) * R * 1.02, 44, 0, TAU); hairInk(ctx, cfg.hairColor); } });
EXTRA.over.push((ctx, cfg, marks, pose) => {
  if (!cfg.mt || (marks.head3d)) return; const back = false; void back; void pose;
  if (cfg.topi) { ctx.beginPath(); ctx.moveTo(CX - R * 0.9, CY - R * 0.5); ctx.lineTo(CX - R * 0.8, CY - R * 1.16); ctx.quadraticCurveTo(CX, CY - R * 1.36, CX + R * 0.8, CY - R * 1.16); ctx.lineTo(CX + R * 0.9, CY - R * 0.5); ctx.quadraticCurveTo(CX, CY - R * 0.72, CX - R * 0.9, CY - R * 0.5); ctx.closePath(); ctx.fillStyle = '#8b8378'; ctx.fill();
    ctx.save(); ctx.clip(); topiBand(ctx, CX - R, CY - R * 1.02, R * 2, R * 0.56); ctx.restore(); stroke(ctx, 8); }
  if (cfg.hair === 'curls2') { for (let i = 0; i < 8; i++) { const a = Math.PI * (1.12 + i * 0.109); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 0.86, CY + Math.sin(a) * R * 0.92, 36 + 6 * Math.sin(i * 2.3), 0, TAU); hairInk(ctx, cfg.hairColor, 6); } for (let i = 0; i < 7; i++) { const a = Math.PI * (1.16 + i * 0.112); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 0.9, CY + Math.sin(a) * R * 0.95, 20, 3.6, 5.4); stroke(ctx, 4, 'rgba(255,220,200,0.3)'); } }
  if (cfg.hair === 'part2') { ctx.beginPath(); ctx.moveTo(CX - R * 0.99, CY - R * 0.05); ctx.bezierCurveTo(CX - R * 1.14, CY - R * 1.36, CX + R * 1.14, CY - R * 1.36, CX + R * 0.99, CY - R * 0.05); ctx.lineTo(CX + R * 0.86, CY - R * 0.2); ctx.quadraticCurveTo(CX + R * 0.8, CY - R * 0.62, CX + R * 0.34, CY - R * 0.56); ctx.quadraticCurveTo(CX - R * 0.2, CY - R * 0.52, CX - R * 0.46, CY - R * 0.72); ctx.quadraticCurveTo(CX - R * 0.84, CY - R * 0.5, CX - R * 0.86, CY - R * 0.2); ctx.closePath(); hairInk(ctx, cfg.hairColor); ctx.beginPath(); ctx.moveTo(CX - R * 0.4, CY - R * 0.98); ctx.quadraticCurveTo(CX + R * 0.2, CY - R * 1.12, CX + R * 0.7, CY - R * 0.74); stroke(ctx, 5, 'rgba(180,180,230,0.35)'); }
});
export function topiBand(ctx, x, y, w, h) { const row = ['#c8202a', '#f2b81c', '#1f7a4a', '#d8306e', '#f4efe2']; ctx.fillStyle = '#c8202a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#f2b81c'; ctx.fillRect(x, y, w, h * 0.12); ctx.fillRect(x, y + h * 0.88, w, h * 0.12); const n = 9, s = w / n; for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * s, cy = y + h / 2; for (let k = 0; k < 3; k++) { const r = s * (0.5 - k * 0.15); ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.05); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r * 1.05); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fillStyle = row[(i + k * 2 + 1) % 5]; ctx.fill(); } } }
const inBody = (ctx, f) => { ctx.save(); GEO.bodyPath(ctx); ctx.clip(); f(); ctx.restore(); };
// body patterns go on before the head: they hang on the `skin` hook, which runs after the body and before the face
EXTRA.skin.push((ctx, cfg) => {
  if (!cfg.mt) return; const p = cfg.pattern; ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.beginPath(); ctx.rect(0, 0, GEO.CX * 2, 2000); ctx.arc(CX, CY, R * 1.02, 0, TAU, true); ctx.clip('evenodd');
  inBody(ctx, () => {
    if (p.includes('puffer')) { for (let i = 0; i < 5; i++) { const y = BT + 62 + i * 52; ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(CX, y + 26, CX * 2, y); stroke(ctx, 7, cfg.trim); ctx.beginPath(); ctx.moveTo(0, y + 15); ctx.quadraticCurveTo(CX, y + 41, CX * 2, y + 15); stroke(ctx, 8, 'rgba(255,255,255,0.22)'); } ctx.beginPath(); ctx.moveTo(CX, BT); ctx.lineTo(CX, BB + 10); stroke(ctx, 6, INK); }
    if (p.includes('hoodie')) { ctx.beginPath(); ctx.ellipse(CX, BT + 18, 92, 46, 0, 0, TAU); ctx.fillStyle = cfg.trim; ctx.fill(); stroke(ctx, 6); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 24, BT + 52); ctx.lineTo(CX + s * 28, BT + 128); stroke(ctx, 6, '#f2ead8'); } ctx.beginPath(); ctx.moveTo(CX - 78, BB - 24); ctx.lineTo(CX - 54, BB - 92); ctx.lineTo(CX + 54, BB - 92); ctx.lineTo(CX + 78, BB - 24); stroke(ctx, 6, 'rgba(20,6,10,0.7)'); }
    if (p.includes('woolly')) for (let i = 0; i < 4; i++) { const y = BT + 96 + i * 50; ctx.beginPath(); for (let k = 0; k <= 16; k++) { const x = CX - 160 + k * 20; k ? ctx.lineTo(x, y + (k % 2 ? 14 : 0)) : ctx.moveTo(x, y); } stroke(ctx, 7, i % 2 ? '#f4efe2' : cfg.trim); }
  }); ctx.restore();
});
/** Light one card by film time (from the Milk Packet Short). card.lightNow = { level, tint, side, shade, rim }. */
export function cardLight(card) {
  const base = card.light.bind(card), col = new THREE.Color();
  card.light = (sun, grade) => { base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms, H = card.lightNow || { level: 1, tint: '#ffffff', side: 0.3 }; u.keyDir.value.set(H.side * 0.8, 0.45, 0.62).normalize(); u.castK.value = H.cast ?? 1.3; u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(col.set(H.shade || '#6f86c8').convertLinearToSRGB()).multiplyScalar(H.level * 0.62); u.rimAmt.value = H.rim ?? 0; if (H.rim) u.rimCol.value.set(H.rimTint || '#ffb060'); };
  return card;
}
void mirror;
