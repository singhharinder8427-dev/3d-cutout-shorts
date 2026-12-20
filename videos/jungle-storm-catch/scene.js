// "The Thing in the River": six dramatic shots of a night-dark jungle river in a thunderstorm. A fisherman and a boy on a wooden
// jetty; something enormous takes the hook. Built from nothing: sets, rain, lightning, rod, line and monster are in props.js.
// Every shot: a settled first frame, one eased move, a slow drift; every moving thing is a function of shot-local time.
import { aimSun, Card, film, fitSun, frameShot, keyedCamera, rng, World } from 'cutout';
import * as THREE from 'three';
import {
  buildStorm, flashEnv, groundCover, inland, JETTY, jungle, lightningBolt, makeBobber, makeJetty, makeLantern, makeLine, makeMonster, makeRod, makeSplash, hangingLeaves, mist, rain, rainRipples,
} from './props.js';

const CAST = {
  fisher: { id: 'fisher', body: '#e9b81f', pattern: ['collar', 'buttons'], hat: 'cap', hatColor: '#16263c', turn: 0.45 },
  boy: { id: 'boy', body: '#d8482f', pattern: ['collar'], hair: 'tuft', turn: 0.4 },
};
const DECK = JETTY.y, JZ = JETTY.z;
const ANGLER = [1.9, DECK, JZ], BOY = [0.15, DECK, JZ + 0.75];
const HOOK = [8.2, 0.05, -2.7];                 // where the bobber floats

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 62) => ({ pos, look, fov });
/** Hold A (drifting), ease to B at tm over dur, keep drifting. Settled first frame. The sun goes behind the subject. */
function cam(w, S, A, B, { tm = 1, dur = 1.3, drift = [0.04, 0, -0.05], wobble = 0.16, seed = 0, az = 0.6, el = 0.45, fit = [2, -2, 24] } = {}) {
  fitSun(S.sun, [fit[0], fit[1]], fit[2]); aimSun(S.sun, A.pos, A.look, { az, el });
  const nudge = (k, s) => ({ ...k, pos: k.pos.map((v, i) => v + drift[i] * s), look: k.look.map((v, i) => v + drift[i] * s) });
  w.cameraFn = keyedCamera(B ? [{ t: 0, ...A }, { t: tm, ...nudge(A, tm), ease: 'linear' }, { t: tm + dur, ...B }] : [{ t: 0, ...A }], { drift, seed, wobble });
}
/** Run every object's userData.update(t, world) (props.js effects take the world for the camera). Call last. */
function animate(world) {
  const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); });
  world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); });
}
/** Time keys → smooth 0..1 value. */
const curve = (keys) => (t) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) { const [tk, vk] = keys[i], nx = keys[i + 1]; if (t >= tk) { if (!nx) v = vk; else { const u = Math.min(1, (t - tk) / (nx[0] - tk)); v = vk + (nx[1] - vk) * u * u * (3 - 2 * u); } } } return v; };

const TREES = (() => {
  const R = rng(5), out = [];
  const add = (n, x0, x1, z0, z1, s0, s1) => { let k = 0, tries = 0; while (k < n && tries++ < 500) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (inland(x, z) < 3) continue; out.push({ x, z, s: s0 + R() * (s1 - s0), v: Math.floor(R() * 3) }); k++; } };
  add(18, -36, -11, -32, 16, 0.9, 1.35);       // left bank
  add(34, -70, 70, -66, -34, 1.0, 1.5);        // far bank
  add(9, 48, 72, -44, 12, 0.9, 1.3);           // right bank
  add(10, -26, 36, -52, -34, 1.1, 1.6);        // the wall behind the river, near the action
  out.push({ x: -12.5, z: -5, s: 1.5, v: 0 }, { x: -14, z: 3, s: 1.35, v: 1 }, { x: -11, z: -10, s: 1.3, v: 2 }, { x: -17, z: -1.5, s: 1.6, v: 1 });
  return out;
})();

/** The world every shot shares: sky, banks, jungle, jetty, rain, ripples, mist, lightning. `flashes` = shot times of lightning. */
function stage({ flashes = [], bolts = [] } = {}) {
  const w = new World({ grade: 'storm' }), S = buildStorm(w), s = w.scene;
  s.add(makeJetty(), jungle(TREES));
  s.add(groundCover({ seed: 3, broad: 90, fronds: 50, area: [-28, -7.5, -12, 14] }), groundCover({ seed: 8, broad: 50, fronds: 40, area: [-24, 34, -44, -30] }));
  s.add(rainRipples({ area: [-14, 20, -18, 9], n: 340 }), rainRipples({ area: [-5, 14, -8, 3], n: 140, seed: 11, rate: 1.9 }));
  s.add(mist([{ x: -6, z: -22, w: 80, h: 9, y: 3, o: 0.32 }, { x: 16, z: -32, w: 100, h: 12, y: 4, o: 0.3 }, { x: 0, z: -13, w: 60, h: 5, y: 1.4, o: 0.14 }]));
  s.add(rain({ n: 2300, seed: 2 }), rain({ n: 1500, box: [70, 40, 70], speed: 14, width: 0.034, length: 2.4, opacity: 0.16, seed: 7, ahead: 0.42 }));
  const env = flashEnv(flashes);
  bolts.forEach((b, i) => { const m = lightningBolt({ ...b.geo, seed: 3 + i }); s.add(m); w.onUpdate((t) => { m.visible = t >= b.t && t < b.t + 0.45 && env(t) > 0.04; }); });
  w.onUpdate((t) => S.flash(env(t)));
  return { w, S };
}
/** Big leaves drooping into the top corners of a shot's first camera key, so the story is seen through the jungle. */
function frameLeaves(w, A, { dist = 4.6, n = 4, seed = 1, up = 1.9, side = 0.33 } = {}) {
  const pos = new THREE.Vector3(...A.pos), look = new THREE.Vector3(...A.look), dir = look.clone().sub(pos).setY(0).normalize(), right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
  const boxes = [];
  for (const sd of [-1, 1]) { const c = pos.clone().addScaledVector(dir, dist).addScaledVector(right, sd * dist * side); boxes.push({ x: [c.x - 0.6, c.x + 0.6], y: [pos.y + up, pos.y + up + 1.3], z: [c.z - 0.6, c.z + 0.6], n, s: 0.8 }); }
  w.scene.add(hangingLeaves(boxes, { seed }));
}
/** Give a card a script of [t, pose, expr, lean?] keys; holding `rod` follows the pose (re-gripped when the pose changes). */
function direct(w, card, keys, rod) {
  let held = null;
  w.onUpdate((t) => {
    let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q;
    card.set(k[1], k[2]); card.motion.lean = k[3] ?? 0; card.motion.rock = k[4] ?? 0.025;
    if (rod && held !== k[1]) { card.hold(rod, { hand: k[1] }); held = k[1]; }
  });
}
const flash = (w, S, ts) => w.onUpdate((t) => S.flash(flashEnv(ts)(t)));

/** Fisherman + rod + line. `end(t)` is the world point the line goes to; `bend(t)` the rod's bend; `slack(t)` the line's sag. */
function angler(w, { keys, end, bend, slack = () => 0, pos = ANGLER, name = 'fisher' }) {
  const card = w.addCard(new Card(CAST.fisher, { pose: 'lift', expr: 'neutral', name })).at(...pos), rod = makeRod();
  let now = 0; w.onUpdate((t) => { now = t; rod.userData.setBend(bend(t)); });
  direct(w, card, keys, rod);
  w.scene.add(makeLine({ rod, end, slack, time: () => now }));
  return { card, rod };
}
function boy(w, { keys, pos = BOY, lantern = true }) {
  const card = w.addCard(new Card(CAST.boy, { pose: 'lift', expr: 'neutral', name: 'boy' })).at(...pos); card.group.scale.setScalar(0.72);
  const lan = makeLantern(); lan.userData.lan = true;
  let held = null;
  w.onUpdate((t) => {
    let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q;
    card.set(k[1], k[2]); card.motion.lean = k[3] ?? 0;
    if (lantern && held !== k[1]) { card.hold(lan, { hand: k[1] === 'lift' ? 'lift' : k[1], rot: [0, 0, k[1] === 'lift' ? 0.45 : 0] }); held = k[1]; }
  });
  return card;
}
/** The monster on a ballistic leap: emerges at t0 from (x0, z0) toward −x, returns to the water. Mouth point for the line. */
function leaper(w, { t0, x0, z0, vx = 1.1, vy = 8.6, y0 = -1.2, open = (t) => 0.7, wag = (t) => Math.sin(t * 9) * 0.35, bellyOut = 0 }) {
  const root = new THREE.Group(), fish = makeMonster(); root.rotation.y = Math.PI; root.add(fish); w.scene.add(root);
  const state = (t) => { const a = t - t0; return { a, x: x0 - vx * Math.max(0, a), y: a < 0 ? -6 : y0 + vy * a - 4.9 * a * a, pitch: a < 0 ? 0 : Math.atan2(vy - 9.8 * a, vx) }; };
  w.onUpdate((t) => {
    const s = state(t); root.visible = s.y > -3.4; root.position.set(s.x, s.y, z0); fish.rotation.z = s.pitch * 0.85; fish.userData.set({ open: open(t), wag: wag(t) });
  });
  const mouth = new THREE.Vector3();
  return { root, fish, state, mouth: () => { root.updateMatrixWorld(true); return fish.localToWorld(mouth.set(2.7, -0.28, 0)).toArray(); } };
}

// ================================================================ shots
const SHOTS = [
  // 1 · The storm. A small man and a boy on a jetty in a drowned jungle; the lantern the only warm thing in it.
  { from: 0, to: 3.6, size: 'wide', build() {
    const { w, S } = stage({ flashes: [1.9], bolts: [{ t: 1.9, geo: { from: [30, 90, -64], to: [22, 1.5, -64] } }] });
    const a = angler(w, { keys: [[0, 'lift', 'neutral']], bend: curve([[0, 0.12]]), end: () => HOOK, slack: () => 0.5 });
    boy(w, { keys: [[0, 'lift', 'neutral']] });
    const bob = makeBobber(); w.onUpdate((t) => { bob.position.set(HOOK[0], 0.03 + 0.02 * Math.sin(t * 2.1), HOOK[2]); }); w.scene.add(bob);
    const A = K([-2.4, 1.3, 4.6], [1.2, 2.1, -2.2], 62);
    frameLeaves(w, A, { seed: 3 });
    animate(w);
    cam(w, S, A, K([-1.6, 1.4, 3.8], [1.5, 2.1, -2.2], 58), { tm: 0.9, dur: 2.4, drift: [0.06, 0, -0.05], el: 0.4, az: 0.9, fit: [0, -2, 14] });
    return w; } },
  // 2 · The tug. The bobber dips; he sees it; the rod starts to bow.
  { from: 3.6, to: 7.2, build() {
    const { w, S } = stage({ flashes: [] });
    const dip = curve([[0, 0], [1.5, 0], [1.7, 1], [3.6, 1]]);
    const a = angler(w, { keys: [[0, 'lift', 'smug'], [1.55, 'lift', 'surprised'], [2.3, 'push', 'angry', 0.05, 0.045]], bend: curve([[0, 0.15], [1.6, 0.2], [2.4, 0.95]]), end: (t) => [HOOK[0] - 0.2 * dip(t), HOOK[1], HOOK[2]], slack: (t) => 0.5 * (1 - dip(t)) });
    const bob = makeBobber(); w.onUpdate((t) => { bob.position.set(HOOK[0] - 0.2 * dip(t), 0.03 - 0.16 * dip(t) + (1 - dip(t)) * 0.02 * Math.sin(t * 2.1), HOOK[2]); }); w.scene.add(bob);
    boy(w, { keys: [[0, 'lift', 'neutral'], [1.7, 'lift', 'surprised']], pos: [-1.3, DECK, JZ + 0.75] });
    const A = frameShot([a.card], { size: 'medium', yaw: -0.5, x: 0.4 });
    frameLeaves(w, A, { seed: 5, dist: 4, up: 1.6 });
    animate(w);
    cam(w, S, A, K([0.3, 1.9, 3.6], [2.2, 1.9, -2.4], 58), { tm: 1.3, dur: 1.2, drift: [0.03, 0, -0.04], az: 0.7 });
    return w; } },
  // 3 · Under the line. Water level: the line goes taut, rings spread, the monster's back breaks the surface and a fin the size of a door cuts it.
  { from: 7.2, to: 10.6, size: 'wide', build() {
    const { w, S } = stage({ flashes: [1.1], bolts: [{ t: 1.1, geo: { from: [-12, 90, -62], to: [-6, 1.5, -62] } }] });
    const FX = 8.0, FZ = -2.7;
    const fish = makeMonster(), root = new THREE.Group(); root.rotation.y = Math.PI; root.add(fish); w.scene.add(root);
    const run = curve([[0, 0], [3.4, 1]]);
    w.onUpdate((t) => { root.position.set(FX - 1.4 * run(t), -0.26, FZ - 0.5 * run(t)); fish.rotation.z = 0.03 * Math.sin(t * 2); fish.userData.set({ open: 0.05, wag: Math.sin(t * 6.5) * 0.45 }); });
    const a = angler(w, { keys: [[0, 'push', 'angry', 0.1, 0.045]], bend: curve([[0, 1.0], [1.5, 1.35]]), end: () => root.localToWorld(new THREE.Vector3(2.45, 0.5, 0)).toArray(), slack: () => 0 });
    const wake = { at: [FX - 1.4, 0.04, FZ - 0.5] };
    w.scene.add(makeSplash({ at: [FX - 2.2, 0, FZ - 0.4], t0: 0.2, power: 0.5, seed: 12 }));
    animate(w);
    cam(w, S, K([3.2, 0.9, 2.2], [6.6, 1.0, -2.9], 62), K([3.9, 0.85, 1.6], [6.5, 1.1, -2.9], 58), { tm: 1.0, dur: 2.2, drift: [0.03, 0, -0.03], az: 0.5, el: 0.4, fit: [6, -2, 14], wobble: 0.3 });
    return w; } },
  // 4 · The strain. A low, heroic angle on the fisherman, rod bowed double, the boy bracing behind him; a flash lights them from behind.
  { from: 10.6, to: 14.2, build() {
    const { w, S } = stage({ flashes: [1.7], bolts: [{ t: 1.7, geo: { from: [-6, 90, -66], to: [-2, 1.5, -66] } }] });
    const a = angler(w, { keys: [[0, 'push', 'angry', 0.12, 0.05], [1.6, 'push', 'angry', 0.17, 0.07]], bend: curve([[0, 1.5], [1.7, 1.75]]), end: () => [7.0, 0.1, JZ - 0.6], slack: () => 0 });
    boy(w, { keys: [[0, 'stand', 'surprised', 0.05], [1.8, 'hold', 'angry', 0.05]], pos: [0.6, DECK, JZ + 0.55], lantern: false });
    w.scene.add(makeSplash({ at: [7.0, 0, JZ - 0.6], t0: 0.6, power: 0.55, seed: 4 }));
    const A = frameShot([a.card], { size: 'medium', yaw: -0.38, angle: 'low', x: 0.5 });
    frameLeaves(w, A, { seed: 8, dist: 3.8, up: 1.2 });
    animate(w);
    cam(w, S, A, frameShot([a.card], { size: 'medium', yaw: -0.22, angle: 'low', x: 0.5, fov: 54 }), { tm: 1.2, dur: 1.5, drift: [0.03, 0, -0.03], az: 0.7, wobble: 0.28 });
    return w; } },
  // 5 · It breaches. The whole river bursts open; a lightning bolt behind; the fish is the length of the jetty.
  { from: 14.2, to: 17.8, size: 'wide', build() {
    const { w, S } = stage({ flashes: [1.15], bolts: [{ t: 1.15, geo: { from: [14, 90, -62], to: [9, 1.5, -62] } }] });
    const lp = leaper(w, { t0: 1.0, x0: 7.2, z0: JZ - 0.9, vx: 0.8, vy: 9.2, open: curve([[0, 0.1], [1.1, 0.1], [1.5, 0.85]]) });
    const a = angler(w, { keys: [[0, 'push', 'angry', 0.14, 0.05], [1.3, 'push', 'surprised', 0.2, 0.05]], bend: curve([[0, 1.6], [1.3, 1.9]]), end: () => lp.mouth(), slack: () => 0 });
    boy(w, { keys: [[0, 'stand', 'surprised'], [1.3, 'raise', 'surprised']], pos: [0.4, DECK, JZ + 0.6], lantern: false });
    w.scene.add(makeSplash({ at: [7.2, 0, JZ - 0.9], t0: 1.12, power: 1.6, seed: 2 }), makeSplash({ at: [6.3, 0, JZ - 0.9], t0: 2.6, power: 1.3, seed: 9 }));
    const A = K([3.3, 1.2, 6.6], [3.7, 2.4, -2.6], 74);
    animate(w);
    cam(w, S, A, K([3.5, 1.3, 5.6], [3.9, 2.7, -2.6], 70), { tm: 0.9, dur: 2.0, drift: [0.05, 0, -0.04], az: 1.4, el: 0.35, fit: [4, -2, 18], wobble: 0.22 });
    return w; } },
  // 6 · Eye to eye. Hanging at the top of the leap, jaws open, the monster fills the frame behind the stunned fisherman.
  { from: 17.8, to: 21.4, build() {
    const { w, S } = stage({ flashes: [0.55], bolts: [{ t: 0.55, geo: { from: [2, 90, -60], to: [-3, 1.5, -60] } }] });
    const root = new THREE.Group(), fish = makeMonster(); root.rotation.y = Math.PI; root.add(fish); w.scene.add(root);
    w.onUpdate((t) => { root.position.set(5.9 - 0.2 * t, 2.7 + 0.1 * t, JZ - 1.2); fish.rotation.z = 0.3 - 0.05 * t; fish.userData.set({ open: 0.8 + 0.08 * Math.sin(t * 3), wag: Math.sin(t * 7) * 0.3 }); });
    const a = angler(w, { keys: [[0, 'push', 'surprised', 0.2, 0.05], [1.5, 'push', 'surprised', 0.24, 0.06]], bend: curve([[0, 1.9]]), end: () => root.localToWorld(new THREE.Vector3(2.7, -0.28, 0)).toArray(), slack: () => 0 });
    boy(w, { keys: [[0, 'raise', 'surprised']], pos: [0.7, DECK, JZ + 0.6], lantern: false });
    w.scene.add(makeSplash({ at: [5.4, 0, JZ - 1.2], t0: -3, power: 1.2, seed: 6 }));
    const A = frameShot([a.card], { size: 'full', yaw: -0.35, x: 0.34, fov: 64, height: 1.5 });
    animate(w);
    cam(w, S, A, frameShot([a.card], { size: 'medium', yaw: -0.25, x: 0.36, fov: 58, height: 1.5 }), { tm: 1.3, dur: 1.6, drift: [0.02, 0, -0.03], az: 1.8, el: 0.3, wobble: 0.2, fit: [3, -2, 16] });
    return w; } },
];

export default film({ shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: s.build })), caption: false });
