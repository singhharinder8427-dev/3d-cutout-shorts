// Kit showcase (20 Dec 2026): the costume and face pack, depth of field, and the three textured sets (office, mine, ship deck).
import { aimSun, buildDesert, buildMine, buildOffice, buildShipDeck, Card, film, fitSun, frameShot, keyedCamera, World } from 'cutout';

const C = {
  worker: { id: 'worker', body: '#3f7fd8', pattern: ['collar', 'tie'], tie: '#ffd23f', hair: 'spiky', hairColor: '#e8762a', glasses: 'square', turn: 0.4 },
  boss: { id: 'boss', body: '#2a2f4a', pattern: ['pinstripe', 'tie'], tie: '#c8302a', hair: 'bald', mustache: 'walrus', hairColor: '#5a4a3a', skin: '#f6dcc8', turn: -0.35 },
  colleague: { id: 'colleague', body: '#2fae8a', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#3a2418', turn: 0.3 },
  owner: { id: 'owner', body: '#f4f0e6', pattern: ['vest', 'watch chain'], hat: 'tophat', mustache: 'handlebar', hairColor: '#1a1a1f', skin: '#f6dcc8', turn: 0.4 },
  miner: { id: 'miner', body: '#6a5a8a', pattern: ['suspenders'], accent: '#c8302a', hat: 'hardhat', hatColor: '#ffd23f', beard: 'full', hairColor: '#6a4a2a', turn: -0.3 },
  pirate: { id: 'pirate', body: '#a8282a', pattern: ['sash', 'epaulettes'], accent: '#ffd23f', hat: 'pirate', beard: 'full', mustache: 'walrus', hairColor: '#1a1a1f', turn: 0.4 },
  sailor: { id: 'sailor', body: '#f4f4f0', pattern: ['stripes', 'scarf'], patternColor: 'rgba(30,60,140,0.8)', accent: '#c8302a', hat: 'beanie', hatColor: '#1f3f8a', turn: -0.3 },
  admiral: { id: 'admiral', body: '#1f2a5a', pattern: ['buttons', 'medals', 'epaulettes'], hat: 'captain', beard: 'goatee', hairColor: '#8a8a94', turn: 0.3 },
  samurai: { id: 'samurai', body: '#5a2a2a', pattern: ['armor'], hat: 'samurai', mustache: 'chevron', turn: 0.4 },
  cowboy: { id: 'cowboy', body: '#c87a3a', pattern: ['collar', 'badge'], hat: 'cowboy', mustache: 'pencil', turn: 0.3 },
  chef: { id: 'chef', body: '#f6f4ee', pattern: ['apron'], hat: 'chef', mustache: 'handlebar', turn: -0.3 },
  police: { id: 'police', body: '#22306a', pattern: ['buttons', 'badge', 'belt'], hat: 'police', glasses: 'shades', turn: 0.4 },
  king: { id: 'king', body: '#7b3fe4', pattern: ['sash'], accent: '#e8b840', hat: 'crown', beard: 'full', hairColor: '#e8e2d0', turn: 0.3 },
  soldier: { id: 'soldier', body: '#5a6a3a', pattern: ['belt', 'medals'], hat: 'helmet', turn: -0.3 },
};
const card = (w, id, pos, pose, expr, marks) => w.addCard(new Card(C[id], { pose, expr, marks, name: id })).at(...pos);
function cam(w, A, B, { tm = 1.2, dur = 1.6, drift = [0.03, 0, -0.03], sun } = {}) {
  if (sun && w.sun) aimSun(w.sun, A.pos, A.look, sun);
  w.cameraFn = keyedCamera(B ? [{ t: 0, ...A }, { t: tm, ...A, ease: 'linear' }, { t: tm + dur, ...B }] : [{ t: 0, ...A }], { drift, wobble: 0.12 });
}
function animate(world) { const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); }); world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); }); }

export default film({ caption: false, shots: [
  { from: 0, to: 4, build() {     // office: the furious boss (glowing eyes, red flush), the sweating worker, the laughing colleague
    const w = new World(); buildOffice(w);
    const b = card(w, 'boss', [-0.55, 0, -1.2], 'point', 'furious'), k = card(w, 'worker', [0.45, 0, -0.6], 'stand', 'worried', { sweat: 2 }), c = card(w, 'colleague', [1.5, 0, -2.6], 'hips', 'laugh');
    animate(w); cam(w, frameShot([b, k], { size: 'medium', yaw: 0.15 }), frameShot([b, k], { size: 'medium', yaw: 0.05, fov: 56 }));
    return w; } },
  { from: 4, to: 8, build() {     // mine: the owner in a top hat with a handlebar mustache, the bearded miner, the gold cart
    const w = new World(); buildMine(w);
    const o = card(w, 'owner', [-0.5, 0, -0.4], 'point', 'laugh'), m = card(w, 'miner', [0.5, 0, 0.1], 'shrug', 'worried', { sweat: 1 });
    animate(w); cam(w, frameShot([o, m], { size: 'medium', yaw: -0.2 }), frameShot([o, m], { size: 'medium', yaw: -0.1, fov: 56 }));
    return w; } },
  { from: 8, to: 12, build() {    // ship deck: pirate captain, sailor, admiral
    const w = new World(); buildShipDeck(w);
    const p = card(w, 'pirate', [-0.7, 0, 0.2], 'point', 'shout'), s = card(w, 'sailor', [0.1, 0, -0.3], 'stand', 'surprised'), a = card(w, 'admiral', [0.85, 0, 0.3], 'hips', 'smug');
    animate(w); cam(w, frameShot([p, s, a], { size: 'full', yaw: 0.1 }), frameShot([p, s, a], { size: 'full', yaw: 0.0, fov: 58 }), { sun: { az: 2.4, el: 0.7 } });
    return w; } },
  { from: 12, to: 16, build() {   // costume parade 1
    const w = new World(); const d = buildDesert(w, { clear: [[0, 0, 3]] }); fitSun(d.sun, [0, 0], 10);
    const a = card(w, 'samurai', [-0.75, 0, 0], 'hips', 'angry'), b = card(w, 'cowboy', [0, 0, -0.1], 'thumb', 'smug'), c = card(w, 'chef', [0.75, 0, 0], 'wave', 'happy');
    animate(w); const A = frameShot([a, b, c], { size: 'full' }); cam(w, A, null, { sun: { az: 2.4, el: 0.75 } });
    return w; } },
  { from: 16, to: 20, build() {   // costume parade 2
    const w = new World(); const d = buildDesert(w, { clear: [[0, 0, 3]] }); fitSun(d.sun, [0, 0], 10);
    const a = card(w, 'police', [-0.75, 0, 0], 'point', 'smug'), b = card(w, 'king', [0, 0, -0.1], 'raise', 'happy'), c = card(w, 'soldier', [0.75, 0, 0], 'stand', 'sad');
    animate(w); const A = frameShot([a, b, c], { size: 'full' }); cam(w, A, null, { sun: { az: 2.4, el: 0.75 } });
    return w; } },
] });
