// Character cards (STYLE_SPEC §4): one flat card per character, drawn with Canvas2D into a 512×1024 texture
// per (character, pose, expression, marks), lit like a rounded object through a puffy normal map made from
// the card's own alpha, alpha-tested shadows, turning about Y only to face the camera.
import * as THREE from 'three';
import { contactShadow } from './geom.js';
import { PALETTE } from './palette.js';
import { LIT, litCardMaterial, look, shadeCard } from './light.js';

// texture px; CARD_M is the 1024 px body height in metres; PAD px of headroom on top for tall hats (20 Dec 2026)
export const CARD_W = 512, PAD = 256, BASE_H = 1024, CARD_H = BASE_H + PAD, CARD_M = 1.75, PX_M = CARD_M / BASE_H;
const HEAD_D = 0.38 * BASE_H, R = HEAD_D / 2, CX = CARD_W / 2, CY = PAD + 40 + R;
const OUTLINE = 0.023 * HEAD_D;                                     // ≈ 9 px, heavier on the shadow side
const LIMB = 0.016 * HEAD_D;                                        // ≈ 6 px
const BODY_TOP = CY + R * 0.78, BODY_H = 0.72 * HEAD_D, BODY_BOT = BODY_TOP + BODY_H;
const FOOT_Y = PAD + 1008;
const INK = PALETTE.ink;

// ---------------------------------------------------------------- shapes
let SHAPE = null;                                                     // a look's own head shape (cfg.headShape): angle -> radius factor
function headRadius(a) { return R * (1 + 0.022 * Math.sin(3 * a + 0.7) + 0.013 * Math.sin(5 * a + 2.1) - 0.012 * Math.cos(2 * a)) * (SHAPE ? SHAPE(a) : 1); }
function headPath(ctx, grow = () => 0, sx = 0, sy = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2, r = headRadius(a) + grow(a);
    const x = CX + sx + Math.cos(a) * r, y = CY + sy + Math.sin(a) * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function bodyPath(ctx, inflate = 0) {
  const t = BODY_TOP, b = BODY_BOT, i = inflate;
  ctx.beginPath();
  ctx.moveTo(CX, t - i);
  ctx.bezierCurveTo(CX + 62 + i, t - i, CX + 82 + i, t + 90, CX + 104 + i, b - 110);
  ctx.bezierCurveTo(CX + 128 + i, b - 40, CX + 92 + i, b + i, CX, b + i);
  ctx.bezierCurveTo(CX - 92 - i, b + i, CX - 128 - i, b - 40, CX - 104 - i, b - 110);
  ctx.bezierCurveTo(CX - 82 - i, t + 90, CX - 62 - i, t - i, CX, t - i);
  ctx.closePath();
}
const stroke = (ctx, w, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

// rubber-hose limb through S, bowing through E (elbow/knee), to H
function hose(ctx, S, E, Hd) {
  const C = [2 * E[0] - (S[0] + Hd[0]) / 2, 2 * E[1] - (S[1] + Hd[1]) / 2];
  ctx.beginPath(); ctx.moveTo(...S); ctx.quadraticCurveTo(...C, ...Hd); stroke(ctx, LIMB);
}

// arm poses for the LEFT side of the card (screen left); the right side mirrors unless the pose overrides it
const ARMS = {
  stand: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]] },
  point: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 74, BODY_TOP + 80], [CX + 160, BODY_TOP + 118], [CX + 236, BODY_TOP + 66]], finger: true },
  raise: { L: [[CX - 70, BODY_TOP + 64], [22, BODY_TOP + 6], [34, CY - 14]] },
  shrug: { L: [[CX - 74, BODY_TOP + 74], [CX - 180, BODY_TOP + 130], [CX - 222, BODY_TOP + 52]] },
  stunned: { L: [[CX - 74, BODY_TOP + 78], [CX - 168, BODY_TOP + 172], [CX - 214, BODY_TOP + 250]] },
  // fix round: both hands together in front of the chest (holding a prop: card.hold())
  hold: { L: [[CX - 74, BODY_TOP + 78], [CX - 138, BODY_TOP + 150], [CX - 34, BODY_TOP + 172]] },
  // fix round: one hand up holding something high (a roller, a glass), the other on the hip
  lift: { L: [[CX - 74, BODY_TOP + 78], [CX - 140, BODY_TOP + 150], [CX - 70, BODY_TOP + 176]], R: [[CX + 74, BODY_TOP + 70], [CX + 190, BODY_TOP + 60], [CX + 222, BODY_TOP - 30]] },
  // fix round: both arms reaching to screen right (pushing, painting a wall); pushL mirrors it
  push: { L: [[CX - 74, BODY_TOP + 80], [CX + 30, BODY_TOP + 168], [CX + 190, BODY_TOP + 118]], R: [[CX + 74, BODY_TOP + 80], [CX + 162, BODY_TOP + 134], [CX + 236, BODY_TOP + 88]] },
};
// fix round, part 3: acting poses with a verb (cheer, hips, run, walk, thumb, wave, lean, peek). `legs` picks a leg set.
Object.assign(ARMS, {
  cheer: { L: [[CX - 70, BODY_TOP + 64], [CX - 196, BODY_TOP + 10], [CX - 232, CY - 70]], R: [[CX + 70, BODY_TOP + 64], [CX + 200, BODY_TOP + 4], [CX + 236, CY - 80]], open: 'both' },
  hips: { L: [[CX - 74, BODY_TOP + 78], [CX - 176, BODY_TOP + 150], [CX - 100, BODY_TOP + 214]] },
  run: { L: [[CX - 74, BODY_TOP + 78], [CX - 160, BODY_TOP + 90], [CX - 196, BODY_TOP + 8]], R: [[CX + 74, BODY_TOP + 80], [CX + 120, BODY_TOP + 190], [CX + 200, BODY_TOP + 240]], legs: 'run' },
  // head in hands (a sob, a scream): palms on the cheeks, drawn over the face
  clutch: { L: [[CX - 72, BODY_TOP + 70], [CX - 214, BODY_TOP + 34], [CX - R * 0.93, CY + R * 0.34]], over: true },
  // walking with something held in both hands in front of the chest (the arms of `hold`, the legs of `walk`)
  carry: { L: [[CX - 74, BODY_TOP + 78], [CX - 138, BODY_TOP + 150], [CX - 34, BODY_TOP + 172]], legs: 'walk' },
  walk: { L: [[CX - 74, BODY_TOP + 78], [CX - 140, BODY_TOP + 140], [CX - 150, BODY_TOP + 226]], R: [[CX + 74, BODY_TOP + 80], [CX + 112, BODY_TOP + 172], [CX + 172, BODY_TOP + 230]], legs: 'walk' },
  thumb: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 74, BODY_TOP + 80], [CX + 196, BODY_TOP + 150], [CX + 226, BODY_TOP + 50]], thumb: true },
  wave: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 70, BODY_TOP + 66], [CX + 214, BODY_TOP + 30], [CX + 232, CY - 30]], open: true },
  lean: { L: [[CX - 74, BODY_TOP + 78], [CX - 176, BODY_TOP + 150], [CX - 100, BODY_TOP + 214]], R: [[CX + 74, BODY_TOP + 80], [CX + 170, BODY_TOP + 150], [CX + 236, BODY_TOP + 196]], legs: 'cross' },
  peek: { L: [[CX - 74, BODY_TOP + 78], [CX - 40, BODY_TOP + 10], [CX - 96, CY + R * 0.5]], R: [[CX + 74, BODY_TOP + 78], [CX + 40, BODY_TOP + 10], [CX + 96, CY + R * 0.5]], legs: 'knees' },
  // QA round (20 Dec 2026): both arms straight up past the head, open palms above it (lifting something overhead: a tank, a log)
  heave: { L: [[CX - 70, BODY_TOP + 64], [CX - 232, CY - 90], [CX - 150, CY - R - 110]], R: [[CX + 70, BODY_TOP + 64], [CX + 232, CY - 90], [CX + 150, CY - R - 110]], open: 'both' },
  // hanging on to a rope or a pole beside the head with the left fist, the right hand free for a mug at chest height (Turning Office, 22 Dec 2026)
  hang: { L: [[CX - 70, BODY_TOP + 64], [CX - 236, CY + 90], [CX - 222, CY - 40]], R: [[CX + 74, BODY_TOP + 80], [CX + 184, BODY_TOP + 146], [CX + 214, BODY_TOP + 56]] },
  // one open palm up above the head (balancing something on it), the other arm down
  balance: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 70, BODY_TOP + 64], [CX + 232, CY - 90], [CX + 150, CY - R - 110]], open: true },
  // the point arm with a closed hand (holding a pointer stick, a torch, a flag) instead of a pointing finger
  pointer: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 74, BODY_TOP + 80], [CX + 160, BODY_TOP + 118], [CX + 236, BODY_TOP + 66]] },
});
const mirror = (p) => [CARD_W - p[0], p[1]];
ARMS.pushL = { L: ARMS.push.R.map(mirror), R: ARMS.push.L.map(mirror) };
ARMS.runL = { L: ARMS.run.R.map(mirror), R: ARMS.run.L.map(mirror), legs: 'runL' };
// feelings and driving (22 Dec 2026, ice trucker): drive (both hands on a wheel or handlebar), ride/rideL (the same, legs pedalling),
// sip (a cup at the mouth, the other hand on the wheel), pull (a fist up beside the head on a cord), headhold (both hands on the head), tray (palms up in front)
Object.assign(ARMS, {
  drive: { L: [[CX - 74, BODY_TOP + 78], [CX - 156, BODY_TOP + 156], [CX - 84, BODY_TOP + 150]] },
  sip: { L: [[CX - 74, BODY_TOP + 78], [CX - 156, BODY_TOP + 156], [CX - 84, BODY_TOP + 150]], R: [[CX + 74, BODY_TOP + 80], [CX + 214, BODY_TOP + 96], [CX + 104, BODY_TOP - 6]] },
  pull: { L: [[CX - 74, BODY_TOP + 78], [CX - 156, BODY_TOP + 156], [CX - 84, BODY_TOP + 150]], R: [[CX + 70, BODY_TOP + 64], [CX + 234, BODY_TOP + 20], [CX + 222, CY - R * 0.5]] },
  headhold: { L: [[CX - 70, BODY_TOP + 70], [CX - 238, BODY_TOP + 60], [CX - R * 0.98, CY - R * 0.1]] },
  tray: { L: [[CX - 74, BODY_TOP + 78], [CX - 150, BODY_TOP + 160], [CX - 96, BODY_TOP + 112]] },
});
ARMS.ride = { L: ARMS.drive.L, legs: 'run' }; ARMS.rideL = { L: ARMS.drive.L, legs: 'runL' };
ARMS.trayWalk = { L: ARMS.tray.L, legs: 'walk' }; ARMS.trayRun = { L: ARMS.tray.L, legs: 'run' };
// hand in hand (clasped graves, 22 Dec 2026): one arm is left out (`omit`), a 3D arm takes its place; heaveWalk carries something overhead
Object.assign(ARMS, {
  linkR: { L: ARMS.stand.L, omit: 'R' }, linkL: { L: ARMS.stand.L, omit: 'L' },
  linkRWalk: { L: ARMS.walk.L, omit: 'R', legs: 'walk' }, linkLWalk: { L: ARMS.walk.L, R: ARMS.walk.R, omit: 'L', legs: 'walk' },
  heaveWalk: { ...ARMS.heave, legs: 'walk' },
});
// falling and flying (storm fall, 23 Dec 2026): opt-in poses; legs can also be picked with marks.legs
Object.assign(ARMS, {
  fly: { L: [[CX - 72, BODY_TOP + 70], [CX - 158, BODY_TOP + 72], [CX - 204, BODY_TOP - 14]], open: 'both', legs: 'spread' },
  flailA: { L: [[CX - 70, BODY_TOP + 64], [CX - 238, BODY_TOP - 20], [CX - 206, CY - 128]], R: [[CX + 74, BODY_TOP + 80], [CX + 166, BODY_TOP + 130], [CX + 206, BODY_TOP + 60]], open: 'both', legs: 'run' },
  flailB: { L: [[CX - 74, BODY_TOP + 80], [CX - 166, BODY_TOP + 130], [CX - 206, BODY_TOP + 60]], R: [[CX + 70, BODY_TOP + 64], [CX + 238, BODY_TOP - 20], [CX + 206, CY - 128]], open: 'both', legs: 'runL' },
  handles: { L: [[CX - 70, BODY_TOP + 64], [CX - 236, CY - 60], [CX - 96, CY - R - 74]], legs: 'sit' },
  swimA: { L: [[CX - 70, BODY_TOP + 64], [CX - 214, CY + 20], [CX - 60, CY - R - 96]], open: 'both', legs: 'airTuck' },
  swimB: { L: [[CX - 72, BODY_TOP + 70], [CX - 172, BODY_TOP + 30], [CX - 208, BODY_TOP + 100]], open: 'both', legs: 'spread' },
  nose: { L: [[CX - 74, BODY_TOP + 74], [CX - 180, BODY_TOP + 130], [CX - 210, BODY_TOP + 40]], R: [[CX + 72, BODY_TOP + 70], [CX + 226, BODY_TOP + 60], [CX + 40, CY + R * 0.3]], overR: true, legs: 'airDangle' },
  salute: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 70, BODY_TOP + 66], [CX + 238, BODY_TOP - 10], [CX + R * 0.72, CY - R * 0.4]], overR: true },
  wipe: { L: [[CX - 74, BODY_TOP + 78], [CX - 134, BODY_TOP + 160], [CX - 112, BODY_TOP + 250]], R: [[CX + 74, BODY_TOP + 80], [CX + 176, BODY_TOP + 170], [CX + 66, BODY_TOP + 128]] },
  cord: { L: [[CX - 74, BODY_TOP + 78], [CX - 176, BODY_TOP + 160], [CX - 66, BODY_TOP + 178]], R: [[CX + 72, BODY_TOP + 70], [CX + 176, BODY_TOP + 90], [CX + 226, BODY_TOP + 10]] },
  slap: { L: [[CX - 74, BODY_TOP + 74], [CX - 180, BODY_TOP + 130], [CX - 200, BODY_TOP + 70]], R: [[CX + 74, BODY_TOP + 80], [CX + 60, BODY_TOP + 190], [CX - 120, BODY_TOP + 116]] },
  hug: { L: [[CX - 74, BODY_TOP + 78], [CX - 150, BODY_TOP + 160], [CX + 34, BODY_TOP + 150]], R: [[CX + 74, BODY_TOP + 80], [CX + 150, BODY_TOP + 150], [CX - 34, BODY_TOP + 120]], legs: 'airTuck' },
  riser: { L: [[CX - 70, BODY_TOP + 64], [CX - 236, CY + 70], [CX - 190, CY - R * 0.74]], legs: 'airDangle' },
  watch: { L: [[CX - 74, BODY_TOP + 78], [CX - 156, BODY_TOP + 120], [CX - 196, BODY_TOP + 40]], R: [[CX + 74, BODY_TOP + 80], [CX + 214, BODY_TOP + 130], [CX + 150, BODY_TOP + 66]], legs: 'airDangle' },
});
// hanging on a rope beside the head (airship rope, 23 Dec 2026): both arms are left out (3D sleeves and fists take their place), four sets of legs
Object.assign(ARMS, { rope: { L: ARMS.stand.L, omit: 'both', legs: 'dangle' }, ropeB: { L: ARMS.stand.L, omit: 'both', legs: 'dangleB' }, ropeStand: { L: ARMS.stand.L, omit: 'both', legs: 'brace' }, ropeSit: { L: ARMS.stand.L, omit: 'both', legs: 'straddle' }, ropeTuck: { L: ARMS.stand.L, omit: 'both', legs: 'tuck' } });
export const POSES = Object.keys(ARMS);
const toM = (h) => [+((h[0] - CX) * PX_M).toFixed(3), +((CARD_H - h[1]) * PX_M).toFixed(3)];
/** Where each pose's prop hand is, in card metres from the card's foot centre ([x right, y up]). */
export const HANDS = Object.fromEntries(Object.entries(ARMS).map(([k, a]) => [k, toM((a.R || a.L.map(mirror))[2])]));
HANDS.hold = [0, +((CARD_H - (BODY_TOP + 172)) * PX_M).toFixed(3)];
/** Both hands of each pose in card metres: { L: [x, y], R: [x, y] } (L = screen left). */
export const GRIPS = Object.fromEntries(Object.entries(ARMS).map(([k, a]) => [k, { L: toM(a.L[2]), R: toM((a.R || a.L.map(mirror))[2]) }]));

// legs: [hip, knee, foot] per side (s = −1 screen left, +1 right) and the toe direction
const LEGS = {
  stand: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 60, (BODY_BOT + FOOT_Y) / 2], [CX + s * 56, FOOT_Y - 10], s],
  run: (s) => (s < 0 ? [[CX - 40, BODY_BOT - 14], [CX - 120, BODY_BOT + 60], [CX - 150, FOOT_Y - 120], -1] : [[CX + 40, BODY_BOT - 14], [CX + 110, (BODY_BOT + FOOT_Y) / 2 + 20], [CX + 70, FOOT_Y - 10], 1]),
  walk: (s) => (s < 0 ? [[CX - 40, BODY_BOT - 14], [CX - 84, (BODY_BOT + FOOT_Y) / 2], [CX - 92, FOOT_Y - 24], -1] : [[CX + 40, BODY_BOT - 14], [CX + 84, (BODY_BOT + FOOT_Y) / 2], [CX + 96, FOOT_Y - 10], 1]),
  cross: (s) => (s < 0 ? [[CX - 42, BODY_BOT - 14], [CX - 20, (BODY_BOT + FOOT_Y) / 2], [CX + 40, FOOT_Y - 10], 1] : [[CX + 42, BODY_BOT - 14], [CX + 60, (BODY_BOT + FOOT_Y) / 2], [CX + 56, FOOT_Y - 10], 1]),
  knees: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 110, (BODY_BOT + FOOT_Y) / 2 + 30], [CX + s * 60, FOOT_Y - 10], s],
};
Object.assign(LEGS, {                                  // in the air (storm fall)
  spread: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 128, (BODY_BOT + FOOT_Y) / 2 - 10], [CX + s * 176, FOOT_Y - 70], s],
  airDangle: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * (s < 0 ? 76 : 52), (BODY_BOT + FOOT_Y) / 2 + 6], [CX + s * (s < 0 ? 44 : 66), FOOT_Y - (s < 0 ? 14 : 44)], s],
  airTuck: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 130, BODY_BOT + 30], [CX + s * 84, FOOT_Y - 110], s],
  sit: (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 104, BODY_BOT + 26], [CX + s * 96, FOOT_Y - 60], s],
});
LEGS.dangle = (s) => (s < 0 ? [[CX - 40, BODY_BOT - 14], [CX - 86, BODY_BOT + 96], [CX - 132, FOOT_Y - 70], -1] : [[CX + 40, BODY_BOT - 14], [CX + 92, BODY_BOT + 90], [CX + 62, FOOT_Y - 6], 1]);
LEGS.dangleB = (s) => (s < 0 ? [[CX - 40, BODY_BOT - 14], [CX - 78, BODY_BOT + 100], [CX - 58, FOOT_Y - 6], -1] : [[CX + 40, BODY_BOT - 14], [CX + 112, BODY_BOT + 70], [CX + 150, FOOT_Y - 84], 1]);
LEGS.brace = (s) => [[CX + s * 42, BODY_BOT - 14], [CX + s * 104, (BODY_BOT + FOOT_Y) / 2 - 8], [CX + s * 112, FOOT_Y - 10], s];
LEGS.straddle = (s) => (s < 0 ? [[CX - 40, BODY_BOT - 16], [CX - 118, BODY_BOT + 26], [CX - 104, FOOT_Y - 40], -1] : [[CX + 40, BODY_BOT - 16], [CX + 176, BODY_BOT - 34], [CX + 196, FOOT_Y - 74], 1]);
LEGS.tuck = (s) => (s < 0 ? [[CX - 40, BODY_BOT - 16], [CX - 138, BODY_BOT - 40], [CX - 92, BODY_BOT + 44], -1] : [[CX + 40, BODY_BOT - 16], [CX + 168, BODY_BOT - 62], [CX + 150, BODY_BOT + 34], 1]);
LEGS.runL = (s) => { const [h, k, f, d] = LEGS.run(-s); return [mirror(h), mirror(k), mirror(f), -d]; };
LEGS.walkL = (s) => { const [h, k, f, d] = LEGS.walk(-s); return [mirror(h), mirror(k), mirror(f), -d]; };

// ---------------------------------------------------------------- extension points (kit/horror.js): empty unless a style module fills them
export const EXTRA = { eyes: {}, mouths: {}, under: [], skin: [], over: [], arms: ARMS, legs: LEGS };
export const GEO = { R, CX, CY, BODY_TOP, BODY_BOT, FOOT_Y, INK, LIMB, stroke, hose, headPath, bodyPath, mirror };

// ---------------------------------------------------------------- faces
export const EXPRESSIONS = {
  neutral: { eyes: 'oval', brow: [0, 0], mouth: 'smirk' },
  happy: { eyes: 'arc', brow: [-0.15, 8], mouth: 'grin', cheeks: true },
  shout: { eyes: 'oval', brow: [0.5, -4], mouth: 'shout' },
  surprised: { eyes: 'wide', brow: [-0.25, 16], mouth: 'o' },
  smug: { eyes: 'half', brow: [0.08, 0], browUp: true, mouth: 'smirk' },
  angry: { eyes: 'oval', brow: [0.55, -6], mouth: 'gritted' },
  stunned: { eyes: 'wide', brow: [-0.35, 12], mouth: 'o', dazed: true },
  blink: { eyes: 'closed', brow: [0, 0], mouth: 'smirk' },
  // costume pack: more acting faces
  furious: { eyes: 'glow', brow: [0.7, -10], mouth: 'gritted', flush: 0.8 },
  worried: { eyes: 'oval', brow: [-0.5, 10], mouth: 'wavy' },
  sad: { eyes: 'oval', brow: [-0.45, 6], mouth: 'frown' },
  laugh: { eyes: 'arc', brow: [-0.2, 10], mouth: 'laugh', cheeks: true },
  sleepy: { eyes: 'half', brow: [0, -2], mouth: 'o' },
  // ice trucker's own pair (22 Dec 2026): bawl / bawl2 = crying with streams (swap every 0.12 s), howl = the tallest scream
  bawl: { eyes: 'scrunch', brow: [-0.6, 10], mouth: 'wail', flush: 0.3, streams: 1 },
  bawl2: { eyes: 'scrunch', brow: [-0.68, 13], mouth: 'wail', flush: 0.3, streams: 2 },
  howl: { eyes: 'wide', brow: [-0.42, 18], mouth: 'howl' },
  // big feelings (STANDING_ORDERS §13). cry / cry2 are two wobbles of one sob: swap them ~8 times a second; marks.tears 1..3 runs the tears.
  cry: { eyes: 'squeeze', brow: [-0.6, 8], mouth: 'sob', tears: true, flush: 0.35 },
  cry2: { eyes: 'squeeze', brow: [-0.6, 11], mouth: 'sob2', tears: true, flush: 0.35 },
  scream: { eyes: 'wide', brow: [-0.45, 20], mouth: 'scream' },
  // storm fall (23 Dec 2026): held breath, shivering teeth, seasick, eyes shut in relief, a grin that is really fear
  puffed: { eyes: 'squeeze', brow: [-0.5, 8], mouth: 'puff' }, puffedWide: { eyes: 'wide', brow: [-0.45, 16], mouth: 'puff' },
  shiver: { eyes: 'oval', brow: [-0.5, 12], mouth: 'gritted' },
  queasy: { eyes: 'half', brow: [-0.5, 4], mouth: 'wavy' },
  bliss: { eyes: 'arc', brow: [-0.25, 10], mouth: 'smirk', cheeks: true },
  brave: { eyes: 'oval', brow: [-0.5, 12], mouth: 'grin' },
  // airship rope (23 Dec 2026): seen from behind (no face, hair up the neck); talking: open, round and closed mouths for lip sync; ouch = eyes screwed shut, teeth
  back: { back: true, eyes: 'none', brow: [0, 0], mouth: 'none' },
  talk: { eyes: 'oval', brow: [-0.32, 8], mouth: 'shout' }, talkO: { eyes: 'oval', brow: [-0.32, 8], mouth: 'o' }, talkM: { eyes: 'oval', brow: [-0.32, 6], mouth: 'frown' },
  yell: { eyes: 'oval', brow: [0.6, -4], mouth: 'scream' }, yellM: { eyes: 'oval', brow: [0.6, -6], mouth: 'gritted' }, ouch: { eyes: 'squeeze', brow: [0.3, 2], mouth: 'gritted', flush: 0.3 },
};

function drawEyes(ctx, type, ex, ey, turn) {
  if (EXTRA.eyes[type]) { EXTRA.eyes[type](ctx, ex, ey, turn, EMIT); return; }
  const dx = R * 0.3, w = R * 0.115, h = R * 0.19;
  for (const s of [-1, 1]) {
    const x = ex + s * dx;
    ctx.save();
    if (type === 'oval' || type === 'half') {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, ey, w, h, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - w * 0.3 + turn * w * 0.25, ey - h * 0.42, w * 0.36, 0, Math.PI * 2); ctx.fill();
      if (type === 'half') {          // heavy lid over the top half
        ctx.fillStyle = SKIN; ctx.fillRect(x - w * 1.6, ey - h * 1.5, w * 3.2, h * 1.45);
        ctx.beginPath(); ctx.moveTo(x - w * 1.35, ey - h * 0.02); ctx.lineTo(x + w * 1.35, ey - h * 0.1); stroke(ctx, 8);
      }
    } else if (type === 'arc') {
      ctx.beginPath(); ctx.arc(x, ey + h * 0.35, w * 1.25, Math.PI * 1.12, Math.PI * 1.88); stroke(ctx, 9);
    } else if (type === 'scrunch') {   // bawling: > <
      ctx.beginPath(); ctx.moveTo(x + s * w * 1.3, ey - h * 0.55); ctx.lineTo(x - s * w * 1.1, ey + h * 0.02); ctx.lineTo(x + s * w * 1.3, ey + h * 0.5); stroke(ctx, 9);
    } else if (type === 'squeeze') {        // screwed shut: > on the left, < on the right
      ctx.beginPath(); ctx.moveTo(x + s * w * 1.35, ey - h * 0.62); ctx.lineTo(x - s * w * 1.15, ey + h * 0.05); ctx.lineTo(x + s * w * 1.35, ey + h * 0.6); stroke(ctx, 10);
    } else if (type === 'closed') {
      ctx.beginPath(); ctx.moveTo(x - w * 1.2, ey); ctx.quadraticCurveTo(x, ey + h * 0.35, x + w * 1.2, ey); stroke(ctx, 8);
    } else if (type === 'glow') {      // furious: red glowing eyes (also painted into the emissive map so they bloom)
      for (const c of EMIT ? [ctx, EMIT] : [ctx]) {
        if (c === EMIT) { const g = c.createRadialGradient(x, ey, 0, x, ey, w * 3.2); g.addColorStop(0, 'rgba(255,60,30,0.9)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(x - w * 3.4, ey - w * 3.4, w * 6.8, w * 6.8); }
        c.fillStyle = '#ff2a14'; c.beginPath(); c.ellipse(x, ey, w * 1.25, h * 0.95, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffe08a'; c.beginPath(); c.ellipse(x, ey, w * 0.5, h * 0.42, 0, 0, Math.PI * 2); c.fill();
      }
      ctx.beginPath(); ctx.ellipse(x, ey, w * 1.25, h * 0.95, 0, 0, Math.PI * 2); stroke(ctx, 5);
    } else if (type === 'wide') {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, ey, w * 1.75, h * 1.25, 0, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 6);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + turn * w * 0.5, ey + h * 0.1, w * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + turn * w * 0.5 - w * 0.2, ey - h * 0.08, w * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

const BROW_W = 13, BROW_GAP = 7;
/** Lowest y the cap brim reaches at x (its line plus the brim ellipse sticking out to the right), with its ink. */
function capBrimBottom(x) {
  const line = CY - R * 0.42, bx = CX + R * 0.78, a = R * 0.42, u = (x - bx) / a;
  return line + (Math.abs(u) < 1 ? R * 0.085 * Math.sqrt(1 - u * u) : 0) + 3.5;
}

function drawBrows(ctx, e, ex, ey, cfg = {}) {
  const [tilt, lift] = e.brow, dx = R * 0.3, len = R * 0.25;
  for (const s of [-1, 1]) {
    const up = e.browUp && s === 1 ? 14 : 0;
    let by = ey - R * 0.3 - lift - up - (e.eyes === 'wide' ? R * 0.06 : 0);
    const x0 = ex + s * dx - len / 2, x1 = ex + s * dx + len / 2;
    // tilt > 0: inner ends down (angry); < 0: inner ends up (worried)
    const inner = s === -1 ? x1 : x0, outer = s === -1 ? x0 : x1;
    let yo = by - tilt * len * 0.25, yi = by + tilt * len * 0.45;
    if (cfg.hat === 'cap') {       // brows stay clear of the cap brim (gate 1): push the whole brow down if an end touches it
      const push = Math.max(0, capBrimBottom(outer) + BROW_GAP + BROW_W / 2 - yo, capBrimBottom(inner) + BROW_GAP + BROW_W / 2 - yi);
      yo += push; yi += push;
    }
    ctx.beginPath(); ctx.moveTo(outer, yo); ctx.lineTo(inner, yi); stroke(ctx, BROW_W);
  }
}

function drawGoldTeeth(ctx, x, y, width, height) {
  const gold = ctx.createLinearGradient(0, y, 0, y + height);
  gold.addColorStop(0, '#ffe7a1');
  gold.addColorStop(0.55, '#eab950');
  gold.addColorStop(1, '#ad7328');
  ctx.fillStyle = gold;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.roundRect(x + i * (width + 2), y, width, height, 2.5);
    ctx.fill();
  }
}

function drawMouth(ctx, type, mx, my, goldTeeth) {
  if (EXTRA.mouths[type]) { EXTRA.mouths[type](ctx, mx, my); return; }
  ctx.save();
  const w = R * 0.3;
  if (type === 'smirk') {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.55, my + 2); ctx.quadraticCurveTo(mx + w * 0.05, my + 12, mx + w * 0.6, my - 10); stroke(ctx, 8);
  } else if (type === 'o') {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(mx, my + 4, w * 0.2, w * 0.27, 0, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'grin') {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.8, my - 8); ctx.quadraticCurveTo(mx, my - 2, mx + w * 0.8, my - 8); ctx.quadraticCurveTo(mx, my + w * 0.95, mx - w * 0.8, my - 8); ctx.closePath();
    ctx.fillStyle = INK; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - 12, w * 2, w * 0.3);
    if (goldTeeth) drawGoldTeeth(ctx, mx - w * 0.23, my - 12, w * 0.29, w * 0.3);
    ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, my + w * 0.75, w * 0.4, w * 0.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(mx - w * 0.8, my - 8); ctx.quadraticCurveTo(mx, my - 2, mx + w * 0.8, my - 8); ctx.quadraticCurveTo(mx, my + w * 0.95, mx - w * 0.8, my - 8); stroke(ctx, 6);
  } else if (type === 'sob' || type === 'sob2') {        // a wide wobbling cry: the lower lip shakes between the two
    const k = type === 'sob' ? 1 : -1, D = () => { ctx.beginPath(); ctx.moveTo(mx - w * 0.86, my + w * 0.42); ctx.quadraticCurveTo(mx - w * 0.5, my - w * 0.52, mx, my - w * 0.36); ctx.quadraticCurveTo(mx + w * 0.5, my - w * 0.52, mx + w * 0.86, my + w * 0.42); ctx.quadraticCurveTo(mx + w * 0.5, my + w * (0.74 + 0.2 * k), mx + w * 0.16, my + w * (0.72 - 0.16 * k)); ctx.quadraticCurveTo(mx - w * 0.3, my + w * (0.66 + 0.24 * k), mx - w * 0.86, my + w * 0.42); ctx.closePath(); };
    D(); ctx.fillStyle = INK; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, my + w * 0.62, w * 0.46, w * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w * 0.5, my - w * 0.5, w, w * 0.24); ctx.restore(); D(); stroke(ctx, 6);
  } else if (type === 'scream') {
    const D = () => { ctx.beginPath(); ctx.ellipse(mx, my + w * 0.22, w * 0.8, w * 1.12, 0, 0, Math.PI * 2); };
    D(); ctx.fillStyle = INK; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - w * 0.95, w * 2, w * 0.34); ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, my + w * 1.12, w * 0.55, w * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); D(); stroke(ctx, 6);
  } else if (type === 'puff') {              // cheeks full of held breath, lips pinched shut
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(mx + s * w * 1.12, my - w * 0.12, w * 0.62, w * 0.56, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(240,110,90,0.42)'; ctx.fill(); ctx.beginPath(); ctx.arc(mx + s * w * 1.12, my - w * 0.12, w * 0.6, s > 0 ? -1.1 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI + 1.1); stroke(ctx, 6); }
    ctx.beginPath(); ctx.moveTo(mx - w * 0.26, my + 2); ctx.lineTo(mx + w * 0.26, my + 2); for (const k of [-1, 0, 1]) { ctx.moveTo(mx + k * w * 0.16, my - 7); ctx.lineTo(mx + k * w * 0.16, my + 11); } stroke(ctx, 5);
  } else if (type === 'frown') {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.6, my + 10); ctx.quadraticCurveTo(mx, my - 14, mx + w * 0.6, my + 10); stroke(ctx, 8);
  } else if (type === 'wavy') {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.7, my); for (let i = 1; i <= 6; i++) ctx.lineTo(mx - w * 0.7 + (i / 6) * w * 1.4, my + (i % 2 ? -7 : 7)); stroke(ctx, 6);
  } else if (type === 'laugh') {
    const k = 1.3, D = () => { ctx.beginPath(); ctx.moveTo(mx - w * 0.8 * k, my - 10); ctx.quadraticCurveTo(mx, my - 4, mx + w * 0.8 * k, my - 10); ctx.quadraticCurveTo(mx, my + w * 1.25 * k, mx - w * 0.8 * k, my - 10); ctx.closePath(); };
    D(); ctx.fillStyle = INK; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w * k, my - 14, w * 2 * k, w * 0.32); ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, my + w * 0.95 * k, w * 0.5, w * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); D(); stroke(ctx, 6);
  } else if (type === 'gritted') {
    const gw = w * 1.4, gh = w * 0.5;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(mx - gw / 2, my - gh / 2, gw, gh, gh * 0.4); ctx.fill(); stroke(ctx, 7);
    if (goldTeeth) drawGoldTeeth(ctx, mx - gw * 0.28, my - gh * 0.47, gw * 0.19, gh * 0.47);
    ctx.beginPath(); ctx.moveTo(mx - gw / 2, my); ctx.lineTo(mx + gw / 2, my);
    for (let i = 1; i < 5; i++) { const x = mx - gw / 2 + (gw * i) / 5; ctx.moveTo(x, my - gh / 2); ctx.lineTo(x, my + gh / 2); }
    stroke(ctx, 4);
  } else if (type === 'wail' || type === 'howl') {   // the biggest mouths: a wobbling cry, a tall scream
    const k = type === 'howl' ? 1.18 : 1.05, top = my - w * (type === 'howl' ? 0.62 : 0.35), bot = my + w * (type === 'howl' ? 1.32 : 1.0);
    const P = () => { ctx.beginPath(); if (type === 'howl') ctx.ellipse(mx, (top + bot) / 2, w * 0.82 * k, (bot - top) / 2, 0, 0, Math.PI * 2); else { ctx.moveTo(mx - w * 1.05, my + w * 0.5); ctx.quadraticCurveTo(mx - w * 0.9, top - 2, mx, top); ctx.quadraticCurveTo(mx + w * 0.9, top - 2, mx + w * 1.05, my + w * 0.5); for (let i = 1; i <= 6; i++) ctx.quadraticCurveTo(mx + w * 1.05 - ((i - 0.5) / 6) * w * 2.1, bot + (i % 2 ? -16 : 12), mx + w * 1.05 - (i / 6) * w * 2.1, i === 6 ? my + w * 0.5 : bot - 4); } ctx.closePath(); };
    P(); ctx.fillStyle = INK; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, bot - w * 0.12, w * 0.55, w * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w * 1.1, top - 2, w * 2.2, w * 0.3); if (goldTeeth) drawGoldTeeth(ctx, mx - w * 0.21, top, w * 0.29, w * 0.27); ctx.restore(); P(); stroke(ctx, 6);
  } else if (type === 'shout') {
    ctx.beginPath(); ctx.moveTo(mx - w * 0.75, my - w * 0.2); ctx.quadraticCurveTo(mx, my - w * 0.42, mx + w * 0.75, my - w * 0.2);
    ctx.quadraticCurveTo(mx + w * 0.6, my + w * 1.15, mx, my + w * 1.2); ctx.quadraticCurveTo(mx - w * 0.6, my + w * 1.15, mx - w * 0.75, my - w * 0.2); ctx.closePath();
    ctx.fillStyle = INK; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = PALETTE.tongue; ctx.beginPath(); ctx.ellipse(mx, my + w * 1.05, w * 0.48, w * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - w * 0.45, w * 2, w * 0.28);
    if (goldTeeth) drawGoldTeeth(ctx, mx - w * 0.21, my - w * 0.29, w * 0.29, w * 0.35);
    ctx.restore();
  }
  ctx.restore();
}

/** Tears: a stream down each cheek with fat drops running along it; phase 1..3 moves the drops down. */
function drawTears(ctx, ex, ey, phase = 1) {
  const T2 = Math.PI * 2;
  for (const s of [-1, 1]) {
    const x0 = ex + s * R * 0.36, y0 = ey + R * 0.1, x1 = ex + s * R * 0.56, y1 = CY + R * 0.78, wd = R * 0.075;
    ctx.beginPath(); ctx.moveTo(x0 - wd * 0.5, y0); ctx.quadraticCurveTo(x0 + s * R * 0.16 - wd, (y0 + y1) / 2, x1 - wd, y1); ctx.lineTo(x1 + wd, y1 - 4); ctx.quadraticCurveTo(x0 + s * R * 0.16 + wd, (y0 + y1) / 2, x0 + wd * 0.5, y0); ctx.closePath(); ctx.fillStyle = '#8fdcff'; ctx.fill(); stroke(ctx, 3.5, 'rgba(40,110,170,0.75)');
    for (let i = 0; i < 2; i++) { const u = ((phase - 1) / 3 + i / 2 + (s > 0 ? 0.17 : 0)) % 1, x = x0 + (x1 - x0) * u + s * R * 0.05 * Math.sin(u * Math.PI), y = y0 + (y1 - y0) * u + 8, r = R * (0.055 + 0.05 * u); ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.quadraticCurveTo(x + r * 1.5, y, x, y + r); ctx.quadraticCurveTo(x - r * 1.5, y, x, y - r * 2); ctx.closePath(); ctx.fillStyle = '#d4f3ff'; ctx.fill(); stroke(ctx, 3.5, 'rgba(40,110,170,0.9)'); }
  }
}

function drawNose(ctx, nx, ny, turn) {
  const d = turn >= 0 ? 1 : -1;
  ctx.beginPath(); ctx.moveTo(nx - d * 4, ny - 16); ctx.quadraticCurveTo(nx + d * 16, ny + 2, nx - d * 4, ny + 8); stroke(ctx, 6);
}

// ---------------------------------------------------------------- outfits
function drawBodyPattern(ctx, cfg) {
  ctx.save(); bodyPath(ctx); ctx.clip();
  const p = cfg.pattern || [];
  if (p.includes('stripes')) {
    ctx.fillStyle = cfg.patternColor || 'rgba(255,255,255,0.35)';
    for (let y = BODY_TOP + 40; y < BODY_BOT; y += 44) ctx.fillRect(0, y, CARD_W, 16);
  }
  if (p.includes('pinstripe')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
    for (let x = CX - 140; x < CX + 140; x += 22) { ctx.beginPath(); ctx.moveTo(x, BODY_TOP); ctx.lineTo(x, BODY_BOT); ctx.stroke(); }
  }
  if (p.includes('vest')) {
    ctx.fillStyle = PALETTE.shirt;
    ctx.beginPath(); ctx.moveTo(CX - 46, BODY_TOP); ctx.lineTo(CX, BODY_TOP + 120); ctx.lineTo(CX + 46, BODY_TOP); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(CX - 46, BODY_TOP); ctx.lineTo(CX, BODY_TOP + 120); ctx.lineTo(CX + 46, BODY_TOP); stroke(ctx, 5);
  }
  if (p.includes('hivis')) {
    // a hi-vis safety vest over the shirt: two orange panels with a gap down the middle, white reflective bands
    const vc = cfg.vestColor || '#ff7a1a';
    ctx.fillStyle = vc;
    ctx.fillRect(0, BODY_TOP, CX - 26, CARD_H); ctx.fillRect(CX + 26, BODY_TOP, CARD_W, CARD_H);
    ctx.fillStyle = '#f4f6f8';
    for (const y of [BODY_TOP + 150, BODY_TOP + 230]) { ctx.fillRect(0, y, CX - 26, 18); ctx.fillRect(CX + 26, y, CARD_W, 18); }
    for (const x of [CX - 26, CX + 26]) { ctx.beginPath(); ctx.moveTo(x, BODY_TOP); ctx.lineTo(x, BODY_BOT); stroke(ctx, 4, 'rgba(26,26,31,0.7)'); }
  }
  if (p.includes('collar') || p.includes('tie')) {
    ctx.fillStyle = PALETTE.shirt;
    ctx.beginPath(); ctx.moveTo(CX - 40, BODY_TOP + 4); ctx.lineTo(CX, BODY_TOP + 46); ctx.lineTo(CX + 40, BODY_TOP + 4); ctx.lineTo(CX, BODY_TOP - 10); ctx.closePath(); ctx.fill(); stroke(ctx, 5);
  }
  if (p.includes('tie')) {
    ctx.fillStyle = cfg.tie || PALETTE.tieRed;
    ctx.beginPath(); ctx.moveTo(CX - 12, BODY_TOP + 34); ctx.lineTo(CX + 12, BODY_TOP + 34); ctx.lineTo(CX + 20, BODY_TOP + 160); ctx.lineTo(CX, BODY_TOP + 184); ctx.lineTo(CX - 20, BODY_TOP + 160); ctx.closePath(); ctx.fill(); stroke(ctx, 5);
  }
  if (p.includes('buttons')) {
    ctx.beginPath(); ctx.moveTo(CX, BODY_TOP + 40); ctx.lineTo(CX, BODY_BOT); stroke(ctx, 4, 'rgba(26,26,31,0.6)');
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(CX + 18, BODY_TOP + 80 + i * 62, 10, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 4); }
  }
  if (p.includes('belt')) { ctx.fillStyle = INK; ctx.fillRect(0, BODY_BOT - 70, CARD_W, 16); ctx.fillStyle = PALETTE.hatYellow; ctx.fillRect(CX - 14, BODY_BOT - 74, 28, 24); }
  if (p.includes('watch chain')) {
    const cy = BODY_TOP + 130;
    const dx = 105;
    const sag = 45;
    ctx.beginPath();
    ctx.moveTo(CX - 40, cy);
    ctx.quadraticCurveTo(CX + 13, cy + 2 * sag, CX + 65, cy - 2);
    stroke(ctx, 13, '#4d302e');
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const x = CX - 40 + t * dx;
      const y = cy + sag * 4 * t * (1 - t);
      const angle = Math.atan2(4 * sag * (1 - 2 * t), dx);
      ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 5.7 : 6.6, 3.7, angle, 0, 2 * Math.PI);
      stroke(ctx, 3.5, i % 2 ? '#dda951' : '#ffe093');
    }
    ctx.beginPath(); ctx.arc(CX - 40, cy - 1, 7.7, 0, 2 * Math.PI);
    ctx.fillStyle = '#f4ca71'; ctx.fill(); stroke(ctx, 2.5, '#664236');
    ctx.beginPath(); ctx.moveTo(CX + 48, cy + 1); ctx.lineTo(CX + 80, cy - 6);
    stroke(ctx, 6, '#3d2943');
  }
  ctx.restore();
}

function drawHair(ctx, cfg, singed) {
  const top = CY - R;
  if (singed) {                       // frizzy dark tuft + a curl of smoke
    ctx.beginPath(); let x = CX - 72; ctx.moveTo(x, top + 22);
    for (let i = 0; i < 12; i++) { x += 12; ctx.lineTo(x, top - 6 - (i % 2 ? 24 : 0) - Math.abs(Math.sin(i * 1.7)) * 6); }
    ctx.lineTo(CX + 72, top + 22); ctx.closePath(); ctx.fillStyle = PALETTE.soot; ctx.fill(); stroke(ctx, 5);
    ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(CX + R * 0.95, top + 40, 14, Math.PI * 0.2, Math.PI * 1.6); ctx.moveTo(CX + R * 1.12, top + 6); ctx.arc(CX + R * 1.02, top + 8, 10, 0, Math.PI * 1.4); stroke(ctx, 6, '#8a8f9c'); ctx.globalAlpha = 1;
    return;
  }
  const hc = cfg.hairColor || PALETTE.hair;
  if (cfg.hair === 'sidepart') {      // an Indian side parting: thick, combed over, short sideburns (milk packet, 24 Dec 2026)
    ctx.beginPath(); ctx.moveTo(CX - R * 0.99, CY - R * 0.14); ctx.bezierCurveTo(CX - R * 1.05, CY - R * 0.66, CX - R * 0.9, CY - R * 1.02, CX - R * 0.46, CY - R * 1.1);
    ctx.bezierCurveTo(CX - R * 0.22, CY - R * 1.42, CX + R * 0.56, CY - R * 1.46, CX + R * 0.9, CY - R * 1.02); ctx.bezierCurveTo(CX + R * 1.04, CY - R * 0.74, CX + R * 1.05, CY - R * 0.42, CX + R * 0.99, CY - R * 0.14);
    ctx.lineTo(CX + R * 0.92, CY + R * 0.1); ctx.lineTo(CX + R * 0.83, CY - R * 0.08); ctx.quadraticCurveTo(CX + R * 0.84, CY - R * 0.36, CX + R * 0.68, CY - R * 0.54); ctx.bezierCurveTo(CX + R * 0.34, CY - R * 0.6, CX - R * 0.1, CY - R * 0.68, CX - R * 0.42, CY - R * 0.96);
    ctx.bezierCurveTo(CX - R * 0.5, CY - R * 0.74, CX - R * 0.64, CY - R * 0.6, CX - R * 0.8, CY - R * 0.52); ctx.quadraticCurveTo(CX - R * 0.88, CY - R * 0.32, CX - R * 0.83, CY - R * 0.08); ctx.lineTo(CX - R * 0.92, CY + R * 0.1); ctx.closePath(); inkFill(ctx, hc, 7);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.44, CY - R * 1.1); ctx.quadraticCurveTo(CX - R * 0.46, CY - R * 1.0, CX - R * 0.42, CY - R * 0.96); stroke(ctx, 5, 'rgba(255,224,196,0.85)');
    for (const [x0, y0, x1, y1, x2, y2] of [[-0.32, -1.04, 0.24, -1.34, 0.82, -1.08], [-0.26, -0.92, 0.3, -1.14, 0.9, -0.84], [-0.04, -0.78, 0.36, -0.9, 0.84, -0.66]]) { ctx.beginPath(); ctx.moveTo(CX + R * x0, CY + R * y0); ctx.quadraticCurveTo(CX + R * x1, CY + R * y1, CX + R * x2, CY + R * y2); stroke(ctx, 5, 'rgba(150,130,150,0.55)'); }
    ctx.beginPath(); ctx.moveTo(CX - R * 0.62, CY - R * 0.98); ctx.quadraticCurveTo(CX - R * 0.92, CY - R * 0.74, CX - R * 0.98, CY - R * 0.34); stroke(ctx, 5, 'rgba(150,130,150,0.45)');
  } else if (cfg.hair === 'quiff') {         // a tall swept-up golden quiff; marks.hair 'none' leaves it to a prop (blown back, combed)
    ctx.beginPath(); ctx.moveTo(CX - R * 0.9, CY - R * 0.34); ctx.bezierCurveTo(CX - R * 1.12, CY - R * 1.0, CX - R * 0.7, CY - R * 1.5, CX - R * 0.1, CY - R * 1.62);
    ctx.bezierCurveTo(CX + R * 0.6, CY - R * 1.95, CX + R * 1.2, CY - R * 1.5, CX + R * 0.86, CY - R * 1.12); ctx.bezierCurveTo(CX + R * 1.02, CY - R * 0.9, CX + R * 0.96, CY - R * 0.6, CX + R * 0.88, CY - R * 0.36);
    ctx.quadraticCurveTo(CX + R * 0.5, CY - R * 0.74, CX, CY - R * 0.66); ctx.quadraticCurveTo(CX - R * 0.5, CY - R * 0.7, CX - R * 0.9, CY - R * 0.34); ctx.closePath(); inkFill(ctx, hc, 7);
    for (const [a, b, c, d, e2, f] of [[-0.62, -0.74, -0.5, -1.3, 0.2, -1.42], [-0.2, -0.78, 0.0, -1.2, 0.62, -1.36], [0.3, -0.8, 0.45, -1.0, 0.8, -1.08]]) { ctx.beginPath(); ctx.moveTo(CX + R * a, CY + R * b); ctx.quadraticCurveTo(CX + R * c, CY + R * d, CX + R * e2, CY + R * f); stroke(ctx, 6, 'rgba(90,50,10,0.55)'); }
    ctx.beginPath(); ctx.moveTo(CX - R * 0.3, CY - R * 1.42); ctx.quadraticCurveTo(CX + R * 0.2, CY - R * 1.62, CX + R * 0.62, CY - R * 1.52); stroke(ctx, 9, 'rgba(255,255,255,0.6)');
  } else if (cfg.hair === 'spiky') {
    ctx.beginPath(); ctx.moveTo(CX - R * 0.92, CY - R * 0.3);
    for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.06 + (i / 9) * 0.88), rr = i % 2 ? R * 1.02 : R * 1.38; ctx.lineTo(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr); }
    ctx.lineTo(CX + R * 0.92, CY - R * 0.3); ctx.quadraticCurveTo(CX, CY - R * 0.62, CX - R * 0.92, CY - R * 0.3); ctx.closePath(); inkFill(ctx, hc, 6);
  } else if (cfg.hair === 'bob') {
    ctx.beginPath(); ctx.moveTo(CX - R * 0.84, CY + R * 0.3); ctx.lineTo(CX - R * 0.74, CY - R * 0.36); ctx.quadraticCurveTo(CX, CY - R * 0.56, CX + R * 0.74, CY - R * 0.36); ctx.lineTo(CX + R * 0.84, CY + R * 0.3);
    ctx.arc(CX, CY, R * 1.05, Math.atan2(0.3, 0.84), Math.PI - Math.atan2(0.3, 0.84), true); ctx.closePath(); inkFill(ctx, hc, 6);
  } else if (cfg.hair === 'updo') {       // centre parting, a bun on top, ringlets over the ears (19th century)
    ctx.beginPath(); ctx.arc(CX, CY - R * 1.12, R * 0.34, 0, Math.PI * 2); inkFill(ctx, hc, 6);
    ctx.beginPath(); ctx.moveTo(CX - R * 1.0, CY + R * 0.16); ctx.quadraticCurveTo(CX - R * 0.86, CY - R * 0.46, CX, CY - R * 0.74); ctx.quadraticCurveTo(CX + R * 0.86, CY - R * 0.46, CX + R * 1.0, CY + R * 0.16);
    ctx.arc(CX, CY, R * 1.05, 0.12, Math.PI - 0.12, true); ctx.closePath(); inkFill(ctx, hc, 6);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(CX + sd * R * (1.0 - i * 0.03), CY + R * (0.12 + i * 0.24), R * (0.17 - i * 0.02), R * 0.15, sd * 0.35, 0, Math.PI * 2); inkFill(ctx, hc, 5); }
    ctx.beginPath(); ctx.moveTo(CX, CY - R * 0.76); ctx.lineTo(CX, CY - R * 0.98); stroke(ctx, 4, 'rgba(0,0,0,0.35)');
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + sd * R * 0.2, CY - R * 0.86); ctx.quadraticCurveTo(CX + sd * R * 0.66, CY - R * 0.72, CX + sd * R * 0.86, CY - R * 0.24); stroke(ctx, 4, 'rgba(255,255,255,0.2)'); }
  } else if (cfg.hair === 'waves' || cfg.hair === 'wavesUp') {       // 1940s shoulder curls; wavesUp: the same hair streaming upward (falling)
    const up = cfg.hair === 'wavesUp', shine = 'rgba(255,255,255,0.22)';
    if (up) { ctx.beginPath(); ctx.moveTo(CX - R * 0.98, CY - R * 0.05); const n = 7; for (let i = 0; i <= n; i++) { const u = i / n, x = CX + (u * 2 - 1) * R * 1.02, h = R * (1.42 + 0.34 * Math.sin(i * 2.3 + 0.6)); ctx.quadraticCurveTo(x - R * 0.2, CY - h * 0.9, x + R * 0.05 * Math.sin(i * 1.9), CY - h * (0.72 + 0.3 * Math.sin(u * Math.PI))); if (i < n) ctx.quadraticCurveTo(x + R * 0.16, CY - R * 1.05, x + R * 0.13, CY - R * 0.98); } ctx.lineTo(CX + R * 0.98, CY - R * 0.05); ctx.quadraticCurveTo(CX + R * 0.62, CY - R * 0.66, CX, CY - R * 0.6); ctx.quadraticCurveTo(CX - R * 0.62, CY - R * 0.66, CX - R * 0.98, CY - R * 0.05); ctx.closePath(); inkFill(ctx, hc, 6); }
    else {
      for (const sd of [-1, 1]) for (const [x, y, q] of [[1.0, -0.2, 0.27], [1.09, 0.18, 0.28], [1.04, 0.55, 0.27], [0.84, 0.83, 0.23]]) { ctx.beginPath(); ctx.arc(CX + sd * R * x, CY + R * y, R * q, 0, TAU2); inkFill(ctx, hc, 6); ctx.beginPath(); ctx.arc(CX + sd * R * x, CY + R * y, R * q * 0.5, 0.4, 3.6); stroke(ctx, 4, shine); }
      ctx.beginPath(); ctx.moveTo(CX - R * 1.02, CY + R * 0.12); ctx.bezierCurveTo(CX - R * 1.2, CY - R * 1.42, CX + R * 1.2, CY - R * 1.42, CX + R * 1.02, CY + R * 0.12); ctx.quadraticCurveTo(CX + R * 0.86, CY - R * 0.5, CX + R * 0.2, CY - R * 0.64); ctx.quadraticCurveTo(CX - R * 0.6, CY - R * 0.62, CX - R * 1.02, CY + R * 0.12); ctx.closePath(); inkFill(ctx, hc, 6);
      ctx.beginPath(); ctx.moveTo(CX - R * 0.7, CY - R * 0.72); ctx.quadraticCurveTo(CX - R * 0.2, CY - R * 1.02, CX + R * 0.5, CY - R * 0.86); stroke(ctx, 6, shine); }
  } else if (cfg.hair === 'bald') {
    ctx.beginPath(); ctx.arc(CX - R * 0.3, CY - R * 0.62, R * 0.2, Math.PI * 1.1, Math.PI * 1.6); stroke(ctx, 7, 'rgba(255,255,255,0.7)');
  } else if (cfg.hair === 'tuft') {
    ctx.beginPath(); ctx.moveTo(CX - 18, top + 6); ctx.quadraticCurveTo(CX - 30, top - 30, CX - 4, top - 34);
    ctx.moveTo(CX + 2, top + 4); ctx.quadraticCurveTo(CX + 4, top - 36, CX + 30, top - 30); stroke(ctx, 8);
  } else if (cfg.hair === 'part') {
    ctx.save(); headPath(ctx); ctx.clip();
    ctx.fillStyle = cfg.hairColor || PALETTE.hair; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(CARD_W, 0); ctx.lineTo(CARD_W, CY - R * 0.62);
    for (let i = 0; i <= 10; i++) ctx.lineTo(CARD_W - (i / 10) * CARD_W, CY - R * 0.62 + Math.sin(i * 1.4) * 8 - (i > 6 ? 10 : 0));
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(CX - R * 0.35, top + 4); ctx.lineTo(CX - R * 0.25, CY - R * 0.66); stroke(ctx, 5, '#555');
    ctx.restore();
  } else if (cfg.hair === 'curls') {
    ctx.fillStyle = cfg.hairColor || PALETTE.hair;
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.15 + (i / 6) * 0.7); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 0.97, CY + Math.sin(a) * R * 0.97, 24, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawHat(ctx, cfg) {
  // hats hug the skull (the card keeps 40 px of headroom), brims may stick out sideways
  const col = cfg.hatColor || PALETTE.hatYellow;
  const line = cfg.hat === 'cap' ? CY - R * 0.42 : CY - R * 0.36;
  if (cfg.hat !== 'cap' && cfg.hat !== 'hardhat') return;
  ctx.save(); headPath(ctx); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(0, 0, CARD_W, line);
  if (cfg.hat === 'hardhat') { ctx.beginPath(); ctx.moveTo(CX, 0); ctx.lineTo(CX, line); stroke(ctx, 7); ctx.beginPath(); ctx.moveTo(CX - R * 0.5, line); ctx.quadraticCurveTo(CX - R * 0.45, CY - R * 0.9, CX - R * 0.1, CY - R * 0.98); stroke(ctx, 4, 'rgba(255,255,255,0.7)'); }
  ctx.restore();
  // re-ink the skull edge over the hat, then the brim
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CARD_W, line + 1); ctx.clip(); headPath(ctx); stroke(ctx, 6); ctx.restore();
  if (cfg.hat === 'cap') {
    ctx.beginPath(); ctx.moveTo(CX - R * 0.92, line); ctx.lineTo(CX + R * 0.6, line); stroke(ctx, 7);
    ctx.beginPath(); ctx.ellipse(CX + R * 0.78, line, R * 0.42, R * 0.085, -0.05, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 7);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(CX, CY - R + 4, 9, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 4);
  } else if (cfg.hat === 'hardhat') {
    ctx.beginPath(); ctx.ellipse(CX, line, R * 1.1, R * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 7);
  }
}

/** marks.soot 2: the whole face and body black with soot, so only the white eyes and teeth show. */
function drawBlack(ctx) {
  for (const path of [() => bodyPath(ctx), () => headPath(ctx)]) { ctx.save(); path(); ctx.clip(); ctx.fillStyle = 'rgba(34,30,36,0.86)'; ctx.fillRect(0, 0, CARD_W, CARD_H); ctx.restore(); }
  ctx.save(); headPath(ctx); ctx.clip(); ctx.fillStyle = 'rgba(120,110,116,0.3)'; for (const [x, y, r] of [[-0.45, -0.2, 0.3], [0.5, 0.35, 0.24], [-0.1, 0.7, 0.3]]) { ctx.beginPath(); ctx.ellipse(CX + R * x, CY + R * y, R * r * 1.3, R * r, 0.5, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
/** marks.coffee: brown splashes over the face and chest with drips. */
function drawCoffee(ctx) {
  ctx.fillStyle = '#6b3d1c';
  for (const [clip, list] of [[() => headPath(ctx), [[-0.5, -0.32, 0.24], [0.42, -0.42, 0.2], [0.62, 0.2, 0.17], [-0.62, 0.34, 0.2], [0.05, 0.78, 0.18]]], [() => bodyPath(ctx), [[-0.2, 1.1, 0.24], [0.24, 1.35, 0.18], [-0.05, 1.7, 0.13]]]]) { ctx.save(); clip(); ctx.clip(); for (const [x, y, r] of list) { ctx.beginPath(); ctx.ellipse(CX + R * x, CY + R * y, R * r * 1.2, R * r * 0.85, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.roundRect(CX + R * x - 7, CY + R * y, 14, R * r * 2.1, 7); ctx.fill(); } ctx.restore(); }
}
function drawSoot(ctx) {
  ctx.save(); headPath(ctx); ctx.clip();
  for (const [x, y, r] of [[CX - R * 0.55, CY + R * 0.25, R * 0.26], [CX + R * 0.45, CY - R * 0.48, R * 0.22], [CX + R * 0.6, CY + R * 0.5, R * 0.16]]) {
    const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    g.addColorStop(0, 'rgba(43,37,48,0.62)'); g.addColorStop(1, 'rgba(43,37,48,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- costume and face pack (from the Ricks Clips study, 20 Dec 2026)
// Tall hats sit on the head and rise into the card's headroom (PAD); mustaches, beards and glasses go on the face; sweat drops,
// a red flush and glowing furious eyes are marks/expressions. Colours: cfg.hatColor, cfg.hatBand, cfg.hairColor, cfg.skin, cfg.accent.
const TAU2 = Math.PI * 2;
export const TALL_HATS = ['tophat', 'bowler', 'fedora', 'police', 'captain', 'cowboy', 'helmet', 'samurai', 'pirate', 'chef', 'beanie', 'crown', 'beret', 'ushanka', 'bonnet', 'pillbox', 'nurse', 'dixie', 'flight', 'pagdi'];
let SKIN = PALETTE.head, EMIT = null, BACKVIEW = false;
const inkFill = (ctx, fill, w = 7) => { ctx.fillStyle = fill; ctx.fill(); stroke(ctx, w); };
const star = (ctx, x, y, r, fill) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); inkFill(ctx, fill, 3); };
/** The back of a head: cropped hair to the nape and two ears (expression `back`). */
function drawNape(ctx, cfg) {
  const c = cfg.hairColor || PALETTE.hair; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(CX + s * R * 0.99, CY + R * 0.12, R * 0.12, R * 0.19, 0, 0, TAU2); inkFill(ctx, SKIN, 6); }
  ctx.save(); headPath(ctx); ctx.clip(); ctx.beginPath(); ctx.moveTo(CX - R * 1.1, CY - R * 1.1); ctx.lineTo(CX + R * 1.1, CY - R * 1.1); ctx.lineTo(CX + R * 1.0, CY + R * 0.28); ctx.quadraticCurveTo(CX + R * 0.5, CY + R * 0.74, CX, CY + R * 0.66); ctx.quadraticCurveTo(CX - R * 0.5, CY + R * 0.74, CX - R * 1.0, CY + R * 0.28); ctx.closePath(); inkFill(ctx, c, 5);
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(CX + i * R * 0.2, CY + R * 0.12); ctx.lineTo(CX + i * R * 0.18, CY + R * 0.5); stroke(ctx, 4, 'rgba(0,0,0,0.22)'); } ctx.restore();
}
function drawTallHat(ctx, cfg) {
  const k = cfg.hat, band = cfg.hatBand;
  if (k === 'tophat' || k === 'fedora' || k === 'bowler') {
    const c = cfg.hatColor || (k === 'fedora' ? '#5a4632' : '#1f1f27'), by = CY - R * 0.66;
    if (k === 'tophat') { ctx.beginPath(); ctx.moveTo(CX - R * 0.5, by); ctx.lineTo(CX - R * 0.55, by - R * 1.06); ctx.quadraticCurveTo(CX, by - R * 1.14, CX + R * 0.55, by - R * 1.06); ctx.lineTo(CX + R * 0.5, by); ctx.closePath(); inkFill(ctx, c); }
    else if (k === 'bowler') { ctx.beginPath(); ctx.moveTo(CX - R * 0.66, by); ctx.bezierCurveTo(CX - R * 0.7, by - R * 0.85, CX + R * 0.7, by - R * 0.85, CX + R * 0.66, by); ctx.closePath(); inkFill(ctx, c); }
    else { ctx.beginPath(); ctx.moveTo(CX - R * 0.6, by); ctx.lineTo(CX - R * 0.52, by - R * 0.6); ctx.quadraticCurveTo(CX - R * 0.2, by - R * 0.72, CX, by - R * 0.55); ctx.quadraticCurveTo(CX + R * 0.2, by - R * 0.72, CX + R * 0.52, by - R * 0.6); ctx.lineTo(CX + R * 0.6, by); ctx.closePath(); inkFill(ctx, c); }
    const bh = k === 'tophat' ? R * 0.2 : R * 0.15; ctx.beginPath(); ctx.rect(CX - R * (k === 'tophat' ? 0.5 : 0.62), by - bh - R * 0.05, R * (k === 'tophat' ? 1.0 : 1.24), bh); inkFill(ctx, band || (k === 'fedora' ? '#2a2018' : '#b3262b'), 5);
    ctx.beginPath(); ctx.ellipse(CX, by, R * (k === 'fedora' ? 1.08 : k === 'bowler' ? 0.88 : 0.92), R * 0.12, k === 'fedora' ? -0.05 : 0, 0, TAU2); inkFill(ctx, c);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.36, by - R * 0.35); ctx.lineTo(CX - R * 0.38, by - R * (k === 'tophat' ? 0.95 : 0.55)); stroke(ctx, 7, 'rgba(255,255,255,0.16)');
  } else if (k === 'police' || k === 'captain') {
    const crown = cfg.hatColor || (k === 'police' ? '#22306a' : '#f4f4f0'), by = CY - R * 0.5;
    ctx.beginPath(); ctx.moveTo(CX - R * 0.74, by - R * 0.24); ctx.lineTo(CX - R * 0.95, by - R * 0.62); ctx.quadraticCurveTo(CX, by - R * 0.86, CX + R * 0.95, by - R * 0.62); ctx.lineTo(CX + R * 0.74, by - R * 0.24); ctx.closePath(); inkFill(ctx, crown);
    ctx.beginPath(); ctx.rect(CX - R * 0.76, by - R * 0.27, R * 1.52, R * 0.28); inkFill(ctx, band || '#141418', 6);
    if (k === 'captain') { ctx.beginPath(); ctx.moveTo(CX - R * 0.7, by - R * 0.13); ctx.lineTo(CX + R * 0.7, by - R * 0.13); stroke(ctx, 6, '#e8b840'); }
    ctx.beginPath(); ctx.ellipse(CX + R * 0.12, by + R * 0.02, R * 0.66, R * 0.13, 0.04, 0, Math.PI); inkFill(ctx, '#141418', 5);
    if (k === 'police') star(ctx, CX, by - R * 0.42, R * 0.15, '#f2c230');
    else { ctx.beginPath(); ctx.arc(CX, by - R * 0.42, R * 0.12, 0, TAU2); inkFill(ctx, '#e8b840', 4); ctx.beginPath(); ctx.moveTo(CX, by - R * 0.52); ctx.lineTo(CX, by - R * 0.32); ctx.moveTo(CX - R * 0.07, by - R * 0.38); ctx.quadraticCurveTo(CX, by - R * 0.3, CX + R * 0.07, by - R * 0.38); stroke(ctx, 3, '#7a5a10'); }
  } else if (k === 'cowboy') {
    const c = cfg.hatColor || '#9a6a36', by = CY - R * 0.6;
    ctx.beginPath(); ctx.moveTo(CX - R * 0.56, by); ctx.lineTo(CX - R * 0.6, by - R * 0.66); ctx.quadraticCurveTo(CX - R * 0.3, by - R * 0.78, CX, by - R * 0.6); ctx.quadraticCurveTo(CX + R * 0.3, by - R * 0.78, CX + R * 0.6, by - R * 0.66); ctx.lineTo(CX + R * 0.56, by); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.rect(CX - R * 0.57, by - R * 0.2, R * 1.14, R * 0.14); inkFill(ctx, band || '#3a2414', 5);
    ctx.beginPath(); ctx.moveTo(CX - R * 1.32, by - R * 0.32); ctx.quadraticCurveTo(CX - R * 1.1, by + R * 0.12, CX, by + R * 0.1); ctx.quadraticCurveTo(CX + R * 1.1, by + R * 0.12, CX + R * 1.32, by - R * 0.32); ctx.quadraticCurveTo(CX + R * 1.0, by - R * 0.06, CX, by - R * 0.06); ctx.quadraticCurveTo(CX - R * 1.0, by - R * 0.06, CX - R * 1.32, by - R * 0.32); ctx.closePath(); inkFill(ctx, c);
  } else if (k === 'helmet' || k === 'samurai') {
    const c = cfg.hatColor || (k === 'helmet' ? '#5f6b3c' : '#2a2833'), by = CY - R * 0.36;
    if (k === 'samurai') for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * R * 0.86, by - R * 0.1); ctx.lineTo(CX + s * R * 1.32, by + R * 0.42); ctx.lineTo(CX + s * R * 1.12, by + R * 0.56); ctx.lineTo(CX + s * R * 0.9, by + R * 0.3); ctx.closePath(); inkFill(ctx, c); for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(CX + s * R * (0.88 + 0.12 * i), by + R * 0.12 * i); ctx.lineTo(CX + s * R * (1.08 + 0.1 * i), by + R * (0.05 + 0.15 * i)); stroke(ctx, 4, '#c8302a'); } }
    ctx.beginPath(); ctx.moveTo(CX - R * 1.02, by); ctx.bezierCurveTo(CX - R * 1.05, by - R * 1.0, CX + R * 1.05, by - R * 1.0, CX + R * 1.02, by); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.ellipse(CX, by, R * (k === 'helmet' ? 1.16 : 1.04), R * 0.1, 0, 0, TAU2); inkFill(ctx, c, 6);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.55, by - R * 0.55); ctx.quadraticCurveTo(CX - R * 0.4, by - R * 0.74, CX - R * 0.1, by - R * 0.76); stroke(ctx, 6, 'rgba(255,255,255,0.22)');
    if (k === 'samurai') { ctx.beginPath(); ctx.moveTo(CX, by - R * 0.62); ctx.bezierCurveTo(CX - R * 0.5, by - R * 0.8, CX - R * 0.75, by - R * 1.2, CX - R * 0.6, by - R * 1.45); ctx.bezierCurveTo(CX - R * 0.55, by - R * 1.05, CX - R * 0.2, by - R * 0.85, CX, by - R * 0.8); ctx.bezierCurveTo(CX + R * 0.2, by - R * 0.85, CX + R * 0.55, by - R * 1.05, CX + R * 0.6, by - R * 1.45); ctx.bezierCurveTo(CX + R * 0.75, by - R * 1.2, CX + R * 0.5, by - R * 0.8, CX, by - R * 0.62); ctx.closePath(); inkFill(ctx, '#e8b840', 4); }
  } else if (k === 'pirate') {
    const c = cfg.hatColor || '#1d1b22', by = CY - R * 0.5;
    ctx.beginPath(); ctx.moveTo(CX - R * 1.18, by - R * 0.18); ctx.quadraticCurveTo(CX - R * 0.8, by - R * 1.0, CX, by - R * 0.98); ctx.quadraticCurveTo(CX + R * 0.8, by - R * 1.0, CX + R * 1.18, by - R * 0.18); ctx.quadraticCurveTo(CX + R * 0.6, by - R * 0.42, CX, by + R * 0.06); ctx.quadraticCurveTo(CX - R * 0.6, by - R * 0.42, CX - R * 1.18, by - R * 0.18); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.moveTo(CX - R * 1.05, by - R * 0.22); ctx.quadraticCurveTo(CX - R * 0.55, by - R * 0.4, CX, by - R * 0.04); ctx.quadraticCurveTo(CX + R * 0.55, by - R * 0.4, CX + R * 1.05, by - R * 0.22); stroke(ctx, 6, '#e8b840');
    if (cfg.skull === false) { const sx = CX + R * 0.62, sy = by - R * 0.3; ctx.beginPath(); ctx.arc(sx, sy, R * 0.13, 0, TAU2); inkFill(ctx, cfg.cockade || '#c8302a', 4); ctx.beginPath(); ctx.arc(sx, sy, R * 0.055, 0, TAU2); ctx.fillStyle = '#f4f2ea'; ctx.fill(); } else {
  const sx = CX, sy = by - R * 0.55; ctx.beginPath(); ctx.arc(sx, sy, R * 0.12, 0, TAU2); inkFill(ctx, '#f4f2ea', 3); ctx.fillStyle = INK; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(sx + s * R * 0.045, sy - R * 0.01, R * 0.03, 0, TAU2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(sx - R * 0.16, sy + R * 0.14); ctx.lineTo(sx + R * 0.16, sy + R * 0.24); ctx.moveTo(sx + R * 0.16, sy + R * 0.14); ctx.lineTo(sx - R * 0.16, sy + R * 0.24); stroke(ctx, 4, '#f4f2ea'); }
    if (cfg.feather !== false) { ctx.beginPath(); ctx.moveTo(CX + R * 0.5, by - R * 0.7); ctx.bezierCurveTo(CX + R * 0.2, by - R * 1.5, CX - R * 0.6, by - R * 1.55, CX - R * 0.9, by - R * 1.2); ctx.bezierCurveTo(CX - R * 0.4, by - R * 1.25, CX + R * 0.1, by - R * 1.15, CX + R * 0.5, by - R * 0.7); inkFill(ctx, cfg.accent || '#f4f2ea', 4); }
  } else if (k === 'chef') {
    const by = CY - R * 0.55; ctx.beginPath(); ctx.rect(CX - R * 0.7, by - R * 0.34, R * 1.4, R * 0.36); inkFill(ctx, '#f8f8f4', 6);
    ctx.beginPath(); for (const [x, y, r] of [[-0.55, -0.62, 0.36], [-0.18, -0.85, 0.42], [0.22, -0.82, 0.4], [0.56, -0.6, 0.34]]) { ctx.moveTo(CX + R * (x + r), by + R * y); ctx.arc(CX + R * x, by + R * y, R * r, 0, TAU2); } inkFill(ctx, '#f8f8f4', 6);
    ctx.beginPath(); ctx.rect(CX - R * 0.66, by - R * 0.6, R * 1.32, R * 0.3); ctx.fillStyle = '#f8f8f4'; ctx.fill();
  } else if (k === 'beanie') {
    const c = cfg.hatColor || '#c8302a', by = CY - R * 0.42;
    ctx.beginPath(); ctx.moveTo(CX - R * 0.98, by); ctx.bezierCurveTo(CX - R * 1.0, by - R * 0.85, CX + R * 1.0, by - R * 0.85, CX + R * 0.98, by); ctx.closePath(); inkFill(ctx, c);
    ctx.save(); ctx.clip(); for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(CX + i * R * 0.16, by); ctx.lineTo(CX + i * R * 0.13, by - R * 0.8); stroke(ctx, 3, 'rgba(0,0,0,0.18)'); } ctx.restore();
    ctx.beginPath(); ctx.roundRect(CX - R * 1.02, by - R * 0.12, R * 2.04, R * 0.26, R * 0.1); inkFill(ctx, band || '#9a2020', 6);
    ctx.beginPath(); ctx.arc(CX, by - R * 0.78, R * 0.17, 0, TAU2); inkFill(ctx, cfg.accent || '#f4f2ea', 5);
  } else if (k === 'ushanka') {      // fur hat, flaps down over the ears (22 Dec 2026)
    const c = cfg.hatColor || '#7a4a2c', fur = band || '#c9a27a', by = CY - R * 0.5, fluff = (pts, seed) => { ctx.beginPath(); const n = pts.length; pts.forEach(([x, y], i) => { const [x2, y2] = pts[(i + 1) % n], L = Math.hypot(x2 - x, y2 - y), m = Math.max(1, Math.round(L / 26)); for (let j = 0; j < m; j++) { const u = j / m, nx = (y2 - y) / L, ny = -(x2 - x) / L, o = (j + i + seed) % 2 ? 11 : 0; ctx.lineTo(x + (x2 - x) * u + nx * o, y + (y2 - y) * u + ny * o); } }); ctx.closePath(); inkFill(ctx, fur, 6); };
    for (const s of [-1, 1]) { const q = [[0.74, -0.52], [1.1, -0.56], [1.2, 0.36], [0.98, 0.56], [0.8, 0.34]].map(([x, y]) => [CX + s * R * x, CY + R * y]); fluff(s > 0 ? q : q.reverse(), 0); }
    ctx.beginPath(); ctx.moveTo(CX - R * 0.92, by); ctx.bezierCurveTo(CX - R * 1.0, by - R * 1.2, CX + R * 1.0, by - R * 1.2, CX + R * 0.92, by); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.5, by - R * 0.7); ctx.quadraticCurveTo(CX - R * 0.3, by - R * 0.83, CX, by - R * 0.84); stroke(ctx, 6, 'rgba(255,255,255,0.18)');
    fluff([[-1.06, -0.42], [-0.98, -0.84], [0, -0.94], [0.98, -0.84], [1.06, -0.42], [0, -0.36]].map(([x, y]) => [CX + R * x, CY + R * y]), 1);
  } else if (k === 'beret') {
    const c = cfg.hatColor || '#2a2a36', by = CY - R * 0.62;
    ctx.save(); ctx.translate(CX - R * 0.08, by); ctx.rotate(-0.16);
    ctx.beginPath(); ctx.moveTo(-R * 0.98, R * 0.1); ctx.bezierCurveTo(-R * 1.05, -R * 0.45, R * 0.9, -R * 0.62, R * 1.02, -R * 0.02); ctx.quadraticCurveTo(R * 0.4, R * 0.24, -R * 0.98, R * 0.1); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.moveTo(-R * 0.6, -R * 0.12); ctx.quadraticCurveTo(-R * 0.1, -R * 0.38, R * 0.45, -R * 0.3); stroke(ctx, 5, 'rgba(255,255,255,0.16)');
    ctx.beginPath(); ctx.moveTo(R * 0.02, -R * 0.42); ctx.lineTo(R * 0.06, -R * 0.56); stroke(ctx, 9, INK);
    ctx.restore();
  } else if (k === 'bonnet') {       // a frilled cap or widow's bonnet tied over the back of the head
    const c = cfg.hatColor || '#22202a'; ctx.beginPath(); ctx.moveTo(CX - R * 1.06, CY + R * 0.1); ctx.bezierCurveTo(CX - R * 1.2, CY - R * 1.45, CX + R * 1.2, CY - R * 1.45, CX + R * 1.06, CY + R * 0.1); ctx.quadraticCurveTo(CX + R * 0.8, CY - R * 0.62, CX, CY - R * 0.72); ctx.quadraticCurveTo(CX - R * 0.8, CY - R * 0.62, CX - R * 1.06, CY + R * 0.1); ctx.closePath(); inkFill(ctx, c, 6);
    for (let i = 0; i <= 10; i++) { const u = i / 10, x = CX - R * 1.0 + u * R * 2.0, y = CY - R * (0.02 + 0.68 * Math.sin(u * Math.PI) ** 0.62); ctx.beginPath(); ctx.arc(x, y, R * 0.1, 0, TAU2); inkFill(ctx, band || '#4a4656', 4); }
  } else if (k === 'pagdi') {      // a wrapped Indian turban with a loose tail (milk packet, 24 Dec 2026)
    const c = cfg.hatColor || '#d8501e', by = CY - R * 0.5, dark = 'rgba(70,18,8,0.55)', light = 'rgba(255,214,140,0.75)';
    ctx.beginPath(); ctx.moveTo(CX + R * 0.86, by - R * 0.1); ctx.bezierCurveTo(CX + R * 1.32, by + R * 0.12, CX + R * 1.3, by + R * 0.62, CX + R * 1.12, by + R * 0.92); ctx.lineTo(CX + R * 0.9, by + R * 0.74); ctx.quadraticCurveTo(CX + R * 1.06, by + R * 0.4, CX + R * 0.78, by + R * 0.04); ctx.closePath(); inkFill(ctx, c, 6);
    ctx.beginPath(); ctx.moveTo(CX - R * 1.02, by + R * 0.04); ctx.bezierCurveTo(CX - R * 1.3, by - R * 0.55, CX - R * 0.72, by - R * 1.12, CX - R * 0.04, by - R * 1.1); ctx.bezierCurveTo(CX + R * 0.74, by - R * 1.14, CX + R * 1.3, by - R * 0.6, CX + R * 1.0, by + R * 0.04); ctx.bezierCurveTo(CX + R * 0.55, by - R * 0.2, CX - R * 0.55, by - R * 0.2, CX - R * 1.02, by + R * 0.04); ctx.closePath(); inkFill(ctx, c, 7);
    for (const [x0, y0, x1, y1, x2, y2] of [[-1.0, -0.2, -0.3, -0.62, 0.72, -0.9], [-0.86, -0.56, -0.25, -0.95, 0.35, -1.04], [-0.55, -0.1, 0.25, -0.38, 1.04, -0.5], [0.15, -0.06, 0.6, -0.16, 1.08, -0.2]]) { ctx.beginPath(); ctx.moveTo(CX + R * x0, by + R * y0); ctx.quadraticCurveTo(CX + R * x1, by + R * y1, CX + R * x2, by + R * y2); stroke(ctx, 6, dark); ctx.beginPath(); ctx.moveTo(CX + R * x0, by + R * y0 + 11); ctx.quadraticCurveTo(CX + R * x1, by + R * y1 + 11, CX + R * x2, by + R * y2 + 11); stroke(ctx, 5, light); }
    ctx.beginPath(); ctx.ellipse(CX - R * 0.06, by - R * 0.3, R * 0.13, R * 0.16, 0, 0, TAU2); inkFill(ctx, '#f2c230', 5);
  } else if (k === 'pillbox') {      // an elevator operator's round cap, worn a little to one side (elevator fall, 23 Dec 2026)
    const c = cfg.hatColor || '#8a1f38'; ctx.save(); ctx.translate(CX + R * 0.14, CY - R * 0.78); ctx.rotate(0.1);
    ctx.beginPath(); ctx.moveTo(-R * 0.52, R * 0.02); ctx.lineTo(-R * 0.47, -R * 0.42); ctx.quadraticCurveTo(0, -R * 0.58, R * 0.47, -R * 0.42); ctx.lineTo(R * 0.52, R * 0.02); ctx.quadraticCurveTo(0, R * 0.16, -R * 0.52, R * 0.02); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.1); ctx.quadraticCurveTo(0, R * 0.05, R * 0.5, -R * 0.1); stroke(ctx, 11, band || '#f0c040'); ctx.beginPath(); ctx.arc(0, -R * 0.2, R * 0.08, 0, TAU2); inkFill(ctx, '#f0c040', 4);
    ctx.beginPath(); ctx.moveTo(-R * 0.36, -R * 0.2); ctx.lineTo(-R * 0.34, -R * 0.38); stroke(ctx, 6, 'rgba(255,255,255,0.25)'); ctx.restore();
  } else if (k === 'nurse') {        // a folded white cap with a red cross
    const by = CY - R * 0.74; ctx.beginPath(); ctx.moveTo(CX - R * 0.56, by + R * 0.06); ctx.lineTo(CX - R * 0.74, by - R * 0.36); ctx.quadraticCurveTo(CX, by - R * 0.66, CX + R * 0.74, by - R * 0.36); ctx.lineTo(CX + R * 0.56, by + R * 0.06); ctx.quadraticCurveTo(CX, by - R * 0.14, CX - R * 0.56, by + R * 0.06); ctx.closePath(); inkFill(ctx, '#fdfdf8', 6);
    ctx.fillStyle = '#d8282c'; ctx.fillRect(CX - R * 0.045, by - R * 0.42, R * 0.09, R * 0.27); ctx.fillRect(CX - R * 0.135, by - R * 0.33, R * 0.27, R * 0.09);
  } else if (k === 'dixie') {        // the US sailor's white cap: a low crown inside a tall turned-up brim
    const c = cfg.hatColor || '#fbfaf4', by = CY - R * 0.5;
    ctx.beginPath(); ctx.moveTo(CX - R * 0.62, by - R * 0.4); ctx.bezierCurveTo(CX - R * 0.55, by - R * 0.86, CX + R * 0.55, by - R * 0.86, CX + R * 0.62, by - R * 0.4); ctx.closePath(); inkFill(ctx, c, 6);
    ctx.beginPath(); ctx.moveTo(CX - R * 0.86, by + R * 0.06); ctx.lineTo(CX - R * 0.98, by - R * 0.4); ctx.quadraticCurveTo(CX, by - R * 0.62, CX + R * 0.98, by - R * 0.4); ctx.lineTo(CX + R * 0.86, by + R * 0.06); ctx.quadraticCurveTo(CX, by - R * 0.12, CX - R * 0.86, by + R * 0.06); ctx.closePath(); inkFill(ctx, c, 7);
    for (const k2 of [0.12, 0.24]) { ctx.beginPath(); ctx.moveTo(CX - R * (0.89 + 0.3 * k2), by - R * k2); ctx.quadraticCurveTo(CX, by - R * (0.18 + k2 * 1.05), CX + R * (0.89 + 0.3 * k2), by - R * k2); stroke(ctx, 3, 'rgba(90,100,130,0.4)'); }
  } else if (k === 'crown') {
    const by = CY - R * 0.62, c = cfg.hatColor || '#f2c230';
    ctx.beginPath(); ctx.moveTo(CX - R * 0.7, by); for (let i = 0; i <= 8; i++) { const x = CX - R * 0.7 + (i / 8) * R * 1.4; ctx.lineTo(x, by - (i % 2 ? R * 0.28 : R * 0.62)); } ctx.lineTo(CX + R * 0.7, by); ctx.closePath(); inkFill(ctx, c);
    ctx.beginPath(); ctx.rect(CX - R * 0.72, by - R * 0.2, R * 1.44, R * 0.2); inkFill(ctx, c, 5);
    for (const [x, col] of [[-0.4, '#d8283a'], [0, '#2a6ae0'], [0.4, '#2fae5a']]) { ctx.beginPath(); ctx.arc(CX + R * x, by - R * 0.1, R * 0.07, 0, TAU2); inkFill(ctx, col, 3); }
    for (let i = 0; i <= 8; i += 2) { const x = CX - R * 0.7 + (i / 8) * R * 1.4; ctx.beginPath(); ctx.arc(x, by - R * 0.66, R * 0.05, 0, TAU2); inkFill(ctx, '#fff4c0', 3); }
  }
}
/** hat 'flight' (storm fall): a jet pilot's helmet with a raised dark visor, a chin strap and an oxygen mask hanging from one side.
 *  marks.helm: tilt in radians (knocked crooked), marks.dent: cracks where the tree was, marks.mask: 'off' leaves the mask out. */
function drawFlightHelmet(ctx, cfg, marks) {
  const c = cfg.hatColor || '#f4f2ec', st = cfg.hatBand || '#d8341f', H = R * 1.15, A0 = Math.PI * 0.79, A1 = Math.PI * 2.21;
  ctx.save(); ctx.translate(CX, CY); ctx.rotate(marks.helm || 0); ctx.translate(-CX, -CY);
  ctx.beginPath(); ctx.moveTo(CX - R * 0.86, CY + R * 0.5); ctx.quadraticCurveTo(CX - R * 0.4, CY + R * 1.12, CX, CY + R * 1.1); ctx.quadraticCurveTo(CX + R * 0.4, CY + R * 1.12, CX + R * 0.86, CY + R * 0.5); stroke(ctx, 13, '#4a4440');   // chin strap
  const shell = () => { ctx.beginPath(); ctx.arc(CX, CY - R * 0.02, H, A0, A1); ctx.quadraticCurveTo(CX + R * 0.86, CY + R * 0.78, CX + R * 0.8, CY + R * 0.42); ctx.bezierCurveTo(CX + R * 1.0, CY - R * 0.5, CX + R * 0.6, CY - R * 0.62, CX, CY - R * 0.62); ctx.bezierCurveTo(CX - R * 0.6, CY - R * 0.62, CX - R * 1.0, CY - R * 0.5, CX - R * 0.8, CY + R * 0.42); ctx.quadraticCurveTo(CX - R * 0.86, CY + R * 0.78, CX + Math.cos(A0) * H, CY - R * 0.02 + Math.sin(A0) * H); ctx.closePath(); };
  shell(); inkFill(ctx, c, 9); ctx.save(); shell(); ctx.clip();
  ctx.fillStyle = st; ctx.beginPath(); ctx.moveTo(CX - R * 0.17, CY - R * 1.3); ctx.lineTo(CX + R * 0.17, CY - R * 1.3); ctx.lineTo(CX + R * 0.13, CY - R * 0.55); ctx.lineTo(CX - R * 0.13, CY - R * 0.55); ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(CX + s * R * 1.02, CY + R * 0.12, R * 0.17, 0, TAU2); ctx.fillStyle = st; ctx.fill(); stroke(ctx, 5); }
  ctx.restore();
  // the raised visor: smoked gold glass over the forehead
  const vis = () => { ctx.beginPath(); ctx.moveTo(CX - R * 0.88, CY - R * 0.46); ctx.bezierCurveTo(CX - R * 0.8, CY - R * 1.08, CX + R * 0.8, CY - R * 1.08, CX + R * 0.88, CY - R * 0.46); ctx.bezierCurveTo(CX + R * 0.5, CY - R * 0.74, CX - R * 0.5, CY - R * 0.74, CX - R * 0.88, CY - R * 0.46); ctx.closePath(); };
  const g = ctx.createLinearGradient(CX - R, CY - R, CX + R, CY - R * 0.4); g.addColorStop(0, '#2c3350'); g.addColorStop(0.45, '#8a5a2c'); g.addColorStop(0.6, '#e0a040'); g.addColorStop(1, '#2a2438'); vis(); inkFill(ctx, g, 7);
  ctx.beginPath(); ctx.moveTo(CX - R * 0.58, CY - R * 0.74); ctx.quadraticCurveTo(CX - R * 0.3, CY - R * 0.86, CX - R * 0.05, CY - R * 0.87); stroke(ctx, 8, 'rgba(255,255,255,0.7)');
  if (marks.dent) { ctx.beginPath(); const x = CX + R * 0.5, y = CY - R * 0.98; for (const [a, l] of [[0.4, 52], [1.7, 40], [2.7, 58], [3.9, 36], [5.3, 44]]) { ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l + 5); } stroke(ctx, 5); ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU2); ctx.fillStyle = INK; ctx.fill(); }
  if (marks.mask !== 'off') {                // the oxygen mask swings from the screen-left cheek
    ctx.beginPath(); ctx.moveTo(CX - R * 0.96, CY + R * 0.3); ctx.lineTo(CX - R * 0.88, CY + R * 0.7); stroke(ctx, 9, '#3c4038');
    ctx.save(); ctx.translate(CX - R * 0.84, CY + R * 0.92); ctx.rotate(0.3); ctx.beginPath(); ctx.moveTo(-R * 0.2, -R * 0.26); ctx.quadraticCurveTo(0, -R * 0.36, R * 0.2, -R * 0.26); ctx.quadraticCurveTo(R * 0.26, R * 0.12, 0, R * 0.26); ctx.quadraticCurveTo(-R * 0.26, R * 0.12, -R * 0.2, -R * 0.26); ctx.closePath(); inkFill(ctx, '#6f7a62', 6); ctx.beginPath(); ctx.arc(0, -R * 0.02, R * 0.09, 0, TAU2); inkFill(ctx, '#2f332c', 4); ctx.restore();
    ctx.beginPath(); ctx.moveTo(CX - R * 0.92, CY + R * 1.14); ctx.quadraticCurveTo(CX - R * 0.9, CY + R * 1.52, CX - R * 0.42, CY + R * 1.4); stroke(ctx, 15, '#3c4038'); ctx.setLineDash([3, 9]); stroke(ctx, 15, '#7f8a72'); ctx.setLineDash([]);
  }
  ctx.restore();
}
/** A hand in colour at the end of an arm: kind 'glove', 'bare' or 'band' (bandaged); fingers spread when `open`. */
function drawColourHand(ctx, E, H, kind, cfg, open) {
  const an = Math.atan2(H[1] - E[1], H[0] - E[0]), col = kind === 'glove' ? cfg.gloves : kind === 'band' ? '#fbf7ee' : cfg.bare || '#f0a58c'; ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(an);
  const f = open ? [-0.75, -0.25, 0.25, 0.75] : [-0.42, -0.14, 0.14, 0.42], l = open ? 38 : 24;
  ctx.beginPath(); for (const a of f) { ctx.moveTo(4, 0); ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); } stroke(ctx, 19); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, H[0] < CX ? 27 : -27); stroke(ctx, 19);
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU2); inkFill(ctx, col, 8);
  ctx.beginPath(); for (const a of f) { ctx.moveTo(4, 0); ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); } stroke(ctx, 11, col); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, H[0] < CX ? 27 : -27); stroke(ctx, 11, col);
  if (kind === 'glove') { ctx.beginPath(); ctx.moveTo(-14, -15); ctx.lineTo(-42, -22); ctx.lineTo(-42, 22); ctx.lineTo(-14, 15); ctx.closePath(); inkFill(ctx, col, 6); ctx.beginPath(); ctx.moveTo(-34, -18); ctx.lineTo(-34, 18); stroke(ctx, 4, 'rgba(90,50,10,0.55)'); }
  if (kind === 'band') { ctx.beginPath(); for (const x of [-26, -12, 2, 14]) { ctx.moveTo(x, -17); ctx.lineTo(x + 7, 17); } stroke(ctx, 3.5, '#b9ab98'); ctx.beginPath(); ctx.rect(-32, -13, 22, 26); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 5); }
  ctx.restore();
}
function drawMustache(ctx, type, mx, my, col) {
  ctx.save(); const w = R * 0.34;
  if (type === 'walrus') { ctx.beginPath(); ctx.moveTo(mx - w, my + w * 0.45); ctx.quadraticCurveTo(mx - w * 0.9, my - w * 0.35, mx, my - w * 0.2); ctx.quadraticCurveTo(mx + w * 0.9, my - w * 0.35, mx + w, my + w * 0.45); ctx.quadraticCurveTo(mx + w * 0.5, my + w * 0.1, mx, my + w * 0.2); ctx.quadraticCurveTo(mx - w * 0.5, my + w * 0.1, mx - w, my + w * 0.45); ctx.closePath(); inkFill(ctx, col, 5); }
  else if (type === 'handlebar') { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx, my - w * 0.05); ctx.quadraticCurveTo(mx + s * w * 0.6, my - w * 0.25, mx + s * w * 0.95, my + w * 0.05); ctx.quadraticCurveTo(mx + s * w * 1.25, my + w * 0.1, mx + s * w * 1.2, my - w * 0.3); stroke(ctx, 16, INK); ctx.beginPath(); ctx.moveTo(mx, my - w * 0.05); ctx.quadraticCurveTo(mx + s * w * 0.6, my - w * 0.25, mx + s * w * 0.95, my + w * 0.05); ctx.quadraticCurveTo(mx + s * w * 1.25, my + w * 0.1, mx + s * w * 1.2, my - w * 0.3); stroke(ctx, 9, col); } }
  else if (type === 'pencil') { ctx.beginPath(); ctx.moveTo(mx - w * 0.7, my + w * 0.05); ctx.quadraticCurveTo(mx, my - w * 0.15, mx + w * 0.7, my + w * 0.05); stroke(ctx, 6, col === INK ? INK : col); }
  else { ctx.beginPath(); ctx.moveTo(mx - w * 0.65, my + w * 0.3); ctx.lineTo(mx - w * 0.5, my - w * 0.2); ctx.lineTo(mx + w * 0.5, my - w * 0.2); ctx.lineTo(mx + w * 0.65, my + w * 0.3); ctx.closePath(); inkFill(ctx, col, 5); }
  ctx.restore();
}
function drawBeard(ctx, type, col) {
  ctx.save();
  if (type === 'goatee') { ctx.beginPath(); ctx.moveTo(CX - R * 0.18, CY + R * 0.62); ctx.quadraticCurveTo(CX, CY + R * 1.12, CX + R * 0.18, CY + R * 0.62); ctx.closePath(); inkFill(ctx, col, 5); }
  else { ctx.beginPath(); ctx.arc(CX, CY, R * 1.0, 0.12 * Math.PI, 0.88 * Math.PI); ctx.quadraticCurveTo(CX - R * 0.55, CY + R * 0.5, CX, CY + R * 0.72); ctx.quadraticCurveTo(CX + R * 0.55, CY + R * 0.5, CX + R * 0.96, CY + R * 0.32); ctx.closePath(); inkFill(ctx, col, 6); }
  ctx.restore();
}
function drawGlasses(ctx, type, ex, ey) {
  ctx.save(); const dx = R * 0.3, gr = R * 0.19;
  for (const s of [-1, 1]) {
    ctx.beginPath(); if (type === 'round') ctx.arc(ex + s * dx, ey, gr, 0, TAU2); else ctx.roundRect(ex + s * dx - gr * 1.1, ey - gr * 0.8, gr * 2.2, gr * 1.6, gr * 0.35);
    if (type === 'shades') { ctx.fillStyle = '#121216'; ctx.fill(); stroke(ctx, 6); ctx.beginPath(); ctx.moveTo(ex + s * dx - gr * 0.6, ey - gr * 0.3); ctx.lineTo(ex + s * dx - gr * 0.1, ey - gr * 0.55); stroke(ctx, 4, 'rgba(255,255,255,0.6)'); }
    else { ctx.fillStyle = 'rgba(200,230,255,0.18)'; ctx.fill(); stroke(ctx, 6); }
  }
  ctx.beginPath(); ctx.moveTo(ex - dx + gr * (type === 'round' ? 1 : 1.1), ey - gr * 0.15); ctx.quadraticCurveTo(ex, ey - gr * 0.45, ex + dx - gr * (type === 'round' ? 1 : 1.1), ey - gr * 0.15); stroke(ctx, 6);
  ctx.restore();
}
function drawSweat(ctx, n = 1) {
  for (let i = 0; i < n; i++) {
    const x = CX + R * (0.72 - i * 1.48), y = CY - R * (0.38 - i * 0.08), s = R * (0.16 - i * 0.03);
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.6); ctx.quadraticCurveTo(x + s * 1.1, y + s * 0.1, x, y + s); ctx.quadraticCurveTo(x - s * 1.1, y + s * 0.1, x, y - s * 1.6); ctx.closePath(); inkFill(ctx, '#7fcfff', 4);
    ctx.beginPath(); ctx.ellipse(x - s * 0.3, y + s * 0.1, s * 0.18, s * 0.32, 0.4, 0, TAU2); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  }
}
/** Tears (22 Dec 2026): a stream down each cheek and a drop falling off it; phase 1 and 2 swapped make them run. */
function drawStreams(ctx, ex, ey, phase) {
  for (const s of [-1, 1]) {
    const x = ex + s * R * 0.34, y0 = ey + R * 0.1, y1 = ey + R * 0.62, b = phase === 2 ? 1 : 0;
    ctx.beginPath(); ctx.moveTo(x - 9, y0); ctx.quadraticCurveTo(x + s * 16 - 10, (y0 + y1) / 2, x + s * 14 - 12 - b * 3, y1); ctx.quadraticCurveTo(x + s * 14, y1 + 22 + b * 8, x + s * 14 + 12 + b * 3, y1); ctx.quadraticCurveTo(x + s * 16 + 10, (y0 + y1) / 2, x + 9, y0); ctx.closePath(); inkFill(ctx, '#7fd2ff', 4);
    ctx.beginPath(); ctx.moveTo(x + s * 10 - 3, y0 + 16 + b * 34); ctx.lineTo(x + s * 13 - 3, y0 + 44 + b * 34); stroke(ctx, 5, 'rgba(255,255,255,0.9)');
    const dx = x + s * (R * 0.34 + b * 16), dy = ey + R * (b ? 0.52 : 0.16), d = R * 0.075; ctx.beginPath(); ctx.moveTo(dx, dy - d * 1.7); ctx.quadraticCurveTo(dx + d * 1.2, dy, dx, dy + d); ctx.quadraticCurveTo(dx - d * 1.2, dy, dx, dy - d * 1.7); ctx.closePath(); inkFill(ctx, '#7fd2ff', 4);
  }
}
/** Frozen wet (22 Dec 2026): a blue nose and cheeks, white rime, icicles under the nose and off the chin. */
function drawFrost(ctx, cfg, fx, turn, k = 1) {
  if (cfg.hat === 'flight') {               // inside a helmet: rime round the face opening, blue cheeks, icicles off the brow and the nose; k = 2 is what is left later
    const win = () => { ctx.beginPath(); ctx.ellipse(CX, CY + R * 0.14, R * 0.86, R * 0.8, 0, 0, TAU2); }, f = k === 2 ? 0.45 : 1; ctx.save(); win(); ctx.clip();
    const g = ctx.createRadialGradient(CX, CY + R * 0.14, R * 0.2, CX, CY + R * 0.14, R * 0.86); g.addColorStop(0, `rgba(130,185,250,${0.22 * f})`); g.addColorStop(1, `rgba(120,180,250,${0.6 * f})`); ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, CARD_H);
    for (let i = 0; i < (k === 2 ? 46 : 120); i++) { const a = i * 2.4, r = 0.76 + 0.24 * Math.abs(Math.sin(i * 7.1)); ctx.fillStyle = `rgba(255,255,255,${0.95 - 0.25 * Math.abs(Math.sin(i * 1.7))})`; ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R * 0.86 * r, CY + R * 0.14 + Math.sin(a) * R * 0.8 * r, 4 + 8 * Math.abs(Math.sin(i * 3.3)), 0, TAU2); ctx.fill(); }
    ctx.restore(); const ice = (x, y, w, l) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.1, y + l); ctx.closePath(); inkFill(ctx, '#e6f6ff', 4); }, nx = fx + turn * R * 0.08; ice(nx, CY + R * 0.26, 7, k === 2 ? 16 : 26); if (k !== 2) for (const [o, l] of [[-0.62, 30], [-0.44, 44], [-0.24, 26], [0.26, 34], [0.46, 48], [0.63, 28]]) ice(CX + o * R, CY - R * (0.56 - 0.22 * o * o * 1.6), 9, l);
    return;
  }
  ctx.save(); headPath(ctx); ctx.clip();
  const g = ctx.createRadialGradient(CX, CY + R * 0.1, R * 0.2, CX, CY, R * 1.05); g.addColorStop(0, 'rgba(120,180,245,0.28)'); g.addColorStop(1, 'rgba(110,170,245,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = R * (0.72 + 0.26 * Math.abs(Math.sin(i * 7.1))); ctx.beginPath(); ctx.arc(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 3 + 4 * Math.abs(Math.sin(i * 3.3)), 0, TAU2); ctx.fill(); }
  ctx.restore();
  const ice = (x, y, w, l) => { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.1, y + l); ctx.closePath(); inkFill(ctx, '#dff3ff', 4); };
  const nx = fx + turn * R * 0.06, ny = CY + R * 0.4; for (const [o, l] of [[-0.27, 40], [-0.16, 26], [0.15, 30], [0.27, 46]]) ice(nx + o * R, ny + Math.abs(o) * 14, 9, l);
  for (const [o, l] of [[-0.4, 34], [-0.14, 50], [0.16, 38], [0.42, 28]]) ice(CX + o * R, CY + R * Math.sqrt(1 - o * o) - 6, 11, l);
}
/** Coffee (22 Dec 2026): 1 = the wet splash over face and chest, 2 = the stain that stays on the clothes. */
function drawSpill(ctx, k) {
  const blob = (x, y, r, a) => { ctx.beginPath(); for (let i = 0; i <= 22; i++) { const an = (i / 22) * TAU2, rr = r * (0.78 + 0.3 * Math.abs(Math.sin(an * 3 + x))); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9); } ctx.closePath(); ctx.fillStyle = `rgba(92,52,24,${a})`; ctx.fill(); };
  const run = (x, y, l, w, a) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + l); stroke(ctx, w, `rgba(92,52,24,${a})`); };
  ctx.save(); bodyPath(ctx); ctx.clip(); for (const [x, y, r] of [[-10, 96, 58], [46, 140, 34], [-52, 160, 30], [18, 200, 26]]) blob(CX + x, BODY_TOP + y, r, 0.85); for (const [x, y, l] of [[-24, 120, 110], [30, 150, 90], [-56, 170, 60]]) run(CX + x, BODY_TOP + y, l, 11, 0.8); ctx.restore();
  if (k !== 1) return;
  ctx.save(); headPath(ctx); ctx.clip(); for (const [x, y, r] of [[-0.42, 0.16, 0.3], [0.34, 0.34, 0.26], [0.02, 0.62, 0.3], [0.52, -0.2, 0.16], [-0.1, -0.34, 0.14]]) blob(CX + x * R, CY + y * R, r * R, 0.72); for (const [x, y, l] of [[-0.5, 0.3, 90], [0.4, 0.45, 80], [-0.05, 0.7, 60], [0.55, -0.1, 70]]) run(CX + x * R, CY + y * R, l, 10, 0.72); ctx.restore();
}
function drawFlush(ctx, k) {
  ctx.save(); headPath(ctx); ctx.clip();
  const g = ctx.createRadialGradient(CX, CY + R * 0.2, R * 0.1, CX, CY + R * 0.1, R * 1.05); g.addColorStop(0, `rgba(235,40,30,${0.5 * k})`); g.addColorStop(0.75, `rgba(235,40,30,${0.38 * k})`); g.addColorStop(1, `rgba(200,20,20,${0.15 * k})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, CARD_H); ctx.restore();
}
/** pattern 'gown': a bell skirt to the ground, two flounces, the shoes peeping out; cfg.trim colours the flounce edge. */
function drawSkirt(ctx, cfg) {
  const y0 = BODY_BOT - 128, y1 = FOOT_Y - 12, P = () => { ctx.beginPath(); ctx.moveTo(CX - 88, y0); ctx.bezierCurveTo(CX - 126, y0 + 90, CX - 176, y1 - 150, CX - 190, y1 - 16); for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(CX - 190 + (i + 0.5) * 63.3, y1 + 16, CX - 190 + (i + 1) * 63.3, y1 - 12); ctx.bezierCurveTo(CX + 176, y1 - 150, CX + 126, y0 + 90, CX + 88, y0); ctx.closePath(); };
  P(); inkFill(ctx, cfg.skirt || cfg.body, 9); ctx.save(); P(); ctx.clip();
  for (const dx of [-120, -62, 0, 62, 120]) { ctx.beginPath(); ctx.moveTo(CX + dx * 0.45, y0 + 40); ctx.quadraticCurveTo(CX + dx * 0.85, (y0 + y1) / 2, CX + dx * 1.25, y1); stroke(ctx, 5, 'rgba(0,0,0,0.16)'); }
  for (const f of [0.62, 0.97]) { const y = y0 + (y1 - y0) * f; ctx.beginPath(); ctx.moveTo(CX - 210, y - 14); for (let i = 0; i < 9; i++) ctx.quadraticCurveTo(CX - 210 + (i + 0.5) * 46.7, y + 14, CX - 210 + (i + 1) * 46.7, y - 14); stroke(ctx, 11, cfg.trim || 'rgba(255,255,255,0.55)'); }
  ctx.restore();
}
/** patterns 'lace' (frilled white cuffs) and 'braid' (gold-braided cuffs) at both wrists. */
/** Indian clothes (milk packet, 24 Dec 2026): a white dhoti over the thighs, and the kurta's hem hanging below the body. */
function drawHem(ctx, cfg) {
  const p = cfg.pattern || [];
  if (p.includes('dhoti')) {
    ctx.beginPath(); ctx.moveTo(CX - 62, BODY_BOT - 46); ctx.lineTo(CX + 62, BODY_BOT - 46); ctx.quadraticCurveTo(CX + 96, BODY_BOT + 60, CX + 70, BODY_BOT + 128); ctx.lineTo(CX + 20, BODY_BOT + 108); ctx.lineTo(CX + 2, BODY_BOT + 58); ctx.lineTo(CX - 24, BODY_BOT + 112); ctx.lineTo(CX - 72, BODY_BOT + 126); ctx.quadraticCurveTo(CX - 96, BODY_BOT + 58, CX - 62, BODY_BOT - 46); ctx.closePath(); inkFill(ctx, cfg.dhoti || '#f4efe2', 6);
    for (const [x0, x1] of [[-30, -52], [-6, -14], [34, 54]]) { ctx.beginPath(); ctx.moveTo(CX + x0, BODY_BOT - 6); ctx.quadraticCurveTo(CX + (x0 + x1) / 2 + 8, BODY_BOT + 50, CX + x1, BODY_BOT + 104); stroke(ctx, 4, 'rgba(120,108,92,0.65)'); }
    ctx.beginPath(); ctx.moveTo(CX - 66, BODY_BOT + 122); ctx.lineTo(CX - 26, BODY_BOT + 108); ctx.moveTo(CX + 24, BODY_BOT + 104); ctx.lineTo(CX + 64, BODY_BOT + 121); stroke(ctx, 7, cfg.border || '#b8402c');
  }
  if (p.includes('kurta')) {
    const long = p.includes('dhoti') ? 40 : 82;      // over a dhoti the kurta is shorter; on its own it falls towards the knee
    ctx.beginPath(); ctx.moveTo(CX - 80, BODY_BOT - 68); ctx.lineTo(CX + 80, BODY_BOT - 68); ctx.lineTo(CX + 92, BODY_BOT + long); ctx.quadraticCurveTo(CX, BODY_BOT + long + 20, CX - 92, BODY_BOT + long); ctx.closePath(); inkFill(ctx, cfg.body, 6);
    ctx.beginPath(); ctx.moveTo(CX - 84, BODY_BOT + long - 11); ctx.quadraticCurveTo(CX, BODY_BOT + long + 8, CX + 84, BODY_BOT + long - 11); stroke(ctx, 5, cfg.trim || 'rgba(255,236,190,0.85)');
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + sd * 74, BODY_BOT + long + 6); ctx.lineTo(CX + sd * 70, BODY_BOT + long - 34); stroke(ctx, 4); }
  }
}
/** Over the kurta: a band collar and button placket; a checked gamchha thrown over one shoulder. */
function drawFront(ctx, cfg) {
  const p = cfg.pattern || [], trim = cfg.trim || 'rgba(255,236,190,0.95)';
  if (p.includes('kurta')) {
    ctx.beginPath(); ctx.moveTo(CX - 44, BODY_TOP + 2); ctx.quadraticCurveTo(CX, BODY_TOP + 30, CX + 44, BODY_TOP + 2); stroke(ctx, 17); ctx.beginPath(); ctx.moveTo(CX - 42, BODY_TOP + 2); ctx.quadraticCurveTo(CX, BODY_TOP + 29, CX + 42, BODY_TOP + 2); stroke(ctx, 9, trim);
    ctx.beginPath(); ctx.roundRect(CX - 14, BODY_TOP + 22, 28, 132, 8); ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill(); stroke(ctx, 4, trim);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(CX, BODY_TOP + 52 + i * 38, 7, 0, TAU2); inkFill(ctx, '#f6e7bc', 3); }
  }
  if (p.includes('gamchha')) {
    const g = () => { ctx.beginPath(); ctx.moveTo(CX - 88, BODY_TOP - 6); ctx.lineTo(CX - 36, BODY_TOP - 14); ctx.lineTo(CX - 34, BODY_TOP + 214); ctx.lineTo(CX - 92, BODY_TOP + 222); ctx.closePath(); };
    g(); ctx.fillStyle = cfg.accent || '#c8342c'; ctx.fill(); ctx.save(); g(); ctx.clip(); ctx.strokeStyle = 'rgba(255,246,228,0.85)'; ctx.lineWidth = 5; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(CX - 100, BODY_TOP - 10 + i * 17); ctx.lineTo(CX - 24, BODY_TOP - 14 + i * 17); ctx.stroke(); } for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(CX - 84 + i * 14, BODY_TOP - 20); ctx.lineTo(CX - 86 + i * 14, BODY_TOP + 226); ctx.stroke(); } ctx.restore(); g(); stroke(ctx, 6);
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(CX - 88 + i * 10, BODY_TOP + 220); ctx.lineTo(CX - 89 + i * 10, BODY_TOP + 244); stroke(ctx, 4, cfg.accent || '#c8342c'); }
  }
}

function drawCuffs(ctx, cfg, a, r) {
  const p = cfg.pattern || [], lace = p.includes('lace'), braid = p.includes('braid');
  if (p.includes('gloves')) for (const [arm, side] of [[a.L, 'L'], [r, 'R']]) { if (a.omit === side) continue; const H = arm[2]; ctx.beginPath(); ctx.arc(H[0], H[1], 19, 0, TAU2); inkFill(ctx, cfg.glove || '#fffdf6', 5); }      // white gloves (23 Dec 2026)
  if (!lace && !braid) return;
  for (const [arm, side] of [[a.L, 'L'], [r, 'R']]) {
    if (a.omit === side) continue; const [, E, H] = arm, an = Math.atan2(H[1] - E[1], H[0] - E[0]); ctx.save(); ctx.translate(H[0] - Math.cos(an) * 24, H[1] - Math.sin(an) * 24); ctx.rotate(an);
    if (lace) { ctx.beginPath(); ctx.moveTo(-14, -11); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(20, -26 + (i + 0.5) * 13, 8, -26 + (i + 1) * 13); ctx.lineTo(-14, 11); ctx.closePath(); inkFill(ctx, '#fffdf6', 4); }
    else { ctx.beginPath(); ctx.roundRect(-24, -17, 34, 34, 5); inkFill(ctx, cfg.body, 4); for (const x of [-15, -4]) { ctx.beginPath(); ctx.moveTo(x, -15); ctx.lineTo(x, 15); stroke(ctx, 6, '#f0c040'); } }
    ctx.restore();
  }
}
function drawPatternsOutside(ctx, cfg) {
  const p = cfg.pattern || [], acc = cfg.accent || '#c8302a';
  if (p.includes('scarf')) {
    ctx.beginPath(); ctx.roundRect(CX - 92, BODY_TOP - 18, 184, 46, 22); inkFill(ctx, acc, 6);
    ctx.beginPath(); ctx.moveTo(CX + 30, BODY_TOP + 10); ctx.lineTo(CX + 74, BODY_TOP + 150); ctx.lineTo(CX + 30, BODY_TOP + 160); ctx.lineTo(CX + 4, BODY_TOP + 20); ctx.closePath(); inkFill(ctx, acc, 6);
    for (const y of [BODY_TOP + 120, BODY_TOP + 135]) { ctx.beginPath(); ctx.moveTo(CX + 36, y); ctx.lineTo(CX + 66, y - 6); stroke(ctx, 3, 'rgba(255,255,255,0.5)'); }
  }
  if (p.includes('furcollar')) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const an = (i / 40) * TAU2, rr = i % 2 ? 1 : 0.86; ctx.lineTo(CX + Math.cos(an) * 104 * rr, BODY_TOP + 20 + Math.sin(an) * 44 * rr); } ctx.closePath(); inkFill(ctx, cfg.fur || '#d9c3a0', 5); }
  if (p.includes('epaulettes')) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(CX + s * 76, BODY_TOP + 34, 40, 15, s * 0.35, 0, TAU2); inkFill(ctx, '#e8b840', 5); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(CX + s * (50 + i * 16), BODY_TOP + 44); ctx.lineTo(CX + s * (52 + i * 16), BODY_TOP + 66); stroke(ctx, 4, '#c89420'); } }
}
function drawPatternsInside(ctx, cfg) {
  const p = cfg.pattern || [], acc = cfg.accent || '#c8302a';
  if (p.includes('apron')) { ctx.beginPath(); ctx.roundRect(CX - 70, BODY_TOP + 70, 140, 260, 18); inkFill(ctx, '#f6f4ee', 5); ctx.beginPath(); ctx.moveTo(CX - 60, BODY_TOP + 70); ctx.lineTo(CX - 80, BODY_TOP); ctx.moveTo(CX + 60, BODY_TOP + 70); ctx.lineTo(CX + 80, BODY_TOP); stroke(ctx, 8, '#f6f4ee'); ctx.beginPath(); ctx.roundRect(CX - 36, BODY_TOP + 150, 72, 48, 8); stroke(ctx, 4, 'rgba(0,0,0,0.25)'); }
  if (p.includes('plaid')) { ctx.fillStyle = 'rgba(20,16,20,0.42)'; for (let x = CX - 150; x < CX + 150; x += 52) ctx.fillRect(x, BODY_TOP - 20, 24, 400); for (let y = BODY_TOP - 10; y < BODY_BOT + 20; y += 52) ctx.fillRect(0, y, CARD_W, 24); ctx.fillStyle = 'rgba(255,236,200,0.4)'; for (let x = CX - 140; x < CX + 150; x += 52) ctx.fillRect(x + 27, BODY_TOP - 20, 3, 400); for (let y = BODY_TOP; y < BODY_BOT + 20; y += 52) ctx.fillRect(0, y + 27, CARD_W, 3); }
  if (p.includes('suspenders')) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 44, BODY_TOP); ctx.lineTo(CX + s * 36, BODY_BOT); stroke(ctx, 14, acc); ctx.beginPath(); ctx.arc(CX + s * 40, BODY_TOP + 120, 6, 0, TAU2); ctx.fillStyle = '#e8b840'; ctx.fill(); }
  if (p.includes('armor')) { for (let i = 0; i < 6; i++) { const y = BODY_TOP + 40 + i * 44; ctx.beginPath(); ctx.roundRect(0, y, CARD_W, 40, 10); ctx.fillStyle = i % 2 ? '#8a8e98' : '#a4a8b2'; ctx.fill(); stroke(ctx, 4); for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(CX + k * 48, y + 20, 4, 0, TAU2); ctx.fillStyle = '#d8dce4'; ctx.fill(); } } }
  if (p.includes('sash')) { ctx.beginPath(); ctx.moveTo(CX - 120, BODY_TOP + 10); ctx.lineTo(CX - 70, BODY_TOP - 10); ctx.lineTo(CX + 130, BODY_TOP + 250); ctx.lineTo(CX + 80, BODY_TOP + 270); ctx.closePath(); inkFill(ctx, acc, 5); }
  if (p.includes('flightsuit')) {             // zip, parachute harness with a buckle, a ripcord handle
    ctx.beginPath(); ctx.moveTo(CX, BODY_TOP); ctx.lineTo(CX, BODY_BOT); stroke(ctx, 5, 'rgba(60,20,0,0.55)'); ctx.setLineDash([4, 7]); stroke(ctx, 9, 'rgba(255,235,200,0.5)'); ctx.setLineDash([]);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 46, BODY_TOP - 6); ctx.quadraticCurveTo(CX + s * 70, BODY_TOP + 120, CX + s * 52, BODY_BOT + 10); stroke(ctx, 27); ctx.beginPath(); ctx.moveTo(CX + s * 46, BODY_TOP - 6); ctx.quadraticCurveTo(CX + s * 70, BODY_TOP + 120, CX + s * 52, BODY_BOT + 10); stroke(ctx, 19, cfg.accent || '#f3e6c4'); }
    ctx.beginPath(); ctx.moveTo(CX - 116, BODY_TOP + 196); ctx.lineTo(CX + 116, BODY_TOP + 196); stroke(ctx, 27); ctx.beginPath(); ctx.moveTo(CX - 116, BODY_TOP + 196); ctx.lineTo(CX + 116, BODY_TOP + 196); stroke(ctx, 19, cfg.accent || '#f3e6c4');
    ctx.beginPath(); ctx.roundRect(CX - 24, BODY_TOP + 174, 48, 44, 8); inkFill(ctx, '#aeb6c2', 6); ctx.beginPath(); ctx.roundRect(CX - 10, BODY_TOP + 186, 20, 20, 4); inkFill(ctx, '#5a6270', 4);
    ctx.beginPath(); ctx.arc(CX - 62, BODY_TOP + 172, 17, 0, TAU2); stroke(ctx, 12); ctx.beginPath(); ctx.arc(CX - 62, BODY_TOP + 172, 17, 0, TAU2); stroke(ctx, 6, '#ff4030');
  }
  if (p.includes('sailor')) {        // a sailor's square collar: a V in front, a flap behind, stripes and a black neckerchief
    const t = cfg.trim || '#2a4f9a', l = cfg.stripe || '#ffffff', V2 = (o) => { ctx.beginPath(); ctx.moveTo(CX - 120 + o, BODY_TOP - 20); ctx.lineTo(CX - 84 + o * 0.8, BODY_TOP + 62 - o * 0.6); ctx.lineTo(CX, BODY_TOP + 150 - o * 1.4); ctx.lineTo(CX + 84 - o * 0.8, BODY_TOP + 62 - o * 0.6); ctx.lineTo(CX + 120 - o, BODY_TOP - 20); };
    if (BACKVIEW) { ctx.beginPath(); ctx.moveTo(CX - 130, BODY_TOP - 24); ctx.lineTo(CX - 88, BODY_TOP + 128); ctx.lineTo(CX + 88, BODY_TOP + 128); ctx.lineTo(CX + 130, BODY_TOP - 24); ctx.closePath(); inkFill(ctx, t, 5); for (const o of [12, 24]) { ctx.beginPath(); ctx.moveTo(CX - 112 + o * 0.6, BODY_TOP - 10); ctx.lineTo(CX - 88 + o, BODY_TOP + 128 - o); ctx.lineTo(CX + 88 - o, BODY_TOP + 128 - o); ctx.lineTo(CX + 112 - o * 0.6, BODY_TOP - 10); stroke(ctx, 5, l); } }
    else { V2(0); ctx.closePath(); inkFill(ctx, t, 5); for (const o of [14, 27]) { V2(o); stroke(ctx, 5, l); } ctx.beginPath(); ctx.moveTo(CX - 44, BODY_TOP - 20); ctx.lineTo(CX, BODY_TOP + 66); ctx.lineTo(CX + 44, BODY_TOP - 20); ctx.closePath(); ctx.fillStyle = '#fbfaf4'; ctx.fill(); ctx.beginPath(); ctx.moveTo(CX - 13, BODY_TOP + 112); ctx.lineTo(CX + 13, BODY_TOP + 112); ctx.lineTo(CX + 24, BODY_TOP + 214); ctx.lineTo(CX, BODY_TOP + 196); ctx.lineTo(CX - 24, BODY_TOP + 214); ctx.closePath(); inkFill(ctx, '#23232c', 4); }
  }
  if (p.includes('badge')) star(ctx, CX - 52, BODY_TOP + 92, 20, '#f2c230');
  if (p.includes('brass')) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(CX + s * 38, BODY_TOP + 74 + i * 48, 10, 0, TAU2); inkFill(ctx, '#f0c040', 4); }      // double-breasted brass buttons
  if (p.includes('cross')) { ctx.beginPath(); ctx.arc(CX - 50, BODY_TOP + 100, 27, 0, TAU2); inkFill(ctx, '#ffffff', 4); ctx.fillStyle = '#d8282c'; ctx.fillRect(CX - 56, BODY_TOP + 82, 12, 36); ctx.fillRect(CX - 68, BODY_TOP + 94, 36, 12); }
  if (p.includes('reflect')) { for (const y of [BODY_TOP + 120, BODY_BOT - 60]) { ctx.fillStyle = '#f2c230'; ctx.fillRect(0, y, CARD_W, 24); ctx.fillStyle = '#f7f7f0'; ctx.fillRect(0, y + 8, CARD_W, 8); } }
  if (p.includes('medals')) for (let i = 0; i < 3; i++) { const x = CX - 78 + i * 26, y = BODY_TOP + 80; ctx.beginPath(); ctx.rect(x - 9, y - 14, 18, 22); inkFill(ctx, ['#c8302a', '#2a6ae0', '#2fae5a'][i], 3); ctx.beginPath(); ctx.arc(x, y + 20, 10, 0, TAU2); inkFill(ctx, '#e8b840', 3); }
}

/** Paint the whole card. cfg = character look; pose; expression name; marks { soot, singed, turn (-1..1) }. */
export function drawCard(ctx, cfg, pose = 'stand', expr = 'neutral', marks = {}, emit = null) {
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  SKIN = cfg.skin || PALETTE.head; EMIT = emit; SHAPE = cfg.headShape || null;
  BACKVIEW = !!(EXPRESSIONS[expr] || {}).back;
  const e = EXPRESSIONS[expr] || EXPRESSIONS.neutral, turn = marks.turn ?? cfg.turn ?? 0.4;
  for (const f of EXTRA.under) f(ctx, cfg, marks, pose);
  // legs with hook feet
  const legs = LEGS[marks.legs || (ARMS[pose] || ARMS.stand).legs || 'stand'];
  for (const s of cfg.articulated || marks.noLegs ? [] : [-1, 1]) {        // noLegs: jointed legs in the world take their place
    const [hip, knee, foot, d] = legs(s);
    hose(ctx, hip, knee, foot);
    // fix round 4: a filled ink shoe, toe pointing `d` (a thin hook read as "no feet")
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(foot[0] + d * 14, foot[1] + 4, 25, 12, d * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  if ((cfg.pattern || []).includes('gown')) drawSkirt(ctx, cfg);
  drawHem(ctx, cfg);
  // body
  bodyPath(ctx, 8); ctx.fillStyle = INK; ctx.fill();
  bodyPath(ctx); ctx.fillStyle = cfg.body; ctx.fill();
  drawBodyPattern(ctx, cfg);
  ctx.save(); bodyPath(ctx); ctx.clip(); drawPatternsInside(ctx, cfg); ctx.restore();
  drawPatternsOutside(ctx, cfg);
  drawFront(ctx, cfg);
  // arms
  const a = ARMS[pose] || ARMS.stand;
  const r = a.R || a.L.map(mirror);
  if (!cfg.articulated) {
    if (a.omit !== 'L' && a.omit !== 'both') hose(ctx, ...a.L);
    if (a.omit !== 'R' && a.omit !== 'both') hose(ctx, ...r);
    if (a.finger) { const h = r[2]; ctx.beginPath(); ctx.moveTo(...h); ctx.lineTo(h[0] + 18, h[1] - 8); stroke(ctx, LIMB * 0.9); }
    // fix round 4: every arm ends in a round ink hand (bare line ends read as "no hands"); drawn hands below add fingers
    ctx.fillStyle = INK;
    if (cfg.gloves) for (const [arm, side] of [[a.L, 'L'], [r, 'R']]) { if (a.omit === side || a.omit === 'both' || (a.overR && side === 'R') || (marks.noHand || '').includes(side)) continue; drawColourHand(ctx, arm[1], arm[2], (side === 'R' && marks.handR) || 'glove', cfg, a.open === 'both' || (a.open && side === 'R')); }
    ctx.fillStyle = INK;
    for (const [h, side] of cfg.gloves ? [] : [[a.L[2], 'L'], [r[2], 'R']]) { if (a.omit === side || a.omit === 'both') continue; ctx.beginPath(); ctx.arc(h[0], h[1], 12, 0, Math.PI * 2); ctx.fill(); }
    drawCuffs(ctx, cfg, a, r);
    ctx.fillStyle = INK;
    if ((a.thumb || a.open) && !cfg.gloves) {          // a drawn hand: an ink fist with a thumb up, or an open hand with four fingers
      for (const h of a.open === 'both' ? [a.L[2], r[2]] : [r[2]]) {
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(h[0], h[1], 13, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        if (a.thumb) { ctx.moveTo(h[0] - 3, h[1] - 8); ctx.lineTo(h[0] - 5, h[1] - 40); }
        else for (let i = 0; i < 4; i++) { const an = -Math.PI / 2 + (i - 1.5) * 0.45; ctx.moveTo(h[0] + Math.cos(an) * 8, h[1] + Math.sin(an) * 8); ctx.lineTo(h[0] + Math.cos(an) * 30, h[1] + Math.sin(an) * 30); }
        stroke(ctx, LIMB * 1.3); if (!a.thumb && (cfg.pattern || []).includes('gloves')) { stroke(ctx, LIMB * 2.6); stroke(ctx, LIMB * 1.3, cfg.glove || '#fffdf6'); ctx.beginPath(); ctx.arc(h[0], h[1], 15, 0, Math.PI * 2); ctx.fillStyle = cfg.glove || '#fffdf6'; ctx.fill(); }
      }
    }
  }
  const headTilt = marks.headTilt || 0;              // the head (with its face, hair and hat) bent over at the neck
  if (headTilt) for (const c of EMIT ? [ctx, EMIT] : [ctx]) { c.save(); c.translate(CX, BODY_TOP); c.rotate(headTilt); c.translate(-CX, -BODY_TOP); }
  // head: ink first (heavier toward lower right, away from the sun), then the white face
  headPath(ctx, (ang) => OUTLINE * (1 + 0.75 * Math.max(0, Math.cos(ang - Math.PI / 4))));
  ctx.fillStyle = INK; ctx.fill();
  headPath(ctx); ctx.fillStyle = SKIN; ctx.fill();
  for (const f of EXTRA.skin) f(ctx, cfg, marks);
  const flush = Math.max(marks.flush || 0, (EXPRESSIONS[expr] || {}).flush || 0); if (flush > 0) drawFlush(ctx, flush);
  if (marks.green) { ctx.save(); headPath(ctx); ctx.clip(); ctx.fillStyle = `rgba(110,190,70,${0.5 * marks.green})`; ctx.fillRect(0, 0, CARD_W, CARD_H); ctx.restore(); SKIN = '#' + new THREE.Color(SKIN).convertLinearToSRGB().lerp(new THREE.Color(110 / 255, 190 / 255, 70 / 255), 0.5 * marks.green).convertSRGBToLinear().getHexString(); }      // seasick
  if (cfg.hair === 'part' && !marks.singed) drawHair(ctx, cfg, false);
  // face
  const fx = CX + turn * R * 0.12, ey = CY - R * 0.02;
  if (e.cheeks) {
    ctx.fillStyle = PALETTE.cheek; ctx.globalAlpha = 0.55;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + s * R * 0.48, CY + R * 0.28, R * 0.13, R * 0.08, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (marks.soot === 2) { drawBlack(ctx); SKIN = '#3e3333'; /* eyelids match the soot */ } else if (marks.soot) drawSoot(ctx);
  if (marks.coffee) drawCoffee(ctx);
  if (marks.spill) drawSpill(ctx, marks.spill);
  if (e.back) drawNape(ctx, cfg); else {
  drawEyes(ctx, e.eyes, fx, ey, turn);
  if (!e.noBrow) drawBrows(ctx, e, fx, ey, cfg);
  if (cfg.glasses) drawGlasses(ctx, cfg.glasses, fx, ey);
  if (!e.noNose) drawNose(ctx, fx + turn * R * 0.08, CY + R * 0.2, turn);
  if (cfg.beard) drawBeard(ctx, cfg.beard, cfg.hairColor || PALETTE.hair);
  if (e.tears) drawTears(ctx, fx, ey, marks.tears || 1);
  drawMouth(ctx, e.mouth, fx + turn * R * 0.05, CY + R * 0.46, cfg.goldTeeth);
  if (cfg.mustache) drawMustache(ctx, cfg.mustache, fx + turn * R * 0.06, CY + R * 0.33, cfg.hairColor || PALETTE.hair);
  }
  if (e.dazed) {                       // little dizzy swirl beside the head
    ctx.beginPath(); for (let i = 0; i < 40; i++) { const t = i / 39, an = t * Math.PI * 4, rr = 4 + t * 18; const x = CX + R * 0.88 + Math.cos(an) * rr, y = CY - R * 0.9 + Math.sin(an) * rr * 0.6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } stroke(ctx, 4);
  }
  if ((cfg.hair !== 'part' || marks.singed) && marks.hair !== 'none') drawHair(ctx, cfg, marks.singed);
  if (!marks.singed) { drawHat(ctx, cfg); if (cfg.hat === 'flight') drawFlightHelmet(ctx, cfg, marks); else if (TALL_HATS.includes(cfg.hat)) drawTallHat(ctx, cfg); }
  if (headTilt) { ctx.restore(); EMIT?.restore(); }
  if (a.overR && !cfg.articulated) { hose(ctx, r[1], [(r[1][0] + r[2][0]) / 2 + 8, (r[1][1] + r[2][1]) / 2 + 8], r[2]); if (cfg.gloves) drawColourHand(ctx, r[1], r[2], marks.handR || 'glove', cfg, false); }
  if (a.over && cfg.gloves) for (const [arm, side] of [[a.L, 'L'], [r, 'R']]) drawColourHand(ctx, [arm[2][0] + (side === 'L' ? -14 : 14), arm[2][1] + 60], arm[2], (side === 'R' && marks.handR) || 'glove', cfg, true);
  else if (a.over && !cfg.articulated) for (const [h, s] of [[a.L[2], -1], [r[2], 1]]) {        // palms over the cheeks, fingers up the face
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(h[0], h[1], 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const an = -Math.PI / 2 - s * (0.1 + i * 0.32); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + Math.cos(an) * 40, h[1] + Math.sin(an) * 40); } stroke(ctx, LIMB * 0.95);
  }
  if (marks.plaster) { ctx.save(); ctx.translate(fx + turn * R * 0.08, CY + R * 0.13); ctx.rotate(-0.25); ctx.beginPath(); ctx.roundRect(-34, -11, 68, 22, 10); inkFill(ctx, '#f2c79a', 4); ctx.beginPath(); ctx.roundRect(-12, -9, 24, 18, 3); ctx.fillStyle = '#fbe8d2'; ctx.fill(); ctx.restore(); }
  if (marks.frost) drawFrost(ctx, cfg, fx, turn, marks.frost);
  if (e.streams) drawStreams(ctx, fx, ey, e.streams);
  if (marks.sweat) drawSweat(ctx, marks.sweat === 2 ? 2 : 1);
  for (const f of EXTRA.over) f(ctx, cfg, marks, pose, EMIT);
  EMIT = null; SHAPE = null;
}

// ---------------------------------------------------------------- puffy normal map from alpha
// Head sphere for the face shading: radius covers the head and its ink outline; K < 1 keeps the rim from turning fully sideways.
const HEAD_SHADE_R = R + OUTLINE * 1.8, HEAD_SHADE_K = 0.78;
const smoothstepJS = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function normalFromAlpha(alpha, w, h, radius = LIT.card.dome, strength = LIT.card.domeK, HX = CX, HY = CY) {
  // two-pass chamfer distance to the nearest transparent pixel
  const INF = 1e9, d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = alpha[i] > 127 ? INF : 0;
  const A = 1, B = 1.4142;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!d[i]) continue; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + A);
    if (y > 0) { v = Math.min(v, d[i - w] + A); if (x > 0) v = Math.min(v, d[i - w - 1] + B); if (x < w - 1) v = Math.min(v, d[i - w + 1] + B); }
    if (x === 0 || y === 0 || x === w - 1) v = Math.min(v, 1);
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!d[i]) continue; let v = d[i];
    if (x < w - 1) v = Math.min(v, d[i + 1] + A);
    if (y < h - 1) { v = Math.min(v, d[i + w] + A); if (x < w - 1) v = Math.min(v, d[i + w + 1] + B); if (x > 0) v = Math.min(v, d[i + w - 1] + B); }
    d[i] = v;
  }
  // rounded profile: a quarter circle of `radius` px (part 3: radius ≥ a body's half-width, so the whole card is a dome)
  const hgt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const t = Math.min(d[i], radius) / radius; hgt[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * radius; }
  // part 3: smooth the height field (three box passes ≈ a gaussian) so the chamfer distance's star creases vanish
  const tmp = new Float32Array(w * h), br = 7;
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let acc = 0; const r0 = y * w;
      for (let x = -br; x <= br; x++) acc += hgt[r0 + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[r0 + x] = acc / (2 * br + 1); acc += hgt[r0 + Math.min(w - 1, x + br + 1)] - hgt[r0 + Math.max(0, x - br)]; } }
    for (let x = 0; x < w; x++) { let acc = 0;
      for (let y = -br; y <= br; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { hgt[y * w + x] = acc / (2 * br + 1); acc += tmp[Math.min(h - 1, y + br + 1) * w + x] - tmp[Math.max(0, y - br) * w + x]; } }
  }
  for (let i = 0; i < w * h; i++) if (alpha[i] <= 127) hgt[i] = 0;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const hx = hgt[y * w + Math.min(w - 1, x + 1)] - hgt[y * w + Math.max(0, x - 1)];
    const hy = hgt[Math.min(h - 1, y + 1) * w + x] - hgt[Math.max(0, y - 1) * w + x];
    // tangent space: +x right, +y up (canvas y is down)
    let nx = -hx * 0.5 * strength, ny = hy * 0.5 * strength, nz = 1;
    // the head (and the hat on it) is shaded as its own sphere: the outline-distance dome joins the head to the body at the
    // neck, which left a bright crease up from the chin and a flat plateau in the middle of the face
    const hr = Math.hypot(x - HX, y - HY) / HEAD_SHADE_R;
    if (hr <= 1 && alpha[i] > 127) {
      const sx = ((x - HX) / HEAD_SHADE_R) * HEAD_SHADE_K, sy = (-(y - HY) / HEAD_SHADE_R) * HEAD_SHADE_K;
      const a = smoothstepJS(0.9, 1.0, hr);            // blend into the outline dome at the very rim
      const ol = Math.hypot(nx, ny, 1), ox = nx / ol, oy = ny / ol; nx = sx * (1 - a) + ox * a; ny = sy * (1 - a) + oy * a; nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));
    }
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    out[i * 4] = (nx * 0.5 + 0.5) * 255; out[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; out[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; out[i * 4 + 3] = 255;
  }
  return out;
}

// ---------------------------------------------------------------- textures (cached)
const texCache = new Map();
export function cardTextures(cfg, pose, expr, marks = {}) {
  const key = `${marks.headTilt ? `ht${marks.headTilt}|` : ''}${marks.veil !== undefined ? `v${marks.veil}|` : ''}${marks.fear ? `fear${marks.fear}|` : ''}${marks.hang ? 'hang|' : ''}${marks.noLegs ? 'noLegs|' : ''}${cfg.id}|${pose}|${expr}|${marks.soot === 2 ? 2 : marks.soot ? 1 : 0}${marks.singed ? 1 : 0}${marks.coffee ? 'c' : ''}${marks.hair || ''}${marks.sweat || 0}${marks.flush || 0}${marks.tears ? 't' + marks.tears : ''}${marks.frost ? (marks.frost === 2 ? '|fr2' : '|fr') : ''}${marks.spill ? '|sp' + marks.spill : ''}${cfg.gloves ? `|h${marks.handR || ''}${marks.noHand || ''}${marks.helm || 0}${marks.dent ? 'd' : ''}${marks.mask || ''}${marks.green || 0}${marks.plaster ? 'p' : ''}` : ''}${marks.legs ? '|l' + marks.legs : ''}|${marks.turn ?? cfg.turn ?? 0.4}|${cfg.articulated ? 'rig' : 'card'}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const glowy = (EXPRESSIONS[expr] || {}).eyes === 'glow' || !!(EXPRESSIONS[expr] || {}).glow;
  let ec = null; if (glowy) { ec = document.createElement('canvas'); ec.width = CARD_W; ec.height = CARD_H; }
  drawCard(ctx, cfg, pose, expr, marks, ec ? ec.getContext('2d') : null);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const img = ctx.getImageData(0, 0, CARD_W, CARD_H).data, alpha = new Uint8Array(CARD_W * CARD_H);
  for (let i = 0; i < alpha.length; i++) alpha[i] = img[i * 4 + 3];
  const nc = document.createElement('canvas'); nc.width = CARD_W; nc.height = CARD_H;
  const ht = marks.headTilt || 0, neck = CY - BODY_TOP;                                        // where the tilted head's centre is
  nc.getContext('2d').putImageData(new ImageData(normalFromAlpha(alpha, CARD_W, CARD_H, undefined, undefined, CX - neck * Math.sin(ht), BODY_TOP + neck * Math.cos(ht)), CARD_W, CARD_H), 0, 0);
  const normalMap = new THREE.CanvasTexture(nc); normalMap.colorSpace = THREE.NoColorSpace;
  // shadow silhouette (20 Dec 2026): the picture's alpha grown by LIT.card.shadowDilate px and kept without mipmaps, so the
  // 1 cm ink legs and arms survive the shadow pass (mipmapped alpha faded them out and the shadow floated off the feet)
  const sc = document.createElement('canvas'); sc.width = CARD_W; sc.height = CARD_H; const sx = sc.getContext('2d'), dr = LIT.card.shadowDilate;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; sx.drawImage(c, Math.cos(a) * dr, Math.min(0, Math.sin(a) * dr)); }
  sx.drawImage(c, 0, 0);
  const shadowMap = new THREE.CanvasTexture(sc); shadowMap.generateMipmaps = false; shadowMap.minFilter = THREE.LinearFilter; shadowMap.colorSpace = THREE.SRGBColorSpace;
  let emissiveMap = null; if (ec) { emissiveMap = new THREE.CanvasTexture(ec); emissiveMap.colorSpace = THREE.SRGBColorSpace; }
  const v = { map, normalMap, emissiveMap, shadowMap };
  texCache.set(key, v);
  return v;
}

// ---------------------------------------------------------------- fists (drawn hands closing over a held prop)
let fistGeo = null, fistMat = null;
function fistMesh() {
  if (!fistGeo) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.beginPath(); x.ellipse(32, 32, 28, 24, 0, 0, Math.PI * 2); x.fillStyle = INK; x.fill();      // an ink fist, like the limbs
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    fistGeo = new THREE.PlaneGeometry(0.055, 0.055);
    fistMat = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, emissive: new THREE.Color().setRGB(0.35, 0.35, 0.35), emissiveMap: map });
  }
  const m = new THREE.Mesh(fistGeo, fistMat); m.name = 'fist'; m.castShadow = true; return m;
}

let blackTex = null;
const BLACK_TEX = () => { if (!blackTex) { blackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blackTex.needsUpdate = true; } return blackTex; };

// ---------------------------------------------------------------- the card object
const _v = new THREE.Vector3();
const phaseOf = (name) => { let h = 2166136261; for (const ch of String(name)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return (h / 4294967296) * 6; };
export class Card {
  /** cfg: { id, body, pattern[], tie, hat, hatColor, hair, turn }. */
  constructor(cfg, { pose = 'stand', expr = 'neutral', marks = {}, name, contact = true } = {}) {
    this.cfg = cfg; this.name = name || cfg.id;
    this.group = new THREE.Group();
    this.pivot = new THREE.Group(); this.group.add(this.pivot);
    const geo = new THREE.PlaneGeometry(CARD_W * PX_M, CARD_H * PX_M).translate(0, (CARD_H * PX_M) / 2, 0);
    this.lit = look() === 'lit';
    this.mat = this.lit ? litCardMaterial()
      : new THREE.MeshLambertMaterial({ alphaTest: 0.5, side: THREE.FrontSide, shadowSide: THREE.DoubleSide, emissive: new THREE.Color().setRGB(0.35, 0.35, 0.35), normalScale: new THREE.Vector2(1, 1) });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.depthMat = new THREE.MeshDepthMaterial({ alphaTest: 0.5 });
    if (this.lit) {
      // lit look: the card takes cast shadows (a sign's shadow across a face); a hidden proxy turned to face the sun casts
      // the card's own shadow, the whole figure laid on the ground away from the sun (shadeCard turns it every frame)
      this.mesh.castShadow = false; this.mesh.receiveShadow = true;
      // three.js copies map, alphaTest and side from this material onto the depth material in the shadow pass, so it
      // carries the card's picture, the alpha cut and both sides (never drawn on screen: no colour, no depth)
      this.proxyMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaTest: 0.5, side: THREE.DoubleSide });
      // 22 Dec 2026: the caster keeps its feet on the card's own feet and twists toward the sun above the ankles, so the
      // shadow always starts at the feet, also when the light comes from the side
      const twist = this.proxyTwist = { value: 0 };
      this.depthMat.onBeforeCompile = (sh) => { sh.uniforms.uTwist = twist; sh.vertexShader = 'uniform float uTwist;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float tw = uTwist * smoothstep(0.03, 0.34, position.y); transformed = vec3(position.x * cos(tw), position.y, -position.x * sin(tw)); }'); };
      this.depthMat.customProgramCacheKey = () => 'card-shadow-twist';
      this.proxy = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * PX_M, CARD_H * PX_M, 1, 60).translate(0, (CARD_H * PX_M) / 2, 0), this.proxyMat);
      this.proxy.castShadow = true; this.proxy.customDepthMaterial = this.depthMat; this.proxy.name = 'card-shadow';
      this.pivot.add(this.proxy);
      // part 3: a soft dark patch where the feet meet the ground (the cheap stand-in for ambient occlusion)
      if (contact) { this.contact = contactShadow(LIT.card.contactW, LIT.card.contactD, { strength: LIT.card.contactK }); this.group.add(this.contact); }
    } else {
      // flat look: paper people cast shadows but never take them
      this.mesh.castShadow = true; this.mesh.receiveShadow = false;
      this.mesh.customDepthMaterial = this.depthMat;
    }
    this.pivot.add(this.mesh);
    // QA round: the framing audit ignores rays through the empty card around the figure (above the head and hat, beside the head and body)
    this.mesh.userData.coverTop = (CARD_H - CY + R) * PX_M + 0.3; this.mesh.userData.cardH = CARD_H * PX_M; this.mesh.userData.cardW = CARD_W * PX_M; this.mesh.userData.coverHalfW = (R + OUTLINE) * PX_M + 0.03;
    this.motion = { rock: 0.025, rockHz: 0.9, bob: 0.015, bobHz: 1.8, lean: 0, hop: null, phase: phaseOf(this.name) };   // seeded from the name: every worker page draws the same motion
    this.timeline = [];              // [{ t, pose, expr, marks }] swaps, no in-betweens
    this.set(pose, expr, marks);
  }
  set(pose, expr, marks = this.marks || {}) {
    if (pose === this.pose && expr === this.expr && marks === this.marks) return this;
    this.pose = pose; this.expr = expr; this.marks = marks;
    const { map, normalMap, emissiveMap, shadowMap } = cardTextures(this.cfg, pose, expr, marks);
    if (this.lit) { this.mat.uniforms.map.value = map; this.mat.uniforms.normalMap.value = normalMap; this.mat.uniforms.emissiveMap.value = emissiveMap || BLACK_TEX(); this.mat.uniforms.emK.value = emissiveMap ? LIT.card.emK : 0; } else { this.mat.map = map; this.mat.emissiveMap = map; this.mat.normalMap = normalMap; }
    this.depthMat.map = shadowMap; if (this.proxyMat) { this.proxyMat.map = shadowMap; this.proxyMat.needsUpdate = true; }
    this.mat.needsUpdate = true; this.depthMat.needsUpdate = true;
    return this;
  }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
  /**
   * Put a prop in the card's hands (fix round): the prop turns with the card, sits just in front of it, and drawn
   * fists close over its grip so it never floats. Props are built with their origin at the grip and their long axis
   * along +y. How the hands take it follows the pose:
   *  - two-hand poses (push, pushL): the grip sits in the rear hand and the prop aims through the front hand (a pole);
   *  - hold: the grip sits between both hands at the chest (a bucket handle, a note, a box);
   *  - every other pose: the grip sits in the prop hand (`side`, default R), tilted away from the head for lift.
   * Options: `hand` (pose name, default the card's pose, or [x, y] card metres), `z` (m in front of the card),
   * `scale`, `rot` (added after the aim), `side` ('L' | 'R'), `fists` (false to draw none).
   */
  hold(obj, { hand = this.pose, z = 0.06, scale = 1, rot = [0, 0, 0], side = 'R', fists = true } = {}) {
    let at, aim = 0, hands = [];
    if (Array.isArray(hand)) { at = hand; hands = [hand]; }
    else {
      const g = GRIPS[hand] || GRIPS.hold;
      if (hand === 'push' || hand === 'pushL') {
        const [rear, front] = hand === 'push' ? [g.L, g.R] : [g.R, g.L];
        at = rear; aim = Math.atan2(-(front[0] - rear[0]), front[1] - rear[1]); hands = [rear, front];
      } else if (hand === 'hold') { at = HANDS.hold; hands = [g.L, g.R]; }
      else { at = g[side]; hands = [at]; if (hand === 'lift') aim = side === 'R' ? -0.45 : 0.45; }
    }
    obj.position.set(at[0], at[1], z); obj.scale.setScalar(scale); obj.rotation.set(rot[0], rot[1], rot[2] + aim);
    // a prop may name where hands close on it (userData.grips, prop-local metres): a note by its two edges
    if (obj.userData.grips) { obj.updateMatrix(); hands = obj.userData.grips.map(([gx, gy]) => { const v = new THREE.Vector3(gx, gy, 0).applyMatrix4(obj.matrix); return [v.x, v.y]; }); }
    if (this.held) this.pivot.remove(this.held);
    if (this.fists) for (const f of this.fists) this.pivot.remove(f);
    this.held = obj; this.pivot.add(obj);
    this.fists = fists ? hands.map(([x, y]) => { const f = fistMesh(); f.position.set(x, y, z + (obj.userData.grips ? 0.01 : 0.075 * scale)); this.pivot.add(f); return f; }) : [];
    return this;
  }
  /** Drop what the card holds (the prop stays where it is in the world: a falling glass, a dropped note). */
  release() {
    if (!this.held) return null;
    const o = this.held; o.updateMatrixWorld(); const m = o.matrixWorld.clone();
    this.pivot.remove(o); for (const f of this.fists || []) this.pivot.remove(f);
    this.held = null; this.fists = [];
    m.decompose(o.position, o.quaternion, o.scale);
    return o;
  }
  /** Face swaps on a timeline: list of { t, pose?, expr?, marks? }. */
  swaps(list) { this.timeline = list.slice().sort((a, b) => a.t - b.t); return this; }
  update(t) {
    let cur = null; for (const k of this.timeline) if (k.t <= t) cur = k;
    if (cur) this.set(cur.pose ?? this.pose, cur.expr ?? this.expr, cur.marks ?? this.marks);
    const m = this.motion, ph = m.phase;
    this.pivot.rotation.z = m.lean + m.rock * Math.sin((t * m.rockHz + ph) * Math.PI * 2);
    let y = m.bob * (0.5 + 0.5 * Math.sin((t * m.bobHz + ph) * Math.PI * 2));
    if (m.hop) { const u = ((t - m.hop.t0) % m.hop.every) / m.hop.dur; if (t >= m.hop.t0 && u >= 0 && u <= 1) y += m.hop.h * 4 * u * (1 - u); }
    this.pivot.position.y = y;
  }
  /** Turn about Y only, toward the camera. */
  face(camera) {
    camera.getWorldPosition(_v);
    const p = this.group.position;
    // fix round 3: a lens more than 14° above the head leans the card back (from the feet) so its face turns up to it, so high and top
    // angles show a whole person, not a squashed sliver
    const hy = p.y + CARD_M * 0.77, el = Math.atan2(_v.y - hy, Math.hypot(_v.x - p.x, _v.z - p.z));
    const tilt = Math.max(0, el - 0.25);
    this.group.rotation.set(-tilt, Math.atan2(_v.x - p.x, _v.z - p.z), 0, 'YXZ');     // lean back: the face turns up to the lens
  }
  /**
   * Fix round 4: paper people read white from any side. A card turned away from the sun (seen through a windshield,
   * from a POV, against the light) or lit by the moon glows up to match a sunlit one, so no face goes grey; indoor cards
   * keep a higher floor under the lamp.
   */
  /** Per-frame light: the lit look shades the card from the sun; the flat look lifts it with emissive paper white. */
  light(sun, grade = 'exterior') {
    if (this.lit) { shadeCard(this, sun?.userData?.dir, sun?.color, grade, sun?.shadow?.camera); return; }
    if (!sun) { this.mat.emissive.setScalar(0.6); return; }
    this.paperLight(sun.userData.dir, grade);
  }
  paperLight(sunDir, grade = 'exterior') {
    const yaw = this.group.rotation.y, lit = Math.max(0, Math.sin(yaw) * sunDir.x + Math.cos(yaw) * sunDir.z);
    // indoors the warm lamp pool must not turn a red cap orange or a white face peach: a higher floor keeps paper colours
    const base = grade === 'interior' ? 0.6 : 0.35;
    this.mat.emissive.setScalar(Math.min(0.85, base + 0.9 * Math.max(0, 0.42 - lit) + (grade === 'night' ? 0.2 : 0)));
  }
  headCenter(v = new THREE.Vector3()) { return v.copy(this.group.position).add(new THREE.Vector3(0, (CARD_H - CY) * PX_M + this.pivot.position.y, 0)); }
  headRadius() { return R * PX_M; }
}
