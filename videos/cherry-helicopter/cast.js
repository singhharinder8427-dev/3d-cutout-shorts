// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { END, LEN, sm, W } from './base.js';
import { BUY, CAR, CAR2, camAt, DRIVER, EV, F, F2, FB, PORCH, SHAKE, SIS, SIS2 } from './route.js';

export const CAST = {
  farmer: { id: 'ch-farmer', body: '#f07a1e', pattern: ['suspenders', 'buttons'], accent: '#a8480c', hair: 'bald', beard: 'full', hairColor: '#b9b3aa', skin: '#f0bf98' },
  night: { id: 'ch-farmer-night', body: '#a9c8f2', pattern: ['stripes', 'buttons', 'collar'], hair: 'bald', beard: 'full', hairColor: '#b9b3aa', skin: '#f0bf98' },
  sister: { id: 'ch-sister', body: '#17b3ae', pattern: ['buttons', 'collar'], hair: 'bald', hairColor: '#d23a1e', gloves: '#ffd23c', skin: '#f8d2b4' },
  pilot: { id: 'ch-pilot', body: '#f2efe6', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#4a2a1a', skin: '#c98a60' },
  shouter: { id: 'ch-shouter', body: '#3f6fc8', pattern: ['stripes', 'collar'], mustache: 'walrus', hair: 'tuft', hairColor: '#5a3018', skin: '#d99a6c' },
  crier: { id: 'ch-crier', body: '#e8568a', pattern: ['buttons', 'scarf'], accent: '#ffe08a', hair: 'curls', hairColor: '#7a4a22', skin: '#f4cba8' },
  prayer: { id: 'ch-prayer', body: '#7a55b8', pattern: ['buttons', 'apron'], accent: '#f6e6b0', hair: 'part', hairColor: '#231a18', skin: '#a86c48' },
  buyer: { id: 'ch-buyer', body: '#f6edd8', pattern: ['vest', 'collar', 'buttons'], hair: 'sidepart', mustache: 'pencil', hairColor: '#231a1c', skin: '#eec4a0' },
  driver: { id: 'ch-driver', body: '#6a8a4a', pattern: ['suspenders', 'collar'], accent: '#3a2a20', hat: 'cap', hatColor: '#c8a23a', hairColor: '#8a5a34', skin: '#e8b48c' },
};
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, RED = { turn: 0.3, flush: 0.65 }, REDL = { turn: -0.35, flush: 0.65 }, SW = { turn: 0.25, sweat: 2 }, SWL = { turn: -0.3, sweat: 2 };
/** The moment the lens has flown past the people at the car on its way back to the wall: from then on they stand at the wall. */
export const BACK = (() => { for (let T = W(81) + 0.3; T < W(85); T += 0.01) if (camAt(T)[2] < 15.0) return T; return W(83); })();
const GO = 'go', FAR = [40, 40];
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. dy: extra height. */
export const ACT = {
  farmer: {
    hide: [[W(96) + 0.4, W(129)], [EV.off + 0.9, W(173) + 0.5]],
    at: [[0, ...F], [W(60), ...CAR], [BACK, ...FB], [W(129), -26.1, -3.7], [W(146) + 0.05, -26.1, -3.7], [W(152) + 0.1, -24.62, -8.42, GO], [W(173) + 0.5, ...F2], [W(195), ...SHAKE[0]]],
    keys: [[0, 'cheer', 'laugh', TR], [2.7, 'raise', 'happy', TR], [W(12) - 0.15, 'hips', 'neutral', TR], [W(13), 'stand', 'angry', TL], [W(14), 'point', 'angry', TR], [W(15) + 0.1, 'run', 'shout', RED], [W(16) + 0.05, 'hips', 'smug', TR], [W(18) - 0.02, 'cheer', 'laugh', TC], [W(21), 'raise', 'happy', TR],
      [W(32), 'hips', 'neutral', TR], [W(44) - 0.3, 'hips', 'smug', TR], [W(46) - 0.05, 'wave', 'smug', TR], [W(48), 'raise', 'neutral', TR], [W(49) - 0.05, 'point', 'smug', TR], [W(50), 'hips', 'happy', TR],
      [W(60), 'hold', 'happy', TR], [W(78), 'hold', 'shout', RED], [W(81) + 0.1, 'hold', 'happy', TR], [BACK, 'hips', 'neutral', TR], [W(93) - 0.05, 'hips', 'angry', TR], [W(95) + 0.1, 'hips', 'neutral', TR],
      [W(129), 'stand', 'happy', TR], [W(138), 'raise', 'worried', SW], [W(142), 'clutch', 'scream', SW], [W(146), 'clutch', 'scream', SW], [W(152) + 0.1, 'point', 'scream', RED], [W(155) - 0.1, 'point', 'happy', RED], [W(156) - 0.15, 'push', 'scream', RED], [W(162) - 0.05, 'cheer', 'laugh', TR],
      [W(174), 'hold', 'happy', TR], [W(178), 'hold', 'smug', TR], [W(181) - 0.15, 'lift', 'surprised', TR], [W(181) + 0.12, 'hold', 'bliss', TC], [W(195), 'hips', 'happy', TR], [W(210), 'stunned', 'surprised', TR], [W(211), 'cheer', 'laugh', TR], [W(218), 'push', 'happy', TR], [W(220) + 0.3, 'push', 'laugh', TR]],
  },
  night: { hide: [[0, W(96) + 0.4], [W(119), LEN + 1]], at: [[0, ...FB]], keys: [[0, 'stand', 'sleepy', TR], [W(101), 'stunned', 'surprised', TR], [W(102), 'clutch', 'scream', TR], [W(108) + 0.05, 'raise', 'surprised', TR], [W(111) - 0.1, 'cheer', 'shout', RED], [W(114), 'cheer', 'laugh', TR]] },
  sister: {
    at: [[0, ...SIS], [W(60), ...CAR2], [BACK, ...SIS], [W(163) - 0.3, ...SIS2], [W(195), ...PORCH]],
    keys: [[0, 'stunned', 'surprised', TL], [W(32) - 0.4, 'raise', 'shout', TL], [W(38) - 0.1, 'stunned', 'scream', TC], [W(39) - 0.05, 'point', 'laugh', TL], [W(44) + 0.6, 'point', 'smug', TL], [W(49) + 0.1, 'stunned', 'surprised', TL],
      [W(60), 'hold', 'happy', TL], [W(78) + 0.12, 'hold', 'shout', REDL], [W(81) + 0.2, 'hold', 'angry', REDL], [BACK, 'point', 'smug', TL], [W(90), 'point', 'laugh', TL], [W(93), 'point', 'smug', TL], [W(96), 'point', 'laugh', TL],
      [W(97), 'hold', 'sleepy', TL], [W(102) + 0.25, 'raise', 'surprised', TL], [W(104), 'raise', 'sleepy', TL], [W(109), 'raise', 'worried', TL], [W(119), 'hips', 'smug', TL], [W(163) - 0.3, 'hold', 'smug', TC], [W(168) - 0.1, 'hold', 'worried', TL], [W(170) - 0.05, 'clutch', 'scream', SWL], [W(172), 'clutch', 'cry', TC], [W(173), 'clutch', 'scream', RED],
      [W(195), 'point', 'sad', TL], [W(225) - 0.05, 'point', 'cry', TL], [W(231), 'point', 'cry', TL], [W(233), 'clutch', 'scream', RED]],
  },
  pilot: { ride: true, keys: [[0, 'hold', 'happy', TC], [W(47), 'thumb', 'smug', TC], [W(50), 'hold', 'happy', TC], [W(119), 'hold', 'laugh', TC], [W(134), 'hold', 'happy', TC], [W(137) + 0.1, 'hold', 'surprised', TC], [EV.lamp, 'hold', 'worried', SW], [EV.drop, 'clutch', 'scream', SW], [EV.land + 0.5, 'hold', 'stunned', SW], [W(155), 'hold', 'happy', TC], [W(160), 'thumb', 'laugh', TC], [W(182), 'hold', 'sleepy', TC], [W(186) - 0.1, 'hold', 'smug', TC], [W(196), 'hold', 'happy', TC]] },
  shouter: {
    hide: [[W(31) + 0.5, W(105)]], crawl: [W(28) - 0.03, W(29)], under: [-5.75, 6.55], at: [[0, -5.6, 8.35], [W(105), -4.66, -10.3], [W(168), -4.6, 5.0], [W(195), -4.55, 7.2]],
    keys: [[0, 'cheer', 'shout', TR], [W(21), 'raise', 'shout', TL], [W(24), 'clutch', 'scream', TC], [W(28), 'stunned', 'scream', TC], [W(30), 'stunned', 'shout', RED], [W(105), 'raise', 'shout', TC], [W(121), 'cheer', 'scream', TC], [W(127), 'cheer', 'laugh', TC], [W(168), 'cheer', 'happy', TR], [W(210), 'stunned', 'surprised', TR], [W(212), 'cheer', 'laugh', TR]],
  },
  crier: {
    hide: [[W(31) + 0.5, W(82)], [W(97), W(105)]], crawl: [W(28) + 0.04, W(29) + 0.1], under: [-6.45, 6.62], at: [[0, -6.6, 8.55], [W(82), -3.6, 5.3], [W(105), -3.98, -10.55], [W(168), -3.7, 5.35], [W(195), -1.45, 7.0]],
    keys: [[0, 'stunned', 'worried', TR], [W(22), 'raise', 'scream', TC], [W(24), 'clutch', 'cry', TC], [W(28), 'stunned', 'cry', TC], [W(82), 'peek', 'happy', TR], [W(94), 'peek', 'laugh', TR], [W(105), 'clutch', 'worried', TC], [W(121), 'clutch', 'scream', TC], [W(128), 'cheer', 'laugh', TC], [W(168), 'cheer', 'cry', TR], [W(210), 'clutch', 'scream', TL], [W(213), 'cheer', 'laugh', TL]],
  },
  prayer: {
    hide: [[W(31) + 0.5, W(105)], [W(119) + 0.6, W(195)]], crawl: [W(28) + 0.1, W(29) + 0.18], under: [-7.15, 6.55], at: [[0, -7.6, 8.35], [W(105), -1.35, 1.2], [W(195), -5.2, 7.7]], dy: (T) => (T > W(105) && T < W(195) ? 2.32 : 0),
    keys: [[0, 'raise', 'worried', TR], [W(22) + 0.1, 'clutch', 'scream', TL], [W(28), 'nose', 'worried', TC], [W(105), 'raise', 'worried', TR], [W(111), 'raise', 'scream', TR], [W(114), 'raise', 'happy', TR], [W(195), 'cheer', 'happy', TR], [W(211), 'cheer', 'laugh', TR]],
  },
  buyer: {
    hide: [[0, W(70)], [W(82) + 0.4, W(195)]], at: [[W(70), -0.75, 14.75], [W(73) + 0.05, -0.75, 14.75], [W(74) + 0.32, ...BUY, GO], [W(195), ...SHAKE[1]]],
    keys: [[0, 'stand', 'smug', TC], [W(74), 'hips', 'smug', TC], [W(76) - 0.03, 'hips', 'smug', TL], [W(77) - 0.05, 'thumb', 'neutral', TC], [W(79), 'hips', 'smug', TL], [W(80), 'hips', 'smug', TR], [W(81), 'hips', 'surprised', TC], [W(195), 'hips', 'smug', TC], [W(209), 'stunned', 'surprised', TC], [W(210) + 0.05, 'stunned', 'scream', TC], [W(213), 'raise', 'laugh', TC], [W(218), 'pushL', 'happy', TL], [W(220) + 0.3, 'pushL', 'laugh', TL]],
  },
  driver: { ride: true, hide: [[0, W(182)], [W(216), LEN + 1]], keys: [[0, 'push', 'neutral', TC], [W(194), 'push', 'sleepy', TC], [W(200), 'push', 'sleepy', TC], [W(202) - 0.1, 'clutch', 'cry', TC]] },
  // at the end of the lane shot the two are already back at the wall, far behind the car, so nobody appears out of nothing
  farmerWall: { look: 'farmer', hide: [[0, W(81) + 0.05], [BACK, LEN + 1]], at: [[0, ...FB]], keys: [[0, 'hips', 'neutral', TR]] },
  sisterWall: { look: 'sister', hide: [[0, W(81) + 0.05], [BACK, LEN + 1]], at: [[0, ...SIS]], keys: [[0, 'point', 'smug', TL]] },
};
void DRIVER; void FAR; void END; void sm;
