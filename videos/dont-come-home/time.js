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
export const PB = { c: [0.06, 1.12, 0.5], f: FB, yaw: 0, k: 3.3, win: [-0.25, 1.12, 0.43] };           // Maa's phone, as she holds it at the moment the lens goes through
export const DX = 0.24, RATE = 2.4;                                                        // metres from the glass at the crossing; how fast the picture grows there (per second)
const add = (a, b, s) => a.map((v, i) => v + b[i] * s);
/** a crossing: the same moment seen from both sides: [lens place, lens speed] in H and in F */
function cross(P, back) { const v = (back ? -1 : 1) * DX * RATE; return { from: [add(P.c, P.f, -DX), P.f.map((q) => q * v)], to: [add(P.win, P.f, -DX * P.k), P.f.map((q) => q * v * P.k)] }; }
/** [time, from place, to place, phone, backwards] */
export const X = [[2.3, 'H', 'F', PA], [19.08, 'F', 'H', PB], [22.0, 'H', 'F', PA], [30.78, 'F', 'H', PB], [42.45, 'H', 'F', PA], [55.08, 'F', 'H', PA, true]].map(([t, a, b, P, back]) => { const c = cross(P, back), out = back ? c.to : c.from, inn = back ? c.from : c.to; return { t, a, b, P, back: !!back, out, inn, h: P === PA ? YAW : 0 }; });
export const placeAt = (T) => { let p = 'H'; for (const x of X) if (T >= x.t - 1e-6) p = x.b; return p; };
/** where each stretch of the film's place sits in the one world: chosen so that the lens never jumps */
export const OFF = (() => { const o = [[0, 0, 0]]; for (const x of X) { const p = o[o.length - 1]; o.push(x.out[0].map((v, i) => p[i] + v - x.inn[0][i])); } return o; })();
export const leg = (T) => { let i = 0; for (const x of X) if (T >= x.t - 1e-6) i++; return i; };

export const EV = {
  laugh: W(24), tag: W(77), eat: W(98), test: W(107), ok: W(113), take: W(123) - 0.05, up: W(125) - 0.12, go: W(125) + 0.05, door: 30.15, cold: W(131), papa: W(137),
  come: W(156), whisper: W(163), shout: W(171), run: W(176), open: W(183) - 0.1, sugar: W(189), slip: W(204) + 0.02, land: W(204) + 0.46, pick: W(208), up2: W(211), face: W(212), hang: 56.72,
};
