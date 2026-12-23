// One timeline for the whole film (seconds). The camera lives in the SHIP's frame: ship and rope stay put, the GROUND falls away.
import { clamp01, lerp, sm, track } from './base.js';
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, END = 49.8;
export const LIFT = W(11) + 0.02, DROP = W(23), SMASH = W(120), BELLY = 26.2, FLOOR = 26.6;
/** Monotone cubic through [t, v] keys: no overshoot, no stop at every key. */
export function curve(keys) {
  const t = keys.map((k) => k[0]), v = keys.map((k) => k[1]), n = t.length, h = [], d = [], m = [];
  for (let i = 0; i < n - 1; i++) { h[i] = t[i + 1] - t[i]; if (!(h[i] > 0)) throw new Error(`motion keys out of order at ${t[i]}`); d[i] = (v[i + 1] - v[i]) / h[i]; }
  for (let i = 0; i < n; i++) { if (i === 0) m[i] = d[0]; else if (i === n - 1) m[i] = d[n - 2]; else if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return (T) => { T = Math.min(t[n - 1], Math.max(t[0], T)); let i = 0; while (i < n - 2 && t[i + 1] <= T) i++; const u = (T - t[i]) / h[i], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * v[i + 1] + (u3 - u2) * h[i] * m[i + 1]; };
}
const LOGALT = curve([[0, 0], [LIFT, 0], [4.2, 1.5], [5.0, 2.5], [5.84, 3.4], [DROP, 4.6], [7.85, 7.4], [9.1, 14], [10.7, 25], [12.2, 44], [14, 62], [16.1, 85], [18.9, 105], [21.0, 122], [22.2, 140], [30, 240], [31.5, 290], [34.4, 290], [35.7, 170], [W(118), 26], [SMASH, 3.7], [37.75, 4.3], [W(124), 9], [39.7, 80], [41.2, 210], [43, 320], [END, 330]].map(([t, a]) => [t, Math.log(1 + a)]));
/** Height of Bud's feet above the ground, metres (a compressed scale: 300 here stands for 2,000 feet). */
export const alt = (T) => Math.max(0, Math.exp(LOGALT(T)) - 1);
/** Where the ship is over the ground: the field, then (after 30 s) the firemen's corner, then out to sea. */
export const FIRE = [60, -8];
const OX = curve([[0, 0], [5, 0], [10, 1.5], [22, 12], [30, 24], [36.2, FIRE[0]], [38.2, FIRE[0] + 0.3], [41.2, 80], [43.4, 160], [END, 200]]), OZ = curve([[0, 0], [5, 0], [10, 1], [22, 4], [30, 2], [36.2, FIRE[1]], [38.2, FIRE[1] + 0.2], [41.1, 40], [43.3, 3300], [END, 3700]]);
export const over = (T) => [OX(T), OZ(T)];
/** Pendulum: how far the rope's low end is off the plumb line. */
const AMP = track([[LIFT, 0.03], [4.1, 0.16], [9.6, 0.2], [9.9, 0.42], [11.2, 0.3], [13.2, 0.16], [16.4, 0.18], [18.6, 0.12], [24, 0.3], [31.5, 0.3], [33, 0.16], [35, 0.08], [36.4, 0.05]]);
const SWEEP = curve([[36.2, 0], [W(118) + 0.05, -1.5], [SMASH, 0.1], [37.62, 1.35], [38.25, 0.35], [38.9, 0]]), HOUR = track([[41.1, 0], [41.7, 1], [42.7, 1], [43.3, 0.05], [43.6, 0]]);
export const sway = (T) => { const a = T < 36.4 ? AMP(T) : T < 38.9 ? 0.05 : lerp(0.05, 0.14, sm(38.9, 39.6, T)) * (1 - sm(43, 43.6, T)); return [a * Math.sin(T * 2.3 + 0.4) + (T > 36.2 && T < 38.9 ? SWEEP(T) : 0) + 1.7 * HOUR(T) * Math.sin((T - 41.1) * 4.1) - (T < LIFT ? 0.02 * Math.sin(T * 21) : 0), 0.6 * a * Math.sin(T * 1.7 + 1.1) + (T < LIFT ? 0.02 * Math.sin(T * 17) : 0)]; };
/** Winched in: the height of Bud's feet in the ship's frame, and the trolley that carries the rope from the hatch to the floor. */
export const lift = curve([[0, 0], [43.25, 0], [43.78, 8], [44.12, 19.5], [44.4, 26.0], [44.62, 26.95], [44.98, FLOOR], [END, FLOOR]]);
export const trolley = (T) => -1.75 * sm(44.5, 44.98, T);
export const inside = (T) => T > 44.3;
/** The rope at height y (ship's frame). Above the hatch it hangs straight from its block. */
export const PUSH = track([[45.0, 0], [45.4, 0.42], [W(160) - 0.18, 0.42], [W(160) + 0.12, 0.02], [END, 0]]);   // the winch man holds it aside, then offers it
export function ropeAt(T, y) { if (y >= BELLY || T > 44.3) return [(T > 44.9 ? PUSH(T) * clamp01((29.2 - y) / 1.6) : 0), y, trolley(T)]; const k = (BELLY - y) / BELLY, s = sway(T); return [s[0] * k, y, s[1] * k]; }
export const hit = (T, t0, a, d = 7) => (T > t0 ? a * Math.exp(-(T - t0) * d) : 0);
