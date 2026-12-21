// Park scenes (21 Dec 2026): one existing character (the worker from the kit showcase) in five park situations and lights.
import { aimSun, Card, film, fitSun, frameShot, keyedCamera, World } from 'cutout';
import * as THREE from 'three';
import { hedges, land, lantern, sky, tufts } from './ghost_props.js';

const WORKER = { id: 'worker', body: '#3f7fd8', pattern: ['collar', 'tie'], tie: '#ffd23f', hair: 'spiky', hairColor: '#e8762a', glasses: 'square', turn: 0.4 };
const PAL = { friend: { id: 'friend', body: '#2fae8a', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#3a2418', turn: -0.3 } };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
function bench(x, z, ry = 0) {
  const g = new THREE.Group(), wood = std('#9a6a3a'), iron = std('#2a2a30', { metalness: 0.4 });
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(1.5, 0.04, 0.09).translate(0, 0.45, -0.2 + i * 0.12), wood));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(1.5, 0.05, 0.1).translate(0, 0.62 + i * 0.13, -0.3).rotateX(-0.12), wood));
  for (const sx of [-0.65, 0.65]) { g.add(mesh(new THREE.BoxGeometry(0.05, 0.45, 0.5).translate(sx, 0.22, 0), iron)); g.add(mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05).translate(sx, 0.65, -0.3), iron)); }
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
function path(w, z = 0, width = 2.6) {
  const m = mesh(new THREE.PlaneGeometry(200, width).rotateX(-Math.PI / 2).translate(0, 0.012, z), std('#c9b48a', { roughness: 1 })); m.castShadow = false; w.scene.add(m);
  for (const s of [-1, 1]) w.scene.add(mesh(new THREE.BoxGeometry(200, 0.06, 0.1).translate(0, 0.03, z + s * (width / 2 + 0.05)), std('#8a8478')));
}
function lamp(x, z, on = false) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 8).translate(0, 1.6, 0), std('#26262c', { metalness: 0.5 })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10).translate(0, 3.3, 0), new THREE.MeshBasicMaterial({ color: on ? new THREE.Color('#ffd590').multiplyScalar(2.4) : '#f4efe0' })));
  if (on) { const pl = new THREE.PointLight('#ffb868', 9, 14, 2); pl.position.y = 3.2; g.add(pl); } g.position.set(x, 0, z); return g;
}
function park(w, kind, { pathZ = -1.5, lamps = false } = {}) {
  sky(w, kind, { fog: kind === 'night' ? 0.012 : 0.006 });
  const gy = land(w, { size: 260, seed: 4 }); path(w, pathZ);
  hedges(w, [{ x0: -60, x1: 60, z: -14, trees: 0.35 }, { x0: -60, x1: 60, z: 12, trees: 0.3 }, { x0: -50, x1: 50, z: -26, trees: 0.5 }], { gy, seed: 6 });
  tufts(w, [-25, 25, -12, 10], 700, { gy, seed: 8 });
  w.scene.add(bench(-2.2, -4.2, 0.1), bench(3.5, 1.8, Math.PI));
  w.scene.add(lamp(-4.5, -3.4, lamps), lamp(5.5, 0.2, lamps));
  const fl = []; for (let i = 0; i < 90; i++) fl.push(new THREE.Vector3(-14 + ((i * 37) % 28), 0.12, -9 + ((i * 53) % 17)));
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshLambertMaterial({ color: '#fff' }), fl.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
  fl.forEach((p, i) => { m4.setPosition(p); dots.setMatrixAt(i, m4); dots.setColorAt(i, c.set(['#ffe14a', '#fff', '#ff7ab0', '#c86ad8'][i % 4])); }); w.scene.add(dots);
  return gy;
}
const card = (w, look, pos, pose, expr, marks, name) => w.addCard(new Card(look, { pose, expr, marks, name: name || look.id })).at(...pos);
function cam(w, A, B, sun, fit = [0, 0, 12]) {
  if (w.sun) { fitSun(w.sun, [fit[0], fit[1]], fit[2]); if (sun) aimSun(w.sun, A.pos, A.look, sun); }
  w.cameraFn = keyedCamera(B ? [{ t: 0, ...A }, { t: 1, ...A, ease: 'linear' }, { t: 3, ...B }] : [{ t: 0, ...A }], { drift: [0.03, 0, -0.03], wobble: 0.12 });
}
const lights = (w) => { const list = []; w.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); }); w.onUpdate((t, ww) => { for (const o of list) o.userData.update(t, ww); }); };

export default film({ caption: false, shots: [
  { from: 0, to: 4, build() {   // 1 · morning stroll on the path, waving hello
    const w = new World(); park(w, 'day'); const a = card(w, WORKER, [0, 0, -1.5], 'wave', 'happy');
    lights(w); cam(w, frameShot([a], { size: 'full', yaw: 0.2 }), frameShot([a], { size: 'full', yaw: 0.05, fov: 56 }), { az: 2.4, el: 0.8 }); return w; } },
  { from: 4, to: 8, build() {   // 2 · on the bench, worried about the phone call, sweating
    const w = new World(); park(w, 'day'); const a = card(w, WORKER, [-2.2, 0.0, -3.9], 'stand', 'worried', { sweat: 2 });
    lights(w); cam(w, frameShot([a], { size: 'medium', yaw: -0.25 }), frameShot([a], { size: 'medium', yaw: -0.1, fov: 54 }), { az: 2.2, el: 0.7 }); return w; } },
  { from: 8, to: 12, build() {  // 3 · dawn jog: the worker cheers, a friend laughs
    const w = new World(); park(w, 'dawn'); const a = card(w, WORKER, [-0.6, 0, -1.4], 'cheer', 'happy'), b = card(w, PAL.friend, [0.8, 0, -1.7], 'hips', 'laugh');
    lights(w); cam(w, frameShot([a, b], { size: 'full', yaw: 0.1 }), frameShot([a, b], { size: 'full', yaw: 0.0, fov: 56 }), { az: 2.6, el: 0.5 }); return w; } },
  { from: 12, to: 16, build() {  // 4 · afternoon: pointing out something in the trees, surprised friend
    const w = new World(); park(w, 'day'); const a = card(w, WORKER, [-0.7, 0, -1.4], 'point', 'surprised'), b = card(w, PAL.friend, [0.7, 0, -1.6], 'shrug', 'worried');
    lights(w); cam(w, frameShot([a, b], { size: 'medium', yaw: 0.2 }), frameShot([a, b], { size: 'medium', yaw: 0.05, fov: 54 }), { az: 1.6, el: 0.6 }); return w; } },
  { from: 16, to: 20, build() {  // 5 · night under the lamp, a shrug
    const w = new World(); park(w, 'night', { lamps: true }); const a = card(w, WORKER, [5.0, 0, -0.2], 'shrug', 'neutral');
    lights(w); cam(w, frameShot([a], { size: 'full', yaw: -0.3 }), frameShot([a], { size: 'full', yaw: -0.15, fov: 56 }), null, [5, 0, 9]); return w; } },
] });
