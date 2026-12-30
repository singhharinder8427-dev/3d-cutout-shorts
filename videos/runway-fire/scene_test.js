import { film, World, LIT } from 'cutout';
import * as THREE from 'three';
import { installAir, breathe, AIR } from './air.js';
installAir();
import { WORDS, LEN } from './base.js';
import { land } from './land.js'; import { bomber } from './bomber.js';
export default film({ words: [], tech: { pcss: true, ao: true, sunSize: 0.02 }, shots: [{ from: 0, to: LEN, build: () => { const w = new World(), api = land(w), b = bomber(); w.scene.add(b); b.position.set(0, 1.95, -8); breathe(w.scene); const C = [[[6, 3.2, 9], [0, 2, -8]], [[-11, 5, 0], [0, 2, -8]], [[0, 2.6, 4], [0, 2.4, -8]], [[4.5, 3.4, -4.6], [0, 2.7, -4.6]], [[9, 6, -20], [0, 2, -9]]]; w.update = (T) => { const i = Math.min(4, Math.floor(T)), k = C[i], c = w.camera; c.fov = 55; c.position.set(...k[0]); c.lookAt(...k[1]); c.updateProjectionMatrix(); c.updateMatrixWorld(true); for (const f of api.steps) f(16.5, w); b.userData.set({ gear: 1, revs: (j) => [T * 40 + j, T > 2 ? 0.95 : 0.3], land: i === 2 ? 1 : 0, nav: 1, cam: c }); api.light([0, -8], 14); w.dof = false; }; w.scene.traverse((o) => (o.userData.keep = true)); return w; } }] });
void THREE; void AIR; void WORDS;
