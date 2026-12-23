// "The Rope You Should Have Dropped": 15 beats on the voice's story words (storyboard.md), one camera (R) beside one rope, one world (props.js) shared by every beat.
// Every person has ONE timeline in film time (ACT); the camera is ONE smooth curve in film time, so nothing can jump at a join.
import { Card, film, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { armSet, belt, build, CAR, clamp01, dixie, hash, LINES, lerp, RX, sm, TAU, track, V } from './props.js';
import { alt, BELLY, DROP, END, FIRE, FLOOR, hit, LIFT, lift, over, ropeAt, SMASH, sway, trolley, W } from './motion.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast
const tar = (id, skin, o = {}) => ({ id, body: '#f6f4ec', pattern: ['sailor'], hat: 'dixie', hair: 'part', hairColor: '#4a2f1c', skin, ...o });
const fireman = (id, skin, o = {}) => ({ id, body: '#3a4a66', pattern: ['buttons', 'collar', 'belt'], hat: 'helmet', hatColor: '#c8322a', skin, ...o });
const crewman = (id, body, skin, o = {}) => ({ id, body, pattern: ['buttons', 'collar', 'belt'], hat: 'cap', hatColor: '#4a5468', skin, ...o });
const CAST = {
  bud: tar('ar-bud', '#f4ceae', { body: '#5b93dc', hairColor: '#8a4f24' }), bud2: tar('ar-bud2', '#f4ceae', { body: '#5b93dc', hat: null, hairColor: '#8a4f24' }),
  s1: tar('ar-s1', '#e4b391'), s2: tar('ar-s2', '#f6d3b5', { hairColor: '#b07a34' }), m1: tar('ar-m1', '#f0c5a5', { hairColor: '#2f2320' }),
  c1: tar('ar-c1', '#efc5a6'), c2: tar('ar-c2', '#d9a887', { hairColor: '#2a1f1c' }), c3: tar('ar-c3', '#f4d1b3'), c4: tar('ar-c4', '#e6b998', { mustache: 'pencil' }),
  news: { id: 'ar-news', body: '#b9783c', pattern: ['vest', 'collar', 'tie'], tie: '#2f4a6a', hat: 'fedora', hatColor: '#7a6248', hatBand: '#3a2a20', mustache: 'chevron', hairColor: '#4a3020', skin: '#f3ccad' },
  f1: fireman('ar-f1', '#eec1a0', { mustache: 'handlebar', hairColor: '#6a4024' }), f2: fireman('ar-f2', '#f4d1b3'), f3: fireman('ar-f3', '#ddac8b', { mustache: 'walrus', hairColor: '#3a2a22' }), f4: fireman('ar-f4', '#f0c8a7'),
  nav: crewman('ar-nav', '#c9a86a', '#f4ceb0', { hat: null, hair: 'part', hairColor: '#5a3a22', glasses: 'round' }), capt: { id: 'ar-capt', body: '#2f4270', pattern: ['buttons', 'collar', 'tie', 'epaulettes'], tie: '#1c2030', hat: 'captain', hatColor: '#f4f4f0', hairColor: '#8a7a6a', skin: '#eec4a6' },
  rig: crewman('ar-rig', '#d8743a', '#ebbc9b', { mustache: 'walrus', hairColor: '#a0522c' }), eng: crewman('ar-eng', '#5f9a78', '#f6d3b7', { hatColor: '#3a5a4a', glasses: 'round', hairColor: '#3a2a22' }),
  w1: crewman('ar-w1', '#d8b04a', '#e9b797', { beard: 'full', hairColor: '#5a3420' }), w2: crewman('ar-w2', '#c8584a', '#f6d2b3', { hatColor: '#7a2f2a', hairColor: '#c08a3a' }),
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 }, SW = { turn: 0.2, sweat: 2 }, RED = { turn: 0.15, flush: 0.45 }, REDL = { turn: -0.4, flush: 0.4 }, REDR = { turn: 0.4, flush: 0.4 };
const HEAD = 1.349, G = 'go', HULLF = 'hull', LT = DROP + 0.93;

// ---------------------------------------------------------------- lip sync: the quoted words open and close Bud's mouth
const lips = (a, b, open, shut, special = {}) => { const L = []; for (let i = a; i <= b; i++) { const s = WORDS[i].start, e = WORDS[i].end; L.push([s, special[i] || open]); L.push([s + (e - s) * 0.68, shut]); } return L; };
const YELL = lips(129, 136, 'shout', 'yellM', { 131: 'yell', 135: 'yell', 136: 'shout' }), SAY = lips(156, 164, 'talk', 'talkM', { 158: 'talkO', 162: 'talkO', 163: 'talkO' });
const SPIN1 = [18.4, 18.76], SPIN2 = [43.82, 44.2];
/** +1: he hangs left of the rope, -1: right of it; in between he spins round it like a turned card. */
const side = (T) => Math.cos(Math.PI * (sm(...SPIN1, T) - sm(...SPIN2, T)));

// ---------------------------------------------------------------- one timeline per person. at = [[T, x, z, 'go'?]] on the ground (field metres); `y` = a deck in the ship; `line` = on a rope
const ACT = {
  bud: { rope: true, looks: [[0, 'bud'], [W(68), 'bud2']], arms: [[0, 'grip'], [5.12, 'open'], [W(19) - 0.03, 'grip'], [9.72, 'open'], [10.5, 'grip'], [15.25, 'reach'], [16.7, 'grip'], [33.35, 'slump'], [34.25, 'tie'], [W(115), 'pull'], [35.34, 'tie'], [35.75, 'slump'], [36.35, 'grip'], [38.72, 'shake'], [41.12, 'slump'], [42.05, 'grip'], [42.5, 'slump'], [43.2, 'grip'], [45.02, 'rest'], [46.15, 'no'], [47.35, 'no'], [W(164) + 0.06, 'grip']],
    keys: [[0, 'ropeStand', 'back', TC], [LIFT, 'rope', 'back', TC], [18.58, 'rope', 'ouch', TR], [19.12, 'rope', 'scream', TR], [W(68) + 0.1, 'rope', 'stunned', TR], [20.3, 'rope', 'yellM', TR], [20.85, 'rope', 'surprised', TR], [31.6, 'rope', 'worried', SW], [W(107) + 0.02, 'ropeTuck', 'ouch', TR], [33.32, 'ropeSit', 'surprised', TR], [33.75, 'ropeSit', 'worried', TR], [34.25, 'ropeSit', 'yellM', TR], [W(115), 'ropeSit', 'ouch', TR], [35.4, 'ropeSit', 'neutral', TR], [35.66, 'ropeSit', 'happy', TR], [36.38, 'ropeSit', 'surprised', TR], [W(118) - 0.05, 'ropeTuck', 'scream', TR], [SMASH - 0.02, 'ropeTuck', 'howl', TR], [37.95, 'ropeSit', 'scream', TR], [38.35, 'ropeSit', 'stunned', TR], [38.68, 'ropeSit', 'angry', RED], [39.1, 'ropeSit', 'yellM', RED], ...YELL.map(([t, e]) => [t, 'ropeSit', e, RED]), [41.1, 'ropeSit', 'yellM', RED], [41.45, 'ropeSit', 'sad', TR], [41.8, 'ropeSit', 'sleepy', TR], [42.2, 'ropeSit', 'worried', SW], [42.55, 'ropeSit', 'sleepy', TR], [43.15, 'ropeSit', 'surprised', TR], [43.6, 'ropeSit', 'happy', TR], [44.35, 'rope', 'laugh', TR], [44.98, 'stand', 'laugh', TR], [45.35, 'stand', 'worried', SW], [46.05, 'stand', 'sad', TR], ...SAY.map(([t, e]) => [t, 'stand', e, TR]), [W(164) + 0.1, 'stand', 'surprised', TR]].map(([t, p, e, m]) => [t, p === 'stand' ? 'ropeStand' : p, e, m]) },
  s1: { line: 0, arms: [[0, 'up'], [W(50), 'slip']], keys: [[0, 'ropeStand', 'back', TC], [LIFT, 'rope', 'back', TC]], hide: [[W(50) + 0.4, 99]] }, s2: { line: 1, arms: [[0, 'up'], [W(50), 'slip']], keys: [[0, 'ropeStand', 'back', TC], [LIFT, 'ropeB', 'back', TC]], hide: [[W(50) + 0.4, 99]] },
  m1: { line: 2, arms: [[0, 'up'], [DROP, 'reach'], [LT, 'rest'], [W(28) - 0.06, 'hurt']], keys: [[0, 'ropeStand', 'yellM', RED], [W(4), 'ropeStand', 'worried', SW], [LIFT - 0.05, 'rope', 'howl', TC], [5.2, 'rope', 'scream', TL], [DROP - 0.35, 'rope', 'ouch', TL], [DROP, 'ropeB', 'howl', TL], [LT, 'ropeTuck', 'ouch', TL], [LT + 0.32, 'ropeTuck', 'stunned', TL], [W(28) - 0.06, 'ropeTuck', 'bawl', TL]], hide: [[30, 99]] },
  c1: { at: [[0, -2.3, -6.0], [4.5, -2.3, -6.0], [8.05, 0.16, -2.05, G]], keys: [[0, 'heave', 'yellM', REDR], [LIFT, 'cheer', 'howl', TR], [4.5, 'push', 'shout', TR], [8.05, 'push', 'worried', SW], [W(28), 'clutch', 'scream', TR]], hide: [[15, 99]] }, c2: { at: [[0, -3.5, -6.35], [4.7, -3.5, -6.35], [8.3, 1.85, -2.0, G]], keys: [[0, 'heave', 'yell', REDR], [LIFT, 'clutch', 'scream', TR], [4.7, 'push', 'shout', TR], [8.3, 'pushL', 'surprised', TL], [W(28), 'pushL', 'worried', SW]], hide: [[15, 99]] },
  c3: { extra: true, at: [[0, -2.9, -7.6]], keys: [[0, 'heave', 'yellM', TR], [LIFT, 'raise', 'howl', TR], [5, 'point', 'scream', TR]], hide: [[15, 99]] }, c4: { extra: true, at: [[0, -4.4, -7.4]], keys: [[0, 'raise', 'shout', TR], [LIFT, 'clutch', 'howl', TR], [5, 'cheer', 'scream', TR]], hide: [[15, 99]] },
  news: { at: [[0, 3.18, -6.35]], keys: [[0, 'pushL', 'happy', TL], [LIFT + 0.25, 'pushL', 'stunned', TL], [5.2, 'clutch', 'scream', TL]], hide: [[15, 99]] },
  f1: { field: FIRE, at: [[30, -3.6, -3.0], [36.2, -3.6, -3.0], [SMASH - 0.05, -1.25, -1.7, G], [SMASH + 0.25, -1.25, -1.7], [38.3, -2.2, -2.3, G]], keys: [[0, 'push', 'shout', TR], [SMASH - 0.05, 'push', 'howl', TR], [37.6, 'clutch', 'scream', TR]], hide: [[0, 30], [41.5, 99]] }, f2: { field: FIRE, at: [[30, 0.4, -5.2], [36.2, 0.4, -5.2], [SMASH - 0.05, 2.35, -1.75, G], [SMASH + 0.2, 2.35, -1.75], [38.2, 3.3, -2.4, G]], keys: [[0, 'pushL', 'yell', TL], [SMASH - 0.02, 'pushL', 'scream', TL], [37.5, 'cheer', 'howl', TL]], hide: [[0, 30], [41.5, 99]] },
  f3: { extra: true, field: FIRE, at: [[30, -1.9, -5.0]], keys: [[0, 'raise', 'shout', TR], [SMASH, 'clutch', 'howl', TR]], hide: [[0, 30], [41.5, 99]] }, f4: { extra: true, field: FIRE, at: [[30, 3.6, -4.4]], keys: [[0, 'cheer', 'scream', TL], [SMASH, 'headhold', 'howl', TL]], hide: [[0, 30], [41.5, 99]] },
  nav: { y: CAR.floor, behind: true, at: [[0, -0.1, -7.28]], keys: [[0, 'hold', 'worried', TC], [W(77) + 0.42, 'hold', 'stunned', TC], [23.75, 'clutch', 'scream', TC]], hide: [[0, 20], [30, 99]] }, capt: { y: CAR.floor, behind: true, extra: true, at: [[0, -0.86, -8.75]], keys: [[0, 'push', 'angry', TR], [23.4, 'push', 'shout', TR]], hide: [[0, 20], [30, 99]] },
  rig: { y: FLOOR, at: [[0, 0.62, -12.3]], keys: [[0, 'heave', 'worried', SW], [W(83) - 0.02, 'heave', 'howl', RED], [26.35, 'heave', 'yellM', RED]], hide: [[0, 20], [32.5, 99]] },
  eng: { y: FLOOR, at: [[0, 0.66, -4.4]], keys: [[0, 'lift', 'neutral', TR], [W(90) - 0.2, 'raise', 'angry', TR], [W(90) - 0.02, 'lift', 'surprised', TR], [W(91), 'lift', 'stunned', TL], [28.75, 'clutch', 'howl', TC], [40, 'cheer', 'laugh', TL]], hide: [[0, 20], [32.5, 43.2]] },
  w1: { y: FLOOR, at: [[0, -1.2, -3.1]], keys: [[0, 'push', 'worried', TR], [43.4, 'push', 'yellM', RED], [44.5, 'cheer', 'laugh', TR], [47.4, 'clutch', 'surprised', TR], [W(164) + 0.1, 'cheer', 'laugh', TR]], hide: [[0, 43.2]] },
  w2: { y: FLOOR, at: [[0, 0.98, -2.12], [W(160) - 0.2, 0.98, -2.12], [W(160) + 0.12, 0.43, -2.12, G]], keys: [[0, 'pushL', 'yellM', REDL], [44.45, 'pushL', 'laugh', TL], [45.9, 'pushL', 'happy', TL], [W(156), 'pushL', 'neutral', TL], [W(160) - 0.15, 'pushL', 'happy', TL], [W(164) + 0.05, 'shrug', 'smug', TL]], hide: [[0, 43.2]] },
};
/** Times when the lens only passes a person on its way, or holds them at the frame edge on purpose (framing is judged on the held pictures). */
const PASSING = { bud: [[0, 2.45], [4.62, 13.5], [14.5, 16.5], [18.05, 18.9], [20.6, 32.35], [36.2, 36.7], [42.8, 44.75], [48.55, 99]], s1: [[0, 99]], s2: [[0, 2.7], [3.9, 13.6], [14.4, 99]], m1: [[0, 0.9], [1.0, 2.7], [4.0, 6.2], [9.0, 99]], c1: [[0, 8.1], [8.9, 99]], c2: [[0, 99]], news: [[0, 99]], f1: [[0, 99]], f2: [[0, 99]], nav: [[0, 22.9], [23.7, 99]], rig: [[0, 25.2], [26.9, 99]], eng: [[0, 27.75], [29.1, 99]], w1: [[0, 99]], w2: [[0, 47.3], [48.5, 99]] };
const flick = (T, e) => (e === 'cry' && Math.floor(T * 8) % 2 ? 'cry2' : e === 'bawl' && Math.floor(T * 8) % 2 ? 'bawl2' : e);
const keyAt = (L, T) => { let k = L[0]; for (const q of L) if (q[0] <= T) k = q; return k; };
/** Place on the ground or a deck. Between a mark and the next 'go' mark they run or walk with planted steps. */
function whereAt(a, T) {
  let i = 0; while (i + 1 < a.at.length && a.at[i + 1][0] <= T) i++; const p = a.at[i], n = a.at[i + 1]; if (!(n && n[3])) return { x: p[1], z: p[2], step: null };
  const d = Math.hypot(n[1] - p[1], n[2] - p[2]), dur = n[0] - p[0], run = d / dur > 1.4, steps = Math.max(1, Math.round(d / (run ? 0.72 : 0.5))), q = ((T - p[0]) / dur) * steps, k = Math.floor(q), u = Math.min(1, (k + sm(0.08, 0.92, q - k)) / steps);
  return { x: lerp(p[1], n[1], u), z: lerp(p[2], n[2], u), step: k, run, left: n[1] < p[1] };
}
/** World place of a person's feet (the ship's frame), before anyone on a rope is hung from it. */
function spot(name, T) {
  const a = ACT[name], [ox, oz] = over(T);
  if (a.rope) { const y = lift(T), r = ropeAt(T, y + 1.3); return V(r[0] - RX * side(T), y, r[2]); }
  if (a.line !== undefined) { const [x, z] = LINES[a.line], s = sway(T), t0 = name === 'm1' ? DROP : W(50) + 0.12; if (T < t0) return V(x + s[0] * 0.95, 0, z + s[1] * 0.95); if (name === 'm1') { const u = clamp01((T - DROP) / (LT - DROP)); return V(lerp(x, 0.86, u) - (ox - over(DROP)[0]) * 0, alt(DROP) * (1 - u * u) - alt(T) - 0.32 * sm(LT + 0.12, LT + 0.4, T), lerp(z, -1.2, u)); } return V(x + s[0], -4.9 * (T - t0) ** 2, z + s[1]); }
  const p = whereAt(a, T); if (a.y !== undefined) return V(p.x, a.y, p.z); const f = a.field || [0, 0]; return V(p.x + f[0] - ox, -alt(T), p.z + f[1] - oz);
}
function folk(w, api) {
  const C = {};
  for (const name of Object.keys(ACT)) {
    const a = ACT[name], L0 = a.looks ? a.looks[0][1] : name, c = w.addCard(new Card(CAST[L0], { pose: a.keys[0][1], expr: a.keys[0][2], marks: a.keys[0][3], name, contact: a.y !== undefined || !!a.at })); C[name] = c; c.motion.rock = c.motion.bob = 0; c.behind = !!a.behind || !!a.rope || a.line !== undefined;
    const arms = a.arms && armSet(c, CAST[L0], [...new Set(a.arms.map((k) => k[1]))]); c.group.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
    if (a.rope || a.line !== undefined) {                                   // hung from the rope: after the card has turned to the lens, move it so that its fists sit on the rope
      const face = c.face.bind(c); c.face = (cam) => { const T = w.T; face(cam); if (a.line === 2 && T > DROP) return; if (a.rope) { const h = 1.3, y = lift(T), r = ropeAt(T, y + h), loose = T > 45.02 && T < W(164) + 0.06; const o = V((loose ? 0 : RX) * side(T), h, 0).applyEuler(c.group.rotation); if (loose) o.x += RX * side(T); c.group.position.set(r[0] - o.x + (loose ? 0 : 0), r[1] - o.y, r[2] - o.z); if (loose) c.group.position.x = -RX; } };
    }
    w.onUpdate((t, ww) => {
      const T = w.T = ww.from + t; c.group.visible = !(a.hide || []).some(([x, y]) => T >= x && T < y); if (!c.group.visible) return;
      if (a.looks) { const l = CAST[keyAt(a.looks, T)[1]]; if (c.cfg !== l) { c.cfg = l; c.pose = null; } }
      let [, pose, expr, marks] = keyAt(a.keys, T), flip = 1; const p = a.at ? whereAt(a, T) : { step: null };
      if (p.step !== null) { pose = p.run ? (p.step % 2 ? 'runL' : 'run') : pose; if (p.run) flip = p.left ? -1 : 1; }
      if ((pose === 'rope' || pose === 'ropeB') && T > LIFT && (a.line !== undefined || T < 33)) { const f = T < 6 ? 6.5 : a.line !== undefined ? 3.4 : T < 13 ? 3 : 2; pose = Math.floor(T * f + (a.line || 0)) % 2 ? 'rope' : 'ropeB'; }   // legs kicking in the air
      if (a.rope) { const s = side(T); flip = Math.abs(s) < 0.03 ? 0.03 : s; }
      c.pivot.scale.x = flip; c.motion.lean = /^(cry|bawl)/.test(expr) ? 0.03 * Math.sin(T * 25) : expr === 'howl' || expr === 'scream' ? 0.02 * Math.sin(T * 47) : expr === 'laugh' ? 0.024 * Math.sin(T * 21) : 0;
      if (arms) arms(keyAt(a.arms, T)[1]); c.group.position.copy(spot(name, T)); act(name, c, T); c.set(pose, flick(T, expr), marks); c.crying = expr === 'bawl' || expr === 'cry';
      c.extra = !!a.extra || (PASSING[name] || []).some(([x, y]) => T >= x && T < y);
    });
    const hc = c.headCenter.bind(c); c.headCenter = (v = V(0, 0, 0)) => { if (Math.abs(c.motion.lean) < 0.2 && c.group.rotation.x > -0.02) return hc(v); c.group.updateMatrixWorld(true); return v.set(0, HEAD, 0).applyMatrix4(c.pivot.matrixWorld); };
  }
  return C;
}
/** Bits of acting that are not in the tables. */
function act(name, c, T) {
  const g = c.group.position, m = c.motion;
  if (T < LIFT) { if (['s1', 's2', 'm1'].includes(name)) { m.lean = 0.05 * Math.sin(T * 9 + name.charCodeAt(1)); } if (['c1', 'c2', 'c3', 'c4'].includes(name)) m.lean = 0.16 + 0.05 * Math.sin(T * 8 + name.charCodeAt(1)); if (name === 'bud') m.lean = 0.035 * Math.sin(T * 11); }
  else if (name === 'bud') { const s0 = sway(T), s1 = sway(T - 0.15); m.lean += T < 43 ? Math.max(-0.22, Math.min(0.22, (s1[0] - s0[0]) * 0.55)) : 0; if (T > W(115) && T < 35.34) m.lean += 0.05 * Math.sin(T * 40); if (T > 38.72 && T < 41.12) m.lean += 0.045 * Math.sin(T * 34); if (T > 44.98 && T < 46) m.lean += 0.05 * Math.sin(T * 26) * (1 - sm(45.2, 46, T)); if (T > W(156) && T < W(159)) m.lean += 0.06 * Math.sin((T - W(156)) * 20); if (T > W(160) - 0.1 && T < W(164)) m.lean += 0.12 * sm(W(160) - 0.1, W(160) + 0.12, T) * (1 - sm(W(164) - 0.1, W(164) + 0.06, T)); }
  if (name === 'm1' && T > LT) { const u = T - LT; m.lean = -1.35 * sm(0, 0.12, u) * (1 - sm(0.22, 0.5, u)) - 0.12 * sm(0.5, 0.6, u) + (T > W(28) ? 0.05 * Math.sin(T * 27) : 0); }
  if (name === 'c1' && T > 8.05) m.lean = -0.16; if (name === 'c2' && T > 8.3) m.lean = 0.16;
  if (name === 'rig') { const u = sm(W(83) - 0.1, W(86), T); g.y -= 0.0 * u; m.lean = 0.02 * Math.sin(T * 31) * (0.4 + u); }
  if (name === 'eng') { const t = W(98); if (T > t && T < 31.5) m.lean += 0.12 * sm(t, t + 0.4, T); }
  if (name === 'w1' && T > 43.2 && T < 44.45) m.lean = 0.12 * Math.sin(T * 17); if (name === 'w2' && T > 43.2 && T < 44.6) m.lean = -0.08 + 0.06 * Math.sin(T * 17);
  if (name.startsWith('f') && T > SMASH && T < 37.7) m.lean += (name === 'f2' ? -1 : 1) * 0.3 * Math.sin(clamp01((T - SMASH) / 0.5) * Math.PI);
  if (name === 'news' && T < 5) m.lean = 0.03 * Math.sin(T * 14);
}

// ================================================================ the camera: one smooth curve through [T, position, look point, lens]
const KH = (pos, head, frac, fov = 56, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return [pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov]; };
const BL = [-RX, HEAD, 0], BR = [RX, HEAD, 0], FZ = -1.75, BF = [-RX, FLOOR + HEAD, FZ], FIST = (y, z) => [[0.3, y + 1.56, z + 1.0], [0.04, y + 1.27, z], 50], K0 = FIST(0, 0), K9 = FIST(FLOOR, FZ), gy = (T, h) => -alt(T) + h;
const R = [
  [0, ...K0], [0.5, [0.42, 1.52, 1.16], [0.03, 1.4, 0], 51], [W(4) + 0.06, [0.95, 1.3, 2.3], [0.1, 6.5, -4], 58], [W(5) + 0.24, [1.35, 1.15, 3.2], [0, 15, -16], 62], [2.08, [1.4, 1.15, 3.4], [0, 14, -15], 62], [W(8) + 0.12, ...KH([1.05, 1.6, 4.6], [0.33, HEAD, 0], 0.42, 58)], [3.02, ...KH([1.05, 1.55, 4.55], [0.33, HEAD, 0], 0.42, 58)], [LIFT, ...KH([0.95, 1.35, 4.15], [0.33, HEAD, 0], 0.42, 59)], [4.12, ...KH([1.1, 1.0, 4.5], [0.3, HEAD, 0], 0.4, 60)],
  [W(16) + 0.04, [0.42, 3.15, 2.0], [-0.28, 0.3, -0.35], 58], [5.3, [0.36, 3.05, 1.85], [-0.25, 0.4, -0.35], 58], [W(19) + 0.02, [0.42, 1.72, 1.2], [-0.02, 1.33, 0], 50], [W(20) + 0.2, [0.46, 1.66, 1.12], [-0.02, 1.34, 0], 50],
  [DROP - 0.08, ...KH([0.72, 1.3, 2.7], [0.4, HEAD, -1.45], 0.42, 57)], [DROP + 0.12, ...KH([0.82, 0.95, 2.75], [0.45, HEAD - 0.3, -1.4], 0.44, 57)], [LT + 0.02, [1.7, gy(LT, 2.6), 3.2], [1.22, gy(LT, 0.55), -1.2], 58], [W(28) + 0.02, [1.6, gy(W(28), 2.3), 2.2], [0.86, gy(W(28), 0.75), -1.2], 58], [8.95, [1.5, gy(8.95, 3.6), 1.9], [0.86, gy(8.95, 0.6), -1.2], 58],
  [W(33) + 0.02, [0.5, 1.7, 1.2], [-0.02, 1.32, 0], 50], [10.5, [0.44, 1.64, 1.08], [-0.02, 1.32, 0], 50], [11.35, [0.5, 2.6, 1.7], [-0.1, 0.9, -0.2], 56], [W(40) + 0.02, [0.34, 3.7, 1.5], [-0.12, -12, -3.6], 62], [W(43) + 0.1, [0.42, 3.85, 1.6], [-0.1, -12, -3.4], 62],
  [W(45) + 0.05, [0.0, 2.0, 6.0], [-0.14, 1.2, 0], 60], [14.2, [0.1, 1.95, 5.7], [-0.14, 1.2, 0], 60], [W(50) - 0.02, [1.42, 2.12, 0.92], [1.21, 1.9, -0.18], 52], [15.14, [1.42, 2.3, 0.62], [1.2, 2.07, -0.18], 48], [15.33, [1.42, 2.32, 0.62], [1.18, 2.08, -0.18], 48], [W(53) + 0.24, [1.35, 2.0, 1.9], [0.75, -0.5, -0.7], 58], [16.05, [1.2, 1.7, 2.6], [0.6, -1.4, -0.7], 58],
  [W(58), ...KH([0.75, 1.5, 3.4], BL, 0.45, 58, 0.25)], [W(60) + 0.1, ...KH([0.95, 1.15, 4.8], BL, 0.47, 60, 0.2)], [W(62), ...KH([0.95, 1.3, 4.0], [-0.1, HEAD, 0], 0.44, 58)], [W(65) + 0.04, ...KH([0.95, 1.5, 2.15], BR, 0.42, 55, -0.1)], [W(68) - 0.1, ...KH([0.85, 1.5, 1.85], BR, 0.42, 54, -0.08)], [20.32, ...KH([0.95, 1.6, 2.0], BR, 0.42, 55, -0.08)],
  [W(72) - 0.02, [0.98, 0.75, 1.35], [0.4, -113, -60], 60], [21.58, [1.06, 0.85, 1.25], [0.5, -118, -60], 59], [22.05, [1.3, 9.5, 1.6], [0.9, 10.5, -7], 58], [22.5, [0.5, 21.5, -2.4], [0.1, 24.2, -7], 58], [W(77) - 0.02, [0.06, 25.28, -5.45], [-0.06, 24.27, -6.9], 58], [23.72, [0.02, 25.26, -5.5], [-0.05, 24.29, -6.9], 57],
  [24.12, [0.6, 25.12, -6.95], [0.42, 25.3, -10], 58], [24.5, [0.4, 26.0, -8.95], [0.4, 28.4, -11.6], 60], [W(81), [0.2, 27.85, -8.4], [0.45, 28.2, -12.3], 60], [W(83), [0.12, 27.7, -8.9], [0.52, 27.72, -12.3], 58], [W(86) + 0.1, [0.1, 27.65, -9.15], [0.54, 27.66, -12.3], 57],
  [27.36, [-0.3, 27.95, -4.6], [0.2, 28.1, -12], 58], [W(90) - 0.05, [0.4, 28.15, -1.45], [0.62, 27.98, -4.4], 57], [28.75, [0.42, 28.15, -1.25], [0.62, 27.96, -4.4], 57], [29.4, [-0.72, 28.5, -0.1], [0.3, 26.9, -2.6], 60], [W(99), [0.2, 28.55, 1.12], [0.28, 14, -1.2], 60], [30.85, [0.25, 27.7, 1.05], [0.3, 12, -0.9], 60],
  [31.32, [0.5, 24.4, 0.95], [0.4, 0, -0.8], 60], [W(104) + 0.08, [1.0, 13, 1.7], [0.5, -2, -0.7], 60], [32.38, ...KH([1.15, 3.2, 2.5], BR, 0.4, 58)], [W(107) + 0.1, ...KH([1.05, 1.45, 2.75], BR, 0.33, 57, -0.1)], [W(110), ...KH([0.95, 1.2, 2.45], BR, 0.31, 56, -0.1)], [W(115), ...KH([0.8, 1.3, 2.0], BR, 0.3, 55, -0.06)], [35.75, ...KH([0.85, 1.4, 1.85], BR, 0.34, 55, -0.06)], [36.2, ...KH([1.0, 1.75, 2.5], BR, 0.38, 57, -0.06)],
  [W(118), [1.6, 2.5, 4.3], [0.35, -0.4, 0], 62], [SMASH + 0.04, [2.1, 1.1, 5.0], [0.4, -0.75, 0], 64], [37.7, [2.0, 1.2, 4.9], [0.45, -0.5, 0], 63], [W(124) + 0.12, [1.7, 2.0, 3.9], [0.45, 0.75, 0], 60],
  [38.98, ...KH([1.15, 3.0, 2.2], BR, 0.42, 57)], [W(131), ...KH([0.8, 2.75, 1.6], BR, 0.41, 55)], [40.4, ...KH([0.75, 2.8, 1.6], BR, 0.41, 55)], [W(136) + 0.05, ...KH([0.95, 3.0, 1.95], BR, 0.42, 56)],
  [W(140), [1.6, 2.4, 6.0], [0.45, 1.5, 0], 60], [42.3, [2.1, 2.6, 6.3], [0.4, 1.6, 0], 60], [42.85, [1.75, 2.9, 5.4], [0.35, 1.9, 0], 60], [43.12, [1.2, 11, 3.0], [0.1, 18, -0.5], 60], [43.42, [0.5, 23.6, 1.1], [-0.2, 28.2, -1.7], 60], [43.7, [-0.1, 27.7, 1.3], [-0.15, 27.6, -2.6], 62], [44.02, [-0.05, 28.0, 1.95], [-0.15, 27.55, -2.6], 62], [W(149), [0.12, 28.1, 2.05], [-0.15, 27.55, -0.8], 60],
  [44.95, ...KH([-0.1, 28.05, 1.3], BF, 0.42, 57, 0.15)], [W(150) + 0.1, ...KH([-0.2, 28.0, 1.0], BF, 0.42, 56, 0.08)], [W(156), ...KH([-0.22, 27.95, 0.3], BF, 0.42, 54, 0.05)], [W(157) + 0.06, ...KH([-0.25, 27.92, 0.12], BF, 0.42, 53, 0.05)], [W(160) + 0.08, ...KH([0.1, 27.98, 1.5], BF, 0.42, 58, 0.62)], [W(162), ...KH([0.12, 27.98, 1.35], BF, 0.42, 57, 0.56)], [W(164) + 0.1, [0.34, 28.05, -0.45], [0.02, 27.78, FZ], 52], [49.15, [K9[0][0] + 0.03, K9[0][1] + 0.03, K9[0][2] + 0.1], K9[1], 50], [END, ...K9],
];
/** Monotone cubic through the keys: position, heading, tilt, lens and focus never overshoot and never stop dead in between. */
const CURVE = (() => {
  const t = R.map((k) => k[0]); for (let i = 1; i < t.length; i++) if (!(t[i] > t[i - 1] + 0.02)) throw new Error(`camera keys out of order at ${i}: ${t[i - 1]} ${t[i]}`);
  let py = null; const ch = R.map(([, p, l, f]) => { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2]; let y = Math.atan2(dx, -dz); if (py !== null) { while (y - py > Math.PI) y -= TAU; while (y - py < -Math.PI) y += TAU; } py = y; return [...p, y, Math.atan2(dy, Math.hypot(dx, dz)), f, Math.log(Math.min(40, Math.hypot(dx, dy, dz)))]; }), n = t.length, C = ch[0].length, h = [], D = [], m = ch.map(() => []);
  for (let i = 0; i < n - 1; i++) { h[i] = t[i + 1] - t[i]; D[i] = ch[i].map((v, c) => (ch[i + 1][c] - v) / h[i]); }
  for (let c = 0; c < C; c++) for (let i = 0; i < n; i++) { if (i === 0 || i === n - 1) { m[i][c] = i ? D[n - 2][c] : D[0][c]; continue; } const a = D[i - 1][c], b = D[i][c]; if (a * b <= 0) m[i][c] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i][c] = (w1 + w2) / (w1 / a + w2 / b); } }
  return (T) => { T = Math.min(t[n - 1], Math.max(t[0], T)); let i = 0; while (i < n - 2 && t[i + 1] <= T) i++; const u = (T - t[i]) / h[i], u2 = u * u, u3 = u2 * u; return ch[i].map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h[i] * m[i][c] + (-2 * u3 + 3 * u2) * ch[i + 1][c] + (u3 - u2) * h[i] * m[i + 1][c]); };
})();
/** The lens rides with the swinging rope while it is beside Bud. */
const ride = (T, y) => { if (T < 0.0 || T > 44.4) return [0, 0]; const k = 0.85 * clamp01((24 - y) / 24) * (y < -2 ? clamp01(1 + (y + 2) / 3) : 1) * (T > 41.15 && T < 43.3 ? lerp(1, 0.42, sm(41.15, 41.6, T) * (1 - sm(42.9, 43.3, T))) : 1) * (T > 36.2 && T < 38.9 ? 0.45 : 1), s = sway(T); return T < LIFT ? [0, 0] : [s[0] * k * sm(LIFT, LIFT + 0.5, T), s[1] * k * sm(LIFT, LIFT + 0.5, T)]; };
const camAt = (T) => { const [x, y, z, yaw, tilt, fov, f] = CURVE(T), r = ride(T, y); return { pos: V(x + r[0], y, z + r[1]), yaw, tilt, fov, focus: Math.exp(f) }; };
const shakeAt = (T) => (T < LIFT ? 0.006 + 0.005 * Math.sin(T * 5) : 0) + hit(T, LIFT, 0.035, 5) + hit(T, LT, 0.03) + hit(T, SMASH, 0.06, 6) + hit(T, W(98), 0.014, 3) + hit(T, 44.98, 0.015) + hit(T, W(164) + 0.04, 0.012);
const lensFn = (from) => (t, c) => { const T = from + t, k = camAt(T), a = shakeAt(T), wv = (f, p) => Math.sin(T * f * TAU + p), g = T > 9 && T < 24 ? 0.0035 : 0.0022; c.position.copy(k.pos); c.position.y += a * Math.sin(T * 71); c.position.x += a * 0.7 * Math.sin(T * 59); c.up.set(0, 1, 0); c.lookAt(c.position.x + Math.sin(k.yaw) * Math.cos(k.tilt), c.position.y + Math.sin(k.tilt), c.position.z - Math.cos(k.yaw) * Math.cos(k.tilt)); c.rotateX(g * (0.6 * wv(0.31, 0.4) + 0.4 * wv(0.83, 2.1))); c.rotateY(g * (0.6 * wv(0.27, 1.7) + 0.4 * wv(0.71, 0.2))); if (c.fov !== k.fov) { c.fov = k.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); };

// ================================================================ the things that carry the story
function props(w, api, C) {
  // three white caps: two drift down on the wind, one is blown off Bud's head
  const caps = [0, 1, 2].map(() => { const c = dixie(); w.scene.add(c); return c; }); api.caps = caps;
  api.late.push((T) => { [0, 1].forEach((i) => { const t0 = W(50) + 0.3 + i * 0.1, u = T - t0, c = caps[i]; c.visible = u > 0 && u < 3.4; const fall = 1.0 * u + 0.35 * u * u; c.position.set((i ? 0.3 : 0.98) - 0.12 * u + 0.24 * Math.sin(u * 2.6 + i * 2), (i ? 0.35 : 0.95) - fall, -1.3 - 0.6 * i - 0.6 * u + 0.16 * Math.sin(u * 2.1 + i)); c.rotation.set(0.5 * Math.sin(u * 2.6 + i * 2), u * 2.2 + i, 0.6 * Math.cos(u * 2.6 + i * 2)); });
    const u = T - W(68), c = caps[2]; c.visible = u > 0 && u < 2.2; const r = ropeAt(W(68), HEAD); c.position.set(r[0] + RX + 0.2 * u + 1.5 * u * u, HEAD + 0.2 + 1.1 * u - 0.55 * u * u, -0.12 - 0.8 * u - 3.0 * u * u); c.rotation.set(-2.6 * u, 1.6 * u, -3.4 * u); });
  // the rope round Bud's waist
  const b = belt(C.bud); api.late.push((T) => { b.visible = T > W(115) - 0.02 && T < 45.02; });
  // the engineer's spanner
  const g = new THREE.Group(), sp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10).translate(0, 0.12, 0), new THREE.MeshStandardMaterial({ color: '#8d97a6', metalness: 0.4, roughness: 0.35 })), jaw = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 16, 4.4).translate(0, 0.33, 0), sp.material); g.add(sp, jaw); C.eng.hold(g, { hand: 'lift', rot: [0, 0, -0.35] }); const f = C.eng.fists; api.late.push((T) => { const on = T < 28.72 && T > W(90) - 0.03 || T < W(90) - 0.2; g.visible = on; f.forEach((q) => { q.visible = on; }); g.rotation.z = -0.8 - 0.5 * hit(T, W(90) - 0.02, 1, 9) * Math.abs(Math.sin((T - W(90)) * 22)); });
  // the firemen's round net runs in under him
  api.late.push((T) => { const u = sm(36.2, SMASH - 0.05, T), n = api.net; n.position.set(FIRE[0] + lerp(-1.9, 0.55, u), 1.02 + 0.03 * Math.sin(T * 20) - 0.95 * sm(SMASH + 0.15, SMASH + 0.5, T), FIRE[1] - lerp(3.9, 1.95, u)); n.rotation.set(0.1, 0, 0.1 * Math.sin(T * 9)); });
  // tears for the man with the broken arm
  { const n = 10, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#a6e4ff', fog: false }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.raycast = () => {}; C.m1.pivot.add(m); api.late.push((T) => { m.visible = T > W(28) && T < 12; for (let i = 0; i < n; i++) { const v = (T / 0.7 + i / n) % 1, sd = i % 2 ? 1 : -1, k = Math.min(1, v * 7) * Math.min(1, (1 - v) * 5); mx.compose(V(sd * (0.15 + v * 0.3), 1.36 + 0.8 * v - 2.3 * v * v, 0.1), q, V(k, k, k)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); }
}
let SHARED = null;
function shared() { if (SHARED) return SHARED; const w = new World(); w.T = 0; const api = build(w), C = folk(w, api); props(w, api, C); w.scene.clear = () => w.scene; SHARED = { w, api, C }; return SHARED; }
/** Every beat looks at the same world through its own stretch of film time. */
function world(s) {
  const S = shared(), w = new World(); w.scene = S.w.scene; w.camera = S.w.camera; w.sun = S.w.sun; w.cards = S.w.cards.slice(); w.from = s.from; w.api = S.api; w.cameraFn = lensFn(s.from); w.dof = { amount: 1 };
  w.onUpdate((t) => { const T = S.w.T = s.from + t, f = camAt(T).focus; w.dof.focus = f; w.dof.amount = f > 12 ? 0.25 : 1; S.api.early(T); }); for (const f of S.w.updaters) w.onUpdate(f); w.onUpdate((t) => { for (const f of S.api.late) f(s.from + t, w); });
  return w;
}
/** Every change of place or visibility that happens inside the picture, by arithmetic: [name, time, what]. */
function pops() {
  const out = [], seen = (T, p) => { const k = camAt(T), d = V(p.x, p.y + 0.9, p.z).sub(k.pos), f = V(Math.sin(k.yaw) * Math.cos(k.tilt), Math.sin(k.tilt), -Math.cos(k.yaw) * Math.cos(k.tilt)), r = V(Math.cos(k.yaw), 0, Math.sin(k.yaw)), u = new THREE.Vector3().crossVectors(r, f), z = d.dot(f), h = z * Math.tan(k.fov * Math.PI / 360); return z > 0.2 && z < 90 && Math.abs(d.dot(r)) < h * 0.5625 + 0.35 && Math.abs(d.dot(u)) < h + 0.9; };
  for (const [n, a] of Object.entries(ACT)) { const vis = (T) => !(a.hide || []).some(([x, y]) => T >= x && T < y), e = 0.004, inShip = a.y !== undefined, shut = (T) => { const y = camAt(T).pos.y; return inShip && (y < 21); };
    for (const T of (a.hide || []).flat()) if (T > 0.05 && T < END && vis(T - e) !== vis(T + e) && seen(T, spot(n, T + (vis(T + e) ? e : -e))) && !shut(T)) out.push([n, +T.toFixed(2), vis(T + e) ? 'appears' : 'vanishes']);
    for (let T = 0.02; T < END; T += 0.02) { if (!vis(T) || !vis(T - 0.02)) continue; const p = spot(n, T), q = spot(n, T - 0.02); if (Math.hypot(p.x - q.x, p.z - q.z) > 0.5 && p.distanceTo(q) < 1e3 && !a.rope && !(a.at && !inShip && alt(T) > 40) && seen(T, p)) out.push([n, +T.toFixed(2), 'jumps']); } }
  return out;
}
let POPS = null;
/** story(world, shot, { keys, focus, asserts }): key words, things that must be in the picture, statements that must stay true. */
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); POPS ||= pops(); for (const [n, T, what] of POPS) if (T >= s.from && T < s.to) asserts.push({ name: `${n} ${what} in the picture at ${T} s`, fn: () => false }); asserts.push({ name: 'the lens passes the hull only through the hatch or the ladder', fn: (T) => { const p = camAt(T).pos; return Math.abs(p.y - BELLY) > 0.7 || (p.z < -5.4 && p.y < 26) || Math.hypot(p.x, p.z) < 1.2 || (Math.abs(p.x - 0.35) < 0.5 && p.z > -10.4 && p.z < -8.6); } }); w.keyTimes = keys.map(at); w.asserts = asserts.map((a) => ({ name: a.name, fn: (t) => a.fn(s.from + t) })); w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: f.words.map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.15))) })); return w; };
const F = (name, obj, wordsAt, minArea = 0.04, dt) => ({ name, obj, words: wordsAt, minArea, dt });
const card = (n) => () => SHARED.C[n].mesh, vis = (n) => SHARED.C[n].group.visible;

function b1(s) {
  return story(world(s), s, { keys: [4, 8, 11], focus: [F('Bud', card('bud'), [8, 11], 0.08)], asserts: [{ name: 'his face stays hidden', fn: () => SHARED.C.bud.expr === 'back' }] });
}
function b2(s) {
  return story(world(s), s, { keys: [16, 19], focus: [F('Bud', card('bud'), [16, 19], 0.08)], asserts: [{ name: 'his face stays hidden', fn: () => SHARED.C.bud.expr === 'back' }] });
}
function b3(s) {
  return story(world(s), s, { keys: [23, 28], focus: [F('the man who lets go', card('m1'), [23, 26, 28], 0.03)] });
}
function b4(s) {
  return story(world(s), s, { keys: [33, 40], focus: [F('Bud', card('bud'), [33], 0.08)] });
}
function b5(s) {
  return story(world(s), s, { keys: [45, 50, 52], focus: [F('his hands on the peg', () => SHARED.api.pegs[1], [48], 0.008, 0.4), F('the caps', () => SHARED.api.caps[0], [52], 0.005, 0.15)], asserts: [{ name: 'nobody is seen falling', fn: (T) => T < W(50) + 0.5 || (!vis('s1') && !vis('s2')) }] });
}
function b6(s) {
  return story(world(s), s, { keys: [58, 60], focus: [F('Bud', card('bud'), [58, 60], 0.04)] });
}
function b7(s) {
  return story(world(s), s, { keys: [65], focus: [F('Bud', card('bud'), [65, 68], 0.15)], asserts: [{ name: 'face shown from "Bud" on', fn: (T) => T < W(65) || SHARED.C.bud.expr !== 'back' }] });
}
function b8(s) {
  return story(world(s), s, { keys: [72, 77], focus: [F('the roof', () => SHARED.api.roof, [72], 0.04, 0.2), F('navigator', card('nav'), [77], 0.05, 0.3)] });
}
function b9(s) {
  return story(world(s), s, { keys: [81, 83], focus: [F('rigger', card('rig'), [83, 85], 0.05), F('gas cell', () => SHARED.api.cell, [83], 0.2)] });
}
function b10(s) {
  return story(world(s), s, { keys: [90, 99], focus: [F('engineer', card('eng'), [90, 91], 0.08), F('the 40 tons board', () => SHARED.api.board, [91], 0.04)] });
}
function b11(s) {
  return story(world(s), s, { keys: [104, 107, 115], focus: [F('Bud', card('bud'), [107, 110, 115], 0.1), F('the peg', () => SHARED.api.seat, [110], 0.004)] });
}
function b12(s) {
  return story(world(s), s, { keys: [118, 120], focus: [F('Bud', card('bud'), [120, 124], 0.05), F('crates', () => SHARED.api.crates[2], [120], 0.004, 0.05)] });
}
function b13(s) {
  return story(world(s), s, { keys: [127, 131], focus: [F('Bud', card('bud'), [129, 131, 134], 0.15)] });
}
function b14(s) {
  return story(world(s), s, { keys: [140, 146, 149], focus: [F('Bud', card('bud'), [140, 142], 0.02), F('winch man', card('w1'), [147], 0.02), F('Bud inside', card('bud'), [149], 0.06, 0.3)] });
}
function b15(s) {
  return story(world(s), s, { keys: [156, 160, 164], focus: [F('Bud', card('bud'), [152, 157, 161], 0.12), F('winch man', card('w2'), [161], 0.05)] });
}
const BEATS = [[0, b1, 'wide'], [15, b2, 'wide'], [21, b3, 'wide'], [31, b4, 'wide'], [44, b5, 'wide'], [56, b6, 'wide'], [61, b7], [71, b8, 'wide'], [78, b9], [87, b10, 'wide'], [103, b11, 'wide'], [118, b12, 'wide'], [125, b13], [137, b14, 'wide'], [150, b15]].map(([word, fn, size]) => ({ word, size, fn }));
const SHOTS = onWords(WORDS, BEATS, { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.fn(s) })) });
