// Writes sound_data.json: the picture's own times for sound.py and sounds.py.  node videos/potato-plane/sound_data.mjs
import fs from 'node:fs'; import * as M from './map.js'; import { E, END, LEN, lerp, sm, track, W } from './time.js';
const ring = track([[W(50), -5.4], [W(51), -6.6], [W(54), -11.3], [E(54) + 0.34, -13.4], [W(57) + 0.02, -14.3]]), D = { END, LEN, ring: [], nut: [] };
for (let T = 0; T <= LEN; T += 0.05) { const p = M.camAt(T); D.ring.push([+T.toFixed(2), +Math.hypot(p[0], p[1] - 1.5, p[2] - ring(T)).toFixed(2)]); D.nut.push(+Math.hypot(p[0], p[1], p[2] - M.nutZ(T)).toFixed(2)); } void lerp; void sm;
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify(D));
