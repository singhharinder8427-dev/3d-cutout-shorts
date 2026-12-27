// Film time of "No One Cries in This Village": word times, story events, the hour of day. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 62.2;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };

export const EV = {
  garland: W(5) + 0.12,                       // the garland settles on the photo: "मरने"
  sob: W(26), turnAll: W(31), hush: W(38),    // the child cries, everyone turns, the mother's palm
  wipe0: W(48), hug: WE(56) - 0.1,            // memory: Nana's thumb on the small cheek: "पोंछकर"
  well: W(57), nani: W(66),                   // your eyes fill; Nani wipes: "पोंछ"
  brolly: 24.62, shut: 27.02,                 // the umbrella opens and closes
  pour2: W(106), grab: W(119), chair: W(131), reopen: 37.05,
  drop: W(163), land: W(163) + 0.26,          // the tear leaves the chin, meets the floor
  still: W(169),                              // the rain stops in the air: "रुक"
  touch: W(177) + 0.32, wipe: W(179),         // the hand reaches the cheek; the thumb wipes: "पोंछता"
  face: W(183) + 0.05, fall: WE(186) + 0.04,         // his face comes out of the dark just before "मैं" and stays; the held rain drops
  dawn: 50.98, sees: W(190), cup3: W(196), takes: W(198) + 0.1,
  nod: W(206), again: W(215), close: 61.32,
};
/** day | mem | eve (rain outside) | kit (her lamp-lit kitchen) | night | dawn as weights that always add up to 1 */
export function hour(T) {
  const a = sm(10.95, 12.0, T), b = sm(15.15, 16.15, T), c = sm(23.7, 25.0, T), d = sm(38.75, 39.6, T), e = sm(EV.dawn, EV.dawn + 1.0, T), f = sm(59.7, 61.5, T), k = sm(26.7, 27.9, T) * (1 - sm(36.7, 37.8, T));
  return { day: (1 - a) + b * (1 - c) + f, mem: a * (1 - b), eve: c * (1 - d) * (1 - k), kit: c * k, night: d * (1 - e), dawn: e * (1 - f) };
}
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** how hard it rains (0..1) and how far the falling drops have fallen (metres): at EV.still they stop in the air, at EV.fall they drop and are gone */
export const raining = (T) => sm(24.0, 24.9, T) * (T < EV.fall + 0.9 ? 1 : 0);
const V0 = 7.5; export const fallen = (T) => V0 * Math.min(T, EV.still) + (T > EV.still ? 0.35 * (1 - Math.exp(-(T - EV.still) * 14)) : 0) + (T > EV.fall ? 4.9 * (T - EV.fall) ** 2 + 0.5 * (T - EV.fall) : 0);
export const frozen = (T) => sm(EV.still, EV.still + 0.12, T) * (1 - sm(EV.fall, EV.fall + 0.1, T));
/** our door: 1 open, 0 shut. It stands open from the evening until Nani shuts it on the last words */
export const doorAt = (T) => (T < 30 ? 0 : 1 - sm(EV.close - 0.02, EV.close + 0.56, T));
