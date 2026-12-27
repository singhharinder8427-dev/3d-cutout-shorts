// Season, light and the state of the two piles on film time. Pure arithmetic.
import { clamp01, E, END, LEN, lerp, sm, track, W } from './time.js';
import { EV } from './map.js';

/** The moods: 0 April morning, 1 July noon, 2 August storm, 3 night, 4 first light, 5 October morning, 6 October noon, 7 dusk. [T, mood]: from one mark to the next it glides. */
const MOODS = [[0, 0], [W(98), 0], [W(100), 1], [E(114), 1], [W(119), 2], [W(126), 2], [W(129) + 0.2, 1], [W(131) + 0.1, 1], [W(133) + 0.1, 3], [W(141), 3], [W(143) + 0.25, 4], [W(145), 4], [W(148), 5], [W(196), 5], [W(198), 6], [W(202) + 0.1, 6], [W(204), 7], [W(206) + 0.2, 3], [E(211) - 0.15, 3], [W(215), 6], [W(229), 6], [W(232), 5], [W(240), 0], [LEN, 0]];
export const mood = (T) => { const o = new Array(8).fill(0); if (T <= 0) { o[0] = 1; return o; } let i = 0; while (i < MOODS.length - 2 && MOODS[i + 1][0] <= T) i++; const [a, m] = MOODS[i], [b, n] = MOODS[i + 1], u = sm(a, b, T); o[m] += 1 - u; o[n] += u; return o; };
export const blend = (A, k) => A.reduce((s, v, i) => s + v * k[i], 0);
/** Her side goes back to April while the lens looks at the banks and east (70.0 to 73.4); his side and the banks when the lens has left them. */
export const BACKL = W(240), BACKR = END + 1.02;
const after = (t) => (T) => T >= t;
export const S = {
  snowL: (T) => (after(BACKL)(T) ? 1 : 1 - sm(W(98), W(100) + 0.4, T)), snowR: (T) => Math.max(1 - sm(W(98), W(100) + 0.4, T), sm(END + 0.76, END + 1.02, T)),      // the last winter snow in patches
  trackL: (T) => (T > W(206) ? 1 : 1 - sm(W(98), W(100), T)), trackR: (T) => (T > W(206) ? 1 : 1 - sm(W(98), W(100), T)),
  grow: track([[0, 0.5], [W(98), 0.5], [W(100) + 0.4, 1.12], [W(118), 1.12], [W(145), 0.92], [W(229), 0.8], [W(240), 0.5]]),
  bloom: track([[0, 0.62], [W(98), 0.62], [W(100) + 0.4, 1.15], [W(133), 1.1], [W(145), 0.7], [W(229), 0.62], [W(240), 0.62]]),
  frost: track([[0, 0.12], [W(97), 0.1], [W(100), 0], [W(140), 0], [W(145), 0.85], [W(196), 0.7], [W(232), 0.6], [W(240), 0.3], [LEN, 0.12]]),
  fall: track([[W(140), 0], [W(145), 1], [W(229), 1], [W(240), 0.35], [LEN, 0]]),
  wind: track([[0, 0.25], [W(114), 0.25], [W(118), 1.6], [W(120), 3.2], [W(123), 2.6], [W(127), 0.7], [W(133), 0.15], [W(145), 0.2], [LEN, 0.25]]),
  gust: track([[W(117), 0], [W(119) + 0.1, 0.5], [W(120) - 0.02, 1], [W(123), 0.9], [W(126), 0.15], [W(128), 0]]),
  brook: track([[W(98), 0], [W(100), 0.35], [W(103), 0.45], [W(106) + 0.1, 1], [W(145), 1], [W(146), 0]]),
  // her pile: radius of the hole, how far the water has run, the fresh patch
  hole: (T) => 1.05 * sm(EV.rip - 0.03, W(122) + 0.35, T) * (1 - sm(EV.shut0 - 0.02, EV.shut1, T)),
  run: (T) => (T > W(145) ? 0 : sm(W(127), W(131) + 0.5, T) * (1 - 0.75 * sm(EV.shut1, W(144), T))),
  patch: (T) => sm(EV.shut0, EV.shut1, T) * (T < W(163) ? 1 : 0),
  heat: track([[W(196), 0], [W(197), 0.15], [W(200), 1], [W(204), 1], [W(209), 0.35], [W(212), 0]]), sunIn: track([[W(196), 0], [W(197) + 0.1, 1], [W(202), 1], [W(203) + 0.1, 0]]), heatOut: track([[W(204), 0], [W(206), 1], [E(211), 1], [W(212) + 0.2, 0]]),
};
/** Is her pile already cut (the wall)? His cloth and pile exist until he has whipped it away. */
export const cutNow = (T) => T >= W(163) && T < BACKL, fall = (T) => (T < W(163) ? 0 : clamp01((T - EV.fall + 0.08) / 1.15));
export const pull = track([[EV.haul0, 0.06], [W(79), 0.4], [W(83), 0.78], [W(85), 1]]);
void lerp;
