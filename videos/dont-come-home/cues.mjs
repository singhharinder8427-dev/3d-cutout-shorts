// Writes audio.json for "Don't Come Home" from the film's own timings: node videos/dont-come-home/cues.mjs   (sounds: sound_prep.py, all public domain, sfx_sources.md)
import fs from 'node:fs';
import path from 'node:path';
import { GO } from './places.js';
import { END, EV, placeAt, W, WE, X } from './time.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cues = [], len = (n) => (fs.statSync(`${HERE}/out/sfx/${n}.wav`).size - 44) / 96000;
/** one sound on the picture's moment; a sound still ringing at the last frame goes on over the first one, because the film loops */
const F = (name, t, gain_db, o = {}) => { if (t < 0) t += END; const d = o.dur ?? len(name) - (o.from || 0), c = { file: `out/sfx/${name}.wav`, t: +t.toFixed(3), gain_db, ...o }; cues.push(c); if (t + d > END + 0.02 && t > 50) { cues.push({ ...c, t: 0, from: +((o.from || 0) + END - t).toFixed(3), dur: +(t + d - END).toFixed(3), fade_in: 0.003 }); c.dur = +(END - t).toFixed(3); c.fade_out = 0.003; } };
const bed = (n, a, b, g, o = {}) => F(n, a, g, { dur: +(b - a).toFixed(3), fade_in: 0.25, fade_out: 0.25, duck: 0.45, ...o });
const BITES = [0.75, 2.78, 5.2, 7.35, 22.75, 23.95];
// ================================================================ music: one score; it stops dead at 44.86 and at 52.2
F('score', 0, -9.5, { duck: 0.42, fade_in: 0.001, fade_out: 0.001 }); F('score', 2.4, -19, { from: 2.4, dur: 15, duck: 0.35, fade_in: 0.8, fade_out: 1.2 });      // the same score, fuller while the two of him are found
// ================================================================ through the glass, six times, darker every time
X.forEach((x, i) => { F(`glass${i}`, x.t - 0.42 - 0.03 * i, [-9.5, -9, -8.5, -8, -7.5, -6.5][i], { duck: 0.3 }); });
// ================================================================ the two rooms: your fan and crickets; Maa's wall clock. What you hear changes as the lens goes through
{ let a = 0; for (const e of [...X.map((x) => x.t), END]) { const p = placeAt(a + 0.05); if (p === 'H') { bed('fan', a, e, -25, a ? {} : { fade_in: 0.001 }); bed('night', a, e, -27, { from: a % 10, ...(a ? {} : { fade_in: 0.001 }), ...(e === END ? { fade_out: 0.001 } : {}) }); } a = e; } }
for (const [a, b, g] of [[2.3, 19.08, -21], [22, 31.5, -20], [42.45, 44.8, -21]]) bed('clock', a, b, g, { from: a % 2, duck: 0.3 }); bed('clock_close', 44.8, 49.0, -11.5, { from: 0.8, fade_in: 0.01, duck: 0.25 }); bed('clock_close', 52.05, 55.0, -14, { from: 0.05, duck: 0.25 });
// ================================================================ the phone
F('ring', END - 0.26, -17, { dur: 0.42, fade_out: 0.1 }); F('buzz', END - 0.24, -17, { dur: 0.4 }); F('hangup', EV.hang - 0.01, -8);
// ================================================================ him eating: far off, then too close
for (const [i, t] of BITES.entries()) { const near = t > 20, g = near ? -9 : t < 1 ? -26 : -17; F(`clink${i % 4}`, t - 0.44, g - 4, { duck: 0.4, pan: near ? 0 : 0.35 }); F(`chew${i % 6}`, t + 0.16, g, { duck: 0.35, pan: near ? 0 : 0.35 }); }
for (const [i, t] of [3.35, 5.75, 7.0, 7.95, 23.35, 23.62, 24.4].entries()) F(`chew${(i * 2 + 1) % 6}`, t, t > 20 ? -10 : -18, { duck: 0.35, pan: t > 20 ? 0 : 0.35 });
// ================================================================ you, in the room and in her earphone
F('forkdown', 1.0, -15, { duck: 0.4, pan: -0.3 }); F('laugh', W(24) + 0.12, -12.5, { duck: 0.55, pan: -0.25 }); F('rustle', 5.1, -21, { duck: 0.4 }); F('rustle', 19.5, -17, { duck: 0.4 }); F('clink2', 19.98, -17, { duck: 0.4, pan: -0.3 }); F('gasp_small', 21.5, -18, { duck: 0.6 });
bed('rattle', EV.cold - 0.05, EV.cold + 2.4, -13, { duck: 0.5, pan: -0.2, fade_in: 0.1, fade_out: 0.7 }); bed('breath', 31.6, 34.4, -17, { from: 0.4, duck: 0.6 }); F('sigh', 34.35, -20, { duck: 0.5 }); bed('breath', 37.3, 40.2, -21, { from: 5.2, duck: 0.6 }); F('gasp', W(168) + 0.02, -17, { duck: 0.6, dur: 0.9 }); F('shout', W(172) + 0.12, -9.5, { duck: 0.62, dur: 1.1, fade_out: 0.4 });
bed('breath', 55.25, 56.5, -14, { from: 1.6, duck: 0.55 });
// ================================================================ Maa: bangles on the glass, her breath at the microphone, a sob
for (const [i, t] of [3.9, 11.05, 17.62, 17.9, 18.12, 18.36, 18.6, 25.72, 38.4, 44.95].entries()) F(`bangle${i % 4}`, t, t > 17 && t < 19 ? -14 : -21, { duck: 0.4 }); F('rustle', 37.0, -19, { duck: 0.4 }); F('hush', 38.2, -17, { duck: 0.5 }); F('whimper', 44.86, -19, { duck: 0.4, dur: 0.33 }); F('gasp', EV.slip + 0.12, -11, { duck: 0.6, pan: -0.4 }); F('whimper', 51.0, -15, { duck: 0.5, pan: -0.5 }); F('whimper', 53.86, -22, { duck: 0.5, pan: -0.5 });
// ================================================================ heart
bed('heart_slow', 17.3, 20.6, -14, { fade_in: 0.8 }); bed('heart_slow', 22.4, 27.0, -13, { fade_in: 0.6 }); bed('heart_mid', 27.0, 34.4, -13, { from: 0.1, fade_in: 0.3 }); bed('heart_mid', 34.4, 41.2, -15.5); bed('heart_fast', 41.2, 44.84, -13, { fade_out: 0.01 }); bed('heart_fast', 48.86, 52.18, -10, { fade_in: 0.05, fade_out: 0.01 }); bed('heart_fast', 55.1, 56.56, -10.5, { fade_in: 0.1, fade_out: 0.01 });
// ================================================================ the tea
F('toll', W(108) - 0.02, -12, { duck: 0.5, dur: 3.2, fade_out: 1.6 }); F('hit_low', W(113) - 0.06, -14, { duck: 0.6, dur: 2.2, fade_out: 1.4 }); F('his0_low', W(113) - 0.04, -9.5); F('his0_air', W(113) - 0.04, -21);
F('cup', EV.take - 0.02, -10, { duck: 0.35, pan: 0.25 }); F('chair', EV.up - 0.02, -13, { duck: 0.4, pan: 0.2, dur: 0.55 }); F('door', EV.door - 0.08, -11, { duck: 0.4 }); F('door', 30.98, -17, { from: 0.9, dur: 0.6, duck: 0.4 });
F('hit', W(137) - 0.03, -9.5, { duck: 0.62, dur: 2.6, fade_out: 1.4 }); F('riser', W(137) - 1.25, -17, { from: len('riser') - 1.25, dur: 1.25, fade_in: 0.4, fade_out: 0.02, duck: 0.6 }); F('cup_far', EV.set, -10.5, { duck: 0.3 }); F('stab', W(152) + 0.02, -18, { duck: 0.6 });
F('riser', W(171) - 1.4, -15, { from: len('riser') - 1.4, dur: 1.4, fade_in: 0.4, fade_out: 0.02, duck: 0.6 }); F('stab', W(171) - 0.02, -13, { duck: 0.65 });
// ================================================================ everything stops; the door; his voice; then he walks
F('stopthud', EV.stop - 0.02, -10, { duck: 0.3 }); F('door_scare', EV.open - 0.08, 1.5, { from: 1.3, dur: 1.55, fade_in: 0.03, fade_out: 0.45, duck: 0.2 }); F('his1_low', W(189) - 0.04, -8.5); F('his1_air', W(189) - 0.04, -20); F('riser', 47.55, -17, { from: len('riser') - 1.28, dur: 1.28, fade_in: 0.4, fade_out: 0.02, duck: 0.6 }); F('hit', 48.83, -4, { duck: 0.55, dur: 3.2, fade_out: 1.4 }); F('stab', 48.84, -9, { duck: 0.6 });
F('glass5', EV.slip - 0.05, -13, { from: 0.1, dur: 0.6, duck: 0.4 }); F('drop', EV.land - 0.03, -4.5, { duck: 0.4 }); F('buzz', EV.land + 0.12, -20, { dur: 0.3, duck: 0.5 }); F('rustle', EV.grab - 0.05, -13, { duck: 0.4 }); F('stab', W(211) - 0.02, -10, { duck: 0.62 }); bed('hisbreath', 52.12, 52.86, -10, { from: 0.4, fade_in: 0.1, fade_out: 0.1, duck: 0.2 });
F('his2_low', W(212) - 0.04, -8); F('his2_air', W(212) - 0.04, -19.5); F('riser', 53.75, -15, { from: len('riser') - 1.33, dur: 1.33, fade_in: 0.5, fade_out: 0.02, duck: 0.6 }); F('hit_low', 55.12, -8, { duck: 0.62, dur: 1.45, fade_out: 0.05 }); F('stab', WE(225) - 0.04, -10, { duck: 0.5, dur: 0.5, fade_out: 0.1 }); F('stopthud', EV.hang + 0.02, -14);
// ================================================================ a step on every plant of a foot, from the film's own walks (places.js)
let n = 0; for (const [who, g] of Object.entries(GO)) for (const t of g.falls) { const near = t > 48 ? Math.min(1, (t - 48.3) / 2.6) : 0, gone = t > 30.5 && t < 32 ? -5 : 0; F(`step${n++ % 8}`, t - 0.03, (who === 'maa' ? -22 : t > 48 ? -15 + 8 * near : -13) + gone, { duck: 0.38, pan: who === 'maa' ? -0.3 : 0.1 }); }
const out = { tail: +(END - len2()).toFixed(3), lufs: -14, limit: 0.8, voice_margin: 9.5, max_density: 250, sfx: cues }; function len2() { return (fs.statSync(`${HERE}/vo.wav`).size - 44) / 96000; } fs.writeFileSync(`${HERE}/audio.json`, JSON.stringify(out, null, 0).replace(/\{"file"/g, '\n{"file"')); console.log(cues.length, 'cues,', n, 'footsteps, tail', out.tail);
fs.writeFileSync(`${HERE}/hero.json`, JSON.stringify([{ name: 'through the glass, first time', from: 1.95, to: 2.75 }, { name: 'the hit when he says the tea wants sugar', from: 48.83, to: 49.6 }, { name: 'the phone on the floor', from: 50.47, to: 50.9 }, { name: 'into his face and out of the phone', from: 55.08, to: 55.9 }], null, 1));
