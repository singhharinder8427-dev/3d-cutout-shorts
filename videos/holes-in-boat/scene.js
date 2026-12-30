import { film, World } from 'cutout';
import * as THREE from 'three';
import { LEN, V, W, WORDS, sm, E } from './base.js';
import { smack } from './boat.js';
import { school, pose, gull } from './fish.js';
import { camAt, heroAt, rivalAt } from './map.js';
import { CUT } from './mats.js';
import { sea, wellWater, wind } from './sea.js';
import { harbour } from './world.js';
let G = null; function world() { if (G) return G; const w = new World(), s = w.scene, api = sea(w); harbour(w, api);
  const H = smack({ name: 'hero', wet: true, top: '#1f7d80', band: '#f4ead0', bottom: '#b5402e', title: 'GOOD CATCH' }), R = smack({ name: 'rival', top: '#2b2d36', band: '#f0bf3a', bottom: '#7a4a34', title: 'SEA KING', flag: '#f0bf3a', board: '#f0bf3a' }); s.add(H, R); const ww = wellWater(H, api); const cod = school(22); H.add(cod);
  w.run = (T, cam) => { w.camera = cam; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); for (const f of api.steps) f(T, w);
    for (const [b, f] of [[H, heroAt], [R, rivalAt]]) { const p = f(T); b.position.set(p[0], p[1], p[2]); b.rotation.x = p[4]; b.userData.rig(T, p[3], wind(T)); b.userData.cap.visible = CUT.value < 90 && Math.abs(CUT.value - p[2] - 0.03) < 0.4; }
    const lv = T < 24.4 ? -2 : -1.1 + (1.1 - H.position.y) * sm(24.5, 28.5, T); ww.userData.step(T, lv, 0.02); for (let i = 0; i < 22; i++) cod.userData.set(i, pose(V(-0.6 + (i % 5) * 0.3, -0.9 + Math.floor(i / 5) * 0.18, -0.5 + (i % 3) * 0.3), i % 2 ? 0 : Math.PI, 0, 0, 0.8), i, 1, 7, 0); cod.visible = T > 35; cod.userData.done(T);
    api.light([k[0] - Math.sin(k[3]) * 4, k[2] - Math.cos(k[3]) * 4], 7); }; s.traverse((o) => { o.userData.keep = true; if (o.geometry) o.geometry.dispose = () => {}; for (const m of [o.material].flat()) if (m) m.dispose = () => {}; if (o.isInstancedMesh || o.isLight) o.dispose = () => {}; }); s.clear = () => s; return (G = w); }
void THREE; void W; void E; void gull;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: [{ from: 0, to: LEN, build: () => { const g = world(), w = new World(); w.scene = g.scene; w.sun = g.sun; w.grade = g.grade; w.mirror = g.mirror; w.update = (t) => { g.run(t, w.camera); w.under = g.under; w.dof = { focus: 6, strength: 1 }; }; return w; } }] });
