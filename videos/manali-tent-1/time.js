// The clocks of "The Fifth Name in the Echo": story times from the voice, places in metres. Pure numbers (node can test them).
// World: x east, y up, z towards the valley. The tent stands at 0,0; the cliff edge is at z 9.4; the dead tree at TREE.
import WORDS from './words.js';
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end, END = 56.0;

export const TREE = [-2.1, 5.6], BOARD = [-2.06, 1.52, 5.86], BANGLE = [-1.93, 1.06, 5.88], SPY = [4.55, 0.35];
export const TENT = { a: 1.5, b: 1.45, h: 1.32, n: 3.2 }, HOOK = [0.04, 1.06, -0.05];
/** The tent's skin: phi = direction seen from above (0 = east, PI/2 = the door, towards the valley), v 0 ground .. 1 top. */
export function shell(phi, v) { const c = Math.cos(phi), s = Math.sin(phi), q = (Math.abs(c / TENT.a) ** TENT.n + Math.abs(s / TENT.b) ** TENT.n) ** (-1 / TENT.n), a = v * Math.PI / 2, k = Math.max(0, Math.cos(a)) ** 0.5; return [c * q * k, TENT.h * Math.sin(a) ** 0.95, s * q * k]; }
export const vAt = (y) => Math.asin(clamp01((Math.max(0, y) / TENT.h) ** (1 / 0.95))) / (Math.PI / 2);
export const inTent = (x, y, z) => { const v = vAt(Math.min(y, TENT.h)), p = shell(Math.atan2(z, x), v); return y < TENT.h && Math.hypot(x, z) < Math.hypot(p[0], p[2]); };

export const EV = {
  echo: W(8), spy0: W(23) - 0.06, spy1: 9.1, hush: W(33) - 0.02, walk0: 13.02, wipe0: W(43) - 0.05, wipe1: W(45) + 0.2,
  snow: W(71) - 0.1, bags: W(73) + 0.05, enter: 24.2, spin0: 24.45, spin1: W(83) + 0.02, wake: W(88) - 0.02,
  feet0: W(98) - 0.2, step1: W(101) + 0.02, turn: W(107) - 0.05, round0: W(110) - 0.35, round1: W(123) + 0.02,
  n1: W(133), n2: W(135), n3: W(137), clap: W(138) + 0.12, press: W(141) - 0.1, name: W(147), let_: W(152),
  huddle0: W(149) - 0.05, huddle1: W(152) + 0.1, still: W(158), answer: W(172), fill: W(169), zip0: W(176) + 0.12, fingers: W(183) - 0.05, pull: W(187) + 0.02,
};
export const INSIDE = EV.enter + 0.44;                       // from here the four are solid people in their bags
/** Her shadow on the cloth: its direction. From the door, right round behind the heads, to the back corner by your head. */
export const shadowPhi = track([[EV.round0, 1.25], [EV.round0 + 0.5, 1.7], [W(113), 3.05], [W(115), 4.0], [W(118), 4.75], [EV.round1, 5.42], [99, 5.42]]);
export const shadowOn = track([[EV.round0 - 0.15, 0], [EV.round0 + 0.25, 1], [EV.n1 - 0.9, 1], [EV.n1 - 0.3, 0.55], [EV.press - 0.3, 0.55], [EV.press + 0.2, 0], [99, 0]]);

// ---- cards outside: [T, x, z, 'go' = walks there]
export const AT = {
  rohit: [[0, -1.35, 8.35], [13.6, 0.75, 7.55], [END, 0.75, 7.55]], aman: [[0, -0.5, 8.05], [13.6, 1.22, 2.5], [END, 1.22, 2.5]],
  vicky: [[0, 0.32, 8.5], [13.6, -1.12, 2.75], [END, -1.12, 2.75]], you: [[0, 1.22, 8.2], [EV.walk0, -0.25, 7.15], [14.3, -1.3, 6.3, 'go'], [END, -1.3, 6.3]],
};
export function whereAt(who, T) { const a = AT[who]; let i = 0; while (i + 1 < a.length && a[i + 1][0] <= T) i++; const p = a[i], n = a[i + 1]; if (!(n && n[3])) return { x: p[1], z: p[2] }; const u = (T - p[0]) / (n[0] - p[0]); return { x: lerp(p[1], n[1], u), z: lerp(p[2], n[2], u) }; }

// ---- the four inside (and the fifth bag): x of each place, head keys [T, x, y, z, pitch (90 lying, face up), yaw, roll] in degrees
export const PLACE = { rohit: -0.46, aman: 0.02, vicky: 0.5, you: 0.97, fifth: -0.95 };
const H0 = EV.huddle0, H1 = EV.huddle1, A = EV.answer;
export const HEADS = {
  rohit: [[0, -0.46, 0.2, -0.93, 84, 14, 5], [EV.n1, -0.46, 0.2, -0.93, 84, 14, 5], [EV.n1 + 0.14, -0.46, 0.23, -0.92, 76, -8, 0], [H0, -0.46, 0.23, -0.92, 76, -8, 0], [H1, -0.17, 0.46, -0.86, 24, 10, 3], [A + 0.35, -0.17, 0.46, -0.86, 24, 10, 3], [A + 0.8, -0.16, 0.46, -0.85, 22, -32, 0], [END, -0.16, 0.46, -0.85, 22, -32, 0]],
  aman: [[0, 0.02, 0.19, -0.96, 86, -12, -4], [EV.n2, 0.02, 0.19, -0.96, 86, -12, -4], [EV.n2 + 0.14, 0.02, 0.22, -0.94, 76, 10, 0], [H0, 0.02, 0.22, -0.94, 76, 10, 0], [H1, 0.13, 0.65, -0.99, 18, 4, -4], [A + 0.4, 0.13, 0.65, -0.99, 18, 4, -4], [A + 0.85, 0.13, 0.64, -0.98, 20, -36, -4], [END, 0.13, 0.64, -0.98, 20, -36, -4]],
  vicky: [[0, 0.5, 0.2, -0.92, 85, -18, 6], [EV.n3, 0.5, 0.2, -0.92, 85, -18, 6], [EV.n3 + 0.14, 0.5, 0.23, -0.9, 74, 6, 0], [H0, 0.5, 0.23, -0.9, 74, 6, 0], [H1, 0.43, 0.43, -0.82, 25, -8, 5], [A + 0.3, 0.43, 0.43, -0.82, 25, -8, 5], [A + 0.75, 0.43, 0.43, -0.82, 23, -36, 3], [END, 0.43, 0.43, -0.82, 23, -36, 3]],
  you: [[0, 0.97, 0.2, -0.93, 84, 4, 0], [EV.wake + 0.3, 0.97, 0.21, -0.92, 80, 0, 0], [EV.round1, 0.97, 0.22, -0.91, 74, -6, 0], [EV.n3, 0.95, 0.24, -0.9, 72, -16, 0], [EV.press, 0.95, 0.24, -0.9, 72, 0, 0], [EV.press + 0.5, 0.94, 0.25, -0.9, 66, -6, -6], [H0, 0.92, 0.26, -0.89, 62, -6, -8], [H1, 0.73, 0.63, -0.96, 18, -5, 3], [A + 0.35, 0.73, 0.63, -0.96, 18, -5, 3], [A + 0.8, 0.72, 0.62, -0.95, 20, -38, 2], [END, 0.72, 0.62, -0.95, 20, -38, 2]],
};
export function headAt(who, T) { const k = HEADS[who]; let i = 0; while (i + 1 < k.length && k[i + 1][0] <= T) i++; const p = k[i], n = k[i + 1]; if (!n) return p.slice(1); const u = sm(p[0], n[0], T); return p.slice(1).map((v, j) => lerp(v, n[j + 1], u)); }
/** Where someone's head is, inside or outside. */
export function faceAt(who, T) { if (T >= INSIDE) return headAt(who, T).slice(0, 3); const a = whereAt(who, T); return [a.x, 1.35, a.z]; }

// ---- the door: how high the open slit at the bottom is, how wide the zip gapes (half width, m) and how high it is undone
export const slit = track([[0, 0], [EV.spin0, 0], [EV.spin1, 0.15], [99, 0.15]]);
export const zipTop = track([[0, 0], [23.0, 0], [23.4, 1.12], [EV.enter + 0.1, 1.12], [EV.enter + 0.5, 0], [EV.zip0, 0.1], [W(178), 0.2], [W(179), 0.27], [W(181), 0.38], [W(183), 0.5], [EV.pull, 0.56], [EV.pull + 0.32, 0.84], [END, 0.9]]);
export const zipW = track([[0, 0], [23.0, 0], [23.5, 0.46], [EV.enter + 0.1, 0.46], [EV.enter + 0.5, 0], [EV.zip0, 0], [W(183), 0.07], [EV.pull, 0.085], [EV.pull + 0.35, 0.16], [END, 0.17]]);
export const gapAt = (T, y) => { const t = zipTop(T); return y < t ? zipW(T) * Math.sqrt(clamp01((t - y) / 0.35)) : 0; };
