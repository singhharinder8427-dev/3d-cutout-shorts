// Pure arithmetic: the film's clock (every cue comes from the voice) and small helpers. No three.js, so node can check it.
import WORDS from './words.js';
export { WORDS };
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Smooth keys: track([[T, value], ...])(T). Values may be arrays. */
export const track = (keys) => (t) => {
  const mix = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t));
  return keys[keys.length - 1][1];
};
export const W = (i) => WORDS[i].start, E = (i) => WORDS[i].end, END = WORDS[WORDS.length - 1].end;
export const LEN = +(END + 1.4).toFixed(3);      // 0.45 s on the last picture, then along the quay to the slip of frame 0
