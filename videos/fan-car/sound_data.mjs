// Writes sound_data.json: the picture's own times for sound.py, and how far each car is from the lens.  node videos/fan-car/sound_data.mjs
import fs from 'node:fs'; import * as M from './map.js'; import { END, LEN } from './time.js';
const D = { EV: M.EV, END, LEN, fan: [], lead: [], oil: [], slow: [] }; for (let T = 0; T <= LEN; T += 0.05) { const p = M.camAt(T), d = (c) => (c ? +Math.hypot(c.x - p[0], c.z - p[2], 0.8 - p[1]).toFixed(2) : 99); D.fan.push([+T.toFixed(2), d(M.fanCar(T)), M.fanCar(T).at]); for (const k of ['lead', 'oil']) D[k].push(d(M.rival(k, T))); D.slow.push(Math.min(...['green', 'pink', 'navy', 'lead'].map((k) => d(T > 41.6 ? M.rival(k, T) : null)))); }
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify(D));
