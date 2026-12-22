// "The Office That Turned With Everyone Inside": 14 beats on the voice's story words (storyboard.md, 67-second cut), one camera round one street corner.
// Every beat builds the same corner (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = beat n+1's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { Card, film, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { B, ballAt, bigRuler, bld, brassArrow, burst, city, clamp01, CUP, curve, cyl, dayBoard, hash, jack, lerp, loc, lunchWagon, M, MAP, noRay, order, pushPole, rideU, ridePos, rod, SD, siteTable, sm, snail, soupBowl, spray, steam, steelRoller, TAU, tinMug, TL, toyOffice, toyTower, track, V, whiteCup, wor } from './props.js';
import WORDS from './words.js';

const W = (i) => WORDS[i].start, END = WORDS[219].end, F3 = B.F3, HDZ = B.D / 2;

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  arch: { id: 'to-arch', body: '#cfae7c', pattern: ['tie', 'collar', 'buttons'], tie: '#2f6f5a', hat: 'fedora', hatColor: '#7f8a94', hatBand: '#39404a', glasses: 'round', hair: 'part', hairColor: '#5a3a22', skin: '#f3cfab' },
  boss: { id: 'to-boss', body: '#efe6d2', pattern: ['stripes', 'suspenders'], patternColor: 'rgba(70,100,150,0.42)', accent: '#a8382c', hair: 'bald', hairColor: '#c2541f', mustache: 'handlebar', skin: '#f8cbab' },
  boss2: { id: 'to-boss2', body: '#efe6d2', pattern: ['stripes'], patternColor: 'rgba(70,100,150,0.42)', hair: 'bald', hairColor: '#c2541f', mustache: 'handlebar', skin: '#f8cbab' },
  helper: { id: 'to-help', body: '#7f9a68', pattern: ['suspenders', 'collar'], accent: '#4a3a2a', hat: 'cap', hatColor: '#9a8560', hair: 'tuft', hairColor: '#c88a3a', skin: '#f8d8b8' },
  clerk: { id: 'to-clerk', body: '#5f7296', pattern: ['vest', 'tie'], tie: '#b8402c', hair: 'part', hairColor: '#2a1a14', glasses: 'square', skin: '#f4ccaa' },
  op1: { id: 'to-op1', body: '#e6b84e', pattern: ['buttons', 'collar'], hair: 'bob', hairColor: '#6a3a1e', skin: '#f7d6b6' },
  op2: { id: 'to-op2', body: '#d8707c', pattern: ['buttons', 'collar'], hair: 'curls', hairColor: '#2a1c18', skin: '#c98e66' },
  op3: { id: 'to-op3', body: '#6aa88c', pattern: ['buttons', 'collar'], hair: 'bob', hairColor: '#c88a3a', glasses: 'round', skin: '#fbdcc4' },
  op4: { id: 'to-op4', body: '#8f76b8', pattern: ['buttons', 'collar'], hair: 'curls', hairColor: '#a84e22', skin: '#f3cba8' },
  foreman: { id: 'to-fore', body: '#4d6488', pattern: ['vest', 'belt'], hat: 'cap', hatColor: '#34465e', mustache: 'chevron', hairColor: '#4a3020', skin: '#e8b088' },
  man1: { id: 'to-man1', body: '#a8553c', pattern: ['suspenders'], accent: '#3a2a22', hat: 'cap', hatColor: '#5a4a3a', hairColor: '#3a2418', skin: '#eab48c' },
  man2: { id: 'to-man2', body: '#d9c79a', pattern: ['suspenders', 'stripes'], accent: '#4a5a7a', hat: 'cap', hatColor: '#6a7a5a', beard: 'full', hairColor: '#7a4a26', skin: '#f2c8a4' },
  man3: { id: 'to-man3', body: '#5f8a94', pattern: ['suspenders'], accent: '#5a3a22', hat: 'cap', hatColor: '#8a5a3a', hairColor: '#1e1614', skin: '#a8704a' },
  manager: { id: 'to-mgr', body: '#4c4c60', pattern: ['vest', 'tie'], tie: '#a83a4a', hat: 'tophat', hatColor: '#2c2c36', hatBand: '#a83a4a', mustache: 'pencil', hairColor: '#8a8078', skin: '#f6d0ae' },
  doorman: { id: 'to-door', body: '#8c3a42', pattern: ['epaulettes', 'buttons'], hat: 'captain', hatColor: '#8c3a42', hairColor: '#d8d0c4', mustache: 'walrus', skin: '#f0c09a' },
  cook: { id: 'to-cook', body: '#fbf6ea', pattern: ['apron', 'buttons'], hat: 'chef', hatColor: '#ffffff', hairColor: '#3a2418', mustache: 'pencil', skin: '#eab48c' },
  walk1: { id: 'to-w1', body: '#6a5a4a', pattern: ['buttons', 'scarf'], accent: '#d8a030', hat: 'fedora', hatColor: '#4a3a30', hair: 'part', skin: '#f2c8a4' },
  walk2: { id: 'to-w2', body: '#4a7a8a', pattern: ['buttons', 'scarf'], accent: '#c8402c', hair: 'bob', hairColor: '#8a4a22', skin: '#fbdcc4' },
};
const TL_ = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 };

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 60) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top; dx shifts the aim sideways (metres, + = right). */
const KH = (pos, head, frac, fov = 58, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov); };
/** The same in building metres at film time T. */
const LB = (T, p, l, fov = 60) => K(wor(T, p), wor(T, l), fov);
const HEAD = 1.36;
const keyCam = (keys, o) => keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), o);
function cam(w, keys, { wobble = 0.1, seed = 1 } = {}) { w.cameraFn = keyCam(keys, { wobble, seed }); }
/** A camera that lives inside the office: keys in building metres, carried along while it slides. */
function camInside(w, s, keys, { seed = 1 } = {}) { const f = keyCam(keys, { wobble: 0 }), v = V(0, 0, 0); w.cameraFn = (t, c) => { const T = s.from + t, p = f.pose(t), a = wor(T, p.pos.toArray()), b = wor(T, p.look.toArray()), y = bld(T).y; c.position.set(a[0], a[1] - y, a[2]); c.up.set(0, 1, 0); c.lookAt(v.set(b[0], b[1] - y, b[2])); c.rotateY(0.0012 * Math.sin(t * 2.7 + seed)); c.rotateX(0.0012 * Math.sin(t * 3.2 + seed + 3)); if (c.fov !== p.fov) { c.fov = p.fov; c.updateProjectionMatrix(); } }; }
const toLocal = (T, k) => K(loc(T, k.pos), loc(T, k.look), k.fov);
/** Set a face and let the body feel it: a sob wobbles and runs tears, a scream trembles, a laugh shakes the shoulders. */
function act(c, t, pose, expr, marks = TC) {
  const cry = c.crying = expr === 'cry', a = cry ? 0.03 * Math.sin(t * 25) : expr === 'scream' ? 0.022 * Math.sin(t * 47) : expr === 'laugh' ? 0.028 * Math.sin(t * 21) : 0;
  c.motion.lean = a + (c.leanBy || 0); c.set(pose, cry && Math.floor(t * 8) % 2 ? 'cry2' : expr, cry ? { ...marks, tears: 1 + (Math.floor(t * 9) % 3) } : marks);
}
function tearDrops(w, c) {
  const n = 12, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#a6e4ff', fog: false }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.raycast = () => {}; c.pivot.add(m);
  w.after.push((T) => { m.visible = !!c.crying; if (!m.visible) return; for (let i = 0; i < n; i++) { const u = (T / 0.62 + i / n + 0.4 * hash(i, 3)) % 1, sd = i % 2 ? 1 : -1, s = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5) * (0.7 + 0.6 * hash(i, 5)); mx.compose(V(sd * (0.15 + u * (0.28 + 0.3 * hash(i, 4))), 1.36 + 0.95 * u - 2.5 * u * u, 0.1 + 0.05 * hash(i, 6)), q, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; });
}
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted, optional lip sync. `at` is a world point, or building metres with `ride`. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false, flip = false, ride = false, sob = false, extra = false } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name: name || look.id })).at(...(ride ? wor(from, pos) : pos));
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind; c.extra = extra; c.local = pos; if (flip) c.pivot.scale.x = -1; if (behind && c.contact) c.contact.visible = false;
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; } if (ride) { const p = wor(from + t, c.local); c.group.position.set(p[0], p[1], p[2]); } act(c, t, k[1], expr, k[3] || TC); });
  if (sob || keys.some((k) => k[2] === 'cry')) tearDrops(w, c);
  return c;
}
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'angry', stress = {} }) {
  for (let i = i0; i <= i1; i++) { const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end); if (tc < w.start || tc >= end) continue; const n = { '"11,000': 4 }[w.w] || Math.max(1, (w.w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start); return (u * n) % 1 < 0.62 ? (stress[i] || open) : closed; }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** Real steps between two points: the feet move only inside each step, planted between them. */
function march(w, c, [x0, z0], [x1, z1], t0, t1, { stepL = 0.55, expr = 'neutral', marks = TC, walk = 'walk', after } = {}) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.round(d / stepL)), T = (t1 - t0) / steps;
  w.onUpdate((t) => { const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, moving = t > t0 && k < steps, n = t <= t0 ? 0 : moving ? k + sm(0.1, 0.9, f) : steps, u = clamp01(n / steps); c.group.position.x = lerp(x0, x1, u); c.group.position.z = lerp(z0, z1, u); if (moving) { c.pivot.scale.x = k % 2 ? -1 : 1; act(c, t, walk, expr, marks); } else if (t >= t1) { c.pivot.scale.x = 1; if (after) after(t); } });
}
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.asserts = asserts; w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.3))) })); };
/** Headset: band, ear pads, a horn at the mouth. */
function headset(c) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#241f22' }), br = new THREE.MeshBasicMaterial({ color: '#c89a3c' }); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.352, 0.013, 8, 36, Math.PI * 0.94).rotateZ(Math.PI * 0.03).translate(0, 1.36, 0.015), m)); for (const x of [-0.345, 0.345]) g.add(new THREE.Mesh(cyl(0.06, 0.06, 0.05, 0, 0, 0, 18).rotateX(Math.PI / 2).translate(x, 1.35, 0.03), m), new THREE.Mesh(cyl(0.03, 0.03, 0.055, 0, 0, 0, 14).rotateX(Math.PI / 2).translate(x, 1.35, 0.032), br)); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.345, 1.33, 0.04), V(0.3, 1.16, 0.07), V(0.16, 1.1, 0.08)]), 12, 0.009, 6), m), new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.05, 14).rotateZ(-1.2).translate(0.14, 1.115, 0.08), br)); g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); c.pivot.add(g); return c; }
/** Point a hand-held stick at a world target (runs after the cards are posed). */
function aim(w, c, prop, [hx, hy], target) { w.after.push((T) => { const t = target(T); if (!t) return; c.pivot.updateWorldMatrix(true, false); const l = c.pivot.worldToLocal(V(...t)), d = V(l.x - hx, l.y - hy, 0); prop.position.set(hx, hy, 0.07); prop.rotation.set(0, 0, Math.atan2(d.x, -d.y)); const len = Math.hypot(d.x, d.y); prop.userData.reach = len; }); }

/** The corner plus everything all beats share on film time: the boss's mug on the hood, the site table, who cheers. */
function world(s, o = {}) {
  const w = new World(), T = (t) => s.from + t, api = city(w, T, { at: o.at, r: o.r, inside: o.inside ?? true, mood: (t) => (t > TL.q1 - 0.1 ? 1 : 0) });
  const mug = tinMug(); w.scene.add(mug); api.mug = mug; api.mugHidden = o.mugHidden || (() => false);
  api.steps.push((t) => { mug.visible = !api.mugHidden(t); if (t > TL.hit) return; const j = t - W(44) - 0.03, up = j > 0 && j < 0.46 ? 0.34 * 4 * (j / 0.46) * (1 - j / 0.46) : 0; mug.position.set(MAP.mug[0], MAP.mug[1] + up, MAP.mug[2]); mug.rotation.set(up * 0.5, -0.7, up * 0.7); mug.userData.shake(t, t < TL.hook1 + 0.4 ? 1 : 0.12); });
  const tb = siteTable(); tb.position.set(4.2, 0, -1.62); w.scene.add(tb); api.table = tb;
  return [w, api];
}
/** The people of the third floor at their posts: four operators at the board, a typist, the clerk with his cup. mode 'work' | 'ride' | 'calls'. */
const CLERK = [4.88, F3 - 0.42, 3.12];
function staff(w, s, { ops = [0, 1, 2, 3], clerk = [[0, 'hold', 'worried', TL_]], opKeys, front = false, clerkAt = CLERK, star = false, seen } = {}) {
  const spots = front ? [[-4.05, 3.72], [-2.05, 3.72], [-0.02, 3.72], [2.02, 3.72]] : [[-5.0, -2.75], [-2.9, -2.75], [-0.85, -2.75], [1.25, -2.75]], looks = [CAST.op1, CAST.op2, CAST.op3, CAST.op4], D = [[[0, 'point', 'happy', TR]], [[0, 'hold', 'laugh', TL_]], [[0, 'point', 'shout', TR]], [[0, 'raise', 'surprised', TL_]]];
  const O = ops.map((i) => headset(person(w, looks[i], [spots[i][0], F3 - (front ? 0.12 : 0.26), spots[i][1]], { name: `op${i + 1}`, from: s.from, ride: true, behind: true, extra: true, keys: opKeys ? opKeys[i] : D[i] })));
  const c = clerk ? person(w, CAST.clerk, clerkAt, { name: 'clerk', from: s.from, ride: true, behind: true, extra: !star, keys: clerk }) : null; if (seen) w.onUpdate((t) => { for (const q of [...O, c]) if (q) q.group.visible = seen(t); }); return { O, c };
}
/** Talking operators: mouths and hands change at each one's own pace. */
const chat = (len, seed, set = [['point', 'shout', TR], ['hold', 'happy', TL_], ['point', 'laugh', TR], ['hold', 'shout', TL_]]) => Array.from({ length: Math.ceil(len / 0.42) + 1 }, (_, k) => { const q = set[Math.floor(hash(k, seed) * set.length)]; return [Math.max(0, (k - hash(k, seed + 9) * 0.6) * 0.42), ...q]; });
const chats = (len) => [0, 1, 2, 3].map((i) => chat(len, 11 + i * 7));

// ================================================================ where people stand
const ARCH1 = [8.75, 0, 0.55], BOSS2 = [1.2, 0, 6.72], HELP2 = [-2.05, 0, 6.62], BOSS3 = [3.92, 0, 7.42], ARCH4 = [7.72, 0, -0.95], ROLL0 = [8.75, 0.1, -1.05], ROLL1 = [9.02, 0.1, -2.62], BOSS9 = [-3.4, 0, 0.6], HELP9 = [-1.5, 0, -0.62], BOSS12 = [-2.5, 0, 11.9], BOSS14 = [-1.2, 0, 9.95], FORE7 = [6.72, 0, -1.45];
const at3 = (p, y = HEAD) => [p[0], (p[1] || 0) + y, p[2]];
const LAST = MAP.truck[1] + 0.8;

// ================================================================ the camera route; EXIT[n] = beat n+1's first key
const EXIT = [
  LB(W(25), [2.75, F3 + 1.12, 2.35], [4.62, F3 + 0.86, 3.12], 58),                      // 1 -> 2 the clerk and his cup
  K([-0.55, 1.62, 3.0], [-1.4, 1.22, 7.3], 58),                                          // 2 -> 3 the ruined sign and the helper
  K([6.3, 1.55, 6.0], [9.0, 0.95, -1.6], 60),                                             // 3 -> 4 after the crumpled order
  K([8.55, 0.82, 0.55], [8.95, 0.28, -2.3], 56),                                          // 4 -> 5 the flat order
  K([3.85, 2.5, 2.2], [3.82, 2.3, -2.4], 60),                                             // 5 -> 6 rising from the table
  K([6.9, 3.4, 2.5], [6.72, 1.7, -1.5], 60),                                              // 6 -> 7 falling with the coffee
  K([9.34, 0.36, -1.98], [9.36, 0.1, -2.68], 42),                                         // 7 -> 8 the ruler
  LB(W(131), [2.0, F3 + 1.55, 4.75], [3.7, F3 + 0.95, 2.9], 60),                          // 8 -> 9 backing out of the window
  K([-2.1, 2.05, 5.5], [-2.45, 1.9, -2.0], 60),                                           // 9 -> 10 the brick wall
  LB(W(166), [0.95, F3 + 1.5, 9.9], [1.0, F3 + 1.25, 0], 60),                              // 10 -> 11 the switchboard windows
  K([-1.55, 1.64, 4.2], [-2.5, 1.32, 11.9], 58),                                          // 11 -> 12 past the architect
  K([0.95, 7.0, 11.6], [0.8, 4.2, 0], 62),                                                // 12 -> 13 behind the ball
  K([1.7, 6.3, 3.9], [-12.5, 7.2, -9.4], 58),                                             // 13 -> 14 there it is
];

// ================================================================ beat 1: a whole office building, turned sideways
function b1(s) {
  const at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [5, -1], r: 21 }); void api;
  const a = person(w, CAST.arch, ARCH1, { name: 'architect', keys: [[0, 'cheer', 'happy', TL_], [0.5, 'raise', 'happy', TL_], [0.85, 'cheer', 'happy', TR], [1.25, 'wave', 'smug', TR], [1.65, 'cheer', 'happy', TL_], [2.4, 'wave', 'happy', TR]] });
  const flags = ['#d8402f', '#d8402f'].map((c, i) => { const g = new THREE.Group(); g.add(M(rod([0, -0.12, 0], [0, 0.44, 0], 0.012), SD('#c89a5c'))); const f = M(new THREE.PlaneGeometry(0.36, 0.26).translate(0.19, 0.3, 0), SD(c, { side: THREE.DoubleSide })); g.add(noRay(f)); a.pivot.add(g); const sd = i ? 1 : -1; w.after.push((T) => { const p = a.pose, h = p === 'cheer' ? [sd * 0.4, 1.47] : p === 'raise' ? [sd * 0.38, 1.38] : sd > 0 ? [0.397, 1.4] : [-0.19, 0.67]; g.position.set(h[0], h[1], 0.05); g.rotation.z = -sd * (0.35 + 0.45 * Math.sin(T * 9 + i)); g.scale.x = sd; }); return g; }); void flags;
  // the wrecking crew below, on "knock it down"
  person(w, CAST.boss, [-1.85, 0, 6.75], { name: 'boss', extra: true, keys: [[0, 'hips', 'angry', TR], [at(12) - 0.12, 'pushL', 'laugh', TL_], [at(14) + 0.2, 'hips', 'smug', TR]] }); person(w, CAST.helper, [-4.35, 0, 6.6], { name: 'helper', extra: true, keys: [[0, 'push', 'happy', TR], [at(12), 'raise', 'scream', TR]] });
  // the crew pushing at the wall
  for (const [i, l, x] of [[0, CAST.man1, 5.4], [1, CAST.man2, 3.6], [2, CAST.man3, 1.7]]) person(w, l, [x, 0, HDZ + 1.7 + 0.2 * i], { name: `crew${i}`, from: s.from, ride: true, extra: true, keys: [[0, 'push', 'angry', { turn: 0.45, sweat: 1 }], [1.1 + 0.2 * i, 'push', 'shout', { turn: 0.45, sweat: 1, flush: 0.4 }], [2.0 + 0.2 * i, 'push', 'angry', { turn: 0.45, sweat: 2, flush: 0.4 }]] });
  staff(w, s, { seen: (t) => t > 5.7, opKeys: chats(9), clerk: [[0, 'hold', 'worried', TL_], [at(21), 'clutch', 'worried', TL_], [at(23) + 0.1, 'hold', 'worried', { turn: -0.45, sweat: 1 }]] });
  person(w, CAST.walk2, [1.7, F3 - 0.3, -0.75], { name: 'typist', from: s.from, ride: true, behind: true, extra: true, keys: chat(9, 41, [['hold', 'happy', TL_], ['hold', 'neutral', TR]]) });
  const L = (T, p, l, f) => LB(T, p, l, f);
  cam(w, [[0, K([2.5, 1.65, 10.3], [8.6, 5.0, -9], 62)], [0.42, K([3.7, 1.62, 8.1], [9.0, 2.7, -5], 62), 'linear'], [at(3) - 0.02, KH([7.5, 1.72, 4.2], at3(ARCH1), 0.4, 62, 0.35)], [at(4) + 0.5, K([12.6, 8.6, 6.2], [8.6, 9.6, -6.2], 70)], [at(8) + 0.12, K([20.5, 15.5, 15.5], [7.6, 11.2, -8.2], 75)], [at(9) + 0.5, K([19.9, 15.7, 14.9], [7.2, 11.2, -8.2], 74), 'linear'], [at(12) + 0.02, K([12.2, 12.6, 4.4], [-2.9, 0.75, 6.6], 36)], [at(14) + 0.1, K([11.2, 12.3, 4.2], [-2.8, 0.8, 6.6], 37), 'linear'], [at(17) + 0.12, K([5.6, 12.8, 5.2], [5.9, 12.9, -4.8], 60)], [at(20) + 0.12, L(6.4, [-1.9, F3 + 1.6, 6.3], [-1.8, F3 + 1.3, -2.8], 60)], [at(21) + 0.42, L(7.2, [-1.7, F3 + 1.55, 1.9], [0.4, F3 + 1.05, -2.6], 60)], [at(24) + 0.02, L(8.2, [2.55, F3 + 1.16, 2.2], [4.62, F3 + 0.86, 3.12], 58)], [s.to - s.from, EXIT[0], 'linear']], { seed: 1 });
  story(w, s, { keys: [3, 4, 8, 12, 17, 20, 24], focus: [{ name: 'architect', obj: () => a.mesh, words: [3], dt: 0.15, minArea: 0.04 }, { name: 'the office', obj: () => api.office, words: [4, 8], dt: 0.1, minArea: 0.3 }] });
  return w;
}
// ================================================================ beat 2: the boss spits out his coffee
/** The spat coffee on the sign and the street, and the painter's pot (beats 2 and 3). */
function puddle(w, api) {
  const jet = spray({ from: [BOSS2[0] - 0.12, 1.2, BOSS2[2] - 0.14], t0: W(31), t1: W(31) + 0.36, n: 170, dir: [-1, 0.2, 0.3], speed: 5.2, cone: 0.3, size: 0.026, wall: { axis: 'z', v: 7.29, y0: 0.9, y1: 1.85 }, seed: 5, spot: 0.05 }); api.step(jet);
  const pot = new THREE.Group(); pot.add(M(cyl(0.11, 0.1, 0.18, 0, 0.09, 0, 20), SD('#b8bcc4', { metalness: 0.6, roughness: 0.35 })), M(cyl(0.1, 0.1, 0.01, 0, 0.175, 0, 20), SD('#8a2018'))); pot.position.set(-2.5, 0, 6.5); w.scene.add(pot);
}
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [1.5, 3], r: 15, mugHidden: () => true });
  staff(w, s, { seen: (t) => t < 0.75, opKeys: chats(1), clerk: [[0, 'hold', 'worried', { turn: -0.45, sweat: 1 }]] });
  const b = person(w, CAST.boss, BOSS2, { name: 'boss', keys: [[0, 'point', 'smug', TR], [at(30) - 0.22, 'lift', 'smug', TR], [at(30) + 0.05, 'lift', 'surprised', TR], [at(31) - 0.02, 'stunned', 'shout', TR], [at(34) + 0.1, 'stunned', 'stunned', TR]] }), mg = tinMug(); b.pivot.add(mg);
  w.after.push(() => { const p = b.pose, sip = p === 'lift', q = p === 'point' ? [0.4, 0.98] : sip ? [0.2, 1.0] : [0.36, 0.63]; mg.position.set(q[0], q[1], 0.12); mg.rotation.set(0, 0, sip ? 0.7 : p === 'stunned' ? -0.9 : 0); });
  const h = person(w, CAST.helper, HELP2, { name: 'helper', keys: [[0, 'pushL', 'happy', TL_], [at(31) + 0.22, 'pushL', 'stunned', TL_], [at(33), 'clutch', 'scream', TL_], [at(34) + 0.12, 'clutch', 'cry', TL_]] });
  { const br = new THREE.Group(); br.add(M(rod([0, -0.13, 0], [0, 0.1, 0], 0.011), SD('#c89a5c')), M(cyl(0.018, 0.026, 0.09, 0, 0.14, 0, 10), SD('#8a2018'))); h.pivot.add(br); br.position.set(-0.4, 0.95, 0.08); br.rotation.z = 0.7; w.after.push((T) => { const t = T - s.from; br.visible = t < at(33); br.position.y = 0.95 + 0.03 * Math.sin(T * 14) * (t < at(31) ? 1 : 0); });  }
  puddle(w, api); w.onUpdate((t) => { b.extra = h.extra = t < 0.85; });
  // coffee: out of his mouth, across the wet paint, down in drips
  api.step(steam({ at: () => [BOSS2[0] - 0.5, 1.15, BOSS2[2] + 0.1], n: 14, rise: 0.2, spread: 0.3, size: 0.35, life: 0.5, color: '#c89a6a', opacity: 0.3, wind: [-0.8, 0.2], seed: 9, on: (T) => sm(W(31), W(31) + 0.08, T) * (1 - sm(W(31) + 0.3, W(31) + 0.6, T)) }));
  const T0 = s.from; cam(w, [[0, EXIT[0]], [0.3, LB(T0, [3.0, F3 + 1.45, 3.0], [3.9, F3 + 0.5, 9.0], 60)], [0.52, LB(T0, [3.7, F3 + 1.5, 5.0], [3.2, 3.6, 13.0], 60), 'linear'], [at(29) + 0.12, KH([1.75, 1.72, 2.9], at3(BOSS2), 0.42, 58)], [at(31) + 0.02, KH([1.6, 1.7, 3.35], at3(BOSS2), 0.42, 57), 'linear'], [at(32) + 0.06, KH([1.55, 1.7, 3.4], at3(BOSS2), 0.42, 57, 0.25), 'linear'], [at(33) + 0.12, K([-0.85, 1.62, 2.9], [-1.42, 1.24, 7.3], 58)], [len, EXIT[1], 'linear']], { seed: 2 });
  story(w, s, { keys: [29, 31, 34], focus: [{ name: 'boss', obj: () => b.mesh, words: [30, 31], dt: 0.05, minArea: 0.1 }, { name: 'sign', obj: () => api.truck.userData.sign, words: [34], dt: 0.2, minArea: 0.06 }, { name: 'helper crying', obj: () => h.mesh, words: [34], dt: 0.3, minArea: 0.05 }] });
  return w;
}
// ================================================================ beat 3: you can't park an office like a car
const THROW = [W(44) + 0.42, W(45) + 0.3];
const orderAt = (T) => { const u = clamp01((T - THROW[0]) / (THROW[1] - THROW[0])), a = [BOSS3[0] + 0.35, 1.25, BOSS3[2] - 0.2], b = [8.98, 0.09, -2.12]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 2.6 * u * (1 - u), lerp(a[2], b[2], u)]; };
function paper(w, api) { const o = order(); w.scene.add(o); api.steps.push((T) => { const { ball, sheet } = o.userData, fl = T > W(53) - 0.12, u = T - THROW[1], p = orderAt(T); o.visible = T > THROW[0] - 0.75; if (T < THROW[0]) { o.position.set(BOSS3[0] + 0.32, 0.86, BOSS3[2] - 0.12); o.visible = T > THROW[0] - 0.3; } else o.position.set(p[0], p[1] + (u > 0 ? 0.14 * Math.abs(Math.sin(u * 13)) * Math.exp(-u * 6) : 0), p[2] - 0.12 * sm(0, 0.4, u)); ball.visible = !fl; sheet.visible = fl; ball.rotation.set(T * 9 * (u < 0.3 ? 1 : 0), T * 7 * (u < 0.3 ? 1 : 0), 0); if (fl) { o.position.y = 0.012; o.rotation.y = -0.15; } else o.rotation.y = 0; }); return o; }
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [4, 1], r: 17 });
  { const h0 = person(w, CAST.helper, HELP2, { name: 'helper', extra: true, keys: [[0, 'clutch', 'cry', TL_]] }); void h0; }
  const b = person(w, CAST.boss, BOSS3, { name: 'boss', from: s.from, speak: { words: [35, 44], closed: 'angry', stress: { 35: 'scream', 39: 'shout', 44: 'scream' } }, keys: [[0, 'cheer', 'stunned', TC], [at(37) - 0.04, 'point', 'angry', { turn: 0.45, flush: 0.35 }], [at(39) - 0.06, 'hold', 'angry', { turn: 0, flush: 0.45 }], [at(44) - 0.14, 'cheer', 'angry', { turn: -0.3, flush: 0.55 }], [at(44) + 0.02, 'pushL', 'angry', { turn: -0.45, flush: 0.6 }], [THROW[0] - s.from - 0.3, 'hold', 'angry', TR], [THROW[0] - s.from, 'point', 'shout', { turn: 0.45, flush: 0.6 }]] });
  // he steers an invisible wheel on "park an office"
  b.leanBy = 0; w.onUpdate((t) => { const on = t > at(39) - 0.06 && t < at(44) - 0.14; b.leanBy = on ? 0.11 * Math.sin((t - at(39)) * 9.5) : 0; });
  const wh = new THREE.Group(); wh.add(M(new THREE.TorusGeometry(0.21, 0.014, 8, 36), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.55 }), false, false)); b.pivot.add(noRay(wh)); wh.position.set(0, 0.86, 0.1); w.after.push((T) => { const t = T - s.from; wh.visible = t > at(39) - 0.05 && t < at(44) - 0.14; wh.children[0].raycast = () => {}; wh.rotation.z = 1.4 * Math.sin((t - at(39)) * 9.5); });

  puddle(w, api); rollerCrew(w, s, api); paper(w, api);
  cam(w, [[0, EXIT[1]], [at(35) + 0.36, KH([4.1, 1.74, 4.55], at3(BOSS3), 0.42, 58)], [at(37) + 0.05, KH([5.15, 1.72, 4.95], at3(BOSS3), 0.42, 58), 'linear'], [at(39) + 0.1, KH([6.75, 1.68, 7.0], at3(BOSS3), 0.44, 58)], [at(43), KH([5.0, 1.5, 10.2], at3(BOSS3), 0.49, 61, 0.42)], [at(44) + 0.36, KH([4.8, 1.5, 10.1], at3(BOSS3), 0.49, 60, 0.42), 'linear'], [len, EXIT[2], 'in']], { seed: 3 });
  story(w, s, { keys: [35, 39, 43], focus: [{ name: 'boss', obj: () => b.mesh, words: [36, 39, 43], dt: 0.12, minArea: 0.12 }] });
  return w;
}
// ================================================================ beat 4: the architect just slides another roller under the wall
/** The architect with his pole, his roller, the foreman and a nervous crewman (seen from beat 3 on). */
function rollerCrew(w, s, api) {
  const roll = steelRoller(); w.scene.add(roll); const rk = (T) => sm(W(48) - 0.05, W(50) + 0.1, T) * 0.72 + sm(W(51), W(53) + 0.12, T) * 0.28; api.steps.push((T) => { const k = rk(T); roll.position.set(lerp(ROLL0[0], ROLL1[0], k), 0.1, lerp(ROLL0[2], ROLL1[2], k)); roll.rotation.set(-k * 16, 0.17, 0, 'YXZ'); });
  const a = person(w, CAST.arch, ARCH4, { name: 'architect', keys: [[0, 'push', 'neutral', TR], [(W(48) - s.from) - 0.05, 'push', 'smug', TR], [(W(53) - s.from) + 0.2, 'push', 'blink', TR]] }), pole = pushPole(1.55); a.hold(pole, { hand: 'push' }); for (const f of a.fists) f.position.z = 0.16; aim(w, a, pole, [0.36, 0.92], (T) => { const u = sm(W(53) + 0.14, W(54) - 0.1, T); return [roll.position.x - 0.1 - 1.9 * u, 0.12 + 0.3 * u, roll.position.z + 0.3 + 0.5 * u]; }); w.onUpdate((t) => { const T = s.from + t, k = rk(T); a.leanBy = -0.1 * Math.sin(clamp01(k) * Math.PI); });
  person(w, CAST.foreman, [10.35, 0, -1.0], { name: 'foreman', keys: [[0, 'hips', 'neutral', TL_], [(W(50) - s.from), 'point', 'happy', TL_], [(W(53) - s.from) - 0.02, 'hips', 'laugh', TL_]], flip: false }); person(w, CAST.man1, [6.1, 0, -2.9], { name: 'crew', extra: true, keys: [[0, 'hold', 'worried', TR], [(W(50) - s.from), 'peek', 'scream', TR], [(W(53) - s.from) + 0.15, 'raise', 'surprised', TR]] });
  if (s.to <= W(45) + 0.01) for (const c of w.cards.slice(-3)) c.extra = true;
  return { a, roll };
}
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [7, -3], r: 13 }); paper(w, api);
  const { a, roll } = rollerCrew(w, s, api);
  api.step(steam({ at: () => [8.98, 0.05, -2.5], n: 10, rise: 0.35, spread: 0.4, size: 0.3, life: 0.6, color: '#f0dcb8', opacity: 0.4, wind: [0.2, 0.3], seed: 19, on: (T) => sm(W(53) - 0.05, W(53) + 0.03, T) * (1 - sm(W(53) + 0.2, W(53) + 0.6, T)) }));
  cam(w, [[0, EXIT[2]], [at(48) - 0.02, K([8.45, 1.45, 2.75], [8.25, 0.98, -1.5], 60), 'out'], [at(50), K([8.55, 1.25, 2.3], [8.3, 0.86, -1.7], 60), 'linear'], [at(52) - 0.12, K([8.55, 1.2, 2.15], [8.32, 0.82, -1.7], 60), 'linear'], [at(53) + 0.0, K([8.6, 0.86, 0.62], [8.95, 0.3, -2.3], 56)], [len, EXIT[3], 'linear']], { seed: 4 });
  story(w, s, { keys: [48, 53], focus: [{ name: 'architect', obj: () => a.mesh, words: [48, 50], dt: 0.05, minArea: 0.1 }, { name: 'roller', obj: () => roll, words: [50], dt: 0.05, minArea: 0.01 }] });
  return w;
}
// ================================================================ beat 5: a bigger office, or the boss smashes the old one
/** The toy lot on the site table, on film time. */
function toys(w, api) {
  const TY = 0.885, zt = -1.62, old = toyOffice(), tow = toyTower(), spare = toyOffice(), pens = new THREE.Group(); for (const dx of [-0.07, 0.07]) pens.add(M(cyl(0.012, 0.012, 0.24, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(dx, 0.012, 0), SD('#e8b030'))); w.scene.add(old, tow, spare, pens); api.toys = [old, tow, spare, pens];
  const HIT = W(75) + 0.05; api.steps.push((T) => {
    const p = sm(W(64) - 0.02, W(64) + 0.28, T), x = lerp(4.16, 4.58, p), wob = sm(W(67), W(70), T) * (T < HIT ? 1 : 0), fl = T > HIT; old.position.set(x, TY + 0.024, zt + 0.12); old.rotation.set(0, 0.12, 0.17 * wob * Math.sin((T - W(67)) * 11)); old.position.x += 0.035 * wob * Math.sin((T - W(67)) * 11); pens.position.set(x, TY, zt + 0.12); pens.rotation.y = 0.12; pens.visible = !fl; const q = fl ? Math.max(0, 1 - (T - HIT) / 0.05) : 1; old.scale.set(1 + 0.75 * (1 - q), lerp(0.09, 1, q), 1 + 0.75 * (1 - q)); if (fl) { old.position.y = TY; old.rotation.z = 0; }
    const d = sm(W(63) - 0.35, W(64) + 0.02, T), jp = fl ? 0.09 * Math.max(0, Math.sin((T - HIT) * 12)) * (T < HIT + 0.27 ? 1 : 0) : 0; tow.position.set(4.1, lerp(1.75, TY, d * d) + jp, zt + 0.02); tow.rotation.y = -0.1; tow.visible = T > W(57);
    const g = sm(W(77) - 0.22, W(77) + 0.1, T); spare.visible = T > W(77) - 0.24; spare.position.set(lerp(3.3, 3.62, g), lerp(1.12, TY, g), zt + 0.2); spare.rotation.y = 0.2; });
  return { old, tow, TY, zt, HIT };
}
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [5, -2], r: 11 }); paper(w, api); { const r = steelRoller(); r.position.set(...ROLL1); r.rotation.y = 0.17; w.scene.add(r); }
  const { old, tow, TY, zt, HIT } = toys(w, api);
  const mg = person(w, CAST.manager, [3.55, 0, -2.42], { name: 'manager', behind: true, keys: [[0, 'wave', 'happy', TR], [at(59), 'point', 'happy', TR], [at(63) - 0.35, 'lift', 'smug', TR], [at(64), 'point', 'laugh', TR], [at(66) + 0.02, 'hold', 'worried', TR], [at(70) - 0.1, 'peek', 'worried', { turn: 0.45, sweat: 1 }], [HIT - s.from, 'clutch', 'scream', { turn: 0.45, sweat: 2 }], [at(77) + 0.15, 'stunned', 'surprised', TL_]] });
  const b = person(w, CAST.boss, [4.95, 0, -2.42], { name: 'boss', behind: true, keys: [[0, 'hips', 'smug', TL_], [at(66), 'hips', 'happy', TL_], [at(71), 'cheer', 'happy', TL_], [at(75) - 0.2, 'cheer', 'shout', TL_], [HIT - s.from, 'pushL', 'laugh', TL_], [at(77) + 0.2, 'pushL', 'stunned', TL_]] }); w.onUpdate((t) => { b.group.visible = mg.group.visible = true; });
  const a = person(w, CAST.arch, [2.72, 0, -2.2], { name: 'architect', behind: true, keys: [[0, 'carry', 'blink', TR], [at(77) - 0.3, 'point', 'smug', TR], [at(78) + 0.05, 'hips', 'smug', TR]] }); w.onUpdate((t) => { a.group.position.x = lerp(1.2, 2.72, sm(at(75) + 0.25, at(77) - 0.25, t)); a.group.visible = t > at(75) + 0.2; a.extra = t < at(77); });
  api.step(burst({ at: [4.58, TY + 0.02, zt + 0.12], T0: HIT, n: 26, dir: [0, 0.1], seed: 23, colors: ['#b5563a', '#fff0c8', '#e8b030', '#5a2a1c'], star: false, reach: 0.2, lift: 0.32, puff: 0, size: 0.022 }));
  cam(w, [[0, EXIT[3]], [at(57) + 0.05, K([4.5, 2.05, 1.9], [4.25, 1.02, -1.9], 60)], [at(61), K([4.3, 1.95, 1.6], [4.25, 1.04, -1.9], 60), 'linear'], [at(64) + 0.06, K([4.1, 1.72, 1.15], [4.25, 1.08, -1.9], 60)], [at(70) + 0.02, K([4.95, 1.6, 1.0], [4.4, 1.05, -1.9], 60)], [at(75) - 0.02, K([4.8, 1.62, 0.85], [4.4, 1.05, -1.9], 60), 'linear'], [at(75) + 0.22, K([4.65, 1.88, 1.25], [4.35, 1.03, -1.9], 60), 'out'], [at(77) + 0.12, K([3.75, 1.8, 2.3], [3.78, 0.98, -1.9], 61)], [len, EXIT[4], 'in']], { seed: 5 });
  story(w, s, { keys: [57, 64, 75, 77], focus: [{ name: 'the new tower', obj: () => tow, words: [64], dt: 0.2, minArea: 0.02 }, { name: 'the toy office', obj: () => old, words: [67, 75], dt: 0.1, minArea: 0.004 }] });
  return w;
}
// ================================================================ beat 6: every morning he rides his wrecking ball past the windows
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [3, -3], r: 15, mugHidden: () => true }); api.office.userData.pane = 1;
  api.office.traverse((o) => { if (o.name === 'white-cup') o.visible = false; });
  // the table party stays below while the lens leaves them; the foreman walks up under the ball
  { toys(w, api); paper(w, api); const pp = [person(w, CAST.manager, [3.55, 0, -2.42], { name: 'manager', behind: true, extra: true, keys: [[0, 'stunned', 'surprised', TL_]] }), person(w, CAST.boss, [4.95, 0, -2.42], { name: 'boss0', behind: true, extra: true, keys: [[0, 'pushL', 'stunned', TL_]] }), person(w, CAST.arch, [2.72, 0, -2.2], { name: 'architect', behind: true, extra: true, keys: [[0, 'hips', 'smug', TR]] })], fm = person(w, CAST.foreman, FORE7, { name: 'foreman', extra: true, keys: [[0, 'hips', 'neutral', TR], [at(94) + 0.3, 'raise', 'surprised', TR]] }); w.onUpdate((t) => { for (const p of pp) p.group.visible = t < 0.95; fm.group.visible = t > at(88); }); w.after.push((T) => { for (const o of api.toys) o.visible = o.visible && T < s.from + 0.95; }); }
  const P1 = [at(84) + 0.12, at(84) + 0.34, at(85) + 0.05, at(86) - 0.02].reverse(), ps = P1.map((t0, i) => [[0, 'point', ['happy', 'laugh', 'shout', 'happy'][i], TR], [t0 - 0.28, 'raise', 'scream', i % 2 ? TL_ : TR], [t0 + 0.42, 'clutch', 'scream', TC], [at(88) + 0.05 + 0.03 * i, 'wave', 'sleepy', i % 2 ? TL_ : TR], [at(92) + 0.3, 'point', 'happy', TR]]);
  const { O, c } = staff(w, s, { front: true, opKeys: ps, clerkAt: [4.06, F3 - 0.14, 3.72], clerk: [[0, 'hold', 'worried', TL_], [at(82) + 0.1, 'hold', 'scream', { turn: -0.45, sweat: 1 }], [at(84), 'hold', 'worried', { turn: -0.45, sweat: 1 }], [at(92), 'hold', 'scream', { turn: -0.45, sweat: 2 }], [at(94) + 0.05, 'hold', 'cry', { turn: -0.45 }]] });
  { const cp = whiteCup({ steps: api.steps }); cp.scale.setScalar(1.25); c.pivot.add(cp); cp.position.set(0, 0.82, 0.1); }
  // on the way back they lift their cups together without looking
  O.forEach((o, i) => { const cp = whiteCup({ steps: api.steps }); cp.scale.setScalar(1.15); o.pivot.add(cp); w.after.push((T) => { cp.visible = o.pose === 'wave'; cp.position.set(0.397, 1.37 + 0.03 * Math.sin((T - W(88)) * 8 + i * 0.2), 0.08); }); });
  const b = person(w, CAST.boss, [0, 0, 0], { name: 'boss', from: s.from, speak: { words: [89, 94], closed: 'smug', stress: { 91: 'laugh', 94: 'scream' } }, behind: true, keys: [[0, 'hang', 'laugh', TL_], [at(84), 'hang', 'shout', TL_], [at(86), 'hang', 'laugh', TL_], [at(88), 'hang', 'smug', TR], [at(94) + 0.22, 'hang', 'surprised', TR]] }), mg = tinMug(); b.pivot.add(mg); if (b.contact) b.contact.visible = false;
  w.onUpdate((t) => { const T = s.from + t, q = ballAt(T), v = (rideU(T + 0.03) - rideU(T - 0.03)) / 0.06, r = V(1, 0, 0).applyQuaternion(w.camera.quaternion); b.extra = t < 1.05; b.leanBy = Math.asin(Math.max(-0.5, Math.min(0.5, rideU(T) / 13))); void v; b.group.position.set(q.p[0] + r.x * 0.37, q.p[1] + 0.79, q.p[2] + r.z * 0.37); });
  w.after.push((T) => { const t = T - s.from, k = sm(at(94) - 0.02, at(94) + 0.16, t); mg.position.set(0.366, 0.98 + 0.02 * Math.sin(T * 5), 0.1); mg.rotation.z = 0.12 * Math.sin(T * 4) + 1.15 * k; });
  const mouth = (T) => { const q = ballAt(T).p; return [q[0] + 0.62, q[1] + 0.79 + 1.0, q[2] + 0.12]; }; api.step(spray({ from: mouth, t0: W(94) + 0.04, t1: W(94) + 0.44, n: 110, dir: [-0.5, 0.4, 0.55], speed: 1.5, cone: 0.7, size: 0.028, floor: 0, seed: 31, spot: 0.07 }));
  const ck = (T, dy = 1.62, dz = 4.7, f = 60, ly = 1.32) => { const q = ballAt(T).p, n = [-Math.sin(bld(T).th), Math.cos(bld(T).th)]; return K([q[0] + n[0] * dz, q[1] + dy, q[2] + n[1] * dz], [q[0] + n[0] * -0.2, q[1] + ly, q[2] + n[1] * -0.2], f); };
  cam(w, [[0, EXIT[4]], [at(82) + 0.16, ck(26.1, 1.7, 5.0)], [at(84), ck(W(84)), 'linear'], [at(86) - 0.05, ck(W(86)), 'linear'], [at(88) + 0.05, ck(W(88) + 0.05, 1.6, 4.4)], [at(90), ck(W(90) + 0.1, 1.5, 3.9)], [at(92), ck(W(92) + 0.1, 1.5, 3.6), 'linear'], [at(94) + 0.02, ck(W(94) + 0.1, 1.4, 3.5)], [at(94) + 0.26, ck(W(94) + 0.3, 1.0, 3.8, 60, 0.9), 'linear'], [len, EXIT[5], 'linear']], { seed: 6 });
  story(w, s, { keys: [82, 86, 88, 94], focus: [{ name: 'boss on the ball', obj: () => b.mesh, words: [83, 86, 90, 93], dt: 0.1, minArea: 0.1 }, { name: 'the ball', obj: () => api.crane.userData.ball, words: [84, 91], dt: 0.05, minArea: 0.05 }] });
  return w;
}
// ================================================================ beat 7: men pump the jacks, less than half an inch at a time
const ROW = [2.45, 1.05, -0.35, -1.75, -3.15].map((z) => [B.W / 2 + 1.25, z]);
const PUMPS = [W(100) + 0.12, W(102) + 0.16, W(105) + 0.0, W(107) - 0.05, W(107) + 0.5, W(107) + 1.05, TL.n1 + 0.02, TL.n2 + 0.02, TL.n2 + 0.7];
/** 0 = the bar is up, 1 = pressed down; each stroke lands on its time. */
const pump = (T) => { let k = 0; for (const p of PUMPS) k = Math.max(k, sm(p - 0.17, p, T) * (1 - sm(p + 0.12, p + 0.34, T))); return k; };
/** The ruler, the red arrow on the beam and the snail (beats 7 and 8 see the same close-up). */
function ruler(w, api) {
  const r = bigRuler(), P0 = wor(34.4, [6.6, 0, 4.8]); r.position.set(P0[0] - r.userData.zeroX, 0, P0[2] + 0.045); w.scene.add(r); const ar = new THREE.Group(); ar.add(brassArrow(), M(rod([0, 0.08, 0], [0, 0.32, -0.02], 0.008), SD('#5a1c14'))); w.scene.add(ar); api.steps.push((T) => { const p = wor(T, [6.6, 0, 4.8]); ar.position.set(p[0], 0.122, p[2] + 0.03); });
  const sn = snail(); sn.scale.setScalar(0.92); w.scene.add(sn); const x0 = P0[0] + 0.115; api.steps.push((T) => { const g = 0.255 * sm(33.9, 36.5, T) + 0.004 * Math.sin(T * 7); sn.position.set(x0 - g, 0.121, P0[2] + 0.025 + 0.018); sn.rotation.y = 0; sn.scale.x = 0.92 * (1 + 0.06 * Math.sin(T * 7)); sn.userData.eyes.rotation.y = 2.5 * sm(TL.n2 + 0.1, TL.n2 + 0.35, T); }); return { r, sn };
}
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [9, -3], r: 15 });
  staff(w, s, { front: true, ops: [2, 3], opKeys: [0, 1, 2, 3].map(() => [[0, 'point', 'happy', TR]]), clerkAt: [4.06, F3 - 0.14, 3.72], clerk: [[0, 'hold', 'cry', TL_]] });
  const fm = person(w, CAST.foreman, FORE7, { name: 'foreman', keys: [[0, 'raise', 'surprised', TR], [0.16, 'clutch', 'angry', TR], [0.34, 'point', 'shout', { turn: 0.45, flush: 0.5 }], [at(99), 'point', 'shout', { turn: 0.45, flush: 0.7 }]] });
  api.step(spray({ from: [FORE7[0], 3.6, FORE7[2] + 0.05], t0: W(95) - 0.1, t1: W(95) + 0.12, n: 60, dir: [0, -1, 0], speed: 5, cone: 0.09, size: 0.03, floor: () => 1.72, seed: 33, stain: false })); api.step(spray({ from: [FORE7[0], 1.74, FORE7[2] + 0.08], t0: W(95) + 0.06, t1: W(95) + 0.24, n: 70, dir: [0, 1, 0.25], speed: 2.0, cone: 1.1, size: 0.022, floor: 0, seed: 34, spot: 0.045 }));
  const looks = [CAST.man1, CAST.man2, CAST.man3, { ...CAST.man1, id: 'to-man4', body: '#c89a4c', hatColor: '#4a4a5a', skin: '#c98a60' }, { ...CAST.man2, id: 'to-man5', body: '#8a9a6a', beard: 'goatee', hatColor: '#7a5a3a' }], F = [['shout', 'angry'], ['laugh', 'shout'], ['angry', 'scream'], ['sad', 'worried'], ['shout', 'laugh']];
  ROW.forEach(([x, z], i) => { const m = person(w, looks[i], [x, 0, z], { name: `jack${i + 1}`, from: s.from, ride: true, keys: [[0, 'peek', 'angry', TL_]] }), j = jack(); w.scene.add(j); m.local = [x, 0, z];
    w.onUpdate((t) => { const T = s.from + t, k = pump(T - 0.015 * i); act(m, t, k > 0.5 ? 'hold' : 'peek', F[i][k > 0.35 ? 0 : 1], { turn: -0.3, sweat: 1 + (i % 2), flush: 0.25 + 0.35 * (k > 0.35 ? 1 : 0) }); m.leanBy = 0; m.extra = i === 0 || i === 4 || T > 32.0; fm.extra = t > 0.5; m.group.position.y = 0; });
    w.after.push((T) => { const k = pump(T - 0.015 * i), h = lerp(1.18, 0.805, k > 0.5 ? 1 : 0), g = m.group.position, r = m.group.rotation.y, hx = g.x + Math.sin(r) * 0.14, hz = g.z + Math.cos(r) * 0.14, jp = wor(T, [x - 0.92, 0, z + 0.32]); j.position.set(jp[0], 0, jp[2]); const lv = j.userData.lever, a = V(jp[0], 0.42, jp[2]), d = V(hx, h, hz).sub(a), l = d.length(); lv.position.set(0, 0.42, 0); lv.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().divideScalar(l)); const yaw = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r); lv.quaternion.multiply(yaw); lv.scale.set(1, l, 1); }); });
  ruler(w, api); w.onUpdate((t) => { const k = s.from + t > 33.95; w.dof = k ? { focus: lerp(2.6, 0.74, sm(33.95, 34.4, s.from + t)), strength: lerp(3, 0.8, sm(33.95, 34.4, s.from + t)) } : {}; });
  cam(w, [[0, EXIT[5]], [0.36, KH([7.55, 1.72, 1.75], at3(FORE7), 0.42, 60), 'out'], [0.52, KH([7.75, 1.72, 1.75], at3(FORE7), 0.42, 60, 0.2), 'linear'], [at(100) + 0.02, K([14.9, 1.62, 0.9], [13.35, 1.02, -5.2], 63)], [at(102) + 0.1, K([15.1, 1.55, 0.35], [13.3, 1.05, -5.2], 63), 'linear'], [at(105) + 0.22, K([15.3, 1.3, 1.2], [11.8, 9.0, -6.6], 70)], [at(107) + 0.05, K([14.6, 1.25, 1.1], [11.4, 6.2, -5.6], 66), 'linear'], [at(109) + 0.02, K([9.5, 0.42, -1.72], [9.4, 0.12, -2.68], 46)], [at(116), K([9.36, 0.37, -1.95], [9.37, 0.1, -2.68], 42), 'linear'], [len, EXIT[6], 'linear']], { seed: 7 });
  story(w, s, { keys: [100, 105, 109], focus: [{ name: 'foreman', obj: () => fm.mesh, words: [96], dt: 0.05, minArea: 0.08 }] });
  return w;
}
// ================================================================ beat 8: the street slides past, the coffee doesn't even ripple
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => { const p = wor(T, [2, 0, 2]); return [p[0], p[2], 6]; }, r: 14 }); ruler(w, api);
  const { c } = staff(w, s, { star: true, opKeys: chats(len), clerk: [[0, 'hold', 'worried', { turn: -0.45, sweat: 2 }], [at(125) + 0.1, 'clutch', 'worried', { turn: -0.45, sweat: 2 }], [at(128), 'peek', 'worried', { turn: -0.45, sweat: 1 }], [at(130) - 0.05, 'peek', 'happy', TL_], [at(130) + 0.35, 'hold', 'laugh', TL_]] });
  person(w, CAST.walk1, [-0.2, F3 - 0.3, 2.15], { name: 'typist', from: s.from, ride: true, behind: true, extra: true, keys: chat(len, 43, [['hold', 'neutral', TR], ['hold', 'happy', TL_]]) });
  // the weeks run past outside: people hurry, a car goes by
  [[CAST.walk1, 14, -9, 10.0], [CAST.walk2, -13, 10, 10.6], [CAST.man3, 16, -11, 11.2]].forEach(([l, x0, x1, z], i) => { const p = person(w, l, [x0, 0, z], { name: `col-walk${i}`, behind: true, extra: true, keys: [[0, 'run', 'worried', TL_]] }); w.onUpdate((t) => { const T = s.from + t, u = clamp01((T - 36.5) / 3.6); p.group.position.x = lerp(x0, x1, u); act(p, t, Math.floor(T * 7 + i) % 2 ? 'run' : 'runL', ['worried', 'happy', 'scream'][i], TC); }); });
  w.onUpdate((t) => { const T = s.from + t; w.dof = T < 36.45 ? { focus: lerp(0.74, 6, sm(36.2, 36.45, T)), strength: lerp(0.8, 3, sm(36.2, 36.45, T)) } : T < W(125) ? { focus: 14 } : T < W(127) - 0.2 || T > 41.25 ? {} : { focus: 0.62, strength: lerp(3, 0.75, sm(W(127) - 0.2, W(127) + 0.1, T)) }; });
  const k0 = toLocal(s.from, EXIT[6]); camInside(w, s, [[0, k0], [at(118) - 0.18, K([5.5, 3.6, 7.6], [-1.5, 4.6, 6.4], 62), 'in'], [at(119) + 0.02, K([3.0, F3 + 1.55, 7.0], [-6.0, F3 - 0.6, 12.4], 62), 'out'], [at(120) + 0.28, K([2.0, F3 + 1.6, 5.7], [-3.0, F3 + 0.6, 12.5], 62), 'linear'], [at(122) + 0.05, K([1.7, F3 + 1.55, 2.9], [2.6, F3 + 1.0, 10.0], 62)], [at(123) + 0.25, K([0.8, F3 + 1.5, 1.6], [4.2, F3 + 1.05, 6.4], 62), 'linear'], [at(125) + 0.12, K([2.2, F3 + 1.3, 2.35], [4.62, F3 + 0.9, 3.12], 58)], [at(127) + 0.1, K([3.5, F3 + 1.15, 2.72], [4.1, F3 + 0.82, 3.42], 50)], [at(130) - 0.1, K([3.76, F3 + 1.07, 2.86], [4.06, F3 + 0.81, 3.34], 46), 'linear'], [at(130) + 0.2, K([3.72, F3 + 1.1, 2.84], [4.06, F3 + 0.82, 3.34], 47), 'linear'], [len, toLocal(s.to, EXIT[7]), 'linear']], { seed: 8 });
  const cup = () => { let q = null; api.office.traverse((o) => { if (o.name === 'white-cup' && !q) q = o; }); return q; };
  story(w, s, { keys: [119, 122, 125, 127], focus: [{ name: 'the full cup', obj: cup, words: [127, 130], dt: 0.2, minArea: 0.012 }, { name: 'clerk', obj: () => c.mesh, words: [125], dt: 0.3, minArea: 0.1 }], asserts: [{ name: 'the coffee surface never moves on its cup', fn: () => cup().userData.surface.position.lengthSq() === 0 }] });
  return w;
}
// ================================================================ beat 9: Monday the entrance, Friday a brick wall
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-2, -3], r: 15 });
  staff(w, s, { seen: (t) => t < 0.5, opKeys: chats(1), clerk: [[0, 'hold', 'laugh', TL_]] });
  const YELL = (t) => ['shout', 'angry', 'scream', 'angry'][Math.floor(t * 6.5) % 4], b = person(w, CAST.boss, BOSS9, { name: 'boss', keys: [[0, 'cheer', 'shout', TR]] });
  w.onUpdate((t) => { const fri = at(146) - 0.02, late = t > fri; act(b, t, late ? (t < at(147) + 0.12 ? 'stunned' : t < at(147) + 0.5 ? 'shrug' : 'hips') : Math.floor(t * 2.3) % 2 ? 'cheer' : 'point', late ? (t < at(147) + 0.12 ? 'stunned' : t < at(147) + 0.5 ? 'worried' : 'angry') : YELL(t), { turn: 0.45, flush: late ? 0.15 : 0.7 }); });
  // his shouting, drawn: short strokes that fly at the wall and bounce off it on Friday
  { const n = 9, m = noRay(new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.26, 0.03), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), n)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; w.scene.add(m); w.after.push((T) => { const t = T - s.from, on = t > at(134) && t < at(146); m.visible = on; if (!on) return; for (let i = 0; i < n; i++) { const u = ((T * 2.6 + Math.floor(i / 3) / 3) % 1), a = (i % 3 - 1) * 0.42, d = 0.5 + 1.0 * u, dir = V(0.35, 0.16, -1).normalize().applyAxisAngle(V(0, 1, 0), -a * 0.7); dir.y += (i % 3 - 1) * 0.12; q.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); const k = Math.sin(u * Math.PI); mx.compose(V(BOSS9[0] + 0.12 + dir.x * d, 1.22 + dir.y * d, BOSS9[2] + dir.z * d), q, V(k, k, k)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); }
  person(w, CAST.doorman, [0.0, B.Y0, HDZ + 0.55], { name: 'doorman', from: s.from, ride: true, extra: true, keys: [[0, 'stand', 'neutral', TL_], [at(134), 'clutch', 'worried', TL_], [at(138), 'clutch', 'scream', TL_], [at(141), 'wave', 'laugh', TL_]] });
  const h = person(w, CAST.helper, HELP9, { name: 'helper', keys: [[0, 'hold', 'worried', TL_], [at(139), 'hold', 'happy', TL_], [at(146) + 0.1, 'hold', 'laugh', TL_]] }), bd = dayBoard(['MONDAY', 'FRIDAY']); h.hold(bd, { hand: 'hold', z: 0.09 }); w.onUpdate((t) => { bd.userData.show(t < at(141) - 0.05 ? 'MONDAY' : 'FRIDAY'); const u = clamp01((t - at(141) + 0.2) / 0.3); bd.rotation.y = u > 0 && u < 1 ? Math.PI * 2 * sm(0, 1, u) : 0; }); bd.position.y = 0.72;
  const T0 = s.from; cam(w, [[0, EXIT[7]], [0.2, LB(T0, [1.95, F3 + 1.6, 6.4], [1.4, 4.4, 1.0], 60), 'linear'], [at(134) + 0.05, KH([-0.35, 1.78, 5.55], at3(BOSS9), 0.42, 58, 1.0)], [at(138) + 0.05, KH([-0.6, 1.76, 5.4], at3(BOSS9), 0.42, 58, 0.95), 'linear'], [at(141), KH([-1.35, 1.72, 5.5], at3(BOSS9), 0.42, 58, 0.9), 'linear'], [at(146) + 0.1, KH([-1.95, 1.72, 5.5], at3(BOSS9), 0.43, 59, 1.0)], [len, EXIT[8], 'linear']], { seed: 9 });
  story(w, s, { keys: [134, 146], focus: [{ name: 'boss', obj: () => b.mesh, words: [135, 141, 146], dt: 0.15, minArea: 0.07 }, { name: 'the ear advert', obj: () => api.office.userData.ad, words: [147], dt: 0.2, minArea: 0.15 }] });
  return w;
}
// ================================================================ beat 10: 90 degrees in about a month, and the phones never stopped
/** Three operators on the line in the front windows (beats 10 and 11). */
function callers(w, s, until) {
  const spots = [[-2.02, 3.66], [0.0, 3.66], [2.02, 3.66]]; const cc = spots.map(([x, z], i) => headset(person(w, [CAST.op1, CAST.op3, CAST.op4][i], [x, F3 - 0.12, z], { name: `call${i}`, from: s.from, ride: true, behind: true, extra: true, keys: chat(5.5, 61 + i * 5, [['point', 'shout', TR], ['raise', 'laugh', TL_], ['point', 'happy', TR], ['raise', 'shout', TR]]) }))); w.onUpdate((t) => { for (const c of cc) c.group.visible = t < until; });
}
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-5, -4], r: 17 });
  person(w, CAST.boss, BOSS9, { name: 'boss', extra: true, keys: [[0, 'hips', 'angry', { turn: 0.45, flush: 0.15 }], [at(155), 'cheer', 'scream', TC], [at(156), 'clutch', 'cry', TC]] }); person(w, CAST.helper, HELP9, { name: 'helper', extra: true, keys: [[0, 'hold', 'laugh', TL_]] }).hold((() => { const q = dayBoard(['FRIDAY']); q.userData.show('FRIDAY'); return q; })(), { hand: 'hold', z: 0.09 }).held.position.y = 0.72;
  const bd = dayBoard(['DAY 30', 'DAY 31']), f = person(w, CAST.foreman, [-9.1, 0, -0.55], { name: 'foreman', extra: true, keys: [[0, 'hold', 'shout', TR], [at(155) + 0.06, 'hold', 'laugh', TR]] }); f.hold(bd, { hand: 'hold', z: 0.09 }); bd.position.y = 0.72; w.onUpdate((t) => { bd.userData.show(t < at(160) ? 'DAY 30' : 'DAY 31'); const u = clamp01((t - at(160) + 0.14) / 0.28); bd.rotation.y = u > 0 && u < 1 ? Math.PI * 2 * sm(0, 1, u) : 0; });
  const crew = [[CAST.man1, -8.6, -2.6], [CAST.man2, -5.05, -1.0], [CAST.man3, 1.4, -1.2]].map(([l, x, z], i) => person(w, l, [x, 0, z], { name: `crew${i}`, extra: true, keys: [[0, 'push', 'angry', { turn: -0.4, sweat: 2 }], [at(155) + 0.02 * i, 'cheer', ['shout', 'laugh', 'scream'][i], TC], [at(157) + 0.1 * i, i === 1 ? 'clutch' : 'cheer', ['laugh', 'cry', 'laugh'][i], TC]] })); void crew;
  // caps in the air
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.add(M(new THREE.SphereGeometry(0.16, 18, 8, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1), SD(['#5a4a3a', '#6a7a5a', '#8a5a3a'][i])), M(cyl(0.12, 0.12, 0.015, 0.13, 0.01, 0, 14).scale(1, 1, 0.9), SD('#3a3028'))); w.scene.add(noRay(g)); api.steps.push((T) => { const u = (T - W(155) - 0.12 - 0.06 * i) / 1.35; g.visible = u > 0 && u < 1; g.position.set([-8.6, -5.05, 1.4][i] + 0.5 * u * (i - 1), 1.9 + 4 * 3.1 * u * (1 - u), [-2.6, -1.2, -1.35][i] + 0.4 * u); g.rotation.set(u * 9, u * 7 + i, u * 5); }); }
  const a = person(w, CAST.arch, [-5.1, 0, 0.75], { name: 'architect', extra: true, keys: [[0, 'hold', 'neutral', TL_], [at(156), 'hold', 'smug', TL_]] }); { const nb = new THREE.Group(); nb.add(M(new THREE.BoxGeometry(0.2, 0.27, 0.02), SD('#2f4a7a')), M(new THREE.BoxGeometry(0.18, 0.25, 0.01).translate(0, 0, 0.012), SD('#f8f2de'))); a.hold(nb, { hand: 'hold' }); }
  api.step(burst({ at: [-5.5, 0.1, -3.0], T0: W(155) + 0.24, n: 40, dir: [-0.1, 0.1], seed: 43, colors: ['#f4e0b8', '#c8a070', '#ffffff'], star: false, reach: 0.5, lift: 0.5, puff: 0.5 }));
  // in the windows every line is busy; the clerk sleeps beside his full cup
  callers(w, s, 99); staff(w, s, { ops: [1, 2], seen: (t) => t > at(160), opKeys: chats(len), clerk: [[0, 'hold', 'sleepy', TL_]] });
  // the last leaf comes down on "month"
  const T1 = s.to; cam(w, [[0, EXIT[8]], [at(152) + 0.1, K([-10.8, 12.4, 5.4], [-4.0, 1.5, -4.0], 60)], [at(155) + 0.1, K([-11.3, 11.6, 4.6], [-4.9, 1.2, -3.0], 57), 'linear'], [at(156) + 0.18, K([-10.6, 7.6, 4.4], [-6.5, 0.6, -1.4], 58)], [at(160) + 0.12, K([-10.2, 6.9, 4.1], [-7.0, 0.5, -1.1], 58), 'linear'], [at(163) + 0.1, LB(T1, [1.1, F3 + 1.5, 10.6], [1.0, F3 + 1.2, 0], 60)], [len, EXIT[9], 'linear']], { seed: 10 });
  story(w, s, { keys: [152, 156, 163], focus: [{ name: 'the corner flag', obj: () => api.office.userData.flag, words: [155, 156], dt: 0.1, minArea: 0.002 }] });
  return w;
}
// ================================================================ beat 11: a full bowl of soup
const HELP_FALL = W(182) + 0.36, SOUP_HIT = W(183) - 0.04;
const helpX = curve([[W(166), -8.6], [52.6, -7.6], [HELP_FALL - 0.1, -4.35], [HELP_FALL + 0.25, -3.75]]), helpZ = curve([[W(166), 6.9], [52.6, 7.4], [HELP_FALL - 0.1, 10.0], [HELP_FALL + 0.25, 10.5]]);
/** What stays on him to the end: soup down his head, noodles on the mustache. */
function soupOn(w, b) {
  const g = new THREE.Group(), sm1 = new THREE.MeshBasicMaterial({ color: '#d8622c' }), nd = new THREE.MeshBasicMaterial({ color: '#ffe9a8' }), dr = []; for (const [x, y, l, r] of [[-0.26, 1.55, 0.3, 0.026], [-0.12, 1.63, 0.1, 0.034], [0.05, 1.65, 0.14, 0.036], [0.17, 1.61, 0.08, 0.03], [0.28, 1.53, 0.26, 0.024]]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 5, 12).translate(0, -0.5, 0), sm1); m.position.set(x, y, 0.035); m.raycast = () => {}; g.add(m); dr.push([m, l]); } const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 26, 8, 0, TAU, 0, 0.62).scale(1.05, 0.5, 0.12), sm1); cap.position.set(0.01, 1.545, 0.03); cap.raycast = () => {}; g.add(cap); for (const [x, k] of [[-0.17, 1], [0.13, -1], [0.02, 1]]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, 1.25, 0.06), V(x + 0.03 * k, 1.17, 0.07), V(x - 0.02 * k, 1.08, 0.07), V(x + 0.02 * k, 0.99, 0.065)]), 18, 0.011, 7), nd); m.raycast = () => {}; g.add(m); m.name = 'noodle'; } b.pivot.add(g); g.visible = false; w.after.push((T) => { const d = T - SOUP_HIT; g.visible = d > 0; if (d > 0) { dr.forEach(([m, l], i) => { const k = l * (1 - Math.exp(-d * (2.2 + i * 0.5))); m.scale.y = Math.max(0.02, k); }); g.children.forEach((m, i) => { if (m.name === 'noodle') m.rotation.z = 0.05 * Math.sin(T * 5 + i); }); } });
  return g;
}
/** The boss at his lever with a spoon, the helper running up with his soup, and the crash (beats 11 and 12). */
function bossSoup(w, s, api, keysB) {
  const b = person(w, CAST.boss, BOSS12, { name: 'boss', keys: keysB });
  const h = person(w, CAST.helper, [-8.6, 0, 6.9], { name: 'helper', keys: [[0, 'carry', 'worried', TR]] }), bw = soupBowl('#f4ecd8'); w.scene.add(bw); bw.scale.setScalar(1.05);
  w.onUpdate((t) => { const T = s.from + t, dn = T > HELP_FALL; b.extra = T < SOUP_HIT; h.extra = T < W(190) + 0.1; h.group.position.set(helpX(T), 0, helpZ(T)); if (T < HELP_FALL + 0.95) { h.pivot.scale.x = !dn && Math.floor(T * 7.5) % 2 ? -1 : 1; h.leanBy = dn ? -0.55 * sm(HELP_FALL, HELP_FALL + 0.16, T) * (1 - sm(HELP_FALL + 0.5, HELP_FALL + 0.9, T)) : 0; act(h, t, dn ? 'raise' : 'carry', dn ? 'scream' : 'worried', { turn: 0.45, sweat: 1 }); } });
  w.after.push((T) => { const u = (T - HELP_FALL - 0.02) / (SOUP_HIT - HELP_FALL), hp = h.group.position; bw.visible = T < SOUP_HIT + 3; if (u < 0) { const p = V(0, 0.75, 0.14); h.pivot.localToWorld(p); bw.position.copy(p); bw.rotation.set(0.12 * Math.sin(T * 17), 0, 0.16 * Math.sin(T * 15)); bw.userData.swell(1, 0.12 * Math.sin(T * 15)); return; } const v = clamp01(u), a = [hp.x + 0.2, 0.85, hp.z + 0.2], e = [BOSS12[0] - 0.08, 1.5, BOSS12[2] - 0.25]; if (u < 1) { bw.position.set(lerp(a[0], e[0], v), lerp(a[1], e[1], v) + 0.9 * v * (1 - v), lerp(a[2], e[2], v)); bw.rotation.set(-2.3 * v, 0, 0.4 * v); } else { const d = T - SOUP_HIT, y = Math.max(0.03, 1.5 + 0.6 * d - 4.9 * d * d); bw.position.set(e[0] + 0.5 * Math.min(d, 0.7), y, e[2] - 0.8 * Math.min(d, 0.7)); bw.rotation.set(-2.3 + (y > 0.04 ? d * 3 : 2.3 - Math.PI), 0, 0.3); } bw.userData.soup.visible = u < 0.9; });
  const col = '#d8602a'; api.step(spray({ from: [BOSS12[0] - 0.02, 1.52, BOSS12[2] - 0.3], t0: SOUP_HIT - 0.02, t1: SOUP_HIT + 0.12, n: 150, dir: [0, 0.75, -0.8], speed: 2.7, cone: 1.2, color: col, size: 0.03, floor: 0, seed: 47, spot: 0.06 }));
  // what stays on him: soup down his head, two noodles on the mustache
  const g = soupOn(w, b); return { b, h, soup: g };
}
function wagon(w) { const g = lunchWagon(); g.position.set(-9.3, 0, 6.3); w.scene.add(g); return g; }
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-4, 6], r: 14 }); wagon(w); callers(w, s, 0.5); person(w, CAST.cook, [-10.9, 0, 5.6], { name: 'cook', extra: true, keys: [[0, 'wave', 'happy', TR], [at(182), 'raise', 'scream', TR]] });
  const A0 = [-4.72, 3.25], A1 = [-3.55, 3.25], a = person(w, CAST.arch, [A0[0], 0, A0[1]], { name: 'architect', keys: [[0, 'carry', 'neutral', TL_]] }), bw = soupBowl(); w.scene.add(bw); bw.scale.setScalar(1.25);
  const n = 4, t0 = 0.25, t1 = at(180), Ts = (t1 - t0) / n; w.onUpdate((t) => { const k = Math.min(n - 1, Math.max(0, Math.floor((t - t0) / Ts))), f = clamp01((t - t0) / Ts - k), u = t < t0 ? 0 : t > t1 ? 1 : (k + sm(0.25, 0.85, f)) / n; a.group.position.x = lerp(A0[0], A1[0], u); a.pivot.scale.x = t < t1 && k % 2 ? -1 : 1; act(a, t, t < t1 ? 'carry' : t < at(182) + 0.05 ? 'hold' : 'hips', t < at(174) ? 'neutral' : t < at(178) ? 'smug' : t < at(182) ? 'blink' : 'happy', TL_); });
  const m = person(w, CAST.man2, [-2.5, 0, 3.35], { name: 'hungry man', keys: [[0, 'peek', 'sad', TL_], [at(174), 'peek', 'surprised', TL_], [at(182) - 0.02, 'hold', 'cry', TL_]] });
  w.onUpdate((t) => { m.extra = t < at(181) + 0.1; });
  w.after.push((T) => { const t = T - s.from, k = sm(at(180) + 0.05, at(182) + 0.04, t), p = V(0, 0.75, 0.16), q = V(0, 0.75, 0.16); a.pivot.localToWorld(p); m.pivot.localToWorld(q); bw.position.set(lerp(p.x, q.x, k), lerp(p.y, q.y, k) + 0.02 * Math.sin(k * Math.PI), lerp(p.z, q.z, k)); bw.rotation.y = 0; const sw = sm(at(174), at(175) + 0.2, t) * (1 - sm(at(180), at(181), t)); bw.userData.swell(0.35 + 0.65 * sw, 0.05 * sw * Math.sin(T * 4.5)); });
  bossSoup(w, s, api, [[0, 'hips', 'angry', TR], [at(172), 'point', 'shout', TR], [at(176), 'hips', 'angry', TR], [HELP_FALL - s.from + 0.1, 'raise', 'surprised', TR], [SOUP_HIT - s.from, 'stunned', 'stunned', TC]]);
  const T0 = s.from, bl = [-4.1, 0.86, 3.05]; cam(w, [[0, EXIT[9]], [0.34, K([-8.6, 5.2, -3.4], [-4.8, 1.6, 4.0], 62), 'in'], [at(170) + 0.02, K([-4.05, 1.52, 0.85], [-4.3, 1.1, 3.4], 58), 'out'], [at(175) + 0.05, K([-4.05, 1.3, 1.35], [bl[0] + 0.05, 1.0, bl[2]], 56)], [at(176) + 0.15, K([-3.93, 1.28, 1.35], [-4.0, 1.0, 3.05], 56), 'linear'], [at(182) + 0.06, K([-2.95, 1.56, 0.25], [-2.92, 1.12, 3.4], 60)], [HELP_FALL - s.from, K([-2.0, 1.6, 0.6], [-2.5, 1.18, 4.6], 60), 'linear'], [len, EXIT[10], 'linear']], { seed: 11 }); void T0;
  story(w, s, { keys: [170, 175, 182], focus: [{ name: 'the bowl', obj: () => bw, words: [170, 175, 179], dt: 0.15, minArea: 0.012 }] });
  return w;
}
// ================================================================ beat 12: he snaps, and swings
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => (T < 58.75 ? [-1.5, 9] : [-3, -4]), r: (T) => (T < 58.75 ? 13 : 22) }), SNAP = W(187) + 0.05, PULL = TL.pull - s.from, REL = TL.release - s.from;
  left(w, api); const { b, h, soup } = bossSoup(w, s, api, [[0, 'stunned', 'stunned', TC]]); void soup;
  w.onUpdate((t) => { const T = s.from + t, sn = T >= SNAP; if (sn && b.cfg !== CAST.boss2) { b.cfg = CAST.boss2; b.pose = null; } else if (!sn && b.cfg !== CAST.boss) { b.cfg = CAST.boss; b.pose = null; } const fl = sm(0.25, SNAP - s.from, t); act(b, t, t < 0.34 ? 'stunned' : !sn ? 'hips' : t < PULL - 0.16 ? 'cheer' : 'push', t < 0.34 ? 'stunned' : !sn ? 'angry' : t < PULL - 0.16 ? 'angry' : t < REL - 0.1 ? 'cry' : t < REL + 0.5 ? 'angry' : 'laugh', { turn: 0.3, flush: Math.round(fl * 4) / 4 }); if (b.expr === 'cry' || b.expr === 'cry2') { b.crying = false; b.set('push', 'scream', { turn: 0.3, flush: 1 }); } b.leanBy = !sn ? 0.02 * fl * Math.sin(T * 40) : t > PULL && t < REL ? 0.12 : t >= REL ? -0.12 * Math.exp(-(t - REL) * 3) : 0; b.group.position.y = 0; });
  // the suspenders let go
  for (const sd of [-1, 1]) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.05 * sd, 0.12, 0), V(-0.03 * sd, 0.26, 0), V(0.06 * sd, 0.4, 0)]), 20, 0.016, 8), SD('#a8382c', { roughness: 0.6 })); g.add(m, M(new THREE.SphereGeometry(0.03, 12, 8), SD('#e0b050', { metalness: 0.6, roughness: 0.3 }))); w.scene.add(noRay(g)); m.raycast = () => {}; api.steps.push((T) => { const d = T - SNAP; g.visible = d > 0; if (d <= 0) return; const fl = 0.95, u = Math.min(d, fl); g.position.set(BOSS12[0] + sd * (0.12 + 1.6 * u), Math.max(0.03, 0.8 + 3.7 * u - 4.7 * u * u), BOSS12[2] - 0.2 - 1.0 * u); g.rotation.set(d < fl ? d * 11 * sd : 1.5, d < fl ? d * 8 : 0.4, d < fl ? d * 13 : 0.2); g.scale.y = 1 + 0.6 * Math.sin(d * 44) * Math.exp(-d * 6); }); }
  api.step(burst({ at: [BOSS12[0], 0.95, BOSS12[2] - 0.3], T0: SNAP, n: 8, dir: [0, -0.3], seed: 53, colors: ['#e0b050', '#ffffff'], star: false, reach: 0.3, lift: 0.5, puff: 0, size: 0.03 }));
  // steam from his ears
  for (const sd of [-1, 1]) api.step(steam({ at: () => [BOSS12[0] + sd * 0.36, 1.42, BOSS12[2] - 0.05], n: 9, rise: 0.75, spread: 0.12, size: 0.24, life: 0.55, color: '#ffffff', opacity: 0.6, wind: [sd * 0.9, 0], seed: 55 + sd, on: (T) => sm(SNAP - 0.35, SNAP - 0.05, T) * (1 - sm(TL.pull + 0.1, TL.pull + 0.5, T)) }));
  // the helper sees the empty lot and pulls at him
  w.onUpdate((t) => { const T = s.from + t; if (T < HELP_FALL + 0.95) return; const u = clamp01((T - SNAP - 0.12) / 0.62); if (u <= 0) { h.leanBy = 0; h.pivot.scale.x = 1; act(h, t, 'peek', 'worried', { turn: 0.3, sweat: 2 }); return; } h.leanBy = 0; h.pivot.scale.x = 1; h.group.position.set(lerp(helpX(HELP_FALL + 0.95), -1.25, u), 0, lerp(helpZ(HELP_FALL + 0.95), 11.9, u) + 1.5 * Math.sin(u * Math.PI)); const k = Math.floor(t * 5) % 2; act(h, t, u < 1 ? (k ? 'run' : 'runL') : k ? 'heave' : 'point', u < 1 ? 'worried' : 'scream', { turn: 0.3, sweat: 2 }); });
  cam(w, [[0, EXIT[10]], [at(185) + 0.06, KH([-2.75, 1.68, 8.5], at3(BOSS12), 0.42, 58), 'out'], [at(187) - 0.08, KH([-2.7, 1.64, 8.75], at3(BOSS12), 0.42, 57), 'linear'], [at(187) + 0.16, KH([-2.65, 1.6, 9.35], at3(BOSS12), 0.42, 58)], [at(189) - 0.05, KH([-2.2, 1.66, 8.9], [-2.1, 1.36, 11.6], 0.42, 58), 'linear'], [at(191) + 0.22, K([-3.2, 2.0, 7.2], [-1.1, 1.5, 13.2], 64)], [at(194) + 0.1, K([-2.9, 2.2, 7.4], [-0.75, 1.6, 13.4], 70), 'linear'], [at(197) - 0.02, K([-1.9, 5.2, 9.6], [0.8, 4.9, 9.4], 66), 'in'], [len, EXIT[11], 'linear']], { seed: 12 });
  story(w, s, { keys: [185, 187, 191], focus: [{ name: 'boss', obj: () => b.mesh, words: [185, 187, 189], dt: 0.1, minArea: 0.12 }, { name: 'the ball hauled up', obj: () => api.crane.userData.ball, words: [193], dt: 0.0, minArea: 0.02 }] });
  return w;
}
// ================================================================ beats 13 and 14: nobody home; the ball comes back
/** Staff leaning out of the back windows, the clerk on top of the world with his full cup. */
function cheerers(w, s, api) { const zb = -(HDZ - 0.12); [[CAST.clerk, 0, 2], [CAST.op1, 2, 2], [CAST.op2, -2, 2], [CAST.op3, 4, 1], [CAST.op4, -4, 1], [CAST.doorman, 0, 1]].forEach(([l, x, f], i) => { const Y = B.Y0 + B.FH * f, c = person(w, l, [x, Y - 0.12, zb], { name: `col-fan${i}`, from: s.from, ride: true, behind: true, extra: true, keys: Array.from({ length: 20 }, (_, k) => [k * 0.36 + 0.05 * i, ['cheer', 'raise', 'wave'][Math.floor(hash(k, i) * 3)], ['laugh', 'shout', 'happy'][Math.floor(hash(k, i + 7) * 3)], TC]) }); if (i === 0) { const cp = whiteCup({ steps: api.steps }); cp.scale.setScalar(1.6); c.pivot.add(cp); w.onUpdate((t) => act(c, t, 'balance', Math.floor(t * 3) % 2 ? 'laugh' : 'shout', TC)); cp.position.set(0.257, 1.86, 0.05); } }); const a = person(w, CAST.arch, [0, 0, 0], { name: 'architect', extra: true, keys: [[0, 'push', 'smug', TL_]] }); w.onUpdate((t) => { const p = wor(s.from + t, [2.2, 0, -(HDZ + 1.5)]); a.group.position.set(p[0], 0, p[2]); }); return a; }
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-3, -4], r: 22, inside: false }); cheerers(w, s, api);
  // what is left on the lot: a doormat, a row of rollers, one still rolling
  const mt = M(new THREE.BoxGeometry(1.3, 0.03, 0.8), SD('#8a5a34', { roughness: 1 })); mt.position.set(-1.0, 0.02, -7.4); mt.rotation.y = 0.12; w.scene.add(mt); left(w, api);
  cam(w, [[0, EXIT[11]], [at(200), K([0.85, 6.6, 8.2], [0.2, 1.6, -5.6], 62), 'linear'], [at(202) + 0.02, K([0.75, 5.9, 4.6], [-0.5, 0.6, -8.6], 62)], [at(203) - 0.02, K([0.85, 5.9, 4.3], [-0.8, 0.8, -8.8], 61), 'linear'], [at(203) + 0.36, K([1.5, 6.25, 4.0], [-12.0, 7.1, -9.4], 58)], [len, EXIT[12], 'linear']], { seed: 13 });
  story(w, s, { keys: [200, 202, 203], focus: [{ name: 'the ball ahead', obj: () => api.crane.userData.ball, words: [200, 201], dt: 0.05, minArea: 0.01 }, { name: 'the office, moved on', obj: () => api.office, words: [203], dt: 0.45, minArea: 0.3 }], asserts: [{ name: 'the lot is empty', fn: (t) => bld(s.from + t).x < -18.5 }] });
  return w;
}
function left(w, api) { for (let i = 0; i < 6; i++) { const r = steelRoller(); r.position.set(-4.6 + i * 1.45, 0.1, -5.2 - 1.6 * (i % 2) - 0.5 * i); r.rotation.y = 1.57 + 0.3 * (hash(i, 71) - 0.5); w.scene.add(r); if (i === 3) api.steps.push((T) => { const d = 1.5 * sm(58.6, 61.6, T); r.position.x = -0.3 - d; r.rotation.set(0, 1.57, 0); r.rotateX(d / 0.1); }); } const mt = M(new THREE.BoxGeometry(1.3, 0.03, 0.8), SD('#8a5a34', { roughness: 1 })); mt.position.set(-1.0, 0.021, -7.4); mt.rotation.y = 0.12; w.scene.add(mt); }
function b14(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => (T < 63.2 ? [-3, -4] : [0, 6]), r: (T) => (T < 63.2 ? 22 : 15), inside: false }); cheerers(w, s, api); left(w, api);
  const HIT = TL.hit - s.from, ON = TL.mugOn - s.from, OFF = END - s.from + 0.05, RUN0 = at(210) + 0.1;
  const b = person(w, CAST.boss2, BOSS12, { name: 'boss', sob: true, keys: [[0, 'push', 'laugh', TR]] }); w.onUpdate((t) => { const n = 5, u0 = clamp01((t - RUN0) / (HIT - 0.06 - RUN0)) * n, k = Math.min(n - 1, Math.floor(u0)), u = u0 >= n ? 1 : (k + sm(0.1, 0.9, u0 - k)) / n, run = t > RUN0 && u < 1; b.group.position.set(lerp(BOSS12[0], BOSS14[0], u), 0, lerp(BOSS12[2], BOSS14[2], u)); b.pivot.scale.x = 1;
    act(b, t, t < at(209) + 0.2 ? 'push' : run ? (k % 2 ? 'run' : 'runL') : t < RUN0 ? 'stunned' : t < HIT + 0.42 ? 'cheer' : t < ON ? 'stunned' : t < at(219) - 0.05 ? 'stunned' : 'clutch', t < at(209) + 0.2 ? 'laugh' : t < RUN0 ? 'stunned' : t < HIT + 0.42 ? 'scream' : t < ON ? 'stunned' : t < at(219) - 0.1 ? 'worried' : 'cry', { turn: run ? 0.4 : 0.15, flush: t > ON ? 0.35 : 0 }); });
  soupOn(w, b);
  // coffee down his face once the mug has landed
  { const cf = new THREE.MeshBasicMaterial({ color: '#5a2c12' }), dr = [[-0.3, 1.48, 0.3, 0.022], [-0.19, 1.6, 0.1, 0.026], [-0.03, 1.66, 0.17, 0.028], [0.12, 1.64, 0.11, 0.026], [0.23, 1.57, 0.12, 0.024], [0.315, 1.46, 0.28, 0.02]].map(([x, y, l, r]) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 5, 12).translate(0, -0.5, 0), cf); m.position.set(x, y, 0.04); m.raycast = () => {}; b.pivot.add(m); return [m, l]; }); w.after.push((T) => { const d = T - TL.mugOn; dr.forEach(([m, l], i) => { m.visible = d > 0; m.scale.y = Math.max(0.02, l * (1 - Math.exp(-Math.max(0, d) * (2.6 + 0.6 * i)))); }); }); }
  api.step(spray({ from: [BOSS14[0], 1.76, BOSS14[2] + 0.1], t0: TL.mugOn - 0.02, t1: TL.mugOn + 0.16, n: 70, dir: [0, 0.7, 0.5], speed: 1.5, cone: 1.4, size: 0.018, floor: 0, seed: 63, spot: 0.055 }));
  // the mug: off the bonnet, up, down on his bald head, and at the very end onto the flat bonnet
  const REST = [0.3, 0.33, 9.0], mug = api.mug; w.after.push((T) => { const t = T - s.from; if (t < HIT) return; mug.visible = true; const p0 = V(MAP.mug[0], MAP.mug[1], MAP.mug[2]); if (t < ON) { const u = (t - HIT) / (ON - HIT); mug.position.set(lerp(p0.x, BOSS14[0] + 0.03, u), lerp(p0.y, 1.83, u) + 13.6 * u * (1 - u), lerp(p0.z, BOSS14[2] + 0.02, u)); mug.rotation.set(u * (TAU + Math.PI), 0.3, u * 0.2); mug.userData.coffee.visible = u < 0.5; } else if (t < OFF) { const d = t - ON, q = V(0.03, 1.8 - 0.03 * Math.exp(-d * 14) * Math.cos(d * 60), 0.0); b.pivot.localToWorld(q); mug.position.copy(q); mug.rotation.set(Math.PI + 0.05, 0.3, 0.13 + 0.12 * Math.exp(-d * 5) * Math.sin(d * 20)); mug.userData.coffee.visible = false; } else { const u = clamp01((t - OFF) / 0.36), d = t - OFF - 0.36; mug.position.set(lerp(BOSS14[0] + 0.05, REST[0], u), lerp(1.8, REST[1], u * u) + 0.32 * u * (1 - u) + (d > 0 ? 0.07 * Math.abs(Math.sin(d * 11)) * Math.exp(-d * 7) : 0), lerp(BOSS14[2], REST[2], u)); mug.rotation.set(Math.PI * (1 + u), 0.3 - u, 0.13 * (1 - u) + (d > 0 ? 0.25 * Math.exp(-d * 6) * Math.sin(d * 22) : 0)); mug.userData.coffee.visible = d > 0; mug.userData.shake(T, d > 0 ? 1 : 0); } });
  // the hit: dust, glass, steam, a wheel off on its own
  api.step(burst({ at: [0.85, 0.7, 8.3], T0: TL.hit, n: 120, dir: [0.05, 0.05], seed: 57, colors: ['#cfe4f0', '#ffffff', '#9a4438', '#3a3a40', '#d8dce2', '#c89a5c'], starK: 0.5, reach: 0.95, lift: 1.05, puff: 1.35 })); api.step(steam({ at: () => [2.2, 0.35, 8.2], n: 20, rise: 2.6, spread: 0.45, size: 0.6, life: 1.7, color: '#ffffff', opacity: 0.5, wind: [0.4, -0.3], seed: 59, on: (T) => sm(TL.hit + 0.25, TL.hit + 0.7, T) }));
  const h = person(w, CAST.helper, [-3.3, 0, 10.9], { name: 'helper', keys: [[0, 'point', 'scream', { turn: 0.3, sweat: 2 }], [HIT - 0.3, 'clutch', 'scream', TC], [HIT + 0.7, 'peek', 'stunned', TR], [ON + 0.15, 'point', 'worried', TR]] }), hk = M(new THREE.PlaneGeometry(0.26, 0.26, 4, 4), SD('#ffffff', { side: THREE.DoubleSide })); h.pivot.add(noRay(hk)); { const p = hk.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.02 * Math.sin(p.getX(i) * 30)); } hk.rotation.z = 0.7; hk.position.set(0.44, 0.88, 0.09); w.onUpdate((t) => { hk.visible = t > ON + 0.15; });
  const off = [2.5 - MAP.mug[0], 1.65 - MAP.mug[1], 10.3 - MAP.mug[2]], fin = K([REST[0] + off[0], REST[1] + off[1], REST[2] + off[2]], [REST[0] + off[0] + 6.1, REST[1] + off[1] + 2.4, REST[2] + off[2] - 19.3], 62);
  cam(w, [[0, EXIT[12]], [at(206) + 0.55, K([7.4, 6.9, -1.2], [-3.2, 7.0, -6.2], 60)], [at(209), K([8.3, 7.2, -2.6], [-2.0, 7.2, -6.4], 60), 'linear'], [at(210) - 0.02, K([8.4, 7.3, -3.3], [-1.6, 7.2, -6.6], 60), 'linear'], [HIT + 0.02, K([4.3, 2.55, 13.6], [-0.5, 1.75, 8.9], 60)], [HIT + 0.45, K([4.1, 2.35, 13.6], [-0.6, 1.55, 8.9], 58), 'out'], [at(217) + 0.08, KH([1.45, 1.78, 12.55], at3(BOSS14, 1.5), 0.36, 58)], [END - s.from, KH([1.2, 1.72, 12.35], at3(BOSS14, 1.5), 0.36, 57), 'linear'], [len - 0.06, fin], [len, fin, 'linear']], { seed: 14 });
  story(w, s, { keys: [206, 210, 213, 217], focus: [{ name: 'the flat truck', obj: () => api.truck.userData.flat, words: [213, 215], dt: 0.3, minArea: 0.08 }, { name: 'boss in tears', obj: () => b.mesh, words: [217, 219], dt: 0.12, minArea: 0.1 }, { name: 'the ball in the air', obj: () => api.crane.userData.ball, words: [208], dt: 0.1, minArea: 0.02 }] });
  return w;
}

const BEATS = [{ word: 0, build: b1, size: 'wide' }, { word: 25, build: b2 }, { word: 35, build: b3 }, { word: 45, build: b4 }, { word: 54, build: b5 }, { word: 79, build: b6 }, { word: 95, build: b7, size: 'wide' }, { word: 117, build: b8, size: 'wide' }, { word: 131, build: b9 }, { word: 148, build: b10, size: 'wide' }, { word: 166, build: b11 }, { word: 183, build: b12 }, { word: 198, build: b13, size: 'wide' }, { word: 204, build: b14, size: 'wide' }];
const SHOTS = onWords(WORDS, BEATS, { lead: 0, tail: 0.9 });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
