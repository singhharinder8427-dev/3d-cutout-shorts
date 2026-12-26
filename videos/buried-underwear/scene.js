import { film, World } from 'cutout';
import { LEN, WORDS } from './base.js';
import { camAt } from './map.js';
import { land } from './land.js';
const w = new World(), api = land(w);
function beat(from) { const q = new World(); q.scene = w.scene; q.sun = w.sun; q.grade = w.grade; q.mirror = w.mirror; q.update = (t) => { const T = from + t, k = camAt(T), cam = q.camera; w.camera = cam; cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); for (const f of api.steps) f(T, q); api.light([k[0], k[2] - 5], 9); q.dof = { focus: k[6], strength: 0.2 * k[6] }; }; q.scene.clear = () => q.scene; return q; }
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: [{ from: 0, to: +LEN.toFixed(3), build: () => beat(0) }] });
