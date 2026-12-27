// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { E, END, LEN, W } from './time.js';
import { ASSI1, ASSI7, ASSIF, ASSIT, EV, FARM, FARM16, FARM7, FARMT, LEAD1, LEAD7, LEAD8, LEADT, MIDROW, NCLOCK, NEI, NEI16, NEIT, PURSE, ROW1, ROW50, SHRUG, STACK, TUCK, WALK8 } from './map.js';
export const CAST = {
  farmer: { id: 'lm-farmer', body: '#3a4fa8', pattern: ['collar', 'sash', 'belt'], accent: '#dfe8fb', hair: 'bald', hairColor: '#f2f5fa', beard: 'goatee', mustache: 'walrus', skin: '#fbe2d6' },
  neighbour: { id: 'lm-neighbour', body: '#2fb0b4', pattern: ['stripes', 'collar'], hair: 'spiky', hairColor: '#2b3670', mustache: 'pencil', skin: '#f9ddc6' },
  lead: { id: 'lm-lead', body: '#f3f7fe', pattern: ['collar', 'tie', 'buttons'], tie: '#3f66d8', hat: 'hardhat', hatColor: '#8a6cf0', hair: 'bob', hairColor: '#23263e', glasses: 'round', skin: '#f3d3b8' },
  assistant: { id: 'lm-assistant', body: '#a5e6d6', pattern: ['suspenders', 'collar'], accent: '#f4f8ff', hair: 'part', hairColor: '#5a4a5e', skin: '#ffe9e2' },
};
export const SIZE = { farmer: 0.93 };
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, SW = { turn: 0.2, sweat: 2 }, SWL = { turn: -0.35, sweat: 2 };
/** Between these two the lens is on the blanket and the bare pile alone: only then do the four change places. */
const FOGOUT = 47.0, FOGIN = 51.0;
const GO = 'go', H = LEN + 1, off = (a, b) => [a, b];
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. y: [[T, height]] smooth. */
export const ACT = {
  farmer: {
    hide: [off(-1, W(24) - 0.1), off(W(82), W(98)), off(W(110), 35.55), off(FOGOUT, FOGIN), off(W(181), W(201)), off(W(207) + 0.2, W(222))],
    at: [[0, ...FARM], [W(45) + 0.55, ...FARM], [W(45) + 1.05, FARM[0] + 0.7, -2.25, GO], [W(55) + 0.05, STACK[0], STACK[1], GO], [W(63), ...PURSE], [W(90), ...FARM7], [W(118), ...FARMT], [48.5, -0.90, -3.4], [W(190), ...SHRUG[2]], [W(215), ...FARM16], [H, ...FARM16]],
    keys: [[0, 'stand', 'happy', TL], [W(27), 'stand', 'surprised', TL], [W(30) - 0.02, 'heave', 'laugh', TC], [W(35), 'heave', 'laugh', TL], [W(36) - 0.1, 'raise', 'happy', TC], [W(39) - 0.1, 'point', 'happy', TR], [E(40) + 0.25, 'hips', 'bliss', TR], [W(45) + 0.12, 'pushL', 'happy', TL], [W(45) + 0.42, 'hold', 'happy', TR], [EV.stack - 0.18, 'push', 'happy', TR], [EV.stack + 0.28, 'hips', 'smug', TR], [W(59) - 0.06, 'push', 'happy', TR], [W(60) + 0.1, 'hips', 'happy', TR],
      [W(63), 'hold', 'happy', TR], [W(69), 'hold', 'shiver', TC], [W(71), 'hold', 'sleepy', TC], [W(72) + 0.1, 'hold', 'surprised', TL], [W(74), 'hold', 'worried', TR], [W(76), 'hold', 'happy', TC], [W(78), 'hold', 'worried', TC], [W(80) + 0.05, 'hold', 'surprised', TL], [W(80) + 0.36, 'hold', 'sad', TL],
      [W(90), 'point', 'surprised', TR], [W(103), 'heave', 'laugh', TR], [W(118), 'stand', 'happy', TR], [W(127), 'stand', 'laugh', TR], [EV.crack, 'heave', 'laugh', TR], [W(137), 'stand', 'happy', TC], [W(143), 'stand', 'happy', TR], [EV.z2 - 0.05, 'heave', 'laugh', TR], [W(147), 'heave', 'laugh', TR], [EV.z3, 'heave', 'laugh', TR], [W(160), 'stand', 'happy', TR], [EV.burst + 0.25, 'heave', 'laugh', TR], [W(177), 'heave', 'laugh', TR], [W(178), 'heave', 'laugh', TR],
      [W(190), 'stand', 'happy', TL], [W(205), 'shrug', 'laugh', TL], [W(215), 'hips', 'happy', TL], [W(228), 'hips', 'laugh', TL], [W(234), 'hips', 'happy', TL], [W(238) - 0.05, 'thumb', 'happy', TC], [END + 0.42, 'stand', 'surprised', TR], [END + 0.62, 'heave', 'laugh', TR]],
  },
  neighbour: {
    hide: [off(-1, W(24) + 0.06), off(W(60), W(81)), off(W(97) + 0.45, W(114)), off(W(124) - 0.03, 36.8), off(FOGOUT, FOGIN), off(W(181), W(222))],
    at: [[0, ...NEI], [W(70), ...NCLOCK], [W(108), ...TUCK], [W(124) + 0.05, ...NEIT], [48.5, -1.58, -3.4], [W(190), ...NEI16], [H, ...NEI16]],
    keys: [[0, 'raise', 'smug', TL], [W(41) - 0.05, 'raise', 'smug', TL], [W(41), 'raise', 'happy', TL], [W(46) - 0.06, 'raise', 'laugh', TL], [W(50), 'raise', 'blink', TR], [W(52) + 0.2, 'raise', 'surprised', TC], [E(52) + 0.3, 'raise', 'worried', TL],
      [W(70), 'point', 'smug', TR], [EV.hang + 0.16, 'thumb', 'laugh', TR], [W(91) - 0.08, 'salute', 'happy', TR], [E(96) + 0.05, 'salute', 'laugh', TC],
      [W(108), 'hold', 'smug', TL], [EV.fling, 'pushL', 'laugh', TL], [EV.fling + 0.75, 'hips', 'smug', TL], [W(123) - 0.12, 'pushL', 'bliss', TL],
      [W(124) + 0.05, 'stand', 'smug', TR], [W(128), 'stand', 'surprised', TR], [EV.leader - 0.1, 'stand', 'smug', TR], [EV.crack + 0.03, 'headhold', 'scream', SW], [W(138), 'stand', 'worried', TC], [W(141), 'hips', 'smug', TC], [W(143), 'stand', 'worried', TR], [EV.z2, 'headhold', 'scream', SW], [EV.z3 - 0.2, 'headhold', 'worried', SW], [EV.z3, 'headhold', 'scream', SW], [W(148), 'headhold', 'ouch', SW],
      [W(160), 'hips', 'smug', TR], [EV.burst + 0.3, 'hips', 'surprised', TR], [W(173), 'headhold', 'stunned', TR],
      [W(190), 'push', 'smug', TR], [EV.ring2 + 0.12, 'stunned', 'surprised', TR], [W(227) + 0.05, 'push', 'angry', TR], [EV.slide + 0.04, 'cheer', 'scream', TR], [EV.slide + 0.75, 'cheer', 'stunned', TC], [W(236), 'stand', 'sad', TR], [END + 0.45, 'stand', 'surprised', TR]],
  },
  lead: {
    hide: [off(W(27), 29.56), off(W(105) + 0.2, W(108) - 0.02), off(W(119), 35.55), off(FOGOUT, FOGIN), off(W(181), W(196)), off(W(202) - 0.05, W(202)), off(W(207) + 0.2, END + 0.5)],
    at: [[0, ...LEAD1], [W(60), ...LEAD7], [W(108) - 0.05, ...WALK8], [W(108) + 0.05, ...WALK8], [W(112) + 0.05, ...LEAD8, GO], [W(120), ...LEADT], [48.5, 1.68, -2.0], [W(190), ROW50.x + MIDROW + 0.95, -3.55], [W(202) - 0.02, ...SHRUG[0]], [W(230), ...LEAD1], [H, ...LEAD1]],
    keys: [[0, 'hold', 'happy', TL], [W(5), 'hold', 'smug', TL], [W(6) + 0.02, 'hold', 'angry', TL], [EV.bolt1, 'hold', 'laugh', TL], [W(20), 'hold', 'happy', TL],
      [W(60), 'heave', 'happy', TL], [W(103), 'heave', 'laugh', TL], [W(108) - 0.05, 'pushL', 'neutral', TL], [EV.rod + 0.05, 'pushL', 'angry', TL], [EV.rod + 0.32, 'hips', 'happy', TL],
      [W(120), 'hold', 'happy', TL], [W(127), 'hold', 'smug', TL], [EV.leader - 0.1, 'hold', 'surprised', TL], [EV.crack, 'hold', 'laugh', TL], [W(138), 'hold', 'happy', TC], [W(140), 'hold', 'worried', TC], [W(142), 'hold', 'sad', TC], [W(143) - 0.12, 'hold', 'angry', TC], [EV.z2 + 0.1, 'hold', 'angry', TL], [EV.z3, 'hold', 'laugh', TL],
      [W(160), 'hips', 'worried', TL], [EV.burst + 0.2, 'cheer', 'laugh', TL], [W(190), 'hips', 'happy', TL], [EV.fifty + 0.35, 'cheer', 'laugh', TL], [W(200), 'headhold', 'laugh', TC], [W(202) - 0.02, 'stand', 'neutral', TR], [W(203), 'shrug', 'happy', TR], [W(230), 'hold', 'happy', TL]],
  },
  assistant: {
    hide: [off(W(26), 28.0), off(34.4, 35.55), off(FOGOUT, FOGIN), off(54.36, 54.42), off(W(196) + 0.25, W(202)), off(W(207) + 0.2, END + 0.5)],
    at: [[0, ...ASSI1], [W(9) + 0.1, ...ASSI1], [W(14) + 0.05, ...ASSIF, GO], [W(60), ...ASSI7], [W(120), ...ASSIT], [48.5, 2.4, -1.75], [54.39, ROW1.x + MIDROW + 0.95, -3.55], [W(200), ...SHRUG[1]], [W(230), ...ASSI1], [H, ...ASSI1]],
    y: [[W(60) - 0.01, 0], [W(60), 0.51], [W(119), 0.51], [W(119) + 0.01, 0]],
    keys: [[0, 'headhold', 'shiver', TL], [W(6), 'headhold', 'ouch', TL], [EV.bolt1, 'headhold', 'scream', SWL], [W(9) + 0.1, 'headhold', 'scream', SWL], [W(14), 'stunned', 'scream', SWL], [W(15) - 0.02, 'hips', 'puffed', TL], [W(16) + 0.42, 'hips', 'happy', { turn: -0.2, sweat: 1 }], [W(18), 'thumb', 'happy', TL],
      [W(60), 'heave', 'puffed', TL], [EV.dome + 0.2, 'cheer', 'surprised', TL], [EV.dome + 0.42, 'cheer', 'laugh', TL],
      [W(120), 'headhold', 'worried', TL], [W(128), 'headhold', 'ouch', TL], [EV.leader - 0.1, 'headhold', 'shiver', TL], [EV.crack, 'headhold', 'scream', SWL], [W(138), 'headhold', 'worried', TL], [W(141), 'stand', 'sad', TL], [W(143), 'headhold', 'ouch', TL], [EV.z2, 'headhold', 'scream', SWL], [EV.z3 - 0.15, 'headhold', 'ouch', SWL], [EV.z3, 'headhold', 'scream', SWL], [W(149), 'headhold', 'stunned', SWL],
      [W(160), 'hips', 'worried', TL], [EV.burst + 0.15, 'clutch', 'surprised', TL], [EV.burst + 0.6, 'cheer', 'laugh', TL], [W(177), 'cheer', 'laugh', TL], [W(178) + 0.1, 'cheer', 'laugh', TL],
      [54.39, 'hold', 'happy', TL], [W(189), 'hold', 'surprised', TL], [W(191), 'headhold', 'worried', TL], [W(200), 'stand', 'worried', TC], [W(204), 'shrug', 'worried', TC], [W(230), 'headhold', 'shiver', TL]],
  },
};
void END;
