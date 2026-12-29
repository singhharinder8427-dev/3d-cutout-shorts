// Writes audio.json for "Never Overtake This Truck" from the film's own timings: node videos/never-overtake/cues.mjs   (sounds: sound_prep.py, all public domain, sfx_sources.md)
import fs from 'node:fs';
import path from 'node:path';
import { END, EV, STONE, truckZ, W, WE } from './time.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cues = [], len = (n) => (fs.statSync(`${HERE}/out/sfx/${n}.wav`).size - 44) / 96000;
/** one sound on the picture's moment; a sound still ringing at the last frame goes on over the first one, because the film loops */
const F = (name, t, gain_db, o = {}) => { if (t < 0) t += END; const d = o.dur ?? len(name) - (o.from || 0), c = { file: `out/sfx/${name}.wav`, t: +t.toFixed(3), gain_db, ...o }; cues.push(c); if (t + d > END + 0.05 && t > 50) { cues.push({ ...c, t: 0, from: +((o.from || 0) + END - t).toFixed(3), dur: +(t + d - END).toFixed(3), fade_in: 0.003 }); c.dur = +(END - t).toFixed(3); c.fade_out = 0.003; } };
const bed = (n, a, b, g, o = {}) => F(n, a, g, { dur: +(b - a).toFixed(3), from: a, fade_in: 0.4, fade_out: 0.4, duck: 0.5, ...o });
const S1 = [W(76) + 0.02, 19.2], S2 = [54.68, 55.28];      // his silent scream, yours: the world holds its breath
// ================================================================ music, fog wind and the engines: from the first frame to the last
F('score', 0, -9.5, { duck: 0.38, fade_in: 0.001, fade_out: 0.001 });
bed('wind', 0, S1[0], -21, { fade_in: 0.001, fade_out: 0.1 }); bed('wind', S1[1], S2[0], -21, { fade_in: 0.5, fade_out: 0.05 }); bed('wind', S2[1], END, -20, { fade_in: 0.4, fade_out: 0.001 });
for (const [a, b, g] of [[0, 4.2, -21], [4.2, 8.4, -11], [8.4, 9.2, -16], [9.2, 11.6, -21], [11.6, 14.1, -13], [14.1, S1[0], -22], [19.3, 21.9, -12.5], [21.9, 25.2, -14], [25.2, 28.6, -12.5], [28.6, 33, -14], [33, 36.4, -15], [36.4, 40.5, -20], [40.5, 45, -13], [45, S2[0], -14], [S2[1], END, -20]]) bed('jeep', a, b, g, { fade_in: a ? 0.25 : 0.001, fade_out: b === END ? 0.001 : 0.25 });
for (const [a, b, g] of [[0, 3.6, -12], [3.6, 9.4, -19], [9.4, 11.7, -13], [11.7, 14.1, -19], [14.1, 16.2, -12], [16.2, S1[0], -10], [19.3, 28.6, -20], [28.6, 33.4, -13], [33.4, 35, -13], [35, 36.95, -11]]) bed('truck', a, b, g, { fade_in: a ? 0.3 : 0.001, fade_out: a === 16.2 ? 0.08 : 0.3 });
bed('crickets', 37.6, 40.4, -24, { fade_in: 1, fade_out: 0.6 });
// ================================================================ the paint
F('climb', END - 0.06, -9, { from: 0.55, duck: 0.35 }); F('hit_low', WE(1) + 0.03, -11, { dur: 2.4, fade_out: 1.2, duck: 0.62 }); F('run', EV.melt1, -8, { duck: 0.35 }); F('climb', W(42) - 0.42, -9, { from: 0.3, duck: 0.4 }); F('climb2', W(43) - 0.3, -9, { from: 0.2, duck: 0.4 }); F('hit', WE(44) + 0.02, -7, { duck: 0.62, dur: 2.2, fade_out: 1.1 }); F('gasp1', WE(44) + 0.14, -14, { duck: 0.5, pan: 0.2 });
for (const [i, t, g] of [[0, 1.98, -15], [1, 2.83, -15], [2, 3.68, -17], [3, 11.08, -13], [4, 14.62, -8], [5, 15.37, -3], [6, 15.7, 4.5], [5, 15.86, 1.5], [0, 32.7, -14], [1, 33.28, -12]]) F(`drip${i}`, t + 0.24, g, { duck: 0.3 });
F('run', EV.melt2 - 0.25, -8, { duck: 0.4 }); F('climb', W(126) - 0.42, -9, { from: 0.35, duck: 0.4 }); F('climb2', W(127) + 0.02, -10, { from: 0.25, duck: 0.45 }); F('climb2', W(129) - 0.34, -9, { from: 0.25, duck: 0.45 }); F('hit', WE(129) + 0.01, -6, { duck: 0.66, dur: 2.6, fade_out: 1.4 });
// ================================================================ two faces, a horn, a laugh
F('car_far', 6.95, -21, { duck: 0.4, pan: 0.2 }); F('cloth1', 7.92, -18, { duck: 0.4 }); F('bulb', EV.horn + 0.02, -9, { duck: 0.45, pan: -0.05 }); F('bulb', 9.0, -5.5, { duck: 0.3 });
F('heart1', 11.6, -14, { dur: 6.0, fade_in: 0.8, fade_out: 0.05, duck: 0.6 }); F('cloth0', 11.95, -18, { duck: 0.4 }); F('gasp0', WE(55) - 0.02, -18, { duck: 0.5 });
F('stab', W(72) - 0.02, -13, { duck: 0.66 }); F('laugh', 19.62, -22, { dur: 0.9, fade_out: 0.3, duck: 0.6, pan: -0.15 }); F('laugh2', WE(87) + 0.0, -14, { duck: 0.5, pan: -0.15 }); F('knock', 20.0, -16, { duck: 0.4 }); F('knock', 20.72, -20, { duck: 0.4 });
// ================================================================ the stone, the fear
F('pass', STONE[2] - 2.6, -13, { duck: 0.5, pan: -0.4 }); F('bell', W(94) - 0.02, -15, { duck: 0.45 }); F('hit_low', WE(97) + 0.01, -10, { dur: 3, fade_out: 1.6, duck: 0.62 }); F('heart2', 21.7, -13, { dur: 15.0, fade_in: 1.5, fade_out: 0.1, duck: 0.6 }); F('breath', 25.4, -17, { from: 0.4, dur: 3.2, fade_in: 0.4, fade_out: 0.4, duck: 0.6 }); F('cloth2', 25.7, -17, { duck: 0.4 });
// ================================================================ pulling out, passing
F('riser', W(126) - 2.6, -12, { from: len('riser') - 2.6, fade_in: 0.8, fade_out: 0.02, duck: 0.6 }); F('strain', 29.4, -16, { duck: 0.5 }); F('rev', 32.95, -13, { from: 0, dur: 3.6, fade_in: 0.4, fade_out: 0.6, duck: 0.55 }); F('grab', EV.grab + 0.0, -12, { duck: 0.45 }); F('gasp2', WE(135) - 0.02, -13, { duck: 0.5, pan: 0.2 }); F('pass', 33.7, -11, { duck: 0.55, pan: 0.3 }); F('pass', 34.6, -13, { duck: 0.55, pan: 0.2 });
// ================================================================ the truck stops
F('airbrake', EV.brake - 0.12, -3.5, { duck: 0.5, pan: -0.1 }); F('engine_off', 36.9, -12, { duck: 0.5 }); F('hiss', WE(146) + 0.0, -11, { duck: 0.4 }); F('knock', 37.05, -13, { duck: 0.4 }); F('sob', 37.72, -13, { dur: 0.75, fade_out: 0.2, duck: 0.6 }); F('sob2', WE(154) - 0.1, -17, { dur: 0.5, fade_out: 0.2, duck: 0.6 }); F('sob', WE(157) - 0.02, -13, { from: 0.2, dur: 0.9, fade_out: 0.5, duck: 0.55 });
// ================================================================ the brake that does nothing
F('pass', 39.2, -13, { duck: 0.5 }); F('pedal', EV.pedal - 0.02, -7, { duck: 0.4 }); F('pedal', EV.pedal2 - 0.02, -5, { duck: 0.35 }); F('ratchet', 41.76, -9, { duck: 0.4 }); F('rev', 41.3, -13, { from: 1.2, dur: 1.6, fade_in: 0.5, fade_out: 0.5, duck: 0.55 }); F('gasp0', WE(162) + 0.02, -12, { duck: 0.45 }); F('hit', WE(167) + 0.01, -7, { duck: 0.66, dur: 2.4, fade_out: 1.3 }); F('heart3', 42.3, -12, { dur: 12.36, fade_in: 0.2, fade_out: 0.03, duck: 0.6 });
F('hit_low', W(171) - 0.05, -13, { dur: 2.6, fade_out: 1.4, duck: 0.62 }); F('pant', 44.4, -16, { dur: 2.6, fade_in: 0.4, fade_out: 0.5, duck: 0.6 }); F('stab', WE(175) + 0.0, -13, { duck: 0.64 });
// ================================================================ the line behind, the horn
bed('truck', 45.8, S2[0], -14, { fade_in: 1.6, fade_out: 0.05 }); F('car_far', 46.9, -17, { duck: 0.45, pan: 0.3 }); F('car_far', 48.3, -19, { duck: 0.45, pan: -0.3 }); F('riser', W(182) - 1.8, -16, { from: len('riser') - 1.8, fade_in: 0.8, fade_out: 0.05, duck: 0.6 });
F('car', 50.33, -8, { duck: 0.45 }); F('car', 50.96, -2.5, { duck: 0.3 }); F('cloth3', 50.9, -20, { duck: 0.4 });
// ================================================================ your scream
F('stab', EV.shout - 0.05, -11, { duck: 0.68 }); F('gasp1', 52.95, -13, { duck: 0.5 }); F('noair', S2[0] + 0.04, -14, { dur: 0.52, fade_in: 0.05, fade_out: 0.12, duck: 0.3 });
F('climb', EV.jeepWord - 0.02, -7, { from: 0.15, duck: 0.42 }); F('climb2', EV.jeepWord + 0.38, -7, { from: 0.1, duck: 0.42 }); F('hit', 56.33, -9, { duck: 0.72, dur: 2.0, fade_out: 1.0 }); F('drip4', 56.95, -13, { duck: 0.35 }); F('run', EV.runs - 0.02, -9, { dur: 0.46, fade_out: 0.02, duck: 0.35 });
fs.writeFileSync(`${HERE}/audio.json`, JSON.stringify({ tail: +(END - 57.5).toFixed(3), lufs: -14, limit: 0.8, voice_margin: 9.5, max_density: 280, sfx: cues }).replace(/\{"file"/g, '\n{"file"'));
fs.writeFileSync(`${HERE}/hero.json`, JSON.stringify([{ name: 'the bulb horn', from: 9.02, to: 9.35 }, { name: 'the drop', from: 15.86, to: 16.2 }, { name: 'the truck stops', from: 36.75, to: 37.35 }, { name: 'the horn behind', from: 50.98, to: 51.3 }], null, 1)); console.log(cues.length, 'cues', truckZ(37).toFixed(1));
