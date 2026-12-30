import { film, World, LIT } from 'cutout';
import * as THREE from 'three';
import { installAir, breathe, AIR } from './air.js';
installAir();
import { WORDS, LEN } from './base.js';
import { land } from './land.js'; import { fireLine, pipe } from './fire.js'; import { camAt } from './map.js';
Object.assign(LIT.card, { cream: '#f7f6f2', rim: '#c4ccec', rimAmt: 0.28, keyWarm: 0.45 }); Object.assign(LIT.grades.exterior, { ev: -0.1, contrast: 1.1, sat: 1.06, mul: [1, 1, 1], bloomThr: 0.9, bloomK: 0.4 });
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.02 }, shots: [{ from: 0, to: LEN, build: () => { const w = new World(), api = land(w); const F = [-1, 1].map((s) => { const f = fireLine(s), p = pipe(s); w.scene.add(f, p); return [f, p]; }); breathe(w.scene); w.update = (T) => { const k = camAt(T), c = w.camera; w.T = T; c.position.set(k[0], k[1], k[2]); c.rotation.set(k[4], k[3], 0, 'YXZ'); c.fov = k[5]; c.updateProjectionMatrix(); c.updateMatrixWorld(true); for (const f of api.steps) f(T, w); for (const [f, p] of F) { f.userData.step(T); p.userData.step(T); } api.light([k[0] - Math.sin(k[3]) * 4, k[2] - Math.cos(k[3]) * 4], 12); w.dof = { focus: k[6], strength: 0.18 * k[6] }; }; w.scene.traverse((o) => (o.userData.keep = true)); return w; } }] });
void THREE; void AIR;
