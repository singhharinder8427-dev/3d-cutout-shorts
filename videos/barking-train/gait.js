// Where every four-legged animal is and where each of its paws stands, in film time. Pure arithmetic (route_check.mjs and paw_check.mjs run it in node).
// A planted paw never moves on the ground: it is put down where the shoulder or hip will be in the middle of its stance, and stays there until it lifts.
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
import { groundY as footY } from './map.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), HOME = { dog: [[-0.105, 0.285], [0.105, 0.285], [-0.105, -0.335], [0.105, -0.335]], deer: [[-0.074, 0.258], [0.074, 0.258], [-0.076, -0.378], [0.076, -0.378]] }, PH = { trot: [0, 0.5, 0.5, 0], walk: [0, 0.5, 0.5, 0], run: [0, 0.07, 0.5, 0.57] }, MID = 0.26;
/** One stretch of an animal's life: keys [T, x, z], turns [T, yaw, seconds?] (while it stands), lift(T) = extra height of the whole animal (a leap). */
function stretch({ kind, keys, turns = [], gait = 'trot', size = 1, lift = null, hide = false }) {
  const HZ = 60, t0 = keys[0][0], t1 = keys[keys.length - 1][0], n = Math.max(2, Math.ceil((t1 - t0) * HZ)) + 1, p = curve(keys), k = 1, at = (i) => t0 + (i * (t1 - t0)) / (n - 1), dt = (t1 - t0) / (n - 1), P = Array.from({ length: n }, (_, i) => p(at(i))), v = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return [(b[0] - a[0]) / (dt * (i && i < n - 1 ? 2 : 1)), (b[1] - a[1]) / (dt * (i && i < n - 1 ? 2 : 1))]; });
  let yaw = turns.length && turns[0][0] <= t0 ? turns[0][1] : null; const raw = v.map(([a, b], i) => { const s = Math.hypot(a, b), T = at(i), q = turns.filter((u) => T >= u[0]).pop(); if (s > 0.28 * k + 0.1) yaw = Math.atan2(a, b); else if (q && T < q[0] + 9) yaw = q[1]; return yaw; }); const f0 = raw.find((q) => q !== null) ?? 0; for (let i = 0; i < n; i++) if (raw[i] === null) raw[i] = f0;
  for (let i = 1; i < n; i++) raw[i] = raw[i - 1] + wrap(raw[i] - raw[i - 1]); const R = Math.round(0.42 * HZ), g = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-0.5 * ((i - R) / (0.14 * HZ)) ** 2)), gs = g.reduce((a, b) => a + b); const ya = raw.map((_, i) => g.reduce((s, w, j) => s + w * raw[Math.min(n - 1, Math.max(0, i + j - R))], 0) / gs);
  const sp = v.map(([a, b]) => Math.hypot(a, b)), yr = ya.map((q, i) => Math.abs(ya[Math.min(n - 1, i + 1)] - ya[Math.max(0, i - 1)]) / (2 * dt)), rate = sp.map((s, i) => (s + 0.33 * k * size * yr[i]) / (k * size * (0.72 + 0.36 * Math.min(5.5, s / k)))), ph = [0.02]; for (let i = 1; i < n; i++) ph.push(ph[i - 1] + (dt * (rate[i] + rate[i - 1])) / 2);
  const rests = [[t0 - 1, t0]];
  // it comes to rest on all fours: after every stop or turn it takes one or two small steps until each paw is under its own shoulder or hip
  for (let i = 1, S = 0.55; i < n; i++) if (rate[i] < 0.16 && rate[i - 1] >= 0.16) { let j = i; while (j < n && rate[j] < 0.16) j++; if ((j - i) * dt < 0.35) continue; rests.push([at(i), at(j - 1)]); const a = ph[i], tgt = Math.ceil((a + 0.62 - 0.02) * 2) / 2 + 0.02, len = Math.min(j - i, Math.round(S * HZ)), rest = ph[j - 1] - a, add = tgt - a - rest; for (let k2 = i; k2 < n; k2++) { const u = sm(0, 1, (k2 - i) / len); ph[k2] += add * u; if (k2 < i + len) rate[k2] = Math.max(rate[k2], 6 * (add / (len * dt)) * ((k2 - i) / len) * (1 - (k2 - i) / len) * 0.4); } i = j; }
  const idx = (T) => { const u = clamp01((T - t0) / (t1 - t0)) * (n - 1), i = Math.min(n - 2, Math.floor(u)); return [i, u - i]; }, get = (A, T) => { const [i, f] = idx(T); return A[i] + (A[i + 1] - A[i]) * f; };
  const inv = (f) => { if (f <= ph[0]) return t0; if (f >= ph[n - 1]) return t1; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ph[m] <= f) a = m; else b = m; } return at(a) + ((f - ph[a]) / (ph[b] - ph[a] || 1)) * dt; }, order = PH[gait], spot = (c) => { const a = inv(c - MID), b = inv(c), r = rests.find((q) => a < q[1] + 1e-6 && b > q[1]); return r ? r[1] : b; };
  const home = (T, i) => { const q = p(T), y = get(ya, T), [a, b] = HOME[kind][i], x = a * size, z = b * size; return [q[0] + Math.cos(y) * x + Math.sin(y) * z, q[1] - Math.sin(y) * x + Math.cos(y) * z]; };
  return { t0, t1, kind, hide, at(T) {
    const q = p(T), y = get(ya, T), s = get(sp, T), f = get(ph, T), r = get(rate, T), go = sm(0.05, 0.5, r), duty = lerp(0.62, gait === 'run' ? 0.34 : 0.44, sm(1.2 * k, 5 * k, s)), up = lift ? lift(T) : 0;
    const feet = HOME[kind].map((_, i) => { const u = f + order[i], m = Math.floor(u), c = u - m, w = c < duty ? 0 : (c - duty) / (1 - duty), e = w * w * (3 - 2 * w), A = home(spot(m + MID - order[i]), i), B = w ? home(spot(m + 1 + MID - order[i]), i) : A, x = lerp(A[0], B[0], e), z = lerp(A[1], B[1], e), h = (0.07 + 0.035 * Math.min(4, s / k)) * k * size * Math.sin(Math.PI * w) * go, G = lerp(footY(...A), footY(...B), e); return { x, z, y: Math.max(footY(x, z), G) + h + up, pitch: (i < 2 ? 1 : 0.9) * Math.sin(Math.PI * Math.min(1, w * 1.1)) * go * (0.6 + 0.12 * Math.min(4, s / k)), down: !w, w }; });
    // never a crossed leg: a foot in the air, or any foot while the body whirls round, is kept on its own side
    { const yr2 = Math.abs(get(ya, Math.min(t1, T + 0.04)) - get(ya, Math.max(t0, T - 0.04))) / 0.08, cy = Math.cos(y), sy = Math.sin(y); feet.forEach((o, i) => { const sd = i % 2 ? 1 : -1, lat = ((o.x - q[0]) * cy - (o.z - q[1]) * sy) * sd, least = 0.035 * size, k2 = o.w > 0 ? sm(0, 0.25, o.w) * sm(1, 0.75, o.w) : 0, a = Math.max(k2, sm(1.2, 3.0, yr2)); if (lat < least && a > 0) { const d = (least - lat) * a * sd; o.x += cy * d; o.z -= sy * d; if (!(o.w > 0) && a > 0.02) o.spin = true; } }); }
    // the ground under shoulders and hips, averaged over a quarter of a second: a step in the ground never snaps the body
    let yF = 0, yH = 0, gw = 0; for (let j = -5; j <= 5; j++) { const t = Math.min(t1, Math.max(t0, T + j * 0.032)), w = Math.exp(-0.5 * (j / 2.4) ** 2), g4 = [0, 1, 2, 3].map((i) => footY(...home(t, i))); yF += w * (g4[0] + g4[1]) / 2; yH += w * (g4[2] + g4[3]) / 2; gw += w; } yF /= gw; yH /= gw;
    // running down off a height, a paw in the air folds under the body, never up beside the hip
    feet.forEach((o, i) => { if (o.w > 0) { const cap = Math.max(footY(o.x, o.z) + 0.02, (i < 2 ? yF : yH) + up + 0.21 * k * size), b = sm(0, 0.22, o.w) * (1 - sm(0.85, 1, o.w)); o.y = lerp(o.y, Math.min(o.y, cap), b); } }); const w2 = f * 2 * Math.PI * (gait === 'run' ? 1 : 2);
    return { x: q[0], z: q[1], y: (yF + yH) / 2 + up, slope: Math.atan2(yF - yH, 0.62 * k * size), yaw: y, v: s, feet, bob: 0.02 * k * go * Math.min(2, s) * Math.cos(w2), rock: gait === 'run' ? 0.11 * go * Math.sin(w2) * Math.min(1, s / (3 * k)) : 0, up }; } };
}
const life = (list) => { const S = list.map(stretch); return (T) => { const s = S.find((q) => T >= q.t0 && T < q.t1); return s ? s.at(T) : null; }; };
const Wd = Math.PI * -0.5, Ed = Math.PI * 0.5, Nd = Math.PI;                    // yaw: 0 = towards the lens (+z), Ed = east, Wd = west
void Wd; void Ed; void Nd; void END; void E;
/** A run for the trees: bounds with a lift of the whole body, the speed growing from nothing. */
const bolt = (size, t0, [x, z], [x1, z1], yaw0, dur = 2.4, h = 0.34) => ({ kind: 'deer', size, gait: 'run', keys: [[t0 - PRE, x, z], [t0 + 0.10, x, z], [t0 + 0.30, x + (x1 - x) * 0.02, z + (z1 - z) * 0.02], [t0 + dur * 0.36, lerp(x, x1, 0.18), lerp(z, z1, 0.20)], [t0 + dur * 0.66, lerp(x, x1, 0.55), lerp(z, z1, 0.57)], [t0 + dur, x1, z1]], turns: [[t0 - PRE, yaw0], [t0 - 0.02, Math.atan2(x1 - x, z1 - z)]], lift: (T) => { const u = (T - t0 - 0.22) / 0.52; return u > 0 ? h * Math.abs(Math.sin(Math.PI * u)) ** 1.2 * sm(0, 0.3, u) : 0; } });
const PRE = 0.5;
const still = (size, t0, t1, [x, z], yaw) => ({ kind: 'deer', size, keys: [[t0, x, z], [t1, x, z]], turns: [[t0, yaw]] });
/** Standing, then walking somewhere (keys [T, x, z]), then standing; yaws: [T, yaw]. */
const stroll = (size, keys, turns) => ({ kind: 'deer', size, gait: 'walk', keys, turns });
import { EV, XS } from './map.js';
const F0 = 17.4, Q0 = W(62), HE = 27.2, H0 = 32.0, H1 = EV.run, N0 = 52.3, N1 = EV.bolt, ST = EV.stroll;
export const SIZE = { stag: 1.14, buck: 1.02, d1: 1.0, d2: 1.03, d3: 0.97, d4: 1.0, d5: 0.98, f1: 0.66, f2: 0.62 };
const Z = SIZE, herd = (n, a, b, yaw, t, to, run) => [stroll(Z[n], b ? [[H0, ...a], [t, ...a], [t + 0.5, lerp(a[0], b[0], 0.22), lerp(a[1], b[1], 0.22)], [t + 1.5, lerp(a[0], b[0], 0.8), lerp(a[1], b[1], 0.8)], [t + 2.0, ...b], [run - PRE, ...b]] : [[H0, ...a], [run - PRE, ...a]], [[H0, yaw], ...(b ? [[t + 2.0, to]] : [])]), bolt(Z[n], run, b || a, [(b || a)[0] + 1.2 * (hash2(n) - 0.35) * 3, -17.5 - 2 * hash2(n + 'q')], b ? to : yaw, 2.5)];
const hash2 = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 997; };
const night = (n, a, yaw, dt) => [still(Z[n], N0, N1 + dt - PRE, a, yaw), bolt(Z[n], N1 + dt, a, [a[0] + 3 * (hash2(n) - 0.4), -18], yaw, 2.3)];
export const STAGX = XS + 0.42 + 0.27 + 0.86;
export const DEER = {
  stag: life([still(Z.stag, F0, HE, [13.35, -5.7], 0.75), ...herd('stag', [43.2, -2.5], [STAGX, 0.02], -0.9, ST, Wd, H1 + 0.02), ...night('stag', [57.3, -0.25], -0.85, 0.0)]),
  buck: life([still(Z.buck, F0, HE, [12.55, -7.5], 1.3), ...herd('buck', [45.3, -1.9], [43.6, 0.75], -0.5, ST + 0.25, -0.75, H1 + 0.10), ...night('buck', [55.9, -1.5], -0.5, 0.10)]),
  d1: life([still(Z.d1, -0.1, EV.hop - 0.05 - PRE, [14.5, 0.0], -1.0), bolt(Z.d1, EV.hop - 0.05, [14.5, 0.0], [17.5, -15], -1.0, 2.2), still(Z.d1, F0, HE, [15.1, -6.45], 0.1), ...herd('d1', [44.4, -3.3], [44.5, -0.9], 0.2, ST + 0.15, -1.3, H1 + 0.06), ...night('d1', [56.3, -0.30], 0.1, 0.05)]),
  d2: life([stroll(Z.d2, [[F0, 14.1, -7.3], [20.75, 14.1, -7.3], [21.15, 14.35, -6.3], [21.75, 15.05, -4.0], [22.45, 15.1, -1.6], [22.95, 15.02, -0.42], [23.15, 15.02, -0.26], [HE, 15.02, -0.26]], [[F0, 0.25], [23.15, 0.0]]), ...herd('d2', [46.3, -3.0], [45.6, -0.1], -0.2, ST + 0.35, -1.5, H1 + 0.13), ...night('d2', [58.5, 0.25], -0.9, 0.08)]),
  d3: life([stroll(Z.d3, [[F0, 13.5, -8.1], [20.95, 13.5, -8.1], [21.45, 14.3, -6.4], [22.25, 15.3, -3.9], [23.05, 16.4, -1.5], [23.45, 16.6, -0.95], [HE, 16.6, -0.95]], [[F0, 0.4], [23.45, -0.5]]), ...herd('d3', [46.9, 0.0], null, -1.0, 0, 0, H1 + 0.08), ...night('d3', [58.0, -1.9], -0.3, 0.14)]),
  d4: life([still(Z.d4, F0, HE, [14.75, -8.6], 0.0), ...herd('d4', [48.8, 0.15], null, -1.7, 0, 0, H1 + 0.16)]),
  d5: life([stroll(Z.d5, [[F0, 15.9, -8.0], [20.85, 15.9, -8.0], [21.65, 15.4, -5.4], [22.65, 14.6, -2.9], [23.35, 13.75, -1.3], [23.55, 13.6, -1.1], [HE, 13.6, -1.1]], [[F0, -0.2], [23.55, -0.6]]), ...herd('d5', [45.3, -4.2], [46.5, -1.5], 0.3, ST + 0.45, -0.8, H1 + 0.04), ...night('d5', [59.3, -0.9], -1.1, 0.18)]),
  f1: life([still(Z.f1, -0.1, EV.hop + 0.05 - PRE, [15.35, 0.35], -1.3), bolt(Z.f1, EV.hop + 0.05, [15.35, 0.35], [18.2, -14], -1.3, 2.2), stroll(Z.f1, [[F0, 13.05, -6.7], [21.05, 13.05, -6.7], [21.75, 14.3, -5.0], [22.45, 15.2, -3.1], [23.05, 15.75, -1.0], [23.45, 15.85, -0.10], [23.55, 15.85, 0.03], [HE, 15.85, 0.03]], [[F0, 0.64], [23.55, 0.0]]), ...herd('f1', [44.1, -1.9], [42.75, -1.0], -0.4, ST + 0.4, -1.3, H1 + 0.12), ...night('f1', [57.0, 0.62], -0.5, 0.12)]),
  f2: life([...herd('f2', [47.3, -2.2], [47.6, -1.0], 0.2, ST + 0.5, -1.0, H1 + 0.2), still(Z.f2, 62.3, 67.4, [67.75, -6.1], -0.15)]),
};
import { BENCH, PY } from './map.js';
export const SEATY = 0.47;
const dv = EV.dive, off = (T) => (T < dv - 0.05 ? SEATY : T < dv + 0.34 ? SEATY * (1 - ((T - dv + 0.05) / 0.39) ** 2) + 0.10 * Math.sin(Math.PI * clamp01((T - dv + 0.05) / 0.39)) : 0);
/** The old dog on his own feet: on the bench, down, under it; and on the bench again at the end. On the train he lies (scene.js). */
export const dog = life([
  { kind: 'dog', gait: 'run', lift: off, keys: [[-0.1, BENCH[0], BENCH[1] - 0.02], [dv - 0.18, BENCH[0], BENCH[1] - 0.02], [dv, BENCH[0] - 0.20, BENCH[1] + 0.06], [dv + 0.34, BENCH[0] - 1.16, BENCH[1] + 0.62], [dv + 0.62, BENCH[0] - 1.10, BENCH[1] + 0.22], [dv + 0.98, BENCH[0] - 0.24, BENCH[1] + 0.06], [dv + 1.15, BENCH[0] + 0.02, BENCH[1] + 0.02], [20.6, BENCH[0] + 0.02, BENCH[1] + 0.02]], turns: [[-0.1, 0.05], [dv - 0.16, -0.9], [dv + 1.0, 0.35]] },
  { kind: 'dog', lift: () => SEATY, keys: [[67.3, BENCH[0], BENCH[1] - 0.02], [LEN + 0.1, BENCH[0], BENCH[1] - 0.02]], turns: [[67.3, 0.05]] },
]);
void PY;
