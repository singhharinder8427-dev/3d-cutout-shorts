// Film time of "The Lake Full of Skeletons": word times, events, the shape of the ground. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 72.8;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** Water is y 0. The lake is an oval; you stand on its far shore, the lens floats over the water and looks at you. */
export const LAKE = { x: 0, z: 3.2, rx: 7.4, rz: 6.2 };
export const YOU = [0, -3.35], HOLE = [0.05, -1.5];      // where you stand; where the ice opens first (and where the hand was)
/** metres outside the waterline (negative = in the lake), near enough round an oval */
export const outside = (x, z) => { const a = (x - LAKE.x) / LAKE.rx, b = (z - LAKE.z) / LAKE.rz, k = Math.hypot(a, b), wob = 0.18 * Math.sin(3 * Math.atan2(b, a) + 0.6) + 0.1 * Math.sin(7 * Math.atan2(b, a)); return (k - 1) * Math.hypot(x - LAKE.x, z - LAKE.z) / Math.max(k, 0.05) + wob * 0.6; };
export const CAMP = [-55, -21.5];
/** The way down to the camp: a notch in the bowl, along the line from the shore on your right to the tents. 1 in the middle of it. */
export const notch = (x, z) => { const u = (x + 1.6) / (CAMP[0] + 1.6), d = z - lerp(-3.5, CAMP[1], u); return x < -2.6 ? Math.exp(-((d / (1.5 + 0.1 * Math.max(0, -x))) ** 2)) * sm(-2.6, -5.6, x) : 0; };
export const ground = (x, z) => { const d = outside(x, z); if (d < 0) return -0.05 - 0.62 * (1 - Math.exp(d * 0.42)) - 0.05; const n = notch(x, z), up = 0.05 + 0.1 * Math.min(d, 0.6) + 4.6 * (1 - Math.exp(-0.085 * Math.max(0, d - 0.55))) - 0.028 * Math.max(0, d - 11) ** 1.5, down = 0.08 - 0.09 * Math.max(0, d - 0.8); return lerp(up, down, n) + (d < 0.15 ? -0.1 * (1 - d / 0.15) : 0); };
export const EV = {
  bend1: W(40), bend2: 15.05, late: 0.85, dizzy: W(57), king: W(64), angry: W(71), hail: W(73), gone: W(76), woman: 26.75, turn: W(92), back: 31.95, tags: W(114), groupA: W(128), groupB: W(135), why: W(156), all: W(173), know: W(186), run: W(196), stay: W(202), palm: 62.3, shake: [55.45, 56.6], no: [58.35, 59.3],
  snow: 63.4, freeze: 65.0, frozen: 66.5, hand: W(227) - 0.1, press: W(230), knock: 70.92, let: 71.25, melt: 71.28,
};
/** How far behind you your reflection is, seconds. It is 0 until the first look into the water, and it never catches up when you run. */
export const lag = track([[0, 0.05], [12.8, 0.05], [13.6, 0.5], [15, EV.late], [17, EV.late], [18.5, 0.35], [26, 0.35], [29.7, 0.35]]);
/** You run: along the shore to the notch, your back to the lens. */
export const RUN = [[W(196) + 0.36, 0, -3.35], [W(196) + 1.15, -1.5, -4.45], [W(196) + 1.75, -3.3, -4.75], [W(196) + 2.7, -6.2, -5.2]];
/** The dead stand on a bank that only the water shows: steeper than the real slope, so row after row can be seen. Height above the water at d metres behind your place. */
export const bank = (d) => 0.1 + 1.27 * Math.max(0, d) + 0.05 * Math.max(0, d - 6) ** 2;
export const ROWS = [[0.12, 0.84, 0], [0.95, 0.84, 0.5], [1.9, 0.84, 0], [3.0, 0.86, 0.5], [4.3, 0.88, 0], [5.9, 0.9, 0.5], [7.9, 0.95, 0], [10.4, 1.0, 0.5], [13.4, 1.08, 0], [16.6, 1.2, 0.5], [20.2, 1.35, 0]];      // metres back, spacing, offset (the middle of the first row is your own reflection)
