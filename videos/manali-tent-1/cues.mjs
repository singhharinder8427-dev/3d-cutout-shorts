// Writes audio.json for "The Fifth Name in the Echo" from the film's own timings: node videos/manali-tent-1/cues.mjs
// Recorded sounds (sfx_sources.md) live in out/sfx/ (not committed).
import fs from 'node:fs';
import path from 'node:path';
import { FOOTFALLS } from './gait.js';
import { END, EV, shadowPhi, W, WE } from './time.js';
const F = (name, t, gain_db, o = {}) => ({ file: `out/sfx/${name}.mp3`, t: +t.toFixed(3), gain_db, ...o }), K = (kind, t, gain_db, o = {}) => ({ kind, t: +t.toFixed(3), gain_db, duck: true, ...o });
const HUSH = EV.hush, STILL = EV.still, ANS = EV.answer, SNOW = [10.1, 14.5, 17.1, 17.5], eyes = EV.pull + 0.3;
const bed = [
  // wind on the ledge; at "चुप" it stops dead and only comes back with the snow
  F('wind', 0, -20.5, { from: 2, dur: HUSH, fade_in: 0.02, fade_out: 0.12, duck: 0.55 }), F('wind', EV.snow - 0.4, -19, { from: 40, dur: EV.enter - EV.snow + 0.9, fade_in: 0.6, fade_out: 0.5, duck: 0.55 }), F('wind', 25.2, -30, { from: 60, dur: STILL - 25.2, fade_in: 1, fade_out: 0.3, duck: 0.4 }),
  // the drone never leaves, except while nobody breathes
  F('drone', 0, -26, { from: 2, dur: HUSH + 0.3, fade_in: 0.4, fade_out: 0.3, duck: 0.6 }), F('drone', HUSH + 0.1, -19, { from: 14, dur: 13.2, fade_in: 1.2, fade_out: 1, duck: 0.6 }), F('drone', 24.6, -17, { from: 30, dur: STILL - 24.6 + 0.1, fade_in: 1, fade_out: 0.15, duck: 0.6 }), F('drone', ANS + 0.35, -15.5, { from: 20, dur: END - ANS - 0.35, fade_in: 0.15, fade_out: 0.03, duck: 0.55 }),
  // the heart: wakes with you, runs with her steps, and stops with everybody's breath
  F('heart58', 26.4, -13, { dur: 6.9, fade_in: 1, fade_out: 0.4, duck: 0.5 }), F('heart115', 33.3, -14, { dur: 9.2, fade_in: 0.6, fade_out: 0.4, duck: 0.62 }), F('heart115', 42.5, -10.5, { from: 0.1, dur: STILL - 42.5, fade_in: 0.4, fade_out: 0.04, duck: 0.5 }), F('heart115', ANS + 0.75, -11.5, { dur: END - ANS - 0.75, fade_in: 0.2, fade_out: 0.03, duck: 0.52 }),
  F('strings', HUSH - 0.1, -17, { from: 1.0, dur: 4.6, fade_in: 0.2, fade_out: 1.5, duck: 0.6 }), F('strings', EV.round1 - 3.35, -15, { from: 0.2, dur: 4.6, fade_in: 0.5, fade_out: 1, duck: 0.6 }),
  F('whispers', EV.round1 + 0.2, -26, { from: 5, dur: 5.6, fade_in: 1, fade_out: 1, duck: 0.65 }), F('whispers', EV.press + 0.2, -17, { from: 9, dur: 3.6, fade_in: 0.8, fade_out: 0.5, duck: 0.65 }),
  F('breath_m', 28.0, -19, { from: 0.1, dur: 3.0, fade_in: 0.3, fade_out: 0.4, duck: 0.6 }), F('breath_m', 36.7, -17, { from: 4.2, dur: 2.4, fade_in: 0.1, fade_out: 0.2, duck: 0.6 }), F('breath_m', 45.5, -15, { from: 7.4, dur: STILL - 45.5, fade_in: 0.1, fade_out: 0.05, duck: 0.6 }),
  F('riser', EV.name - 2.35, -16, { from: 13.2, dur: 2.4, fade_in: 0.8, fade_out: 0.05, duck: 0.6 }), F('riser', eyes - 2.5, -17, { from: 13.05, dur: 2.55, fade_in: 0.7, fade_out: 0.04, duck: 0.55 }),
];
const day = [
  F('hey', 0, -13, { from: 0, dur: 1.1, duck: 0.6 }), F('hey', W(8) - 0.05, -21, { from: 0, dur: 1.1, duck: 0.6, pan: -0.6 }), F('hey', W(8) + 0.55, -27, { from: 0, dur: 1.1, duck: 0.6, pan: 0.6 }),
  F('laughs', 0.2, -20, { from: 0, dur: 2.0, fade_out: 0.5, duck: 0.6 }), F('laughs', W(24) + 0.02, -12.5, { from: 0.1, dur: HUSH - W(24) - 0.05, fade_out: 0.3, duck: 0.62 }), F('laughs', HUSH + 0.0, -20, { from: 4.2, dur: 0.45, fade_out: 0.25, duck: 0.5 }),
  F('snowfall', EV.echo + 0.2, -16, { duck: 0.6 }), F('snowfall', EV.echo + 0.6, -19, { duck: 0.6, pan: 0.5 }),
  F('ghostbreath', EV.spy0 - 0.1, -17, { from: 0.4, dur: 2.0, fade_out: 0.8, duck: 0.5 }), F('sting', EV.spy0 + 0.02, -18, { from: 5.6, dur: 1.8, fade_out: 1, duck: 0.6 }),
  K('boom', HUSH, -17), F('snowfall', EV.wipe0 + 0.05, -9, { duck: 0.5 }), F('cloth', EV.wipe0 - 0.02, -15, { from: 1.2, dur: 0.6, fade_out: 0.15, duck: 0.5 }), F('snowfall', EV.wipe0 + 0.4, -13, { duck: 0.5 }),
  K('boom', W(54) - 0.05, -18), F('bangle', W(62) - 0.05, -14, { from: 15.45, dur: 1.5, fade_out: 0.4, duck: 0.35 }), K('sting_dark', W(62) + 0.1, -21),
  F('zip', 23.02, -14, { duck: 0.5 }), ...[0, 1, 2, 3, 4].map((i) => K('flop', EV.bags - 0.35 + i * 0.27 + 0.53, -15 - i * 0.3)),
];
const night = [
  K('clock', 24.45, -17, { dur: 1.0 }), K('whoosh', 24.5, -20), K('thud', EV.spin1, -19), F('gasp1', EV.wake + 0.05, -17, { duck: 0.55 }),
  // her: two bare feet up to the door, then all the way round the tent, from side to side
  ...[W(98) + 0.1, W(99) + 0.12, EV.step1, W(102) + 0.1].map((t, i) => F('snow', t - 0.05, -12 + i * 1.6, { from: SNOW[i % 4], dur: 0.38, fade_out: 0.1, duck: 0.4 })), K('boom', W(102) + 0.12, -18),
  ...Array.from({ length: 9 }, (_, i) => { const t = EV.round0 + 0.1 + i * 0.375, p = shadowPhi(t); return F('snow', t, -11, { from: SNOW[i % 4], dur: 0.36, fade_out: 0.1, duck: 0.45, pan: +(0.95 * Math.cos(p)).toFixed(2) }); }), F('snow', EV.round1 - 0.02, -7, { from: 17.5, dur: 0.4, fade_out: 0.1, duck: 0.4, pan: 0.6 }), F('sting', EV.round1 + 0.02, -15, { from: 5.6, dur: 2.0, fade_out: 1, duck: 0.65 }),
  F('giggle', 35.0, -25, { from: 1.6, dur: 1.2, fade_in: 0.2, fade_out: 0.5, duck: 0.6, pan: -0.7 }),
  ...[EV.n1, EV.n2, EV.n3].flatMap((t, i) => [K('boom', t - 0.04, -21 + i), F('cloth', t - 0.1, -20, { from: 1.2 + i, dur: 0.35, fade_out: 0.1, duck: 0.4, pan: [-0.6, 0.6, 0.1][i] })]), F('gasp3', WE(134) + 0.04, -16, { duck: 0.55 }), F('gasp1', WE(136) + 0.04, -17, { duck: 0.55 }), F('gasp3', EV.n3 + 0.3, -15, { duck: 0.55 }), K('flop', EV.clap - 0.01, -9),
  F('cloth', EV.press, -15, { from: 6.8, dur: 2.0, fade_in: 0.2, fade_out: 0.4, duck: 0.5, pan: 0.5 }), F('ghostbreath', EV.name - 0.35, -9, { from: 0.7, dur: 1.9, fade_out: 0.6, duck: 0.45, pan: 0.45 }), F('sting', EV.name + 0.02, -15, { dur: 1.4, fade_out: 0.8, duck: 0.68 }),
  F('cloth', EV.huddle0 + 0.05, -14, { from: 14.0, dur: 0.8, fade_out: 0.3, duck: 0.5 }),
  // nobody breathes: only the lantern dying. Then the answer, dry; the hit comes after it, not on it
  K('tick', ANS - 0.7, -13), F('sting', WE(175) + 0.03, -8, { dur: 1.6, fade_out: 0.8, duck: 0.66 }), F('gasp3', WE(175) + 0.1, -11, { duck: 0.5 }),
  F('zip', EV.zip0 + 0.02, -11, { from: 0.05, dur: 0.9, duck: 0.5 }), F('zip', W(179), -12, { from: 0.1, dur: 0.75, duck: 0.5 }), F('zip', W(182) - 0.1, -11, { from: 0.05, dur: 0.6, duck: 0.5 }), F('zip', EV.pull - 0.03, -11, { from: 0.35, dur: 0.6, duck: 0.4 }),
  F('sting', EV.fingers + 0.1, -17, { from: 5.6, dur: 1.2, fade_out: 0.6, duck: 0.66 }), F('sting', eyes - 0.01, -6, { dur: END - eyes, fade_out: 0.05, duck: 0.5 }), F('giggle', eyes - 0.15, -9, { from: 12.75, dur: END - eyes + 0.14, fade_out: 0.04, duck: 0.45 }),
];
const steps = FOOTFALLS.map((f, i) => F('snow', f.t - 0.04, -14, { from: SNOW[i % 4], dur: 0.32, fade_out: 0.1, duck: 0.4 }));
const out = { tail: +(END - 55.71).toFixed(2), lufs: -14, limit: 0.78, voice_margin: 9.5, max_density: 130, sfx: [...bed, ...day, ...night, ...steps] };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'audio.json'), JSON.stringify(out, null, 1)); console.log(out.sfx.length, 'cues,', steps.length, 'steps');
