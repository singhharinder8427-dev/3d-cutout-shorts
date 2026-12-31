// Film time of "Footprints That Only Came In": word times, story events, the hour of day. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 69.35;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
export const EV = {
  freeze: 1.25, crouch: 1.7,                      // you stop at the edge of the snow, go down to the last print
  lock: W(33), push: W(35) + 0.1,                 // the broken lock in your hand; the machine room door
  wake: W(48), k1: W(55), k2: W(56), k3: W(57),   // eyes open; three steps above you
  lamp: W(58) + 0.3,                              // you come into the picture with the lantern
  pick: W(82), open: W(84),                       // the newspaper is lifted, opened
  shrug: W(88), nail: W(101),                     // the postman: not mine; the empty nail
  shut: W(122) + 0.1,                             // you shut the door on the neighbours
  dark: W(136) + 0.1,                             // the window goes dark
  four: 37.75, enter: W(145) + 0.15, hat: W(151), // four days later; the door gives; the cap comes off
  rake: W(160) - 0.05, gasp: W(166),              // the hay is drawn aside
  beam: W(173), out: 49.9, down: 51.0,            // the shifted tiles; you walk out below; you crouch
  hand: W(191) + 0.1, head: W(194), eyes: WE(201) + 0.07,
  tell: W(212), point: W(217), board: W(226), blank: W(233), give: W(238),
  latch: 67.6, swing: W(247) - 0.05,
};
/** morn (the morning of the tracks) | dim (inside by day) | night | past (days before) | dusk | april | loft (attic, police) as weights that add up to 1 */
const KEYS = [[0, 'morn'], [9.9, 'morn'], [10.4, 'dim'], [10.8, 'dim'], [11.7, 'night'], [21.0, 'night'], [21.75, 'past'], [26.4, 'past'], [27.2, 'dusk'], [32.6, 'dusk'], [34.2, 'night'], [37.5, 'night'], [38.5, 'april'], [41.4, 'april'], [42.3, 'loft'], [47.2, 'loft'], [48.4, 'morn'], [61.65, 'morn'], [62.45, 'dim'], [67.65, 'dim'], [68.65, 'morn'], [END, 'morn']];
export function hour(T) { const h = { morn: 0, dim: 0, night: 0, past: 0, dusk: 0, april: 0, loft: 0 }; let i = 0; while (i < KEYS.length - 2 && T >= KEYS[i + 1][0]) i++; const u = sm(KEYS[i][0], KEYS[i + 1][0], T); h[KEYS[i][1]] += 1 - u; h[KEYS[i + 1][1]] += u; return h; }
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** the house door: 1 open (inwards), 0 shut */
export const doorAt = (T) => (T < 10.5 ? 1 : T < 20 ? 0 : T < EV.enter - 0.4 ? 1 - sm(EV.shut - 0.35, EV.shut + 0.1, T) : T < 64 ? sm(EV.enter - 0.2, EV.enter + 0.35, T) : sm(EV.swing - 0.12, EV.swing + 0.42, T));
/** the machine room's right leaf */
export const barnAt = (T) => (T > 15 ? 0 : 0.12 + 0.88 * sm(EV.push, EV.push + 0.45, T));
/** are the stranger's tracks in the snow? They belong to one morning */
export const tracksOn = (T) => T < 15 || T > 45;
