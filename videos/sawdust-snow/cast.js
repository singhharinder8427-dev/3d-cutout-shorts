// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { E, END, hash, LEN, lerp, sm, W } from './time.js';
import * as M from './map.js';
import { EV } from './map.js';

export const CAST = {
  keeper: { id: 'ss-keeper', body: '#1f8a9a', pattern: ['scarf', 'collar', 'buttons'], accent: '#f6fbff', hair: 'updo', hairColor: '#23202e', skin: '#f6dfd2' },
  keeperJ: { id: 'ss-keeperJ', body: '#a9d8f2', pattern: ['collar', 'buttons', 'suspenders'], accent: '#1f6f8a', hair: 'updo', hairColor: '#23202e', skin: '#f6dfd2' },
  boss: { id: 'ss-boss', body: '#7466d2', pattern: ['collar'], hat: 'ushanka', hatColor: '#aab6c6', hatBand: '#e9f0f8', mustache: 'walrus', hair: 'bald', hairColor: '#eef2f8', skin: '#fbdcd4' },
  bossJ: { id: 'ss-bossJ', body: '#9fe4d2', pattern: ['suspenders'], accent: '#7466d2', mustache: 'walrus', hair: 'bald', hairColor: '#eef2f8', skin: '#fbd6cc' },
  boy: { id: 'ss-boy', body: '#8fe0cc', pattern: ['buttons', 'scarf'], accent: '#2f7fd8', hat: 'beanie', hatColor: '#f4faff', hatBand: '#2f7fd8', accent2: '#f4faff', hair: 'tuft', hairColor: '#3a2a24', skin: '#dcae90' },
  kid: { id: 'ss-kid', body: '#7fa8d8', pattern: ['collar'], hat: 'beanie', hatColor: '#f4faff', hatBand: '#2f7fd8', hair: 'tuft', hairColor: '#3a2a24', skin: '#dcae90' },
  r1: { id: 'ss-r1', body: '#2f7fe0', pattern: ['stripes', 'collar'], hair: 'spiky', hairColor: '#e4dcc4', skin: '#fbe4da' },
  r2: { id: 'ss-r2', body: '#eaf4ff', pattern: ['collar'], hair: 'waves', hairColor: '#4a3a48', skin: '#c99a7c' },
  r3: { id: 'ss-r3', body: '#1f9fc0', pattern: ['stripes', 'collar'], hair: 'part', hairColor: '#2a2630', skin: '#f2d2b8' },
  coach: { id: 'ss-coach', body: '#24406e', pattern: ['collar', 'buttons'], hat: 'cap', hatColor: '#f4faff', hair: 'bald', skin: '#8a5e48' },
  sciA: { id: 'ss-sciA', body: '#a9bfd4', pattern: ['collar', 'buttons'], hair: 'curls', hairColor: '#aeb6c4', glasses: 'round', skin: '#f4dcca' },
  sciB: { id: 'ss-sciB', body: '#8fb4cc', pattern: ['collar', 'belt'], beard: 'full', hair: 'part', hairColor: '#26242c', skin: '#e4bc9c' },
  helpA: { id: 'ss-helpA', body: '#5f7fb4', pattern: ['suspenders', 'collar'], accent: '#e6f2fc', hat: 'beanie', hatColor: '#7466d2', hair: 'tuft', hairColor: '#4a3a34', skin: '#f6d8c4' },
  helpB: { id: 'ss-helpB', body: '#4f9a9a', pattern: ['apron', 'collar'], accent: '#eef6ff', hair: 'bob', hairColor: '#c8c0ac', skin: '#fae2d6' },
  vilA: { id: 'ss-vilA', body: '#d4e2f0', pattern: ['vest', 'collar'], hair: 'bob', hairColor: '#5a4a52', skin: '#eac8b0' },
  vilB: { id: 'ss-vilB', body: '#3f6fae', pattern: ['scarf'], accent: '#dff0ff', hat: 'fedora', hatColor: '#5f7488', beard: 'full', hair: 'bald', hairColor: '#dfe4ea', skin: '#f8ded0' },
  vilC: { id: 'ss-vilC', body: '#8a7fd0', pattern: ['collar', 'buttons'], hair: 'curls', hairColor: '#3a3038', skin: '#b98468' },
  vilD: { id: 'ss-vilD', body: '#bcd0e6', pattern: ['suspenders'], accent: '#3f5f9a', hat: 'cap', hatColor: '#4f6fa8', mustache: 'chevron', hair: 'bald', hairColor: '#6a5a52', skin: '#f4d6c6' },
  driver: { id: 'ss-driver', body: '#4f86b8', pattern: ['collar', 'suspenders'], accent: '#eaf4ff', hat: 'hardhat', hatColor: '#eaf4ff', hair: 'bald', skin: '#f0ceb6' },
};
export const SIZE = { boy: 0.66, kid: 0.66, driver: 0.74 };
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, SWL = { turn: -0.3, sweat: 2 }, SWR = { turn: 0.3, sweat: 2 }, RL = { turn: -0.35, flush: 0.3 };
const GO = 'go', H = LEN + 1;
/** The moment of the loop when neither bank nor blower is in the picture. */
export const LOOP = END + 0.875;
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. */
export const ACT = {
  keeper: { hide: [[29.9, 35.03], [37.95, 38.75], [46.35, 47.9], [59.3, 66]],
    at: [[0, ...M.KBLOW], [19.2, ...M.KK], [28.62, ...M.KK], [29.9, -5.7, 0.95, GO], [35.03, ...M.KSTORM], [W(124), ...M.KSTORM], [37.9, -3.2, -2.55, GO], [38.75, ...M.KFOOT], [EV.climb0, ...M.KFOOT], [EV.climb1, ...M.KDIG, GO], [42.05, ...M.KDIG], [43.55, -5.9, -2.0, GO], [47.9, ...M.KWALL], [66, ...M.K2], [LOOP, ...M.KBLOW]],
    keys: [[0, 'pushL', 'happy', TL], [W(5), 'pushL', 'laugh', TL], [W(12), 'pushL', 'happy', TL], [W(38), 'pushL', 'neutral', TR], [W(54), 'pushL', 'smug', TR], [W(56) - 0.05, 'pushL', 'smug', TL], [19.2, 'hips', 'neutral', TR], [W(87) - 0.1, 'hips', 'surprised', TR], [W(89) - 0.05, 'raise', 'surprised', TR], [EV.catch + 0.15, 'raise', 'smug', TR], [EV.plant - 0.06, 'pushL', 'smug', TL], [EV.plant + 0.32, 'hips', 'smug', TR],
      [35.03, 'pushL', 'worried', TL], [W(120) - 0.1, 'pushL', 'scream', TL], [W(121), 'clutch', 'scream', TL], [W(124), 'stand', 'worried', TR], [38.75, 'pointer', 'brave', TL], [EV.shut0 - 0.35, 'pushL', 'brave', TL], [EV.shut1 + 0.05, 'pushL', 'ouch', TL], [W(142), 'pointer', 'sleepy', TL], [W(143), 'pointer', 'bliss', TR], [43.6, 'pointer', 'brave', TR], [47.9, 'clutch', 'worried', TC], [W(171) + 0.1, 'stunned', 'surprised', TC], [W(173), 'cheer', 'laugh', TC], [W(178), 'cheer', 'happy', TR], [66, 'stand', 'happy', TR], [W(239) - 0.12, 'pushL', 'smug', TL], [W(240) + 0.22, 'pointer', 'smug', TR], [W(241), 'pointer', 'happy', TR], [EV.hand1 + 0.25, 'pointer', 'bliss', TR], [LOOP, 'pushL', 'happy', TL]] },
  keeperJ: { hide: [[0, 30.4], [35.03, H]], at: [[0, ...M.KCUP]], keys: [[0, 'cupA', 'neutral', TL], [W(113), 'cupA', 'smug', TL], [W(114) + 0.12, 'cupA', 'bliss', TC]] },
  boss: { hide: [[0, 9], [29.9, 42.0], [51, 66], [LEN - 0.35, H]],
    at: [[0, ...M.B3], [19, ...M.BH], [W(82), ...M.BH], [25.3, ...M.BB, GO], [28.62, ...M.BB], [29.9, 5.9, 0.9, GO], [42.0, ...M.OB], [46.97, ...M.OB], [48.0, ...M.SLIDE, GO], [48.35, ...M.KNEEL], [66, ...M.B2]],
    keys: [[0, 'hips', 'smug', TL], [W(38) - 0.05, 'pointL', 'smug', TL], [W(43), 'hips', 'smug', TC], [W(45) - 0.05, 'peek', 'smug', TC], [W(46), 'cheer', 'laugh', TL], [W(47), 'clutch', 'laugh', TC], [W(49), 'cheer', 'laugh', TL], [W(51), 'pointL', 'laugh', TL], [19, 'pullA', 'brave', TR], [W(78), 'pullA', 'happy', TR], [25.3, 'pointer', 'smug', TR], [25.46, 'raise', 'smug', TL], [W(87) - 0.22, 'cheer', 'laugh', TL], [EV.toss + 0.15, 'pointL', 'smug', TL], [W(93), 'hips', 'smug', TL], [W(95), 'cheer', 'laugh', TL], [28.62, 'stand', 'laugh', TR],
      [42.0, 'hold', 'smug', TL], [W(151), 'hold', 'brave', TR], [EV.whip - 0.05, 'cheer', 'laugh', TC], [W(158) + 0.1, 'cheer', 'happy', TC], [W(159), 'hips', 'smug', TC], [W(159) + 0.08, 'stunned', 'surprised', TR], [46.97, 'stand', 'scream', TR], [48.0, 'cheer', 'scream', TL], [W(164), 'clutch', 'stunned', TL], [W(165), 'clutch', 'sad', TL], [W(166), 'clutch', 'cry', TL], [66, 'hold', 'sad', TL], [EV.hand0, 'pushL', 'worried', TL], [EV.hand1, 'pushL', 'surprised', TL], [EV.hand1 + 0.3, 'pushL', 'cry', TL]] },
  bossJ: { hide: [[0, 29.3], [33.4, H]], at: [[0, ...M.JBOSS]], keys: [[0, 'hold', 'happy', SWL], [W(104), 'hold', 'worried', SWL], [W(109), 'hold', 'surprised', SWL], [W(109) + 0.3, 'hold', 'worried', SWL]] },
  r1: { hide: [[0, 18.6], [23, 67.42], [73.6, H]], at: [[0, 7.72, 0.62], [67.42, -7, -1.2]], keys: [[0, 'raise', 'sad', TL], [W(64), 'raise', 'worried', TL], [W(71), 'raise', 'surprised', TL], [W(73), 'raise', 'happy', TL], [66, 'pushL', 'brave', TR], [W(233), 'push', 'laugh', TR]] },
  r2: { hide: [[0, 18.6], [23, 67.42], [73.6, H]], at: [[0, 8.5, 0.36], [67.42, -7, -1.2]], keys: [[0, 'raise', 'bliss', TR], [W(65), 'raise', 'sad', TR], [W(71) + 0.08, 'raise', 'surprised', TL], [W(73) + 0.05, 'raise', 'laugh', TL], [66, 'pushL', 'brave', TR], [W(233), 'push', 'laugh', TR]] },
  r3: { hide: [[0, 18.6], [23, 67.42], [73.6, H]], at: [[0, 9.3, 0.6], [67.42, -7, -1.2]], keys: [[0, 'raise', 'worried', TL], [W(64) + 0.2, 'raise', 'sad', TL], [W(71) + 0.15, 'raise', 'surprised', TL], [W(73) + 0.1, 'raise', 'happy', TL], [66, 'pushL', 'brave', TR], [W(233), 'push', 'happy', TR]] },
  coach: { hide: [[0, 18.6], [23, 42.0], [46.4, 67.42], [73.2, H]], at: [[0, 7.12, 0.98], [42.0, ...M.COACH], [67.42, -9.15, -0.95]], keys: [[0, 'hips', 'worried', TR], [W(66), 'pushL', 'brave', TL], [E(67), 'hips', 'happy', TR], [W(71), 'pointL', 'shout', TL], [42.0, 'raise', 'brave', TC], [W(152), 'pointer', 'shout', TC], [W(155) + 0.2, 'pointer', 'surprised', TR], [66, 'raise', 'shout', TR], [W(232) + 0.1, 'raise', 'shout', TR], [71.0, 'raise', 'happy', TR]] },
  sciA: { hide: [[0, 48], [73.4, H]], at: [[0, ...M.SCI1], [H, ...M.SCI1]], keys: [[0, 'pushL', 'brave', TL], [W(184), 'pushL', 'surprised', TR], [W(189), 'stunned', 'surprised', TR], [W(191), 'cheer', 'laugh', TR], [57.45, 'hug', 'laugh', { turn: 0.45, legs: 'stand' }], [59, 'cheer', 'laugh', TR]] },
  sciB: { hide: [[0, 48], [73.4, H]], at: [[0, ...M.SCI2], [56.25, ...M.SCI2], [56.6, -3.0, -3.45, GO], [57.05, -4.5, -3.3, GO], [57.42, ...M.HUG2, GO], [H, ...M.HUG2]], keys: [[0, 'pointer', 'worried', TL], [W(188), 'pointer', 'surprised', TL], [56.25, 'cheer', 'laugh', TL], [57.42, 'hug', 'laugh', { turn: -0.45, legs: 'stand' }], [59, 'cheer', 'laugh', TL]] },
  helpA: { hide: [[0, 42.0], [46.55, 46.6], [47.6, H]], at: [[0, 2.16, -3.05], [46.57, 8.75, -2.05], [46.66, 8.75, -2.05], [47.6, 14.0, -1.9, GO]], keys: [[0, 'hold', 'worried', TR], [W(149), 'hold', 'brave', TR], [W(154), 'hold', 'shout', TR], [EV.whip, 'cheer', 'laugh', TR], [46.57, 'hold', 'laugh', TL]] },
  helpB: { hide: [[0, 42.0], [46.55, 46.6], [47.6, H]], at: [[0, 3.22, -2.72], [46.57, 9.6, -1.75], [46.66, 9.6, -1.75], [47.6, 14.9, -1.7, GO]], keys: [[0, 'hold', 'happy', TL], [W(149), 'hold', 'worried', TL], [W(154), 'hold', 'ouch', TL], [EV.whip, 'cheer', 'laugh', TL], [46.57, 'hold', 'laugh', TL]] },
  vilA: { hide: [[0, 41.5], [59.3, H]], at: [[0, -4.0, -0.35], [47.9, -9.05, -2.45]], keys: [[0, 'hips', 'smug', TR], [W(152), 'cheer', 'shout', TR], [47.9, 'clutch', 'worried', TR], [W(171) + 0.15, 'stunned', 'surprised', TR], [W(173) + 0.1, 'cheer', 'laugh', TR]] },
  vilB: { hide: [[0, 41.5], [59.3, H]], at: [[0, -4.75, -0.1], [47.9, -9.75, -2.2]], keys: [[0, 'hips', 'brave', TR], [W(152) + 0.1, 'cheer', 'happy', TR], [47.9, 'peek', 'worried', TR], [W(171) + 0.25, 'stunned', 'surprised', TR], [W(175), 'cheer', 'laugh', TR]] },
  vilC: { hide: [[0, 42.0], [52, H]], at: [[0, 1.62, -4.45]], keys: [[0, 'thumb', 'laugh', TL], [W(149), 'point', 'laugh', TR], [W(154), 'cheer', 'laugh', TR], [W(159), 'stunned', 'surprised', TR], [W(162), 'clutch', 'worried', TR]] },
  vilD: { hide: [[0, 42.0], [52, H]], at: [[0, 1.5, -5.5]], keys: [[0, 'hips', 'smug', TL], [W(149) + 0.1, 'thumb', 'happy', TR], [W(154), 'cheer', 'shout', TR], [W(159) + 0.1, 'headhold', 'surprised', TR]] },
  driver: { ride: 'digger', hide: [[0, 41.0], [73, H]], at: [[0, 0, 0]], keys: [[0, 'drive', 'brave', TL], [W(152), 'drive', 'ouch', TL], [W(155) + 0.2, 'drive', 'happy', TL]] },
  boy: { hide: [[0, 6.9], [EV.hit + 0.5, EV.pop], [12.6, H]], at: [[0, ...M.POP]], keys: [[0, 'cheer', 'laugh', TC], [EV.hit - 0.04, 'cheer', 'scream', TC], [EV.pop, 'stunned', 'puffed', TC], [W(36) - 0.02, 'cheer', 'shout', TL], [W(36) + 0.32, 'cheer', 'queasy', TL], [W(37), 'cheer', 'shout', TR], [W(37) + 0.24, 'cheer', 'laugh', TC]] },
  kid: { hide: [[0, 48], [69.2, H]], at: [[0, ...M.KID]], keys: [[0, 'zipA', 'happy', TL], [W(216) + 0.02, 'zipA', 'brave', TL], [W(219) + 0.42, 'hips', 'bliss', TL], [W(220) + 0.05, 'pushL', 'surprised', TL], [W(223), 'shrug', 'surprised', TL], [W(225), 'wave', 'worried', SWL], [W(228), 'wave', 'bliss', SWL]] },
};
/** The boy's ride: down the last snow on the sled, over its nose, into the wood, up again. { x, y, z, lean, legs } */
const SX = -7.2, zAt = (h) => { let a = -7.2, b = -2.5; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (M.hillY(SX, m) > h) a = m; else b = m; } return (a + b) / 2; };
export const STOP = zAt(2.62), sledZ = (T) => { const a = -6.95, u = Math.min(1, Math.max(0, (T - (EV.hit - 0.98)) / 0.98)); return a + (STOP - a) * u ** 1.7; };
export const snowY = (x, z) => M.hillY(x, z) - 0.33;
export function boyAt(T) {
  if (T < EV.hit) { const z = sledZ(T); return { x: SX, y: snowY(SX, z) + 0.06, z: z - 0.1, spin: 0, sit: true, lean: 0.05 * Math.sin(T * 9) }; }
  if (T < EV.pop - 0.01) { const u = Math.min(1, (T - EV.hit) / 0.5), y0 = snowY(SX, STOP) + 0.06, y1 = M.hillY(...M.POP) - 1.25; return { x: SX, y: lerp(y0, y1, u) + 2.1 * u * (1 - u), z: lerp(STOP - 0.1, M.POP[1], u), spin: 0, sit: true, lean: 0.9 * Math.sin(u * 2.2) }; }
  const u = sm(EV.pop, EV.pop + 0.22, T), b = Math.exp(-(T - EV.pop - 0.2) * 5) * Math.sin((T - EV.pop - 0.2) * 14); return { x: SX, y: M.hillY(...M.POP) - lerp(1.25, 0.45, u) + (T > EV.pop + 0.2 ? 0.05 * b : 0), z: M.POP[1], spin: 0, sit: false, lean: T < W(36) + 0.4 && T > W(36) - 0.1 ? 0.12 : T > W(37) - 0.1 && T < W(37) + 0.25 ? -0.12 : 0 };
}
/** Racers on the track: x at film time T for racer i. */
export const RS = W(231) - 0.10, raceX = (i, T) => { const t = Math.max(0, T - RS - 0.16 * i), v = 6.4, a = 10, tv = v / a; return -6.1 - 1.05 * i + (t < tv ? 0.5 * a * t * t : 0.5 * a * tv * tv + v * (t - tv)); }, raceZ = (i) => [-1.32, -0.88, -1.2][i];
void hash;
