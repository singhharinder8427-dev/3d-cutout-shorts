// The picture's own numbers for the sound: node videos/barking-train/sound_data.mjs -> sound_data.json
import fs from 'node:fs'; import * as M from './map.js'; import { LEN } from './time.js';
const T = Array.from({ length: Math.ceil(LEN * 20) + 1 }, (_, i) => i / 20), r = (v) => +v.toFixed(3);
const out = { LEN, NB: M.NB, GO: M.GO, EV: Object.fromEntries(Object.entries(M.EV).map(([k, v]) => [k, Array.isArray(v) ? v.map(r) : r(v)])), T: T.map(r),
  nose: T.map((t) => r(M.nose(t))), speed: T.map((t) => r(Math.abs(M.nose(t + 0.05) - M.nose(t - 0.05)) > 5 ? 0 : Math.abs(M.nose(t + 0.05) - M.nose(t - 0.05)) / 0.1)), dist: T.map((t) => { const k = M.camAt(t), n = M.nose(t), x = Math.max(n - M.TL, Math.min(n, k[0])); return r(Math.hypot(k[0] - x, k[1] - 1, k[2])); }) };
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify(out)); console.log('ok');
