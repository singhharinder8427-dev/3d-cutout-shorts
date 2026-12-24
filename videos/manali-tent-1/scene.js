// "The Fifth Name in the Echo" (Hindi horror series, Part 1): 14 beats, one world, one camera (storyboard.md, route.js).
// END = 56.0 (read by tools/render-parts.sh; the value itself lives in time.js)
import { CARD_H, Card, film, GEO, GRIPS, onWords, PX_M, World } from 'cutout';
import * as THREE from 'three';
import { tremble, vignette } from '/kit/horror.js';
import { hash, lerp, sm, steam, track, V } from './base.js';
import { caption } from './captions.js';
import { CAST, cardLight } from './cast.js';
import { stepping } from './gait.js';
import { air, crows, feet, girl, gy, land, shaken, snowfall } from './mountain.js';
import { HR, makeBag, Solid } from './people3d.js';
import { CAM, R, shot } from './route.js';
import { tent } from './tent.js';
import { hand, legs, pose } from './things.js';
import { BOARD, clamp01, END, EV, faceAt, headAt, INSIDE, PLACE, W, WE, whereAt } from './time.js';
import WORDS from './words.js';
const TAU = Math.PI * 2, HEAD = 1.36, NAMES = ['rohit', 'aman', 'vicky', 'you'];
const T_ = (t, o = {}) => ({ turn: t, ...o }), F = (n, t = 0) => ({ turn: t, fear: n });
// ================================================================ outside: [T, pose, face, marks]
const ACT = {
  vicky: [[0, 'callout', 'callA', T_(0.1)], [W(4) + 0.1, 'callout', 'callM', T_(0.2)], [W(5) + 0.1, 'callout', 'callA', T_(0)], [W(7), 'hips', 'callM', T_(0.2)], [W(10) + 0.1, 'hips', 'puzzled', T_(0.3)], [W(14), 'hips', 'happy', T_(-0.4)], [W(16) - 0.02, 'cheer', 'laugh', T_(0)], [W(17), 'hips', 'happy', T_(0.4)], [W(22), 'hips', 'puzzled', T_(0.45)], [W(24) + 0.05, 'cheer', 'laugh', T_(-0.1)], [W(26) + 0.1, 'slap', 'laugh', T_(0.2)], [W(33) + 0.12, 'hips', 'happy', T_(0)], [W(34) + 0.05, 'stunned', 'about', T_(-0.1)], [13.6, 'push', 'worried', T_(0.4)], [W(72), 'push', 'puzzled', T_(0.45)], [W(75), 'cheer', 'worried', T_(0.45)], [99, 'stand', 'worried', T_(0)]],
  rohit: [[0, 'shrug', 'laugh', T_(0.4)], [W(8), 'stunned', 'surprised', T_(0.1)], [W(14) - 0.05, 'wave', 'happy', T_(0.1)], [W(15) + 0.2, 'hips', 'happy', T_(0.4)], [W(22), 'stunned', 'puzzled', T_(0.4)], [W(24) + 0.12, 'slap', 'laugh', T_(0.3)], [W(32) + 0.2, 'hips', 'about', T_(0.2)], [13.6, 'point', 'worried', T_(0.45)], [W(68) + 0.1, 'point', 'puzzled', T_(-0.3, { sweat: 1 })], [W(70), 'point', 'worried', T_(0.45, { sweat: 1 })], [99, 'stand', 'worried', T_(0)]],
  aman: [[0, 'cheer', 'happy', T_(0.3)], [W(9), 'stunned', 'surprised', T_(0.2)], [W(15) - 0.05, 'salute', 'laugh', T_(0)], [W(16) + 0.2, 'hips', 'happy', T_(0.4)], [W(22), 'chest', 'puzzled', T_(0.4)], [W(24), 'shrug', 'laugh', T_(0)], [W(31), 'shrug', 'about', T_(-0.2)], [W(33) + 0.2, 'headhold', 'dread', F(1, -0.1)], [13.6, 'pointer', 'worried', T_(-0.3)], [99, 'stand', 'worried', T_(0)]],
  you: [[0, 'cheer', 'laugh', T_(-0.4)], [W(10), 'stunned', 'surprised', T_(0.1)], [W(12), 'stunned', 'puzzled', T_(0.2)], [W(17) - 0.04, 'thumb', 'happy', T_(0)], [W(19), 'thumb', 'puzzled', T_(0.2)], [W(21), 'stand', 'worried', T_(0.45)], [W(23) + 0.05, 'stunned', 'dread', F(1, 0.45)], [W(24) + 0.3, 'shrug', 'brave', T_(-0.3)], [W(29), 'shrug', 'worried', T_(-0.1)], [12.95, 'swing', 'worried', T_(-0.42)], [W(43) - 0.3, 'linkR2', 'back', T_(0)], [99, 'stand', 'worried', T_(0)]],
};
const HIDE = { rohit: [[13.6, W(63)], [23.3, 99]], aman: [[14.2, W(63)], [EV.enter - 0.2, 99]], vicky: [[14.2, W(63)], [EV.enter - 0.2, 99]], you: [[W(62) - 0.2, 99]] };
const PASS = { rohit: [[0, W(14) - 0.35], [W(14) + 0.5, 9.8], [12.5, 13.6], [22.3, 99]], aman: [[0, W(15) - 0.05], [W(15) + 0.38, 9.8], [22, 99]], vicky: [[0.4, W(16) - 0.02], [W(16) + 0.24, 9.8], [12.5, 99]], you: [[0, W(17) - 0.06], [6.7, 9.9], [12.4, 99]] };
const during = (l, T) => (l || []).some(([a, b]) => T >= a && T < b);
function lightOut(n, T) { const g = sm(W(33), W(43), T), lamp = (n === 'aman' || n === 'vicky') && T > 14; return { cast: 9, level: lerp(1, 0.84, g), tint: lamp ? '#ffd2a0' : g > 0.5 ? '#dfe4f8' : '#ffe6d6', side: lamp ? 0.5 : -0.4, shade: '#7f8cc8', rim: lamp ? 0.5 : 0.22, rimTint: lamp ? '#ffa050' : '#ff9a8a' }; }
function outside(w, from, api) {
  const C = {}, s = w.scene, HIP = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M;
  for (const n of NAMES) {
    const k0 = ACT[n][0], c = w.addCard(new Card(CAST[n], { pose: k0[1], expr: k0[2], marks: k0[3], name: n })); C[n] = c; c.motion.rock = c.motion.bob = 0; c.behind = true; cardLight(c);
    w.onUpdate((t) => {
      const T = from + t; c.group.visible = T < INSIDE && !during(HIDE[n], T); if (T >= INSIDE) return; c.lightNow = lightOut(n, T); let k = ACT[n][0]; for (const q of ACT[n]) if (q[0] <= T) k = q; let [, ps, ex, mk] = k; const p = whereAt(n, T); c.motion.lean = 0; let y = gy(p.x, p.z);
      const g = stepping(n, T); if (g) { p.x = g.x; p.z = g.z; y = gy(p.x, p.z) + g.bob; mk = { ...mk, noLegs: true }; if (n === 'you') ps = 'swing'; } else if (ps === 'swing') ps = 'stand'; if (n === 'you' && T >= EV.walk0) mk = { ...mk, noLegs: true };
      if (/laugh/.test(ex)) c.motion.lean = 0.05 * Math.sin(T * 17 + p.x * 3); if (ex === 'callA') c.motion.lean = 0.07 * Math.sin(T * 5.5) - 0.03; if (mk.fear) { const q = tremble(T, mk.fear); c.motion.lean += q.lean; p.x += q.dx; } if (n === 'aman' && T > W(15) - 0.1 && T < W(16) + 0.2) c.motion.lean = 0.2 * Math.sin(clamp01((T - W(15) + 0.05) / 0.5) * Math.PI); if (T < W(8) && n !== 'vicky') { const b = Math.abs(Math.sin(T * 6.4 + p.x * 2)); y += 0; c.motion.lean += 0.06 * (b - 0.5); }
      c.set(ps, ex, mk); c.group.position.set(p.x, y, p.z); c.extra = during(PASS[n], T);
    });
  }
  // your jointed legs and arms while you walk; the arm that wipes the board
  const lg = legs(), arm = [hand({ left: true }), hand({})], wipeH = hand({ r: 1.5 }); s.add(lg, ...arm, wipeH); api.wipeH = wipeH;
  api.late.push((T) => {
    const c = C.you, g = stepping('you', T), sw = T >= EV.walk0 && c.group.visible; lg.visible = sw; arm.forEach((a) => (a.visible = c.group.visible && c.pose === 'swing')); wipeH.visible = c.group.visible && c.pose === 'linkR2'; if (!sw) return; c.group.updateMatrixWorld(true);
    const toCam = w.camera.position.clone().sub(c.group.position).setY(0).normalize(), hips = [-1, 1].map((d) => c.pivot.localToWorld(V(d * 0.07, HIP, -0.012))), gyw = (v) => V(v.x, gy(v.x, v.z) + 0.012 + (v.y || 0), v.z); let ft = [-1, 1].map((d) => { const v = c.group.localToWorld(V(d * 0.078, 0, 0)); v.y = 0; return gyw(v); }), fwd = toCam;
    if (g) { const ry = c.group.rotation.y, swap = -g.dir[1] * Math.cos(ry) - g.dir[0] * Math.sin(ry) < 0, gf = g.feet.map(gyw); if (swap) gf.reverse(); ft = ft.map((v, i) => v.lerp(gf[i], g.blend)); fwd = V(g.dir[0], 0, g.dir[1]); } lg.userData.update(hips, ft, fwd);
    const sh = (i) => c.pivot.localToWorld(V((i ? 1 : -1) * 0.1265, 0.957, 0.012)), ry = c.group.rotation.y, right = V(Math.cos(ry), 0, -Math.sin(ry));
    if (arm[0].visible) arm.forEach((h, i) => { const q = g ? Math.cos(Math.PI * g.phase + i * Math.PI) * g.blend : 0, at = sh(i).addScaledVector(right, (i ? 1 : -1) * 0.09).addScaledVector(fwd, 0.14 * q).add(V(0, -0.31 + 0.03 * Math.abs(q), 0)); pose(h, at, V(0, -1, 0).addScaledVector(fwd, 0.2), toCam, sh(i)); h.userData.curl(0.55, 0.6); });
    if (wipeH.visible) { const u = sm(EV.wipe0 - 0.35, EV.wipe0, T), o = sm(EV.wipe1 + 0.05, EV.wipe1 + 0.45, T), e = lerp(-0.34, 0.36, sm(EV.wipe0, EV.wipe1, T)), rest = c.pivot.localToWorld(V(...GRIPS.stand.R, 0.012)), P = V(BOARD[0] + e, BOARD[1] + 0.1 * Math.sin(e * 9), BOARD[2] + 0.07); pose(wipeH, rest.lerp(P, u * (1 - o)), V(-0.2, 1, 0).lerp(V(0, -1, 0), 1 - u * (1 - o)), V(0, 0, -1), sh(1)); wipeH.userData.curl(0.05, 0.1); }
  });
  api.step(steam({ at: () => { const p = whereAt('vicky', 1); return [p.x, 1.12, p.z + 0.16]; }, n: 14, rise: -0.05, spread: 0.07, size: 0.13, life: 0.8, color: '#e6ecff', opacity: 0.1, wind: [0.1, 0.55], on: (T) => (T < W(4) || (T > W(5) && T < W(7)) ? 1 : 0), seed: 71 })); for (const [n, sd] of [['rohit', 3], ['aman', 5], ['vicky', 7], ['you', 9]]) api.step(steam({ at: (T) => { const p = whereAt(n, T); return [p.x, 1.22, p.z + 0.12]; }, n: 8, rise: 0.14, spread: 0.04, size: 0.1, life: 1.5, color: '#dde6ff', opacity: 0.1, wind: [0.05, 0.12], on: (T) => (T > 4 && T < 13 ? 1 : 0), seed: sd })); return C;
}
/** Rolled bags thrown in through the door, one after another: one, two, three, four, five. */
function thrown(api) {
  const g = new THREE.Group(), cols = ['#2f6a4a', '#2c4a8a', '#a8402a', '#7a5a2c', '#6b2a34'], L = cols.map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: 0.12 }), b = new THREE.MeshStandardMaterial({ color: '#e8d9b0', roughness: 0.9 }), q = new THREE.Group(), o = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.32, 8, 22).rotateZ(Math.PI / 2), m); o.castShadow = o.receiveShadow = true; q.add(o); for (const x of [-0.1, 0.1]) q.add(new THREE.Mesh(new THREE.TorusGeometry(0.133, 0.009, 6, 26).rotateY(Math.PI / 2).translate(x, 0, 0), b)); g.add(q); return { q, t0: EV.bags - 0.35 + i * 0.27 }; });
  api.steps.push((T) => { g.visible = T > 14 && T < INSIDE; L.forEach(({ q, t0 }, i) => { const u = clamp01((T - t0) / 0.55), a = V(-1.75 + 0.3 * (i % 2), 0.16 + 0.26 * (i > 2 ? 1 : 0), 2.75 + 0.3 * (i % 3)), b = V(-0.7 + i * 0.36, 0.16, 0.0 + 0.3 * (i % 2)); q.position.lerpVectors(a, b, u); q.position.y += 1.5 * u * (1 - u); q.rotation.set(u * 5 * (i % 2 ? 1 : -1), i * 0.6 * (1 - u) + 0.2, u * 3); }); }); g.traverse((o) => { o.raycast = () => {}; if (o.isMesh) o.userData.openings = true; }); return g;
}
// ================================================================ inside: [T, face, marks]
const HUD = EV.huddle1;
const FACE = {
  you: [[0, 'asleep2'], [EV.wake, 'waking'], [EV.wake + 0.22, 'worried'], [W(91), 'listen'], [W(93) + 0.1, 'listen'], [W(119), 'dread', { fear: 1 }], [W(123) + 0.1, 'breathless', { fear: 1 }], [EV.n1 + 0.3, 'dread', { fear: 1 }], [EV.press + 0.3, 'glance', { turn: 0.45, fear: 1 }], [EV.name - 0.1, 'glance', { turn: 0.45, fear: 2 }], [HUD - 0.1, 'quiet', { turn: 0, fear: 2 }], [EV.answer + 0.4, 'quietSide', { turn: -0.45, fear: 2 }]],
  rohit: [[0, 'asleep'], [EV.n1 + 0.02, 'about'], [EV.n1 + 0.5, 'puzzled'], [EV.n1 + 0.75, 'dread', { fear: 1 }], [HUD - 0.1, 'quiet', { fear: 1 }], [EV.answer + 0.3, 'quietSide', { turn: -0.45, fear: 2 }]],
  aman: [[0, 'asleep2'], [EV.n2 + 0.02, 'about'], [EV.n2 + 0.3, 'dread', { fear: 1 }], [EV.n2 + 0.45, 'weep', { fear: 1 }], [HUD - 0.1, 'weep', { fear: 1 }], [EV.answer + 0.36, 'quietSide', { turn: -0.45, fear: 2 }]],
  vicky: [[0, 'asleep'], [EV.n3 + 0.02, 'about'], [W(138) - 0.05, 'talk'], [EV.clap + 0.02, 'quiet', { fear: 1 }], [EV.answer + 0.25, 'quietSide', { turn: -0.45, fear: 2 }]],
};
const PASS3 = { rohit: [[INSIDE, EV.n1 - 0.3], [EV.n1 + 0.8, 46.7], [EV.zip0 - 0.2, 99]], aman: [[INSIDE, EV.n2 - 0.25], [EV.n2 + 0.75, 46.1], [EV.zip0 - 0.2, 99]], vicky: [[INSIDE, EV.n3 - 0.2], [EV.n3 + 0.95, 46.1], [EV.zip0 - 0.2, 99]], you: [[INSIDE, EV.wake - 0.1], [28.4, W(119)], [38.0, W(140)], [W(141), 46.4], [EV.zip0 - 0.35, 99]] };
function sleepers(w, from, api) {
  const S = {}, BAG = { rohit: ['#2f6a4a', '#e0a030'], aman: ['#2c4a8a', '#d86a3a'], vicky: ['#a8402a', '#e8d0a0'], you: ['#7a5a2c', '#3a6a8a'] };
  for (const n of NAMES) { const s = new Solid(CAST[n], n, { bag: BAG[n][0], bag2: BAG[n][1] }); S[n] = s; w.addCard(s); s.group.traverse((o) => { o.raycast = () => {}; if (o.isMesh) o.userData.openings = true; }); }
  api.early.push((T) => {
    for (const n of NAMES) {
      const s = S[n]; s.group.visible = T >= INSIDE; if (!s.group.visible) continue; let k = FACE[n][0]; for (const q of FACE[n]) if (q[0] <= T) k = q; const [, ex, mk = {}] = k, h = headAt(n, T), i = NAMES.indexOf(n), br = 0.006 * Math.sin(T * (h[3] > 60 && T < EV.n1 ? 1.7 : 3.1) + i * 1.9), hush = T > EV.still && T < EV.answer; h[1] += hush ? 0 : br; if (mk.fear && !hush) { const q = tremble(T + i, mk.fear); h[0] += q.dx * 0.6; h[5] += q.lean * 40; }
      if (mk.fear && s.expr === 'x') void 0; s.set(ex, mk); s.place(h, PLACE[n], lerp(1, 0, sm(EV.huddle0, EV.huddle1, T))); s.extra = during(PASS3[n], T); s.arms.forEach((a) => (a.visible = false));
    }
    if (T < INSIDE) return; const k = (t0) => sm(t0, t0 + 0.3, T), own = { rohit: k(EV.huddle0 + 0.1), aman: k(EV.n2 + 0.45), vicky: T > EV.clap + 0.4 ? k(EV.clap + 0.45) : 0, you: 0 };
    S.rohit.cover(1, S.rohit, own.rohit); S.aman.cover(0, S.aman, own.aman); S.vicky.cover(1, S.vicky, own.vicky);
    // your left hand shuts Vicky's mouth just in time, then your own
    const c0 = sm(EV.clap - 0.22, EV.clap, T), c1 = sm(EV.press + 0.1, EV.press + 0.6, T); if (c0 * (1 - c1) > 0.001) S.you.cover(0, S.vicky, c0 * (1 - c1)); S.you.cover(1, S.you, k(EV.let_ - 0.12));
  });
  for (const [i, n] of NAMES.entries()) api.step(steam({ at: (T) => { const h = headAt(n, T), p = h[3] * Math.PI / 180; return [h[0], h[1] + Math.sin(p) * HR * 1.05 - 0.06 * Math.cos(p), h[2] + Math.cos(p) * HR * 1.1 + 0.05]; }, n: 10, rise: 0.26, spread: 0.035, size: 0.085, life: 1.3, color: '#cfe0ff', opacity: 0.085, wind: [0.01, 0.05], on: (T) => (T > INSIDE && T < EV.still - 0.1 && Math.sin(T * (T < EV.n1 ? 2.1 : 5.2) + i * 2) > -0.1 ? (T > EV.let_ ? 0.6 : 1) : 0), seed: 81 + i })); return S;
}
// ================================================================ the lens
const kick = (T, t0, a, d = 8) => (T > t0 ? a * Math.exp(-(T - t0) * d) : 0);
/** The pulse: the picture tightens a hair on every heartbeat, faster and faster, and stops when nobody breathes. */
export const BEATS_H = (() => { const out = []; let t = 26.2; while (t < EV.still + 0.1) { out.push(+t.toFixed(3)); t += lerp(0.98, 0.42, sm(30, 46.5, t)); } t = EV.zip0 + 0.3; while (t < END) { out.push(+t.toFixed(3)); t += 0.4; } return out; })();
const pulse = (T) => { let v = 0; for (const b of BEATS_H) if (T >= b && T < b + 0.4) v += Math.exp(-(T - b) * 12); return v; };
const roll = track([[0, 0], [W(33), 0], [W(63), 0.03], [W(65), 0], [W(111), 0], [W(118), 0.05], [W(123), 0], [EV.press, 0], [W(147), -0.075], [W(152), 0], [EV.answer, 0], [W(175), 0.05], [W(177), 0], [END, 0.04]]);
function lens(w, from) { w.cameraFn = (t, c) => { const T = from + t, k = CAM(T), a = kick(T, W(23), 0.006) + kick(T, EV.n1, 0.006) + kick(T, EV.n2, 0.008) + kick(T, EV.clap, 0.012) + kick(T, EV.name, 0.007) + kick(T, EV.pull, 0.014) + kick(T, 0, 0.02, 3), g = T > INSIDE ? 0.0045 : 0.003, q = T > EV.still && T < EV.answer ? 0.25 : 1; c.near = 0.04; c.position.set(k.p[0] + a * Math.sin(T * 59), k.p[1] + a * Math.sin(T * 71), k.p[2]); c.up.set(0, 1, 0); c.lookAt(c.position.x + k.f[0], c.position.y + k.f[1], c.position.z + k.f[2]); c.rotateX(q * g * (Math.sin(T * 1.9) + 0.6 * Math.sin(T * 4.7 + 1)) + a * 0.12 * Math.sin(T * 47)); c.rotateY(q * g * (Math.sin(T * 1.6 + 2) + 0.6 * Math.sin(T * 5.3))); c.rotateZ(roll(T)); c.fov = k.fov - 0.55 * pulse(T); c.updateProjectionMatrix(); c.updateMatrixWorld(); }; }
const FOCUS = track(R.map(([t, p, l, , , s]) => { const q = !s ? null : typeof s === 'string' ? faceAt(s, t) : s, d = q ? shot(t, q)?.z : null; return [t, Math.max(0.3, d || Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]))]; }));
const DARK = track([[0, 0.25], [W(31), 0.28], [W(34), 0.45], [W(63), 0.6], [W(68), 0.45], [EV.enter, 0.5], [W(84), 0.62], [W(120), 0.75], [W(150), 0.85], [W(161), 0.8], [EV.answer, 0.9], [W(177), 0.7], [END, 0.85]]);
function build(s) {
  const w = new World({ grade: 'night' }), from = s.from, up = w.update.bind(w), api = { early: [], steps: [], late: [], step: (o) => { w.scene.add(o); api.steps.push((T, ww) => o.userData.step(T, ww)); return o; } }; lens(w, from); air(w, api);
  const tn = tent(api); w.scene.add(tn, land(api), thrown(api)); api.step(crows()); api.step(snowfall()); shaken(api); api.step(girl()); api.step(feet());
  w.onUpdate((t) => { const T = from + t; for (const f of api.early) f(T, w); for (const f of api.steps) f(T, w); w.scene.updateMatrixWorld(); });
  const C = outside(w, from, api), S = sleepers(w, from, api); Object.assign(api, { C, S }); const lan = lantern(); w.scene.add(lan); api.late.push((T) => { lan.visible = C.aman.group.visible && T > 14; const h = C.aman.pivot.localToWorld(V(...GRIPS.pointer.R, 0.03)); lan.position.copy(h); lan.rotation.z = 0.12 * Math.sin(T * 3); });
  const vg = vignette(w, 0.5); w.onUpdate((t) => { vg.material.opacity = DARK(from + t); }); w.scene.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; }); w.api = api;
  w.update = (t) => { up(t); const T = from + t; w.scene.updateMatrixWorld(); for (const f of api.late) f(T, w); w.scene.updateMatrixWorld(); }; w.dof = { amount: 0.7, focus: 3 }; w.onUpdate((t) => { const T = from + t; w.dof.focus = FOCUS(T); w.dof.amount = T > INSIDE ? 0.4 * (1 - sm(EV.press - 0.2, EV.press + 0.2, T) * (1 - sm(W(151), W(152), T))) : 0.55; }); return w;
}
function lantern() { const g = new THREE.Group(), i = new THREE.MeshStandardMaterial({ color: '#6a5040', roughness: 0.6, metalness: 0.4 }), f = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.45) }); const a = (q, m) => { const o = new THREE.Mesh(q, m); o.raycast = () => {}; o.userData.openings = true; g.add(o); }; a(new THREE.TorusGeometry(0.05, 0.005, 8, 24, Math.PI).translate(0, -0.05, 0), i); a(new THREE.CylinderGeometry(0.04, 0.055, 0.035, 20).translate(0, -0.07, 0), i); a(new THREE.CylinderGeometry(0.055, 0.06, 0.035, 20).translate(0, -0.23, 0), i); a(new THREE.SphereGeometry(0.032, 14, 12).scale(1, 1.7, 1).translate(0, -0.15, 0), f); return g; }
const BEATS = [0, 14, 24, 37, 54, 64, 80, 91, 110, 126, 139, 151, 162, 176].map((word) => ({ word, size: 'wide', build }));
const SHOTS = onWords(WORDS, BEATS, { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, caption, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
void makeBag; void hash; void WE;
