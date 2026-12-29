// Film time of "Tuition Ma'am Checked Tomorrow's Homework": word times, story events, the hour. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 65;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const EV = {
  remark0: 0.0, remark1: 2.35, hand: 3.15, take: 3.75,      // the red line is written; she holds the copy out; you take it: "चेक कर दिया"
  wall: 5.55,                                              // the page goes up on the wall under the calendar: "तेरह"
  pen0: 9.5, pen1: 11.0, cross: W(44) + 0.05, crossB: W(45) + 0.02, crossE: W(45) + 0.3,      // your pencil; the cross: "लाल क्रॉस"
  whirl: 13.28,
  heart1: W(77), day: 22.5, day2: 22.88,      // day2: her door is out of the picture on the left, the cart and your step not yet in it on the right
  lock: W(93), bare: W(96), points: W(105),
  stop: 32.95, step: 36.2,                                  // you stop at your own door; you step out of your shoes
  mat0: 42.35, mat1: 43.3, heart2: W(163), takes: 47.25, opens: W(177), shows: W(180),
  run: 49.98, sees: W(189), sees2: W(194), goes: 54.2, sits: 56.0, turns: W(208),
  swap: 58.75, push0: 63.15, push1: 63.55, date0: 63.95, date1: 64.8,      // everything of theirs changes places behind the lens; the new girl pushes her copy over
};
/** eve (the 12th, dusk outside, lamp inside) | day (the 13th, late afternoon) | dim (your home, one lamp) as weights that add up to 1 */
export function hour(T) { const a = sm(22.5, 23.7, T), b = sm(36.9, 38.4, T), c = sm(58.35, 59.05, T); return { eve: 1 - a + c, day: a * (1 - b), dim: b * (1 - c) }; }
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** Ma'am's door: 1 open, 0 shut and padlocked (only on the 13th, turned to while the lens looks down the lane) */
export const doorA = (T) => (T > EV.day2 && T < EV.swap ? 0 : 1);
