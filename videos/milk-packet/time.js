// The clocks of "The Second Packet of Milk": story times from the voice (trimmed take), places in metres, doors, curtain, the light through the day.
// Pure numbers (no three.js): everything on screen is a function of film time T, and node can test it (route_check.mjs).
import WORDS from './words.js';

export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** Piecewise value of film time: [[t, v], ...] with smooth steps. */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end, END = 58.6;

// ---- places (metres; x east, y up, z towards the lane; the front wall fills z -0.12 .. 0)
export const DOOR = { x0: -0.45, x1: 0.45, h: 2.2 }, WIN = { x0: 0.95, x1: 2.05, y0: 1.0, y1: 2.1 }, DOOR2 = { x0: -2.65, x1: -1.75, h: 2.08 };
export const LOCK = [-1.86, 1.12, 0.1], INLOCK = [-0.33, 1.12, -0.17];
/** The fridge: outside box, and an inside that is deeper than the box (it runs on through the wall, so the lens has room to look out). */
export const FR = { x0: 2.35, x1: 2.97, z0: -2.11, z1: -1.49, y1: 1.6, ix1: 3.27, iz0: -2.07, iz1: -1.53, iy0: 0.6, iy1: 1.5, shelf: 0.86 };
export const BED = { x0: -0.72, x1: 1.3, z0: -5.95, z1: -4.98, top: 0.56 }, PILLOW = [-0.35, 0.86, -5.4], HEADB = { x: -0.78, top: 1.06 };
export const YOU0 = [-0.1, 1.1], YOU2 = [-1.2, 0.55], MILK0 = [-0.85, 2.8], HER = 1.2;

// ---- events
export const EV = {
  one: W(2) - 0.02, two: W(5) - 0.02,                               // the packets land in your hands
  off: W(21) + 0.12,                                                // the lens has left your eyes: you can be seen
  leave0: WE(21) - 0.52, leave1: W(25) + 0.08,                       // the milkman crosses the picture
  twitch: W(29) - 0.12, knock: W(42) - 0.1, touch: W(53) + 0.02, back: W(55) - 0.05,
  spy0: W(54) + 0.04, spy1: W(57) + 0.3,                            // fingers at your own curtain while you stand next door
  open1: W(64) - 0.16, put: W(66) - 0.06, shut1: W(69) - 0.02,      // the fridge, morning
  gap0: W(72) - 0.1, gap1: W(75) + 0.36, take: W(73) + 0.12,        // it opens by itself
  open2: W(77) - 0.1,                                               // evening
  rattle: W(85) + 0.06, click: W(95) + 0.02,                        // the bolt; the switch: night
  grip: W(107) - 0.02, gone: W(109) - 0.03,                         // four fingers over the headboard
  bell2: W(111) - 0.12, fly: W(113) - 0.26,
  stare0: W(130), stare1: W(136) + 0.36,                            // she stands at the window; your head hides the place as she goes
  look: W(153) - 0.05, eyes: W(155) - 0.02, finger: W(164) - 0.06, face: W(168) - 0.02, lunge: W(169) - 0.04, spin: 57.0, bend: W(174),
  // the faint: your eyes roll, your knees give way, you fall, the view drops with you
  roll: 55.58, buckle: 55.66, fall: 55.95, floor: 56.32, mine: 56.68,
};
/** The lens is your own eyes: your card is not in the world. */
export const inEyes = (T) => T < EV.off || T > EV.spin;

// ---- doors and cloth
/** Your front door, 0 shut .. 1 wide open (hinge on the right seen from the lane, it swings inwards). */
export const doorA = track([[0, 1], [W(68) + 0.02, 1], [W(70) + 0.05, 0], [EV.fly, 0], [EV.fly + 0.2, 1.06], [EV.fly + 0.4, 0.97], [EV.fly + 0.6, 1], [END, 1]]);
/** The fridge door, 0 shut .. 1 wide open. */
export const fridgeA = track([[0, 0], [EV.open1, 0], [EV.open1 + 0.3, 1], [W(68) + 0.05, 1], [EV.shut1, 0.9], [EV.shut1 + 0.32, 0], [EV.gap0, 0], [EV.gap0 + 0.3, 0.2], [EV.gap1 - 0.2, 0.22], [EV.gap1, 0], [EV.open2, 0], [EV.open2 + 0.24, 1], [W(83) + 0.1, 1], [W(86), 0.3], [W(87), 0], [END, 0]]);
/** The kitchen curtain: how far it is pushed aside (0..1) and how much it swings. */
export const curtainA = track([[0, 0.05], [EV.twitch, 0.05], [EV.twitch + 0.12, 0.26], [EV.twitch + 0.4, 0.05], [EV.spy0, 0.05], [EV.spy0 + 0.2, 0.42], [EV.spy1, 0.42], [EV.spy1 + 0.2, 0.05], [W(120), 0.05], [W(128), 0.66], [EV.stare1, 0.66], [EV.stare1 + 0.14, 0.42], [W(143), 0.36], [END - 5, 0.3], [W(172), 0.3], [W(174), 0.05], [END, 0.05]]);
export const swing = (T) => { const hit = (t0, a, d, f) => (T > t0 ? a * Math.exp(-(T - t0) * d) * Math.sin((T - t0) * f) : 0); return hit(EV.twitch, 0.5, 2.2, 9) + hit(EV.spy1, 0.4, 2.4, 8) + hit(EV.stare1 - 0.06, 1.25, 0.6, 5.2) + 0.025 * Math.sin((T * Math.PI * 2 * 16) / END); };

// ---- light: which hour it is
const HOUR = [[0, 'dawn'], [W(58), 'dawn'], [W(63), 'morning'], [EV.gap1 + 0.02, 'morning'], [EV.gap1 + 0.05, 'evening'], [EV.click, 'evening'], [EV.click + 0.03, 'night'], [EV.bell2 + 0.1, 'night'], [EV.fly, 'dawn'], [99, 'dawn']];
export function hour(T) { let i = 0; while (i + 1 < HOUR.length - 1 && HOUR[i + 1][0] <= T) i++; const [t0, a] = HOUR[i], [t1, b] = HOUR[i + 1]; return [a, b, sm(t0, t1, T)]; }
/** A value given per hour of the day, eased between them. */
export const byHour = (o) => (T) => { const [a, b, k] = hour(T); return lerp(o[a] ?? 0, o[b] ?? 0, k); };
/** Bulb over the front door: steady at dawn, sick while she stands in the doorway. */
export function bulb(T) { const v = byHour({ dawn: 1 })(T); if (T < EV.eyes || T > EV.spin + 0.1) return v; const n = Math.floor(T * 15), r = Math.abs(Math.sin(n * 91.7) * 4373.1) % 1; return v * (r < 0.3 ? 0.3 : 0.78 + 0.22 * r); }

// ---- people: where everyone stands. [T, x, z, 'go'] walks there from the key before; without 'go' the change is out of the picture.
export const AT = {
  you: [[0, ...YOU0], [W(37) - 0.5, ...YOU0], [W(41) + 0.1, ...YOU2, 'go'], [W(60), 1.72, -1.86], [EV.gap1, 1.66, -1.93], [W(82) - 0.12, 1.66, -1.93], [W(83) + 0.05, 1.3, -2.12, 'go'], [W(84), -0.58, -0.6], [EV.click + 0.35, 1.02, -5.4], [EV.fly - 0.1, 0.0, -0.6], [W(117) - 0.43, 0.0, -0.6], [W(117) + 0.52, ...YOU0, 'go'], [W(136) - 0.02, ...YOU0], [EV.stare1, 0.8, 1.0, 'go'], [W(138) + 0.1, 0.38, 0.72, 'go'], [W(148) + 0.1, 0.38, 0.72], [W(150) + 0.2, ...YOU0, 'go'], [END, ...YOU0]],
  milk: [[0, ...MILK0], [EV.leave0, ...MILK0], [EV.leave1, 1.0, 3.0, 'go'], [W(62) + 0.3, 17.5, 3.0, 'go'], [EV.bell2, ...MILK0], [END, ...MILK0]],
  she: [[0, 1.27, -0.34], [EV.stare1 + 0.3, 0.16, -0.32], [EV.eyes, 0.4, -0.32], [EV.finger, 0.43, 0.42, 'go'], [EV.lunge, 0.3, 0.5, 'go'], [56.3, -0.62, 0.72, 'go'], [END, 1.27, -0.34]],
};
export function whereAt(who, T) { const a = AT[who]; let i = 0; while (i + 1 < a.length && a[i + 1][0] <= T) i++; const p = a[i], n = a[i + 1]; if (!(n && n[3])) return { x: p[1], z: p[2], step: null, u: 0 }; const u = (T - p[0]) / (n[0] - p[0]), d = Math.hypot(n[1] - p[1], n[2] - p[2]); return { x: lerp(p[1], n[1], u), z: lerp(p[2], n[2], u), step: 1, u, d, speed: d / (n[0] - p[0]), left: n[1] < p[1] }; }

/** Times when a person is not in the world at all. */
export const HIDE = { you: [[0, EV.off], [W(60) - 0.75, W(66)], [EV.shut1 + 0.32, EV.gap1 + 0.05], [WE(110) + 0.1, W(115) + 0.2], [EV.mine, 99]], milk: [[W(63), EV.bell2]], she: [[0, W(128)], [EV.stare1, EV.eyes - 0.02], [EV.spin + 0.12, 99]] };
/** Times when the lens only passes a person, or hides them on purpose (the QA does not judge their framing or brightness then). */
export const PASSING = {
  milk: [[0.3, 0.9], [1.75, 2.1], [57.9, 58.6], [EV.bell2 - 0.1, EV.fly + 0.25], [WE(21) - 0.55, W(26) + 0.1]],                                                     // he wipes the picture to reveal you
  you: [[W(46) - 0.9, W(55) + 0.2], [EV.shut1 - 0.05, EV.shut1 + 0.45], [EV.open2 - 0.05, EV.open2 + 0.4], [W(83), W(86) + 0.65], [W(136) - 0.05, EV.stare1 + 0.55], [EV.face - 0.1, 58.6]],
  she: [[W(128), EV.stare1 + 0.05], [EV.eyes - 0.05, W(158) + 0.45], [W(136) - 0.05, EV.stare1 + 0.55], [EV.lunge, 58.6]],   // a dark shape first, on purpose
};
export const during = (list, T) => (list || []).some(([a, b]) => T >= a && T < b);
