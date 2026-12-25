// Writes audio.json for "The Second Packet of Milk" from the film's own timings: node videos/milk-packet/cues.mjs
// Recorded sounds (Epidemic Sound, see sfx_sources.md) live in out/sfx/ (not committed); a few small mechanical ones are code-made.
import fs from 'node:fs';
import path from 'node:path';
import { FOOTFALLS } from './gait.js';
import { EV, W } from './time.js';

const F = (name, t, gain_db, o = {}) => ({ file: `out/sfx/${name}.mp3`, t: +t.toFixed(3), gain_db, ...o }), K = (kind, t, gain_db, o = {}) => ({ kind, t: +t.toFixed(3), gain_db, duck: true, ...o });
const bed = [
  F('drone', 0, -18.2, { from: 2, dur: 58.6, loop: true, xfade: 2, duck: 0.6 }),
  // the morning: crows of an Indian lane, at both ends so the loop joins
  F('morning', 0, -22, { from: 54, dur: 10.5, fade_in: 0.02, fade_out: 3, duck: 0.65 }), F('morning', 36.6, -24, { from: 8, dur: 8, fade_in: 1.2, fade_out: 3, duck: 0.65 }), F('morning', 56.6, -22, { from: 52, dur: 2, fade_in: 1.0, fade_out: 0.02 }),
  // the heart: slow when something is wrong, fast when it is on you, gone when you fall
  F('heart58', 13.6, -17.2, { dur: 9, fade_in: 2, fade_out: 1.5, duck: 0.55 }), F('heart58', 31.2, -10.2, { dur: 4.4, fade_in: 0.8, fade_out: 0.1, duck: 0.55 }), F('heart115', 35.6, -12.2, { dur: 2.2, fade_out: 1.2, duck: 0.55 }),
  F('heart115', 42.9, -11.2, { dur: 7.4, fade_in: 0.6, fade_out: 0.4, duck: 0.55 }), F('heart115', 50.3, -8.2, { dur: 6.0, fade_in: 0.4, fade_out: 0.05, duck: 0.5 }), F('heart58', 56.75, -16.2, { dur: 1.7, fade_out: 0.6 }),
  F('strings', 24.0, -16, { from: 0.4, dur: 2.6, fade_in: 0.3, fade_out: 1, duck: 0.55 }), F('strings', 42.75, -14, { from: 1.0, dur: 5.5, fade_in: 0.1, fade_out: 1.5, duck: 0.6 }),
  F('whispers', 31.4, -18, { dur: 4.2, fade_in: 1.5, fade_out: 0.2, duck: 0.65 }), F('whispers', 44.9, -20, { from: 5, dur: 3.3, fade_in: 0.8, fade_out: 0.8, duck: 0.65 }), F('whispers', 50.4, -17, { from: 9, dur: 4.6, fade_in: 1.0, fade_out: 0.4, duck: 0.65 }),
  F('breath_m', 32.0, -18, { from: 0.2, dur: 3.5, fade_in: 0.5, fade_out: 0.1, duck: 0.65 }), F('breath_m', 45.1, -19, { from: 4.3, dur: 3.0, fade_in: 0.2, fade_out: 0.6, duck: 0.65 }), F('breath_m', 51.6, -17, { from: 1.8, dur: 3.4, fade_in: 0.2, fade_out: 0.2, duck: 0.65 }),
  // three build-ups, each ending on its scare
  F('riser', 32.6, -16, { from: 13.0, dur: 3.0, fade_in: 1, fade_out: 0.05, duck: 0.6 }), F('riser', 48.05, -16, { from: 13.0, dur: 3.0, fade_in: 1, fade_out: 0.05, duck: 0.6 }), F('riser', 52.8, -13, { from: 13.5, dur: 2.45, fade_in: 0.6, fade_out: 0.05, duck: 0.55 }),
];
const scare = [
  F('scrape', 18.45, -17, { from: 0.5, dur: 1.8, fade_out: 0.6, duck: 0.68 }), F('gasp1', 18.66, -12, { duck: 0.68 }), F('sting', 18.62, -17, { dur: 1.6, fade_out: 0.8, duck: 0.68 }),
  F('sting', 24.62, -12, { from: 5.66, dur: 2.2, fade_out: 1, duck: 0.68 }), F('gasp3', 26.5, -11, { duck: 0.68 }),
  F('scrape', 34.82, -13, { from: 9.0, dur: 1.2, fade_out: 0.3, duck: 0.68 }), F('sting', EV.gone, -9, { dur: 1.6, fade_out: 0.7, duck: 0.68 }), F('gasp1', EV.gone + 0.05, -8, { duck: 0.68 }),
  F('sting', EV.stare0 + 0.05, -11, { from: 5.66, dur: 2.6, fade_out: 1.2, duck: 0.68 }), F('gasp3', 43.65, -11, { duck: 0.68 }), F('laugh_f', 44.05, -20, { from: 1.18, dur: 1.0, fade_out: 0.4, duck: 0.68 }), F('gasp1', 45.05, -14, { duck: 0.68 }),
  F('sting', EV.eyes, -10, { dur: 1.8, fade_out: 0.9, duck: 0.68 }), F('gasp3', EV.eyes + 0.12, -11, { duck: 0.68 }),
  F('shriek_f', EV.lunge - 0.02, -8, { dur: 1.5, fade_out: 0.5, duck: 0.68 }), F('sting', EV.lunge, -7, { dur: 2.0, fade_out: 0.8, duck: 0.68 }), F('scream_m', EV.lunge + 0.08, -9, { from: 0.1, dur: 0.95, fade_out: 0.35, duck: 0.68 }),
  F('gasp1', EV.roll, -11, { duck: 0.68 }), F('bodyfall', EV.floor - 0.04, -7, { from: 4.38, dur: 1.0, fade_out: 0.4, duck: 0.68 }), K('thud', EV.floor, -8),
  F('laugh_f', 56.55, -16, { from: 4.26, dur: 0.95, fade_out: 0.4, duck: 0.68 }),
];
const things = [
  F('bikebell', 0.08, -15, { duck: true }), K('flop', 1.27, -11), K('plastic', 1.27, -17), K('drip', 1.5, -18), K('flop', 2.39, -10), K('plastic', 2.39, -17), K('drip', 2.62, -18), K('drip', 3.62, -22),
  F('bikebell', 9.75, -20, { duck: true, pan: 0.6 }), K('rustle', 10.46, -20, { dur: 0.45 }),
  K('wood_scrape', 17.96, -16, { dur: 0.4 }), K('clank', 18.0, -22),
  F('fridge', 21.55, -13, { from: 0.0, dur: 1.2, fade_out: 0.3, duck: true }), K('flop', 22.2, -18), K('plastic', 22.34, -22), F('fridge', 23.0, -13, { from: 3.4, dur: 0.6, duck: true }), F('door', 23.4, -15, { from: 4.9, dur: 1.0, fade_out: 0.3, duck: true }),
  K('hum', 21.75, -26, { dur: 2.87 }), K('wood_scrape', 24.66, -18, { dur: 0.55 }), K('plastic', 24.68, -19, { dur: 0.4 }), F('fridge', 25.45, -15, { from: 0.0, dur: 0.9, fade_out: 0.3, duck: true }), K('tube', 25.62, -21),
  K('clank', 27.86, -16), K('ratchet', 28.1, -20),
  F('switch', 30.74, -7, { from: 1.0, dur: 0.25 }), K('clock', 31.2, -23, { dur: 3.6 }), K('fan', 31.3, -27, { dur: 4.3 }), K('drip', 32.45, -20), K('creak', 34.82, -18, { dur: 0.7 }), K('rustle', 35.6, -15, { dur: 0.5 }),
  F('bikebell', 36.22, -12, { duck: true }), F('bikebell', 36.5, -15, { duck: true }), F('door', 36.8, -9, { from: 0.28, dur: 1.2, fade_out: 0.4, duck: true }),
  K('whoosh', 44.47, -16), K('rustle', 44.9, -21, { dur: 2.6 }), K('tick', 45.45, -17), K('tick', 45.95, -19), K('tick', 46.6, -21),
  K('whoosh', 57.1, -17), F('bikebell', 57.3, -18, { duck: true }),
];
// a step on every plant of a foot (four different steps of one slippered runner)
const STEP = [[0.27, 0.24], [0.89, 0.23], [3.25, 0.26], [4.15, 0.25]];
const steps = FOOTFALLS.filter((f) => f.who === 'you' || f.t < 11.6).map((f, i) => { const [from, dur] = STEP[i % 4], near = f.who === 'you' ? (f.run ? -10 : -14) : -17 - Math.max(0, f.t - 9.6) * 2.5; return F('slippers', f.t - 0.03, +near.toFixed(1), { from, dur, fade_out: 0.06, duck: 0.35 }); });
const out = { tail: 0, lufs: -14, limit: 0.78, voice_margin: 9.5, max_density: 130, sfx: [...bed, ...scare, ...things, ...steps] };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'audio.json'), JSON.stringify(out, null, 1));
console.log(out.sfx.length, 'cues,', steps.length, 'footsteps'); void W;
