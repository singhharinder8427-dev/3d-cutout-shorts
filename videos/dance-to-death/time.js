// Film time of "The Dance No One Could Stop": word times, story events, places, the hour of day, the beat of the dance. Pure numbers (no three.js), so node can check them.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 73.2;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const EV = {
  far: W(13), near: W(21), cry: W(26), year: W(31), city: W(35), true_: W(44), beg: W(53), feet: W(59), fall: W(68), dawn: W(72), twitch: W(75), wake: W(77),
  tap1: W(86), tap2: W(89), many: W(95), help: W(103), run: W(109), saint: W(119), doc: W(125), more: W(133), stage: W(138), drum: W(142), coin: W(147), hope: W(153),
  watch: W(160), join: W(163), four: W(172), dead: W(181), stop: W(188), now: W(193), hush: W(195), not: W(198), one: W(200), ban: W(207), red: W(212), church: W(218), slow: W(222), halt: W(224), why: W(230), today: W(232), empty: W(238), down: W(246), yours: W(248), self: W(252),
};
/** People are 0.78 of a card tall (1.4 m with a hat). Head centre and radius in metres at that size. */
export const SIZE = { you: 0.78, troffea: 0.78, husband: 0.8, clerk: 0.76, baker: 0.78, boy: 0.54, old: 0.74, smith: 0.84, girl: 0.72, monk: 0.78, washer: 0.76, doc1: 0.82, doc2: 0.76, council: 0.82, carp: 0.8, piper: 0.76, lady: 0.76, widow: 0.74, guard1: 0.84, guard2: 0.84, priest: 0.8, helper: 0.74 };
export const HEAD = 1.349, HEADRAD = 0.3325;
/** the one spot of line 1 and of line 17 */
export const SPOT = [0, 0];
export const STAGE = { x: 1.5, z: -14.5, w: 5.4, d: 3.4, h: 0.5 };
/** fixed places [x, z, y]; people who move have a path in acts.js */
export const PL = {
  clerk: [2.2, 1.27, 0.08], husband0: [-1.5, -0.35, 0], husband: [-0.66, 0.2, 0], husbandSit: [-1.62, -0.6, 0],
  baker: [1.22, -1.0, 0], old: [1.24, -0.1, 0], girl: [1.24, 0.78, 0],
  // the lane full of dancers: two columns, a way through the middle. Frau Troffea is one of them, her husband holds on to her
  col: { baker: [0.42, 0.3], troffea: [-0.4, 0.0], old: [1.45, -2.9], husband: [-0.98, -0.55], smith: [0.36, -2.5], girl: [1.36, -1.4], monk: [-0.26, -3.0] },
  aside: { baker: [0.8, 0.35], troffea: [-0.78, 0.05], old: [1.5, -2.9], husband: [-1.36, -0.5], smith: [1.0, -2.3], girl: [1.4, -1.4], monk: [-0.95, -2.7] },
  widowNiche: [-1.15, -5.45, -0.3], helperNiche: [-0.72, -5.85, -0.3], doc1: [0.34, -7.6, 0], doc2: [1.02, -7.8, 0],
  // the market: you stand on the ground before the stage, the dancers are on it, behind you
  you: [0.62, -12.0, 0], council: [-0.12, -11.92, 0], carp: [1.75, -13.25, 0.5], piper: [1.26, -12.2, 0],
  stage: { baker: [-0.06, -13.3], old: [1.3, -13.35], monk: [-0.95, -14.1], girl: [2.15, -13.95], smith: [0.6, -14.6] },
  lady: [3.25, -12.3, 0], washer: [3.9, -11.88, 0],
  widow: [-2.25, -11.35, 0], shoes: [-1.45, -10.9, 0],
  guard1: [4.75, -10.5, 0], guard2: [5.5, -10.0, 0], council2: [4.05, -11.05, 0],
  bakerYard: [7.75, -2.6, 0], priest: [8.3, -2.85, 0], yard: { troffea: [7.22, -0.2], husband: [6.7, -0.05], monk: [8.6, 0.1], girl: [9.35, 1.1], old: [7.75, 1.75], smith: [8.6, 2.6] },
};
/** the hour, as weights that add up to 1: dusk, night, morning (pale), noon (hot, yellow), red (sunset), torch (night with torches), pale (dawn), gold */
export function hour(T) {
  const u = [['dusk', 0], ['night', 17.0, 18.1], ['morn', 18.9, 19.7], ['noon', 21.7, 22.9], ['red', 42.9, 46.2], ['torch', 49.0, 50.8], ['pale', 56.9, 58.4], ['gold', 62.3, 63.9], ['dusk', 65.9, 67.5]], h = { dusk: 0, night: 0, morn: 0, noon: 0, red: 0, torch: 0, pale: 0, gold: 0 };
  let left = 1; for (let i = u.length - 1; i >= 0; i--) { const k = i ? sm(u[i][1], u[i][2], T) : 1; h[u[i][0]] += left * k; left *= 1 - k; } return h;
}
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** The dance runs on one pulse, 0.4 s a step: feet, drum and heart sit on it. beat(T, a, b): steps danced by time T when somebody slows down from a and stands still at b. */
export const TAU_ = 0.4;
export const beat = (T, a = 1e9, b = 1e9) => { if (T <= a) return T / TAU_; const u = Math.min(T, b) - a, D = b - a; return a / TAU_ + (u - (u * u) / (2 * D)) / TAU_; };
/** a stop time near b at which a foot has just come down */
export const stopAt = (a, b) => { const n = Math.round((a + (b - a) / 2) / TAU_ * 1); return a + 2 * (n * TAU_ - a); };
