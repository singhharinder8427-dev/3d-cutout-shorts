// Light and weather on film time: one set of moods, their weights, the lightning. Pure arithmetic plus colours (three.js only for colour mixing).
import { E, END, LEN, sm, track, W } from './time.js';
import { EV } from './map.js';
/** Moods, in order. zen/hor = sky, fog, sun = key light (cards too), hemi/gnd = fill from above/below, I = sun, H = fill strength, fd = fog density, dir = where the key comes from, m = far mountains (dark side), card = how bright people are. */
export const MOOD = {
  night: { zen: '#0b1238', hor: '#3a4a8e', fog: '#27356e', sun: '#a9bcff', hemi: '#5a72d8', gnd: '#24405c', I: 1.55, H: 1.9, fd: 0.016, dir: [-0.45, 0.72, 0.55], m: '#101a40', card: 0.86, cloud: '#4a5796' },
  storm: { zen: '#2c4676', hor: '#8fb0cc', fog: '#6d8fae', sun: '#cfe0f4', hemi: '#8fb2e4', gnd: '#3f6a6c', I: 1.5, H: 2.6, fd: 0.02, dir: [-0.4, 0.78, 0.5], m: '#2c4a68', card: 0.93, cloud: '#7f95b4' },
  snow: { zen: '#8fb4e0', hor: '#e6f0fa', fog: '#d3e2f2', sun: '#eef4ff', hemi: '#cfe0ff', gnd: '#b8cfe8', I: 2.0, H: 2.9, fd: 0.028, dir: [-0.4, 0.8, 0.5], m: '#8aa6c8', card: 1, cloud: '#eef4fc' },
  spring: { zen: '#5aa0dc', hor: '#dcecf4', fog: '#bcd8e2', sun: '#eef6ff', hemi: '#b8dcf0', gnd: '#6fae98', I: 2.7, H: 2.5, fd: 0.012, dir: [-0.5, 0.7, 0.55], m: '#5a8aa2', card: 1, cloud: '#ffffff' },
  clear: { zen: '#2f78d8', hor: '#c4e0f6', fog: '#a6c8e2', sun: '#eaf2ff', hemi: '#a8ccf4', gnd: '#4f8a84', I: 3.1, H: 2.3, fd: 0.008, dir: [-0.55, 0.62, 0.6], m: '#3f6f98', card: 1, cloud: '#ffffff' },
  silver: { zen: '#5a6ea2', hor: '#c0cae4', fog: '#929fc4', sun: '#dfe4ff', hemi: '#a8b2e0', gnd: '#55707c', I: 2.0, H: 2.4, fd: 0.013, dir: [-0.6, 0.6, 0.55], m: '#4a5a8c', card: 0.96, cloud: '#b4bee0' },
  foggy: { zen: '#7ea6d2', hor: '#c8dff0', fog: '#a4c6de', sun: '#e2f0ff', hemi: '#b4d4f0', gnd: '#5f9a9a', I: 1.8, H: 2.9, fd: 0.055, dir: [-0.5, 0.7, 0.55], m: '#86aac8', card: 0.98, cloud: '#d8e8f6' },
  crisp: { zen: '#4488d4', hor: '#d4e8f4', fog: '#b0d0e2', sun: '#eef5ff', hemi: '#b0d2f2', gnd: '#4f8f86', I: 2.9, H: 2.4, fd: 0.014, dir: [-0.5, 0.62, 0.62], m: '#4f7fa2', card: 1, cloud: '#ffffff' },
};
export const NAMES = Object.keys(MOOD);
/** [T, mood]: the light has fully arrived at T and glides to the next one between `T0` and the next T. */
const PLAN = [[0, 'night'], [W(24) - 0.2, 'night'], [W(28), 'storm'], [W(59) + 0.1, 'storm'], [W(62), 'storm'], [W(66) - 0.05, 'clear'], [W(69) + 0.12, 'snow'], [W(71) - 0.12, 'snow'], [W(74), 'spring'], [W(75), 'spring'], [W(77), 'crisp'], [W(80) + 0.2, 'crisp'], [W(83), 'clear'], [W(96), 'clear'], [W(100), 'clear'], [W(104), 'clear'], [W(110) + 0.2, 'silver'], [W(120), 'silver'], [W(125), 'night'], [E(149) + 0.05, 'night'], [W(153) + 0.2, 'foggy'], [W(176), 'foggy'], [W(182), 'crisp'], [E(221), 'crisp'], [W(224), 'clear'], [END + 0.05, 'clear'], [LEN - 0.42, 'night'], [LEN, 'night']];
export const weights = (T) => { const o = Object.fromEntries(NAMES.map((n) => [n, 0])); let i = 0; while (i < PLAN.length - 2 && PLAN[i + 1][0] <= T) i++; const [a, m] = PLAN[i], [b, n] = PLAN[i + 1], u = sm(a, b, T); o[m] += 1 - u; o[n] += u; return o; };
/** Lightning: [T, strength, kind]. 'far' stands over the mountains, 'bolt' leaves the machine. */
export const FLASH = [[EV.far0, 0.5, 'far'], [EV.bolt1, 0.85, 'bolt'], [EV.far1, 0.8, 'far'], [W(52) + 0.1, 0.4, 'far'], [EV.crack, 1.15, 'bolt'], [EV.z2, 0.75, 'bolt'], [EV.z3, 0.75, 'bolt'], [EV.z50, 1.0, 'bolt'], [EV.storm, 0.6, 'far'], [LEN - 0.36, 0.0, 'far']];
/** 0..about 1.1: how much lightning light is in the scene: up in two frames, down over half a second to a second. */
export const flash = (T, kind) => { let s = 0; for (const [t, k, q] of FLASH) { if (kind && q !== kind) continue; const u = T - t; if (u > -0.034 && u < 1.6) s += k * (u < 0.034 ? sm(-0.034, 0.034, u) : Math.exp(-(u - 0.034) / (k > 1 ? 0.34 : 0.22))); } return s; };
export const WX = {
  rain: track([[W(24), 0], [W(27), 1], [W(56), 1], [W(61), 0.25], [W(63), 0], [W(73), 0], [W(74), 0.55], [W(75), 0.5], [W(76), 0]]),
  wet: track([[0, 0.75], [W(24), 0.75], [W(27), 1], [W(62), 0.9], [W(66), 0.12], [W(73), 0.12], [W(75), 0.2], [W(82), 0.12], [W(120), 0.2], [W(125), 0.75], [W(150), 0.8], [W(156), 0.8], [W(164), 0.12], [W(222), 0.12], [END + 0.4, 0.12], [LEN - 0.3, 0.75]]),
  snow: track([[W(66) - 0.02, 0], [W(69) + 0.14, 1], [W(70) + 0.06, 1], [W(74) + 0.04, 0]]),
  flakes: track([[W(67) - 0.2, 0], [W(68), 1], [W(70), 1], [W(71), 0]]),
  petals: track([[W(71), 0], [W(72), 1], [W(73) + 0.2, 1], [W(74), 0]]),
  leaves: track([[W(65) + 0.2, 0], [W(66), 0.8], [W(68), 0.5], [W(69), 0], [W(180), 0], [W(183), 1], [W(201), 1], [W(204), 0]]),
  mist: track([[0, 0.5], [W(24), 0.5], [W(28), 0.45], [W(62), 0.35], [W(84), 0.18], [W(120), 0.25], [W(125), 0.5], [E(149) + 0.05, 0.55], [W(151) + 0.2, 1.15], [W(160), 1], [W(178), 0.85], [W(184), 0.4], [W(222), 0.3], [END, 0.3], [LEN - 0.3, 0.5]]),
};
