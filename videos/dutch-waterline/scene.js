// "Why the Dutch Flooded Their Own Country": 13 beats on the voice's story words (storyboard.md v1), one camera over one polder.
// Every beat builds the same polder (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = the next beat's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
// World: the dike runs along x = 0 (Holland west), the flood east of it (x 1..58), the French army beyond (x > 58).
import { Card, film, GRIPS, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import {
  cannon, drum, flagStaff, horse, lightShot, M, MAP, merchantShip, musket, polder, putAnimal, riverBoat, SD, smooth as sm, spade, toyBoat, V,
} from './props.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  keeper: { id: 'dw-keeper', body: '#e9e1cc', pattern: ['suspenders', 'collar'], accent: '#6a4a2a', hat: 'cap', hatColor: '#3a3a40', hair: 'part', hairColor: '#6a4a2a', skin: '#d9a37a', beard: 'goatee' },
  general: { id: 'dw-general', body: '#2a4a9a', pattern: ['sash', 'epaulettes', 'medals'], accent: '#c8302a', hat: 'pirate', skull: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', mustache: 'handlebar', hairColor: '#3a2a1a', skin: '#f0c8a8' },
  soldier: { id: 'dw-soldier', body: '#2a4a9a', pattern: ['belt', 'collar'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', hairColor: '#4a3020', skin: '#e2b894' },
  soldier2: { id: 'dw-soldier2', body: '#2a4a9a', pattern: ['belt', 'collar', 'buttons'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', mustache: 'chevron', hairColor: '#2a1a10', skin: '#d6a47c' },
  soldier3: { id: 'dw-soldier3', body: '#2a4a9a', pattern: ['belt', 'collar'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', hairColor: '#8a6a3a', skin: '#efc9a6', beard: 'goatee' },
};
const SOLDIERS = [CAST.soldier, CAST.soldier2, CAST.soldier3];
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 };

// ---------------------------------------------------------------- helpers
const add3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const K = (pos, look, fov = 58) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top (0.35 = above the caption band), from `pos` at `fov`. */
const KH = (pos, head, frac, fov = 56) => { const d = Math.hypot(head[0] - pos[0], head[2] - pos[2]), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0], head[1] - (0.5 - frac) * vis, head[2]], fov); };
function cam(w, keys, { wobble = 0.1, seed = 1, stretch = true } = {}) {
  const d = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]), n = keys.length, VMAX = 26;
  if (stretch && n > 2) keys[1][0] = Math.max(keys[1][0], keys[0][0] + d(keys[0][1], keys[1][1]) / VMAX);
  if (stretch && n > 3) { const need = d(keys[n - 2][1], keys[n - 1][1]) / VMAX, t = keys[n - 1][0] - need; if (keys[n - 2][0] > t) keys[n - 2][0] = Math.max(t, keys[n - 3][0] + 0.05); }
  w.cameraFn = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble, seed }); }
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted (no rock, no bob), optional lip sync on chapter words. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind;
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; } c.set(k[1], expr, k[3] || TC); });
  return c;
}
/** Lip sync from the word timings: open on each syllable, closed between, the shout/laugh shape on stressed words. */
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'smug', stress = {} }) {
  for (let i = i0; i <= i1; i++) {
    const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end);
    if (tc < w.start || tc >= end) continue;
    const syl = Math.max(1, (w.w.toLowerCase().match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start);
    return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed;
  }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
function animate(world) { const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); }); world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); }); }
/** Put an animal at [x, z] heading `yaw` (0 = nose toward +x, π = toward −x) at scale s. */
function put(w, a, [x, z], yaw, s = 0.86) { putAnimal(a, x, z, yaw); a.scale.setScalar(s); w.scene.add(a); return a; }
const blinkAt = (t, seed = 0) => ((t + seed * 1.37) % 3.1 > 2.95 ? 1 : 0);
/** Step a card along a straight path with a real step cycle: alternate the stride drawings, move only during each step, plant between. */
function march(w, c, [x0, z0], [x1, z1], t0, t1, { stepT = 0.34, y = 0, expr = 'neutral', marks = TC, idle = 'stand', hold: freezeAt = Infinity } = {}) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.round(d / 0.62)), T = Math.min(stepT, (t1 - t0) / steps);
  w.onUpdate((t) => {
    const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, moving = t > t0 && k < steps && t < freezeAt;
    const n = t <= t0 ? 0 : moving ? k + sm(0.15, 0.85, f) : (t >= freezeAt ? Math.min(steps, k + sm(0.15, 0.85, f) * 0) : steps), u = clamp01(n / steps);
    c.group.position.set(lerp(x0, x1, u), y, lerp(z0, z1, u)); c.pivot.scale.x = moving && k % 2 ? -1 : 1; c.set(moving ? 'walk' : idle, expr, marks);
  });
}

// ---------------------------------------------------------------- shared world state, a pure function of chapter time
const TB = WORDS[4].start;          // "drowned": the spade breaks the dike
const TOPEN = WORDS[25].start;      // "opens" (first sluice)
const TOPEN2 = WORDS[59].start;     // "opens" (another sluice)
function polderAt(w, s, { seed = 1, clear = [] } = {}) {
  const api = polder(w, { seed, clear }), tc = (t) => s.from + t;
  const bz = MAP.breach[1];
  // the plug crumbles on "drowned"; the breach jet and the flood follow
  w.onUpdate((t) => {
    const T = tc(t), br = sm(TB - 0.05, TB + 0.45, T);
    api.debris(T, [0.42, 1.22, TB + 0.05]); const shake = [0.42, 1.22].reduce((m, t0) => Math.max(m, Math.exp(-(T - t0) * 9) * (T > t0 ? 1 : 0)), 0) * 0.08;
    api.plug.position.x = shake * Math.sin(T * 60); api.plug.rotation.z = 0.15 * br + shake * 0.5 * Math.sin(T * 47);
    api.plug.visible = br < 0.999; api.plug.scale.set(1, 1 - br, 1 - 0.3 * br); api.plug.position.y = -0.4 * br;
    api.jetBreach.set(Math.max(0.12 * sm(1.1, 1.3, T), sm(TB, TB + 0.4, T)));
    api.level(sm(TB, TB + 3.0, T) * 1.0, 0.5 * sm(TB, 11.5, T));
    api.gate.userData.open(sm(TOPEN, TOPEN + 1.4, T)); api.jetGate.set(sm(TOPEN, TOPEN + 1.0, T));
    api.gate2.userData.open(sm(TOPEN2, TOPEN2 + 1.2, T)); api.jetGate2.set(sm(TOPEN2, TOPEN2 + 0.9, T));
  });
  // floating things the flood picks up: a bucket and a stool
  const floaters = [[8.5, -6.0, 'bucket'], [11.5, -0.4, 'stool'], [7.0, 3.0, 'bucket']].map(([x, z, k]) => {
    const m = k === 'bucket' ? M(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10), SD('#8a6a3a')) : M(new THREE.BoxGeometry(0.4, 0.4, 0.4), SD('#7a5a32'));
    m.position.set(x, 0.5, z); w.scene.add(m); return { m, x, z };
  });
  w.onUpdate((t) => { const T = tc(t), k = sm(TB, TB + 3.0, T) * 60; floaters.forEach((f, i) => { f.m.visible = Math.hypot(f.x - 1.2, f.z - bz) < k; f.m.position.y = 0.02 + 0.5 * sm(TB, 11.5, T) + 0.04 * Math.sin(T * 2 + i); f.m.rotation.z = 0.2 * Math.sin(T * 1.3 + i); }); });
  return api;
}
/** The dike keeper; `keys` are [t, pose, expr, marks]; he holds the spade (two hands low, or both palms up for the raised swing). */
function keeper(w, pos, keys) {
  const k = person(w, CAST.keeper, pos, { keys }), sp = spade(); let held = null;
  w.onUpdate((t) => { let cur = keys[0]; for (const q of keys) if (q[0] <= t) cur = q; const want = cur[1]; if (want !== held) { if (k.held) k.release(); if (want === 'push') k.hold(sp, { hand: 'push' }); else if (want === 'heave' || want === 'raise') k.hold(sp, { hand: (GRIPS[want] && GRIPS[want].R) || 'push', side: 'R', rot: [0, 0, 0] }); held = want; } });
  return { k, sp };
}

/** QA metadata a shot declares for tools/qa.mjs: key words (the camera must react), focus objects (must be in frame), story assertions. */
function story(w, s, { keys = [], focus = [], asserts = [] } = {}) {
  const at = (i) => wordAt(WORDS, s, i);
  w.keyTimes = keys.map(at); w.asserts = asserts;
  w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => at(i) + (f.dt ?? 0.3)) }));
}
const levelOk = (api) => ({ name: 'flood is 50 cm at the gauge', fn: (t, ww) => Math.abs(api.flood.position.y - 0.02 - 0.5) < 0.02 && api.flood.scale.x > 0.99 });
// ================================================================ the camera route (world poses); EXIT[n] = beat n+1's first key
const EXIT = [
  K([15.36, 1.5, -3], [25.44, 1.1, 0], 62),            // 1 → 2: over the water toward the French
  K([19.56, 1.5, 6], [27.96, 1.4, 2], 62),             // 2 → 3: east along the water to the general
  KH([29.47, 1.8, 2.4], [30.69, 2.05, 0.45], 0.36, 48),     // 3 → 4: pushed in on his face
  K([15.36, 1.4, 5], [4, 1.5, -2], 64),             // 4 → 5: along his pointing finger back to the keeper
  K([10, 8, 14], [31.32, 2, -26], 68),              // 5 → 6: lifted over the flood
  K([28.8, 2.2, 5], [30.69, 1.3, 0.5], 58),         // 6 → 7: dropped to the general at the water's edge
  K([21.24, 6, 8], [31.32, 1.5, 0], 66),               // 7 → 8: risen to a wide look at the army
  K([26.28, 1.1, 5.5], [28.8, 0.9, 0], 56),           // 8 → 9: beside the front rank
  K([12.84, 2.2, 12], [3, 1.8, 8.8], 62),           // 9 → 10: swept back west to the sluice
  K([19.56, 9, 14], [30.48, 0, -6], 72),               // 10 → 11: craned up over the line
  K([27.54, 1.2, 3], [29.64, 0.9, 1], 54),             // 11 → 12: dropped onto one soldier
  K([26.28, 2.0, 8], [30.06, 1.2, 0], 60),             // 12 → 13: pulled back over the stuck general
];
const GEN = [30.69, 0.5], SHORE = 31.15;

// 1 · "In 1672, the Dutch drowned their own farms on purpose, and it saved the country."
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s), tB = at(4);
  const kp = MAP.keeper;
  keeper(w, [0.2, MAP.crest, kp[1]], [[0, 'raise', 'smug', TR], [0.42, 'push', 'smug', TR], [0.85, 'raise', 'neutral', TR], [1.22, 'push', 'smug', TR], [1.5, 'raise', 'neutral', TR], [tB - 0.2, 'heave', 'smug', TR], [tB + 0.08, 'push', 'smug', TR], [tB + 0.7, 'hips', 'smug', TL]]);
  const A = K([5.2, 2.0, -0.4], [0, 1.9, -3.9], 56);
  cam(w, [[0, KH([5.7, 2.5, 0.3], [0.2, 3.05, -2.9], 0.35, 56)], [0.9, KH([4.7, 2.4, -0.5], [0.2, 3.05, -2.9], 0.36, 52), 'linear'], [tB + 0.1, KH([4.2, 2.3, -1.2], [0.2, 3.05, -2.9], 0.38, 50)], [tB + 0.45, KH([4.1, 2.3, -1.3], [0.2, 3.05, -2.9], 0.38, 49), 'linear'], [tB + 0.95, K([7.5, 3.4, -0.5], [15.36, 0.3, -5], 64), 'linear'], [at(14) - 0.9, K([12.42, 6.5, -1], [22.08, 0.2, -3], 68), 'linear'], [len, EXIT[0], 'in']]);
  w.pixelNeeds = [{ name: 'the flood spreads over the farms', t: at(7) + 0.5, water: 0.12 }, { name: 'the flood covers the country', t: at(14) - 0.2, water: 0.3 }];
  story(w, s, { keys: [4, 7, 12], focus: [{ name: 'earth plug', obj: () => api.plug, words: [2], dt: 0, minArea: 0.01 }], asserts: [{ name: 'plug stands until drowned', fn: (t) => t > tB + 0.5 || api.plug.visible }] });
  lightShot(w, [6, -3], 22, A);
  animate(w); return w;
}
// 2 · "A French army storms toward Amsterdam, and a dike keeper opens the sluices until the water is exactly half a metre deep."
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s);
  const tS = at(18), tO = at(25), tH = at(33);
  // the column storms west along the shore (two files of soldiers, real steps)
  for (let i = 0; i < 8; i++) { const c = w.addCard(new Card(SOLDIERS[i % 3], { pose: 'walk', expr: 'shout', marks: TC, name: `col${i}` })); c.motion.rock = 0; c.motion.bob = 0; const z = -6 + (i % 4) * 3.2, row = Math.floor(i / 4); march(w, c, [34.68 - row * 1.4 + (i % 2) * 0.5, z], [31.57 - row * 1.4, z + 0.2 * (i % 2)], 0.15, tS + 2.6, { expr: 'shout' }); const m = musket(); c.hold(m, { hand: 'push' }); }
  const fb = flagStaff(); const fl = person(w, CAST.soldier, [33.21, 0, 1.6], { keys: [[0, 'push', 'shout', TL]] }); fl.hold(fb, { hand: 'push' }); march(w, fl, [34.68, 1.6], [31.66, 1.6], 0.15, tS + 2.6);
  const kp = keeper(w, [0.6, MAP.crest, MAP.gate[1] + 1.9], [[0, 'stand', 'smug', TR], [tO - 0.35, 'push', 'smug', TR], [tO + 1.7, 'hips', 'smug', TR]]);
  const G = K([9.5, 2.2, 12.4], [0.3, 1.8, 7.4], 58), GA = K([11.4, 1.4, 12.4], [7.2, 0.55, 9.4], 52);
  cam(w, [[0, EXIT[0]], [0.5, K([23.76, 1.4, 2], [32.16, 1.3, -3], 64), 'out'], [tS + 0.3, K([24.6, 1.5, 2.4], [32.16, 1.3, -2.4], 62), 'linear'], [tS + 1.7, K([17.88, 2.0, 10], [4, 1.6, 8], 70)], [tO - 0.1, G], [tO + 1.9, K(add3(G.pos, [-0.4, -0.5, -0.7]), G.look, 56), 'linear'], [tH - 0.5, GA], [len - 0.4, K(add3(GA.pos, [-0.2, 0, -0.2]), GA.look, 50), 'linear'], [len, EXIT[1], 'in']]);
  story(w, s, { keys: [18, 25, 33], focus: [{ name: 'gauge', obj: () => api.gauge, words: [34], dt: 0.2, minArea: 0.006 }], asserts: [] });
  lightShot(w, [10, 3], 26, G);
  animate(w); return w;
}
// 3 · "The French general's jaw hits a saddle."
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s);
  const h = put(w, horse({ seed: 1 }), GEN, Math.PI / 2 + 0.15, 0.86), tJ = at(40), tH = at(41), tS = at(43);
  w.onUpdate((t) => { h.userData.gait(0, 0, 0); h.userData.look(0.2 * sm(tJ, tJ + 0.4, t), -0.05); h.userData.face({ lids: blinkAt(t, 1) ? 1 : 0.15 }); h.userData.tail(0.3 * Math.sin(t * 2.2)); });
  const g = person(w, CAST.general, [GEN[0], 0.62, GEN[1] - 0.05], { behind: true, keys: [[0, 'hips', 'smug', TL], [tJ - 0.1, 'stunned', 'surprised', TL], [tH, 'stunned', 'stunned', TL]] });
  w.onUpdate((t) => { g.motion.lean = 0.35 * sm(tJ, tH + 0.2, t); g.group.position.y = 0.62 - 0.12 * sm(tJ, tS, t); });
  const A = KH([28.55, 1.5, 6.3], [30.69, 2.05, 0.45], 0.34, 56);
  cam(w, [[0, EXIT[1]], [0.4, A, 'out'], [tJ - 0.2, K(add3(A.pos, [0.3, 0, -0.2]), A.look, 54), 'linear'], [tS + 0.05, EXIT[2]], [len, K(add3(EXIT[2].pos, [0.05, 0, -0.03]), EXIT[2].look, 47), 'linear']]);
  story(w, s, { keys: [40, 43], focus: [{ name: 'general', obj: () => g.group, words: [41], dt: 0, minArea: 0.02 }, { name: 'horse', obj: () => h, words: [38], dt: 0, minArea: 0.04 }], asserts: [levelOk(api)] });
  lightShot(w, [30.06, 1], 14, A);
  animate(w); return w;
}
// 4 · '"Half a metre? You couldn't drown a mouse in that puddle!"' (lip-synced)
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s);
  const h = put(w, horse({ seed: 1 }), GEN, Math.PI / 2 + 0.15, 0.86); w.onUpdate((t) => { h.userData.gait(0, 0, 0); h.userData.look(0.1, -0.05); h.userData.face({ lids: 0.2 }); h.userData.tail(0.3 * Math.sin(t * 2.2)); });
  const tM = at(46), tP = at(54);
  const g = person(w, CAST.general, [GEN[0], 0.62, GEN[1] - 0.05], { behind: true, from: s.from, speak: { words: [44, 54], open: 'shout', closed: 'laugh', stress: { 46: 'laugh', 54: 'laugh', 49: 'shout' } },
    keys: [[0, 'stunned', 'laugh', TL], [tM - 0.2, 'point', 'laugh', TL], [tP - 0.15, 'point', 'shout', TL]] });
  g.motion.lean = 0.12;
  const A = K(add3(EXIT[2].pos, [0.05, 0, -0.03]), EXIT[2].look, 47);
  cam(w, [[0, A], [0.3, KH([29.39, 1.8, 2.2], [30.69, 2.05, 0.45], 0.36, 46), 'out'], [tP - 0.3, KH([29.22, 1.7, 2.0], [30.69, 2.05, 0.45], 0.36, 44), 'linear'], [tP + 0.1, K([27.12, 1.5, 3.5], [19.56, 1.4, 6], 58)], [len, EXIT[3], 'in']]);
  story(w, s, { keys: [46, 54], focus: [{ name: 'general', obj: () => g.group, words: [46, 50], dt: 0, minArea: 0.02 }], asserts: [levelOk(api)] });
  lightShot(w, [30.06, 1], 14, A);
  animate(w); return w;
}
// 5 · "The dike keeper just opens another sluice."
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s), tO = at(59);
  const gz = MAP.gate[1] + 5.2;
  keeper(w, [0.6, MAP.crest, gz + 1.9], [[0, 'stand', 'smug', TR], [tO - 0.4, 'push', 'smug', TR]]);
  const G = KH([4.6, 2.2, gz + 4.0], [0.6, 3.05, gz + 1.9], 0.36, 54);
  cam(w, [[0, EXIT[3]], [0.4, G, 'out'], [tO + 0.4, K(add3(G.pos, [-0.4, -0.2, -0.5]), G.look, 54), 'linear'], [len - 0.4, K(add3(G.pos, [-0.8, 0.3, -0.9]), G.look, 52), 'linear'], [len, EXIT[4], 'in']]);
  story(w, s, { keys: [59], focus: [{ name: 'gate 2', obj: () => api.gate2, words: [60], dt: 0, minArea: 0.01 }], asserts: [levelOk(api)] });
  lightShot(w, [4, gz], 16, G);
  animate(w); return w;
}
// 6 · "You see, the French have already taken Naarden, and the road to Amsterdam is open."
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s, { clear: [[24, -8, 9], [30, -17, 11], [35, -26, 13], [31, -24, 9], [22, -14, 8]] }), tN = at(69), tO = at(76);
  const fort = api.fort; w.onUpdate((t) => fort.userData.raise(sm(tN - 0.2, tN + 0.8, t)));
  cam(w, [[0, EXIT[4]], [0.6, K([24, 9, -8], [52, 8, -48], 70), 'linear'], [tN - 0.3, K([34, 7, -26], [56, 10, -50], 60)], [tN + 0.5, K([35, 6, -26], [56, 10, -50], 58), 'linear'], [tO - 0.7, K([30, 3.4, -12], [-110, 14, -31], 70)], [len, EXIT[5], 'in']]);
  story(w, s, { keys: [69, 76], focus: [{ name: 'Naarden fort', obj: () => fort, words: [69], dt: 0.1, minArea: 0.03 }], asserts: [{ name: 'flag is up on Naarden', fn: (t) => t < tN + 1 || fort.userData.flag.position.y > 20 }] });
  lightShot(w, [32.16, -30], 40, null);
  animate(w); return w;
}
// 7 · 'Every morning, the general floats a toy boat on the flood: "Nice puddle, Dutchman! Want a boat for your lake?"'
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(), api = polderAt(w, s), tB = at(84), tD = at(90);
  const h = put(w, horse({ seed: 1 }), GEN, Math.PI / 2 + 0.15, 0.86); w.onUpdate((t) => { h.userData.gait(0, 0, 0); h.userData.look(0.1, 0.0); h.userData.face({ lids: 0.2 }); h.userData.tail(0.3 * Math.sin(t * 2.2)); });
  const g = person(w, CAST.general, [GEN[0], 0.62, GEN[1] - 0.05], { behind: true, from: s.from, speak: { words: [88, 96], open: 'shout', closed: 'smug', stress: { 90: 'laugh', 96: 'laugh' } },
    keys: [[0, 'lean', 'smug', TL], [tB - 0.5, 'lift', 'smug', TL], [tD - 0.1, 'point', 'laugh', TL], [at(96), 'hips', 'laugh', TL]] });
  const tb = toyBoat(); let held = true; g.hold(tb, { hand: 'lift' });
  const b0 = V(GEN[0] - 1.4, 0.6, GEN[1] + 0.1), p0 = V(GEN[0] - 1.4, 0.54, GEN[1] + 0.3);
  w.onUpdate((t) => {
    const tr = at(84) + 0.05;
    if (t >= tr && held) { g.release(); held = false; w.scene.add(tb); }
    if (t < tr && !held) { g.hold(tb, { hand: 'lift' }); held = true; }
    if (!held) { const u = clamp01((t - tr) / (len - tr)), k = sm(0, 1, u); tb.position.set(lerp(p0.x, 23.76, k), 0.54 + 0.02 * Math.sin(t * 5), lerp(p0.z, 4.0, k)); tb.rotation.set(0.1 * Math.sin(t * 3), Math.PI, 0.08 * Math.sin(t * 4)); }
  });
  const A = K([28.8, 1.2, 4.6], [30.56, 1.2, 0.6], 56), boatP = (t) => { const u = clamp01((t - at(84)) / (len - at(84))), k = sm(0, 1, u); return [lerp(p0.x, 23.76, k), lerp(p0.z, 4, k)]; };
  const f = (t, dx, dy, dz) => { const [x, z] = boatP(t); return K([x + dx, dy, z + dz], [x - 3, 0.7, z - 0.6], 54); };
  cam(w, [[0, EXIT[5]], [0.45, KH([26.6, 1.3, 4.8], [30.69, 2.0, 0.45], 0.38, 56), 'out'], [tB - 0.5, KH([26.4, 1.3, 4.7], [30.69, 2.0, 0.45], 0.38, 54), 'linear'], [tB + 0.05, KH([28.3, 1.5, 3.3], [30.69, 2.0, 0.45], 0.36, 48)], [tD - 0.5, KH([28.2, 1.5, 3.25], [30.69, 2.0, 0.45], 0.36, 47), 'linear'], [tD + 0.05, KH([28.9, 1.5, 2.6], [30.69, 2.0, 0.45], 0.36, 44)], [len - 0.4, f(len - 0.4, 3.0, 1.4, 2.6)], [len, EXIT[6], 'in']]);
  story(w, s, { keys: [84, 90], focus: [{ name: 'general', obj: () => g.group, words: [88], dt: 0, minArea: 0.02 }], asserts: [levelOk(api)] });
  lightShot(w, [27.96, 2], 20, A);
  animate(w); return w;
}
// ---- the army (shared by beats 8-13): ranks at the shore step into the water together on "marches ... same second" and bog down
const RANKS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) RANKS.push({ r, c, x: SHORE + r * 2.4, z: -9 + c * 2.7 + r * 1.35, look: SOLDIERS[(r + c) % 3] });
function army(w, s, { pick = () => true } = {}) {
  const at = (i) => wordAt(WORDS, s, i), tM = at(104), tSame = at(111), tF = at(144), tBog = at(121), out = [];
  RANKS.forEach((q, i) => {
    if (!pick(q, i)) return;
    const c = w.addCard(new Card(q.look, { pose: 'stand', expr: 'neutral', marks: TC, name: `sol${i}` })); c.motion.rock = 0; c.motion.bob = 0; out.push(c);
    const m = musket(); c.hold(m, { hand: 'push' });
    // step in together from tM: 5 steps of 0.62 m west, then each soldier bogs (staggered) and freezes mid-step on "freezes"
    const x1 = q.x - 3.1, tEnd = tSame + 0.5, T = 0.34, steps = 5, t0 = tM + 0.05 * (q.c % 2);
    w.onUpdate((t) => {
      const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, walking = t > t0 && k < steps && t < tF, stuck = t >= tBog + (i % 7) * 0.1;
      const n = t <= t0 ? 0 : Math.min(steps, k + (walking ? sm(0.15, 0.85, f) : 0)), x = lerp(q.x, x1, clamp01(n / steps));
      const sink = stuck ? -0.18 * sm(tBog + (i % 7) * 0.1, tBog + 0.9, t) : 0;
      c.group.position.set(x, sink, q.z); c.pivot.scale.x = walking && k % 2 ? -1 : 1;
      const worried = t > tBog;
      c.set(walking && !stuck ? 'walk' : stuck && t < tF ? 'walk' : 'stand', worried ? 'worried' : 'shout', worried ? { turn: 0, sweat: 1 } : TC);
    });
  });
  return out;
}
// 8 · "Then, one morning, the whole French army marches into the water at the same second."
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), tM = at(104), tSame = at(111);
  const w = new World(), api = polderAt(w, s); army(w, s);
  const dr = person(w, CAST.soldier2, [SHORE + 3.5, 0, -2.5], { keys: [[0, 'hold', 'shout', TC]] }); const dm = drum(); dr.hold(dm, { hand: 'hold' });
  const A = K([21.24, 6, 8], [31.32, 1.5, 0], 66);
  cam(w, [[0, EXIT[6]], [0.5, K([19.56, 8, 12], [31.32, 1.5, 0], 68), 'out'], [tM - 0.2, A, 'linear'], [tSame - 0.4, K([25.44, 2.4, 8], [29.64, 1.3, 0], 62)], [len - 0.3, K([26.28, 1.3, 6], [28.8, 1.0, 0], 56)], [len, EXIT[7], 'in']]);
  story(w, s, { keys: [104, 111], focus: [{ name: 'front rank', obj: () => dr.group, words: [104], dt: 0.3, minArea: 0.003 }], asserts: [levelOk(api)] });
  lightShot(w, [29.64, 0], 24, A);
  animate(w); return w;
}
// 9 · "The horses sink to their bellies, the cannon wheels bog down, and the boats scrape the mud."
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), tSink = at(114), tBog = at(121), tScr = at(126);
  const w = new World(), api = polderAt(w, s); army(w, s, { pick: () => false });
  const hs = [put(w, horse({ seed: 2, coat: '#b8a896', dark: '#8f8272' }), [29.05, 1.2], Math.PI + 0.2, 0.86), put(w, horse({ seed: 3, coat: '#d6c8b6', dark: '#a89a8a', blaze: false }), [29.81, -3.8], Math.PI - 0.3, 0.86)];
  hs.forEach((h, i) => w.onUpdate((t) => { const k = sm(tSink - 0.1 + 0.2 * i, tSink + 0.7 + 0.2 * i, t); h.position.y = -0.62 * k; h.userData.gait(0.5 * Math.sin(t * 9) * (1 - k), 0.3 * (1 - k * 0.6), 0.4); h.userData.look(0, 0.35 * Math.sin(t * 7) * k); h.userData.face({ lids: 0, brow: -0.6, pupil: [0, 0.3] }); h.userData.root.rotation.z = 0.28 * Math.sin(Math.PI * k) - 0.1 * k; h.userData.tail(0.9); }));
  const rider = person(w, CAST.general, [29.05, 0.62, 1.15], { behind: true, keys: [[0, 'stunned', 'surprised', TL], [tSink, 'cheer', 'shout', TL]] }); w.onUpdate((t) => { rider.group.position.y = 0.62 - 0.55 * sm(tSink, tSink + 0.8, t); });
  const c1 = cannon(); c1.position.set(28.55, 0, -3.2); c1.rotation.y = Math.PI; w.scene.add(c1); w.onUpdate((t) => { const k = sm(tBog - 0.1, tBog + 0.9, t); c1.userData.sink(k); c1.userData.roll(Math.max(0, 5 * (1 - k)) * 0 + (1 - k) * (t - at(104)) * 1.8); c1.position.x = lerp(30.06, 28.55, sm(at(104), tBog, t)); });
  const crew = person(w, CAST.soldier3, [28.04, 0, -3.0], { keys: [[0, 'push', 'worried', { turn: 0, sweat: 2 }]] });
  const bt = riverBoat(); bt.position.set(27.46, 0.0, -7.6); bt.rotation.y = Math.PI; w.scene.add(bt); w.onUpdate((t) => { const k = sm(tScr - 0.5, tScr + 0.3, t); bt.position.x = lerp(28.8, 27.46, sm(at(104), tScr, t)); bt.position.y = 0.45 - 0.5 * k; bt.rotation.z = 0.12 * k + 0.05 * Math.sin(t * 6) * k; });
  const punt = person(w, CAST.soldier, [27.37, 0.35, -7.7], { behind: true, keys: [[0, 'push', 'worried', { turn: 0, sweat: 2 }]] }); const pl = new THREE.Group(); punt.hold(pl, { hand: 'push' });
  const H = KH([26.2, 1.3, 4.4], [29.0, 2.0, 1.15], 0.38, 54), C = KH([24.9, 1.4, 0.1], [27.4, 1.5, -3.0], 0.4, 54), B = KH([25.0, 1.4, -4.6], [27.37, 1.8, -7.7], 0.4, 54);
  cam(w, [[0, EXIT[7]], [0.4, H, 'out'], [tBog - 0.58, K(add3(H.pos, [0.3, -0.1, 0.1]), H.look, 52), 'linear'], [tBog - 0.3, C, 'linear'], [tBog + 0.8, K(add3(C.pos, [0.3, 0, -0.1]), C.look, 52), 'linear'], [tScr - 0.35, B, 'linear'], [len - 0.45, K(add3(B.pos, [0.3, 0, -0.1]), B.look, 52), 'linear'], [len, EXIT[8], 'in']]);
  story(w, s, { keys: [114, 121, 126], focus: [{ name: 'horse', obj: () => hs[0], words: [114], dt: 0.2, minArea: 0.02 }, { name: 'cannon', obj: () => c1, words: [121], dt: 0.3, minArea: 0.02 }, { name: 'boat', obj: () => bt, words: [126], dt: 0.2, minArea: 0.02 }], asserts: [levelOk(api)] });
  lightShot(w, [28.38, -2], 18, H);
  animate(w); return w;
}
// 10 · "But the dike keeper's sluices hold the water at exactly that depth, and the army freezes."
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), tD = at(138), tF = at(144);
  const w = new World(), api = polderAt(w, s); army(w, s, { pick: (q) => q.r === 0 && q.c >= 1 && q.c <= 5 });
  keeper(w, [0.4, MAP.crest, MAP.gate[1] + 1.9], [[0, 'hips', 'smug', TR], [tD - 0.3, 'point', 'smug', TR]]);
  const hs = put(w, horse({ seed: 3, coat: '#d6c8b6', dark: '#a89a8a', blaze: false }), [29.81, -3.8], Math.PI - 0.3, 0.86); hs.position.y = -0.62; hs.userData.gait(0, 0, 0); hs.userData.face({ lids: 0, brow: -0.6 });
  const c1 = cannon(); c1.position.set(28.55, 0, -3.2); c1.rotation.y = Math.PI; c1.userData.sink(1); w.scene.add(c1);
  const GA = K([11.4, 1.4, 12.4], [7.2, 0.55, 9.4], 52);
  cam(w, [[0, EXIT[8]], [0.45, GA, 'out'], [tD - 0.5, K(add3(GA.pos, [0.8, 0.2, 0.8]), GA.look, 52), 'linear'], [tD + 0.05, K(add3(GA.pos, [-0.3, 0, -0.3]), GA.look, 48)], [tF - 0.7, K([10, 2.4, 4], [19.56, 1.4, 0], 66)], [tF + 0.5, K([21.24, 1.8, 8], [28.8, 1.2, 0], 62), 'linear'], [len, EXIT[9], 'in']]);
  story(w, s, { keys: [138, 144], focus: [{ name: 'gauge', obj: () => api.gauge, words: [138], dt: 0.2, minArea: 0.03 }], asserts: [levelOk(api)] });
  lightShot(w, [10, 8], 20, GA);
  animate(w); return w;
}
// 11 · "You see, the Dutch really flooded their land, with water about 50 centimetres deep, too shallow for ships and too deep for horses."
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), t50 = at(156), tShip = at(162), tHorse = at(167);
  const w = new World(), api = polderAt(w, s); army(w, s);
  const ship = merchantShip(); ship.position.set(19.56, 0.2, -14); ship.rotation.y = 0.5; ship.rotation.z = 0.05; w.scene.add(ship);
  const g2 = api.gauge.clone(); g2.position.set(26.28, 0, -0.5); w.scene.add(g2); w.onUpdate((t) => { const k = sm(t50 - 0.2, t50 + 0.35, t); g2.scale.set(k * 2.2, k * 2.2, k * 2.2); g2.visible = k > 0.01; });
  const hs = put(w, horse({ seed: 2, coat: '#b8a896', dark: '#8f8272' }), [29.05, 1.2], Math.PI + 0.2, 0.86); hs.position.y = -0.62; hs.userData.gait(0, 0, 0); hs.userData.face({ lids: 0, brow: -0.6 }); w.onUpdate((t) => { hs.userData.look(0, 0.3 * sm(tHorse - 0.2, tHorse + 0.3, t)); });
  const ch = person(w, CAST.keeper, [0.5, MAP.crest, MAP.gate[1] + 1.9], { keys: [[0, 'hips', 'smug', TR]] });
  cam(w, [[0, EXIT[9]], [0.6, K([17.88, 15, 16], [25.44, 0.5, -3], 70), 'out'], [t50 - 0.5, K([23.76, 5.5, 9], [27.12, 0.8, -1], 58)], [tShip - 0.6, K([20.4, 6.5, 2], [19.56, 1.5, -14], 62)], [tHorse - 0.4, K([26.7, 3.2, 6.5], [29.22, 1.0, 1.2], 58)], [len - 0.4, K([27.54, 1.5, 3.6], [29.64, 0.9, 1], 54), 'linear'], [len, EXIT[10], 'in']]);
  story(w, s, { keys: [156, 162, 167], focus: [{ name: '50 cm gauge', obj: () => g2, words: [156], dt: 0, minArea: 0.004 }, { name: 'grounded ship', obj: () => ship, words: [162], dt: 0.2, minArea: 0.01 }, { name: 'stuck horse', obj: () => hs, words: [167], dt: 0.2, minArea: 0.02 }], asserts: [levelOk(api)] });
  lightShot(w, [23.76, -2], 36, null);
  animate(w); return w;
}
// 12 · "It's like a puddle too deep to wade and too shallow to swim."
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), tWade = at(175), tSwim = at(180);
  const w = new World(), api = polderAt(w, s);
  const sol = person(w, CAST.soldier2, [28.46, -0.1, 3.0], { keys: [[0, 'stand', 'worried', { turn: 0.45, sweat: 1 }], [tWade - 0.45, 'walk', 'worried', { turn: 0.45, sweat: 1 }], [tWade + 0.2, 'stunned', 'surprised', { turn: 0.45, sweat: 2 }], [tSwim - 0.5, 'lean', 'worried', { turn: 0.45, sweat: 2 }], [tSwim, 'lean', 'stunned', { turn: 0.45, sweat: 2 }]] });
  w.onUpdate((t) => { sol.group.position.y = -0.1 - 0.12 * sm(tWade - 0.4, tWade + 0.2, t) - 0.25 * sm(tSwim - 0.5, tSwim + 0.1, t); sol.motion.lean = 0.4 * sm(tSwim - 0.5, tSwim, t); sol.group.position.x = 28.46 - 0.3 * sm(tWade - 0.45, tWade + 0.3, t); });
  const SH = [28.38, 1.2, 3.0], A = KH([27.37, 1.1, 5.6], SH, 0.36, 50);
  cam(w, [[0, EXIT[10]], [0.4, A, 'out'], [tWade - 0.55, KH(add3(A.pos, [-0.5, 0.1, 0.5]), SH, 0.36, 52), 'linear'], [tWade + 0.05, KH(add3(A.pos, [0.3, -0.1, -0.3]), SH, 0.36, 46)], [tSwim - 0.55, KH(add3(A.pos, [0.2, -0.1, -0.3]), SH, 0.36, 46), 'linear'], [tSwim + 0.05, KH([27.5, 1.0, 5.4], [28.3, 0.95, 3], 0.4, 46)], [len - 0.4, KH([27.55, 1.0, 5.3], [28.3, 0.95, 3], 0.4, 46), 'linear'], [len, EXIT[11], 'in']]);
  story(w, s, { keys: [175, 180], focus: [{ name: 'soldier', obj: () => sol.group, words: [175, 180], dt: 0.1, minArea: 0.02 }], asserts: [levelOk(api)] });
  lightShot(w, [28.38, 3], 12, A);
  animate(w); return w;
}
// 13 · "So Holland is saved, and the general stands stuck to his knees, toy boat still in his hand." (ends on frame 0's dike)
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), tK = at(192), tHand = at(198);
  const w = new World(), api = polderAt(w, s);
  const dutch = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0, 10, 2).translate(0.8, 0, 0), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true })); const dc = [], cols = ['#c8302a', '#f4f0e4', '#2a4aa8'].map((c) => new THREE.Color(c));
  for (let i = 0; i < dutch.geometry.attributes.position.count; i++) { const y = dutch.geometry.attributes.position.getY(i); const c = y > 0.17 ? cols[0] : y > -0.17 ? cols[1] : cols[2]; dc.push(c.r, c.g, c.b); } dutch.geometry.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
  const p0 = dutch.geometry.attributes.position.array.slice(); dutch.position.set(MAP.mill[0] + 0.1, 10.4, MAP.mill[1]); w.scene.add(dutch);
  dutch.userData.update = (t) => { const p = dutch.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.1 * p0[i * 3] * Math.sin(p0[i * 3] * 5 - t * 6)); p.needsUpdate = true; };
  const g = person(w, CAST.general, [30.06, -0.2, -1.0], { keys: [[0, 'stunned', 'angry', TL], [tK - 0.3, 'hips', 'sad', TL], [tHand - 0.3, 'lift', 'sad', TL]] });
  const tb = toyBoat(); g.hold(tb, { hand: 'lift' }); w.onUpdate((t) => { g.group.position.y = -0.2; g.motion.lean = 0.1 * sm(tK, tK + 0.5, t); });
  keeper(w, [0.2, MAP.crest, MAP.keeper[1]], [[0, 'hips', 'smug', TR], [len - 1.4, 'raise', 'smug', TR]]);
  const GH13 = [30.06, 1.25, -1], A = KH([28.72, 1.5, 3.6], GH13, 0.38, 50);
  cam(w, [[0, EXIT[11]], [0.5, A, 'out'], [tK - 0.55, KH(add3(A.pos, [-0.4, 0.1, 0.4]), GH13, 0.38, 52), 'linear'], [tK + 0.05, KH([28.88, 1.4, 3.0], GH13, 0.38, 46)], [tHand - 0.5, KH([29.05, 1.4, 2.6], GH13, 0.38, 44), 'linear'], [tHand + 0.05, KH([29.3, 1.4, 2.2], GH13, 0.38, 42)], [tHand + 0.3, KH([29.32, 1.4, 2.18], GH13, 0.38, 42), 'linear'], [len, K([5.2, 2.0, -0.4], [0, 1.9, -3.9], 56), 'linear']], { stretch: false });
  story(w, s, { keys: [192, 198], focus: [{ name: 'general', obj: () => g.group, words: [192], dt: 0.2, minArea: 0.03 }, { name: 'general holds the toy boat on the last word', obj: () => g.group, words: [198], dt: 0.2, minArea: 0.03 }], asserts: [levelOk(api)] });
  lightShot(w, [19.56, 0], 40, null);
  animate(w); return w;
}

// ---------------------------------------------------------------- the film
const BEATS = [
  { word: 0, build: b1 }, { word: 15, build: b2, size: 'wide' }, { word: 37, build: b3 }, { word: 44, build: b4 }, { word: 55, build: b5 }, { word: 62, build: b6, size: 'wide' },
  { word: 77, build: b7 }, { word: 97, build: b8, size: 'wide' }, { word: 112, build: b9 }, { word: 129, build: b10, size: 'wide' }, { word: 145, build: b11, size: 'wide' }, { word: 168, build: b12 }, { word: 181, build: b13 },
];
const SHOTS = onWords(WORDS, BEATS);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
