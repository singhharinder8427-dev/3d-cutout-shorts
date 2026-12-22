// When things happen, in chapter seconds, all taken from the voice (words.js).
import { track, sm } from './props.js';
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, END = WORDS[225].end;
const HEADZ = [3.9, 2.2, 2.2, -3, -3, -8.6, -8.6, -13.6, -13.6, 2.8];
const kick = W(9);
const press = track([[W(51), 1], [W(55) + 0.1, 1.35], [W(113) + 0.2, 1.3], [W(115), 0.9], [W(116), 0.6], [W(117), 0.45], [W(120), 0.16], [W(125), 0.02], [W(127), 0], [W(146), 0], [W(149) - 0.1, 1.25], [W(153) - 0.2, 1.2], [W(153) + 1.2, 0], [W(195) - 0.7, 0], [W(195), 0.9], [W(201), 0.5], [W(211), 0]]);
/** Pressure at sprinkler i. Only the one beside the lens runs before she kicks the valve; the rest follow row by row. */
export const power = (i, T) => { if (i === 0) return Math.max(T < W(15) ? 1 : 0, press(T)) * (T < 7 ? 1 - 0.55 * Math.exp(-(((T - kick + 0.12) / 0.16) ** 2)) : 1); const t0 = T < 20 ? kick + 0.05 + (4 - HEADZ[i]) * 0.075 : W(146) + 0.25 + (4 - HEADZ[i]) * 0.055; return press(T) * (T < 20 || T > W(146) - 1 && T < W(153) ? sm(t0, t0 + 0.4, T) : 1); };
const turn = (() => { const N = 1400, a = [0]; const sp = (t) => (t < W(113) ? 9 : t < W(117) ? 9 * (0.55 + 0.45 * Math.sin((t - W(113)) * 14)) * (1 - 0.75 * sm(W(115), W(117), t)) : t < W(146) ? 0 : 11 * sm(W(146), W(146) + 0.5, t)); for (let i = 1; i <= N; i++) a.push(a[i - 1] + sp(i * 0.05) * 0.05); return (t) => { const u = Math.min(N - 1, Math.max(0, t / 0.05)), i = Math.floor(u); return a[i] + (a[i + 1] - a[i]) * (u - i); }; })();
export const S = {
  dawn: track([[W(147), 0], [W(152) + 0.5, 0.8], [W(158), 1]]),
  freeze: W(25) - 0.05, shed: W(166), slide: W(168) + 0.02, drop: W(178) + 0.12,
  cloud: track([[W(120), 0], [W(125) + 0.6, 0.95], [W(146), 0.95], [W(151), 0.06], [90, 0.06]]),
  heat: track([[W(178) + 0.5, 0], [W(182) + 0.05, 1], [W(185), 0.75], [W(189), 0]]),
  power, wheel: track([[W(9) - 0.12, 0], [W(9) + 0.25, 4.6], [W(51), 4.6], [W(56) + 0.1, 10.5]]),
  hit1: W(139) + 0.02, hit2: W(143) + 0.02, die: W(117) + 0.15,
  pumpOn: track([[W(113), 1], [W(115), 0.75], [W(117) + 0.1, 0], [W(146) - 0.02, 0], [W(146) + 0.3, 1]]),
  pumpShake: track([[W(113) + 0.25, 0.1], [W(114), 1.0], [W(114) + 0.5, 0.5], [W(115), 1.5], [W(116), 1.8], [W(117), 1.6], [W(117) + 0.15, 0], [W(146) - 0.02, 0], [W(146) + 0.1, 1.3], [W(148), 0.35]]),
  pumpSmoke: track([[W(113), 0.3], [W(114), 1.2], [W(115), 0.8], [W(116), 1.2], [W(117) + 0.3, 0.1], [W(122), 0], [W(146) - 0.05, 0], [W(146) + 0.25, 1.4], [W(149), 0.4]]),
  pumpTurn: turn, lampOff: W(105) + 0.45,
  stallFreeze: track([[W(68) - 0.15, 0], [W(69) + 0.1, 1]]), stallSlump: track([[W(71) - 0.05, 0], [W(73), 1]]),
  fire: track([[0, 0.85], [50, 0.85], [58, 0.3], [W(201), 0.16], [W(209) + 0.02, 0.12], [W(209) + 0.35, 1.25], [W(211), 1]]), log: W(209) + 0.05, jugs: W(191) - 0.02,
};
