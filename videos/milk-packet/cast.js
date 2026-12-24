// The three people of the film: looks, extra poses with drawn hands, talking faces, and the light on each card.
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO } from 'cutout';
import { GHOSTS } from '/kit/horror.js';

const { R, CX, CY, BODY_TOP: BT, INK, stroke, mirror } = GEO, TAU = Math.PI * 2;
export const CAST = {
  you: { id: 'mp-you', mp: 1, body: '#2b6fb8', pattern: ['kurta'], hair: 'sidepart', hairColor: '#16100e', skin: '#c98b5e' },
  milk: { id: 'mp-milk', mp: 2, body: '#efe7d3', trim: '#c8702c', pattern: ['dhoti', 'kurta', 'gamchha'], accent: '#c2342c', hat: 'pagdi', hatColor: '#dc5a1c', mustache: 'handlebar', hairColor: '#1c1412', skin: '#a9683f' },
  she: { ...GHOSTS.sari, id: 'mp-she', body: '#ece7da' },
};
export const SKIN = { you: '#c98b5e', milk: '#a9683f' };

// ---- faces for talking and thinking
Object.assign(EXPRESSIONS, {
  jolly: { eyes: 'oval', brow: [-0.18, 10], mouth: 'grin', cheeks: true }, jollyA: { eyes: 'oval', brow: [-0.2, 12], mouth: 'shout', cheeks: true }, jollyO: { eyes: 'oval', brow: [-0.2, 12], mouth: 'o', cheeks: true }, jollyM: { eyes: 'arc', brow: [-0.18, 10], mouth: 'smirk', cheeks: true },
  jwink: { eyes: 'mpWink', brow: [-0.12, 10], mouth: 'grin', cheeks: true }, puzzled: { eyes: 'oval', brow: [-0.12, 8], browUp: true, mouth: 'wavy' }, idea: { eyes: 'wide', brow: [-0.2, 18], mouth: 'grin', cheeks: true }, tea: { eyes: 'half', brow: [-0.12, 4], mouth: 'smirk', cheeks: true },
  askA: { eyes: 'bulge', brow: [0.32, 2], mouth: 'shout' }, askO: { eyes: 'bulge', brow: [0.32, 2], mouth: 'o' }, askM: { eyes: 'bulge', brow: [0.32, 0], mouth: 'gritted' },
});
EXPRESSIONS.faint = { eyes: 'mpRoll', brow: [-0.7, 16], mouth: 'gasp' };
EXTRA.eyes.mpRoll = (ctx, ex, ey) => { for (const s of [-1, 1]) { const x = ex + s * R * 0.335, y = ey + R * 0.08; ctx.beginPath(); ctx.ellipse(x, y, R * 0.24, R * 0.2, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); stroke(ctx, 8); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, R * 0.24, R * 0.2, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(x, y - R * 0.17, R * 0.085, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(x - R * 0.24, y - R * 0.06); ctx.quadraticCurveTo(x, y - R * 0.16, x + R * 0.24, y - R * 0.06); stroke(ctx, 7); } };
EXTRA.eyes.mpWink = (ctx, ex, ey, turn) => { const x = ex - R * 0.31, y = ey, X2 = ex + R * 0.31; ctx.beginPath(); ctx.ellipse(x, y, R * 0.085, R * 0.13, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(x - R * 0.02 + turn * 2, y - R * 0.045, R * 0.03, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.moveTo(X2 - R * 0.17, y - R * 0.03); ctx.quadraticCurveTo(X2, y + R * 0.12, X2 + R * 0.17, y - R * 0.05); stroke(ctx, 11); };

// ---- poses with a gesture, in the cards' own ink: one finger up, a fist about to knock, pointing, showing a rusty fingertip
const far = [[CX - 74, BT + 78], [CX - 134, BT + 160], [CX - 112, BT + 250]], hug = [[CX - 74, BT + 78], [CX - 150, BT + 150], [CX - 26, BT + 150]];
Object.assign(EXTRA.arms, {
  oneUp: { L: far, R: [[CX + 72, BT + 72], [CX + 196, BT + 142], [CX + 204, BT + 34]], mp: 'one' }, oneUpHug: { L: hug, R: [[CX + 72, BT + 72], [CX + 196, BT + 142], [CX + 204, BT + 34]], mp: 'one' }, rusty: { L: hug, R: [[CX + 72, BT + 72], [CX + 196, BT + 142], [CX + 204, BT + 34]], mp: 'rust' },
  shutBag: { L: [[CX - 74, BT + 80], [CX - 162, BT + 134], [CX - 236, BT + 88]], R: [[CX + 74, BT + 80], [CX + 134, BT + 160], [CX + 112, BT + 250]] },
  knock: { L: hug, R: [[CX + 72, BT + 72], [CX + 232, BT + 80], [CX + 204, CY + R * 0.34]], mp: 'fist' }, pointS: { L: far, R: [[CX + 74, BT + 76], [CX + 142, BT + 104], [CX + 188, BT + 54]], mp: 'point' }, pointHip: { L: [[CX - 74, BT + 78], [CX - 176, BT + 150], [CX - 100, BT + 214]], R: [[CX + 74, BT + 76], [CX + 142, BT + 104], [CX + 188, BT + 54]], mp: 'point' },
  grip: { L: [[CX - 74, BT + 78], [CX - 150, BT + 120], [CX - 96, BT + 40]] }, swing: { L: far, omit: 'both' }, hushInk: { L: [[CX - 72, BT + 70], [CX - 200, BT + 130], [CX - R * 0.24, CY + R * 0.68]], mp: 'hush', legs: 'knock' }, shieldInk: { L: EXTRA.arms.shield.L, open: 'both', legs: 'knock' }, trayRun2: { L: EXTRA.arms.tray.L, legs: 'run' },
});
// her: a married woman's red bindi and glass bangles, and the red border of a white saree
EXTRA.over.push((ctx, cfg, marks, pose) => {
  if (cfg.id !== 'mp-she') return; const a = EXTRA.arms[pose] || EXTRA.arms.stand, r = a.R || a.L.map(mirror);
  const sash = () => { ctx.beginPath(); ctx.moveTo(CX - 118, BT + 6); ctx.quadraticCurveTo(CX - 10, BT + 140, CX + 104, BT + 300); };
  ctx.save(); sash(); stroke(ctx, 26, '#8e1c1c'); sash(); stroke(ctx, 9, '#d8a23a'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(CX - 132, BT + 396); ctx.quadraticCurveTo(CX, BT + 422, CX + 132, BT + 396); stroke(ctx, 22, '#8e1c1c'); ctx.beginPath(); ctx.moveTo(CX - 128, BT + 386); ctx.quadraticCurveTo(CX, BT + 411, CX + 128, BT + 386); stroke(ctx, 6, '#d8a23a');
  for (const [, E, H] of [a.L, r]) for (let i = 0; i < 4; i++) { const u = 0.16 + i * 0.055, x = H[0] + (E[0] - H[0]) * u, y = H[1] + (E[1] - H[1]) * u, an = Math.atan2(E[1] - H[1], E[0] - H[0]); ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 17, 0, 0, TAU); stroke(ctx, 6, i % 2 ? '#d8a23a' : '#c01818'); ctx.restore(); }
  const t = marks.turn ?? cfg.turn ?? 0.4; ctx.beginPath(); ctx.arc(CX + t * R * 0.12, CY - R * 0.24, R * 0.06, 0, TAU); ctx.fillStyle = '#c4101c'; ctx.fill();
});
EXTRA.over.push((ctx, cfg, marks, pose) => {
  if (!cfg.mp) return; const a = EXTRA.arms[pose], _ = 0; void _;
  if (cfg.mp === 2 && !/back/.test(pose)) { const t = marks.turn ?? cfg.turn ?? 0.4, x = CX + t * R * 0.12, y = CY - R * 0.33; ctx.beginPath(); ctx.ellipse(x, y, R * 0.04, R * 0.085, 0, 0, TAU); ctx.fillStyle = '#d0281c'; ctx.fill(); }      // a tilak
  if (!a?.mp) return; const [x, y] = (a.R || a.L.map(mirror))[2], ln = (x0, y0, x1, y1, w = 9) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); stroke(ctx, w); }, ball = (r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = INK; ctx.fill(); };
  if (a.mp === 'hush') { for (const [hx, hy, s] of [[x, y, -1], [mirror([x, y])[0], y, 1]]) { ctx.beginPath(); ctx.arc(hx, hy, 27, 0, TAU); ctx.fillStyle = INK; ctx.fill(); for (let i = 0; i < 4; i++) { const an = -Math.PI / 2 - s * (0.25 + i * 0.36); ln(hx, hy, hx + Math.cos(an) * 56, hy + Math.sin(an) * 56, 11); } } } else if (a.mp === 'fist') ball(17); else { ball(19); if (a.mp === 'point') ln(x, y, x + 52, y - 20, 11); else { ln(x, y, x + 3, y - 108, 15); if (a.mp === 'rust') { ctx.beginPath(); ctx.arc(x + 3, y - 108, 13, 0, TAU); ctx.fillStyle = '#e07a2a'; ctx.fill(); stroke(ctx, 3); } } }
});

/** Light one card by film time: fn(T) gives { level 0..1, tint, side -1..1, under }. */
export function cardLight(card, fn) {
  const base = card.light.bind(card), col = new THREE.Color(); card.look = fn;
  card.light = (sun, grade) => { base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms, H = card.lightNow || { level: 1, tint: '#ffffff', side: 0.3 }; if (H.under) u.keyDir.value.set(H.side, -0.82, 0.5).normalize(); else u.keyDir.value.set(H.side * 0.8, 0.45, 0.62).normalize(); u.castK.value = H.cast ?? 1.3; u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(col.set(H.shade || '#6f86c8').convertLinearToSRGB()).multiplyScalar(H.level * (H.under ? 0.24 : 0.62)); u.rimAmt.value = H.rim ?? 0; if (H.rim) u.rimCol.value.set(H.rimTint || '#ffb060'); };
  return card;
}
