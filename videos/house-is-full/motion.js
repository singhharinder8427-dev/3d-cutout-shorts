// Who is where, on film time. Pure numbers (no three.js): the scene draws from this, the layout check and the sound read it too.
// Metres. z = 0 is the front wall, +z towards the lane. Verandah and room floor are 0.98 up, seven rises of 0.14 lead down to the path.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end, END = 69.6;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;
export const FLOOR = 0.98, RISE = 0.14, TREAD = 0.3, TOP = 1.8, FOOT = 3.9, STAIR = 1.55;
/** Height of the ground under a point: room and verandah, a tread, or the path. */
export function groundY(x, z) {
  if (z < TOP) return Math.abs(x) < 3.45 ? FLOOR : 0;
  if (z >= FOOT - TREAD || Math.abs(x) > STAIR) return 0;
  return FLOOR - RISE * (Math.floor((z - TOP) / TREAD + 1e-6) + 1);
}
export const SIZE = { you: 0.76, papa: 0.92, mummy: 0.86, sis: 0.6, lord: 0.92, twin: 0.76, n1: 0.94, n2: 0.86, n3: 0.72, n4: 0.62 };
/** The moment they leave the jeep: all out of the picture. */
export const OUT = 43.4;
// standing spots (tuned by tune.mjs so faces are whole and clear), shared by the moves that end and start there
export const A = {
  you1: [-0.38, 8.25], sis1: [0.4, 8.2], papa1: [0.74, 8.6], mum1: [-0.92, 8.75], you2: [-0.44, 8.7], you3: [-0.38, 8.1], sis2: [-0.32, 8.53], papa2: [0.58, 8.85],
  you4: [0.4, -1.91], papa4: [0.41, -2.8], mum4: [1.38, -2.88], sis4: [-0.14, -2.58],
  you5: [-0.02, -0.84], you6: [-0.2, 2.0], you7: [-0.48, 1.52], papa7: [-0.03, 1.11], mum7: [0.53, 0.9], sis7: [0.13, 2],
  you8: [1.82, 15.25], sis8: [2.26, 15.25], papa8: [3.57, 15.86], mum8: [2.72, 15.25],
  you9: [-1.9, 9.7], sis9: [-2.3, 9.9], papa9: [-2.7, 10.1], mum9: [-3.1, 10.3],
  you10: [0.6, 0.5], sis10: [-0.46, 1.4], papa13: [-0.6, 0.81], papa10: [-0.36, 0.62], mum10: [-1.0, 1.29],
  you11: [0.24, 5.3], sis11: [0.52, 5.6], papa11: [-0.88, 4.8], mum11: [-0.23, 5.0], mum2: [-0.78, 8.4], you12: [0.31, 4.62], sis12: [0.76, 5.0], papa12: [-0.8, 4.35],
};
const loop = [[0.95, 9.2], [1.35, 7.6], [1.3, 5.7], [0.35, 4.55], [-1.05, 4.9], [-1.65, 6.4]];
// moves: [t0, t1, points, 'run'?]; put: a change of place while out of the picture
export const WHERE = {
  you: { at: [1.75, 10.0], moves: [
    [0.0, 3.6, [[1.75, 10.0], ...loop, [-1.0, 7.6], A.you1], 'run'], [8.3, 9.2, [A.you1, A.you2]], [14.75, 15.5, [A.you2, A.you3]],
    [21.05, 24.55, [A.you3, [-0.5, 4.2], [-0.05, 1.6], [0.1, 0.2], [0.3, -1.0], A.you4], 'run'],
    [28.0, 29.2, [A.you4, [0.3, -1.4], A.you5]], [29.85, 31.0, [A.you5, [-0.35, 0.35], A.you6]], [33.7, 34.4, [A.you6, A.you7]],
    [43.5, 46.9, [A.you9, [-0.2, 8.7], [0.76, 5.4], [0.8, 3.0], [0.75, 1.4], A.you10], 'run'], [56.45, 58.5, [A.you10, [0.62, 2.0], [0.42, 4.0], A.you11], 'run'], [62.0, 63.0, [A.you11, A.you12]]], put: [[37.6, A.you8], [OUT, A.you9]] },
  sis: { at: [1.62, 9.5], moves: [
    [0.0, 3.1, [[1.62, 9.5], [0.9, 8.7], [1.4, 7.0], [1.15, 5.0], [-0.2, 4.2], [-1.45, 5.2], [-1.2, 7.2], A.sis1], 'run'], [19.6, 20.6, [A.sis1, A.sis2]],
    [22.75, 26.0, [A.sis2, [-0.4, 4.2], [0.0, 1.6], [0.1, 0.2], [-0.2, -1.0], A.sis4], 'run'], [32.6, 34.2, [A.sis4, [0.1, -0.4], [-0.05, 1.0], A.sis7]],
    [43.5, 46.9, [A.sis9, [-0.5, 8.9], [0.42, 5.8], [0.36, 3.2], [-0.05, 1.8], A.sis10], 'run'], [56.5, 58.6, [A.sis10, [0.05, 2.0], [0.55, 4.0], A.sis11], 'run'], [62.2, 63.0, [A.sis11, A.sis12]]], put: [[37.6, A.sis8], [OUT, A.sis9]] },
  papa: { at: [2.0, 10.9], moves: [
    [0.0, 3.1, [[2.0, 10.9], [0.95, 10.2], [0.72, 9.2], A.papa1]], [19.6, 20.5, [A.papa1, A.papa2]], [21.3, 24.9, [A.papa2, [0.4, 4.2], [0.1, 1.6], [0.05, 0.2], [-0.2, -1.4], A.papa4], 'run'],
    [31.7, 34.0, [A.papa4, [0.0, -0.6], [0.05, 0.6], A.papa7]],
    [43.5, 47.0, [A.papa9, [-0.7, 9.1], [-0.02, 5.6], [0.02, 3.0], [-0.25, 1.4], A.papa10], 'run'], [49.95, 50.55, [A.papa10, A.papa13]], [56.5, 58.5, [A.papa13, [-0.3, 1.6], [-0.95, 3.6], A.papa11], 'run'], [62.0, 63.1, [A.papa11, A.papa12]]], put: [[37.6, A.papa8], [OUT, A.papa9]] },
  mummy: { at: [2.3, 11.3], moves: [
    [0.3, 3.6, [[2.3, 11.3], [1.3, 10.6], [0.3, 9.9], [-0.3, 9.0], A.mum1]], [14.7, 15.5, [A.mum1, A.mum2]], [21.6, 25.4, [A.mum2, [-0.45, 5.2], [-0.05, 1.6], [0.05, 0.2], [1.1, -0.95], [1.58, -1.9], A.mum4], 'run'],
    [32.1, 34.2, [A.mum4, [0.15, -0.6], [0.3, 0.7], A.mum7]],
    [43.5, 47.0, [A.mum9, [-0.85, 9.3], [-0.5, 6.0], [-0.52, 3.4], [-0.8, 1.9], A.mum10], 'run'], [56.45, 58.4, [A.mum10, [-0.55, 2.0], [-0.3, 4.0], A.mum11], 'run']], put: [[37.6, A.mum8], [OUT, A.mum9]] },
  lord: { at: [-0.02, 9.42], moves: [] },
  twin: { at: A.you4, moves: [] },
  n1: { at: [0.5, 14.9], moves: [[65.7, 67.5, [[0.5, 14.9], [0.72, 13.3]]], [68.6, 69.45, [[0.72, 13.3], [1.7, 12.0], [2.3, 11.0]], 'run']] },
  n2: { at: [1.2, 15.2], moves: [[65.8, 67.6, [[1.2, 15.2], [1.42, 13.4]]], [68.6, 69.45, [[1.42, 13.4], [2.2, 12.4], [2.8, 11.6]], 'run']] },
  n3: { at: [0.75, 14.2], moves: [[65.7, 67.5, [[0.75, 14.2], [1.14, 12.6]]], [68.6, 69.4, [[1.14, 12.6], [1.7, 11.2], [1.85, 10.1]], 'run']] },
  n4: { at: [0.3, 13.8], moves: [[65.7, 67.4, [[0.3, 13.8], [0.82, 12.0]]], [68.6, 69.4, [[0.82, 12.0], [1.4, 11.0], [1.8, 9.6]], 'run']] },
};
export const replan = (who) => { if (who) delete plans[who]; else for (const k in plans) delete plans[k]; };
/** Raised by what they stand or sit on (metres above the ground there). */
export const lift = (who, T) => (who === 'twin' ? 0.42 : T >= 37.6 && T < OUT ? { you: 0.385, sis: 0.485, mummy: 0.325, papa: 0.245 }[who] || 0 : who === 'you' && T > 24.2 && T < 28.35 ? 0.42 * sm(24.25, 24.6, T) * (1 - sm(28.05, 28.3, T)) : 0);
export const SEEN = { lord: [[0, 23.95], [65.9, 99]], twin: [[52.9, 56.9]], n1: [[65.7, 99]], n2: [[65.7, 99]], n3: [[65.7, 99]], n4: [[65.7, 99]], you: [[0, 66.1]], sis: [[0, 66.1]], papa: [[0, 66.1]], mummy: [[0, 66.1]] };
export const seen = (who, T) => (SEEN[who] || [[0, 99]]).some(([a, b]) => T >= a && T < b);
const plans = {};
function planOf(who) {
  return (plans[who] ||= WHERE[who].moves.map(([t0, t1, pts, kind]) => {
    const seg = [], run = kind === 'run', k = SIZE[who] / 0.86; let D = 0; for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push([D, l, pts[i], pts[i + 1]]); D += l; }
    // rounded corners: the path is sampled as a smooth curve through the points
    const cr = (u) => { let i = 0; while (i < seg.length - 1 && seg[i + 1][0] <= u) i++; const [a, l] = seg[i], s = clamp((u - a) / l), p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * s + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * s * s + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * s * s * s)); };
    const want = (run ? 0.62 : 0.46) * k, n = Math.max(2, Math.min(Math.round((t1 - t0) / (run ? 0.17 : 0.24)) - 1, Math.max(Math.round(D / want), Math.round((t1 - t0) / (run ? 0.24 : 0.36)) - 1)));
    return { t0, t1, D, n, run, tau: (t1 - t0) / (n + 1), len: D / n, at: cr, k, lift: (run ? 0.17 : 0.085) * k, bob: (run ? 0.055 : 0.022) * k };
  }));
}
/** Place of a person at T: { x, y, z, bob, feet: [{x,y,z}] or null, dir: [x,z] | null, run, phase }. */
export function state(who, T) {
  const P = WHERE[who]; let at = P.at, now = -1, m = null;
  for (const [t, to] of P.put || []) if (T >= t && t > now) { at = to; now = t; }
  for (const q of planOf(who)) if (T >= q.t0 && q.t0 >= now) { now = q.t0; if (T < q.t1) m = q; else { m = null; at = q.at(q.D); } }
  if (!m) return { x: at[0], z: at[1], y: groundY(at[0], at[1]), bob: 0, feet: null, dir: null, run: false, phase: 0 };
  const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp((T - m.t0 - k * m.tau) / m.tau), dirAt = (u) => { const a = m.at(clamp(u - 0.05, 0, m.D)), b = m.at(clamp(u + 0.05, 0, m.D)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.len * (i + 1); else u[m.n % 2] = m.D; } return u; }, A = after(k), B = after(k + 1);
  const spot = (u, f) => { const p = m.at(u), d = dirAt(u), o = (f ? 1 : -1) * 0.07 * m.k, x = p[0] - d[1] * o, z = p[1] + d[0] * o; return { x, z, y: groundY(p[0], p[1]) }; };
  const e = sm(0.04, 0.96, s), feet = [0, 1].map((f) => { const a = spot(A[f], f); if (A[f] === B[f]) return a; const b = spot(B[f], f); return { x: lerp(a.x, b.x, e), z: lerp(a.z, b.z, e), y: lerp(a.y, b.y, sm(0, 0.7, s)) + m.lift * Math.sin(Math.PI * s) }; });
  const u = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s), p = m.at(u), gy = (q) => (spot(q[0], 0).y + spot(q[1], 1).y) / 2;
  return { x: p[0], z: p[1], y: lerp(gy(A), gy(B), s), bob: m.bob * (Math.sin(Math.PI * s) - 0.55) * sm(m.t0, m.t0 + m.tau, T) * (1 - sm(m.t1 - m.tau, m.t1, T)), feet, dir: dirAt(u), run: m.run, far: m.D > 1.1, phase: k + s };
}
/** Every footfall, for the sound: [{ t, who, run, x, z }]. */
export const FOOTFALLS = () => Object.keys(WHERE).flatMap((who) => planOf(who).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => { const p = m.at(k < m.n ? m.len * (k + 1) : m.D); return { t: +(m.t0 + m.tau * (k + 1)).toFixed(3), who, run: m.run, x: p[0], z: p[1] }; }))).sort((a, b) => a.t - b.t);

/** Who each moment is about: [from, to, people]. The framing checks judge these; everyone else is passing through or behind. */
export const STARS = [[0, 0.5, 'lord'], [1.3, 3.0, 'you'], [3.75, 6.8, 'lord papa mummy you sis'], [7.4, 9.6, 'lord'], [9.6, 15.0, 'lord'], [15.3, 16.9, 'papa mummy you sis lord'], [17.5, 19.1, 'papa lord'], [19.9, 21.2, 'lord papa'], [21.6, 22.5, 'lord sis'], [24.9, 26.4, 'you papa'], [28.9, 29.7, 'you'], [31.3, 33.3, 'you'], [34.5, 36.4, 'papa mummy you sis'], [40.45, 42.35, 'papa mummy you sis'], [45.2, 46.35, 'papa mummy you sis'], [51.0, 51.95, 'papa mummy you sis'], [51.95, 53.9, 'you'], [55.0, 56.3, 'twin'], [58.15, 58.85, 'papa mummy you sis'], [63.6, 65.2, 'papa mummy you sis'], [67.6, 69.7, 'lord']];
export const star = (who, T) => STARS.some(([a, b, l]) => T >= a && T <= b && l.split(' ').includes(who));
