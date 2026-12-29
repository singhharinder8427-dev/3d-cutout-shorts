// Who does what, when: every place, hand, face and turn of the head on film time (storyboard.md). The pictures are drawn in scene.js.
import { V } from './base.js';
import { clamp01, END, EV, FIREY, ghostOff, ghostR, lerp, MUTE, NAMES, place, polar, R, ring, SIZE, sm, track, turn, W, WE } from './time.js';
import WORDS from './words.js';
export const BEAT = END / 130;                                   // the drum: 130 beats, so the film's end meets its beginning
// ================================================================ planted feet for anybody, whatever way they move: a foot stays where it is until the body has left it behind
const FPS = 30, N = Math.round(END * FPS);
const PATHS = {};
/** path(T) -> [x, z]; side(T) -> unit vector from the left foot to the right. Worked out once for the whole film, always the same. */
export function walker(name, path, side, { gap = 0.075, lift = 0.07, t0 = 0, t1 = END, warm = 2 } = {}) {
  const f0 = Math.round((t0 - warm) * FPS), n = Math.round((t1 - t0 + warm) * FPS) + 2, want = (k, i) => { const T = (f0 + i) / FPS, TT = T < 0 ? T + END : T, [x, z] = path(T < t0 && t0 > 0 ? t0 : TT), [sx, sz] = side(TT); return [x + sx * gap * k, z + sz * gap * k]; };
  const F = [-1, 1].map((k) => ({ k, p: want(k, 0), from: null, i0: 0, d: 1 })), out = new Float32Array(n * 6); let falls = [];
  for (let i = 0; i < n; i++) {
    for (const f of F) if (f.from && i >= f.i0 + f.d) { f.p = f.to; f.from = null; falls.push({ t: (f0 + i) / FPS, x: f.p[0], z: f.p[1] }); }
    if (!F.some((f) => f.from)) { let best = null, bd = 0; for (const f of F) { const q = want(f.k, Math.min(n - 1, i)), d = Math.hypot(q[0] - f.p[0], q[1] - f.p[1]); if (d > bd) { bd = d; best = f; } } const a = want(1, i), b = want(1, Math.min(n - 1, i + 3)), v = Math.hypot(a[0] - b[0], a[1] - b[1]) * 10; if (bd > (v > 0.12 ? 0.13 : 0.06)) { const d = Math.max(4, Math.round((v > 1.2 ? 0.13 : v > 0.7 ? 0.2 : 0.27) * FPS)); best.from = best.p; best.i0 = i; best.d = d; const j = Math.min(n - 1, i + d + Math.round(d * 0.5)), T1 = (f0 + j) / FPS, [sx, sz] = side(T1 < 0 ? T1 + END : T1 % END), ot = F.find((f) => f !== best), to = want(best.k, j), gapNow = ((to[0] - ot.p[0]) * sx + (to[1] - ot.p[1]) * sz) * best.k; if (gapNow < gap * 1.35) { const m = (gap * 1.35 - gapNow) * best.k; to[0] += sx * m; to[1] += sz * m; } best.to = to; } }
    F.forEach((f, j) => { let [x, z] = f.p, y = 0; if (f.from) { const u = clamp01((i - f.i0) / f.d), e = u * u * (3 - 2 * u); x = lerp(f.from[0], f.to[0], e); z = lerp(f.from[1], f.to[1], e); y = lift * Math.sin(Math.PI * u); } out.set([x, y, z], i * 6 + j * 3); });
  }
  const at = (T) => { const q = Math.min(n - 1.001, Math.max(0, T * FPS - f0)), i = Math.floor(q), u = q - i, g = (o) => lerp(out[i * 6 + o], out[i * 6 + 6 + o], u); return [[g(0), g(1), g(2)], [g(3), g(4), g(5)]]; }; at.falls = falls.filter((e) => e.t >= t0 && e.t < t1); PATHS[name] = at; return at;
}
const RING = Object.fromEntries(NAMES.map((n) => [n, walker(n, (T) => { const p = place(n, T); return [p.x, p.z]; }, (T) => { const p = place(n, T), r = Math.hypot(p.x, p.z); return [p.z / r, -p.x / r]; })]));
export const falls = () => PATHS;
export const feetOf = (n, T) => RING[n](T);
// ================================================================ the memory at the gate: places in the turning frame (u, v), the ring stands at 270 there
const at270 = (u, v) => turn(35, u, v);
const B0 = [-0.1, 4.95], babaUV = (T) => { const a = sm(EV.bye - 0.1, EV.bye + 2.3, T); return [lerp(B0[0], 1.0, sm(EV.bye - 0.1, EV.bye + 1.1, T)), lerp(B0[1], 8.6, a * a * 0.35 + a * 0.65)]; };
const you0UV = (T) => { const b = sm(EV.shut - 0.85, EV.shut - 0.05, T), b2 = sm(EV.shut + 0.08, EV.shut + 0.62, T); const e = sm(33.3, 34.1, T); return [lerp(lerp(2.05, 0.46, e), 0.68, b), lerp(lerp(lerp(lerp(3.55, 3.92, e), 3.74, sm(34.15, 34.8, T)), 4.5, b), 3.8, b2)]; }, dadi0UV = (T) => { const g = sm(36.25, 37.9, T); const e = sm(33.45, 34.6, T); return [lerp(lerp(-2.05, -0.52, e), -1.9, g), lerp(lerp(3.55, 3.78, e), 3.5, g)]; };
const MEM = { you0: walker('you0', (T) => at270(...you0UV(T)), () => [0, 1], { t0: 33.0, t1: 42.35 }), dadi0: walker('dadi0', (T) => at270(...dadi0UV(T)), () => [0, 1], { t0: 33.0, t1: 42.35 }), baba: walker('baba', (T) => at270(...babaUV(T)), () => [0, 1], { t0: 33.0, t1: 42.35 }) };
export const memPlace = (n, T) => { const [x, z] = at270(...{ you0: you0UV, dadi0: dadi0UV, baba: babaUV }[n](T)); return { x, z }; }, memFeet = (n, T) => { const F = MEM[n](T); if (n !== 'dadi0' || T < 36.6) return F; const u = sm(36.6, 36.85, T), q = memPlace(n, T); return F.map(([x, y, z], i) => [lerp(x, q.x, u), y, lerp(z, q.z - 0.06 + 0.12 * i, u)]); };          // she is stepping out of the picture: her last foot does not stay behind in it
export const memShow = (n, T) => T > 33.3 && T < 42.35 && (n !== 'dadi0' || T < 38.4);
/** the free edge of a gate leaf (hinges at z = -+0.95 of x -4.4, leaves swing out into the lane) */
export const leafEdge = (g, sd, y) => { const a = 1.75 * g; return V(-4.42 - 0.95 * Math.sin(a) * 0.96, y, sd * (0.95 - 0.95 * Math.cos(a) * 0.96)); };
// ================================================================ faces
const singUntil = { you: 8.4, ...MUTE }, PH = { you: 0, dadi: 0.7, dada: 1.3, papa: 0.3, mummy: 1.9, chacha: 0.5, chachi: 2.3, bua: 1.1, fufa: 2.8, guddi: 0.9, mini: 1.6 };
export const sings = (n, T) => (n === 'you' ? T < 8.4 || T > 64.35 : T < singUntil[n] || T > EV.sing + 0.12 * PH[n]);
const song = (n, T) => ['singA', 'singO', 'singA', 'singM'][Math.floor((T / BEAT + PH[n]) * 1.0) % 4];
/** lips on the words somebody says: A open, O round, X shut */
const SAYS = { bua: [[65, 74]], dadi: [[83, 87]], you0: [[140, 143]], you: [[205, 208]] }, LIPS = { bua: ['tellA', 'tellO', 'tell'], dadi: ['kindA', 'kindO', 'kind'], you0: ['jokeA', 'jokeO', 'joke'], you: ['lostA', 'lostO', 'lost'] };
export function mouthOf(ranges, T) { for (const [a, b] of ranges) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (T < w.start || T >= w.end + 0.03) continue; const t = T - w.start, first = w.w.replace(/["']/g, '')[0]; if ('मबपभ'.includes(first) && t < 0.07) return 2; if (T > w.end - 0.05) return 2; const k = Math.floor(t / 0.1); return k % 3 === 2 ? 1 : k % 3 === 1 && w.end - w.start > 0.3 ? 2 : 0; } return -1; }
const lips = (n, T) => { const k = mouthOf(SAYS[n] || [], T); return k < 0 ? null : LIPS[n][k]; };
const pick = (l, T) => { let k = l[0]; for (const q of l) if (q[0] <= T) k = q; else break; return k; };
const FACE = {
  you: [[8.4, 'singM'], [9.2, 'askNone'], [9.55, 'peer'], [10.1, 'smoke'], [10.55, 'cough'], [10.85, 'smoke'], [11.25, 'shrugOff'], [12.6, 'singM'], [15.2, 'askNone'], [16.6, 'peer'], [18.3, 'askNone'], [19.1, 'joke'], [20.2, 'peer'], [20.75, 'scared'], [22.8, 'surprised'], [23.4, 'scared'], [24.7, 'sideways'], [27.9, 'scared'], [41.5, 'sinks'], [42.45, 'scared'], [43.4, 'gulp', 1], [44.62, 'sideFear', 1], [45.1, 'offerX', 1], [47.8, 'peek1', 1], [48.7, 'gulp', 1], [49.6, 'surprised'], [50.3, 'count'], [53.0, 'sigh'], [53.75, 'phew'], [54.9, 'askNone'], [55.4, 'gulp', 1], [56.4, 'dread', 1], [57.05, 'breathless', 2], [58.15, 'shriek', 2], [58.95, 'lost', 2], [60.3, 'dread', 2], [60.95, 'glance', 2], [61.6, 'frozenT', 2], [64.0, 'frozenT', 1], [64.2, 'sideways', 0], [64.35, 'singA']],
  bua: [[EV.buaStop, 'mute'], [EV.buaStop + 0.35, 'dread', 1], [18.6, 'tell', 1], [21.2, 'scared', 1], [30.4, 'dread', 1]],
  chacha: [[EV.chachaStop, 'mute'], [15.45, 'gulp', 1], [16.4, 'scared', 1], [30.6, 'angryS', 1]],
  dadi: [[22.55, 'surprised'], [23.0, 'kind'], [MUTE.dadi, 'mute'], [30.55, 'sad'], [30.8, 'sinks']], dada: [[MUTE.dada, 'mute'], [30.95, 'frown2'], [31.3, 'angryS']], papa: [[MUTE.papa, 'mute'], [30.7, 'gulp'], [31.05, 'stareAt']], mummy: [[MUTE.mummy, 'mute'], [30.0, 'sees2'], [30.8, 'weepy']], chachi: [[MUTE.chachi, 'mute'], [30.8, 'scared'], [31.2, 'scared']], fufa: [[MUTE.fufa, 'mute'], [30.3, 'gulp'], [30.95, 'shiverS']], guddi: [[MUTE.guddi, 'mute'], [30.25, 'scared'], [30.9, 'stareO']], mini: [[MUTE.mini, 'mute'], [29.85, 'weepy'], [31.0, 'weepy']],
  you0: [[32, 'singM'], [34.2, 'joke'], [35.9, 'sly'], [37.0, 'sly'], [37.6, 'joy'], [38.7, 'joke'], [39.75, 'joke'], [40.6, 'shrugOff']], dadi0: [[32, 'kind'], [35.9, 'joy'], [36.4, 'kind']], baba: [[32, 'proud'], [35.0, 'hopeful'], [37.7, 'hopeful'], [39.0, 'letdown'], [39.5, 'blessing']],
};
/** { expr, fear } */
export function faceOf(n, T) { const l = lips(n, T); if (l) return { expr: l, fear: n === 'you' ? 2 : n === 'bua' ? 1 : 0 }; if (SIZE[n] && NAMES.includes(n) && sings(n, T) && !(n === 'dadi' && T > 22.5 && T < 24.7) && !(n === 'bua' && T > 6.0 && T < 7.7)) return { expr: song(n, T), fear: 0 }; if (n === 'bua' && T < 8) return { expr: T < 6.55 ? 'singM' : T < 7.15 ? 'askNone' : 'shrugOff', fear: 0 }; if (n === 'baba' && T < 35.0) return { expr: ['proud', 'joy'][Math.floor(T / BEAT) % 2], fear: 0 }; if (n === 'you' && T > 50.3 && T < 53.0) return { expr: Math.floor(T * 6) % 2 ? 'countA' : 'count', fear: 0 }; const k = pick(FACE[n], T); return { expr: k[1], fear: k[2] || 0 }; }
/** where a face looks, in the world */
export function gaze(n, T) {
  const P = (m) => { const p = place(m, T); return [p.x, p.z]; }, me = NAMES.includes(n) ? P(n) : null, him = polar(180 + ring(T) + ghostOff(T), 4.2);
  if (n === 'you0') return T < 33.95 ? at270(0, 4.4) : T < 35.4 ? at270(0, 4.4) : T < 36.2 ? at270(...dadi0UV(T)) : T < 39.85 ? at270(-0.5, 3.1) : T > 40.4 ? at270(0.3, 9) : at270(...babaUV(T)); if (n === 'dadi0') return T < 36.3 ? at270(0.6, 4.2) : at270(-3, 3.2); if (n === 'baba') return T < EV.bye - 0.1 ? at270(0.35, 3.4) : at270(1.4, 12);
  if (n === 'you') { if (T > 9.1 && T < 10.0) return him; if (T > 16.4 && T < 21.35) return P('bua'); if (T > 21.35 && T < 22.9) return polar(180 + ring(T) + 20, 9); if (T < 24.6 && T > 22.9) return P('dadi'); if (T > 55.3 && T < 56.9) return him; if (T > 50.3 && T < 51.9) return P(['bua', 'papa', 'chachi', 'fufa'][Math.min(3, Math.floor((T - 50.3) * 2.5))]); if (T > 51.9 && T < 53) return P(['dadi', 'chacha', 'dada'][Math.min(2, Math.floor((T - 51.9) * 2.8))]); return [0, 0]; }
  if (T > 30.3 + 0.09 * PH[n] * 3 && T < EV.sing) return P('you'); if (n === 'bua' && T > 5.7 && T < 7.2) return P('you'); if (n === 'bua' && T > 18.6 && T < 21.3) return P('you'); if (n === 'dadi' && T > 22.3 && T < 24.9) return P('you'); if (n === 'dadi' && T > 13 && T < 14.6) return [0, 0]; void me; return [0, 0];
}
// ================================================================ hands: spec per hand, on the card in metres at size 1 (z towards the front) or in the world
let TOW = null;                    // a point on this person's card -> the world (set for each call)
const mixS = (a, b, u) => { if (u <= 0) return a; if (u >= 1) return b; const o = { ...b, curl: lerp(a.curl ?? 0.4, b.curl ?? 0.4, u), each: u > 0.5 ? b.each : a.each, f: u > 0.5 ? b.f : a.f, far: a.far || b.far }; if (a.w || b.w) { const A = a.w || TOW(...a.p), B = b.w || TOW(...b.p); delete o.p; o.w = A.clone().lerp(B, u); } else o.p = a.p.map((v, i) => lerp(v, b.p[i] ?? 0.05, u)); return o; };
const p = (x, y, z = 0.12, curl = 0.35, o = {}) => ({ p: [x, y, z], curl, ...o }), shake = (T, k = 0.008) => k * Math.sin(T * 47) + 0.6 * k * Math.sin(T * 31 + 1);
const clapK = (n, T) => { const u = (T / BEAT + (n === 'fufa' ? 0.5 : 0.04 * PH[n])) % 1; return 1 - Math.exp(-(((u < 0.5 ? u : u - 1) / 0.17) ** 2)); };
const party = {
  clap: (n, T) => { const k = clapK(n, T), y = 0.8 + 0.02 * k; return [p(-0.03 - 0.15 * k, y, 0.2, 0.05), p(0.03 + 0.15 * k, y, 0.2, 0.05)]; },
  high: (n, T) => { const k = clapK(n, T), y = 1.42 + 0.06 * Math.sin(T * Math.PI / BEAT); return [p(-0.12 - 0.2 * k, y + 0.28, 0.08, 0.05), p(0.12 + 0.2 * k, y + 0.28, 0.08, 0.05)]; },
  arms: (n, T) => { const a = Math.sin(T * Math.PI / BEAT + PH[n]); return [p(-0.44, 1.16 + 0.14 * a, 0.08, 0.1), p(0.44, 1.16 - 0.14 * a, 0.08, 0.1)]; },
  hip: (n, T) => { const a = Math.sin(T * Math.PI / BEAT + PH[n]); return [p(-0.2, 0.7, 0.1, 0.6), p(0.36, 1.22 + 0.1 * a, 0.1, 0.1)]; },
};
const STYLE = { you: 'clap', dadi: 'clap', dada: 'hip', papa: 'clap', mummy: 'clap', chacha: 'arms', chachi: 'arms', bua: 'clap', fufa: 'clap', guddi: 'high', mini: 'high' };
const REST = [p(-0.19, 0.68, 0.06, 0.5), p(0.19, 0.68, 0.06, 0.5)];
export const NOTE0 = { u: 0.42, y: 0.98 };
/** the hand that holds the note out behind you: a point in the world, level with your hip, on his side */
export function offer(T) { const a = 180 + ring(T), [x, z] = polar(a - 15, R + 0.04); return V(x, 0.95 + shake(T, 0.006), z); }
export function handsOf(n, T, c) {
  TOW = (x, y, z = 0.05) => c[n].at(x, y, z);
  const free = () => { if (sings(n, T)) return party[STYLE[n]](n, T); const t0 = singUntil[n], fz = party[STYLE[n]](n, t0), u = sm(t0 + 0.9, t0 + 1.7, T); return [0, 1].map((i) => mixS(fz[i], REST[i], u)); };
  const seq = (base, list) => { let h = base; for (const [t, d, f] of list) { const u = sm(t - d, t, T); if (u > 0) { const q = f(); h = [0, 1].map((i) => (q[i] ? mixS(h[i], q[i], u) : h[i])); } } return h; };
  if (n === 'bua') return seq(free(), [[6.45, 0.45, () => [null, p(0.5, 0.86, 0.16, T > 6.55 ? 0.9 : 0.1)]], [7.4, 0.4, () => party.clap(n, T)], [EV.buaStop + 0.3, 0.25, () => [p(-0.24, 1.3, 0.14, 0.2), p(0.16, 0.86, 0.18, 0.6)]], [18.75, 0.4, () => [p(-0.1, 0.84 + shake(T), 0.2, 0.8), p(0.2, 1.12 + shake(T), 0.24, 0.1, { f: V(0, 1, 0) })]], [21.9, 0.5, () => [p(-0.06, 0.86 + shake(T), 0.2, 0.8), p(0.06, 0.86 + shake(T), 0.21, 0.8)]], [EV.sing + 0.1, 0.35, () => party.clap(n, T)]]);
  if (n === 'chacha') return seq(free(), [[15.9, 0.5, () => [p(-0.12, 0.98, 0.2, 0.3), p(0.14, 1.0, 0.2, 0.3)]], [30, 1, () => REST], [EV.sing + 0.1, 0.35, () => party.arms(n, T)]]);
  if (n === 'dadi' && (T < 1.1 || T > END - 1.4)) { const f = party.clap(n, T), low = p(0.36, 0.6, 0.02, 0.9), bag = p(-0.18, 0.74, 0.13, 0.7), up = p(0.3, 1.14, 0.3, 0.05); if (T > 5) { const u = sm(END - 1.35, END - 0.85, T); return [mixS(f[0], bag, u), mixS(f[1], low, u)]; } const u = sm(0.5, 1.05, T); return [mixS(bag, f[0], u), mixS(mixS(low, up, sm(0, 0.25, T)), f[1], u)]; }
  if (n === 'dadi') return seq(free(), [[EV.grab + 0.02, 0.28, () => [{ w: c.you.at(0.26, 0.76, 0.07), curl: 0.85, far: true }, null]], [24.75, 0.3, () => party.clap(n, T)], [31.1, 0.5, () => (T < EV.sing ? REST : party.clap(n, T))]]);
  if (n === 'mini') return seq(free(), [[29.8, 0.4, () => [p(-0.05, 0.98, 0.2, 0.6), p(0.05, 0.98, 0.2, 0.6)]], [EV.sing + 0.2, 0.35, () => party.high(n, T)]]);
  if (n === 'you') return seq(party.clap(n, T), [
    [6.2, 0.45, () => [p(-0.42, 0.84, 0.16, 0.1), null]], [7.2, 0.4, () => party.clap(n, T)], [9.3, 0.3, () => REST], [10.35, 0.3, () => [p(-0.12 + 0.02 * Math.sin(T * 26), 1.33, 0.3, 0.9), p(0.12 + 0.02 * Math.sin(T * 26), 1.33, 0.3, 0.9)]], [11.55, 0.35, () => party.clap(n, T)], [16.9, 0.4, () => REST], [18.95, 0.35, () => [p(-0.22, 1.12, 0.2, 0.1), null]], [21.3, 0.3, () => REST], [21.7, 0.3, () => [p(-0.26, 0.92 + 0.1 * Math.sin(T * 14), 0.1, 0.8), p(0.3, 0.8 + 0.06 * Math.sin(T * 14), 0.1, 0.7)]], [22.65, 0.25, () => [p(-0.2, 0.74, 0.1, 0.5), p(0.36, 0.73, 0.1, 0.3)]], [25.1, 0.4, () => [p(-0.05, 0.84, 0.2, 0.8), p(0.05, 0.84, 0.21, 0.8)]], [31.2, 0.5, () => [p(-0.05, 0.86 + shake(T), 0.2, 0.9), p(0.05, 0.86 + shake(T), 0.21, 0.9)]],
    [45.3, 0.22, () => [p(-0.1, 1.0 + shake(T), 0.22, 0.6), p(0.15, 0.62, 0.1, 0.9)]], [46.3, 0.4, () => [null, { w: offer(T), curl: T > EV.drop - 0.1 ? 0.15 : 0.75, far: true }]], [49.7, 0.4, () => [p(-0.08, 0.84, 0.2, 0.6), p(0.08, 0.84, 0.2, 0.6)]], [50.5, 0.3, () => [p(-0.16, 0.76, 0.14, 0.6), p(0.24, 1.04 + 0.05 * Math.abs(Math.sin(T * 9)), 0.26, 0, { each: [0, 1, 1, 1], f: V(0, 1, 0) })]], [53.7, 0.4, () => [p(-0.03, 0.88, 0.2, 0.1), p(0.05, 0.86, 0.22, 0.1)]], [55.3, 0.4, () => REST], [56.75, 0.35, () => [null, p(0.42, 1.36, 0.08, 0.05, { f: V(0.2, 1, 0) })]],
    [57.25, 0.25, () => [p(-0.42 + 0.14 * Math.sin(T * 13), 1.42, 0.08, 0.05), p(0.42 + 0.14 * Math.sin(T * 13), 1.42, 0.08, 0.05)]], [58.25, 0.22, () => [p(-0.29, 1.2 + shake(T), 0.24, 0.05, { f: V(0.1, 1, 0) }), p(0.29, 1.2 + shake(T), 0.24, 0.05, { f: V(-0.1, 1, 0) })]], [61.3, 0.5, () => [p(-0.07, 0.92 + shake(T), 0.21, 0.7), p(0.07, 0.92 + shake(T), 0.22, 0.7)]], [64.5, 0.4, () => party.clap(n, T)]]);
  if (n === 'you0') { const leaf = (y) => leafEdge(sm(EV.open, EV.open + 0.85, T) * (1 - sm(EV.shut, EV.shut + 0.7, T)), 1, y).add(V(0.05, 0, 0.04)); return seq([p(-0.2, 0.7, 0.1), p(0.2, 0.7, 0.1)], [[34.0, 0.25, () => [null, { w: leaf(0.95), curl: 0.05, far: true }]], [35.0, 0.35, () => REST], [35.62, 0.4, () => [null, p(0.34, 0.92, 0.2, 0.15, { f: V(0, 0.2, 1) })]], [36.6, 0.4, () => [p(-0.04, 0.94, 0.22, 0.7), p(0.06, 0.96, 0.23, 0.6)]], [EV.pocket + 0.3, 0.35, () => [p(-0.2, 0.72, 0.1, 0.5), p(0.1, 0.83, 0.13, 0.9)]], [37.7, 0.3, () => [null, p(0.1, 0.85 + 0.03 * Math.sin(T * 22), 0.13, 0.1)]], [38.75, 0.3, () => [null, p(0.3 + 0.05 * Math.sin(T * 13), 1.2, 0.2, 0, { each: [0, 1, 1, 1], f: V(0.25 * Math.sin(T * 13), 1, 0) })]], [39.95, 0.3, () => REST], [EV.shut - 0.02, 0.35, () => [null, { w: leaf(0.95), curl: 0.05, far: true }]], [41.9, 0.3, () => REST]]); }
  if (n === 'dadi0') return seq(REST, [[33.5, 0.2, () => [p(-0.16, 0.9, 0.2, 0.85), p(0.18, 0.76, 0.14, 0.5)]], [35.75, 0.35, () => [{ w: c.you0.at(0.36, 0.97, 0.2), curl: 0.7, far: true }, null]], [36.2, 0.3, () => [null, p(0.32, 1.02, 0.18, 0, { each: [0, 1, 1, 1] })]], [36.8, 0.4, () => REST]]);
  if (n === 'baba') { const k = (i) => { const u = (T / BEAT + (i ? 0 : 0.5)) % 1; return Math.exp(-(((u < 0.5 ? u : u - 1) / 0.13) ** 2)); }, walk = T > EV.bye; return seq([p(-0.45, 1.02 - 0.12 * k(0), 0.14, 0.9), p(0.45, 1.06 - 0.12 * k(1), 0.14, 0.9)], [[34.9, 0.3, () => [p(-0.42, 0.9, 0.16, 0.9), p(0.42, 0.94, 0.16, 0.9)]], [37.75, 0.35, () => [p(-0.42, 0.88, 0.14, 0.9), p(0.56, 1.16, 0.3, 0, { f: V(at270(1, 0)[0] - at270(0, 0)[0], 0.5, at270(1, 0)[1] - at270(0, 0)[1]) })]], [39.25, 0.25, () => [null, p(0.5, 1.1, 0.3, 0.95)]], [39.6, 0.25, () => [null, p(0.46, 1.36, 0.24, 0, { f: V(0, 1, 0) })]], [40.1, 0.3, () => (walk ? [p(-0.34, 0.74, 0.1, 0.9), p(0.34, 0.74, 0.1, 0.9)] : [null, null])]]); }
  return seq(free(), [[EV.sing + 0.12 * PH[n] + 0.1, 0.35, () => party[STYLE[n]](n, T)]]);
}
/** the note: in the pocket, in the hand, blown out by the fire's draught, on the ground; much later the draught slides it under the charpai (off screen) */
export function noteAt(T, hand) {
  if (T > 62.2 || T < 45.36) { const u = T < 45.36 ? 1 : sm(62.2, 63.4, T); if (T < 45.36) return null; return { q: LAND.clone().lerp(CANE, u), r: [-Math.PI / 2, 0.5 + 2 * u, 0], held: false, gone: T > 63.6 }; }
  if (T < EV.drop) return { q: hand.clone().add(V(0, 0.045, 0)), r: [0, 0, 0.15 * Math.sin(T * 9)], held: true };
  const h = offer(EV.drop).add(V(0, 0.045, 0)), u = clamp01((T - EV.drop) / (EV.land - EV.drop)), s = Math.sin(u * 9.4) * (1 - u), q = h.clone().lerp(LAND, u); q.y = lerp(h.y, LAND.y, u ** 1.2); const a = (180 + ring(EV.drop)) * Math.PI / 180; q.x += Math.cos(a) * 0.12 * s; q.z -= Math.sin(a) * 0.12 * s;
  return { q, r: [lerp(0, -Math.PI / 2, sm(0, 0.5, u)) + (u < 1 ? 1.1 * Math.cos(u * 9.4) * u * (1 - u) : 0.12 * Math.max(0, Math.sin((T - EV.land) * 9)) * Math.exp(-(T - EV.land) * 1.5)), 0.5 * u, 0.6 * s], held: false };
}
const LAND = (() => { const [x, z] = polar(180 + 270 - 31, 1.62); return V(x, 0.026, z); })(), CANE = V(2.6, 0.026, 4.1);
// ================================================================ him: the drawing of the living man, thrown on the walls by nobody
export const freeze = (T) => T > EV.hush && T < 49.6;
export function him(T) {
  const a = 180 + ring(T) + ghostOff(T), r = ghostR(T), [x, z] = polar(a, r), rad = a * Math.PI / 180, right = V(-Math.cos(rad), 0, Math.sin(rad)), up = 1, on = T < 29.35 || T > 42.35, L = V(0, FIREY, 0);
  const bow = (t0, t1, k) => k * sm(t0, t0 + 0.45, T) * (1 - sm(t1, t1 + 0.4, T)), lean = 0.0 + bow(13.9, 15.6, 0.3) * -1 + bow(17.3, 18.1, -0.26) * -1 + bow(19.0, 21.2, 0.3) + bow(44.9, 46.2, 0.12) + sm(EV.lean, EV.lean + 0.7, T) * (1 - sm(63.6, 64.2, T)) * 0.34, laugh = sm(61.2, 61.5, T) * (1 - sm(62.2, 62.5, T)), sh = 0.02 * laugh * Math.sin(T * 30), grow = 1 + 0.08 * sm(EV.lean, EV.lean + 0.7, T) * (1 - sm(63.6, 64.2, T));
  // bending is a curve of the back: the feet stay, the turban comes down to somebody's ear. + = to the picture's left
  const TH = lean * 1.55, spine = (y) => { const Y0 = 0.62, Y1 = 1.08; if (y <= Y0 || Math.abs(TH) < 1e-4) return [0, y, 0]; const u = Math.min(1, (y - Y0) / (Y1 - Y0)), th = TH * u, k = (Y1 - Y0) / TH; let X = -k * (1 - Math.cos(th)), Y = Y0 + k * Math.sin(th); if (y > Y1) { X -= (y - Y1) * Math.sin(TH); Y += (y - Y1) * Math.cos(TH); } return [X, Y, th]; };
  const bend = (bx, by) => { const [X, Y, th] = spine(by); return [X + bx * Math.cos(th) + sh * by, Math.max(0, Y + bx * Math.sin(th)) + 0.012 * laugh * Math.abs(Math.sin(T * 15))]; };
  const mag = 4.4 / (r * Math.max(Math.abs(Math.sin(rad)), Math.abs(Math.cos(rad)))), s = Math.min(SIZE.baba, (2.62 / mag + FIREY) / 2.0) * grow,      // his whole turban fits under the top of the wall
     P = (px, py, pz = 0) => { const [bx, by] = bend(px, py); return V(x + right.x * bx * s, by * s, z + right.z * bx * s).addScaledVector(V(Math.sin(rad), 0, Math.cos(rad)), -pz); };
  const beat = (i) => { const T2 = freeze(T) ? EV.hush : T, u = (T2 / BEAT + (i ? 0 : 0.5)) % 1; return Math.exp(-(((u < 0.5 ? u : u - 1) / 0.13) ** 2)); };
  const arm = (i) => { const sd = i ? 1 : -1, k = beat(i), sh0 = P(sd * 0.118, 0.965), h0 = P(sd * 0.55, 1.12 - 0.13 * k); return { sh0, h: h0, el: P(sd * 0.42, 1.02), tip: P(sd * 0.37, 0.93 + sd * 0.05 + 0.13 * (1 - k)) }; };
  return { on, x, z, right, s, bend, P, arm, lean, laugh, L, up, a, r };
}
void WE; void W; void track;
