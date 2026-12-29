// Film time of "Never Say Come Back Soon": word times, story events, the hour of day. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 60.0;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const EV = {
  hush: W(6),                                   // the raised finger: "मना"
  wave: W(14),                                  // everybody waves: "देर से आना"
  call: W(32), freeze: W(36), smile: W(47),     // you call; everyone stops; he smiles
  out: 14.38, back: 15.12, give: W(61),         // the city: Dadaji goes out, comes back, holds out the packet
  bolt1: W(69), bolt2: W(70), bolt3: W(71),     // three bolts
  grab: W(90), pull: W(93),                     // Badi Dadi's hand, the pull
  moth: W(107) + 0.1,                           // a moth sits down on his face
  smell: 30.95,                                 // the smell comes under the door
  knock1: WE(127) + 0.03, knock2: WE(128) + 0.05, voice: W(129),
  rise: W(138), un1: W(142), un2: W(143), un3: W(144), open: 39.12,
  face: 40.1, cloth: 42.58, said: W(171),      // his face in the doorway; the cloth falls off the picture; she says it again
  enter: 47.1, sit: 49.0, dawn: 50.7,
  run: 51.3, look: W(194), hand: W(206), last: W(213),
};
/** day (the ordinary day) | grief (today, late morning) | city (the flat) | eve | night | open (night, door open, moonlight) | dawn: weights that always add up to 1 */
export function hour(T) {
  const g = sm(4.75, 6.2, T), c = sm(13.35, 14.3, T), e = sm(17.25, 18.3, T), n = sm(29.35, 30.7, T), o = sm(EV.open, EV.open + 0.7, T), d = sm(EV.dawn, EV.dawn + 1.3, T), b = sm(56.5, 59.7, T);
  return { day: (1 - g) + b * d, grief: g * (1 - c), city: c * (1 - e), eve: e * (1 - n), night: n * (1 - o), open: o * (1 - d), dawn: d * (1 - b) };
}
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** the front door: 1 open, 0 shut. Chacha shuts it while the lens is in the city */
export const doorAt = (T) => (T < 15 ? 1 : T < 30 ? 1 - sm(15.5, 16.5, T) : sm(EV.open, EV.open + 0.75, T));
/** how far each bolt is pushed home (1) */
export const boltAt = (T, i) => { const a = [EV.bolt1, EV.bolt2, EV.bolt3][i], b = [EV.un1, EV.un2, EV.un3][i]; return sm(a - 0.12, a + 0.02, T) * (1 - sm(b - 0.02, b + 0.12, T)); };
/** the door shakes at each knock */
export const shake = (T) => [EV.knock1, EV.knock2].reduce((v, t) => v + (T > t ? Math.exp(-(T - t) * 13) * Math.sin((T - t) * 75) : 0), 0);
