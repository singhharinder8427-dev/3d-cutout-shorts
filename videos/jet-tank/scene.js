// "Why Hungary Put Jet Engines on a Tank": 15 beats on the voice's story words (storyboard.md v1), one camera across one burning desert.
// Every beat builds the same world (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = beat n+1's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { blendKeepAlpha, Card, film, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { blownHair, brush, burst, calendar, clamp01, clipboard, comb, cup, desert, dryer, END, EV, hash, JT, lerp, lightAt, littleFire, looseCap, M, MAP, onTank, pageMat, plunger, SD, sm, spanner, steam, tankPose, V, vis, W } from './props.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  mechanic: { id: 'jt-mechanic', body: '#2f5fa8', pattern: ['scarf', 'buttons'], accent: '#c8302a', hat: 'beret', hatColor: '#7a6448', mustache: 'walrus', hairColor: '#c4c0ba', skin: '#ecb890' },
  champion: { id: 'jt-champion', body: '#cfd8e2', pattern: ['belt', 'medals', 'collar'], accent: '#d23a2c', hair: 'quiff', hairColor: '#f2b32e', skin: '#f6c49c' },
  man1: { id: 'jt-man1', body: '#9aa6b4', pattern: ['buttons', 'collar'], hat: 'hardhat', hatColor: '#d8342c', hairColor: '#4a2f1a', mustache: 'handlebar', skin: '#eab088' },
  man2: { id: 'jt-man2', body: '#9aa6b4', pattern: ['buttons', 'belt'], hat: 'hardhat', hatColor: '#d8342c', hairColor: '#2a1a10', beard: 'goatee', skin: '#c98f64' },
  driver: { id: 'jt-driver', body: '#8a5a34', pattern: ['buttons', 'collar'], hat: 'helmet', hatColor: '#5a3a24', hairColor: '#3a2416', mustache: 'chevron', skin: '#e8b08a' },
  control: { id: 'jt-control', body: '#d89a2a', pattern: ['suspenders'], accent: '#5a3a1a', hair: 'curls', hairColor: '#6a3a1e', glasses: 'round', skin: '#f2c4a0' },
  boss: { id: 'jt-boss', body: '#f4f2ea', pattern: ['collar', 'tie'], tie: '#2f7f5a', hat: 'hardhat', hatColor: '#f4f4f0', mustache: 'chevron', hairColor: '#2a1c14', skin: '#d8a074' },
  expert: { id: 'jt-expert', body: '#5a4a7a', pattern: ['collar', 'tie', 'buttons'], tie: '#d23a2c', hair: 'tuft', glasses: 'round', hairColor: '#4a4a52', skin: '#f4c8a8' },
};
[['#f2b81e', '#2f7fc4', '#e2b08a', 'full'], ['#d8342c', '#f4f2ea', '#c98f64', null], ['#2f9a5a', '#d23a2c', '#f0c4a0', 'goatee'], ['#e8782a', '#f2c81e', '#d8a47c', null], ['#3f6fc0', '#e85a1e', '#b87a52', 'full'], ['#c84a8a', '#58b8e8', '#f2c8a8', null]].forEach(([b, h, k, bd], i) => { CAST[`crew${i}`] = { id: `jt-crew${i}`, body: b, pattern: i % 2 ? ['hivis'] : ['buttons', 'belt'], hat: i % 3 === 2 ? 'cap' : 'hardhat', hatColor: h, skin: k, hairColor: ['#3a2416', '#8a5a2a', '#1f1612'][i % 3], ...(bd ? { beard: bd } : {}) }; });
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, HOT = { turn: 0.25, flush: 0.7 }, BLK = { turn: 0, soot: 2 }, DIRT = { turn: 0, soot: true }, DTL = { turn: -0.45, soot: true }, DTR = { turn: 0.45, soot: true }, COF = { turn: 0, coffee: true }, NOH = { turn: 0.35, hair: 'none', soot: true }, NOHF = { turn: 0.35, hair: 'none', soot: true, flush: 0.35 }, SW = { turn: 0.3, sweat: 1, soot: true }, SWQ = { turn: 0.2, sweat: 1 };

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 58) => ({ pos, look, fov }), HEAD = 1.36;
/** Aim the lens so `head` sits `frac` of the frame height from the top; dx shifts the aim to the right (metres). */
const KH = (pos, head, frac, fov = 56, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov); };
const H = (x, z, y = 0) => [x, y + HEAD, z];
function cam(w, keys, { wobble = 0.1, seed = 1 } = {}) { w.cameraFn = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble, seed }); }
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted, optional lip sync. `flip` mirrors the drawing. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false, flip = false, show, contact = true } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name: name || look.id, contact })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind; if (flip) c.pivot.scale.x = -1;
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; } if (expr === 'cry') c.set(k[1], Math.floor(t * 8) % 2 ? 'cry2' : 'cry', { ...(k[3] || TC), tears: 1 + (Math.floor(t * 9) % 3) }); else c.set(k[1], expr, k[3] || TC); if (show) c.group.visible = !!show(t); });
  return c;
}
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'smug', stress = {} }) {
  for (let i = i0; i <= i1; i++) { const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end); if (tc < w.start || tc >= end) continue; const syl = Math.max(1, (w.w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start); return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed; }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** Real steps: the feet move only inside each step. poses = [walking pose, idle pose]. */
function march(w, c, [x0, z0], [x1, z1], t0, t1, { stepL = 0.55, walk = 'walk', idle = 'stand', expr = 'neutral', idleExpr, marks = TC, flip = false, y = 0 } = {}) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.round(d / stepL)), T = (t1 - t0) / steps;
  w.onUpdate((t) => { const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, mv = t > t0 && k < steps, n = t <= t0 ? 0 : mv ? k + sm(0.1, 0.9, f) : steps, u = clamp01(n / steps); c.group.position.set(lerp(x0, x1, u), y, lerp(z0, z1, u)); if (mv || t <= t0) { c.pivot.scale.x = (mv && k % 2 ? -1 : 1) * (flip ? -1 : 1); c.set(mv ? walk : idle, mv ? expr : idleExpr || expr, marks); } else c.pivot.scale.x = flip ? -1 : 1; });
}
/** Keep a card at a place on the moving tank. */
const ride = (w, c, p, T) => { w.onUpdate((t) => { c.group.position.set(...onTank(p, T(t))); }); return c; };
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.asserts = asserts; w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.3))) })); };
/** Things that follow a card move after the cards are posed, so a frame never depends on the one drawn before it. */
const after = (w, fn) => { if (!w.after) { w.after = []; const base = w.update.bind(w); w.update = (t) => { base(t); for (const f of w.after) f(t); }; } w.after.push(fn); };
const follow = (w, s, o) => { w.scene.add(o); after(w, (t) => o.userData.step(s.from + t, w)); return o; };
const tipOf = (() => { const v = V(0, 0, 0); return (o, x, y, z) => { o.updateWorldMatrix(true, false); v.set(x, y, z).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; }; })();
const begin = (s, light) => { const w = new World(), api = desert(w, s.from, light); return { w, api, len: s.to - s.from, at: (i) => wordAt(WORDS, s, i), T: (t) => s.from + t }; };
const DRV = [2.0, 0.52, 0], CTL = [-2.62, 1.28, 0], MEC = [-0.5, 1.07, 1.42];
/** The driver in the hatch and the controller in the rear cabin. */
const driver = (w, T, keys, o = {}) => ride(w, person(w, CAST.driver, [0, 0, 0], { name: 'driver', keys, behind: true, contact: false, ...o }), DRV, T);
const control = (w, T, keys, o = {}) => ride(w, person(w, CAST.control, [0, 0, 0], { name: 'control', keys, behind: true, contact: false, ...o }), CTL, T);
/** The mechanic on the tank's fender with the spanner on the engine bolt. turn(t) = spanner angle. */
function boltMan(w, keys, turn, o = {}) { const c = person(w, CAST.mechanic, MEC, { name: 'mechanic', keys, ...o }), sp = spanner(); c.hold(sp, { hand: 'push', z: 0.06 }); const r0 = sp.rotation.z; w.onUpdate((t) => { const k = turn(t); sp.rotation.z = r0 + 0.2 * k; c.motion.lean = -0.02 - 0.07 * k; }); return c; }
/** The champion's blown-back hair, his burning seat and the charred hole. */
function hairBack(w, c, up = () => 0, t0 = -1) { const h = blownHair(); h.position.set(-0.06, 1.55, -0.012); c.pivot.add(h); w.onUpdate((t) => { h.visible = t > t0; h.rotation.z = -1.25 * up(t); }); return h; }
function seatFire(w, s, c, on) { const f = littleFire(0.6, 6, on, { w: 0.3, dir: [0, 0, 1], bend: () => 0.0 }); f.position.set(-0.2, 0.5, 0.05); c.pivot.add(f); after(w, (t) => f.userData.step(s.from + t)); return f; }
function charHole(w, c, t0 = -1) { const g = new THREE.Group(), rag = (r0, sd, col) => { const h = new THREE.Shape(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = r0 * (0.72 + 0.5 * hash(i % 18, sd)); h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.9); } return new THREE.Mesh(new THREE.ShapeGeometry(h), new THREE.MeshBasicMaterial({ color: col })); }, a = rag(0.066, 5, '#120d0c'), b = rag(0.042, 3, '#ff9ac0'); b.position.z = 0.002; g.add(a, b); g.position.set(-0.09, 0.67, 0.012); c.pivot.add(g); w.onUpdate((t) => { g.visible = t > t0; }); return g; }
/** Tears that fly off a crying face. */
const sobs = (w, s, c, on) => follow(w, s, (() => { const n = 14, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#8fd4ff' }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.userData.step = (T, ww) => { const k = on(T); m.visible = k > 0; if (!k) return; const h = tipOf(c.pivot, 0, 1.36, 0.05), r = V(1, 0, 0).applyQuaternion(ww.camera.quaternion); for (let i = 0; i < n; i++) { const u = (hash(i, 7) + T * 1.4) % 1, d = (i % 2 ? 1 : -1) * (0.24 + 0.4 * u * (0.5 + hash(i, 8))), y = h[1] - 0.02 + 0.6 * u - 1.5 * u * u; mx.compose(V(h[0] + r.x * d, y, h[2] + r.z * d + 0.03), q, V(k, k, k)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }; return m; })());

/** The champion and his man at the small well (in view across the joins into and out of beat 7). done = after the bang. */
function smallWellMen(w, show, done) {
  person(w, CAST.champion, [CH7[0], 0, CH7[1]], { name: 'col-champion', show, keys: [[0, done ? 'hips' : 'hold', 'smug', done ? TR : TC]] }); person(w, CAST.man1, [20.75, 0, -5.2], { name: 'col-man1', show, keys: [[0, done ? 'cheer' : 'peek', done ? 'laugh' : 'worried', COF]] });
  const p = plunger(); p.position.set(CH7[0] + 0.05, 0, CH7[1] + 0.32); p.userData.rod.position.y = done ? 0.12 : 0.42; w.scene.add(p); w.onUpdate((t) => vis(p, !!show(t)));
}
/** The two of them waiting by the tank for the last page (end of beat 14). */
function endPair(w, show) { const c = person(w, CAST.champion, [CH15[0], 0, CH15[1]], { name: 'col-champion', flip: true, show, keys: [[0, 'stunned', 'stunned', NOH]] }); charHole(w, c); hairBack(w, c); person(w, CAST.mechanic, [CH15[0] - 0.8, 0, CH15[1] - 0.12], { name: 'col-mechanic', show, keys: [[0, 'hips', 'smug', TR]] }); }

// ================================================================ the camera route; EXIT[n] = beat n+1's first key
const CHA = [8.25, 0.45], MEN3 = [[9.4, -0.22], [9.4, 1.12]], BOSS = MAP.boss, FEN = [-1.5, 3.2], CH7 = [18.6, -5.5], CH9 = [38.9, 1.6], CH11 = [42.7, 3.0], CAKE = MAP.cake, EXP = [42.4, 5.2], CH15 = [33.95, 5.1], MECH = [MEC[0], MEC[1] + HEAD, MEC[2]];
const K0 = K([1.9, 1.2, 5.6], [0.1, 3.0, 1.2], 62), KEND = K(onTank(K0.pos), onTank(K0.look), 62);
const EXIT = [
  K([4.0, 2.55, 0.35], [40, 3.0, 0.45], 58),                        // 1 -> 2: over the tank's nose
  KH([5.4, 1.5, 0.45], H(...CHA), 0.42, 50),                       // 2 -> 3: in on the champion
  K([4.7, 1.8, 2.9], [0.8, 1.6, 6.0], 58),                          // 3 -> 4: turning along his arm
  K([1.9, 3.3, 4.7], [1.4, 2.6, 0], 58),                          // 4 -> 5: up from the bolt
  K([6.0, 2.6, 5.6], [7.4, 1.6, -4], 58),                         // 5 -> 6: back down to the fence
  K([0.6, 1.9, 7.0], [4.0, 0.3, 6.15], 58),                        // 6 -> 7: along the orange cable
  K([18.0, 1.72, -1.3], [18.5, 1.8, -7], 58),                      // 7 -> 8: turning to the monster
  K([27.2, 2.9, 0.2], [46, 2.4, 0], 61),                          // 8 -> 9: riding in
  K([36.4, 1.35, 5.0], [35.6, 1.4, -4], 60),                       // 9 -> 10: back to the tank
  K([40.4, 2.4, 7.4], [45.3, 3.2, 0], 62),                        // 10 -> 11: riding the water
  K([38.9, 2.0, 8.4], [37.6, 1.8, 0], 60),                        // 11 -> 12: down to the tank's side
  K([36.2, 1.42, 7.8], [36.5, 0.9, 4.6], 52),                      // 12 -> 13: up to the cake
  KH([39.9, 1.65, 8.5], H(...EXP), 0.4, 57, 0.1),                  // 13 -> 14: the expert
  K([36.4, 2.1, 9.3], [33.6, 1.4, 4.4], 58),                      // 14 -> 15: down with the last page
];

// ================================================================ beat 1: jet engines onto a tank
function b1(s) {
  const { w, api, len, at, T } = begin(s, { at: [0.5, 0], r: 7.5 });
  const heave = (t) => (t < at(3) ? 0 : t < 2.7 ? 0.25 : 0.55 + 0.55 * Math.sin((t - 2.7) * 7.2));
  const m = boltMan(w, [[0, 'push', 'surprised', { turn: 0.2 }], [0.34, 'push', 'angry', TR], [at(3) + 0.3, 'push', 'happy', TR], [2.6, 'push', 'angry', HOT], [at(16) + 0.15, 'push', 'smug', TR]], heave);
  const d = driver(w, T, [[0, 'cheer', 'scream', TC], [at(3) + 0.05, 'peek', 'scream', TC], [1.7, 'wave', 'shout', TL], [at(7), 'peek', 'worried', TC], [3.6, 'cheer', 'laugh', TL]]); w.onUpdate((t) => { d.motion.lean = 0.08 * Math.sin(t * 9) * (t < 1 ? 1 : 0.3); });
  const c = person(w, CAST.control, [-3.7, 0, 2.7], { name: 'control', keys: [[0, 'cheer', 'scream', TR], [0.95, 'raise', 'shout', TR], [at(7) + 0.1, 'cheer', 'laugh', TR]] }); c.motion.hop = { t0: 0, every: 0.42, dur: 0.3, h: 0.1 }; w.onUpdate(() => { m.group.position.y = MEC[1] + api.tank.userData.hull.position.y; });
  const men = [[CAST.man1, 8.0, -0.32], [CAST.man2, 8.0, 1.22]].map(([k, x, z]) => person(w, k, [x, 0, z], { name: `col-${k.id}`, keys: [[0, 'hips', 'smug', TC]], show: (t) => t > at(16) }));
  { const c2 = person(w, CAST.champion, [10.9, 0, 0.5], { name: 'col-champion', keys: [[0, 'carry', 'smug', TC]], show: (t) => t > at(18) }); c2.hold(cup(), { hand: 'hold', z: 0.09 }); }
  w.onUpdate((t) => lightAt(w, t < at(20) ? [0.5, 0] : [6, 0], t < at(20) ? 7.5 : 10));
  cam(w, [[0, K0], [0.62, K([2.35, 1.5, 5.5], [0.1, 2.75, 0.9], 62), 'linear'], [at(3) + 0.1, K([1.35, 1.75, 6.2], [0.66, 2.2, 0.7], 63), 'out'], [at(4) + 0.3, K([1.1, 2.1, 6.6], [0.7, 2.15, 0.3], 62)], [at(7) - 0.05, K([0.95, 2.4, 6.6], [0.68, 2.1, 0], 62)], [at(7) + 0.12, K([1.0, 2.35, 6.0], [0.64, 2.05, 0.3], 62), 'out'], [at(10) + 0.05, KH([2.5, 1.75, 4.5], MECH, 0.42, 58, 0.5)], [at(12) + 0.02, KH([1.5, 2.2, 5.0], MECH, 0.42, 57, 0.6), 'linear'], [at(15) + 0.02, KH([-0.3, 2.6, 4.3], MECH, 0.42, 56, 0.28)], [at(16) - 0.05, KH([-0.7, 2.9, 4.3], MECH, 0.42, 57, 0.18), 'linear'], [at(18) + 0.12, K([-0.9, 4.7, 3.0], [6, 3.4, 0.4], 62)], [at(21) + 0.05, K([1.2, 3.95, 0.35], [42, 7.5, 0], 64)], [len, EXIT[0]]], { seed: 1 });
  story(w, s, { keys: [3, 7, 18, 21], focus: [{ name: 'engine landing', obj: () => api.tank.userData.eng[0], words: [3], dt: 0.05, minArea: 0.1 }, { name: 'mechanic', obj: () => m.mesh, words: [10, 15], minArea: 0.05 }, { name: 'monster', obj: () => api.mw, words: [22], dt: 0.1, minArea: 0.0004 }], asserts: [{ name: 'engine is still in the air at frame 0', fn: (t) => t > 0.1 || api.tank.userData.eng[0].position.y > 3.5 }] }); void c; void men;
  return w;
}
// ================================================================ beat 2: he spits out his coffee
function b2(s) {
  const { w, api, len, at } = begin(s, { at: [7, 0.5], r: 7 }); const spit = at(30) + 0.02;
  const c = person(w, CAST.champion, [CHA[0], 0, CHA[1]], { name: 'champion', keys: [[0, 'carry', 'smug', TC], [at(28) + 0.02, 'hold', 'happy', TC], [spit - 0.42, 'hold', 'surprised', TC], [spit - 0.12, 'hold', 'stunned', { turn: 0, flush: 0.3 }], [spit, 'stunned', 'scream', { turn: 0, flush: 0.5 }], [at(33), 'stunned', 'stunned', { turn: 0, flush: 0.3 }]] });
  march(w, c, [10.9, 0.5], CHA, 0.0, at(28), { walk: 'carry', idle: 'carry', expr: 'smug', marks: TC });
  const k = cup(); c.hold(k, { hand: 'hold', z: 0.09 }); w.onUpdate((t) => { const v = t < spit; k.visible = v; for (const f of c.fists) f.visible = v; const sip = sm(spit - 0.5, spit - 0.25, t) * (1 - sm(spit - 0.14, spit, t)); k.position.y = 0.87 + 0.27 * sip; k.rotation.z = 0.5 * sip; });
  const drop = cup(); w.scene.add(drop); w.onUpdate((t) => { const u = t - spit; drop.visible = u >= 0; const y = Math.max(0.09, 0.87 - 4.9 * u * u), r = Math.min(u, 0.4); drop.position.set(CHA[0] - 0.12 - 0.5 * r, y, CHA[1] + 0.1); drop.rotation.set(0, 0, y > 0.09 ? u * 9 : 1.57); });
  const men = [[CAST.man1, 7.95, -0.32, 0], [CAST.man2, 7.95, 1.22, 0.05]].map(([q, x, z, dt], i) => { const m = person(w, q, [x, 0, z], { name: q.id, keys: [[0, 'hips', 'smug', TC], [at(28), 'hips', 'happy', TC], [spit + 0.1 + dt, 'stunned', 'surprised', COF], [spit + 0.55 + dt * 3, dt ? 'shrug' : 'raise', dt ? 'shout' : 'angry', COF]] }); march(w, m, [x, z], MEN3[i], spit + 0.5, len - 0.08, { stepL: 0.45, expr: dt ? 'shout' : 'angry', marks: COF, idle: 'hips' }); const last = w.updaters.pop(); w.onUpdate((t, ww) => { if (t > spit + 0.5) last(t, ww); else m.group.position.set(x, 0, z); }); return m; });
  // the coffee: a fan of drops and mist from his mouth over both men, then drips off their noses
  for (const [dir, sd] of [[Math.PI + 0.85, 1], [Math.PI - 0.85, 2]]) follow(w, s, burst({ at: [CHA[0] - 0.1, 1.24, CHA[1]], t0: s.from + spit, n: 70, v: [0.6, 4.2], up: [0.0, 1.9], size: [0.01, 0.036], color: '#7a4520', geo: new THREE.SphereGeometry(1, 10, 8).scale(1, 1.25, 1), cone: [dir, 1.7], seed: sd, life: 1.1, keepOff: 0.7, stay: true, floor: 0.01 }));
  follow(w, s, steam({ at: (b, i) => [CHA[0] - 0.3 - 0.3 * hash(i, 4), 1.2, CHA[1] + (hash(i, 3) - 0.5) * 1.1], n: 26, rise: 0.05, spread: 0.3, size: 0.24, life: 0.6, color: '#8a5228', opacity: 0.75, wind: [-0.3, 0], seed: 33, on: (b) => (b > s.from + spit - 0.02 && b < s.from + spit + 0.22 ? 1 : 0) }));
  cam(w, [[0, EXIT[0]], [at(25) + 0.05, K([4.0, 1.9, 0.42], [9.5, 1.25, 0.45], 59)], [at(28) + 0.02, KH([4.1, 1.55, 0.45], H(...CHA), 0.42, 58)], [spit - 0.18, KH([4.2, 1.5, 0.45], H(...CHA), 0.42, 58), 'linear'], [spit + 0.1, KH([4.0, 1.7, 0.45], H(...CHA), 0.42, 60), 'out'], [at(33) - 0.02, KH([4.05, 1.65, 0.45], H(...CHA), 0.42, 59), 'linear'], [len, EXIT[1]]], { seed: 2 });
  story(w, s, { keys: [25, 28, 30], focus: [{ name: 'champion', obj: () => c.mesh, words: [28, 30], minArea: 0.08 }], asserts: [{ name: 'the men are stained after "spits"', fn: (t) => t < spit + 0.2 || !!men[0].marks.coffee }] }); void api;
  return w;
}
// ================================================================ beat 3: "that's a giant hair dryer!"
function b3(s) {
  const { w, len, at } = begin(s, { at: [7, 0.5], r: 7 });
  const c = person(w, CAST.champion, [CHA[0], 0, CHA[1]], { name: 'champion', from: s.from, speak: { words: [34, 45], open: 'shout', closed: 'angry', stress: { 44: 'laugh', 45: 'laugh' } }, keys: [[0, 'stunned', 'stunned', { turn: 0, flush: 0.3 }], [at(34) - 0.04, 'shrug', 'shout', { turn: 0, flush: 0.3 }], [at(37), 'shrug', 'angry', { turn: 0.2, flush: 0.3 }], [at(39) - 0.1, 'point', 'shout', TR], [at(43), 'cheer', 'shout', TR], [at(44) - 0.05, 'raise', 'laugh', TC], [at(45) + 0.3, 'hips', 'laugh', TC]] });
  w.onUpdate((t) => { const l = sm(at(45), at(45) + 0.2, t); c.motion.lean = 0.05 * Math.sin(t * 26) * l; c.pivot.scale.y = 1 - 0.03 * l * (0.5 + 0.5 * Math.sin(t * 26)); });
  const men = [[CAST.man1, ...MEN3[0], 0], [CAST.man2, ...MEN3[1], 0.12]].map(([q, x, z, dt]) => { const m = person(w, q, [x, 0, z], { name: q.id, keys: [[0, dt ? 'shrug' : 'raise', dt ? 'shout' : 'angry', COF], [at(39), 'hips', dt ? 'worried' : 'sad', COF], [at(44) + 0.18 + dt, 'cheer', 'laugh', COF]] }); w.onUpdate((t) => { m.motion.lean = 0.045 * Math.sin(t * 22 + x) * sm(at(44) + 0.2, at(45), t); }); return m; });
  const dr = cup(); dr.position.set(CHA[0] - 0.32, 0.09, CHA[1] + 0.1); dr.rotation.z = 1.57; w.scene.add(dr);
  cam(w, [[0, EXIT[1]], [at(37), KH([5.48, 1.48, 0.45], H(...CHA), 0.42, 50), 'linear'], [at(39) + 0.05, KH([5.0, 1.6, 0.6], H(...CHA), 0.42, 56, 0.12), 'out'], [at(42), KH([4.9, 1.6, 0.6], H(...CHA), 0.42, 56, 0.1), 'linear'], [at(44) + 0.05, KH([4.15, 1.4, 0.4], H(...CHA), 0.42, 59), 'out'], [at(45) + 0.25, KH([4.2, 1.42, 0.45], H(...CHA), 0.43, 59), 'linear'], [len, EXIT[2]]], { seed: 3 });
  story(w, s, { keys: [39, 44], focus: [{ name: 'champion', obj: () => c.mesh, words: [34, 39, 44], minArea: 0.08 }] }); void men;
  return w;
}
// ================================================================ beat 4: one more bolt
function b4(s) {
  const { w, api, len, at, T } = begin(s, { at: [0.5, 0], r: 7 }); const u = (t) => sm(at(50), at(50) + 0.32, t) * (1 - sm(at(51), at(51) + 0.12, t)) + 1.15 * sm(at(52) - 0.02, at(53), t);
  const m = boltMan(w, [[0, 'push', 'sleepy', TR], [at(50) - 0.05, 'push', 'smug', TR], [at(53) - 0.05, 'push', 'angry', HOT], [at(53) + 0.2, 'push', 'smug', TR]], u);
  const c = driver(w, T, [[0, 'raise', 'shout', { turn: 0.45, flush: 0.5 }], [at(51), 'cheer', 'angry', { turn: 0.45, flush: 0.7 }], [at(53), 'raise', 'shout', { turn: 0.45, flush: 0.7 }]]); const duck = (t) => sm(at(50) - 0.2, at(50) - 0.05, t) * (1 - sm(at(53) + 0.06, at(53) + 0.2, t)); w.onUpdate((t) => { c.motion.lean = 0.06 * Math.sin(t * 17); c.group.position.y -= 1.0 * duck(t); c.group.visible = duck(t) < 0.72; });   // he ducks when the spanner swings, then pops back up
  cam(w, [[0, EXIT[2]], [0.5, KH([1.35, 2.35, 6.4], MECH, 0.42, 58, 1.2), 'out'], [at(50) - 0.14, KH([1.25, 2.35, 6.3], MECH, 0.42, 58, 1.2), 'linear'], [at(50) + 0.18, KH([0.95, 2.4, 4.9], MECH, 0.42, 57, 0.7)], [at(53) - 0.22, KH([0.85, 2.45, 4.8], MECH, 0.42, 57, 0.68), 'linear'], [at(53) + 0.1, KH([0.7, 2.5, 3.8], MECH, 0.43, 54, 0.36)], [len, EXIT[3]]], { seed: 4 });
  story(w, s, { keys: [50, 53], focus: [{ name: 'mechanic', obj: () => m.mesh, words: [50, 53], minArea: 0.08 }] }); void api;
  return w;
}
// ================================================================ beat 5: hundreds of wells, one boss, one monster
function b5(s) {
  const { w, api, len, at, T } = begin(s, { at: [4, 0], r: 12 });
  boltMan(w, [[0, 'push', 'smug', TR]], () => 1.15, { show: (t) => t < 1.4 }); driver(w, T, [[0, 'cheer', 'worried', TR]], { show: (t) => t < 1.4 });
  const b = person(w, CAST.boss, [BOSS[0], BOSS[1], BOSS[2]], { name: 'boss', keys: [[0, 'stunned', 'scream', TL], [at(64) - 0.05, 'peek', 'scream', { turn: -0.2, sweat: 2 }], [at(67) - 0.05, 'cheer', 'shout', { turn: 0, sweat: 2, flush: 0.4 }], [at(69), 'raise', 'angry', { turn: 0, sweat: 1, flush: 0.7 }], [at(71) - 0.1, 'point', 'scream', { turn: -0.45, sweat: 1, flush: 0.5 }]] }); w.onUpdate((t) => { b.pivot.scale.x = t > at(71) - 0.1 ? -1 : 1; b.motion.lean = 0.04 * Math.sin(t * 19) * (t < at(67) ? 1 : 0.4); });
  w.onUpdate((t) => (t < at(63) ? lightAt(w, [4, 0], 12) : lightAt(w, [12, 1], 9)));
  const BH = [BOSS[0], BOSS[1] + HEAD, BOSS[2]];
  cam(w, [[0, EXIT[3]], [at(56) + 0.06, K([1.4, 6.6, 4.8], [26, 1.6, -2], 64)], [at(59), K([3.0, 7.8, 4.0], [40, -4.2, 3], 64), 'linear'], [at(61), K([4.4, 7.4, 3.2], [40, -4.6, 2], 63), 'linear'], [at(64) + 0.04, KH([9.4, 3.6, 1.5], BH, 0.42, 57, -0.3)], [at(67) - 0.2, KH([9.5, 3.55, 1.5], BH, 0.42, 56, -0.3), 'linear'], [at(67) + 0.12, KH([10.1, 3.4, 1.6], BH, 0.42, 56, -0.12)], [at(70), KH([10.15, 3.4, 1.6], BH, 0.42, 56, -0.15), 'linear'], [at(71) + 0.08, K([9.6, 3.3, 0.7], [46, 11.5, -1.0], 60), 'out'], [at(72) + 0.05, K([9.9, 3.35, 0.7], [46, 12, -1.0], 59), 'linear'], [len, EXIT[4]]], { seed: 5 });
  story(w, s, { keys: [56, 64, 71], focus: [{ name: 'boss', obj: () => b.mesh, words: [64, 67], minArea: 0.05 }, { name: 'monster well', obj: () => api.mw, words: [71], dt: 0.25, minArea: 0.0004 }] });
  return w;
}
// ================================================================ beat 6: "Hey grandpa, need a spare engine?"
function b6(s) {
  const { w, len, at, T } = begin(s, { at: [-1.5, 2], r: 7 }); const on = at(77), off = at(87) + 0.32, blow = (t) => sm(on, on + 0.12, t) * (1 - sm(off, off + 0.1, t));
  const mx = [-2.28, 0, 3.15], cx = [-0.72, 0, 3.15], look = { ...CAST.mechanic, id: 'jt-mechanic-bare', hat: undefined, hair: 'bald' };
  const m = person(w, look, mx, { name: 'mechanic', keys: [[0, 'hips', 'sleepy', TR], [on + 0.1, 'hips', 'angry', { turn: -0.2 }], [on + 0.75, 'raise', 'sleepy', TC], [at(84), 'raise', 'smug', { turn: -0.3 }]] });
  const cap = looseCap(CAST.mechanic.hatColor); m.pivot.add(cap); w.onUpdate((t) => { const k = blow(t), fix = sm(on + 0.75, on + 0.95, t) * 0.55; const q = k * (1 - fix); cap.rotation.z = 0.5 * q + 0.05 * Math.sin(t * 40) * k; cap.position.set(-0.12 * q, cap.userData.home[1] + 0.05 * q, cap.userData.home[2]); });
  const c = person(w, CAST.champion, cx, { name: 'champion', from: s.from, flip: true, speak: { words: [82, 87], open: 'shout', closed: 'smug', stress: { 82: 'laugh', 87: 'laugh' } }, keys: [[0, 'pointer', 'smug', TR], [on, 'pointer', 'laugh', TR], [at(82) - 0.15, 'pointer', 'smug', TR], [at(87) + 0.3, 'pointer', 'laugh', TR]] }); w.onUpdate((t) => { c.motion.lean = 0.07 + 0.03 * Math.sin(t * 24) * (t > on && t < at(81) ? 1 : 0); });
  const d = dryer(); c.hold(d, { hand: 'pointer', z: 0.1, scale: 0.82 }); d.position.x += 0.05; d.rotation.set(0, Math.PI, 0.42); w.onUpdate((t) => { d.position.y = 0.95 + 0.01 * Math.sin(t * 60) * blow(t); });
  follow(w, s, steam({ at: () => tipOf(d, -0.4, 0.24, 0), n: 34, rise: 0.3, spread: 0.12, size: 0.11, life: 0.4, color: '#ffffff', opacity: 0.6, wind: [-0.44, 0], seed: 61, on: (b) => blow(b - s.from) }));
  person(w, CAST.boss, [BOSS[0], BOSS[1], BOSS[2]], { name: 'boss', keys: [[0, 'cheer', 'shout', TC]], show: (t) => t > at(87) + 0.12 });
  const ct = control(w, T, [[0, 'raise', 'angry', HOT], [on + 0.2, 'cheer', 'shout', { turn: 0.3, flush: 0.8 }], [at(82), 'raise', 'angry', { turn: 0.3, flush: 0.8 }], [at(86), 'cheer', 'scream', { turn: 0.3, flush: 0.8 }]]); w.onUpdate((t) => { ct.motion.lean = 0.07 * Math.sin(t * 15); });
  cam(w, [[0, EXIT[4]], [0.55, KH([-1.1, 1.6, 7.3], H(...FEN), 0.46, 58), 'out'], [on - 0.14, KH([-1.2, 1.6, 7.1], H(...FEN), 0.46, 58), 'linear'], [on + 0.18, KH([-1.6, 1.5, 7.05], H(-1.55, 3.15), 0.45, 58)], [at(82) - 0.22, KH([-1.55, 1.5, 7.05], H(-1.53, 3.15), 0.45, 58), 'linear'], [at(82) + 0.08, KH([-0.2, 1.5, 6.1], H(cx[0], cx[2]), 0.42, 55, -0.14), 'out'], [at(84) + 0.13, KH([-0.12, 1.5, 6.0], H(cx[0], cx[2]), 0.42, 55, -0.14), 'linear'], [at(86) + 0.06, KH([-1.3, 1.6, 7.0], H(...FEN), 0.46, 58)], [at(87) + 0.1, KH([-1.25, 1.6, 7.0], H(...FEN), 0.46, 58), 'linear'], [len, EXIT[5]]], { seed: 6 });
  story(w, s, { keys: [77, 82, 86], focus: [{ name: 'pink dryer', obj: () => d, words: [77, 79, 86], dt: 0.2, minArea: 0.006 }, { name: 'champion', obj: () => c.mesh, words: [82, 86], minArea: 0.06 }] }); void m;
  return w;
}
// ================================================================ beat 7: one bang, and a cough
function b7(s) {
  const { w, api, len, at, T } = begin(s, { at: [18, -7], r: 9 }); const bang = at(99);
  const c = person(w, CAST.champion, [CH7[0], 0, CH7[1]], { name: 'champion', keys: [[0, 'hold', 'smug', TC], [bang - 0.5, 'hold', 'happy', TC], [bang - 0.06, 'hold', 'shout', TC], [bang + 0.12, 'cheer', 'laugh', TC], [at(103), 'hips', 'smug', TR]] });
  const p = plunger(); p.position.set(CH7[0] + 0.05, 0, CH7[1] + 0.32); w.scene.add(p); w.onUpdate((t) => { p.userData.rod.position.y = 0.42 - 0.3 * sm(bang - 0.1, bang - 0.01, t); c.motion.lean = 0; c.pivot.scale.y = 1 - 0.07 * sm(bang - 0.14, bang - 0.03, t) * (1 - sm(bang + 0.04, bang + 0.14, t)); });
  const m1 = person(w, CAST.man1, [20.75, 0, -5.2], { name: 'jt-man1', keys: [[0, 'peek', 'worried', COF], [bang - 0.1, 'peek', 'scream', COF], [bang + 0.4, 'cheer', 'laugh', COF]] }); m1.motion.hop = { t0: bang + 0.45, every: 0.45, dur: 0.32, h: 0.12 };
  const blk = at(105) + 0.27, crew = [[CAST.control, 14.35, -5.05, [[0, 'hold', 'worried', SWQ], [at(105) - 0.05, 'stunned', 'scream', SWQ], [blk, 'stunned', 'stunned', BLK], [at(106) + 0.12, 'clutch', 'cry', BLK]], 'control'], [CAST.mechanic, 15.35, -4.95, [[0, 'raise', 'neutral', TR], [at(105) - 0.05, 'shrug', 'surprised', TR], [blk, 'shrug', 'stunned', BLK], [at(106) + 0.1, 'hips', 'sleepy', BLK]], 'mechanic']].map(([q, x, z, keys, name]) => person(w, q, [x, 0, z], { name, keys, show: (t) => t > 0.6 }));
  follow(w, s, steam({ at: (b, i) => (i % 5 ? [13.8 + 2.3 * hash(i, 4), 0.35 + 1.5 * hash(i, 5), -4.55 + 0.2 * hash(i, 6)] : [16.5 + 0.5 * (hash(i, 4) - 0.5), 1.75 + 0.4 * hash(i, 5), -6.9]), n: 130, rise: 0.7, spread: 0.3, size: 1.15, life: 0.6, color: '#15121a', opacity: 0.97, wind: [0.1, 0.15], seed: 103, on: (b) => (b > EV.soot + 0.02 && b < EV.soot + 0.24 ? 1 : 0) }));
  sobs(w, s, crew[0], (b) => (b > s.from + at(106) + 0.12 ? 1 : 0));
  const dv = driver(w, T, [[0, 'raise', 'happy', TR], [at(105) - 0.05, 'cheer', 'scream', TR], [blk, 'stunned', 'stunned', BLK], [at(106) + 0.05, 'raise', 'shout', BLK]]); w.onUpdate((t) => { dv.motion.lean = t > at(106) ? 0.07 * Math.sin(t * 27) : 0; dv.group.visible = t > 0.6; });
  w.onUpdate((t) => (t < 0.55 ? lightAt(w, [3, 3], 9) : lightAt(w, [18, -7], 8)));
  const PH = H(15.6, -5.4);  person(w, CAST.boss, [BOSS[0], BOSS[1], BOSS[2]], { name: 'boss', keys: [[0, 'cheer', 'shout', TC]], show: (t) => t < 0.8 });
  cam(w, [[0, EXIT[5]], [0.4, K([7.6, 2.2, 0.6], [16, 1.1, -3.5], 61)], [at(91) + 0.3, KH([16.4, 1.85, -0.8], H(...CH7), 0.42, 59, 0.82), 'out'], [bang - 0.12, KH([17.0, 1.6, -1.8], H(...CH7), 0.42, 59, 0.82), 'linear'], [bang + 0.1, KH([16.7, 1.95, -1.1], H(...CH7), 0.43, 62, 0.66), 'out'], [at(100) + 0.1, KH([16.75, 1.9, -1.1], H(...CH7), 0.43, 62, 0.66), 'linear'], [at(103) - 0.05, KH([17.4, 1.85, -0.7], PH, 0.45, 60)], [at(105) + 0.05, KH([17.1, 1.8, -0.5], PH, 0.46, 61), 'out'], [at(106) + 0.24, KH([17.0, 1.75, -0.7], PH, 0.47, 60), 'linear'], [len, EXIT[6]]], { seed: 7 });
  story(w, s, { keys: [91, 99, 103], focus: [{ name: 'small well', obj: () => api.sw, words: [93, 99], minArea: 0.01 }, { name: 'champion', obj: () => c.mesh, words: [93, 99], minArea: 0.05 }, { name: 'sooty crew', obj: () => crew[1].mesh, words: [106], dt: 0.15, minArea: 0.03 }], asserts: [{ name: 'small well is out after "bang"', fn: (t) => t < bang + 0.35 || !api.fireS.visible }] });
  return w;
}
// ================================================================ beat 8: the same monster
function b8(s) {
  const { w, api, len, at } = begin(s, { at: [25, 0], r: 10 });
  const A = [25.2, -0.85], B = [25.2, 0.72];
  const c = person(w, CAST.champion, [22.6, 0, -2.6], { name: 'champion', keys: [[0, 'walk', 'smug', TC], [0.74, 'hips', 'smug', TR], [at(116), 'stunned', 'surprised', { turn: 0.2, sweat: 1 }], [at(117), 'peek', 'scream', { turn: 0, sweat: 2 }]] }); march(w, c, [22.6, -2.6], A, -0.6, 0.74, { expr: 'smug', marks: TC, idle: 'walk', stepL: 0.6 });
  const m = person(w, CAST.mechanic, [22.4, 0, 2.5], { name: 'mechanic', keys: [[0, 'walk', 'neutral', DIRT], [0.78, 'hips', 'neutral', DIRT], [at(114) + 0.1, 'hips', 'angry', DIRT], [at(117) + 0.1, 'hips', 'angry', { turn: 0, sweat: 1, soot: true }]] }); march(w, m, [22.4, 2.5], B, -0.6, 0.78, { expr: 'neutral', marks: DIRT, idle: 'walk', stepL: 0.6 });
  smallWellMen(w, (t) => t < 0.34, true); driver(w, (t) => s.from + t, [[0, 'raise', 'shout', BLK]], { name: 'col-driver', show: (t) => s.from + t < JT });
  // the roar shakes everyone and rolls loose sand toward the lens
  w.onUpdate((t) => { const k = sm(at(117) - 0.1, at(117) + 0.15, t); c.motion.lean = 0.05 * k * Math.sin(t * 38); m.motion.lean = 0.018 * k * Math.sin(t * 33); });
  follow(w, s, steam({ at: (b, i) => [30 - 3 * hash(i, 4), 0.2, (hash(i, 3) - 0.5) * 9], n: 40, rise: 0.8, spread: 0.6, size: 0.8, life: 1.0, color: '#e6c298', opacity: 0.4, wind: [-2.4, 0], seed: 71, on: (b) => (b > s.from + at(117) - 0.15 ? 1 : 0) }));
  cam(w, [[0, EXIT[6]], [0.5, K([19.6, 1.45, -0.2], [46, 2.8, 0], 60)], [at(111), K([20.0, 1.35, 0], [46, 2.8, 0], 60), 'linear'], [at(114) + 0.02, KH([20.9, 1.25, 0], H(25.2, 0), 0.5, 60)], [at(116) - 0.1, KH([20.95, 1.2, 0], H(25.2, 0), 0.5, 60), 'linear'], [at(117) + 0.0, K([20.6, 0.95, 0], [46, 4.6, 0], 68)], [at(117) + 0.24, K([20.75, 1.0, 0], [46, 4.8, 0], 68), 'linear'], [len, EXIT[7], 'in']], { seed: 8 });
  story(w, s, { keys: [110, 114, 117], focus: [{ name: 'champion', obj: () => c.mesh, words: [114, 117], minArea: 0.02 }, { name: 'monster well', obj: () => api.mw, words: [117], minArea: 0.002 }] });
  return w;
}
// ================================================================ beat 9: out, and right back up
function b9(s) {
  const { w, api, len, at } = begin(s, { at: [41, 0], r: 10 }); const pants = at(136), run = at(137) + 0.12;
  const c = person(w, CAST.champion, [CH9[0], 0, CH9[1]], { name: 'champion', show: (t) => t > EV.bang - s.from, keys: [[0, 'peek', 'worried', TC], [EV.bang - s.from + 0.35, 'cheer', 'shout', TC], [at(122), 'cheer', 'laugh', TC], [EV.relight - s.from + 0.35, 'cheer', 'laugh', TL], [at(130) - 0.05, 'hips', 'smug', TL], [at(133), 'shrug', 'worried', TL], [pants, 'stunned', 'surprised', { turn: 0, sweat: 1 }], [pants + 0.28, 'cheer', 'scream', { turn: 0, sweat: 2, flush: 0.8 }]] });
  march(w, c, CH9, [41.6, 4.4], run, run + 0.75, { stepL: 0.55, walk: 'run', expr: 'scream', marks: { turn: 0, sweat: 2, flush: 0.8 }, idle: 'cheer', idleExpr: 'scream' }); const keys9 = c; void keys9;
  // march() rules the pose only while he runs; before that his own keys do
  { const last = w.updaters.pop(); w.onUpdate((t, ww) => { if (t > run) last(t, ww); else c.group.position.set(CH9[0], 0, CH9[1]); }); }
  seatFire(w, s, c, (T) => sm(s.from + pants - 0.05, s.from + pants + 0.2, T)); charHole(w, c, pants);
  const m1 = person(w, CAST.man1, [39.6, 0, -2.8], { name: 'jt-man1', keys: [[0, 'peek', 'scream', COF], [EV.bang - s.from + 0.5, 'cheer', 'laugh', COF], [EV.relight - s.from + 0.1, 'stunned', 'scream', COF], [EV.relight - s.from + 0.8, 'point', 'scream', COF]], show: (t) => t > at(126) });
  // the spark that runs along the oily sand to his seat
  const sp = littleFire(0.42, 12, (T) => (T > s.from + at(131) && T < s.from + pants + 0.12 ? 1 : 0), { w: 0.2 }), P0 = V(44.6, 0.02, 1.3), P1 = V(CH9[0] - 0.02, 0.02, CH9[1] - 0.12); w.scene.add(sp); w.onUpdate((t) => { const u = clamp01((t - at(131)) / (pants - at(131))); sp.position.lerpVectors(P0, P1, u); sp.position.z += 0.35 * Math.sin(u * 9) * (1 - u); sp.position.y = 0.02 + 0.45 * sm(0.93, 1, u); sp.userData.step(s.from + t); });
  const tr = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.24).rotateX(-Math.PI / 2), blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#160e0c', transparent: true, opacity: 0.7 })), 40), mx = new THREE.Matrix4(); w.scene.add(tr); w.onUpdate((t) => { const u0 = clamp01((t - at(131)) / (pants - at(131))); for (let i = 0; i < 40; i++) { const u = i / 40, k = u < u0 ? 1 : 0; mx.makeScale(k, k, k).setPosition(lerp(P0.x, P1.x, u), 0.022, lerp(P0.z, P1.z, u) + 0.35 * Math.sin(u * 9) * (1 - u)); tr.setMatrixAt(i, mx); } tr.instanceMatrix.needsUpdate = true; });
  // one drop of oil falls on the red steel
  const oil = M(new THREE.SphereGeometry(0.06, 12, 10).scale(1, 1.4, 1), SD('#0c0a0c', { roughness: 0.1 })); w.scene.add(oil); w.onUpdate((t) => { const u = t - (EV.relight - s.from - 0.34); oil.visible = u > 0 && u < 0.34; oil.position.set(46.38, 2.55 - 5.2 * u * u, 0.36); });
  const two = (dx = 0.55, p = [35.4, 1.7, 4.5], fov = 60, f = 0.42) => KH(p, H(...CH9), f, fov, dx);
  cam(w, [[0, EXIT[7]], [at(120) - 0.1, K([37.9, 1.9, 4.6], [46, 1.6, 0], 57), 'out'], [at(120) + 0.1, K([36.4, 2.15, 5.3], [46, 2.3, 0], 63), 'out'], [at(122) + 0.06, two()], [at(123) + 0.15, two(0.55, [35.5, 1.7, 4.45]), 'linear'], [at(125) + 0.08, K([43.9, 1.6, 2.9], [46, 1.35, 0], 54)], [at(127) - 0.16, K([44.2, 1.55, 2.5], [46, 1.4, 0], 54), 'linear'], [at(127) + 0.24, two(0.55, [35.2, 1.75, 4.6], 62)], [at(132), two(0.5, [35.3, 1.7, 4.55], 61), 'linear'], [at(135) + 0.1, two(0.25, [35.9, 1.45, 4.3], 60, 0.4), 'linear'], [pants + 0.08, two(0.05, [36.3, 1.3, 4.2], 60, 0.38), 'out'], [run + 0.12, two(0.1, [36.2, 1.3, 4.25], 60, 0.38), 'linear'], [len, EXIT[8]]], { seed: 9 });
  story(w, s, { keys: [120, 125, 127, 136], focus: [{ name: 'wellhead', obj: () => api.mw, words: [120, 125], minArea: 0.01 }, { name: 'champion', obj: () => c.mesh, words: [122, 130, 136], minArea: 0.05 }], asserts: [{ name: 'the fire is out between "clean" and "steel"', fn: (t) => t < at(122) + 0.1 || t > at(127) || !api.fire.visible }, { name: 'the fire is back after "lights"', fn: (t) => t < at(127) + 0.3 || api.fire.visible }] }); void m1;
  return w;
}
// ================================================================ beat 10: a river of water into the jet blast
function b10(s) {
  const { w, api, len, at, T } = begin(s, { at: [35, 2.5], r: 9 });
  const m = person(w, CAST.mechanic, [31, 0, 3.75], { name: 'mechanic', keys: [[0, 'raise', 'angry', SW], [at(147) - 0.12, 'point', 'shout', SW], [at(151), 'hips', 'angry', SW]] });
  const mWalk = [[30.4, 3.8], [34.3, 3.8]]; march(w, m, ...mWalk, 0.0, at(146) + 0.02, { stepL: 0.55, expr: 'angry', marks: SW, idle: 'walk' });
  driver(w, T, [[0, 'raise', 'shout', { turn: 0.3, soot: true, sweat: 2 }], [EV.light - s.from - 0.32, 'peek', 'scream', { turn: 0.3, soot: true, sweat: 2 }]], { show: (t) => t < EV.light - s.from - 0.16 });
  const ct = control(w, T, [[0, 'push', 'worried', { turn: 0.3, soot: true, sweat: 2 }], [EV.light - s.from - 0.1, 'push', 'scream', { turn: 0.3, soot: true, sweat: 2 }], [at(152), 'cheer', 'laugh', { turn: 0.3, soot: true, sweat: 1 }]]); w.onUpdate((t) => { ct.motion.lean = 0.05 * Math.sin(t * 31) * sm(at(147), at(147) + 0.2, t); });
  // dust under the tracks
  follow(w, s, steam({ at: (b, i) => onTank([-2.8 + 5.4 * hash(i, 3), 0.15, i % 2 ? 1.7 : -1.7], b), n: 34, rise: 0.7, spread: 0.35, size: 0.5, life: 1.2, color: '#e0ba8c', opacity: 0.42, wind: [-0.6, 0], seed: 73, on: (b) => (b < EV.water ? 1 : 0) }));
  const nz = onTank([1.7, 2.35, 0]);
  cam(w, [[0, EXIT[8]], [0.42, KH([34.6, 1.25, 7.9], H(31.3, 3.8), 0.42, 60, 1.08), 'out'], [at(143) + 0.1, KH([35.7, 1.2, 7.7], H(32.6, 3.8), 0.42, 59, 0.7)], [at(145) + 0.1, KH([36.8, 1.3, 7.5], H(33.8, 3.8), 0.42, 58, 0.6), 'linear'], [at(147) - 0.34, KH([37.0, 1.35, 7.5], H(34.1, 3.8), 0.42, 58, 0.6), 'linear'], [at(147) + 0.06, K([38.6, 2.5, 6.0], [nz[0] + 0.7, nz[1] - 0.05, nz[2]], 58)], [at(148) + 0.0, K([38.8, 2.5, 6.1], [nz[0] + 0.9, nz[1] - 0.05, nz[2]], 58), 'linear'], [at(149) + 0.14, K([39.3, 2.7, 6.8], [nz[0] + 2.4, nz[1], nz[2]], 62)], [at(151) + 0.2, K([39.5, 2.7, 6.9], [nz[0] + 3.0, nz[1], nz[2]], 62), 'linear'], [at(154) + 0.06, K([39.9, 2.6, 7.3], [44.8, 2.9, 0.2], 62)], [len, EXIT[9]]], { seed: 10 });
  story(w, s, { keys: [143, 147, 149, 154], focus: [{ name: 'tank', obj: () => api.tank, words: [143, 147], minArea: 0.15 }, { name: 'mechanic', obj: () => m.mesh, words: [143, 145], minArea: 0.03 }], asserts: [{ name: 'water runs after "river"', fn: (t) => t < at(149) + 0.4 || api.water(s.from + t) > 0.6 }] });
  return w;
}
/** The champion as the blast leaves him: hair straight back, a hole in his trousers. The wind comes from screen left. */
function blownMan(w, s, pos, keys, o = {}) { const c = person(w, CAST.champion, pos, { name: 'champion', keys, flip: true, ...o }); charHole(w, c); return c; }
// ================================================================ beat 11: the monster goes dark
function b11(s) {
  const { w, api, len, at } = begin(s, { at: [44, 1], r: 9 }); const wh = at(167) + 0.02;
  const Q = { turn: 0.35, sweat: 2, flush: 0.8 }, c = blownMan(w, s, [CH11[0], 0, CH11[1]], [[0, 'cheer', 'scream', Q], [wh, 'stunned', 'scream', NOHF], [wh + 0.55, 'stunned', 'stunned', NOH], [at(171) + 0.1, 'shrug', 'worried', NOH]], { show: (t) => t > at(165) + 0.05 }); c.motion.hop = { t0: 0, every: 0.36, dur: 0.3, h: 0.16 }; w.onUpdate((t) => { if (t > wh - 0.02) c.motion.hop = null; else c.motion.hop = { t0: 0, every: 0.36, dur: 0.3, h: 0.16 }; c.motion.lean = 0.22 * sm(wh, wh + 0.1, t) * (1 - sm(wh + 0.7, wh + 1.0, t)); });
  const h = hairBack(w, c, () => 0, wh); w.onUpdate((t) => { const k = Math.exp(-Math.max(0, t - wh) * 3); h.rotation.z = 0.12 * k * Math.sin((t - wh) * 34); h.scale.x = 1 + 0.1 * k; });
  seatFire(w, s, c, (T) => 1 - sm(s.from + wh, s.from + wh + 0.18, T));
  follow(w, s, steam({ at: () => tipOf(c.pivot, -0.1, 0.55, 0.1), n: 24, rise: 1.3, spread: 0.14, size: 0.24, life: 1.2, color: '#f4f2f4', opacity: 0.7, wind: [0.25, 0], seed: 77, on: (b) => (b > s.from + wh + 0.05 ? 1 - 0.6 * sm(s.from + wh + 0.8, s.from + len, b) : 0) }));
  driver(w, (t) => s.from + t, [[0, 'cheer', 'laugh', DIRT]], { name: 'col-driver', show: (t) => t > at(171) + 0.2 }); control(w, (t) => s.from + t, [[0, 'cheer', 'scream', DIRT]], { name: 'col-control', show: (t) => t > at(171) + 0.2 });
  const m = person(w, CAST.mechanic, [34.3, 0, 3.8], { name: 'mechanic', keys: [[0, 'hips', 'angry', SW], [at(170), 'shrug', 'happy', DIRT]], show: (t) => t > at(170) });
  cam(w, [[0, EXIT[9]], [at(157) + 0.06, K([40.6, 2.2, 7.7], [45.9, 4.4, 0], 65), 'out'], [at(159) + 0.1, K([40.9, 2.25, 7.7], [46.0, 4.3, 0], 64), 'linear'], [at(163) + 0.08, K([42.9, 1.95, 5.3], [46.0, 1.7, 0], 58)], [at(165) + 0.36, K([43.0, 1.9, 5.2], [46.0, 1.65, 0], 57), 'linear'], [wh + 0.04, KH([41.1, 1.55, 7.0], H(...CH11), 0.42, 57, 0.45)], [at(169) + 0.1, KH([41.0, 1.55, 7.1], H(...CH11), 0.42, 57, 0.45), 'linear'], [at(171) + 0.06, KH([40.3, 1.9, 7.9], H(...CH11), 0.46, 62, 0.6), 'out'], [len, EXIT[10]]], { seed: 11 });
  story(w, s, { keys: [157, 163, 167, 171], focus: [{ name: 'wellhead', obj: () => api.mw, words: [157, 163], minArea: 0.01 }, { name: 'champion', obj: () => c.mesh, words: [167, 169], dt: 0.2, minArea: 0.06 }], asserts: [{ name: 'the fire is out after "dark"', fn: (t) => t < at(171) + 0.05 || !api.fire.visible }] }); void m;
  return w;
}
// ================================================================ beat 12: nine wells in 43 days
function b12(s) {
  const { w, api, len, at, T } = begin(s, { at: [34, 3], r: 9 });
  const br = onTank([-1.72, 0, 2.05]), m = person(w, CAST.mechanic, br, { name: 'mechanic', flip: true, keys: [[0, 'lift', 'happy', DTR], [at(187), 'lift', 'neutral', DTR], [at(189) + 0.12, 'lift', 'laugh', DTR]] }), b = brush(); m.hold(b, { hand: 'lift', z: 0.08 }); const r0 = b.rotation.z; w.onUpdate((t) => { const k = t > at(187) - 0.2 && t < at(189) + 0.05 ? Math.sin(t * 30) : 0; b.rotation.z = r0 + 0.25 * k; });
  const c = control(w, T, [[0, 'cheer', 'scream', DIRT], [at(176) + 0.3, 'cheer', 'laugh', DIRT], [at(183), 'clutch', 'cry', DIRT], [at(191), 'cheer', 'laugh', DIRT]], { name: 'col-control' }); sobs(w, s, c, (x) => (x > s.from + at(183) && x < s.from + at(191) ? 1 : 0));
  const d = driver(w, T, [[0, 'cheer', 'laugh', DIRT], [at(180), 'wave', 'happy', DIRT], [at(188), 'cheer', 'laugh', DIRT]], { name: 'col-driver' }); for (const [q, p] of [[c, 0], [d, 1]]) q.motion.hop = { t0: p * 0.2, every: 0.55, dur: 0.36, h: 0.09 };
  person(w, CAST.mechanic, [CAKE[0] - 0.2, 0, CAKE[1] - 0.72], { name: 'col-mechanic', behind: true, show: (t) => t > at(193) + 0.1, keys: [[0, 'hold', 'happy', DIRT]] });
  const CR = api.crate.position;
  cam(w, [[0, EXIT[10]], [at(175) + 0.02, K([34.4, 2.2, 10.5], [33.0, 1.95, 1.8], 62), 'out'], [at(183) - 0.36, K([32.4, 2.3, 10.5], [33.5, 1.95, 1.8], 62), 'linear'], [at(183) + 0.05, K([35.2, 1.45, 8.8], [CR.x + 0.05, 0.62, CR.z], 57)], [at(186) + 0.05, K([34.2, 1.4, 8.1], [CR.x + 0.02, 0.55, CR.z], 57), 'linear'], [at(189) + 0.02, K([32.3, 1.75, 6.6], [31.6, 1.3, 3.0], 58)], [at(192) + 0.02, K([32.2, 1.75, 6.5], [31.6, 1.3, 3.0], 58), 'linear'], [at(193) + 0.06, K([34.7, 1.4, 7.9], [CR.x + 0.05, 0.5, CR.z], 53)], [at(194) + 0.05, K([34.8, 1.4, 7.9], [CR.x + 0.1, 0.5, CR.z], 53), 'linear'], [len, EXIT[11]]], { seed: 12 });
  story(w, s, { keys: [175, 183, 189, 193], focus: [{ name: 'tank', obj: () => api.tank, words: [176, 180], minArea: 0.2 }, { name: 'KUWAIT 1991 crate', obj: () => api.crate, words: [183, 185], minArea: 0.06 }, { name: 'ninth mark', obj: () => api.tank.userData.marks[8], words: [189], minArea: 0.001 }, { name: 'day counter', obj: () => api.board, words: [193], dt: 0.1, minArea: 0.05 }] });
  return w;
}
// ================================================================ beat 13: a birthday candle
function b13(s) {
  const { w, api, len, at } = begin(s, { at: [37.4, 4], r: 5 }); const [cx, cz] = CAKE, puff = at(200);
  const m = person(w, CAST.mechanic, [cx - 0.2, 0, cz - 0.72], { name: 'mechanic', behind: true, keys: [[0, 'hold', 'happy', DIRT], [at(198), 'hold', 'smug', DIRT], [puff - 0.3, 'hold', 'surprised', DIRT], [puff, 'hold', 'sleepy', DIRT], [at(203) + 0.2, 'hold', 'happy', DIRT]] });
  w.onUpdate((t) => { m.pivot.scale.x = 1 + 0.05 * sm(puff - 0.35, puff - 0.05, t) * (1 - sm(puff, puff + 0.5, t)); });
  const pals = [[CAST.driver, -1.14, 'driver', 0], [CAST.control, 0.96, 'control', 0.12]].map(([q, dx, name, dt]) => { const p = person(w, q, [cx + dx, 0, cz - 0.95], { name, behind: true, keys: [[0, 'hold', 'happy', dx < 0 ? DTR : DTL], [puff - 0.2, 'hold', 'surprised', dx < 0 ? DTR : DTL], [at(203) + 0.25 + dt, 'cheer', 'laugh', DIRT]] }); w.onUpdate((t) => { p.group.visible = t > at(198) + 0.22; }); p.motion.hop = { t0: at(208) + dt, every: 0.5, dur: 0.34, h: 0.1 }; return p; });
  const wk = api.wick, FL = [wk[0], wk[1] + 0.02, wk[2]];
  cam(w, [[0, EXIT[11]], [at(198) + 0.04, K([cx + 0.0, 1.28, cz + 1.5], [FL[0] - 0.12, FL[1] + 0.02, FL[2]], 50)], [puff - 0.05, K([cx - 0.02, 1.27, cz + 1.42], [FL[0] - 0.12, FL[1] + 0.03, FL[2]], 49), 'linear'], [puff + 0.14, K([cx - 0.05, 1.24, cz + 1.2], [FL[0] - 0.1, FL[1] + 0.04, FL[2]], 50), 'out'], [at(206) - 0.02, K([cx - 0.14, 1.33, cz + 1.02], [FL[0] - 0.15, FL[1] + 0.06, FL[2]], 50), 'linear'], [at(208) + 0.14, KH([cx - 0.2, 1.5, cz + 4.0], H(cx - 0.1, cz - 0.8), 0.42, 58)], [at(210), KH([cx - 0.15, 1.55, cz + 4.1], H(cx - 0.1, cz - 0.8), 0.42, 58), 'linear'], [len, EXIT[12]]], { seed: 13 });
  story(w, s, { keys: [198, 200, 208], focus: [{ name: 'candle', obj: () => api.drum, words: [198, 200], minArea: 0.1 }, { name: 'mechanic', obj: () => m.mesh, words: [200, 208], minArea: 0.08 }], asserts: [{ name: 'the candle is out after "flame"', fn: (t) => t < at(203) + 0.25 || !api.candle.visible }] }); void pals;
  expertAt(w, s, (t) => t > at(210) + 0.05);
  return w;
}
/** The expert and his calendar (beats 13 to 15). */
const RIP = W(219);
function expertAt(w, s, show = () => true) {
  const T = (t) => s.from + t, e = person(w, CAST.expert, [EXP[0], 0, EXP[1]], { name: 'expert', show, keys: [[-1, 'hold', 'smug', TC], [W(214) - s.from, 'hold', 'shout', TC], [W(217) - s.from, 'hold', 'smug', TC], [RIP - s.from - 0.02, 'hold', 'surprised', TC], [RIP - s.from + 0.45, 'hold', 'scream', { turn: 0.3, sweat: 1 }], [W(227) - s.from, 'hold', 'stunned', TC], [W(230) - s.from, 'hold', 'cry', TC]] });
  const c = calendar(); e.hold(c, { hand: 'hold', z: 0.1, scale: 0.86 }); w.onUpdate((t) => { c.userData.show(T(t) > RIP + 0.55); c.rotation.z = T(t) > RIP && T(t) < RIP + 0.7 ? 0.05 * Math.sin(t * 50) : 0; }); return { e, c };
}
// ================================================================ beat 14: every last one
const LANDP = W(233) + 0.1;
/** The torn pages: they rip off one by one and blow away; the last one sails to the champion's face. On film time. */
function pages(w, s) {
  const kinds = ['yrs', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER'], g = new THREE.PlaneGeometry(0.74, 0.6, 6, 4), base = g.attributes.position.array.slice();
  kinds.forEach((k, i) => { const m = M(g.clone(), pageMat(k), true, false), t0 = RIP + 0.065 * i, v = [1.6 + 1.6 * hash(i, 3), 2.7 + 1.9 * hash(i, 4), 0.9 * (hash(i, 5) - 0.75)]; w.scene.add(m); w.onUpdate((t) => { const u = s.from + t - t0; m.visible = u > 0 && u < 3.2; if (!m.visible) return; m.position.set(EXP[0] + v[0] * u + 0.5 * u * u, 0.9 + v[1] * u - 0.25 * u * u, EXP[1] + 0.15 + v[2] * u); m.rotation.set(u * (2 + 2 * hash(i, 6)), u * 2.4 + i, u * (1.5 + hash(i, 7))); const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, 0.12 * Math.sin(base[j * 3] * 6 + u * 14 + i)); p.needsUpdate = true; m.geometry.computeVertexNormals(); }); });
}
function lastPage(w, s, card) {
  const g = new THREE.PlaneGeometry(0.62, 0.5, 8, 6), base = g.attributes.position.array.slice(), m = M(g, pageMat('yrs'), true, false); w.scene.add(m); const T0 = W(228) + 0.1, A = V(EXP[0], 1.3, EXP[1] + 0.3), PE = LANDP + 0.32; after(w, (t) => { const T = s.from + t, u = clamp01((T - T0) / (LANDP - T0)); m.visible = T > T0; if (!m.visible) return; const B = card ? V(...tipOf(card.pivot, 0.02, 1.34, 0.07)) : V(CH15[0], 1.34, CH15[1] + 0.07), M1 = V((A.x + B.x) / 2, 2.6, A.z + 1.9);
    if (T < LANDP) { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; m.position.set(A.x * a + M1.x * b + B.x * c, A.y * a + M1.y * b + B.y * c, A.z * a + M1.z * b + B.z * c); const k = 1 - sm(0.8, 1, u); m.rotation.set(5 * u * k, w.camera.rotation.y * (1 - k) + 6 * u * k, 4 * u * k); } else { const v = Math.max(0, T - PE); m.position.copy(B); m.quaternion.copy(w.camera.quaternion); if (v > 0) { m.position.x -= 0.9 * v; m.position.y = Math.max(0.03, B.y - 0.2 * v - 3.0 * v * v); m.position.z += 0.5 * v; m.rotateX(-1.5 * Math.min(1, v * 1.8)); } }
    const p = m.geometry.attributes.position, wv = T < LANDP ? 0.1 : 0.03; for (let j = 0; j < p.count; j++) p.setZ(j, wv * Math.sin(base[j * 3] * 7 + T * 16)); p.needsUpdate = true; m.geometry.computeVertexNormals(); }); return m;
}
function b14(s) {
  const { w, api, len, at } = begin(s, { at: [44, 4], r: 9 }); const { e } = expertAt(w, s); pages(w, s); lastPage(w, s);
  endPair(w, (t) => t > at(230) - 0.05);
  const crews = [[47.3, 0.6], [48.9, 1.3], [50.6, -2.6], [52.2, -1.9], [54.8, -6.9], [57.0, -6.4]].map(([x, z], i) => { const c = person(w, CAST[`crew${i}`], [x, 0, z], { name: `col-crew${i}`, keys: [[0, 'hips', 'worried', SWQ], [at(222) - 0.1 + i * 0.05, i % 2 ? 'cheer' : 'wave', 'shout', TC], [at(226) + i * 0.06, 'cheer', i % 3 ? 'laugh' : 'happy', TC]], show: (t) => t > at(219) }); c.motion.hop = { t0: at(224) + i * 0.09, every: 0.5, dur: 0.36, h: 0.16 }; return c; });
  cam(w, [[0, EXIT[12]], [at(218), KH([40.55, 1.55, 7.7], H(...EXP), 0.4, 56, 0.05), 'linear'], [at(219) + 0.08, KH([39.6, 1.5, 8.6], H(...EXP), 0.45, 61, 0.35), 'out'], [at(220) - 0.05, KH([39.7, 1.6, 8.7], H(...EXP), 0.47, 61, 0.45), 'linear'], [at(221) + 0.02, KH([39.75, 1.65, 8.7], H(...EXP), 0.47, 61, 0.45), 'linear'], [at(223) + 0.02, K([43.4, 1.75, 6.6], [56, 2.3, -8], 63)], [at(224), K([43.7, 1.8, 6.3], [56, 2.6, -8], 64), 'linear'], [at(226) + 0.1, K([43.4, 2.0, 6.4], [57, 3.6, -7.5], 67)], [at(229) + 0.08, KH([40.1, 1.6, 8.3], H(...EXP), 0.4, 55, -0.1)], [at(230) - 0.02, KH([40.0, 1.62, 8.4], H(...EXP), 0.4, 55, -0.15), 'linear'], [len, EXIT[13]]], { seed: 14 });
  story(w, s, { keys: [219, 223, 229], focus: [{ name: 'expert', obj: () => e.mesh, words: [212, 218, 229], minArea: 0.06 }, { name: 'crews', obj: () => crews[2].mesh, words: [223], minArea: 0.002 }], asserts: [{ name: 'every well is out after "all"', fn: (t) => s.from + t < Math.max(...api.wellOut) + 0.4 || api.clear(s.from + t) > 0.3 }] });
  return w;
}
// ================================================================ beat 15: straight back, pink hair dryer in hand
function b15(s) {
  const { w, len, at } = begin(s, { at: [34.7, 4], r: 7 }); const peel = LANDP + 0.32 - s.from, cb = at(235) + 0.05, spring = at(237) + 0.04, cough = at(242) + 0.02;
  const N = { turn: 0.35, hair: 'none', soot: true }, NB = { turn: 0.1, hair: 'none', soot: 2 };
  const c = blownMan(w, s, [CH15[0], 0, CH15[1]], [[0, 'stunned', 'stunned', N], [peel - 0.1, 'raise', 'angry', N], [cb, 'raise', 'worried', N], [spring, 'raise', 'sad', N], [at(239) - 0.06, 'hold', 'sad', N], [cough - 0.14, 'hold', 'surprised', N], [cough + 0.09, 'hold', 'stunned', NB], [WORDS[243].end - s.from + 0.05, 'hold', 'cry', NB]]);
  const up = (t) => (t < spring ? 0.92 * sm(cb, spring - 0.05, t) : Math.exp(-(t - spring) * 5) * 0.55 * Math.cos((t - spring) * 26)); hairBack(w, c, up);
  const cm = comb(); c.pivot.add(cm); w.onUpdate((t) => { const v = t > peel && t < at(239) - 0.08; cm.visible = v; const a = 1.25 * up(t); cm.position.set(-0.385, 1.36, 0.05); cm.rotation.z = 0.5 - 0.55 * a; });
  const d = dryer(); c.hold(d, { hand: 'hold', z: 0.1, scale: 0.82 }); d.rotation.set(0, 0, -0.95); w.onUpdate((t) => { const v = t > at(239) - 0.06, k = sm(at(239) - 0.06, at(239) + 0.12, t); d.visible = v; for (const f of c.fists) f.visible = v; d.position.set(0.14, lerp(0.6, 0.8, k), 0.1); d.position.x += t > cough - 0.1 && t < cough + 0.15 ? 0.015 * Math.sin(t * 90) : 0; });
  follow(w, s, steam({ at: () => tipOf(d, -0.42, 0.24, 0), n: 70, rise: 1.3, spread: 0.4, size: 0.85, life: 0.42, color: '#17141a', opacity: 0.94, wind: [0.0, 0.08], seed: 79, on: (b) => (b > s.from + cough - 0.05 && b < s.from + cough + 0.06 ? 1 : 0) }));
  const m = person(w, CAST.mechanic, [CH15[0] - 0.8, 0, CH15[1] - 0.12], { name: 'mechanic', keys: [[0, 'hips', 'smug', TR], [spring + 0.1, 'hips', 'happy', TR], [at(239), 'pointer', 'smug', TR], [cough + 0.15, 'pointer', 'laugh', TR]] }); w.onUpdate((t) => { m.motion.lean = t > cough + 0.15 ? 0.03 * Math.sin(t * 20) : 0; });
  sobs(w, s, c, (b) => (b > WORDS[243].end + 0.05 ? 1 : 0)); lastPage(w, s, c); expertAt(w, s, (t) => t < 0.35);
  const C = H(...CH15), last = WORDS[243].end - s.from;
  cam(w, [[0, EXIT[13]], [at(233) + 0.06, KH([34.50, 1.5, 9.1], C, 0.42, 57, -0.15), 'out'], [cb, KH([34.40, 1.5, 8.9], C, 0.42, 57, -0.15), 'linear'], [spring + 0.08, KH([34.10, 1.45, 8.6], C, 0.42, 60, -0.18), 'out'], [at(239) - 0.12, KH([34.15, 1.45, 8.6], C, 0.42, 60, -0.18), 'linear'], [at(239) + 0.12, KH([34.20, 1.4, 8.45], C, 0.41, 60, -0.18), 'out'], [last + 0.03, KH([34.25, 1.4, 8.4], C, 0.41, 60, -0.18), 'linear'], [len, KEND]], { seed: 15 });
  story(w, s, { keys: [233, 237, 239], focus: [{ name: 'champion', obj: () => c.mesh, words: [234, 237, 243], dt: 0.15, minArea: 0.08 }, { name: 'pink dryer', obj: () => d, words: [240, 243], dt: 0.15, minArea: 0.008 }] });
  return w;
}

const BEATS = [[0, b1, 'wide'], [23, b2], [34, b3], [46, b4], [54, b5, 'wide'], [73, b6], [88, b7], [107, b8, 'wide'], [118, b9], [139, b10], [156, b11], [172, b12, 'wide'], [195, b13], [212, b14, 'wide'], [231, b15]].map(([word, build, size]) => ({ word, build, size }));
const SHOTS = onWords(WORDS, BEATS, { tail: 0.9 });
void END; void JT; void tankPose;
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
