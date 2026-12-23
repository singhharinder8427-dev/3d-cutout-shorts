// Horror style (23 Dec 2026). OPT-IN: a scene imports this file ('/kit/horror.js'); nothing here changes an ordinary Short.
// Ghost faces and hair, dead-still and broken poses, victim acting, under-lighting, a flickering lamp, jerky movement, dark edges.
// Creepy, never gory. Guide: guide/horror.md, "Acting and look".
import * as THREE from 'three';
import { CARD_W, EXPRESSIONS, EXTRA, GEO } from './card.js';

const { R, CX, CY, BODY_TOP, BODY_BOT, FOOT_Y, INK, stroke, headPath, bodyPath, mirror } = GEO;
const TAU = Math.PI * 2, rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const ell = (ctx, x, y, rx, ry, fill, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };

// ---------------------------------------------------------------- faces
Object.assign(EXPRESSIONS, {
  // the ghost
  ghost: { eyes: 'hollow', brow: [0, 0], mouth: 'flat', noBrow: true, noNose: true, glow: true },
  ghostGrin: { eyes: 'hollow', brow: [0, 0], mouth: 'rictus', noBrow: true, noNose: true, glow: true },
  ghostMaw: { eyes: 'void', brow: [0, 0], mouth: 'maw', noBrow: true, noNose: true },
  ghostStare: { eyes: 'dead', brow: [0, 0], mouth: 'stitched', noBrow: true, noNose: true },
  // the person it is happening to
  terror: { eyes: 'pin', brow: [-0.6, 20], mouth: 'quiver' },
  frozen: { eyes: 'pin', brow: [-0.45, 16], mouth: 'o' },
  sideEye: { eyes: 'side', brow: [-0.55, 14], mouth: 'quiver' },       // looks without turning the head
  terrorScream: { eyes: 'pin', brow: [-0.5, 24], mouth: 'scream' },
});
const socket = (ctx, x, y, rx, ry, seed) => {        // a ragged black hole sunk in bruised, veined skin
  const g = ctx.createRadialGradient(x, y, rx * 0.6, x, y, rx * 2.4); g.addColorStop(0, 'rgba(30,6,34,0.95)'); g.addColorStop(0.45, 'rgba(52,18,52,0.6)'); g.addColorStop(1, 'rgba(52,18,52,0)'); ctx.fillStyle = g; ctx.fillRect(x - rx * 2.5, y - ry * 2.5, rx * 5, ry * 5);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rnd(seed + i); vein(ctx, x + Math.cos(a) * rx * 0.9, y + Math.sin(a) * ry * 0.9, a, rx * (0.8 + 0.9 * rnd(seed + i + 3)), 3.4, seed + i * 7); }
  ctx.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, k = 0.8 + 0.42 * rnd(seed + (i % 22) * 3); const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = '#020104'; ctx.fill();
};
const vein = (ctx, x, y, a, len, w, seed) => {       // a thin branching dark vein
  let px = x, py = y, an = a; for (let k = 0; k < 4; k++) { an += (rnd(seed + k) - 0.5) * 1.3; const nx = px + Math.cos(an) * len / 4, ny = py + Math.sin(an) * len / 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); stroke(ctx, w * (1 - k * 0.22), 'rgba(40,14,46,0.7)');
    if (k === 1) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(an + 1) * len / 5, py + Math.sin(an + 1) * len / 5); stroke(ctx, w * 0.45, 'rgba(40,14,46,0.6)'); } px = nx; py = ny; }
};
const drip = (ctx, x, y, len, w) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 0.2, y + len * 0.3, x - w * 0.7, y + len * 0.7, x - w * 0.25, y + len); ctx.arc(x, y + len, w * 0.34, Math.PI, 0, true); ctx.bezierCurveTo(x + w * 0.1, y + len * 0.6, x + w * 0.3, y + len * 0.3, x + w, y); ctx.closePath(); ctx.fillStyle = '#05020a'; ctx.fill(); };
const pin = (ctx, emit, x, y, r) => {                  // the tiny light that looks straight at you
  if (emit) { const g = emit.createRadialGradient(x, y, 0, x, y, r * 2); g.addColorStop(0, 'rgba(255,246,214,0.8)'); g.addColorStop(1, 'rgba(255,246,214,0)'); emit.fillStyle = g; emit.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
  ell(ctx, x, y, r, r, '#fff8da');
};
Object.assign(EXTRA.eyes, {
  hollow(ctx, ex, ey, turn, emit) {                    // one socket far bigger than the other, both weeping black
    const L = [ex - R * 0.34, ey + R * 0.02], Rr = [ex + R * 0.33, ey - R * 0.05];
    socket(ctx, ...L, R * 0.25, R * 0.31, 3); socket(ctx, ...Rr, R * 0.17, R * 0.2, 41);
    drip(ctx, L[0] - R * 0.04, L[1] + R * 0.2, R * 0.78, R * 0.065); drip(ctx, L[0] + R * 0.1, L[1] + R * 0.22, R * 0.34, R * 0.04); drip(ctx, Rr[0] + R * 0.03, Rr[1] + R * 0.14, R * 0.55, R * 0.045);
    pin(ctx, emit, L[0] + R * 0.04 + turn * R * 0.02, L[1] - R * 0.01, R * 0.028); pin(ctx, emit, Rr[0] - R * 0.02, Rr[1] + R * 0.02, R * 0.022);
  },
  void(ctx, ex, ey) { socket(ctx, ex - R * 0.33, ey, R * 0.27, R * 0.37, 11); socket(ctx, ex + R * 0.34, ey + R * 0.1, R * 0.19, R * 0.25, 13); drip(ctx, ex - R * 0.36, ey + R * 0.26, R * 0.7, R * 0.07); drip(ctx, ex + R * 0.37, ey + R * 0.28, R * 0.42, R * 0.05); },
  dead(ctx, ex, ey, turn, emit) {
    for (const s of [-1, 1]) {
      const x = ex + s * R * 0.33, y = ey + (s > 0 ? -R * 0.05 : 0), rr = R * (s < 0 ? 0.25 : 0.18);
      const g = ctx.createRadialGradient(x, y, rr * 0.8, x, y, rr * 2.1); g.addColorStop(0, 'rgba(34,8,30,0.95)'); g.addColorStop(1, 'rgba(34,8,30,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr * 2.2, y - rr * 2.2, rr * 4.4, rr * 4.4);
      ell(ctx, x, y, rr, rr * 1.08, '#e8ead8'); ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 1.08, 0, 0, TAU); stroke(ctx, 7);
      for (let i = 0; i < 11; i++) { const a = rnd(i + 5 * s) * TAU; let px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; ctx.beginPath(); ctx.moveTo(px, py); for (let k = 1; k <= 3; k++) { const q = 1 - k * 0.22, b = a + (rnd(i * 5 + k) - 0.5) * 0.7; ctx.lineTo(x + Math.cos(b) * rr * q, y + Math.sin(b) * rr * q); } stroke(ctx, 2.4, 'rgba(120,20,36,0.8)'); }
      ell(ctx, x, y, rr * 0.1, rr * 0.1, INK);
    }
  },
  pin(ctx, ex, ey, turn) { for (const s of [-1, 1]) { const x = ex + s * R * 0.31; ell(ctx, x, ey, R * 0.2, R * 0.24, '#fff'); ctx.beginPath(); ctx.ellipse(x, ey, R * 0.2, R * 0.24, 0, 0, TAU); stroke(ctx, 7); ell(ctx, x + turn * R * 0.05 - s * R * 0.015, ey + R * 0.02, R * 0.045, R * 0.045, INK); } },
  side(ctx, ex, ey, turn) { const d = turn >= 0 ? 1 : -1; for (const s of [-1, 1]) { const x = ex + s * R * 0.31; ell(ctx, x, ey, R * 0.2, R * 0.2, '#fff'); ctx.beginPath(); ctx.ellipse(x, ey, R * 0.2, R * 0.2, 0, 0, TAU); stroke(ctx, 7); ell(ctx, x + d * R * 0.12, ey, R * 0.065, R * 0.065, INK); } },
});
const tooth = (ctx, x, y, w, len, lean) => { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.1 + lean, y + len * 0.55, x + lean * 1.6, y + len); ctx.quadraticCurveTo(x + w * 0.3 + lean * 0.5, y + len * 0.45, x + w / 2, y); ctx.closePath(); ctx.fillStyle = '#cfc7a2'; ctx.fill(); stroke(ctx, 2, 'rgba(40,24,10,0.8)'); };
Object.assign(EXTRA.mouths, {
  flat(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.3, my + 14); ctx.bezierCurveTo(mx - R * 0.1, my - 8, mx + R * 0.1, my + 6, mx + R * 0.3, my + 10); stroke(ctx, 10, '#12040c'); ctx.beginPath(); for (let i = 0; i < 9; i++) { const x = mx - R * 0.26 + i * R * 0.065; ctx.moveTo(x, my - 6 + 8 * rnd(i)); ctx.lineTo(x + 3, my + 14 + 8 * rnd(i + 2)); } stroke(ctx, 2.5, 'rgba(30,8,24,0.75)'); },
  rictus(ctx, mx, my) {          // the grin splits the cheeks up to the eyes; long uneven teeth in black gums
    const w = R * 0.86, top = (u) => my - R * 0.36 + R * 0.5 * (1 - u * u), bot = (u) => my - R * 0.36 + R * 1.0 * (1 - Math.abs(u) ** 1.7);
    const P = () => { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; i ? ctx.lineTo(mx + u * w, top(u)) : ctx.moveTo(mx + u * w, top(u)); } for (let i = 20; i >= 0; i--) { const u = i / 10 - 1; ctx.lineTo(mx + u * w, bot(u)); } ctx.closePath(); };
    for (const s of [-1, 1]) { const x = mx + s * w, y = top(1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 22, y - 24); ctx.lineTo(x + s * 18, y - 44); ctx.moveTo(x + s * 10, y - 10); ctx.lineTo(x + s * 34, y - 8); stroke(ctx, 6, '#1a0610'); }
    drip(ctx, mx - R * 0.16, bot(-0.2) - 6, R * 0.4, R * 0.055); drip(ctx, mx + R * 0.22, bot(0.26) - 6, R * 0.22, R * 0.04);
    P(); ctx.fillStyle = '#0a0106'; ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 7.5 - 1 + (rnd(i + 90) - 0.5) * 0.06, x = mx + u * w; tooth(ctx, x, top(u) - 4, w * (0.06 + 0.06 * rnd(i)), R * (0.1 + 0.2 * rnd(i + 7)) * (1 - 0.4 * u * u), (rnd(i + 3) - 0.5) * 12); if (i % 7 !== 4) tooth(ctx, x + w * 0.05, bot(u) + 4, w * (0.05 + 0.06 * rnd(i + 30)), -R * (0.08 + 0.18 * rnd(i + 37)) * (1 - 0.4 * u * u), (rnd(i + 33) - 0.5) * 12); }
    ctx.restore(); P(); stroke(ctx, 8, '#1a0610');
  },
  maw(ctx, mx, my) {             // the jaw has come off its hinge and hangs to the chest
    const P = () => { ctx.beginPath(); ctx.moveTo(mx - R * 0.24, my - R * 0.14); ctx.quadraticCurveTo(mx, my - R * 0.3, mx + R * 0.22, my - R * 0.12); ctx.bezierCurveTo(mx + R * 0.5, my + R * 0.4, mx + R * 0.2, my + R * 1.3, mx + R * 0.05, my + R * 1.36); ctx.bezierCurveTo(mx - R * 0.3, my + R * 1.3, mx - R * 0.46, my + R * 0.4, mx - R * 0.24, my - R * 0.14); ctx.closePath(); };
    P(); ctx.fillStyle = '#000'; ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; tooth(ctx, mx + u * R * 0.5, my - R * 0.24 + Math.abs(u) * R * 0.14, R * 0.07, R * (0.12 + 0.12 * rnd(i)), u * 20); tooth(ctx, mx + u * R * 0.42, my + R * (1.33 - Math.abs(u) * 0.3), R * 0.06, -R * (0.1 + 0.14 * rnd(i + 9)), u * 16); }
    ctx.restore(); P(); stroke(ctx, 10, '#240a18'); drip(ctx, mx + R * 0.02, my + R * 1.32, R * 0.3, R * 0.05);
  },
  stitched(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.56, my - R * 0.2); ctx.bezierCurveTo(mx - R * 0.2, my + R * 0.18, mx + R * 0.2, my + R * 0.16, mx + R * 0.58, my - R * 0.26); stroke(ctx, 9, '#1a0610'); ctx.beginPath(); for (let i = 0; i < 11; i++) { const u = i / 5 - 1, x = mx + u * R * 0.5, y = my + R * 0.1 * (1 - u * u) - R * 0.18 * u * u; ctx.moveTo(x - 9, y - 24 - 8 * rnd(i)); ctx.lineTo(x + 7, y + 22 + 8 * rnd(i + 3)); } stroke(ctx, 5, '#120308'); },
  quiver(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.2, my); for (let i = 1; i <= 8; i++) ctx.lineTo(mx - R * 0.2 + i * R * 0.05, my + (i % 2 ? -8 : 8)); ctx.lineTo(mx + R * 0.2, my); stroke(ctx, 7); },
});

// ---------------------------------------------------------------- dead skin, and a face that is not round
/** A starved head: narrow at the temples, hollow cheeks, a long pointed chin. */
export const gaunt = (a) => { const c = Math.cos(a), s = Math.sin(a), low = Math.max(0, s), dent = (m) => Math.exp(-(((a - m) / 0.26) ** 2)); return 1 - 0.2 * c * c + 0.34 * low ** 7 - 0.11 * (dent(Math.PI / 2 - 0.72) + dent(Math.PI / 2 + 0.72)); };
EXTRA.skin.push((ctx, cfg) => {
  if (!cfg.ghost?.rot) return;
  ctx.save(); headPath(ctx); ctx.clip();
  const g = ctx.createRadialGradient(CX, CY - R * 0.1, R * 0.25, CX, CY, R * 1.25); g.addColorStop(0, 'rgba(20,30,24,0)'); g.addColorStop(0.62, 'rgba(20,26,30,0.28)'); g.addColorStop(1, 'rgba(12,8,22,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, BODY_BOT);
  for (const s of [-1, 1]) { const x = CX + s * R * 0.5, y = CY + R * 0.5, h = ctx.createRadialGradient(x, y, 4, x, y, R * 0.34); h.addColorStop(0, 'rgba(24,12,30,0.65)'); h.addColorStop(1, 'rgba(24,12,30,0)'); ctx.fillStyle = h; ctx.fillRect(x - R * 0.4, y - R * 0.4, R * 0.8, R * 0.8); }      // sunken cheeks
  for (let i = 0; i < 16; i++) ell(ctx, CX + (rnd(i + 200) - 0.5) * R * 1.6, CY + (rnd(i + 230) - 0.45) * R * 1.9, 5 + 22 * rnd(i + 260), 4 + 14 * rnd(i + 290), i % 3 ? 'rgba(70,80,52,0.2)' : 'rgba(70,30,70,0.18)', rnd(i) * 3);
  for (const [x, y, a, l] of [[-0.7, -0.55, 0.5, 0.6], [0.72, -0.45, 2.4, 0.55], [-0.62, 0.55, -0.4, 0.45], [0.55, 0.8, 3.7, 0.5], [0.1, -0.9, 1.7, 0.42]]) vein(ctx, CX + R * x, CY + R * y, a, R * l, 5, Math.round(x * 100 + y * 10) + 400);
  ctx.beginPath(); ctx.moveTo(CX + R * 0.34, CY - R * 0.98); for (const [x, y] of [[0.24, -0.72], [0.36, -0.56], [0.22, -0.4], [0.3, -0.26]]) ctx.lineTo(CX + R * x, CY + R * y); ctx.moveTo(CX + R * 0.24, CY - R * 0.72); ctx.lineTo(CX + R * 0.08, CY - R * 0.6); stroke(ctx, 4, '#140a18');   // a crack, like an old doll
  ctx.restore();
});

// ---------------------------------------------------------------- poses
const BT = BODY_TOP;
Object.assign(EXTRA.arms, {
  deadHang: { L: [[CX - 72, BT + 66], [CX - 124, BT + 214], [CX - 112, BT + 372]] },                 // arms too long, hanging
  ghostReach: { L: [[CX - 70, BT + 64], [CX - 226, BT + 168], [CX - 176, BT - 26]] },                 // both claws coming up at you
  broken: { L: [[CX - 72, BT + 62], [CX - 244, BT - 10], [CX - 184, BT + 250]], R: [[CX + 72, BT + 70], [CX + 112, BT + 330], [CX + 232, BT + 214]] },
  hush: { L: [[CX - 72, BT + 70], [CX - 186, BT + 136], [CX - 46, CY + R * 0.7]], over: true },       // both hands over the mouth
  cower: { L: [[CX - 72, BT + 70], [CX - 150, BT + 190], [CX + 34, BT + 96]], legs: 'knees' },
});
EXTRA.legs.turned = (s) => [[CX + s * 40, BODY_BOT - 14], [CX + s * 58, (BODY_BOT + FOOT_Y) / 2], [CX + s * 50, FOOT_Y - 22], -s];

// ---------------------------------------------------------------- hair, dress, claws, feet: a look with `ghost: { hair, claws, feetBack, stains }`
// a point on the tilted head; hair tips still hang straight down
const bent = (marks, x, y) => { const a = marks.headTilt || 0, dx = x - CX, dy = y - BODY_TOP; return [CX + dx * Math.cos(a) - dy * Math.sin(a), BODY_TOP + dx * Math.sin(a) + dy * Math.cos(a)]; };
const inCard = (x) => Math.min(504, Math.max(8, x));
const hang = (ctx, marks, x0, y0, x1, y1, w, seed) => { const [rx, ry] = bent(marks, x0, y0); lock(ctx, rx, ry, inCard(rx + (x1 - x0)), y1, w, seed); };
const tiltHead = (ctx, marks) => { if (marks.headTilt) { ctx.translate(CX, BODY_TOP); ctx.rotate(marks.headTilt); ctx.translate(-CX, -BODY_TOP); } };
const HAIR = '#07050b', SHINE = 'rgba(150,170,220,0.22)';
const lock = (ctx, x0, y0, x1, y1, w, seed) => {          // one wet strand, thick at the root, thin and crooked at the tip
  const mx = (x0 + x1) / 2 + (rnd(seed) - 0.5) * 80, my = (y0 + y1) / 2;
  ctx.beginPath(); ctx.moveTo(x0 - w / 2, y0); ctx.quadraticCurveTo(mx - w / 2, my, x1, y1); ctx.quadraticCurveTo(mx + w / 2, my, x0 + w / 2, y0); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
};
const stray = (ctx, x0, y0, x1, y1, seed, w = 2.6) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + (rnd(seed) - 0.5) * 90, y0 + (y1 - y0) * 0.3, x1 + (rnd(seed + 1) - 0.5) * 90, y0 + (y1 - y0) * 0.7, x1, y1); stroke(ctx, w, HAIR); };
const headAt = (a, k = 1) => [CX + Math.cos(a) * R * gaunt(a) * k, CY + Math.sin(a) * R * gaunt(a) * k];
EXTRA.under.push((ctx, cfg, marks) => {          // the mass of hair behind the head and shoulders, matted and torn
  if (!cfg.ghost?.hair) return;
  if (marks.hang) { for (let i = 0; i < 70; i++) { const x = CX + (rnd(i) - 0.5) * R * 2.1; stray(ctx, CX + (x - CX) * 0.6, CY - R * 0.6, x + (rnd(i + 5) - 0.5) * 60, 6 + rnd(i + 9) * 150, i, 3 + 9 * rnd(i + 4)); } return; }
  const bot = BODY_BOT + 60, L = bent(marks, CX - R * 1.02, CY), Rt = bent(marks, CX + R * 1.02, CY);
  ctx.beginPath(); ctx.moveTo(inCard(L[0]), L[1]); ctx.bezierCurveTo(...bent(marks, CX - R * 1.12, CY - R * 1.45), ...bent(marks, CX + R * 1.12, CY - R * 1.45), inCard(Rt[0]), Rt[1]);
  for (let i = 1; i <= 5; i++) ctx.lineTo(inCard(Rt[0] + (rnd(i + 70) - 0.3) * 40), Rt[1] + ((bot - 90 - Rt[1]) * i) / 5);
  for (let i = 0; i <= 18; i++) ctx.lineTo(inCard(Rt[0]) - (i / 18) * (inCard(Rt[0]) - inCard(L[0])), bot + (i % 2 ? 70 : -80) * (0.3 + rnd(i)));
  for (let i = 4; i >= 1; i--) ctx.lineTo(inCard(L[0] - (rnd(i + 80) - 0.3) * 40), L[1] + ((bot - 90 - L[1]) * i) / 5);
  ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, [x, y] = bent(marks, CX + s * R * (0.5 + 0.6 * rnd(i)), CY - R * (1.05 - 1.3 * rnd(i + 3))); stray(ctx, x, y, inCard(x + s * (20 + 80 * rnd(i + 6))), y + 60 + 260 * rnd(i + 8), i + 300); }
});
// marks.veil: 0 face clear (a few strands across it), 1 one eye shows through, 2 the face is covered
function frontHair(ctx, marks) {
  const veil = marks.veil ?? 0, tip = BODY_BOT - 10;
  if (marks.hang) {                                  // she is upside down: every strand falls past the top of her head
    ctx.beginPath(); ctx.moveTo(...headAt(Math.PI * 1.08, 1.04)); for (let i = 1; i <= 16; i++) ctx.lineTo(...headAt(Math.PI * (1.08 + (i / 16) * 0.84), 1.04)); for (let i = 8; i >= 0; i--) ctx.lineTo(CX - R * 0.6 + (i / 8) * R * 1.2, CY - R * (0.62 + (i % 2 ? 0.14 : 0))); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.02 + (i / 25) * 0.96), [x, y] = headAt(a, 0.96); lock(ctx, x, y + 6, inCard(x + (x - CX) * 0.3 + (rnd(i) - 0.5) * 70), 8 + 120 * rnd(i + 2), 14 + 16 * rnd(i + 4), i + 500); }
    return;
  }
  ctx.save(); tiltHead(ctx, marks);                    // the top of the hair: a torn edge low on the forehead, a crooked parting
  ctx.beginPath(); ctx.moveTo(CX - R * 0.98, CY + R * 0.02); ctx.bezierCurveTo(CX - R * 1.1, CY - R * 1.42, CX + R * 1.1, CY - R * 1.42, CX + R * 0.98, CY + R * 0.02);
  for (const [x, y] of [[0.7, -0.4], [0.62, -0.6], [0.44, -0.46], [0.36, -0.82], [0.14, -0.7], [0.06, -1.02], [-0.08, -0.74], [-0.3, -0.84], [-0.42, -0.5], [-0.6, -0.66], [-0.72, -0.36]]) ctx.lineTo(CX + R * x, CY + R * y);
  ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
  for (let i = 0; i < 30; i++) { const a = Math.PI * (1.0 + i / 29), [x, y] = headAt(a, 1.02); stray(ctx, x, y, inCard(x + (x - CX) * (0.12 + 0.35 * rnd(i + 11))), y - 4 - 44 * rnd(i + 14) + 90 * rnd(i + 17), i + 600, 2.2); }
  ctx.restore();
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) hang(ctx, marks, CX + s * R * (0.74 + 0.09 * i), CY - R * (0.78 - 0.14 * i), CX + s * R * (0.9 + 0.11 * i) + (rnd(i + s * 3) - 0.5) * 60, tip - 150 * rnd(i * 3 + s), R * (0.05 + 0.11 * rnd(i + s * 9)), i * 7 + s);
  for (const [x, w] of [[-0.08, 5], [0.55, 4]]) hang(ctx, marks, CX + R * x * 0.5, CY - R * 0.86, CX + R * x, CY + R * (0.7 + rnd(w)), w, w * 11);     // wet strands stuck across the face
  if (veil >= 1) for (let i = 0; i < 17; i++) {
    const u = i / 16, x = CX - R * 0.78 + u * R * 1.56, gap = veil === 1 && x > CX + R * 0.08 && x < CX + R * 0.56;
    if (!gap) hang(ctx, marks, CX + (x - CX) * 0.4, CY - R * 0.9, x + (rnd(i + 9) - 0.5) * 44, CY + R * (0.6 + 0.95 * rnd(i + 30)), R * (veil >= 2 ? 0.2 : 0.12) * (0.6 + 0.8 * rnd(i + 44)), i + 60);
  }
  ctx.save(); tiltHead(ctx, marks); ctx.beginPath(); ctx.moveTo(CX - R * 0.56, CY - R * 0.98); ctx.quadraticCurveTo(CX - R * 0.1, CY - R * 1.12, CX + R * 0.46, CY - R * 1.0); stroke(ctx, 4, SHINE); ctx.restore();
}
EXTRA.over.push((ctx, cfg, marks, pose, emit) => {
  const G = cfg.ghost; if (!G) return;
  if (G.stains) {                                   // old, dirty cloth
    ctx.save(); bodyPath(ctx); ctx.clip(); for (let i = 0; i < 14; i++) ell(ctx, CX + (rnd(i) - 0.5) * 230, BODY_TOP + 30 + rnd(i + 20) * 250, 8 + 26 * rnd(i + 40), 6 + 18 * rnd(i + 60), 'rgba(70,56,40,0.28)', rnd(i + 80) * 3); ctx.restore();
  }
  if (G.feetBack) {                                 // bare feet the wrong way round: her face looks one way, her toes point the other
    const d = (marks.turn ?? cfg.turn ?? 0.4) >= 0 ? -1 : 1, skin = cfg.skin || '#b9bfc4';
    for (const s of [-1, 1]) {
      const [, , f] = EXTRA.legs.turned(s), x = f[0], y = f[1] + 8;
      ctx.beginPath(); ctx.moveTo(x - d * 24, y - 16); ctx.quadraticCurveTo(x - d * 42, y + 16, x - d * 14, y + 20); ctx.lineTo(x + d * 46, y + 20); ctx.quadraticCurveTo(x + d * 62, y + 10, x + d * 46, y - 1); ctx.quadraticCurveTo(x + d * 8, y - 8, x + d * 6, y - 20); ctx.closePath(); ctx.fillStyle = skin; ctx.fill(); stroke(ctx, 6);
      for (let i = 0; i < 4; i++) { const tx = x + d * (58 - i * 12), ty = y + 13 - i * 1.5; ell(ctx, tx, ty, 8, 9, skin); ctx.beginPath(); ctx.arc(tx, ty, 8.5, 0, TAU); stroke(ctx, 3.5); }
    }
  }
  if (G.hair) {
    frontHair(ctx, marks);
    if (emit) { emit.save(); emit.globalCompositeOperation = 'destination-out'; frontHair(emit, marks); emit.restore(); }        // no glow through hair
  }
  if (G.claws) {                                    // pale arms over the hair, with long thin fingers and dirty nails
    const a = EXTRA.arms[pose] || EXTRA.arms.stand, r = a.R || a.L.map(mirror), skin = cfg.skin || '#b9bfc4';
    for (const [arm, side] of [[a.L, -1], [r, 1]]) {
      const [S, E, H] = arm, base = Math.atan2(H[1] - E[1], H[0] - E[0]), C = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2];
      for (const [w, col] of [[23, INK], [13, skin]]) { ctx.beginPath(); ctx.moveTo(...S); ctx.quadraticCurveTo(...C, ...H); stroke(ctx, w, col); }
      ell(ctx, H[0], H[1], 19, 19, skin); ctx.beginPath(); ctx.arc(H[0], H[1], 19, 0, TAU); stroke(ctx, 6);
      for (let i = 0; i < 4; i++) {                 // three-jointed fingers, too long, with black nails
        const an = base + (i - 1.5) * 0.36, len = 98 + 34 * (i === 1 || i === 2), bend = -0.34 * side;
        const k1 = [H[0] + Math.cos(an - bend) * len * 0.42, H[1] + Math.sin(an - bend) * len * 0.42], k2 = [k1[0] + Math.cos(an + bend * 0.5) * len * 0.34, k1[1] + Math.sin(an + bend * 0.5) * len * 0.34], t = [k2[0] + Math.cos(an + bend * 1.5) * len * 0.26, k2[1] + Math.sin(an + bend * 1.5) * len * 0.26];
        for (const [w, col] of [[15, INK], [7, skin]]) { ctx.beginPath(); ctx.moveTo(H[0] + Math.cos(an) * 10, H[1] + Math.sin(an) * 10); ctx.lineTo(...k1); ctx.lineTo(...k2); ctx.lineTo(...t); stroke(ctx, w, col); }
        for (const k of [k1, k2]) { ell(ctx, k[0], k[1], 7.5, 7.5, skin); ctx.beginPath(); ctx.arc(k[0], k[1], 7.5, 0, TAU); stroke(ctx, 2.5); }
        ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[0] + Math.cos(an + bend * 2.4) * 30, t[1] + Math.sin(an + bend * 2.4) * 30); stroke(ctx, 6, '#0c0608');
      }
    }
  }
});

EXTRA.over.push((ctx, cfg, marks) => {          // marks.fear: the blood has left their face, and they shake
  if (!marks.fear) return;
  ctx.save(); headPath(ctx); ctx.clip(); ctx.beginPath(); for (let i = 0; i < 11; i++) { const x = CX - R * 0.72 + i * R * 0.144; ctx.moveTo(x, CY - R * 0.72); ctx.lineTo(x, CY - R * (0.5 - 0.08 * rnd(i))); } stroke(ctx, 6, 'rgba(70,80,190,0.75)'); ctx.restore();
  ctx.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = CX + s * (R * 1.12 + i * 9), y = CY + R * (0.1 + i * 0.34); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + s * 14, y, x, y + 22); } stroke(ctx, 5);
});

// ---------------------------------------------------------------- the frightened person, turned right up (user, 23 Dec 2026)
Object.assign(EXPRESSIONS, {
  dread: { eyes: 'bulge', brow: [-0.95, 10], mouth: 'dread', noNose: false },        // they have just understood
  horror: { eyes: 'bulge', brow: [-1.1, 8], mouth: 'clench' },                     // teeth clenched, shaking
  shriek: { eyes: 'burst', brow: [-0.95, 16], mouth: 'shriek' },                      // the scream
  sobbing: { eyes: 'wet', brow: [-1.2, 6], mouth: 'sobscream', flush: 0.3 },       // crying and screaming
  breathless: { eyes: 'blank', brow: [-0.75, 18], mouth: 'gasp' },                    // the blood has gone, not a sound comes out
  glance: { eyes: 'corner', brow: [-1.05, 8], mouth: 'clench' },                     // it is right beside them
});
const EYE_DROP = R * 0.08;                             // the big eyes sit a little low, so the raised brows show under the hair
const wrinkles = (ctx, ex, ey) => { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ex + s * R * 0.14, ey + R * 0.27); ctx.quadraticCurveTo(ex + s * R * 0.34, ey + R * 0.4, ex + s * R * 0.55, ey + R * 0.22); stroke(ctx, 5, 'rgba(90,40,90,0.65)'); } };     // dark bags
const eyeball = (ctx, x, y, rx, ry, px, py, pr, veins, seed) => {
  ell(ctx, x, y, rx, ry, '#fff');
  if (veins) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip(); for (let i = 0; i < 7; i++) { const a = rnd(seed + i) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); ctx.lineTo(x + Math.cos(a + 0.2) * rx * 0.72, y + Math.sin(a + 0.2) * ry * 0.72); ctx.lineTo(x + Math.cos(a - 0.05) * rx * 0.52, y + Math.sin(a - 0.05) * ry * 0.52); stroke(ctx, 2.2, 'rgba(210,50,60,0.7)'); } ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); stroke(ctx, 8);
  for (const [dx, dy] of [[-7, 2], [6, -3]]) ell(ctx, px + dx, py + dy, pr, pr, 'rgba(27,22,32,0.28)');       // the pupil shakes
  ell(ctx, px, py, pr, pr, INK); ell(ctx, px - pr * 0.3, py - pr * 0.35, pr * 0.3, pr * 0.3, '#fff');
};
Object.assign(EXTRA.eyes, {
  bulge(ctx, ex, ey, turn) { ey += EYE_DROP; wrinkles(ctx, ex, ey); for (const s of [-1, 1]) { const x = ex + s * R * 0.335; eyeball(ctx, x, ey, R * 0.25, R * 0.27, x + turn * R * 0.05, ey + R * 0.02, R * 0.05, true, 20 + s); } },
  burst(ctx, ex, ey, turn) { ey += EYE_DROP; wrinkles(ctx, ex, ey - R * 0.04); for (const s of [-1, 1]) { const x = ex + s * R * 0.35, k = s < 0 ? 1.08 : 0.96; eyeball(ctx, x, ey, R * 0.27 * k, R * 0.3 * k, x - s * R * 0.015, ey, R * 0.032, true, 40 + s); } },
  blank(ctx, ex, ey) { ey += EYE_DROP; wrinkles(ctx, ex, ey); for (const s of [-1, 1]) { const x = ex + s * R * 0.335; eyeball(ctx, x, ey, R * 0.23, R * 0.28, x, ey, R * 0.022, false, 0); } },
  corner(ctx, ex, ey, turn) { ey += EYE_DROP; wrinkles(ctx, ex, ey); const d = turn >= 0 ? 1 : -1; for (const s of [-1, 1]) { const x = ex + s * R * 0.335; eyeball(ctx, x, ey, R * 0.25, R * 0.27, x + d * R * 0.17, ey + R * 0.01, R * 0.05, true, 60 + s); } },
  wet(ctx, ex, ey, turn) {
    ey += EYE_DROP; wrinkles(ctx, ex, ey);
    for (const s of [-1, 1]) {
      const x = ex + s * R * 0.335; eyeball(ctx, x, ey, R * 0.23, R * 0.26, x + turn * R * 0.04, ey - R * 0.02, R * 0.075, true, 80 + s);
      ell(ctx, x - R * 0.06, ey - R * 0.08, R * 0.045, R * 0.045, '#fff'); ctx.beginPath(); ctx.ellipse(x, ey + R * 0.15, R * 0.19, R * 0.085, 0, 0, TAU); ctx.fillStyle = 'rgba(150,215,255,0.75)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - R * 0.12, ey + R * 0.2); ctx.bezierCurveTo(x + s * R * 0.04, ey + R * 0.55, x + s * R * 0.24, ey + R * 0.62, x + s * R * 0.2, ey + R * 0.95); ctx.lineTo(x + s * R * 0.32, ey + R * 0.9); ctx.bezierCurveTo(x + s * R * 0.34, ey + R * 0.6, x + s * R * 0.16, ey + R * 0.46, x + R * 0.12, ey + R * 0.2); ctx.closePath(); ctx.fillStyle = 'rgba(150,215,255,0.88)'; ctx.fill(); stroke(ctx, 3, 'rgba(40,110,170,0.8)');
    }
  },
});
const teeth = (ctx, mx, y, w, h, n) => { ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, y, w * 2, h); ctx.beginPath(); for (let i = 1; i < n; i++) { const x = mx - w + (2 * w * i) / n; ctx.moveTo(x, y); ctx.lineTo(x, y + h); } stroke(ctx, 3.5); };
const mouthShape = (ctx, P, draw) => { P(); ctx.fillStyle = '#2a0810'; ctx.fill(); ctx.save(); ctx.clip(); draw(); ctx.restore(); P(); stroke(ctx, 8); };
Object.assign(EXTRA.mouths, {
  dread(ctx, mx, my) { const w = R * 0.34, P = () => { ctx.beginPath(); ctx.moveTo(mx - w, my + R * 0.2); ctx.bezierCurveTo(mx - w * 0.6, my - R * 0.1, mx + w * 0.6, my - R * 0.1, mx + w, my + R * 0.2); ctx.quadraticCurveTo(mx + w * 0.5, my + R * 0.13, mx + w * 0.2, my + R * 0.22); ctx.quadraticCurveTo(mx - w * 0.3, my + R * 0.12, mx - w, my + R * 0.2); ctx.closePath(); }; mouthShape(ctx, P, () => teeth(ctx, mx, my - R * 0.08, w, R * 0.11, 7)); },
  clench(ctx, mx, my) {
    const w = R * 0.52, h = R * 0.24, P = () => { ctx.beginPath(); ctx.moveTo(mx - w, my + h * 0.7); ctx.quadraticCurveTo(mx - w * 0.8, my - h * 0.55, mx - w * 0.3, my - h * 0.3); ctx.quadraticCurveTo(mx, my - h * 0.6, mx + w * 0.3, my - h * 0.3); ctx.quadraticCurveTo(mx + w * 0.8, my - h * 0.55, mx + w, my + h * 0.7); ctx.quadraticCurveTo(mx + w * 0.5, my + h * 1.15, mx, my + h * 0.85); ctx.quadraticCurveTo(mx - w * 0.5, my + h * 1.15, mx - w, my + h * 0.7); ctx.closePath(); };
    mouthShape(ctx, P, () => { teeth(ctx, mx, my - h, w, h * 1.12, 9); teeth(ctx, mx, my + h * 0.3, w, h * 1.2, 8); ctx.beginPath(); ctx.moveTo(mx - w, my + h * 0.22); for (let i = 1; i <= 10; i++) ctx.lineTo(mx - w + (2 * w * i) / 10, my + h * (0.22 + (i % 2 ? 0.16 : -0.02))); stroke(ctx, 7); });
  },
  shriek(ctx, mx, my) {
    const w = R * 0.42, top = my - R * 0.17, bot = my + R * 0.5, P = () => { ctx.beginPath(); ctx.moveTo(mx - w * 0.6, top); ctx.quadraticCurveTo(mx, top - R * 0.08, mx + w * 0.6, top); ctx.bezierCurveTo(mx + w * 1.25, top + R * 0.16, mx + w * 1.05, bot, mx, bot + R * 0.02); ctx.bezierCurveTo(mx - w * 1.05, bot, mx - w * 1.25, top + R * 0.16, mx - w * 0.6, top); ctx.closePath(); };
    mouthShape(ctx, P, () => { teeth(ctx, mx, top - R * 0.1, w * 1.2, R * 0.18, 9); ell(ctx, mx, bot - R * 0.02, w * 0.66, R * 0.2, '#ff5f6d'); ctx.beginPath(); ctx.moveTo(mx, bot - R * 0.18); ctx.lineTo(mx, bot); stroke(ctx, 4, 'rgba(120,20,40,0.7)'); teeth(ctx, mx, bot - R * 0.09, w * 0.6, R * 0.09, 5); ell(ctx, mx, top + R * 0.14, R * 0.045, R * 0.075, '#ff5f6d'); });
  },
  sobscream(ctx, mx, my) {
    const w = R * 0.46, P = () => { ctx.beginPath(); ctx.moveTo(mx - w, my + R * 0.36); ctx.bezierCurveTo(mx - w * 0.75, my - R * 0.22, mx + w * 0.75, my - R * 0.22, mx + w, my + R * 0.36); ctx.quadraticCurveTo(mx + w * 0.6, my + R * 0.52, mx + w * 0.2, my + R * 0.4); ctx.quadraticCurveTo(mx - w * 0.2, my + R * 0.56, mx - w * 0.55, my + R * 0.4); ctx.quadraticCurveTo(mx - w * 0.85, my + R * 0.5, mx - w, my + R * 0.36); ctx.closePath(); };
    mouthShape(ctx, P, () => { teeth(ctx, mx, my - R * 0.17, w, R * 0.16, 9); ell(ctx, mx, my + R * 0.48, w * 0.6, R * 0.16, '#ff5f6d'); });
    ctx.beginPath(); ctx.moveTo(mx - w * 0.55, my + R * 0.56); ctx.quadraticCurveTo(mx, my + R * 0.66, mx + w * 0.55, my + R * 0.56); stroke(ctx, 5, 'rgba(60,20,30,0.55)');       // the chin trembles
  },
  gasp(ctx, mx, my) { const P = () => { ctx.beginPath(); ctx.ellipse(mx, my + R * 0.1, R * 0.15, R * 0.22, 0, 0, TAU); }; mouthShape(ctx, P, () => teeth(ctx, mx, my - R * 0.14, R * 0.15, R * 0.07, 4)); },
});
EXTRA.skin.push((ctx, cfg, marks) => {                 // marks.fear 2: drained of blood
  if (!(marks.fear >= 2) || cfg.ghost) return;
  ctx.save(); headPath(ctx); ctx.clip(); const g = ctx.createLinearGradient(0, CY - R, 0, CY + R); g.addColorStop(0, 'rgba(95,105,200,0.8)'); g.addColorStop(0.45, 'rgba(200,214,240,0.62)'); g.addColorStop(1, 'rgba(236,240,246,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, BODY_BOT); ctx.restore();
});
EXTRA.over.push((ctx, cfg, marks, pose) => {
  if (cfg.ghost) return;
  if (marks.fear >= 2) {                               // hair standing on end, cold drops flying off
    const hc = cfg.hairColor || '#2a1c14';
    for (let i = 0; i < 19; i++) { const a = Math.PI * (1.08 + (i / 18) * 0.84), r0 = R * 1.02, r1 = R * (1.42 + 0.3 * rnd(i + 5)); ctx.beginPath(); ctx.moveTo(CX + Math.cos(a - 0.04) * r0, CY + Math.sin(a - 0.04) * r0); ctx.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1); ctx.lineTo(CX + Math.cos(a + 0.04) * r0, CY + Math.sin(a + 0.04) * r0); ctx.closePath(); ctx.fillStyle = hc; ctx.fill(); }
    for (const [x, y, k] of [[-1.16, -0.5, 1], [1.18, -0.62, 1.2], [-1.2, 0.05, 0.8], [1.2, 0.08, 0.9]]) { const px = CX + R * x, py = CY + R * y, r = R * 0.075 * k; ctx.beginPath(); ctx.moveTo(px, py - r * 2.2); ctx.quadraticCurveTo(px + r * 1.5, py, px, py + r); ctx.quadraticCurveTo(px - r * 1.5, py, px, py - r * 2.2); ctx.closePath(); ctx.fillStyle = '#bfe9ff'; ctx.fill(); stroke(ctx, 3.5, 'rgba(40,110,170,0.9)'); }
  }
  const a = EXTRA.arms[pose]; if (!a?.palms) return;   // big open hands, fingers splayed
  const r = a.R || a.L.map(mirror), skin = cfg.skin || '#f2c6a2';
  for (const [arm, side] of [[a.L, -1], [r, 1]]) {
    const [, , H] = arm, up = a.palms === 'cheek' ? -Math.PI / 2 - side * 0.12 : -Math.PI / 2 + side * 0.16;
    for (const [w, col] of [[31, INK], [19, skin]]) { for (let i = 0; i < 4; i++) { const an = up + (i - 1.5) * (a.palms === 'cheek' ? 0.24 : 0.4); ctx.beginPath(); ctx.moveTo(H[0], H[1]); ctx.lineTo(H[0] + Math.cos(an) * 66, H[1] + Math.sin(an) * 66); stroke(ctx, w, col); } ctx.beginPath(); ctx.moveTo(H[0], H[1]); ctx.lineTo(H[0] - side * 46, H[1] - 8); stroke(ctx, w, col); }
    ell(ctx, H[0], H[1] + 3, 29, 31, skin); ctx.beginPath(); ctx.arc(H[0], H[1] + 3, 30, 0.1, Math.PI - 0.1); stroke(ctx, 6);
  }
});
Object.assign(EXTRA.arms, {
  shield: { L: [[CX - 72, BT + 70], [CX - 232, BT + 120], [CX - 176, CY + R * 0.62]], palms: 'open', legs: 'knock' },      // hands thrown up in front of them
  mouthed: { L: [[CX - 72, BT + 70], [CX - 196, BT + 140], [CX - R * 0.36, CY + R * 0.78]], palms: 'cheek', legs: 'knock' },      // both hands clapped over the mouth
  cheeks: { L: [[CX - 72, BT + 70], [CX - 226, BT + 96], [CX - R * 0.82, CY + R * 0.52]], palms: 'cheek', legs: 'knock' },  // hands dragging the cheeks down
});
EXTRA.legs.knock = (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 6, (BODY_BOT + FOOT_Y) / 2 + 12], [CX + s * 92, FOOT_Y - 10], s];   // knees knocking

/** Ready-made looks. Spread and change: { ...GHOSTS.sari, id: 'x-ghost' } (every look needs its own id). */
export const GHOSTS = {
  sari: { id: 'gh-sari', body: '#d9d5c8', pattern: ['gown'], skin: '#aeb8bd', ghost: { hair: true, claws: true, stains: true, rot: true }, headShape: gaunt },          // the woman in white
  churail: { id: 'gh-churail', body: '#7c2b2b', pattern: [], skin: '#a9b0a6', ghost: { hair: true, claws: true, feetBack: true, stains: true, rot: true }, headShape: gaunt },   // feet turned backwards
  pale: { id: 'gh-pale', body: '#3a3f55', pattern: ['buttons'], skin: '#b6c0c4', ghost: { stains: true, rot: true } },                                     // someone who looks almost normal
};

// ---------------------------------------------------------------- acting over time
/** Jerky, wrong movement: holds still, then snaps (about `rate` poses a second). Returns { lean, dx, tilt }. */
export function jerk(t, { rate = 6, seed = 1, amount = 1 } = {}) {
  const k = Math.floor(t * rate) + seed * 13, hold = rnd(k) < 0.45 ? k - 1 : k;
  return { lean: (rnd(hold + 1) - 0.5) * 0.09 * amount, dx: (rnd(hold + 2) - 0.5) * 0.05 * amount, tilt: Math.round((rnd(hold + 3) - 0.5) * 5) * 0.11 * amount };
}
/** A frightened person: small fast shaking; `k` 0..1. */
export const tremble = (t, k = 1) => ({ lean: 0.012 * k * Math.sin(t * 61) * Math.sin(t * 7.3), dx: 0.009 * k * Math.sin(t * 53 + 1) });
/** Lamp brightness 0..1 with sudden dips. */
export const flicker = (t, seed = 3) => { const k = Math.floor(t * 14) + seed; return rnd(k) < 0.12 ? 0.12 + 0.3 * rnd(k + 7) : 0.86 + 0.14 * Math.sin(t * 9 + seed); };

// ---------------------------------------------------------------- light and lens
/** Light one card for horror. under: lit from below the chin. level: 0 black .. 1 normal. tint: key light colour. */
export function horrorLight(card, { under = false, level = 0.75, tint = '#aebcff', side = 0.3 } = {}) {
  const base = card.light.bind(card), col = new THREE.Color(tint);
  card.horror = { under, level, side };
  card.light = (sun, grade) => {
    base(sun, grade); if (!card.lit) return;
    const u = card.mat.uniforms, H = card.horror;
    if (H.under) u.keyDir.value.set(H.side, -0.82, 0.5).normalize();
    u.keyCol.value.copy(col).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(u.keyCol.value).multiplyScalar(H.under ? 0.22 : 0.45); u.rimAmt.value = 0;
  };
  return card;
}
/** Dark edges round the picture (a soft black frame fixed to the lens). Call once after the camera is set up. */
export function vignette(world, strength = 0.9) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480; const x = c.getContext('2d');
  x.translate(135, 240); x.scale(1, 480 / 270); const g = x.createRadialGradient(0, 0, 60, 0, 0, 190); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(-135, -135, 270, 270);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: strength, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.raycast = () => {}; world.scene.add(m);
  world.onUpdate(() => { const cam = world.camera, d = cam.near * 2.2, h = 2 * d * Math.tan((cam.fov * Math.PI) / 360); cam.updateMatrixWorld(); m.position.set(0, 0, -d).applyMatrix4(cam.matrixWorld); m.quaternion.copy(cam.quaternion); m.scale.set(h * (9 / 16) * 1.02, h * 1.02, 1); });
  return m;
}
