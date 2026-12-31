// The weather and the light, in film time: night fog, grey day, dusk, moonlight above the fog, firelight, a pale morning. Pure arithmetic.
import { E, END, LEN, sm, track, W } from './time.js';
import { EV } from './map.js';
/** zen/hor sky, fog colour, sun = key light, hemi, card brightness; dir = towards the key light. */
export const MOOD = {
  night: { zen: '#141d38', hor: '#3a4a66', fog: '#4a5870', sun: '#b9cbee', I: 1.5, hemi: '#7f97c8', gnd: '#27301f', H: 0.55, card: 0.8, dir: [-0.45, 0.62, 0.64], stars: 0 },
  day: { zen: '#8fa9c4', hor: '#dbe3e6', fog: '#cbd3d6', sun: '#fff6e6', I: 4.2, hemi: '#bcd0e8', gnd: '#5a5f3c', H: 1.0, card: 1.0, dir: [-0.5, 0.7, 0.5], stars: 0 },
  dusk: { zen: '#35507e', hor: '#a9b6c6', fog: '#7f90a6', sun: '#dfe6f6', I: 2.7, hemi: '#8fabd8', gnd: '#3f4a30', H: 0.8, card: 0.93, dir: [-0.5, 0.6, 0.62], stars: 0 },
  moon: { zen: '#0c1530', hor: '#33456c', fog: '#46587a', sun: '#d3e0ff', I: 2.8, hemi: '#7c98d6', gnd: '#3a4a6c', H: 0.75, card: 0.92, dir: [0.42, 0.62, 0.66], stars: 1 },
  smoke: { zen: '#10141f', hor: '#232a36', fog: '#2d333e', sun: '#aebcdc', I: 1.0, hemi: '#68799e', gnd: '#1c2118', H: 0.42, card: 0.74, dir: [-0.45, 0.62, 0.64], stars: 0 },
  fire: { zen: '#0d1734', hor: '#28375a', fog: '#3a4560', sun: '#ffe0b4', I: 1.9, hemi: '#7189bd', gnd: '#5a4a30', H: 0.55, card: 0.95, dir: [-0.62, 0.5, 0.6], stars: 1 },
  morn: { zen: '#86aede', hor: '#f3e2c4', fog: '#e6e2d6', sun: '#fff0d0', I: 4.0, hemi: '#bcd4f0', gnd: '#6a7040', H: 1.0, card: 1.0, dir: [-0.6, 0.5, 0.62], stars: 0 },
};
export const NAMES = Object.keys(MOOD);
const seq = [[0, 'night'], [E(42) - 0.05, 'night'], [W(44) + 0.2, 'day'], [W(60), 'day'], [E(68), 'dusk'], [E(80), 'dusk'], [W(84), 'night'], [W(98) + 0.1, 'night'], [W(100), 'moon'], [E(113), 'moon'], [W(115) + 0.1, 'night'], [W(127), 'night'], [W(131), 'smoke'], [W(148), 'smoke'], [W(156), 'night'], [E(158) + 0.1, 'fire'], [E(204) + 0.12, 'fire'], [W(207) + 0.12, 'morn'], [W(218), 'morn'], [W(221) + 0.2, 'fire'], [END + 0.45, 'fire'], [LEN - 0.08, 'night']];
export const weights = (T) => { const o = Object.fromEntries(NAMES.map((n) => [n, 0])); let i = 0; while (i + 1 < seq.length && seq[i + 1][0] <= T) i++; const a = seq[i], b = seq[i + 1]; if (!b) { o[a[1]] = 1; return o; } const k = sm(a[0], b[0], T); o[a[1]] += 1 - k; o[b[1]] += k; return o; };
export const WX = {
  /** fog density per metre, near the ground */
  fog: track([[0, 0.062], [E(42), 0.062], [W(44) + 0.2, 0.004], [EV.fog0 - 0.1, 0.004], [EV.fog1 + 0.25, 0.085], [W(66), 0.085], [E(68) + 0.15, 0.010], [E(80), 0.012], [W(83) + 0.2, 0.05], [E(113), 0.062], [W(126), 0.055], [W(131), 0.10], [W(148), 0.10], [W(152), 0.06], [E(204), 0.062], [W(207) + 0.2, 0.06], [W(211), 0.055], [W(213) + 0.2, 0.018], [W(219), 0.012], [W(222), 0.055], [END + 0.4, 0.055], [LEN, 0.062]]),
  /** how far the hot channel between the pipes is open */
  open: track([[0.5, 0], [W(12), 0.34], [W(21), 0.34], [W(33), 0.2], [E(42), 0], [E(158), 0], [W(161), 0.35], [W(161) + 0.75, 1], [END + 0.42, 1], [LEN - 0.03, 0]]),
  top: track([[0, 13], [EV.fog0 - 0.1, 3.0], [EV.fog1 + 0.2, 9.0], [W(67), 9.0], [E(68) + 0.1, 5], [E(80), 5], [W(83), 12], [W(98), 13], [E(204) + 0.05, 13], [W(207) + 0.15, 1.9], [W(214), 1.2], [W(218), 1.2], [W(221), 13], [LEN, 13]]),
  clouds: track([[EV.fog0 + 0.1, 0], [EV.fog1 + 0.1, 1], [W(68), 1], [E(68) + 0.05, 0], [W(98), 0], [W(98) + 0.05, 1], [E(113) + 0.35, 1], [W(115) + 0.1, 0]]),
};
/** The two lines of fire. front = how far north the flames have run (z), tall = their height in metres. */
export const FIRE = {
  frontL: track([[0.02, 0.9], [0.3, -0.4], [W(3), -4], [W(6), -30], [W(7) + 0.1, -44.5], [E(48), -44.5], [EV.light1 - 0.05, 0.5], [EV.light1 + 0.4, -8], [W(131), -40], [EV.up + 0.9, -80], [W(157) + 0.3, -152], [LEN, -152]]),
  frontR: track([[W(4), 0.9], [W(4) + 0.15, -0.6], [W(6) + 0.3, -26], [W(8), -44.5], [E(48), -44.5], [EV.light2 - 0.1, 0.5], [EV.light2 + 0.4, -18], [W(131), -40], [EV.up + 1.0, -80], [W(157) + 0.3, -152], [LEN, -152]]),
  tall: track([[0, 0.55], [0.5, 0.95], [W(3), 1.25], [W(8), 1.45], [EV.duck - 0.02, 1.35], [EV.duck + 0.35, 0.5], [E(42) - 0.1, 0.5], [E(42) + 0.4, 0.0], [EV.light1 - 0.02, 0.0], [EV.light1 + 0.08, 0.7], [EV.light2 + 0.1, 0.95], [W(129), 0.6], [W(133), 0.2], [W(145), 0.12], [EV.up, 0.14], [EV.up + 0.5, 0], [LEN - 0.34, 0], [LEN, 0]]),
  /** the great rise: how far north it has run, and how tall it stands there */
  rise: track([[EV.up - 0.05, 1.5], [EV.up + 0.1, -2], [W(155), -26], [W(157) + 0.3, -152], [LEN, -152]]),
  high: track([[EV.up - 0.05, 0.4], [W(155), 1.35], [W(157), 1.7], [W(157) + 0.2, 2.2], [W(158) + 0.2, 5.0], [W(159) + 0.1, 3.9], [W(161) + 0.2, 2.35], [E(204) + 0.1, 2.35], [W(206) + 0.05, 0], [W(218), 0], [W(220), 2.35], [END + 0.32, 2.3], [LEN - 0.12, 0.0]]),
  /** the wet first burner: 1 = out */
  wet: track([[EV.splash, 0], [EV.splash + 0.08, 1], [EV.relight, 1], [EV.relight + 0.1, 0]]),
  glowpipe: track([[W(138), 0], [W(145), 0.5], [W(148), 1], [E(158), 1], [W(163), 0.55], [END, 0.55], [LEN, 0]]),
};
/** [how strong, how far north] each line of fire lights the air and the ground. */
export const glowOf = (T, side) => { const f = side < 0 ? FIRE.frontL(T) : FIRE.frontR(T), a = FIRE.tall(T) * sm(0.8, -3, f), h = FIRE.high(T) * sm(1, -6, FIRE.rise(T)); return [(a + h) / 2.3, h > a ? FIRE.rise(T) : f]; };
