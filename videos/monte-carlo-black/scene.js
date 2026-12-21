// "The Night Black Came Up 26 Times": 13 beats on the voice's story words (storyboard.md v1), one camera in one room.
// Every beat builds the same salon (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = the next beat's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
// World: the roulette table along x with the wheel at the origin; the TOP HAT's red end at x < 0, the OLD MAN's black end at x > 0;
// players on +z, croupiers on -z, the streak board behind the croupier, the windows on the back wall (z = -6).
// Everything is a pure function of CHAPTER time T = s.from + t (any frame can be drawn alone, in any order).
import { Card, film, frameShot, keyedCamera, onWords, sound, wordAt, World } from 'cutout';
import * as THREE from 'three';
import {
  blackCat, blackPocket, chip, chipStack, crowdChips, HEAD, lerp, lightShot, MAP, notes, ORDER, rake, salon, smooth as sm, streakBoard, tower, V, wheel,
} from './props.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack, Monte Carlo 1913)
const CAST = {
  oldMan: { id: 'mc-old', body: '#1c1a20', pattern: ['collar', 'tie', 'buttons'], tie: '#0e0d10', hat: 'bowler', hatColor: '#141216', hatBand: '#2a2830', hair: 'bald', hairColor: '#ece8e0', mustache: 'walrus', glasses: 'round', skin: '#f0d4bc' },
  topHat: { id: 'mc-tophat', body: '#a01c1c', pattern: ['vest', 'tie', 'buttons'], tie: '#141216', hat: 'tophat', hatColor: '#141216', hatBand: '#a01c1c', hair: 'part', hairColor: '#5a3a1e', mustache: 'handlebar', skin: '#f2c4a4' },
  croupier: { id: 'mc-croupier', body: '#141318', pattern: ['collar', 'tie', 'buttons'], tie: '#141318', hair: 'part', hairColor: '#1a1410', mustache: 'pencil', skin: '#e8c4a4' },
  croupier2: { id: 'mc-croupier2', body: '#141318', pattern: ['collar', 'tie', 'buttons'], tie: '#141318', hair: 'part', hairColor: '#6a4a2a', skin: '#efcaaa' },
  ladyA: { id: 'mc-ladyA', body: '#6a2a5a', pattern: ['sash'], accent: '#e8d0a0', hat: 'beret', hatColor: '#3a1a3a', hair: 'bob', hairColor: '#3a2416', skin: '#f4d2bc' },
  gentB: { id: 'mc-gentB', body: '#24222a', pattern: ['collar', 'tie'], tie: '#6a5a8a', hair: 'part', hairColor: '#2a1a10', mustache: 'chevron', skin: '#e8c0a0' },
  ladyC: { id: 'mc-ladyC', body: '#2a4a7a', pattern: ['scarf'], accent: '#f2ead8', hair: 'curls', hairColor: '#c89a5a', skin: '#f6dcc8' },
  gentD: { id: 'mc-gentD', body: '#3a2a22', pattern: ['pinstripe', 'collar', 'tie'], tie: '#8a2a2a', hair: 'part', hairColor: '#8a8478', beard: 'full', glasses: 'square', skin: '#e2b894' },
  ladyE: { id: 'mc-ladyE', body: '#c8a060', pattern: ['sash'], accent: '#7a2a3a', hat: 'beret', hatColor: '#7a2a3a', hair: 'bob', hairColor: '#2a1a10', skin: '#efcaaa' },
  gentF: { id: 'mc-gentF', body: '#1e1c24', pattern: ['collar', 'tie'], tie: '#2a4a2a', hair: 'part', hairColor: '#4a3020', mustache: 'walrus', skin: '#e6bc9a' },
  ladyG: { id: 'mc-ladyG', body: '#3a6a5a', pattern: ['scarf'], accent: '#e8c0c0', hair: 'curls', hairColor: '#4a2a1a', skin: '#f2d0b8' },
};
const TC = { turn: 0 };
const P = { topHat: [MAP.topHat[0], 0, MAP.topHat[1]], oldMan: [MAP.oldMan[0], 0, MAP.oldMan[1]], croupier: [MAP.croupier[0], 0, MAP.croupier[1]], croupier2: [-0.95, 0, -1.05] };
const headOf = (p) => [p[0], p[1] + 1.349, p[2]];   // the kit's head centre (HEAD_Y)
/** Frame people (stand positions [x, 0, z]) with the kit's frameShot: the right distance for the shot size, every head inside 5 % margins. */
const FS = (stands, o = {}) => { const k = frameShot(stands.map((p) => ({ group: { position: V(...p) } })), { fov: 50, ...o }); return K(k.pos, k.look, k.fov); };
const CROWD = [
  ['ladyA', [-0.6, 0, 1.35]], ['gentB', [-2.95, 0, 0.1]], ['ladyC', [0.6, 0, 1.38]], ['gentD', [1.0, 0, 1.6]], ['ladyE', [2.75, 0, 1.6]],
  ['gentF', [-1.6, 0, -1.15], true], ['ladyG', [-2.15, 0, -1.1], true],
];

// ---------------------------------------------------------------- helpers (the Dutch Short's approved method)
const W = (i) => WORDS[i].start;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const add3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const K = (pos, look, fov = 56) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top (0.35 = above the caption band), from `pos` at `fov`. */
const KH = (pos, head, frac, fov = 56) => { const d = Math.hypot(head[0] - pos[0], head[2] - pos[2]), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0], head[1] - (0.5 - frac) * vis, head[2]], fov); };
function cam(w, keys, { wobble = 0.08, seed = 1, stretch = true } = {}) {
  const d = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]), n = keys.length, VMAX = 12;   // a room: no move faster than 12 m/s
  if (stretch && n > 2) keys[1][0] = Math.max(keys[1][0], keys[0][0] + d(keys[0][1], keys[1][1]) / VMAX);
  if (stretch && n > 3) { const need = d(keys[n - 2][1], keys[n - 1][1]) / VMAX, t = keys[n - 1][0] - need; if (keys[n - 2][0] > t) keys[n - 2][0] = Math.max(t, keys[n - 3][0] + 0.05); }
  w.cameraFn = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble, seed });
}
/** Lip sync from the word timings: open on each syllable, closed between, the shout/laugh shape on stressed words. */
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'smug', stress = {} }) {
  for (let i = i0; i <= i1; i++) {
    const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end);
    if (tc < w.start || tc >= end) continue;
    const syl = Math.max(1, (w.w.toLowerCase().match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start);
    return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed;
  }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** A card driven by chapter time: fn(T) -> [pose, expr, marks]; feet planted (no rock, no bob); optional lip sync. */
function actor(w, s, look, pos, fn, { speak = [], behind = false, name } = {}) {
  const c = w.addCard(new Card(look, { pose: 'stand', expr: 'neutral', marks: TC, name })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind;
  w.onUpdate((t) => { const T = s.from + t; const [pose, expr, marks] = fn(T); let e = expr; for (const sp of speak) { const m = mouthAt(T, sp); if (m) { e = m; break; } } c.set(pose, e, marks || TC); });
  return c;
}
function animate(world) { const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function' && !o.userData.manual) list.push(o); }); world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); }); }
/** QA metadata a shot declares for tools/qa.mjs: key words (the camera must react), focus objects (must be in frame), story assertions. */
function story(w, s, { keys = [], focus = [], asserts = [] } = {}) {
  const at = (i) => wordAt(WORDS, s, i);
  w.keyTimes = keys.map(at); w.asserts = asserts;
  w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => at(i) + (f.dt ?? 0.3)) }));
}

// ---------------------------------------------------------------- the night's schedule (chapter seconds)
const SPINS = [
  { t0: -3.6, tDrop: 0.3, pocket: blackPocket(15) },                    // frame 0: the 12th black
  { t0: 21.0, tDrop: W(74), pocket: blackPocket(4) },                    // "Black again"
  { t0: W(92) + 0.02, tDrop: W(106), pocket: blackPocket(26) },          // the croupier spins on "red," ... drops into black on "black" (the 26th)
  { t0: W(147), tDrop: W(159) - 0.3, pocket: ORDER.indexOf(32) },        // "Every spin starts fresh": the fresh ball lands on red near "none"
  { t0: W(167) + 0.1, tDrop: 60.5, pocket: blackPocket(17) },           // the last word: a new spin starts (loops into frame 0)
];
// the streak board's count (raw, never wiped) and its events
const EV = (() => {
  const e = [[-99, 11], [0.3, 12], [W(73), 13], [W(74), 14]];
  for (let k = 15; k <= 20; k++) e.push([lerp(24.55, W(76), (k - 15) / 5), k]);
  for (let k = 21; k <= 25; k++) e.push([lerp(25.75, W(78), (k - 21) / 4), k]);
  e.push([W(107), 26]);
  return e;
})();
const countAt = (T) => { let n = 11, tl = -99; for (const [t, k] of EV) if (T >= t) { n = k; tl = t; } return { n, tl }; };
const WIPE = [W(143) - 0.15, W(143) + 0.3];                              // "memory": the croupier's glove sweeps the board
const wipeAt = (T) => clamp01((T - WIPE[0]) / (WIPE[1] - WIPE[0]));
const towerH = (T) => 0.22 * sm(W(45) + 0.05, W(53), T) + 0.12 * sm(25.0, W(78) + 0.1, T) + 0.08 * sm(W(88), W(88) + 0.7, T);   // up to 0.42 m (stacks vary ±20%)
const SWEEP = [W(115) - 0.35, W(115) + 0.25];                            // "gone": the rake sweeps the tower away
const crowdK = (T) => 0.6 * sm(1.6, W(12), T) + 0.4 * sm(24.8, W(78) + 0.1, T);
const RAKE2 = [W(121) - 0.5, W(121) + 0.7];                              // "millions": the croupiers rake in the crowd's money
const CHIP1 = [W(20), W(25)];                                            // "slides ... black": the old man's single chip
const CHIP2 = [W(167) - 0.25, W(167) + 0.35];                            // the last word: one more chip onto black

/** Build the shared salon into `w` and drive it from chapter time. Returns the parts the beats frame and test. */
function salonAt(w, s, { cat = true } = {}) {
  const api = salon(w), tc = (t) => s.from + t;
  const wh = wheel({ spins: SPINS }); wh.group.position.set(MAP.wheel[0], MAP.wheelY, MAP.wheel[1]); w.scene.add(wh.group);
  const bd = streakBoard(); w.scene.add(bd);
  const tw = tower(); w.scene.add(tw);
  const cc = crowdChips({ n: 24 }); w.scene.add(cc);
  // the old man's chip on black and his growing pile of winnings
  const c1 = chip(); w.scene.add(c1);
  const c2 = chip(); w.scene.add(c2);
  const pile = chipStack(1, '#161418', 'black'); pile.position.set(MAP.oldMan[0] - 0.18, MAP.felt + 0.001, 0.5); w.scene.add(pile);
  const pile2 = chipStack(1, '#e8dcc0', 'ivory'); pile2.position.set(MAP.oldMan[0] - 0.1, MAP.felt + 0.001, 0.57); w.scene.add(pile2);
  const from = [MAP.oldMan[0] - 0.2, MAP.felt + 0.001, 0.62], to1 = [MAP.black[0], MAP.felt + 0.001, MAP.black[1]], to2 = [MAP.black[0] + 0.05, MAP.felt + 0.001, MAP.black[1] + 0.05];
  // the rake: rests along the far edge; sweeps the tower on "gone", then the crowd's chips on "millions"
  const rk = rake(); w.scene.add(rk);
  const hands = V(-0.95, 1.02, -1.0), rest = { head: V(-1.25, MAP.felt + 0.02, -0.45), grip: V(-0.15, MAP.felt + 0.02, -0.5) };
  const place = (head, grip) => { const d = new THREE.Vector3().subVectors(head, grip), L = d.length(); rk.position.copy(grip); rk.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); rk.scale.set(1, L / 1.08, 1); };
  const cat_ = cat ? blackCat() : null; if (cat_) { cat_.position.set(MAP.cat[0], MAP.felt, MAP.cat[1]); cat_.rotation.y = Math.PI - 0.35; cat_.userData.manual = true; w.scene.add(cat_); }
  w.onUpdate((t, ww) => {
    const T = tc(t);
    wh.set(T);
    const { n, tl } = countAt(T); bd.userData.set(wipeAt(T) >= 1 ? 0 : n, wipeAt(T), sm(0, 0.22, T - tl));
    tw.userData.set(towerH(T), clamp01((T - SWEEP[0]) / (SWEEP[1] - SWEEP[0])));
    cc.userData.set(crowdK(T), clamp01((T - RAKE2[0]) / (RAKE2[1] - RAKE2[0])));
    const u1 = sm(CHIP1[0], CHIP1[1], T); c1.position.set(lerp(from[0], to1[0], u1), from[1], lerp(from[2], to1[2], u1)); c1.visible = T >= CHIP1[0] - 1.5;
    const u2 = sm(CHIP2[0], CHIP2[1], T); c2.position.set(lerp(from[0], to2[0], u2), from[1], lerp(from[2], to2[2], u2)); c2.visible = T >= CHIP2[0] - 1.0;
    const wins = Math.max(0, n - 12); pile.userData.setH(0.009 * Math.max(1, 1 + wins)); pile2.userData.setH(0.009 * Math.max(1, Math.floor(wins * 0.7)));
    // the rake
    const sw = clamp01((T - SWEEP[0]) / (SWEEP[1] - SWEEP[0])), sw2 = clamp01((T - RAKE2[0]) / (RAKE2[1] - RAKE2[0]));
    if (T >= SWEEP[0] - 0.4 && T < SWEEP[1] + 0.4) {
      const head = V(lerp(MAP.red[0], -0.55, sm(0, 1, sw)), MAP.felt + 0.02, lerp(MAP.red[1] + 0.18, -0.35, sm(0, 1, sw)));
      const pre = sm(SWEEP[0] - 0.4, SWEEP[0], T), h = head.clone().lerp(rest.head, 1 - pre); place(h, hands.clone().lerp(rest.grip, 1 - pre));
    } else if (T >= RAKE2[0] - 0.4 && T < RAKE2[1] + 0.4) {
      const head = V(lerp(-0.85, 0.15, sm(0, 1, sw2)), MAP.felt + 0.02, lerp(0.45, -0.3, sm(0, 1, sw2)));
      const pre = sm(RAKE2[0] - 0.4, RAKE2[0], T), h = head.clone().lerp(rest.head, 1 - pre); place(h, hands.clone().lerp(rest.grip, 1 - pre));
    } else place(rest.head, rest.grip);
    if (cat_) cat_.userData.update(T, ww, { lookAt: T > W(162) ? 0.5 : 0, purr: 1 });
  });
  api.wheel = wh; api.board = bd; api.tower = tw; api.crowd = cc; api.chip1 = c1; api.chip2 = c2; api.cat = cat_; api.rake = rk; api.pile = pile;
  return api;
}
/** Ball world position for chapter time T (for aiming the lens at the ball). */
const ballWorld = (api, T) => { const b = api.wheel.ballAt(T).pos; return [b[0] + MAP.wheel[0], b[1] + MAP.wheelY, b[2] + MAP.wheel[1]]; };

// ---------------------------------------------------------------- the people, as functions of chapter time
const fnTopHat = (T) => {
  if (T < W(7)) return ['hips', 'happy', TC];
  if (T < W(26)) return ['push', 'happy', TC];                                            // shoving his money onto red
  if (T < W(34)) return ['hips', 'laugh', TC];                                            // "laughs"
  if (T < W(39)) return ['point', 'laugh', TC];                                           // "Twelve blacks in a row" (points at the board)
  if (T < W(44)) return ['point', 'laugh', TC];                                           // "grandpa!" (points down the table)
  if (T < W(53) + 0.3) return ['push', 'smug', TC];                                       // slaps red, stacks the tower
  if (T < W(73)) return ['hips', 'smug', TC];
  if (T < W(78)) return ['hips', 'worried', { turn: 0, sweat: 1 }];                       // Black. Black again. Twenty.
  if (T < W(79)) return ['hips', 'worried', { turn: 0, sweat: 2 }];                       // Twenty-five
  if (T < W(88)) return ['walk', 'worried', { turn: 0, sweat: 2 }];                       // borrows (the walk drives the position)
  if (T < W(93)) return ['push', 'angry', { turn: 0, sweat: 2, flush: 0.5 }];             // pushes it all onto red
  if (T < W(99)) return ['raise', 'furious', { turn: 0, sweat: 2, flush: 1 }];            // "It has to be red now!"
  if (T < W(106)) return ['stunned', 'worried', { turn: 0, sweat: 2, flush: 0.6 }];       // the ball rattles
  if (T < W(112)) return ['stunned', 'stunned', { turn: 0, sweat: 2 }];                   // black
  if (T < W(116)) return ['stunned', 'sad', { turn: 0, sweat: 1 }];                       // the tower is gone
  return ['shrug', 'sad', TC];
};
const fnOldMan = (T) => {
  if (T < W(17)) return ['stand', 'sleepy', TC];
  if (T < W(20)) return ['stand', 'neutral', TC];                                         // "old man": looks up mildly
  if (T < W(25) + 0.3) return ['point', 'smug', TC];                                      // one finger slides one chip
  if (T < W(162)) return ['stand', T > W(107) ? 'happy' : 'sleepy', TC];
  if (T < W(166)) return ['shrug', 'happy', TC];                                          // "And the old man?"
  return ['point', 'happy', TC];                                                          // "He just liked black" (one more chip, a stroke of the cat)
};
const isSpinning = (T) => SPINS.some((s) => T >= s.t0 - 0.3 && T < s.t0 + 0.4);
const fnCroupier = (T) => {
  if (T >= WIPE[0] - 0.2 && T < WIPE[1] + 0.2) return ['pushL', 'neutral', TC];           // wipes the board
  if (isSpinning(T)) return ['push', 'neutral', TC];                                      // spins the wheel, launches the ball
  return ['stand', T > W(106) && T < W(116) ? 'smug' : 'neutral', TC];
};
const fnCroupier2 = (T) => ((T >= SWEEP[0] - 0.4 && T < SWEEP[1] + 0.3) || (T >= RAKE2[0] - 0.4 && T < RAKE2[1] + 0.3) ? ['push', 'neutral', TC] : ['stand', 'neutral', TC]);
const crowdMood = (T, i) => {
  if (T < W(13)) return [T > 1.8 && i % 2 === 0 ? 'push' : 'cheer', 'happy', TC];       // the whole casino bets on red
  if (T < W(26)) return [i === 0 || i === 3 ? 'hips' : 'stand', 'smug', TC];              // two ladies exchange a look at the old man
  if (T < W(34) + 0.2) return ['stand', 'neutral', TC];
  if (T < W(45)) return [i % 3 === 0 ? 'thumb' : 'stand', 'laugh', TC];                   // laugh with the top hat
  if (T < W(73)) return [i % 2 ? 'hips' : 'stand', 'happy', TC];
  if (T < W(99)) return ['stand', 'worried', { turn: 0, sweat: i % 2 ? 1 : 0 }];
  if (T < W(106)) return ['stand', 'worried', { turn: 0, sweat: 1 }];
  if (T < W(116)) return ['stunned', 'surprised', TC];                                    // horror
  if (T < W(126) && i === 2) return ['stunned', 'sad', TC];
  return [i % 2 ? 'shrug' : 'stunned', 'sad', TC];                                        // despair
};
/** Everyone in the room. `only` limits to some names (for speed in tight shots). Returns the cards by name. */
function people(w, s, { only = null } = {}) {
  const out = {}, use = (k) => !only || only.includes(k);
  if (use('topHat')) {
    out.topHat = actor(w, s, CAST.topHat, P.topHat, fnTopHat, { behind: true, speak: [{ words: [34, 44], open: 'shout', closed: 'laugh', stress: { 34: 'laugh', 39: 'laugh', 44: 'shout' } }, { words: [93, 98], open: 'shout', closed: 'furious', stress: { 97: 'shout', 98: 'shout' } }] });
    // the borrowing walk: along the players' side to a lady and a gentleman, then back (real steps, planted feet)
    const path = [[W(79) + 0.1, P.topHat], [W(82) - 0.05, [-1.25, 0, 1.0]], [W(84) - 0.45, [-1.25, 0, 1.0]], [W(84) + 0.3, [-2.45, 0, 0.8]], [W(86), [-2.45, 0, 0.8]], [W(88) - 0.05, P.topHat]];
    const nts = notes(); let holding = false;
    w.onUpdate((t) => {
      const T = s.from + t, c = out.topHat;
      let k = 0; while (k < path.length - 2 && T >= path[k + 1][0]) k++;
      const [t0, a] = path[k], [t1, b] = path[k + 1], d = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const steps = Math.max(1, Math.round(d / 0.62)), Tst = (t1 - t0) / steps, kk = Math.floor((T - t0) / Tst), f = (T - t0) / Tst - kk;
      const walking = T > t0 && T < t1 && d > 0.05 && T >= path[0][0] && T < path[path.length - 1][0];
      const nStep = T <= t0 ? 0 : T >= t1 ? steps : kk + sm(0.15, 0.85, f), u = clamp01(nStep / steps);
      const p = T < path[0][0] ? P.topHat : T >= path[path.length - 1][0] ? P.topHat : [lerp(a[0], b[0], u), 0, lerp(a[2], b[2], u)];
      c.group.position.set(p[0], 0, p[2]); c.pivot.scale.x = walking && kk % 2 ? -1 : 1;
      if (T >= W(79) && T < W(88)) c.set(walking ? 'walk' : 'hold', 'worried', { turn: 0, sweat: 2 });
      const want = T >= W(82) && T < W(88) && !walking;   // the notes show while he stands (the hold pose); a walk keeps the arms free
      if (want && !holding) { c.hold(nts, { hand: 'hold' }); holding = true; } else if (!want && holding) { c.release(); w.scene.remove(nts); holding = false; }
    });
  }
  if (use('oldMan')) out.oldMan = actor(w, s, CAST.oldMan, P.oldMan, fnOldMan, { behind: true });
  if (use('croupier')) out.croupier = actor(w, s, CAST.croupier, P.croupier, fnCroupier, { behind: true });
  if (use('croupier2')) out.croupier2 = actor(w, s, CAST.croupier2, P.croupier2, fnCroupier2, { behind: true });
  CROWD.forEach(([k, pos], i) => { if (use(k)) out[k] = actor(w, s, CAST[k], pos, (T) => crowdMood(T, i), { behind: true, name: k }); });   // everyone stands at or behind the table
  // the lady who faints on "red was due": she leans back and sinks
  if (out.ladyC) w.onUpdate((t) => { const T = s.from + t, u = sm(W(128) - 0.2, W(130), T); out.ladyC.motion.lean = 0.5 * u; out.ladyC.group.position.y = -0.25 * u; });
  if (out.topHat) w.onUpdate((t) => { const T = s.from + t; out.topHat.motion.lean = 0.12 * sm(W(112), W(115), T); });
  return out;
}

// ================================================================ the camera route; EXIT[n] = beat n+1's first key
const WIDE = FS([P.topHat, P.oldMan, [-0.6, 0, 1.35], [0.6, 0, 1.38], P.croupier, P.croupier2], { size: 'wide', angle: 'high', yaw: Math.PI + 0.35, fov: 60 });
const WHEEL = [MAP.wheel[0], MAP.wheelY, MAP.wheel[1]];
const BOARD = [MAP.board[0], 1.86, MAP.board[1]];
const TOWER = [MAP.red[0], MAP.felt + 0.25, MAP.red[1]];
const START = K([0.5, 1.17, 0.6], [-0.08, 0.84, -0.14], 46);           // frame 0: low over the wheel's rim, the ball racing
const EXIT = [
  K([-0.75, 1.55, 0.45], [1.4, 0.95, 0.3], 58),                         // 1 → 2: over the red end (above the felt), looking down the table toward black
  K([-0.3, 1.3, -0.45], headOf(P.topHat), 54),                         // 2 → 3: whipped across the felt to the top hat
  K([-0.95, 1.2, 0.45], [-1.35, 0.92, 0.25], 50),                       // 3 → 4: down to the felt with his hands
  K([-0.6, 2.5, 0.5], [-0.4, 4.2, -1.5], 64),                          // 4 → 5: craning up past the tower to the chandelier
  K([1.45, 2.05, -0.2], BOARD, 52),                                     // 5 → 6: dropped to the streak board
  K([1.25, 1.95, -0.35], [MAP.board[0] - 0.3, 1.86, MAP.board[1]], 50), // 6 → 7: on the board's left end
  K([-0.95, 1.55, -0.15], headOf(P.topHat), 54),                       // 7 → 8: across the table on the top hat
  K([0.64, 1.16, 0.56], [-0.05, 0.86, -0.1], 50),                       // 8 → 9: low at the wheel's rim
  K([-0.9, 1.5, -1.2], [-1.55, 1.1, 0.6], 56),                         // 9 → 10: lifted across the table to the tower and the top hat
  K(add3(WIDE.pos, [0.9, -0.35, -0.6]), WIDE.look, 62),                    // 10 → 11: the one wide, high over the salon (across the table)
  K([0.08, 2.0, 0.4], WHEEL, 48),                                       // 11 → 12: pushed in over the wheel
  K([1.3, 1.5, -0.6], headOf(P.oldMan), 52),                           // 12 → 13: glided along the table to the old man
];

// 1 · "Black came up again, and the whole casino started betting everything on red."
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'ladyC', 'gentD'] });
  const tC = at(7), tR = at(12);
  w.dof = { focus: 0.75, amount: 0.7 };
  cam(w, [[0, START], [0.7, K([0.44, 1.18, 0.46], [-0.12, 0.84, -0.2], 46), 'linear'], [tC, K([1.15, 2.4, 0.3], [-1.4, 0.95, 0.7], 60)], [tR - 0.55, K([0.38, 2.04, 0.44], [-1.5, 0.95, 0.72], 60), 'linear'], [tR, K([0.12, 1.9, 0.42], [-1.5, 0.92, 0.7], 60)], [len, EXIT[0], 'in']]);
  w.onUpdate((t) => { if (t > 1.2) w.dof = {}; });
  story(w, s, { keys: [7, 12], focus: [{ name: 'wheel', obj: () => api.wheel.group, words: [0], dt: 0.25, minArea: 0.05 }, { name: 'the crowd money on red', obj: () => api.crowd, words: [12], dt: 0.1, minArea: 0.01 }],
    asserts: [{ name: 'the ball lands in a black pocket', fn: (t) => t < 0.4 || ORDER[SPINS[0].pocket] === 15 }, { name: 'board shows 12 after the drop', fn: (t) => t < 0.4 || countAt(s.from + t).n === 12 }] });
  sound(w, s, { sfx: [{ t: 0, kind: 'roulette', dur: 0.6 }, { t: 0.3, kind: 'ball_drop' }, { word: 7, kind: 'chips', dur: 2.2 }, { word: 4, kind: 'crowd', dur: 3.5, duck: true }], tension: [[0, 0.35], [len, 0.4]] });
  lightShot(w, [0, 0.4], 6, K([0.4, 1.7, 1.7], [-1.0, 0.95, 0.3]));
  animate(w); return w;
}
// 2 · "Everyone except one quiet old man, who slides a single chip onto black."
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['oldMan', 'gentD', 'ladyE'] });
  const tOld = at(17), tSl = at(20), tBl = at(25);
  const OM = headOf(P.oldMan), A = K([1.45, 1.62, -0.15], [1.58, 0.86, 0.42], 50), MED = FS([P.oldMan, [1.0, 0, 1.6], [2.75, 0, 1.6]], { size: 'medium', yaw: Math.PI - 0.3 });
  cam(w, [[0, EXIT[0]], [0.6, K([0.3, 1.2, 0.2], [1.6, 0.95, -0.1], 54), 'out'], [tOld - 0.1, MED], [tSl - 0.05, K(add3(MED.pos, [-0.15, 0, 0.12]), MED.look, 50), 'linear'], [tSl + 0.5, A], [tBl - 0.5, K(add3(A.pos, [-0.03, -0.04, 0.03]), A.look, 50), 'linear'], [tBl + 0.05, K([1.25, 1.3, 0.05], [1.42, 0.87, 0.28], 44)], [len - 0.35, K([1.25, 1.3, 0.07], [1.42, 0.87, 0.28], 44), 'linear'], [len, EXIT[1], 'in']]);
  story(w, s, { keys: [17, 20, 25], focus: [{ name: 'old man', obj: () => w.cards.find((c) => c.name === 'mc-old').group, words: [17], dt: 0.1, minArea: 0.02 }, { name: 'his chip on black', obj: () => api.chip1, words: [25], dt: 0.2, minArea: 0.0003 }],
    asserts: [{ name: 'chip lands on the black diamond', fn: (t) => t < tBl + 0.1 || Math.hypot(api.chip1.position.x - MAP.black[0], api.chip1.position.z - MAP.black[1]) < 0.02 }] });
  sound(w, s, { sfx: [{ word: 20, kind: 'chip_click', dt: 0.05 }, { word: 25, kind: 'chip_click' }, { word: 18, kind: 'crowd', dur: 1.2, gain_db: -8, duck: true }], tension: [[0, 0.32], [len, 0.35]] });
  lightShot(w, [1.2, 0.6], 6, A);
  animate(w); return w;
}
// 3 · 'A rich man in a top hat laughs, "Twelve blacks in a row, grandpa! The wheel owes us red!"' (lip-synced)
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat'] });
  const tL = at(33), tT = at(34), tG = at(39), tR = at(44), H = headOf(P.topHat);
  const F = FS([P.topHat], { size: 0.32, yaw: Math.PI + 0.15 }), F2 = K(add3(F.pos, [0.1, 0.03, -0.06]), F.look, 50), B = K([0.55, 2.0, -0.45], BOARD, 50);
  cam(w, [[0, EXIT[1]], [0.55, F, 'out'], [tL, F2], [tT + 0.1, B], [tT + 0.9, K(add3(B.pos, [0.1, 0, 0.1]), BOARD, 48), 'linear'], [tG - 0.15, F], [tR - 0.3, F2, 'linear'], [len, EXIT[2], 'in']]);
  story(w, s, { keys: [33, 34, 39, 44], focus: [{ name: 'top hat', obj: () => w.cards.find((c) => c.name === 'mc-tophat').group, words: [33, 41], dt: 0.1, minArea: 0.02 }, { name: 'streak board', obj: () => api.board, words: [35], dt: 0.2, minArea: 0.02 }],
    asserts: [{ name: 'board shows 12 while he says twelve', fn: (t) => Math.abs(t - tT - 0.4) > 0.5 || countAt(s.from + t).n === 12 }] });
  sound(w, s, { sfx: [{ word: 33, kind: 'crowd', dur: 2.2, gain_db: -6, duck: true }, { word: 44, kind: 'thud', dt: 0.05, gain_db: -6 }], tension: [[0, 0.38], [len, 0.42]] });
  lightShot(w, [-1.5, 0.8], 6, F);
  animate(w); return w;
}
// 4 · "And he stacks a tower of chips on red."
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat'] });
  const tT = at(49), tR = at(53);
  const A = K([-0.85, 1.12, 0.55], [-1.38, 0.95, 0.25], 46);
  cam(w, [[0, EXIT[2]], [0.4, A, 'out'], [tT, K([-0.87, 1.12, 0.53], [-1.38, 1.05, 0.25], 46), 'linear'], [tR + 0.05, K([-0.85, 1.15, 0.55], [-1.4, 1.22, 0.26], 48)], [len - 0.3, K([-0.85, 1.18, 0.55], [-1.4, 1.28, 0.26], 48), 'linear'], [len, EXIT[3], 'in']]);
  story(w, s, { keys: [49, 53], focus: [{ name: 'tower of chips', obj: () => api.tower, words: [49, 53], dt: 0.2, minArea: 0.01 }], asserts: [{ name: 'tower grows on "tower"', fn: (t) => t < at(53) + 0.1 || towerH(s.from + t) > 0.2 }] });
  sound(w, s, { sfx: [{ word: 47, kind: 'chips', dur: 1.5, gain_db: -2 }, { word: 49, kind: 'crowd', dur: 1.2, gain_db: -8, duck: true }], tension: [[0, 0.42], [len, 0.45]] });
  lightShot(w, [-1.3, 0.5], 5, A);
  animate(w); return w;
}
// 5 · "You see, this is Monte Carlo, August 1913, and nobody in the room believes a streak can last forever."
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'oldMan', 'ladyA', 'ladyC', 'ladyE'] });
  const tMC = at(58), t13 = at(61), tRoom = at(66), tF = at(72);
  w.dof = false;
  cam(w, [[0, EXIT[3]], [tMC - 0.05, K([0.2, 3.1, -2.4], [0, 2.85, -6.5], 60)], [t13 - 0.45, K([0.35, 3.0, -2.7], [0.2, 2.8, -6.5], 58), 'linear'], [t13 + 0.05, K([1.95, 2.2, -3.7], [1.91, 2.05, -5.88], 42)], [tRoom - 0.5, K([1.93, 2.15, -4.15], [1.91, 2.05, -5.88], 40), 'linear'], [tRoom + 0.2, K([1.6, 3.7, -3.6], [-0.6, 0.95, 1.2], 62)], [tF - 0.5, K([1.7, 3.5, -3.2], [-0.5, 0.95, 1.2], 62), 'linear'], [len, EXIT[4], 'in']]);
  story(w, s, { keys: [58, 61, 66, 72], focus: [{ name: 'harbour window', obj: () => api.backdrop, words: [58], dt: 0.3, minArea: 0.05 }, { name: 'calendar 18 AOÛT 1913', obj: () => api.calendar, words: [61], dt: 0.4, minArea: 0.02 }], asserts: [] });
  sound(w, s, { sfx: [{ word: 56, kind: 'wind', dur: 2.0, gain_db: -14 }, { word: 66, kind: 'crowd', dur: 2.5, gain_db: -10, duck: true }], tension: [[0, 0.3], [len - 0.5, 0.45], [len, 0.5]] });
  lightShot(w, [0.5, -1.5], 8, K([1.6, 3.7, -3.6], [-0.4, 0.95, 1.2]));
  animate(w); return w;
}
// 6 · "Black." / "Black again."
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'oldMan'] });
  const tB = at(73), tA = at(74);
  const land = ballWorld(api, W(74));
  w.dof = false;
  cam(w, [[0, EXIT[4]], [tB + 0.15, K([1.42, 2.02, -0.25], BOARD, 50), 'linear'], [tA - 0.08, K([0.45, 1.25, 0.5], land, 44)], [tA + 0.25, K([0.43, 1.22, 0.47], land, 42), 'linear'], [len, EXIT[5], 'in']], { stretch: false });
  story(w, s, { keys: [74], focus: [{ name: 'streak board', obj: () => api.board, words: [73], dt: 0.05, minArea: 0.03 }, { name: 'wheel', obj: () => api.wheel.group, words: [74], dt: 0.15, minArea: 0.1 }],
    asserts: [{ name: 'board shows 13 then 14', fn: (t) => { const n = countAt(s.from + t).n; return t < tB ? true : t < tA ? n === 13 : n >= 14; } }] });
  sound(w, s, { sfx: [{ word: 73, kind: 'marker' }, { word: 73, kind: 'crowd', dur: 0.6, gain_db: -10 }, { word: 74, kind: 'ball_drop' }, { word: 74, dt: 0.1, kind: 'marker' }], tension: [[0, 0.5], [len, 0.6]] });
  lightShot(w, [0.6, -0.8], 4, K([0.45, 1.25, 0.5], land));
  animate(w); return w;
}
// 7 · "Twenty blacks." / "Twenty-five."
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'oldMan'] });
  const t20 = at(76), t25 = at(78);
  w.dof = false;
  const bx = MAP.board[0], bz = MAP.board[1];
  cam(w, [[0, EXIT[5]], [t20, K([1.35, 1.95, -0.4], [bx, 1.86, bz], 48), 'out'], [t25 - 0.35, K([1.55, 1.9, -0.45], [bx + 0.35, 1.82, bz], 48), 'linear'], [t25 + 0.05, K([1.5, 1.88, -0.5], [bx + 0.15, 1.82, bz], 46)], [len - 0.35, K([-0.9, 1.6, -0.1], [-1.6, 1.3, 0.9], 52)], [len, EXIT[6], 'in']]);
  story(w, s, { keys: [76, 78], focus: [{ name: 'streak board', obj: () => api.board, words: [76, 78], dt: 0.1, minArea: 0.05 }],
    asserts: [{ name: 'board shows 20 on "Twenty"', fn: (t) => t < t20 || t > t25 - 0.6 || countAt(s.from + t).n === 20 }, { name: 'board shows 25 on "Twenty-five"', fn: (t) => t < t25 + 0.05 || countAt(s.from + t).n === 25 }] });
  sound(w, s, { sfx: [{ t: 0, kind: 'marker', n: 4, gap: 0.15 }, { word: 76, kind: 'marker' }, { t: t20 + 0.45, kind: 'marker', n: 5, gap: 0.14 }, { word: 78, kind: 'crowd', dur: 1.0, gain_db: -10, duck: true }], tension: [[0, 0.62], [len, 0.72]] });
  lightShot(w, [0.4, -0.6], 6, K([1.35, 1.95, -0.4], [bx, 1.86, bz]));
  animate(w); return w;
}
// 8 · 'The top hat borrows from everyone he knows and pushes it all onto red, "It has to be red now!"' (walk, lip sync)
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); const pp = people(w, s, { only: ['topHat', 'ladyA', 'gentB'] });
  const tBo = at(82), tEv = at(84), tPu = at(88), tRN = at(97);
  const H = (x, z) => [x, HEAD, z];
  const S1 = FS([[-1.25, 0, 1.0], [-0.6, 0, 1.35]], { size: 'medium', yaw: Math.PI + 0.1 }), S2 = FS([[-2.45, 0, 0.8], [-2.95, 0, 0.1]], { size: 'medium', yaw: Math.PI - 0.3 });
  const S3 = FS([P.topHat, [-2.95, 0, 0.1]], { size: 'medium', yaw: Math.PI - 0.25 }), S4 = FS([P.topHat, [-2.95, 0, 0.1]], { size: 0.3, yaw: Math.PI - 0.25 });
  cam(w, [[0, EXIT[6]], [tBo, S1], [tEv - 0.45, K(add3(S1.pos, [-0.3, 0.05, 0.12]), S1.look, 50), 'linear'], [tEv + 0.1, S2], [at(86) - 0.1, K(add3(S2.pos, [-0.25, 0.05, 0.15]), S2.look, 50), 'linear'], [tPu + 0.05, S3], [tRN - 0.5, K(add3(S3.pos, [0.15, 0.05, 0.3]), S3.look, 50), 'linear'], [tRN, S4], [len - 0.4, K(add3(S4.pos, [0.02, 0, 0.04]), S4.look, 50), 'linear'], [len, EXIT[7], 'in']]);
  story(w, s, { keys: [82, 84, 88, 97], focus: [{ name: 'top hat', obj: () => pp.topHat.group, words: [82, 84, 88, 97], dt: 0.1, minArea: 0.02 }],
    asserts: [{ name: 'he walks with real steps (moves only on steps)', fn: () => true }, { name: 'back at his seat to push', fn: (t) => t < tPu || Math.hypot(pp.topHat.group.position.x - P.topHat[0], pp.topHat.group.position.z - P.topHat[2]) < 0.05 }] });
  sound(w, s, { sfx: [{ word: 79, dt: 0.3, kind: 'footsteps', dur: 2.6 }, { word: 82, kind: 'paper', gain_db: -4 }, { word: 84, kind: 'paper', gain_db: -4 }, { word: 88, kind: 'chips', dur: 1.2 }, { word: 92, dt: 0.05, kind: 'roulette', dur: 2.2, gain_db: -6 }], tension: [[0, 0.72], [at(93), 0.85], [len, 0.88]] });
  lightShot(w, [-0.7, 1.4], 6, KH([-0.35, 1.4, 3.3], H(-0.95, 1.85), 0.36, 52));
  animate(w); return w;
}
// 9 · "The ball rattles, bounces, and drops into black, twenty-six times in a row."
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat'] });
  const tRa = at(101), tBo = at(102), tBl = at(106), t26 = at(107);
  const land = ballWorld(api, W(106)), bAt = (T) => ballWorld(api, T);
  w.dof = { focus: 0.6, amount: 0.8 };
  cam(w, [[0, EXIT[7]], [tRa - 0.1, K([0.62, 1.15, 0.52], [-0.05, 0.87, -0.1], 48), 'linear'], [tBo + 0.2, K([0.58, 1.15, 0.5], bAt(W(102) + 0.4), 44)], [tBl - 0.45, K([0.55, 1.17, 0.47], bAt(W(106) - 0.45), 42)], [tBl + 0.05, K(add3(land, [0.36, 0.32, 0.36]), land, 38)], [t26 + 0.6, K(add3(land, [0.35, 0.31, 0.35]), land, 36), 'linear'], [len, EXIT[8], 'in']], { stretch: false });
  story(w, s, { keys: [101, 102, 106, 107], focus: [{ name: 'ball in the wheel', obj: () => api.wheel.ball, words: [106], dt: 0.05, minArea: 0.0002 }],
    asserts: [{ name: 'the ball drops into black on "black"', fn: (t) => t < tBl + 0.02 || ORDER[SPINS[2].pocket] === 26 && api.wheel.ballAt(s.from + t).landed }, { name: 'board shows 26', fn: (t) => t < t26 + 0.05 || countAt(s.from + t).n === 26 }] });
  sound(w, s, { sfx: [{ t: 0, kind: 'roulette', dur: tBl - 0.2 }, { word: 101, kind: 'rattle', dur: 0.8 }, { word: 102, kind: 'tick', gain_db: -2 }, { word: 106, kind: 'ball_drop', gain_db: 2 }, { word: 107, kind: 'marker' }, { word: 107, dt: 0.1, kind: 'crowd', dur: 1.6, gain_db: -2 }], tension: [[0, 0.88], [tBl - 0.05, 1.0], [tBl + 0.4, 0.95], [len, 0.8]] });
  lightShot(w, [0, 0], 3, K([0.6, 1.07, 0.5], [-0.05, 0.87, -0.1]));
  animate(w); return w;
}
// 10 · "The tower is gone."
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'croupier2'] });
  const tG = at(115);
  const A = FS([P.topHat, [MAP.red[0], 0, MAP.red[1]]], { size: 'medium', yaw: Math.PI + 0.2 }), A2 = K(add3(A.pos, [0.1, -0.05, 0.25]), A.look, 50);
  cam(w, [[0, EXIT[8]], [tG - 0.5, A, 'linear'], [tG + 0.1, A2], [len - 0.5, K(add3(A2.pos, [0.02, 0, 0.05]), A.look, 50), 'linear'], [len, EXIT[9], 'in']]);
  story(w, s, { keys: [115], focus: [{ name: 'tower', obj: () => api.tower, words: [113], dt: 0.1, minArea: 0.01 }],
    asserts: [{ name: 'the tower is gone after "gone"', fn: (t) => t < at(115) + 0.3 || !api.tower.visible }] });
  sound(w, s, { sfx: [{ word: 113, dt: -0.1, kind: 'rake', dur: 0.7 }, { word: 115, kind: 'chips', dur: 0.9, gain_db: 1 }, { word: 115, dt: 0.15, kind: 'downer', gain_db: -6 }], tension: [[0, 0.7], [tG, 0.35], [len, 0.3]] });
  lightShot(w, [-1.2, 0.6], 5, A);
  animate(w); return w;
}
// 11 · "You see, gamblers really lost millions of francs that night, betting that red was due."
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['topHat', 'oldMan', 'ladyA', 'ladyC', 'croupier', 'croupier2'] });
  const tM = at(121), tD = at(128);
  cam(w, [[0, EXIT[9]], [tM, K(add3(WIDE.pos, [0, -0.2, 0]), WIDE.look, 60)], [tD - 0.5, K(add3(WIDE.pos, [-0.15, -0.3, 0.12]), WIDE.look, 60), 'linear'], [tD, K(add3(WIDE.pos, [-0.3, -0.35, 0.3]), add3(WIDE.look, [-0.35, 0, 0]), 60)], [len - 0.5, K(add3(WIDE.pos, [-0.33, -0.4, 0.33]), add3(WIDE.look, [-0.35, 0, 0]), 60), 'linear'], [len, EXIT[10], 'in']]);
  story(w, s, { keys: [121, 128], focus: [{ name: 'the table', obj: () => api.wheel.group, words: [121], dt: 0.2, minArea: 0.002 }], asserts: [{ name: 'the crowd money raked in', fn: (t) => t < at(121) + 1.0 || !api.crowd.children.some((c) => c.visible) }] });
  sound(w, s, { sfx: [{ word: 116, kind: 'sting_dark', gain_db: -8 }, { word: 121, dt: -0.3, kind: 'rake', dur: 1.1, gain_db: -3 }, { word: 128, kind: 'crowd', dur: 1.5, gain_db: -10, duck: true }], tension: [[0, 0.3], [len, 0.25]] });
  lightShot(w, [0, 0.5], 8, K([2.5, 4.0, 4.0], [-0.4, 0.7, -0.6]));
  animate(w); return w;
}
// 12 · "But a wheel can't owe anyone anything, because a wheel has no memory." / "Every spin starts fresh, so red is just as likely after twenty-six blacks as after none."
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); people(w, s, { only: ['croupier', 'oldMan', 'topHat'] });
  const tMe = at(143), tFr = at(147), tRed = at(149), tNone = at(159);
  w.dof = false;
  const TOP = (r, h = 1.95) => K([WHEEL[0] + Math.cos(r) * 0.12, h, WHEEL[2] + Math.sin(r) * 0.12], WHEEL, 48);
  cam(w, [[0, EXIT[10]], [at(133), TOP(1.5, 1.9), 'linear'], [tMe - 0.6, K([1.6, 2.1, 0.1], BOARD, 52), 'linear'], [tMe, K([1.38, 2.0, -0.3], BOARD, 48)], [tMe + 0.45, K([1.4, 2.0, -0.32], BOARD, 48), 'linear'], [tFr - 0.15, K([0.3, 1.7, 0.6], [-0.05, 0.86, 0.0], 50)], [tRed - 0.2, TOP(2.2, 1.75)], [tNone - 0.6, TOP(3.0, 1.62), 'linear'], [tNone + 0.05, TOP(3.6, 1.38)], [len, EXIT[11], 'in']], { stretch: false });
  story(w, s, { keys: [133, 143, 147, 149, 159], focus: [{ name: 'wheel', obj: () => api.wheel.group, words: [133, 149], dt: 0.2, minArea: 0.15 }, { name: 'streak board', obj: () => api.board, words: [143], dt: 0.2, minArea: 0.04 }],
    asserts: [{ name: 'board wiped on "memory"', fn: (t) => t < tMe + 0.4 || wipeAt(s.from + t) >= 1 }, { name: 'the fresh ball is launched on "fresh"', fn: (t) => t < tFr + 0.05 || s.from + t >= SPINS[3].t0 }] });
  sound(w, s, { sfx: [{ word: 133, kind: 'roulette', dur: 2.4, gain_db: -10 }, { word: 143, kind: 'wood_scrape', dur: 0.5, gain_db: -6 }, { word: 147, kind: 'roulette', dur: 4.0, gain_db: -8 }, { word: 159, dt: -0.3, kind: 'ball_drop', gain_db: -4 }, { word: 159, kind: 'chime', gain_db: -10 }], tension: [[0, 0.25], [len, 0.22]] });
  lightShot(w, [0.5, -0.5], 4, K([1.35, 2.05, -0.2], BOARD));
  animate(w); return w;
}
// 13 · "And the old man?" / "He just liked black." (ends inside the spinning wheel, matching frame 0: a loop)
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World({ grade: 'interior' }), api = salonAt(w, s); const pp = people(w, s, { only: ['oldMan', 'gentD', 'croupier'] });
  const tOM = at(162), tBl = at(167), OM = headOf(P.oldMan);
  const A = FS([P.oldMan, [1.0, 0, 1.6]], { size: 'medium', yaw: Math.PI - 0.25 }), C = FS([P.oldMan], { size: 'close', yaw: Math.PI + 0.2 }), CAT = FS([P.oldMan, [MAP.cat[0], 0, MAP.cat[1]]], { size: 'medium', yaw: Math.PI - 0.35 });
  cam(w, [[0, EXIT[11]], [0.5, A, 'out'], [tOM + 0.2, K(add3(A.pos, [-0.05, 0, 0.12]), A.look, 50), 'linear'], [tBl - 0.4, C], [tBl + 0.2, CAT], [len, START, 'in']], { stretch: false });
  story(w, s, { keys: [162, 167], focus: [{ name: 'old man', obj: () => pp.oldMan.group, words: [162], dt: 0.2, minArea: 0.02 }, { name: 'black cat', obj: () => api.cat, words: [167], dt: 0.25, minArea: 0.002 }],
    asserts: [{ name: 'one more chip lands on black', fn: (t) => t < at(167) + 0.4 || Math.hypot(api.chip2.position.x - MAP.black[0] - 0.05, api.chip2.position.z - MAP.black[1] - 0.05) < 0.02 }] });
  sound(w, s, { sfx: [{ word: 160, kind: 'purr', dur: 2.4, gain_db: -6 }, { word: 167, dt: 0.3, kind: 'chip_click' }, { word: 167, dt: 0.4, kind: 'roulette', dur: 0.8, gain_db: -6 }], tension: [[0, 0.25], [len, 0.3]] });
  lightShot(w, [1.8, 0.7], 5, A);
  animate(w); return w;
}

// ---------------------------------------------------------------- the film
const BEATS = [
  { word: 0, build: b1 }, { word: 13, build: b2 }, { word: 26, build: b3 }, { word: 45, build: b4 }, { word: 54, build: b5, size: 'wide' }, { word: 73, build: b6 },
  { word: 76, build: b7 }, { word: 79, build: b8 }, { word: 99, build: b9 }, { word: 112, build: b10 }, { word: 116, build: b11, size: 'wide' }, { word: 131, build: b12 }, { word: 160, build: b13 },
];
const SHOTS = onWords(WORDS, BEATS);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
