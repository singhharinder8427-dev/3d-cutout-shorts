// Writes audio.json for "The Second Lamp" from the film's own timings: node videos/second-lamp/cues.mjs
// Recorded sounds (Epidemic Sound, see sfx_sources.md) live in out/sfx/ (not committed).
import fs from 'node:fs';
import path from 'node:path';
import WORDS from './words.js';

const W = (i) => WORDS[i].start, END = WORDS[WORDS.length - 1].end + 0.1, FILM = 52.2;
const F = (name, t, gain_db, o = {}) => ({ file: `out/sfx/${name}.mp3`, t: +t.toFixed(3), gain_db, ...o }), K = (kind, t, gain_db, o = {}) => ({ kind, t: +t.toFixed(3), gain_db, duck: true, ...o });
// the moments the picture makes (scene.js)
const EV = { out: W(4), lit: W(40), shut: 13.12, knock: W(45), open: W(48), sit: 26.15, frost: W(100), ring: W(114), answer: W(124), reveal: W(148), him2: W(153), pots: W(157) - 0.2, faint: W(164) + 0.15, bolt0: W(166), bolt1: W(167), dead: W(167) + 0.25, floor: END - 0.75 };

const beds = [
  F('drone', 0, -18, { from: 2, dur: FILM, loop: true, xfade: 2, duck: 0.6 }),
  F('night', 0, -29, { from: 40, dur: FILM, loop: true, xfade: 2, duck: 0.5 }),
  F('night', 0, -21, { from: 12, dur: 12.9, fade_in: 0.02, fade_out: 0.5, duck: 0.6 }), F('night', EV.open + 0.1, -25, { from: 30, dur: 8.6, fade_in: 0.4, fade_out: 0.5, duck: 0.6 }), F('night', 51.55, -21, { from: 11.35, dur: 0.65, fade_in: 0.2, fade_out: 0.02 }),
  F('tv', 21.0, -31, { from: 5, dur: 11, fade_in: 1.5, fade_out: 1, duck: 0.5, pan: -0.3 }), F('fire', 32.2, -23, { from: 10, dur: 16.8, fade_in: 0.8, fade_out: 0.6, duck: 0.6, pan: 0.25 }),
  // the heart: slow when something is wrong, fast once you know, gone when you fall
  F('heart58', 23.6, -17, { dur: 8.6, fade_in: 2, fade_out: 1.2, duck: 0.55 }), F('heart58', EV.ring, -14, { dur: EV.answer - EV.ring, fade_in: 0.5, fade_out: 0.3, duck: 0.64 }),
  F('heart115', EV.answer, -14, { dur: 7.6, fade_in: 0.4, fade_out: 0.2, duck: 0.68 }), F('heart115', EV.reveal, -10.5, { dur: EV.floor - EV.reveal, fade_in: 0.2, fade_out: 0.1, duck: 0.7 }),
  F('strings', 28.6, -17, { from: 0.4, dur: 3.0, fade_in: 0.4, fade_out: 1, duck: 0.6 }), F('strings', EV.reveal + 0.3, -15, { from: 1.0, dur: 5.5, fade_in: 0.1, fade_out: 1.5, duck: 0.8 }),
  F('whispers', 20.8, -22, { dur: 4.5, fade_in: 1.5, fade_out: 1, duck: 0.65 }), F('whispers', 40.2, -21, { from: 5, dur: 3.8, fade_in: 0.8, fade_out: 0.2, duck: 0.75 }), F('whispers', 48.4, -18, { from: 9, dur: 2.9, fade_in: 0.6, fade_out: 0.3, duck: 0.65 }),
  F('breath_m', 36.4, -20, { from: 0.2, dur: 3.6, fade_in: 0.4, fade_out: 0.3, duck: 0.65 }), F('breath_m', 41.0, -23, { from: 4.3, dur: 3.0, fade_in: 0.3, fade_out: 0.1, duck: 0.65 }), F('breath_m', 45.6, -17, { from: 1.8, dur: 4.2, fade_in: 0.2, fade_out: 0.2, duck: 0.82 }),
  // build-ups, each ending on its scare
  F('riser', EV.knock - 1.9, -19, { from: 14.1, dur: 1.9, fade_in: 0.8, fade_out: 0.04, duck: 0.6 }), F('riser', EV.reveal - 2.9, -16, { from: 13.1, dur: 2.9, fade_in: 1, fade_out: 0.04, duck: 0.8 }), F('riser', EV.floor - 1.9, -16, { from: 14.1, dur: 1.9, fade_in: 0.6, fade_out: 0.04, duck: 0.8 }),
];
const scares = [
  // three slow knocks, each one hit cut from the recording
  ...[0, 0.33, 0.66].map((d, i) => F('knock', EV.knock - 0.04 + d, -6 + i * 0.7, { from: [2.64, 10.4, 7.12][i], dur: 0.2, fade_out: 0.1, duck: 0.5 })), F('gasp1', EV.knock + 0.18, -14, { duck: 0.68 }), F('sting', EV.knock, -17, { dur: 1.2, fade_out: 0.6, duck: 0.68 }),
  F('sting', EV.open + 0.55, -16, { from: 5.66, dur: 2.0, fade_out: 1, duck: 0.68 }),
  F('ice', EV.frost - 0.05, -13, { from: 3.4, dur: 2.0, fade_out: 0.5, duck: 0.6 }), F('gasp3', EV.frost + 0.05, -12, { duck: 0.68 }), F('sting', EV.frost, -16, { from: 5.66, dur: 1.8, fade_out: 1, duck: 0.68 }),
  F('sting', W(120), -13, { from: 5.66, dur: 2.2, fade_out: 1.1, duck: 0.82 }), F('gasp1', W(121), -12, { duck: 0.68 }),
  F('sting', EV.reveal, -7, { dur: 1.6, fade_out: 0.9, duck: 0.78 }), F('gasp3', EV.reveal + 0.1, -9, { duck: 0.68 }), F('scream_m', EV.him2 + 0.1, -16, { from: 0.1, dur: 0.9, fade_out: 0.4, duck: 0.8 }),
  F('scream_m', 49.1, -11, { from: 0.1, dur: 0.75, fade_out: 0.35, duck: 0.82 }), F('gasp1', EV.faint, -10, { duck: 0.68 }), F('bodyfall', EV.floor - 0.06, -7, { from: 4.38, dur: 0.9, fade_out: 0.4, duck: 0.6 }), F('sting', EV.floor, -13, { dur: 0.75, fade_out: 0.4, duck: 0.68 }),
];
const things = [
  F('gust', 0, -14, { from: 0.75, dur: 1.5, fade_in: 0.02, fade_out: 0.5, duck: 0.6 }), F('blow', EV.out - 0.06, -9, { from: 0.42, dur: 0.8, fade_out: 0.3, duck: 0.6 }),
  F('match', EV.lit - 0.36, -11, { dur: 1.7, fade_out: 0.6, duck: 0.6 }),
  F('door', 12.5, -14, { from: 1.55, dur: 0.6, fade_out: 0.1, duck: 0.6 }), K('thud', EV.shut, -13), F('door', EV.open, -11, { from: 0.28, dur: 1.3, fade_out: 0.4, duck: 0.6 }), F('door', 22.6, -16, { from: 1.55, dur: 0.75, fade_out: 0.1, duck: 0.6 }), K('thud', 23.36, -16),
  F('chair', EV.sit, -11, { from: 0, dur: 0.9, fade_out: 0.2, duck: 0.55 }), F('chair', 41.0, -13, { from: 3.2, dur: 0.8, fade_out: 0.2, duck: 0.6, pan: 0.5 }), K('drip', 24.2, -20), K('drip', 25.3, -21), K('drip', 27.0, -22),
  F('ring', EV.ring, -15, { from: 0.02, dur: EV.answer - EV.ring - 0.05, fade_out: 0.05, duck: 0.8 }), K('tick', EV.answer, -16),
  F('pots', EV.pots + 0.38, -13, { dur: 2.2, fade_out: 0.8, duck: 0.84, pan: -0.4 }),
  F('bolt', EV.bolt0 - 0.05, -6, { from: 0.48, dur: 0.6, duck: 0.45 }), F('bolt', EV.bolt1 - 0.04, -5, { from: 1.54, dur: 0.4, duck: 0.45 }),
  F('blow', EV.dead - 0.06, -9, { from: 0.42, dur: 0.7, fade_out: 0.3, duck: 0.6 }), K('whoosh', 51.4, -15), F('gust', 51.6, -14, { from: 0.15, dur: 0.6, fade_in: 0.15, fade_out: 0.02, duck: 0.6 }),
];
// a step on every plant of a foot, from the film's own walks (scene.js MOVES)
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), WALK = { you: [[11.6, 13.0, 1.55], [20.6, 21.5, 0.46], [25.3, 26.7, 1.57], [31.6, 32.9, 1.70], [32.9, 33.9, 1.45], [40.9, 41.9, 0.57], [48.9, 49.3, 0.84], [49.3, 50.0, 1.57]], him: [[20.8, 23.4, 1.95], [23.6, 26.0, 1.74], [48.35, 49.95, 3.30]] }; void D;
const FLIP = [[4.72, 0.3], [5.22, 0.3], [13.2, 0.3], [27.92, 0.32]], WET = [[12.04, 0.5], [15.0, 0.5], [17.54, 0.5], [23.02, 0.5]], steps = [];
for (const [who, list] of Object.entries(WALK)) for (const [t0, t1, d] of list) { const n = Math.max(2, Math.ceil(d / 0.38)), tau = (t1 - t0) / (n + 1); for (let k = 0; k <= n; k++) { const [from, dur] = (who === 'you' ? FLIP : WET)[k % 4]; steps.push(F(who === 'you' ? 'flip' : 'wet', t0 + tau * (k + 0.96) - 0.02, who === 'you' ? (t0 > 48 ? -15 : -17) : -14, { from, dur, fade_in: 0.01, fade_out: 0.1, duck: 0.7 })); } }
// two unseen feet in the lane, far away, while the real lane should be empty
for (const t of [3.15, 3.75, 4.35]) steps.push(F('wet', t, -19, { from: 15.0, dur: 0.5, fade_out: 0.15, duck: 0.4, pan: 0.6 }));
const out = { tail: +(FILM - 52.18).toFixed(3), lufs: -14, limit: 0.78, voice_margin: 9.5, max_density: 160, sfx: [...beds, ...scares, ...things, ...steps] };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'audio.json'), JSON.stringify(out, null, 1));
console.log(out.sfx.length, 'cues,', steps.length, 'footsteps', EV);
