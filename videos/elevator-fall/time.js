// The clocks of "The Elevator That Fell 75 Floors": story times from the voice, the falling car, the shaft walls, and the event clock
// that stops, runs backwards and starts again (beats 7 to 9). Everything on screen is a pure function of film time T.
import { clamp01, lerp, sm, track } from './base.js';
import WORDS from './words.js';

export const W = (i) => WORDS[i].start;
export const END = 51.84;
export const Y80 = 40, P = 40 / 12, PIT = -6, BASE = -5;             // 80th floor, shaft module height, pit floor, basement floor
export const AX = -1.2, BX = 1.2, CX3 = 3.6;                          // the three shafts side by side: her own car, the car that falls, an empty one

export const TL = {
  gate0: -0.5, gate1: 1.15, crash: W(11) + 0.02, thrown: W(17) - 0.12, shut0: W(31) - 0.02, shut1: W(32) + 0.22, hatch0: W(36) - 0.12, hatch1: W(36) + 0.14,
  snaps: [W(37) + 0.06, W(37) + 0.28, W(38) + 0.08, W(38) + 0.3, W(38) + 0.48, W(39) + 0.02], drop: 13.55, freeze: W(56) + 0.02, back0: W(81) + 0.12, back1: W(82) + 0.72, hit2: W(93) - 0.04, tore: W(94), shear: W(97),
  thaw: W(99), air: W(107), slow: W(109), hit: W(135), cut: W(137) + 0.2, winter: 45.4, ride0: W(159) + 0.12, top: W(167),
};
/** Event clock of the crash: runs, stops at the freeze, runs backwards past the crash, replays it once, then goes on from the freeze. */
export function E(T) {
  if (T < TL.freeze) return T; const hold = TL.freeze;
  if (T < TL.back0) return hold + 0.035 * (T - hold);
  const top = hold + 0.035 * (TL.back0 - hold);
  if (T < TL.back1) { const u = (T - TL.back0) / (TL.back1 - TL.back0); return 1.6 + (top - 1.6) * Math.pow(1 - u, 2.4); }
  if (T < 31.62) return TL.crash + Math.min(T - TL.hit2, 2.4);
  return hold + (T - 31.62);
}
/** How far the crash's fires and smoke have run (they are out in December). */
export const winter = (T) => T > TL.winter;

const fall = track([[TL.freeze, 34], [TL.freeze + 0.01, 34]]);
/** Floor height of car B in the world: parked, dropping, hanging in stopped time, slowed by the air, into the pit. */
export function carB(T) {
  if (T < TL.snaps[5]) return Y80 - 0.0 - (T > TL.snaps[2] ? 0.03 * sm(TL.snaps[2], TL.snaps[2] + 0.08, T) : 0);
  if (T < TL.drop) return Y80 - 0.03 - 0.09 * sm(TL.snaps[5], TL.snaps[5] + 0.1, T);
  if (T < TL.freeze) { const u = (T - TL.drop) / (TL.freeze - TL.drop); return Y80 - 0.12 - 5.88 * Math.pow(u, 1.35); }
  if (T < 28.2) return fall(T);
  if (T < 31.36) return Y80;
  if (T < TL.slow) { const u = (T - 31.36) / (TL.slow - 31.36); return lerp(Y80, 9.5, 0.55 * u + 0.45 * u * u * (1.6 - 0.6 * u)); }
  if (T < 40.95) { const u = (T - TL.slow) / (40.95 - TL.slow); return lerp(9.5, 4.6, 1 - Math.pow(1 - u, 1.7)); }
  const top = stackTop(TL.hit);
  if (T < TL.hit) { const u = (T - 40.95) / (TL.hit - 40.95); return lerp(4.6, top, 0.35 * u + 0.65 * u * u); }
  return stackTop(T);
}
/** The heap of cable in the pit: how many loops are down, how far they are squashed. */
export const LOOPS = 26, LOOPH = 0.112;
export const loopT = (i) => W(126) + 0.12 + (i / LOOPS) * (W(133) + 0.16 - W(126) - 0.12);
export function squash(T) { const t = T - TL.hit; if (t <= 0) return 1; if (t < 0.09) return lerp(1, 0.24, t / 0.09); return 0.34 + (0.24 - 0.34) * Math.exp(-(t - 0.09) * 5) * Math.cos((t - 0.09) * 17) + 0.16 * Math.exp(-(t - 0.09) * 6) * Math.sin((t - 0.09) * 17); }
export const stackTop = (T) => PIT + 0.05 + LOOPS * LOOPH * squash(T);

/** Metres the shaft walls have run up past the falling car, on top of its movement in the world (they repeat every P metres). */
const S1 = P * 45, S2 = P * 63;
export function scroll(T) {
  if (T < TL.drop) return 0;
  if (T < TL.freeze) { const u = (T - TL.drop) / (TL.freeze - TL.drop); return S1 * u * u; }
  if (T < 28.2) return S1; if (T < 31.36) return 0;
  if (T < TL.slow) { const t = T - 31.36, d = TL.slow - 31.36; return S2 * (t / d) * (0.4 + 0.6 * (t / d)) * 0.68; }
  if (T < TL.hit) { const u = (T - TL.slow) / (TL.hit - TL.slow); return S2 * (0.68 + 0.32 * (1 - Math.pow(1 - u, 1.8))); }
  return 0;
}
/** Car A (number 6): parked on 80, or in December from the lobby up to the top. */
export const carA = (T) => { if (T < 44) return Y80; const u = clamp01((T - TL.ride0) / (TL.top + 0.02 - TL.ride0)); return Y80 * (u < 0.12 ? (u * u) / 0.24 * 1.15 : u > 0.9 ? 1 - ((1 - u) ** 2) / 0.2 * 1.15 : lerp(0.069, 0.9425, (u - 0.12) / 0.78)); };
