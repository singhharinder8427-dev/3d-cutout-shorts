// What you do, second by second (storyboard.md). One table in film time; your image in the water reads the same table a little later (lag).
import { V } from './base.js';
import { pick, reach, walker } from './folk.js';
import { clamp01, END, EV, ground, lag, lerp, RUN, sm, track, W, YOU } from './time.js';
export const S = 0.8;
const run = walker(RUN, { step: 0.62 });
export const falls = run.falls, GY = ground(...YOU);
/** how far you bend to look into the water, 0..1 */
export const bend = track([[0, 0.72], [4.3, 0.72], [5.2, 0], [12.95, 0], [13.45, 0.8], [14.15, 0.8], [14.6, 0.02], [EV.bend2, 0.02], [EV.bend2 + 0.45, 1], [17.05, 1], [17.6, 0], [19.6, 0], [20.4, 0.5], [22.9, 0.5], [23.3, 0], [24.4, 0], [25.1, 0.5], [28.75, 0.55], [29.0, 0.3], [29.8, 0.3], [30.05, 0], [32.0, 0], [32.65, 0.85], [34.0, 0.7], [34.55, 1], [35.2, 1], [35.7, 0.55], [44.7, 0.5], [45.5, 0], [50.3, 0], [51.6, 0.45], [53.2, 0.5], [53.7, 0.1], [END, 0]]);
/** 1 while your back is to the lens; the turn itself is a squeeze of the card over one step */
const TURNS = [[9.2, 1], [12.5, 0], [29.98, 1], [32.05, 0], [60.12, 1]];
export const backAt = (T) => { let b = 0; for (const [t, v] of TURNS) if (T >= t) b = v; return b; };
const flip = (T) => TURNS.reduce((a, [t]) => a * Math.max(0.3, Math.min(1, 0.3 + Math.abs(T - t) / 0.13)), 1);
const tn = (t, o = {}) => ({ turn: t, ...o });
export const FACE = [[0, 'amazed', tn(-0.1)], [2.95, 'shivery', tn(0)], [4.5, 'cold', tn(-0.4)], [5.7, 'awe', tn(-0.5)], [7.1, 'awe', tn(0.5)], [8.4, 'cold', tn(0.1)], [9.2, 'back', { turn: 0, hair: 'back' }], [12.5, 'unsure', tn(0)], [13.2, 'wonder', tn(0)], [14.5, 'puzzled', tn(0.2)], [15.3, 'puzzled', tn(0)], [EV.bend2 + 0.98, 'uneasy', tn(0)],
  [17.15, 'dizzyO', tn(0.1)], [18.35, 'dizzy', tn(-0.2)], [19.05, 'crooked', tn(0.15)], [20.2, 'wonder', tn(-0.1)], [22.3, 'uneasy', tn(0)], [23.3, 'upLook', tn(0.1)], [24.45, 'puzzled', tn(-0.1)], [25.2, 'wonder', tn(0)], [28.05, 'uneasy', tn(0.1)], [28.82, 'dread', tn(0, { fear: 1 })], [29.98, 'back', { turn: 0, hair: 'back' }], [32.05, 'uneasy', tn(-0.2)],
  [32.95, 'relief', tn(0)], [33.8, 'weakLaugh', tn(0.1)], [34.45, 'pray', tn(0)], [35.45, 'think', tn(-0.3)], [37.2, 'think', tn(0.2)], [38.75, 'puzzled', tn(0.1)], [40.0, 'think2', tn(-0.3)], [42.4, 'think2', tn(0.35)], [44.4, 'lost', tn(0)], [46.4, 'lost', tn(-0.5)], [48.0, 'lost', tn(0.5)], [50.0, 'cold', tn(0)], [51.9, 'uneasy', tn(0)], [52.95, 'dread', tn(0, { fear: 1 })], [54.5, 'breathless', tn(0, { fear: 2 })],
  [57.05, 'ask', tn(0, { fear: 1 })], [57.75, 'search', tn(0.4, { fear: 1 })], [58.3, 'no', tn(0, { fear: 1 })], [59.3, 'dread', tn(0, { fear: 1 })], [EV.run - 0.34, 'shriek', tn(0, { fear: 2, capUp: 1 })], [60.12, 'back', { turn: 0, hair: 'back' }]];
const wob = (x, y, z, k = 0.012, c = 0.35, f = 1.3) => [{ f: (T, q) => q.local(x, y, z).add(V(0, k * Math.sin(T * f + x * 9), 0)) }, c];
const hang = (s) => wob(s * 0.205, 0.6, 0.06), knee = (s) => wob(s * 0.13, 0.5, 0.12, 0.003, 0.2, 2), open = (s) => wob(s * 0.4, 0.84, 0.1, 0.012, 0, 2), cheek = (s) => wob(s * 0.215, 0.98, 0.1, 0.004, 0.02, 19), guard = (s) => wob(s * 0.3, 1.14, -0.1, 0.012, 0.0, 17);
const k = (t, d, s) => [t, d, ...s];
export const HANDS = [
  reach([k(0, 0.1, knee(-1)), k(5.1, 0.6, hang(-1)), k(6.55, 0.5, wob(-0.24, 1.47, 0.12, 0, 0.6)), k(7.6, 0.5, hang(-1)), k(8.75, 0.4, wob(0.09, 0.8, 0.14, 0.006, 0.4, 14)), k(9.9, 0.4, hang(-1)), k(10.65, 0.35, wob(-0.17, 1.13, -0.16, 0.006, 0.3, 8)), k(12.3, 0.5, hang(-1)), k(13.4, 0.4, knee(-1)), k(14.6, 0.4, hang(-1)), k(15.5, 0.4, knee(-1)), k(17.5, 0.5, hang(-1)), k(20.4, 0.5, knee(-1)), k(23.3, 0.4, hang(-1)), k(25.1, 0.5, knee(-1)), k(28.95, 0.22, wob(-0.26, 0.98, 0.12, 0.006, 0.05, 17)), k(30.15, 0.25, guard(-1)), k(31.6, 0.6, hang(-1)), k(32.6, 0.4, knee(-1)), k(34.4, 0.5, wob(-0.03, 0.83, 0.15, 0.002, 0.05)), k(35.6, 0.5, knee(-1)), k(45.4, 0.5, hang(-1)), k(46.9, 0.45, open(-1)), k(48.7, 0.6, hang(-1)), k(51.5, 0.5, knee(-1)), k(53.75, 0.4, cheek(-1)), k(56.9, 0.5, wob(-0.2, 0.78, 0.12, 0.004, 0.4)), k(58.0, 0.4, wob(-0.05, 0.8, 0.14, 0.003, 0.3)), k(EV.run - 0.2, 0.2, wob(-0.33, 1.16, 0.12, 0.012, 0, 23)), k(60.4, 0.25, [{ f: (T, q) => q.local(-0.2, 0.78 + 0.1 * Math.sin(T * 10), 0.12 * Math.cos(T * 10)) }, 0.9])]),
  reach([k(0, 0.1, knee(1)), k(5.1, 0.6, hang(1)), k(6.55, 0.5, wob(0.24, 1.47, 0.12, 0, 0.6)), k(7.6, 0.5, hang(1)), k(8.75, 0.4, wob(-0.09, 0.74, 0.15, 0.006, 0.4, 14)), k(9.75, 0.35, [{ f: (T, q) => q.local(0.33 + 0.07 * Math.sin(T * 13), 1.52, -0.06) }, 0.0]), k(10.65, 0.35, wob(0.17, 1.13, -0.16, 0.006, 0.3, 8)), k(12.3, 0.5, hang(1)), k(13.4, 0.4, knee(1)), k(14.6, 0.4, hang(1)), k(15.5, 0.4, knee(1)), k(18.55, 0.45, wob(0.265, 1.47, 0.12, 0.003, 0.1, 5)), k(19.5, 0.45, hang(1)), k(20.4, 0.5, knee(1)), k(23.35, 0.4, wob(0.36, 1.02, 0.14, 0.004, 0.0)), k(24.6, 0.4, hang(1)), k(25.1, 0.5, knee(1)), k(28.95, 0.22, wob(0.26, 0.98, 0.12, 0.006, 0.05, 17)), k(30.15, 0.25, guard(1)), k(31.6, 0.6, hang(1)), k(33.15, 0.4, wob(0.02, 0.84, 0.15, 0.004, 0.1, 3)), k(35.5, 0.5, wob(-0.26, 0.66, 0.2, 0.0, 0.75)), k(38.7, 2.9, wob(0.36, 0.7, 0.2, 0.0, 0.75)), k(41.0, 0.5, [{ f: (T, q) => q.local(0.25, 1.36 + 0.022 * Math.sin(T * 17), 0.1) }, 0.4]), k(43.0, 0.5, knee(1)), k(45.4, 0.5, hang(1)), k(46.9, 0.45, open(1)), k(48.7, 0.6, hang(1)), k(51.5, 0.5, knee(1)), k(53.75, 0.4, cheek(1)), k(56.9, 0.5, wob(0.2, 0.78, 0.12, 0.004, 0.4)), k(57.4, 0.4, wob(0.27, 0.92, 0.14, 0.004, 0.05)), k(58.0, 0.4, wob(0.05, 0.76, 0.15, 0.003, 0.3)), k(EV.run - 0.2, 0.2, wob(0.33, 1.16, 0.12, 0.012, 0, 23)), k(60.4, 0.25, [{ f: (T, q) => q.local(0.2, 0.78 - 0.1 * Math.sin(T * 10), -0.12 * Math.cos(T * 10)) }, 0.9])]),
];
/** Your image, once it is no longer yours: hands down, then one palm lifted beside the face. */
export const HANDS2 = [reach([k(0, 0.1, hang(-1))]), reach([k(0, 0.1, hang(1)), k(EV.palm + 0.9, 0.9, [{ f: (T, q) => q.local(0.43 + 0.035 * Math.sin((T - EV.palm - 0.9) * 5) * (T > EV.palm + 0.9 ? 1 : 0), 1.14, 0.12) }, 0.0, [0.12, 1, 0]])])];
const shakeNo = (T) => sm(58.35, 58.55, T) * (1 - sm(59.2, 59.4, T)) * 0.62 * Math.sin((T - 58.35) * 8.4);
/** Your whole pose at film time T. mirror: your image in the water (it stays when you run). */
export function youAt(T, mirror = false) {
  const own = mirror && T > 52.6; let f = pick(FACE, T), b = bend(T), x = YOU[0], z = YOU[1], y = GY, feet = null, fwd = [0, 1], lean = 0, spin = 0, bob = 0;
  const breath = 0.004 * Math.sin(T * 2.3), fear = !mirror && f[2].fear ? f[2].fear : 0; const stay = mirror && T > 53.4; if (stay) b = lerp(bend(53.4), 0, sm(53.4, 54.2, T));
  if (own) f = [0, 'blank', { turn: 0 }]; const back = !own && backAt(T);
  if (T > RUN[0][0] && !mirror) { const q = run(T); x = q.x; z = q.z; y = ground(x, z); b = 0; if (q.feet) { feet = q.feet.map((p) => [p[0], ground(p[0], p[2]) + p[1] * 2.0, p[2]]); fwd = q.dir; } lean = -0.12 * sm(RUN[0][0], RUN[0][0] + 0.3, T); bob = q.bob * 2.2; }
  if (T > 17.9 && T < 19.6) { const u = sm(18.0, 18.35, T) * (1 - sm(18.9, 19.25, T)); lean += 0.12 * u * Math.sin((T - 18) * 4.4); }
  if (fear) { lean += 0.01 * fear * Math.sin(T * 61) * Math.sin(T * 7.3); x += 0.006 * fear * Math.sin(T * 53); }
  if (T > 30.1 && T < 31.9) bob += 0.02 * Math.max(0, Math.sin((T - 30.1) * 9)); if (!mirror && T > EV.run - 0.34 && T < EV.run + 0.1) bob += 0.09 * Math.sin(Math.PI * clamp01((T - EV.run + 0.34) / 0.34));
  if (T > 44.6 && T < 49.5 && !own) spin = 0.35 * Math.sin((T - 44.6) * 1.28); if (own) spin = (sm(EV.shake[0], EV.shake[0] + 0.2, T) * (1 - sm(EV.shake[1] - 0.15, EV.shake[1] + 0.2, T))) * 0.62 * Math.sin((T - EV.shake[0]) * 8.4); else spin += shakeNo(T);
  if (!feet) { const step = T > 18.05 && T < 18.4 ? sm(18.05, 18.4, T) : T >= 18.4 && T < 19.1 ? 1 : T >= 19.1 && T < 19.45 ? 1 - sm(19.1, 19.45, T) : 0, lift = step > 0 && step < 1 ? 0.05 * Math.sin(Math.PI * step) : 0; feet = [-1, 1].map((s) => [YOU[0] + s * 0.085 + (s > 0 ? 0.13 * step : 0), GY + (s > 0 ? lift : 0), YOU[1] + 0.02]); // turning round: the feet walk round their own middle, one lifted at a time, while the card squeezes past its edge
    const A = [0, -2.556], a1 = Math.atan2(RUN[1][1] - RUN[0][1], RUN[1][2] - RUN[0][2]); let a = 0; for (const [t, v] of TURNS) { const to = v ? (t > 60 ? a1 : A[1]) : 0; a = lerp(a, to, sm(t - 0.22, t + (t > 60 ? 0.09 : 0.22), T)); } const moving = own ? 0 : Math.max(0, ...TURNS.map(([t]) => 1 - Math.abs(T - t) / 0.22));
    if (own) a = 0; if (Math.abs(a) > 1e-3) { fwd = [Math.sin(a), Math.cos(a)]; feet = [-1, 1].map((s) => [YOU[0] + s * 0.085 * Math.cos(a), GY + (moving > 0 ? 0.045 * Math.max(0, Math.sin((T * 14) + (s > 0 ? Math.PI : 0))) * Math.min(1, moving * 2) : 0), YOU[1] + 0.02 - s * 0.085 * Math.sin(a)]); } }
  return { x, z, y: y + breath + bob - 0.29 * b, lean, spin, pitch3: 0.72 * b, feet, fwd, expr: f[1], marks: f[2], flip: own ? 1 : flip(T), back, bend: b };
}
export const imageTime = (T) => T - lag(T);
void W; void lerp;
