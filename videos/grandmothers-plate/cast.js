// The people of "Grandmother's Plate": looks, clothes drawn over the cards, faces for the quoted lines, the light on each card.
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO } from 'cutout';
import '/kit/horror.js';
const { R, CX, CY, BODY_TOP: BT, BODY_BOT: BB, INK, stroke, mirror, headPath, bodyPath } = GEO, TAU = Math.PI * 2, rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const LOOK = {
  you: { id: 'gp-you', body: '#f2eee2', pattern: [], glasses: 'square', hair: 'none', skin: '#c28a5c', gp: { mop: '#1a1210', sweater: '#5d6b33' }, turn: 0.35 },
  dadi: { id: 'gp-dadi', body: '#f6f1e4', pattern: ['gown'], trim: '#7c1f2c', glasses: 'round', hair: 'none', skin: '#b98760', gp: { hair: '#d9d6d0', saree: '#f6f1e4', border: '#7c1f2c', gold: '#c99a3a', pallu: true, wrinkles: true, bangles: ['#7c1f2c', '#d8a23a'] }, turn: -0.35 },
  father: { id: 'gp-father', body: '#d8c9a4', pattern: ['kurta', 'buttons'], trim: '#8a6a3a', hair: 'part', hairColor: '#231a17', mustache: 'walrus', skin: '#a8703f', gp: { waistcoat: '#6b2f3a' }, turn: 0.3 },
  mother: { id: 'gp-mother', body: '#e0a92c', pattern: ['gown'], trim: '#8e1c1c', hair: 'none', skin: '#bd8558', gp: { hair: '#17100e', saree: '#e0a92c', border: '#8e1c1c', gold: '#ffe08a', bindi: true, bangles: ['#c01818', '#d8a23a'] }, turn: -0.3 },
  uncle: { id: 'gp-uncle', body: '#3f7f86', pattern: ['kurta'], trim: '#e8d9a8', hair: 'bald', hairColor: '#2a1f1b', mustache: 'chevron', skin: '#b27a4b', turn: 0.4 },
  aunt: { id: 'gp-aunt', body: '#2f8a57', pattern: ['gown'], trim: '#e2559a', hair: 'none', skin: '#c9935f', gp: { hair: '#17100e', saree: '#2f8a57', border: '#e2559a', gold: '#ffe08a', bindi: true, bangles: ['#2f8a57', '#e2559a'] }, turn: 0.3 },
  girl: { id: 'gp-girl', body: '#e8637c', pattern: ['buttons', 'collar'], hair: 'none', skin: '#c58a5a', gp: { hair: '#17100e', plaits: '#d8362c' }, turn: 0.2 },
  boy: { id: 'gp-boy', body: '#4a72c8', pattern: ['stripes'], hair: 'tuft', hairColor: '#17100e', skin: '#bd8355', turn: -0.25 },
};
// the same people dressed for the wedding
const P = (o, x) => ({ ...o, ...x, gp: { ...(o.gp || {}), ...(x.gp || {}) } });
export const PARTY = {
  dadi: P(LOOK.dadi, { id: 'gp-dadi2', body: '#efe2f0', trim: '#5b2a86', gp: { saree: '#efe2f0', border: '#5b2a86', gold: '#e0b24a' } }), father: P(LOOK.father, { id: 'gp-father2', body: '#f3e7cd', hat: 'pagdi', hatColor: '#d0307a', gp: { waistcoat: '#b3882f' } }), mother: P(LOOK.mother, { id: 'gp-mother2', body: '#c81f4e', trim: '#ffcf5a', gp: { saree: '#c81f4e', border: '#ffcf5a', jewels: true } }),
  uncle: P(LOOK.uncle, { id: 'gp-uncle2', body: '#6d2fa0', trim: '#ffcf5a', hat: 'pagdi', hatColor: '#ff8a1c' }), aunt: P(LOOK.aunt, { id: 'gp-aunt2', body: '#0f8f94', trim: '#ffcf5a', gp: { saree: '#0f8f94', border: '#ffcf5a', jewels: true } }), girl: P(LOOK.girl, { id: 'gp-girl2', body: '#ffb01f', pattern: ['gown'], trim: '#e2559a', gp: { plaits: '#ff4f9a', jewels: true } }), boy: P(LOOK.boy, { id: 'gp-boy2', body: '#fff1cf', pattern: ['kurta'], trim: '#d0307a', hat: 'pagdi', hatColor: '#36a05a' }),
};
/** How tall each one is, as a share of a full 1.75 m card. */
export const SIZE = { you: 0.8, dadi: 0.68, father: 0.86, mother: 0.77, uncle: 0.83, aunt: 0.75, girl: 0.55, boy: 0.48 };

Object.assign(EXPRESSIONS, {
  warnA: { eyes: 'oval', brow: [-0.75, 12], mouth: 'shout' }, warnO: { eyes: 'oval', brow: [-0.75, 12], mouth: 'o' }, warnM: { eyes: 'oval', brow: [-0.75, 10], mouth: 'frown' }, listen: { eyes: 'oval', brow: [-0.6, 10], mouth: 'frown' },
  jokeA: { eyes: 'arc', brow: [-0.2, 12], mouth: 'laugh', cheeks: true }, jokeM: { eyes: 'arc', brow: [-0.2, 10], mouth: 'grin', cheeks: true }, asleep: { eyes: 'closed', brow: [0, -2], mouth: 'o' }, curious: { eyes: 'oval', brow: [-0.15, 8], browUp: true, mouth: 'smirk' }, peer: { eyes: 'half', brow: [0.1, 0], browUp: true, mouth: 'o' },
});
Object.assign(EXTRA.arms, {
  trayOne: { L: EXTRA.arms.tray.L, omit: 'R' },
  inkR: { L: EXTRA.arms.stand.L, omit: 'R' },
  ink2: { L: EXTRA.arms.stand.L, omit: 'both' },
  ink1: { L: EXTRA.arms.stand.L, omit: 'L' },                                                                                                            // the left arm is a real one reaching to the wall
  serve: { L: [[CX - 74, BT + 80], [CX - 130, BT + 190], [CX - 60, BT + 262]], R: [[CX + 74, BT + 80], [CX + 130, BT + 190], [CX + 60, BT + 262]] },        // both hands low in front, putting something down
  plateHug: { L: [[CX - 74, BT + 78], [CX - 160, BT + 150], [CX - 80, BT + 196]], R: [[CX + 74, BT + 78], [CX + 160, BT + 150], [CX + 80, BT + 196]] },
  belly: { L: [[CX - 74, BT + 70], [CX - 236, BT + 96], [CX - 190, BT + 214]], open: 'both' }, writs: { L: [[CX - 74, BT + 80], [CX - 160, BT + 134], [CX - 226, BT + 96]], R: [[CX + 72, BT + 72], [CX + 190, BT + 110], [CX + 214, CY - 20]], finger: true },
  tea: { L: [[CX - 74, BT + 78], [CX - 134, BT + 160], [CX - 112, BT + 250]], R: [[CX + 74, BT + 80], [CX + 190, BT + 128], [CX + 120, BT + 78]] },
  reachL: { L: [[CX - 74, BT + 76], [CX - 160, BT + 90], [CX - 236, BT + 40]], R: [[CX + 74, BT + 78], [CX + 134, BT + 160], [CX + 112, BT + 250]], open: false },
});
const under = (ctx, cfg, marks) => {                                       // hair behind the head: Dadi's veil, a mother's bun, the girl's plaits
  const g = cfg.gp; if (!g) return;
  if (g.pallu) { ctx.beginPath(); ctx.moveTo(CX - R * 1.22, BT + 150); ctx.bezierCurveTo(CX - R * 1.36, CY - R * 1.5, CX + R * 1.36, CY - R * 1.5, CX + R * 1.22, BT + 150); ctx.closePath(); ctx.fillStyle = g.saree; ctx.fill(); stroke(ctx, 8); }
  if (g.hair && !g.pallu && !g.plaits) { ctx.beginPath(); ctx.arc(CX + R * 0.2, CY + R * 0.92, R * 0.42, 0, TAU); ctx.fillStyle = g.hair; ctx.fill(); }
  if (g.plaits) for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(CX + s * (R * 1.02 + 6 * Math.sin(i * 1.4)), CY + R * 0.3 + i * R * 0.22, R * 0.15, R * 0.15, 0, 0, TAU); ctx.fillStyle = g.hair; ctx.fill(); stroke(ctx, 4); } ctx.beginPath(); ctx.ellipse(CX + s * R * 1.0, CY + R * 1.62, R * 0.2, R * 0.12, s * 0.5, 0, TAU); ctx.fillStyle = g.plaits; ctx.fill(); stroke(ctx, 5); }
};
EXTRA.under.push(under);
const cap = (ctx, col, low = 0.05, part = true) => {                         // hair combed back from a middle parting
  ctx.save(); headPath(ctx); ctx.clip(); ctx.beginPath(); ctx.moveTo(CX - R * 1.2, CY + R * low); ctx.quadraticCurveTo(CX - R * 0.8, CY - R * 0.5, CX, CY - R * 0.74); ctx.quadraticCurveTo(CX + R * 0.8, CY - R * 0.5, CX + R * 1.2, CY + R * low); ctx.lineTo(CX + R * 1.2, CY - R * 1.3); ctx.lineTo(CX - R * 1.2, CY - R * 1.3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(CX + s * R * 0.08, CY - R * (0.8 + i * 0.05)); ctx.quadraticCurveTo(CX + s * R * (0.5 + i * 0.06), CY - R * (0.72 + i * 0.07), CX + s * R * (0.9 + i * 0.03), CY - R * (0.12 + i * 0.16)); stroke(ctx, 3, 'rgba(255,255,255,0.22)'); }
  if (part) { ctx.beginPath(); ctx.moveTo(CX, CY - R * 0.74); ctx.lineTo(CX, CY - R); stroke(ctx, 5, 'rgba(255,220,190,0.6)'); } ctx.restore();
};
EXTRA.over.push((ctx, cfg, marks, pose) => {
  const g = cfg.gp; if (!g) return; const back = marks.back, a = EXTRA.arms[pose] || EXTRA.arms.stand, r = a.R || a.L.map(mirror), t = marks.turn ?? cfg.turn ?? 0.4;
  if (g.sweater) {                                                        // a sleeveless olive sweater, V neck, cable lines, over a white shirt
    ctx.save(); bodyPath(ctx); ctx.clip(); ctx.beginPath(); ctx.moveTo(CX - 74, BT - 10); if (back) ctx.lineTo(CX + 74, BT - 10); else { ctx.lineTo(CX, BT + 108); ctx.lineTo(CX + 74, BT - 10); } ctx.lineTo(CX + 170, BT + 60); ctx.lineTo(CX + 170, BB - 22); ctx.lineTo(CX - 170, BB - 22); ctx.lineTo(CX - 170, BT + 60); ctx.closePath(); ctx.fillStyle = g.sweater; ctx.fill(); stroke(ctx, 6, '#3c4720');
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); for (let y = BT + 40; y < BB - 30; y += 14) ctx.lineTo(CX + i * 36 + 5 * Math.sin(y * 0.22), y); stroke(ctx, 3, 'rgba(30,38,12,0.45)'); } ctx.fillStyle = '#7d2f2a'; ctx.fillRect(CX - 170, BB - 48, 340, 12); ctx.restore(); }
  if (g.waistcoat) { ctx.save(); bodyPath(ctx); ctx.clip(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 34, BT - 10); ctx.lineTo(CX + s * 26, BB - 70); ctx.lineTo(CX + s * 60, BB - 40); ctx.lineTo(CX + s * 190, BB - 40); ctx.lineTo(CX + s * 190, BT - 10); ctx.closePath(); ctx.fillStyle = g.waistcoat; ctx.fill(); stroke(ctx, 5, 'rgba(20,8,10,0.7)'); } ctx.restore(); }
  if (g.saree) {                                                          // the drape: pleats, a border over the shoulder and round the hem
    const sash = () => { ctx.beginPath(); ctx.moveTo(CX - 104, BT + 20); ctx.quadraticCurveTo(CX - 4, BT + 130, CX + 112, BT + 290); };
    sash(); stroke(ctx, 30, g.border); sash(); stroke(ctx, 7, g.gold); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(CX - 26 + i * 14, BT + 250); ctx.lineTo(CX - 60 + i * 32, BT + 388); stroke(ctx, 4, 'rgba(40,16,20,0.28)'); }
    ctx.beginPath(); ctx.moveTo(CX - 130, BT + 396); ctx.quadraticCurveTo(CX, BT + 424, CX + 130, BT + 396); stroke(ctx, 24, g.border); ctx.beginPath(); ctx.moveTo(CX - 128, BT + 386); ctx.quadraticCurveTo(CX, BT + 413, CX + 128, BT + 386); stroke(ctx, 6, g.gold); }
  if (g.bangles && !a.omit) for (const [, El, H] of [a.L, r]) for (let i = 0; i < 4; i++) { const u = 0.16 + i * 0.055, x = H[0] + (El[0] - H[0]) * u, y = H[1] + (El[1] - H[1]) * u; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(El[1] - H[1], El[0] - H[0])); ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 16, 0, 0, TAU); stroke(ctx, 6, g.bangles[i % 2]); ctx.restore(); }
  if (back) {                                                             // seen from behind: only hair
    ctx.save(); headPath(ctx); ctx.clip(); ctx.fillStyle = g.pallu ? g.saree : g.mop || g.hair || '#1a1210'; ctx.fillRect(0, 0, 512, g.pallu ? BT + 60 : CY + R * 0.86); ctx.restore(); headPath(ctx); stroke(ctx, 8); }
  if (g.hair && !back) cap(ctx, g.hair, g.pallu ? -0.1 : 0.06);
  if (g.mop) { const n = back ? 40 : 26; for (let i = 0; i < n; i++) { const row = back ? Math.floor(i / 10) : i < 15 ? 0 : 1, k = back ? (i % 10) / 9 : row ? (i - 15) / 10 : i / 14, an = Math.PI * (row && !back ? 1.18 + 0.64 * k : 1.0 + k), rr = back ? R * (1.02 - row * 0.3) : R * (row ? 0.74 : 1.0), x = CX + Math.cos(an) * rr, y = CY + Math.sin(an) * rr * (back ? 1 : 1) + (back ? row * R * 0.24 : 0), q = R * (0.17 + 0.06 * rnd(i)); ctx.beginPath(); ctx.arc(x, y, q, 0, TAU); ctx.fillStyle = g.mop; ctx.fill(); ctx.beginPath(); ctx.arc(x + q * 0.1, y + q * 0.1, q * 0.55, 2.6 + rnd(i) * 2, 5.4 + rnd(i) * 2); stroke(ctx, 4, 'rgba(190,150,120,0.32)'); } }
  if (g.wrinkles && !back) { const fx = CX + t * R * 0.12; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + s * R * 0.34, CY + R * 0.3); ctx.quadraticCurveTo(fx + s * R * 0.5, CY + R * 0.44, fx + s * R * 0.42, CY + R * 0.62); stroke(ctx, 4, 'rgba(90,46,30,0.55)'); ctx.beginPath(); ctx.moveTo(fx + s * R * 0.62, CY - R * 0.02); ctx.lineTo(fx + s * R * 0.74, CY - R * 0.08); ctx.moveTo(fx + s * R * 0.62, CY + R * 0.06); ctx.lineTo(fx + s * R * 0.75, CY + R * 0.06); stroke(ctx, 3.5, 'rgba(90,46,30,0.5)'); } ctx.beginPath(); ctx.moveTo(fx - R * 0.24, CY - R * 0.5); ctx.quadraticCurveTo(fx, CY - R * 0.56, fx + R * 0.24, CY - R * 0.5); stroke(ctx, 3.5, 'rgba(90,46,30,0.45)'); }
  if (g.pallu && back) {                                                  // from behind: only the veil, falling in folds to her waist, its border along the bottom
    const P = () => { ctx.beginPath(); ctx.moveTo(CX - R * 1.2, BT + 190); ctx.bezierCurveTo(CX - R * 1.46, CY - R * 2.14, CX + R * 1.46, CY - R * 2.14, CX + R * 1.2, BT + 190); ctx.quadraticCurveTo(CX, BT + 226, CX - R * 1.2, BT + 190); ctx.closePath(); }; P(); ctx.fillStyle = g.saree; ctx.fill(); ctx.save(); P(); ctx.clip(); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(CX + i * 20, CY - R * 0.7 + Math.abs(i) * 16); ctx.quadraticCurveTo(CX + i * 62, CY + R * 0.4, CX + i * 60, BT + 230); stroke(ctx, 5, 'rgba(110,84,70,0.3)'); } ctx.beginPath(); ctx.moveTo(CX - R * 1.25, BT + 172); ctx.quadraticCurveTo(CX, BT + 208, CX + R * 1.25, BT + 172); stroke(ctx, 20, g.border); ctx.beginPath(); ctx.moveTo(CX - R * 1.25, BT + 158); ctx.quadraticCurveTo(CX, BT + 194, CX + R * 1.25, BT + 158); stroke(ctx, 5, g.gold); ctx.restore(); P(); stroke(ctx, 8); }
  else if (g.pallu) { ctx.beginPath(); ctx.moveTo(CX - R * 1.12, BT + 70); ctx.bezierCurveTo(CX - R * 1.24, CY - R * 1.36, CX + R * 1.24, CY - R * 1.36, CX + R * 1.12, BT + 70); stroke(ctx, 32, g.saree); ctx.beginPath(); ctx.moveTo(CX - R * 1.05, BT + 60); ctx.bezierCurveTo(CX - R * 1.12, CY - R * 1.24, CX + R * 1.12, CY - R * 1.24, CX + R * 1.05, BT + 60); stroke(ctx, 11, g.border); }
  if (g.bindi && !back) { ctx.beginPath(); ctx.arc(CX + t * R * 0.12, CY - R * 0.36, R * 0.06, 0, TAU); ctx.fillStyle = '#c4101c'; ctx.fill(); }
  if (g.jewels && !back) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(CX + s * R * 0.98, CY + R * 0.42, R * 0.09, 0, TAU); ctx.fillStyle = '#ffd24a'; ctx.fill(); stroke(ctx, 4, '#8a5a10'); } for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(CX + i * 17, BT + 26 - 1.6 * i * i, 8, 0, TAU); ctx.fillStyle = '#ffd24a'; ctx.fill(); stroke(ctx, 3, '#8a5a10'); } }
  void INK;
});

/** Light one card by film time: card.lightNow = { level, tint, side, under, rim, rimTint, shade }. */
export function cardLight(card) {
  const base = card.light.bind(card), col = new THREE.Color();
  card.light = (sun, grade) => { base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms, H = card.lightNow || { level: 1, tint: '#ffffff', side: 0.3 }; if (H.under) u.keyDir.value.set(H.side, -0.7, 0.6).normalize(); else u.keyDir.value.set(H.side * 0.8, 0.45, 0.62).normalize(); u.castK.value = H.cast ?? 1.3; u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(col.set(H.shade || '#8fa0d8').convertLinearToSRGB()).multiplyScalar(H.level * (H.under ? 0.34 : 0.7)); u.rimAmt.value = H.rim ?? 0; if (H.rim) u.rimCol.value.set(H.rimTint || '#ffb060'); };
  return card;
}
