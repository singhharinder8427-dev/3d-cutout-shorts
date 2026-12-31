// "The Ship That Wanted to Get Stuck": 18 beats on the voice's words (storyboard.md v4). ONE world is built once and every beat is a window on it in film time
// (one camera curve, one timeline per person), so nothing can pop at a join.
import { blendKeepAlpha, film, fitSun, LIT, onWords, planarMirror, softSprite, wordAt, World } from 'cutout';
import * as THREE from 'three';
// Neutral light (channel rule E8 as corrected): the kit's cream key and orange edge light go to clean white; nothing is painted blue.
Object.assign(LIT.card, { cream: '#fdfaf2', rim: '#dfe8f6', keyWarm: 0.4 }); Object.assign(LIT.grades.exterior, { contrast: 1.12, ev: 0.0, bloomThr: 0.9, bloomK: 0.35 });
import { clamp01, E, END, hash, LEN, lerp, noRay, sm, V, W, WORDS } from './base.js';
import { folk } from './folk.js';
import { ice } from './ice.js';
import { land } from './land.js';
import { camAt, EV, fjordSeen, sharp, ship } from './map.js';
import { roundShip, sharpShip } from './ships.js';
import { night, sea, sky } from './sky.js';
import { water } from './things.js';

const within = (T, [a, b]) => T >= a && T < b, dirV = V(0, 0, 0);
let SHARED = null;
function world() {
  if (SHARED) return SHARED; const w = new World(), s = w.scene; w.early = []; w.after = []; w.T = 0; const api = (w.api = { steps: [], late: w.after, mirror: planarMirror({ y: 0, scale: 0.34, on: () => fjordSeen(w.T) && (w.T < W(72) || w.T > EV.swap) }) });
  sky(w, api); sea(w, api); land(w, api); ice(w, api);
  const A = (api.ship = roundShip()), B = (api.sharp = sharpShip()), N = roundShip({ rigged: false }); A.name = 'round ship'; B.name = 'sharp ship'; N.name = 'the next hull on the slip'; s.add(A, B, N);
  water(w, api); folk(w, api); api.mirror.hide.push(...w.cards.map((c) => c.contact).filter(Boolean));
  const lamps = [[2.5, 7.4, -4.4], [2.6, 5.2, 1.5], [1.5, 4.6, -8.5]].map((p) => { const l = new THREE.PointLight('#ffb066', 0, 26, 1.6); l.position.set(...p); s.add(l); return l; });
  // breath in the cold: a small cloud from every mouth
  const NB = 60, br = noRay(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), transparent: true, opacity: 0.2, depthWrite: false, color: '#ffffff' })), NB)), mx = new THREE.Matrix4(), bs = V(1, 1, 1), bp = V(0, 0, 0), hc = V(0, 0, 0); br.name = 'breath'; br.userData.flies = true; br.frustumCulled = false; s.add(br);
  w.after.push((T, ww) => { const cold = sm(W(134), W(140), T) * (1 - sm(W(214), W(218), T)); br.visible = cold > 0.01; if (!br.visible) return; const L = w.cards.filter((c) => c.group.visible && c.name !== 'rivalBack').slice(0, 12); for (let i = 0; i < NB; i++) { const c = L[i % 12]; let r = 0; if (c) { const n = Math.floor(i / 12), u = ((T + 0.37 * (i % 12)) / 1.5 + n * 0.06) % 1, k = u < 0.7 ? u / 0.7 : 0; c.headCenter(hc); if (k > 0) { r = 0.32 * c.size * (0.35 + k) * Math.sin(Math.PI * k) * cold; bp.copy(hc).add(V((0.2 + 0.26 * k) * c.size, -0.20 * c.size + 0.16 * k + 0.02 * n, 0)); bp.addScaledVector(dirV.copy(ww.camera.position).sub(hc).normalize(), 0.2); } } if (!r) bp.set(0, -40, 0); bs.setScalar(Math.max(r, 1e-4)); mx.compose(bp, ww.camera.quaternion, bs); br.setMatrixAt(i, mx); } br.instanceMatrix.needsUpdate = true; });
  const place = (g, T) => { const q = ship(T); g.position.set(0, q.y, q.z); g.rotation.set(q.pitch, q.yaw, q.roll, 'YXZ'); g.updateMatrixWorld(true); };
  api.steps.push((T, ww) => { const wrap = T > END + 0.62; place(A, T); A.visible = true; A.rig.visible = T > 14.72; A.userData.popOk = 'the masts go in while she is out of the picture'; 
    A.sails(sm(24.2, 26, T) * (1 - sm(W(134), W(141), T)) + (T > EV.drop ? sm(EV.drop + 0.36, EV.drop + 0.86, T) * (1 - sm(EV.furl0, EV.furl1, T)) : 0)); A.flag(T); const wind = 0.9 + 1.6 * sm(24, 30, T) * (1 - sm(W(131), W(134), T)) + 2.4 * night(T); A.wheel.rotation.z = -(T * 1.1) - 1.2 * Math.max(0, Math.min(T, W(131)) - 24) - 3.2 * Math.max(0, Math.min(T, 66) - 58.5); void wind; void wrap; const k = sm(EV.lamps, EV.lamps + 0.95, T) * (1 - sm(W(213) + 0.1, W(215) + 0.2, T)); A.lamps(k, T > W(186) && T < EV.flip, ww.camera); lamps.forEach((l, i) => (l.intensity = 34 * sm(0.15 + 0.25 * i, 0.5 + 0.25 * i, k)));
    N.visible = T > EV.swap; if (N.visible) place(N, 0.0); for (const q of N.plates) q.visible = false; for (const q of A.plates) q.visible = T > 59.5;      // her name is told in the polar night, so it is not on her bow before
    const c = sharp(T); B.visible = c.seen; B.position.set(c.x, c.y - 15 * c.sink ** 1.3, c.z); B.rotation.z = c.roll; B.fold(c.fold, T); B.sails(1 - 0.0 * c.fold); });
  w.run = (T, cam) => {
    w.camera = cam; w.T = T; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    for (const f of api.steps) f(T, w); for (const f of w.early) f(T, w);
    const f = k[6], ch = Math.cos(k[4]), fx = k[0] - Math.sin(k[3]) * f * ch, fz = k[2] - Math.cos(k[3]) * f * ch, fy = Math.max(0, k[1] + Math.sin(k[4]) * f); fitSun(w.sun, [fx, fz], Math.min(30, 4.5 + 1.25 * f), Math.min(6, fy));
    const nn = night(T), glow = lamps[0].intensity / 34; for (const c of w.cards) { if (!c.group.visible) continue; c.update(T); c.face(cam); c.light(w.sun, w.grade); if (nn > 0) { const u = c.mat.uniforms, m = [lerp(1, lerp(0.70, 0.98, glow), nn), lerp(1, lerp(0.78, 0.86, glow), nn), lerp(1, lerp(1.0, 0.80, glow), nn)]; for (const q of [u.keyCol.value, u.shadowCol.value]) { q.r *= m[0]; q.g *= m[1]; q.b *= m[2]; } } } for (const g of w.after) g(T, w); return f; };
  const none = () => {}; s.traverse((o) => { o.userData.keep = true; if (o.geometry && !o.userData.live) o.geometry.dispose = none; for (const m of [o.material].flat()) if (m) m.dispose = none; if (o.isInstancedMesh || o.isLight) o.dispose = none; }); s.clear = () => s;
  return (SHARED = w);
}
/** One beat: a window on the shared world. stars: whom the beat is about, and when (everyone else is background for the framing audit). */
function beat(s, stars = {}, st = () => ({})) {
  const g = world(), w = new World(); w.scene = g.scene; w.cards = g.cards.slice(); w.sun = g.sun; w.grade = g.grade; w.C = g.C; w.api = g.api; w.mirror = g.api.mirror; w.len = s.to - s.from;
  w.cameraFn = (t, c) => { const k = camAt(s.from + t); c.position.set(k[0], k[1], k[2]); c.rotation.set(k[4], k[3], 0, 'YXZ'); c.fov = k[5]; c.updateProjectionMatrix(); };      // the lens alone, for the camera check
  w.update = (t) => { const T = s.from + t; w.T = T; for (const c of g.cards) { const q = stars[c.name]; c.extra = !(q && q.some((r) => within(T, r))); } const f = g.run(T, w.camera); w.dof = { focus: f, strength: (T > 25.6 && T < 29.8 ? lerp(0.15, 0.07, sm(25.6, 26.2, T) * (1 - sm(29.3, 29.8, T))) : 0.15) * f }; };
  const { keys = [], focus = [], asserts = [] } = st(g.api, g.C), at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.focus = focus.map(([name, obj, words, minArea = 0.02, dt = 0.2]) => ({ name, obj: typeof obj === 'function' ? obj : () => obj, minArea, times: words.map((i) => Math.min(w.len, at(i) + dt)) })); w.asserts = asserts.map(([name, fn]) => ({ name, fn: (t) => fn(s.from + t) })); return w;
}
const BEATS = [
  [0, { wright: [[0, 0.55]], explorer: [[W(8), W(16)]] }, (a, C) => ({ keys: [4, 8, 13, 20], focus: [['hull', a.ship.hull, [1, 6], 0.15], ['explorer', C.explorer.mesh, [8, 10], 0.04]] }), true],
  [23, { rival: [[W(29), EV.wave - 0.1]], rivalSocks: [[W(33), W(35) + 0.2]] }, (a, C) => ({ keys: [24, 29, 35], focus: [['hull', a.ship.hull, [24], 0.1], ['rival', C.rivalSocks.mesh, [34], 0.05]] }), true],
  [36, { rivalSocks: [[W(36), E(45)]] }, (a, C) => ({ keys: [37, 42, 45], focus: [['bowl', a.ship.hull, [42], 0.15], ['rival', C.rivalSocks.mesh, [37, 39], 0.06]] }), true],
  [46, { explorer: [[W(47) + 0.1, W(49)]] }, (a) => ({ keys: [47, 50, 53], focus: [['year 5', a.stacks[4], [51], 0.01]] }), true],
  [54, {}, (a) => ({ keys: [56, 58, 64, 67], focus: [['chart', a.chart, [57, 60, 69], 0.3]] }), true],
  [72, { explorer: [[W(74), E(84)]] }, (a, C) => ({ keys: [74, 79, 83], focus: [['explorer', C.explorer.mesh, [76, 81], 0.05]] })],
  [85, { sailor: [[W(87), W(88)]], cook: [[W(95) + 0.25, E(95)]], boy: [[W(95) + 0.25, E(95)]] }, (a) => ({ keys: [87, 92, 95], focus: [['page', a.magazine, [92, 93], 0.1]] })],
  [96, { rival: [[W(107), EV.catch], [W(112) + 0.1, E(114)]] }, (a, C) => ({ keys: [99, 107, 112], focus: [['sharp ship', a.sharp, [101], 0.05], ['round ship', a.ship.hull, [101], 0.03], ['rival', C.rival.mesh, [113], 0.05]] }), true],
  [115, { doctor: [[W(119), W(123)]] }, (a, C) => ({ keys: [116, 120, 125], focus: [['doctor', C.doctor.mesh, [120, 122], 0.02], ['cook', C.cook.mesh, [126], 0.02]] }), true],
  [128, {}, (a) => ({ keys: [130, 131], focus: [['round ship', a.ship.hull, [131], 0.1]] }), true],
  [133, {}, (a) => ({ keys: [136, 143], focus: [['sharp ship', a.sharp.half[0], [136, 139], 0.08]] }), true],
  [145, { explorer: [[W(154), E(156)]] }, (a, C) => ({ keys: [148, 150, 153], focus: [['explorer', C.explorer.mesh, [155], 0.03]] }), true],
  [157, { explorer: [[W(158), W(162)]] }, (a) => ({ keys: [159, 163, 166], focus: [['hull', a.ship.hull, [168], 0.2]] }), true],
  [170, { cook: [[W(172), W(181)]] }, (a, C) => ({ keys: [172, 176, 182], focus: [['cook', C.cook.mesh, [174, 178], 0.05]] })],
  [183, { rival: [[EV.mouth, EV.up0]] }, (a, C) => ({ keys: [186, 190], focus: [['rival', C.rival.mesh, [185], 0.03, 0.05]] }), true],
  [194, { boy: [[W(196) + 0.1, W(197) + 0.8]], explorer: [[W(202) + 0.1, E(204)]] }, (a) => ({ keys: [196, 199, 202, 207, 212], focus: [['board', a.board, [197], 0.03, 0.4], ['name', () => a.ship.nameplate, [199], 0.01], ['mill', a.ship.wheel, [208], 0.02]] }), true],
  [214, {}, (a) => ({ keys: [215, 219, 224, 227], focus: [['board', a.board, [215], 0.03, 0.4], ['ship', a.ship.hull, [220, 228], 0.1]] }), true],
  [229, { rivalRound: [[W(232), END + 0.3]] }, (a, C) => ({ keys: [232, 236, 242], focus: [['rival', C.rivalRound.mesh, [234, 238, 243], 0.02], ['ship', a.ship.hull, [238], 0.15]] }), true],
].map(([word, stars, st, wide]) => ({ word, size: wide ? 'wide' : undefined, build: (s) => beat(s, stars, st) }));
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = LEN; void clamp01; void hash;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
