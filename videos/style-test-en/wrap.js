// Stands in for a film's scene.js in a throw-away copy of its folder (run.sh). The film itself is never edited.
// t = 0..199: as uploaded. t + 200: new colours. t + 400: new colours and new clothes.
import { relight, unlight } from '/kit/english/mood.js';
import { CLOTHES } from './clothes_new.js';
import film from './scene_film.js';
const MOOD = await (await fetch('/video/mood.json')).json();
function dress(w, on) { for (const c of w.cards) { if (!c.F) continue; const was = (c.userOwn ||= c.F), hit = CLOTHES.find(([r]) => r.test(was.id)); if (!hit || (c.dressed || false) === on) continue; c.dressed = on; c.F = on ? { ...was, ...hit[1], id: `${was.id}-new` } : was; c.pose = null; c.redraw({}); } }
export default async (canvas, o) => { const sc = await film(canvas, o), hooked = new WeakSet(); let mode = 0;
  const len = sc.timing().duration, shots = sc.shots.map((s) => s);
  return { ...sc, core: sc.core, shots, timing: () => ({ duration: 600 }), render(T) { mode = Math.floor(T / 200); const t = Math.min(T % 200, len - 0.03), { i } = sc.shotAt(t), w = sc.world(i);
    if (!hooked.has(w)) { hooked.add(w); const up = w.update.bind(w); w.update = (q) => { unlight(w); dress(w, mode === 2); up(q); if (MOOD.hide) for (const cap of w.scene.getObjectsByProperty('name', MOOD.hide)) if (mode === 2) cap.visible = false; w.lit = mode > 0; if (mode) relight(w, MOOD.mood); }; }
    const r = sc.render(t); return r; } }; };
