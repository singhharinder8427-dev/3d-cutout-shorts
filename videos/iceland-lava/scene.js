// "Why Iceland Hosed Down a Volcano": 14 beats on the voice's story words (storyboard.md v1), one camera round one harbour.
// Every beat builds the same town (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = beat n+1's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { blendKeepAlpha, Card, film, keyedCamera, onWords, softSprite, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { armX, bundle, candle, clamp01, fire, fork, frontX, handHose, hash, heimaey, jet, lavaTop, lerp, lightAt, M, MAP, notebook, SD, sm, steam, streetX, TIMES, track, V } from './props.js';
import WORDS from './words.js';

const W = (i) => WORDS[i].start;
Object.assign(TIMES, { seal0: W(68) - 0.1, seal1: W(71), street0: W(98), street1: W(105) + 0.7, stop: W(148) + 0.1, black: W(145) });

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  physicist: { id: 'il-physicist', body: '#2f6fc4', pattern: ['scarf', 'buttons'], accent: '#d8342c', hat: 'beanie', hatColor: '#2b2f3c', hair: 'part', hairColor: '#7a4a26', skin: '#f0c4a0', beard: 'goatee', glasses: 'round' },
  merchant: { id: 'il-merchant', body: '#4a2f3a', pattern: ['apron', 'collar'], accent: '#f4f0e4', hat: 'bowler', hatColor: '#3a2a26', hatBand: '#b8372c', mustache: 'walrus', hairColor: '#8a5a34', skin: '#f2b696' },
  crewA: { id: 'il-crewA', body: '#f2b71e', pattern: ['buttons', 'collar'], accent: '#6a4a10', hat: 'hardhat', hatColor: '#e85a1e', hairColor: '#3a2a1a', skin: '#e2b08a', beard: 'full' },
  crewB: { id: 'il-crewB', body: '#f2b71e', pattern: ['buttons', 'belt'], accent: '#3a3a40', hat: 'hardhat', hatColor: '#f4f0e8', hairColor: '#8a5a2a', skin: '#c98f64' },
  crewC: { id: 'il-crewC', body: '#eaa21a', pattern: ['buttons', 'collar'], accent: '#5a3a10', hat: 'hardhat', hatColor: '#d8342c', hairColor: '#c98a3a', mustache: 'chevron', skin: '#f0c4a0' },
  crewD: { id: 'il-crewD', body: '#f2b71e', pattern: ['buttons', 'suspenders'], accent: '#2f4a7a', hat: 'hardhat', hatColor: '#2f6fc4', hairColor: '#2a1a10', skin: '#d8a47c' },
  crewE: { id: 'il-crewE', body: '#eaa21a', pattern: ['buttons', 'collar'], accent: '#3a3a40', hat: 'hardhat', hatColor: '#4a9a5a', hairColor: '#6a3a1a', beard: 'goatee', skin: '#e8b890' },
  town1: { id: 'il-town1', body: '#8a3a5a', pattern: ['scarf', 'buttons'], accent: '#f0d8a0', hat: 'beanie', hatColor: '#d8a23a', hairColor: '#c98a4a', skin: '#f2c8a8' },
  town2: { id: 'il-town2', body: '#3f6a4a', pattern: ['buttons', 'collar'], accent: '#e8d8b0', hat: 'cap', hatColor: '#4a3a30', hairColor: '#b8b0a8', mustache: 'walrus', skin: '#e6b08a' },
  town3: { id: 'il-town3', body: '#4a5a8a', pattern: ['scarf', 'buttons'], accent: '#e06a3a', hat: 'beanie', hatColor: '#a83a3a', hairColor: '#6a4a2a', skin: '#d49c74' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, RED = { turn: 0.25, flush: 0.7 }, SL = { turn: -0.45, soot: true }, SR = { turn: 0.45, soot: true }, SC = { turn: 0, soot: true };

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 58) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top, from `pos` at `fov`; dx shifts the aim sideways (metres). */
const KH = (pos, head, frac, fov = 56, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov); };
const HEAD = 1.36;
function cam(w, keys, { wobble = 0.1, seed = 1 } = {}) { w.cameraFn = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble, seed }); }
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted, optional lip sync. `flip` mirrors the drawing. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false, flip = false } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name: name || look.id })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind; if (flip) c.pivot.scale.x = -1;
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; } c.set(k[1], expr, k[3] || TC); });
  return c;
}
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'angry', stress = {} }) {
  for (let i = i0; i <= i1; i++) {
    const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end);
    if (tc < w.start || tc >= end) continue;
    const syl = Math.max(1, (w.w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start);
    return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed;
  }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** Real steps: the feet move only inside each 0.55 m step; y follows ground(x, z). delay staggers a team. */
function march(w, c, [x0, z0], [x1, z1], t0, t1, { stepL = 0.55, expr = 'neutral', marks = TC, idle = 'stand', idleExpr, ground = () => 0, flip = false } = {}) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.round(d / stepL)), T = (t1 - t0) / steps;
  w.onUpdate((t) => {
    const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, moving = t > t0 && k < steps, n = t <= t0 ? 0 : moving ? k + sm(0.1, 0.9, f) : steps, u = clamp01(n / steps), x = lerp(x0, x1, u), z = lerp(z0, z1, u);
    c.group.position.set(x, ground(x, z), z); c.pivot.scale.x = (moving && k % 2 ? -1 : 1) * (flip ? -1 : 1); c.set(moving ? 'walk' : idle, moving ? expr : idleExpr || expr, marks);
  });
}
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.asserts = asserts; w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.3))) })); };
/** Things that follow a held prop (a jet from a nozzle, steam off the fish) move after the cards are posed and turned to
 *  the lens, so a frame never depends on the frame drawn before it. */
const after = (w, o, show = () => true, T = (t) => t) => { if (!w.after) { w.after = []; const base = w.update.bind(w); w.update = (t) => { base(t); for (const fn of w.after) fn(t); }; } w.scene.add(o); w.after.push((t) => { o.userData.step(T(t), w); if (!(show || (() => true))(t)) o.visible = false; }); return o; };
const tipOf = (() => { const v = V(0, 0, 0); return (o, x, y, z) => { o.updateWorldMatrix(true, false); v.set(x, y, z).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; }; })();

// ---------------------------------------------------------------- shared world state, a pure function of chapter time
const CREW1 = [[2.9, 1.45], [2.15, -0.15]];
const POWER = track([[0, 0.7], [W(4), 0.75], [W(4) + 0.3, 0.95], [W(53), 0.85], [W(56) - 0.05, 0.95], [W(56) + 0.35, 1.7], [W(148), 1.6], [W(153), 1.6], [W(153) + 0.4, 1.9], [W(163), 1.5], [W(193), 1.5], [W(194), 0], [WORDS[211].end + 0.25, 0], [WORDS[211].end + 0.42, 0.7]]);   // off while the lens crosses its path, on again for the loop
const FLOW = track([[W(137) - 0.3, 0], [W(137) + 0.3, 0.6], [W(139), 1.5], [W(162), 1.3], [W(163) + 1, 0]]);
const BLACK = track([[W(135), 0], [W(139), 3.4], [W(142), 5], [W(145) + 0.35, 17], [W(148) + 1, 30]]);
const REGION = track([[1.4, 0], [2.6, 0.9], [18, 1.5], [W(94), 2.2], [W(95) + 0.4, 5.4], [40, 5.8]]);
const GLOB = track([[W(144), 0], [W(148) + 1.5, 0.86], [W(163), 1]]);
/** The town plus everything the story does to it. */
function town(w, s, { r = 13, at = [2, 0], y = 0 } = {}) {
  const T = (t) => s.from + t, api = heimaey(w, T); lightAt(w, at, r, y);
  api.cool(0, (t) => [frontX(t) + 0.9, 2.4, 3.4, REGION(t)]);
  api.cool(1, (t) => [frontX(t) + lerp(2.2, 0.4, sm(W(137), W(139), t)), lerp(4.2, 1.8, sm(W(137), W(140), t)), -3.6, BLACK(t)]);
  api.cool(2, (t) => [frontX(t) + 0.8, 3, 0.6, REGION(t) * 0.62]);
  api.glob(GLOB); api.crack((t) => 1.6 * sm(W(146) - 0.05, W(146) + 0.12, t) * (1 - sm(W(148), W(150) + 0.6, t)));
  // the windows go dark one by one on "dies"
  api.lights((i, t) => (i === 99 ? 1 - sm(W(74), W(74) + 0.5, t) : t < W(74) + 0.02 + (i > 1 && i < 8 ? (i - 2) * 0.075 : 0.05 * (i % 6)) ? 1 : 0.02) + 0.9 * sm(60, 63, t));
  // houses buckle as the tongue reaches them
  [[0, W(103)], [1, W(105)]].forEach(([i, t0]) => { const h = api.houses[i], [x, z] = h.userData.home; api.steps.push((t) => { const k = sm(t0 - 0.12, t0 + 0.75, t), j = t > t0 - 0.9 && t < t0 + 0.8 ? 0.04 * Math.sin(t * 55) : 0; h.position.set(x - 0.5 * k + j, -2.6 * k, z); h.rotation.z = 0.34 * k + j * 0.3; h.rotation.x = 0.1 * k; h.visible = t < 40; }); });
  // the physicist's monitor jet, the two crew hoses' targets
  api.jetM = api.step(jet({ from: () => [MAP.monitor[0] + 0.88, 1.3, MAP.monitor[1]], to: (t) => [frontX(t) + 0.75, 2.9, 3.6], power: POWER, sag: 0.75, seed: 2, r: 0.075 }));
  api.step(steam({ at: (t) => [frontX(t) + 0.2, 2.7, 3.4], n: 26, rise: 4.5, spread: 1.2, size: 1.2, life: 2.6, color: '#f0dcd8', opacity: 0.3, wind: [0.9, 0.4], seed: 21, on: (t) => (0.4 + 0.6 * POWER(t) - 0.9 * sm(52, 60, t)) * (1 - sm(W(111), W(113), t) * (1 - sm(W(149), W(153), t))) }));
  // the wheel turns on "turns"
  api.steps.push((t) => { api.monitor.userData.wheel.rotation.z = -5.2 * sm(W(53) - 0.05, W(56) + 0.1, t); });
  // the crew's pipe on top of the lava, its wooden stands, the outlet over the front, and the water down the face
  const pp = new THREE.Group(); w.scene.add(pp); const py = 5.35, px = 5.9, OZ = MAP.out, pm = SD('#8b96a4', { roughness: 0.42, metalness: 0.2 }), wd = SD('#7a5232', { roughness: 0.9 }), rail = (a, b, r) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 12), m = M(g, pm); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); pp.add(m); };
  rail([px, py, 9.2], [px, py, OZ], 0.15); rail([px, py, OZ], [0.7, py - 0.3, OZ], 0.15); for (let z = 8; z > -2.5; z -= 1.75) { const f = M(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14).rotateX(Math.PI / 2), pm); f.position.set(px, py, z); pp.add(f); } { const f = M(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 14).rotateZ(Math.PI / 2), pm); f.position.set(0.75, py - 0.3, OZ); pp.add(f); }
  const STANDS = [[px, 6.2], [px, 3.4], [px, 0.6], [2.6, OZ]]; api.flames = STANDS.map(([x, z], i) => { const g = new THREE.Group(); for (const a of [-1, 1]) { const l = M(new THREE.BoxGeometry(0.11, 1.45, 0.11), wd); l.rotation.z = a * 0.42; l.position.set(a * 0.04, -0.52, 0); g.add(l); } const b = M(new THREE.BoxGeometry(0.75, 0.1, 0.14), wd); b.position.y = -0.62; g.add(b); g.position.set(x, py - (i === 3 ? 0.13 : 0), z); if (i === 3) g.rotation.y = Math.PI / 2; pp.add(g); const t0 = [W(132), W(134), W(134) + 0.3, 999][i], f = fire({ size: 1.8, seed: i + 30, n: 12, on: (t) => sm(t0 - 0.05, t0 + 0.2, t) * (1 - sm(W(145), W(148), t)) }); f.position.set(x - 0.12, py - 0.95, z); pp.add(f); api.steps.push((t) => f.userData.step(t)); return f; });
  api.steps.push((t) => { pp.position.x = frontX(t); pp.visible = t > W(118) + 0.2; }); api.pipeTop = pp;
  const smk = api.step(steam({ at: (t, i) => [frontX(t) + px, py, [6.2, 3.4, 0.6][i % 3]], n: 24, rise: 4, spread: 0.4, size: 1.0, life: 2.2, color: '#3a3038', opacity: 0.45, wind: [0.8, 0], seed: 44, on: (t) => sm(W(132), W(134) + 0.4, t) * (1 - sm(W(145), W(148), t)) })); void smk;
  api.jetsP = [0, 1, 2].map((i) => api.step(jet({ from: (t) => [frontX(t) + 0.66, py - 0.34, OZ + (i - 1) * 0.07], to: (t) => [frontX(t) - 0.1 + 0.25 * i, 0.35 + 0.35 * i, OZ + (i - 1) * 0.5], power: FLOW, sag: 0.35, seed: 60 + i, r: 0.13, wide: 1.5 })));
  api.step(steam({ at: (t, i) => [frontX(t) + 0.3 - 0.3 * hash(i, 5), 0.6 + 2 * hash(i, 6), OZ + 3 * (hash(i, 7) - 0.5)], n: 30, rise: 3.6, spread: 0.9, size: 1.1, life: 2.4, color: '#eadfe4', opacity: 0.26, wind: [1.0, -0.6], seed: 71, on: (t) => 0.75 * FLOW(t) }));
  api.T = T; return api;
}
/** Two crew with hand hoses (beats 1, 10 and 11). */
function hoses(w, api, { from = 0, names = ['crewA', 'crewB'], keys, on, when } = {}) {
  const parts = []; const cs = CREW1.map(([x, z], i) => { const c = person(w, CAST[names[i]], [x, 0, z], { keys: keys || [[0, 'push', 'angry', SR]], name: `il-hose${i}` }), h = handHose(); c.hold(h, { hand: 'push', rot: [0.0, 0, 0] }); const hm = api.hose([[x - 0.15, 0.9, z + 0.02], [x - 0.45, 0.5, z - 0.12], [x - 0.7, 0.06, z - 0.7], [2.0 - i * 0.25, 0.06, -2.4], [2.55 + i * 0.16, 0.08, -4.6], [2.6 + i * 0.16, 0.44, -5.95], [2.62 + i * 0.16, -0.9, -6.4]]);
    const jj = after(w, jet({ from: () => tipOf(h, 0, 0.68, 0), to: (t) => [frontX(t) + 0.8, 3.0 + 0.2 * i, z - 0.5 - i], power: on || ((t) => 1.15 * sm(from, from + 0.35, t)), sag: 0.7, seed: 12 + i, r: 0.055 }), when, api.T); parts.push(c.group, hm); return c; });
  if (when) w.onUpdate((t) => { if (!when(t)) for (const o of parts) o.visible = false; else for (const o of parts) if (o.name !== 'jet') o.visible = true; });
  return cs;
}
const physicistAt = (w, keys, pos = MAP.physicist, o = {}) => person(w, CAST.physicist, [pos[0], 0, pos[1]], { keys, name: 'physicist', ...o });
/** The burnt hole in the merchant's hat (from beat 2 to the end), with a wisp of smoke. */
function burnHat(w, c, t0 = -1) {
  const g = new THREE.Group(), rag = (r0, seed, c) => { const h = new THREE.Shape(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = r0 * (0.72 + 0.5 * hash(i % 18, seed)); h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.85); } return new THREE.Mesh(new THREE.ShapeGeometry(h), new THREE.MeshBasicMaterial({ color: c })); };
  const a = rag(0.05, 3, '#c08a5a'), b = rag(0.072, 5, '#070505'); g.add(b, a); b.position.z = 0.001; a.position.z = 0.002; g.position.set(0.08, 1.63, 0.02); c.pivot.add(g); w.onUpdate((t) => { g.visible = t > t0; }); return g;
}
/** The puff of steam off the toasting herring, on film time so it runs across beats. */
const herringSteam = (held, on) => steam({ at: (T) => tipOf(held(T), 0, 1.6, 0.05), n: 14, rise: 0.9, spread: 0.12, size: 0.16, life: 1.3, color: '#f4ecec', opacity: 0.55, wind: [0.1, -0.1], seed: 19, on });
const merchantFork = (c) => { const f = fork(); c.hold(f, { hand: 'push', rot: [0, 0, 0.12] }); return f; };

// ================================================================ the camera route; EXIT[n] = beat n+1's first key
const MER = MAP.merchant, TOA = [5.6, -1.2], LAST = MAP.last, PH = MAP.physicist, WAX = [-3.6, -2.75];
const K0 = K([-3.75, 1.3, 7.35], [0.2, 1.3, 2.7], 60);
const EXIT = [
  K([4.2, 2.1, -3.4], [3.9, 0.7, -16], 60),                        // 1 -> 2: down beside the lava's foot, boats ahead
  KH([2.45, 1.5, -1.95], [MER[0], HEAD, MER[1]], 0.42, 52),         // 2 -> 3: pushed in on the merchant
  KH([1.9, 1.5, -1.6], [MER[0], HEAD, MER[1]], 0.42, 52),           // 3 -> 4
  K([-2.9, 2.4, 7.8], [0.9, 1.3, 2.8], 60),                        // 4 -> 5: starting to climb with the jet
  K([1.5, 3.6, 4.2], [5.2, 1.2, -1.6], 58),                        // 5 -> 6: dropping to the fork
  KH([4.5, 1.9, 3.0], [TOA[0], HEAD, TOA[1]], 0.46, 58, 0.5),       // 6 -> 7
  K([-3.0, 2.6, 13.4], [3.0, 1.6, 21.5], 60),                      // 7 -> 8: the street
  K([8.0, 6.6, 5.2], [11.8, 4.9, 9.0], 58),                        // 8 -> 9: over the crust with the crew
  K([5.6, 6.4, 0.4], [9.0, 4.3, -4.2], 60),                        // 9 -> 10: at the outlet
  K([2.4, 1.6, 1.4], [3.62, 1.05, -3.1], 64),                       // 10 -> 11: the post
  K([-4.2, 1.6, 2.0], [-4.42, 1.08, -2.6], 53),                   // 11 -> 12: the meter
  K([-3.3, 1.62, 0.3], [-3.2, 0.95, -2.4], 54),                   // 12 -> 13: the bowl
  K([1.5, 8.6, -21.5], [2.6, 2.4, -34], 62),                       // 13 -> 14: over the sea wall
];

// ================================================================ beat 1: a physicist attacks a volcano
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 13, at: [3, 0] });
  const p = physicistAt(w, [[0, 'push', 'angry', TR], [1.0, 'push', 'angry', { turn: 0.6 }], [1.6, 'push', 'smug', TR]]);
  w.onUpdate((t) => { p.motion.lean = -0.05 - 0.035 * Math.sin(t * 23) * (1 - sm(0.8, 1.6, t)); });       // braced against the kick
  const hs = hoses(w, api, { from: at(10) - 0.12, keys: [[0, 'push', 'neutral', SR], [at(10) - 0.12, 'push', 'shout', SR], [at(10) + 0.6, 'push', 'angry', SR]] }); w.onUpdate((t) => { for (const c of hs) c.group.visible = t > 1.8; if (t > at(20) - 0.3) lightAt(w, [3, -3], 11); else lightAt(w, [3, 0], 13); });
  cam(w, [[0, K0], [1.27, K([-2.85, 1.45, 7.0], [-0.15, 1.35, 2.7], 62), 'linear'], [at(4) + 0.12, K([3.3, 3.1, 4.6], [8.8, 2.9, 3.5], 58)], [2.15, K([4.0, 4.6, 4.4], [12, 6.0, 3.6], 60)], [at(7) + 0.02, K([6.2, 8.2, 4.6], [60, 25, 4], 56)], [3.35, K([6.4, 8.5, 4.4], [60, 26.5, 3.2], 55), 'linear'],
    [at(10) + 0.04, KH([-1.5, 2.0, 3.0], [2.5, HEAD, 0.75], 0.42, 62)], [5.0, KH([-1.15, 2.0, 2.8], [2.5, HEAD, 0.75], 0.42, 62), 'linear'], [at(20) - 0.05, K([3.0, 5.6, -0.8], [-0.2, -0.2, -16], 62)], [len, EXIT[0]]], { seed: 1 });
  story(w, s, { keys: [4, 7, 10, 20], focus: [{ name: 'jet hits the lava', obj: () => api.jetM, words: [4], minArea: 0.02 }, { name: 'boat', obj: () => api.boats[2], words: [20], dt: 0.05, minArea: 0.01 }], asserts: [{ name: 'hose is on from frame 0', fn: (t) => POWER(s.from + t) > 0.6 }] });
  return w;
}
// ================================================================ beat 2: the glowing wall and the spark
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 11, at: [3, -3] });
  const hit = at(38), m = person(w, CAST.merchant, [MER[0], 0, MER[1]], { name: 'merchant', keys: [[0, 'hips', 'smug', TR], [at(34), 'hips', 'smug', TC], [hit, 'hips', 'surprised', TC], [at(39), 'shrug', 'stunned', TC]] });
  burnHat(w, m, at(39) + 0.1);
  // hot blocks break off the wall and tumble to its foot
  const bg = new THREE.IcosahedronGeometry(0.5, 1), blocks = [[7.6, 3.6, -5.2, 0.5, 0.55], [7.9, 3.9, -8.2, 0.75, 0.8], [7.5, 3.3, -3.6, 0.42, 1.0], [7.8, 3.7, -10.5, 0.8, 1.25], [7.6, 3.7, -6.6, 0.6, 1.45], [7.6, 3.4, -4.6, 0.35, 1.8]].map(([x, y, z, sz, t0], i) => { const b = M(bg, api.L.mat); w.scene.add(b); w.onUpdate((t) => { const gr = Math.max(0.001, sm(t0 - 0.12, t0, t)); b.scale.set(sz * gr, sz * 0.8 * gr, sz * 0.9 * gr); const u = Math.max(0, t - t0), fy = y - 4.6 * u * u, g = sz * 0.32, done = fy < g, tf = Math.sqrt((y - g) / 4.6), k = Math.min(u, tf), r = Math.max(0, u - tf), roll = 1 - Math.exp(-r * 2.4); b.position.set(x - 0.75 * k - (0.9 + 0.3 * (i % 2)) * roll, done ? g + 0.18 * Math.abs(Math.sin(r * 9)) * Math.exp(-r * 5) : fy, z + 0.2 * roll); b.rotation.set(k * 3 + roll * 2, i, k * 4 + roll * 3); b.visible = z > -5.8 || !done || b.position.y > 0.3; }); return b; });
  void blocks;
  // the spark: up out of the wall, over the quay, into the hat
  const A = V(7.6, 3.6, -5.4), B = V(MER[0] + 0.07, 1.68, MER[1] + 0.06), t0 = at(32) - 0.15, pt = (t, o) => { const u = clamp01((t - t0) / (hit - t0)); return o.set(lerp(A.x, B.x, u), lerp(A.y, B.y, u) + 5.2 * u * (1 - u), lerp(A.z, B.z, u)); };
  const sp = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 0.9), fog: false })), tr = Array.from({ length: 16 }, (_, i) => { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055 * (1 - i / 17), 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.1 - i * 0.05, 0.14), fog: false })); sp.add(q); return q; }); sp.add(core); w.scene.add(sp); sp.name = 'spark';
  w.onUpdate((t) => { sp.visible = t > t0 && t < hit + 0.05; pt(t, core.position); tr.forEach((q, i) => { pt(t - 0.022 * (i + 1), q.position); q.position.x += 0.02 * Math.sin(t * 40 + i * 3); q.position.y += 0.02 * Math.cos(t * 33 + i * 2); }); });
  const f = fire({ size: 0.5, seed: 5, n: 9, on: (T) => 0.25 * sm(hit, hit + 0.1, T - s.from) + 0.8 * sm(at(39) - 0.05, at(39) + 0.15, T - s.from) }); f.position.set(0.04, 1.63, 0.05); m.pivot.add(f); w.onUpdate((t) => f.userData.step(s.from + t));
  const mid = (t, d = 0) => { const v = pt(t, V(0, 0, 0)); return [v.x, v.y + d, v.z]; };
  cam(w, [[0, EXIT[0]], [at(24), K([4.2, 1.5, -3.6], [6.6, 1.7, -10.5], 62)], [at(26) + 0.25, K([4.0, 1.4, -4.0], [6.4, 1.5, -10], 60)], [at(29) + 0.05, K([4.1, 2.1, -3.2], [0.9, 0.5, -12.6], 58)], [at(32) + 0.08, K([4.9, 1.7, -0.9], mid(at(32) + 0.12), 60)], [at(34), K([4.7, 1.7, -0.5], mid(at(34)), 58)], [at(36), KH([4.0, 1.6, -0.5], [MER[0], HEAD + 0.25, MER[1]], 0.4, 56)], [hit + 0.05, KH([3.6, 1.6, -0.8], [MER[0], HEAD, MER[1]], 0.42, 54), 'linear'], [at(39) + 0.06, KH([2.6, 1.5, -1.8], [MER[0], HEAD, MER[1]], 0.45, 52), 'out'], [len, EXIT[1]]], { seed: 2 });
  story(w, s, { keys: [26, 29, 32, 39], focus: [{ name: 'boat tugging', obj: () => api.boats[2], words: [29], dt: 0.1, minArea: 0.02 }, { name: 'merchant', obj: () => m.mesh, words: [37, 39], minArea: 0.04 }], asserts: [{ name: 'hat alight after "fire"', fn: (t) => t < at(39) + 0.2 || f.visible }] });
  return w;
}
// ================================================================ beat 3: "you're giving it a shower?"
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(); town(w, s, { r: 9, at: [1.5, -2.5] });
  const m = person(w, CAST.merchant, [MER[0], 0, MER[1]], { name: 'merchant', from: s.from, speak: { words: [40, 49], open: 'shout', closed: 'angry' }, keys: [[0, 'shrug', 'stunned', TC], [at(43) - 0.16, 'raise', 'angry', RED], [at(43) + 0.42, 'hips', 'angry', RED], [at(46), 'shrug', 'angry', RED], [at(49) - 0.14, 'point', 'angry', { turn: 0.45, flush: 0.7 }]] });
  burnHat(w, m); w.onUpdate((t) => { m.pivot.scale.x = t > at(49) - 0.14 ? -1 : 1; const h = Math.max(0, 1 - Math.abs(t - at(43)) / 0.09); m.pivot.scale.y = 1 - 0.05 * h; });
  const f = fire({ size: 0.5, seed: 5, n: 9, on: (T) => 1.05 * (1 - sm(at(43) - 0.05, at(43) + 0.1, T - s.from)) }); f.position.set(0.04, 1.63, 0.05); m.pivot.add(f); w.onUpdate((t) => f.userData.step(s.from + t));
  const sk = steam({ at: () => [MER[0] + 0.05, 1.66, MER[1]], n: 14, rise: 1.3, spread: 0.12, size: 0.24, life: 1.4, color: '#5a5058', opacity: 0.6, wind: [0.2, -0.1], seed: 9, on: (t) => sm(at(43), at(43) + 0.3, t) }); w.scene.add(sk); w.onUpdate((t, ww) => sk.userData.step(t, ww));
  cam(w, [[0, EXIT[1]], [at(43) - 0.08, KH([2.2, 1.5, -2.0], [MER[0], HEAD, MER[1]], 0.42, 50), 'linear'], [at(43) + 0.1, KH([2.25, 1.75, -1.7], [MER[0], HEAD + 0.05, MER[1]], 0.42, 54), 'out'], [at(48), KH([2.0, 1.45, -2.0], [MER[0], HEAD, MER[1]], 0.42, 50)], [at(49) + 0.06, KH([2.0, 1.55, -1.35], [MER[0], HEAD, MER[1]], 0.41, 54, -0.12), 'out'], [len, EXIT[2]]], { seed: 3 });
  story(w, s, { keys: [43, 49], focus: [{ name: 'merchant', obj: () => m.mesh, words: [40, 43, 49], minArea: 0.08 }] });
  return w;
}
// ================================================================ beat 4: he just turns the water up
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 11, at: [1, 1] });
  const mm = person(w, CAST.merchant, [MER[0], 0, MER[1]], { name: 'il-merchant-far', keys: [[0, 'point', 'angry', { turn: 0.45, flush: 0.7 }]], flip: true }); burnHat(w, mm); w.onUpdate((t) => { mm.group.visible = t < 0.46; });
  const p = physicistAt(w, [[0, 'push', 'neutral', TR], [at(53) - 0.1, 'push', 'smug', { turn: 0.3 }], [at(56) + 0.1, 'push', 'sleepy', { turn: 0.2 }]]);
  w.onUpdate((t) => { p.motion.lean = -0.04 - 0.05 * sm(at(53), at(56), t) - 0.02 * Math.sin(t * 27) * sm(at(56), at(56) + 0.2, t); });
  cam(w, [[0, EXIT[2]], [0.4, K([-3.3, 1.9, 3.0], [-3.0, 1.5, -5], 58), 'in'], [0.63, KH([-2.2, 1.45, 6.5], [PH[0], HEAD, PH[1]], 0.36, 55, 0.24), 'out'], [at(53) + 0.02, KH([-2.1, 1.4, 6.5], [PH[0], HEAD, PH[1]], 0.36, 54, 0.24), 'linear'], [at(55), KH([-1.75, 1.35, 6.55], [PH[0], HEAD, PH[1]], 0.36, 54, 0.24), 'linear'], [at(56) + 0.12, K([-3.1, 1.45, 6.9], [0.45, 1.4, 2.7], 62), 'out'], [len, EXIT[3]]], { seed: 4 });
  story(w, s, { keys: [53, 56], focus: [{ name: 'valve wheel', obj: () => api.monitor.userData.wheel, words: [53], dt: 0.2, minArea: 0.004 }, { name: 'physicist', obj: () => p.mesh, words: [53, 56], minArea: 0.05 }], asserts: [{ name: 'jet doubles after "up"', fn: (t) => t < at(56) + 0.4 || POWER(s.from + t) > 1.6 }] });
  return w;
}
// ================================================================ beat 5: the harbour mouth closes
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 22, at: [-5, -2] });
  physicistAt(w, [[0, 'push', 'sleepy', { turn: 0.2 }]]); w.onUpdate((t) => { w.cards[0].group.visible = t < 0.5 || t > at(74) + 0.5; });
  const mm = person(w, CAST.merchant, [MER[0], 0, MER[1]], { name: 'il-merchant-far', keys: [[0, 'point', 'angry', { turn: 0.45, flush: 0.7 }]], flip: true }); burnHat(w, mm); w.onUpdate((t) => { mm.group.visible = t > 0.2 && t < 0.9; });
  const mt = person(w, CAST.merchant, [TOA[0], 0, TOA[1]], { name: 'col-merchant', keys: [[0, 'push', 'smug', TR]] }); burnHat(w, mt); merchantFork(mt).userData.flop(0.12); w.onUpdate((t) => { mt.group.visible = t > at(74) + 0.5; });
  const cr = [['crewC', -5.4, -3.3], ['crewD', -7.6, -3.9], ['crewA', -9.6, -3.2]].map(([n, x, z], i) => person(w, CAST[n], [x, 0, z], { name: `col-dock${i}`, keys: [[0, i === 1 ? 'hold' : 'hips', 'happy', SC], [at(68), i === 1 ? 'hold' : 'shrug', 'worried', SC]] }));
  const box = () => { const g = new THREE.Group(); g.add(M(new THREE.BoxGeometry(0.6, 0.3, 0.4), SD('#9a6f45'))); for (let i = 0; i < 4; i++) { const f = M(new THREE.SphereGeometry(0.09, 8, 6).scale(2, 0.6, 0.7), SD('#b4c6d2')); f.position.set(-0.15 + 0.1 * i, 0.17, 0.05 * (i % 2)); g.add(f); } return g; }; cr[1].hold(box(), { hand: 'hold', z: 0.2 }); march(w, cr[1], [-9.0, -4.4], [-6.6, -3.8], 0.6, 3.0, { expr: 'happy', marks: SC, idle: 'hold', idleExpr: 'worried' });
  cam(w, [[0, EXIT[3]], [at(61), K([0.2, 5.2, 4.2], [-3.5, 0.6, -6], 60)], [at(63) + 0.1, K([-3.4, 3.4, 1.0], [-8.4, 0.4, -5.6], 60)], [at(65), K([-4.2, 3.7, 0.2], [-8.6, 0.2, -7.2], 60), 'linear'], [at(69) + 0.1, K([-6.2, 6.6, -13.6], [-2.6, 0.2, -28.5], 62)], [at(71), K([-7.2, 6.0, -15.5], [-7.4, 0.6, -29], 60), 'linear'], [at(72) + 0.05, K([-7.0, 7.8, -6.0], [-22, 0.5, -8.5], 64), 'linear'], [at(74) + 0.05, K([-4.2, 5.6, 3.0], [-8.4, 1.4, 17], 64), 'out'], [at(74) + 0.45, K([-3.6, 5.4, 3.4], [-7.8, 1.4, 17.5], 64), 'linear'], [len, EXIT[4]]], { seed: 5 });
  story(w, s, { keys: [63, 69, 74], focus: [{ name: 'boats', obj: () => api.boats[0], words: [63], dt: 0.3, minArea: 0.02 }, { name: 'dock crew', obj: () => cr[0].mesh, words: [63], minArea: 0.004 }, { name: 'house going dark', obj: () => api.houses[3], words: [74], dt: 0.25, minArea: 0.01 }], asserts: [{ name: 'mouth nearly sealed after "harbour"', fn: (t) => t < at(71) + 0.05 || armX(s.from + t) < -6.3 }] });
  return w;
}
// ================================================================ beat 6: "Lovely stove, professor!"
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 9, at: [TOA[0], TOA[1]] });
  const m = person(w, CAST.merchant, [TOA[0], 0, TOA[1]], { name: 'merchant', from: s.from, speak: { words: [85, 91], open: 'laugh', closed: 'smug', stress: { 88: 'shout', 91: 'shout' } }, keys: [[0, 'push', 'smug', TR], [at(81), 'push', 'happy', TR], [at(85), 'push', 'smug', { turn: 0.1 }], [at(88) - 0.1, 'shrug', 'smug', { turn: 0 }]] });
  burnHat(w, m); const f = merchantFork(m), f2 = fork(), g1 = [f, ...m.fists]; m.held = null; m.fists = []; m.hold(f2, { hand: 'shrug', side: 'R', rot: [0, 0, -0.35] });
  // one fork per pose, shown by time only, so every frame draws the same whatever was drawn before it
  const g2 = [f2, ...m.fists];
  w.onUpdate((t) => { const late = t >= at(88) - 0.1; for (const o of g1) o.visible = !late; for (const o of g2) o.visible = late; f2.userData.flop(0.12 + 0.05 * Math.sin(t * 5)); m.motion.lean = -0.09 * sm(at(79) - 0.2, at(79) + 0.1, t) * (1 - sm(at(88) - 0.2, at(88), t)); f.userData.flop(0.12 + 0.05 * Math.sin(t * 5)); });
  after(w, herringSteam((T) => (T - s.from >= at(88) - 0.1 ? f2 : f), (T) => sm(at(81) - 0.1, at(81) + 0.2, T - s.from)), null, (t) => s.from + t);
  cam(w, [[0, EXIT[4]], [at(79) - 0.02, KH([5.6, 1.7, 3.4], [TOA[0], HEAD, TOA[1]], 0.42, 56, 0.72)], [at(81) + 0.02, K([6.3, 1.75, 2.55], [6.3, 1.4, -1.2], 58), 'out'], [at(84) + 0.22, K([6.25, 1.72, 2.45], [6.28, 1.4, -1.2], 58), 'linear'], [at(85) + 0.05, KH([4.9, 1.5, 0.7], [TOA[0], HEAD, TOA[1]], 0.42, 54, 0.1)], [at(87) + 0.2, KH([5.0, 1.5, 0.6], [TOA[0], HEAD, TOA[1]], 0.42, 53, 0.1), 'linear'], [at(88) + 0.06, KH([4.9, 1.7, 3.0], [TOA[0], HEAD, TOA[1]], 0.47, 58, 0.5), 'out'], [len, EXIT[5]]], { seed: 6 });
  story(w, s, { keys: [79, 81, 88], focus: [{ name: 'herring', obj: () => f.userData.fish, words: [81], dt: 0.1, minArea: 0.02 }, { name: 'merchant', obj: () => m.mesh, words: [85, 88], minArea: 0.06 }] }); void api;
  return w;
}
/** The burning roofs and their firelight, on film time (beats 7 and 8). */
function streetFire(w, api, s, until = 1e9) {
  const pl = new THREE.PointLight('#ff8a3a', 0, 22, 1.4); pl.position.set(0.6, 4.2, 15.5); w.scene.add(pl); w.onUpdate((lt) => { const t = s.from + lt; pl.intensity = (26 + 4 * Math.sin(t * 17) + 3 * Math.sin(t * 29)) * sm(W(98), W(102), t) * (1 - sm(until, until + 0.25, t)); });
  [[0, -1.2, 3.6, 1.2, W(103) - 0.5, 1.5], [0, 0.9, 4.2, 0.2, W(103) - 0.2, 1.8], [0, -1.6, 2.3, 2.3, W(103), 1.1], [1, -1.0, 3.7, 0.9, W(105) - 0.5, 1.6], [1, 1.0, 4.2, 0.1, W(105) - 0.2, 1.8]].forEach(([hi, x, y, z, t0, sz], i) => { const f = fire({ size: sz, seed: 70 + i, n: 12, on: (t) => (t < until + 0.25 ? sm(t0, t0 + 0.35, t) : 0) }); f.position.set(x, y, z); api.houses[hi].add(f); w.onUpdate((t) => f.userData.step(s.from + t)); });
}
// ================================================================ beat 7: one corner slows, the street goes under
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 14, at: [1, 17] });
  w.onUpdate((t) => lightAt(w, t < at(98) ? [5, 2] : [1, 18], t < at(98) ? 11 : 13));
  const m = person(w, CAST.merchant, [TOA[0], 0, TOA[1]], { name: 'merchant', keys: [[0, 'shrug', 'smug', TC]] }); burnHat(w, m); const hf = fork(); m.hold(hf, { hand: 'shrug', side: 'R', rot: [0, 0, -0.35] }); w.onUpdate((t) => { m.group.visible = t < 0.55; });
  after(w, herringSteam(() => hf, (T) => 1 - sm(0, 0.5, T - s.from)), null, (t) => s.from + t);
  const tp = [['town1', 1.0, 17.6, 0.0, 17.5], ['town2', 0.4, 20.4, -0.7, 19.9], ['town3', -0.4, 23.6, -2.2, 22.8]].map(([n, x, z, x1, z1], i) => { const c = person(w, CAST[n], [x, 0, z], { name: n }); march(w, c, [x, z], [x1, z1], at(103) - 0.15 + i * 0.12, at(105) + i * 0.1, { expr: 'shout', idle: i === 0 ? 'stunned' : 'stand', idleExpr: 'stunned', marks: TC }); if (i) c.hold(bundle(['#8a5a3a', '#7a3a3a', '#3a5a7a'][i]), { hand: 'stand', side: i === 1 ? 'R' : 'L' }); return c; });
  streetFire(w, api, s);
  w.onUpdate((t) => { tp[0].group.visible = t > 2.56; });
  const dust = steam({ at: (t, i) => [i % 2 ? 4.4 : 4.8, 0.4, i % 2 ? 26 : 19.2], n: 34, rise: 3.2, spread: 2.6, size: 1.6, life: 2.2, color: '#6a5a62', opacity: 0.5, wind: [-0.4, 0], seed: 29, on: (t) => sm(at(103) + 0.1, at(103) + 0.5, t) * (1 - 0.6 * sm(at(105) + 0.6, len, t)) }); w.scene.add(dust); w.onUpdate((t, ww) => dust.userData.step(t, ww));
  cam(w, [[0, EXIT[5]], [at(95) + 0.04, K([3.1, 3.4, 0.4], [8.4, 1.9, 3.4], 60)], [at(97) + 0.1, K([2.7, 3.8, 0.8], [8.4, 2.0, 3.9], 60), 'linear'], [at(98) + 0.02, K([-1.7, 5.0, 9.4], [5.6, 1.4, 18], 62)], [at(100) + 0.3, KH([-2.6, 2.2, 13.7], [1.6, 1.6, 18.8], 0.42, 62)], [at(103) + 0.05, KH([-2.9, 2.0, 14.4], [1.4, 1.6, 19.4], 0.42, 62), 'out'], [at(104), KH([-3.0, 2.0, 14.5], [1.3, 1.6, 19.3], 0.42, 62), 'linear'], [at(105) + 0.1, KH([-3.7, 2.2, 14.9], [1.2, 1.7, 20.0], 0.42, 64), 'out'], [len, EXIT[6]]], { seed: 7 });
  story(w, s, { keys: [95, 103, 105], focus: [{ name: 'house 1', obj: () => api.houses[0], words: [103], dt: 0, minArea: 0.05 }, { name: 'house 2', obj: () => api.houses[1], words: [105], dt: 0, minArea: 0.03 }, { name: 'townspeople', obj: () => tp[0].mesh, words: [103], minArea: 0.01 }], asserts: [{ name: 'street tongue has reached the houses after "streets"', fn: (t) => t < at(105) + 0.6 || streetX(s.from + t) < 5 }] });
  return w;
}
// ---------------------------------------------------------------- the crew that lays the pipe (beats 8 and 9)
const HAUL = { t0: W(111) - 0.1, t1: W(121) + 0.35, walk0: W(122) - 0.05, walk1: W(130) + 0.1 };
const CREWN = ['crewA', 'crewB', 'crewC'];
/** Path along the ramp then north over the crust, as a distance s in metres -> [x, y, z]. */
function haul(w, s, api) {
  const R = MAP.ramp, X1 = 12.0, turn = X1 - (-0.4), pos = (d, T) => { if (d < turn) { const x = -0.4 + d; return [x, x < R.x1 + 0.9 ? Math.max(api.rampY(x), x > frontX(T) + 1.5 ? lavaTop(x, R.z, T) : 0) : lavaTop(x, R.z, T), R.z]; } const z = R.z - (d - turn); return [X1, lavaTop(X1, z, T), z]; };
  const gap = 1.0, STEP = 0.5, D0 = 6.4, D1 = 14.4, D2 = 17.4, dist = (T) => { const ph = (a, b, t0, t1) => { const n = Math.round((b - a) / STEP), Tn = (t1 - t0) / n, k = Math.floor((T - t0) / Tn), f = (T - t0) / Tn - k; return T <= t0 ? [a, 0, false] : k >= n ? [b, n, false] : [a + (b - a) * (k + sm(0.1, 0.9, f)) / n, k, true]; }; return T < HAUL.walk0 ? ph(D0, D1, HAUL.t0, HAUL.t1) : ph(D1, D2, HAUL.walk0, HAUL.walk1); };
  const cs = CREWN.map((n, i) => person(w, CAST[n], [0, 0, 0], { name: n })), T = (t) => s.from + t, info = { cs, dist, pos, gap };
  w.onUpdate((t) => { const c = T(t), [d, k, mv] = dist(c), late = c > W(130); cs.forEach((q, i) => { const p = pos(d - i * gap, c); q.group.position.set(...p); q.pivot.scale.x = ((k + i) % 2 && mv ? -1 : 1); const hot = c > W(124); q.set(mv ? 'walk' : late ? ['stunned', 'shrug', 'stunned', 'raise'][i] : 'hold', c > W(132) ? ['shout', 'worried', 'surprised', 'shout'][i] : hot ? 'worried' : 'angry', { turn: 0, soot: true, ...(hot ? { sweat: 1 } : {}) }); }); });
  // the pipe they drag: short links that follow the same path, held at the hip on the lens side
  const n = 12, L = 1.0, mat = SD('#8b96a4', { roughness: 0.42, metalness: 0.2 }), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.115, 0.115, 1, 12), mat, n), ring = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), mat, n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0); im.castShadow = ring.castShadow = true; im.frustumCulled = ring.frustumCulled = false; w.scene.add(im, ring);
  const drop = (T2) => { const u = clamp01((T2 - W(130) - 0.12) / 0.3); return u * u; };
  const off = (d, T2) => { const p = pos(d, T2), c = sm(turn - 0.4, turn + 0.4, d); return V(p[0] - 0.32 * c - 0.12 * drop(T2) * c, p[1] + 0.62 - 0.49 * drop(T2), p[2] - 0.32 * (1 - c)); };
  w.onUpdate((t) => { const c = T(t), [d] = dist(c); for (let i = 0; i < n; i++) { const a = off(d + 0.7 - i * L, c), b = off(d + 0.7 - (i + 1) * L, c), e = b.clone().sub(a), l = e.length(); q.setFromUnitVectors(up, e.normalize()); mx.compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, l * 1.04, 1)); im.setMatrixAt(i, mx); mx.compose(a, q, V(1, 1, 1)); ring.setMatrixAt(i, mx); } im.instanceMatrix.needsUpdate = ring.instanceMatrix.needsUpdate = true; });
  info.lead = cs[0]; return info;
}
// ================================================================ beat 8: giant pumps, a pipe over moving lava
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 14, at: [-6, 0] });
  w.onUpdate((t) => (t < at(112) ? lightAt(w, [-7, -1], 11) : lightAt(w, [7, 9], 11, 2.5)));
  const h = haul(w, s, api); w.onUpdate((t) => { for (const c of h.cs) c.group.visible = t > at(111); });
  const op = person(w, CAST.crewC, [-7.4, 0, -2.2], { name: 'operator', keys: [[0, 'lift', 'neutral', SL], [at(109) - 0.15, 'cheer', 'shout', SL], [at(111), 'thumb', 'laugh', SL]] }); w.onUpdate((t) => { op.group.visible = t < at(114); });
  const tp = [['town1', 0.0, 17.5], ['town2', -0.7, 19.9]].map(([n, x, z], i) => person(w, CAST[n], [x, 0, z], { name: n, keys: [[0, i ? 'stand' : 'stunned', 'stunned', TC]] })); tp[1].hold(bundle('#7a3a3a'), { hand: 'stand', side: 'R' }); w.onUpdate((t) => tp.forEach((c) => { c.group.visible = t < 0.5; })); streetFire(w, api, s, s.from + 0.45);
  api.pumps.forEach((p, i) => { const t0 = at(109) - 0.1 + i * 0.1; w.onUpdate((t) => { const k = sm(t0, t0 + 0.12, t), kick = Math.exp(-Math.max(0, t - t0) * 4) * k; p.position.y = 0.02 * k * Math.abs(Math.sin(t * 41 + i)) + 0.09 * kick; p.rotation.z = 0.012 * k * Math.sin(t * 47 + i) + 0.05 * kick * Math.sin(t * 30); }); const sm2 = steam({ at: () => [MAP.pumps[i][0] - 0.75, 2.35, MAP.pumps[i][1] + 0.1], n: 30, rise: 3.0, spread: 0.35, size: 0.85, life: 1.6, color: '#8d8794', opacity: 0.75, wind: [-0.6, 0.2], seed: 90 + i, on: (t) => sm(t0, t0 + 0.15, t) }); w.scene.add(sm2); w.onUpdate((t, ww) => sm2.userData.step(t, ww)); });
  const lead = (i, dx, dy, dz) => { const [d] = h.dist(s.from + at(i)), p = h.pos(d - 1.05, s.from + at(i)); return [p[0] + dx, p[1] + dy, p[2] + dz]; };
  cam(w, [[0, EXIT[6]], [0.42, K([-3.15, 2.2, 9.2], [-6.25, 1.4, 14.3], 62), 'in'], [at(109) + 0.02, K([-3.4, 1.3, 1.6], [-7.2, 1.3, -3.2], 57), 'out'], [at(111) + 0.15, K([-3.8, 1.4, 1.3], [-7.5, 1.35, -3.2], 57), 'linear'], [at(115) + 0.02, KH(lead(115, -0.1, 2.6, -4.9), lead(115, 0.42, HEAD, 0), 0.4, 67)], [at(117), KH(lead(117, -0.2, 2.6, -4.8), lead(117, 0.15, HEAD, 0), 0.4, 66), 'linear'], [at(118) + 0.05, KH(lead(118, -0.2, 2.6, -4.7), lead(118, 0.05, HEAD, 0), 0.4, 66), 'out'], [len, EXIT[7]]], { seed: 8 });
  story(w, s, { keys: [109, 115, 118], focus: [{ name: 'pumps', obj: () => api.pumps[0], words: [109], minArea: 0.04 }, { name: 'lead crew', obj: () => h.lead.mesh, words: [115, 118], minArea: 0.02 }] });
  return w;
}
// ================================================================ beat 9: red under their boots
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 9, at: [11, 6], y: 4.5 });
  const h = haul(w, s, api);
  // the crust glows brighter round every boot
  const gm = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: new THREE.Color(2.2, 0.42, 0.03), fog: false, transparent: true }), true), gl = h.cs.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2).rotateX(-Math.PI / 2), gm); m.name = 'glow'; w.scene.add(m); return m; });
  w.onUpdate((t) => { const k = sm(at(124) - 0.25, at(124) + 0.1, t); gl.forEach((g, i) => { const p = h.cs[i].group.position; g.position.set(p.x, p.y + 0.05, p.z); const q = 0.8 + 0.2 * Math.sin(t * 7 + i); g.scale.setScalar(k * q + 1e-3); }); api.L.u.lHeat.value = 1 + 0.9 * k * (1 - sm(at(134) + 0.1, len - 0.05, t)); });   // back to normal before the next beat
  const bs = steam({ at: (t, i) => { const p = h.cs[i % 3].group.position; return [p.x - 0.1, p.y + 0.05, p.z]; }, n: 32, rise: 0.8, spread: 0.3, size: 0.2, life: 1.1, color: '#e8d8d4', opacity: 0.5, wind: [0.1, 0], seed: 39, on: (t) => sm(at(124), at(127), t) }); w.scene.add(bs); w.onUpdate((t, ww) => bs.userData.step(t, ww));
  const X = frontX(s.from), c = (i, j) => { const [d] = h.dist(s.from + at(i)); return h.pos(d - j * h.gap, s.from + at(i)); };
  const a = c(124, 1), b = c(127, 1), e = c(132, 1), o = c(130, 1), Z = (p, dz = 0) => [p[0], p[1] + HEAD, p[2] + dz];
  cam(w, [[0, EXIT[7]], [at(124) + 0.02, KH([X - 0.2, a[1] + 1.45, a[2] - 0.35], Z(a, -0.1), 0.27, 63)], [at(127), KH([X - 0.3, b[1] + 1.35, b[2] - 0.35], Z(b, -0.15), 0.26, 64), 'linear'], [at(130), KH([X - 0.4, o[1] + 1.4, o[2] - 0.3], Z(o, 0), 0.33, 64)], [at(132) + 0.04, KH([X - 0.2, e[1] + 1.7, e[2] - 0.6], Z(e), 0.42, 64), 'out'], [at(133), KH([X - 0.25, e[1] + 1.7, e[2] - 0.7], Z(e), 0.42, 64), 'linear'], [at(134) + 0.05, KH([X + 0.1, e[1] + 1.6, e[2] - 1.3], Z(e, -0.2), 0.42, 62), 'out'], [len, EXIT[8]]], { seed: 9 });
  story(w, s, { keys: [124, 132, 134], focus: [{ name: 'crew boots', obj: () => h.cs[0].mesh, words: [124], minArea: 0.03 }, { name: 'burning stand', obj: () => api.flames[1], words: [134], minArea: 0.006 }], asserts: [{ name: 'a stand burns after "burst"', fn: (t) => t < at(132) + 0.2 || api.flames[0].visible }] });
  return w;
}
// ================================================================ beat 10: black, cracks, stops
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 9, at: [4.5, -2] });
  const cr = [['crewB', 2.9, -4.1], ['crewD', 3.95, -4.35]].map(([n, x, z], i) => person(w, CAST[n], [x, 0, z], { name: n, keys: [[0, 'stand', 'worried', SR], [at(145), i ? 'raise' : 'hold', 'surprised', SR], [at(148) + 0.4, 'cheer', i ? 'laugh' : 'happy', SR]] }));
  w.onUpdate((t) => { for (const c of cr) c.group.visible = t > at(146) + 0.1; });
  // the skin splits with little flying chips
  const chips = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), SD('#22242c'), 40), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); chips.frustumCulled = false; w.scene.add(chips); w.onUpdate((t, ww) => { const u = t - at(146); for (let i = 0; i < 40; i++) { const k = u > 0 && u < 1.6 ? 1 : 0, v = 1 + 2 * hash(i, 4), y = Math.max(0.03, 0.6 + 2 * hash(i, 2) + 1.6 * u - 4.9 * u * u); e.set(u * 9 + i, i, u * 7); q.setFromEuler(e); const cp = V(frontX(s.from + at(146)) - 0.1 - v * Math.min(u, 0.8) * 0.8, y, -2.7 + 3.4 * (hash(i, 3) - 0.5)), kc = k * sm(0.9, 1.7, cp.distanceTo(ww.camera.position)); mx.compose(cp, q, V(kc, kc, kc));   // never in the lens's face
      chips.setMatrixAt(i, mx); } chips.instanceMatrix.needsUpdate = true; });
  cam(w, [[0, EXIT[8]], [at(137) + 0.2, K([4.2, 6.0, -0.6], [7.9, 4.4, -4.2], 58)], [at(139) + 0.05, K([2.0, 2.4, -0.2], [6.4, 2.0, -4.0], 60)], [at(143), K([1.8, 2.1, 0.3], [6.2, 2.0, -3.8], 60), 'linear'], [at(145) + 0.06, K([1.4, 2.3, 1.0], [5.9, 2.0, -3.2], 63), 'out'], [at(146) + 0.05, K([2.6, 1.6, -0.6], [5.8, 1.3, -2.7], 58), 'out'], [at(148) + 0.05, K([4.55, 0.85, -0.75], [5.42, 0.62, -2.75], 54), 'out'], [at(148) + 0.4, K([4.5, 0.9, -0.65], [5.4, 0.66, -2.75], 54), 'linear'], [len, EXIT[9]]], { seed: 10 });
  story(w, s, { keys: [139, 145, 146, 148], focus: [{ name: 'water down the front', obj: () => api.jetsP[1], words: [139], minArea: 0.04 }, { name: 'mooring post', obj: () => api.post, words: [148], dt: 0.15, minArea: 0.02 }], asserts: [{ name: 'the lava stops short of the post', fn: (t) => frontX(s.from + t) - MAP.post[0] > 0.33 }] });
  return w;
}
// ================================================================ beat 11: six million tons
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 13, at: [0, 0] }); api.addCrate();
  w.onUpdate((t) => (t < at(155) ? lightAt(w, [3, 0], 12) : lightAt(w, [-3.8, -2], 7)));
  const cr = [['crewB', 2.9, -4.1], ['crewD', 3.95, -4.35]].map(([n, x, z], i) => person(w, CAST[n], [x, 0, z], { name: n, keys: [[0, 'cheer', i ? 'laugh' : 'happy', SR]] })); w.onUpdate((t) => { for (const c of cr) c.group.visible = t < at(156) - 0.25; }); w.dof = { amount: 0.35 };
  const hs = hoses(w, api, { on: () => 1.5, names: ['crewA', 'crewC'], keys: [[0, 'push', 'happy', SR]], when: (t) => t > 0.2 && t < at(156) - 0.25 }), mo = person(w, CAST.crewE, [PH[0], 0, PH[1]], { name: 'monitor-man', keys: [[0, 'push', 'happy', SR]] }); w.onUpdate((t) => { void hs; for (const c of [mo]) c.group.visible = t > at(151) - 0.1 && t < at(156) - 0.25; });
  const p = physicistAt(w, [[0, 'hold', 'neutral', { turn: -0.3 }], [at(156) + 0.1, 'hold', 'surprised', { turn: -0.4 }], [at(159), 'hold', 'happy', { turn: 0 }]], WAX); p.behind = true; const nb = notebook(); p.hold(nb, { hand: 'hold', scale: 1.1 }); w.onUpdate((t) => nb.scale.setScalar(1.1 * Math.max(0.001, 1 - sm(len - 0.16, len - 0.02, t))));
  w.onUpdate((t) => api.meter.userData.set(6e6 * sm(at(153), at(156) + 0.05, t) ** 1.4)); const c = candle(); void c;
  cam(w, [[0, EXIT[9]], [at(151), K([-1.2, 4.6, 6.6], [3.4, 1.9, 0.4], 62)], [at(153) + 0.05, K([-3.4, 4.9, 6.4], [2.6, 2.1, 0.8], 64), 'out'], [at(155), K([-3.6, 4.4, 5.8], [1.0, 1.8, 0], 62), 'linear'], [at(156) + 0.08, K([-4.4, 1.65, 2.3], [-4.5, 1.08, -2.6], 55), 'out'], [at(159), K([-4.35, 1.6, 2.1], [-4.5, 1.08, -2.6], 54), 'linear'], [len, EXIT[10]]], { seed: 11 });
  story(w, s, { keys: [153, 156], focus: [{ name: 'the jets', obj: () => api.jetM, words: [153], minArea: 0.03 }, { name: 'meter', obj: () => api.meter, words: [156, 159], minArea: 0.08 }], asserts: [{ name: 'meter reads 6,000,000 after "million"', fn: (t) => t < at(156) + 0.1 || sm(at(153), at(156) + 0.05, t) === 1 }] });
  return w;
}
// ================================================================ beat 12: candle wax into cold water
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 5, at: [-3, -2.2] }), cr = api.addCrate(); api.meter.userData.set(6e6);
  const p = physicistAt(w, [[0, 'pointer', 'happy', TC], [at(165) - 0.1, 'pointer', 'neutral', { turn: 0.3 }], [at(173), 'pointer', 'surprised', { turn: 0.3 }], [at(175) - 0.05, 'pointer', 'happy', { turn: 0.2 }]], WAX); p.behind = true;
  const fw = [['crewA', 1.0, -27.6], ['crewC', 2.7, -27.2]].map(([n, x, z]) => person(w, CAST[n], [x, api.lava.armTop(x, z, 60), z], { name: `col-${n}`, keys: [[0, 'hips', 'neutral', SL]] })); w.onUpdate((t) => { for (const o of fw) o.group.visible = t > at(165) + 0.2; });   // already on the wall behind him
  const c = candle(); p.hold(c, { hand: 'pointer', z: 0.42, rot: [0, 0, 0] }); w.onUpdate((t) => { c.userData.fire.userData.step(s.from + t); c.scale.setScalar(Math.max(0.001, sm(0, 0.13, t) + 0.22 * Math.sin(Math.PI * clamp01((t - 0.08) / 0.2)))); c.rotation.z = -1.0 * sm(0.05, at(165) - 0.1, t) * (1 - sm(at(172), at(173), t)); });
  // two drops: one on "dripping", the rest follow and spread into one blob that hardens on "hardens" and holds on "holds"
  const DR = [at(165), at(166), at(166) + 0.35, at(167)], FT = 0.26; w.onUpdate((t) => { let y = null, last = -1; for (const d of DR) { const u = t - d; if (u >= 0 && u < FT) y = 0.4 * (1 - (u / FT) ** 2); if (u >= FT) last = d + FT; } cr.userData.drop(y); const size = DR.reduce((q, d, i) => q + [0.4, 0.22, 0.2, 0.18][i] * sm(d + FT, d + FT + 0.2, t), 0), hard = sm(at(172), at(173) + 0.3, t), push = sm(at(175) - 0.15, at(175) + 0.05, t); cr.userData.wax(size, hard, push * (1 - 0.35 * sm(at(175) + 0.1, at(176) + 0.3, t)) * (1 + 0.06 * Math.sin(t * 16) * push), last > 0 ? clamp01((t - last) / 0.45) : 1); });
  const B = cr.userData.at, bx = MAP.crate[0] + B.x, bz = MAP.crate[1] + B.z, by = B.y + 0.16;
  cam(w, [[0, EXIT[10]], [at(165) + 0.03, K([-3.1, 1.58, 0.2], [-3.18, 1.0, -2.5], 54)], [at(167), K([-3.3, 1.55, 0.05], [-3.2, 1.0, -2.5], 54), 'linear'], [at(171), K([-3.65, 1.55, 0.05], [-3.22, 1.0, -2.45], 55), 'linear'], [at(173) + 0.05, K([-3.35, 1.5, -0.35], [-3.24, 1.0, -2.4], 62), 'out'], [at(174), K([-3.3, 1.5, -0.38], [-3.24, 1.0, -2.4], 62), 'linear'], [at(175) + 0.04, K([-3.15, 1.5, -0.55], [-3.24, 0.98, -2.4], 65), 'out'], [len, EXIT[11]]], { seed: 12 });
  story(w, s, { keys: [165, 173, 175], focus: [{ name: 'bowl', obj: () => cr, words: [165, 173, 175], minArea: 0.1 }, { name: 'physicist', obj: () => p.mesh, words: [173], minArea: 0.1 }] }); void bx; void bz; void by;
  return w;
}
// ---------------------------------------------------------------- the homecoming boat (beats 13 and 14)
const HOME = track([[58, 0], [62.6, 0.46], [64.4, 0.74], [68.6, 1]]), HP = new THREE.CatmullRomCurve3([V(-13.5, 0, -47), V(-11, 0, -36), V(-9.6, 0, -27), V(-6.6, 0, -18), V(-1.5, 0, -13.2), V(3.0, 0, -11.4)]);
function homeBoat(w, s, api) { const b = api.boats[1], sk = person(w, CAST.crewB, [0, 0, 0], { name: 'col-skipper', keys: [[0, 'wave', 'happy', TC]] }); w.onUpdate((t) => { const T = s.from + t, u = HOME(T), p = HP.getPointAt(u), q = HP.getTangentAt(u); sk.group.position.set(p.x + q.x * 3.6 - q.z * 0.34, b.position.y + 0.66, p.z + q.z * 3.6 + q.x * 0.34); sk.group.visible = T > W(192) - 0.1 && T < W(199) - 0.05; }); w.onUpdate((t) => { const T = s.from + t, u = HOME(T), p = HP.getPointAt(u), q = HP.getTangentAt(u); b.position.set(p.x, MAP.water + 0.05 + 0.1 * Math.sin(T * 1.6) * (1 - 0.6 * u), p.z); b.rotation.set(0.05 * Math.sin(T * 1.3), Math.atan2(-q.z, q.x), 0.04 * Math.sin(T * 1.7)); }); return b; }
/** The storm wave: rolls in, breaks on the outer face and is thrown up as spray. On film time, so it runs across beats. */
function stormWave(w, s, until = 1e9) {
  const T0 = W(190), wm = new THREE.MeshStandardMaterial({ color: '#2f6a8a', roughness: 0.25, emissive: '#184a62', emissiveIntensity: 0.7, side: THREE.DoubleSide }), wg = new THREE.PlaneGeometry(44, 9, 66, 34).rotateX(-Math.PI / 2), wp = wg.attributes.position.array.slice(), wave = M(wg, wm), foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 0.8, emissive: '#8aa4c0', emissiveIntensity: 0.35 }), 1700), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); foam.frustumCulled = wave.frustumCulled = false; foam.name = 'spray'; w.scene.add(wave, foam);
  w.onUpdate((t) => { wave.visible = foam.visible = s.from + t < until; if (!wave.visible) return; const u = s.from + t - T0, zf = -34.4 - Math.max(0, -u) * 7.5, h = 8.2 * sm(-2.2, -0.25, u) * (1 - sm(0.05, 0.9, u)) + 0.02, pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = wp[i * 3], v = wp[i * 3 + 2] / 9 + 0.5, pr = Math.pow(Math.sin(Math.PI * Math.pow(v, 1.7)), 1.6), wob = 0.86 + 0.1 * Math.sin(x * 0.5 + 1) + 0.05 * Math.sin(x * 1.7) + 0.05 * Math.sin(v * 40 + x); pa.setXYZ(i, x + 3, MAP.water - 0.3 + h * pr * wob, zf - 9 + 9 * v + 0.9 * pr * h * 0.35); } pa.needsUpdate = true; wg.computeVertexNormals();
    for (let i = 0; i < 1700; i++) { const x = -5 + 17 * hash(i, 1), d = 0.18 * hash(i, 2) + 0.012 * Math.abs(x - 3), k = u - d; let p2, sc = 0.025 + 0.12 * hash(i, 3) ** 5; if (k < 0) { const v = hash(i, 4); p2 = [x, MAP.water - 0.2 + h * (0.8 + 0.22 * v), zf - 2.2 + 1.2 * v]; sc *= u > -1.4 ? 1 : 0; } else { const vy = 7 + 7 * hash(i, 5), y = 3.2 + vy * k - 5 * k * k; p2 = [x + (hash(i, 6) - 0.5) * 3 * k, y, -33.6 + 1.6 * (hash(i, 7) - 0.2) * k]; sc *= y < 0 ? 0 : 1.15; } mx.compose(V(...p2), q, V(sc, sc, sc)); foam.setMatrixAt(i, mx); } foam.instanceMatrix.needsUpdate = true; });
  const mist = steam({ at: (t, i) => [-4 + 15 * hash(i, 61), 2.4, -34], n: 44, rise: 6.5, spread: 1, size: 3.2, life: 1.5, color: '#ffffff', opacity: 0.62, wind: [0, 0.5], seed: 63, on: (t) => sm(T0, T0 + 0.25, t) * (1 - 0.7 * sm(T0 + 0.7, T0 + 1.6, t)) * (1 - sm(T0 + 1.5, T0 + 2.3, t)) }); w.scene.add(mist); w.onUpdate((t, ww) => { mist.userData.step(s.from + t, ww); if (s.from + t >= until) mist.visible = false; });
  return wave;
}
// ================================================================ beat 13: the lava is the new sea wall
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 16, at: [2, -28], y: 3 }), cr0 = api.addCrate(); cr0.userData.wax(1, 1, 0.65, 1); cr0.userData.drop(null); api.meter.userData.set(6e6);
  w.onUpdate((t) => (t < 0.4 ? lightAt(w, [-3, -2.2], 5) : lightAt(w, [2, -28], 16, 3))); homeBoat(w, s, api);
  const p = physicistAt(w, [[0, 'pointer', 'happy', { turn: 0.2 }]], WAX); p.behind = true; const cd = candle(); p.hold(cd, { hand: 'pointer', z: 0.42 }); w.onUpdate((t) => { cd.userData.fire.userData.step(s.from + t); p.group.visible = t < 0.42; });
  const cw = [['crewA', 1.0, -27.6], ['crewC', 2.7, -27.2]].map(([n, x, z], i) => { const y = api.lava.armTop(x, z, 60), c = person(w, CAST[n], [x, y, z], { name: `col-${n}`, keys: [[0, 'hips', 'neutral', SL], [at(190) - 0.1, 'stunned', 'surprised', SC], [at(191), 'cheer', 'laugh', SC]] }); return c; });
  const wave = stormWave(w, s);
  cam(w, [[0, EXIT[11]], [at(181), K([-3.4, 5.6, -7.5], [0.0, 1.4, -27], 58)], [at(184), K([-1.4, 7.4, -15.5], [1.6, 2.6, -29], 58)], [at(186) + 0.05, K([-0.4, 7.0, -18.8], [2.0, 4.2, -30], 60), 'out'], [at(188), K([0.2, 6.9, -19.4], [2.1, 4.4, -31], 60), 'linear'], [at(190) + 0.08, K([0.8, 6.9, -20.0], [2.2, 4.9, -32], 64), 'out'], [len, EXIT[12]]], { seed: 13 });
  story(w, s, { keys: [186, 190], focus: [{ name: 'the wave', obj: () => wave, words: [190], dt: -0.1, minArea: 0.03 }, { name: 'crew on the wall', obj: () => cw[1].mesh, words: [186, 190], minArea: 0.005 }], asserts: [{ name: 'the lava is black', fn: (t) => GLOB(s.from + t) > 0.99 }] });
  return w;
}
// ================================================================ beat 14: still waiting for his herring to cook
function b14(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), w = new World(), api = town(w, s, { r: 10, at: [2, -1] }); homeBoat(w, s, api);
  const cw = [['crewA', 1.0, -27.6], ['crewC', 2.7, -27.2]].map(([n, x, z]) => person(w, CAST[n], [x, api.lava.armTop(x, z, 63), z], { name: `col-${n}`, keys: [[0, 'cheer', 'laugh', SC]] })); stormWave(w, s, s.from + 2.2);
  w.onUpdate((t) => { for (const c of cw) c.group.visible = t < 0.6; if (t < 0.42) lightAt(w, [2, -28], 16, 3); else lightAt(w, [2, -1], 10); });
  const m = person(w, CAST.merchant, [LAST[0], 0, LAST[1]], { name: 'merchant', keys: [[0, 'push', 'sad', TR], [at(204) + 0.35, 'push', 'worried', TR], [at(206), 'push', 'angry', TR], [at(209), 'push', 'sad', TR], [at(211) + 0.05, 'push', 'sad', { turn: 0 }]] });
  burnHat(w, m); const f = merchantFork(m); w.onUpdate((t) => { const poke = Math.max(0, Math.sin((t - at(206)) * 15)) * (t > at(206) && t < at(206) + 0.42 ? 1 : 0); m.motion.lean = -0.05 - 0.05 * poke; f.position.x = -0.0 + f.userData.x0 + 0.1 * poke; f.userData.flop(0.15 + 0.95 * sm(at(211) - 0.05, at(211) + 0.14, t) + 0.12 * Math.sin((t - at(211)) * 18) * Math.exp(-Math.max(0, t - at(211)) * 4) * (t > at(211) ? 1 : 0)); }); f.userData.x0 = f.position.x;
  const p = physicistAt(w, [[0, 'push', 'smug', TR]]); w.onUpdate((t) => { p.group.visible = t > at(211) + 0.15; });
  const bo = (t, d, l) => { const p2 = HP.getPointAt(HOME(s.from + t)); return K([p2.x + d[0], d[1], p2.z + d[2]], [p2.x + l[0], l[1], p2.z + l[2]], 62); };
  cam(w, [[0, EXIT[12]], [at(195) + 0.05, bo(at(195), [2.6, 3.0, 8.4], [0.4, 1.0, 0.8])], [at(196) + 0.02, bo(at(196) + 0.02, [2.8, 2.95, 8.3], [0.5, 0.2, 0.8]), 'linear'], [at(196) + 0.68, K([2.2, 4.3, -2.0], [2.3, 2.2, -9.0], 60), 'in'], [at(200) + 0.16, KH([3.5, 1.75, 2.7], [LAST[0], HEAD, LAST[1]], 0.42, 57, 0.6), 'out'], [at(203), KH([3.55, 1.72, 2.6], [LAST[0], HEAD, LAST[1]], 0.42, 57, 0.62), 'linear'], [at(204) + 0.02, KH([3.75, 1.6, 1.9], [LAST[0], HEAD, LAST[1]], 0.42, 57, 0.72), 'out'], [at(205), KH([3.78, 1.6, 1.85], [LAST[0], HEAD, LAST[1]], 0.42, 57, 0.72), 'linear'], [at(206) + 0.04, KH([3.85, 1.6, 1.7], [LAST[0], HEAD, LAST[1]], 0.44, 60, 0.68), 'out'], [at(210), KH([3.8, 1.6, 1.75], [LAST[0], HEAD, LAST[1]], 0.44, 60, 0.68), 'linear'], [at(211) + 0.03, KH([3.95, 1.55, 1.45], [LAST[0], HEAD, LAST[1]], 0.44, 60, 0.68), 'out'], [WORDS[211].end - s.from + 0.05, KH([3.9, 1.55, 1.5], [LAST[0], HEAD, LAST[1]], 0.44, 60, 0.68), 'linear'], [len, K0]], { seed: 14 });
  story(w, s, { keys: [195, 204, 206, 211], focus: [{ name: 'boat coming home', obj: () => api.boats[1], words: [195], dt: 0.2, minArea: 0.03 }, { name: 'raw herring', obj: () => f.userData.fish, words: [204, 206, 211], dt: 0.12, minArea: 0.012 }, { name: 'merchant on the last word', obj: () => m.mesh, words: [211], dt: 0.1, minArea: 0.08 }] });
  return w;
}

const BEATS = [{ word: 0, build: b1 }, { word: 21, build: b2 }, { word: 40, build: b3 }, { word: 50, build: b4 }, { word: 57, build: b5, size: 'wide' }, { word: 75, build: b6 }, { word: 92, build: b7, size: 'wide' }, { word: 106, build: b8 }, { word: 122, build: b9 }, { word: 135, build: b10 }, { word: 149, build: b11, size: 'wide' }, { word: 163, build: b12 }, { word: 179, build: b13, size: 'wide' }, { word: 192, build: b14 }];
const SHOTS = onWords(WORDS, BEATS);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
