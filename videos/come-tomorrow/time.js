// Film time of "Come Tomorrow": word times, story events, light. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 71.1;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** every knock on our door, film time: two or three at a time, faster as she loses patience; the last one just before the words "the knocking stops" */
export const KNOCKS = [0.74, 1.02, 2.92, 7.36, 7.62, 11.16, 13.24, 13.5, 14.9, 15.2, 16.98, 28.88, 29.12, 32.4, 32.62, 35.42, 39.0, 42.9, 43.62, 45.98, 46.22, 46.46, 46.72, 47.0, 47.28, 47.6, 47.95, 48.3, 48.62, 49.0, 49.4, 49.75, 50.16, 50.55, 50.9, 51.25, 51.6, 51.95, 52.22];
export const EV = {
  sit: 0.0, grab: W(36), hush: W(39), snuff: W(58), out: 17.35,                                   // the hand shoots in; finger on lips; the niche lamp dies; the lens leaves by the opening over the door
  write: 19.2, wrote: W(79) + 0.1, ajjiIn: 22.75, ajjiShut: 23.35,                                     // Ajji's last letter, and she is gone behind her door
  reads: W(86), leaves: W(90), stands: 27.75, back: 29.45,                                       // she reads, she goes; she stands at yours; the lens comes back in
  rise: W(124), step: W(125), warm: W(138), still: W(140),
  wet: W(151), white: W(159), touch: 43.02, chalk: W(165), latch: W(175),
  slate: 48.08, w0: 48.66, w1: 50.12, curtain: 51.12, up: W(194) + 0.1, hush2: 52.24,            // the slate out of the bag, written, the curtain aside, up on the bars; the last knock
  fing: W(206), tips: W(207) + 0.1, grip: W(212), eyes: 59.2, laugh: W(224), says: W(226), gone: 65.2,
  hug: 66.2, only: W(236), look: W(238), clock: W(245), night: W(246),
};
/** 0 night, 1 the one day that goes by while the clock turns ("next night") */
export const day = (T) => sm(69.62, 69.92, T) * (1 - sm(70.05, 70.4, T));
/** the door: how far it jumps on each knock */
export const jolt = (T) => { let v = 0; for (const k of KNOCKS) { const d = T - k; if (d >= 0 && d < 0.5) v += Math.exp(-d * 13) * Math.cos(d * 62); } return v; };
/** the milky water: how far its front has come from under the door, 0 none .. 1 at your toes and round them */
export const flood = (T) => (T > 69.4 ? 0 : sm(36.9, 40.05, T) * 0.94 + sm(40.4, 46.5, T) * 0.06);
/** where the lens is, as weights that always add up to 1: in (the lamp-lit room), out (the lane), day (the one day the clock runs through) */
export function hour(T) { const o = sm(16.9, 17.9, T) * (1 - sm(29.2, 30.0, T)), d = day(T); return { in: (1 - o) * (1 - d), out: o * (1 - d), day: d }; }
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** the niche lamp: 1 burning, bending in the draught, 0 out from "नहीं" on; lit again for the next night */
export const niche = (T) => (T > 69.9 ? 1 : (1 - 0.5 * sm(15.5, EV.snuff - 0.1, T)) * (1 - sm(EV.snuff - 0.1, EV.snuff + 0.22, T)));
/** the curtain: 0 drawn, 1 torn aside; drawn again during the day */
export const curtainAt = (T) => (T > 69.8 ? 0 : sm(EV.curtain, EV.curtain + 0.3, T));
/** her shadow on the curtain: 0 none .. 1 there */
export const shadowOn = (T) => (T < 13.9 || T > 70.0 || (T > 30 && T < 45.8) ? 1 : 0);
