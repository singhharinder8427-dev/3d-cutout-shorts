// Writes sound_data.json: the events and every footfall of every animal (time, wet or dry, loudness by its distance to the lens). node videos/penguin-guard/sound_data.mjs
import fs from 'node:fs';
import { E, END, LEN, W } from './time.js';
import { dog2, dog3, fox1, fox2, hero } from './beasts.js';
import { camAt, EV, landY, TIDE } from './map.js';
const steps = [];
for (const [name, f, k] of [['dog', hero, 1], ['dog', dog2, 1], ['dog', dog3, 0.9], ['fox', fox1, 0.35], ['fox', fox2, 0.35]]) { const was = [1, 1, 1, 1];
  for (let T = 0; T < LEN; T += 1 / 120) { const z = f(T); if (!z) continue; const c = camAt(T); z.feet.forEach((o, i) => { if (o.down && !was[i] && z.v > 0.15) { const d = Math.hypot(o.x - c[0], o.z - c[2]), wet = TIDE(T) - landY(o.x, o.z) > 0.015; if (d < 9) steps.push([+T.toFixed(3), name, wet ? 1 : 0, +(k * Math.min(1, 2.6 / d) * Math.min(1.2, 0.45 + z.v / 5)).toFixed(3)]); } was[i] = o.down; }); } }
steps.sort((a, b) => a[0] - b[0]);
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify({ LEN, END, EV, steps }));
console.log(steps.length, 'footfalls'); void W; void E;
