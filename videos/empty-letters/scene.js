// "The Clerk Who Mailed Himself Empty Letters": 20 beats on the voice's words (storyboard.md). ONE world is built once and every beat is a window on it in film time
// (one camera curve, one timeline per person), so nothing can pop at a join.
import { film, fitSun, LIT, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
// Clean light (channel rule E8 as corrected): the kit's cream key and orange edge light come down; nothing is painted blue.
Object.assign(LIT.card, { cream: '#fdfaf2', rim: '#dfe8f6', keyWarm: 0.4 }); Object.assign(LIT.grades.exterior, { contrast: 1.12, ev: 0.0, bloomThr: 0.9, bloomK: 0.35, mul: [0.86, 0.995, 1.185] });
import { END, LEN, lerp, sm, W, WORDS } from './base.js';
import { camAt } from './camera.js';
import { folk } from './folk.js';
import { buildTown } from './sets.js';

let SHARED = null;
const DAY = new THREE.Color('#fff8ee'), DUSK = new THREE.Color('#e6d8e8'), FOGD = new THREE.Color('#cfe2ee'), FOGN = new THREE.Color('#5f6a9e');
/** 0 = day, 1 = evening. The night passes in a second before "Next morning"; dusk comes on "At dusk"; the loop goes back to morning in the last half second. */
const dusk = (T) => Math.max(0.7 * sm(W(148), W(150) - 0.1, T) * (1 - sm(W(150), W(152), T)), sm(W(202) - 0.4, W(203) + 0.4, T) * (1 - sm(END - 0.1, END + 0.45, T)));
function world() {
  if (SHARED) return SHARED; const w = new World(), s = w.scene; w.early = []; w.after = []; const api = (w.api = {});
  const town = buildTown(w); api.town = town; folk(w, api);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ color: '#3a3f7a', side: THREE.BackSide, transparent: true, opacity: 0, fog: false, depthWrite: false })); veil.renderOrder = -1; veil.userData.flies = 'the sky at dusk'; s.add(veil);
  const hemi = s.children.find((o) => o.isHemisphereLight), base = { sun: w.sun.intensity, fill: w.sun.userData.fill?.intensity || 0, hemi: hemi?.intensity || 0 };
  w.run = (T, cam) => { try {
    w.camera = cam; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    town.step(T, cam); const d = dusk(T); veil.material.opacity = 0.62 * d; veil.visible = d > 0.005; w.sun.color.copy(DAY).lerp(DUSK, d); w.sun.intensity = base.sun * lerp(1, 0.6, d); if (hemi) hemi.intensity = base.hemi * lerp(1, 0.8, d); if (w.sun.userData.fill) w.sun.userData.fill.intensity = base.fill * lerp(1, 0.8, d); s.fog.color.copy(FOGD).lerp(FOGN, d); town.lampLight.intensity = 14 * d; town.lampGlow.emissiveIntensity = 0.05 + 1.4 * d;
    for (const f of w.early) f(T, w);
    const f = k[6], ch = Math.cos(k[4]); fitSun(w.sun, [k[0] - Math.sin(k[3]) * f * ch, k[2] - Math.cos(k[3]) * f * ch], Math.min(16, 4.5 + 1.2 * f), 0.8);
    for (const c of w.cards) { if (!c.group.visible) continue; c.update(T); c.face(cam); c.light(w.sun, w.grade); if (d > 0) { const u = c.mat.uniforms, m = [lerp(1, 0.97, d), lerp(1, 0.94, d), lerp(1, 0.94, d)]; for (const q of [u.keyCol.value, u.shadowCol.value]) { q.r *= m[0]; q.g *= m[1]; q.b *= m[2]; } } }
    { const pale = sm(W(188), W(190), T) * (1 - sm(W(199), W(201), T)), u = w.api.C.boss.mat.uniforms; if (pale > 0) for (const q of [u.keyCol.value, u.shadowCol.value]) { q.r *= 1 - 0.2 * pale; q.g *= 1 - 0.07 * pale; q.b *= 1 + 0.06 * pale; } }
    { const purple = sm(W(29), W(31), T) * (1 - sm(W(37), W(39), T)), u = w.api.C.boss.mat.uniforms; if (purple > 0) for (const q of [u.keyCol.value, u.shadowCol.value]) { q.r *= 1 - 0.09 * purple; q.g *= 1 - 0.22 * purple; q.b *= 1 - 0.02 * purple; } }
    for (const g of w.after) g(T, w); return f; } catch (e) { console.error('RUN ' + e.stack); throw e; } };
  const none = () => {}; s.traverse((o) => { o.userData.keep = true; if (o.geometry && !o.userData.live) o.geometry.dispose = none; for (const m of [o.material].flat()) if (m) m.dispose = none; if (o.isInstancedMesh || o.isLight) o.dispose = none; }); s.clear = () => s;
  return (SHARED = w);
}
// Whoever is still riding or walking into the picture, or has just been left behind by a moving lens, is not yet (or no longer) what the shot is about.
const ENTERING = { post: [[20.5, 21.35], [23.1, 23.35], [24.25, 24.75]], florist: [[35.8, 36.85], [38.05, 38.45]], boss: [[42.3, 42.5], [44.3, 44.9], [45.95, 46.2], [58.8, 59.5]], clerk: [[44.5, 44.85]] };
/** One beat: a window on the shared world. stars: who the beat is about (everyone else is background for the framing audit). */
function beat(s, stars, st = () => ({})) {
  const g = world(), w = new World(); w.scene = g.scene; w.cards = g.cards.slice(); w.sun = g.sun; w.grade = g.grade; w.api = g.api; w.len = s.to - s.from;
  w.cameraFn = (t, c) => { const k = camAt(s.from + t); c.position.set(k[0], k[1], k[2]); c.rotation.set(k[4], k[3], 0, 'YXZ'); c.fov = k[5]; c.updateProjectionMatrix(); };
  w.update = (t) => { const T = s.from + t; for (const c of g.cards) c.extra = !stars.includes(c.name) || (ENTERING[c.name] || []).some(([a, b]) => T >= a && T < b); const f = g.run(T, w.camera); w.dof = { focus: f, strength: 0.13 * f }; };
  const { keys = [], focus = [] } = st(g.api, g.api.C), at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.focus = focus.map(([name, obj, words, minArea = 0.02, dt = 0.2]) => ({ name, obj, minArea, times: words.map((i) => Math.min(w.len, at(i) + dt)) })); w.asserts = []; return w;
}
const who = (n) => (a, C, words) => [n, () => C[n].mesh, words];
const F = (n, words, min = 0.03) => (a, C) => ({ keys: words, focus: [[n, () => C[n].mesh, words, min]] });
const BEATS = [
  [0, ['clerk'], F('clerk', [6, 10])], [20, ['boss'], F('boss', [26, 31])], [32, ['boss'], F('boss', [33, 38])], [39, ['clerk'], F('clerk', [42, 45])],
  [46, [], () => ({ keys: [48, 54] })], [60, ['post', 'boss'], F('post', [62, 68])], [74, ['boss'], F('boss', [76, 78])], [81, ['boss'], F('boss', [86, 95])],
  [96, ['boss'], F('boss', [102, 109])], [111, ['florist', 'boss'], F('boss', [120, 124])], [125, ['florist', 'boss'], F('florist', [128, 134])],
  [135, ['boss', 'clerk'], F('boss', [140, 146])], [150, ['boss'], F('boss', [154], 0.01)], [155, ['post'], F('post', [157, 166])], [167, ['post'], F('post', [169, 176])],
  [177, [], () => ({ keys: [191] })], [192, ['post', 'boss'], F('post', [201])], [202, ['sneak'], F('sneak', [214])], [215, ['sneak'], F('sneak', [221, 225])], [226, ['clerk', 'sneak'], F('clerk', [232, 237])],
].map(([word, stars, st], i) => ({ word, size: [0, 8, 9, 11].includes(i) ? 'wide' : undefined, build: (s) => beat(s, stars, st) }));
void who;
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = LEN;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
