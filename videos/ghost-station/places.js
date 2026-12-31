// Where everybody stands or walks, on film time. Pure numbers.
import { DOOR, END, EV, YOU, clamp01, lerp } from './time.js';
export const S = { you: 0.72, her: 0.8, points: 0.72, old: 0.68, boy: 0.56, flower: 0.68, clerkA: 0.72, clerkB: 0.76, seller: 0.74, girl2: 0.64 };
const HY = 1.08 / 0.7 * 0.7;      // head height of a full card, metres (folk.js HEADY)
export const HEADH = {}; for (const k in S) HEADH[k] = S[k] * 1.349;
/** walkers: [time, x, z] */
export const PATH = {
  you: [[0, ...YOU], [EV.run, ...YOU], [EV.inside, 0.92, 6.45], [38.98, 0.92, 6.45], [39.4, 0.62, 5.83], [44, 0.62, 5.83]],
  clerkA: [[51.0, 1.7, 2.6], [51.4, 1.7, 2.6], [54.3, -1.9, 2.5]],
  clerkB: [[51.0, 2.45, 2.5], [51.3, 2.45, 2.5], [54.3, -1.1, 2.35]],
  clerkB2: [[57, -1.5, 4.0], [58.0, -1.5, 4.0], [59.15, 0.2, 4.35]],
  seller: [[62, -0.72, 4.72], [EV.leave, -0.72, 4.72], [66.65, -1.2, 4.42], [70, -6.1, 3.7]],
  girl2: [[62, -1.42, 4.42], [64.75, -1.42, 4.42], [66.6, -1.9, 1.85]],
};
const walk = (P) => (T) => { let i = 1; while (i < P.length - 1 && T > P[i][0]) i++; const a = P[i - 1], b = P[i], u = clamp01((T - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
const when = (a, b, f) => (T) => (T >= a && T <= b ? f(T) : null), fix = (x, z) => () => [x, z];
export const STAND = {
  you: (T) => (T < 43 ? walk(PATH.you)(T) : T > 68.8 ? YOU : null), points: when(42.5, 50, fix(4.6, 2.92)), old: when(42.5, 50, fix(5.35, 3.42)), boy: when(42.5, 50, fix(4.75, 3.98)), flower: when(46, 52, fix(3.28, -1.87)),
  clerkA: (T) => (T > 50 && T < 54.4 ? walk(PATH.clerkA)(T) : T > 54.4 && T < 64.5 ? [0.85, 4.2] : null), clerkB: (T) => (T > 50 && T < 54.4 ? walk(PATH.clerkB)(T) : T > 57 && T < 64.5 ? walk(PATH.clerkB2)(T) : null),
  seller: when(61.0, 69.8, walk(PATH.seller)), girl2: when(61.0, 68.5, walk(PATH.girl2)),
}; void DOOR; void END; void HY;
