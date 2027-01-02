// EXPERIMENT (2 Jan 2027): the visual style of the user's research report, for Hindi Shorts. Read README.md in this folder first.
// Opt-in: only a film that imports this file changes. Grades are added under new names, faces under new names; nothing old is replaced.
import * as THREE from 'three';
import { EXPRESSIONS, EXTRA, GEO, LIT, makeSky } from 'cutout';

const { R, INK, stroke } = GEO;
/** The report's palettes. key = the named light of the shot, warm = the second, warm light of a night. */
export const PALETTES = {
  day: { zenith: '#124fb4', horizon: '#BFE3FA', key: '#FFE2B0', shadow: '#352933', grade: 'hi-day', card: { key: '#fff4e2', shadow: '#c9b4d2', lum: 0.72, rim: '#ffd9a0', rimAmt: 0.35 } },
  dusk: { zenith: '#43287e', horizon: '#FF9A76', key: '#FFB86B', shadow: '#3A2340', grade: 'hi-dusk', card: { key: '#ffd9b0', shadow: '#a07fc0', lum: 0.6, rim: '#ff9a5a', rimAmt: 0.6 } },
  night: { zenith: '#10163A', horizon: '#3B3F8F', key: '#8FA2FF', warm: '#FFB454', shadow: '#171328', grade: 'hi-night', card: { key: '#ffdcae', shadow: '#6f62b8', lum: 0.5, rim: '#8fa2ff', rimAmt: 0.6 } },
  indoor: { walls: '#1E1A22', key: '#FFD28A', shadow: '#120E14', grade: 'hi-indoor', card: { key: '#ffe2b0', shadow: '#8a6c96', lum: 0.5, rim: '#ffc878', rimAmt: 0.5 } },
};
// mul and add work on linear light before saturation: a little less green everywhere, and a plum lift that only the dark tones feel.
// Worked out on paper from the report's measured colours (style.test.mjs); to be tuned on the first approved stills.
Object.assign(LIT.grades, {
  'hi-day': { ev: -0.38, contrast: 1.2, sat: 1.12, bloomThr: 0.8, bloomK: 0.4, mul: [1.0, 0.95, 1.06], add: [0.003, -0.003, 0.007] },
  'hi-dusk': { ev: -0.1, contrast: 1.12, sat: 1.02, bloomThr: 0.8, bloomK: 0.5, mul: [0.98, 0.93, 1.06], add: [0.004, -0.001, 0.009] },
  'hi-night': { ev: -0.25, contrast: 1.1, sat: 1.0, bloomThr: 0.8, bloomK: 0.5, mul: [0.92, 0.88, 1.08], add: [0.003, -0.001, 0.007] },
  'hi-indoor': { ev: -0.05, contrast: 1.1, sat: 1.0, bloomThr: 0.8, bloomK: 0.5, mul: [1.0, 0.95, 1.02], add: [0.003, -0.001, 0.004] },
});
/** Sky and grade of a mood on a world: const P = mood(world, 'night'). The film still places its own named lamp, window or moon. */
export function mood(world, name, { stars = name === 'night' } = {}) {
  const P = PALETTES[name]; if (!P) throw new Error(`mood "${name}": ${Object.keys(PALETTES).join(', ')}`);
  world.grade = P.grade; if (P.zenith) world.scene.add(makeSky({ zenith: P.zenith, horizon: P.horizon, stars })); return P;
}

/** People in the mood's own light: lit side, shade side and a rim. Call once for each card after it is made. */
export function dressLight(card, P) {
  const old = card.light.bind(card), c = (h) => new THREE.Color(h).convertLinearToSRGB(), lum = (q) => 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b, L = P.card;
  card.light = (sun, grade) => { old(sun, grade); const u = card.mat.uniforms, key = c(L.key), sh = c(L.shadow); sh.multiplyScalar((L.lum * lum(key)) / lum(sh)); u.keyCol.value.copy(key); u.shadowCol.value.copy(sh); u.rimCol.value.copy(c(L.rim)); u.rimAmt.value = L.rimAmt; };
  return card;
}

// ---------------------------------------------------------------- faces: eyes and brows do the acting
const pair = (draw) => (ctx, ex, ey, turn) => { const skin = lidColour(ctx, ex, ey); for (const s of [-1, 1]) { ctx.save(); draw(ctx, ex + s * R * 0.3, ey, R * 0.115, R * 0.19, s, skin); ctx.restore(); } };
/** The person's own skin, a little darker, read off the face between the eyes: for the lids. */
const lidColour = (c, x, y) => { const m = c.getTransform(), [q, g, b, a] = c.getImageData(Math.round(m.a * x + m.c * y + m.e), Math.round(m.b * x + m.d * y + m.f), 1, 1).data; return a ? `rgb(${[q, g, b].map((v) => Math.round(v * 0.9)).join(',')})` : '#e9e2ea'; };
/** White eye with a ring; the pupil sits at px, py (-1..1); lid 0-1 closes it from above. */
const ball = (px, py, { size = 0.5, lid = 0, big = 1.5 } = {}) => pair((c, x, y, w, h, s, skin) => {
  const a = w * big, b = h * big * 0.82; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = '#fffdf7'; c.fill(); c.save(); c.clip();
  c.fillStyle = INK; c.beginPath(); c.arc(x + px * a * 0.55, y + py * b * 0.5, w * size * big * 0.72, 0, 7); c.fill();
  if (lid) { c.fillStyle = skin; c.fillRect(x - a, y - b, 2 * a, 2 * b * lid); }
  c.restore(); c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); stroke(c, 6);
  if (lid) { const ly = y - b + 2 * b * lid, q = a * Math.sqrt(Math.max(0, 1 - ((ly - y) / b) ** 2)); c.beginPath(); c.moveTo(x - q, ly); c.lineTo(x + q, ly); stroke(c, 8); }
});
Object.assign(EXTRA.eyes, {
  'hi-dead': ball(0, 0.35, { lid: 0.5 }), 'hi-deadL': ball(-0.9, 0.35, { lid: 0.5 }), 'hi-deadR': ball(0.9, 0.35, { lid: 0.5 }),
  'hi-sideL': ball(-1, 0), 'hi-sideR': ball(1, 0), 'hi-ring': ball(0, 0, { size: 0.24, big: 1.9 }),
  'hi-flat': pair((c, x, y, w) => { c.beginPath(); c.moveTo(x - w * 1.35, y); c.lineTo(x + w * 1.35, y); stroke(c, 9); }),
});
Object.assign(EXPRESSIONS, {
  deadpan: { eyes: 'hi-dead', brow: [0, -2], mouth: 'frown' }, deadpanL: { eyes: 'hi-deadL', brow: [0, -2], mouth: 'frown' }, deadpanR: { eyes: 'hi-deadR', brow: [0, -2], mouth: 'frown' },
  annoyed: { eyes: 'hi-dead', brow: [0.45, -5], mouth: 'frown' }, turnShock: { eyes: 'hi-ring', brow: [-0.3, 18], mouth: 'o' },
  glanceL: { eyes: 'hi-sideL', brow: [0.1, 2], mouth: 'frown' }, glanceR: { eyes: 'hi-sideR', brow: [0.1, 2], mouth: 'frown' },
  trick: { eyes: 'hi-dead', brow: [0.08, 0], browUp: true, mouth: 'smirk' }, calm: { eyes: 'hi-flat', brow: [0, 2], mouth: 'smirk' },
  strain: { eyes: 'squeeze', brow: [0.4, 0], mouth: 'gritted' },
});
/** A face and the small changes that keep it alive while it is held. Big feelings (payoff, panic) stay with their own faces. */
const IDLE = { deadpan: ['deadpan', 'deadpanR', 'deadpan', 'deadpanL'], annoyed: ['annoyed', 'deadpanR', 'annoyed', 'deadpanL'], trick: ['trick', 'glanceR', 'trick', 'calm'], glance: ['glanceR', 'deadpan', 'glanceL', 'deadpan'], calm: ['calm', 'deadpan', 'calm', 'deadpanR'],
  worried: ['worried', 'glanceL', 'worried', 'glanceR'], happy: ['happy', 'laugh', 'happy', 'bliss'], turnShock: ['turnShock', 'surprised', 'turnShock', 'scream'], sad: ['sad', 'worried', 'sad', 'calm'] };
export const MAX_HOLD = 2;
/**
 * Face keys for Card.swaps(): beats = [{ t, face }] on the spoken words (shot seconds), to = the shot's length. Between two beats a held
 * face changes every `every` s (never over 2 s) with a 0.1 s blink on the way. `seed` keeps two people out of step.
 */
export function faceTrack(beats, to, { every = 1.3, seed = 0 } = {}) {
  const b = beats.slice().sort((p, q) => p.t - q.t), out = [], step = Math.min(every, MAX_HOLD - 0.2);
  b.forEach((k, i) => { const end = i + 1 < b.length ? b[i + 1].t : to, set = IDLE[k.face] || [k.face, 'blink']; if (!EXPRESSIONS[set[0]]) throw new Error(`faceTrack: no face "${k.face}"`);
    out.push({ t: k.t, expr: set[0] }); let n = 1;
    for (let t = k.t + step * (0.75 + 0.25 * ((seed * 0.618) % 1)); t < end - 0.35; t += step) { out.push({ t: +t.toFixed(3), expr: 'blink' }, { t: +(t + 0.1).toFixed(3), expr: set[n++ % set.length] }); } });
  return out;
}
/** Seconds where one face is held too long in a list of keys: [] is right. */
export function longHolds(keys, to, max = MAX_HOLD) {
  const k = keys.filter((q) => q.expr).sort((a, b) => a.t - b.t), bad = []; let from = 0;
  for (let i = 1; i <= k.length; i++) if (i === k.length || k[i].expr !== k[from].expr) { const d = (i < k.length ? k[i].t : to) - k[from].t; if (d > max + 1e-6) bad.push({ t: k[from].t, face: k[from].expr, held: +d.toFixed(2) }); from = i; }
  return bad;
}
/** Every main person: silhouette (hat or hair), one signature colour, 2-3 details, one prop. Returns what is missing. `cast` = [{ name, silhouette, colour, details: [], prop, rival? }] */
export function castGaps(cast) {
  const bad = []; for (const c of cast) { for (const k of ['silhouette', 'colour', 'prop']) if (!c[k]) bad.push(`${c.name}: no ${k}`); if ((c.details || []).length < 2) bad.push(`${c.name}: fewer than 2 details`); }
  const seen = {}; for (const c of cast) { for (const k of ['silhouette', 'colour']) { const v = `${k} ${c[k]}`; if (c[k] && seen[v]) bad.push(`${c.name} and ${seen[v]} share the ${v}`); seen[v] = c.name; } } return bad;
}
