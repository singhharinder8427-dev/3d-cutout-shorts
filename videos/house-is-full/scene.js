// "The House Is Full" (Hindi, horror, 69.6 s): 16 beats on the voice's lines (storyboard.md), one lens, one world, one timeline.
import * as THREE from 'three';
import { Card, CARD_H, film, GEO, GRIPS, lipKeys, onWords, PX_M, World } from 'cutout';
import '/kit/horror.js';
import { vignette } from '/kit/horror.js';
import { ball, box, cyl, mesh, std, V } from './base.js';
import { lens } from './camera.js';
import { caption } from './captions.js';
import { BACK, LOOK } from './cast.js';
import { clamp, END, FLOOR, groundY, lerp, lift, OUT, seen, SIZE, sm, star, state, W, WHERE, A } from './motion.js';
import { car, dustPuffs, jam, keys, pinwheel, prints, shade, spill, torch, trunkBox, umbrella } from './props.js';
import { room } from './room.js';
import { grounds, house, light, town } from './world.js';
import WORDS from './words.js';

const HIP = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M, F1 = { fear: 1 }, F2 = { fear: 2 };
// ================================================================ who does what and feels what: [film time, pose, face, marks]
const ACT = {
  you: [[0, 'run', 'hfGlee'], [2.9, 'run', 'hfGrin'], [3.7, 'stand', 'hfGrin'], [W(15), 'stand', 'hfHm'], [W(23), 'stunned', 'surprised'], [8.4, 'stand', 'hfHm'], [W(30) - 0.1, 'palmUp', 'askA'], [10.0, 'palmUp', 'hfHm'], [W(38), 'stand', 'worried'], [W(45), 'stunned', 'worried', { sweat: 1 }], [W(48), 'stand', 'hfGrin'], [W(59), 'hips', 'hfGlee'], [W(65), 'stand', 'hfGrin'], [21.05, 'run', 'hfGlee'],
    [24.55, 'hips', 'hfGrin'], [W(82) - 0.05, 'call', 'lCall'], [W(86) - 0.02, 'stand', 'surprised'], [W(92), 'stand', 'sideEye', F1], [28.0, 'walk', 'worried', F1], [W(98) - 0.1, 'pointer', 'brave'], [W(101), 'walk', 'hfHm'], [W(104), 'stand', 'worried'], [W(107), 'stand', 'dread', F1], [W(117), 'stand', 'worried'], [W(122), 'stand', 'sideEye', F1],
    [37.6, 'stand', 'hfGrin'], [W(134), 'stand', 'worried'], [W(137), 'pointS', 'frozen', F1], [W(141), 'pointS', 'worried', F1], [W(149), 'stand', 'dread', F1], [OUT, 'run', 'worried'], [46.9, 'stand', 'worried'], [W(160), 'stand', 'worried'], [W(163), 'stand', 'hfGrin'], [W(170), 'stunned', 'frozen', F1], [W(176), 'shield', 'terror', F2], [W(181), 'cheeks', 'dread', F2], [W(184), 'mouthed', 'horror', F2], [W(187), 'mouthed', 'glance', F2],
    [56.4, 'run', 'shriek', F2], [58.5, 'stunned', 'breathless', F2], [W(200), 'stand', 'dread', F2], [62, 'walk', 'dread', F2], [W(215), 'cheeks', 'breathless', F2], [W(219), 'stand', 'dread', F2]],
  papa: [[0, 'heave', 'hfGrin'], [3.1, 'hips', 'hfGrin'], [W(23), 'stand', 'surprised'], [8.4, 'hips', 'hfHm'], [W(47), 'hips', 'hfGlee'], [W(50), 'pointHip', 'jM'], [17.35, 'sip', 'jM'], [19.3, 'spread', 'hfGlee'], [20.5, 'pointer', 'hfGrin'], [21.3, 'run', 'hfGlee'], [24.9, 'cheer', 'hfGlee'], [W(86) + 0.05, 'stunned', 'surprised'], [W(93), 'stand', 'worried'], [31.7, 'walk', 'hfHm'], [34.0, 'count', 'hfGrin'], [W(121), 'spread', 'hfGlee'],
    [37.6, 'honk', 'angry'], [W(137), 'honk', 'hfHm'], [W(141), 'hips', 'laugh'], [W(144), 'palmUp', 'jM'], [OUT, 'run', 'hfGrin'], [47.0, 'push', 'hfHm'], [W(163), 'push', 'hfGrin'], [W(170), 'push', 'frozenGrin'], [W(177), 'stunned', 'frozenGrin'], [W(179), 'stunned', 'horror', F1], [W(184), 'stunned', 'dread', F1], [56.4, 'run', 'terrorScream', F2], [58.5, 'clutch', 'horror', F2], [W(200), 'stunned', 'dread', F2], [62, 'walk', 'breathless', F2], [W(216), 'stand', 'breathless', F2]],
  mummy: [[0, 'carry', 'hfGrin'], [3.6, 'hold', 'hfGrin'], [W(23), 'stunned', 'surprised'], [8.4, 'hold', 'hfHm'], [W(45), 'hold', 'worried'], [W(48), 'nose', 'hfGlee'], [19.6, 'hold', 'hfGrin'], [21.6, 'run', 'hfGrin'], [25.4, 'hold', 'hfGlee'], [W(86) + 0.12, 'hold', 'worried'], [32.1, 'walk', 'worried'], [34.2, 'hold', 'worried'], [W(122), 'stand', 'bliss'], [37.6, 'wave', 'sleepy'], [W(137), 'wave', 'hfHm'], [W(142), 'nose', 'hfGlee'], [OUT, 'run', 'sleepy'], [47, 'pointer', 'hfHm'], [W(163), 'pointer', 'bliss'], [W(170), 'pointer', 'frozen', F1], [W(177), 'pointer', 'terror', F2], [W(184) + 0.15, 'shield', 'horror', F2], [56.4, 'run', 'terrorScream', F2], [58.4, 'cheeks', 'sobbing', F2], [W(216), 'hug', 'sobbing', F2]],
  sis: [[0, 'run', 'hfGlee'], [3.4, 'cheer', 'hfGlee'], [W(15), 'seven', 'hfOh'], [W(23) - 0.1, 'ears', 'ouch'], [8.4, 'stand', 'hfHm'], [W(39), 'stand', 'worried'], [W(48), 'cheer', 'hfGlee'], [19.6, 'walk', 'hfGrin'], [20.6, 'hold', 'hfGrin'], [21.6, 'pushL', 'hfGlee'], [W(75), 'stunned', 'surprised'], [22.75, 'run', 'hfGlee'], [26.0, 'ears', 'hfOh'], [W(92), 'clutch', 'worried'], [32.6, 'walk', 'worried'], [34.2, 'stand', 'worried'], [W(122), 'cheer', 'hfGlee'], [37.6, 'hold', 'puffed'], [W(141), 'hold', 'hfGlee'], [OUT, 'run', 'sleepy'], [46.9, 'stand', 'sleepy'], [W(170), 'stand', 'surprised'], [W(177), 'clutch', 'terror', F2], [W(184) + 0.3, 'pointS', 'horror', F2], [56.4, 'run', 'terrorScream', F2], [58.6, 'clutch', 'sobbing', F2]],
  lord: [[0, 'pushL', 'lM'], [1.2, 'stand', 'lM'], [W(15) - 0.05, 'seven', 'lM'], [W(20), 'stand', 'lM'], [W(23) - 0.15, 'call', 'lCallM'], [8.5, 'stand', 'neutral'], [W(32), 'whisper', 'wM'], [W(46) + 0.2, 'stand', 'neutral'], [W(56), 'stand', 'wM'], [20.2, 'giveL', 'neutral'], [21.15, 'stand', 'neutral'], [21.7, 'giveL', 'worried'], [W(75) - 0.08, 'shield', 'terror', { sweat: 1 }], [65.9, 'stand', 'neutral'], [W(233), 'pointer', 'lM'], [69.2, 'pushL', 'lM']],
  twin: [[0, 'call', 'back'], [55.62, 'stand', 'hfTwin', { headTilt: 0.12 }], [55.85, 'stand', 'hfTwin2', { headTilt: 0.22 }], [56.1, 'stand', 'hfTwin2', { headTilt: 0.27 }]],
  n1: [[0, 'walk', 'hfGrin'], [67.5, 'hips', 'hfGrin'], [68.6, 'run', 'hfGlee']], n2: [[0, 'carry', 'hfGrin'], [67.6, 'hold', 'hfGrin'], [68.6, 'run', 'hfGrin']], n3: [[0, 'walk', 'hfGrin'], [67.5, 'stand', 'hfGlee'], [68.6, 'run', 'hfGlee']], n4: [[0, 'run', 'hfGlee'], [67.4, 'cheer', 'hfGlee'], [68.6, 'run', 'hfGlee']],
};
const SAY = { lord: [...lipKeys(WORDS, 0, 12, { open: 'lA', shut: 'lM' }), ...lipKeys(WORDS, 13, 22, { open: 'lA', shut: 'lM' }), ...lipKeys(WORDS, 23, 26, { open: 'lCall', shut: 'lCallM' }), ...lipKeys(WORDS, 38, 46, { open: 'wA', shut: 'wM' })], papa: [...lipKeys(WORDS, 50, 63, { open: 'jA', shut: 'jM' }), ...lipKeys(WORDS, 117, 124, { open: 'jA', shut: 'jM' }), ...lipKeys(WORDS, 144, 151, { open: 'jA', shut: 'jM' })] };
const SAYING = { lord: [[0, 12], [13, 22], [23, 26], [38, 46]], papa: [[50, 63], [117, 124], [144, 151]] };
const pick = (list, T) => list.reduce((a, b) => (b[0] <= T ? b : a), list[0]);
// which way they look when it is not simply at the lens: [from, to, [x, z]]
const LOOKS = { you: [[29.2, 33.45, [0, 6]], [46.8, 47.75, [0, 0]], [64.25, 67, [1.9, 0]]], papa: [[46.9, 47.95, [0, 0]], [64.4, 67, [1.9, 0]]], mummy: [[46.9, 47.85, [0, 0]], [64.55, 67, [1.9, 0]]], sis: [[46.8, 48.05, [0, 0]], [64.35, 67, [1.9, 0]]], lord: [], twin: [], n1: [], n2: [], n3: [], n4: [] };
const BARE = { you: 46.72, papa: 46.78, mummy: 46.78, sis: 46.74 }, SHOE = { you: ['#2a62b8', '#f0ead8'], papa: ['#6b4224', '#3a2414'], mummy: ['#8a2440', '#e0b040'], sis: ['#c8301f', '#c8301f'], lord: ['#1d1a1c', '#1d1a1c'], twin: ['#2a62b8', '#f0ead8'], n1: ['#2a2422', '#2a2422'], n2: ['#8a5a1e', '#e0b040'], n3: ['#3a3a44', '#3a3a44'], n4: ['#c8a030', '#c8a030'] };

const shoe = (who) => { const g = new THREE.Group(), k = SIZE[who], [a, b] = SHOE[who]; g.add(mesh(new THREE.CapsuleGeometry(0.034, 0.095, 4, 12).rotateX(Math.PI / 2).scale(1.25, 0.36, 1), std(a, { roughness: 0.6 }), 0, 0.013, 0.03)); if (who === 'lord' || who === 'sis' || who[0] === 'n') g.add(mesh(ball(0.036, 12, 8).scale(1, 0.85, 1.6), std(a, { roughness: 0.5 }), 0, 0.034, 0.03)); else for (const q of [-1, 1]) { const s = mesh(cyl(0.0075, 0.0075, 0.075, 8), std(b), q * 0.022, 0.04, 0.05); s.rotation.set(-0.5, 0, q * 0.9); g.add(s); } g.scale.setScalar(k * 1.12); return g; };
/** Jointed legs standing in the world (Standing Order 16): hip to ankle through a knee that bends the way they go. */
function legs(s, who) {
  const ink = std('#14100f'), k = SIZE[who], r = 0.0085 * k, seg = new THREE.CylinderGeometry(r, r, 1, 8), UP = V(0, 1, 0), L = [0, 1].map(() => { const o = { a: mesh(seg, ink), b: mesh(seg, ink), kn: mesh(ball(r, 8, 6), ink), f: mesh(ball(0.03 * k, 12, 8).scale(1.0, 0.62, 1.9), ink), sh: shoe(who) }; for (const m of Object.values(o)) { m.traverse((q) => { q.name = 'leg'; }); s.add(m); } return o; });
  const span = (m, p, q) => { const d = q.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); m.scale.set(1, l, 1); };
  return (vis, hips, feet, fwd, bare) => L.forEach((o, i) => {
    for (const m of Object.values(o)) m.visible = vis; if (!vis) return; o.sh.visible = !bare; const h = hips[i], an = feet[i].clone().add(V(0, 0.028 * k, 0)), d = an.clone().sub(h), l = d.length(), half = Math.max(l / 2, (HIP * k * 1.03) / 2), bend = Math.sqrt(Math.max(0, half * half - (l * l) / 4)), kn = h.clone().addScaledVector(d, 0.5).addScaledVector(fwd, bend);
    span(o.a, h, kn); span(o.b, kn, an); o.kn.position.copy(kn); const yaw = Math.atan2(fwd.x, fwd.z) + (i ? 0.12 : -0.12); o.f.position.copy(feet[i]).add(V(fwd.x * 0.022 * k, 0.02 * k, fwd.z * 0.022 * k)); o.f.rotation.set(0, yaw, 0); o.sh.position.copy(feet[i]); o.sh.rotation.set(0, yaw, 0);
  });
}
/** One card, lit by the film's time of day. */
function lit(card, who, from, api) {
  const base = card.light.bind(card), col = new THREE.Color();
  card.light = (sun, grade) => {
    base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms, H = api.lightFor(who); if (H.key) u.keyDir.value.set(...H.key).normalize();
    u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(u.keyCol.value).multiplyScalar(H.shade ?? 0.72); u.castK.value = H.cast ?? 1.15; u.rimAmt.value = H.rim ?? 0.12;
  };
}

// ================================================================ the film's one world, seen from a beat's start
function world() {
  const from = 0, w = new World(), s = w.scene; light(w, from); const G = grounds(w, from); town(w, from); const Hs = house(w, from), Rm = room(w, from, A.you4), CAR = car(s, 3.05, 15.5), JAM = jam(s), PR = prints(s);
  const who = Object.keys(WHERE), P = {}, env = () => w.env;
  const api = { lightFor(id) {
    const T = api.T, e = env() || { card: 1, tint: '#ffffff' }, q = P[id].st; let level = e.card, tint = e.tint, key = null, shade_ = 0.74, cast = 1.28, rim = 0.15;
    const inside = q.z < -0.05 && T < 36.5; if (inside) { const k = Rm.lit(T); level = 0.62 + 0.36 * k; tint = k > 0.3 ? '#ffe8cc' : '#c8d2ee'; key = [-0.35, 0.55, 0.7]; }
    else if (T > 24 && T < 36.8 && q.z < 3) { level = 0.95; tint = '#ffe3c2'; key = [0.35, 0.5, 0.7]; }
    else if (T >= 37.6 && T < 44) { level = 0.95; tint = '#ffe2c4'; key = [0.2, 0.55, 0.75]; }
    else if (T >= 44 && T < 66) { const k = sm(47.4, 48.6, T); level = lerp(0.86, 0.84, k); tint = T < 47.6 ? '#fff0d4' : T > 49.96 && T < 56.8 ? '#ffd9b0' : '#d6def6'; key = T > 49.96 && T < 56.8 ? [-0.55, -0.42, 0.62] : T >= 56.8 ? [0.45, 0.6, 0.6] : [0.3, 0.45, 0.8]; shade_ = 0.62; cast = 1.6; }
    if (id === 'twin') { level = T > 55.5 ? 0.66 : 0.8; tint = '#ffcf98'; key = T > 55.5 ? [0.1, -0.85, 0.45] : [-0.4, 0.6, 0.5]; shade_ = 0.4; }
    if (id === 'lord' && T > 8.8 && T < 15) shade_ = 0.68;
    return { level, tint, key, shade: shade_, cast, rim };
  } };
  for (const id of who) {
    const c = w.addCard(new Card(LOOK[id], { pose: 'stand', expr: 'neutral', marks: { noLegs: true }, name: id, contact: false })), k = SIZE[id]; c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(k); if (id[0] === 'n' || id === 'twin') c.extra = id[0] === 'n';
    c.headCenter = (v = new THREE.Vector3()) => v.copy(c.group.position).add(V(0, ((CARD_H - GEO.CY) * PX_M + c.pivot.position.y) * k, 0)); c.headRadius = () => GEO.R * PX_M * k; c.bodyPoint = (v) => v.copy(c.group.position).add(V(0, 0.75 * k, 0));
    P[id] = { c, k, legs: legs(s, id), st: state(id, from), ln: 0 }; lit(c, id, from, api);
  }
  // things in hands
  const ink = std('#14100f'), fist = () => mesh(ball(0.036, 14, 10), ink, 0, 0, 0.04, false), hold = (id, thing) => { const g = new THREE.Group(); g.add(thing); const f = fist(); g.add(f); g.userData.fist = f; P[id].c.pivot.add(g); g.visible = false; return g; };
  const K = keys(); s.add(K); const Ku = umbrella(); s.add(Ku); const TB = trunkBox(); s.add(TB); const wheel = hold('sis', pinwheel()), phone = hold('mummy', torch()); const cone = new THREE.Group(); { const pc = mesh(new THREE.ConeGeometry(0.06, 0.18, 14, 1, true).rotateX(Math.PI), std('#e8dcc0', { side: THREE.DoubleSide })); cone.add(pc); for (let i = 0; i < 6; i++) cone.add(mesh(ball(0.018, 8, 6).scale(1, 1.6, 1), std('#c89a5a'), 0.028 * Math.cos(i * 1.1), 0.095, 0.028 * Math.sin(i * 1.1))); } const nuts = hold('papa', cone); const tl = new THREE.PointLight('#dfe8ff', 0, 5, 1.5); s.add(tl);
  const bag = hold('mummy', (() => { const g = new THREE.Group(); g.add(mesh(box(0.26, 0.2, 0.1), std('#8a5a30'), 0, -0.13, 0)); g.add(mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 16, Math.PI), std('#5a3a1e'), 0, -0.03, 0)); return g; })());
  // the left-behind chappals, umbrella stand, key in the lock
  const left = {}; for (const id of ['you', 'papa', 'mummy', 'sis']) { const q = state(id, BARE[id]); left[id] = [0, 1].map((i) => { const m = shoe(id), f = q.feet ? q.feet[i] : { x: q.x + i * 0.1, z: q.z }; m.position.set(f.x + (i ? 0.02 : -0.02), groundY(f.x, f.z), f.z); m.rotation.y = Math.PI + (i ? 0.25 : -0.35); s.add(m); return m; }); }
  const stand = new THREE.Group(); stand.add(mesh(cyl(0.1, 0.085, 0.42, 20, 1), std('#a4532f'), 0, 0.21, 0)); for (const [x, r] of [[-0.03, 0.12], [0.04, -0.1]]) { const u = umbrella(); u.position.set(x, 0.52, 0); u.rotation.z = r; stand.add(u); } s.add(stand);
  const keyIn = new THREE.Group(); { const st = std('#c9ced2', { metalness: 0.28, roughness: 0.35 }), one = mesh(cyl(0.012, 0.012, 0.13, 10).rotateX(Math.PI / 2), st, 0, 0, 0.02), bow = mesh(new THREE.TorusGeometry(0.032, 0.011, 8, 18), st, 0, -0.012, 0.09), rest = K.clone(); rest.position.set(0, -0.1, 0.075); rest.scale.setScalar(0.8); keyIn.add(one, bow, rest); keyIn.userData.rest = rest; } s.add(keyIn);
  // long shadows, light through the gap
  const inSpill = spill(s, -1), outSpill = spill(s, 1), wallSh = ['papa', 'mummy', 'you', 'sis', 'you'].map((id, i) => shade(s, BACK[id], 'stand', 'back', { opacity: 0, scale: SIZE[id] })), figs = [['papa', -2.2], ['mummy', -1.72], ['you', -1.3], ['sis', -0.98]].map(([id, x]) => { const q = shade(s, LOOK[id], 'stand', 'back', { color: '#4a424e', opacity: 0.97, scale: SIZE[id] * 1.02 }); q.g.position.set(x, 0, 12.7); return q; });
  const curt = [['mummy', 1.42, 'hips'], ['papa', 1.86, 'spread'], ['you', 2.26, 'stand'], ['sis', 2.5, 'stand']].map(([id, x, p]) => { const q = shade(s, BACK[id], p, 'back', { color: '#120604', opacity: 0, scale: SIZE[id] * 0.76, glowing: true }); q.g.position.set(x, FLOOR + 0.22, -0.11); q.x = x; q.id = id; return q; });
  const beam = new THREE.SpotLight('#fff0cc', 0, 34, 0.5, 0.55, 0.7); beam.position.set(0.0, 0.85, 14.2); beam.target.position.set(0, 2.1, 0); s.add(beam, beam.target);
  const gapL = new THREE.PointLight('#ffae5c', 0, 3.2, 1.6); gapL.position.set(0, FLOOR + 0.12, 0.35); s.add(gapL); const winL = new THREE.PointLight('#ffa850', 0, 7, 1.5); winL.position.set(1.9, 2.4, 0.7); s.add(winL); const moonL = new THREE.PointLight('#b9c8ff', 0, 11, 1.2); moonL.position.set(-1.6, 3.6, 6.4); s.add(moonL);
  dustPuffs(w, from, [{ t: 0.05, x: 1.0, y: 0, z: 8.6, s: 1.2 }, { t: 0.45, x: 1.2, y: 0, z: 7.2, s: 1.1 }, { t: 3.2, x: 1.15, y: 0, z: 8.75, s: 1.5 }, ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: 56.85 + i * 0.22, x: (i % 2 ? 0.45 : -0.5), y: groundY(0, 2.0 + i * 0.5), z: 2.0 + i * 0.5, s: 1.3 })), { t: 58.35, x: -1.36, y: 0, z: 4.35, s: 1.5 }]);

  w.cameraFn = (t, c) => { const T = from + t, L = lens(T), jolt = [W(176), W(188)].reduce((a, t0) => a + (T > t0 ? Math.exp(-(T - t0) * 8) : 0), 0); c.position.set(L.p[0] + 0.01 * jolt * Math.sin(T * 60), L.p[1] + 0.003 * Math.sin(T * 1.3), L.p[2]); c.lookAt(c.position.x + L.d[0], c.position.y + L.d[1], c.position.z + L.d[2]); c.fov = L.fov; c.near = 0.06; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  w.dof = { focus: 3, amount: 0.4 }; const vg = vignette(w, 0.32);

  w.onUpdate((t) => {
    const T = from + t, L = lens(T), cam = V(...L.p); api.T = T; w.dof.focus = L.dist; vg.material.opacity = T > 44 && T < 66 ? 0.5 : 0.26;
    // ---- people
    for (const id of who) {
      const p = P[id], c = p.c, st = (p.st = state(id, T)), k = p.k, on = seen(id, T), a = pick(ACT[id], T), up = lift(id, T); c.group.visible = on; const seat = T >= 37.6 && T < OUT && BARE[id] !== undefined;
      let pose = a[1], ex = a[2]; if (SAY[id] && SAYING[id].some(([i, j]) => T >= W(i) - 0.02 && T < WORDS[j].end + 0.05)) ex = pick([[0, ex], ...SAY[id]], T)[1];
      if (/sobbing/.test(ex) && Math.floor(T * 8) % 2) ex = 'cry2'; if (pose === 'run' && Math.floor(st.phase) % 2) pose = 'runL'; if (pose === 'cheer' && Math.floor(T * 5) % 2) pose = 'spread';
      const toC = V(cam.x - st.x, 0, cam.z - st.z).normalize(), lk = (LOOKS[id] || []).find(([x, y]) => T >= x && T < y); let dir = st.dir && st.far ? V(st.dir[0], 0, st.dir[1]) : lk ? V(lk[2][0] - st.x, 0, lk[2][1] - st.z).normalize() : null; const back = ex === 'back' || (dir && dir.dot(toC) < -0.25);
      c.cfg = back ? BACK[id] : LOOK[id]; c.extra = back || !star(id, T); c.behind = seat || id === 'lord' || (T > 57.4 && T < 66) || (!!st.feet && st.z > 1.2 && st.z < 4.2) || (id === 'you' && T > 24 && T < 28.4) || id === 'twin'; const mk = { noLegs: true, ...(a[3] || {}) }; if (back) delete mk.fear; const key = JSON.stringify(mk) + c.cfg.id; if (key !== p.mkey) { p.mkey = key; p.mk = mk; c.pose = null; } c.set(pose, back ? 'back' : ex, p.mk);
      const hop = id === 'sis' && T > W(122) && T < 36.6 ? 0.07 * Math.abs(Math.sin((T - W(122)) * 9)) : id === 'papa' && T > W(141) && T < 43 ? 0.012 * Math.abs(Math.sin(T * 14)) : 0, shake = T > W(176) && T < 66 && mk.fear === 2 ? 0.006 * Math.sin(T * 57 + k * 9) : 0;
      c.group.position.set(st.x + shake, st.y + st.bob + up + hop + (seat ? 0 : 0), st.z);
      c.motion.lean = id === 'lord' ? 0.1 * sm(W(33), W(34) + 0.2, T) * (1 - sm(14.7, 15.1, T)) - 0.07 * sm(W(75) - 0.08, W(75) + 0.1, T) : st.run ? 0.05 * Math.sin(st.phase * Math.PI) : id === 'papa' && T > W(47) && T < 19.4 ? 0.035 * Math.sin(T * 9) * sm(W(47), W(48), T) : 0;
      // legs
      c.group.updateMatrixWorld(true); const yaw = Math.atan2(toC.x, toC.z), rt = V(Math.cos(yaw), 0, -Math.sin(yaw)), hips = [-1, 1].map((q) => V(st.x, st.y + st.bob + up + hop + HIP * k, st.z).addScaledVector(rt, q * 0.072 * k).addScaledVector(toC, -0.012)); let feet = [-1, 1].map((q) => V(st.x, st.y + up + hop + 0.004, st.z).addScaledVector(rt, q * 0.088 * k)), fwd = toC.clone();
      if (st.feet) { fwd = V(st.dir[0], 0, st.dir[1]); feet = st.feet.map((f) => V(f.x, f.y + 0.004 + up, f.z)); const x = (a2, b2) => hips[0].distanceTo(a2) + hips[1].distanceTo(b2); if (x(feet[0], feet[1]) > x(feet[1], feet[0]) + 0.02) feet.reverse(); } else if (back) fwd.negate();
      if (id === 'papa' && T > 35.1 && T < 36.7) { const u = sm(35.1, 35.4, T); feet[1].lerp(V(-0.95 * 0 + st.x + 0.02, groundY(st.x, 1.6) + 0.004 + 0.06 * Math.sin(u * Math.PI), 1.55), u); }
      if (seat) { const f = id === 'papa' ? V(1, 0, 0) : V(0, 0, 1), sd = V(f.z, 0, -f.x); fwd = f.clone().add(V(0, 0.55, 0)).normalize(); for (let q = 0; q < 2; q++) { const o = (q ? 1 : -1) * 0.08 * k; hips[q] = V(st.x, st.y + up + HIP * k, st.z).addScaledVector(sd, o).addScaledVector(f, 0.04); feet[q] = V(st.x, 0.505, st.z).addScaledVector(sd, o).addScaledVector(f, id === 'papa' ? 0.36 : 0.3); } }
      p.legs(on, hips, feet, fwd, BARE[id] !== undefined && T >= BARE[id] && T < 66.6);
    }
    for (const id of who) { P[id].c.update(t); P[id].c.face(w.camera); P[id].c.group.updateMatrixWorld(true); }
    // ---- hands' things: world place of a hand
    const hand = (id, side = 'R', z = 0.06) => { const c = P[id].c, g = (GRIPS[c.pose] || GRIPS.stand)[side]; return c.pivot.localToWorld(V(g[0], g[1], z)); }, put = (g, id, side, show, dy = 0) => { g.visible = show && P[id].c.group.visible; const q = (GRIPS[P[id].c.pose] || GRIPS.stand)[side]; g.position.set(q[0], q[1] + dy, 0.05); };
    const kt = W(70) - 0.02; K.visible = T < 23.6 || T > 65.9; if (T < kt || T > 65) { const h = hand('lord', T > 20 && T < 30 ? 'L' : 'R'); K.position.copy(h).add(V(0, -0.02, 0.0)); const fl = T < 1.5 ? 0.9 * Math.sin(T * 13) * Math.exp(-T * 1.4) : T > 69.1 ? 0.9 * Math.sin((T - 69.6) * 13) * sm(69.1, 69.6, T) : 0.1 * Math.sin(T * 5); K.rotation.set(0, Math.atan2(cam.x - h.x, cam.z - h.z), fl); } else { const a0 = hand('lord', 'L'), b0 = hand('papa', 'R'), u = clamp((T - kt) / 0.34); K.position.lerpVectors(a0, b0, u).add(V(0, 0.16 * Math.sin(u * Math.PI), 0)); K.rotation.set(0, Math.atan2(cam.x - K.position.x, cam.z - K.position.z), u < 1 ? 5 * u : 0.15 * Math.sin(T * 14)); }
    { const u = sm(17.0, 17.35, T) * (1 - sm(19.3, 19.7, T)); const a0 = hand('lord', 'L', 0.09), b0 = hand('papa', 'R', 0.09); a0.y = Math.max(a0.y, P.lord.st.y + 0.52); Ku.visible = P.lord.c.group.visible; const off = lerp(-0.47, 0.42, u); if (T > 20 && T < 24) a0.copy(V(P.lord.st.x - 0.42, 0.52, 9.5)); Ku.position.lerpVectors(a0, b0, u); Ku.rotation.set(0, Math.atan2(cam.x - Ku.position.x, cam.z - Ku.position.z), Math.PI * 0.94 * 0 * u + 0.05 + 0.08 * u * Math.sin(T * 9)); Ku.translateY(u > 0.5 ? -0.42 : off + 0.02); }
    { const u = sm(3.05, 3.5, T), c = P.papa.c, h = c.pivot.localToWorld(V(0, 1.93, 0.02)); TB.visible = T < 26 || T > 66.6 ? T < 26 : false; const gr = V(1.18, 0.165, 8.82); TB.position.lerpVectors(h, gr, u).add(V(0, 0.18 * Math.sin(u * Math.PI), 0)); TB.rotation.set(0, lerp(Math.atan2(cam.x - h.x, cam.z - h.z), 2.8, u), 0); }
    put(wheel, 'sis', 'R', T >= 37.6 && T < OUT, 0.13); wheel.children[0].userData.wheel.rotation.z = -T * 13; put(phone, 'mummy', 'R', T > 46.9 && T < 56.5, 0.02); put(nuts, 'papa', 'R', T > W(142) && T < OUT, 0.02); put(bag, 'mummy', 'L', T < 21.6 && T > 0, -0.02);
    if (phone.visible) { tl.position.copy(hand('mummy', 'R', 0.25)); tl.intensity = 2.6 * sm(47.2, 47.8, T); } else tl.intensity = 0;
    for (const id in left) for (const m of left[id]) m.visible = T >= BARE[id] && T < 66.3;
    // the umbrella stand goes over and rolls down
    { const t0 = 57.0, u = clamp((T - t0) / 1.35), z = lerp(1.5, 4.35, u), gy = u > 0 ? Math.max(groundY(-1.32, z), 0) : FLOOR; stand.visible = T > 23.6 && T < 66.3; stand.position.set(-1.36, (u > 0 ? lerp(FLOOR, gy, 1) : FLOOR) + 0.1 * sm(0, 0.12, u) + (u > 0 && u < 1 ? 0.05 * Math.abs(Math.sin(u * 21)) : 0), z); stand.rotation.set(sm(0, 0.14, u) * 1.57, 0, 0); stand.rotateY(u * 9 * (u > 0.12 ? 1 : 0)); }
    // ---- gate, door, lock
    const op = (u) => 1.62 * sm(0, 1.05, u), ga = T > 69.1 ? Math.max(0.62, op(T - 69.6 + 0.46)) : T < 58 ? op(T + 0.46) : 0.62; G.gate[0].rotation.y = ga; G.gate[1].rotation.y = -ga * 0.97;
    const da = T < 20 ? 1.45 * sm(1, 2, T) * 0 : T < 24.2 ? 1.5 * sm(21.2, 21.9, T) : 1.5 * (1 - sm(24.2, 24.7, T)) + (T > 29.3 ? 1.5 * sm(29.36, 29.8, T) : 0), dd = T < 37.5 ? da : 0; Hs.leaves[0].rotation.y = dd; Hs.leaves[1].rotation.y = -dd;
    const locked = T > 40; Hs.lock.visible = locked || T < 20.5; const rat = T > W(160) - 0.1 && T < W(163) ? 0.16 * Math.sin(T * 34) * (1 - sm(W(162), W(163), T)) : 0, sw = T > W(176) ? 0.12 * Math.sin((T - W(176)) * 9) * Math.exp(-(T - W(176)) * 0.6) : 0; Hs.lock.rotation.z = rat; Hs.lock.position.y = FLOOR + 1.0;
    keyIn.visible = T > W(166) - 0.2 && T < 66; const ki = sm(W(166) - 0.2, W(167), T); keyIn.position.set(0.05 * (1 - ki), FLOOR + 0.95, 0.13 + 0.2 * (1 - ki)); keyIn.rotation.set(0, 0, 0.75 * sm(W(168), W(169), T)); keyIn.userData.rest.rotation.z = -keyIn.rotation.z + sw * 2.4 + 0.12 * Math.sin(T * 9) * (T < W(170) ? 1 : 0); 
    // ---- the four at the door
    { const go = [W(89), W(91), W(93), W(95)].map((q, i) => 1 - sm(q + 0.05 * i, q + 0.28, T)), in6 = T > 24.7 && T < 29.9; inSpill(in6 ? 0.85 * sm(24.7, 25.2, T) * (1 - sm(29.5, 29.9, T)) : 0, go, [236, 206, 226]); const k = T >= 49.96 && T < 66 ? Rm.lit(T) : 0, step = sm(50.0, 50.25, T); outSpill(k, [step, step, step, step]); gapL.intensity = 2.4 * k; }
    // ---- headlights and the shadows they throw up the house
    { const k = sm(43.9, 44.3, T) * (1 - sm(47.3, 48.3, T)); beam.intensity = 9 * k; const five = sm(45.35, 45.5, T) * (1 - sm(46.05, 46.2, T)); ['papa', 'mummy', 'you', 'sis'].forEach((id, i) => { const q = P[id].st, f = 14.2 / (14.2 - q.z), sh = wallSh[i]; sh.g.position.set(q.x * f, q.y * 0.9 + 0.1, 0.07); sh.g.scale.setScalar(SIZE[id] * f * 1.25); sh.m.opacity = 0.62 * k; sh.g.visible = k > 0.01; }); const sh = wallSh[4]; sh.g.position.set(-1.9, 0.6, 0.071); sh.g.scale.setScalar(1.5); sh.m.opacity = 0.66 * k * five; sh.g.visible = five > 0.01; }
    // ---- the window: laughing shapes on the curtain
    { const k = sm(63.9, 64.3, T) * (T < 66.2 ? 1 : 0); curt.forEach((q, i) => { q.m.opacity = 0.92 * k; q.g.visible = k > 0.01; q.g.position.y = FLOOR + 0.36 + 0.03 * Math.abs(Math.sin(T * 9 + i)); q.g.rotation.z = q.id === 'papa' ? 0.07 * Math.sin(T * 9) : 0; }); moonL.intensity = 13 * sm(56.6, 57.6, T) * (1 - sm(65.4, 66, T)); winL.intensity = T > 56.9 && T < 66.2 ? 5 : T > 36.8 && T < 43.24 ? 5 : 0; }
    // ---- under the tree, the road, the dust
    figs.forEach((q) => { q.g.visible = T < 4.2 || T > 65.9; q.g.rotation.y = Math.atan2(cam.x - q.g.position.x, cam.z - q.g.position.z); });
    const road = T > 36.5 && T < 46.5; CAR.g.visible = JAM.visible = road; CAR.time(T >= W(137) - 0.02); CAR.hang.rotation.z = 0.06 * Math.sin(T * 3); CAR.g.position.y = 0.006 * Math.sin(T * 38); JAM.userData.balloons.rotation.z = 0.05 * Math.sin(T * 1.7); PR(T);
    G.wash.forEach((m, i) => { m.visible = T > 23.9 && T < 66.4; m.rotation.x = 0.12 * Math.sin(T * 1.9 + i); });
  });
  s.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; });
  return w;
}
// Every beat is a window on the same built world (its own start time), so nothing can differ between beats and it is built once.
let BASE; class Beat extends World {
  constructor(from) { super(); BASE ||= world(); BASE.scene.clear = () => BASE.scene; Object.assign(this, { from, base: BASE, scene: BASE.scene, camera: BASE.camera, cards: [...BASE.cards], sun: BASE.sun, dof: BASE.dof, grade: BASE.grade }); }
  update(t) { this.base.update(this.from + t); this.env = this.base.env; }
}
const build = (q) => new Beat(q.from);
const STARTS = [0, 13, 27, 47, 64, 79, 98, 114, 125, 141, 152, 165, 180, 192, 210, 224];
const SHOTS = onWords(WORDS, STARTS.map((word) => ({ word, size: 'wide', build: () => null })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, caption, shots: SHOTS.map((q) => ({ from: q.from, to: q.to, size: 'wide', build: () => build(q) })) });
