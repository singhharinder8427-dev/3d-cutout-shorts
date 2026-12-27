// Film time of "Don't Come Home": word times, story events, which place the lens is in. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 57.2;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- the two phones. H = your hostel room, F = Maa's flat. Metres, each place in its own coordinates.
export const PHONE = { w: 0.19, h: 0.38, body: [0.212, 0.402, 0.02] };                      // the glass, and the phone round it
export const YAW = 0.2, FA = [Math.sin(YAW), 0, -Math.cos(YAW)], FB = [0, 0, -1];      // the way the lens looks as it goes through your phone (A) and through Maa's (B)
export const PA = { c: [0.13, 1.12, 0.15], f: FA, yaw: -YAW, k: 4.6, win: [-0.473, 1.12, 1.756] };      // your phone stands on the desk; its glass is a window into the flat, k times as big
export const PB = { c: [0.06, 1.12, 0.62], f: FB, yaw: 0, k: 3.3, win: [-0.25, 1.12, 0.43] };           // Maa's phone, as she holds it at the moment the lens goes through
export const DX = 0.24, RATE = 2.4;                                                        // metres from the glass at the crossing; how fast the picture grows there (per second)
const add = (a, b, s) => a.map((v, i) => v + b[i] * s);
/** a crossing: the same moment seen from both sides: [lens place, lens speed] in H and in F */
function cross(P, back) { const v = (back ? -1 : 1) * DX * RATE; return { from: [add(P.c, P.f, -DX), P.f.map((q) => q * v)], to: [add(P.win, P.f, -DX * P.k), P.f.map((q) => q * v * P.k)] }; }
/** [time, from place, to place, phone, backwards] */
export const X = [[2.3, 'H', 'F', PA], [19.08, 'F', 'H', PB], [22.0, 'H', 'F', PA], [31.5, 'F', 'H', PB], [42.45, 'H', 'F', PA], [55.08, 'F', 'H', PA, true]].map(([t, a, b, P, back]) => { const c = cross(P, back), out = back ? c.to : c.from, inn = back ? c.from : c.to; return { t, a, b, P, back: !!back, out, inn, h: P === PA ? YAW : 0 }; });
export const placeAt = (T) => { let p = 'H'; for (const x of X) if (T >= x.t - 1e-6) p = x.b; return p; };
/** where each stretch of the film's place sits in the one world: chosen so that the lens never jumps */
export const OFF = (() => { const o = [[0, 0, 0]]; for (const x of X) { const p = o[o.length - 1]; o.push(x.out[0].map((v, i) => p[i] + v - x.inn[0][i])); } return o; })();
export const leg = (T) => { let i = 0; for (const x of X) if (T >= x.t - 1e-6) i++; return i; };

export const EV = {
  laugh: W(24), tag: W(77), eat: W(98), test: W(107), ok: W(113), take: 28.72, up: 28.86, go: 29.02, door: 30.12, gone: 30.9, cold: W(131), papa: W(137), set: 36.45,
  come: W(156), whisper: W(163), shout: W(171), run: W(176), stop: 44.86, open: 45.2, sugar: W(189), walk: 48.3, there: 51.0, slip: W(204) + 0.02, land: 50.5, grab: 51.25, lifted: 52.2, face: W(212), hang: 56.55, ring: 56.95,
};
// ---------------------------------------------------------------- who is where (rooms' own coordinates)
export const YOU = [-0.27, 1.05, -0.6], DBL = [0.62, 1.07, -1.05], MAA = [-0.38, 1.07, 0], MAA2 = [-0.62, 1.07, 1.2], DOOR = { x0: -0.32, x1: 0.74, z: -2.15 }, STAND = [0.4, 1.05, -1.98], END_HIM = [-0.47, 1.05, 1.5], PHOTO = { c: [0.2, 1.62, -1.38], w: 0.32, h: 0.4 }, PHOTO2 = { c: [-0.14, 1.16, -3.0], w: 0.36, h: 0.45 }, CUP2 = [0.1, 0.86, -2.86];
export const TABLE = { x0: 0.24, x1: 1.12, z0: -0.88, z1: -0.28, y: 0.72 };
