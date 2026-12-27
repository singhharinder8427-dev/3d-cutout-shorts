// The five people: looks, and one timeline per person in film time (places, poses, feelings, crouch, and what their free arm reaches for), so nobody can jump at a beat join.
import { clamp01, E, END, LEN, lerp, sm, track, W } from './time.js';
import { SHELL, SHELLT, tipAt } from './draw.js';
import { burglarAt, CAGE, EDGE, EV, FARMER, GIRL, HATCH, HIM, HOOK, landY, TRAP2, TRAP6 } from './map.js';

export const CAST = {
  farmer: { id: 'pg-farmer', body: '#2f7f94', pattern: ['suspenders', 'scarf'], accent: '#b8644a', hair: 'bald', hat: 'cap', hatColor: '#5a6c80', mustache: 'walrus', hairColor: '#c4ccd4', skin: '#f8dccd' },
  trapper: { id: 'pg-trapper', body: '#a9cfe4', pattern: ['buttons', 'collar', 'belt'], hair: 'part', hairColor: '#20232c', hat: 'fedora', hatColor: '#34506e', hatBand: '#dfe9f2', mustache: 'handlebar', skin: '#efdcc4' },
  mayor: { id: 'pg-mayor', body: '#6d4a86', pattern: ['collar', 'buttons', 'medals'], accent: '#e8c45a', hair: 'updo', hairColor: '#dfe4ea', skin: '#fae3da' },
  girl: { id: 'pg-girl', body: '#9fe0cc', pattern: ['buttons', 'collar'], hair: 'curls', hairColor: '#4a3024', skin: '#f3d3bb' },
  burglar: { id: 'pg-burglar', body: '#33435f', pattern: ['stripes'], hair: 'bald', hat: 'beanie', hatColor: '#1f2836', accent: '#1f2836', skin: '#f6e0d2' },
};
export const SIZE = { girl: 0.64, mayor: 0.96 };
const TL = { turn: -0.5 }, TR = { turn: 0.5 }, TC = { turn: 0 }, SW = { turn: 0, sweat: 2 }, GO = 'go', H = LEN + 1, B0 = W(200) - 0.95;
export const RELEASE = W(172) - 0.08, LEASH = [1.45, 0.12];
/** at: [[T, x, z, 'go'?]], keys: [[T, pose, face, marks]], show: [[from, to]], crouch: T -> metres lower, arms: [[side, from, to, T -> [x, y, z]]]. */
export const ACT = {
  farmer: {
    show: [[-1, W(66)], [W(168), E(178) + 0.08], [W(209) - 0.3, W(222) - 0.3], [LEN - 1.6, H]],
    at: [[0, ...FARMER], [W(168), 3.98, -0.28], [W(209) - 0.3, ...LEASH], [LEN - 1.6, ...FARMER], [H, ...FARMER]],
    keys: [[0, 'standNoL', 'shout', TL], [W(6), 'hips', 'smug', TL], [W(35), 'hips', 'neutral', TL], [W(48) - 0.24, 'hipsNoR', 'neutral', TC], [W(48) - 0.02, 'hipsNoR', 'sleepy', TC], [E(48) + 0.34, 'hipsNoR', 'happy', TL], [E(48) + 0.62, 'hips', 'happy', TL], [W(168), 'free', 'happy', TL], [RELEASE + 0.3, 'cheer', 'laugh', TL], [W(209) - 0.3, 'free', 'scream', TL], [W(214), 'free', 'shout', TL], [LEN - 1.6, 'hips', 'happy', TL], [LEN - 0.35, 'standNoL', 'shout', TL]],
    arms: [['R', W(48) - 0.24, E(48) + 0.62, (T) => { const u = sm(W(48) - 0.24, W(48) - 0.02, T) * (1 - sm(E(48) + 0.36, E(48) + 0.6, T)); return [FARMER[0] + lerp(0.2, 0.055, u), landY(...FARMER) + lerp(0.62, 1.145, u), FARMER[1] + lerp(0.12, 0.1, u)]; }], ['L', -1, W(6), (T) => { const u = sm(-0.35, 0.05, T); return [FARMER[0] - 0.62 * u - 0.1, 0.95 + 0.34 * u, FARMER[1] + 0.18]; }], ['L', LEN - 0.35, H, (T) => { const u = sm(-0.35, 0.05, T - LEN); return [FARMER[0] - 0.62 * u - 0.1, 0.95 + 0.34 * u, FARMER[1] + 0.18]; }], ['L', W(168), RELEASE + 0.3, (T, c) => c.collar(2, T)], ['R', W(168), RELEASE + 0.3, (T, c) => c.collar(3, T)], ['L', W(209) - 0.3, W(222), (T) => [LEASH[0] - 0.36 - 0.03 * Math.sin(T * 9), 0.92 + 0.02 * Math.sin(T * 7), LEASH[1] + 0.16]], ['R', W(209) - 0.3, W(222), (T) => [LEASH[0] - 0.20 - 0.03 * Math.sin(T * 9 + 1), 0.80 + 0.02 * Math.sin(T * 7 + 1), LEASH[1] + 0.2]]],
  },
  trapper: {
    show: [[-1, W(12)], [W(20), W(66)], [W(72) - 0.3, W(91)], [W(221), LEN - 0.42]],
    at: [[0, ...TRAP2], [W(72) - 0.3, ...TRAP6], [W(222) - 0.35, 0.35, -2.5], [W(222) - 0.1, 0.35, -2.5], [W(227) + 0.05, 2.36, -2.36, GO], [EV.gate + 0.02, 2.36, -2.36], [W(230) - 0.02, HIM[0], -2.06, GO], [H, HIM[0], -2.06]],
    keys: [[0, 'stand', 'smug', TL], [W(25), 'stand', 'happy', TL], [W(26), 'stand', 'surprised', TL], [EV.drop, 'stunned', 'stunned', TL], [EV.foot, 'stunned', 'puffed', { turn: 0, flush: 0.2 }], [EV.foot + 0.45, 'stunned', 'puffed', { turn: 0, flush: 0.5, sweat: 1 }], [EV.foot + 0.9, 'stunned', 'puffed', { turn: 0, flush: 0.75, sweat: 2 }], [EV.hop, 'cheer', 'scream', { turn: 0, flush: 0.6 }], [W(36) - 0.12, 'hipsNoL', 'angry', { turn: -0.5, flush: 0.25 }], [W(38) - 0.05, 'shrug', 'angry', { turn: 0.5, flush: 0.2 }], [W(40), 'hips', 'angry', { turn: 0.4, flush: 0.15 }], [W(42) - 0.06, 'cheer', 'smug', { turn: 0.1, flush: 0.15 }], [W(45) + 0.2, 'hips', 'smug', TL], [W(52), 'hips', 'stunned', TL],
      [W(72) - 0.3, 'hipsNoL', 'happy', TL], [W(77), 'hipsNoL', 'smug', TL], [W(80) - 0.4, 'hipsNoL', 'happy', TR], [EV.toss - 0.12, 'hipsNoL', 'laugh', TL], [EV.toss + 0.4, 'hips', 'smug', TL], [W(86) - 0.1, 'hipsNoL', 'happy', TL], [E(88), 'hipsNoL', 'laugh', TL],
      [W(221), 'hipsNoR', 'happy', TR], [EV.trip - 0.02, 'hipsNoR', 'surprised', TR], [EV.trip + 0.3, 'hipsNoR', 'worried', SW], [EV.gate + 0.02, 'free', 'scream', TL], [W(230) - 0.02, 'free', 'stunned', TC], [W(231), 'free', 'worried', { turn: -0.3, sweat: 2 }], [EV.rear + 0.35, 'free', 'surprised', { turn: -0.35 }], [EV.plop, 'free', 'blink', TC], [EV.plop + 0.22, 'free', 'stunned', TC], [W(237), 'free', 'sad', { turn: 0 }], [W(238) + 0.05, 'free', 'cry', { turn: 0 }]],
    crouch: (T) => (T > W(221) ? lerp(0.27, 0.262, sm(W(229), W(230), T)) : T > W(75) - 0.2 && T < W(82) ? 0.16 * Math.sin(Math.PI * clamp01((T - (W(80) - 0.72)) / 0.5)) : 0),
    arms: [['L', W(36) - 0.12, W(38) - 0.05, (T) => { const u = sm(W(36) - 0.12, W(37), T); return [TRAP2[0] - 0.2 - 0.42 * u, 0.75 + 0.18 * u + 0.02 * Math.sin(T * 14), TRAP2[1] + 0.22]; }],
      ['L', W(72) - 0.3, EV.toss + 0.4, (T) => handAt(T)], ['L', W(86) - 0.1, W(92), (T) => { const u = sm(W(86) - 0.1, W(87), T); return [TRAP6[0] - 0.3 - 0.12 * u, 0.86 + 0.24 * u, TRAP6[1] + 0.3]; }],
      ['R', W(221), EV.gate + 0.02, (T, c) => { const r = sm(W(226), W(227), T); return [c.x + lerp(0.36, 0.50, r), lerp(0.98, HOOK[1] + 0.06, r), c.z + lerp(0.1, 0.2, r)]; }],
      ['L', EV.gate + 0.02, H, (T, c) => { const u = sm(EV.gate + 0.02, W(230), T); return [lerp(c.x - 0.3, HIM[0] - 0.29, u), lerp(1.2, HATCH.y0 + 0.055, u), lerp(c.z + 0.1, CAGE.z + CAGE.d / 2 + 0.035, u)]; }], ['R', EV.gate + 0.02, H, (T, c) => { const u = sm(EV.gate + 0.02, W(230), T); return [lerp(c.x + 0.3, HIM[0] + 0.29, u), lerp(1.2, HATCH.y0 + 0.055, u), lerp(c.z + 0.1, CAGE.z + CAGE.d / 2 + 0.035, u)]; }]],
  },
  mayor: {
    show: [[W(168), E(178) + 0.08], [W(209) - 0.3, W(222) - 0.3]],
    at: [[0, 1.78, -0.62], [W(209) - 0.3, 2.3, -0.42], [H, 2.3, -0.42]],
    keys: [[0, 'wave', 'happy', TL], [W(172), 'wave', 'shout', TL], [W(174), 'wave', 'laugh', TL], [W(209) - 0.3, 'balance', 'scream', TL], [W(213), 'balance', 'worried', TL], [W(216), 'balance', 'shout', TL]], arms: [],
  },
  girl: {
    show: [[W(168), W(176)], [W(178), W(196) + 0.3]],
    at: [[0, 1.12, -0.88], [W(178), ...GIRL], [H, ...GIRL]],
    keys: [[0, 'cheer', 'laugh', TR], [W(178), 'free', 'neutral', { turn: -0.5 }], [E(183) - 0.1, 'free', 'happy', { turn: -0.5 }], [W(186) - 0.05, 'free', 'neutral', { turn: -0.35 }], [E(187) - 0.42, 'free', 'happy', TC], [EV.wave - 0.05, 'cheer', 'surprised', TL], [EV.wave + 0.34, 'cheer', 'laugh', TL], [W(191), 'cheer', 'laugh', { turn: 0.2 }]],
    crouch: (T) => (T > W(178) ? 0.27 * (1 - sm(EV.wave - 0.15, EV.wave + 0.08, T)) : 0),
    arms: [['L', W(178), EV.wave - 0.05, (T) => girlHand(T)], ['R', W(178), EV.wave - 0.05, (T) => { const u = side(T), p = stickB(1), q = [GIRL[0] + 0.2, landY(...GIRL) + 0.3, GIRL[1] + 0.12]; return q.map((v, i) => lerp(v, p[i], u)); }]],
  },
  burglar: {
    show: [[W(196) + 0.2, W(213)]],
    at: [[0, burglarAt(0)[0], -2.1], [B0, burglarAt(B0)[0], -2.1], [EV.lamp + 0.1, burglarAt(EV.lamp + 0.1)[0], -2.1, GO], [W(208) - 0.12, burglarAt(W(208) - 0.12)[0], -2.1], [E(209) + 1.1, burglarAt(H)[0], -2.1, GO], [H, burglarAt(H)[0], -2.1]],
    keys: [[0, 'hold', 'smug', TR], [EV.lamp + 0.05, 'hold', 'stunned', TC], [W(203), 'hold', 'stunned', { turn: 0, sweat: 1 }], [W(206) - 0.1, 'hold', 'scream', { turn: 0, sweat: 2 }], [W(207) - 0.05, 'hold', 'worried', { turn: -0.35, sweat: 2 }], [W(208) - 0.14, 'hold', 'surprised', { turn: 0.5, sweat: 2 }]], arms: [],
  },
};
// ---------------------------------------------------------------- where the trapper's left hand is in beat 6: hook, a pat on the steel, the bucket, the throw
export const BUCKET6 = [3.92, -1.72], S6 = [TRAP6[0] - 0.13, 0.86, TRAP6[1] + 0.05];
export const handAt = (T) => { const K = [[W(72) - 0.3, 3.18, 0.92, -1.82], [EV.bait - 0.12, 3.12, 0.80, -2.02], [EV.bait, HOOK[0] + 0.08, HOOK[1] + 0.05, HOOK[2] + 0.02], [EV.bait + 0.2, HOOK[0] + 0.1, HOOK[1] + 0.08, HOOK[2] + 0.02], [W(77) + 0.1, 3.08, 1.1, -1.92], [W(78) - 0.08, 3.07, 1.64, -2.0], [W(78) + 0.02, 3.08, 1.76, -1.98], [W(78) + 0.1, 3.07, 1.64, -2.0], [W(80) - 0.56, 3.35, 1.1, -1.72], [W(80) - 0.44, BUCKET6[0] - 0.1, 0.42, BUCKET6[1] + 0.06], [W(80) - 0.3, BUCKET6[0] - 0.1, 0.42, BUCKET6[1] + 0.06], [W(80) - 0.05, 3.72, 1.42, -1.62], [EV.toss - 0.06, 3.70, 1.55, -1.66], [EV.toss + 0.06, 2.98, 1.42, -1.6], [EV.toss + 0.4, 3.14, 0.9, -1.7]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= T) i++; const u = sm(K[i][0], K[i + 1][0], T); return [1, 2, 3].map((j) => lerp(K[i][j], K[i + 1][j], u)); };
// ---------------------------------------------------------------- the girl: the stick's tip is on the line she draws; between outline and number the same hand sets down the shell
export const STICK = 0.42;
/** While the shell is set down the stick stands on her other side, in her other hand. side: 0 = writing, 1 = there. stickB(u): a point on it, u = 0 tip .. 1 top. */
export const side = (T) => sm(SHELLT[0] - 0.42, SHELLT[0] - 0.2, T) * (1 - sm(SHELLT[1] + 0.06, SHELLT[1] + 0.26, T)), stickB = (u) => { const y = landY(...GIRL); return [GIRL[0] + 0.30 - 0.05 * u, y + 0.01 + 0.5 * u, GIRL[1] + 0.22 - 0.06 * u]; };
export const stickOn = (T) => T > W(178) && !(T > SHELLT[0] - 0.22 && T < SHELLT[1] + 0.12) && T < EV.wave - 0.02;
export function girlHand(T) { const [tx, tz] = tipAt(T), s = [GIRL[0] - 0.12, 0.52, GIRL[1] + 0.1], tip = [tx, landY(tx, tz) + 0.01, tz], d = [s[0] - tip[0], s[1] - tip[1] + 0.12, s[2] - tip[2]], l = Math.hypot(...d), a = tip.map((v, i) => v + (d[i] / l) * STICK), k = sm(SHELLT[0] - 0.22, SHELLT[0], T) * (1 - sm(SHELLT[1], SHELLT[1] + 0.14, T)), q = [SHELL[0] + 0.03, landY(...SHELL) + 0.045 + 0.12 * (1 - k), SHELL[1]]; return a.map((v, i) => lerp(v, q[i], k)); }
export const TRAPX = track([[0, 0], [1, 0]]); void END; void EDGE; void S6;
