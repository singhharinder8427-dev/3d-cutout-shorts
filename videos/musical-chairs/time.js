// Film time of "Seven Children, Six Chairs": word times, when the light goes, who is where, which chair is where. Pure numbers (no three.js), so node can check them too.
// Metres. The lens stands at +z and looks towards the back wall (-z). O = the old carved chair, a..e = the five plastic ones.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end, END = 64.1;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** The last second and a half of the film is the second and a half before frame 0: the next round has begun. */
export const AGAIN = 62.45, loop = (T) => (T >= AGAIN ? T - END : T);

export const EV = {
  off1: 1.45, on1: W(6) - 0.03,                       // round 1: dark, light (on "दो")
  stop: W(27) + 0.02, off2: W(30) - 0.02, on2: 9.3,   // Bhaiya shows how he does it
  off3: 26.55, on3: W(105) - 0.12,                    // round 2
  off4: 33.45, on4: W(134) + 0.04,                    // round 3
  off5: W(158) + 0.06, on5: W(192) + 0.04,            // your round
  sit: W(163) + 0.2, lap: W(169), arms: W(175) + 0.1, ear: W(181), whisper: W(186),
  dip1: W(208) + 0.12, up1: W(211) - 0.05, dip2: W(213) - 0.12, up2: W(219) - 0.02,      // the bulb sags twice while she speaks
  play: W(221),                                       // the key of the player goes down by itself
};
const LAMP = [[EV.off1, EV.on1, 1], [EV.off2, EV.on2, 1], [EV.off3, EV.on3, 1], [EV.off4, EV.on4, 1], [EV.off5, EV.on5, 1], [EV.dip1, EV.up1, 0.93], [EV.dip2, EV.up2, 0.93]];
/** 0 the bulb is on .. 1 the room is dark */
export const dark = (T) => { let d = 0; for (const [a, b, k] of LAMP) d = Math.max(d, k * sm(a, a + 0.1, T) * (1 - sm(b, b + 0.07, T))); return d; };
/** She is on the old chair only in the dark (and in none of Bhaiya's demonstration: nobody plays then). */
export const she = (T) => (T > 6 && T < 12 ? 0 : sm(0.45, 0.9, dark(T)));

// ---------------------------------------------------------------- people
export const SIZE = { you: 0.65, pinky: 0.63, golu: 0.67, meenu: 0.71, jassi: 0.66, chhotu: 0.53, tara: 0.59, bhaiya: 0.96, girl: 0.63 };
export const KIDS = ['you', 'pinky', 'golu', 'meenu', 'jassi', 'chhotu', 'tara'];
export const SEAT = 0.29, HIP1 = 0.611;                  // height of every seat; hip of a card at size 1
/** Chairs: [x, z, turn]. They stand in an open fan, a little turned outwards. */
export const CH = { O: [0, 0.55, 0], a: [-0.94, 0.4, -0.35], b: [0.94, 0.4, 0.35], c: [-0.98, -1.0, -0.2], d: [0.0, -1.2, 0], e: [0.98, -1.0, 0.2] };
const L1 = [-0.38, 0.5], R1 = [0.38, 0.5], BK = [0.44, -0.06];                // left and right of the old chair
export const AT = { bhaiya: [-2.02, -1.74], golu: [-0.42, -1.86], meenu: [0.1, -1.92], jassi: [0.62, -1.86], chhotu: [1.08, -1.72], tara: [1.46, -1.86], pinky: [1.84, -1.66], alone: [-0.62, 1.05] };
const C0 = [0, -0.3], RX = 1.46, RZ = 1.72, ring = (deg) => { const a = (deg * Math.PI) / 180; return [C0[0] + RX * Math.sin(a), C0[1] + RZ * Math.cos(a)]; };
/** a run round the chairs, from one angle to another (0 = nearest the lens, growing to the right) */
const arc = (a, b, n = Math.max(2, Math.round((b - a) / 24))) => Array.from({ length: n + 1 }, (_, i) => ring(a + ((b - a) * i) / n));
const front = (k) => { const [x, z, r] = CH[k]; return [x + Math.sin(r) * 0.32, z + Math.cos(r) * 0.32]; };
const R0 = -1.72;                                       // when the first run began (before frame 0)
const run1 = (end) => [R0, 1.5, arc(end - 215, end), 'run'];
export const WHERE = {
  you: { at: ring(-70 - 215), moves: [run1(-70), [1.5, 2.12, [ring(-70), [-1.4, 0.65], front('a')], 'run'], [22.3, 23.0, [front('a'), [-1.3, 0.9], [-1.62, 1.0]]], [25.2, 26.55, [[-1.62, 1.0], [-1.2, 1.35], ...arc(-20, 58)], 'run'], [26.55, 27.2, [ring(58), [1.32, 0.9], front('b')], 'run'],
    [32.45, 32.9, [front('b'), [0.86, 1.2]]], [32.9, 33.45, [[0.86, 1.2], [1.2, 1.12]], 'run'], [33.45, 33.8, [[1.2, 1.12], front('b')], 'run'], [36.0, 36.85, [front('b'), [0.62, 1.3], [0.0, 1.45], AT.alone]],
    [40.15, 40.5, [AT.alone, ring(-26)]], [40.5, EV.off5, arc(-26, 22), 'run'], [EV.off5, EV.sit - 0.12, [ring(22), [0.35, 1.2], [0.02, 0.98]], 'run']], put: [] },
  chhotu: { at: ring(-122 - 215), moves: [run1(-122), [1.5, 2.2, [ring(-122), [-1.36, -0.75], front('c')], 'run'], [23.9, 24.35, [front('c'), [-1.3, -0.35]]], [25.5, 26.55, [[-1.3, -0.35], ...arc(-64, 14)], 'run'], [26.55, 27.15, [ring(14), [0.62, 0.98], R1], 'run'], [32.5, 33.0, [R1, [0.5, -0.1], [0.86, -0.55]]], [33.05, 34.4, [[0.86, -0.55], [1.2, -0.95], [1.74, -1.1]]], [34.6, 35.4, [[1.74, -1.1], [1.3, -1.45], AT.chhotu]]], put: [] },
  jassi: { at: ring(178 - 215), moves: [run1(178), [1.5, 2.2, [ring(178), [-0.45, -1.62], [-0.45, -0.95], front('d')], 'run'], [22.35, 22.95, [front('d'), [-0.35, -0.95], [-0.6, -1.7]]], [24.7, 26.55, [[-0.6, -1.7], ...arc(-150, -30)], 'run'], [26.55, 27.1, [ring(-30), [-0.62, 0.95], L1], 'run'], [32.5, 33.0, [L1, [-0.56, 0.0], [-0.86, -0.55]]], [33.05, 34.4, [[-0.86, -0.55], [-1.15, -0.75], [-1.36, -0.6]]], [34.6, 36.2, [[-1.36, -0.6], [-1.2, -1.35], [-0.2, -1.5], AT.jassi]]], put: [] },
  tara: { at: ring(128 - 215), moves: [run1(128), [1.5, 2.2, [ring(128), [1.3, -0.95], front('e')], 'run'], [24.1, 24.75, [front('e'), [1.4, -0.75], ring(128)]], [24.75, 26.55, arc(128, 128 + 92), 'run'], [26.55, 27.3, [ring(220), [-1.42, -0.95], [-1.3, -0.6], front('c')], 'run'],
    [32.3, 32.85, [front('c'), ring(-84)]], [32.85, 33.6, arc(-84, -52), 'run'], [34.3, 34.8, [ring(-52), L1], 'run'], [36.1, 38.4, [L1, [-0.85, 0.2], [-0.75, -1.1], [0.35, -1.3], [1.3, -1.38], AT.tara]]], put: [] },
  pinky: { at: ring(72 - 215), moves: [run1(72), [1.5, 2.12, [ring(72), [1.38, 0.62], front('b')], 'run'], [24.0, 24.6, [front('b'), ring(66)]], [24.6, 26.55, arc(66, 116), 'run'], [26.55, 27.2, [ring(116), [1.36, -0.75], front('e')], 'run'], [32.4, 32.95, [front('e'), ring(100)]], [32.95, 33.75, [ring(100), [1.42, -1.0], [1.24, -1.5]], 'run'], [34.4, 34.97, [[1.24, -1.5], [0.7, -0.75], BK], 'run'], [36.4, 36.85, [BK, [0.95, 0.02]]], [36.95, 38.4, [[0.95, 0.02], [1.4, 0.55], [1.5, 1.75]]], [43.4, 45.6, [[1.5, 1.75], [1.32, 0.2], [1.35, -0.9], AT.pinky]]], put: [] },
  golu: { at: ring(-25 - 215), moves: [run1(-25), [1.5, 2.05, [ring(-25), [-0.55, 1.0], L1], 'run'], [25.02, 25.25, [L1, [-0.6, 0.62]]], [25.28, 26.0, [[-0.6, 0.62], [-1.1, 0.85], [-1.9, 0.75]]], [26.2, 28.2, [[-1.9, 0.75], [-1.78, -0.3], [-1.6, -1.2], [-1.05, -1.6], AT.golu]]], put: [] },
  meenu: { at: ring(20 - 215), moves: [run1(20), [1.5, 2.05, [ring(20), [0.55, 1.0], R1], 'run'], [22.3, 23.35, [R1, [0.5, -0.1], [0.42, -0.85]]], [23.5, 25.0, [[0.42, -0.85], [0.5, -1.5], [1.62, -1.85]]], [25.4, 27.0, [[1.62, -1.85], [0.9, -1.95], AT.meenu]]], put: [] },
  bhaiya: { at: AT.bhaiya, moves: [] }, girl: { at: [0, 0.55], moves: [] },
};
/** Where each child sits and when: [from, to, chair]. Between them they stand. */
export const SITS = { you: [[2.12, 22.25, 'a'], [27.2, 32.4, 'b'], [33.72, 35.95, 'b'], [EV.sit, 99, 'O']], pinky: [[2.12, 23.95, 'b'], [27.2, 32.35, 'e']], tara: [[2.2, 24.05, 'e'], [27.3, 32.25, 'c']], chhotu: [[2.2, 23.85, 'c']], jassi: [[2.2, 22.3, 'd']], girl: [[-9, 99, 'O']] };
export function sit(who, T0) { const T = loop(T0); for (const [a, b, c] of SITS[who] || []) { const k = sm(a, a + 0.2, T) * (1 - sm(b - 0.2, b, T)); if (T > a && T < b) return { k, c }; } return { k: 0, c: null }; }
/** Chairs that are carried off: [from, to, who, path of the chair]. */
export const CARRY = { a: ['golu', 25.28, 26.0, [-2.25, 0.95]], d: ['meenu', 23.5, 25.0, [2.02, -2.1]], c: ['jassi', 33.05, 34.4, [-1.66, -0.55]], e: ['chhotu', 33.05, 34.4, [2.02, -1.24]], b: ['pinky', 36.95, 38.4, [1.86, 2.08]] };

const plans = {};
function planOf(who) {
  return (plans[who] ||= WHERE[who].moves.map(([t0, t1, pts0, kind]) => {
    const pts = pts0.filter((p, i) => !i || Math.hypot(p[0] - pts0[i - 1][0], p[1] - pts0[i - 1][1]) > 0.01), seg = [], run = kind === 'run', k = SIZE[who] / 0.86; let D = 0; for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push([D, l]); D += l; }
    const at = (u) => { let i = 0; while (i < seg.length - 1 && seg[i + 1][0] <= u) i++; const [a, l] = seg[i], s = clamp((u - a) / l), p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * s + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * s * s + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * s * s * s)); };
    const want = (run ? 0.6 : 0.42) * k, n = Math.max(2, Math.min(Math.round((t1 - t0) / (run ? 0.17 : 0.24)) - 1, Math.max(Math.round(D / want), Math.round((t1 - t0) / (run ? 0.24 : 0.36)) - 1)));
    return { t0, t1, D, n, run, tau: (t1 - t0) / (n + 1), len: D / n, at, k, lift: (run ? 0.15 : 0.08) * k, bob: (run ? 0.05 : 0.02) * k };
  }));
}
/** Place of a person at T: { x, z, bob, feet: [[x,y,z],[x,y,z]] or null, dir, run, phase }. */
export function state(who, T0) {
  const T = who === 'bhaiya' ? T0 : loop(T0), P = WHERE[who]; let at = P.at, m = null;
  for (const q of planOf(who)) if (T >= q.t0) { if (T < q.t1) m = q; else { m = null; at = q.at(q.D); } }
  if (!m) return { x: at[0], z: at[1], bob: 0, feet: null, dir: null, run: false, phase: 0 };
  const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp((T - m.t0 - k * m.tau) / m.tau), dirAt = (u) => { const a = m.at(clamp(u - 0.05, 0, m.D)), b = m.at(clamp(u + 0.05, 0, m.D)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.len * (i + 1); else u[m.n % 2] = m.D; } return u; }, A = after(k), B = after(k + 1);
  const spot = (u, f) => { const p = m.at(u), d = dirAt(u), o = (f ? 1 : -1) * 0.07 * m.k; return [p[0] - d[1] * o, 0, p[1] + d[0] * o]; }, e = sm(0.04, 0.96, s);
  const feet = [0, 1].map((f) => { const a = spot(A[f], f); if (A[f] === B[f]) return a; const b = spot(B[f], f); return [lerp(a[0], b[0], e), m.lift * Math.sin(Math.PI * s), lerp(a[2], b[2], e)]; });
  const u = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s), p = m.at(u); return { x: p[0], z: p[1], bob: m.bob * (Math.sin(Math.PI * s) - 0.55) * sm(m.t0, m.t0 + m.tau, T) * (1 - sm(m.t1 - m.tau, m.t1, T)), feet, dir: dirAt(u), run: m.run, phase: k + s, env: sm(m.t0, m.t0 + 0.2, T) * (1 - sm(m.t1 - 0.2, m.t1, T)) };
}
/** Head centre in the world, sitting or standing: for the camera's checks. */
export function headOf(who, T) { const s = SIZE[who], q = state(who, T), k = sit(who, T); let x = q.x, z = q.z, y = 0; if (k.c) { const c = CH[k.c]; x = lerp(x, c[0], k.k); z = lerp(z, c[1] + 0.04, k.k); y = lerp(0, SEAT - HIP1 * s, k.k); } if (who === 'you' && T > EV.sit && T < AGAIN) { x -= 0.09 * sm(44.1, 44.8, T); z += 0.18; y += 0.12; } return [x, y + 1.349 * s, z, 0.3325 * s]; }
/** Every footfall, for the sound. */
export const FOOTFALLS = () => KIDS.flatMap((who) => planOf(who).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => { const p = m.at(k < m.n ? m.len * (k + 1) : m.D); return { t: +(m.t0 + m.tau * (k + 1)).toFixed(3), who, run: m.run, x: p[0], z: p[1] }; }))).sort((a, b) => a.t - b.t);
