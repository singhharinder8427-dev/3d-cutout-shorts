// Film time of "Break the Cup": word times, story events, day and lamp, places. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 63.6;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** like track, but for points */
export const path3 = (keys) => (t) => { let i = 1; if (t <= keys[0][0]) return keys[0][1].slice(); while (i < keys.length && t >= keys[i][0]) i++; if (i >= keys.length) return keys[keys.length - 1][1].slice(); const u = sm(keys[i - 1][0], keys[i][0], t); return keys[i - 1][1].map((v, k) => lerp(v, keys[i][1][k], u)); };

// ---------------------------------------------------------------- places (metres; platform, room floor: y 0)
export const P = {
  chai: [0.1, -1.4], coolie: [-0.86, 0.1], you: [1.02, 0.05], it: [1.62, -0.42], counter: -0.78, shelfCup: [-0.62, 1.2, -1.72],
  wall: 6.0, room: { x0: 6.15, x1: 10.3, z0: -2.2, z1: 1.7, h: 2.75 }, win: { z0: -0.78, z1: 0.68, y0: 0.86, y1: 2.06 }, door: [7.5, 8.3],
  table: { x0: 6.24, x1: 6.88, z0: -1.75, z1: -0.5, y: 0.74 }, bed: { x0: 7.1, x1: 9.1, z0: -1.62, z1: -0.76, y: 0.5 }, head: [7.45, -1.16],
  sillCup: [6.07, 0.88, -0.6], tableCup: [6.66, 0.74, -0.8], glass: [6.7, 0.74, -0.575], ear: [7.5, 0.98, -0.66], smash: [7.46, 0, -0.42],
};
// ---------------------------------------------------------------- events
export const EV = {
  crash0: 0.3,                                        // the porter's cup hits the platform (the throw began before frame 0)
  bag: W(17) + 0.12, dip: W(38) + 0.02, yes: W(51),
  sip1: W(54), sip1b: W(55) + 0.02, dawn: 20.1, wake: W(73) + 0.1,
  take: W(78) - 0.02, hot: W(79) + 0.02, rim: W(83) + 0.05, steam: W(94), back: 26.95,
  pens: W(100) + 0.02, set: W(104) + 0.06, dusk: 29.72,
  penOut: 30.55, ear2: W(118) + 0.05, light: W(121) + 0.32, row: W(128),
  grab: W(144) - 0.05, throwUp: W(145) + 0.12, hit: W(147) + 0.3,
  glassUp: W(160) + 0.1, gulp1: W(162) + 0.05, gulp2: W(163) + 0.18, glassDown: W(165) + 0.18, lie: W(166),
  sip3: W(171), sip3b: W(172) + 0.05, see: W(177) + 0.05, run: W(184) + 0.05, behind: W(205), clue: W(211), sip4: W(213) + 0.0, throw2: 63.02,
};
// ---------------------------------------------------------------- light by the hour
/** 0 night .. 1 morning, in the room */
export const day = (T) => sm(EV.dawn, EV.dawn + 1.05, T) * (1 - sm(EV.dusk, EV.dusk + 0.95, T));
/** the bulb in the room: 0 off, 1 on */
export const lamp = (T) => (T > 40 ? 1 - sm(54.6, 55.0, T) : sm(EV.light, EV.light + 0.09, T));
/** 0 the light belongs to the platform .. 1 to the room */
export const inside = (T) => sm(15.6, 17.0, T) * (1 - sm(53.8, 55.0, T));

// ---------------------------------------------------------------- the sip: one motion for every vessel that nobody holds
/** when each vessel leaves its place, when it drinks, when it is back */
export const AIR = {
  sill: { up: [14.5, 14.95], sips: [EV.sip1, EV.sip1b, 17.42], down: [17.8, 18.45] },
  table: { up: [32.0, 32.4], sips: [EV.ear2, 33.04], down: [33.42, 33.76] },
  glass: { up: [47.5, 47.92], sips: [EV.sip3, EV.sip3b, 49.62, 51.0], down: [52.5, 52.95] },
  shelf: { up: [60.3, 60.68], sips: [60.84, 61.5], down: [61.85, 62.2] },
};
/** { u: 0 at rest .. 1 in the air, tip: 0 upright .. 1 drinking, n: sips finished (0..) } */
export function sip(a, T) {
  const u = sm(...a.up, T) * (1 - sm(...a.down, T)); let tip = 0, n = 0; for (const t of a.sips) { tip = Math.max(tip, sm(t - 0.2, t + 0.02, T) * (1 - sm(t + 0.3, t + 0.52, T))); n += sm(t, t + 0.32, T); } return { u, tip, n };
}
export const loopT = (T) => (T > 60 ? T - END : T);
