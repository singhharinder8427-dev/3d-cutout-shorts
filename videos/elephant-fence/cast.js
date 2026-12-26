// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { E, END, LEN, W } from './base.js';
import { BARROW, BOY5, CHAIR, EV, F1, F2, F3, F4, F5, F6, FAM, OLD, OWN, RES, S1, S2, S3, S4 } from './map.js';

const K1 = '#1d1512';
export const CAST = {
  farmer: { id: 'el-farmer', body: '#16a9a2', pattern: ['sash', 'collar'], accent: '#f6a21c', hair: 'bald', skin: '#d2a98a' },
  salesman: { id: 'el-salesman', body: '#a6d234', pattern: ['tie', 'collar', 'buttons'], tie: '#f0509a', hair: 'part', hairColor: K1, mustache: 'pencil', skin: '#ecd2b8' },
  old: { id: 'el-old', body: '#8b93a6', pattern: ['buttons', 'collar'], hat: 'beanie', hatColor: '#cc2f2a', accent: '#f4e6c8', beard: 'goatee', hairColor: '#ece7de', skin: '#bf957a' },
  gran: { id: 'el-gran', body: '#a8356a', pattern: ['scarf', 'buttons'], accent: '#f2c23c', hair: 'updo', hairColor: '#cfc8c4', glasses: 'round', skin: '#dfc0a6' },
  boy: { id: 'el-boy', body: '#f4c12c', pattern: ['stripes', 'collar'], hair: 'tuft', hairColor: K1, skin: '#dcb695' },
  girl: { id: 'el-girl', body: '#e4553c', pattern: ['collar', 'buttons'], hair: 'curls', hairColor: K1, skin: '#c99f80' },
  res: { id: 'el-res', body: '#c8ae72', pattern: ['vest', 'collar', 'buttons'], hat: 'cowboy', hatColor: '#d9c08a', glasses: 'square', hair: 'bob', hairColor: '#6a3a20', skin: '#f6e0cc' },
  own: { id: 'el-own', body: '#3f72cc', pattern: ['stripes', 'collar'], hat: 'cap', hatColor: '#f28a2a', mustache: 'walrus', hairColor: K1, skin: '#d8b69a' },
};
export const SIZE = { boy: 0.72, girl: 0.66 };
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, RED = { turn: 0.3, flush: 0.65 }, REDL = { turn: -0.35, flush: 0.65 }, SW = { turn: 0.25, sweat: 2 }, SWL = { turn: -0.3, sweat: 2 };
const GO = 'go', GIFT = W(77) + 0.12;
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. ride: [[from, to, 'barrow' | 'chair']]. */
export const ACT = {
  farmer: {
    hide: [[W(94) - 0.2, W(110)], [W(166) + 0.3, W(182) + 0.07], [W(200), W(214)]],
    at: [[0, ...F1], [W(24), ...F2], [W(47) + 0.35, FAM[0] + 0.42, FAM[1]], [W(63) - 0.05, ...F3], [W(110), ...F4], [W(152), -6.1, 1.6], [W(153) + 0.05, -6.1, 1.6], [W(155) + 0.1, -7.12, 1.15, GO], [W(182) + 0.07, ...F5], [W(214), ...F6]],
    keys: [[0, 'push', 'angry', TL], [W(4) + 0.1, 'push', 'neutral', TL], [W(11) - 0.05, 'hold', 'neutral', TL], [W(14) - 0.05, 'point', 'smug', TR], [W(17), 'hips', 'neutral', TL], [W(19), 'hips', 'angry', TL], [W(20) + 0.05, 'hips', 'smug', TL], [W(24), 'stand', 'neutral', TR], [W(43) - 0.05, 'push', 'neutral', TR], [W(46), 'hips', 'smug', TR],
      [W(47) + 0.35, 'stand', 'worried', TC], [W(59) - 0.05, 'hips', 'angry', TC], [W(63) - 0.05, 'hips', 'neutral', TR], [W(75), 'hips', 'angry', TR], [GIFT, 'hold', 'neutral', TR], [W(80), 'hold', 'smug', TC], [W(84), 'hold', 'worried', TL], [W(86) + 0.05, 'stunned', 'surprised', TL], [W(90), 'clutch', 'surprised', SWL], [W(110), 'wave', 'worried', SWL], [W(130), 'wave', 'surprised', TL], [W(135), 'cheer', 'surprised', TL], [W(152), 'stunned', 'surprised', TL], [W(156), 'cheer', 'shout', TL], [W(163), 'cheer', 'laugh', TL],
      [W(180), 'pushL', 'neutral', TL], [W(191) - 0.1, 'pushL', 'smug', TL], [W(194), 'pushL', 'laugh', TL], [W(214), 'hips', 'happy', TC], [W(228) - 0.1, 'hold', 'happy', TC], [W(233) - 0.05, 'hips', 'happy', TR], [W(235), 'hips', 'smug', TR]],
  },
  salesman: {
    ride: [[W(29) - 0.02, W(47) + 0.2, 'barrow'], [W(84), W(110) + 0.16, 'chair']], hide: [[W(47) + 0.2, W(63) - 0.05], [W(119) + 0.03, W(203) - 0.05], [E(218) + 0.35, W(230) + 0.1]],
    at: [[0, ...S1], [W(24) + 0.1, ...S1], [W(28) + 0.05, BARROW[0] - 0.32, BARROW[1] - 0.12, GO], [W(29) - 0.02, ...BARROW], [W(63) - 0.05, ...S2], [W(84), ...CHAIR], [W(110) + 0.16, CHAIR[0] - 0.2, CHAIR[1] + 0.75], [W(113) + 0.1, 6.3, 4.8, GO], [W(118) - 0.1, BARROW[0] + 0.5, BARROW[1] + 0.05, GO], [W(203) - 0.05, ...S3], [W(215) + 0.1, ...S3], [E(218) + 0.3, -11.9, 1.75, GO], [W(229), ...S4]],
    keys: [[0, 'hips', 'smug', TL], [W(21), 'point', 'smug', TL], [W(24) - 0.05, 'clutch', 'laugh', TC], [W(26), 'stunned', 'laugh', TC], [W(28), 'flailA', 'surprised', TC], [W(29) + 0.25, 'cheer', 'laugh', TC], [W(30) - 0.05, 'shrug', 'laugh', TL], [W(32) - 0.05, 'cheer', 'smug', TL], [W(33) - 0.05, 'point', 'smug', TL], [W(37) - 0.05, 'pull', 'smug', TL], [W(38), 'shrug', 'smug', TL], [W(40) - 0.02, 'sip', 'laugh', TC], [W(41), 'sip', 'worried', SW],
      [W(63) - 0.05, 'cheer', 'laugh', TR], [W(68), 'cheer', 'shout', RED], [W(72), 'hips', 'smug', TL], [W(73) - 0.05, 'pushL', 'smug', TL], [GIFT, 'shrug', 'smug', TL], [W(79), 'salute', 'smug', TL], [W(84), 'hold', 'sleepy', TC], [W(91), 'hold', 'surprised', TL], [W(94), 'stunned', 'surprised', SWL], [W(98), 'hold', 'smug', TL], [W(105), 'stunned', 'worried', SWL], [EV.chair, 'cheer', 'scream', SWL], [W(110) + 0.16, 'run', 'scream', REDL], [W(118) - 0.1, 'peek', 'scream', SW],
      [W(203) - 0.05, 'point', 'smug', TR], [W(209) + 0.1, 'point', 'happy', TR], [W(214), 'point', 'surprised', TR], [W(216), 'clutch', 'scream', SW], [W(229), 'raise', 'stunned', TL], [W(236) - 0.1, 'raise', 'worried', TC], [W(239), 'raise', 'worried', { turn: 0, sweat: 2 }]],
  },
  old: { hide: [[W(47), W(63) - 0.05], [W(123) + 0.3, W(206)]], at: [[0, 4.6, 1.9], [W(63) - 0.05, ...OLD], [W(84), 10.05, 2.75], [W(206), 0.35, 1.35]],
    keys: [[0, 'stand', 'happy', TL], [W(63) - 0.05, 'stunned', 'surprised', TL], [W(69), 'cheer', 'laugh', TL], [W(72), 'pushL', 'happy', TL], [W(84), 'clutch', 'worried', TL], [W(100), 'stunned', 'surprised', TL], [W(106), 'clutch', 'scream', TL], [W(112), 'clutch', 'cry', TL], [W(206), 'cheer', 'laugh', TL]] },
  gran: { hide: [[W(36), W(47)], [W(66), W(206)]], at: [[0, 0.05, 3.0], [W(47), FAM[0] - 0.55, FAM[1] + 0.1], [W(144), -10.2, 2.35], [W(206), -3.72, 2.15]], keys: [[0, 'hips', 'neutral', TR], [W(24), 'hips', 'angry', TR], [W(47), 'hips', 'worried', TC], [W(59), 'hold', 'sad', TC], [W(144), 'hold', 'worried', TR], [W(156), 'cheer', 'surprised', TR], [W(163), 'hips', 'smug', TR], [W(206), 'hips', 'neutral', TR], [W(236), 'cheer', 'laugh', TR]] },
  boy: { hide: [[W(23), W(47)], [W(66), W(183) + 0.05], [W(200), W(206)]], at: [[0, -7.75, 1.0], [W(47), FAM[0] - 0.36, FAM[1] - 0.62], [W(168), ...BOY5], [W(206), -3.95, 2.75]], keys: [[0, 'hold', 'worried', TR], [W(14), 'hold', 'sad', TR], [W(17), 'clutch', 'surprised', TR], [W(20), 'clutch', 'scream', TR], [W(47), 'hold', 'worried', TC], [W(59), 'hold', 'cry', TC], [W(168), 'stand', 'happy', TR], [W(192), 'point', 'happy', TR], [W(194) + 0.1, 'stunned', 'surprised', TR], [W(198), 'cheer', 'laugh', TR], [W(206), 'cheer', 'laugh', TR]] },
  girl: { hide: [[0, W(41) - 0.5], [W(66), W(152)], [W(174), W(206)]], at: [[0, -4.1, 1.15], [W(48) + 0.2, FAM[0] + 0.98, FAM[1] - 0.25], [W(152), -8.85, 1.3], [W(163) - 0.05, -8.85, 1.3], [W(166) + 0.1, -10.15, 1.0, GO], [W(206), -4.45, 2.45]], keys: [[0, 'stand', 'happy', TR], [W(43), 'push', 'angry', TR], [W(46), 'hips', 'smug', TR], [W(47), 'hips', 'worried', TC], [W(59), 'hips', 'angry', TC], [W(144), 'cheer', 'shout', TR], [W(163), 'cheer', 'laugh', TR], [W(206), 'cheer', 'happy', TR]] },
  res: { hide: [[0, W(163)], [W(186), LEN + 1]], at: [[0, ...RES]], keys: [[0, 'hold', 'happy', TL], [W(170), 'hold', 'laugh', TC], [W(172), 'hold', 'happy', TL], [W(175), 'hold', 'surprised', TL]] },
  own: { hide: [[0, W(163)], [W(192), LEN + 1]], at: [[0, ...OWN]], keys: [[0, 'cheer', 'happy', TR], [W(179), 'cheer', 'laugh', TR], [W(181) + 0.1, 'stunned', 'surprised', TL], [W(183), 'clutch', 'scream', TL], [W(184) + 0.2, 'clutch', 'cry', TL]] },
};
export const GIVE = GIFT; void END;
