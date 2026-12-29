// Film time of "Eleven People, Twelve Shadows": word times, story events, the ring that goes round, who stands where. Pure numbers (no three.js), so node can check them.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 65.2, D2R = Math.PI / 180;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (T) => { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], T)); return keys[keys.length - 1][1]; };
export const R = 1.9, WALL = 4.4, WALLH = 3.4, FIREY = 0.55;       // the ring, the courtyard's half width, its walls, the height the firelight comes from
export const SIZE = { you: 0.8, dadi: 0.7, dada: 0.86, papa: 0.84, mummy: 0.78, chacha: 0.84, chachi: 0.77, bua: 0.79, fufa: 0.82, guddi: 0.58, mini: 0.47, baba: 0.92 };
export const EV = {
  throw0: 0.42,                                          // Dada's handful of til and rewri lands in the flames
  chachaStop: W(48), buaStop: W(58), tell: W(65), run: W(76), grab: W(81), speaker: W(92), wire: W(99) , all: W(104), stare: W(109),
  open: 33.95, money: W(128), pocket: W(133), pat: W(135) + 0.1, bye: W(144) + 0.1, shut: 40.9,
  hush: W(153) + 0.12, behind: W(160), note: W(165), drop: W(173), land: W(173) + 0.62, seize: W(175), sing: W(179), gone: 49.75,
  sigh: W(190), again: W(193), look: W(196), wave: W(200), shout: W(203), lean: W(209), laugh: W(212), next: W(215), done: WE(219),
};
// ================================================================ the ring: how far it has gone round (degrees). One whole round in the film: 270 before the memory, 90 after it
const integ = (keys, total, a, b) => { const v = track(keys), n = 2000, h = (b - a) / n, c = [0]; for (let i = 0; i < n; i++) c.push(c[i] + (v(a + i * h) + v(a + (i + 1) * h)) * h / 2); const k = total / c[n]; return { k, f: (T) => { const u = clamp01((T - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(u)); return k * lerp(c[i], c[i + 1], u - i); } }; };
const S1 = integ([[0, 14], [5, 12.5], [12, 10], [21, 8], [28.6, 6.5], [30.3, 0]], 270, 0, 30.3), S2 = integ([[49.2, 0], [50.6, 5.2], [62.5, 5.2], [END, 14]], 90, 49.2, END);
export const ring = (T) => (T < 30.3 ? S1.f(T) : 270 + (T > 49.2 ? S2.f(T) : 0));
export const ringK = [S1.k, S2.k];
// ================================================================ places in the ring, in degrees from you (+ = to your left hand on the screen, the way the ring goes)
const SLOT = { you: 0, bua: 56, papa: 81, chachi: 104, fufa: 126, mummy: 148, dadi: -30, chacha: -56, dada: -80, guddi: -106, mini: -129 };
export const NAMES = Object.keys(SLOT);
const CROWD = { bua: [-1.86, 1.86], papa: [-1.34, 2.0], fufa: [-0.68, 1.95], chachi: [-0.84, 1.32], mini: [-0.3, 1.2], guddi: [0.32, 1.22], mummy: [0.68, 1.95], dadi: [0.95, 1.3], dada: [1.34, 2.0], chacha: [1.88, 1.86] };      // everyone together on the far side of the fire, turned to you: two rows, the short ones in front
const ASIDE = { mummy: 0.75, fufa: -0.3, chachi: -0.3, guddi: 0.35, dadi: 0.35 };      // they part as the lens comes through
const gather = (T, i) => sm(28.75 + 0.05 * i, 30.35 + 0.07 * i, T) * (T < 35.6 ? 1 : 0);      // they are back in the ring while the lens is at the gate
export function off(who, T) { let a = SLOT[who]; if (who === 'bua') a -= 23 * sm(17.7, 18.75, T) * (1 - sm(22.2, 23.6, T)); if (who === 'dadi') a += 9 * sm(22.0, 22.7, T) * (1 - sm(25.0, 26.0, T)); const wide = sm(36, 37, T) * (1 - sm(50.2, 52.4, T)); if (who === 'dadi') a -= 31 * wide; if (who === 'chacha') a -= 22 * wide; if (who === 'dada') a -= 10 * wide; return a; }      // they draw away from you at the gate's end
/** a place in the world: angle 0 = towards +z, 90 = +x; the ring's own frame turns with ring(T), you are at 180 in it */
export const polar = (deg, r) => [r * Math.sin(deg * D2R), r * Math.cos(deg * D2R)];
export function radius(who, T) { if (who === 'you') return R + 0.42 * sm(EV.run - 0.1, EV.run + 0.75, T) * (1 - sm(EV.grab + 0.25, EV.grab + 1.1, T)); if (who === 'mini' || who === 'guddi') return R - 0.06; return R; }
export function place(who, T) { let [x, z] = polar(180 + ring(T) + off(who, T), radius(who, T)); if (CROWD[who] && T > 28.7 && T < 35.6) { const g = gather(T, NAMES.indexOf(who) % 5), [cx, cz] = turn(T, CROWD[who][0] + (ASIDE[who] || 0) * sm(32.2, 33.15, T), CROWD[who][1]), r0 = Math.hypot(x, z); x = lerp(x, cx, g); z = lerp(z, cz, g); const r = Math.hypot(x, z), m = lerp(r0, Math.hypot(cx, cz), g); x *= m / r; z *= m / r; } return { x, z }; }
/** a point of the ring's turning frame (u right, v towards the lens) in the world */
export const turn = (T, u, v) => { const a = ring(T) * D2R, c = Math.cos(a), s = Math.sin(a); return [u * c + v * s, -u * s + v * c]; };
// ================================================================ the twelfth shadow: where its missing owner would stand (degrees from you, radius), how far it leans, what its hands do
const far = [[0, 30], [11.7, 30], [13.15, -39], [15.95, -39], [17.35, 38], [18.0, 38], [18.75, 17], [21.6, 17], [24.7, 60], [25.2, 175], [26.2, 243], [28.75, 234], [29.2, 258], [30.6, 330], [31.5, 372], [42.0, 390], [43.2, 390], [44.55, 347.5], [45.2, 347.5], [46.25, 329], [49.6, 329], [50.8, 350.5], [63.7, 350.5], [64.75, 390]];
export const ghostOff = track(far);
export const ghostR = track([[0, R], [11.7, R], [13.15, 2.12], [30, 2.12], [42, 2.0], [44.55, 2.06], [46.25, 1.92], [49.6, 1.92], [50.9, 1.98], [63.7, 1.98], [64.75, R]]);
/** the speaker on three bricks by the wall (world), and the socket its wire goes to */
export const SPK = [-3.95, 0.5, 3.3], SOCK = [-4.36, 1.22, 2.92];
/** your own shadow: on you until he takes it, led away along the wall, back beside you as "next year" begins */
export const mine = (T) => ({ on: T < EV.gone || T > 63.7, fade: T > 60 ? sm(63.72, 64.2, T) : 1, pull: sm(EV.seize + 0.3, EV.gone, T) * (T < 60 ? 1 : 0) });
// ================================================================ light: last year at the gate (dusk, bulbs) while the lens is there
export const memory = (T) => sm(32.9, 34.0, T) * (1 - sm(41.75, 42.6, T));
export const gateAt = (T) => sm(EV.open, EV.open + 0.85, T) * (1 - sm(EV.shut, EV.shut + 0.7, T));
/** when each voice stops: every one of them in the picture */
export const MUTE = { chacha: EV.chachaStop, bua: EV.buaStop, mini: 29.35, mummy: 29.7, guddi: 29.95, fufa: 30.12, dadi: 30.26, papa: 30.4, chachi: 30.52, dada: 30.65 };
