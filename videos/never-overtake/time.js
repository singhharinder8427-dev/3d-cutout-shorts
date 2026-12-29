// Film time of "Never Overtake This Truck": word times, events, tracks. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 57.9;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** through all keys without a stop at any of them (monotone cubic) */
export const flow = (K) => { const n = K.length, t = K.map((k) => k[0]), v = K.map((k) => k[1]), s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), m = v.map((_, i) => (i === 0 || i === n - 1 ? 0 : s[i - 1] * s[i] > 0 ? (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i]) : 0)); m[n - 1] = s[n - 2]; return (T) => { if (T <= t[0]) return v[0]; let i = 0; while (i < n - 2 && t[i + 1] < T) i++; if (T >= t[n - 1]) return v[n - 1] + m[n - 1] * (T - t[n - 1]); const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[i + 1]; }; };
/** Jeep frame: the jeep never moves, the road does. Forward is -z, the driver sits on the right (+x). Road surface y 0, jeep floor y FLOOR. */
export const FLOOR = 0.52, BENCH = 0.8, SEAT = { you: [-0.37, 0.05], papa: [0.38, 0.05] }, REAR = [0.0, 1.32];
/** how far the jeep has driven: the crawl of the line, one burst while it passes the truck, slower while Papa stares back, then the crawl again by itself, brake or no brake */
export const V0 = 2.2, dist = (T) => V0 * T + 0.9 * sm(29.8, 32.8, T) + 12.1 * sm(32.95, 36.3, T) - 4.4 * sm(36.9, 41.3, T), PERIOD = dist(END) / 3;                 // the crawl of the line, metres a second; the roadside repeats three times a film, so the loop closes
export const JB = { w: 1.15, h: 0.8806, y: 0.9, z: 1.8 };       // the jeep's own board
export const EV = {
  horn: 8.62, melt1: 9.42, hoot: W(191), wet: W(59), mirror: W(72), song: W(84), stone: 24.5, out: 29.45, melt2: 31.2, grab: W(133), brake: W(144), cry: W(149), pedal: W(160) + 0.28, pedal2: W(165) - 0.12, first: W(169), line: W(182), pass: W(195), shout: W(201), voice: W(204), jeepWord: 55.3, runs: 57.45,
};
/** the road under the jeep slides left while the jeep is out to pass, and back again */
export const roadX = track([[0, 0], [EV.out, 0], [31.7, -1.15], [33.1, -1.15], [34.3, -2.4], [37.2, -2.4], [44.5, 0]]);
/** the truck: the same crawl all the time, never backwards; on "ruk" it brakes and stands. It keeps its lane, so across it moves only as the road does. */
export const truckRoll = (T) => V0 * Math.min(T, EV.brake - 0.1) + (T > EV.brake - 0.1 ? 0.5 * (1 - Math.exp(-(T - EV.brake + 0.1) * V0 / 0.5)) : 0), truckX = (T) => roadX(T), truckZ = (T) => -6.2 + dist(T) - truckRoll(T);
/** the truck's nose goes down as it brakes, and springs back (radians) */
export const dip = (T) => { const u = T - EV.brake + 0.02; return u > 0 ? 0.034 * Math.sin(Math.min(u, 1.6) * 7.5) * Math.exp(-u * 2.6) : 0; }, dipY = (T) => -4.28 * dip(T) - 0.7 * Math.abs(dip(T));
/** the wheel in Papa's hands, + = right */
export const steer = (T) => 0.03 * Math.sin(T * 1.9) + track([[29.3, 0], [30.2, 0.42], [31.3, 0], [32.9, 0], [33.6, 0.4], [34.3, 0], [35.2, -0.3], [38, 0], [41.2, 0], [41.5, 0.3], [41.9, -0.3], [42.3, 0.2], [42.8, 0]])(T);
/** the kilometre stone: the same one, again and again; z where it stands at time T */
export const STONE = [6.2, 10.5, 24.5, 43.9], STONEX = -2.12, stoneZ = (T, k) => dist(T) - dist(STONE[k]);
/** the vehicle right behind: a second open jeep. nose z, x */
export const backZ = flow([[0, 13.5], [20, 13.2], [36, 12.6], [44, 11], [47.5, 7.6], [50.2, 6.5], [54, 5.9], [END, 5.7]]), backX = track([[0, 0.1], [EV.pass - 0.1, 0.1], [53.6, 0.95]]);
// ================================================================ what the boards say
const MELT = 0.62;
/** [text lines, when it begins to rise, per-line delay, how long a line takes; when it begins to run off] */
const TRUCKW = [[['पीछे', 'रहो!'], -9, 0, 0.5, EV.melt1], [['हॉर्न', 'मत दो!'], W(42) - 0.22, 0.34, 0.5, EV.melt2 - 0.25], [['बेटा,', 'पापा को', 'रोको!'], W(126) - 0.2, 0.4, 0.42, 999]];
export function truckWords(T) { const out = []; TRUCKW.forEach(([lines, a, d, r, z], k) => { const m = lines.map((_, i) => { if (k === 0 && i === 1 && T < 1) return 0.62 * (1 - sm(0, 0.52, T)); const on = 1 - sm(a + i * d, a + i * d + r, T), off = sm(z + i * 0.08, z + i * 0.08 + MELT, T); return Math.max(on, off); }); if (m.some((v) => v < 1)) out.push({ lines, m, age: k === 0 ? T + 1.2 : Math.max(0, T - a - 0.3) }); }); return out; }
export function jeepWords(T) { if (T < EV.jeepWord) return []; const L = ['पीछे', 'रहो!'], m = L.map((_, i) => { const a = EV.jeepWord + 0.05 + i * 0.38, on = 1 - sm(a, a + 0.58, T); return i ? Math.max(on, 0.62 * sm(EV.runs, END, T)) : on; }); return [{ lines: L, m, age: Math.max(0, (T - EV.jeepWord - 0.4) * 0.6) }]; }
export const fogAt = (T) => 0.078 - 0.028 * sm(28.2, 29.3, T) * (1 - sm(33.0, 35.5, T)) - 0.012 * sm(45.6, 47.4, T);
