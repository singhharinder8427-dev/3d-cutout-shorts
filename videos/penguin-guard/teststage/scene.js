import { film, World } from 'cutout';
import { LEN } from './time.js';
import { camAt } from './map.js';
import { shore } from './world.js';
import { critter } from './critter.js';
import { hero, dog2, dog3, fox1, fox2 } from './beasts.js';
import { V } from './base.js';
import { Card } from 'cutout';
import * as TH from './things.js';
import { GIRL, landY } from './map.js';
function build() { const w = new World(), api = shore(w); const L = [[critter('dog'), hero], [critter('dog', { collar: '#2f6fd8' }), dog2], [critter('dog', { collar: '#8a5ad8' }), dog3], [critter('fox'), fox1], [critter('fox'), fox2]]; for (const [g] of L) w.scene.add(g);
  const things = [TH.cage(), TH.cottage(), TH.drawing(), TH.tracks()]; things.forEach((o) => w.scene.add(o)); w.scene.add(TH.ute()); const gc = new Card({ id: 'pg-girl', body: '#9fe0cc', pattern: ['buttons', 'collar'], hair: 'curls', hairColor: '#4a3024', skin: '#f6d9c4' }, { pose: 'point', expr: 'happy' }); w.addCard(gc); gc.group.scale.setScalar(0.62); gc.at(GIRL[0], landY(...GIRL), GIRL[1]); gc.motion.rock = gc.motion.bob = 0;
  w.update = (T) => { const k = camAt(T), cam = w.camera; w.T = T; cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); for (const f of api.steps) f(T, w); api.light([k[0] - Math.sin(k[3]) * 3.5, k[2] - Math.cos(k[3]) * 3.5], 7);
    things.forEach((o) => o.userData.step(T)); gc.update(0); gc.face(cam); gc.light(w.sun, w.grade); for (const [g, f] of L) { const q = f(T); g.visible = !!q; if (!q) continue; g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw; g.updateMatrixWorld(true); g.userData.pose({ feet: q.feet.map((o) => Object.assign(V(o.x, o.y, o.z), { pitch: o.pitch })), y: q.bob, pitch: q.slope + q.rock, T }); } w.dof = false; }; return w; }
export default film({ words: [{ i: 0, w: ' ', start: 0, end: 0.1 }], tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: [{ from: 0, to: LEN, build }] });
