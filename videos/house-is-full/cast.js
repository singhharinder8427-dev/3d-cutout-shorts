// The people: looks, clothes, hair, gestures. New for this film (Standing Order 25), drawn in the cards' own ink.
import { EXPRESSIONS, EXTRA, GEO } from 'cutout';
const { R, CX, CY, BODY_TOP: BT, BODY_BOT: BB, INK, stroke, mirror, headPath, bodyPath } = GEO, TAU = Math.PI * 2;
export const LOOK = {
  you: { id: 'hf-you', hf: 'you', body: '#e2701f', pattern: ['collar', 'buttons'], hairColor: '#17100d', glasses: 'round', skin: '#c48a5c' },
  papa: { id: 'hf-papa', hf: 'papa', body: '#efe2bd', pattern: ['collar', 'buttons'], hairColor: '#1b1513', mustache: 'walrus', skin: '#b0764a' },
  mummy: { id: 'hf-mummy', hf: 'mummy', body: '#b3264a', pattern: [], hairColor: '#15100e', skin: '#c38a5e' },
  sis: { id: 'hf-sis', hf: 'sis', body: '#f2c63a', pattern: [], hairColor: '#17100d', skin: '#cb9266' },
  lord: { id: 'hf-lord', hf: 'lord', body: '#f3eee0', pattern: ['dhoti', 'kurta'], border: '#7d2a22', trim: '#cbbf9e', mustache: 'walrus', hairColor: '#e9e6df', skin: '#9c6a45' },
  n1: { id: 'hf-n1', hf: 'n', body: '#4f7f9b', pattern: ['kurta'], hairColor: '#201a18', skin: '#a9714a' }, n2: { id: 'hf-n2', hf: 'mummy2', body: '#7a3f8c', pattern: [], hairColor: '#181210', skin: '#b87f55' },
  n3: { id: 'hf-n3', hf: 'n', body: '#3f8f6a', pattern: [], hairColor: '#17110f', skin: '#b87f55' }, n4: { id: 'hf-n4', hf: 'n', body: '#c4504a', pattern: [], hairColor: '#17110f', skin: '#c08a5e' },
};
LOOK.twin = { ...LOOK.you, id: 'hf-twin' };
/** The same people seen from behind. */
export const BACK = Object.fromEntries(Object.entries(LOOK).map(([k, v]) => [k, { ...v, id: v.id + '-b', behind: true, glasses: null, mustache: null, pattern: v.pattern.filter((p) => p === 'dhoti' || p === 'kurta') }]));

Object.assign(EXPRESSIONS, {
  hfGlee: { eyes: 'arc', brow: [-0.2, 12], mouth: 'laugh', cheeks: true }, hfGrin: { eyes: 'oval', brow: [-0.15, 9], mouth: 'grin', cheeks: true }, hfHm: { eyes: 'oval', brow: [-0.12, 8], browUp: true, mouth: 'wavy' }, hfOh: { eyes: 'oval', brow: [-0.3, 13], mouth: 'o' },
  jA: { eyes: 'arc', brow: [-0.2, 12], mouth: 'laugh', cheeks: true }, jO: { eyes: 'oval', brow: [-0.2, 12], mouth: 'o', cheeks: true }, jM: { eyes: 'arc', brow: [-0.18, 10], mouth: 'grin', cheeks: true },
  wA: { eyes: 'oval', brow: [0.18, -2], mouth: 'o' }, wO: { eyes: 'half', brow: [0.18, -2], mouth: 'o' }, wM: { eyes: 'half', brow: [0.16, -2], mouth: 'smirk' }, lA: { eyes: 'oval', brow: [-0.2, 8], mouth: 'shout' }, lM: { eyes: 'oval', brow: [-0.18, 6], mouth: 'smirk' }, lCall: { eyes: 'squeeze', brow: [-0.1, 8], mouth: 'scream' }, lCallM: { eyes: 'oval', brow: [-0.1, 8], mouth: 'o' },
  hfTwin: { eyes: 'wide', brow: [0.1, 6], mouth: 'smirk' }, hfTwin2: { eyes: 'pin', brow: [0.35, 14], mouth: 'rictus', noNose: true }, frozenGrin: { eyes: 'wide', brow: [-0.2, 14], mouth: 'grin' }, askA: { eyes: 'oval', brow: [-0.2, 12], browUp: true, mouth: 'o' },
});
const far = [[CX - 74, BT + 78], [CX - 134, BT + 160], [CX - 112, BT + 250]];
Object.assign(EXTRA.arms, {
  seven: { L: [[CX - 70, BT + 64], [CX - 214, BT + 96], [CX - 222, CY + 118]], hf: 'seven' },
  call: { L: [[CX - 72, BT + 70], [CX - 222, BT + 88], [CX - R * 0.74, CY + R * 0.62]], over: true },
  whisper: { L: [[CX - 74, BT + 78], [CX - 176, BT + 150], [CX - 100, BT + 214]], R: [[CX + 72, BT + 70], [CX + 214, BT + 84], [CX + R * 0.8, CY + R * 0.5]], hf: 'cup' },
  giveL: { L: [[CX - 74, BT + 80], [CX - 160, BT + 118], [CX - 236, BT + 96]], R: far.map(mirror) }, count: { L: far, R: [[CX + 72, BT + 72], [CX + 196, BT + 142], [CX + 210, BT + 40]], hf: 'point' },
  ears: { L: [[CX - 72, BT + 70], [CX - 232, BT + 60], [CX - R * 0.98, CY + R * 0.12]], over: true }, honk: { L: [[CX - 74, BT + 78], [CX - 150, BT + 150], [CX - 60, BT + 130]], R: [[CX + 74, BT + 80], [CX + 170, BT + 110], [CX + 230, BT + 60]] },
  spread: { L: [[CX - 72, BT + 70], [CX - 170, BT + 96], [CX - 240, BT + 14]], open: 'both' }, palmUp: { L: far, R: [[CX + 74, BT + 78], [CX + 166, BT + 146], [CX + 214, BT + 70]], open: true },
});
const E2 = (ctx, x, y, rx, ry, fill, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
const P = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : p.length === 2 ? ctx.lineTo(p[0], p[1]) : p.length === 4 ? ctx.quadraticCurveTo(...p) : ctx.bezierCurveTo(...p))); };
const ink = (ctx, fill, w = 7) => { ctx.fillStyle = fill; ctx.fill(); stroke(ctx, w); };
// ---- what lies behind the body: a saree or a frock falling to the ankles, plaits
EXTRA.under.push((ctx, cfg) => {
  if (cfg.hf === 'mummy' || cfg.hf === 'mummy2') {
    const c = cfg.hf === 'mummy' ? '#3d9a3c' : '#8a5a1e', gold = '#e8c24a', y1 = GEO.FOOT_Y - 26;
    P(ctx, [[CX - 84, BB - 80], [CX + 84, BB - 80], [CX + 118, BB + 80, CX + 122, y1], [CX, y1 + 22, CX - 122, y1], [CX - 118, BB + 80, CX - 84, BB - 80]]); ctx.closePath(); ink(ctx, c, 9);
    for (const x of [-26, -8, 10, 28]) { P(ctx, [[CX + x * 0.7, BB - 30], [CX + x, BB + 90, CX + x * 1.7, y1 - 6]]); stroke(ctx, 4, 'rgba(8,50,20,0.45)'); }
    P(ctx, [[CX - 119, y1 - 22], [CX, y1, CX + 119, y1 - 22]]); stroke(ctx, 15, gold); P(ctx, [[CX - 118, y1 - 36], [CX, y1 - 14, CX + 118, y1 - 36]]); stroke(ctx, 4, '#a8362a');
  }
  if (cfg.hf === 'sis') {
    if (!cfg.behind) for (const s of [-1, 1]) plait(ctx, s, cfg);
    const y1 = BB + 124; P(ctx, [[CX - 78, BB - 96], [CX + 78, BB - 96], [CX + 128, BB + 30, CX + 150, y1], [CX, y1 + 26, CX - 150, y1], [CX - 128, BB + 30, CX - 78, BB - 96]]); ctx.closePath(); ink(ctx, cfg.body, 9);
    for (const x of [-60, -20, 20, 60]) { P(ctx, [[CX + x * 0.7, BB - 30], [CX + x, BB + 40, CX + x * 1.7, y1 - 4]]); stroke(ctx, 4, 'rgba(150,90,10,0.45)'); } P(ctx, [[CX - 145, y1 - 16], [CX, y1 + 8, CX + 145, y1 - 16]]); stroke(ctx, 13, '#d8402c');
  }
});
function plait(ctx, s, cfg) {
  const x0 = CX + s * R * 0.92, y0 = CY + R * 0.3; for (let i = 0; i < 6; i++) { E2(ctx, x0 + s * (18 + i * 5), y0 + i * 34, 25 - i * 1.6, 23, INK, s * 0.5); E2(ctx, x0 + s * (18 + i * 5), y0 + i * 34, 19 - i * 1.6, 17, cfg.hairColor, s * 0.5); P(ctx, [[x0 + s * (8 + i * 5), y0 + i * 34 - 8], [x0 + s * (18 + i * 5), y0 + i * 34 + 4, x0 + s * (28 + i * 5), y0 + i * 34 - 8]]); stroke(ctx, 3, 'rgba(255,255,255,0.25)'); }
  const bx = x0 + s * 48, by = y0 + 210; for (const k of [-1, 1]) { P(ctx, [[bx, by], [bx + k * 44, by - 32], [bx + k * 48, by + 6, bx + k * 44, by + 26]]); ctx.closePath(); ink(ctx, '#d8301f', 5); } E2(ctx, bx, by, 9, 9, '#d8301f');
}
// ---- what lies on top: shirts' details, saree end, waistcoat, hair, cap, bindi
EXTRA.over.push((ctx, cfg, marks, pose) => {
  const k = cfg.hf; if (!k) return; const hc = cfg.hairColor, b = cfg.behind, t = marks.turn ?? cfg.turn ?? 0.4, fx = CX + t * R * 0.12;
  if (k === 'papa' && !b) { ctx.beginPath(); ctx.roundRect(CX + 30, BT + 104, 48, 50, 5); stroke(ctx, 4, 'rgba(60,44,20,0.7)'); P(ctx, [[CX + 46, BT + 112], [CX + 46, BT + 78]]); stroke(ctx, 7, '#2a4fa8'); E2(ctx, CX + 46, BT + 76, 5, 5, '#d9b23a'); }
  if (k === 'papa') { const y = BB - 34; ctx.save(); bodyPath(ctx); ctx.clip(); ctx.fillStyle = '#6d4427'; ctx.fillRect(0, y, 512, 200); ctx.fillStyle = '#2b1a10'; ctx.fillRect(0, y - 12, 512, 16); if (!b) { ctx.fillStyle = '#d9b23a'; ctx.fillRect(CX - 13, y - 15, 26, 22); } ctx.restore(); bodyPath(ctx); stroke(ctx, 6); }
  if (k === 'you' || (k === 'n' && cfg.pattern.length === 0)) { const y = BB - 30; ctx.save(); bodyPath(ctx); ctx.clip(); ctx.fillStyle = k === 'you' ? '#6b4a30' : '#4a4640'; ctx.fillRect(0, y, 512, 200); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, y - 6, 512, 8); if (k === 'you') { ctx.fillStyle = 'rgba(255,214,150,0.5)'; ctx.fillRect(0, BT + 92, 512, 10); ctx.fillRect(0, BT + 112, 512, 5); } ctx.restore(); bodyPath(ctx); stroke(ctx, 6); }
  if (k === 'mummy' || k === 'mummy2') {
    const c = k === 'mummy' ? '#3d9a3c' : '#8a5a1e'; ctx.save(); bodyPath(ctx); ctx.clip();
    if (b) { ctx.fillStyle = c; ctx.fillRect(0, BT - 10, 512, 400); P(ctx, [[CX - 120, BT + 200], [CX, BT + 120, CX + 120, BT - 10]]); stroke(ctx, 12, '#e8c24a'); }
    else { P(ctx, [[CX - 118, BT + 8], [CX - 30, BT - 20], [CX + 40, BT + 110, CX + 130, BT + 196], [CX + 130, BB + 40], [CX - 130, BB + 40], [CX - 130, BT + 170], [CX - 100, BT + 90, CX - 118, BT + 8]]); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); P(ctx, [[CX - 30, BT - 20], [CX + 40, BT + 110, CX + 130, BT + 196]]); stroke(ctx, 13, '#e8c24a'); for (const d of [26, 50]) { P(ctx, [[CX - 30 - d, BT - 14 + d * 0.3], [CX + 30 - d, BT + 120 + d * 0.4, CX + 120, BT + 206 + d]]); stroke(ctx, 4, 'rgba(8,50,20,0.4)'); } }
    ctx.restore(); bodyPath(ctx); stroke(ctx, 6);
  }
  if (k === 'sis' && !b) { P(ctx, [[CX - 52, BT + 4], [CX, BT + 60], [CX + 52, BT + 4], [CX + 66, BT + 44], [CX, BT + 84], [CX - 66, BT + 44]]); ctx.closePath(); ink(ctx, '#fff7e2', 5); E2(ctx, CX, BT + 74, 11, 9, '#d8301f'); }
  if (k === 'lord') { ctx.save(); bodyPath(ctx); ctx.clip(); ctx.fillStyle = '#23222a'; if (b) ctx.fillRect(0, BT - 10, 512, 230); else for (const s of [-1, 1]) { P(ctx, [[CX + s * 130, BT - 20], [CX + s * 44, BT - 10], [CX + s * 26, BT + 90, CX + s * 40, BT + 220], [CX + s * 130, BT + 226]]); ctx.closePath(); ctx.fill(); } ctx.restore(); if (!b) for (const s of [-1, 1]) { P(ctx, [[CX + s * 44, BT + 4], [CX + s * 26, BT + 90, CX + s * 40, BT + 216]]); stroke(ctx, 5, '#55525f'); } if (!b) { P(ctx, [[CX + 44, BT + 130], [CX + 70, BT + 158, CX + 96, BT + 134]]); stroke(ctx, 4, '#e0b84a'); } }
  // ---- heads
  if (k === 'you' || k === 'twin') {      // a mop of curls, tilting with the head
    ctx.save(); if (marks.headTilt) { ctx.translate(CX, BT); ctx.rotate(marks.headTilt); ctx.translate(-CX, -BT); }
    const Cc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.0 + i / 12); Cc.push([Math.cos(a) * 0.96, Math.sin(a) * 0.98 - 0.02, 0.23 + 0.04 * Math.sin(i * 2.3)]); } for (let i = 0; i < 8; i++) { const a = Math.PI * (1.08 + (i / 7) * 0.84); Cc.push([Math.cos(a) * 0.72, Math.sin(a) * 0.86, 0.23]); } for (let i = 0; i < 5; i++) Cc.push([-0.56 + i * 0.28, -0.62 - 0.08 * Math.sin(i * 2), 0.17]);
    if (b) for (let i = 0; i < 26; i++) Cc.push([0.86 * Math.cos(i * 2.4) * Math.sqrt(i / 26), 0.62 * Math.sin(i * 2.4) * Math.sqrt(i / 26) - 0.12, 0.24]);
    for (const [x, y, r] of Cc) E2(ctx, CX + x * R, CY + y * R, r * R + 6, r * R + 6, INK); for (const [x, y, r] of Cc) E2(ctx, CX + x * R, CY + y * R, r * R, r * R, hc);
    for (const [x, y, r] of Cc.filter((_, i) => i % 2 === 0)) { ctx.beginPath(); ctx.arc(CX + x * R, CY + y * R, r * R * 0.6, 3.5, 5.4); stroke(ctx, 4, 'rgba(255,226,196,0.28)'); }
    ctx.restore();
  }
  if (k === 'papa') {                    // bald on top, hair round the sides
    for (const s of [-1, 1]) { P(ctx, [[CX + s * R * 0.99, CY + R * 0.26], [CX + s * R * 1.2, CY - R * 0.1, CX + s * R * 0.9, CY - R * 0.6], [CX + s * R * 0.78, CY - R * 0.3, CX + s * R * 0.82, CY + R * 0.02], [CX + s * R * 0.88, CY + R * 0.2, CX + s * R * 0.99, CY + R * 0.26]]); ctx.closePath(); ink(ctx, hc, 5); }
    if (b) { P(ctx, [[CX - R * 0.96, CY - R * 0.12], [CX, CY + R * 0.08, CX + R * 0.96, CY - R * 0.12], [CX + R * 0.86, CY + R * 0.62, CX, CY + R * 0.66], [CX - R * 0.86, CY + R * 0.62, CX - R * 0.96, CY - R * 0.12]]); ctx.closePath(); ink(ctx, hc, 5); }
    ctx.beginPath(); ctx.arc(CX - R * 0.3, CY - R * 0.6, R * 0.24, Math.PI * 1.08, Math.PI * 1.62); stroke(ctx, 9, 'rgba(255,240,220,0.65)');
  }
  if (k === 'mummy' || k === 'mummy2') {
    E2(ctx, CX + R * 0.1, CY - R * 1.05, R * 0.36 + 6, R * 0.32 + 6, INK); E2(ctx, CX + R * 0.1, CY - R * 1.05, R * 0.36, R * 0.32, hc); for (let i = 0; i < 6; i++) { const a = i * 1.05; E2(ctx, CX + R * 0.38 + Math.cos(a) * 13, CY - R * 1.05 + Math.sin(a) * 13, 11, 11, '#fff4dc'); } E2(ctx, CX + R * 0.38, CY - R * 1.05, 8, 8, '#f2b632');
    if (b) { headPath(ctx, () => -2); ctx.fillStyle = hc; ctx.fill(); P(ctx, [[CX - R * 0.3, CY + R * 0.5], [CX, CY - R * 0.2, CX + R * 0.2, CY - R * 0.8]]); stroke(ctx, 5, 'rgba(255,230,210,0.18)'); }
    else {
      P(ctx, [[CX - R * 1.02, CY + R * 0.3], [CX - R * 1.12, CY - R * 1.24, CX + R * 0.0, CY - R * 1.1], [CX + R * 1.12, CY - R * 1.24, CX + R * 1.02, CY + R * 0.3], [CX + R * 0.86, CY - R * 0.36, CX, CY - R * 0.8], [CX - R * 0.86, CY - R * 0.36, CX - R * 1.02, CY + R * 0.3]]); ctx.closePath(); ink(ctx, hc, 6);
      P(ctx, [[CX, CY - R * 0.82], [CX, CY - R * 1.0]]); stroke(ctx, 8, '#c8201c'); E2(ctx, fx, CY - R * 0.3, R * 0.065, R * 0.065, '#c8141c'); for (const s of [-1, 1]) { E2(ctx, CX + s * R * 0.98, CY + R * 0.42, 10, 13, '#e8c24a'); }
    }
    const a = EXTRA.arms[pose] || EXTRA.arms.stand, r = a.R || a.L.map(mirror); for (const [, E, H] of [a.L, r]) for (let i = 0; i < 4; i++) { const u = 0.16 + i * 0.055, x = H[0] + (E[0] - H[0]) * u, y = H[1] + (E[1] - H[1]) * u; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(E[1] - H[1], E[0] - H[0])); ctx.beginPath(); ctx.ellipse(0, 0, 4, 15, 0, 0, TAU); stroke(ctx, 5, i % 2 ? '#e8c24a' : '#c01830'); ctx.restore(); }
  }
  if (k === 'sis') {
    if (b) { headPath(ctx, () => -2); ctx.fillStyle = hc; ctx.fill(); P(ctx, [[CX, CY - R], [CX, CY + R * 0.9]]); stroke(ctx, 7, cfg.skin); for (const s of [-1, 1]) plait(ctx, s, cfg); }
    else { P(ctx, [[CX - R * 1.02, CY + R * 0.26], [CX - R * 1.14, CY - R * 1.2, CX, CY - R * 1.08], [CX + R * 1.14, CY - R * 1.2, CX + R * 1.02, CY + R * 0.26], [CX + R * 0.9, CY - R * 0.3, CX + R * 0.62, CY - R * 0.56], [CX + R * 0.2, CY - R * 0.5, CX, CY - R * 0.78], [CX - R * 0.2, CY - R * 0.5, CX - R * 0.62, CY - R * 0.56], [CX - R * 0.9, CY - R * 0.3, CX - R * 1.02, CY + R * 0.26]]); ctx.closePath(); ink(ctx, hc, 6); P(ctx, [[CX, CY - R * 0.8], [CX, CY - R * 1.04]]); stroke(ctx, 6, cfg.skin); }
  }
  if (k === 'lord') {                    // a soft black cap, white hair under it
    if (b) { P(ctx, [[CX - R * 0.98, CY - R * 0.2], [CX, CY + R * 0.7, CX + R * 0.98, CY - R * 0.2]]); ctx.closePath(); ink(ctx, hc, 5); } else for (const s of [-1, 1]) { P(ctx, [[CX + s * R * 0.99, CY + R * 0.14], [CX + s * R * 1.1, CY - R * 0.2, CX + s * R * 0.94, CY - R * 0.42], [CX + s * R * 0.84, CY - R * 0.1, CX + s * R * 0.99, CY + R * 0.14]]); ctx.closePath(); ink(ctx, hc, 5); }
    P(ctx, [[CX - R * 1.0, CY - R * 0.36], [CX - R * 0.92, CY - R * 1.12, CX - R * 0.5, CY - R * 1.24], [CX + R * 0.3, CY - R * 1.34, CX + R * 0.84, CY - R * 1.12], [CX + R * 0.98, CY - R * 0.8, CX + R * 1.0, CY - R * 0.36], [CX, CY - R * 0.62, CX - R * 1.0, CY - R * 0.36]]); ctx.closePath(); ink(ctx, '#201f27', 7); P(ctx, [[CX - R * 0.92, CY - R * 0.62], [CX, CY - R * 0.86, CX + R * 0.94, CY - R * 0.62]]); stroke(ctx, 5, '#4a4756');
  }
  if (k === 'n') { if (b) { headPath(ctx, () => -2); ctx.fillStyle = hc; ctx.fill(); E2(ctx, CX, CY + R * 0.86, R * 0.42, R * 0.16, cfg.skin); headPath(ctx); stroke(ctx, 8); } }
  // ---- drawn hands for the new gestures
  const a = EXTRA.arms[pose]; if (!a?.hf || b) return; const rr = (a.R || a.L.map(mirror))[2], ln = (x, y, an, l, w = 9) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); stroke(ctx, w); };
  if (a.hf === 'seven') { const [x, y] = a.L[2]; E2(ctx, x, y, 17, 17, INK); for (let i = 0; i < 4; i++) ln(x, y, -Math.PI / 2 + (i - 1.5) * 0.36, 56, 10); ln(x, y, -0.35, 44, 10); E2(ctx, rr[0], rr[1], 17, 17, INK); for (const d of [-0.2, 0.2]) ln(rr[0], rr[1], -Math.PI / 2 + d, 58, 10); }
  if (a.hf === 'cup') { E2(ctx, rr[0], rr[1], 18, 18, INK); for (let i = 0; i < 4; i++) ln(rr[0], rr[1], -Math.PI / 2 - 0.5 + i * 0.26, 50, 10); }
  if (a.hf === 'point') { E2(ctx, rr[0], rr[1], 17, 17, INK); ln(rr[0], rr[1], -Math.PI / 2 + 0.25, 56, 11); }
});
