// Film time of "The Cradle": word times, story events, the hour of day, the cradle's swing. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 57.0;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** Loop time: the last seconds of the film are the seconds before frame 0. */
export const loop = (T) => (T > 50 ? T - END : T);

export const EV = {
  hush: W(10),                    // the crying stops
  offer: W(34) - 0.02, take: W(35) + 0.05, bless: W(39) + 0.02, sway: W(39) + 0.38,
  gust: W(45), lay: W(51) - 0.03, sag: W(58), knock: W(67) + 0.05, knock2: W(67) + 0.3, dust: W(67) + 0.1,
  shut: W(76) + 0.18, bolt: W(77) + 0.05, swing2: W(81), hand2: W(95) - 0.42, quilt: W(110) + 0.0, pause: W(127) - 0.05,
  turn: W(138), who: W(158), shawl: W(166) - 0.12, stop: W(173) + 0.05, cry: W(179), snap: 56.02, burst: 55.86,
};
// ---------------------------------------------------------------- the hour: which night it is, and how light it is (0..1 each)
/** night1 | morning | dusk | night2 | night3 as weights that always add up to 1 */
export function hour(T) {
  const a = sm(3.05, 3.62, T), b = sm(21.15, 22.2, T), c = sm(EV.shut - 0.12, EV.shut + 0.12, T), d = sm(34.24, 34.36, T), e = sm(EV.burst, EV.burst + 0.22, T);
  return { night1: (1 - a) + e, morning: a * (1 - b), dusk: b * (1 - c), night2: c * (1 - d), night3: d * (1 - e) };
}
export const byHour = (o) => (T) => { const h = hour(T); let v = 0; for (const k in h) v += h[k] * o[k]; return v; };
/** How far the window's shutters stand open (1) or are shut (0). */
export const shutters = (T) => (T < 23 ? 1 - sm(EV.shut - 0.42, EV.shut, T) : T < 50 ? 0 : sm(EV.burst - 0.02, EV.burst + 0.16, T));

// ---------------------------------------------------------------- the cradle
const OM = 3.9;
/** Swing angle (radians, + = towards the door). */
export function swing(T) {
  const L = loop(T);
  if (L < 0 && T >= EV.stop && T < EV.snap) return swing3(EV.stop) + 0.004 * Math.sin((T - EV.stop) * 70) * Math.exp(-(T - EV.stop) * 9) + (T > EV.cry ? 0.008 * Math.sin(T * 23) : 0);   // it stops dead, off the vertical
  if (L > -1.0 && L < 3.6) { const t0 = EV.snap - END, u = L - t0, A = 0.23 * sm(0, 1.3, u) * (1 - 0.8 * sm(2.5, 3.5, L)); return swing3(EV.stop) * (1 - sm(0, 0.16, u)) + A * Math.sin(OM * u) * (1 - sm(3.3, 3.6, L)); }
  if (T < 24) return 0.012 * Math.sin(T * 2.1) * sm(3.6, 4.4, T) * (1 - sm(20, 22, T)) + (T > EV.sway ? 0.15 * Math.exp(-(T - EV.sway) * 0.85) * Math.sin(OM * (T - EV.sway)) * sm(EV.sway, EV.sway + 0.2, T) : 0) * (1 - sm(13.0, 13.8, T)) + (T > EV.sag ? 0.05 * Math.exp(-(T - EV.sag) * 1.6) * Math.sin(5 * (T - EV.sag)) : 0);
  return swing3(T);
}
function swing3(T) { return track([[EV.swing2, 0], [EV.swing2 + 1.3, 0.19], [34.0, 0.17], [34.6, 0.17], [EV.pause, 0.16], [EV.pause + 1.6, 0.06], [48.0, 0.07], [49.6, 0.15], [54, 0.16]])(T) * Math.sin(OM * (T - EV.swing2)); }
/** How far the cloth hangs below where it hung on the first night (metres): a hand's width lower every time. */
export const sagAt = (T) => (T > 55 ? lerp(0.27, 0, sm(EV.snap, EV.snap + 0.14, T)) : track([[2.6, 0], [3.0, 0.02], [3.3, 0.02], [3.7, 0], [EV.sag - 0.03, 0], [EV.sag + 0.1, 0.1], [21.2, 0.1], [22.4, 0.12], [34.22, 0.13], [34.36, 0.27]])(T));
/** Something heavy inside (0 empty, 0.25 a baby, 1 far too big). */
export const heavy = (T) => (T < 3.3 ? 0.3 : T < EV.lay ? 0 : T < 21.5 ? 0.25 * sm(EV.lay, EV.lay + 0.2, T) : T < 24 ? 0 : T < 34.3 ? track([[EV.swing2, 0], [EV.swing2 + 0.5, 0.5]])(T) : T < EV.snap ? 1 : lerp(1, 0.3, sm(EV.snap, EV.snap + 0.2, T)));
/** Kicks against the cloth while it cries: 0..1 */
export const kicking = (T) => { const L = loop(T); return (L < 0 ? sm(EV.cry - 0.1, EV.cry + 0.15, T) : 1 - sm(EV.hush - 0.05, EV.hush + 0.3, T)) * (T < 4 || T > 50 ? 1 : 0); };
/** The hand on the rope: 0 not there, 0..1 its fingers close, 1 holding */
export const grip = (T) => (T < 24 ? 0 : T < 34.3 ? sm(EV.hand2, EV.hand2 + 0.75, T) : T < EV.snap - 0.35 ? 1 : 0);
