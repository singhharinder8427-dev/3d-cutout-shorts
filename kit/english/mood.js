// EXPERIMENT (2 Jan 2027), ENGLISH CHANNEL ONLY: the colours of the user's report, laid over a film's own world. Branch experiment/english-visual-style.
// A film's sets, sea, props and people stay as they are; only sky, lamps, grade and the light on people move. Opt-in: relight(world, name) after each world.update().
import { LIT } from 'cutout';
import * as THREE from 'three';
const C = (c) => new THREE.Color(c), S = (c) => C(c).convertLinearToSRGB(), lum = (q) => 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b;
/** Each: [colour, how far to go there]. gain multiplies a lamp. mul, add, ev, sat change the film's own grade. */
export const MOODS = {
  day: { zen: ['#0f46b0', 0.8], hor: ['#8fc4fb', 0.6], fog: ['#b9c4ee', 0.35], sun: ['#ffdca6', 0.6, 1.3], fill: ['#8a74f0', 0.7, 1.0], sky: ['#8f86ec', 0.4, 0.68], ground: ['#7a4f6a', 0.4], key: ['#ffecd2', 0.6], shade: ['#a88cdc', 0.75, 0.82], rim: ['#ffcf8a', 0.8, 0.5], mul: [1.0, 0.97, 0.99], add: [0.005, -0.003, 0.009], ev: -0.12, contrast: 1.08, sat: 1.05 },
  dusk: { zen: ['#3f2a8c', 0.95], hor: ['#ff9a70', 0.9], fog: ['#c98aa6', 0.55], sun: ['#ffb86b', 0.75, 0.95], fill: ['#9a7cf0', 0.7, 1.2], sky: ['#8a74e0', 0.6, 0.85], ground: ['#5a3454', 0.6], key: ['#ffd9ac', 0.7], shade: ['#9d80cc', 0.75, 0.74], rim: ['#ff9a5a', 0.8, 0.5], mul: [1.0, 0.94, 1.04], add: [0.005, 0.0, 0.012], ev: -0.12, contrast: 1.03, sat: 0.98 },
  night: { zen: ['#10163a', 0.8], hor: ['#3b3f8f', 0.75], fog: ['#2e2a66', 0.65], sun: ['#8fa2ff', 0.7, 0.7], fill: ['#7a66e8', 0.7, 0.8], sky: ['#5a50c8', 0.7, 0.62], ground: ['#2a1c4a', 0.7], key: ['#ffd7a0', 0.6], shade: ['#7566c0', 0.8, 0.66], rim: ['#ffb454', 0.8, 0.6], mul: [0.97, 0.9, 1.08], add: [0.003, -0.002, 0.007], ev: -0.1, contrast: 1.08, sat: 1.06 },
};
const memo = new WeakMap();
/** The film's own value: what it set this frame, or what it had before we changed it (films set some values only once). */
function own(o, k, v) { let m = memo.get(o); if (!m) memo.set(o, (m = {})); const now = v.isColor ? v.getHex() + v.r * 7 : v; if (!m[k] || m[k].out !== now) m[k] = { base: v.isColor ? v.clone() : v }; return m[k]; }
const tint = (o, k, col, [to, amount]) => { const m = own(o, k, col); col.copy(m.base).lerp(C(to), amount); m.out = col.getHex() + col.r * 7; };
const gain = (o, k, by) => { const m = own(o, k, o[k]); o[k] = m.base * by; m.out = o[k]; };
/** Move a world into a mood. name null = put nothing on (the film's look comes back with its own next update). */
export function relight(w, name) {
  const P = MOODS[name]; if (!P) throw new Error(`mood ${name}: ${Object.keys(MOODS)}`);
  const g0 = w.gradeOwn || (w.gradeOwn = w.grade), G = LIT.grades[g0] || LIT.grades.exterior, id = `${g0}+${name}`, v = (a, d, i) => (a || d)[i];
  LIT.grades[id] = { ...G, ev: G.ev + P.ev, contrast: G.contrast * P.contrast, sat: G.sat * P.sat, mul: [0, 1, 2].map((i) => v(G.mul, [1, 1, 1], i) * P.mul[i]), add: [0, 1, 2].map((i) => v(G.add, [0, 0, 0], i) + P.add[i]) }; w.grade = id;
  w.scene.traverse((o) => { const u = o.material?.uniforms;
    if (o.name === 'sky' && u?.zen) { tint(o, 'zen', u.zen.value, P.zen); tint(o, 'hor', u.hor.value, P.hor); }
    if (o.isHemisphereLight) { tint(o, 'c', o.color, P.sky); tint(o, 'g', o.groundColor, P.ground); gain(o, 'intensity', P.sky[2]); }
    if (o.isDirectionalLight) { const q = o === w.sun ? P.sun : P.fill; tint(o, 'c', o.color, q); gain(o, 'intensity', q[2]); } });
  if (w.scene.fog) tint(w.scene.fog, 'c', w.scene.fog.color, P.fog);
  for (const c of w.cards) { const u = c.mat?.uniforms; if (!u?.keyCol || !c.group.visible) continue; const l0 = lum(u.keyCol.value), s0 = lum(u.shadowCol.value), k = u.keyCol.value.lerp(S(P.key[0]), P.key[1]), s = u.shadowCol.value.lerp(S(P.shade[0]), P.shade[1]); k.multiplyScalar(l0 / lum(k)); s.multiplyScalar((s0 * P.shade[2]) / lum(s)); u.rimCol.value.lerp(S(P.rim[0]), P.rim[1]); u.rimAmt.value = P.rim[2]; }
}
export function unlight(w) { if (w.gradeOwn) w.grade = w.gradeOwn; w.scene.traverse((o) => { const m = memo.get(o); if (!m) return; const u = o.material?.uniforms, put = (k, c) => { if (m[k] && m[k].out !== undefined) c.copy(m[k].base); }; if (u?.zen) { put('zen', u.zen.value); put('hor', u.hor.value); } if (o.color) put('c', o.color); if (o.groundColor) put('g', o.groundColor); if (m.intensity) o.intensity = m.intensity.base; memo.delete(o); }); const f = w.scene.fog, m = f && memo.get(f); if (m) { f.color.copy(m.c.base); memo.delete(f); } for (const c of w.cards) { const u = c.mat?.uniforms; if (u?.rimCol) { u.rimCol.value.set(LIT.card.rim); u.rimAmt.value = LIT.card.rimAmt; } } }
