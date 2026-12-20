// "Five Worlds": five shots in five different places and lights, each a settled first frame, one eased move, a slow drift.
// 1 sunny road trip · 2 snowy hut at dusk · 3 sandstone canyon · 4 beach at sunset · 5 neon night street. Sets: props.js.
import { aimSun, Card, film, fitSun, frameShot, keyedCamera, World } from 'cutout';
import * as THREE from 'three';
import { buildBeach, buildCanyon, buildDrive, buildNeon, buildSnow } from './worlds.js';
import { makeLantern } from './props.js';

const CAST = {
  driver: { id: 'driver', body: '#2f6fe0', pattern: ['collar', 'buttons'], hat: 'cap', hatColor: '#ffd23f', turn: 0.45 },
  friend: { id: 'friend', body: '#ff8a1e', pattern: ['stripes'], hair: 'curls', turn: 0.3 },
  hiker: { id: 'hiker', body: '#d63a3a', pattern: ['collar', 'stripes'], hat: 'cap', hatColor: '#2a3f8a', turn: 0.4 },
  explorer: { id: 'explorer', body: '#3f9f4a', pattern: ['collar', 'belt'], hat: 'hardhat', hatColor: '#e0a21f', turn: 0.45 },
  surfer: { id: 'surfer', body: '#14b8ad', pattern: ['stripes'], hair: 'tuft', turn: 0.4 },
  walker: { id: 'walker', body: '#7b3fe4', pattern: ['collar', 'vest'], hat: 'cap', hatColor: '#ff2f92', turn: 0.4 },
};
const K = (pos, look, fov = 55) => ({ pos, look, fov });
function cam(w, A, B, { tm = 1, dur = 1.4, drift = [0.04, 0, -0.05], wobble = 0.14, seed = 0, sun, fit = [0, 0, 16] } = {}) {
  if (w.sun) { fitSun(w.sun, [fit[0], fit[1]], fit[2]); if (sun) aimSun(w.sun, A.pos, A.look, sun); }
  const nudge = (k, s) => ({ ...k, pos: k.pos.map((v, i) => v + drift[i] * s), look: k.look.map((v, i) => v + drift[i] * s) });
  w.cameraFn = keyedCamera(B ? [{ t: 0, ...A }, { t: tm, ...nudge(A, tm), ease: 'linear' }, { t: tm + dur, ...B }] : [{ t: 0, ...A }], { drift, seed, wobble });
}
function animate(world) {
  const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); });
  world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); });
}
const card = (w, id, pos, { pose = 'stand', expr = 'neutral', contact = true, name } = {}) => w.addCard(new Card(CAST[id], { pose, expr, contact, name: name || id })).at(...pos);

const SHOTS = [
  // 1 · The open road. A red convertible on a sunny country road, two friends, the world streaming past.
  { from: 0, to: 4, build() {
    const w = new World(), D = buildDrive(w, { speed: 22 });
    const d = card(w, 'driver', [0.45, 0.3, -0.32], { pose: 'hold', expr: 'happy', contact: false, name: 'driver' }); d.motion.rock = 0.03; d.motion.rockHz = 1.6;
    const f = card(w, 'friend', [-0.95, 0.3, 0.3], { pose: 'cheer', expr: 'happy', contact: false, name: 'friend' }); f.motion.rock = 0.04; f.motion.rockHz = 1.3;
    animate(w);
    cam(w, K([5.2, 1.15, 6.6], [-0.1, 1.15, 0], 54), K([5.6, 1.2, 5.8], [0.0, 1.2, 0], 50), { tm: 1.4, dur: 2.2, drift: [0.05, 0, -0.04], sun: { az: 2.5, el: 0.78 }, fit: [0, 0, 12] });
    return w; } },
  // 2 · Home before dark. Snow, a pink-violet dusk, a lantern and a hut with a lit window.
  { from: 4, to: 8, build() {
    const w = new World(), S = buildSnow(w);
    const h = card(w, 'hiker', [-1.1, S.gy(-1.1, -0.5), -0.5], { pose: 'lift', expr: 'happy', name: 'hiker' });
    const lan = makeLantern({ light: 14 }); h.hold(lan, { hand: 'lift', rot: [0, 0, 0.45] });
    animate(w);
    cam(w, K([-2.6, 1.0, 5.2], [1.2, 2.0, -5], 58), K([-1.9, 1.2, 4.2], [1.4, 2.0, -5], 54), { tm: 1.3, dur: 2.2, drift: [0.04, 0, -0.04], fit: [0, -3, 20] });
    return w; } },
  // 3 · The way through. A hard blue sky, red rock in bands, an arch at the end of the canyon.
  { from: 8, to: 12, build() {
    const w = new World(), S = buildCanyon(w);
    const e = card(w, 'explorer', [0.0, 0, 0], { pose: 'point', expr: 'happy', name: 'explorer' });
    animate(w);
    cam(w, K([-1.2, 1.1, 5.8], [1.0, 3.2, -30], 64), K([-0.4, 1.2, 4.9], [1.3, 3.4, -30], 60), { tm: 1.3, dur: 2.2, drift: [0.04, 0, -0.05], fit: [0, -3, 16] });
    return w; } },
  // 4 · Last light. A surfer on the sand, the sun on the horizon behind, everything rimmed in gold.
  { from: 12, to: 16, build() {
    const w = new World(), S = buildBeach(w);
    const f = card(w, 'surfer', [0.1, 0.1, 0], { pose: 'thumb', expr: 'happy', name: 'surfer' });
    animate(w);
    cam(w, K([-0.9, 0.55, 5.0], [0.9, 1.6, -12], 56), K([-0.3, 0.7, 4.2], [1.0, 1.7, -12], 52), { tm: 1.3, dur: 2.2, drift: [0.04, 0, -0.04], fit: [0, 0, 14] });
    return w; } },
  // 5 · Night shift. Wet black road, pink and cyan neon, a taxi at the kerb, steam rising, a stranger leaning on a lamp.
  { from: 16, to: 20, build() {
    const w = new World(), S = buildNeon(w);
    const n = card(w, 'walker', [-7.5, 0.22, -3.6], { pose: 'lean', expr: 'smug', name: 'walker' });
    animate(w);
    const A = frameShot([n], { size: 'medium', yaw: -0.6, x: 0.3, fov: 62 });
    cam(w, A, frameShot([n], { size: 'medium', yaw: -0.5, x: 0.32, fov: 58 }), { tm: 1.3, dur: 2.2, drift: [0.03, 0, -0.04], fit: [-3, -6, 18] });
    return w; } },
];

export default film({ shots: SHOTS.map((s) => ({ from: s.from, to: s.to, build: s.build })), caption: false });
