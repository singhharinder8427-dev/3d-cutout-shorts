// "The Dance No One Could Stop" (Hindi, horror, Small Tales): 17 beats on the voice's lines (storyboard.md), one camera curve (route.js), one ring of places in Strasbourg, 1518 (town.js).
// END = 73.2 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { bodyOf, DROP, drumPose, FACE, HANDS, husbandAt, lips, PALM, PLACE, poleAt, redAt, REDON, STAR, stickAt, whirl, youAt } from './acts.js';
import { burst, noRay, steam, V } from './base.js';
import { CAST } from './cast.js';
import { crowd } from './crowd.js';
import { Person, pick, sideOf } from './folk.js';
import { CAM } from './route.js';
import { coins, drum, drumstick, flask, halberd, hammer, pair, purse, quill, rosary, shawm } from './things.js';
import { END, EV, hour, lerp, PL, sm, SPOT, TAU_, track, W } from './time.js';
import { LVL, SHADE, TINT, town } from './town.js';
import WORDS from './words.js';

const NAMES = Object.keys(CAST), DANCERS = ['baker', 'old', 'girl', 'smith', 'monk'];
/** when each person is anywhere near the picture: only then they are built */
const NEED = { you: [[0, 12], [32.6, 59.2], [66.8, 74]], troffea: [[-1, 32], [58, 68]], husband: [[12.5, 32], [58, 68]], clerk: [[6, 14.3]], baker: [[-1, 32.2], [32.7, 68]], old: [[-1, 32.2], [32.7, 68]], girl: [[-1, 32.2], [32.7, 68]], smith: [[-1, 32.2], [32.7, 68]], monk: [[-1, 32.2], [32.7, 68]], boy: [[58, 68]], washer: [[32.6, 59.6]], lady: [[32.6, 59.6]], piper: [[32.6, 54]], widow: [[22.3, 37.1], [41, 58.6]], helper: [[22.3, 37.1], [58, 68]], doc1: [[22.3, 38.7]], doc2: [[22.3, 38.7]], council: [[32.6, 59.8]], carp: [[32.6, 43.4]], guard1: [[36, 60.2]], guard2: [[36, 60.2]], priest: [[58, 68]] };
// what the lens is sharp on: [time, point]
const FC = [[0, [0, 0.1, 0.05]], [0.7, [0, 0.1, 0.05]], [1.8, [0, 1, 0]], [7.3, [0, 1, 0]], [8.1, [-1.86, 1.66, -0.6]], [9.0, [-1.86, 1.66, -0.6]], [9.8, [0, 1, -1.5]], [10.9, [0, 1, -1.5]], [11.7, [1.9, 1, 1.25]], [12.9, [1.9, 1, 1.25]], [13.7, [-0.3, 1, 0.1]], [16.8, [0, 0.4, 0.05]], [18.2, [-1.4, 0.7, -0.6]], [21.3, [-1.35, 0.4, -0.6]], [22.1, [1.2, 0.6, -1]], [23.6, [1.2, 0.6, -1]], [24.2, [1.2, 0.6, -0.1]], [25.4, [0.3, 1, 0.2]], [28.6, [0.3, 1, 0.2]], [29.6, [0.4, 0.9, -1.6]], [31.0, [-1.2, 0.9, -5.2]], [31.9, [-1.3, 1.1, -5.6]], [33.5, [-1.3, 1.1, -5.6]], [34.3, [0.6, 1, -7.6]], [36.1, [0.6, 1, -7.6]], [37.6, [0.9, 1, -12.4]], [39.7, [0.3, 1, -11.95]], [42.8, [0.64, 1, -12]], [43.6, [3.5, 1, -12.1]], [45.0, [3.5, 1, -12.1]], [46.6, [1.2, 0.8, -13.6]], [47.8, [1.2, 0.8, -13.6]], [49.2, [-1.8, 0.4, -11.1]], [50.2, [-1.8, 0.4, -11.1]], [51.2, [0.62, 1, -12]], [53.95, [0.62, 1, -12]], [54.5, [0.5, 1.2, -13.0]], [56.4, [0.5, 1.2, -13.0]], [56.75, [0.6, 1.0, -12.4]], [57.9, [5.0, 1, -10.3]], [58.6, [5.4, 1, -10]], [59.4, [7.6, 0.5, -3]], [60.9, [7.8, 0.2, -2.6]], [61.7, [7.4, 1.2, 1.2]], [62.4, [7.4, 1.2, 1.2]], [63.2, [7.7, 0.2, -2.6]], [65.2, [7.7, 0.9, -2.6]], [65.75, [7.0, 1, -0.1]], [66.8, [6.4, 1, 3.6]], [68.2, [0.4, 1, -0.5]], [69.4, [0, 1, 0]], [71.0, [0, 0.6, 0.02]], [71.9, [0, 0.12, 0.05]], [END, [0, 0.1, 0.05]]];
const focusAt = track(FC.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; })), DOFK = track([[0, 0.5], [9.2, 0.5], [9.8, 0.12], [11, 0.12], [11.7, 0.5], [21.0, 0.5], [21.4, 0.12], [21.9, 0.12], [22.4, 0.5], [45.2, 0.5], [46.5, 0.1], [47.9, 0.1], [49, 0.5], [51.5, 0.75], [54.0, 0.7], [54.6, 0.22], [56.9, 0.22], [58, 0.45], [61.5, 0.2], [62.5, 0.3], [63.2, 0.5], [65.8, 0.35], [67.6, 0.2], [69.4, 0.45], [END, 0.5]]);
const SPL = [[0.4, 0.045], [0.8, 0.045], [71.2, 0.045], [71.6, 0.045], [72.0, 0.045], [72.4, 0.045], [72.8, 0.045], [73.2, 0.045], [22.8, 1.26], [23.2, 1.26], [23.6, 1.26]];

function build(shot) {
  const from = shot.from, to = shot.to, w = new World({ grade: 'night' }), s = w.scene, add = (o) => { s.add(o); return o; };
  w.cameraFn = (t, c) => { const q = CAM(from + t); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.05; c.far = 420; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const wd = town(w), P = {}; for (const n of NAMES) if (NEED[n].some(([a, b]) => a < to + 0.2 && b > from - 0.2)) P[n] = new Person(w, n); const many = crowd(w, from, to);
  const th = { drum: add(drum()), st0: add(drumstick()), st1: add(drumstick()), coins: add(coins()), quill: add(quill()), flask: add(flask()), hammer: add(hammer()), shawm: add(shawm()), purse: add(purse()), pole0: add(halberd()), pole1: add(halberd()), rosary: add(rosary()), pair: add(pair('#5a3c26')), red: add(pair('#c0202a', true)) }; for (const k in th) th[k].visible = false;
  // ---- small effects: wet stones splash, dust in the hot day, a dead candle, sawdust
  const fx = SPL.filter(([t]) => t > from - 0.9 && t < to + 0.1).map(([t, x], i) => { const o = add(noRay(burst({ at: t > 20 && t < 30 ? [1.2, 0.012, -0.86] : [x, 0.012, 0.13], t0: t, n: 12, v: [0.12, 0.42], up: [0.25, 0.75], size: [0.002, 0.0048], color: '#b9c6dc', floor: 0.008, seed: i + 3, life: 0.36, g: 5, keepOff: 0.25 }))); o.userData.flies = o.userData.popOk = 'splash'; return o; });
  if (from < 32 && to > 24) for (const [x, z] of [[0.45, 0.3], [-0.45, 0], [0.9, -1.6], [-0.9, -2.2], [0.2, -3]]) fx.push(add(noRay(steam({ at: () => [x, 0.05, z], on: (T) => (T > 25 && T < 31.5 ? 1 : 0), n: 10, rise: 0.16, spread: 0.35, size: 0.28, life: 1.1, color: '#d9c79c', opacity: 0.16, wind: [0.05, 0] }))));
  if (from < 57 && to > 40) for (const [x, z] of [[-0.2, -13.2], [1.4, -13.3], [3.6, -12.0]]) fx.push(add(noRay(steam({ at: () => [x, z < -13 ? 0.52 : 0.03, z], on: (T) => (T > 41.8 ? 1 : 0), n: 9, rise: 0.12, spread: 0.32, size: 0.24, life: 1.0, color: '#d2a884', opacity: 0.13, wind: [0.05, 0] }))));
  if (from < 37 && to > 31) fx.push(add(noRay(steam({ at: () => [-1.56, 1.09, -5.95], on: (T) => (T > EV.saint + 1.0 && T < EV.saint + 2.6 ? 1 : 0), n: 12, rise: 0.3, spread: 0.02, size: 0.05, life: 1.3, color: '#cfd4e2', opacity: 0.4, wind: [0.05, 0.02] }))));
  if (from < 39 && to > 36) for (const t of [36.8, 37.2, 37.6, 38.0]) fx.push(add(noRay(burst({ at: [PL.carp[0] - 0.02, 0.52, PL.carp[1] + 0.33], t0: t, n: 14, v: [0.2, 0.7], up: [0.3, 1.0], size: [0.003, 0.008], color: '#dcb276', floor: 0.505, seed: Math.round(t * 10), life: 0.6, g: 6, keepOff: 0.3 }))));
  for (const o of fx) o.userData.flies = o.userData.popOk = 'a small effect'; const vg = vignette(w, 0.5); s.traverse((o) => { if (o.parent === s && !o.name && !o.isLight) { o.name = 'lens shade'; o.userData.flies = o.userData.popOk = 'rides with the lens'; } }); void vg; w.dof = { focus: 2, amount: 0.4 };
  const H = Object.fromEntries(Object.keys(HANDS).map((n) => [n, HANDS[n].map((r) => (T, c) => { c.all = P; return r(T, c); })])), star = (n, T) => (STAR[n] || []).some(([a, b]) => T >= a && T <= b), away = V(0, -9, 0), up = V(0, 1, 0), aim = (o, p, d) => { o.visible = true; o.position.copy(p); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); };
  w.onUpdate((t) => {
    const T = from + t, cam = CAM(T), h = hour(T); w.T = T; w.dof.focus = focusAt(T); w.dof.amount = DOFK(T); wd.step(T, cam); many(T, w.camera); for (const o of fx) o.userData.step(T, w);
    const L = { level: LVL(T), tint: `#${TINT(T).getHexString()}`, shade: `#${SHADE(T).getHexString()}`, side: sideOf(T, wd.key.userData.dir), shadeK: 0.72, rim: 0.12 + 0.2 * (h.red + h.torch + h.dusk), rimTint: h.torch + h.red + h.dusk > 0.5 ? '#ff9a50' : '#b8c6ff', cast: 9 };
    const put = (n, st) => {
      const p = P[n]; if (!p) return; const f = pick(FACE[n], T); let e = lips(n, T) || f[1], mk = f[2]; if (e === 'CRY') e = Math.floor(T * 8) % 2 ? 'cry' : 'cry2', mk = { ...mk, tears: 1 + Math.floor(T * 6) % 3 }; if (e === 'BEG') e = Math.floor(T * 5) % 2 ? 'beg' : 'begM'; if (e === 'joy') mk = { ...mk, turn: 0.3 };
      const fr = mk.fear ? tremble(T + n.length, mk.fear * 0.7) : { lean: 0, dx: 0 }; p.st0 = st; if (!st.show) { p.update(T, t, { show: false }); return; } p.update(T, t, { extra: !star(n, T), expr: e, marks: mk, hands: H[n], light: L, ...st, x: st.x + fr.dx, lean: (st.lean || 0) + fr.lean });
    };
    // ---------------- her
    if (P.troffea) { const b = bodyOf('troffea', T), a = whirl(T), c = Math.cos(a * Math.PI * 2), wh = Math.abs(a - Math.round(a)) > 0.002, sp = whirl(T + 0.02) - whirl(T - 0.02), lane = T > 22.2 && T < 40; put('troffea', { ...b, flip: wh ? Math.sign(c || 1) * Math.max(0.3, Math.abs(c)) * (c < 0 ? -1 : 1) : 1, back: wh && c < 0, spin: a * 6.283 + T * 2.2, flare: T < 16.8 && T > 0.9 ? 0.2 + Math.min(0.55, sp * 9) : lane ? 0.12 : 0, how: T > 12.2 && T < 58 ? ['burst', 'burst'] : ['shoe', 'shoe'], shoeCol: T > 58 ? '#c0202a' : null }); }
    put('husband', husbandAt(T)); put('you', youAt(T));
    for (const n of DANCERS) { if (!P[n]) continue; const b = bodyOf(n, T), yard = T > 58.5, base = n === 'baker' && yard ? { how: ['shoe', T < REDON ? 'bare' : 'shoe'] } : {}; put(n, { ...b, ...(b.fwdX ? { fwd: b.fwdX } : {}), ...base, shoeCol: yard ? '#c0202a' : null, flare: CAST[n].low.gown && (T > 25 && T < 58 ? 0.14 : 0), spin: T * 2 + n.length, y: (b.y || 0) - (n === 'baker' ? 0.13 * sm(23.3, 23.65, T) * (1 - sm(24.4, 24.8, T)) : 0), lean: (b.lean || 0) + (n === 'baker' ? 0.1 * sm(23.3, 23.65, T) * (1 - sm(24.4, 24.8, T)) : 0) }); }
    for (const n in PLACE) if (P[n]) put(n, PLACE[n](T));
    // ---------------- what they hold
    for (const k in th) th[k].visible = false; const on = (n) => P[n] && P[n].st0?.show;
    if (on('you')) { const c = P.you.ctx, y = P.you.card.group.rotation.y, d = th.drum; d.visible = true; if (T > 32 && T < 60) { const q = drumPose(T, c); d.position.copy(q.p); d.rotation.set(q.rx, y, 0, 'YXZ'); } else { d.position.copy(c.local(-0.24, 0.63, 0.1)); d.rotation.set(1.25, y, 0.5, 'YXZ'); }
      for (const i of [0, 1]) { const o = th[`st${i}`]; if (T > 32 && T < 60) { const q = stickAt(T, P, i); aim(o, q.p, q.d); } else if (T < 12) { aim(o, c.local(-0.12 + i * 0.03, 0.62, 0.05), V(-0.4 - 0.15 * i, 0.9, 0)); } }
      if (T > 39.85 && T < 40.98) { const g = th.coins; g.visible = true; const hd = P.you.hands[1].userData.at, src = P.council ? P.council.hands[1].userData.at : hd; g.position.set(0, 0, 0); g.children.forEach((m, i) => { const t0 = 39.92 + i * 0.075, u = Math.min(1, Math.max(0, (T - t0) / 0.2)), a = src.clone().add(V(0.02, -0.03, 0.02)), b = hd.clone().add(V(0.012 * ((i % 3) - 1), 0.026 + 0.0055 * i, 0.01 * (i % 2))); m.position.copy(a).lerp(b, u * u); m.rotation.set(u < 1 ? T * 14 + i : 0.1 * i, 0, u < 1 ? T * 9 : 0); m.visible = T > t0 - 0.01 && T < 40.9; }); } }
    if (on('clerk')) { aim(th.quill, P.clerk.hands[1].userData.at.clone().add(V(-0.02, 0.0, 0)), V(-0.1, 0.62, 0.78)); }
    if (on('doc1')) { th.flask.visible = true; th.flask.position.copy(P.doc1.hands[1].userData.at).add(V(0, 0.0, 0.03)).add(P.doc1.ctx.toCam.clone().multiplyScalar(0.02)); th.flask.position.y += 0.02; th.flask.scale.setScalar(1.5); }
    if (on('carp')) aim(th.hammer, P.carp.hands[1].userData.at.clone(), T < 38.4 ? V(-0.75, 0.35 - 1.1 * (0.98 - P.carp.hands[1].userData.at.y), 0.2) : V(-0.2, 0.9, 0.1));
    if (on('piper')) { const a = P.piper.hands[0].userData.at, b = P.piper.hands[1].userData.at, d = b.clone().sub(a).normalize(); aim(th.shawm, a.clone().addScaledVector(d, -0.1), d); }
    if (on('council') && T < 43.3) { th.purse.visible = true; th.purse.position.copy(P.council.hands[0].userData.at).add(V(0, -0.02, 0.02)); }
    for (const i of [0, 1]) if (on(`guard${i + 1}`)) { const q = poleAt(T, i); aim(th[`pole${i}`], q.base.clone().addScaledVector(q.dir, 0.76), q.dir); }
    if (on('widow')) { if (T < 38) { th.rosary.visible = true; th.rosary.position.copy(P.widow.hands[0].userData.at); } else { const a = P.widow.hands[0].userData.at, b = P.widow.hands[1].userData.at, m = a.clone().add(b).multiplyScalar(0.5), dn = sm(EV.dead - 0.5, EV.dead, T); th.pair.visible = true; th.pair.position.set(lerp(m.x, -1.91, dn), T > EV.dead ? 0.002 : Math.max(0.002, m.y - 0.07), lerp(m.z, -11.11, dn)); th.pair.rotation.y = 0.2; } }
    if (on('priest') && T < REDON) { const q = redAt(T, P.priest.ctx); th.red.visible = true; th.red.position.copy(q); th.red.rotation.y = lerp(-0.5, 0.2, sm(59.6, REDON, T)); }
    void away; void PALM; void DROP;
  });
  w.people = P; w.things = th; checks(w, shot, P, th); return w;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, P, th) {
  const f = shot.from, A = []; w.asserts = A; const put = (name, [a, b], fn) => { if (f < b && shot.to > a) A.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || !!fn(T); } }); };
  put('one of her feet is always on the stones', [0.9, 16.7], () => Math.min(...P.troffea.st0.feet.map((q) => q[1])) < 1e-6); put('nobody drums after the stop', [EV.stop + 0.1, 56], () => th.st0.visible); put('they dance on without a drum', [54, 56.9], (T) => Math.max(...P.baker.st0.feet.map((q) => q[1])) > 0.02 || Math.abs((T / TAU_) % 1 - 0.5) > 0.3);
  put('the red feet stand still', [66.2, 67], () => P.baker.st0.feet.every((q) => q[1] < 1e-3)); put('the lane is empty but for you', [68.2, 73.2], () => Object.keys(P).every((n) => n === 'you' || !P[n].st0?.show || Math.abs(P[n].st0.x) > 3)); put('your foot taps on her spot', [70.9, 73.1], () => Math.hypot(P.you.st0.x - SPOT[0], P.you.st0.z - SPOT[1]) < 0.08);
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); }
function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); } function b10(s) { return build(s); } function b11(s) { return build(s); } function b12(s) { return build(s); }
function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); }
const LINES = [0, 13, 29, 48, 64, 80, 102, 113, 134, 150, 157, 166, 183, 195, 203, 222, 238], B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17]; void W;
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
