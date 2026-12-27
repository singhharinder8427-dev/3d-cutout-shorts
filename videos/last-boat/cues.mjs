// Writes audio.json for "The Last Boat" from the film's own timings: node videos/last-boat/cues.mjs   (sounds: sound_prep.py, all public domain, sfx_sources.md)
import fs from 'node:fs';
import path from 'node:path';
import { BAG, BOATMAN, END, EV, W, WE } from './time.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cues = [], len = (n) => (fs.statSync(`${HERE}/out/sfx/${n}.wav`).size - 44) / 96000;
/** one sound on the picture's moment; a sound still ringing at the last frame goes on over the first one, because the film loops */
const F = (name, t, gain_db, o = {}) => { if (t < 0) t += END; const d = o.dur ?? len(name) - (o.from || 0), c = { file: `out/sfx/${name}.wav`, t: +t.toFixed(3), gain_db, ...o }; cues.push(c); if (t + d > END + 0.05 && t > 55) { cues.push({ ...c, t: 0, from: +((o.from || 0) + END - t).toFixed(3), dur: +(t + d - END).toFixed(3), fade_in: 0.003 }); c.dur = +(END - t).toFixed(3); c.fade_out = 0.003; } };
const bed = (n, a, b, g, o = {}) => F(n, a, g, { dur: +(b - a).toFixed(3), from: a, fade_in: 0.4, fade_out: 0.4, duck: 0.5, ...o });
const DARK = [43.75, 44.33];
// ================================================================ music and the river: from the first frame to the last; both hold their breath in the dark
F('score', 0, -11, { duck: 0.38, fade_in: 0.001, fade_out: 0.001 });
bed('river', 0, 41.2, -19, { fade_in: 0.001, fade_out: 0.3 }); bed('river', 44.5, END, -21, { fade_in: 0.6, fade_out: 0.001 });
bed('crickets', 0, 13, -27, { fade_in: 0.001, fade_out: 5 }); bed('frogs', 0, 10, -33, { fade_in: 0.001, fade_out: 4 }); bed('crickets', 58.5, END, -27, { fade_in: 2, fade_out: 0.001 }); bed('frogs', 58.8, END, -33, { fade_in: 2, fade_out: 0.001 });
// ================================================================ the hero sound: drops. Loud when the floor is seen, alone in the gaps, silent only in the dark
const near = [[0, 3.6, 0], [3.6, 9.1, -6], [9.1, 13.1, 2], [13.1, 26, -10], [26, 30.2, -4], [30.2, 36, -10], [36, 41.2, -7], [44.6, 51.7, -6], [52.4, 55.2, 1], [55.2, 60.5, -6], [60.5, END, -1]]; let k = 0;
for (let T = 0.12; T < END; T += 0.37 + 0.3 * Math.abs(Math.sin(T * 7.3))) { const z = near.find(([a, b]) => T >= a && T < b); if (!z) continue; k++; F(`drip${(k * 5) % 12}`, T, -10 + z[2] - 3 * Math.abs(Math.sin(k * 2.1)), { duck: 0.35, pan: +(0.45 * Math.sin(k * 1.7)).toFixed(2) }); }
F('drip_solo', WE(30) + 0.02, -8, { duck: 0.3 }); F('drip_solo', WE(45) + 0.02, -8, { duck: 0.3 }); F('drip_solo', WE(182) + 0.06, -4.5, { duck: 0.25 }); F('drip_solo', WE(192) + 0.02, -5, { duck: 0.3 }); F('drip_solo', WE(201) + 0.02, -9, { duck: 0.3 });
// ================================================================ coming aboard, the ghat, pushing off
for (const [t, g] of [[EV.land - 0.03, -6], [0.11, -10], [0.72, -14], [0.9, -13]]) F(`sandal${cues.length % 5}`, t, g, { duck: 0.35, pan: 0.2 }); F('creak4', 0.2, -13, { duck: 0.4 }); F('cloth0', 0.75, -15, { duck: 0.4 }); F('creak1', 1.0, -14, { duck: 0.4, pan: 0.2 });
F('slop', 4.7, -13, { duck: 0.4, pan: 0.3 }); F('slop', 5.35, -14, { duck: 0.4, pan: 0.3 }); F('plank', EV.push - 0.02, -9, { duck: 0.4, pan: 0.3 }); F('push', EV.push + 0.25, -9, { duck: 0.4, pan: 0.2 }); F('creak3', 6.9, -14, { duck: 0.4 }); F('bangles', 8.45, -24, { duck: 0.4 }); F('cloth1', EV.pull, -17, { duck: 0.4 });
for (const t of [8.9, 10.9, 36.4, 38.9, 46.6, 49.1, 51.0, 60.2]) F('oar', t, -16, { duck: 0.4 });
for (const [i, t] of [3.9, 9.9, 12.6, 14.4, 19.1, 22.4, 25.5, 29.1, 32.2, 35.0, 46.0, 48.6, 50.6, 55.5, 58.6, 61.1].entries()) F(`creak${i % 6}`, t, -17 - (i % 3) * 2, { duck: 0.4, pan: i % 2 ? 0.4 : -0.4 });
F('cloth1', 11.45, -16, { duck: 0.4 });
// ================================================================ the fare and uncle
F('cloth2', EV.coinOut - 0.35, -16, { duck: 0.4 }); F('coin', EV.pay - 0.01, -8, { duck: 0.35 }); F('laugh', EV.laugh - 0.2, -13, { dur: 1.3, fade_out: 0.3, duck: 0.5, pan: -0.25 }); F('laugh', WE(71) + 0.02, -14, { from: 0.9, dur: 0.9, fade_in: 0.02, fade_out: 0.4, duck: 0.5, pan: -0.3 }); F('giggle', 19.35, -21, { duck: 0.5, pan: 0.4 });
// ================================================================ the whisper: the night goes quiet, the heart begins (24.5) and runs until the dark
F('cloth3', 21.0, -17, { duck: 0.4 }); F('tap', EV.tap, -11, { duck: 0.35, pan: 0.3 }); F('heart', 24.4, -12.5, { dur: +(DARK[0] - 24.4).toFixed(3), fade_in: 1.2, fade_out: 0.02, duck: 0.6 }); F('hit_low', W(83), -13, { dur: 3, fade_out: 1.6, duck: 0.6 }); F('gasp0', WE(84) + 0.02, -13, { duck: 0.5 }); F('stab', W(88) - 0.05, -16, { duck: 0.6 });
F('giggle', 27.1, -20, { duck: 0.5, pan: 0.3 }); F('shimmer', 27.0, -22, { duck: 0.4 }); F('cloth1', 29.1, -18, { duck: 0.4, pan: -0.3 });
F('hit_low', EV.tip - 0.02, -11, { dur: 3, fade_out: 1.6, duck: 0.6 }); F('breath', 32.4, -17, { from: 0.4, dur: 3.6, fade_in: 0.4, fade_out: 0.4, duck: 0.6 }); F('wave', 33.7, -17, { dur: 3.4, fade_in: 0.6, fade_out: 1, duck: 0.45, pan: 0.2 }); F('stab', 35.35, -14, { duck: 0.65 }); F('gasp1', 36.05, -14, { duck: 0.5 });
// ================================================================ Amma stands; the boat goes over
F('groan', EV.rise - 0.25, -11, { duck: 0.45, dur: 3 }); F('step1', EV.rise + 0.1, -13, { duck: 0.4, pan: -0.2 }); F('step3', EV.rise + 0.45, -13, { duck: 0.4, pan: -0.2 }); F('bangles', EV.rise + 0.5, -20, { duck: 0.4, pan: -0.2 }); F('riser', EV.out - 2.6, -11, { from: len('riser') - 2.6, fade_in: 0.8, fade_out: 0.02, duck: 0.6 });
F('groan', 39.45, -8, { duck: 0.68 }); F('wave', 39.6, -9, { duck: 0.68, from: 0.2, dur: 3.6, fade_in: 0.4, fade_out: 0.8, pan: 0.3 }); F('gasps', 40.25, -10, { duck: 0.68 }); F('cloth0', 40.3, -13, { duck: 0.4 }); F('plank', BAG.slide[1] - 0.03, -9, { dur: 0.6, fade_out: 0.3, duck: 0.4, pan: 0.2 });
F('strike', EV.out - 0.02, -4, { duck: 0.45, pan: -0.3 }); F('hiss', EV.out + 0.05, -15, { duck: 0.45, pan: -0.3 }); F('hit', EV.out + 0.02, -4.5, { duck: 0.72 }); F('stab', EV.out + 0.05, -9, { duck: 0.68 }); F('gasp2', 41.95, -12, { duck: 0.55 }); F('gasp0', 42.45, -11, { duck: 0.55 }); F('wave', 41.4, -10, { from: 0.8, dur: 2.9, fade_in: 0.3, fade_out: 0.6, duck: 0.68 });
F('under', DARK[0] - 0.1, -22, { dur: 1.3, fade_in: 0.1, fade_out: 0.6, duck: 0.35 });
// ================================================================ light again. No heart from here on
F('match', EV.match - 0.05, -9, { duck: 0.4, pan: -0.5 }); F('creak0', 45.2, -17, { duck: 0.4 }); F('sigh', WE(165) - 0.05, -13, { duck: 0.45 }); F('laugh', WE(171) + 0.01, -19, { from: 1.2, dur: 0.6, fade_in: 0.03, fade_out: 0.3, duck: 0.5 });
F('cloth3', EV.tug + 0.2, -14, { duck: 0.4 }); F('cloth1', EV.tug + 0.66, -14, { duck: 0.4 });
// ================================================================ you look down
F('cloth2', BAG.pull[0] - 0.02, -10, { duck: 0.4 }); F('slop', BAG.pull[0] + 0.12, -9, { duck: 0.35 }); F('riser', W(192) - 1.5, -15, { from: len('riser') - 1.5, fade_in: 0.6, fade_out: 0.02, duck: 0.65 }); F('hit', W(191) + 0.1, -7, { duck: 0.7 }); F('stab', W(191) + 0.12, -10, { duck: 0.68 }); F('gasp0', WE(192) + 0.08, -11, { duck: 0.5 }); F('breath', 54.8, -16, { from: 0.4, dur: 2.6, fade_in: 0.3, fade_out: 0.4, duck: 0.6 });
F('coin_low', EV.back + 0.1, -7, { duck: 0.35 }); F('cloth3', 57.3, -17, { duck: 0.4 }); F('gasp1', 58.0, -21, { duck: 0.5 }); F('wave', 57.6, -19, { dur: 3, fade_in: 1, fade_out: 1.2, duck: 0.45 });
F('cloth0', 59.35, -15, { duck: 0.4 }); F('creak4', 59.6, -15, { duck: 0.4 }); F('plank', 60.65, -14, { duck: 0.4, dur: 1.2, fade_out: 0.4, pan: 0.2 });
for (let i = 1; i <= 6; i++) F(`sandal${i % 5}`, END - 3.1 + (2.76 * i) / 6 - 0.03, -15 + i, { duck: 0.35, pan: 0.35 });
// ================================================================ the boatman's bare feet: a step on every plant (the same arithmetic as walker() in folk.js)
let n = 0; for (let i = 1; i < BOATMAN.length; i++) { const a = BOATMAN[i - 1], b = BOATMAN[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]); if (d < 0.02) continue; const m = Math.max(2, Math.round(d / 0.42)), tau = (b[0] - a[0]) / (m + 1); if (a[0] > 42 && a[0] < 44) continue; for (let j = 0; j <= m; j++) F(`step${n++ % 8}`, a[0] + tau * (j + 0.96) - 0.035, a[0] > 11 && a[0] < 14 ? -13 : -18, { duck: 0.45, pan: 0.15 }); }
fs.writeFileSync(`${HERE}/audio.json`, JSON.stringify({ tail: +(END - 63.1).toFixed(3), lufs: -14, limit: 0.8, voice_margin: 9.5, max_density: 280, sfx: cues }).replace(/\{"file"/g, '\n{"file"'));
fs.writeFileSync(`${HERE}/hero.json`, JSON.stringify([{ name: 'the first drop alone', from: +WE(45).toFixed(2), to: +(WE(45) + 0.12).toFixed(2) }, { name: 'the boat goes over', from: 41.2, to: 42.3 }, { name: 'the drop before you look down', from: +(WE(182) + 0.02).toFixed(2), to: +(WE(182) + 0.3).toFixed(2) }], null, 1)); console.log(cues.length, 'cues,', k, 'drops,', n, 'steps');
