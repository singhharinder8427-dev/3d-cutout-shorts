// Film time of "The Last Boat": word times, events, tracks. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 63.3;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** Boat frame: floor boards y 0, bow -z, stern +z, ghat on the right (+x). The boat never moves; river, ghat and sky do. */
export const SEAT = { you: [0.75, 0.6], girl: [0.57, -0.34], bride: [0.27, -1.08], groom: [-0.27, -1.1], amma: [-0.58, -0.36], uncle: [-0.75, 0.57] }, BENCH = 0.24;
export const EV = {
  land: 0.16, sit: 0.95, push: 5.95, plank: 6.9, pull: W(42), ask: W(49), coinOut: W(57), pay: W(58) + 0.2, laugh: W(64), lean: W(74), tap: W(82), all: W(87), wave: W(100), palm: W(107), tip: W(114), side: W(117), rise: W(129), tilt: W(141), out: W(144) + 0.05,
  shut: W(151), match: 44.1, lit: W(159) - 0.35, tug: W(172), down: W(183), wet: W(188), back: W(199), fog: W(202), ghat: W(212), new: W(217), say: W(212),
};
/** Where the boatman stands: [time, x, z]; between two entries he walks. He is always behind the lens when the lens looks down the boat. */
export const BOATMAN = [[0, 0.35, 4.1], [4.1, 0.5, 4.1], [5.6, 0.72, 1.62], [7.1, 0.72, 1.62], [8.8, 0.5, 4.1], [11.9, 0.6, 4.1], [13.75, 0.46, 1.17], [21.0, 0.46, 1.17], [21.6, 0.47, 1.17], [33.55, 0.47, 1.17], [34.25, -0.5, 1.95], [35.7, -0.1, 4.1], [38, 0.3, 4.1], [42.1, 0.3, 4.1], [43.5, -0.5, 2.2], [44.65, -0.5, 2.2], [45.75, 0.35, 4.1], [54.6, 0.6, 4.1], [56.5, 0.46, 1.17], [57.9, 0.46, 1.17], [59.7, 0.35, 4.1], [END, 0.35, 4.1]];
export const boatmanAt = (T) => { let i = 1; while (i < BOATMAN.length - 1 && T > BOATMAN[i][0]) i++; const a = BOATMAN[i - 1], b = BOATMAN[i], u = clamp01((T - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
/** You slide down the seat towards the stern to make room for the new man. */
export const SEAT2 = [0.8, 1.38], MOVE = [59.3, 60.1], youAt = (T) => { const u = sm(...MOVE, T); return [lerp(SEAT.you[0], SEAT2[0], u), lerp(SEAT.you[1], SEAT2[1], u)]; };
/** Your cloth bag: on your lap, thrown on your feet by the roll (40.7), pulled away by your own hand on "neeche dekhte ho". */
export const BAG = { slide: [40.5, 40.95], pull: [52.0, 52.5], size: [0.5, 0.335] };
