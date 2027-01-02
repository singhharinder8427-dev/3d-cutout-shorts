// Where every deer, boar and piglet is and where each of its hooves stands, in film time. Pure arithmetic.
// A planted hoof never moves on the ground: it is put down where the shoulder or hip will be in the middle of its stance, and stays there until it lifts. (The engine is the penguin film's, for other legs.)
import { clamp01, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
import { EV, FENCEX } from './map.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), KK = { deer: 1.25, boar: 0.95, piglet: 0.95 }, HOME = { deer: [[-0.07, 0.272], [0.07, 0.272], [-0.07, -0.372], [0.07, -0.372]], boar: [[-0.098, 0.232], [0.098, 0.232], [-0.096, -0.34], [0.096, -0.34]] }, PH = { trot: [0, 0.5, 0.5, 0], walk: [0, 0.5, 0.5, 0], run: [0, 0.07, 0.5, 0.57] }, MID = 0.26;
/** One stretch of an animal's life: keys [T, x, z], turns [T, yaw, seconds?] (while it stands), lift(T) = extra height of the whole animal (a leap). */
function stretch({ kind, keys, turns = [], gait = 'trot', size = 1, lift = null, hide = false, hold = null }) {
  const HZ = 60, t0 = keys[0][0], t1 = keys[keys.length - 1][0], n = Math.max(2, Math.ceil((t1 - t0) * HZ)) + 1, p = curve(keys), k = KK[kind] * (kind === 'deer' ? 1 : size), at = (i) => t0 + (i * (t1 - t0)) / (n - 1), dt = (t1 - t0) / (n - 1), P = Array.from({ length: n }, (_, i) => p(at(i))), v = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return [(b[0] - a[0]) / (dt * (i && i < n - 1 ? 2 : 1)), (b[1] - a[1]) / (dt * (i && i < n - 1 ? 2 : 1))]; });
  let yaw = turns.length && turns[0][0] <= t0 ? turns[0][1] : null; const raw = v.map(([a, b], i) => { const s = Math.hypot(a, b), T = at(i), q = turns.filter((u) => T >= u[0]).pop(); if (s > 0.28 * k + 0.1 && !(hold && T > hold[0] && T < hold[1])) yaw = Math.atan2(a, b); else if (q && T < q[0] + 12) yaw = q[1]; return yaw; }); const f0 = raw.find((q) => q !== null) ?? 0; for (let i = 0; i < n; i++) if (raw[i] === null) raw[i] = f0;
  for (let i = 1; i < n; i++) raw[i] = raw[i - 1] + wrap(raw[i] - raw[i - 1]); const R = Math.round(0.42 * HZ), g = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (0.14 * HZ)) ** 2)), gs = g.reduce((a, b) => a + b); const ya = raw.map((_, i) => g.reduce((s, w, j) => s + w * raw[Math.min(n - 1, Math.max(0, i + j - R))], 0) / gs);
  const sp = v.map(([a, b]) => Math.hypot(a, b)), yr = ya.map((q, i) => Math.abs(ya[Math.min(n - 1, i + 1)] - ya[Math.max(0, i - 1)]) / (2 * dt)), rate = sp.map((s, i) => (s + 0.33 * k * size * yr[i]) / (k * size * (0.72 + 0.36 * Math.min(5.5, s / k)))), ph = [0.02]; for (let i = 1; i < n; i++) ph.push(ph[i - 1] + (dt * (rate[i] + rate[i - 1])) / 2);
  const rests = [[t0 - 1, t0]];
  // it comes to rest on all fours: after every stop or turn it takes one or two small steps until each paw is under its own shoulder or hip
  for (let i = 1, S = 0.55; i < n; i++) if (rate[i] < 0.16 && rate[i - 1] >= 0.16) { let j = i; while (j < n && rate[j] < 0.16) j++; if ((j - i) * dt < 0.35) continue; rests.push([at(i), at(j - 1)]); const a = ph[i], tgt = Math.ceil((a + 0.62 - 0.02) * 2) / 2 + 0.02, len = Math.min(j - i, Math.round(S * HZ)), rest = ph[j - 1] - a, add = tgt - a - rest; for (let k2 = i; k2 < n; k2++) { const u = sm(0, 1, (k2 - i) / len); ph[k2] += add * u; if (k2 < i + len) rate[k2] = Math.max(rate[k2], 6 * (add / (len * dt)) * ((k2 - i) / len) * (1 - (k2 - i) / len) * 0.4); } i = j; }
  const idx = (T) => { const u = clamp01((T - t0) / (t1 - t0)) * (n - 1), i = Math.min(n - 2, Math.floor(u)); return [i, u - i]; }, get = (A, T) => { const [i, f] = idx(T); return A[i] + (A[i + 1] - A[i]) * f; };
  const inv = (f) => { if (f <= ph[0]) return t0; if (f >= ph[n - 1]) return t1; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ph[m] <= f) a = m; else b = m; } return at(a) + ((f - ph[a]) / (ph[b] - ph[a] || 1)) * dt; }, order = PH[gait], spot = (c) => { const a = inv(c - MID), b = inv(c), r = rests.find((q) => a < q[1] + 1e-6 && b > q[1]); return r ? r[1] : b; };
  const home = (T, i) => { const q = p(T), y = get(ya, T), [a, b] = HOME[kind === 'piglet' ? 'boar' : kind][i], x = a * size, z = b * size; return [q[0] + Math.cos(y) * x + Math.sin(y) * z, q[1] - Math.sin(y) * x + Math.cos(y) * z]; };
  return { t0, t1, kind, hide, at(T) {
    const q = p(T), y = get(ya, T), s = get(sp, T), f = get(ph, T), r = get(rate, T), go = sm(0.05, 0.5, r), duty = lerp(0.62, gait === 'run' ? 0.34 : 0.44, sm(1.2 * k, 5 * k, s)), up = lift ? lift(T) : 0;
    const feet = HOME[kind === 'piglet' ? 'boar' : kind].map((_, i) => { const u = f + order[i], m = Math.floor(u), c = u - m, w = c < duty ? 0 : (c - duty) / (1 - duty), e = w * w * (3 - 2 * w), A = home(spot(m + MID - order[i]), i), B = w ? home(spot(m + 1 + MID - order[i]), i) : A, x = lerp(A[0], B[0], e), z = lerp(A[1], B[1], e), h = (0.07 + 0.035 * Math.min(4, s / k)) * k * size * Math.sin(Math.PI * w) * go, G = lerp(0, 0, e); return { x, z, y: Math.max(0, G) + h + up, pitch: (i < 2 ? 1 : 0.9) * Math.sin(Math.PI * Math.min(1, w * 1.1)) * go * (0.6 + 0.12 * Math.min(4, s / k)), down: !w, w }; });
    // the ground under shoulders and hips, averaged over a quarter of a second: a step in the ground never snaps the body
    let yF = 0, yH = 0, gw = 0; for (let j = -5; j <= 5; j++) { const t = Math.min(t1, Math.max(t0, T + j * 0.032)), w = Math.exp(-0.5 * (j / 2.4) ** 2), g4 = [0, 1, 2, 3].map((i) => 0); yF += w * (g4[0] + g4[1]) / 2; yH += w * (g4[2] + g4[3]) / 2; gw += w; } yF /= gw; yH /= gw;
    // running down off a height, a paw in the air folds under the body, never up beside the hip
    feet.forEach((o, i) => { if (o.w > 0) { const cap = Math.max(0 + 0.02, (i < 2 ? yF : yH) + up + 0.21 * k * size), b = sm(0, 0.22, o.w) * (1 - sm(0.85, 1, o.w)); o.y = lerp(o.y, Math.min(o.y, cap), b); } }); const w2 = f * 2 * Math.PI * (gait === 'run' ? 1 : 2);
    return { x: q[0], z: q[1], y: (yF + yH) / 2 + up, slope: Math.atan2(yF - yH, 0.62 * k * size), yaw: y, v: s, feet, bob: 0.02 * k * go * Math.min(2, s) * Math.cos(w2), rock: gait === 'run' ? 0.11 * go * Math.sin(w2) * Math.min(1, s / (3 * k)) : 0, up }; } };
}
const life = (list) => { const S = list.map(stretch); return (T) => { const s = S.find((q) => T >= q.t0 && T < q.t1); return s ? s.at(T) : null; }; };
const E90 = Math.PI / 2, jumpAt = (t0, d, h) => (T) => { const u = clamp01((T - t0 + d / 2) / d); return h * 4 * u * (1 - u); };
// yaw: 0 = towards the path (+z), E90 = east, -E90 = west
export const PUSH = [W(100) - 0.02, W(102) + 0.55];
export const big = life([
  { kind: 'boar', keys: [[30.2, 16.6, -2.7], [30.9, 15.5, -2.85], [31.5, 14.1, -3.1], [32.05, 12.85, -3.3], [32.35, 12.36, -3.36], [34.5, 12.36, -3.36], [35.0, 12.34, -3.34], [36.9, 12.34, -3.34]], turns: [[30.2, -E90], [32.3, -1.5], [34.55, 0.5]] },
  { kind: 'boar', gait: 'run', hold: [EV.crash, EV.crash + 1.12], keys: [[45.2, 17.2, -2.1], [45.7, 15.9, -2.2], [46.5, 13.9, -2.42], [EV.crash + 0.16, 13.14, -2.5], [EV.crash + 0.32, 13.26, -2.48], [EV.crash + 1.15, 13.28, -2.48], [EV.crash + 1.5, 14.0, -2.0], [EV.crash + 2.4, 17.6, -0.8]], turns: [[45.2, -E90], [EV.crash + 1.1, 0.9]] },
]);
export const second = life([
  { kind: 'boar', gait: 'walk', keys: [[28.9, 10.2, -4.62], [PUSH[0], 10.2, -4.58], [PUSH[1], 10.2, -3.62], [36.9, 10.2, -3.6]], turns: [[28.9, 0]] },
  { kind: 'boar', gait: 'run', hold: [EV.crash, EV.crash + 1.02], keys: [[45.2, 7.6, -3.5], [45.7, 8.8, -3.2], [46.5, 10.85, -2.68], [EV.crash + 0.16, 11.64, -2.54], [EV.crash + 0.32, 11.52, -2.56], [EV.crash + 1.05, 11.50, -2.56], [EV.crash + 1.4, 10.8, -2.0], [EV.crash + 2.3, 7.4, -0.6]], turns: [[45.2, E90], [EV.crash + 1.0, -0.9]] },
]);
export const third = life([{ kind: 'boar', keys: [[33.6, 16.2, -8.4], [34.6, 14.3, -6.9], [35.05, 13.45, -6.12], [36.9, 13.42, -6.1]], turns: [[33.6, -0.9], [35.0, -0.45]] }]);
const PS = 0.46;
export const pig1 = life([
  { kind: 'piglet', size: PS, gait: 'walk', keys: [[28.9, 10.86, -3.02], [PUSH[0] + 0.08, 10.86, -3.0], [PUSH[1] + 0.05, 10.86, -2.45], [36.9, 10.86, -2.43]], turns: [[28.9, 0]] },
  { kind: 'piglet', size: PS, lift: (T) => jumpAt(EV.gun + 0.16, 0.34, 0.30)(T) + jumpAt(EV.gun + 0.62, 0.28, 0.16)(T), keys: [[50.4, 0.3, -3.3], [51.0, 0.05, -3.35], [51.9, -1.13, -3.5], [EV.voice + 0.1, -1.15, -3.5], [EV.voice + 0.45, -0.7, -3.3], [EV.voice + 1.1, 1.5, -2.6], [EV.voice + 1.5, 3.4, -1.9]], turns: [[50.4, -1.5], [51.9, -1.35], [EV.voice + 0.08, 1.2]] },
]);
export const pig2 = life([
  { kind: 'piglet', size: PS * 0.94, gait: 'walk', keys: [[28.9, 11.98, -3.2], [PUSH[0] + 0.16, 11.98, -3.18], [PUSH[1] + 0.12, 11.98, -2.6], [36.9, 11.98, -2.58]], turns: [[28.9, 0]] },
  { kind: 'piglet', size: PS * 0.94, lift: (T) => jumpAt(EV.gun + 0.20, 0.36, 0.36)(T) + jumpAt(EV.gun + 0.66, 0.28, 0.14)(T), keys: [[50.4, 0.5, -4.2], [51.15, 0.3, -4.2], [52.05, -0.92, -4.2], [EV.voice + 0.16, -0.94, -4.2], [EV.voice + 0.5, -0.5, -4.2], [EV.voice + 1.1, 1.7, -4.4], [EV.voice + 1.5, 3.7, -4.7]], turns: [[50.4, -1.5], [52.0, -1.45], [EV.voice + 0.14, 1.3]] },
]);
/** The doe nose to nose with the wolf; then she and the stag run for the fence. */
export const DOE = [-0.52, -3.28], over = (t) => jumpAt(t, 0.62, 1.02);
const T1 = EV.leap - 0.06, T2 = EV.leap + 0.36;
export const doe = life([
  { kind: 'deer', gait: 'walk', keys: [[35.6, 4.2, -4.0], [36.4, 2.1, -3.75], [37.0, 0.95, -3.55], [W(131) + 0.1, 0.30, -3.42], [W(133) - 0.1, -0.15, -3.34], [W(133) + 0.45, ...DOE], [44.42, ...DOE], [44.6, -0.45, -3.3]], turns: [[35.6, -1.35], [38.7, -1.27]] },
  { kind: 'deer', gait: 'run', lift: over(T2), keys: [[44.6, -0.2, -3.45], [44.95, 0.8, -3.4], [45.4, 2.9, -3.3], [T2, FENCEX, -3.2], [T2 + 0.4, 7.2, -3.6], [T2 + 1.0, 10.0, -6.0], [T2 + 1.7, 13.2, -10.5]], turns: [[44.6, E90]] },
]);
export const stag = life([
  { kind: 'deer', gait: 'walk', size: 1.08, keys: [[35.6, 6.0, -5.1], [36.4, 4.4, -4.95], [37.6, 2.2, -4.75], [38.3, 1.45, -4.65], [44.4, 1.42, -4.65], [44.6, 1.45, -4.6]], turns: [[35.6, -1.4], [38.2, -1.15]] },
  { kind: 'deer', gait: 'run', size: 1.08, lift: over(T1), keys: [[44.6, 1.5, -4.4], [44.9, 2.2, -3.6], [45.15, 3.2, -2.9], [T1, FENCEX, -2.55], [T1 + 0.4, 7.3, -2.7], [T1 + 1.0, 9.9, -5.2], [T1 + 1.8, 12.4, -10.5]], turns: [[44.6, 1.2]] },
]);
/** A second doe, who eats with the gang. */
export const doe2 = life([{ kind: 'deer', gait: 'walk', size: 0.96, keys: [[33.4, 10.9, -7.6], [34.4, 11.5, -6.1], [34.95, 11.88, -5.3], [36.9, 11.9, -5.28]], turns: [[33.4, 0.4], [35.0, 0.62]] }]);
export const over1 = T1, over2 = T2; void END; void LEN;
