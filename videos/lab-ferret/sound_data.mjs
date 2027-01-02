// Writes sound_data.json: the picture's own times for sounds.py and sound.py: every footfall of Felicia, the lens inside the pipes, how fast it goes.  node videos/lab-ferret/sound_data.mjs
import fs from 'node:fs'; import * as M from './map.js'; import { END, LEN } from './time.js'; import { felicia } from './felicia.js';
const D = { EV: M.EV, END, LEN, steps: [], lens: [] }, H = 1 / 120; let was = [], speed = 0;
for (let T = 0; T < LEN; T += H) {
  const c = M.camAt(T), q = felicia(T), fs_ = q && q.feet && T > 1.9 && T < 73.9 ? q.feet : null;
  const pipe = (c[2] > -0.35 && c[2] < 0.35 && c[0] > -16 && c[0] < -2) || (Math.abs(c[2] + 20) < 0.3 && c[0] > -34 && c[0] < -2 && c[1] > 0.7 && c[1] < 1.3) ? 1 : 0;
  if (Math.round(T / H) % 6 === 0) { const n = M.camAt(Math.min(LEN, T + 0.02)); D.lens.push([+T.toFixed(3), +(Math.hypot(n[0] - c[0], n[2] - c[2]) / 0.02).toFixed(2), pipe, +c[0].toFixed(2)]); }
  if (fs_) fs_.forEach((f, i) => { if (!f || f.local || f.x === undefined) { was[i] = null; return; } const w = was[i], v = w ? Math.hypot(f.x - w.x, f.z - w.z) / H : 0; if (w && w.v > 0.35 && v < 0.02) { const d = Math.hypot(f.x - c[0], f.z - c[2], f.y - c[1]), steel = (f.x > -16 && f.x < -2 && Math.abs(f.z) < 0.4) || (f.x > -34 && f.x < -2 && Math.abs(f.z + 20) < 0.4); D.steps.push([+T.toFixed(3), steel ? 'steel' : 'wood', +Math.min(1, 1.6 / Math.max(d, 0.4)).toFixed(2), i]); } was[i] = { x: f.x, z: f.z, v }; }); else was = [];
}
void speed; fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify(D)); console.log(D.steps.length, 'footfalls'); const r = []; for (const [T, , p] of D.lens) if (p !== (r.at(-1)?.[1] ?? 0)) r.push([T, p]); console.log('in pipe', JSON.stringify(r)); console.log(JSON.stringify(D.steps.filter((s, i) => i % 6 === 0)).slice(0, 1500));
