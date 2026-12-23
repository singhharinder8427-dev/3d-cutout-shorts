// Horror style test (23 Dec 2026): seven still set-ups in one dark room. Not a Short. `--stills 0.5,1.5,2.5,3.5,4.5,5.5,6.5`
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
const card = (w, look, pos, pose, expr, marks, light, tall = 1) => { const c = w.addCard(new Card(look, { pose, expr, marks, name: look.id + pos[0], contact: !marks.hang })).at(...pos); c.motion.rock = 0; c.motion.bob = 0; c.group.scale.setScalar(tall); horrorLight(c, light); return c; };
const shoot = (w, from, to, fov, focus, dark = 0.95) => { w.cameraFn = (t, c) => { c.position.set(...from); c.lookAt(...to); c.fov = fov; c.updateProjectionMatrix(); }; w.dof = { focus, amount: 0.5 }; vignette(w, dark); return w; };
const finger = (w, x, y, z, len) => {          // a long, thin, knuckled finger curled round an edge, with a black nail
  const skin = '#717b80', ex = { emissive: '#141b24', emissiveIntensity: 0.5 }, V = (a) => new THREE.Vector3(...a);
  const pts = [[x + 0.07, y + 0.015, z - 0.05], [x + 0.008, y + 0.004, z + 0.028], [x - len * 0.55, y - 0.006, z + 0.05], [x - len * 0.92, y - 0.034, z + 0.03]];
  for (let i = 0; i < 3; i++) { const a = V(pts[i]), b = V(pts[i + 1]), r = 0.0125 - i * 0.0032, m = M(new THREE.CapsuleGeometry(r, a.distanceTo(b), 4, 8), skin, 0, 0, 0, ex); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); w.scene.add(m); w.scene.add(M(new THREE.SphereGeometry(r * 1.45, 10, 8), skin, ...pts[i + 1], ex)); }
  const tip = V(pts[3]), d = tip.clone().sub(V(pts[2])).normalize(), nail = M(new THREE.ConeGeometry(0.008, 0.055, 8), '#0b0608', 0, 0, 0); nail.position.copy(tip).addScaledVector(d, 0.028); nail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); w.scene.add(nail);
};

export default film({ words: [], shots: [
  { from: 0, to: 1, size: 'wide', build() {       // peeking round the almirah, fingers over its edge
    const w = room([0.9, 2.35, 0.5]);
    card(w, GHOSTS.sari, [-0.62, 0, -1.68], 'deadHang', 'ghostGrin', { turn: 0, headTilt: 0.34 }, { under: true, level: 0.8, tint: '#c4d8d0', side: 0.2 }, 1.12);
    w.scene.add(M(box(0.62, 2.3, 0.3), '#3f271c', -1.13, 1.15, -1.45));
    for (const [i, y] of [1.3, 1.22, 1.14, 1.065].entries()) finger(w, -0.83, y, -1.3, [0.15, 0.19, 0.18, 0.13][i]);
    return shoot(w, [-0.55, 1.4, 1.0], [-0.68, 1.34, -1.6], 40, 2.7); } },
  { from: 1, to: 2, size: 'wide', build() {       // she hangs from the ceiling behind them
    const w = room([-0.7, 2.5, 0.9]);
    card(w, VIC, [-0.3, 0, 0.9], 'stand', 'sideEye', { turn: 0.5, sweat: 2, fear: 1 }, { level: 0.9, tint: '#efe2da', side: 0.6 });
    const g = card(w, { ...GHOSTS.sari, id: 'ht-hang' }, [0.3, 3.05, -0.1], 'deadHang', 'ghostGrin', { turn: 0, hang: 1 }, { level: 0.72, side: -0.3 }, 1.08); g.motion.lean = Math.PI;
    return shoot(w, [0, 1.35, 3.5], [0.02, 1.38, 0], 44, 3.4); } },
  { from: 2, to: 3, size: 'wide', build() {       // chudail, tall, broken, feet the wrong way
    const w = room([0.9, 2.3, 0.1]);
    card(w, GHOSTS.churail, [0, 0, -0.2], 'broken', 'ghostMaw', { turn: 0.55, veil: 0, legs: 'turned', headTilt: -0.3 }, { under: true, level: 0.85, tint: '#c4d8d0', side: 0.5 }, 1.2);
    return shoot(w, [0, 0.7, 3.4], [0, 1.08, -0.2], 46, 3.6); } },
  { from: 3, to: 4, build() {                     // right in your face
    const w = room([-0.8, 2.2, 0.2]);
    card(w, { ...GHOSTS.sari, id: 'ht-close' }, [0, 0, 0], 'ghostReach', 'ghostGrin', { turn: 0, headTilt: 0.24 }, { under: true, level: 1, tint: '#d4e4da', side: 0.12 });
    return shoot(w, [0, 1.17, 1.22], [0.01, 1.3, 0], 44, 1.22, 0.98); } },
  { from: 4, to: 5, build() {                     // the person: the scream, close
    const w = room([-0.8, 2.2, 0.6]);
    card(w, VIC, [0, 0, 0], 'cheeks', 'shriek', { turn: 0.1, fear: 2 }, { level: 1, tint: '#f1e2dc', side: -0.5 });
    return shoot(w, [0, 1.3, 2.0], [0, 1.28, 0], 40, 2.0); } },
  { from: 5, to: 6, size: 'wide', build() {       // thrown back, hands up, she comes on
    const w = room([-0.6, 2.35, 0.9]);
    const v = card(w, VIC, [-0.04, 0, 0.9], 'shield', 'horror', { turn: 0.5, fear: 2 }, { level: 0.98, tint: '#f1e2dc', side: 0.6 }); v.motion.lean = 0.14;
    card(w, GHOSTS.sari, [0.76, 0, -0.5], 'ghostReach', 'ghostMaw', { turn: -0.3, veil: 0, headTilt: -0.28 }, { under: true, level: 0.75, tint: '#c4d8d0' }, 1.2);
    return shoot(w, [0, 1.25, 3.4], [0.03, 1.1, 0], 44, 2.6); } },
  { from: 6, to: 7, build() {                     // she is right beside them, and they cannot turn their head
    const w = room([-0.9, 2.3, 0.9]);
    card(w, VIC, [-0.11, 0, 0.55], 'stunned', 'glance', { turn: 0.45, fear: 2 }, { level: 0.95, tint: '#f1e2dc', side: -0.5 });
    card(w, GHOSTS.sari, [0.54, 0.12, 0.05], 'deadHang', 'ghostGrin', { turn: -0.4, headTilt: -0.4 }, { under: true, level: 0.8, tint: '#c4d8d0', side: -0.2 }, 1.08);
    return shoot(w, [0.04, 1.36, 3.4], [0.1, 1.2, 0], 40, 2.9); } },
] });
