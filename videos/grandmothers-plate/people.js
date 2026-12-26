// Who is where, doing what, in film time. One table per person, read by every beat, so nobody can jump at a join. Feet are planted while the body passes over them.
import * as THREE from 'three';
import { Card, CARD_H, EXPRESSIONS, GEO, PX_M } from 'cutout';
import { cardLight, LOOK, PARTY, SIZE } from './cast.js';
import { ball, clamp, cyl, END, F2, groundY, lerp, mesh, sm, span, STAIR, std, TAKHT, V, W, E, WORDS } from './base.js';
void EXPRESSIONS;
const L0 = END + 0;                                                                              // the loop: Dadi's last half second is the half second before frame 0
/** walks: [t0, t1, [x, z, up], [x, z, up], seconds a step]; up 1 = upstairs; from 0 to 1 = on the stairs. */
const you = {
  walks: [[20.75, 22.45, [-0.75, -0.62, 0], [-1.72, 2.2, 0]], [22.45, 23.35, [-1.72, 2.2, 0], [-1.6, 4.05, 0]], [27.2, 27.9, [-1.6, 4.05, 0], [-1.95, 3.35, 0]], [29.12, 29.95, [-1.95, 3.35, 0], [-1.42, 1.95, 0]], [30.55, 30.88, [-1.42, 1.95, 0], [-2.35, 1.35, 0]], [30.88, 31.2, [-2.35, 1.35, 0], [-3.7, 1.55, 0]], [31.2, 32.85, [-3.7, 1.55, 0], [-3.7, -2.75, 1]], [32.85, 33.15, [-3.7, -2.75, 1], [-3.1, -3.42, 1]], [33.15, 34.45, [-3.1, -3.42, 1], [0.5, -3.5, 1]],
    [36.55, 37.4, [0.5, -3.5, 1], [2.1, -3.45, 1]], [37.55, 38.35, [2.1, -3.45, 1], [4.0, -3.75, 1]], [39.45, 40.2, [4.0, -3.75, 1], [4.02, -4.2, 1]], [46.5, 47.15, [4.02, -4.2, 1], [2.92, -3.96, 1]], [48.8, 49.2, [2.92, -3.96, 1], [2.78, -4.1, 1]]],
  at: [[0, [1.92, -3.86, 1]], [10.52, [0.24, 1.95, 0]], [15.42, [TAKHT.x, TAKHT.z, 0]], [20.35, [-0.75, -0.62, 0]]],
  hide: [[0, 7.3], [54.2, 99]],
  acts: [[0, 'tea', 'curious'], [8.3, 'point', 'curious'], [8.9, 'point', 'peer'], [9.35, 'peek', 'surprised'], [10.5, 'wave', 'happy'], [11.7, 'cheer', 'happy'], [12.5, 'shrug', 'sad'], [13.2, 'stand', 'curious'], [14.2, 'hold', 'worried'], [14.95, 'thumb', 'happy'], [15.42, 'hold', 'asleep'], [W(68) + 0.06, 'stunned', 'surprised'], [19.05, 'hold', 'worried'], [W(72), 'clutch', 'surprised'], [19.95, 'clutch', 'worried'], [20.25, 'tray', 'worried'], [20.7, 'tray', 'happy'], [21.4, 'tray', 'laugh'],
    [22.2, 'tray', 'happy', { back: true }], [26.0, 'tray', 'dread', { fear: 1 }], [29.0, 'trayOne', 'back', { back: true }], [29.42, 'tray', 'back', { back: true }], [30.62, 'tray', 'horror', { fear: 1 }], [W(116), 'tray', 'dread', { fear: 1 }], [34.42, 'tray', 'worried', { fear: 1 }], [W(121), 'tray', 'breathless', { fear: 1 }], [35.12, 'stunned', 'breathless', { fear: 2 }], [W(124) + 0.1, 'shield', 'glance', { fear: 2, turn: 0.9 }], [36.45, 'shield', 'shriek', { fear: 2 }], [36.95, 'push', 'back', { back: true }],
    [38.3, 'shield', 'horror', { fear: 2 }], [W(134) + 0.05, 'stunned', 'surprised', { fear: 1 }], [39.5, 'stand', 'worried'], [40.15, 'ink1', 'worried', { turn: -0.9 }], [W(148), 'ink1', 'surprised', { turn: -0.9 }], [W(152), 'ink1', 'dread', { fear: 1, turn: -0.9 }], [W(161), 'ink1', 'breathless', { fear: 2, turn: -1 }], [46.55, 'shield', 'horror', { fear: 2 }], [46.98, 'ink2', 'back', { back: true }], [48.92, 'stunned', 'horror', { fear: 2 }], [49.25, 'mouthed', 'breathless', { fear: 2 }], [51.2, 'mouthed', 'sobbing', { fear: 2 }], [53.45, 'mouthed', 'dread', { fear: 2 }]],
};
const dadi = {
  walks: [[2.35, 4.0, [0.93, -3.42, 1], [-2.2, -3.35, 1]], [5.3, 7.3, [1.02, -3.42, 1], [-2.2, -3.4, 1]], [10.9, 12.4, [0.62, 1.05, 0], [1.02, 1.95, 0]], [12.4, 12.95, [1.02, 1.95, 0], [1.12, 2.42, 0]], [15.02, 15.42, [1.12, 2.42, 0], [1.2, 3.2, 0]]],
  at: [[0, [0.93, -3.42, 1]], [4.05, [1.02, -3.42, 1]], [7.4, [0.62, 1.05, 0]], [15.6, [0.93, -3.42, 1]]],
  hide: [[3.2, 4.08], [6.6, 10.52], [15.62, L0 - 0.53]],
  acts: [[-9, 'ink2', 'worried'], [0.95, 'serve', 'sad'], [1.35, 'stand', 'listen', { turn: 0.9 }], [2.3, 'stand', 'back', { back: true }], [4.02, 'ink1', 'sad', { turn: 0.5 }], [4.62, 'plateHug', 'listen', { turn: 0.9 }], [10.5, 'stand', 'happy'], [12.6, 'stand', 'worried'], [13.1, 'inkR', 'worried'], [W(51), 'inkR', 'warnM'], [W(54), 'writs', 'warnM'], [E(56), 'writs', 'worried']],
};
const morning = (x, z, acts) => ({ walks: [], at: [[0, [x, z, 0]]], hide: [[0, 4.4], [7.6, 99]], acts });
const day = {
  uncle: morning(0.02, 0.62, [[0, 'belly', 'laugh'], [W(19), 'belly', 'jokeM'], [6.24, 'cheer', 'jokeM'], [6.55, 'belly', 'jokeM'], [E(23), 'belly', 'laugh']]), father: morning(0.72, 1.2, [[0, 'tea', 'happy'], [5.0, 'tea', 'laugh'], [6.4, 'hold', 'laugh']]), mother: morning(-0.72, 1.3, [[0, 'stand', 'happy'], [5.2, 'hold', 'laugh'], [6.5, 'shrug', 'laugh']]),
  aunt: morning(-0.78, 0.35, [[0, 'hips', 'happy'], [5.05, 'slap', 'laugh'], [6.3, 'slap', 'bliss']]), girl: morning(-0.3, 1.95, [[0, 'cheer', 'laugh'], [6.2, 'belly', 'puffed'], [6.9, 'cheer', 'laugh']]), boy: morning(0.5, 0.42, [[0, 'belly', 'laugh'], [6.3, 'belly', 'puffed'], [6.85, 'cheer', 'laugh']]),
};
const go = (t0, t1, a, m, acts) => { const u = t0 + (t1 - t0) * 0.55; return { walks: [[t0, u, [...a, 0], [...m, 0]], [u, t1, [...m, 0], [m[0] + 0.05, 4.3, 0]], [t1, t1 + 0.6, [m[0] + 0.05, 4.3, 0], [m[0] + 1.6, 4.9, 0]]], at: [[0, [...a, 0]]], hide: [[0, 10.52], [t1 + 0.55, 99]], acts }; };
const party = {
  father: go(10.7, 12.6, [1.3, 0.6], [1.35, 2.3], [[0, 'wave', 'shout'], [11.6, 'stand', 'happy']]), mother: go(10.85, 12.6, [1.28, 0.75], [1.2, 2.25], [[0, 'stand', 'happy'], [11.5, 'wave', 'laugh']]), aunt: go(11.2, 13.0, [1.72, 1.0], [1.45, 2.25], [[0, 'hips', 'laugh'], [12, 'stand', 'happy']]),
  uncle: go(11.0, 13.0, [1.15, 1.5], [1.15, 2.4], [[0, 'cheer', 'laugh'], [11.35, 'flailA', 'laugh'], [11.65, 'flailB', 'laugh'], [11.95, 'flailA', 'laugh'], [12.25, 'flailB', 'laugh'], [12.6, 'cheer', 'laugh']]), girl: go(10.8, 12.3, [0.62, 1.35], [0.9, 2.3], [[0, 'fly', 'laugh'], [11.4, 'cheer', 'happy']]), boy: go(10.75, 12.2, [1.62, 1.6], [1.6, 2.3], [[0, 'cheer', 'laugh'], [11.4, 'run', 'happy']]),
};
export const ACT = { you, dadi, ...Object.fromEntries(Object.entries(day).map(([k, v]) => [k, v])), ...Object.fromEntries(Object.entries(party).map(([k, v]) => [k + '2', v])) };
const STEP = 0.36;
/** Where a person stands at film time T, with planted feet while walking. */
export function whereAt(name, T) {
  const A = ACT[name]; let at = A.at[0][1], tAt = -1; for (const [t, p] of A.at) if (T >= t) { at = p; tAt = t; }
  let g = null; for (const [t0, t1, a, b] of A.walks) {
    if (T < t0 || t0 < tAt - 1e-6) continue; if (T >= t1) { at = b; continue; }
    const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), up = a[2] !== b[2], fast = d / (t1 - t0) > 2.4, sl = up ? 0.333 : fast ? 0.62 : STEP * 1.15, n = Math.max(2, Math.round(d / sl)), tau = (t1 - t0) / (n + 1), k = Math.min(n, Math.floor((T - t0) / tau)), s = clamp((T - t0 - k * tau) / tau), len = d / n;
    const after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < n) u[i % 2] = len * (i + 1); else u[n % 2] = d; } return u; }, P = after(k), Q = after(k + 1), dir = [dx / d, dz / d];
    const feet = [0, 1].map((f) => { const u = P[f] === Q[f] ? P[f] : lerp(P[f], Q[f], sm(0.04, 0.96, s)), o = (f ? 1 : -1) * 0.07, x = a[0] + dir[0] * u - dir[1] * o, z = a[1] + dir[1] * u + dir[0] * o, lv = a[2] + (b[2] - a[2]) * (u / d), h = (v) => { const q = a[1] + dir[1] * v; return up ? groundY(a[0], q - 0.02, q < STAIR.z1 ? 1 : 0) : a[2] * F2; }; void lv; return V(x, P[f] === Q[f] ? h(u) : lerp(h(P[f]), h(Q[f]), sm(0, 0.6, s)) + (fast ? 0.13 : 0.085) * Math.sin(Math.PI * s), z); });
    const mid = lerp((P[0] + P[1]) / 2, (Q[0] + Q[1]) / 2, s), z = a[1] + dir[1] * mid; at = [a[0] + dir[0] * mid, z, up ? clamp((STAIR.z0 - z) / (STAIR.z0 - STAIR.z1)) : a[2]]; g = { feet, dir: V(dir[0], 0, dir[1]), bob: (fast ? 0.035 : 0.022) * (Math.sin(Math.PI * s) - 0.55), fast };
  }
  return { x: at[0], z: at[1], y: at[2] * F2, g };
}
export const hidden = (name, T) => ACT[name].hide.some(([a, b]) => T >= a && T < b);
/** How far the hips drop (metres at full size): kneeling, crouching, sitting. */
export const dropAt = (name, T) => {
  if (name === 'dadi') { const u = T > END - 0.55 ? T - END : T; return 0.3 * (1 - sm(1.1, 1.7, u)) * (T < 4 || T > END - 0.55 ? 1 : 0) + 0.3 * sm(4.05, 4.15, T) * (1 - sm(4.45, 4.8, T)); }
  if (name === 'you') return 0.24 * sm(34.42, 34.75, T) * (1 - sm(36.35, 36.6, T)) + 0.16 * sm(26.4, 27.3, T) * (1 - sm(28.6, 28.9, T)) + 0.42 * sm(49.2, 49.95, T) + 0.06 * sm(9.2, 9.6, T) * (T < 10.4 ? 1 : 0);
  return 0;
};
/** You on the takht: 1 sitting (asleep over the desk or upright), 0 standing in front of it. */
export const seatAt = (T) => (T >= 15.42 && T < 20.8 ? 1 - sm(20.35, 20.72, T) : 0);
const ink = () => std('#14100f');
function shoe(kind, k) {
  const g = new THREE.Group(), i = ink();
  if (kind === 'chappal') { g.add(mesh(new THREE.CapsuleGeometry(0.032, 0.085, 4, 12).rotateX(Math.PI / 2).scale(1.25, 0.35, 1), std('#2f62b0'), 0, 0.013, 0.035)); g.add(mesh(new THREE.CapsuleGeometry(0.029, 0.082, 4, 12).rotateX(Math.PI / 2).scale(1.2, 0.2, 1), std('#eef2f6'), 0, 0.024, 0.035)); for (const q of [-1, 1]) g.add(mesh(cyl(0.007, 0.007, 0.07, 8).rotateZ(q * 0.9).rotateX(-0.5), std('#2f62b0'), q * 0.022, 0.044, 0.05)); g.add(mesh(ball(0.025, 12).scale(1, 0.75, 1.5), i, 0, 0.036, 0.02)); }
  else g.add(mesh(new THREE.CapsuleGeometry(0.034, 0.075, 6, 14).rotateX(Math.PI / 2).scale(1.05, 0.8, 1), std(kind, { roughness: 0.6 }), 0, 0.03, 0.035));
  g.scale.setScalar(k); return g;
}
const SHOES = { you: 'chappal', dadi: '#7a5a44', father: '#5a3520', mother: '#b8322a', uncle: '#7a4a24', aunt: '#d8a23a', girl: '#c23a5a', boy: '#2c3a5c' };

/** Put one person into a world. */
export function person(w, F, key, lightAt) {
  const base = key.replace(/2$/, ''), look = key.endsWith('2') && base !== 'dadi' ? PARTY[base] : LOOK[base], S = SIZE[base], s = w.scene, A = ACT[key], marks = { noLegs: true };
  const c = w.addCard(new Card(look, { pose: 'stand', expr: 'happy', marks, name: key, contact: false })); c.motion.rock = c.motion.bob = 0; cardLight(c); c.group.scale.setScalar(S); c.look = look;
  const drop0 = GEO.BODY_BOT - 14, hipY = (CARD_H - drop0) * PX_M; c.headCenter = (v = V(0, 0, 0)) => { v.set(0, (CARD_H - GEO.CY) * PX_M, 0); c.group.updateMatrixWorld(true); return c.pivot.localToWorld(v); }; c.headRadius = () => GEO.R * PX_M * S;
  const gown = (look.pattern || []).includes('gown'), cloth = base === 'you' ? '#c9d4e6' : base === 'father' ? '#efe6cf' : base === 'uncle' ? '#e9dcc0' : null;
  const legs = [0, 1].map(() => { const o = { a: mesh(cyl(1, 1, 1, 10), ink()), b: mesh(cyl(1, 1, 1, 10), ink()), k: mesh(ball(0.011, 8), ink()), f: shoe(SHOES[base], S * 1.05) }; for (const m of Object.values(o)) s.add(m); if (cloth) { const M = std(cloth); o.pa = mesh(cyl(1, 1, 1, 16), M); o.pb = mesh(cyl(1, 1, 1, 16), M); s.add(o.pa, o.pb); } return o; });
  const rod = (m, p, q, r) => { span(m, p, q); m.scale.x = m.scale.z = r; }, acts = (T) => { let k = A.acts[0]; for (const a of A.acts) if (T >= a[0]) k = a; return k; }, cache = new Map();
  const H = { card: c, S, legs, key }, face = c.face.bind(c); c.face = (cam) => { face(cam); if (H.pitch0) c.group.rotateX(H.pitch0); };
  H.update = (t) => {
    const T0 = F(t), T = base === 'dadi' && T0 > L0 - 0.55 ? T0 - END : T0, hid = hidden(key, T0), p = whereAt(key, T0), k = acts(T), dr = dropAt(key, T0) * S, seat = key === 'you' ? seatAt(T0) : 0; H.p = p; H.T = T0;
    const mk = k[3] ? cache.get(k) || (cache.set(k, { noLegs: true, ...k[3] }), cache.get(k)) : marks; let expr = k[2]; const talk = H.talk?.(T0); if (talk) expr = talk; c.set(k[1], mk.back ? 'back' : expr, mk); c.group.visible = !hid; c.extra = !!mk.back || key.endsWith('2') || (key === 'you' && T0 > 50.85);
    const sitY = TAKHT.h + 0.02 - ((CARD_H - GEO.BODY_BOT) * PX_M) * S + 0.03, y = seat ? lerp(0, sitY, seat) : p.y - dr + (p.g ? p.g.bob * S : 0); c.group.position.set(p.x, y, p.z);
    if (key === 'you' && T0 >= 15.4 && T0 < 20.8) { const z = lerp(-0.62, TAKHT.z, seat), x = lerp(-0.75, TAKHT.x, seat); c.group.position.set(x, y, z); }
    const wake = key === 'you' ? sm(W(68) + 0.02, W(68) + 0.28, T0) : 1, shake = (mk.fear || 0) * 0.006 * Math.sin(T0 * 57); c.motion.lean = (H.lean?.(T0) || 0) + shake + (key === 'you' && T0 >= 15.42 && T0 < 19 ? lerp(-0.42, 0.05 * Math.sin((T0 - 18.3) * 9) * Math.exp(-(T0 - 18.3) * 3), wake) : 0) + (p.g?.fast ? 0.05 * Math.sign(1) * 0 : 0);
    if (key === 'you' && T0 >= 15.42 && T0 < 19) { c.group.position.y -= 0.05 * (1 - wake); c.group.position.y += 0.012 * Math.sin(T0 * 2.2) * (1 - wake) + 0.1 * Math.sin(Math.PI * clamp((T0 - W(68)) / 0.3)); }
    if (key === 'boy' || key === 'girl' || key === 'uncle') { const j = T0 > 4.8 && T0 < 7.4 ? Math.abs(Math.sin(T0 * (key === 'uncle' ? 7 : 9))) * (key === 'uncle' ? 0.018 : 0.03) : 0; c.group.position.y += j; }
    H.pitch0 = H.pitch?.(T0) || 0; c.update(t); c.face(w.camera); c.group.updateMatrixWorld(true); if (lightAt) c.lightNow = lightAt(T0, c.group.position, key);
    // ---- legs
    const cam = w.camera.position, toCam = V(cam.x - p.x, 0, cam.z - p.z).normalize(), side = V(toCam.z, 0, -toCam.x), hips = [-1, 1].map((q) => c.pivot.localToWorld(V(q * 0.075, hipY, -0.012)));
    let feet = p.g ? p.g.feet : [-1, 1].map((q) => V(p.x, p.y, p.z).addScaledVector(side, q * 0.085 * S * 1.1 * (dr > 0.1 ? 1.5 : 1))), fwd = p.g ? p.g.dir : toCam.clone(); if (seat > 0.01) { feet = [-1, 1].map((q) => V(-0.75 + q * 0.07, 0, -0.62)); fwd = V(0, 0, 1); }
    if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0])) feet = [feet[1], feet[0]];
    legs.forEach((o, i) => {
      const on = !hid && seat < 0.55, len = hipY * S * 1.035; for (const m of Object.values(o)) m.visible = on; if (!on) return; const h = hips[i], an = feet[i].clone().add(V(0, 0.03, 0)), d = an.clone().sub(h), L = Math.min(d.length(), len * 0.999), u = d.normalize(), out = Math.sqrt(Math.max(0, (len / 2) ** 2 - (L / 2) ** 2)); let b = (dr > 0.1 ? fwd.clone().addScaledVector(side, (i ? 1 : -1) * 0.9) : fwd.clone()); b.addScaledVector(u, -b.dot(u)); if (b.lengthSq() < 1e-6) b = V(0, 0, 1); b.normalize(); const kn = h.clone().addScaledVector(u, L / 2).addScaledVector(b, out), foot = h.clone().addScaledVector(u, L);
      rod(o.a, h, kn, 0.0075); rod(o.b, kn, foot, 0.0075); o.k.position.copy(kn); o.f.position.copy(foot).y -= 0.03; o.f.rotation.y = Math.atan2(fwd.x, fwd.z) + (p.g ? 0 : (i ? 1 : -1) * 0.25);
      if (o.pa) { rod(o.pa, h.clone().add(V(0, 0.02, 0)), kn, 0.05 * S); rod(o.pb, kn, kn.clone().lerp(foot, base === 'uncle' ? 0.55 : 0.82), 0.046 * S); }
      if (gown) { o.a.visible = o.b.visible = o.k.visible = false; const sh = o.f.position; if (!p.g) sh.addScaledVector(toCam, 0.03); }
    });
  };
  return H;
}
export { WORDS };
