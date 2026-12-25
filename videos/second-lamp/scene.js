// LOOK TEST (not the film yet): the new village, the new boy and father.
import { Card, film, World } from 'cutout';
import { horrorLight, vignette } from '/kit/horror.js';
import { diya, feet, ground, house, night, peepal } from './village.js';

const BOY = { id: 'sl-boy', body: '#a8342f', trim: '#e3a92c', pattern: ['kurta'], hair: 'sidepart', hairColor: '#16100e', skin: '#c08255' };
const PAPA = { id: 'sl-papa', body: '#b9c6d6', trim: '#6d4a2c', pattern: ['dhoti', 'kurta', 'gamchha'], accent: '#7a3b22', hair: 'part', hairColor: '#3b3533', beard: 'full', mustache: 'handlebar', skin: '#a56a43' };

function village() { const w = new World({ grade: 'night' }); night(w); ground(w.scene); house(w.scene); peepal(w.scene, [-2.95, 0, 0.35]); diya(w, [-0.86, 1.12, 0.07]); vignette(w, 0.55); return w; }
function who(w, look, pos, pose, expr, shoes, light, turn = 0) { const c = w.addCard(new Card(look, { pose, expr, marks: { noLegs: true, turn }, name: look.id, contact: true })).at(...pos); c.motion.rock = c.motion.bob = 0; feet(c, shoes); horrorLight(c, light); return c; }
const lens = (w, from, to, fov) => { w.cameraFn = (t, c) => { c.position.set(...from); c.lookAt(...to); c.fov = fov; c.updateProjectionMatrix(); }; w.dof = { focus: Math.hypot(...from.map((v, i) => v - to[i])), amount: 0.45 }; return w; };

export default film({ words: [], shots: [
  { from: 0, to: 1, size: 'wide', build() { const w = village(); who(w, BOY, [-0.15, 0, 0.75], 'stand', 'worried', 'chappal', { level: 0.95, tint: '#ffd9ac', side: -0.55 }, -0.35); return lens(w, [-0.1, 2.1, 7.8], [-0.35, 1.75, 0], 50); } },
  { from: 1, to: 2, size: 'wide', build() { const w = village(); who(w, BOY, [-0.32, 0, 0.7], 'stand', 'worried', 'chappal', { level: 1, tint: '#ffd2a0', side: -0.7 }, -0.4); return lens(w, [0.45, 1.35, 3.9], [-0.45, 0.95, 0], 40); } },
  { from: 2, to: 3, size: 'wide', build() { const w = village(); who(w, PAPA, [0.05, 0, 0.5], 'stand', 'happy', 'jutti', { level: 0.9, tint: '#ffcf9a', side: -0.65 }, -0.15); return lens(w, [0.3, 1.25, 3.7], [-0.05, 0.95, 0.2], 40); } },
] });
