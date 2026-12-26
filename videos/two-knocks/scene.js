// "Two Knocks" (Hindi, horror): 14 beats on the voice's lines (storyboard.md), one camera through one chawl room.
// END = 54.74 (time.js; written out here for tools/render-parts.sh)
import * as THREE from 'three';
import { captions, Card, CARD_H, film, GEO, onWords, PX_M, World } from 'cutout';
import { vignette } from '/kit/horror.js';
import { burst, lerp, M, SD, V } from './base.js';
import { BOY } from './cast.js';
import { hand, legs, pose } from './hands.js';
import { It, Mother } from './people.js';
import { build as room } from './room.js';
import { ANSWER, BED, BEDK, cam, DRAW, END, EV, FIST, FOV, heave, pulse, ring, S, sm, swing, W, WE, WORDS, YOU, youZ } from './time.js';
import { shortsTex } from './tex.js';

const HY = (CARD_H - GEO.CY) * PX_M, BB = (CARD_H - GEO.BODY_BOT) * PX_M, SHY = (CARD_H - (GEO.BODY_TOP + 74)) * PX_M, ROOTY = BED.top - BB * S - 0.012;
const pick = (list, T) => list.reduce((a, b) => (b[0] <= T ? b : a), list[0]);
const F1 = { fear: 1 }, F2 = { fear: 2 }, SW = { sweat: 1 };
// ================================================================ your face, on the words
const FACE = [[0, 'tkFun'], [1.45, 'tkGrin'], [3.0, 'tkListen'], [W(14), 'happy'], [W(19), 'tkGrin'], [W(24), 'tkHush'], [7.62, 'tkGrin'], [8.3, 'tkListen'], [W(28), 'happy'], [W(31), 'tkPuzzle'], [W(35), 'tkPuzzle'], [W(38), 'tkSleep'], [12.6, 'surprised'], [17.6, 'tkCold'], [W(63), 'dread', SW], [W(66), 'tkCold', SW], [W(69), 'smug'], [W(70), 'laugh'], [W(75), 'tkBoo'], [W(78), 'laugh'], [W(81), 'tkGrin'], [W(85), 'tkListen'], [W(89), 'tkUp'], [29.0, 'tkPuzzle'], [W(107) - 0.05, 'tkPuff'], [W(111), 'puffedWide'], [W(114), 'tkGrin'], [W(118), 'brave', SW], [36.5, 'tkListen', SW], [W(124), 'tkUp', SW], [W(126), 'worried', SW], [BEDK[0], 'surprised', SW], [W(128) + 0.1, 'tkCold', SW], [W(131), 'tkDown', F1], [EV.feetUp - 0.05, 'horror', F2], [W(151), 'back'], [W(155) + 0.22, 'breathless', F2], [W(157), 'shriek', F2], [51.5, 'tkFun']];

// ================================================================ your hands: where each one is, by name. at, fingers, palm, curl
const Y = BED.top; let RT = V(1, 0, 0), FW = V(0, 0, 1);
const B = (z, r, y, f) => V(0, y, z).addScaledVector(RT, r).addScaledVector(FW, f), D = (r, y, f) => V(0, y, 0).addScaledVector(RT, r).addScaledVector(FW, f);
const HANDS = {
  knock: (T, z) => { const k = swing(T, YOU, 0.24, 0.22), wind = T < 1.45 || T > 50 ? 1 : 0, w = wind * sm(0, 1.0, T) * (1 - sm(1.2, 1.42, T)), a = T * 13; return { at: V(FIST[0] + 0.02 * k - 0.02 * w + 0.05 * w * Math.cos(a), FIST[1] + 0.05 * k + 0.07 * w * Math.sin(a), FIST[2] + 0.17 * k), f: V(-0.15, 0.55, -0.7), p: V(0, -0.8, -0.6), c: 1 }; },
  cup: (T, z) => ({ at: B(z, 0.27, 1.17, -0.01), f: D(-0.25, 1, 0.1), p: D(-0.9, 0, 0.4), c: 0.1 }),
  pat: (T) => ({ at: V(DRAW[0] - 0.13, DRAW[1] - 0.1 + 0.02 * Math.sin(T * 9), 0.05 + 0.02 * Math.max(0, Math.sin(T * 9))), f: V(0.35, 1, -0.05), p: V(0, 0, -1), c: 0 }),
  mouthR: (T, z) => ({ at: B(z, 0.17, 0.94, 0.05), f: D(-0.1, 0.9, 0.2), p: D(-1, 0, 0.1), c: 0.05 }),
  restR: (T, z) => ({ at: B(z, 0.23, Y + 0.10, 0.14), f: D(0.1, -0.35, 1), p: D(0, -1, -0.2), c: 0.35 }), restL: (T, z) => ({ at: B(z, -0.23, Y + 0.10, 0.14), f: D(-0.1, -0.35, 1), p: D(0, -1, -0.2), c: 0.35 }),
  outL: (T, z) => ({ at: B(z, -0.33, 0.95 + 0.05 * Math.sin(T * 13), 0.08), f: D(-0.8, 0.5, 0.2), p: D(0, -0.5, 1), c: 0.1 }),
  low: () => ({ at: V(0.23, Y + 0.2, 0.09), f: V(0.0, -1, -0.12), p: V(0, 0, -1), c: [0, 1, 1, 1] }),
  pilR: (T, z) => ({ at: B(z, 0.2, 0.92, 0.08), f: D(-0.9, 0.5, 0), p: D(0, 0.4, -1), c: 0.1 }), pilL: (T, z) => ({ at: B(z, 0.12, 0.88, 0.1), f: D(0.9, 0.5, 0), p: D(0, 0.4, 1), c: 0.1 }),
  flat: (T) => ({ at: V(FIST[0], FIST[1], 0.03), f: V(0.12, 1, 0), p: V(0, 0, -1), c: 0 }),
  peel: (T) => ({ at: V(FIST[0], FIST[1], 0.03 + 0.03 * sm(W(63), W(65), T)), f: V(0.12, 1, 0.1), p: V(0, 0, -1), c: [sm(W(60), W(61), T), sm(W(61), W(62), T), sm(W(62), W(63), T), sm(W(63), W(65), T)].map((q) => q * 0.8) }),
  wag: (T, z) => ({ at: B(z, 0.33, 1.1, 0.06), f: D(0.35 * Math.sin((T - W(70)) * 15), 1, -0.1), p: D(0, 0, 1), c: [0, 1, 1, 1] }), belly: (T, z) => ({ at: B(z, -0.06, 0.8 + 0.01 * Math.sin(T * 24), 0.1), f: D(0.9, -0.1, 0.1), p: D(0, 0, -1), c: 0.2 }),
  clawR: (T, z) => ({ at: B(z, 0.31, 1.13 + 0.03 * Math.sin(T * 15), 0.12), f: D(-0.15, 0.9, 0.45), p: D(-0.2, -0.3, 1), c: 0.05 }), clawL: (T, z) => ({ at: B(z, -0.31, 1.13 + 0.03 * Math.sin(T * 15 + 1), 0.12), f: D(0.15, 0.9, 0.45), p: D(0.2, -0.3, 1), c: 0.05 }),
  earR: () => ({ at: V(0.44, 1.2, 0.03), f: V(0.1, 1, 0), p: V(0, 0, -1), c: 0 }), earL: () => ({ at: V(0.36, 0.9, 0.03), f: V(0.5, 0.8, 0), p: V(0, 0, -1), c: 0 }),
  gripR: (T, z) => ({ at: V(0.22, Y + 0.03, Math.min(0.94, z + 0.2)), f: V(0.1, -0.4, 1), p: V(0, -1, 0), c: 0.45 }), gripL: (T, z) => ({ at: V(-0.22, Y + 0.03, Math.min(0.94, z + 0.2)), f: V(-0.1, -0.4, 1), p: V(0, -1, 0), c: 0.45 }),
  hugR: (T, z) => ({ at: V(0.1, Y + 0.2, z + 0.25), f: V(-1, 0.1, 0.1), p: V(0, 0, -1), c: 0.3 }), hugL: (T, z) => ({ at: V(-0.1, Y + 0.18, z + 0.25), f: V(1, 0.1, 0.1), p: V(0, 0, -1), c: 0.3 }),
  reach: (T, z) => ({ at: V(-0.56, 1.0 + 0.015 * Math.sin(T * 40), z + 0.42), f: V(-1, 0.05, 0.4), p: V(0, -1, 0), c: 0 }),
  chkR: (T, z) => ({ at: B(z, 0.225, 0.99, 0.06), f: D(-0.12, 1, 0), p: D(-0.7, 0, -0.7), c: 0.05 }), chkL: (T, z) => ({ at: B(z, -0.225, 0.99, 0.06), f: D(0.12, 1, 0), p: D(0.7, 0, -0.7), c: 0.05 }),
};
const RH = [[0, 'knock'], [2.75, 'cup'], [W(16), 'restR'], [W(17) - 0.1, 'pat'], [W(23), 'mouthR'], [7.5, 'knock'], [8.32, 'cup'], [W(32), 'low'], [W(35), 'restR'], [W(38) - 0.05, 'pilR'], [12.65, 'flat'], [W(59) + 0.2, 'peel'], [W(68), 'restR'], [W(70) - 0.1, 'wag'], [W(75) - 0.05, 'clawR'], [W(81) - 0.2, 'restR'], [W(85) - 0.1, 'earR'], [28.8, 'restR'], [W(116) - 0.15, 'knock'], [36.45, 'earR'], [BEDK[0], 'gripR'], [EV.feetUp, 'hugR'], [W(157) - 0.1, 'chkR'], [51.5, 'knock']];
const LH = [[0, 'outL'], [1.9, 'restL'], [W(38) - 0.05, 'pilL'], [12.65, 'restL'], [W(72), 'belly'], [W(75) - 0.05, 'clawL'], [W(81) - 0.2, 'restL'], [BEDK[0], 'gripL'], [EV.feetUp, 'hugL'], [W(151) - 0.05, 'reach'], [W(157) - 0.1, 'chkL'], [51.5, 'outL']];
const curls = (c) => (Array.isArray(c) ? c : [c, c, c, c]);
function handAt(list, T, z) { let i = 0; while (i < list.length - 1 && list[i + 1][0] <= T) i++; const b = HANDS[list[i][1]](T, z), u = i ? sm(0, 0.24, T - list[i][0]) : 1; if (u >= 1) return { ...b, c: curls(b.c) }; const a = HANDS[list[i - 1][1]](T, z), ca = curls(a.c), cb = curls(b.c); const at = a.at.clone().lerp(b.at, u); at.z += 0.05 * Math.sin(Math.PI * u); return { at, f: a.f.clone().normalize().lerp(b.f.clone().normalize(), u).add(V(0.001, 0, 0)), p: a.p.clone().normalize().lerp(b.p.clone().normalize(), u).add(V(0, 0, 0.001)), c: ca.map((q, k) => lerp(q, cb[k], u)) }; }
const LEAN = (T) => -0.2 * sm(W(85) - 0.15, W(86), T) * (1 - sm(28.6, 29.6, T)) - 0.2 * sm(36.55, 36.95, T) * (1 - sm(BEDK[0], BEDK[0] + 0.15, T)) + 0.16 * sm(W(38) - 0.1, W(39), T) * (1 - sm(12.6, 12.85, T)) - 0.07 * heave(T, YOU, 9) + 0.05 * sm(W(30), W(33), T) * (1 - sm(W(35), W(36), T));
const HOP = (T) => { let y = 0; for (const [t0, d, h] of [[0.06, 0.34, 0.05], [0.5, 0.34, 0.06], [0.95, 0.3, 0.05], [BEDK[0], 0.22, 0.05], [BEDK[1], 0.22, 0.045], [EV.feetUp, 0.34, 0.08]]) { const u = (T - t0) / d; if (u > 0 && u < 1) y += h * 4 * u * (1 - u); } return y + 0.012 * Math.abs(Math.sin(T * 12)) * sm(W(70), W(71), T) * (1 - sm(W(80), W(81), T)); };

/** Light one card by film time (from the milk packet Short). */
function cardLight(card, H) { const base = card.light.bind(card), col = new THREE.Color(); card.light = (sun, grade) => { base(sun, grade); if (!card.lit) return; const u = card.mat.uniforms; u.keyDir.value.set(H.side * 0.8, 0.45, 0.62).normalize(); u.castK.value = 1.3; u.keyCol.value.copy(col.set(H.tint)).convertLinearToSRGB().multiplyScalar(H.level); u.shadowCol.value.copy(col.set(H.shade).convertLinearToSRGB()).multiplyScalar(H.level * 0.72); u.rimAmt.value = 0; }; return card; }

const cap0 = captions(WORDS), RED = [W(165) - 0.08, W(174) - 0.08], rnd = (n) => { const s = Math.sin(n * 91.7) * 4373.1; return s - Math.floor(s); };
const caption = (T) => { const t = cap0(T); if (!t || T < RED[0] || T >= RED[1]) return t; const n = Math.floor(T * 15), j = (a, k) => +((rnd(n * 7 + k) - 0.5) * 2 * a).toFixed(1); return { text: t, fill: '#ff3028', glow: '#8a0008', size: 1.12, dx: j(4, 1), dy: j(4, 2), rot: +((rnd(n * 7 + 3) - 0.5) * 0.026).toFixed(4) }; };

function build(shot) {
  const from = shot.from, w = new World({ grade: 'night' }), s = w.scene, api = room(w, from), add = (o) => { s.add(o); return o; };
  const you = w.addCard(new Card(BOY, { pose: 'tkBare', expr: 'tkGrin', marks: { noLegs: true }, name: 'you', contact: false })); you.motion.rock = you.motion.bob = 0; you.group.scale.setScalar(S); you.behind = true; const YL = { level: 1.06, tint: '#ffe9cf', shade: '#a79fcf', side: 0.35 }; cardLight(you, YL);
  you.headCenter = (v = V(0, 0, 0)) => v.set(0, HY, 0).applyAxisAngle(V(0, 0, 1), you.pivot.rotation.z).multiplyScalar(S).applyAxisAngle(V(0, 1, 0), you.group.rotation.y).add(you.group.position); you.headRadius = () => GEO.R * PX_M * S; you.bodyPoint = (v) => v.set(0, 0, 999);
  const shorts = SD('#ffffff', { map: shortsTex(), roughness: 0.95, emissive: '#ffffff', emissiveMap: shortsTex(), emissiveIntensity: 0.1 }), L = add(legs(shorts)), hR = add(hand({ r: 1.5 })), hL = add(hand({ left: true, r: 1.5 }));
  // behind your claws the shadow has longer fingers than you: only the light sees these
  const ghostM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), long = [hR, hL].map((h) => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.3, 8).translate(0, 0.15, 0), ghostM); f.rotation.z = -(1.5 - i) * 0.3; f.castShadow = true; f.raycast = () => {}; g.add(f); } h.userData.h.add(g); return g; });
  const mum = w.addCard(new Mother()), it = w.addCard(new It());
  // lime dust that jumps off the wall at every knock, low down for the answers; water that leaves the glass; chalk dust under the bed
  const bursts = [...YOU.map((t, i) => burst({ at: [FIST[0], FIST[1], 0.03], t0: t, n: 26, v: [0.05, 0.38], up: [-0.1, 0.5], size: [0.0014, 0.0045], color: '#e4dcc4', floor: BED.top + 0.01, seed: 3 + i * 7, life: 0.9, keepOff: 0.2, cone: [Math.PI / 2, 2.6] })), ...ANSWER.map((t, i) => burst({ at: [0.2, BED.top + 0.09, 0.03], t0: t, n: 30, v: [0.05, 0.3], up: [-0.1, 0.35], size: [0.0014, 0.005], color: '#e4dcc4', floor: BED.top + 0.01, seed: 40 + i * 7, life: 1.0, keepOff: 0.2, cone: [Math.PI / 2, 2.6] })), ...BEDK.map((t, i) => burst({ at: [-0.55, 1.58, 0.1], t0: t, n: 22, v: [0.04, 0.3], up: [0.4, 1.0], size: [0.003, 0.007], color: '#cfe4f2', floor: 1.475, seed: 80 + i * 9, life: 1.1, keepOff: 0.2 })), ...BEDK.map((t, i) => burst({ at: [0.1, 0.44, 0.8], t0: t, n: 40, v: [0.1, 0.6], up: [-0.3, 0.2], size: [0.0015, 0.006], color: '#a99f8c', floor: 0.012, seed: 120 + i * 9, life: 1.3, keepOff: 0.2 }))].filter((_, i) => { const t0 = [...YOU, ...ANSWER, ...BEDK, ...BEDK][i]; return t0 > shot.from - 1.4 && t0 < shot.to; }); for (const b of bursts) add(b);
  // under the bed: a sliver of the gallery lamp comes back off the floor
  const low = new THREE.PointLight('#c9d4ff', 0, 2.6, 1.5); low.position.set(0.3, 0.36, 1.22); add(low); const low2 = new THREE.PointLight('#ff9a5a', 0, 1.6, 1.6); low2.position.set(-0.5, 0.12, 1.25); add(low2);
  const dark = vignette(w, 0.35);

  w.cameraFn = (t, c) => { const T = from + t, q = cam(T), hit = pulse(T, YOU, 12) * 0.35 + pulse(T, BEDK, 8) * 1.2 + pulse(T, [W(135) + 0.05, W(146) + 0.08, W(165)], 8) * 0.8, sway = 0.0035; c.position.set(q.p[0] + 0.006 * hit * Math.sin(T * 61) + sway * Math.sin(T * 1.7), q.p[1] + 0.006 * hit * Math.sin(T * 74), q.p[2]); c.up.set(0, 1, 0); c.lookAt(c.position.x + q.d[0], c.position.y + q.d[1], c.position.z + q.d[2]); c.near = 0.05; c.fov = FOV; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  w.dof = { focus: 1.5, amount: 0.45 };
  const focusAt = (T) => { const q = cam(T).p, d = (p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), y = d([0, 1.12, youZ(T)]), m = d([-2.0, 0.3, 1.28]), v = lerp(1.4, 3.0, sm(28.6, 29.3, T)), un = d([0, 0.27, 0.45]); let f = y; f = lerp(f, m, sm(12.5, 13.2, T) * (1 - sm(17.6, 18.2, T))); f = lerp(f, v, sm(27.0, 27.8, T) * (1 - sm(32.3, 33.0, T))); f = lerp(f, un, sm(41.0, 41.8, T) * (1 - sm(45.4, 45.9, T))); f = lerp(f, d([-2.0, 0.3, 1.28]), sm(46.95, 47.3, T) * (1 - sm(47.8, 48.2, T))); f = lerp(f, un, sm(49.2, 49.8, T) * (1 - sm(53.9, 54.5, T))); return Math.max(0.6, f); };

  w.onUpdate((t) => {
    const T = from + t; for (const f of api.steps) f(T); for (const b of bursts) b.userData.step(T, w); w.dof.focus = focusAt(T);
    const q = cam(T), z = youZ(T);
    // your face and body
    const f = pick(FACE, T); you.set('tkBare', f[1], { noLegs: true, ...(f[2] || {}) }); you.motion.lean = LEAN(T) + (T > W(157) && T < 50 ? 0.012 * Math.sin(T * 60) : 0); const jump = HOP(T) + 0.03 * Math.abs(ring(T, BEDK, 46, 11)); you.group.position.set(0, ROOTY + jump, z);
    const flip = Math.min(1, ...[W(151), W(155) + 0.22].map((q2) => Math.abs(T - q2) / 0.13)); you.pivot.scale.x = Math.max(0.1, Math.sin((Math.PI / 2) * flip));
    you.group.visible = !(T > 51.0 && T < 53.45);
    const yaw = Math.atan2(q.p[0], q.p[2] - z), rt = V(Math.cos(yaw), 0, -Math.sin(yaw)); RT = rt; FW = V(Math.sin(yaw), 0, Math.cos(yaw)); const body = V(0, ROOTY + jump, z), sway = Math.sin(-you.motion.lean), sh = (k) => body.clone().addScaledVector(rt, (k * 0.112 + sway * SHY) * S).add(V(0, SHY * S, 0)).add(V(Math.sin(yaw) * -0.012, 0, Math.cos(yaw) * -0.012));
    for (const [h, list, k] of [[hR, RH, 1], [hL, LH, -1]]) { const g = handAt(list, T, z); h.visible = you.group.visible; pose(h, g.at, g.f, g.p, sh(k), rt.clone().multiplyScalar(k * 0.075).add(V(0, -0.04, 0.02))); h.userData.each(g.c, g.c[1] > 0.6 ? 0.7 : 0.15); }
    for (const g of long) g.visible = T > W(75) && T < W(80) + 0.1;
    // your legs: crossed on the bed, over its edge, knees to your chin
    const over = sm(EV.scoot[0] + 0.5, EV.scoot[1], T) * (1 - sm(EV.feetUp, EV.feetUp + 0.2, T)), hug = sm(EV.feetUp + 0.05, EV.feetUp + 0.3, T) * (T < 51.4 ? 1 : 0), hips = [-1, 1].map((k) => V(k * 0.055, BED.top + 0.045 + jump, z + 0.03)), feet = [-1, 1].map((k) => { const cross = V(-k * 0.06, BED.top + 0.03 + jump, z + 0.235 + k * 0.02), dang = V(k * 0.075, 0.335 + 0.008 * Math.sin(T * 2.1 + k), 1.035 + 0.01 * Math.sin(T * 1.7 + k * 2)), kn = V(k * 0.06, BED.top + 0.03 + jump, z + 0.2); return cross.lerp(dang, over).add(V(0, 0.16 * Math.sin(Math.PI * over) ** 2, 0.1 * Math.sin(Math.PI * over))).lerp(kn, hug); });
    const bends = [-1, 1].map((k) => V(k * lerp(1, 0.12, Math.max(over, hug)), lerp(0.35, 1, Math.max(over, hug)), lerp(0.25, 0.6, over))), curl = T > 42.9 && T < 45.4 ? Math.sin(T * 5) * 0.5 : 0, toes = [-1, 1].map((k) => V(-k * lerp(0.7, -0.15, Math.max(over, hug)), -0.35 * over + 0.4 * curl * over, 1)); L.userData.update(hips, feet, bends, toes, 0.41); L.visible = !(T > 51.0 && T < 53.45);
    you.extra = (T > 41.2 && T < 45.75) || (T > W(151) - 0.1 && T < W(155) + 0.3) || (T > 49.0 && T < 54.5) || (T > 26.7 && T < 32.6); mum.extra = !(T > 13.2 && T < 17.5); it.extra = !(T > 50.7 && T < 53.65);
    mum.step(T); it.step(T, q);
    const un = sm(41.0, 41.9, T) * (1 - sm(45.5, 46.2, T)) + sm(49.0, 49.8, T) * (1 - sm(54.0, 54.6, T)); low.intensity = 0.42 * un; low2.intensity = 0.3 * un; dark.material.opacity = 0.35 + 0.35 * un;
    YL.level = 1.06 - 0.14 * sm(37, 39, T) * (T < 50 ? 1 : 0);
  });
  // what the numbers must prove (Standing Order 10)
  const loc = (list) => list.filter((q) => q > shot.from + 0.05 && q < shot.to - 0.05).map((q) => +(q - shot.from).toFixed(3)); w.keyTimes = loc(KEYW.map((i) => W(i))); w.asserts = [];
  const near = (t, hits, d = 0.017) => hits.some((h) => Math.abs(from + t - h) < d), P = V(0, 0, 0);
  w.asserts.push({ name: 'your fist is on the wall at every knock', fn: (t) => { const k = near(t, YOU); if (!k) return true; hR.userData.h.getWorldPosition(P); return P.z > 0.02 && P.z < 0.075; } }, { name: 'no hand of yours goes into the wall', fn: () => { if (!hR.visible) return true; hR.userData.h.getWorldPosition(P); const a = P.z; hL.userData.h.getWorldPosition(P); return a > 0.018 && P.z > 0.018; } }, { name: 'your card stays out of the wall', fn: (t) => { const T = from + t; if (!you.group.visible || (T > 27 && T < 32.4) || T > 46.2) return true; const hc = you.headCenter(V(0, 0, 0)), yw = you.group.rotation.y; return hc.z - 0.25 * Math.abs(Math.sin(yw)) > 0; } }, { name: 'its head stays under the bed', fn: () => !it.head.visible || it.head.position.y + it.HR < BED.under + 0.04 });
  return w;
}
const KEYW = [5, 14, 19, 24, 33, 38, 42, 45, 56, 59, 63, 70, 76, 86, 93, 99, 104, 107, 118, 122, 126, 133, 135, 142, 146, 151, 158, 163, 165, 173];
const STARTS = [0, 17, 26, 41, 59, 66, 81, 97, 106, 120, 128, 137, 146, 160];
const SHOTS = onWords(WORDS, STARTS.map((word) => ({ word, size: 'wide', build })), { tail: END - WE(WORDS.length - 1) });
export default film({ words: WORDS, caption, tech: { pcss: true, ao: true, sunSize: 0.02 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => build(s) })) });
