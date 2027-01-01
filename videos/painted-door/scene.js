// "The Woman Who Painted Her Door Every Night": 18 beats on the voice's words (storyboard.md). ONE street is built once and every beat is a window on it in film time
// (one camera curve, one timeline per person), so nothing can pop at a beat join.
import { film, LIT, onWords, wordAt, World } from 'cutout';
import { E, END, LEN, W, WORDS } from './base.js';
import { camAt } from './map.js';
import { buildStreet } from './set.js';
import { people } from './acts.js';
// E8: the kit leans warm; this film's key on people is neutral, its edge light pale blue
LIT.card.rim = '#bcd6ff'; LIT.card.cream = '#f6f8ff'; LIT.card.shadow = '#d3dcf2'; Object.assign(LIT.grades.exterior, { ev: 0.06, contrast: 1.12, sat: 1.15, bloomThr: 0.9, bloomK: 0.4 });

let SHARED = null;
function world() {
  if (SHARED) return SHARED; const w = new World(), s = w.scene; const api = (w.api = buildStreet(w)); const P = people(w, api); w.C = P.cards; w.things = P.things; w.T = 0;
  w.run = (T, cam) => { w.camera = cam; w.T = T; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.up.set(0, 1, 0); cam.lookAt(k[3], k[4], k[5]); cam.fov = k[6]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    for (const c of w.cards) c.face(cam); for (const f of api.steps) f(T, w); s.updateMatrixWorld(); const dx = k[3] - k[0], dy = k[4] - k[1], dz = k[5] - k[2], d = Math.hypot(dx, dy, dz); api.light(T, [k[0] + (dx / d) * 4, k[2] + (dz / d) * 4], 9);
    for (const c of w.cards) if (c.vis) { c.update(T); c.face(cam); c.light(w.sun, w.grade); } return d; };
  const none = () => {}; s.traverse((o) => { o.userData.keep = true; if (o.geometry) o.geometry.dispose = none; for (const m of [o.material].flat()) if (m) m.dispose = none; if (o.isLight) o.dispose = none; }); s.clear = () => s; return (SHARED = w);
}
/** One beat: a window on the shared world. stars: whom the beat is about, and when (everyone else is background for the framing audit). */
function beat(s, stars, keys, focus) {
  const g = world(), w = new World(); w.scene = g.scene; w.cards = g.cards.slice(); w.sun = g.sun; w.grade = g.grade; w.C = g.C; w.api = g.api; w.len = s.to - s.from;
  w.update = (t) => { const T = s.from + t; w.T = T; for (const c of g.cards) { const q = stars[c.name]; c.extra = !(q && q.some(([a, b]) => T >= a && T < b)); } const f = g.run(T, w.camera); w.dof = { focus: f, strength: 0.18 * f }; };
  w.cameraFn = (t, cam) => { const k = camAt(s.from + t); cam.position.set(k[0], k[1], k[2]); cam.up.set(0, 1, 0); cam.lookAt(k[3], k[4], k[5]); };      // the camera check needs the lens alone
  const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.focus = focus.map(([name, who, words, minArea = 0.02, dt = 0.2]) => ({ name, obj: () => (who === 'door' ? g.api.door : g.C[who].mesh), minArea, times: words.map((i) => Math.min(w.len, at(i) + dt)) })); w.asserts = []; return w;
}
const BEATS = [
  [0, { her: [[0.5, 9]] }, [10, 13], [['door', 'door', [13], 0.06], ['her', 'her', [10], 0.04]]],
  [17, { her: [[0, 99]] }, [17, 19, 25], [['door', 'door', [17, 20, 25], 0.05]]],
  [26, { hatter: [[W(26), 99]] }, [27, 29], [['hatter', 'hatter', [29], 0.06]]],
  [30, { hatter: [[0, 14.4], [16.2, 99]] }, [32, 39], [['hatter', 'hatter', [32], 0.03]]],
  [42, { hatter: [[0, 20.1]] }, [44, 52], [['hatter', 'hatter', [44, 52], 0.05]]],
  [56, { hatter: [[23.7, 99]] }, [63, 66], [['hatter', 'hatter', [66], 0.03]]],
  [68, { hatter: [[26.2, W(77)]], girl: [[W(79), E(83)]] }, [71, 78, 84], [['hatter', 'hatter', [71], 0.03], ['girl', 'girl', [81, 84], 0.015]]],
  [86, { hatter: [[W(91), W(95)]] }, [88, 92, 97], [['hatter', 'hatter', [92], 0.03]]],
  [98, { her: [[0, 99]] }, [104], [['her', 'her', [104], 0.08]]],
  [105, { her: [[0, 99]] }, [107, 112, 118], [['her', 'her', [107, 118], 0.05]]],
  [119, { hatter: [[44.2, 99]] }, [120, 123], [['hatter', 'hatter', [126], 0.03]]],
  [134, { her: [[W(139), 99]], girl: [[W(145), 50.5]] }, [137, 143, 146, 148], [['her', 'her', [140, 143], 0.03]]],
  [151, {}, [153, 158, 162], [['door', 'door', [153], 0.005]]],
  [165, { nosyA: [[W(173), 99]] }, [166, 169, 173], [['door', 'door', [169, 173], 0.03]]],
  [176, { hatter: [[W(182), 99]] }, [179, 184], [['hatter', 'hatter', [184], 0.05]]],
  [189, { hatter: [[W(196), 99]], her: [[W(189), W(193)]] }, [193, 195, 198], [['hatter', 'hatter', [199], 0.04]]],
  [202, { hatter: [[W(211), 73.35]], her: [[W(205), W(209)]] }, [205, 208, 212], [['door', 'door', [208], 0.04], ['hatter', 'hatter', [212, 215], 0.04]]],
].map(([word, stars, keys, focus], n) => ({ word, size: [0, 3, 4, 6, 15].includes(n) ? 'wide' : undefined, build: (s) => beat(s, stars, keys, focus) }));
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = LEN; void END; void E;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
