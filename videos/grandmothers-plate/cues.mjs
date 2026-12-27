// Writes audio.json from the film's own timings: node videos/grandmothers-plate/cues.mjs, then python3 tools/audio/mix.py videos/grandmothers-plate
// Recorded sounds (Epidemic Sound, see sfx_sources.md) live in out/sfx/ (not committed). *_p.wav / it_*.wav are made from them and from the user's own take.
import fs from 'node:fs';
import path from 'node:path';
import WORDS from './words.js';
const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, FILM = 1652 / 30, VO = 55.06;
const F = (name, t, gain_db, o = {}) => ({ file: `out/sfx/${name}${/\./.test(name) ? '' : '.mp3'}`, t: +t.toFixed(3), gain_db, ...o }), P = (n, t, g, o) => F(n + '.wav', t, g, o), K = (kind, t, gain_db, o = {}) => ({ kind, t: +t.toFixed(3), gain_db, duck: 0.5, ...o });
/** The same place in a long recording whatever the film time: a louder stretch of the bed joins the bed exactly. */
const lift = (name, base, a, b, g, o = {}) => F(name, a, g, { from: +(base + a).toFixed(3), dur: +(b - a).toFixed(3), fade_in: 0.8, fade_out: 0.8, duck: 0.6, ...o });
const beds = [
  // horror music from the first frame to the last, joined to its own start; it swells with the fear
  F('music', 0, -21, { from: 30, dur: FILM, loop: true, xfade: 2.5, duck: 0.6 }), lift('music', 30, 15.2, 26.5, -21), lift('music', 30, 24.0, 34.6, -17, { fade_in: 3 }), lift('music', 30, 36.4, 38.9, -13, { fade_in: 0.1 }), lift('music', 30, 44.2, 50.3, -15, { fade_in: 2, fade_out: 0.25 }), lift('music', 30, 51.6, FILM - 0.02, -17, { fade_in: 1.2, fade_out: 0.6 }),
  P('drone_p', 0, -20, { from: 2, dur: 4.2, fade_in: 0.01, fade_out: 1.2, duck: 0.6 }), P('drone_p', 15.3, -19, { from: 17.3, dur: 20, fade_in: 1, fade_out: 0.4, duck: 0.6 }), P('drone_p', 36.5, -16, { from: 38.5, dur: 2.6, fade_in: 0.05, fade_out: 1.4, duck: 0.6 }), P('drone_p', 41, -22, { from: 6, dur: 9.4, fade_in: 2, fade_out: 0.2, duck: 0.6 }), P('drone_p', 53.3, -20, { from: +(2 - (FILM - 53.3)).toFixed(3), dur: +(FILM - 53.3).toFixed(3), fade_in: 0.6, fade_out: 0.01, duck: 0.6 }),
  F('night', 0, -25, { from: 14, dur: 3.5, fade_in: 0.01, fade_out: 0.3, duck: 0.5 }), F('night', 15.45, -21, { from: 30, dur: 2.7, fade_in: 0.6, fade_out: 0.04, duck: 0.5 }), F('night', 19.4, -26, { from: 40, dur: 15.2, fade_in: 2, fade_out: 0.2, duck: 0.5 }), F('night', 54.55, -25, { from: +(14 - (FILM - 54.55)).toFixed(3), dur: +(FILM - 54.55).toFixed(3), fade_in: 0.15, fade_out: 0.01, duck: 0.5 }),
  F('morning', 3.5, -19, { from: 20, dur: 6.9, fade_in: 0.4, fade_out: 0.9, duck: 0.5 }), F('wedding', 10.45, -10.5, { from: 5, dur: W(57) + 0.1 - 10.45, fade_in: 0.5, fade_out: 0.05, duck: 0.55 }), F('fire', 22.3, -19, { from: 8, dur: 7.4, fade_in: 0.6, fade_out: 0.6, duck: 0.6, pan: -0.2 }),
  // the heart: from the moment the kitchen is wrong; racing once you know; it stops with your breath
  P('heart58_p', 16.4, -15, { dur: 1.75, fade_in: 0.3, fade_out: 0.05, duck: 0.6 }), P('heart58_p', 24.2, -12, { dur: 4.4, fade_in: 1.2, fade_out: 0.2, duck: 0.6 }), P('heart115_p', 28.62, -9, { dur: 6.0, fade_in: 0.1, fade_out: 0.1, duck: 0.62 }), P('heart115_p', 35.0, -6, { dur: 3.6, fade_in: 0.2, fade_out: 0.7, duck: 0.62 }), P('heart58_p', 39.2, -14, { dur: 6.4, fade_in: 1, fade_out: 0.3, duck: 0.62 }), P('heart115_p', W(161), -6, { dur: +(50.35 - W(161)).toFixed(3), fade_in: 0.1, fade_out: 0.08, duck: 0.62 }),
  F('strings', 24.4, -17, { from: 0.4, dur: 4.2, fade_in: 0.8, fade_out: 0.4, duck: 0.65 }), F('strings', 46.6, -13, { from: 2.6, dur: 3.7, fade_in: 0.1, fade_out: 0.5, duck: 0.7 }), F('strings', 36.5, -13, { from: 2.8, dur: 2.0, fade_in: 0.05, fade_out: 0.8, duck: 0.7 }),
  F('whispers', 15.35, -15, { from: 3, dur: 1.2, fade_in: 0.2, fade_out: 0.5, duck: 0.6 }), F('whispers', 44.0, -20, { from: 6, dur: 2.5, fade_in: 1, fade_out: 0.2, duck: 0.65 }), F('gbreath', 50.6, -13, { from: 2.6, dur: 3.6, fade_in: 0.5, fade_out: 0.8, duck: 0.6 }),
  F('breath_m', 30.7, -15, { from: 0.2, dur: 3.9, fade_in: 0.2, fade_out: 0.1, duck: 0.7 }), F('breath_m', 37.95, -12, { from: 4.3, dur: 2.4, fade_in: 0.1, fade_out: 0.8, duck: 0.72 }), F('breath_m', 47.6, -13, { from: 1.8, dur: 2.7, fade_in: 0.1, fade_out: 0.06, duck: 0.75 }),
  // build-ups, each ending on its scare
  F('riser', 26.7, -14, { from: 15.0, dur: 1.92, fade_in: 0.8, fade_out: 0.04, duck: 0.65 }), F('riser', 34.75, -14, { from: 15.6, dur: 1.4, fade_in: 0.5, fade_out: 0.04, duck: 0.7 }), F('riser', W(161) - 2.4, -13, { from: 14.6, dur: 2.4, fade_in: 1, fade_out: 0.04, duck: 0.72 }), F('rev', 2.3, -10, { from: 3.9, dur: 1.1, fade_in: 0.3, fade_out: 0.05, duck: 0.6 }), F('rev', 53.55, -10, { from: 4.0, dur: 1.0, fade_in: 0.3, fade_out: 0.05, duck: 0.6 }),
];
const scares = [
  P('boom_p', 3.34, -10, { dur: 1.8, fade_out: 1, duck: 0.6 }), F('sting', 15.66, -17, { from: 5.66, dur: 1.3, fade_out: 0.8, duck: 0.7 }), F('mbreath', 17.15, -13, { duck: 0.5 }),
  F('gasp3', W(68) + 0.16, -9, { duck: 0.68 }), F('sting', 24.3, -16, { from: 5.66, dur: 2.0, fade_out: 1, duck: 0.72 }), F('hiss', 27.3, -9, { from: 0.55, dur: 1.15, fade_in: 0.05, fade_out: 0.4, duck: 0.6, pan: 0.3 }),
  F('sting', 28.62, -8, { dur: 1.7, fade_out: 0.9, duck: 0.75 }), F('gasp1', 28.75, -11, { duck: 0.68 }),
  F('gasp1', W(121) + 0.02, -9, { duck: 0.6 }), F('sting', 36.13, -6, { dur: 1.3, fade_out: 0.7, duck: 0.76 }), F('gasp3', 36.5, -9, { duck: 0.65 }),
  P('boom_p', W(134) + 0.05, -15, { dur: 2.2, fade_out: 1.4, duck: 0.6 }), P('boom_p', W(148), -13, { dur: 1.6, fade_out: 1, duck: 0.6 }),
  F('sting', W(161), -5, { dur: 1.8, fade_out: 1.0, duck: 0.76 }), F('gasp3', W(161) + 0.12, -10, { duck: 0.68 }), F('mbreath', 51.15, -9, { duck: 0.5 }),
  P('boom_p', E(181) + 0.02, -8, { dur: 1.55, fade_out: 0.5, duck: 0.5 }),
  // its question, in its own voice under the narrator's
  P('it_low', W(178) - 0.02, -6), P('it_air', W(178) + 0.005, -13),
];
const things = [
  F('slide', 0, -12, { from: 3.6, dur: 1.75, fade_in: 0.02, fade_out: 0.35, duck: 0.6 }), F('bangles', 0.05, -13, { from: 2.66, dur: 1.2, fade_out: 0.3, duck: 0.6 }), F('disk', 1.86, -17, { from: 0.34, dur: 0.35, fade_out: 0.2, duck: 0.5 }), F('bangles', 2.2, -15, { from: 5.55, dur: 0.95, fade_out: 0.3, duck: 0.6 }), F('slide', 54.75, -14, { from: 3.6 - (FILM - 54.75), dur: +(FILM - 54.75).toFixed(3), fade_in: 0.12, fade_out: 0.01, duck: 0.6 }),
  P('lick_p', 3.24, -7, { from: 6.0, dur: 0.5, fade_out: 0.08, duck: 0.4 }), F('bangles', 4.15, -15, { from: 8.8, dur: 0.6, fade_out: 0.2, duck: 0.5 }), F('disk', 4.36, -17, { from: 0.34, dur: 0.4, fade_out: 0.25, duck: 0.5 }),
  F('laughs', 4.9, -6, { from: 6.3, dur: 2.5, fade_in: 0.1, fade_out: 0.5, duck: 0.68 }), F('latch', 9.35, -12, { from: 2.3, dur: 0.75, fade_out: 0.3, duck: 0.6 }), F('door', 9.9, -18, { from: 0.28, dur: 0.6, fade_out: 0.2, duck: 0.5 }),
  F('gate', 14.55, -10, { from: 3.4, dur: 0.9, fade_in: 0.05, fade_out: 0.1, duck: 0.65 }), F('slam', 15.4, -5, { from: 5.76, dur: 1.2, fade_out: 0.5, duck: 0.5 }),
  // the crash in the kitchen
  F('pots', 18.13, -2, { dur: 1.7, fade_out: 0.6, duck: 0.62, pan: 0.25 }), F('lid', 18.85, -15, { from: 2.4, dur: 1.0, fade_in: 0.05, fade_out: 0.5, duck: 0.6 }), F('disk', 20.35, -18, { from: 0.34, dur: 0.35, fade_out: 0.2, duck: 0.5 }),
  F('lid', 22.5, -13, { from: 1.2, dur: 2.2, fade_in: 0.05, fade_out: 1.4, duck: 0.6 }), P('lick_p', W(91) - 0.02, -12, { from: 7.0, dur: 0.6, fade_out: 0.15, duck: 0.5 }), F('latch', 28.95, -19, { from: 0.45, dur: 0.4, fade_out: 0.15, duck: 0.5 }),
  K('whoosh', 30.58, -13), K('rustle', 30.35, -20, { dur: 0.5 }),
  // the plate falls, the roti rolls away; then its steps on the only staircase, in the gaps between the words
  F('disk', 35.28, -5, { from: 0.34, dur: 0.6, fade_out: 0.3, duck: 0.55 }), F('lid', 35.42, -13, { from: 2.7, dur: 1.4, fade_in: 0.03, fade_out: 0.5, duck: 0.65 }),
  ...[[34.93, 7.52], [35.42, 9.12], [35.84, 10.95], [36.17, 13.9]].map(([t, from], i) => F('stairs', t, -4 + i * 0.6, { from, dur: 0.42, fade_in: 0.01, fade_out: 0.14, duck: 0.35, pan: 0.35 })), ...[34.98, 35.47, 35.88, 36.22].map((t) => K('thud', t, -11, { duck: 0.35 })),
  F('slam', 37.5, -3, { from: 3.7, dur: 1.4, fade_out: 0.7, duck: 0.6 }), F('door', 37.7, -12, { from: 4.05, dur: 1.2, fade_out: 0.5, duck: 0.65 }),
  // the steps come nearer while you read
  ...[[41.12, 7.52, -16], [43.02, 9.12, -14], [44.0, 10.95, -13], [45.78, 13.9, -11]].map(([t, from, g]) => F('stairs', t, g, { from, dur: 0.42, fade_in: 0.01, fade_out: 0.14, duck: 0.35, pan: -0.4 })),
  F('slam', 47.42, -2, { from: 5.76, dur: 1.3, fade_out: 0.6, duck: 0.55 }), F('latch', 47.72, -8, { from: 6.18, dur: 0.5, fade_out: 0.1, duck: 0.55 }), F('latch', W(167) - 0.02, -3, { from: 4.7, dur: 0.6, fade_out: 0.2, duck: 0.42 }),
  F('door', 50.45, -11, { from: 0.98, dur: 0.75, fade_in: 0.1, fade_out: 0.2, duck: 0.6 }), F('stairs', 54.1, -9, { from: 7.52, dur: 0.42, fade_out: 0.14, duck: 0.4 }),
];
// a step on every plant of a foot, from the film's own walks (people.js)
const FLIP = [[4.72, 0.3], [5.22, 0.3], [13.2, 0.3]], steps = [], walk = (t0, t1, d, sl, g, o = {}) => { const n = Math.max(2, Math.round(d / sl)), tau = (t1 - t0) / (n + 1); for (let k = 0; k <= n; k++) { const [from, dur] = FLIP[k % 3]; steps.push(F('flip', t0 + tau * (k + 0.96) - 0.02, g, { from, dur: Math.min(dur, tau * 1.6), fade_in: 0.01, fade_out: 0.08, duck: 0.68, ...o })); } };
walk(20.75, 22.45, 2.98, 0.414, -14); walk(22.45, 23.35, 1.85, 0.414, -15); walk(27.2, 27.9, 0.78, 0.414, -17); walk(29.12, 29.95, 1.5, 0.414, -14); walk(30.55, 30.88, 1.1, 0.62, -11); walk(30.88, 31.2, 1.36, 0.62, -11); walk(31.2, 32.85, 4.3, 0.333, -11); walk(32.85, 33.15, 0.9, 0.62, -11); walk(33.15, 34.45, 3.6, 0.62, -10); walk(36.55, 37.4, 1.6, 0.62, -10); walk(37.55, 38.35, 1.92, 0.62, -12); walk(39.45, 40.2, 0.46, 0.414, -17); walk(46.5, 47.15, 1.13, 0.62, -11);
walk(2.35, 3.3, 1.1, 0.41, -20);
// its long slow strides behind you while you sleep, and coming down the gallery
for (const [t, g] of [[16.62, -13], [17.0, -11], [17.38, -10], [17.76, -12]]) steps.push(K('thud', t, g, { duck: 0.45 }), F('stairs', t + 0.02, g - 1, { from: 6.12, dur: 0.35, fade_in: 0.02, fade_out: 0.12, duck: 0.5 }));
for (const t of [46.72, 47.05]) steps.push(K('thud', t, -8, { duck: 0.4 }));
const out = { tail: +(FILM - VO).toFixed(4), lufs: -14, limit: 0.78, voice_margin: 9.5, max_density: 200, sfx: [...beds, ...scares, ...things, ...steps] };
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'audio.json'), JSON.stringify(out, null, 1)); console.log(out.sfx.length, 'cues,', steps.length, 'steps');
