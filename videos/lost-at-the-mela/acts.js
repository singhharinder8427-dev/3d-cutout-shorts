// Who does what, when: faces, hands and lips of everybody on film time (storyboard.md).
import { lipKeys } from 'cutout';
import { V } from './base.js';
import { CAM } from './route.js';
import { COUNTER, EV, exAt, GIVE, GOLA, JGATE, joint, kneel, lerp, mem, PALM, PALM2, place, sm, W, WE } from './time.js';
import WORDS from './words.js';
const wob = (T, hz, ph = 0) => Math.sin(T * hz + ph), ONE = [0, 1, 1, 1], P2 = (l, r, a = 0.5, b = a) => () => [{ p: l, curl: a }, { p: r, curl: b }];
/** On which side of a person's card the joined hands are: 0 left in the picture, 1 right. */
const sideOf = (T, x, z) => { const j = joint(T), r = CAM(T).r; return (j[0] - x) * r[0] + (j[2] - z) * r[2] < 0 ? 0 : 1; };
/** the moment the lens has come round far enough that the clasp changes sides: both of you are drawn from the front again in the same frame */
export const TF = (() => { for (let T = EV.turn + 0.1; T < 33; T += 1 / 30) { const p = place('you', T); if (sideOf(T, p.x, p.z) === 0) return T; } return 30; })();
export const backNow = (who, T) => (who === 'you' || who === 'bittu') && T > EV.turn && T < TF;
/** Which of his hands is the orange one (his left): 1 = right in the picture. */
export const syrupSide = (T) => (mem(T) === 'cart' ? 0 : T < EV.turn ? 1 : T < TF ? 0 : 1);
const J = (T) => V(...joint(T));

// ================================================================ gestures: [left, right] in card metres (size 1), or world points
const swing = (T, c) => { const s = Math.sin((c.phase || 0) * Math.PI); return [{ p: [-0.2, 0.7 + 0.05 * s, 0.08], curl: 0.6 }, { p: [0.2, 0.7 - 0.05 * s, 0.08], curl: 0.6 }]; };
export const G = {
  rest: (T, c) => (c.phase ? swing(T, c) : [{ p: [-0.2, 0.68, 0.05], curl: 0.5 }, { p: [0.2, 0.68, 0.05], curl: 0.5 }]), hips: P2([-0.2, 0.76, 0.05], [0.2, 0.76, 0.05], 0.9), giggle: (T) => [{ p: [-0.07, 1.1, 0.12], curl: 0.3 }, { p: [0.2, 0.86 + 0.01 * wob(T, 11), 0.12], curl: 0.4 }], hold: P2([-0.1, 0.9, 0.14], [0.1, 0.9, 0.14], 0.6), shock: P2([-0.3, 1.1, 0.14], [0.3, 1.1, 0.14], 0.05), cheeks: P2([-0.2, 1.12, 0.12], [0.2, 1.12, 0.12], 0.1),
  shrug: P2([-0.36, 0.98, 0.12], [0.36, 0.98, 0.12], 0.05), chest: P2([-0.02, 0.86, 0.13], [0.2, 0.68, 0.05], 0.2, 0.5), call: (T) => [{ p: [-0.2, 0.74, 0.05], curl: 0.9 }, { p: [0.25, 1.24 + 0.02 * wob(T, 7), 0.12], curl: 0.05, f: V(0, 1, 0) }], point: (T) => [{ p: [-0.2, 0.7, 0.05], curl: 0.5 }, { p: [0.42, 1.0 + 0.02 * wob(T, 6), 0.12], each: ONE }], eyes: (T) => [{ p: [-0.135, 1.33 + 0.018 * wob(T, 11), 0.05], curl: 0.92, f: V(0.4, 1, 0) }, { p: [0.135, 1.33 - 0.018 * wob(T, 11), 0.05], curl: 0.92, f: V(-0.4, 1, 0) }],
  write: (T) => [{ w: V(COUNTER[0] - 0.1, 0.79, COUNTER[1] - 0.02), curl: 0.4 }, { w: V(COUNTER[0] + 0.36 + 0.03 * wob(T, 9), 0.79 + 0.006 * wob(T, 21), COUNTER[1] - 0.0), curl: 0.75 }], tick: P2([-0.2, 0.76, 0.1], [0.3, 1.22, 0.1], 0.6, 0.05),
  serve: (T) => [{ p: [-0.24, 0.8, 0.18], curl: 0.5 }, { p: [0.24, 0.84 + 0.04 * Math.abs(wob(T, 4)), 0.18], curl: 0.6 }], sort: (T) => [{ p: [-0.14 + 0.05 * wob(T, 3), 0.82, 0.2], curl: 0.4 }, { p: [0.14 + 0.05 * wob(T, 3.4, 1), 0.82, 0.2], curl: 0.4 }],
  sack: (T) => [{ p: [-0.2, 0.58 + 0.02 * wob(T, 6), 0.05], curl: 0.8 }, { p: [0.3, 1.02, 0.02], curl: 0.6, f: V(0.2, 1, 0) }], baby: P2([-0.1, 0.72, 0.1], [0.2, 0.68, 0.05], 0.7, 0.5), babyClose: P2([-0.1, 0.72, 0.1], [0.05, 0.84, 0.12], 0.7, 0.3), stick: (T) => [{ p: [-0.2, 0.68, 0.05], curl: 0.5 }, { p: [0.3, 0.72, 0.12], curl: 0.92 }], strings: (T) => [{ p: [-0.24, 0.96, 0.12], curl: 0.95 }, { p: [0.26, 1.16 + 0.05 * wob(T, 5), 0.1], curl: 0.05, f: V(0, 1, 0) }], shoes: P2([-0.13, 1.0, 0.12], [0.13, 1.0, 0.12], 0.8),
  back: P2([-0.17, 0.66, 0.03], [0.17, 0.66, 0.03], 0.6), pin: () => [{ p: [-0.18, 0.68, 0.05], curl: 0.5 }, { p: [0.12, 0.86, 0.16], curl: 0.92 }],
};
/** the four who hold hands build their gestures from the clasp */
export function handsOf(who, T, c) {
  if (who === 'you') return you(T, c); if (who === 'bittu') return bittu(T, c); if (who === 'other') return other(T, c); if (who === 'maa') return maa(T, c);
  if (who === 'farmer' && mem(T)) return G.rest(T, c).map((q, k) => mix(q, q, 1, k, c.person));
  return seq(SEQ[who], T, c);
}
const pickI = (L, T) => { let i = 0; while (i + 1 < L.length && T >= L[i + 1][0] - (L[i + 1][2] ?? 0.3)) i++; return i; };
const near1 = (g, k, P) => { const q = g.w ? g.w.clone() : P.at(...g.p); if (g.far) return q; const s = P.at((k ? 1 : -1) * 0.118, 0.965, 0.014), d = q.clone().sub(s), l = d.length(), m = 0.66 * P.s; return l > m ? s.addScaledVector(d, m / l) : q; };
const fdir = (g, q, k, P) => { if (g.f) return g.f.clone().normalize(); const s = P.at((k ? 1 : -1) * 0.118, 0.965, 0.014); return q.clone().sub(s).normalize().add(V(0, q.y > s.y - 0.12 * P.s ? 0.55 : -0.15, 0)).normalize(); }, fold = (g) => (g.each ? [...g.each, 1] : Array(5).fill(g.curl ?? 0.5));
/** blend one hand between two specs; a hand that travels lifts a little */
export function mix(a, b, u, k, P) { const A = near1(a, k, P), B = near1(b, k, P), fa = fdir(a, A, k, P), fb = fdir(b, B, k, P), ea = fold(a), eb = fold(b), e = ea.map((v, i) => lerp(v, eb[i], u)), f = fa.lerp(fb, u); if (f.lengthSq() < 0.02) f.copy(fb); return { w: A.clone().lerp(B, u).add(V(0, Math.min(0.06, A.distanceTo(B) * 0.14) * Math.sin(Math.PI * u), 0)), f: f.normalize(), each: e.slice(0, 4), th: e[4], far: true }; }
function seq(L, T, c) { const i = pickI(L, T), b = G[L[i][1]](T, c), P = c.person; if (!i || T >= L[i][0]) return [0, 1].map((k) => mix(b[k], b[k], 1, k, P)); const a = G[L[i - 1][1]](T, c), u = sm(L[i][0] - (L[i][2] ?? 0.3), L[i][0], T); return [0, 1].map((k) => mix(a[k], b[k], u, k, P)); }
/** a chain of [arrival time, seconds, spec] for ONE hand */
const chain = (L, T, k, P) => { const i = pickI(L.map((q) => [q[0], 0, q[1]]), T), s = (q) => (typeof q === 'function' ? q(T) : q); if (!i || T >= L[i][0]) return mix(s(L[i][2]), s(L[i][2]), 1, k, P); return mix(s(L[i - 1][2]), s(L[i][2]), sm(L[i][0] - L[i][1], L[i][0], T), k, P); };

const clasp = (T, c, off = 0, curl = 0.72) => ({ w: J(T).add(V(off * CAM(T).r[0], 0, off * CAM(T).r[2])).addScaledVector(c.person.toCam, 0.05), curl, far: true, f: V(0, -0.5, 0).addScaledVector(V(...CAM(T).r), off > 0 ? -1 : 1) });
const idle = (T, c, k) => G.rest(T, c)[k];
function you(T, c) {
  const P = c.person, x = c.x, z = c.z, m = mem(T);
  if (m === 'cart') { const free = idle(T, c, 1); return [chain([[0, 0.1, (t) => clasp(t, c, 0.022)], [EV.slip + 0.05, 0.12, { w: V(-1.66, 0.55, 1.72), curl: 0.02, far: true }], [EV.slip + 0.45, 0.3, { w: V(-1.6, 0.6, 1.74), curl: 0.0, far: true }], [EV.grab, 0.2, (t) => ({ ...clasp(t, c, 0.026), curl: 0.85 })]], T, 0, P), chain([[0, 0.1, free], [EV.slip + 0.3, 0.2, { p: [0.26, 1.04, 0.14], curl: 0.05 }], [24.5, 0.4, free]], T, 1, P)]; }
  if (m === 'gate') return [mix(clasp(T, c, 0.03, 0.12), clasp(T, c, 0.03, 0.8), sm(EV.give, EV.close, T), 0, P), mix(idle(T, c, 1), idle(T, c, 1), 1, 1, P)];
  const k = T < 44.8 ? sideOf(T, x, z) : 1, h = [null, null];
  if (T < EV.fling - 0.05) { const lift = 0.06 * sm(3.5, 3.9, T) * (1 - sm(4.9, 5.2, T)), a = clasp(T, c, k ? -0.024 : 0.024, lerp(0.7, 0.85, sm(EV.tight, EV.tight + 0.2, T))); a.w.y += lift; h[k] = mix(a, a, 1, k, P); const o = 1 - k, sg = o ? 1 : -1; const FREE = [[0, 0.1, (t) => idle(t, c, o)], [8.95, 0.3, { p: [sg * 0.36, 1.0, 0.12], curl: 0.05 }], [9.5, 0.25, (t) => idle(t, c, o)], [11.35, 0.18, { p: [sg * 0.27, 1.06, 0.14], curl: 0.05 }], [W(47) + 0.05, 0.3, { p: [sg * 0.03, 0.87, 0.13], curl: 0.2 }], [15.4, 0.4, (t) => idle(t, c, o)], [33.3, 0.25, { p: [sg * 0.27, 1.02, 0.14], curl: 0.05 }], [35.2, 0.4, { p: [sg * 0.05, 0.9, 0.14], curl: 0.4 }], [EV.tight + 0.15, 0.2, { p: [sg * 0.27, 1.12, 0.14], curl: 0.02 }]]; h[o] = chain(FREE, T, o, P); return h; }
  // torn loose: the orange hand (left in the picture) flies up; the clean one is taken
  h[0] = chain([[0, 0.1, (t) => clasp(t, c, 0.024, 0.85)], [EV.fling + 0.2, 0.25, { p: [-0.33, 1.4, 0.14], curl: 0.02 }], [44.2, 0.6, { p: [-0.27, 1.04, 0.14], curl: 0.1 }], [45.4, 0.5, { p: [-0.21, 0.72, 0.08], curl: 0.6 }], [47.1, 0.4, { p: [-0.2, 0.78, 0.08], curl: 0.8 }], [47.7, 0.4, (t) => idle(t, c, 0)], [49.45, 0.3, { p: [-0.34, 1.28, 0.14], curl: 0.2 }], [W(194) + 0.15, 0.32, { w: V(...PALM), curl: 0.0, f: V(-0.05, 1, 0.12), far: true }], [EV.kneel, 0.2, { w: V(...PALM), curl: 0.0, f: V(-0.05, 1, 0.12), far: true }], [EV.kneel + 0.68, 0.6, { w: V(...PALM2), curl: 0.02, f: V(0.45, 0.62, 0.3), far: true }], [EV.rise, 0.2, { w: V(...PALM2), curl: 0.02, f: V(0.45, 0.62, 0.3), far: true }], [EV.rise + 0.65, 0.55, { p: [-0.26, 1.0, 0.14], curl: 0.15 }], [58.4, 0.6, { p: [-0.22, 0.86, 0.1], curl: 0.3 }], [59.9, 0.5, (t) => idle(t, c, 0)]], T, 0, P);
  h[1] = chain([[0, 0.1, (t) => idle(t, c, 1)], [EV.fling + 0.25, 0.25, { p: [0.29, 1.12, 0.14], curl: 0.03 }], [44.4, 0.5, { p: [0.21, 0.78, 0.08], curl: 0.4 }], [EV.take2 + 0.05, 0.3, (t) => clasp(t, c, -0.024, 0.3)], [EV.warm, 0.4, (t) => clasp(t, c, -0.024, 0.72)]], T, 1, P);
  return h;
}
/** fists in the eyes, seen from behind: the arms go round to the face */
const behindEyes = (T) => [{ p: [-0.17, 1.3 + 0.018 * wob(T, 11), -0.14], curl: 0.92, f: V(0.4, 1, 0) }, { p: [0.17, 1.3 - 0.018 * wob(T, 11), -0.14], curl: 0.92, f: V(-0.4, 1, 0) }];
function bittu(T, c) {
  const P = c.person, m = mem(T);
  if (m === 'gate') return [mix(idle(T, c, 0), idle(T, c, 0), 1, 0, P), mix(clasp(T, c, -0.026, 0.15), clasp(T, c, -0.026, 0.6), sm(EV.give, EV.close, T), 1, P)];
  if (m === 'cart') return [chain([[0, 0.1, { p: [-0.3, 1.1, 0.16], curl: 0.05, f: V(-0.3, 1, 0) }], [EV.take, 0.35, { w: V(...GIVE), curl: 0.9, far: true }], [EV.take + 0.55, 0.45, { p: [-0.27, 0.86, 0.16], curl: 0.92, f: V(-0.15, 1, 0) }]], T, 0, P), chain([[0, 0.1, (t) => clasp(t, c, -0.022, 0.6)], [EV.slip + 0.05, 0.12, { w: V(-1.74, 0.5, 1.86), curl: 0.02, far: true }], [EV.slip + 0.5, 0.35, { w: V(-1.72, 0.52, 1.98), curl: 0.02, far: true }], [EV.grab, 0.2, (t) => ({ ...clasp(t, c, -0.026), curl: 0.6 })]], T, 1, P)];
  if (T > 46) { const a = { p: [-0.2, 0.86, 0.1], curl: 0.6 }, e = behindEyes(T, c), u = sm(57.9, 58.3, T); return [0, 1].map((k) => mix(k ? idle(T, c, 1) : a, e[k], u, k, P)); }
  const GH = (t) => golaHand(t);
  if (T < EV.turn) return [mix(clasp(T, c, 0.026, 0.6), clasp(T, c, 0.026, 0.6), 1, 0, P), chain([[0, 0.1, GH], [EV.gola - 0.02, 0.1, GH], [EV.gola + 0.12, 0.13, { p: [0.12, 0.82, 0.2], curl: 0.03, f: V(0.3, -0.4, 0.9) }], [28.5, 0.2, { p: [0.16, 0.86, 0.2], curl: 0.05, f: V(0, 1, 0.2) }], [EV.clasp, 0.45, (t) => ({ ...clasp(t, c, 0.012), w: J(t).add(V(0.0, 0.032, 0.085)), curl: 0.35 })]], T, 1, P)];
  const k = T < TF ? 0 : 1, o = 1 - k, h = [null, null], tail = (t) => { const y = c.you; return { w: y.at(k ? -0.1 : 0.1, 0.66, k ? -0.02 : 0.05), curl: 0.9, far: true }; };
  if (T < EV.fling) { h[k] = mix(clasp(T, c, k ? -0.024 : 0.024, 0.8), clasp(T, c, k ? -0.024 : 0.024, 0.8), 1, k, P); h[o] = chain([[0, 0.1, (t) => idle(t, c, o)], [30.6, 0.4, (t) => ({ p: [(o ? 1 : -1) * 0.24, 0.9 + 0.03 * wob(t, 8), 0.12], curl: 0.1 })], [33.3, 0.4, (t) => { const q = tail(t); return { w: q.w.lerp(P.at((o ? 1 : -1) * 0.05, 0.84, 0.16), 0.5), curl: 0.9 }; }], [EV.tight + 0.1, 0.25, (t) => ({ ...clasp(t, c, k ? -0.03 : 0.03, 0.8), w: J(t).add(V(0, 0.035, 0)).addScaledVector(P.toCam, 0.08) })]], T, o, P); return h; }
  const beg = (k2) => ({ p: [(k2 ? 1 : -1) * 0.1 + 0.2, 1.02 + 0.03 * wob(T, 9, k2), 0.2], curl: 0.02 }), u = sm(EV.fling, EV.fling + 0.3, T); return [0, 1].map((k2) => mix(k2 === k ? clasp(T, c, -0.024, 0.6) : { p: [-0.1, 0.9, 0.16], curl: 0.3 }, beg(k2), u, k2, P));
}
/** the hand with the gola: at the chest, at the lips, sinking */
export const golaHand = (T) => { const lick = Math.max(sm(0.5, 1.0, T) * (1 - sm(1.4, 1.8, T)), sm(2.6, 2.9, T) * (1 - sm(3.3, 3.6, T)), sm(6, 6.4, T) * (1 - sm(7.6, 8, T)), sm(9.3, 9.6, T)), stop = sm(11.2, 11.5, T), low = sm(16.2, 18.9, T), a = lick * (1 - stop); return { p: [lerp(lerp(0.22, 0.12, a), 0.05, low), lerp(lerp(0.9, 1.02, a), 0.9, low) - 0.02 * stop, lerp(0.16, 0.21, a + low * (1 - a))], curl: 0.94, f: V(0, 1, 0.1) }; };
function other(T, c) {
  const P = c.person, m = mem(T); if (m) return m === 'gate' ? G.pin(T, c).map((q, k) => mix(q, q, 1, k, P)) : G.back(T, c).map((q, k) => mix(q, q, 1, k, P));
  const e = (k) => (t) => behindEyes(t, c)[k], side = (k) => (t) => idle(t, c, k);
  return [chain([[0, 0.1, e(0)], [W(128) + 0.02, 0.0001, { p: [-0.135, 1.33, 0.06], curl: 0.92, f: V(0.4, 1, 0) }], [W(128) + 0.55, 0.42, side(0)], [W(142) - 0.1, 0.35, () => { const j = V(...joint(T)), q = P.at(-0.12, 0.96, 0.05), d = j.sub(q).normalize(); return { w: q.addScaledVector(d, 0.3), each: ONE, f: d }; }], [38.6, 0.4, side(0)], [EV.take2, 0.3, (t) => clasp(t, c, 0.026, 0.65)]], T, 0, P),
    chain([[0, 0.1, e(1)], [W(128) + 0.02, 0.0001, { p: [0.135, 1.33, 0.06], curl: 0.92, f: V(-0.4, 1, 0) }], [W(128) + 0.5, 0.42, { p: [0.12, 1.0, 0.14], curl: 0.7 }], [36.4, 0.4, side(1)], [58.98, 0.4, (t) => ({ ...clasp(t, c, -0.012), w: J(t).add(V(-0.012, 0.036, 0.075)), curl: 0.55, f: V(-1, -0.35, 0.1) })], [59.8, 0.2, (t) => ({ ...clasp(t, c, -0.012), w: J(t).add(V(-0.012, 0.036, 0.075)), curl: 0.55, f: V(-1, -0.35, 0.1) })], [60.2, 0.4, side(1)]], T, 1, P)];
}
function maa(T, c) { const P = c.person, j = V(...JGATE), tc = P.toCam, u = sm(EV.give + 0.05, EV.close, T), press = 0.008 * Math.max(0, wob(T, 9)) * sm(27.1, 27.2, T); return [mix({ w: j.clone().add(V(0, -0.045, 0)).addScaledVector(tc, 0.0), curl: 0.15, far: true, f: V(-0.6, 0.1, 0) }, { w: j.clone().add(V(0.02, -0.042, 0)).addScaledVector(tc, 0.03), curl: 0.6, far: true, f: V(-0.8, 0.3, 0) }, u, 0, P), mix({ p: [0.16, 0.94, 0.16], curl: 0.1 }, { w: j.clone().add(V(-0.02, 0.042 - press, 0)).addScaledVector(tc, 0.095), curl: 0.5, far: true, f: V(0.9, -0.35, 0) }, u, 1, P)]; }
const SEQ = {
  vol: [[0, 'write'], [5.0, 'call', 0.3], [8.8, 'write', 0.5], [46.9, 'tick', 0.4], [49.2, 'write', 0.5], [57.8, 'call', 0.4]], vendor: [[0, 'serve']], sweet: [[0, 'serve'], [1.6, 'call', 0.4], [4.8, 'serve', 0.4], [29.8, 'hips', 0.4], [48, 'serve', 0.4]], bangle: [[0, 'sort']], redw: [[0, 'baby'], [41, 'babyClose', 0.1], [54.8, 'baby', 0.1]], farmer: [[0, 'sack']], oldm: [[0, 'stick']], balloon: [[0, 'strings']], skym: [[0, 'shoes']],
  blueg: [[0, 'giggle'], [29.6, 'hold', 0.4], [33.4, 'cheeks', 0.4], [42.3, 'shock', 0.2], [46, 'giggle', 0.6]], orangeg: [[0, 'hold'], [2.0, 'point', 0.4], [5, 'giggle', 0.4], [30, 'hold', 0.4], [42.4, 'cheeks', 0.25], [47, 'hold', 0.5]],
};

// ================================================================ faces: [time, face, marks]
const tn = (turn, o) => ({ turn, ...o }), f1 = (t) => ({ fear: 1, turn: t }), f2 = (t) => ({ fear: 2, turn: t });
export const FACE = {
  you: [[0, 'kind', tn(0.1)], [0.3, 'happy', tn(0.2)], [EV.stop, 'oh', tn(-0.3)], [1.8, 'amused', tn(-0.2)], [EV.gone, 'surprised', tn(0)], [3.3, 'downSoft', tn(0.4)], [4.1, 'happy', tn(0.42)], [8.4, 'laugh', tn(0.35)], [9.5, 'hm', tn(-0.3)], [10.4, 'oh', tn(-0.35)], [11.2, 'surprised', tn(-0.3)], [12.0, 'worried', tn(-0.2)], [W(46), 'worried', tn(0)], [W(49), 'oh', f1(0)], [W(52), 'slideD', f1(0.42)], [15.4, 'uneasy', f1(0.4)],
    [19.95, 'happy', tn(-0.3)], [W(77), 'surprised', tn(-0.3)], [22.2, 'worried', tn(-0.42)], [EV.slip, 'stare', tn(-0.42)], [EV.grab + 0.1, 'relief', tn(-0.2)], [25.4, 'rolled', tn(-0.3)], [26.4, 'amused', tn(-0.3)],
    [28.2, 'dread', f1(0.35)], [29.6, 'uneasy', f1(-0.2)], [W(116), 'dread', f1(-0.42)], [30.7, 'uneasy', f1(0.42)], [W(122) + 0.2, 'worried', f1(-0.42)], [32.5, 'oh', tn(0.42)], [33.2, 'frozen', f1(0.42)], [W(134), 'dread', f2(-0.42)], [W(136), 'horror', f2(0.42)], [36.3, 'dread', f2(0.4)], [36.9, 'down', f2(-0.3)], [38.1, 'uneasy', f2(-0.42)], [EV.tight, 'horror', f2(-0.42)], [40.6, 'dread', f2(-0.42)], [EV.fling - 0.1, 'shriek', f2(-0.35)], [43.1, 'breathless', f1(-0.42)], [44.6, 'worried', tn(0.3)], [EV.take2, 'surprised', tn(0.42)], [46.2, 'down', tn(0.4)], [EV.warm, 'relief', tn(0.35)], [48.4, 'happy', tn(0.35)], [49.5, 'amused', tn(-0.3)], [EV.palm + 0.05, 'oh', tn(-0.4)], [50.6, 'down', tn(-0.4)], [W(198), 'worried', tn(-0.4)], [EV.kneel, 'down', f1(0.2)], [W(204), 'dread', f2(0.2)], [54.2, 'horror', f2(0.1)], [54.95, 'brim', f2(-0.42)], [55.75, 'dread', f2(-0.1)], [56.4, 'slideD', f2(0.42)], [58.0, 'horror', f2(0.42)], [59.2, 'brim', f2(0.4)], [60.53, 'uneasy', f1(0.2)], [60.63, 'kind', tn(0.1)]],
  bittu: [[0, 'grinG', tn(0.1)], [0.9, 'lick', tn(0.1)], [1.6, 'grinG', tn(-0.3)], [2.7, 'lick', tn(0.2)], [3.5, 'grinG', tn(-0.4)], [4.1, 'glee', tn(-0.42)], [8.7, 'glee', tn(-0.4)], [9.5, 'hm', tn(-0.42)], [10.4, 'still', tn(-0.42)], [11.2, 'stare', tn(-0.42)], [15.4, 'stare', tn(-0.3)], [W(60), 'still', tn(-0.42)], [17.6, 'stare', tn(-0.42)], [EV.gola, 'stare', tn(-0.2)],
    [19.95, 'grinG', tn(-0.42)], [EV.take, 'glee', tn(-0.3)], [21.3, 'surprised', tn(0.2)], [22.2, 'worried', tn(0.42)], [25.4, 'glee', tn(0.3)], [26.4, 'grinG', tn(0.42)],
    [28.2, 'terrorK', tn(-0.4)], [EV.turn, 'begM', tn(0.3)], [30.4, 'begM', tn(0.42)], [32.7, 'terrorK', tn(0.42)], [34.5, 'dread', tn(0.42)], [36.8, 'begM', tn(0.42)], [38.4, 'begM', tn(0.42)], [41.35, 'brim', tn(0.42)], [EV.fling + 0.1, 'sobbing', tn(0.42)], [54, 'worried', tn(0.3)], [57.9, 'cry', tn(0)]],
  other: [[0, 'cry', tn(0)], [19.9, 'still', tn(0)], [28.2, 'cry', tn(0)], [W(128), 'brim', tn(-0.42)], [35.9, 'askM', tn(-0.42)], [38.1, 'askM', tn(-0.42)], [40, 'it', tn(-0.42)], [43.5, 'kind', tn(-0.3)], [46.0, 'happy', tn(-0.4)], [48.5, 'kind', tn(-0.4)], [50, 'it', tn(-0.4)], [55.6, 'it', tn(-0.3)], [57.0, 'itWide', tn(-0.12)], [60.3, 'it', tn(-0.1)]],
  maa: [[0, 'kind', tn(0.3)]], vol: [[0, 'busyH', tn(0.2)], [5.0, 'callM', tn(0.35)], [8.6, 'pity', tn(0.4)], [10, 'busyH', tn(-0.2)], [46.9, 'happy', tn(0.4)], [49.4, 'busyH', tn(-0.2)], [57.6, 'pity', tn(0.35)]],
  vendor: [[0, 'cheery', tn(0.3)], [21.5, 'surprised', tn(0.3)], [23.4, 'pity', tn(0.3)]], sweet: [[0, 'happy', tn(0.3)], [1.5, 'cheery', tn(0.3)], [4.8, 'happy', tn(0.3)], [29.9, 'puzzledS', tn(0.4)], [42.2, 'surprised', tn(0.4)], [47, 'happy', tn(0.3)]], bangle: [[0, 'busyH', tn(0.2)], [29.4, 'kind', tn(0.3)], [31, 'busyH', tn(0.2)], [48.4, 'kind', tn(0.3)], [51, 'busyH', tn(0.1)]],
  redw: [[0, 'pity', tn(0.3)], [9, 'kind', tn(-0.2)], [20, 'worried', tn(0.2)], [41, 'worried', tn(-0.3)], [54, 'pity', tn(0.3)]], farmer: [[0, 'tired', tn(0.3)], [20, 'cross', tn(0.3)], [41, 'cross', tn(-0.3)]], oldm: [[0, 'pity', tn(-0.4)], [9, 'sad', tn(-0.4)], [44, 'relief', tn(-0.4)], [54, 'pity', tn(-0.4)]], balloon: [[0, 'cheery', tn(-0.2)]], skym: [[0, 'happy', tn(0.1)], [41, 'surprised', tn(-0.2)]], tiny: [[0, 'laugh', tn(0.1)], [22, 'glee', tn(0.1)]],
  blueg: [[0, 'laugh', tn(0.3)], [29.6, 'amused', tn(0.4)], [32.6, 'puzzledS', tn(0.42)], [33.6, 'uneasy', tn(0.42)], [42.2, 'surprised', tn(0.3)], [45.5, 'worried', tn(0.3)], [48, 'laugh', tn(0.2)]], orangeg: [[0, 'happy', tn(-0.3)], [2, 'laugh', tn(-0.3)], [30, 'puzzledS', tn(0.4)], [33.8, 'worried', tn(0.42)], [42.3, 'surprised', tn(0.3)], [45.5, 'worried', tn(0.2)], [48, 'happy', tn(-0.3)]],
};
const say = (a, b, A, O, X) => ({ a: W(a) - 0.02, b: WE(b) + 0.05, w: [a, b], A, O, X });
export const SAY = { vol: [say(18, 28, 'callA', 'callO', 'callM')], maa: [say(101, 108, 'kindA', 'kindO', 'kind')], bittu: [say(122, 125, 'begA', 'begO', 'begM'), say(156, 159, 'begA', 'begO', 'begM')], other: [say(141, 147, 'askA', 'askO', 'askM'), say(217, 224, 'itA', 'itO', 'itWide')] };
for (const k in SAY) for (const s of SAY[k]) s.keys = lipKeys(WORDS, s.w[0], s.w[1], { open: s.A, shut: s.X });
const pick = (L, T) => { let k = L[0]; for (const q of L) if (q[0] <= T) k = q; else break; return k; };
export function faceOf(who, T) {
  const f = pick(FACE[who], T); let e = f[1], m = f[2]; if (e === 'cry' && Math.floor(T * 8) % 2) e = 'cry2'; if (e === 'cry' || e === 'cry2') m = { ...m, tears: 1 };
  // Bittu's lips: orange from his first bite on; clean before it
  if (who === 'bittu') m = { ...m, lips: mem(T) === 'gate' || (mem(T) === 'cart' && T < EV.take + 0.8) ? 0 : 1 };
  for (const s of SAY[who] || []) if (T >= s.a && T < s.b) return [pick(s.keys, T)[1], m]; return [e, m];
}
void GOLA; void exAt; void kneel;
