// Film time of "The Last Boat": word times, events, tracks. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 63.3;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** Boat frame: floor boards y 0, bow -z, stern +z, ghat on the right (+x). The boat never moves; river, ghat and sky do. */
export const SEAT = { you: [0.75, 0.6], girl: [0.57, -0.34], bride: [0.27, -1.08], groom: [-0.27, -1.1], amma: [-0.58, -0.36], uncle: [-0.75, 0.57] }, BENCH = 0.24;
export const EV = {
  land: 0.16, sit: 1.75, push: W(20) + 0.1, pull: W(42), ask: W(49), coinOut: W(57), pay: W(58) + 0.2, laugh: W(64), lean: W(74), tap: W(82), all: W(87), wave: W(100), palm: W(107), tip: W(114), side: W(117), rise: W(129), tilt: W(141), out: W(144) + 0.05,
  shut: W(151), match: 44.1, lit: W(159) - 0.35, tug: W(172), down: W(183), wet: W(188), back: W(199), fog: W(202), ghat: W(212), new: W(217), say: W(221),
};
