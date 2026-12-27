// "The Street That Rose While Everyone Shopped": 14 beats on the voice's words (storyboard.md v2). ONE street is built once and every beat is a window on it in film time
// (one camera curve, one timeline per person, one height of the row), so nothing can pop at a beat join.
import { film, LIT, onWords, wordAt, World } from 'cutout';
import { E, END, LEN, sm, track, W, WORDS } from './base.js';
import { camAt, PIT } from './map.js';
import { mudFx } from './mud.js';
import { people } from './people.js';
import { road } from './road.js';
import { row } from './row.js';
import { furnish } from './things.js';
// E8: the kit leans warm; this film's key is cool white, its edge light pale blue, its grade a little brighter and softer
LIT.card.rim = '#bcd6ff'; LIT.card.cream = '#f6f8ff'; LIT.card.shadow = '#d3dcf2'; Object.assign(LIT.grades.exterior, { ev: 0.08, contrast: 1.12, sat: 1.16, bloomThr: 0.9, bloomK: 0.4 });

const within = (T, [a, b]) => T >= a && T < b, SHADOW = track([[0, 5], [W(4), 6], [W(8), 13], [W(12), 9], [W(14), 5], [W(17), 7], [W(30), 7], [W(56), 7], [W(60), 20], [W(62), 19], [W(64), 7], [W(68), 8], [W(70), 15], [W(76), 11], [W(80), 8], [W(113), 7], [W(116), 9], [W(121), 11], [W(124), 14], [W(128), 6], [W(131), 7], [W(138), 7], [W(143), 9], [W(151), 10], [W(156), 9], [W(184), 9], [W(190), 7], [W(199), 7], [W(202), 15], [E(203), 15], [W(207), 8], [LEN, 5]]), AHEAD = track([[0, 3], [W(8), 7], [W(12), 4], [W(14), 1.5], [W(17), 3], [W(56), 3], [W(60), 14], [W(62), 13], [W(64), 3], [W(70), 9], [W(76), 6], [W(80), 4], [W(113), 3], [W(116), 5], [W(124), 7], [W(128), 1.5], [W(131), 3.4], [W(143), 4.5], [W(151), 4], [W(156), 5], [W(184), 4], [W(199), 3], [W(202), 9], [E(203), 9], [W(207), 5], [LEN, 3]]);
let SHARED = null;
function world() {
  if (SHARED) return SHARED; const w = new World(), s = w.scene, steps = []; w.early = []; w.after = []; w.T = 0; const api = (w.api = {}); road(w, steps, api); row(s, steps, api); furnish(s, steps, api); people(w, steps, api); mudFx(w, api);
  w.run = (T, cam) => { w.camera = cam; w.T = T; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    for (const c of w.cards) c.face(cam); for (const f of steps) f(T, w); s.updateMatrixWorld(); for (const f of w.early) f(T, w); const d = AHEAD(T); api.light([k[0] - Math.sin(k[3]) * d, k[2] - Math.cos(k[3]) * d], SHADOW(T));
    for (const c of w.cards) if (c.vis) { c.update(T); c.face(cam); c.light(w.sun, w.grade); } for (const f of w.after) f(T, w); return k[6]; };
  const none = () => {}; s.traverse((o) => { o.userData.keep = true; if (o.geometry) o.geometry.dispose = none; for (const m of [o.material].flat()) if (m) m.dispose = none; if (o.isInstancedMesh || o.isLight) o.dispose = none; }); s.clear = () => s; return (SHARED = w);
}
/** One beat: a window on the shared world. stars: whom the beat is about, and when (everyone else is background for the framing audit). */
function beat(s, stars = {}, st = () => ({})) {
  const g = world(), w = new World(); w.scene = g.scene; w.cards = g.cards.slice(); w.sun = g.sun; w.grade = g.grade; w.C = g.C; w.api = g.api; w.mirror = g.mirror; w.len = s.to - s.from;
  w.update = (t) => { const T = s.from + t; w.T = T; for (const c of g.cards) { const q = stars[c.name]; c.extra = !(q && q.some((r) => within(T, r))); } const f = g.run(T, w.camera); w.dof = { focus: f, strength: 0.2 * f }; };
  const { keys = [], focus = [], asserts = [] } = st(g.api, g.C), at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.focus = focus.map(([name, obj, words, minArea = 0.02, dt = 0.2]) => ({ name, obj: () => obj, minArea, times: words.map((i) => Math.min(w.len, at(i) + dt)) })); w.asserts = asserts.map(([name, fn]) => ({ name, fn: (t) => fn(s.from + t) })); return w;
}
const BEATS = [
  [0, {}, (a) => ({ keys: [8, 13, 17, 25], focus: [['no bottom', a.nobottom, [25], 0.004]] }), true],
  [26, { seller: [[W(30) + 0.15, 99]] }, (a, C) => ({ keys: [30, 32, 38], focus: [['seller', C.seller.mesh, [32, 38], 0.05]] })],
  [39, { seller: [[0, E(46) - 0.05]] }, (a, C) => ({ keys: [42, 45], focus: [['seller', C.seller.mesh, [42, 45], 0.05]] })],
  [47, { him: [[W(48) + 0.3, E(55)]] }, (a, C) => ({ keys: [48, 52], focus: [['builder', C.him.mesh, [49, 52], 0.05]] })],
  [56, {}, (a) => ({ keys: [60, 63, 67, 76], focus: [['gutter', a.gutter, [65], 0.02], ['sewer', a.pipe, [73], 0.1]] }), true],
  [78, { seller: [[W(82), E(94) - 0.05]] }, (a, C) => ({ keys: [81, 87, 92], focus: [['clay row', a.clay, [83, 87, 92], 0.03]] })],
  [95, { seller: [[W(98) + 0.05, E(110) - 0.1]] }, (a, C) => ({ keys: [97, 106, 110], focus: [['seller', C.seller.mesh, [98, 106], 0.05]] })],
  [111, { him: [[W(112) + 0.25, E(113) + 0.6]] }, (a, C) => ({ keys: [113, 116, 124, 130], focus: [['builder', C.him.mesh, [113], 0.05], ['coin', a.coin, [130], 0.0006]] }), true],
  [131, { him: [[W(131) + 0.02, W(134) + 0.05]], lady: [[W(138) + 0.1, W(140) - 0.12]] }, (a, C) => ({ keys: [131, 133, 137, 144], focus: [['hat', C.lady.mesh, [138], 0.03]] }), true],
  [151, { seller: [[W(165) + 0.1, E(168)]] }, (a, C) => ({ keys: [154, 162, 166], focus: [['seller', C.seller.mesh, [166, 168], 0.04]] }), true],
  [169, { him: [[W(178) - 0.1, W(179) + 0.22]] }, (a, C) => ({ keys: [171, 178, 182], focus: [['builder', C.him.mesh, [178], 0.03]] }), true],
  [183, { news: [[W(198) + 0.1, E(199) + 0.05]] }, (a, C) => ({ keys: [188, 192, 198, 202], focus: [['staff', a.staff, [190, 193], 0.02], ['newspaper', a.paper, [198], 0.04]] }), true],
  [204, { seller: [[W(212), W(218)]] }, (a, C) => ({ keys: [207, 212, 217], focus: [['seller', C.seller.mesh, [212, 216], 0.03]] }), true],
  [219, { lady: [[W(224), END + 0.35]], seller: [[W(224), END + 0.35]] }, (a, C) => ({ keys: [222, 226, 231], focus: [['lady', C.lady.mesh, [226, 234], 0.02], ['umbrella', a.um, [228], 0.002]] })],
].map(([word, stars, st, wide]) => ({ word, size: wide ? 'wide' : undefined, build: (s) => beat(s, stars, st) }));
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = LEN; void sm; void PIT;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
