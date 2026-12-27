// Who is in the film: looks, and one timeline per person in film time (places, poses, feelings), so nobody can jump at a beat join.
import { EXTRA, GEO } from 'cutout';
import { E, END, LEN, TAU, W } from './base.js';
import { ART0, ART1, ART7, ARTP, BAND, BOOTH, CHAIR, CHAIR2, EV, FRONT, GRAN, HELP, KID, LINE, ROOF } from './map.js';

// ---------------------------------------------------------------- drawn extras: dark glasses, sunscreen on the nose, a big nose, a pink nose, a cord-pulling arm. marks.hair carries the tag.
const { R, CX, CY, BODY_TOP, mirror, stroke } = GEO, INK = '#1a1a1f';
EXTRA.arms.pullL = { L: EXTRA.arms.pull.R.map(mirror), R: [[CX + 74, BODY_TOP + 80], [CX + 184, BODY_TOP + 146], [CX + 214, BODY_TOP + 56]] };
EXTRA.arms.grab = { L: EXTRA.arms.hips.L, R: [[CX + 70, BODY_TOP + 64], [CX + 232, CY - 60], [CX + 120, CY - R - 104]] };
EXTRA.arms.chest = { L: EXTRA.arms.hips.L, R: [[CX + 74, BODY_TOP + 80], [CX + 180, BODY_TOP + 160], [CX + 22, BODY_TOP + 96]] };
EXTRA.arms.wipeUp = { L: EXTRA.arms.stand.L, R: [[CX + 70, BODY_TOP + 66], [CX + 190, BODY_TOP - 40], [CX + 224, CY - 60]] };
EXTRA.arms.lap = { L: [[CX - 74, BODY_TOP + 78], [CX - 150, BODY_TOP + 150], [CX - 40, BODY_TOP + 196]], R: [[CX + 74, BODY_TOP + 80], [CX + 150, BODY_TOP + 150], [CX + 40, BODY_TOP + 196]] };
EXTRA.arms.ask = { L: [[CX - 74, BODY_TOP + 78], [CX - 170, BODY_TOP + 120], [CX - 222, BODY_TOP + 84]], R: EXTRA.arms.lap.R };      // an open hand held out to the side
const rt = (p) => EXTRA.arms[p].R || EXTRA.arms[p].L.map(mirror);          // his spoon is in the hand next to the counter
EXTRA.arms.pointerL = { L: rt('pointer').map(mirror), R: rt('stand') };
EXTRA.arms.raiseL = { L: rt('raise').map(mirror), R: rt('hips') };
EXTRA.arms.dipL = { L: [[CX - 72, BODY_TOP + 72], [CX - 196, BODY_TOP + 74], [CX - 298, BODY_TOP - 36]], R: rt('stand') };
EXTRA.arms.squeeze = { L: EXTRA.arms.stand.L, R: [[CX + 72, BODY_TOP + 70], [CX + 176, BODY_TOP + 60], [CX + 236, BODY_TOP - 30]] };
EXTRA.over.push((c, cfg, marks) => {
  const tag = marks.hair || '', turn = marks.turn ?? cfg.turn ?? 0.4, fx = CX + turn * R * 0.12, ey = CY - R * 0.02, nx = fx + turn * R * 0.08, ny = CY + R * 0.19;
  if (cfg.bigNose) { const g = c.createRadialGradient(nx - 12, ny - 14, 4, nx, ny, 46); const pk = tag.includes('pink'); g.addColorStop(0, pk ? '#ffd9d9' : '#fff1e8'); g.addColorStop(1, pk ? '#f48f9c' : '#eec3b4'); c.beginPath(); c.ellipse(nx + turn * 8, ny - 2, 41, 35, 0, 0, TAU); c.fillStyle = g; c.fill(); stroke(c, 7); }
  if (tag.includes('shades')) { const s1 = R * 0.3; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(fx + s * s1 - 50, ey - 36, 100, 68, [16, 16, 34, 34]); c.fillStyle = '#14203c'; c.fill(); stroke(c, 7); c.beginPath(); c.moveTo(fx + s * s1 - 30, ey - 22); c.lineTo(fx + s * s1 - 8, ey - 22); stroke(c, 9, '#9fc4f4'); } c.beginPath(); c.moveTo(fx - s1 + 48, ey - 22); c.lineTo(fx + s1 - 48, ey - 22); stroke(c, 11); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(fx + s * (s1 + 48), ey - 22); c.lineTo(CX + s * R * 0.97, ey - 12); stroke(c, 8); } }
  if (tag.includes('blob')) { c.beginPath(); c.moveTo(nx - 42, ny + 14); c.bezierCurveTo(nx - 60, ny - 22, nx - 26, ny - 46, nx - 4, ny - 40); c.bezierCurveTo(nx + 2, ny - 66, nx + 24, ny - 58, nx + 18, ny - 38); c.bezierCurveTo(nx + 52, ny - 36, nx + 58, ny + 4, nx + 40, ny + 18); c.bezierCurveTo(nx + 30, ny + 36, nx - 26, ny + 38, nx - 42, ny + 14); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); stroke(c, 6, '#8fa6c8'); c.beginPath(); c.arc(nx - 12, ny - 14, 9, 0, TAU); c.fillStyle = '#e4eefb'; c.fill(); }
});

export const CAST = {
  art: { id: 'ss-art', body: '#3f9aa2', pattern: ['scarf', 'buttons'], accent: '#dfe8f4', hair: 'curls', hairColor: '#f0e6c8', hat: 'beret', hatColor: '#8a97ab', glasses: 'round', skin: '#fbe6da' },
  man: { id: 'ss-man', body: '#6a56b4', pattern: ['collar', 'buttons'], hair: 'part', hairColor: '#c3cbd8', hat: 'captain', hatColor: '#24386c', mustache: 'walrus', skin: '#fbdccf', bigNose: true },
  h1: { id: 'ss-h1', body: '#b9c6d8', pattern: ['scarf'], accent: '#5f86c4', hair: 'bob', hairColor: '#7d6a5c', hat: 'beanie', hatColor: '#eef5ff', hatBand: '#4d6fb8', accentHat: '#fff', skin: '#fce8dc' },
  h2: { id: 'ss-h2', body: '#2c4a8c', pattern: ['scarf', 'buttons'], accent: '#9fdcc8', hair: 'tuft', hairColor: '#5a4a40', hat: 'beanie', hatColor: '#7fb8ae', hatBand: '#4d6fb8', skin: '#f3d8c4' },
  roof: { id: 'ss-roof', body: '#b7a3dc', pattern: ['scarf', 'collar'], accent: '#e9effa', hair: 'updo', hairColor: '#cfd4de', skin: '#fdf0ea' },
  nb: { id: 'ss-nb', body: '#8fd3c0', pattern: ['scarf'], accent: '#4d6fb8', hair: 'waves', hairColor: '#8a6a58', hat: 'beanie', hatColor: '#5a78c0', hatBand: '#4d6fb8', skin: '#fdeee6' },
  pA: { id: 'ss-pA', body: '#50688c', pattern: ['tie', 'collar'], tie: '#a9c6e8', hair: 'part', hairColor: '#4a4a56', hat: 'bowler', hatColor: '#36425c', mustache: 'pencil', skin: '#f6dccb' },
  pB: { id: 'ss-pB', body: '#7a8fd0', pattern: ['scarf', 'buttons'], accent: '#f0f5ff', hair: 'curls', hairColor: '#e2e7ef', hat: 'ushanka', hatColor: '#3c5ca4', glasses: 'round', skin: '#fce6dc' },
  pC: { id: 'ss-pC', body: '#56b0c8', pattern: ['stripes'], hair: 'tuft', hairColor: '#b89468', hat: 'beanie', hatColor: '#f2f7ff', hatBand: '#4d6fb8', skin: '#fde6d8' },
  s1: { id: 'ss-s1', body: '#3e5a9e', pattern: ['collar', 'badge'], accent: '#d6e2f4', hair: 'updo', hairColor: '#ccd3df', hat: 'pillbox', hatColor: '#24386c', skin: '#fbe2d6' },
  s2: { id: 'ss-s2', body: '#e8eff9', pattern: ['apron', 'buttons'], hair: 'tuft', hairColor: '#6a5648', hat: 'chef', skin: '#f8dccc' },
  s3: { id: 'ss-s3', body: '#7cc0b4', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#4c3e3c', glasses: 'square', skin: '#f2d3be' },
  s4: { id: 'ss-s4', body: '#66748c', pattern: ['scarf'], accent: '#c9b6ea', hair: 'bald', beard: 'full', hairColor: '#8d97a8', hat: 'fedora', hatColor: '#4c5a74', skin: '#fae0d2' },
  s5: { id: 'ss-s5', body: '#9c8cd4', pattern: ['stripes', 'collar'], hair: 'tuft', hairColor: '#c9b07a', skin: '#fde8da' },
  tr: { id: 'ss-tr', body: '#2f4fa0', pattern: ['epaulettes', 'buttons'], accent: '#dfe9f8', hair: 'part', hairColor: '#6a5a50', hat: 'police', hatColor: '#2f4fa0', skin: '#f9dccb' },
  dr: { id: 'ss-dr', body: '#2f4fa0', pattern: ['epaulettes', 'buttons'], accent: '#dfe9f8', hair: 'bob', hairColor: '#c9a878', hat: 'police', hatColor: '#2f4fa0', skin: '#fdeade' },
  f1: { id: 'ss-f1', body: '#5aa7c4', pattern: ['scarf', 'buttons'], accent: '#f2f7ff', hair: 'waves', hairColor: '#a5785a', hat: 'beret', hatColor: '#dce8f8', skin: '#fbe3d5' },
  f2: { id: 'ss-f2', body: '#8a93b6', pattern: ['collar', 'buttons'], hair: 'bald', mustache: 'handlebar', hairColor: '#7a7f8c', hat: 'fedora', hatColor: '#5b6788', skin: '#f3d2be' },
  f3: { id: 'ss-f3', body: '#a88fd8', pattern: ['stripes', 'scarf'], accent: '#7fc4c0', hair: 'bob', hairColor: '#3c3440', skin: '#fdebe0' },
  f4: { id: 'ss-f4', body: '#3f7f8c', pattern: ['buttons', 'collar'], hair: 'part', hairColor: '#d8c08a', skin: '#fbe0d0' },
  r1: { id: 'ss-r1', body: '#4b73c4', pattern: ['stripes'], hair: 'curls', hairColor: '#8a6448', skin: '#f7dac8' },
  r2: { id: 'ss-r2', body: '#c2d6ee', pattern: ['buttons', 'scarf'], accent: '#6a5ab4', hair: 'updo', hairColor: '#caa06c', skin: '#fde9dd' },
  wt: { id: 'ss-wt', body: '#f4f8ff', pattern: ['collar', 'tie', 'buttons'], tie: '#24386c', hair: 'part', hairColor: '#2e3240', mustache: 'pencil', skin: '#f6d8c6' },
  f5: { id: 'ss-f5', body: '#7fb0de', pattern: ['scarf'], accent: '#ffffff', hair: 'waves', hairColor: '#d8c08a', skin: '#fdeadf' },
  kid: { id: 'ss-kid', body: '#7d9cf0', pattern: ['buttons', 'scarf'], accent: '#ffffff', hair: 'bob', hairColor: '#b98a5c', hat: 'beanie', hatColor: '#ffffff', hatBand: '#4d6fb8', skin: '#fde7da' },
  gr: { id: 'ss-gr', body: '#6b7fa0', pattern: ['collar', 'suspenders'], accent: '#dbe6f5', hair: 'bald', beard: 'full', hairColor: '#eef2f8', hat: 'fedora', hatColor: '#8796b4', skin: '#fbdfd2' },
};
export const SIZE = { pC: 0.74, kid: 0.72 };
export const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, B = { turn: 0.3, hair: 'blob' }, BC = { turn: 0, hair: 'blob' }, BS = { turn: 0.3, hair: 'blob shades' }, SR = { turn: 0.35, sweat: 2 }, SL = { turn: -0.35, sweat: 2 };
const GO = 'go', H = LEN + 1, sh = (t) => ({ turn: t, hair: 'shades' });
const steps = (list) => list;
/** Places in the cabin: metres from its middle, east and south. */
export const SLOT = { man: [0.74, 0.5], side: [0.74, -0.62], mid: [0.1, -0.08], south: [0.28, 1.1] };
const LAND = W(178) - 0.1, ch = (d) => LAND + d;
/** at: [[T, x, z, 'go'?]] ('go' = walks there from the mark before). keys: [[T, pose, face, marks]]. hide: [[from, to]]. ride: [[from, to, slot]]. sit: [[from, to]]. y: fixed height. */
export const ACT = {
  art: {
    hide: [[5.95, W(46) + 0.2], [W(56), W(76)], [W(103), W(119)], [W(166), W(205) - 0.4], [W(215), W(226)]],
    at: [[0, ...ARTP], [2.0, ...ARTP], [2.78, ...ART0, GO], [W(40), ...ART1], [W(70), ...ART7], [W(119), 8.95, -36.1], [W(203), 5.0, -36.8], [W(215), ...CHAIR2], [LEN - 0.75, ...ARTP], [H, ...ARTP]],
    sit: [[W(215), END + 0.9]],
    keys: [[0, 'heave', 'back', TC], [1.72, 'cheer', 'back', TC], [2.0, 'stand', 'back', TC], [2.82, 'salute', 'back', TC], [3.25, 'hips', 'back', TC], [W(13), 'stand', 'surprised', TR], [W(14) + 0.02, 'wipeUp', 'smug', TC], [EV.grab, 'grab', 'shout', TC], [EV.grab + 0.27, 'chest', 'laugh', TC], [W(17) + 0.05, 'chest', 'happy', TL],
      [W(40), 'wipeUp', 'neutral', TR], [W(52), 'wipeUp', 'happy', TR], [W(53) + 0.05, 'wipeUp', 'neutral', TL], [W(70), 'stand', 'neutral', { turn: -0.3 }], [W(89), 'stand', 'surprised', { turn: -0.4 }], [EV.blob, 'stand', 'stunned', BC], [W(95) - 0.1, 'stand', 'neutral', BC], [W(97), 'stand', 'blink', BC], [W(97) + 0.16, 'stand', 'neutral', { turn: -0.3, hair: 'blob' }], [EV.give + 0.02, 'hold', 'surprised', { turn: -0.3, hair: 'blob' }], [EV.give + 0.3, 'hold', 'neutral', BC], [E(98) + 0.1, 'hold', 'blink', BC], [E(98) + 0.26, 'hold', 'neutral', BC],
      [W(119), 'flailA', 'scream', B], [W(154), 'cheer', 'surprised', B], [EV.turn0, 'cheer', 'laugh', B], [W(203), 'hips', 'happy', { turn: -0.4, hair: 'blob' }], [EV.balls, 'thumb', 'surprised', { turn: -0.4, hair: 'blob' }], [W(212), 'shrug', 'smug', { turn: -0.2, hair: 'blob' }], [W(215), 'lap', 'bliss', BS], [W(243), 'lap', 'smug', { turn: 0.35, hair: 'blob shades' }], [W(249), 'lap', 'smug', { turn: 0, hair: 'blob shades' }], [W(250) - 0.02, 'squeeze', 'smug', { turn: 0.4, hair: 'blob shades' }], [EV.blob2 + 0.28, 'squeeze', 'laugh', { turn: 0.1, hair: 'blob shades' }], [LEN - 0.75, 'heave', 'back', TC]],
  },
  h1: { hide: [[5.95, W(119)], [W(166), W(194)], [W(200), LEN - 0.75]], at: [[0, ...HELP[0]], [1.95, ...HELP[0]], [2.25, HELP[0][0] - 1.0, HELP[0][1] - 0.1], [W(110), 6.2, -36.0], [LEN - 0.75, ...HELP[0]], [H, ...HELP[0]]], sit: [[2.02, 5.9, 0.09]], keys: [[0, 'pushL', 'ouch', { turn: 0.3, flush: 0.3 }], [1.72, 'heave', 'surprised', TC], [2.05, 'lap', 'laugh', TR], [W(119), 'clutch', 'scream', TC], [W(154), 'cheer', 'surprised', TC], [EV.turn0, 'cheer', 'laugh', TC], [LEN - 0.75, 'pushL', 'ouch', { turn: 0.3, flush: 0.3 }]] },
  h2: { hide: [[5.95, W(119)], [W(166), W(194)], [W(200), LEN - 0.75]], at: [[0, ...HELP[1]], [1.95, ...HELP[1]], [2.25, HELP[1][0] + 0.85, HELP[1][1] + 0.05], [W(110), 11.2, -36.1], [LEN - 0.75, ...HELP[1]], [H, ...HELP[1]]], sit: [[2.06, 5.9, 0.09]], keys: [[0, 'push', 'ouch', { turn: -0.3, flush: 0.35 }], [1.72, 'heave', 'stunned', TC], [2.09, 'lap', 'laugh', TL], [W(119), 'headhold', 'cry', TC], [W(154), 'cheer', 'surprised', TC], [EV.turn0, 'cheer', 'laugh', TC], [LEN - 0.75, 'push', 'ouch', { turn: -0.3, flush: 0.35 }]] },
  man: {
    hide: [[0, 5.4], [W(56), W(72)], [E(108), W(122)], [W(156), W(225)], [LEN - 0.55, H + 1]],
    ride: [[W(72), E(108), 'man'], [W(140) - 0.02, W(225), 'man']],
    at: [[0, ...BOOTH], [W(137) + 0.1, ...BOOTH], [W(140) - 0.32, -10.55, -9.55, GO], [W(140) - 0.02, -11.86, -10.1], [W(225), -7.2, -20.0], [W(233) - 0.05, -7.2, -20.0], [W(236) - 0.14, -5.4, -14.6, GO], [W(239) - 0.02, -6.6, -11.9, GO], [EV.drop - 0.38, CHAIR[0], CHAIR[1] - 0.55, GO], [H, CHAIR[0], CHAIR[1] - 0.55]],
    sit: [[EV.drop, END + 1.2]],
    keys: [[0, 'pointerL', 'laugh', TR], [W(33), 'pointerL', 'smug', TC], [W(35), 'dipL', 'smug', TL], [W(37) - 0.12, 'dipL', 'surprised', TL], [W(37) + 0.12, 'raiseL', 'stunned', TL], [W(37) + 0.45, 'raiseL', 'worried', TL], [W(38) - 0.12, 'raiseL', 'smug', TC], [W(45) - 0.32, 'pullL', 'smug', TC], [E(46) + 0.05, 'pullL', 'happy', TC],
      [W(72), 'hold', 'smug', TR], [W(81), 'hold', 'happy', TL], [W(86), 'hold', 'laugh', TR], [W(88) - 0.3, 'point', 'smug', TR], [W(94) + 0.2, 'point', 'laugh', TR], [W(95) - 0.06, 'pointer', 'smug', TR], [EV.give - 0.12, 'point', 'smug', TR], [EV.give + 0.26, 'stand', 'laugh', TR], [E(98) - 0.06, 'raise', 'smug', TR], [EV.throwIt + 0.03, 'point', 'shout', TR],
      [W(122), 'raise', 'smug', TC], [W(131), 'raise', 'laugh', TC], [W(137) - 0.1, 'pointer', 'happy', TR], [W(137) + 0.1, 'run', 'laugh', TR], [W(140) - 0.02, 'cheer', 'laugh', TC], [W(143), 'raise', 'laugh', TC], [EV.jerk + 0.02, 'flailA', 'scream', SR], [EV.stop, 'headhold', 'howl', SL], [EV.dang + 0.15, 'clutch', 'worried', SR], [W(150), 'clutch', 'scream', SL], [W(231), 'run', 'happy', TR], [EV.drop - 0.36, 'cheer', 'happy', TC], [EV.drop + 0.1, 'lap', 'bliss', TC], [W(243) - 0.12, 'lap', 'surprised', { turn: 0, hair: 'pink' }], [W(247) - 0.05, 'ask', 'smug', { turn: 0.35, hair: 'pink' }], [EV.blob2 + 0.12, 'ask', 'stunned', { turn: 0, hair: 'pinkblob' }], [EV.blob2 + 0.34, 'ask', 'bliss', { turn: 0, hair: 'pinkblob' }]],
  },
  roof: { hide: [[W(9), W(54)], [W(75), W(236)]], y: ROOF[1], at: [[0, ROOF[0], ROOF[2]], [H, ROOF[0], ROOF[2]]], keys: [[0, 'grab', 'worried', TR], [W(65) - 0.1, 'grab', 'shout', TC], [W(66), 'grab', 'ouch', TC], [W(68), 'grab', 'sad', TC], [W(69) + 0.1, 'stand', 'cry', TL]] },
  nb: { hide: [[W(12), W(54)], [W(82), H + 1]], y: 0.75, at: [[0, -1.15, -12.4], [H, -1.15, -12.4]], keys: [[0, 'hold', 'shiver', TR], [W(71), 'hold', 'bliss', TR], [W(73), 'hold', 'shiver', TL]] },
  pA: { hide: [[0, W(72)], [W(103), W(122)], [W(156), W(223)], [LEN - 0.5, H + 1]], ride: [[W(72), W(104), 'side'], [W(139) + 0.1, W(223), 'mid']], at: [[0, -5.2, -4.4], [W(133), -5.2, -4.4], [W(139) - 0.2, -10.6, -9.5, GO], [W(139) + 0.1, -12.5, -10.68], [H, -12.5, -10.68]], climb: [[W(223), LEN, 0.80]], keys: [[W(72), 'stand', 'shiver', TR], [W(86) - 0.02, 'stand', 'surprised', TR], [W(86) + 0.22, 'cheer', 'bliss', TR], [W(98), 'stand', 'laugh', TR], [W(122), 'run', 'shout', TL], [W(139) + 0.1, 'cheer', 'happy', TR], [EV.jerk + 0.04, 'headhold', 'scream', TC], [W(150), 'clutch', 'howl', TC], [W(223), 'handles', 'back', TC]] },
  pB: { hide: [[0, W(72)], [W(103), W(122)], [W(156), W(223)], [LEN - 0.5, H + 1]], ride: [[W(72), W(104), 'mid'], [W(138) + 0.12, W(223), 'side']], at: [[0, -6.2, -3.6], [W(133), -6.2, -3.6], [W(138) - 0.18, -10.5, -9.6, GO], [W(138) + 0.12, -11.86, -11.22], [H, -11.86, -11.22]], climb: [[W(223), LEN, 0.20]], keys: [[W(72), 'hold', 'shiver', TL], [W(86) + 0.02, 'hold', 'surprised', TL], [W(86) + 0.3, 'cheer', 'bliss', TC], [W(98), 'stand', 'laugh', TR], [W(122), 'run', 'angry', TL], [W(138) + 0.12, 'cheer', 'laugh', TC], [EV.jerk + 0.06, 'cheer', 'scream', TC], [EV.stop + 0.1, 'clutch', 'howl', TR], [W(223), 'handles', 'back', TC]] },
  pC: { hide: [[0, W(72)], [W(103), W(122)], [W(156), W(223)], [LEN - 0.5, H + 1]], ride: [[W(72), W(104), 'south'], [W(137) + 0.3, W(223), 'south']], at: [[0, -7.0, -4.8], [W(132), -7.0, -4.8], [W(137), -10.4, -9.4, GO], [W(137) + 0.3, -12.3, -9.5], [H, -12.3, -9.5]], climb: [[W(223), LEN, 0.5]], keys: [[W(72), 'stand', 'shiver', TR], [W(86) + 0.08, 'cheer', 'laugh', TR], [W(98), 'cheer', 'laugh', TR], [W(122), 'run', 'laugh', TL], [W(137) + 0.3, 'cheer', 'happy', TC], [EV.jerk + 0.02, 'cheer', 'scream', TC], [EV.stop + 0.3, 'cheer', 'laugh', TC], [W(223), 'handles', 'laugh', TR]] },
  s1: { hide: [[0, W(75)], [W(78) + 0.2, W(101)], [W(112), H + 1]], at: [[0, -9.7, -8.3], [W(101), 10.75, -7.75], [H, 10.75, -7.75]], keys: [[0, 'cheer', 'shout', TL], [W(101), 'wipe', 'angry', { turn: 0.2, flush: 0.25 }], [W(105), 'wipe', 'smug', TR]] },
  s2: { hide: [[0, W(75)], [W(78) + 0.2, W(101)], [W(112), H + 1]], at: [[0, -8.8, -7.6], [W(101), 9.75, -7.7], [H, 9.75, -7.7]], keys: [[0, 'clutch', 'cry', TL], [W(101), 'wipe', 'ouch', TC], [W(105), 'wipe', 'angry', { turn: 0.3, flush: 0.3 }]] },
  s3: { hide: [[0, W(101)], [W(112), H + 1]], at: [[0, 8.7, -7.75], [H, 8.7, -7.75]], keys: [[0, 'wipe', 'angry', { turn: -0.3, flush: 0.2 }], [W(104), 'raise', 'yell', { turn: 0.2, flush: 0.35 }], [W(106), 'wipe', 'angry', TR]] },
  s4: { hide: [[0, W(101)], [W(112), H + 1]], at: [[0, 7.5, -7.7], [H, 7.5, -7.7]], keys: [[0, 'wipe', 'smug', TR], [W(106), 'wipe', 'angry', { turn: 0, flush: 0.2 }], [W(108), 'point', 'shout', TR]] },
  s5: { hide: [[0, W(101)], [W(112), H + 1]], at: [[0, 6.45, -7.75], [H, 6.45, -7.75]], keys: [[0, 'wipe', 'neutral', TR], [W(107), 'wipe', 'smug', TC]] },
  tr: { hide: [[0, W(100)], [W(156), H + 1]], at: [[0, ...BAND[0]], [H, ...BAND[0]]], keys: [[0, 'sip', 'happy', TR], [W(117) - 0.05, 'sip', 'surprised', TC], [W(117) + 0.18, 'pointer', 'stunned', TC], [W(122), 'pointer', 'sad', TC]] },
  dr: { hide: [[0, W(100)], [W(156), H + 1]], at: [[0, ...BAND[1]], [H, ...BAND[1]]], keys: [[0, 'hold', 'laugh', TL], [W(117), 'hold', 'surprised', TC], [W(117) + 0.22, 'stunned', 'stunned', TC], [W(122), 'hold', 'sad', TC]] },
  f1: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, -1.8, FRONT], [H, -1.8, FRONT]], keys: [[0, 'clutch', 'worried', TC], [W(172), 'stunned', 'surprised', TC], [ch(0), 'cheer', 'surprised', TC], [ch(0.3), 'cheer', 'laugh', TC], [W(179), 'pointer', 'bliss', TR], [W(180) + 0.02, 'salute', 'happy', TC], [W(180) + 0.2, 'hips', 'smug', sh(0)], [W(205), 'cheer', 'laugh', sh(0.3)]] },
  f2: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, -0.95, FRONT - 0.05], [H, -0.95, FRONT - 0.05]], keys: [[0, 'hips', 'sad', TC], [W(173), 'stunned', 'stunned', TC], [ch(0.05), 'cheer', 'stunned', TC], [ch(0.35), 'cheer', 'cry', TC], [W(179), 'pointer', 'happy', TC], [W(180) + 0.16, 'salute', 'happy', TC], [W(180) + 0.34, 'hips', 'smug', sh(-0.2)], [W(205), 'hips', 'laugh', sh(0.2)]] },
  f3: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, -0.05, FRONT], [H, -0.05, FRONT]], keys: [[0, 'stand', 'worried', TC], [W(172), 'point', 'surprised', TR], [ch(0.08), 'cheer', 'surprised', TC], [ch(0.4), 'cheer', 'laugh', TL], [W(179), 'pointer', 'bliss', TL], [W(181) + 0.02, 'salute', 'happy', TC], [W(181) + 0.2, 'hips', 'smug', sh(0.3)], [W(205), 'cheer', 'happy', sh(-0.2)]] },
  f4: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, 0.95, FRONT - 0.05], [H, 0.95, FRONT - 0.05]], keys: [[0, 'headhold', 'sad', TC], [W(173), 'stunned', 'surprised', TC], [ch(0.12), 'cheer', 'stunned', TC], [ch(0.42), 'cheer', 'laugh', TC], [W(179), 'pointer', 'happy', TL], [W(181) + 0.14, 'salute', 'happy', TC], [W(181) + 0.32, 'cheer', 'laugh', sh(0)], [W(205), 'hips', 'laugh', sh(-0.3)]] },
  r1: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, 1.4, -5.6], [W(181), 1.4, -5.6], [W(182) + 0.05, 2.15, -7.55, GO], [W(208), -6.4, -8.3], [H, -6.4, -8.3]], sit: [[W(183) + 0.12, H]], keys: [[0, 'stand', 'worried', TC], [ch(0.1), 'cheer', 'laugh', TC], [W(181), 'hold', 'laugh', TR], [W(182) + 0.1, 'hold', 'happy', TC], [W(183) + 0.14, 'headhold', 'bliss', TC]] },
  r2: { hide: [[0, W(156)], [LEN - 0.4, H + 1]], at: [[0, 4.4, -5.4], [W(182), 4.4, -5.4], [W(184) - 0.02, 3.3, -7.5, GO], [W(208), -7.7, -7.6], [H, -7.7, -7.6]], sit: [[W(185) + 0.06, H]], keys: [[0, 'clutch', 'worried', TC], [ch(0.12), 'cheer', 'laugh', TC], [W(182), 'hold', 'laugh', TL], [W(184), 'hold', 'happy', TC], [W(185) + 0.08, 'cheer', 'bliss', TC], [E(186), 'headhold', 'bliss', TC]] },
  wt: { hide: [[0, W(180)], [W(200), H + 1]], at: [[0, 7.9, -6.6], [W(186), 7.9, -6.6], [W(189) - 0.05, 5.15, -7.35, GO], [H, 5.15, -7.35]], keys: [[0, 'tray', 'smug', TL], [W(189), 'tray', 'happy', TR]] },
  f5: { hide: [[0, W(180)], [W(208), H + 1]], at: [[0, 6.15, -7.6], [H, 6.15, -7.6]], sit: [[0, H]], keys: [[0, 'lap', 'bliss', sh(0)], [W(189) - 0.05, 'pointer', 'happy', { turn: -0.4, hair: 'shades' }], [W(190) + 0.1, 'sip', 'bliss', sh(-0.1)]] },
  kid: { hide: [[0, W(208)], [LEN - 0.4, H + 1]], at: [[0, ...KID], [H, ...KID]], keys: [[0, 'watch', 'happy', TL], [W(219), 'watch', 'laugh', TL], [W(231), 'cheer', 'laugh', TC]] },
  gr: { hide: [[0, W(208)], [LEN - 0.4, H + 1]], at: [[0, ...GRAN], [H, ...GRAN]], keys: [[0, 'hips', 'sleepy', TR], [W(221) - 0.02, 'stunned', 'surprised', TC], [W(221) + 0.22, 'clutch', 'stunned', TC], [W(223), 'hips', 'laugh', TR]] },
};
void steps; void LINE; void INK; void EV;
