// Horror style test (23 Dec 2026): four still set-ups in one dark room. Not a Short. `--stills 0.5,1.5,2.5,3.5`
import { Card, film, World } from 'cutout';
import * as THREE from 'three';
import { flicker, GHOSTS, horrorLight, vignette } from '/kit/horror.js';

const VIC = { id: 'ht-vic', body: '#3f7fd8', pattern: ['collar'], hair: 'spiky', hairColor: '#2a1c14', skin: '#e9b98f' };
const M = (geo, color, x, y, z, extra = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function room(bulbAt) {
  const w = new World({ grade: 'night' }), s = w.scene; s.background = new THREE.Color('#05060c'); s.fog = new THREE.Fog('#05060c', 5, 11);
  s.add(M(box(9, 0.1, 9), '#3a2c2a', 0, -0.05, 0));
  for (let i = -8; i <= 8; i++) s.add(M(box(0.012, 0.004, 9), '#1c1412', i * 0.45, 0.002, 0));                          // floor joints
  s.add(M(box(9, 4, 0.1), '#33405a', 0, 2, -2.2));                                                                     // back wall
  s.add(M(box(0.95, 2.25, 0.04), '#020203', 0.45, 1.12, -2.13)); for (const x of [-0.04, 0.94]) s.add(M(box(0.09, 2.34, 0.1), '#4a3222', x, 1.17, -2.1)); s.add(M(box(1.07, 0.09, 0.1), '#4a3222', 0.45, 2.32, -2.1));   // open door
  s.add(M(box(0.95, 2.0, 0.5), '#4b2f22', -1.25, 1.0, -1.85)); for (const x of [-1.49, -1.01]) s.add(M(box(0.44, 1.86, 0.02), '#5a3a28', x, 1.02, -1.59)); for (const x of [-1.31, -1.19]) s.add(M(box(0.03, 0.2, 0.03), '#c9a050', x, 1.05, -1.56, { metalness: 0.6, roughness: 0.35 }));   // almirah
  s.add(M(box(0.7, 0.8, 0.03), '#6f8fd8', 1.55, 1.75, -2.13, { emissive: '#27407e', emissiveIntensity: 0.9 })); for (const x of [1.35, 1.55, 1.75]) s.add(M(box(0.03, 0.82, 0.04), '#141820', x, 1.75, -2.09));   // barred window
  const sun = new THREE.DirectionalLight('#7f93d8', 0.55); sun.position.set(2.5, 4, 3); sun.userData.dir = sun.position.clone().normalize(); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 }); sun.shadow.mapSize.set(2048, 2048); s.add(sun); w.sun = sun;
  s.add(new THREE.HemisphereLight('#33407a', '#120c10', 0.5));
  const lamp = new THREE.PointLight('#ffb060', 6, 6, 2); lamp.position.set(...bulbAt); s.add(lamp); s.add(M(new THREE.SphereGeometry(0.06, 16, 12), '#fff1c8', ...bulbAt, { emissive: '#ffc870', emissiveIntensity: 2.5 })); s.add(M(box(0.008, 1.2, 0.008), '#111111', bulbAt[0], bulbAt[1] + 0.65, bulbAt[2]));
  w.onUpdate((t) => { lamp.intensity = 6 * flicker(t); });
  return w;
}
const card = (w, look, pos, pose, expr, marks, light) => { const c = w.addCard(new Card(look, { pose, expr, marks, name: look.id + pos[0] })).at(...pos); c.motion.rock = 0; c.motion.bob = 0; horrorLight(c, light); return c; };
const shoot = (w, from, to, fov, focus) => { w.cameraFn = (t, c) => { c.position.set(...from); c.lookAt(...to); c.fov = fov; c.updateProjectionMatrix(); }; w.dof = { focus, amount: 0.55 }; vignette(w, 0.92); return w; };

export default film({ words: [], shots: [
  { from: 0, to: 1, size: 'wide', build() {       // she is in the doorway behind them
    const w = room([-0.55, 2.35, 0.3]);
    card(w, VIC, [-0.2, 0, 1.15], 'hush', 'sideEye', { turn: 0.45, sweat: 2, fear: 1 }, { level: 0.95, tint: '#efe2da', side: 0.6 });
    card(w, GHOSTS.sari, [0.62, 0, -1.7], 'deadHang', 'ghost', { turn: 0, veil: 1 }, { level: 0.62 });
    return shoot(w, [0, 1.45, 3.7], [0.02, 1.1, 0], 44, 2.6); } },
  { from: 1, to: 2, build() {                     // face close, lit from below
    const w = room([-0.8, 2.2, 0.2]);
    card(w, { ...GHOSTS.sari, id: 'ht-close' }, [0, 0, 0], 'deadHang', 'ghostGrin', { turn: 0, headTilt: 0.2 }, { under: true, level: 0.95, tint: '#cfe0ff', side: 0.1 });
    return shoot(w, [0, 1.16, 1.75], [0, 1.27, 0], 42, 1.75); } },
  { from: 2, to: 3, size: 'wide', build() {       // chudail, whole figure, feet the wrong way
    const w = room([0.9, 2.3, 0.1]);
    card(w, GHOSTS.churail, [0, 0, -0.2], 'broken', 'ghostMaw', { turn: 0.55, veil: 0, legs: 'turned' }, { level: 0.85, side: 0.6 });
    return shoot(w, [0, 1.0, 3.4], [0, 0.92, -0.2], 42, 3.6); } },
  { from: 3, to: 4, build() {                     // the person, and what is over their shoulder
    const w = room([-0.9, 2.3, 0.9]);
    card(w, VIC, [-0.12, 0, 0.55], 'stand', 'terror', { turn: -0.25, fear: 1, sweat: 2 }, { level: 0.95, tint: '#efe2da', side: -0.6 });
    card(w, GHOSTS.sari, [0.47, 0.2, -0.25], 'ghostReach', 'ghostGrin', { turn: -0.3, veil: 1, headTilt: -0.25 }, { under: true, level: 0.7 });
    return shoot(w, [0, 1.42, 3.0], [0.06, 1.2, 0], 40, 2.45); } },
] });
