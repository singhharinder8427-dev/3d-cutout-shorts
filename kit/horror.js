// Horror style (23 Dec 2026). OPT-IN: a scene imports this file ('/kit/horror.js'); nothing here changes an ordinary Short.
// Ghost faces and hair, dead-still and broken poses, victim acting, under-lighting, a flickering lamp, jerky movement, dark edges.
// Creepy, never gory. Guide: guide/horror.md, "Acting and look".
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO } from './card.js';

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
const socket = (ctx, x, y, rx, ry, seed) => {        // a ragged black hole with a bruised rim
  const g = ctx.createRadialGradient(x, y, rx * 0.6, x, y, rx * 2.1); g.addColorStop(0, 'rgba(50,20,60,0.75)'); g.addColorStop(1, 'rgba(50,20,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - rx * 2.2, y - ry * 2.2, rx * 4.4, ry * 4.4);
  ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, k = 0.86 + 0.26 * rnd(seed + (i % 18)); const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = '#05030a'; ctx.fill();
};
const drip = (ctx, x, y, len, w) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.3, y + len * 0.6, x, y + len); ctx.quadraticCurveTo(x + w * 0.3, y + len * 0.6, x + w, y); ctx.closePath(); ctx.fillStyle = 'rgba(10,6,16,0.85)'; ctx.fill(); };
Object.assign(EXTRA.eyes, {
  hollow(ctx, ex, ey, turn, emit) {
    for (const s of [-1, 1]) {
      const x = ex + s * R * 0.33, y = ey + R * 0.02; socket(ctx, x, y, R * 0.2, R * 0.23, 3 + s); drip(ctx, x + s * R * 0.03, y + R * 0.18, R * (s < 0 ? 0.42 : 0.26), R * 0.045);
      const px = x + turn * R * 0.03 - s * R * 0.02, py = y + R * 0.02;
      if (emit) { const g = emit.createRadialGradient(px, py, 0, px, py, R * 0.055); g.addColorStop(0, 'rgba(255,250,220,0.75)'); g.addColorStop(1, 'rgba(255,250,220,0)'); emit.fillStyle = g; emit.fillRect(px - R * 0.06, py - R * 0.06, R * 0.12, R * 0.12); }
      ell(ctx, px, py, R * 0.033, R * 0.033, '#fffbe6');
    }
  },
  void(ctx, ex, ey) { for (const s of [-1, 1]) { const x = ex + s * R * 0.34, y = ey + R * (s < 0 ? 0 : 0.07); socket(ctx, x, y, R * (s < 0 ? 0.24 : 0.18), R * (s < 0 ? 0.3 : 0.2), 11 + s); drip(ctx, x, y + R * 0.2, R * 0.34, R * 0.05); } },
  dead(ctx, ex, ey) {
    for (const s of [-1, 1]) {
      const x = ex + s * R * 0.32, rr = R * (s < 0 ? 0.2 : 0.17);
      ell(ctx, x, ey, rr * 1.35, rr * 1.35, 'rgba(60,20,70,0.55)'); ell(ctx, x, ey, rr, rr, '#eef0e4'); ctx.beginPath(); ctx.arc(x, ey, rr, 0, TAU); stroke(ctx, 6);
      ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = rnd(i + 5 * s) * TAU; ctx.moveTo(x + Math.cos(a) * rr * 0.95, ey + Math.sin(a) * rr * 0.95); ctx.lineTo(x + Math.cos(a + 0.25) * rr * 0.45, ey + Math.sin(a + 0.25) * rr * 0.45); } stroke(ctx, 2.5, 'rgba(120,30,40,0.7)');
      ell(ctx, x, ey, rr * 0.13, rr * 0.13, INK);
    }
  },
  pin(ctx, ex, ey, turn) { for (const s of [-1, 1]) { const x = ex + s * R * 0.31; ell(ctx, x, ey, R * 0.2, R * 0.24, '#fff'); ctx.beginPath(); ctx.ellipse(x, ey, R * 0.2, R * 0.24, 0, 0, TAU); stroke(ctx, 7); ell(ctx, x + turn * R * 0.05 - s * R * 0.015, ey + R * 0.02, R * 0.045, R * 0.045, INK); } },
  side(ctx, ex, ey, turn) { const d = turn >= 0 ? 1 : -1; for (const s of [-1, 1]) { const x = ex + s * R * 0.31; ell(ctx, x, ey, R * 0.2, R * 0.2, '#fff'); ctx.beginPath(); ctx.ellipse(x, ey, R * 0.2, R * 0.2, 0, 0, TAU); stroke(ctx, 7); ell(ctx, x + d * R * 0.12, ey, R * 0.065, R * 0.065, INK); } },
});
Object.assign(EXTRA.mouths, {
  flat(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.2, my + 6); ctx.quadraticCurveTo(mx, my - 2, mx + R * 0.2, my + 8); stroke(ctx, 9, '#1a0a14'); },
  rictus(ctx, mx, my) {          // a grin from ear to ear, too many thin teeth
    const w = R * 0.66, P = () => { ctx.beginPath(); ctx.moveTo(mx - w, my - R * 0.2); ctx.quadraticCurveTo(mx, my + R * 0.16, mx + w, my - R * 0.2); ctx.quadraticCurveTo(mx, my + R * 0.62, mx - w, my - R * 0.2); ctx.closePath(); };
    P(); ctx.fillStyle = '#12040a'; ctx.fill(); ctx.save(); ctx.clip();
    for (let i = 0; i < 19; i++) { const x = mx - w + (2 * w * (i + 0.5)) / 19, top = my - R * 0.2 + R * 0.36 * (1 - ((x - mx) / w) ** 2) * 0.55; for (const [y0, len] of [[top - 4, R * (0.1 + 0.07 * rnd(i))], [top + R * 0.3 * (1 - ((x - mx) / w) ** 2), -R * (0.08 + 0.06 * rnd(i + 40))]]) { ctx.beginPath(); ctx.moveTo(x - w * 0.045, y0); ctx.lineTo(x + w * 0.045, y0); ctx.lineTo(x, y0 + len); ctx.closePath(); ctx.fillStyle = '#e9e2c4'; ctx.fill(); } }
    ctx.restore(); P(); stroke(ctx, 7, '#1a0a14');
  },
  maw(ctx, mx, my) {             // the jaw hangs far below the chin
    const P = () => { ctx.beginPath(); ctx.moveTo(mx - R * 0.2, my - R * 0.1); ctx.quadraticCurveTo(mx, my - R * 0.2, mx + R * 0.2, my - R * 0.1); ctx.bezierCurveTo(mx + R * 0.34, my + R * 0.3, mx + R * 0.22, my + R * 0.82, mx, my + R * 0.84); ctx.bezierCurveTo(mx - R * 0.24, my + R * 0.82, mx - R * 0.34, my + R * 0.3, mx - R * 0.2, my - R * 0.1); ctx.closePath(); };
    P(); ctx.fillStyle = '#05020a'; ctx.fill(); P(); stroke(ctx, 9, '#2a1020');
  },
  stitched(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.34, my); ctx.quadraticCurveTo(mx, my + R * 0.1, mx + R * 0.34, my - 4); stroke(ctx, 7, '#1a0a14'); ctx.beginPath(); for (let i = 0; i < 7; i++) { const x = mx - R * 0.28 + i * R * 0.093, y = my + R * 0.045 * (1 - ((i - 3) / 3) ** 2); ctx.moveTo(x - 5, y - 19); ctx.lineTo(x + 5, y + 19); } stroke(ctx, 4.5, '#1a0a14'); },
  quiver(ctx, mx, my) { ctx.beginPath(); ctx.moveTo(mx - R * 0.2, my); for (let i = 1; i <= 8; i++) ctx.lineTo(mx - R * 0.2 + i * R * 0.05, my + (i % 2 ? -8 : 8)); ctx.lineTo(mx + R * 0.2, my); stroke(ctx, 7); },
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
const HAIR = '#0d0a12', SHINE = 'rgba(150,170,220,0.28)';
const lock = (ctx, x0, y0, x1, y1, w, seed) => {          // one wet strand, thick at the root, ragged at the tip
  const mx = (x0 + x1) / 2 + (rnd(seed) - 0.5) * 60, my = (y0 + y1) / 2;
  ctx.beginPath(); ctx.moveTo(x0 - w / 2, y0); ctx.quadraticCurveTo(mx - w / 2, my, x1, y1); ctx.quadraticCurveTo(mx + w / 2, my, x0 + w / 2, y0); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
};
EXTRA.under.push((ctx, cfg, marks) => {          // the mass of hair behind the head and shoulders
  if (!cfg.ghost?.hair) return;
  const bot = BODY_BOT + 40, L = bent(marks, CX - R * 1.14, CY), Rt = bent(marks, CX + R * 1.14, CY);
  ctx.beginPath(); ctx.moveTo(inCard(L[0]), L[1]); ctx.bezierCurveTo(...bent(marks, CX - R * 1.25, CY - R * 1.55), ...bent(marks, CX + R * 1.25, CY - R * 1.55), inCard(Rt[0]), Rt[1]);
  ctx.lineTo(inCard(Rt[0]), bot - 70); for (let i = 0; i <= 12; i++) ctx.lineTo(inCard(Rt[0]) - (i / 12) * (inCard(Rt[0]) - inCard(L[0])), bot + (i % 2 ? 46 : -34) * (0.5 + rnd(i))); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill();
});
// marks.veil: 0 face clear, 1 one eye shows through, 2 the face is covered
function frontHair(ctx, marks) {
  const veil = marks.veil ?? 0, tip = BODY_BOT - 10;
  ctx.save(); tiltHead(ctx, marks);
  ctx.beginPath(); ctx.moveTo(CX - R * 1.08, CY - R * 0.1); ctx.bezierCurveTo(CX - R * 1.12, CY - R * 1.4, CX + R * 1.12, CY - R * 1.4, CX + R * 1.08, CY - R * 0.1); ctx.quadraticCurveTo(CX + R * 0.5, CY - R * 0.82, CX, CY - R * 0.9); ctx.quadraticCurveTo(CX - R * 0.5, CY - R * 0.82, CX - R * 1.08, CY - R * 0.1); ctx.closePath(); ctx.fillStyle = HAIR; ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) hang(ctx, marks, CX + s * R * (0.5 + 0.17 * i), CY - R * (0.86 - 0.15 * i), CX + s * R * (0.78 + 0.13 * i) + (rnd(i + s) - 0.5) * 30, tip - 40 * rnd(i * 3 + s), R * 0.24, i * 7 + s);
  if (veil >= 1) for (let i = 0; i < 15; i++) {
      const u = i / 14, x = CX - R * 0.82 + u * R * 1.64, gap = veil === 1 && x > CX + R * 0.12 && x < CX + R * 0.54;
      if (!gap) hang(ctx, marks, CX + (x - CX) * 0.42, CY - R * 0.92, x + (rnd(i + 9) - 0.5) * 34, CY + R * (0.62 + 0.8 * rnd(i + 30)), R * (veil >= 2 ? 0.22 : 0.17), i + 60);
    }
    ctx.save(); tiltHead(ctx, marks); ctx.beginPath(); ctx.moveTo(CX - R * 0.62, CY - R * 0.98); ctx.quadraticCurveTo(CX - R * 0.1, CY - R * 1.14, CX + R * 0.5, CY - R * 1.0); stroke(ctx, 5, SHINE);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * R * 0.86, CY - R * 0.3); ctx.quadraticCurveTo(CX + s * R * 1.08, CY + R * 0.5, CX + s * R * 0.96, CY + R * 1.2); stroke(ctx, 4, SHINE); }
    ctx.restore();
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
      for (let i = 0; i < 4; i++) {
        const an = base + (i - 1.5) * 0.34, len = 74 + 20 * (i === 1 || i === 2), k = [H[0] + Math.cos(an - 0.22 * side) * len * 0.6, H[1] + Math.sin(an - 0.22 * side) * len * 0.6], t = [H[0] + Math.cos(an + 0.12 * side) * len, H[1] + Math.sin(an + 0.12 * side) * len];
        ctx.beginPath(); ctx.moveTo(H[0] + Math.cos(an) * 12, H[1] + Math.sin(an) * 12); ctx.quadraticCurveTo(k[0], k[1], t[0], t[1]); stroke(ctx, 15); stroke(ctx, 7, skin);
        ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[0] + Math.cos(an + 0.5 * side) * 24, t[1] + Math.sin(an + 0.5 * side) * 24); stroke(ctx, 5, '#2a1a10');
      }
    }
  }
});

EXTRA.over.push((ctx, cfg, marks) => {          // marks.fear: the blood has left their face, and they shake
  if (!marks.fear) return;
  ctx.save(); headPath(ctx); ctx.clip(); ctx.beginPath(); for (let i = 0; i < 11; i++) { const x = CX - R * 0.72 + i * R * 0.144; ctx.moveTo(x, CY - R * 0.66); ctx.lineTo(x, CY - R * (0.36 - 0.1 * rnd(i))); } stroke(ctx, 6, 'rgba(70,80,190,0.75)'); ctx.restore();
  ctx.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = CX + s * (R * 1.12 + i * 9), y = CY + R * (0.1 + i * 0.34); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + s * 14, y, x, y + 22); } stroke(ctx, 5);
});

/** Ready-made looks. Spread and change: { ...GHOSTS.sari, id: 'x-ghost' } (every look needs its own id). */
export const GHOSTS = {
  sari: { id: 'gh-sari', body: '#d9d5c8', pattern: ['gown'], skin: '#aeb8bd', ghost: { hair: true, claws: true, stains: true } },          // the woman in white
  churail: { id: 'gh-churail', body: '#7c2b2b', pattern: [], skin: '#a9b0a6', ghost: { hair: true, claws: true, feetBack: true, stains: true } },   // feet turned backwards
  pale: { id: 'gh-pale', body: '#3a3f55', pattern: ['buttons'], skin: '#b6c0c4', ghost: { stains: true } },                                     // someone who looks almost normal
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
