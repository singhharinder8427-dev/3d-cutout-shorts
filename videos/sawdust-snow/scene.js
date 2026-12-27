// temporary test stage for the world only
import { film, World } from 'cutout';
import { LEN } from './base.js';
import { camAt } from './map.js';
import { land } from './world.js';
import WORDS from './words.js';
function build() { const w = new World(), api = land(w); w.api = api; w.update = (t) => { w.T = t; const k = camAt(t), c = w.camera; c.position.set(k[0], k[1], k[2]); c.rotation.set(k[4], k[3], 0, 'YXZ'); c.fov = k[5]; c.updateProjectionMatrix(); c.updateMatrixWorld(true); for (const f of api.steps) f(t, w); api.light([k[0] - Math.sin(k[3]) * 6, k[2] - Math.cos(k[3]) * 6], 10); w.dof = false; }; return w; }
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: [{ from: 0, to: LEN, size: 'wide', build }] });
