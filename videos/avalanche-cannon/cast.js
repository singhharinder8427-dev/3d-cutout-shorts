// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { E, END, LEN, W } from './base.js';
import { B, B6, B7, COOK, EDGE, EDGE2, G1, G6, H16, LD, LV, M6 } from './route.js';
export const CAST = {
  gunner: { id: 'ac-gunner', body: '#7a45c8', pattern: ['buttons', 'collar', 'belt'], accent: '#ffcf3c', hair: 'curls', hairColor: '#231a22', skin: '#c98a5e' },
  loader: { id: 'ac-loader', body: '#2f9ab8', pattern: ['buttons', 'scarf'], accent: '#ffd23c', hat: 'beanie', hatColor: '#3fa04a', hair: 'tuft', hairColor: '#b8743a', skin: '#f6d2b4' },
  boss: { id: 'ac-boss', body: '#dfa02c', pattern: ['buttons', 'collar', 'badge'], hair: 'bald', mustache: 'handlebar', hairColor: '#d8641e', skin: '#f2bd96' },
  driver1: { id: 'ac-driver1', body: '#e2572b', pattern: ['reflect', 'collar'], hat: 'beanie', hatColor: '#2f4f8a', beard: 'full', hairColor: '#4a3020', skin: '#e0a87c' },
  driver2: { id: 'ac-driver2', body: '#e2572b', pattern: ['reflect', 'collar'], hat: 'beanie', hatColor: '#c8a23a', mustache: 'walrus', hairColor: '#8a8078', skin: '#a8704a' },
  mayor: { id: 'ac-mayor', body: '#2c3a66', pattern: ['sash', 'collar', 'buttons'], accent: '#d8281c', hair: 'bob', hairColor: '#c9c4c0', glasses: 'round', skin: '#f0c6a4' },
  cook: { id: 'ac-cook', body: '#f7f3ea', pattern: ['apron', 'buttons'], accent: '#e23b4e', hat: 'chef', mustache: 'chevron', hairColor: '#3a2620', skin: '#d99a6c' },
  curly: { id: 'ac-curly', body: '#ff9ac0', pattern: ['stripes', 'collar'], hair: 'bald', hairColor: '#d89a3c', skin: '#f8d2b4' },
  hider: { id: 'ac-hider', body: '#7ac0e8', pattern: ['stripes', 'buttons'], hair: 'spiky', hairColor: '#5a3018', skin: '#d99a6c' },
  sleeper: { id: 'ac-sleeper', body: '#8ad08a', pattern: ['stripes', 'buttons'], hair: 'tuft', beard: 'goatee', hairColor: '#2a2020', skin: '#a8704a' },
};
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, RED = { turn: 0.3, flush: 0.65 }, REDL = { turn: -0.35, flush: 0.65 }, SW = { turn: 0.25, sweat: 2 }, SWL = { turn: -0.3, sweat: 2 };
const GO = 'go';
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. */
export const ACT = {
  gunner: {
    hide: [],
    at: [[0, ...G1], [W(62), ...G6], [W(92) + 0.2, -7.35, 1.55], [W(112), ...LV], [W(120) + 0.1, ...LV], [W(122) + 0.2, ...G1, GO], [W(131), -7.86, 0.95], [W(143), ...G1], [W(146), ...EDGE], [W(164), -10.35, 2.3], [W(207), ...H16[1]], [END + 0.3, ...G1]],
    keys: [[0, 'pushL', 'neutral', TL], [W(9), 'pushL', 'angry', TL], [W(12) - 0.1, 'pull', 'angry', TL], [W(13) - 0.04, 'hips', 'shout', TL], [W(16), 'hips', 'smug', TL], [W(24), 'hips', 'neutral', TL], [W(52), 'hips', 'neutral', TR], [W(55) - 0.08, 'pushL', 'neutral', TR], [W(57), 'pushL', 'smug', TR],
      [W(62), 'hips', 'neutral', TR], [W(82), 'hips', 'worried', TR], [W(88) - 0.05, 'hips', 'angry', TR], [W(92) + 0.2, 'hips', 'neutral', TR], [W(104), 'hips', 'angry', TR], [W(106), 'hips', 'neutral', TR],
      [W(112), 'raise', 'neutral', TR], [W(119) - 0.06, 'point', 'angry', TR], [W(120), 'point', 'neutral', TR], [W(122) - 0.1, 'pushL', 'angry', TL], [W(126) - 0.05, 'pull', 'angry', TL], [W(127) - 0.04, 'hips', 'shout', TL], [W(128), 'hips', 'neutral', TL], [W(133) - 0.1, 'pushL', 'angry', TL], [W(140) - 0.08, 'pull', 'angry', TL], [W(141) - 0.04, 'hips', 'shout', TL],
      [W(146), 'hips', 'worried', TL], [W(154) + 0.3, 'hips', 'surprised', TL], [W(157), 'hips', 'smug', TR], [W(159), 'hips', 'happy', TR], [W(164), 'salute', 'smug', TR], [W(202), 'salute', 'happy', TR], [W(207), 'hold', 'neutral', TL], [W(225), 'hold', 'surprised', TL], [W(227) - 0.02, 'hold', 'laugh', TL], [END + 0.3, 'pushL', 'neutral', TL]],
  },
  loader: {
    hide: [],
    at: [[0, -7.2, 3.35], [0.02, -7.2, 3.35], [W(10) - 0.05, -10.0, 3.7, GO], [W(10) + 0.25, -10.0, 3.7], [W(12) - 0.1, ...LD, GO], [W(62), -2.9, 0.05], [W(92) + 0.2, -7.95, 0.75], [W(112), ...LD], [W(146), ...EDGE2], [W(164), -11.2, 2.0], [W(202) + 0.45, -14.25, 3.55], [W(217) + 0.02, -14.25, 3.55], [E(220) + 0.35, -16.6, 3.75, GO], [W(224), 4.7, -2.7], [END + 0.3, -7.2, 3.35]],
    keys: [[0, 'pushL', 'worried', SWL], [W(10) - 0.05, 'pushL', 'worried', SW], [W(12) - 0.1, 'headhold', 'scream', SW], [W(18), 'headhold', 'surprised', TR], [W(23), 'cheer', 'happy', TR], [W(52), 'headhold', 'worried', SW], [W(57) - 0.05, 'headhold', 'scream', SW],
      [W(62), 'raise', 'worried', SW], [W(80), 'raise', 'sad', TR], [W(88) - 0.05, 'raise', 'cry', TR], [W(92) + 0.2, 'hips', 'angry', RED], [W(105), 'raise', 'shout', RED], [W(107), 'clutch', 'angry', RED], [W(112), 'raise', 'worried', SW], [W(122), 'headhold', 'worried', SW], [W(127) - 0.1, 'headhold', 'scream', SW], [W(128) + 0.3, 'stunned', 'surprised', TR], [W(133) - 0.1, 'raise', 'angry', RED], [W(140), 'cheer', 'shout', RED],
      [W(146), 'clutch', 'scream', SW], [W(155), 'headhold', 'worried', SW], [W(156) + 0.1, 'cheer', 'laugh', TL], [W(164), 'salute', 'sad', TL], [W(200), 'salute', 'cry', TL], [W(202) + 0.45, 'raise', 'worried', TL], [W(205) + 0.1, 'raise', 'angry', TL], [W(209), 'raise', 'happy', TL], [W(216) - 0.03, 'raise', 'surprised', TL], [W(217) + 0.02, 'walk', 'smug', TL], [W(224), 'cheer', 'laugh', TR], [END + 0.3, 'pushL', 'worried', SWL]],
  },
  boss: {
    hide: [[W(112), W(134)]],
    at: [[0, ...B], [W(62), ...B6], [E(91) + 0.42, ...B7], [W(134), ...B]],
    keys: [[0, 'stand', 'smug', TL], [W(34), 'hips', 'surprised', TL], [W(38) - 0.1, 'point', 'shout', TL], [W(42), 'point', 'smug', TL], [W(45) - 0.06, 'raise', 'shout', TC], [W(46) - 0.05, 'point', 'laugh', TL], [W(62), 'hips', 'smug', TL], [W(82), 'raise', 'surprised', TL], [W(90) - 0.05, 'thumb', 'smug', TC], [W(91) + 0.12, 'thumb', 'laugh', TC],
      [E(91) + 0.42, 'heave', 'happy', TL], [W(96) + 0.08, 'pushL', 'laugh', TL], [W(99), 'pushL', 'smug', TL], [W(104) + 0.1, 'thumb', 'smug', TL], [W(105) - 0.04, 'point', 'smug', TL], [W(107) - 0.02, 'cheer', 'laugh', TL],
      [W(134), 'lift', 'smug', TL], [W(163), 'lift', 'smug', TC], [W(167), 'lift', 'surprised', TR], [W(171), 'lift', 'worried', SW], [W(174) - 0.05, 'lift', 'scream', SW], [W(178) + 0.1, 'lift', 'stunned', SW], [W(180) - 0.02, 'lift', 'surprised', TR], [W(180) + 0.22, 'lift', 'cry', TR],
      [W(192), 'lift', 'sad', TL], [W(229), 'lift', 'cry', TL], [W(232) - 0.05, 'lift', 'sad', TL], [W(237) - 0.05, 'lift', 'worried', TC], [W(239), 'lift', 'happy', TC], [W(241), 'lift', 'laugh', TC]],
  },
  driver1: {
    at: [[0, 11.1, -2.95], [W(62), 3.4, -0.95], [E(91) + 0.42, -3.85, 0.75], [W(134), 19.6, -4.4], [W(224), 6.6, -2.3]], dy: (T) => (T >= W(134) && T < W(224) ? 3.13 : 0), hide: [[W(112), W(134)]],
    keys: [[0, 'hips', 'neutral', TL], [W(46) + 0.22, 'cheer', 'laugh', TL], [W(62), 'hips', 'smug', TL], [W(91), 'thumb', 'laugh', TL], [E(91) + 0.42, 'hips', 'laugh', TL], [W(107), 'clutch', 'laugh', TL], [W(134), 'hips', 'happy', TL], [W(167), 'stunned', 'surprised', TL], [W(172), 'clutch', 'scream', SWL], [W(224), 'cheer', 'happy', TL]],
  },
  driver2: {
    at: [[0, 7.35, -3.15], [W(62), 1.8, -2.1], [E(91) + 0.42, -4.45, 0.0], [W(134), 20.5, -4.2], [W(202) + 0.45, -12.5, -1.0], [W(216) + 0.35, -12.5, -1.0], [W(220) + 0.18, -14.2, -0.95, GO], [W(224), 3.05, -2.3]], dy: (T) => (T >= W(134) && T < W(202) ? 3.13 : 0), hide: [[W(112), W(134)]],
    keys: [[0, 'hips', 'happy', TR], [W(46) + 0.36, 'clutch', 'laugh', TR], [W(62), 'hips', 'happy', TR], [W(91), 'cheer', 'laugh', TR], [E(91) + 0.42, 'clutch', 'laugh', TL], [W(134), 'hips', 'laugh', TL], [W(168), 'stunned', 'worried', TL], [W(173), 'clutch', 'cry', TL], [W(202) + 0.45, 'hips', 'smug', TL], [W(220) + 0.18, 'stunned', 'stunned', TC], [W(224), 'cheer', 'laugh', TR]],
  },
  mayor: {
    small: 0.8, at: [[0, ...M6], [W(134), 6.0, -1.9], [W(207), ...H16[0]]], hide: [[0, 20], [W(92) + 0.4, W(207)]], dy: (T) => (T < W(120) ? 0.36 : 0.3),
    keys: [[0, 'raise', 'neutral', TC], [W(80) - 0.1, 'raise', 'shout', TC], [W(82) + 0.35, 'raise', 'smug', TC], [W(85) - 0.05, 'balance', 'angry', TC], [W(88) - 0.05, 'hips', 'neutral', TL], [W(90), 'hips', 'neutral', TR], [W(207), 'raise', 'happy', TR], [W(225), 'push', 'happy', TR], [W(227), 'cheer', 'laugh', TR]],
  },
  cook: {
    at: [[0, ...COOK], [W(224), 6.0, -1.5]], hide: [[0, 6], [14.5, W(207)]],
    keys: [[0, 'hips', 'happy', TL], [W(27), 'raise', 'worried', TL], [W(34) - 0.06, 'cheer', 'scream', TC], [W(36), 'clutch', 'scream', SWL], [W(224), 'cheer', 'laugh', TL]],
  },
  curly: { bunk: [-0.95, 0.72], at: [[0, -1.3, 11.15]], hide: [[0, 6], [14, LEN]], keys: [[0, 'stand', 'sleepy', TC], [W(27), 'stunned', 'surprised', TL], [W(29) - 0.05, 'cheer', 'scream', TL], [W(31) + 0.05, 'clutch', 'scream', TL]] },
  hider: { bunk: [-2.35, 0.72], at: [[0, -2.8, 11.55]], hide: [[0, 6], [14, LEN]], keys: [[0, 'stand', 'sleepy', TC], [W(27), 'stunned', 'surprised', TR], [W(29), 'clutch', 'scream', TR], [W(31) + 0.1, 'peek', 'worried', SW]] },
  sleeper: { bunk: [-0.95, 1.67], at: [[0, -0.75, 10.35]], hide: [[0, 6], [14, LEN]], flat: true, keys: [[0, 'stand', 'sleepy', TC]] },
};
