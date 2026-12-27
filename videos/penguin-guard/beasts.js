// Where every four-legged animal is and where each of its paws stands, in film time. Pure arithmetic (route_check.mjs and paw_check.mjs run it in node).
// A planted paw never moves on the ground: it is put down where the shoulder or hip will be in the middle of its stance, and stays there until it lifts.
import { clamp01, E, END, LEN, lerp, sm, W } from './time.js';
import { curve } from './curve.js';
import { EDGE, EV, footY, PREY, ROCK, X } from './map.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), HOME = { dog: [[-0.105, 0.285], [0.105, 0.285], [-0.105, -0.335], [0.105, -0.335]], fox: [[-0.046, 0.172], [0.046, 0.172], [-0.046, -0.168], [0.046, -0.168]] }, PH = { trot: [0, 0.5, 0.5, 0], walk: [0, 0.5, 0.5, 0], run: [0, 0.07, 0.5, 0.57] }, MID = 0.26;
/** One stretch of an animal's life: keys [T, x, z], turns [T, yaw, seconds?] (while it stands), lift(T) = extra height of the whole animal (a leap). */
function stretch({ kind, keys, turns = [], gait = 'trot', size = 1, lift = null, hide = false }) {
  const HZ = 60, t0 = keys[0][0], t1 = keys[keys.length - 1][0], n = Math.max(2, Math.ceil((t1 - t0) * HZ)) + 1, p = curve(keys), k = kind === 'dog' ? 1 : 0.5, at = (i) => t0 + (i * (t1 - t0)) / (n - 1), dt = (t1 - t0) / (n - 1), P = Array.from({ length: n }, (_, i) => p(at(i))), v = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return [(b[0] - a[0]) / (dt * (i && i < n - 1 ? 2 : 1)), (b[1] - a[1]) / (dt * (i && i < n - 1 ? 2 : 1))]; });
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
    // the ground under shoulders and hips, averaged over a quarter of a second: a step in the ground never snaps the body
    let yF = 0, yH = 0, gw = 0; for (let j = -5; j <= 5; j++) { const t = Math.min(t1, Math.max(t0, T + j * 0.032)), w = Math.exp(-0.5 * (j / 2.4) ** 2), g4 = [0, 1, 2, 3].map((i) => footY(...home(t, i))); yF += w * (g4[0] + g4[1]) / 2; yH += w * (g4[2] + g4[3]) / 2; gw += w; } yF /= gw; yH /= gw;
    // running down off a height, a paw in the air folds under the body, never up beside the hip
    feet.forEach((o, i) => { if (o.w > 0) { const cap = Math.max(footY(o.x, o.z) + 0.02, (i < 2 ? yF : yH) + up + 0.21 * k * size), b = sm(0, 0.22, o.w) * (1 - sm(0.85, 1, o.w)); o.y = lerp(o.y, Math.min(o.y, cap), b); } }); const w2 = f * 2 * Math.PI * (gait === 'run' ? 1 : 2);
    return { x: q[0], z: q[1], y: (yF + yH) / 2 + up, slope: Math.atan2(yF - yH, 0.62 * k * size), yaw: y, v: s, feet, bob: 0.02 * k * go * Math.min(2, s) * Math.cos(w2), rock: gait === 'run' ? 0.11 * go * Math.sin(w2) * Math.min(1, s / (3 * k)) : 0, up }; } };
}
const life = (list) => { const S = list.map(stretch); return (T) => { const s = S.find((q) => T >= q.t0 && T < q.t1); return s ? s.at(T) : null; }; };
const Wd = Math.PI * -0.5, Ed = Math.PI * 0.5, RX = ROCK.x, RZ = ROCK.z;                    // yaw: 0 = towards the lens (+z), Ed = east, Wd = west
// ---------------------------------------------------------------- the farmer's dog
const G = 9.8, TRAYH = 0.72, leap = (T) => (T < EV.land ? (T < -0.12 ? TRAYH : Math.max(0, T < 0 ? lerp(TRAYH, 0.88, sm(-0.12, 0.0, T)) : 0.88 + 0.75 * T - 0.5 * G * T * T * 1.62)) : 0);
export const hero = life([
  { kind: 'dog', gait: 'run', lift: leap, keys: [[-0.2, 5.75, -1.72], [0, 5.0, -1.55], [EV.land, 3.72, -1.22], [1.15, 1.75, -0.72], [2.05, 0.62, -0.42], [W(23), 0.6, -0.4]], turns: [[0, Wd], [W(17), 1.75]] },
  { kind: 'dog', keys: [[W(23), 0.6, -0.4], [W(51) - 0.2, 0.6, -0.4], [W(52), 0.0, -0.36], [W(54), -1.95, -0.2], [W(59), -5.2, -0.12], [W(61), -6.4, -0.3], [W(64) - 0.2, -7.75, -0.72], [W(65), RX - 0.06, RZ], [W(74) - 0.4, RX - 0.06, RZ], [W(77), -7.6, -0.62], [W(79) + 0.2, PREY[0] - 0.72, -0.3], [W(89) + 0.4, PREY[0] - 0.72, -0.3], [W(93), RX + 0.1, RZ + 0.02], [W(152) - 0.3, RX + 0.1, RZ + 0.02]], turns: [[W(23), 1.75], [W(45) + 0.2, 1.35], [W(48) + 0.28, Wd], [W(66), 1.35], [W(80), 1.4], [W(94), 1.32]] },
  { kind: 'dog', gait: 'run', lift: (T) => 0.20 * Math.sin(Math.PI * clamp01((T - W(154) + 0.12) / 0.46)) ** 1.3, keys: [[W(152) - 0.3, RX + 0.1, RZ + 0.02], [W(153) + 0.18, RX + 0.12, RZ + 0.03], [W(154) + 0.02, RX + 0.95, RZ + 0.32], [W(155) + 0.2, -5.3, -0.2], [W(158) + 0.12, -3.3, -0.06], [E(158) + 0.14, -2.62, -0.02], [E(158) + 1.3, -2.58, 0]], turns: [[W(150), 1.32]] },
  // the last second of the film is the first: she stands on the ute's bed, gathers herself and leaps
  { kind: 'dog', gait: 'run', lift: (T) => leap(T - LEN), keys: [[LEN - 1.1, 6.05, -1.8], [LEN - 0.34, 6.05, -1.8], [LEN - 0.2, 5.75, -1.72], [LEN, 5.0, -1.55], [LEN + EV.land, 3.72, -1.22]], turns: [[LEN - 1.1, Wd]] },
]);
// ---------------------------------------------------------------- the foxes
export const FSTOP = [-5.05, -0.3];
export const fox1 = life([
  { kind: 'fox', gait: 'walk', keys: [[W(11), X(-9.0), -2.5], [W(17) - 0.15, X(-9.0), -2.5], [W(18) + 0.2, X(-8.95), -1.95], [W(23), X(-8.95), -1.93]], turns: [[W(11), 0.35]] },
  { kind: 'fox', gait: 'walk', keys: [[W(57), 1.1, 3.6], [W(60) - 0.05, -0.35, 1.5], [W(62), -1.05, 0.75], [W(63) + 0.1, -1.75, 0.4], [W(67), -1.85, 0.36]], turns: [[W(57), -2.6]] },
  { kind: 'fox', keys: [[W(89) + 0.35, 8.2, 0.75], [W(92), 5.7, 0.35], [W(94), 4.7, -0.25], [E(98), 3.85, -1.5], [W(100), 3.40, -2.10], [W(107) - 0.12, 3.42, -2.12], [W(108), 3.3, -1.35], [E(111), 0.9, -0.5], [W(115), -1.6, -0.3], [W(120), -4.3, -0.28], [W(122), ...FSTOP], [W(132) + 0.12, ...FSTOP], [W(133) + 0.02, -4.75, -0.25], [W(133) + 0.3, -3.5, -0.2], [E(133) + 0.1, -2.2, -0.12], [E(133) + 0.9, 2.6, 0.35], [E(133) + 2, 9.5, 1.5]], turns: [[W(99), Wd], [W(106) + 0.1, -0.2], [W(122), Wd], [W(132) - 0.05, 1.5]] },
  { kind: 'fox', gait: 'walk', keys: [[W(160) - 0.6, X(-9.3), -1.6], [W(166), X(-9.35), -1.75], [W(168) - 0.1, X(-9.7), -2.5], [W(168) + 1, X(-9.9), -3.6]], turns: [[W(160) - 0.6, 2.9]] },
  { kind: 'fox', gait: 'walk', keys: [[W(214), -5.2, 0.55], [W(218), -6.15, 0.42], [W(219), -6.75, 0.35], [W(220), -7.0, 0.32], [E(221) + 0.6, -7.05, 0.32]], turns: [[W(214), Wd], [W(220), -0.45]] },
]);
export const fox2 = life([{ kind: 'fox', gait: 'walk', size: 0.94, keys: [[W(214), -5.6, 1.7], [W(218), -6.5, 1.3], [W(219) + 0.1, -7.2, 1.1], [W(220) + 0.1, -7.5, 1.02], [E(221) + 0.6, -7.55, 1.0]], turns: [[W(214), -1.9], [W(220) + 0.1, 0.35]] }]);
// ---------------------------------------------------------------- the pair
export const DOG2 = [1.80, -1.42], DOG3 = [3.28, -1.12];
export const dog2 = life([
  { kind: 'dog', keys: [[W(168), 3.3, 0.2], [W(172) - 0.05, 3.3, 0.2], [W(173), 2.55, 0.14], [W(174), 1.35, 0.08], [W(176), -1.6, 0.0], [E(178), -4.75, -0.35], [W(181), -7.6, 0.9], [W(184), -8.7, 1.8], [W(199), -8.7, 1.82]], turns: [[W(168), Wd], [W(184), 1.95]] },
  { kind: 'dog', keys: [[W(209), EDGE[0] - 0.3, -0.42], [W(222), EDGE[0] - 0.3, -0.42]], turns: [[W(209), -1.5]] },
  { kind: 'dog', keys: [[W(225), -1.6, 0.2], [W(229), -0.2, -0.1], [W(230), 1.0, -0.62], [W(232) - 0.1, ...DOG2], [LEN + 1, ...DOG2]], turns: [[W(232) - 0.35, 2.15]] },
]);
export const dog3 = life([
  { kind: 'dog', size: 0.96, keys: [[W(168), 3.5, 0.82], [W(172) - 0.02, 3.5, 0.82], [W(173) + 0.02, 2.75, 0.76], [W(174) + 0.02, 1.5, 0.7], [W(176), -1.45, 0.56], [E(178), -4.6, 0.22], [W(181), -8.4, 1.2], [W(185), -11.2, 1.75], [W(199), -11.2, 1.77]], turns: [[W(168), Wd], [W(185), 0.4]] },
  { kind: 'dog', size: 0.96, keys: [[W(209), EDGE[0] - 0.25, 0.42], [W(222), EDGE[0] - 0.25, 0.42]], turns: [[W(209), -1.65]] },
  { kind: 'dog', size: 0.96, keys: [[W(222), ...DOG3], [LEN + 1, ...DOG3]], turns: [[W(222), -2.2]] },
]);
void Ed; void END;
