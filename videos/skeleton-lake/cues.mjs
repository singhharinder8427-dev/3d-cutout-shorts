// Writes audio.json and hero.json for "The Lake Full of Skeletons" from the film's own timings: node videos/skeleton-lake/cues.mjs   (sounds: sound_prep.py, all public domain, sfx_sources.md)
import fs from 'node:fs';
import path from 'node:path';
import { END, EV, RUN, W, WE } from './time.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cues = [], len = (n) => (fs.statSync(`${HERE}/out/sfx/${n}.wav`).size - 44) / 96000;
/** one sound on the picture's moment; a sound still ringing at the last frame goes on over the first one, because the film loops */
const F = (name, t, gain_db, o = {}) => { if (t < 0) t += END; const d = o.dur ?? len(name) - (o.from || 0), c = { file: `out/sfx/${name}.wav`, t: +t.toFixed(3), gain_db, ...o }; cues.push(c); if (t + d > END + 0.05 && t > 60) { cues.push({ ...c, t: 0, from: +((o.from || 0) + END - t).toFixed(3), dur: +(t + d - END).toFixed(3), fade_in: 0.003 }); c.dur = +(END - t).toFixed(3); c.fade_out = 0.003; } };
const bed = (n, a, b, g, o = {}) => F(n, a, g, { dur: +(b - a).toFixed(3), from: a, fade_in: 0.4, fade_out: 0.4, duck: 0.5, ...o });
const HUSH = [31.55, 32.08];
// ================================================================ music and wind, from the first frame to the last; both hold their breath on the empty shore and before the shriek
F('score', 0, -12, { duck: 0.4, fade_in: 0.001, fade_out: 0.001 });
bed('wind', 0, HUSH[0], -21, { fade_in: 0.001, fade_out: 0.15 }); bed('wind', HUSH[1], 59.3, -23, { fade_out: 0.1 }); bed('wind', 59.9, END, -21, { fade_out: 0.001 });
for (const [t, g] of [[7.9, -13], [11.0, -11], [30.0, -15], [47.2, -14], [63.6, -13], [66.6, -13]]) F('gust', t, g, { duck: 0.5, pan: t < 20 ? -0.3 : 0.25 }); for (const t of [8.6, 20.0, 26.0, 45.6, 53.0, 66.9]) F('whistle', t, -20, { duck: 0.5 });
// ================================================================ hero 1: the ice. It breaks open on the first frame, and closes in winter
for (const [i, [t, g, p]] of [[0.02, -4, 0], [0.38, -9, -0.4], [0.72, -7, 0.4], [1.12, -10, -0.2], [1.75, -12, 0.5], [2.9, -14, -0.5], [4.52, -11, 0.2], [5.4, -13, -0.4], [6.9, -13, 0.4], [7.6, -14, 0]].entries()) F(i % 3 === 0 ? `plate${i % 3}` : `crack${i % 7}`, t, g, { duck: 0.4, pan: p });
F('melt', 0.1, -16, { duck: 0.45 }); F('splash', 0.55, -15, { duck: 0.4 }); F('groan', 4.4, -14, { duck: 0.5 });
F('freeze', EV.freeze + 0.15, -8, { duck: 0.5 }); F('groan', 65.2, -8, { duck: 0.5 }); for (const [i, t] of [65.55, 65.78, 65.96, 66.12, 66.28, 66.4].entries()) F(`crack${i}`, t, -10 - (i % 2) * 2, { duck: 0.45, pan: 0.5 * Math.sin(i * 2) }); F('plate1', 66.42, -8, { duck: 0.4 });
// ================================================================ your body: cloth, cap, breath
for (const [i, t] of [5.0, 6.35, 8.55, 9.1, 12.3, 13.0, 14.3, 15.1, 18.2, 23.1, 28.8, 32.5, 34.2, 41.0, 46.6, 57.0].entries()) F(`cloth${i % 4}`, t, -18, { duck: 0.4 });
F('snow1', 9.15, -13, { duck: 0.4 }); F('snow2', 9.35, -14, { duck: 0.4 }); F('snow3', 12.45, -14, { duck: 0.4 }); F('snow0', 18.38, -12, { duck: 0.4 }); F('snow4', 19.42, -14, { duck: 0.4 });
F('gasp1', 2.02, -19, { duck: 0.5 }); F('shout', W(33) - 0.02, -7, { duck: 0.45, pan: -0.15 }); F('shout', W(33) + 0.75, -19, { duck: 0.5, pan: -0.6 });
F('breath', 17.0, -14, { from: 0.4, dur: 2.7, fade_in: 0.2, fade_out: 0.5, duck: 0.6 });
// ================================================================ the late reflection
F('drip', EV.bend2 + 0.02, -11, { duck: 0.35 }); F('drip', EV.bend2 + EV.late + 0.05, -8, { duck: 0.35 }); F('stab', EV.bend2 + EV.late, -17, { duck: 0.6 }); F('shimmer', 15.6, -17, { duck: 0.5 });
F('heart1', 14.3, -10.5, { fade_in: 0.8, fade_out: 0.02, duck: 0.62 });
// ================================================================ the king's procession in the water; the sky darkens; hail
for (let t = 20.2; t < 22.5; t += 0.62) F('drum', t, -14, { duck: 0.45, pan: 0.2 }); for (let t = 20.35; t < 22.4; t += 0.93) F('bells', t, -19, { duck: 0.45, pan: -0.2 });
F('thunder', EV.angry - 0.1, -7, { duck: 0.55 }); F('hail', EV.hail - 0.1, -12, { duck: 0.5 }); F('hit_low', W(76), -13, { dur: 2.6, fade_out: 1.4, duck: 0.6 }); F('exhale', 24.3, -15, { duck: 0.5 });
// ================================================================ the woman behind you
F('exhale', EV.woman - 0.05, -12, { duck: 0.6, pan: 0.35 }); F('stab', EV.woman + 0.35, -17, { duck: 0.72 }); F('riser', W(92) - 1.9, -15, { from: len('riser') - 1.9, fade_in: 0.8, fade_out: 0.02, duck: 0.74 }); F('gasp0', 29.3, -14, { duck: 0.6 }); F('hit_low', 28.42, -14, { dur: 2, fade_out: 1, duck: 0.72 });
F('hit', 29.6, -1, { duck: 0.62 }); F('stab', 29.61, -7, { duck: 0.62 }); F('snow0', 29.86, -8, { duck: 0.35 }); F('snow5', 30.08, -9, { duck: 0.35 }); F('cloth0', 29.8, -10, { duck: 0.35 }); F('gasp2', 30.55, -12, { duck: 0.5 }); F('flap', 30.4, -17, { dur: 1.1, duck: 0.45, pan: -0.4 }); for (const [t, g] of [[29.95, -14], [30.8, -12], [31.62, -8]]) F('bell', t, g, { duck: 0.4, pan: -0.4 });
F('snow2', 31.98, -12, { duck: 0.4 }); F('snow3', 32.2, -13, { duck: 0.4 }); F('sigh', 32.85, -12, { duck: 0.5 });
// ================================================================ the bones, the tests, two groups come clear
F('heart2', 32.7, -12, { fade_in: 1.5, fade_out: 0.012, duck: 0.6 }); for (const t of [35.6, 36.4, 37.3, 38.2]) F('drip', t, -15, { duck: 0.4, pan: 0.3 * Math.sin(t * 5) });
F('exhale', EV.groupA - 0.1, -12, { duck: 0.5, pan: -0.4 }); F('hit_low', EV.groupA, -15, { dur: 2.6, fade_out: 1.4, duck: 0.6 }); F('exhale', EV.groupB, -11, { duck: 0.5, pan: 0.4 }); F('stab', EV.groupB + 0.1, -16, { duck: 0.6 }); F('whispers', 40.4, -22, { dur: 4.8, fade_in: 1.2, fade_out: 1.4, duck: 0.5 });
F('groan', 45.8, -18, { duck: 0.5 });
// ================================================================ THE picture
F('riser', W(173) - 2.2, -12, { from: len('riser') - 2.2, fade_in: 1.0, fade_out: 0.05, duck: 0.62 }); F('whispers', 51.9, -13, { from: 5, dur: 7.4, fade_in: 1.6, fade_out: 0.03, duck: 0.5 }); F('hit', W(174) - 0.1, -9, { duck: 0.68 }); F('exhale', 53.6, -9, { duck: 0.5, pan: -0.3 }); F('exhale', 54.15, -9, { duck: 0.5, pan: 0.3 }); F('gasp1', 54.75, -11, { duck: 0.5 }); F('stab', 54.7, -13, { duck: 0.62 });
F('whispers', 55.35, -10, { from: 12, dur: 1.6, fade_in: 0.1, fade_out: 0.4, duck: 0.45 }); F('breath', 56.9, -13, { from: 2.0, dur: 2.4, fade_in: 0.3, fade_out: 0.05, duck: 0.55 });
// ================================================================ the heart stops; the shriek; you run
F('shriek', EV.run - 0.36, -2.5, { duck: 0.6 }); F('hit', EV.run - 0.36, -6, { duck: 0.66 });
{ const n = [2, 3, 5]; let k = 0; for (let i = 1; i < 4; i++) { const a = RUN[i - 1], b = RUN[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]), m = Math.max(2, Math.round(d / 0.62)), tau = (b[0] - a[0]) / (m + 1); for (let j = 1; j <= m + 1; j++) F(`run${k++ % 9}`, a[0] + tau * j - 0.035, -9 - 2.2 * i, { duck: 0.45, pan: -0.2 * i }); } void n; } F('breath', 60.3, -15, { from: 5.2, dur: 1.8, fade_in: 0.1, fade_out: 0.9, duck: 0.55, pan: -0.5 });
F('exhale', 61.5, -12, { duck: 0.5 }); F('hit_low', W(202), -11, { dur: 3, fade_out: 1.6, duck: 0.6 }); F('whispers', 61.6, -17, { from: 2, dur: 4.4, fade_in: 0.8, fade_out: 1.2, duck: 0.5 }); F('stab', EV.palm + 0.35, -13, { duck: 0.62 });
// ================================================================ winter; the hand under the ice
F('exhale', 67.55, -15, { duck: 0.55, pan: -0.4 }); F('bell', 67.0, -19, { duck: 0.4, pan: -0.5 }); F('riser', EV.press - 1.7, -15, { from: len('riser') - 1.7, fade_in: 0.8, fade_out: 0.02, duck: 0.62 }); F('touch', EV.press - 0.01, -8, { duck: 0.45 }); F('beat', EV.knock - 0.42, -9, { duck: 0.4 });
F('knock', EV.knock - 0.012, -1.5, { duck: 0.45 }); F('stab', EV.knock, -10, { duck: 0.62 }); F('crack2', EV.knock + 0.04, -6, { duck: 0.4 }); for (const [i, [t, g]] of [[71.3, -8], [71.62, -9], [71.95, -8], [72.3, -9], [72.6, -8]].entries()) F(i % 2 ? `plate${i % 3}` : `crack${(i + 3) % 7}`, t, g, { duck: 0.42, pan: 0.45 * Math.sin(i * 2.4) }); F('melt', 71.4, -17, { duck: 0.45 });
fs.writeFileSync(`${HERE}/audio.json`, JSON.stringify({ tail: +(END - 72.36475).toFixed(3), lufs: -14, limit: 0.8, voice_margin: 9.5, max_density: 280, sfx: cues }).replace(/\{"file"/g, '\n{"file"'));
fs.writeFileSync(`${HERE}/hero.json`, JSON.stringify([{ name: 'the ice breaks open', from: 0.0, to: 0.4 }, { name: 'the turn', from: 29.62, to: 29.8 }, { name: 'the crowd breathes', from: +(WE(179)).toFixed(2), to: +(W(180) + 0.1).toFixed(2) }, { name: 'the shriek', from: 59.5, to: 59.88 }, { name: 'the palm knocks on the ice', from: 70.9, to: 71.2 }], null, 1)); console.log(cues.length, 'cues');
