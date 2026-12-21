// Park scenes (21 Dec 2026): one existing character (the worker from the kit showcase) in five park situations and lights.
import { aimSun, Card, library, film, fitSun, frameShot, keyedCamera, World } from 'cutout';

const WORKER = library.look('worker');
const PAL = { friend: library.look('parkScenes.friend') };
const park = (w, kind, o) => library.buildPark(w, kind, o);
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
