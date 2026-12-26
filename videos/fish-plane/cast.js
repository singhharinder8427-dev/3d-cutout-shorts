// Who is in the film: looks, and one timeline per person and for the mule in film time, so nobody can jump at a beat join. Pure arithmetic: node can check it.
import { E, END, landY, LEN, MAP, sm, W, WATER } from './base.js';
import { B, B2, camAt, D1, DOCK, DOCKF, DR0, DRP, EV, FI, HUGB, HUGP, KD, LD, leadAt, muleAt, PF, PL1 } from './route.js';
import { gait } from './legs.js';

export const CAST = {
  pilot: { id: 'fp-pilot', body: '#3f7d58', pattern: ['collar', 'buttons', 'scarf'], accent: '#fbf6ea', hair: 'bald', hairColor: '#8a4a24', skin: '#f6cfa8' },
  driver: { id: 'fp-driver', body: '#cf3b2e', pattern: ['suspenders', 'collar'], accent: '#3a2a20', hat: 'cowboy', hatColor: '#6b4a30', hatBand: '#2a1c14', mustache: 'handlebar', hair: 'tuft', hairColor: '#17130f', skin: '#efc096' },
  wet: { id: 'fp-driver-wet', body: '#8f2a24', pattern: ['suspenders', 'collar'], accent: '#241a14', mustache: 'handlebar', hair: 'tuft', hairColor: '#17130f', skin: '#efc096' },
  boss: { id: 'fp-boss', body: '#66794a', pattern: ['badge', 'collar', 'buttons', 'belt'], hair: 'bob', hairColor: '#c4c2c6', skin: '#b87a54' },
  fisher: { id: 'fp-fisher', body: '#d8a93c', pattern: ['vest', 'buttons'], hair: 'bald', beard: 'full', glasses: 'round', hairColor: '#f2efe8', skin: '#f2c2a2' },
  hand: { id: 'fp-hand', body: '#4a78b8', pattern: ['apron', 'collar'], accent: '#f2ead2', hat: 'beanie', hatColor: '#ffb02c', hairColor: '#4a2c1a', hair: 'curls', skin: '#8f5a3c' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, REDL = { turn: -0.35, flush: 0.65 }, REDR = { turn: 0.3, flush: 0.65 }, SWL = { turn: -0.3, sweat: 2 }, SWR = { turn: 0.3, sweat: 2 };
/** The moment the pilot on the ground has left the picture on the left: from then on he is in the cockpit, and sits up into view. */
export const BOARD = (() => { for (let T = W(105) - 0.1; T < W(107); T += 0.01) if (camAt(T)[0] > -8.4) return T; return W(106); })();
const GO = 'go', FI2 = MAP.fisher2, S1 = W(94) - 0.03, T8 = BOARD;
const tA = 19.2, tB = 23.6, tC = W(108) - 0.1, tD = EV.sit - 0.15, L = (T) => { const p = leadAt(T); return [p[0], p[2]]; };
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. */
export const ACT = {
  pilotIn: { look: 'pilot', ride: true, hide: [[14, BOARD], [73, LEN - 0.3]], keys: [[0, 'hold', 'happy', TC], [W(4), 'raise', 'laugh', TC], [W(12) - 0.05, 'hold', 'smug', TR], [W(15) - 0.05, 'wave', 'happy', TR], [W(17) + 0.1, 'wave', 'laugh', TC], [W(20), 'hold', 'bliss', TR], [31, 'drive', 'happy', TL], [W(108), 'salute', 'laugh', TR], [W(110), 'drive', 'brave', TL], [W(140), 'drive', 'happy', TR], [W(143) - 0.05, 'wipe', 'surprised', TR], [W(144) + 0.1, 'clutch', 'worried', SWR], [EV.dive - 0.1, 'drive', 'brave', SWL], [EV.under + 0.1, 'drive', 'shout', SWL], [EV.lever - 0.35, 'pushL', 'worried', SWL], [EV.lever - 0.02, 'pushL', 'scream', REDL], [EV.open + 0.05, 'cheer', 'laugh', TC]] },
  pilot: { hide: [[0, 14], [W(55) + 1.5, 23.3], [T8, W(187)]], at: [[0, ...PF], [W(62), ...PL1], [T8, ...HUGP]], keys: [[0, 'pushL', 'bliss', TL], [W(54), 'pushL', 'happy', TL], [W(62), 'thumb', 'happy', TL], [W(86) - 0.1, 'clutch', 'worried', SWL], [W(88) + 0.3, 'stunned', 'worried', TL], [W(94), 'hips', 'neutral', TL], [W(101), 'hips', 'smug', TL], [E(104), 'hips', 'neutral', TL], [T8, 'cheer', 'happy', TL], [W(221) - 0.05, 'hug', 'bliss', { turn: -0.45, legs: 'airDangle' }], [W(226), 'stunned', 'surprised', TR], [W(231), 'clutch', 'worried', TR], [W(233), 'hold', 'happy', TR], [EV.toss - 0.1, 'raise', 'laugh', TR], [EV.toss + 0.2, 'point', 'happy', TR]] },
  driver: {
    hide: [[15.4, tA], [tB, 23.64], [42, W(208)], [EV.splash, LEN + 1]],
    at: [[0, ...D1], [tA, ...L(tA)], [tB, ...L(tB), GO], [23.64, ...DR0], [W(90) + 0.32, ...DR0], [S1, ...DRP, GO], [T8, ...L(tC - 0.2)], [tC, ...L(tC)], [tD, ...L(tD), GO], [W(200), ...KD]],
    keys: [[0, 'hips', 'angry', TL], [W(22), 'clutch', 'shiver', TR], [W(25), 'hips', 'angry', TL], [W(35) - 0.1, 'point', 'shout', REDL], [W(36), 'hips', 'angry', REDL], [W(38), 'raise', 'shout', REDL], [W(41) - 0.03, 'cheer', 'yell', REDL], [W(44), 'raise', 'yell', REDL],
      [tA, 'hips', 'smug', SWL], [W(70), 'hips', 'angry', SWL], [W(74), 'raise', 'smug', SWL], [23.64, 'hips', 'smug', TR], [W(83), 'point', 'laugh', TR], [W(88), 'thumb', 'smug', TR], [W(90), 'raise', 'laugh', TR], [S1, 'point', 'smug', TR], [W(97), 'point', 'laugh', TR], [W(101) - 0.05, 'wave', 'smug', TR], [E(104), 'cheer', 'laugh', TR],
      [T8, 'hips', 'smug', TL], [W(108), 'raise', 'shout', REDL], [W(113), 'raise', 'shout', REDL], [W(119), 'stunned', 'surprised', SWR], [W(122), 'raise', 'scream', SWR], [W(125), 'clutch', 'worried', SWR], [EV.sit - 0.1, 'stunned', 'surprised', TR], [W(133), 'push', 'angry', REDR], [W(134) + 0.3, 'push', 'scream', REDR], [W(135) + 0.15, 'clutch', 'cry', TR],
      [W(200), 'hips', 'angry', TL], [W(224), 'point', 'angry', REDL], [EV.kick, 'flailA', 'scream', TC]],
  },
  wet: { hide: [[0, EV.splash], [LEN - 0.12, LEN + 1]], at: [[0, ...LD]], keys: [[0, 'raise', 'scream', TC], [W(233), 'raise', 'cry', TC], [W(237), 'raise', 'surprised', TC], [EV.land - 0.02, 'stunned', 'stunned', TC], [EV.land + 0.28, 'raise', 'laugh', TC]] },
  boss: { hide: [[0, 23.4], [34.6, W(150)]], at: [[0, ...B], [T8, ...B2], [W(140), ...DOCK], [W(192), ...HUGB]], keys: [[0, 'raise', 'neutral', TL], [W(78) - 0.05, 'raise', 'angry', TL], [W(81) - 0.03, 'hips', 'shout', TC], [W(83), 'hips', 'smug', TC], [W(85) - 0.03, 'thumb', 'shout', TC], [W(87) - 0.02, 'point', 'angry', TR], [W(89) - 0.02, 'pointL', 'angry', TL], [W(91), 'hips', 'smug', TR], [W(97), 'stunned', 'surprised', TR], [T8, 'raise', 'neutral', TC], [W(108) - 0.02, 'pointer', 'shout', REDR], [W(110), 'pointer', 'happy', TR], [W(140), 'hold', 'worried', TL], [W(159), 'stunned', 'surprised', TL], [W(168), 'hold', 'worried', TL], [W(172), 'clutch', 'worried', TL], [W(176), 'stunned', 'surprised', TL], [W(178), 'cheer', 'laugh', TL], [W(182), 'cheer', 'cry', TL], [W(192), 'hips', 'happy', TR], [W(221) - 0.05, 'hug', 'laugh', { turn: 0.45, legs: 'stand' }], [W(226), 'raise', 'surprised', TR], [W(231), 'cheer', 'laugh', TR], [W(236), 'clutch', 'laugh', TR]] },
  fisher: { hide: [[16, W(150)]], at: [[0, ...FI], [W(140), ...DOCKF], [W(192), ...FI2]], keys: [[0, 'hold', 'sleepy', TR], [W(30), 'hold', 'bliss', TC], [EV.plop - 0.02, 'hold', 'stunned', TC], [W(34) + 0.12, 'hold', 'laugh', TC], [W(41), 'hold', 'laugh', TR], [W(140), 'raise', 'worried', TL], [W(160), 'cheer', 'surprised', TL], [W(169), 'clutch', 'worried', TL], [W(176), 'stunned', 'surprised', TL], [W(178) + 0.1, 'cheer', 'laugh', TL], [W(192), 'raise', 'happy', TR], [W(212) + 0.42, 'stunned', 'scream', TR], [W(214) + 0.1, 'hold', 'worried', TR], [W(216), 'hold', 'happy', TR], [W(218), 'cheer', 'laugh', TR]] },
  hand: { hide: [[0, 14], [18, LEN + 1]], at: [[0, 16.9, 17.4]], keys: [[0, 'raise', 'happy', TL], [W(51) - 0.05, 'flailA', 'scream', TL], [W(52) + 0.1, 'flailB', 'scream', TL], [W(53), 'cheer', 'laugh', TL]] },
};
const within = (T, [a, b]) => T >= a && T < b;
/** Ground under a person: the pier, the shore box, or the land. */
export const footY = (x, z) => (Math.abs(x - MAP.dock[0] - 0.35) < 1.3 && z < MAP.dock[1] - 0.1 && z > MAP.dock[2] - 0.2 ? 12 : landY(x, z));
/** { vis, x, y, z, g (the walk), key } of a person at film time T; riders have no place of their own. */
export function personAt(name, T) {
  const a = ACT[name]; let k = a.keys[0]; for (const q of a.keys) if (q[0] <= T) k = q; const vis = !(a.hide || []).some((h) => within(T, h)); if (a.ride) return { vis, key: k };
  let i = 0; while (i + 1 < a.at.length && a.at[i + 1][0] <= T) i++; const p = a.at[i], n = a.at[i + 1]; let x = p[1], z = p[2], g = null; if (n && n[3]) { g = gait(T, p[0], n[0], [p[1], p[2]], [n[1], n[2]]); if (g) { x = g.x; z = g.z; } }
  let y = footY(x, z) + (g ? g.bob : 0), spin = 0;
  if (name === 'driver' && T >= EV.kick) { const u = Math.min(1, (T - EV.kick) / (EV.splash - EV.kick)); x = KD[0] + (LD[0] - KD[0]) * u; z = KD[1] + (LD[1] - KD[1]) * u; y = 12 + (WATER - 1.1 - 12) * u + 9.6 * u * (1 - u); spin = 6.283 * u; }
  if (name === 'wet') { const u = T - EV.splash; y = WATER - 1.62 + 0.92 * sm(0.12, 0.5, u) + 0.05 * Math.sin(T * 4) * sm(0.4, 0.8, u); }
  if (name === 'boss' && T > W(221) && T < W(226)) y += 0; if (name === 'pilot' && T > W(221) - 0.05 && T < W(225) + 0.2) y += 0.2 * sm(W(221) - 0.05, W(221) + 0.18, T) * (1 - sm(W(225) - 0.1, W(225) + 0.2, T));
  return { vis, x, y, z, g, key: k, spin };
}
/** The mule at film time T: { vis, x, y, z, flip, pose or walk (metres walked), sit }. */
export function muleState(T) {
  if (T < 15.4) return { vis: true, x: MAP.mule[0], y: 12, z: MAP.mule[1], flip: false, pose: T < W(35) ? 'bored' : T < W(42) ? 'offended' : 'bored', sit: 0, rattle: T < 8 ? 1 : 0 };
  if (T < tB) { const p = muleAt(Math.max(tA, T)); return { vis: T > tA, x: p[0], y: p[1], z: p[2], flip: false, walk: 1.15 * T, sit: 0, rattle: 0.25 }; }
  if (T < 31.5) return { vis: T > 23.64, x: -15.75, y: 0, z: 20.75, flip: true, pose: T < W(87) ? 'proud' : T < W(91) ? 'offended' : Math.floor(T * 6) % 2 ? 'chewA' : 'chewB', sit: 0, rattle: 0 };
  if (T < 42) { const p = muleAt(T), s = T - EV.sit; if (T < tC) return { vis: true, x: p[0], y: p[1], z: p[2], flip: false, pose: 'proud', sit: 0, rattle: 0 }; if (T < tD) return { vis: true, x: p[0], y: p[1], z: p[2], flip: false, walk: 1.25 * (T - tC), sit: 0, rattle: T > W(117) ? 1 : 0.4 };
    return { vis: true, x: p[0], y: p[1] + 0.1 * sm(-0.1, 0.1, s), z: p[2], flip: false, pose: s < 0.02 ? 'sit0' : T < W(133) - 0.05 ? 'sit' : T < W(135) + 0.1 ? 'yawn' : Math.floor(T * 6) % 2 ? 'flower' : 'flowerB', sit: s < 0.02 ? 0.5 : 1, rattle: 0 }; }
  if (T < W(205)) return { vis: false, x: 0, y: 0, z: 0, pose: 'stand', sit: 0, rattle: 0 };
  return { vis: T < LEN, x: MAP2[0], y: 12, z: MAP2[1], flip: true, pose: T < W(225) - 0.05 ? 'offended' : T < EV.kick - 0.03 ? 'crouch' : T < EV.kick + 0.42 ? 'kick' : 'proud', sit: 0, rattle: 0 };
}
const MAP2 = [8.05, -7.35]; void END;
