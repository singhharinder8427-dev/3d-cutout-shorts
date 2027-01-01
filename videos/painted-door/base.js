// Pure arithmetic: the film's clock (every cue comes from the voice) and small helpers. No three.js, so node can check it.
import WORDS from './words.js';
export { WORDS };
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Smooth keys: track([[T, value], ...])(T). */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, END = WORDS[WORDS.length - 1].end, LEN = +(END + 1.3).toFixed(3);
/** The street climbs toward -z: flat on top (z < 1.5), 14 % below. */
export const groundY = (x, z) => (z <= 1.5 ? 0 : -(z - 1.5) * 0.14);
/** Every coat of paint: [start, end, colour]. The door under the first is orange (the last coat of the film, so the loop closes). */
export const ORANGE = '#ee8a2b', PURPLE = '#8a55b5', BLUE = '#2f6fd6', RED = '#d23a2e', YELLOW = '#f2c22c', GREEN = '#3f9a4a', TEAL = '#1fa3a0';
export const COATS = [[-0.35, 0.95, PURPLE], [4.55, 5.5, TEAL], [W(17) + 0.02, W(17) + 0.48, RED], [W(18), W(18) + 0.62, YELLOW], [W(19), W(19) + 0.55, BLUE], [W(20), W(20) + 0.55, GREEN], [W(51) + 0.1, W(55) + 0.6, BLUE], [W(86) + 0.25, W(94) - 0.3, RED], [W(167), W(170) + 0.2, YELLOW], [W(208) - 0.25, W(209) + 0.15, ORANGE], [LEN - 0.35, LEN + 0.95, PURPLE]];
/** When the front door stands open: [opens, fully open, starts shutting, shut]. */
export const DOOR = [[21.75, 22.1, 22.75, 23.15], [30.95, 31.25, 31.55, 31.9], [41.55, 41.85, 42.3, 42.65], [56.35, 56.65, 57.05, 57.35], [59.75, 60.05, 60.45, 60.8], [69.1, 69.35, 69.75, 70.05]];
export const doorOpen = (T) => { for (const [a, b, c, d] of DOOR) if (T > a && T < d) return Math.min(sm(a, b, T), 1 - sm(c, d, T)); return 0; };
