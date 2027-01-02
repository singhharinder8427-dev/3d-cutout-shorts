// The light of the day on film time: clear morning, late sun, moonlight, sunrise. Each mood's numbers, and how much of each there is at T.
import { LEN, sm, track, W } from './time.js';
import { EV } from './map.js';
/** zen/hor = sky, fog, sun = key light (people too), hemi/gnd = fill from above/below, I, H = strengths, fd = fog density, dir = where the key comes from, m = far hills, card = how bright people are. */
export const MOOD = {
  day: { zen: '#2f7fe0', hor: '#d8ecf8', fog: '#cfe2f0', sun: '#fff4e4', hemi: '#a9c4ec', gnd: '#8a7a5c', I: 3.7, H: 2.45, fd: 0.0045, dir: [-0.42, 0.72, 0.56], m: '#4f8a5c', card: 1, cloud: '#ffffff' },
  gold: { zen: '#4f8fdc', hor: '#f6e0bc', fog: '#e2dcc8', sun: '#ffe2b4', hemi: '#a9bfe0', gnd: '#8f7450', I: 3.3, H: 2.3, fd: 0.005, dir: [-0.62, 0.48, 0.62], m: '#5f8a58', card: 1, cloud: '#fff2dc' },
  night: { zen: '#0c1c4c', hor: '#3d5c98', fog: '#26406f', sun: '#c2d2ff', hemi: '#86a0da', gnd: '#5a5a50', I: 2.35, H: 2.35, fd: 0.011, dir: [-0.40, 0.74, 0.55], m: '#16305a', card: 0.88, cloud: '#56709f' },
  dawn: { zen: '#6fa4e0', hor: '#ffd2a8', fog: '#ecd6c8', sun: '#ffe6cc', hemi: '#b8c6ea', gnd: '#8f7a64', I: 2.7, H: 2.5, fd: 0.008, dir: [0.60, 0.50, 0.62], m: '#6a8a86', card: 0.97, cloud: '#ffe0cc' },
};
export const NAMES = Object.keys(MOOD);
const PLAN = [[0, 'day'], [W(76), 'day'], [W(81), 'gold'], [EV.nightA - 0.15, 'gold'], [W(100), 'night'], [W(192) + 0.1, 'night'], [W(197) + 0.1, 'dawn'], [W(202), 'dawn'], [W(207), 'day'], [LEN, 'day']];
export const weights = (T) => { const o = Object.fromEntries(NAMES.map((n) => [n, 0])); let i = 0; while (i < PLAN.length - 2 && PLAN[i + 1][0] <= T) i++; const [a, m] = PLAN[i], [b, n] = PLAN[i + 1], u = sm(a, b, T); o[m] += 1 - u; o[n] += u; return o; };
/** How dark it is: lamps and lit windows follow this. */
export const dark = (T) => weights(T).night;
/** The wolf's breath over the fields: 0..1 (the howl, the roar at the neighbour). */
export const blow = track([[EV.howl + 0.05, 0], [EV.howl + 0.35, 1], [EV.howl + 1.3, 0.9], [EV.howl + 1.9, 0], [EV.boo, 0], [EV.boo + 0.12, 0.7], [EV.boo + 0.5, 0.4], [EV.boo + 0.9, 0]]);
/** Three soft flashes a second from the collar. */
export const flash = (T) => { const on = sm(EV.flash, EV.flash + 0.08, T) * (1 - sm(W(150) + 0.25, W(150) + 0.6, T)), q = ((T - EV.flash) * 2.9) % 1; return on * (q < 0.5 ? sm(0, 0.16, q) : 1 - sm(0.5, 0.78, q)); };
