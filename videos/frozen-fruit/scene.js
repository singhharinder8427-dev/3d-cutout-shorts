// "Why Farmers Freeze Their Own Fruit": 16 beats on the voice's story words (storyboard.md v1), one camera over two strawberry farms.
// Every beat builds the same farms (props.js) at the same coordinates on film time; each beat's camera starts exactly where the last one
// ended (EXIT[n] = beat n+1's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { blendKeepAlpha, Card, film, keyedCamera, onWords, softSprite, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { berry, clamp01, cone, farms, hash, HEADS, jet, lerp, lightAt, M, MAP, noRay, SD, sm, steam, V, wrench } from './props.js';
import { END, S, W } from './schedule.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  farmer: { id: 'ff-farmer', body: '#f0a81c', pattern: ['buttons', 'collar', 'belt'], hat: 'beanie', hatColor: '#d8342c', hatBand: '#a8241e', accent: '#fff4e0', hair: 'bob', hairColor: '#6a3a20', skin: '#f2c49c' },
  neighbour: { id: 'ff-neighbour', body: '#7d4fc0', pattern: ['scarf', 'sash'], accent: '#ffd04a', hat: 'cowboy', hatColor: '#f0d58e', hatBand: '#8a3a2a', mustache: 'handlebar', hairColor: '#8a5226', skin: '#f0b48c' },
  sleeper: { id: 'ff-sleeper', body: '#8fb4ee', pattern: ['stripes', 'buttons'], hat: 'beanie', hatColor: '#6f9ae0', hatBand: '#f4f2ea', accent: '#fff4e0', mustache: 'handlebar', hairColor: '#8a5226', skin: '#f0b48c' },
  weeper: { id: 'ff-weeper', body: '#3f9a6a', pattern: ['scarf', 'buttons'], accent: '#ffe08a', hat: 'beanie', hatColor: '#2f7ac0', hatBand: '#1f5a94', hair: 'part', hairColor: '#3a2418', skin: '#eab890' },
  shouter: { id: 'ff-shouter', body: '#d8553a', pattern: ['stripes', 'suspenders'], accent: '#3a4a7a', hat: 'cap', hatColor: '#3a6a44', beard: 'full', hairColor: '#7a3f1e', skin: '#d99a6c' },
  biter: { id: 'ff-biter', body: '#4a6ac8', pattern: ['buttons', 'collar'], hat: 'beanie', hatColor: '#e8b83a', hatBand: '#b8842a', glasses: 'round', hairColor: '#2a1a12', skin: '#a86c48' },
  keeper: { id: 'ff-keeper', body: '#e8e0cc', pattern: ['apron', 'collar'], accent: '#3f8a5a', hair: 'curls', hairColor: '#a8a4a0', mustache: 'walrus', glasses: 'square', skin: '#f0c4a4' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, RED = { turn: 0.3, flush: 0.6 }, SWEAT = { turn: 0.3, sweat: 2 };

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 58) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top, from `pos` at `fov`; dx shifts the aim sideways (metres, + = right). */
const KH = (pos, head, frac = 0.42, fov = 56, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov); };
const HEAD = 1.36, H = (p, y = HEAD) => [p[0], y, p[1]];
/** One hand-held sway on film time, the same for every beat, so the picture never jumps at a join. */
const sway = (T, c) => { const w = (f, p) => Math.sin(T * f * Math.PI * 2 + p), k = (0.12 * Math.PI) / 180; c.rotateX(k * (0.6 * w(0.31, 0.4) + 0.4 * w(0.83, 2.1))); c.rotateY(k * (0.6 * w(0.27, 1.7) + 0.4 * w(0.71, 0.2))); c.updateMatrixWorld(); };
/** keys [[t, K, ease?]], jolts [[t, metres]] shake the lens on an impact. */
function cam(w, keys, jolts = []) { const f = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble: 0 }); w.cameraFn = (t, c) => { f(t, c); for (const [t0, a, d = 9] of jolts) if (t > t0) { const e = a * Math.exp(-(t - t0) * d); c.position.y += e * Math.sin((t - t0) * 70); c.position.x += 0.6 * e * Math.sin((t - t0) * 53); } sway(w.from + t, c); }; }
function world(s, o = {}) {
  const w = new World(); w.from = s.from; w.len = s.to - s.from; w.after = []; const base = w.update.bind(w); w.update = (t) => { base(t); for (const fn of w.after) fn(t); };
  const api = farms(w, (t) => s.from + t, S, o); return [w, api, (i) => wordAt(WORDS, s, i)];
}
const lit = (w, ...keys) => w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; lightAt(w, k[1], k[2] || 8, k[3] || 0); });
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted, optional lip sync. `flip` mirrors the drawing (then turn is mirrored too). */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, name, behind = false, flip = false, lean = () => 0, y = 0, ground } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name: name || look.id })).at(pos[0], y, pos[1]);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind; c.flip = flip ? -1 : 1; c.pivot.scale.x = c.flip; if (look === CAST.farmer) longHair(c);
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(w.from + t, speak); if (m) expr = m; } act(c, t, k[1], expr, k[3] || TC); c.motion.lean += lean(t); });
  if (keys.some((k) => k[2] === 'cry')) tearDrops(w, c); void ground; return c;
}
/** Set a face and let the body feel it: a sob wobbles and runs tears, a scream trembles, a laugh shakes the shoulders, a shout pumps. */
function act(c, t, pose, expr, marks = TC) {
  const cry = c.crying = expr === 'cry', ph = c.motion.phase * 3, a = cry ? 0.03 * Math.sin(t * 25 + ph) : expr === 'scream' ? 0.022 * Math.sin(t * 47 + ph) : expr === 'laugh' ? 0.03 * Math.sin(t * 21 + ph) : expr === 'shout' ? 0.018 * Math.sin(t * 17 + ph) : 0;
  c.motion.lean = a; c.set(pose, cry && Math.floor(t * 8) % 2 ? 'cry2' : expr, cry ? { ...marks, tears: 1 + (Math.floor(t * 9) % 3) } : marks);
}
function tearDrops(w, c) {
  const n = 12, m = noRay(new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#a6e4ff', fog: false }), n)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; c.pivot.add(m);
  w.after.push((T) => { m.visible = !!c.crying; if (!m.visible) return; for (let i = 0; i < n; i++) { const u = (T / 0.62 + i / n + 0.4 * hash(i, 3)) % 1, sd = i % 2 ? 1 : -1, s = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5) * (0.7 + 0.6 * hash(i, 5)); mx.compose(V(sd * (0.15 + u * (0.28 + 0.3 * hash(i, 4))), 1.36 + 0.95 * u - 2.5 * u * u, 0.1 + 0.05 * hash(i, 6)), q, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; });
}
/** Shoulder-length hair behind the farmer's head. */
function longHair(c) { const mk = (g, col, z) => { const h = new THREE.Shape(), a = 0.315 + g, b = 0.425 + g; h.moveTo(-a, 1.52); h.quadraticCurveTo(-b, 1.4, -b + 0.005, 1.2); h.quadraticCurveTo(-b - 0.01, 1.03 - g, -b - 0.05, 0.985 - g); h.quadraticCurveTo(-0.3, 0.95 - g, -0.16, 1.06 - g); h.lineTo(0.16, 1.06 - g); h.quadraticCurveTo(0.3, 0.95 - g, b + 0.05, 0.985 - g); h.quadraticCurveTo(b + 0.01, 1.03 - g, b - 0.005, 1.2); h.quadraticCurveTo(b, 1.4, a, 1.52); h.closePath(); const m = noRay(new THREE.Mesh(new THREE.ShapeGeometry(h, 18), new THREE.MeshBasicMaterial({ color: col }))); m.position.z = z; c.pivot.add(m); }; mk(0.016, '#1a1518', -0.014); mk(0, '#6a3a20', -0.008); }
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'angry', stress = {} }) {
  for (let i = i0; i <= i1; i++) { const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end); if (tc < w.start || tc >= end) continue; const syl = Math.max(1, (w.w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start); return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed; }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** Real steps: the feet move only inside each step and are planted between them. */
function march(w, c, a, b, t0, t1, { stepL = 0.55, pose = 'walk' } = {}) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.round(d / stepL)), Ts = (t1 - t0) / steps;
  w.onUpdate((t) => { const k = Math.floor((t - t0) / Ts), f = (t - t0) / Ts - k, moving = t > t0 && k < steps, n = t <= t0 ? 0 : moving ? k + sm(0.1, 0.9, f) : steps, u = clamp01(n / steps); c.group.position.x = lerp(a[0], b[0], u); c.group.position.z = lerp(a[1], b[1], u); c.stepping = moving; c.pivot.scale.x = moving ? (k % 2 && pose === 'walk' ? -1 : 1) : c.flip; if (moving) { c.set(pose === 'run' && k % 2 ? 'walk' : pose, c.expr, c.marks); c.motion.lean += pose === 'run' ? -0.1 : 0; } });
}
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.asserts = asserts; w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.2))) })); };
/** Give a card several props, each shown only while show(t) says so (one object per pose, so frames never depend on order). */
function holds(w, c, list) { const all = list.map(([o, opt, show]) => { c.held = null; c.fists = []; c.hold(o, opt); return [[o, ...c.fists], show]; }); w.onUpdate((t) => { for (const [os, show] of all) { const v = !!show(t); for (const o of os) o.visible = v; } }); }
/** A small burst of bits (frost off a rail, dust from a slipper) at a point, on film time. */
function burst(w, { at, t0, n = 26, color = '#eaf4ff', v = 1.1, size = 0.016, up = 1.2, life = 0.7, seed = 1 }) { const m = noRay(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), SD(color, { emissive: color, emissiveIntensity: 0.35 }), n)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; w.scene.add(m); w.after.push((t) => { const d = t - t0; m.visible = d > 0 && d < life; if (!m.visible) return; for (let i = 0; i < n; i++) { const a = hash(i, seed) * 6.283, r = v * (0.3 + 0.7 * hash(i, seed + 1)) * d, s = size * (0.5 + hash(i, seed + 2)) * (1 - d / life); mx.compose(V(at[0] + Math.cos(a) * r, Math.max(0.02, at[1] + up * (0.4 + 0.8 * hash(i, seed + 3)) * d - 4.9 * d * d), at[2] + Math.sin(a) * r), q, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); return m; }
/** The neighbour's hat after the soaking: drips off the brim, later icicles. The mush stain on his gown after beat 12. */
function wetHat(w, c) {
  const g = new THREE.Group(), im = new THREE.MeshStandardMaterial({ color: '#dcecff', roughness: 0.08, emissive: '#7fa6d8', emissiveIntensity: 0.55 }), ic = [-0.33, -0.2, 0.24, 0.36].map((x, i) => { const m = M(new THREE.ConeGeometry(0.019, 0.12 + 0.05 * hash(i, 2), 7).rotateX(Math.PI), im, false, false); m.position.set(x, 1.515 + Math.abs(x) * 0.12, 0.03); g.add(m); return m; }), dr = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1.7, 1), new THREE.MeshBasicMaterial({ color: '#cfe6ff' })); g.add(m); return m; }); g.traverse(noRay); c.pivot.add(g);
  w.onUpdate((t) => { const T = w.from + t, wet = T > W(56) + 0.08 && T < 24, k = sm(21.5, 24.5, T) * (T < 46 ? 1 : 0); ic.forEach((m) => { m.visible = k > 0.02; m.scale.setScalar(Math.max(0.01, k)); }); dr.forEach((m, i) => { const u = (T * 1.5 + hash(i, 5)) % 1; m.visible = wet; m.position.set(-0.42 + 0.84 * hash(i, 6), 1.55 - 0.9 * u * u, 0.05); }); });
}
/** Fat dark puffs that jump out of the pump's stack at each time, roll up under the roof and thin out. */
function coughs(w, times) { const [px, pz] = MAP.pump; times.forEach((t0, i) => { const o = noRay(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: ['#3a3c46', '#4a4c56', '#33353f'][i % 3], transparent: true, opacity: 0.9, fog: false })), 12)), mx = new THREE.Matrix4(); o.frustumCulled = false; o.renderOrder = 7; w.scene.add(o); w.after.push((t) => { const d = t - t0; o.visible = d > 0 && d < 1.7; if (!o.visible) return; for (let k = 0; k < 12; k++) { const a = hash(k, i) * 6.283, r = 0.34 * hash(k, i + 4), g = 1 - Math.exp(-d * 5), sc = (0.22 + 0.55 * g) * (0.7 + 0.6 * hash(k, i + 8)) * Math.min(1, d * 14) * (1 - sm(0.7, 1.7, d)); mx.compose(V(px - 0.55 + Math.cos(a) * r * g + 0.16 * d, 1.84 + (0.12 + 0.36 * hash(k, i + 6)) * g + 0.1 * d, pz - 0.05 + 0.25 * Math.sin(a) * g + 0.2 * g), w.camera.quaternion, V(sc, sc, sc)); o.setMatrixAt(k, mx); } o.instanceMatrix.needsUpdate = true; }); }); }
const stainMesh = () => { const g = new THREE.Group(); [[0.03, 0.8, 0.085], [-0.03, 0.7, 0.06], [0.07, 0.66, 0.045], [0.0, 0.58, 0.035]].forEach(([x, y, r], i) => { const h = new THREE.Shape(); for (let k = 0; k <= 16; k++) { const a = (k / 16) * 6.283, q = r * (0.75 + 0.5 * hash(k % 16, i)); h[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 1.15); } const m = noRay(new THREE.Mesh(new THREE.ShapeGeometry(h), new THREE.MeshBasicMaterial({ color: i % 2 ? '#8a1a24' : '#6a1018' }))); m.position.set(x, y, 0.012 + i * 0.001); g.add(m); }); return g; };
/** Puffs of frozen breath while someone shouts or sobs. */
function breath(w, c, on, seed = 1) { const st = steam({ at: () => { const p = c.group.position; return [p.x + 0.42 * c.flip, p.y + 1.16, p.z - 0.04]; }, n: 7, rise: 0.28, spread: 0.12, size: 0.13, life: 0.8, color: '#dbe8ff', opacity: 0.28, wind: [0.14 * c.flip, 0], seed, on: (T) => (on(T - w.from) ? 1 : 0) }); w.scene.add(noRay(st)); w.after.push((t) => st.userData.step(w.from + t, w)); }

// ================================================================ places and the camera route; EXIT[n] = beat n+2's first key
const N = [0.62, 5.75], F = [-1.45, 5.62], P2 = [[-4.66, -5.45], [-3.95, -5.2], [-3.24, -5.45]], FIELD = [-5.06, 0.25], B = MAP.hero;
const K0 = K([-4.62, 1.5, 5.5], [-5.0, 1.12, 0], 60);
const EXIT = [
  K([-3.925, 1.15, 3.3], [-4.15, 0.26, 2.0], 52),              // 1 -> 2: at the head of the row
  KH([0.28, 1.55, 8.3], H(N), 0.42, 54),                     // 2 -> 3: over the fence at the neighbour
  KH([-1.25, 1.5, 8.35], H(F), 0.42, 54),                    // 3 -> 4: along his arm to the farmer
  K([-0.4, 3.4, 10.2], [-0.5, 1.2, 1], 62),                  // 4 -> 5: climbing
  K([3.0, 1.9, 14.0], [1.4, 1.35, 6], 60),                   // 5 -> 6: back up the fence line
  KH([1.2, 1.5, 9.1], [1.0, HEAD, 5.95], 0.42, 56),          // 6 -> 7: beside him as he turns home
  K([5.6, 4.6, 10.2], [-8, 3.0, 7.2], 62),                   // 7 -> 8: along the cable
  K([-11.6, 1.8, 9.3], [-10.6, 1.2, 4.0], 60),               // 8 -> 9: leaving the shed
  KH([-11.0, 1.6, 9.4], [-12.1, HEAD, 5.9], 0.42, 57),       // 9 -> 10: beside the farmer
  K([-11.4, 1.6, 8.8], [-13.4, 1.05, 4.6], 58),              // 10 -> 11: back along the pipe
  K([-1.0, 1.9, 9.6], [0.9, 1.4, 4.9], 60),                  // 11 -> 12: over the fence end
  K([-1.3, 1.35, 7.7], [-3.0, 0.8, 2.4], 58),                // 12 -> 13: back to her field
  K([-3.85, 0.5, 2.05], [-4.05, 0.27, 1.35], 46),            // 13 -> 14: on the bright red berry
  K([-8.0, 1.95, 11.2], [-8.1, 0.1, 9.15], 44),               // 14 -> 15: down to the fire
  KH([-8.0, 1.45, 11.05], [-8.1, HEAD, 7.45], 0.4, 58),      // 15 -> 16: to the fence
];

/** Someone from the neighbouring beat who is on screen at the join: shown only while show(t). */
function guest(w, look, pos, key, show, o = {}) { const c = person(w, look, pos, { name: `col-${look.id}-join`, keys: [[0, ...key]], ...o }); w.onUpdate((t) => { c.group.visible = !!show(t); }); return c; }
// ================================================================ beat 1: water on the coldest night
function b1(s) {
  const [w, api, at] = world(s, { r: 3.6 }), len = w.len;
  const f = person(w, CAST.farmer, F, { name: 'farmer', keys: [[0, 'push', 'neutral', TR], [1.55, 'push', 'angry', TR], [at(9), 'push', 'shout', RED]], lean: (t) => 0.1 * sm(1.5, 1.9, t) - 0.24 * sm(at(9) - 0.08, at(9) + 0.04, t) + 0.14 * sm(at(9) + 0.2, at(9) + 0.5, t) });
  const f2 = person(w, CAST.farmer, FIELD, { name: 'farmer-field', keys: [[0, 'shrug', 'worried', TR], [at(20) + 0.1, 'shrug', 'angry', TR], [at(21), 'peek', 'worried', TC], [at(23), 'shrug', 'shout', RED]], lean: (t) => -0.07 * sm(at(20), at(21), t) });
  const run2 = person(w, CAST.weeper, [-4.0, -3.3], { name: 'weeper', keys: [[0, 'cheer', 'scream', TL]] });
  const r3 = person(w, CAST.weeper, [-3.925, -1.6], { name: 'weeper-run', keys: [[0, 'run', 'scream', TL]] }), r4 = person(w, CAST.biter, [-3.925, -3.0], { name: 'biter-run', keys: [[0, 'cheer', 'shout', TR]] }); march(w, r3, [-3.925, -0.9], [-3.925, 1.9], 0, 1.6, { stepL: 0.47, pose: 'run' }); march(w, r4, [-6.225, -2.2], [-6.225, -0.8], 0, 1.6, { stepL: 0.52 }); w.onUpdate((t) => { r3.group.visible = t < 2.2; r4.group.visible = t < 1.28; });

  w.onUpdate((t) => { f.group.visible = t < 3.0; f2.group.visible = run2.group.visible = t > at(14) + 0.05; run2.motion.lean += 0.25 * Math.sin((t - at(21)) * 9) * Math.exp(-Math.max(0, t - at(21)) * 2) * (t > at(21) ? 1 : 0); });
  breath(w, f2, (t) => t > at(20), 5); lit(w, [0, [-4, 3], 8], [1.3, [-2, 5], 6], [2.7, [-4.6, 0], 7]);
  w.dof = { focus: 5 }; w.onUpdate((t) => { w.dof.focus = t < 1.3 ? 4 : t < 2.7 ? 3.1 : lerp(9, 1.25, sm(3.3, 3.95, t)) + (t > at(20) - 0.1 ? 2.2 * sm(at(20) - 0.1, at(21), t) : 0); });
  cam(w, [[0, K0], [1.02, K([-4.5, 1.45, 4.85], [-5.0, 1.08, 0], 62), 'linear'], [at(8) + 0.05, KH([-1.75, 1.5, 8.8], H(F), 0.42, 57)], [at(9) + 0.12, KH([-1.5, 1.45, 8.2], H(F), 0.42, 55)], [at(9) + 0.56, KH([-1.6, 1.5, 8.2], H(F), 0.42, 55), 'linear'], [at(11) + 0.25, K([-3.9, 3.5, 4.2], [-5.2, 0.3, -8], 64), 'out'], [at(14) + 0.04, K([-3.84, 0.98, 2.62], [-4.1, 0.3, 1.35], 48)], [at(20) - 0.2, K([-3.8, 0.86, 2.28], [-4.1, 0.3, 1.35], 47), 'linear'], [at(21) + 0.02, KH([-4.55, 1.5, 3.65], H(FIELD), 0.42, 60)], [at(24), KH([-4.5, 1.45, 3.45], H(FIELD), 0.42, 60), 'linear'], [len, EXIT[0]]], [[at(9) + 0.02, 0.02]]);
  story(w, s, { keys: [9, 14, 21], focus: [{ name: 'red berry', obj: () => api.hero, words: [14], dt: 0.2, minArea: 0.015 }, { name: 'farmer', obj: () => f.mesh, words: [9], minArea: 0.06 }], asserts: [{ name: 'sprinkler on from frame 0', fn: (t) => S.power(0, s.from + t) > 0.15 }] });
  return w;
}
// ================================================================ beat 2: everything locks in ice, the pickers break down
function b2(s) {
  const [w, api, at] = world(s, { focus: [-4.2, 0.6], r: 4.2 }), len = w.len;
  const c = person(w, CAST.weeper, P2[1], { name: 'weeper', keys: [[0, 'stunned', 'worried', TC], [at(34), 'stunned', 'sad', TC], [at(37) - 0.05, 'clutch', 'cry', TC]] });
  const sh = person(w, CAST.shouter, P2[0], { name: 'shouter', keys: [[0, 'raise', 'worried', TR], [at(35), 'raise', 'shout', RED], [at(38), 'cheer', 'scream', TR]] });
  const bi = person(w, CAST.biter, P2[2], { name: 'biter', keys: [[0, 'peek', 'worried', TL], [at(36), 'peek', 'stunned', TL], [at(38) + 0.1, 'peek', 'cry', TL]] });
  breath(w, c, (t) => t > at(37), 2); breath(w, sh, (t) => t > at(35), 3); void bi; lit(w, [0, [-4.2, 1], 6], [at(33), [-4, -4.6], 6]);
  // tears freeze as they fall and clink on the ground
  { const n = 16, m = noRay(new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.03, 0), SD('#d8ecff', { roughness: 0.05, emissive: '#7fb0ea', emissiveIntensity: 0.7 }), n)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; w.scene.add(m); w.after.push((t) => { const d = t - at(39) + 0.1; m.visible = d > 0; for (let i = 0; i < n; i++) { const u = d - i * 0.045, tl = 0.46, k = Math.min(Math.max(u, 0), tl), b = Math.max(0, u - tl), sd = i % 2 ? 1 : -1, sc = u < 0 ? 0 : 1; q.setFromEuler(new THREE.Euler(k * 9 + i, i, k * 7)); mx.compose(V(P2[1][0] + sd * (0.2 + 0.5 * k + 0.25 * Math.min(b, 0.5)), Math.max(0.03, 1.15 - 4.9 * k * k + 0.12 * Math.abs(Math.sin(b * 11)) * Math.exp(-b * 5)), P2[1][1] + 0.3), q, V(sc, sc, sc)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); }
  w.dof = { focus: 2 }; w.onUpdate((t) => { w.dof.focus = lerp(1.6, 3.8, sm(at(33), at(36), t)) + (t > len - 0.6 ? 6 * sm(len - 0.6, len - 0.35, t) * (1 - sm(len - 0.3, len, t)) - 1.2 * sm(len - 0.3, len, t) : 0); });
  const mid = [-3.95, HEAD, -5.35];
  cam(w, [[0, EXIT[0]], [at(26) + 0.1, K([-3.925, 1.0, 2.5], [-4.2, 0.26, 1.35], 48)], [at(28) + 0.05, K([-3.925, 1.0, 1.6], [-4.22, 0.26, 0.45], 48)], [at(30) + 0.03, K([-3.925, 0.98, 0.3], [-4.24, 0.26, -0.85], 46)], [at(33), K([-3.925, 1.0, 0.05], [-4.24, 0.26, -1.1], 46), 'linear'], [at(36) + 0.05, KH([-3.95, 1.5, -1.1], mid, 0.43, 58)], [at(37), KH([-3.95, 1.5, -1.2], mid, 0.43, 58), 'linear'], [at(39) + 0.02, KH([-3.95, 1.45, -1.55], mid, 0.43, 58)], [len - 0.62, KH([-3.95, 1.5, -1.5], mid, 0.43, 58), 'linear'], [len, EXIT[1]]]);
  guest(w, CAST.neighbour, N, ['point', 'shout', TR], (t) => t > len - 0.6, { flip: true }); guest(w, CAST.farmer, F, ['push', 'neutral', TR], (t) => t > len - 0.6); guest(w, CAST.farmer, FIELD, ['shrug', 'shout', RED], (t) => t < 0.45);
  story(w, s, { keys: [28, 30, 37, 39], focus: [{ name: 'crying picker', obj: () => c.mesh, words: [37, 39], minArea: 0.03 }], asserts: [{ name: 'row is iced on "locked"', fn: (t) => t < at(31) || api.ice.userData.u.op.value > 0 }] });
  return w;
}
// ================================================================ beat 3: "You're fighting ice with more ice?"
function neighbourAt(w, o) { const c = person(w, CAST.neighbour, o.pos || N, { name: 'neighbour', flip: true, ...o }); wetHat(w, c); return c; }
function b3(s) {
  const [w, , at] = world(s, { focus: [-2.5, 1], r: 3 }), len = w.len, laugh = at(46);
  const c = neighbourAt(w, { speak: { words: [40, 45], open: 'shout', closed: 'laugh', stress: { 44: 'surprised' } }, keys: [[0, 'point', 'shout', TR], [at(43), 'shrug', 'shout', TC], [laugh - 0.02, 'hold', 'laugh', TR], [laugh + 0.38, 'point', 'laugh', TR]], lean: (t) => 0.05 * sm(at(42) - 0.1, at(42) + 0.05, t) + 0.16 * sm(laugh - 0.05, laugh + 0.12, t) });
  const p = person(w, CAST.shouter, [-3.4, 4.9], { name: 'shouter', keys: [[0, 'hips', 'angry', TR], [laugh, 'cheer', 'shout', RED]] }), f = person(w, CAST.farmer, F, { name: 'farmer', keys: [[0, 'push', 'neutral', TR], [laugh, 'push', 'smug', TR]] }); void p; void f;
  for (const [i, dt] of [0, 0.22, 0.44].entries()) burst(w, { at: [0.03, 1.08, 5.8], t0: laugh + 0.06 + dt, seed: i * 7 + 2, n: 30 }); breath(w, c, () => true, 4); lit(w, [0, [0, 5.4], 6]);
  cam(w, [[0, EXIT[1]], [at(42) + 0.02, KH([0.34, 1.52, 7.95], H(N), 0.42, 53)], [at(44) + 0.05, KH([0.46, 1.5, 7.55], H(N), 0.42, 51)], [at(45), KH([0.47, 1.5, 7.52], H(N), 0.42, 51), 'linear'], [laugh + 0.14, KH([0.2, 1.42, 8.1], [N[0] - 0.12, HEAD - 0.05, N[1]], 0.42, 55)], [laugh + 0.42, KH([0.16, 1.42, 8.15], [N[0] - 0.12, HEAD - 0.05, N[1]], 0.42, 55), 'linear'], [len, EXIT[2]]], [[laugh + 0.06, 0.012], [laugh + 0.28, 0.012]]);
  story(w, s, { keys: [42, 44, 46], focus: [{ name: 'neighbour', obj: () => c.mesh, words: [42, 45], minArea: 0.08 }] });
  return w;
}
// ================================================================ beat 4: she just opens the valve wider
function b4(s) {
  const [w, api, at] = world(s, { focus: [-2.5, 1], r: 3 }), len = w.len, soak = at(56);
  const f = person(w, CAST.farmer, F, { name: 'farmer', keys: [[0, 'push', 'smug', TR], [at(51), 'push', 'smug', TR], [at(55), 'push', 'smug', { turn: 0.6 }]], lean: (t) => -0.05 * sm(at(51), at(51) + 0.2, t) + 0.03 * Math.sin((t - at(51)) * 9) * (t > at(51) && t < at(56) ? 1 : 0) });
  const c = neighbourAt(w, { keys: [[0, 'hold', 'laugh', TR], [soak - 0.05, 'stunned', 'scream', TC], [soak + 0.42, 'shrug', 'stunned', TC]], lean: (t) => -0.13 * sm(soak - 0.04, soak + 0.08, t) });
  person(w, CAST.shouter, [-3.4, 4.9], { name: 'shouter', keys: [[0, 'cheer', 'shout', TR], [soak, 'cheer', 'laugh', TR]] });
  const j = jet({ from: () => [HEADS[1][0] + 0.18, 1.42, HEADS[1][1]], to: () => [N[0] - 0.02, 1.66, N[1] + 0.02], power: (T) => 0.8 * sm(W(56) - 0.24, W(56) - 0.02, T) * (1 - sm(W(56) + 0.28, W(56) + 0.5, T)), sag: 0.75, seed: 6, r: 0.034 }); w.scene.add(noRay(j)); w.after.push((t) => j.userData.step(s.from + t, w));
  burst(w, { at: [N[0], 1.7, N[1] + 0.12], t0: soak, n: 60, v: 1.9, up: 2.6, size: 0.022, life: 0.62, color: '#d8ecff', seed: 9 }); breath(w, c, () => true, 4); lit(w, [0, [-0.4, 5.4], 6]);
  cam(w, [[0, EXIT[2]], [at(51) + 0.1, K([-1.3, 1.42, 7.95], [-1.3, 1.14, 5.75], 55)], [at(53), K([-1.31, 1.42, 7.9], [-1.3, 1.14, 5.75], 55), 'linear'], [at(54) + 0.05, KH([-1.35, 1.5, 7.9], H(F), 0.42, 54)], [soak - 0.3, KH([-1.33, 1.5, 7.85], H(F), 0.42, 54), 'linear'], [soak + 0.03, KH([0.3, 1.55, 8.35], H(N), 0.44, 56), 'out'], [soak + 0.4, KH([0.32, 1.55, 8.4], H(N), 0.44, 56), 'linear'], [len, EXIT[3], 'in']]);
  story(w, s, { keys: [51, 56], focus: [{ name: 'valve wheel', obj: () => api.wheel, words: [51, 53], dt: 0.12, minArea: 0.012 }, { name: 'neighbour soaked', obj: () => c.mesh, words: [56], minArea: 0.06 }] });
  return w;
}
// ================================================================ beat 5: both farms, one market, one frozen night
function b5(s) {
  const [w, api, at] = world(s, { focus: [0, 0], r: 0 }), len = w.len, ks = [MAP.stall[0], 11.78];
  const box2 = M(new THREE.BoxGeometry(0.9, 0.3, 0.6).translate(ks[0], 0.15, ks[1]), SD('#8a6a48')); w.scene.add(box2);
  const k = person(w, CAST.keeper, ks, { y: 0.3, name: 'keeper', keys: [[0, 'hold', 'happy', TC], [at(67) + 0.1, 'stunned', 'worried', TC], [at(70), 'raise', 'shout', TC], [at(72), 'clutch', 'cry', TC]] });
  for (const [look, x, z, e] of [['weeper', -3.6, 5.9, 'cry'], ['shouter', -4.5, 5.9, 'shout'], ['biter', -2.7, 6.0, 'worried']]) person(w, CAST[look], [x, z], { name: `col-${look}`, keys: [[0, e === 'shout' ? 'cheer' : 'clutch', e, TC]] });
  person(w, CAST.farmer, F, { name: 'col-farmer', keys: [[0, 'push', 'smug', TR]] }); const n = neighbourAt(w, { name: 'col-neighbour', keys: [[0, 'shrug', 'stunned', TC], [0.45, 'cheer', 'angry', RED], [at(68), 'hips', 'smug', TR]] }); void n;
  // frost runs over the stall
  const fr = noRay(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.8).rotateX(-Math.PI / 2).translate(MAP.stall[0], 0.965, MAP.stall[1]), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#e4f0ff', transparent: true, opacity: 0 })))); fr.renderOrder = 2; w.scene.add(fr); w.onUpdate((t) => { fr.material.opacity = 0.85 * S.stallFreeze(s.from + t); fr.scale.x = 0.3 + 1.4 * S.stallFreeze(s.from + t); });
  { const wind = steam({ at: (T, i) => [MAP.stall[0] - 3 + 5 * hash(i, 4), 0.9 + hash(i, 5), MAP.stall[1] + 0.9 * hash(i, 6)], n: 26, rise: 0.2, spread: 0.5, size: 0.7, life: 0.9, color: '#d6e6ff', opacity: 0.22, wind: [2.2, 0.1], seed: 14, on: (T) => S.stallFreeze(T) * (1 - S.stallSlump(T)) }); w.scene.add(noRay(wind)); w.after.push((t) => wind.userData.step(s.from + t, w)); }
  lit(w, [0, [0, 0], 17], [at(63) + 0.2, [4.5, 12.8], 6]); w.dof = { focus: 14 }; w.onUpdate((t) => { w.dof.focus = lerp(16, 4.4, sm(at(63), at(65), t)) - 1.9 * sm(at(68), at(69), t) + 1.4 * sm(at(72), at(74), t); });
  const kh = [ks[0], HEAD + 0.3, ks[1]];
  cam(w, [[0, EXIT[3]], [at(60) + 0.05, K([-0.3, 11.2, 14.6], [0, 0, -3.6], 62)], [at(63), K([0.3, 11.8, 14.2], [0.1, 0, -3.8], 62), 'linear'], [at(65) + 0.02, KH([4.5, 1.8, 16.9], kh, 0.38, 58)], [at(67) + 0.1, KH([4.5, 1.8, 16.7], kh, 0.38, 58), 'linear'], [at(69) + 0.02, K([4.2, 1.85, 15.0], [4.2, 1.27, 12.4], 57)], [at(71), K([4.25, 1.85, 14.9], [4.22, 1.27, 12.4], 57), 'linear'], [at(73) + 0.12, KH([4.5, 1.75, 15.9], kh, 0.42, 56)], [at(75) + 0.1, KH([4.48, 1.75, 15.7], kh, 0.42, 56), 'linear'], [len, EXIT[4]]]);
  story(w, s, { keys: [60, 65, 69, 72], focus: [{ name: 'baskets', obj: () => api.baskets, words: [68, 71], minArea: 0.03 }, { name: 'stall keeper', obj: () => k.mesh, words: [74], minArea: 0.04 }] });
  return w;
}
// ================================================================ beat 6: the empty cone
function b6(s) {
  const [w, , at] = world(s, { focus: [-2.5, 1], r: 3 }), len = w.len, off = at(92) + 0.24;
  const c = neighbourAt(w, { speak: { words: [88, 92], open: 'laugh', closed: 'smug', stress: { 89: 'shout', 91: 'shout' } }, keys: [[0, 'hips', 'smug', TR], [at(78) - 0.05, 'pointer', 'smug', TR], [at(87), 'pointer', 'happy', TC], [at(92) + 0.2, 'pointer', 'laugh', TR]], lean: (t) => 0.13 * sm(at(78) - 0.1, at(78) + 0.14, t) - 0.05 * sm(at(88), at(88) + 0.2, t) });
  const co = cone(); holds(w, c, [[co, { hand: 'pointer', rot: [0.12, 0, 0] }, (t) => t > at(78) - 0.05]]);
  w.onUpdate((t) => { c.fists.forEach((f) => { f.position.z = 0.13; }); co.rotation.z = -0.1 * sm(at(84), at(87), t); });
  const f = person(w, CAST.farmer, F, { name: 'farmer', keys: [[0, 'push', 'neutral', TL], [at(79), 'push', 'angry', TR], [at(91), 'push', 'angry', RED]] }), p = person(w, CAST.weeper, [-3.4, 4.85], { name: 'weeper', keys: [[0, 'clutch', 'cry', TC]] }); void f; void p; void off; breath(w, c, () => true, 4); lit(w, [0, [0, 5.4], 6]);
  w.dof = {}; w.onUpdate((t) => { const k = sm(at(85), at(87), t) * (1 - sm(at(88) - 0.15, at(88) + 0.2, t)); w.dof.focus = k > 0.02 ? lerp(2.7, 2.1, k) : undefined; });
  const NN = [N[0] - 0.1, HEAD, N[1]];
  cam(w, [[0, EXIT[4]], [at(78) + 0.03, KH([0.18, 1.52, 8.5], NN, 0.42, 55, -0.12)], [at(81), KH([0.12, 1.52, 8.35], NN, 0.42, 55, -0.12), 'linear'], [at(84), KH([0.1, 1.5, 8.2], NN, 0.42, 54, -0.12)], [at(87) + 0.05, K([0.52, 1.5, 7.9], [0.47, 1.2, 5.8], 53)], [at(88) - 0.1, K([0.52, 1.5, 7.85], [0.47, 1.2, 5.8], 53), 'linear'], [at(89) + 0.05, KH([0.2, 1.5, 8.15], NN, 0.43, 54, -0.12)], [at(91) + 0.1, KH([0.24, 1.5, 7.95], NN, 0.43, 54, -0.12)], [at(92) + 0.02, KH([0.25, 1.5, 7.92], NN, 0.43, 54, -0.12), 'linear'], [len, EXIT[5]]]);
  story(w, s, { keys: [78, 87, 89, 91], focus: [{ name: 'empty cone', obj: () => co, words: [87], dt: 0.1, minArea: 0.03 }, { name: 'neighbour', obj: () => c.mesh, words: [79, 91], minArea: 0.08 }] });
  return w;
}
// ================================================================ beat 7: he goes to bed laughing
function b7(s) {
  const [w, api, at] = world(s, { focus: [4.5, 2], r: 5, hisNear: true }), len = w.len, A = [0.85, 5.85], Z = [4.15, 6.1], t0 = 0.16, t1 = at(100) + 0.1;
  const c = neighbourAt(w, { pos: A, flip: true, keys: [[0, 'pointer', 'smug', TR], [0.12, 'stand', 'laugh', TR], [at(97), 'stand', 'smug', TR], [at(99), 'stand', 'happy', TR]] }); march(w, c, A, Z, t0, t1, {}); const co = cone(), co2 = cone(); holds(w, c, [[co, { hand: [0.294, 0.71], rot: [0, 0, -0.2], scale: 0.85 }, (t) => t >= 0.12], [co2, { hand: 'pointer', rot: [0.12, 0, -0.1] }, (t) => t < 0.12]]); const coF = c.pivot.children[c.pivot.children.indexOf(co) + 1]; w.onUpdate((t) => { c.flip = t < 0.12 ? -1 : 1; if (!c.stepping) c.pivot.scale.x = c.flip; const m = t < 0.12 ? 1 : Math.sign(c.pivot.scale.x); co.position.x = 0.294 * m; co.rotation.z = -0.2 * m; coF.position.x = 0.294 * m; });   // the cone stays in the same hand while the drawing is mirrored on every other step
  for (let i = 1; i <= 6; i++) burst(w, { at: [lerp(A[0], Z[0], i / 6), 0.06, 6.15], t0: t0 + (i * (t1 - t0)) / 6, n: 16, color: '#c9a47c', v: 0.9, up: 0.8, size: 0.022, life: 0.55, seed: i * 3 });
  const [wx, , wz] = MAP.win, bed = at(104), hatT = at(105) + 0.12; const z = person(w, CAST.sleeper, [wx - 0.12, wz - 1.0], { name: 'sleeper', behind: true, y: 0.5, keys: [[0, 'cheer', 'happy', TC], [bed + 0.02, 'hold', 'laugh', TC], [hatT + 0.1, 'cheer', 'laugh', TC]] });
  z.contact.visible = false; w.onUpdate((t) => { const u = clamp01((t - bed + 0.3) / 0.3), d = Math.max(0, t - bed); z.group.position.y = lerp(0.62, 0.3, u * u) + 0.08 * Math.abs(Math.sin(d * 12)) * Math.exp(-d * 5); api.quilt.scale.y = 1 - 0.25 * Math.exp(-d * 6) * (t > bed ? 1 : 0); c.group.visible = t < bed - 0.25; z.group.visible = t > at(101); });
  // the thought of her field: feathers jump out of the pillow
  burst(w, { at: [wx, 1.35, wz - 0.75], t0: bed, n: 26, color: '#fffaf0', v: 0.9, up: 1.5, size: 0.03, life: 0.95, seed: 31 });
  lit(w, [0, [2.6, 5.8], 6], [at(101), [13.4, 6], 7]); w.dof = {}; w.onUpdate((t) => { w.dof.focus = t < at(101) ? undefined : t < len - 0.4 ? 4.4 : 12; });
  cam(w, [[0, EXIT[5]], [at(95), KH([1.9, 1.5, 9.25], [1.9, HEAD, 5.95], 0.42, 56)], [at(98), KH([3.2, 1.5, 9.3], [3.1, HEAD, 6.0], 0.42, 56), 'linear'], [at(99) + 0.1, KH([3.9, 1.35, 9.1], [3.75, HEAD, 6.05], 0.4, 58)], [at(101) + 0.22, KH([4.3, 1.4, 9.15], [4.15, HEAD, 6.1], 0.4, 58), 'linear'], [bed - 0.02, KH([wx - 0.2, 1.8, 10.0], [wx - 0.12, 1.72, wz - 1], 0.43, 50), 'out'], [at(105) + 0.05, KH([wx - 0.15, 1.78, 9.6], [wx - 0.12, 1.72, wz - 1], 0.43, 50)], [len - 0.42, KH([wx - 0.18, 1.78, 9.6], [wx - 0.12, 1.72, wz - 1], 0.43, 50), 'linear'], [len, EXIT[6], 'in']]);
  guest(w, CAST.farmer, [-12.72, 5.98], ['lean', 'blink', TL], (t) => t > len - 0.45); guest(w, CAST.biter, [-15.75, 6.0], ['stand', 'sleepy', TR], (t) => t > len - 0.45);
  story(w, s, { keys: [99, 104, 105], focus: [{ name: 'neighbour', obj: () => c.mesh, words: [96], minArea: 0.05 }, { name: 'neighbour in bed', obj: () => z.mesh, words: [105], dt: 0.1, minArea: 0.03 }] });
  return w;
}
// ================================================================ beat 8: three in the morning, the pump dies
function b8(s) {
  const [w, api, at] = world(s, { focus: [-9, 3], r: 3 }), len = w.len, SL = [-12.72, 5.98], [px, pz] = MAP.pump;
  const f = person(w, CAST.farmer, SL, { name: 'farmer', keys: [[0, 'lean', 'blink', TL], [at(113) + 0.16, 'lean', 'sleepy', TL], [at(114) + 0.12, 'stunned', 'surprised', TL], [at(115) + 0.1, 'raise', 'worried', TL], [at(117) + 0.02, 'clutch', 'scream', TL]], lean: (t) => (t < at(114) ? 0.09 + 0.025 * Math.sin(t * 2.4) : 0) });
  const p = person(w, CAST.biter, [-15.75, 6.0], { name: 'biter', keys: [[0, 'stand', 'sleepy', TR], [at(114) + 0.3, 'shrug', 'worried', TR], [at(116), 'peek', 'scream', TR], [at(117) + 0.2, 'clutch', 'cry', TR]] });
  // z z z
  { const zt = [0, 1, 2].map((i) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.font = '900 58px Montserrat, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.strokeStyle = '#16141c'; x.strokeText('z', 32, 32); x.fillStyle = '#ffffff'; x.fillText('z', 32, 32); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = noRay(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false })))); w.scene.add(m); return m; }); w.after.push((t) => zt.forEach((m, i) => { const u = (t * 0.55 + i / 3) % 1; m.visible = t < at(113) + 0.2; m.quaternion.copy(w.camera.quaternion); m.position.set(SL[0] + 0.32 + 0.22 * u, 1.65 + 0.5 * u, SL[1] + 0.1); m.scale.setScalar(0.5 + u); m.material.opacity = Math.sin(u * Math.PI); })); }
  // the coughs: three fat dark puffs that jump out of the stack, roll up under the roof and thin out
  coughs(w, [at(114), at(114) + 0.34, at(115) + 0.3]);
  // sparks and a bolt fly when it shakes
  burst(w, { at: [px + 0.3, 1.0, pz + 0.5], t0: at(115) + 0.05, n: 34, color: '#ffcf6a', v: 2.4, up: 3, size: 0.02, life: 0.8, seed: 3 }); burst(w, { at: [px - 0.5, 1.0, pz + 0.5], t0: at(116), n: 34, color: '#ffcf6a', v: 2.4, up: 3, size: 0.02, life: 0.8, seed: 8 });
  breath(w, f, () => true, 6); lit(w, [0, [-13, 5], 7]); w.dof = {}; w.onUpdate((t) => { w.dof.focus = t < 0.6 ? 9 : 4.2; });
  cam(w, [[0, EXIT[6]], [at(110) + 0.1, K([-12.7, 1.95, 10.6], [-13.3, 1.62, 4.8], 58), 'out'], [at(113), K([-12.9, 1.9, 10.3], [-13.3, 1.6, 4.8], 58), 'linear'], [at(114) + 0.02, K([-14.1, 1.5, 8.5], [-14.14, 1.12, 4.8], 55)], [at(115) - 0.1, K([-14.1, 1.5, 8.45], [-14.14, 1.12, 4.8], 55), 'linear'], [at(115) + 0.25, K([-14.12, 1.4, 7.75], [-14.14, 1.05, 4.8], 53)], [at(117) - 0.1, K([-14.12, 1.4, 7.7], [-14.14, 1.05, 4.8], 53), 'linear'], [at(117) + 0.12, KH([-13.0, 1.5, 9.0], [-12.98, HEAD, SL[1]], 0.42, 56), 'out'], [len - 0.2, KH([-12.95, 1.5, 8.85], [-12.98, HEAD, SL[1]], 0.42, 56), 'linear'], [len, EXIT[7]]], [[at(114) + 0.05, 0.02], [at(115) + 0.05, 0.03, 3], [at(116) + 0.05, 0.03, 3]]);
  story(w, s, { keys: [114, 115, 117], focus: [{ name: 'pump', obj: () => api.pump, words: [114, 115], minArea: 0.05 }, { name: 'farmer', obj: () => f.mesh, words: [117], minArea: 0.05 }], asserts: [{ name: 'pump stopped after "dies"', fn: (t) => t < at(117) + 0.4 || S.pumpOn(s.from + t) < 0.05 }] }); void p;
  return w;
}
// ================================================================ beat 9: the water stops and the ice goes milky
function b9(s) {
  const [w, api, at] = world(s, { focus: [-6.2, 1.6], r: 3.6 }), len = w.len;
  person(w, CAST.weeper, [-3.5, 6.2], { name: 'col-weeper', keys: [[0, 'clutch', 'cry', TL]] }); person(w, CAST.shouter, [-2.6, 6.4], { name: 'col-shouter', keys: [[0, 'cheer', 'scream', TL], [at(126), 'raise', 'shout', TR]] }); person(w, CAST.biter, [-1.75, 6.2], { name: 'col-biter', keys: [[0, 'hold', 'cry', TC]] });
  const f = person(w, CAST.farmer, [-12.72, 5.98], { name: 'farmer', keys: [[0, 'clutch', 'scream', TL], [0.5, 'lift', 'angry', TR], [len - 0.3, 'run', 'shout', RED]] }); holds(w, f, [[wrench(), { hand: 'lift' }, (t) => t > 0.5 && t < len - 0.3], [wrench(), { hand: 'run', rot: [0, 0, -2.1] }, (t) => t >= len - 0.3]]);
  lit(w, [0, [-6.4, 2], 7], [at(126), [-2, 1], 12]); w.dof = { focus: 8 }; w.onUpdate((t) => { w.dof.focus = lerp(8, 1.7, sm(at(122), at(125), t)) + 10 * sm(at(126), at(128), t); });
  cam(w, [[0, EXIT[7]], [at(120) + 0.2, K([-8.0, 2.3, 8.2], [-6.3, 0.7, -2.6], 62)], [at(121) + 0.1, K([-7.6, 2.2, 7.9], [-6.2, 0.7, -2.6], 62), 'linear'], [at(125) + 0.03, K([-6.2, 0.74, 3.3], [-6.62, 0.34, 1.2], 52)], [at(125) + 0.36, K([-6.2, 0.7, 3.05], [-6.62, 0.34, 1.0], 52), 'linear'], [at(128) + 0.05, K([-0.9, 7.2, 12.9], [-0.8, 0.2, 2.4], 64)], [len - 0.42, K([-1.1, 7.0, 12.9], [-0.85, 0.2, 2.4], 64), 'linear'], [len, EXIT[8]]]);
  story(w, s, { keys: [120, 125, 128], asserts: [{ name: 'jets are dying', fn: (t) => S.power(3, s.from + t) < (t < 0.3 ? 0.7 : 0.4) }, { name: 'ice is milky on "danger"', fn: (t) => t < at(125) + 0.2 || S.cloud(s.from + t) > 0.35 }] }); void api;
  return w;
}
// ================================================================ beat 10: the wrench
const EL = [-8.98, 5.62];
function wrenches(w, c, t1, t2) { const mk = (hand, rot, show) => [wrench(), { hand, rot }, show]; holds(w, c, [mk('run', [0, 0, -2.1], (t) => c.stepping), mk('lift', [0, 0, 0.2], (t) => !c.stepping && (t < t1 - 0.07 || (t > t1 + 0.34 && t < t2 - 0.07))), mk('pointer', [0, 0, -1.42], (t) => !c.stepping && ((t >= t1 - 0.07 && t <= t1 + 0.34) || t >= t2 - 0.07))]); }
function b10(s) {
  const [w, api, at] = world(s, { focus: [-9.5, 3], r: 3.2 }), len = w.len, t1 = S.hit1 - s.from, t2 = S.hit2 - s.from, r1 = at(134) + 0.42;
  const f = person(w, CAST.farmer, [-12.72, 5.98], { name: 'farmer', keys: [[0, 'run', 'shout', RED], [at(134) - 0.02, 'run', 'scream', TR], [r1, 'lift', 'angry', RED], [t1 - 0.07, 'pointer', 'shout', RED], [t1 + 0.34, 'lift', 'angry', SWEAT], [t2 - 0.07, 'pointer', 'shout', RED], [t2 + 0.3, 'pointer', 'laugh', TR]], lean: (t) => { const sk = t - at(134); const hit = (h) => 0.16 * sm(h - 0.45, h - 0.12, t) * (1 - sm(h - 0.1, h - 0.01, t)) - 0.14 * sm(h - 0.1, h, t) * (1 - sm(h + 0.16, h + 0.34, t)); return (sk > 0 && sk < 0.45 ? 0.3 * Math.sin((sk / 0.45) * Math.PI) : 0) + hit(t1) + hit(t2); } });
  march(w, f, [-12.72, 5.98], EL, 0.0, r1, { stepL: 0.47, pose: 'run' }); wrenches(w, f, t1, t2);
  const a = person(w, CAST.shouter, [-7.2, 6.05], { name: 'shouter', keys: [[0, 'cheer', 'shout', TL], [t1 + 0.1, 'cheer', 'surprised', TL], [t2, 'cheer', 'laugh', TL]] }), b = person(w, CAST.weeper, [-6.45, 6.0], { name: 'weeper', keys: [[0, 'clutch', 'cry', TL], [t2 + 0.1, 'cheer', 'laugh', TL]] }); void a; void b;
  for (const [x, dt] of [[-11.1, 0.75], [-10.0, 1.1], [-9.6, 1.25]]) burst(w, { at: [x, 0.05, 6.0], t0: dt, n: 22, v: 1.3, up: 0.9, size: 0.02, life: 0.5, seed: x * 3 });
  // black water starts to move: spray from the freed joint
  { const j = steam({ at: () => [MAP.elbow[0] + 0.05, 0.95, MAP.elbow[1] + 0.12], n: 24, rise: 1.1, spread: 0.35, size: 0.3, life: 0.6, color: '#d6e8ff', opacity: 0.5, wind: [0.1, 0.4], seed: 24, on: (T) => sm(S.hit2, S.hit2 + 0.08, T) * (1 - sm(S.hit2 + 0.5, S.hit2 + 1.1, T)) }); w.scene.add(noRay(j)); w.after.push((t) => j.userData.step(s.from + t, w)); burst(w, { at: [MAP.elbow[0] + 0.05, 0.95, MAP.elbow[1] + 0.15], t0: t2 + 0.02, n: 70, v: 1.7, up: 3.0, size: 0.02, life: 0.7, color: '#cfe6ff', seed: 40 }); }
  breath(w, f, () => true, 6); lit(w, [0, [-10.6, 5.6], 6], [at(134), [-8.6, 5.6], 5]); w.dof = {}; const EH = [EL[0] + 0.25, HEAD, EL[1]];
  cam(w, [[0, EXIT[8]], [at(132), KH([-10.5, 1.5, 9.35], [-11.4, HEAD, 5.85], 0.42, 57)], [at(134) + 0.05, KH([-9.0, 1.5, 9.2], [-9.5, HEAD, 5.7], 0.42, 56)], [at(135) + 0.05, KH([-8.75, 1.45, 8.85], EH, 0.42, 55)], [at(137) + 0.2, KH([-8.7, 1.42, 8.7], EH, 0.42, 55), 'linear'], [t1 - 0.01, KH([-8.65, 1.3, 8.1], EH, 0.4, 56)], [t1 + 0.36, KH([-8.66, 1.32, 8.25], EH, 0.4, 56)], [t2 - 0.35, KH([-8.6, 1.32, 8.2], EH, 0.4, 56), 'linear'], [t2 - 0.01, KH([-8.55, 1.28, 7.95], EH, 0.4, 57)], [t2 + 0.16, KH([-8.6, 1.35, 8.15], EH, 0.41, 57), 'linear'], [len, EXIT[9]]], [[t1, 0.045], [t2, 0.055]]);
  story(w, s, { keys: [134, 139, 143], focus: [{ name: 'farmer', obj: () => f.mesh, words: [135, 139], minArea: 0.06 }], asserts: [{ name: 'pipe ice gone after "free"', fn: (t) => t < t2 + 0.1 || t > t2 }] }); void api;
  return w;
}
// ================================================================ beat 11: the water comes back, the sun comes up
const DANCE = [['shouter', -6.35, 6.2], ['weeper', -5.55, 6.35], ['biter', -4.75, 6.2]];
function b11(s) {
  const [w, api, at] = world(s, { focus: [-6, 2.4], r: 3.4 }), len = w.len;
  const d = DANCE.map(([n, x, z], i) => { const c = person(w, CAST[n], [x, z], { name: n, keys: [[0, 'cheer', 'shout', TL], [at(149) + 0.1 * i, i === 1 ? 'clutch' : 'cheer', i === 1 ? 'cry' : 'laugh', TC], [at(151) + 0.1 * i, i === 2 ? 'raise' : 'cheer', i === 1 ? 'cry' : 'laugh', i === 0 ? TR : TL]] }); c.motion.hop = { t0: at(148) + 0.13 * i, every: 0.44, dur: 0.36, h: 0.13 }; return c; });
  const f = person(w, CAST.farmer, [-3.95, 6.35], { name: 'farmer', keys: [[0, 'cheer', 'shout', TL], [at(150), 'cheer', 'laugh', TL], [at(152), 'hips', 'cry', TC]] }); void d;
  coughs(w, [at(146) - 0.02, at(146) + 0.2, at(146) + 0.42, at(147) - 0.02]); const f0 = person(w, CAST.farmer, [EL[0], EL[1]], { name: 'farmer-pipe', keys: [[0, 'pointer', 'laugh', TR]] }); w.onUpdate((t) => { f0.group.visible = t < 1.0; f.group.visible = t >= 1.0; }); holds(w, f0, [[wrench(), { hand: 'pointer', rot: [0, 0, -1.42] }, () => true]]);
  lit(w, [0, [-12.8, 5], 6], [at(148) - 0.1, [-6, 2], 9], [at(150), [-5, 5.6], 7]); w.dof = {}; w.onUpdate((t) => { w.dof.focus = t < at(147) ? 4.2 : t < at(149) + 0.3 ? 9 : undefined; });
  cam(w, [[0, EXIT[9]], [at(146) + 0.04, K([-13.3, 1.45, 8.3], [-13.9, 1.1, 4.7], 56)], [at(147) - 0.05, K([-13.2, 1.5, 8.35], [-13.8, 1.15, 4.7], 56), 'linear'], [at(149) + 0.06, K([-9.4, 3.6, 8.6], [-6.8, 0.9, -4], 64)], [at(149) + 0.36, K([-9.2, 3.55, 8.7], [-6.8, 1.0, -4], 64), 'linear'], [at(151) + 0.1, KH([-5.2, 1.6, 11.3], [-5.15, HEAD, 6.25], 0.45, 60)], [at(152) + 0.3, KH([-5.1, 1.7, 11.1], [-5.15, HEAD, 6.25], 0.5, 60), 'linear'], [len, EXIT[10]]], [[at(146) + 0.03, 0.03, 4]]);
  guest(w, CAST.neighbour, NM, ['cheer', 'sleepy', TR], (t) => t > len - 0.5);
  story(w, s, { keys: [146, 149, 151], focus: [{ name: 'pump restarts', obj: () => api.pump, words: [146], minArea: 0.04 }, { name: 'farmer', obj: () => f.mesh, words: [152], minArea: 0.03 }], asserts: [{ name: 'water back on "rains"', fn: (t) => t < at(149) + 0.4 || t > at(152) || S.power(3, s.from + t) > 0.5 }] });
  return w;
}
// ================================================================ beat 12: mush
const NM = [1.5, 5.0];
function mushBerry() { const g = new THREE.Group(), m = SD('#6a1420', { roughness: 0.25, emissive: '#3a0a10', emissiveIntensity: 0.4 }); const b = M(new THREE.SphereGeometry(0.075, 16, 12).scale(1.15, 0.75, 0.8), m); g.add(b); g.userData.b = b; return g; }
function b12(s) {
  const [w, api, at] = world(s, { focus: [2.4, 3], r: 3.2, hisNear: true }), len = w.len, sq = at(159);
  const c = person(w, CAST.neighbour, NM, { name: 'neighbour', keys: [[0, 'cheer', 'sleepy', TR], [at(155), 'pointer', 'smug', TR], [at(157), 'pointer', 'surprised', TR], [sq, 'pointer', 'stunned', TR], [sq + 0.17, 'clutch', 'scream', TC]], lean: (t) => -0.06 * sm(at(155) - 0.1, at(157) - 0.1, t) * (1 - sm(sq, sq + 0.2, t)) });
  const mb = mushBerry(); holds(w, c, [[mb, { hand: 'pointer', z: 0.12 }, (t) => t > at(157) - 0.12 && t < sq + 0.17]]); w.onUpdate((t) => { const k = sm(sq - 0.06, sq + 0.06, t); mb.userData.b.scale.set(1 + 0.5 * k, 1 - 0.55 * k, 1 + 0.2 * k); });
  const st = stainMesh(); c.pivot.add(st); w.onUpdate((t) => { st.visible = t > sq + 0.1; });
  // pulp runs through his fingers and falls
  { const n = 22, m = noRay(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), SD('#7a1622', { roughness: 0.2, emissive: '#4a0c14', emissiveIntensity: 0.4 }), n)), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; w.scene.add(m); w.after.push((t) => { const p = c.group.position; for (let i = 0; i < n; i++) { const d = t - sq - 0.02 * i * hash(i, 2), y = 0.98 - 4.9 * d * d * 0.8, k = d < 0 ? 0 : 0.018 + 0.022 * hash(i, 3), g = y < 0.03; mx.compose(V(p.x + 0.4 + 0.16 * (hash(i, 4) - 0.5) * (1 + 2 * Math.min(d, 0.4)), Math.max(0.03, y), p.z + 0.14 + 0.2 * (hash(i, 5) - 0.5)), q, V(k * (g ? 1.7 : 1), k * (g ? 0.35 : 1.4), k * (g ? 1.7 : 1))); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); }
  person(w, CAST.keeper, [3.15, 5.7], { name: 'keeper', keys: [[0, 'stand', 'worried', TL], [at(157), 'stunned', 'stunned', TL], [sq + 0.1, 'raise', 'scream', TL]] }); breath(w, c, () => true, 4);
  lit(w, [0, [2, 4.8], 6]); w.dof = {}; const NH = [NM[0] + 0.12, HEAD, NM[1]];
  cam(w, [[0, EXIT[10]], [at(154) + 0.12, KH([1.5, 1.5, 8.2], NH, 0.42, 56)], [at(156), KH([1.55, 1.5, 8.0], NH, 0.42, 56), 'linear'], [at(157) + 0.02, KH([1.7, 1.4, 7.25], [NM[0] + 0.2, HEAD, NM[1]], 0.36, 56)], [sq - 0.05, KH([1.7, 1.4, 7.2], [NM[0] + 0.2, HEAD, NM[1]], 0.36, 56), 'linear'], [sq + 0.2, KH([1.55, 1.5, 7.5], [NM[0], HEAD, NM[1]], 0.43, 54)], [len - 0.12, KH([1.5, 1.5, 7.45], [NM[0], HEAD, NM[1]], 0.43, 54), 'linear'], [len, EXIT[11]]]);
  SHED.forEach(([n, x, z]) => guest(w, CAST[n], [x, z], ['stunned', 'worried', TC], (t) => t > len - 0.3));
  story(w, s, { keys: [154, 157, 159], focus: [{ name: 'neighbour', obj: () => c.mesh, words: [157, 159], minArea: 0.07 }], asserts: [{ name: 'his plants are dead', fn: () => api.his.uDead.value > 0.95 }] });
  return w;
}
// ================================================================ beat 13: the ice cracks off, the berry is bright red
const SHED = [['shouter', -5.08, -0.75], ['weeper', -3.925, -1.2], ['biter', -2.78, -0.75]];
function b13(s) {
  const [w, api, at] = world(s, { focus: [-4.2, 0.6], r: 4.4 }), len = w.len;
  SHED.map(([n, x, z], i) => person(w, CAST[n], [x, z], { name: n, keys: [[0, 'stunned', 'worried', TC], [at(169), i === 1 ? 'clutch' : 'cheer', i === 1 ? 'cry' : 'laugh', i ? TL : TR]] })).forEach((c, i) => { if (i !== 1) c.motion.hop = { t0: at(169) + 0.1 * i, every: 0.42, dur: 0.34, h: 0.12 }; });
  lit(w, [0, [-3.4, 3], 6], [at(163) + 0.2, [-4, 0.6], 4.5]); w.dof = { focus: 1 }; w.onUpdate((t) => { w.dof.focus = lerp(4, 0.85, sm(0.3, at(164), t)) + 4.2 * sm(at(169) + 0.05, at(170), t) * (1 - sm(at(172), at(174), t)); });
  cam(w, [[0, EXIT[11]], [at(164) - 0.2, K([-3.84, 0.58, 2.2], [-4.05, 0.28, 1.35], 44)], [at(166) - 0.12, K([-3.845, 0.57, 2.14], [-4.05, 0.28, 1.35], 44), 'linear'], [at(166) + 0.05, K([-3.87, 0.5, 1.88], [-4.05, 0.28, 1.35], 40)], [at(168) - 0.25, K([-3.87, 0.5, 1.87], [-4.05, 0.27, 1.35], 40), 'linear'], [at(168) + 0.2, K([-3.82, 0.62, 2.25], [-4.02, 0.12, 1.35], 50)], [at(169) + 0.06, K([-3.82, 0.62, 2.28], [-4.02, 0.13, 1.35], 50), 'linear'], [at(170) + 0.02, KH([-3.93, 1.5, 5.2], [-3.92, HEAD, -0.9], 0.45, 57)], [at(172), KH([-3.93, 1.47, 5.1], [-3.92, HEAD, -0.9], 0.45, 57), 'linear'], [at(174) + 0.05, K([-3.83, 0.52, 2.16], [-4.05, 0.28, 1.35], 46)], [len, EXIT[12], 'linear']], [[at(166), 0.006]]);
  story(w, s, { keys: [166, 168, 174], focus: [{ name: 'hero berry', obj: () => api.hero, words: [166, 174], minArea: 0.06 }], asserts: [{ name: 'berry is free of ice on "red"', fn: (t) => t < at(175) || api.cloudless !== false }] });
  return w;
}
// ================================================================ beat 14: freezing water gives off heat; 5,000 gallons an acre an hour
const JUG = [['shouter', -7.95, 3.0], ['weeper', -7.2, 3.1], ['biter', -6.45, 3.0]];
function b14(s) {
  const [w, api, at] = world(s, { focus: [-4.6, 1.4], r: 3.6 }), len = w.len, far = at(186);
  const P = JUG.map(([n, x, z], i) => person(w, CAST[n], [x, z], { name: n, behind: true, keys: [[0, 'stand', 'happy', TC], [at(191), 'raise', 'surprised', TC], [at(192) + 0.1 * i, 'cheer', ['scream', 'cry', 'stunned'][i], [TR, TC, TL][i]], [at(195) + 0.2, 'cheer', ['shout', 'cry', 'scream'][i], [TR, TC, TL][i]]] })), f = person(w, CAST.farmer, [-5.72, 3.1], { name: 'farmer', behind: true, keys: [[0, 'hips', 'happy', TL], [at(192), 'shrug', 'smug', TL], [at(195) + 0.2, 'shrug', 'laugh', TL]] });
  w.onUpdate((t) => { for (const c of [...P, f]) c.group.visible = t > far; });
  lit(w, [0, [-4, 0.6], 4.5], [far + 0.1, [-6, 2], 9]); w.dof = { focus: 0.85 }; w.onUpdate((t) => { w.dof.focus = lerp(0.85, 9, sm(far, at(188) + 0.2, t)) - 4.2 * sm(at(192), at(194), t); });
  cam(w, [[0, EXIT[12]], [at(178) + 0.1, K([-3.9, 0.55, 1.86], [-4.05, 0.31, 1.35], 40)], [at(182) - 0.25, K([-3.91, 0.55, 1.87], [-4.05, 0.31, 1.35], 40), 'linear'], [at(182) + 0.08, K([-3.86, 0.42, 2.06], [-4.05, 0.26, 1.35], 50)], [far, K([-3.9, 0.42, 2.06], [-4.05, 0.26, 1.35], 50), 'linear'], [at(189) + 0.02, K([-5.6, 4.6, 9.6], [-6.7, 0.3, -0.4], 62)], [at(191) + 0.35, K([-5.8, 4.7, 9.8], [-6.75, 0.3, -0.4], 62), 'linear'], [at(194) + 0.02, KH([-6.83, 1.95, 8.6], [-6.83, HEAD, 3.1], 0.44, 57)], [len - 0.45, KH([-6.83, 1.9, 8.3], [-6.83, HEAD, 3.1], 0.44, 57), 'linear'], [len, EXIT[13]]]);
  [['shouter', -0.72, 7.55, 'worried', TR], ['weeper', 0, 7.35, 'cry', TC], ['biter', 0.72, 7.55, 'scream', TL]].forEach(([n, dx, z, e, m]) => guest(w, CAST[n], [MAP.fire[0] + dx, z], ['hold', e, m], (t) => t > len - 0.2));
  story(w, s, { keys: [178, 182, 189, 194], focus: [{ name: 'hero berry', obj: () => api.hero, words: [179, 182], minArea: 0.06 }, { name: 'jugs', obj: () => api.jugs, words: [193], dt: 0.3, minArea: 0.08 }] });
  return w;
}
// ================================================================ beat 15: feed the campfire
function b15(s) {
  const [w, api, at] = world(s, { focus: [-7, 2], r: 0 }), len = w.len, lg = S.log - s.from, [fx, fz] = MAP.fire;
  const P = [['shouter', fx - 0.72, 7.55], ['weeper', fx, 7.35], ['biter', fx + 0.72, 7.55]].map(([n, x, z], i) => person(w, CAST[n], [x, z], { name: n, keys: [[0, 'hold', ['worried', 'cry', 'scream'][i], [TR, TC, TL][i]], ...(i === 2 ? [[lg - 0.5, 'push', 'shout', TL]] : [[at(207), 'hold', ['shout', 'cry'][i], TC]]), [lg + 0.12, i ? 'cheer' : 'hold', ['happy', 'laugh', 'laugh'][i], [TR, TC, TL][i]], [lg + 0.4, i === 1 ? 'clutch' : 'cheer', ['laugh', 'cry', 'laugh'][i], [TR, TC, TL][i]]], lean: (t) => (t < lg ? 0.018 * Math.sin(t * 38 + i * 2) : 0) }));
  P.forEach((c, i) => breath(w, c, (t) => t < lg, i + 2)); for (const c of P) w.onUpdate(() => { c.mat.uniforms.gain && (c.mat.uniforms.gain.value = 1.04); });
  lit(w, [0, [fx, 8], 5]); w.dof = { focus: 4 }; const FH = [fx, HEAD, 7.45];
  cam(w, [[0, EXIT[13]], [at(200) + 0.1, KH([fx + 0.35, 1.55, 11.75], FH, 0.4, 57)], [at(202), KH([fx + 0.3, 1.5, 11.6], FH, 0.4, 57), 'linear'], [at(205) + 0.02, KH([fx - 0.25, 1.45, 11.3], FH, 0.4, 57)], [at(208), KH([fx - 0.32, 1.45, 11.25], FH, 0.4, 57), 'linear'], [at(209) + 0.06, KH([fx - 0.1, 1.42, 11.0], FH, 0.4, 58)], [len, EXIT[14], 'linear']]);
  story(w, s, { keys: [200, 205, 209], focus: [{ name: 'campfire', obj: () => api.fire, words: [200], minArea: 0.004 }, { name: 'warm picker', obj: () => P[1].mesh, words: [209], dt: 0.3, minArea: 0.04 }] });
  return w;
}
// ================================================================ beat 16: one scoop of strawberry
function b16(s) {
  const [w, , at] = world(s, { focus: [-3, 2], r: 3 }), len = w.len, FF = [-0.6, 7.1], NP = [0.7, 7.1], plop = at(221) + 0.02, let0 = plop - 0.34;
  const f = person(w, CAST.farmer, FF, { name: 'farmer', speak: { words: [222, 225], open: 'happy', closed: 'smug', stress: { 223: 'laugh', 225: 'laugh' } }, keys: [[0, 'pointer', 'smug', TR], [at(215), 'pointer', 'happy', TR], [plop, 'pointer', 'smug', TR], [at(225) + 0.36, 'pointer', 'laugh', TR]], lean: (t) => -0.05 * sm(at(217), at(219), t) });
  const n = person(w, CAST.neighbour, NP, { name: 'neighbour', flip: true, keys: [[0, 'pointer', 'sad', TR], [at(215), 'pointer', 'surprised', TR], [at(219), 'pointer', 'worried', TR], [plop + 0.1, 'pointer', 'surprised', TC], [at(222) + 0.1, 'pointer', 'cry', TR]] }); n.pivot.add(stainMesh());
  const co = cone(); holds(w, n, [[co, { hand: 'pointer', rot: [0.1, 0, 0] }, () => true]]); w.onUpdate(() => { n.fists.forEach((q) => { q.position.z = 0.13; }); });
  const hb = berry(0.15); holds(w, f, [[hb, { hand: 'pointer', z: 0.08, scale: 0.15 }, (t) => t < let0]]); hb.position.y -= 0.0;
  const fb = berry(0.15); w.scene.add(fb); const a = V(0, 0, 0), b = V(0, 0, 0); w.after.push((t) => { fb.visible = t >= let0; f.pivot.updateWorldMatrix(true, false); n.pivot.updateWorldMatrix(true, false); a.set(0.403, 0.977, 0.08).applyMatrix4(f.pivot.matrixWorld); b.set(0.403, 1.27, 0.07).applyMatrix4(n.pivot.matrixWorld); const u = clamp01((t - let0) / (plop - let0)), d = Math.max(0, t - plop); fb.position.lerpVectors(a, b, u); fb.position.y += 1.7 * u * (1 - u) + 0.035 * Math.abs(Math.sin(d * 16)) * Math.exp(-d * 6); fb.rotation.z = -1.1 * Math.sin(u * Math.PI) ; });
  burst(w, { at: [NP[0] - 0.4, 1.22, NP[1] + 0.15], t0: plop, n: 22, color: '#ff8a7a', v: 0.8, up: 1.4, size: 0.016, life: 0.5, seed: 3 });
  lit(w, [0, [0, 7], 6]); w.dof = {}; w.onUpdate((t) => { const k = sm(at(215) - 0.08, at(215) + 0.2, t) * (1 - sm(at(217), at(219), t)); w.dof.focus = t < 0.7 ? 4 : k > 0.02 ? lerp(3.8, 1.9, k) : undefined; });
  const mid = [0.08, HEAD, 7.1];
  cam(w, [[0, EXIT[14]], [at(214) + 0.12, KH([-0.1, 1.55, 11.5], mid, 0.42, 56)], [at(215) - 0.08, KH([-0.08, 1.55, 11.45], mid, 0.42, 56), 'linear'], [at(215) + 0.2, K([-0.42, 1.5, 9.25], [-0.4, 1.17, 7.1], 52)], [at(219) - 0.17, K([-0.36, 1.48, 9.15], [-0.38, 1.17, 7.1], 52), 'linear'], [at(219) + 0.02, KH([0.08, 1.52, 11.4], mid, 0.42, 56), 'out'], [at(221) - 0.28, KH([0.08, 1.52, 11.3], mid, 0.42, 56), 'linear'], [at(221) + 0.05, KH([0.12, 1.45, 10.95], mid, 0.41, 55)], [at(222) - 0.24, KH([0.12, 1.45, 10.93], mid, 0.41, 55), 'linear'], [at(222) + 0.08, KH([0.08, 1.5, 11.4], mid, 0.42, 56)], [len, KH([0.08, 1.48, 10.95], mid, 0.42, 56), 'linear']]);
  [['shouter', -0.72, 7.55, 'cheer', 'laugh', TR], ['weeper', 0, 7.35, 'clutch', 'cry', TC], ['biter', 0.72, 7.55, 'cheer', 'laugh', TL]].forEach(([k, dx, z, p, e, m]) => guest(w, CAST[k], [MAP.fire[0] + dx, z], [p, e, m], (t) => t < 0.55));
  story(w, s, { keys: [213, 215, 219, 221], focus: [{ name: 'perfect berry', obj: () => hb, words: [215], minArea: 0.012 }, { name: 'both of them on the last word', obj: () => n.mesh, words: [225], dt: 0.1, minArea: 0.05 }] });
  return w;
}

const BEATS = [{ word: 0, build: b1 }, { word: 25, build: b2 }, { word: 40, build: b3 }, { word: 49, build: b4 }, { word: 57, build: b5, size: 'wide' }, { word: 76, build: b6 }, { word: 93, build: b7 }, { word: 106, build: b8 }, { word: 118, build: b9, size: 'wide' }, { word: 130, build: b10 }, { word: 144, build: b11 }, { word: 153, build: b12 }, { word: 160, build: b13 }, { word: 176, build: b14, size: 'wide' }, { word: 197, build: b15 }, { word: 211, build: b16 }];
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = END + 0.96;
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
