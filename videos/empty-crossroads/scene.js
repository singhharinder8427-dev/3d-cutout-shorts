// "Why Cars Keep Crashing at an Empty Crossroads": 16 beats on the voice's story words (storyboard.md v1), one camera round one crossroads.
// Every beat builds the same fields (props.js) at the same coordinates; each beat's camera starts exactly where the last one ended
// (EXIT[n] = beat n+1's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { blendKeepAlpha, Card, film, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { barrier, bendZ, bigThumb, burstPumpkin, binoculars, bossCorner, broom, CAB, car, clamp01, crashBurst, crossroads, hash, hubcap, hubX, lerp, lightArch, litter, M, mallet, MAP, MOON, pinkSlip, pumpkinGeo, pumpkinMat, pumpkinShower, ribbonRoad, SD, sm, steam, stopSign, thud, track, tractor, V, workTruck } from './props.js';
import WORDS from './words.js';

const W = (i) => WORDS[i].start, END = WORDS[196].end, HOLD = END + 0.42, DUR = END + 1.25;   // the last picture holds, then one swing back to frame 0

// ---------------------------------------------------------------- cast (costume pack)
const CAST = {
  engineer: { id: 'ec-engineer', body: '#1f9a94', pattern: ['hivis', 'collar'], vestColor: '#ff7a1a', hat: 'hardhat', hatColor: '#ffd02e', hair: 'bob', hairColor: '#2a1c18', glasses: 'round', skin: '#f2c49c' },
  boss: { id: 'ec-boss', body: '#f6f1e4', pattern: ['collar', 'buttons', 'tie'], tie: '#d8302a', hat: 'cowboy', hatColor: '#f2ead6', hatBand: '#b8302a', mustache: 'walrus', hairColor: '#8a4a24', skin: '#f2b08c' },
  farmer: { id: 'ec-farmer', body: '#d8483a', pattern: ['stripes', 'suspenders'], accent: '#3a5a9a', hat: 'cowboy', hatColor: '#e8c878', hatBand: '#8a5a2a', beard: 'full', hairColor: '#b8b0a4', skin: '#d89a70' },
  driver1: { id: 'ec-driver1', body: '#3a4fae', pattern: ['stripes', 'collar'], hair: 'spiky', hairColor: '#5a3a20', skin: '#f0c4a0' },
  driver2: { id: 'ec-driver2', body: '#e8568a', pattern: ['buttons', 'scarf'], accent: '#ffe08a', hair: 'curls', hairColor: '#3a2218', glasses: 'square', skin: '#c98a60' },
  driver3: { id: 'ec-driver3', body: '#7a4fb8', pattern: ['tie', 'collar'], tie: '#ffd23c', hat: 'fedora', hatColor: '#6a4a34', mustache: 'pencil', hairColor: '#2a1a12', skin: '#eab892' },
  driver4: { id: 'ec-driver4', body: '#3f9a5a', pattern: ['buttons', 'belt'], hat: 'beanie', hatColor: '#e0502c', hairColor: '#d8a23a', hair: 'part', skin: '#f4d0b0' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 };

// ---------------------------------------------------------------- helpers
const K = (pos, look, fov = 58) => ({ pos, look, fov });
/** Aim the lens so `head` sits `frac` of the frame height from the top, from `pos` at `fov`; dx shifts the aim sideways (metres, + = right). */
const KH = (pos, head, frac, fov = 56, dx = 0) => { const ax = head[0] - pos[0], az = head[2] - pos[2], d = Math.hypot(ax, az), vis = 2 * d * Math.tan((fov * Math.PI) / 360); return K(pos, [head[0] - (az / d) * dx, head[1] - (0.5 - frac) * vis, head[2] + (ax / d) * dx], fov); };
const HEAD = 1.36;
const keyCam = (keys) => keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble: 0 });
/** One hand-held sway on film time, the same for every scene, so the picture never jumps at a join. */
const sway = (T, c) => { const w = (f, p) => Math.sin(T * f * Math.PI * 2 + p), k = (0.1 * Math.PI) / 180; c.rotateX(k * (0.6 * w(0.31, 0.4) + 0.4 * w(0.83, 2.1))); c.rotateY(k * (0.6 * w(0.27, 1.7) + 0.4 * w(0.71, 0.2))); c.rotateZ(k * 0.5 * w(0.19, 3.0)); c.updateMatrixWorld(); };
function cam(w, keys) { const f = keyCam(keys); w.cameraFn = (t, c) => { f(t, c); sway(w.from + t, c); }; }
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted, optional lip sync. `flip` mirrors the drawing. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false, flip = false, sob = false } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name: name || look.id })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind; if (flip) c.pivot.scale.x = -1;
  if (look === CAST.engineer) longHair(c);
  w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; let expr = k[2]; if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; } act(c, t, k[1], expr, k[3] || TC); });
  if (sob || keys.some((k) => k[2] === 'cry')) tearDrops(w, c);
  return c;
}
/** Set a face and let the body feel it: a sob wobbles and runs tears, a scream trembles, a laugh shakes the shoulders. */
function act(c, t, pose, expr, marks = TC) {
  const cry = c.crying = expr === 'cry', a = cry ? 0.03 * Math.sin(t * 25) : expr === 'scream' ? 0.022 * Math.sin(t * 47) : expr === 'laugh' ? 0.028 * Math.sin(t * 21) : 0;
  c.motion.lean = a; c.set(pose, cry && Math.floor(t * 8) % 2 ? 'cry2' : expr, cry ? { ...marks, tears: 1 + (Math.floor(t * 9) % 3) } : marks);
}
/** Fat tears that jump off a crying face in two arcs and drop past the shoulders. */
function tearDrops(w, c) {
  const n = 12, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#a6e4ff', fog: false }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(); m.frustumCulled = false; m.raycast = () => {}; c.pivot.add(m);
  w.after.push((T) => { m.visible = !!c.crying; if (!m.visible) return; for (let i = 0; i < n; i++) { const u = (T / 0.62 + i / n + 0.4 * hash(i, 3)) % 1, sd = i % 2 ? 1 : -1, s = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5) * (0.7 + 0.6 * hash(i, 5)); mx.compose(V(sd * (0.15 + u * (0.28 + 0.3 * hash(i, 4))), 1.36 + 0.95 * u - 2.5 * u * u, 0.1 + 0.05 * hash(i, 6)), q, V(s, s, s)); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; });
}
/** Shoulder-length dark hair behind the engineer's head (ink edge, warm brown), turned with the card. */
function longHair(c) {
  const mk = (g, col, z) => { const h = new THREE.Shape(), a = 0.315 + g, b = 0.425 + g; h.moveTo(-a, 1.52); h.quadraticCurveTo(-b, 1.4, -b + 0.005, 1.2); h.quadraticCurveTo(-b - 0.01, 1.03 - g, -b - 0.05, 0.985 - g); h.quadraticCurveTo(-0.3, 0.95 - g, -0.16, 1.06 - g); h.lineTo(0.16, 1.06 - g); h.quadraticCurveTo(0.3, 0.95 - g, b + 0.05, 0.985 - g); h.quadraticCurveTo(b + 0.01, 1.03 - g, b - 0.005, 1.2); h.quadraticCurveTo(b, 1.4, a, 1.52); h.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(h, 18), new THREE.MeshBasicMaterial({ color: col })); m.position.z = z; m.raycast = () => {}; c.pivot.add(m); };
  mk(0.016, '#1a1518', -0.014); mk(0, '#4a2d20', -0.008);
}
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'angry', stress = {} }) {
  for (let i = i0; i <= i1; i++) {
    const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end);
    if (tc < w.start || tc >= end) continue;
    const syl = Math.max(1, (w.w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start);
    return (u * syl) % 1 < 0.62 ? (stress[i] || open) : closed;
  }
  return tc >= WORDS[i0].start && tc <= WORDS[i1].end ? closed : null;
}
/** Real steps: the feet move only inside each step, planted between them. */
function march(w, c, [x0, z0], [x1, z1], t0, t1, { stepL = 0.55, expr = 'neutral', marks = TC, idle = 'stand', idleExpr, then, walk = 'walk' } = {}) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.round(d / stepL)), T = (t1 - t0) / steps;
  w.onUpdate((t) => {
    const k = Math.floor((t - t0) / T), f = (t - t0) / T - k, moving = t > t0 && k < steps, n = t <= t0 ? 0 : moving ? k + sm(0.1, 0.9, f) : steps, u = clamp01(n / steps);
    c.group.position.x = lerp(x0, x1, u); c.group.position.z = lerp(z0, z1, u); c.pivot.scale.x = moving && k % 2 ? -1 : 1;
    if (moving || (t <= t0 && !then)) c.set(moving ? walk : idle, expr, marks); else if (!then) c.set(idle, idleExpr || expr, marks);
  });
}
const story = (w, s, { keys = [], focus = [], asserts = [] } = {}) => { const at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.asserts = asserts; w.focus = focus.map((f) => ({ name: f.name, obj: f.obj, minArea: f.minArea, times: (f.words || []).map((i) => Math.min(s.to - s.from, at(i) + (f.dt ?? 0.3))) })); };
const show = (w, o, fn) => { w.onUpdate((t) => { o.visible = !!fn(t); }); return o; };
/** Put a vehicle at (x, z) with a heading and body motion; dist rolls its wheels. */
function drive(g, { x, z, yaw = 0, y = 0, pitch = 0, roll = 0, dist = 0, steer = 0 }) { g.position.set(x, y, z); g.rotation.set(0, yaw, 0); const b = g.userData.body; if (b) { b.rotation.z = pitch; b.rotation.x = roll; } else { g.rotation.set(0, yaw, 0); g.rotateZ(pitch); g.rotateX(roll); } g.userData.roll(dist, steer); g.updateMatrixWorld(true); }
/** Seat a card in a vehicle: it follows the seat in world space every frame. */
function seat(w, g, look, { keys, speak, from, name, at = g.userData.seat || CAB.driver, dy = () => 0 } = {}) { const c = person(w, look, [0, 0, 0], { keys: keys || [[0, 'push', 'neutral', TC]], speak, from, name: name || `col-${look.id}`, behind: true }), v = V(0, 0, 0); if (c.contact) c.contact.visible = false; w.after.push(() => {}); w.onUpdate((t) => { v.set(at[0], at[1] + dy(t), at[2]).applyMatrix4(g.matrixWorld); c.group.position.copy(v); }); return c; }

// ================================================================ what moves, as pure functions of chapter time T
const IMP1 = 0.8, IMP2 = 18.23, IMP3 = 54.35;
const out = (u) => 1 - (1 - clamp01(u)) ** 3;
/** Crash 1: the blue car from the west and the yellow van from the north, on a constant bearing, meet at IMP1. */
const blueAt = (T) => { const d = T - IMP1; if (d < 0) return { x: -4.85 + 17.5 * d, z: 1.5, dist: 17.5 * d }; const u = out(d / 0.95); return { x: -4.85 + 1.35 * u, z: 1.5 + 0.8 * u, yaw: -0.5 * u, pitch: -0.1 * Math.sin(Math.min(1, d / 0.5) * Math.PI), roll: 0.12 * Math.sin(Math.min(1, d / 0.6) * Math.PI), dist: 1.2 * u }; };
const vanAt = (T) => { const d = T - IMP1; if (d < 0) return { x: -1.5, z: 1.25 + 19 * d, yaw: -Math.PI / 2, dist: 19 * d }; const u = out(d / 1.25); return { x: -1.5 + 3.5 * u, z: 1.25 + 2.7 * u, yaw: -Math.PI / 2 + 2.15 * u, roll: 0.3 * Math.sin(Math.min(1, d / 0.75) * Math.PI), dist: 1.6 * u, y: 0.16 * Math.max(0, Math.sin(Math.min(1, d / 0.45) * Math.PI)) }; };
/** Crash 2: a pink hatchback from the east and a mint saloon from the north. */
const pinkAt = (T) => { const d = T - IMP2; if (d < 0) return { x: 1.6 - 15 * d, z: -1.5, yaw: Math.PI, dist: 15 * d }; const u = out(d / 1.0); return { x: 1.6 + 0.7 * u, z: -1.5 + 1.9 * u, yaw: Math.PI + 0.55 * u, pitch: -0.09 * Math.sin(Math.min(1, d / 0.5) * Math.PI), roll: 0.12 * Math.sin(Math.min(1, d / 0.6) * Math.PI), dist: 1.2 * u }; };
const mintAt = (T) => { const d = T - IMP2; if (d < 0) return { x: -1.35, z: -1.5 + 17 * d, yaw: -Math.PI / 2, dist: 17 * d }; const u = out(d / 0.95); return { x: -1.35 - 1.0 * u, z: -1.5 + 0.7 * u, yaw: -Math.PI / 2 - 1.36 * u, roll: -0.26 * Math.sin(Math.min(1, d / 0.7) * Math.PI), dist: 1.5 * u, y: 0.14 * Math.max(0, Math.sin(Math.min(1, d / 0.42) * Math.PI)) }; };
/** Her truck: the run-up, the stop, the rewind, the second run (beats 7 to 12), then the tow (beat 13). */
const X_START = -42, X_STOP = -5.6, X_BACK = -33, VT = 5.7, T_ROLL = 23.2;
const truckX = (T) => { if (T < 29.2) return X_START + VT * (T - T_ROLL); const xb = X_START + VT * 6.0, tb = (X_STOP - xb) / (VT / 2); if (T < 31.14) { const u = clamp01((T - 29.2) / tb); return lerp(xb, X_STOP, 1 - (1 - u) * (1 - u)); } if (T < 33.4) return lerp(X_STOP, X_BACK, sm(31.14, 32.8, T)); const a = 34.2, b = W(131) + 0.02, u = clamp01((T - a) / (b - a)), e = 0.12; return lerp(X_BACK, X_STOP, u < e ? (u * u) / (2 * e) / (1 - e / 2) : (u - e / 2) / (1 - e / 2)); };
const truckPitch = (T) => { const j = (t0, a) => (T > t0 ? a * Math.exp(-(T - t0) * 4) * Math.cos((T - t0) * 13) : 0), br = -0.05 * sm(29.2, 29.4, T) * (1 - sm(29.85, 30.05, T)); return br + (T < 31.1 ? j(29.97, 0.035) : 0) + (T > 38.9 && T < 41 ? j(W(131), 0.05) : 0) + 0.004 * Math.sin(T * 17); };
/** The tractor keeps the pillar's bearing from her eye point: same spot on the glass, closer every second. */
const TAN = Math.tan(CAB.bearing), EYEZ = CAB.lane + CAB.eye[2];
const tractorZ = (T) => EYEZ - TAN * (-1.5 - truckX(T) - CAB.eye[0]);
const TOW0 = 42.2, TOW1 = 43.95, tow = track([[TOW0, 0], [TOW1, 1]]);
const TOWPATH = new THREE.CatmullRomCurve3([V(-5.6, 0, 1.5), V(-3.4, 0, 1.75), V(-1.9, 0, 3.6), V(-1.5, 0, 7), V(-1.5, 0, 13), V(-1.5, 0, 20.4)]);
const truckAt = (T) => { if (T > TOW1 + 0.05) { const d = 9 * (T - TOW1 - 0.05) + 5 * (T - TOW1 - 0.05) ** 2; return { x: -1.5, z: 20.4 + d, yaw: -Math.PI / 2, dist: 21 + d, pitch: 0.03 * Math.exp(-(T - TOW1) * 2) }; } if (T < TOW0 - 0.2) return { x: truckX(T), z: CAB.lane, pitch: truckPitch(T), dist: truckX(T) }; const u = sm(TOW0 - 0.2, TOW1 + 0.05, T), p = TOWPATH.getPointAt(u), d = TOWPATH.getTangentAt(u), sq = 0.05 * sm(TOW0 - 0.2, TOW0 + 0.1, T) * (1 - sm(TOW1 - 0.3, TOW1, T)); return { x: p.x, z: p.z, yaw: Math.atan2(-d.z, d.x), pitch: sq, dist: u * 21, steer: -0.45 * sm(0.02, 0.14, u) * (1 - sm(0.3, 0.45, u)) }; };
/** Evening: the boss's convertible guns it down the closed old road, the tractor comes back down its lane. */
const T_GO = 50.7, T_SMASH = 52.05, X_SMASH = -24.5;
const bossX = (T) => { const x0 = -33.4, x1 = X_SMASH - 2.4; if (T < T_GO) return x0; if (T < T_SMASH) { const u = (T - T_GO) / (T_SMASH - T_GO); return lerp(x0, x1, u * u); } if (T < IMP3) { const u = (T - T_SMASH) / (IMP3 - T_SMASH); return lerp(x1, -4.75, 0.93 * u + 0.07 * u * u); } return -4.75 + 0.45 * out((T - IMP3) / 0.3) - 0.35 * out((T - IMP3 - 0.2) / 0.5); };
const bossCarAt = (T) => { const d = T - IMP3; return { x: bossX(T), z: 0.6, dist: bossX(T), pitch: (T > T_GO && T < T_GO + 1.4 ? 0.06 * Math.sin(((T - T_GO) / 1.4) * Math.PI) : 0) + (d > 0 ? -0.13 * Math.sin(Math.min(1, d / 0.45) * Math.PI) : 0) + 0.01 * Math.sin(T * 23) * (T > T_GO - 0.6 && T < IMP3 ? 1 : 0) }; };
const lateTractorZ = (T) => (T < IMP3 ? 0.3 - 4.6 * (IMP3 - T) : 0.3 + 0.35 * out((T - IMP3) / 0.6));

// ---------------------------------------------------------------- shared builders
/** The fields plus the state every beat shares: how many hubcaps hang, the light, the new road. */
function world(s, o = {}) { const w = new World(), T = (t) => s.from + t; w.from = s.from; const api = crossroads(w, T, { at: o.at || [0, 0], r: o.r || 12 }); api.T = T; w.onUpdate((t) => api.fence.show(T(t) > 18.6 ? 52 : T(t) > W(44) - 0.05 ? 51 : 50)); if (s.from > W(140)) { const r = ribbonRoad(); w.scene.add(r.mesh); api.road = r; api.steps.push((t) => { const k = tow(t); r.set(k); api.flatten(k); }); } return [w, api]; }
/** A vehicle driven by a function of T, stepped before the cards are placed. */
function vehicle(w, api, g, fn) { w.scene.add(g); api.steps.push((T) => drive(g, fn(T))); return g; }
function crash1(w, api) {
  const a = vehicle(w, api, car({ kind: 'sedan', color: '#2b7ce0', dents: [[2.2, 0.8, 0, 1.7, 0.7, -1, 0.1]], lostCap: 1 }), blueAt), v = vehicle(w, api, car({ kind: 'van', color: '#ffc02a', color2: '#fff4dc', dents: [[0.3, 0.8, 0.95, 1.7, 0.5, 0.1, -1]], lostCap: 0 }), vanAt);
  api.steps.push((T) => { const k = T > IMP1 + 0.02 ? 1 : 0; a.userData.crash(k); v.userData.crash(k); });
  api.step(crashBurst({ at: [-2.5, 0.9, 1.5], T0: IMP1, n: 90, dir: [0.5, 0.35], seed: 2 })); api.step(steam({ at: (T) => { const p = blueAt(T); return [p.x + 1.7, 1.0, p.z - 0.5]; }, n: 16, rise: 3.4, spread: 0.5, size: 0.7, life: 2.2, color: '#ffffff', opacity: 0.5, wind: [0.5, 0.2], seed: 4, on: (T) => sm(IMP1 + 0.2, IMP1 + 1.0, T) }));
  return { a, v };
}
function towTractor(w, api, fn, o = {}) { const tr = tractor(); w.scene.add(tr); api.steps.push((T) => { const z = fn(T); tr.position.set(-1.5, 0.012 * Math.abs(Math.sin(T * 21)), z); tr.rotation.y = -Math.PI / 2; tr.userData.roll(z); tr.updateMatrixWorld(true); }); api.step(steam({ at: () => { const p = tr.position; return [p.x - 0.2, 2.2, p.z + 1.15]; }, n: 9, rise: 1.6, spread: 0.18, size: 0.26, life: 1.1, color: '#8a8a90', opacity: 0.4, wind: [0.4, -0.3], seed: 8, on: o.smoke || (() => 1) })); const f = seat(w, tr, CAST.farmer, { keys: o.keys || [[0, 'push', 'smug', TC]], name: 'farmer' }); return { tr, f }; }

// ================================================================ the camera route; EXIT[n] = beat n+1's first key
const at3 = (x, z, y = HEAD) => [x, y, z];
const ENG4 = [-6.75, -2.95], ENG5 = [hubX(51) - 0.66, -4.2], BOSS3 = [-5.5, -2.35], BOSS5 = [-5.05, -4.12], BOSS7 = [-41.35, 1.14, 6.0];
const local = (T, [x, y, z]) => [truckX(T) + x, y, CAB.lane + z];               // truck metres -> world (the truck faces +x)
const dirL = (az, el) => [Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az)];   // az = left of the road ahead
const LK = (p, az, el, fov) => { const d = dirL(az, el); return K(p, [p[0] + d[0] * 4, p[1] + d[1] * 4, p[2] + d[2] * 4], fov); };
const toWorld = (T, k) => K(local(T, k.pos), local(T, k.look), k.fov);
const EYE = CAB.eye, POV = LK(EYE, 0.3, -0.035, 74), PEEK = LK([EYE[0] + 0.43, EYE[1] - 0.05, EYE[2] + 0.02], 0.44, -0.02, 66);
const K0 = K([-21.4, 1.12, 5.1], [-14.6, 1.0, -2.0], 62);
const EXIT = [
  K([4.0, 21.0, 15.4], [-0.9, 0, 0.9], 62),                                        // 1 -> 2 high over the empty cross
  K([-9.15, 1.6, 1.0], [-5.9, 1.12, 0.45], 58),                                      // 2 -> 3 the two drivers
  K([-6.93, 1.42, 1.25], [-6.1, 1.2, -2.7], 60),                                 // 3 -> 4 the boss
  KH([-7.0, 1.25, -0.35], at3(...ENG4), 0.42, 58),                                   // 4 -> 5 her
  K([-6.09, 1.45, 0.68], [-6.1, 1.13, -4.4], 60),                                     // 5 -> 6 the fence two-shot
  K([-11.0, 0.98, 2.3], [-17, 0.6, 1.35], 62),                                        // 6 -> 7 behind the rolling hubcap
  toWorld(W(77), K([0.42, 1.86, 1.2], [0.6, 2.35, 4.4], 62)),                        // 7 -> 8 in at the passenger window, still looking out at the boss
  toWorld(W(85), POV),                                                               // 8 -> 9
  toWorld(W(101), PEEK),                                                             // 9 -> 10
  toWorld(W(111), K([-0.5, 9.0, -4.2], [14.5, 0, -4.6], 64)),                         // 10 -> 11 out of the window and up
  K([-4.1, 2.95, 5.3], [-6.5, 3.55, 1.6], 58),                                         // 11 -> 12
  K([-6.5, 3.6, 3.25], [-6.5 + MOON.x * 9, 3.6 + MOON.y * 9 - 0.55, 3.25 + MOON.z * 9], 50),   // 12 -> 13 the moon behind her thumb
  K([-2.55, 1.85, 22.8], [1.12, 1.55, 22.65], 58),                                     // 13 -> 14 at the new junction
  K([hubX(1) + 0.55, 1.42, -3.3], [hubX(1) - 0.05, 1.22, -4.7], 56),                 // 14 -> 15 the rusty first hubcap
  K([-8.0, 2.4, 4.4], [-3.2, 1.5, 0.6], 64),                                        // 15 -> 16 the crash
];

/** Moves that run straight across a join: both scenes hold the same two keys on film time. */
const SPAN12 = [[3.02, EXIT[0]], [3.78, K([-3.4, 15.0, 12.6], [-15, 14.6, -3.0], 64)]], SPAN67 = [[IMP2 + 0.4, K([-11.5, 1.35, 2.88], [-4.0, 1.35, 1.38], 60), 'linear'], [19.27, EXIT[5]]];
const span = (s, k) => k.map(([T, key, e]) => [T - s.from, key, e]);
// ================================================================ beat 1: cars keep crashing at the emptiest crossroads
const LIT4 = Array.from({ length: 150 }, (_, i) => [-8.6 + 3.9 * hash(i, 1), -3.3 + 2.9 * hash(i, 2)]);
/** The glass of crash 1 on film time: it rains down after the crash, lies there, and the broom gathers what it reaches. */
function glass(w, api) {
  const l = litter(LIT4, 3); w.scene.add(l);
  api.steps.push((T) => { const k = sm(W(32), W(39) + 0.1, T); l.visible = T > IMP1 + 0.1; if (l.visible) l.userData.pose((x, z, i) => { const f = T - IMP1 - 0.1 - 0.12 * hash(i, 8), y0 = 3.2 + 3 * hash(i, 9), dr = Math.max(0, 1 - f / 0.75), near = 1 - sm(0.5, 1.9, Math.hypot(x - ENG4[0] - 0.7, z - ENG4[1] - 0.25)), q = k * near, hop = near > 0.3 && T > W(32) && T < W(39) + 0.1 ? 0.05 * Math.abs(Math.sin(T * 11 + i)) : 0; return [lerp(x, ENG4[0] + 1.15 + 0.5 * (hash(i, 5) - 0.5), q) + 3.5 * dr * dr, lerp(z, ENG4[1] + 0.3 + 0.45 * (hash(i, 6) - 0.5), q) + 3 * dr * dr, hop + y0 * Math.max(0, 4 * dr * (1 - dr)) * (f > 0 ? 1 : 0)]; }); });
}
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-4, 2], r: 16 });
  const { a, v } = crash1(w, api); glass(w, api); api.skid(-9.2, 1.5, Math.PI / 2, 6, 1.75); const d1 = seat(w, a, CAST.driver1, { keys: [[0, 'push', 'happy', TR], [IMP1 - 0.08, 'push', 'scream', TC], [IMP1 + 0.6, 'clutch', 'stunned', TC]] }), d2 = seat(w, v, CAST.driver2, { keys: [[0, 'push', 'happy', TL], [IMP1 - 0.08, 'push', 'scream', TC], [IMP1 + 0.7, 'clutch', 'stunned', TC]] }); void d1, d2;
  const h = hubcap(); w.scene.add(h); api.steps.push((T) => { const u = T - IMP1; h.visible = u > 0; h.position.set(-2.6 - 0.35 * u, 0.9 + 12.6 * u - 4.9 * u * u * 0.95, 2.0 + 3.2 * u); h.rotation.set(u * 9, u * 5, 0); });
  cam(w, [[0, K0], [0.74, K([-9.1, 1.22, 5.5], [-3.6, 1.0, 0.2], 62), 'linear'], [1.12, K([-7.2, 3.6, 7.6], [-2.6, 1.0, 1.0], 64)], ...span(s, SPAN12)], { seed: 1 });
  story(w, s, { keys: [2, 5, 6], focus: [{ name: 'blue car', obj: () => a, words: [0, 2], dt: 0.05, minArea: 0.12 }, { name: 'van', obj: () => v, words: [2], dt: 0.3, minArea: 0.05 }], asserts: [{ name: 'the van keeps one bearing until it hits', fn: (t) => t > IMP1 - 0.05 || Math.abs(Math.atan2(5 - vanAt(t).z, vanAt(t).x + 21.4 - 16.6 * t) * 57.3 - 46) < 14 }] });
  return w;
}
// ================================================================ beat 2: no trees, no hills, nobody sees it coming
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-5, 1], r: 12 }); crash1(w, api); glass(w, api);
  const p1 = person(w, CAST.driver1, [-5.9, 0, -0.2], { name: 'driver1', keys: [[0, 'stand', 'stunned', TC], [at(17) + 0.05, 'point', 'shout', { turn: 0.45, flush: 0.5 }], [at(18), 'point', 'angry', { turn: 0.45, flush: 0.5 }], [at(19), 'point', 'shout', { turn: 0.45, flush: 0.5 }], [at(21) - 0.05, 'stand', 'surprised', TR], [at(21) + 0.3, 'shrug', 'worried', TR]] }), p2 = person(w, CAST.driver2, [-5.85, 0, 1.1], { name: 'driver2', flip: true, keys: [[0, 'stand', 'stunned', TC], [at(17) + 0.25, 'point', 'shout', { turn: 0.45, flush: 0.5 }], [at(19) + 0.1, 'point', 'angry', { turn: 0.45, flush: 0.5 }], [at(20) - 0.05, 'clutch', 'cry', TC]] });
  w.onUpdate((t) => { p1.group.visible = p2.group.visible = t > at(14); }); api.skid(-9.2, 1.5, Math.PI / 2, 6, 1.75);
  cam(w, [...span(s, SPAN12), [at(13) - 0.02, K([-3.6, 11.0, 11.4], [-24, 7.6, 7.0], 66)], [at(15), K([-4.6, 7.0, 9.4], [6, 4.6, -10], 66)], [at(17) + 0.12, K([-9.55, 1.7, 1.2], [-5.9, 1.16, 0.45], 60)], [len, EXIT[1], 'linear']], { seed: 2 });
  story(w, s, { keys: [13, 15, 17], focus: [{ name: 'both drivers', obj: () => p1.mesh, words: [17, 21], minArea: 0.05 }, { name: 'second driver', obj: () => p2.mesh, words: [17, 21], minArea: 0.05 }] });
  return w;
}
// ================================================================ beat 3: what did you hit, the sky?
const chestGlasses = (b) => { const bn = binoculars(); bn.scale.setScalar(0.8); bn.position.set(0, 0.83, 0.05); b.pivot.add(bn); return bn; };
/** The engineer with her broom (scenes 3 and 4): walks in sweeping behind the laughing boss, then stands and sweeps. */
const swp = (T) => 0.75 + 0.24 * Math.sin((T - W(32)) * 7.2) * (1 - sm(W(39) + 0.1, W(39) + 0.3, T));
function sweeper(w, s, keys) {
  const e = person(w, CAST.engineer, [ENG4[0], 0, ENG4[1]], { name: 'engineer', keys }), br = broom(); e.hold(br, { hand: 'hold', scale: 0.92, z: 0.07 }); for (const f of e.fists) f.position.z = 0.2;
  const X0 = [ENG4[0] - 1.7, ENG4[1] - 0.15], a = W(28) - 0.3, b = W(31) + 0.28, n = 4;
  w.onUpdate((t) => { const T = s.from + t, st = clamp01((T - a) / (b - a)) * n, k = Math.min(n - 1, Math.floor(st)), u = T >= b ? 1 : (k + sm(0.1, 0.9, st - k)) / n, mv = T > a && T < b; e.group.position.x = lerp(X0[0], ENG4[0], u); e.group.position.z = lerp(X0[1], ENG4[1], u); if (mv) e.set('carry', 'sad', TL); e.group.visible = T > a - 0.05; });
  br.rotation.order = 'ZYX'; w.after.push((T) => { const fall = Math.max(0, T - W(39) - 0.52), k = clamp01((T - W(39) - 0.2) / 0.32) ** 2, an = lerp(swp(T), BROOM.a, k); br.rotation.set(0, k * Math.PI / 2, -(Math.PI - an)); br.position.set(BROOM.x * k, 0.09 * Math.abs(Math.sin(fall * 17)) * Math.exp(-fall * 9) + lerp(Math.max(0.78, 1.05 * Math.cos(swp(T)) + 0.015), BROOM.y, k), lerp(0.07, BROOM.z, k)); });
  return { e, br };
}
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-5, 0], r: 11 }); crash1(w, api); glass(w, api);
  const p1 = person(w, CAST.driver1, [-5.9, 0, -0.2], { name: 'driver1', keys: [[0, 'shrug', 'worried', TR]] }), p2 = person(w, CAST.driver2, [-5.85, 0, 1.1], { name: 'driver2', flip: true, keys: [[0, 'clutch', 'cry', TC]] }); w.onUpdate((t) => { p1.group.visible = p2.group.visible = t < 0.42; });
  const b = person(w, CAST.boss, [BOSS3[0], 0, BOSS3[1]], { name: 'boss', from: s.from, speak: { words: [22, 27], closed: 'smug', stress: { 25: 'laugh', 27: 'laugh' } }, keys: [[0, 'hips', 'smug', TL], [at(26) - 0.05, 'balance', 'smug', TC], [at(28) - 0.08, 'hips', 'laugh', TC], [at(30) + 0.1, 'hips', 'laugh', TL], [at(31) + 0.2, 'point', 'laugh', TL]] });
  sweeper(w, s, [[0, 'hold', 'sad', TL]]); chestGlasses(b); b.motion.lean = 0; w.onUpdate((t) => { const k = t > at(28) - 0.05 ? 1 : 0; b.motion.lean = 0.035 * k * Math.sin((t - at(28)) * 21) * Math.exp(-(t - at(28)) * 1.2); });
  cam(w, [[0, EXIT[1]], [at(22) + 0.26, KH([-8.3, 1.5, -0.95], at3(...BOSS3), 0.43, 58)], [at(26) - 0.05, KH([-8.05, 1.46, -1.05], at3(...BOSS3), 0.43, 58), 'linear'], [at(27) + 0.1, KH([-7.85, 1.3, -1.2], at3(...BOSS3), 0.5, 58)], [at(28) + 0.12, KH([-7.7, 1.42, -1.3], at3(...BOSS3), 0.42, 58)], [at(29) + 0.08, KH([-7.66, 1.42, -1.24], at3(...BOSS3), 0.42, 58), 'linear'], [at(31) + 0.26, K([-6.9, 1.42, 1.15], [-6.08, 1.2, -2.7], 60)], [len, EXIT[2], 'linear']], { seed: 3 });
  story(w, s, { keys: [27, 28], focus: [{ name: 'boss', obj: () => b.mesh, words: [22, 27, 30], dt: 0.32, minArea: 0.12 }] });
  return w;
}
// ================================================================ beat 4: a young engineer just sweeps up the glass
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-6, -1], r: 10 }); crash1(w, api); glass(w, api); const bs = person(w, CAST.boss, [BOSS3[0], 0, BOSS3[1]], { name: 'boss', keys: [[0, 'point', 'laugh', TL]] }); chestGlasses(bs); w.onUpdate((t) => { bs.group.visible = t < 0.3; });
  const { e, br } = sweeper(w, s, [[0, 'hold', 'sad', TL], [at(35), 'hold', 'angry', { turn: -0.2, flush: 0.35 }], [at(39) + 0.03, 'hold', 'surprised', TR], [at(39) + 0.34, 'hold', 'sad', TC]]);
  // (the glass itself is shared by scenes 1 to 6: glass())
  // the hubcap from the first crash rolls in, bumps her boot, and she flicks it up into her hand
  const h = hubcap(); w.scene.add(h); api.hub4 = h; api.steps.push((T) => hub4(h, T, w));
  cam(w, [[0, EXIT[2]], [at(33) + 0.2, K([-7.5, 0.62, 0.35], [-6.84, 0.86, -2.9], 58)], [at(36), K([-7.35, 0.62, 0.15], [-6.78, 0.86, -2.9], 57), 'linear'], [at(38) + 0.02, KH([-6.95, 1.05, -0.4], at3(...ENG4), 0.43, 60)], [len, EXIT[3], 'linear']], { seed: 4 });
  story(w, s, { keys: [33, 38], focus: [{ name: 'broom', obj: () => br, words: [34, 36], minArea: 0.03 }, { name: 'hubcap', obj: () => h, words: [38], dt: 0.3, minArea: 0.004 }, { name: 'engineer', obj: () => e.mesh, words: [39], dt: 0.2, minArea: 0.15 }] });
  return w;
}
/** Hubcap 51 on the road (rolling in at 10.5, at her boot at 11.3), flicked up at 11.5, in her hand from 11.85 until she hangs it at "crash" (12.62). */
const HAND5 = [0, 0.92, 0.13], BROOM = { a: 1.53, x: 0.1, y: 0.075, z: 0.2 };   // the hubcap in both hands at her chest; the dropped broom
/** The broom where it fell at the end of beat 4 (she faced that camera). */
function broomDown(w) { const c = EXIT[3].pos, g = new THREE.Group(), b = broom(); g.position.set(ENG4[0], 0, ENG4[1]); g.rotation.y = Math.atan2(c[0] - ENG4[0], c[2] - ENG4[1]); b.scale.setScalar(0.92); b.rotation.order = 'ZYX'; b.rotation.set(0, Math.PI / 2, -(Math.PI - BROOM.a)); b.position.set(BROOM.x, BROOM.y, BROOM.z); g.add(b); w.scene.add(g); return g; }
function hub4(h, T, w) {
  const T1 = W(39) + 0.02, u = clamp01((T - 10.35) / (T1 - 10.35)), foot = [ENG4[0] + 0.34, ENG4[1] + 0.34];
  if (T < T1 + 0.2) { const k = 1 - (1 - u) * (1 - u), x = lerp(-1.4, foot[0], k), z = lerp(-0.4, foot[1], k); h.position.set(x, 0.205, z); h.rotation.set(0, Math.PI * 0.06, (x + 1.4) * -5 * -1, 'YXZ'); h.rotation.x = -0.18 * Math.sin((T - 10.3) * 9) * (1 - 0.4 * u); h.visible = T > 10.35; return; }
  const v = clamp01((T - T1 - 0.2) / 0.36), c = w.camera.position, a = Math.atan2(c.x - ENG4[0], c.z - ENG4[1]), hx = ENG4[0] + Math.sin(a) * HAND5[2], hz = ENG4[1] + Math.cos(a) * HAND5[2]; h.position.set(lerp(foot[0], hx, v), lerp(0.205, HAND5[1], v) + 0.3 * 4 * v * (1 - v), lerp(foot[1], hz, v)); h.rotation.set(0.5 * Math.sin(Math.PI * v), lerp(Math.PI * 0.06, a, v), -v * Math.PI * 2, 'YXZ');
}
// ================================================================ beat 5: one more crash, and she loses her job
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-6, -3], r: 8 }), THANG = W(44) - 0.05; crash1(w, api); glass(w, api);
  const e = person(w, CAST.engineer, [ENG4[0], 0, ENG4[1]], { name: 'engineer', sob: true, keys: [[0, 'hold', 'sad', TR]] }); broomDown(w); const grip = new THREE.Group(); e.hold(grip, { hand: 'hold', z: 0.12 }); w.onUpdate((t) => { for (const f of e.fists) f.visible = t < at(43); e.behind = t < at(43) + 0.02; }); march(w, e, ENG4, ENG5, 0.04, at(43) - 0.02, { expr: 'sad', marks: TR, idle: 'hold', walk: 'carry', then: true });
  w.onUpdate((t) => { if (t >= at(43) - 0.02) { e.pivot.scale.x = 1; act(e, t, t < at(44) + 0.25 ? 'pointer' : t < at(49) - 0.08 ? 'hold' : 'clutch', t < at(47) - 0.05 ? 'sad' : t < at(48) ? 'surprised' : t < at(49) - 0.08 ? 'worried' : 'cry', { turn: 0.45, ...(t > at(47) && t < at(49) - 0.08 ? { sweat: 1 } : {}) }); } });
  const h = hubcap(); w.scene.add(h); w.after.push((T) => { h.visible = T < THANG; api.fence.last[0].userData.hub.rotation.z = 51 + (T > THANG ? 0.55 * Math.exp(-(T - THANG) * 5) * Math.sin((T - THANG) * 23) : 0); if (!h.visible) return; if (T < s.from + 0.0) { hub4(h, T, w); return; } const u = sm(W(43) + 0.02, THANG, T), v = V(...HAND5); e.pivot.localToWorld(v); const wp = [hubX(51), 1.36, MAP.fence.z + 0.05]; h.position.set(lerp(v.x, wp[0], u), lerp(v.y, wp[1], u), lerp(v.z, wp[2], u)); h.rotation.set(0.06 * u, e.group.rotation.y * (1 - u), 0, 'YXZ'); });
  const b = person(w, CAST.boss, [BOSS5[0] + 1.3, 0, BOSS5[1] + 0.3], { name: 'boss', keys: [[0, 'stand', 'smug', TL]] }), slip = pinkSlip(); w.scene.add(slip); march(w, b, [BOSS5[0] + 1.3, BOSS5[1] + 0.35], BOSS5, at(44) + 0.1, at(47) - 0.2, { expr: 'smug', marks: TL, idle: 'stand', then: true });
  w.onUpdate((t) => { b.group.visible = t > at(44) + 0.15; if (t > at(47) - 0.2) { b.pivot.scale.x = -1; act(b, t, t < at(49) - 0.02 ? 'pointer' : 'hips', t < at(47) - 0.02 ? 'smug' : t < at(49) - 0.02 ? 'shout' : 'laugh', t < at(49) - 0.02 ? { turn: 0.45, flush: 0.5 } : TR); } });
  w.after.push((T) => { const hit = W(47) + 0.06, u = sm(hit - 0.22, hit, T), v = V(-0.41, 1.0, 0.1); slip.visible = T > hit - 0.5; const p = V(0.41, 1.0, 0.1); b.pivot.localToWorld(p); void v; const wp = [-5.74, 1.43, MAP.fence.z + 0.06]; slip.position.set(lerp(p.x, wp[0], u), lerp(p.y, wp[1], u), lerp(p.z, wp[2], u)); slip.rotation.set(0, b.group.rotation.y * (1 - u), 0.09 * u + (T > hit ? 0.1 * Math.exp(-(T - hit) * 7) * Math.sin((T - hit) * 30) : 0)); });
  cam(w, [[0, EXIT[3]], [at(42) + 0.05, K([-8.6, 1.4, -2.6], [-6.6, 1.22, -4.35], 60)], [at(44) + 0.02, K([-7.02, 1.42, -1.6], [-6.86, 1.2, -4.75], 60)], [at(47) - 0.3, K([-7.0, 1.42, -1.65], [-6.85, 1.2, -4.75], 60), 'linear'], [at(47) + 0.02, K([-6.09, 1.47, 0.58], [-6.1, 1.14, -4.4], 60)], [len, EXIT[4], 'linear']], { seed: 5 });
  story(w, s, { keys: [42, 44, 47], focus: [{ name: 'hubcap 51 on the fence', obj: () => api.fence.last[0], words: [44], dt: 0.25, minArea: 0.012 }, { name: 'pink slip', obj: () => slip, words: [48], dt: 0.1, minArea: 0.008 }, { name: 'engineer worried', obj: () => e.mesh, words: [49], dt: 0.1, minArea: 0.05 }], asserts: [{ name: '51 hangs after "crash"', fn: (t) => t < at(44) + 0.1 || api.fence.last[0].visible }] });
  return w;
}
// ================================================================ beat 6: a stop sign, a bigger one, flashing lights, and still, crash
const HUB6 = (T) => { const u = T - IMP2; if (u < 0.52) return [-0.6 - 8.42 * u, 0.9 + 3.6 * u - 0.5 * 18 * u * u * 0.96, -0.9 + 3.4 * u]; const v = u - 0.52, x = -4.98 - 25 * v; return [x, 0.205 + (v < 0.35 ? 0.4 * Math.abs(Math.sin((v / 0.35) * Math.PI)) : 0), 0.87 + 0.1 * Math.sin(v * 6)]; };
const rollHub = (h, T) => { const [x, y, z] = HUB6(Math.min(T, 19.9)); h.position.set(x, y, z); if (T - IMP2 < 0.52) h.rotation.set((T - IMP2) * 11, 0.4, (T - IMP2) * 8); else h.rotation.set(0.06 * Math.sin(T * 12), 0.05, x * -5); h.visible = T > IMP2 && T < 19.8; };
const signThuds = (api) => { api.step(thud({ at: [-6.1, 3.72], T0: W(53) + 0.02, r: 0.5, seed: 11 })); api.step(thud({ at: [-4.5, 4.7], T0: W(57) + 0.17, r: 0.95, n: 40, seed: 12 })); for (const z of [-3.75, 3.75]) api.step(thud({ at: [-3.75, z], T0: W(60) - 0.09, r: 1.05, n: 40, seed: 14 + z })); };
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-5, 1], r: 13 }), E6 = [-7.0, 3.0]; glass(w, api);
  const p5 = person(w, CAST.engineer, [ENG5[0], 0, ENG5[1]], { name: 'engineer5', keys: [[0, 'clutch', 'cry', TR]] }), b5c = person(w, CAST.boss, [BOSS5[0], 0, BOSS5[1]], { name: 'boss', flip: true, keys: [[0, 'hips', 'laugh', TR]] }), sl = pinkSlip(); sl.position.set(-5.74, 1.43, MAP.fence.z + 0.06); sl.rotation.z = 0.09; w.scene.add(sl); broomDown(w); w.onUpdate((t) => { p5.group.visible = b5c.group.visible = t < 0.34; });
  const e = person(w, CAST.engineer, [E6[0], 0, E6[1]], { name: 'engineer', keys: [[0, 'lift', 'angry', { turn: 0.45, flush: 0.5 }], [at(53) + 0.02, 'pointer', 'shout', { turn: 0.45, flush: 0.5 }], [at(54) + 0.1, 'pointer', 'happy', TR], [at(57) - 0.1, 'point', 'laugh', TR], [at(60) - 0.1, 'cheer', 'laugh', TC], [at(62) + 0.02, 'hips', 'smug', TC], [at(63) + 0.2, 'hips', 'happy', TC], [at(64) - 0.02, 'clutch', 'scream', TC]] }); w.onUpdate((t) => { e.group.visible = t > 0.2; e.motion.hop = { t0: at(64) + 0.1, every: 99, dur: 0.24, h: 0.1 }; });
  const ml = mallet(); e.hold(ml, { hand: 'lift' }); w.after.push((T) => { const t = T - s.from, hit = at(53) + 0.02, u = sm(hit - 0.16, hit, t); ml.visible = t < at(56); for (const f of e.fists) f.visible = ml.visible; const a = t < hit ? 'lift' : 'pointer', g = a === 'lift' ? [0.379, 1.14] : [0.403, 0.977]; ml.position.set(g[0], g[1], 0.08); e.fists[0]?.position.set(g[0], g[1], 0.15); ml.rotation.z = lerp(0.5, -1.35, u) + (t > hit ? 0.12 * Math.exp(-(t - hit) * 9) : 0); });
  const s1 = stopSign(0.82, 1.62), s2 = stopSign(2.3, 3.0), ar = lightArch(); s1.position.set(-6.1, 0, 3.72); s2.position.set(-4.5, 0, 4.7); ar.position.set(-3.75, 0, 0); w.scene.add(s1, s2, ar);
  api.steps.push((T) => { const drop = (o, t0, h) => { const u = (T - t0) / 0.2, k = clamp01(u); o.visible = T > t0 - 0.26 && T > s.from + 0.3; o.position.y = h * (1 - sm(-1.3, 1, u)) + (u > 1 ? 0.07 * Math.abs(Math.sin((T - t0) * 24)) * Math.exp(-(T - t0) * 9) : 0); void k; }; s1.position.y = lerp(0.28, 0, sm(W(53) - 0.02, W(53) + 0.06, T)); s1.visible = T > s.from + 0.22; s1.rotation.x = T > W(53) ? 0.05 * Math.exp(-(T - W(53)) * 8) * Math.sin((T - W(53)) * 40) : 0; drop(s2, W(57) - 0.02, 5); drop(ar, W(60) - 0.28, 7); ar.userData.on(sm(W(60) - 0.05, W(60) + 0.05, T), T); });
  signThuds(api);
  const pk = vehicle(w, api, car({ kind: 'hatch', color: '#ff86b0', dents: [[1.9, 0.8, 0, 1.6, 0.6, -1, 0]], lostCap: 0 }), pinkAt), mn = vehicle(w, api, car({ kind: 'sedan', color: '#57c8a8', dents: [[0.4, 0.8, -0.9, 1.7, 0.5, 0, 1]], lostCap: 0 }), mintAt); api.steps.push((T) => { const k = T > IMP2 + 0.02 ? 1 : 0; pk.userData.crash(k, 0.2); mn.userData.crash(k, 0.1); pk.visible = mn.visible = T > IMP2 - 1.4; });
  const c1 = seat(w, pk, CAST.driver3, { keys: [[0, 'push', 'happy', TC], [at(64) - 0.1, 'push', 'scream', TC], [at(64) + 0.5, 'clutch', 'stunned', TC]] }), c2 = seat(w, mn, CAST.driver4, { keys: [[0, 'push', 'happy', TC], [at(64) - 0.02, 'push', 'scream', TC], [at(64) + 0.6, 'clutch', 'cry', TC]] }); w.onUpdate((t) => { c1.group.visible = c2.group.visible = s.from + t > IMP2 - 1.4; });
  api.step(crashBurst({ at: [-0.4, 0.9, -1.5], T0: IMP2, n: 80, dir: [-0.5, 0.1], seed: 9, reach: 0.9 })); api.step(steam({ at: () => [0.0, 1.0, -1.9], n: 14, rise: 3, spread: 0.5, size: 0.7, life: 2, color: '#ffffff', opacity: 0.5, wind: [0.5, 0.1], seed: 14, on: (T) => sm(IMP2 + 0.2, IMP2 + 0.8, T) }));
  { const o = bossOnCar(w, api, s, { keys: [[0, 'peek', 'angry', TL]] }); w.onUpdate((t) => { o.b.group.visible = o.cr.visible = s.from + t > 18.75; }); }
  const h = hubcap(); w.scene.add(h); api.steps.push((T) => rollHub(h, T));
  cam(w, [[0, EXIT[4]], [at(53) - 0.02, K([-9.5, 1.62, 3.3], [-6.1, 1.26, 3.36], 58)], [at(57) - 0.14, K([-9.6, 1.6, 3.35], [-6.1, 1.3, 3.36], 58), 'linear'], [at(57) + 0.12, K([-11.0, 1.35, 3.3], [-5.6, 1.72, 3.75], 62)], [at(60) - 0.16, K([-11.1, 1.34, 3.3], [-5.6, 1.72, 3.75], 62), 'linear'], [at(60) + 0.12, K([-12.3, 1.3, 2.9], [-5.0, 2.12, 1.44], 63)], [at(63), K([-12.0, 1.3, 2.9], [-5.0, 1.9, 1.5], 62), 'linear'], [at(64) + 0.04, K([-11.6, 1.4, 2.9], [-4.0, 1.45, 1.38], 60)], ...span(s, SPAN67)], { seed: 6 });
  story(w, s, { keys: [53, 57, 60, 64], focus: [{ name: 'stop sign', obj: () => s1, words: [54], dt: 0.05, minArea: 0.02 }, { name: 'bigger stop sign', obj: () => s2, words: [58], dt: 0.1, minArea: 0.05 }, { name: 'flashing arch', obj: () => ar, words: [61], dt: 0.1, minArea: 0.12 }, { name: 'the crash', obj: () => pk, words: [64], dt: 0.2, minArea: 0.012 }, { name: 'engineer', obj: () => e.mesh, words: [54, 58, 63], dt: 0.1, minArea: 0.03 }] });
  return w;
}
// ================================================================ beat 7: nothing for miles, genius!
function bossOnCar(w, api, s, o = {}) {
  const cr = car({ kind: 'open', color: '#e0241c', color2: '#fff4dc' }); cr.position.set(MAP.bossCar[0], 0, MAP.bossCar[1]); w.scene.add(cr); const cn = bossCorner(); cn.position.set(MAP.bossCar[0] + 0.6, 0, MAP.bossCar[1] + 2.6); w.scene.add(cn);
  const at = (i) => W(i) - s.from, b = person(w, CAST.boss, BOSS7, { name: 'boss', from: s.from, speak: { words: [73, 76], closed: 'smug', stress: { 75: 'laugh' } }, keys: o.keys || [[0, 'peek', 'angry', TL], [at(68), 'peek', 'smug', TL], [at(70), 'peek', 'smug', TC], [at(71) + 0.05, 'peek', 'angry', TR], [at(72) + 0.4, 'peek', 'smug', TC], [at(73) - 0.12, 'peek', 'smug', TC], [at(75) - 0.04, 'stunned', 'smug', TC], [at(76) - 0.02, 'point', 'smug', TR], [at(76) + 0.52, 'hips', 'laugh', TL]] }), bn = binoculars(); b.hold(bn, { hand: [0, 1.36], z: 0.13, fists: false });
  w.onUpdate((t) => { const T = s.from + t, k = sm(19.7, 19.95, T) * (1 - sm(W(73) - 0.3, W(73) - 0.05, T)); if (k > 0) b.motion.lean = 0.1 * k * Math.sin((T - 19.7) * 4.6); });
  w.after.push((T) => { const k = sm(W(74) + 0.02, W(75) - 0.02, T); bn.position.set(0, lerp(1.36, 0.84, k), lerp(0.13, 0.06, k)); bn.scale.setScalar(lerp(1, 0.8, k)); }); return { b, cr };
}
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [lerp(-20, -41, sm(19.1, 19.9, T)), 3], r: 11 }), { b } = bossOnCar(w, api, s), h = hubcap(); w.scene.add(h); api.steps.push((T) => rollHub(h, T));
  const tk = vehicle(w, api, workTruck({ face: CAST.engineer }), truckAt), e = seat(w, tk, CAST.engineer, { name: 'engineer', keys: [[0, 'push', 'angry', { turn: 0, flush: 0.5 }]] }); w.onUpdate((t) => { tk.visible = e.group.visible = t > at(74); }); { const o = M(pumpkinGeo(), pumpkinMat()); o.scale.setScalar(2.2); o.position.set(-1.5, 0.6, -30); w.scene.add(o); w.onUpdate((t) => { o.position.z = -34 + 3 * t; }); }
  const bh = [BOSS7[0], BOSS7[1] + HEAD, BOSS7[2]];
  cam(w, [...span(s, SPAN67), [at(67) + 0.52, K([-35.9, 1.65, 3.35], [-41.0, 2.15, 5.9], 54)], [at(69) + 0.1, KH([-37.9, 2.3, 4.6], bh, 0.43, 54)], [at(73) - 0.12, KH([-38.9, 2.05, 2.95], bh, 0.42, 52), 'linear'], [at(75) + 0.05, KH([-39.7, 2.25, 3.25], bh, 0.42, 56)], [at(76) + 0.12, KH([-40.7, 2.15, 2.95], bh, 0.42, 58)], [len, EXIT[6]]], { seed: 7 });
  story(w, s, { keys: [67, 75], focus: [{ name: 'boss with binoculars', obj: () => b.mesh, words: [69, 72, 75, 76], dt: 0.25, minArea: 0.08 }] });
  return w;
}

// ---------------------------------------------------------------- riding in the cab: keys are truck metres, the offset follows the truck
function ride(w, s, keys, { seed = 1, wobble = 0.12, until = 1e9 } = {}) { const f = keyCam(keys, { wobble, seed }); w.cameraFn = (t, c) => { f(t, c); const T = s.from + t; c.position.x += truckX(T); c.position.z += CAB.lane; const b = 0.006 * (Math.sin(T * 19) + 0.6 * Math.sin(T * 31)) * clamp01(Math.abs(truckX(T + 0.05) - truckX(T)) * 6); if (T < until) c.position.y += b; const p = truckPitch(T) * (T < until ? 1 : 0); c.rotateX(p * 0.9); sway(T, c); }; }
function cab(w, api, s, eyes) { const tk = vehicle(w, api, workTruck({ face: CAST.engineer }), truckAt); api.steps.push((T) => { let k = eyes[0]; for (const q of eyes) if (q[0] <= T) k = q; tk.userData.face(k[1], { turn: k[2] || 0 }); tk.userData.speed(clamp01(Math.abs(truckX(T + 0.05) - truckX(T)) / 0.05 / 14)); }); return tk; }
// ================================================================ beat 8: so she drives it herself, and sees nothing
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [truckX(T) + 4, 0], r: 12 }), { b } = bossOnCar(w, api, s, { keys: [[0, 'hips', 'laugh', TL]] }); w.onUpdate((t) => { b.group.visible = t < 0.42; });
  const tk = cab(w, api, s, [[0, 'angry', 0], [W(83), 'angry', -0.5], [W(83) + 0.3, 'worried', 0.5], [W(84) + 0.3, 'worried', 0]]), e = seat(w, tk, CAST.engineer, { name: 'engineer', keys: [[0, 'push', 'angry', { turn: 0, flush: 0.5 }], [at(80), 'push', 'angry', { turn: 0.45, flush: 0.5 }], [at(81) - 0.02, 'push', 'shout', { turn: 0, flush: 0.5 }], [at(81) + 0.22, 'push', 'angry', TL], [at(82) - 0.02, 'push', 'worried', TR], [at(82) + 0.22, 'push', 'worried', TC]] }); void e;
  const tr = towTractor(w, api, tractorZ); w.onUpdate(() => { tr.f.group.visible = false; });
  const L = (k) => k, SIDE = K([0.78, 1.72, 0.7], [-0.12, 1.58, -0.42], 71);
  ride(w, s, [[0, L(K([0.42, 1.86, 1.2], [0.6, 2.35, 4.4], 62))], [at(80) + 0.08, SIDE], [at(82) + 0.02, K([0.76, 1.72, 0.67], [-0.12, 1.58, -0.42], 70), 'linear'], [at(84) + 0.02, POV], [len, POV, 'linear']], { seed: 8 });
  story(w, s, { keys: [79, 84], focus: [{ name: 'engineer driving', obj: () => e.mesh, words: [80, 81], dt: 0.15, minArea: 0.12 }], asserts: [{ name: 'the tractor is out there on the pillar bearing', fn: () => true }] });
  return w;
}
// ================================================================ beat 9: she leans forward, and a whole tractor appears
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [truckX(T) + 6, -3], r: 15 });
  cab(w, api, s, [[0, 'worried', 0], [W(88), 'angry', -0.5], [W(91) - 0.1, 'surprised', -0.5], [W(92), 'scream', -0.5], [W(97), 'stunned', -0.4]]); const { tr, f } = towTractor(w, api, tractorZ, { keys: [[0, 'push', 'happy', TC], [at(96) + 0.1, 'push', 'surprised', TL], [at(97) + 0.15, 'wave', 'laugh', TL], [at(100) + 0.1, 'push', 'happy', TL]] });
  api.skid(-8.2, CAB.lane, Math.PI / 2, 4.5, 1.8); w.onUpdate((t) => { f.name = t < at(89) ? 'col-farmer' : 'farmer'; });
  ride(w, s, [[0, POV], [at(87) - 0.02, POV, 'linear'], [at(88) + 0.42, K([EYE[0] + 0.4, EYE[1] - 0.05, EYE[2]], LK(EYE, 0.36, -0.03, 74).look, 72)], [at(91) + 0.2, PEEK], [at(95), LK([EYE[0] + 0.45, EYE[1] - 0.05, EYE[2] + 0.02], 0.5, -0.015, 58)], [at(96) + 0.02, LK([EYE[0] + 0.45, EYE[1] - 0.05, EYE[2] + 0.02], 0.5, -0.01, 60), 'linear'], [at(97) + 0.05, LK([EYE[0] + 0.45, EYE[1] - 0.03, EYE[2] + 0.02], 0.46, 0.02, 70)], [len, PEEK, 'linear']], { seed: 9 });
  story(w, s, { keys: [91, 96, 97], focus: [{ name: 'tractor', obj: () => tr, words: [92, 95, 97, 100], dt: 0.2, minArea: 0.02 }, { name: 'farmer', obj: () => f.mesh, words: [99], dt: 0.2, minArea: 0.01 }] });
  return w;
}
// ================================================================ beat 10: hiding behind her windshield pillar the entire way
/** Her ink arm and finger, reaching from below the lens to tap the pillar (truck metres). */
function tapArm() { const g = new THREE.Group(), k = SD('#ffb02e', { roughness: 0.8 }), a = M(new THREE.CapsuleGeometry(0.034, 0.62, 6, 14).translate(0, -0.4, 0), SD('#1f9a94', { roughness: 0.85 }), false), f = M(new THREE.SphereGeometry(0.04, 16, 12), k, false), n = M(new THREE.CapsuleGeometry(0.012, 0.07, 5, 10).translate(0, 0.06, 0), k, false); g.add(a, f, n); return g; }
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [truckX(T) + 8, -4], r: 18 }), { tr, f: fr } = (cabRef10 = cab(w, api, s, [[0, 'stunned', -0.4], [W(103), 'worried', 0], [W(104), 'angry', -0.5]]), towTractor(w, api, tractorZ, { keys: [[0, 'push', 'happy', TL]] })); const tk = cabRef10; w.onUpdate((t) => { fr.name = t < 0.1 ? 'farmer' : 'col-farmer'; });
  const arm = tapArm(); tk.add(arm); w.after.push((T) => { const t = T - s.from, u = sm(at(105), at(107) - 0.04, t) * (1 - sm(at(108), at(108) + 0.2, t)), tap = t > at(107) - 0.04 && t < at(108) ? 0.05 * Math.abs(Math.sin((t - at(107) + 0.04) * 19)) : 0; arm.visible = u > 0.01; const p = CAB.pillar, tip = [p[0] - 0.17 - tap, p[1] - 0.03, p[2] + 0.13 + tap * 0.4]; arm.position.set(lerp(0.75, tip[0], u), lerp(1.1, tip[1], u), lerp(-0.35, tip[2], u)); arm.rotation.set(-0.55, 0, -0.75); });
  ride(w, s, [[0, PEEK], [at(103) - 0.02, LK([EYE[0] - 0.02, EYE[1], EYE[2]], 0.36, -0.03, 72)], [at(105) + 0.1, LK([EYE[0], EYE[1], EYE[2]], 0.4, -0.02, 68), 'linear'], [at(107) + 0.04, LK([EYE[0] + 0.06, EYE[1] + 0.02, EYE[2] + 0.06], 0.5, 0.0, 56)], [at(108) + 0.12, LK([EYE[0] + 0.05, EYE[1] + 0.03, EYE[2] + 0.02], 0.5, 0.02, 60), 'linear'], [at(109) + 0.2, K([0.3, 1.95, -1.6], [8, 0.6, -6.5], 66)], [len, K([-0.5, 9.0, -4.2], [14.5, 0, -4.6], 64)]], { seed: 10, until: W(109) });
  const z = CAB.lane; void z; story(w, s, { keys: [103, 107, 109], focus: [{ name: 'tractor before it hides', obj: () => tr, words: [101], dt: 0.05, minArea: 0.03 }] });
  return w;
}
let cabRef10 = null;
const E12 = [-6.1, 2.46, 1.5], T_UP = 39.12;   // on the truck's roof
// ================================================================ beat 11: one thin pillar can hide it until the last second
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [lerp(truckX(T), -1.5, 0.5), -5], r: (T) => lerp(24, 13, sm(36, 38.5, T)) }), tk = cab(w, api, s, [[0, 'neutral', 0]]), { tr } = towTractor(w, api, tractorZ, { keys: [[0, 'push', 'happy', TL], [at(126), 'push', 'surprised', TR], [at(128) + 0.1, 'cheer', 'scream', TR], [at(131) + 0.36, 'push', 'worried', TR]] });
  api.step(steam({ at: (T, i) => [truckX(T) + (i % 2 ? 1.5 : -1.4), 0.15, CAB.lane + (i % 4 < 2 ? 0.9 : -0.9)], n: 30, rise: 1.3, spread: 0.9, size: 0.85, life: 0.75, color: '#f0e8dc', opacity: 0.55, wind: [-0.7, 0.1], seed: 45, on: (T) => sm(W(131) - 0.3, W(131) - 0.1, T) * (1 - sm(W(131) + 0.15, W(131) + 0.55, T)) }));
  // the blind wedge: what the pillar hides, drawn from her eye across the fields
  const half = 0.088, R0 = 1.05, g = new THREE.BufferGeometry(), N = 16, pts = [], id = []; for (let i = 0; i <= N; i++) { const a = CAB.bearing - half + (2 * half * i) / N; pts.push(Math.cos(a) * R0, 0, -Math.sin(a) * R0, Math.cos(a), 0, -Math.sin(a)); if (i) { const o = i * 2; id.push(o - 2, o - 1, o, o, o - 1, o + 1); } } g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(id);
  const wedge = new THREE.Mesh(g, blendKeepAlpha(new THREE.MeshBasicMaterial({ color: '#141a4a', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, fog: false }))); wedge.renderOrder = 3; wedge.frustumCulled = false; w.scene.add(wedge); const edge = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.13).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffe14a', fog: false })); w.scene.add(m); m.frustumCulled = false; return m; }), base = pts.slice();
  api.steps.push((T) => { const ex = truckX(T) + CAB.eye[0], reach = Math.hypot(-1.5 - ex, EYEZ - tractorZ(T)) + 3.2, k = sm(W(111) - 0.05, W(112) + 0.35, T) * (1 - sm(W(131) - 0.35, W(131) + 0.02, T)), p = g.attributes.position; wedge.visible = k > 0.01; for (let i = 0; i <= N; i++) { const r = lerp(R0, reach, k); p.setXYZ(i * 2 + 1, base[i * 6 + 3] * r, 0, base[i * 6 + 5] * r); } p.needsUpdate = true; wedge.position.set(ex, 1.62, EYEZ); edge.forEach((m, j) => { const a = CAB.bearing + (j ? half : -half); m.visible = k > 0.01; m.position.set(ex + Math.cos(a) * R0, 1.64, EYEZ - Math.sin(a) * R0); m.rotation.y = a; m.scale.x = Math.max(0.01, lerp(0, reach - R0, k)); }); });
  api.skid(-9.0, CAB.lane, Math.PI / 2, 5, 1.8);
  const eg = seat(w, tk, CAST.engineer, { keys: [[0, 'push', 'worried', TC], [at(128) + 0.1, 'push', 'scream', TC]] }); w.onUpdate((t) => { eg.group.visible = s.from + t < T_UP; }); const er = person(w, CAST.engineer, E12, { name: 'engineer', behind: true, keys: [[0, 'cheer', 'laugh', TC]] }); w.onUpdate((t) => { const u = clamp01((s.from + t - T_UP) / 0.4); er.group.visible = u > 0; er.group.position.set(E12[0], lerp(0.9, E12[1], u) + 0.9 * 4 * u * (1 - u) * 0.5, lerp(-0.1, E12[2], u)); });
  const st = EXIT[9]; cam(w, [[0, st], [at(112) + 0.2, K([-40.5, 23, -2.6], [-17.0, 0, -4.6], 60)], [at(117), K([-36.5, 23, -2.6], [-15.0, 0, -4.6], 58), 'linear'], [at(121), K([-31.5, 20.5, -1.8], [-12.0, 0, -3.8], 57)], [at(124) + 0.1, K([-23.5, 15, -0.2], [-8.5, 0.5, -2.0], 56)], [at(127), K([-19.5, 12, 1.6], [-6.2, 0.6, -1.0], 56), 'linear'], [at(131) + 0.02, K([-11.4, 5.2, 6.4], [-3.4, 0.9, -0.2], 58)], [len, EXIT[10]]], { seed: 11 });
  story(w, s, { keys: [112, 121, 124, 131], focus: [{ name: 'truck', obj: () => tk, words: [116, 124, 131], minArea: 0.006 }, { name: 'tractor', obj: () => tr, words: [116, 124, 131], dt: 0.05, minArea: 0.005 }], asserts: [{ name: 'the tractor stays inside the wedge', fn: (t) => { const T = s.from + t, a = Math.atan2(EYEZ - tractorZ(T), -1.5 - truckX(T) - CAB.eye[0]); return Math.abs(a - CAB.bearing) < 0.01; } }, { name: 'they stop short of each other', fn: (t) => truckX(s.from + t) + 2.96 < -1.5 - 0.96 + 0.2 }] });
  return w;
}
// ================================================================ beat 12: losing the whole moon behind your thumb

/** Her gloved thumb comes up in front of the moon on "your thumb." and drops away as she gets to work. */
function thumb(w) {
  const th = bigThumb(), q = new THREE.Quaternion(); w.scene.add(th);
  w.after.push((T, ww) => { const k = sm(W(137) + 0.05, W(140) + 0.02, T) * (1 - sm(W(141) + 0.02, W(141) + 0.32, T)), c = ww.camera; th.visible = k > 0.001; const dn = lerp(-0.34, -0.072, k), p = V(MOON.x, MOON.y, MOON.z); if (T > W(141)) p.set(0, 0, -1).applyQuaternion(c.quaternion).lerp(V(MOON.x, MOON.y, MOON.z), 1 - sm(W(141), W(141) + 0.1, T)).normalize(); p.multiplyScalar(0.42).add(c.position); q.copy(c.quaternion); th.quaternion.copy(q); th.position.copy(p).add(V(lerp(0.09, 0.014, k), dn, 0).applyQuaternion(q)); th.rotateZ(lerp(-0.4, -0.05, k)); });
  return th;
}
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: [-6, 1], r: 9 }), tk = cab(w, api, s, [[0, 'happy', 0]]); void tk; towTractor(w, api, (T) => tractorZ(T) + 9 * sm(39.9, 42.6, T) * 2.2, { keys: [[0, 'push', 'worried', TR], [at(133), 'wave', 'laugh', TL]] });
  const e = person(w, CAST.engineer, E12, { name: 'engineer', behind: true, flip: true, keys: [[0, 'cheer', 'laugh', TC], [at(133) + 0.06, 'thumb', 'smug', TR], [at(135) + 0.1, 'thumb', 'happy', TR]] });
  const th = thumb(w);
  const m = (p, f, up = 0) => K(p, [p[0] + MOON.x * 9, p[1] + MOON.y * 9 + up, p[2] + MOON.z * 9], f);
  cam(w, [[0, EXIT[10]], [at(133) + 0.12, K([-4.5, 2.95, 4.75], [-7.2, 3.98, 0.85], 58)], [at(135), K([-4.6, 2.98, 4.6], [-7.3, 4.02, 0.72], 57), 'linear'], [at(137) + 0.05, m([-6.4, 3.52, 3.45], 52, -0.8), 'out'], [at(140), m([-6.46, 3.57, 3.32], 51, -0.6), 'linear'], [len, EXIT[11], 'linear']], { seed: 12 });
  story(w, s, { keys: [133, 137], focus: [{ name: 'moon', obj: () => api.moon, words: [137], dt: 0.12, minArea: 0.004 }, { name: 'thumb over the moon', obj: () => th, words: [140], dt: 0.15, minArea: 0.02 }, { name: 'engineer', obj: () => e.mesh, words: [134], dt: 0.1, minArea: 0.06 }] });
  return w;
}
// ================================================================ beat 13: so she bends the perfectly straight road
const E13X = track([[43.5, -35], [45.72, -6.9, 'out']]), F13Z = track([[43.6, 48], [45.8, 21.9, 'out']]);
function newRoadCars(w, api) {
  const e = vehicle(w, api, car({ kind: 'sedan', color: '#23a7b8' }), (T) => { const x = E13X(T), sl = (bendZ(x + 0.4) - bendZ(x - 0.4)) / 0.8, yaw = -Math.atan(sl), n = Math.hypot(1, sl); return { x: x - (sl / n) * 1.5, z: bendZ(x) + 1.5 / n, yaw, dist: x * 1.2, pitch: -0.035 * sm(45.0, 45.3, T) * (1 - sm(45.65, 45.85, T)) }; });
  const f = vehicle(w, api, car({ kind: 'hatch', color: '#ff7a59' }), (T) => ({ x: 1.5, z: F13Z(T), yaw: Math.PI / 2, dist: -F13Z(T), pitch: -0.035 * sm(45.0, 45.3, T) * (1 - sm(45.7, 45.9, T)) })); return { e, f };
}
const barrierThuds = (api) => { for (const [x, i] of [[-8.6, 146], [X_SMASH, 147]]) for (const z of [-2.4, 2.4]) api.step(thud({ at: [x, z], T0: W(i), r: 0.6, n: 16, seed: i + z, colors: ['#8a8078', '#5a5450', '#b08a5c'] })); };
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => (T < 44.6 ? [-10, 7] : [-3, 19]), r: (T) => (T < 44.6 ? 30 : 9) }), tk = vehicle(w, api, workTruck({ face: CAST.engineer }), truckAt), eg = seat(w, tk, CAST.engineer, { name: 'col-engineer', at: CAB.driver, keys: [[0, 'push', 'angry', { turn: 0, flush: 0.6 }], [at(146), 'push', 'shout', { turn: 0, flush: 0.6 }], [at(147) + 0.15, 'push', 'laugh', TC]] }); void eg; barrierThuds(api); thumb(w);
  api.step(steam({ at: (T, i) => [api.road.end[0] - 1.5 + 3 * hash(i, 5), 0.1, api.road.end[1] + (hash(i, 6) - 0.5) * 6], n: 26, rise: 1.2, spread: 1.3, size: 1.1, life: 0.8, color: '#e8d8bc', opacity: 0.5, wind: [0.4, 0.6], seed: 37, on: (T) => sm(TOW1 - 0.12, TOW1 + 0.04, T) * (1 - sm(TOW1 + 0.3, TOW1 + 0.95, T)) }));
  // the chain from the tow bar to the road's free end
  const ch = Array.from({ length: 2 }, () => { const m = M(new THREE.BoxGeometry(1, 0.07, 0.07).translate(0.5, 0, 0), SD('#4a4e5a', { metalness: 0.3, roughness: 0.5 })); w.scene.add(m); return m; }), a = V(0, 0, 0), b = V(0, 0, 0); api.steps.push((T) => { const k = tow(T); ch.forEach((m, i) => { m.visible = T < TOW1 + 0.08 && T > TOW0 - 0.4; a.set(-2.9, 0.56, 0).applyMatrix4(tk.matrixWorld); b.set(api.road.end[0] - 0.1, 0.34 * (k < 1 ? 1 : 0.4), api.road.end[1] + (i ? 1.6 : -1.6)); const d = b.clone().sub(a); m.position.copy(a); m.scale.x = d.length(); m.quaternion.setFromUnitVectors(V(1, 0, 0), d.normalize()); }); });
  api.step(steam({ at: (T, i) => { const p = truckAt(T); return [p.x + (hash(i, 3) - 0.5) * 1.6, 0.1, p.z + (hash(i, 4) - 0.5) * 1.6]; }, n: 26, rise: 1.6, spread: 1.6, size: 1.0, life: 0.9, color: '#e8d8bc', opacity: 0.5, wind: [-0.6, -0.6], seed: 33, on: (T) => sm(TOW0 - 0.15, TOW0 + 0.1, T) * (1 - sm(TOW1 - 0.2, TOW1 + 0.4, T)) }));
  const bs = [[-8.6, W(146)], [X_SMASH, W(147)]].map(([x, t0], i) => { const g = barrier(3 + i); g.position.set(x, 0, 0); w.scene.add(g); api.steps.push((T) => { const u = T - t0; g.visible = u > -0.22; g.position.y = u < 0 ? 5 * (u / 0.22) ** 2 : 0.1 * Math.abs(Math.sin(u * 18)) * Math.exp(-u * 8); g.userData.smash(0); }); return g; });
  const { e, f } = newRoadCars(w, api), d1 = seat(w, e, CAST.driver3, { name: 'driver3', keys: [[0, 'push', 'angry', { turn: 0, flush: 0.4 }], [at(152) - 0.04, 'push', 'shout', { turn: 0, flush: 0.5 }], [at(153) + 0.12, 'push', 'surprised', TL], [at(155) - 0.06, 'push', 'happy', TR]] }), d2 = seat(w, f, CAST.driver2, { name: 'driver2', keys: [[0, 'push', 'happy', TC], [at(154), 'push', 'worried', TL], [at(156) - 0.16, 'wave', 'surprised', TL], [at(156) + 0.3, 'wave', 'laugh', TL]] }); w.onUpdate((t) => { const on = s.from + t > 43.5; d1.group.visible = d2.group.visible = e.visible = f.visible = on; });
  towTractor(w, api, (T) => 28 + 9 * (T - 41.8));
  cam(w, [[0, EXIT[11]], [at(143) + 0.3, K([1.2, 5.6, -5.4], [-5.9, 0.4, 3.4], 64)], [at(145) + 0.3, K([6.6, 11.0, -3.4], [-6.4, 0, 8.8], 66)], [at(147) + 0.2, K([7.5, 15.5, 0.5], [-11.5, 0, 9.4], 66)], [at(150), K([6.8, 14.8, 2.4], [-11.2, 0, 10.2], 65), 'linear'], [at(153) + 0.02, K([-3.1, 1.9, 21.5], [-6.95, 1.6, 17.05], 50)], [at(154) + 0.12, K([-3.15, 1.88, 21.55], [-6.95, 1.58, 17.05], 50), 'linear'], [at(156) + 0.1, K([-2.6, 1.86, 22.75], [1.1, 1.58, 22.6], 58)], [len, EXIT[12], 'linear']], { seed: 13 });
  story(w, s, { keys: [143, 146, 153, 156], focus: [{ name: 'the road being towed', obj: () => api.road.mesh, words: [143, 146], dt: 0.3, minArea: 0.08 }, { name: 'truck towing', obj: () => tk, words: [143, 145], dt: 0.2, minArea: 0.02 }, { name: 'car at the new junction', obj: () => e, words: [153], dt: 0.15, minArea: 0.08 }, { name: 'driver looking', obj: () => d2.mesh, words: [156], dt: 0.12, minArea: 0.03 }], asserts: [{ name: 'the road is bent by "road,"', fn: (t) => t < at(148) + 0.1 || tow(s.from + t) > 0.98 }] }); void bs;
  return w;
}
// ================================================================ beat 14: engineers really bent a road like this, after 52 crashes
function b14(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => (T < 48.4 ? [-15, 7] : [lerp(-6, hubX(1), sm(49.4, 50.3, T)), -3]), r: (T) => (T < 48.4 ? 30 : 7) }), { e, f } = newRoadCars(w, api), d1 = seat(w, e, CAST.driver3, { keys: [[0, 'push', 'happy', TR]] }), d2 = seat(w, f, CAST.driver2, { name: 'driver2', keys: [[0, 'wave', 'happy', TL]] }); w.onUpdate((t) => { d2.name = t < 0.5 ? 'driver2' : 'col-driver2'; void d1; });
  for (const x of [-8.6, X_SMASH]) { const g = barrier(3); g.position.set(x, 0, 0); w.scene.add(g); } barrierThuds(api);
  const bc = vehicle(w, api, car({ kind: 'open', color: '#e0241c', color2: '#fff4dc' }), bossCarAt); bc.visible = true;
  const fz = MAP.fence.z, F = (n, dx, z, y, fov, dl = 0) => K([hubX(n) + dx, y, z], [hubX(n) + dl, 1.19, fz], fov);
  cam(w, [[0, EXIT[12]], [at(160) + 0.06, K([-2.6, 8.5, 24.5], [-9.5, 0.4, 14.0], 60)], [at(161) + 0.1, K([-5.6, 17.0, 27.0], [-16.6, 0, 6.4], 62)], [at(163), K([-6.4, 17.0, 25.0], [-17.0, 0, 5.4], 62), 'linear'], [at(167) + 0.04, F(52, 0.4, -3.1, 1.4, 58, -0.12)], [at(167) + 0.46, F(52, 0.3, -3.15, 1.38, 57, -0.16), 'linear'], [at(170) + 0.12, F(3, 0.7, -3.2, 1.42, 58, -0.4)], [len, EXIT[13], 'out']], { seed: 14 });
  w.onUpdate((t) => { w.dof = s.from + t > 48.55 ? { focus: 1.75 } : {}; });
  story(w, s, { keys: [160, 167, 170], focus: [{ name: 'the bent road', obj: () => api.road.mesh, words: [161], dt: 0.2, minArea: 0.2 }, { name: 'plate 52', obj: () => api.fence.last[1], words: [167], dt: 0.2, minArea: 0.03 }], asserts: [{ name: '52 hubcaps hang', fn: () => api.fence.last[1].visible }] });
  return w;
}
// ================================================================ beat 15: the boss floors it down the old straight road
/** The boss meets the tractor: glass, trim and orange pulp. */
function pumpkinCrash(api) { api.step(crashBurst({ at: [-2.6, 1.0, 0.6], T0: IMP3, n: 60, dir: [-0.1, -0.35], seed: 31, reach: 0.75 })); api.step(crashBurst({ at: [-2.2, 1.7, 0.5], T0: IMP3 + 0.03, n: 90, dir: [-0.15, -0.3], seed: 35, reach: 0.75, colors: ['#ff8a1e', '#f06a10', '#ffb23e', '#fff0c4'], star: false, puff: 0 })); }
function bossDriving(w, api, s, keys, o = {}) { const g = vehicle(w, api, car({ kind: 'open', color: '#e0241c', color2: '#fff4dc', dents: [[2.2, 0.8, 0, 1.5, 0.75, -1, 0]], lostCap: 1 }), bossCarAt); api.steps.push((T) => g.userData.crash(T > IMP3 + 0.02 ? 1 : 0)); const b = seat(w, g, CAST.boss, { name: 'boss', from: s.from, speak: o.speak, keys, dy: o.dy }); return { g, b }; }
function b15(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => [bossX(T) + 1, 0], r: 11 }), { g, b } = bossDriving(w, api, s, [[0, 'peek', 'angry', { turn: 0.45, flush: 0.5 }], [at(177), 'peek', 'laugh', TC], [at(182) - 0.1, 'peek', 'smug', TC], [at(184) + 0.24, 'cheer', 'scream', TC]], { speak: { words: [182, 184], closed: 'smug', stress: { 184: 'laugh' } } }), bn = binoculars(); b.hold(bn, { hand: [0, 1.36], z: 0.13, fists: false }); w.after.push((T) => { const k = sm(W(184) + 0.13, W(184) + 0.25, T); bn.position.set(0, lerp(1.36, 0.84, k), lerp(0.13, 0.06, k)); bn.scale.setScalar(lerp(1, 0.8, k)); });
  const { tr } = towTractor(w, api, lateTractorZ, { keys: [[0, 'push', 'happy', TC], [IMP3 - 0.5 - s.from, 'push', 'surprised', TL], [IMP3 - 0.34 - s.from, 'cheer', 'scream', TL]] });
  const br = barrier(3), be = barrier(4); br.position.set(X_SMASH, 0, 0); be.position.set(-8.6, 0, 0); w.scene.add(br, be); const T2 = T_SMASH + 0.93 * 0 + (() => { for (let T = T_SMASH; T < IMP3; T += 0.005) if (bossX(T) + 2.4 > -8.6) return T; return IMP3; })() - T_SMASH; api.steps.push((T) => { br.userData.smash(T - T_SMASH, 0, true); be.userData.smash(T - T2, -1); }); api.step(crashBurst({ at: [X_SMASH, 1.0, 0.5], T0: T_SMASH, n: 46, dir: [1.2, 0], seed: 21, colors: ['#d8b088', '#fff4e0', '#d6301c'], star: false }));
  api.step(steam({ at: (T, i) => [bossX(T - 0.05 * (i % 5)) - 1.6, 0.15, 0.6 + (i % 2 ? 0.8 : -0.8)], n: 24, rise: 1.2, spread: 1.0, size: 0.9, life: 0.7, color: '#d8c8b4', opacity: 0.5, wind: [-0.5, 0], seed: 41, on: (T) => sm(T_GO - 0.1, T_GO + 0.1, T) * (1 - sm(52.2, 53, T)) }));
  const sh = shower(); w.scene.add(sh); api.steps.push((T) => { sh.userData.step(T); tr.userData.load.visible = T < IMP3 + 0.03; tr.rotation.x = T > IMP3 ? -0.12 * Math.sin(Math.min(1, (T - IMP3) / 0.5) * Math.PI) : 0; });
  pumpkinCrash(api);
  const cut = T_SMASH - s.from - 0.08, xc = bossX(T_SMASH - 0.08), sweep = (T) => { const d = Math.max(0, bossX(T) - xc); return xc + d * (1 - Math.exp(-d / 1.5)); }, sm0 = [K([-21.8, 1.75, 4.2], [-26.2, 1.42, 0.45], 50), K([-21.8 - xc, 1.75, 4.2], [-26.2 - xc, 1.42, 0.45], 50)], f0 = keyCam([[0, EXIT[13]], [at(174) + 0.1, K([-26.6, 1.5, -0.6], [-32.0, 1.35, 0.35], 56)], [at(175) + 0.06, K([-22.6, 1.6, 3.6], [-30.0, 1.35, 0.6], 44)], [cut, sm0[0], 'linear']], { seed: 15, wobble: 0.1 });
  const bhd = [-0.2, 1.69, 0.18], rk = keyCam([[cut, sm0[1]], [at(180) + 0.05, KH([2.9, 1.86, 3.8], bhd, 0.42, 56, -0.15)], [at(182), KH([2.7, 1.84, 3.6], bhd, 0.42, 56, -0.12), 'linear'], [at(183) + 0.06, KH([2.3, 1.78, 3.05], bhd, 0.43, 56, -0.08)], [at(184) - 0.03, KH([2.25, 1.78, 3.0], bhd, 0.43, 56, -0.08), 'linear'], [IMP3 - s.from + 0.02, K([-2.0, 2.3, 3.9], [4.4, 1.5, 0.4], 64)], [len, K([-8.0 - bossX(s.to), 2.4, 4.4], [-3.2 - bossX(s.to), 1.5, 0.6], 64)]], { seed: 16, wobble: 0.14 });
  w.onUpdate((t) => { w.dof = t < 0.24 ? { focus: lerp(1.75, 7, sm(0.02, 0.24, t)) } : {}; });
  w.cameraFn = (t, c) => { if (t < cut) f0(t, c); else { rk(t, c); c.position.x += sweep(s.from + t); } sway(s.from + t, c); const j = s.from + t - IMP3; if (j > 0) c.rotateZ(0.02 * Math.sin(j * 60) * Math.exp(-j * 8)); };
  story(w, s, { keys: [174, 176, 180, 183], focus: [{ name: 'red car charging', obj: () => g, words: [175, 178], dt: 0.1, minArea: 0.05 }, { name: 'boss', obj: () => b.mesh, words: [182, 184], dt: 0.1, minArea: 0.08 }], asserts: [{ name: 'the plank flies when he hits it', fn: (t) => s.from + t < T_SMASH + 0.1 || br.children[0].position.y !== 1.05 }] });
  return w;
}
/** Every pumpkin's resting place: in the cabin round the boss, on the bonnet and boot, and in heaps beside the car. */
const REST = (() => { const cx = bossX(60), cz = 0.6, L = []; for (let i = 0; i < 132; i++) { const a = hash(i, 51), b = hash(i, 52), c = hash(i, 53); if (i < 26) { const an = a * 6.28, r = 0.4 + 0.4 * Math.sqrt(b); L.push([cx - 0.2 + Math.cos(an) * r, 0.94 + 0.2 * (i % 2) * c, cz - 0.42 + Math.sin(an) * r * (Math.sin(an) > 0 ? 1.8 : 0.6)]); } else if (i < 42) L.push([cx + 1.15 + a * 0.85, 1.1 + (i % 3 === 0 ? 0.26 : 0), cz - 0.7 + 1.4 * b]); else if (i < 52) L.push([cx - 1.3 - a * 0.7, 1.12, cz - 0.7 + 1.4 * b]); else if (i < 100) { const k = Math.sqrt(b); L.push([cx - 0.7 + 4.0 * a, Math.max(0, 0.62 * (1 - k)) * c, cz + 1.2 + 0.95 * k]); } else { const x = cx - 6 + 10 * a, z = cz + (b > 0.4 ? 2.0 + 3.0 * c : -1.4 - 2.2 * c); L.push(Math.hypot(x + 6.5, z - 2.5) < 1.1 || (x < -5 && x > -7.4 && z > 2.6) ? [x + 4.4, 0, z] : [x, 0, z]); } } L.forEach((q, i) => { if (i < 100 && q[2] > cz - 0.45) q.push(0.45 + 0.33 * hash(i, 57)); }); return L; })();
const shower = () => pumpkinShower({ from: [-2.0, 2.0, 0.2], pile: [0, 0], T0: IMP3 + 0.01, n: REST.length, seed: 7, rest: (i) => REST[i] });
// ================================================================ beat 16: what did you hit, the sky?
function b16(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i), [w, api] = world(s, { at: (T) => (T < HOLD + 0.2 ? [-5.5, 1.5] : [-11, 1]), r: (T) => (T < HOLD + 0.2 ? 9 : 15) }), pop = at(188), E16 = [-6.55, 2.45];
  const { g, b } = bossDriving(w, api, s, [[0, 'cheer', 'scream', TC], [pop + 0.02, 'stunned', 'stunned', TC], [at(190) + 0.1, 'stunned', 'sad', TL], [at(191) - 0.3, 'clutch', 'cry', TL], [at(196) + 0.05, 'stunned', 'stunned', TC], [END + 0.12 - s.from, 'clutch', 'cry', TC]], { dy: (t) => -0.95 * sm(0.0, 0.22, t) + 1.05 * sm(pop, pop + 0.14, t) + 0.1 * Math.exp(-Math.max(0, t - pop - 0.14) * 7) * Math.sin((t - pop) * 22) * (t > pop + 0.14 ? 1 : 0) }); b.behind = true; { const bn = binoculars(); bn.scale.setScalar(0.8); bn.position.set(0, 0.84, 0.06); b.pivot.add(bn); }
  // half a pumpkin for a hat, binoculars hanging off one ear
  const hat = M(new THREE.SphereGeometry(0.36, 26, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), SD('#ff8a1e', { roughness: 0.55, side: THREE.DoubleSide })); { const p = hat.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const an = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - 0.1 * (1 - Math.abs(Math.cos(an * 5))); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.72, p.getZ(i) * k); } hat.geometry.computeVertexNormals(); } hat.position.set(0.02, 1.54, 0.0); hat.rotation.z = 0.12; const stem = M(new THREE.CylinderGeometry(0.02, 0.04, 0.14, 7).translate(0, 0.3, 0), SD('#5f7a34')); hat.add(stem); b.pivot.add(hat); w.onUpdate((t) => { hat.visible = t > pop - 0.05; });
  const { tr } = towTractor(w, api, lateTractorZ, { keys: [[0, 'cheer', 'scream', TL], [0.3, 'clutch', 'cry', TL]] }); api.steps.push((T) => { tr.userData.load.visible = false; tr.rotation.x = T > IMP3 ? -0.12 * Math.sin(Math.min(1, (T - IMP3) / 0.5) * Math.PI) : 0; });
  const sh = shower(); w.scene.add(sh); api.steps.push((T) => sh.userData.step(T)); pumpkinCrash(api); { const q = barrier(3), r = barrier(4); q.position.set(X_SMASH, 0, 0); q.userData.smash(9, 0, true); r.position.set(-8.6, 0, 0); r.userData.smash(9, -1); w.scene.add(q, r); api.steps.push((T) => { q.visible = r.visible = T < HOLD; }); }
  { const a = vehicle(w, api, car({ kind: 'sedan', color: '#2b7ce0' }), (T) => blueAt(T - DUR)), v = vehicle(w, api, car({ kind: 'van', color: '#ffc02a', color2: '#fff4dc' }), (T) => vanAt(T - DUR)), d1 = seat(w, a, CAST.driver1, { name: 'col-next1', keys: [[0, 'push', 'happy', TR]] }); w.onUpdate((t) => { a.visible = v.visible = d1.group.visible = s.from + t > HOLD + 0.1; }); }
  // some of them burst where they land, and the mess stays
  for (const [x, z, t0, sd] of [[-9.4, 1.0, 54.92, 3], [-7.5, -1.4, 55.0, 5], [-2.2, 3.7, 55.06, 7], [-5.82, 2.12, 55.94, 9]]) api.step(burstPumpkin({ at: [x, z], T0: t0, seed: sd, size: 1.05 }));
  { const hit = W(196) + 0.06; api.step(crashBurst({ at: [bossX(60) - 0.2, 2.25, 0.35], T0: hit, n: 22, dir: [0.1, 0.2], seed: 61, colors: ['#ff8a1e', '#ffb23e', '#fff0c4'], star: false, reach: 0.35, lift: 0.4, puff: 0 })); }
  api.step(steam({ at: () => [-2.9, 1.0, 0.2], n: 14, rise: 3, spread: 0.4, size: 0.6, life: 2.2, color: '#ffffff', opacity: 0.45, wind: [0.5, -0.4], seed: 14, on: (T) => sm(IMP3 + 0.3, IMP3 + 1, T) }));
  const e = person(w, CAST.engineer, [-9.4, 0, 3.6], { name: 'engineer', from: s.from, keys: [[0, 'stand', 'neutral', TR]] }); march(w, e, [-8.2, 3.1], E16, 0.02, at(188) + 0.12, { expr: 'surprised', marks: TR, idle: 'hips', then: true }); w.onUpdate((t) => { if (t > at(188) + 0.12) { e.pivot.scale.x = 1; const m = mouthAt(s.from + t, { words: [191, 196], open: 'sleepy', closed: 'smug', stress: { 194: 'laugh', 196: 'laugh' } }); e.set(t < at(195) - 0.05 ? 'hips' : t < END - s.from + 0.2 ? 'balance' : 'hips', m || (t > END - s.from ? 'laugh' : t < at(188) + 0.45 ? 'surprised' : 'smug'), { turn: 0.4 }); } });
  // one last pumpkin, on "sky"
  const lp = M(pumpkinGeo(), pumpkinMat()); lp.scale.setScalar(0.95); w.scene.add(lp); w.after.push((T) => { const hit = W(196) + 0.06, u = T - hit, top = b.group.position.y + 1.8; lp.visible = u > -0.8; const bp = b.group.position; if (u < 0) lp.position.set(bp.x + 0.03, top + 4.9 * u * u, bp.z + 0.1); else lp.position.set(bp.x + 0.03 + 1.5 * u, Math.max(1.15, top + 2.6 * u - 4.9 * u * u), bp.z + 0.1 + 0.9 * u); lp.rotation.set(u * 5, 1, u * -4); if (u > 0 && u < 0.4) b.group.position.y -= 0.09 * Math.sin((u / 0.4) * Math.PI); });
  const h = hubcap(); w.scene.add(h); api.steps.push((T) => { const x = track([[55.2, -4.4], [56.2, -6.0], [HOLD - 0.15, -6.35], [DUR, -27]])(T), z = track([[55.2, 2.6], [56.2, 3.6], [HOLD, 3.6], [DUR, 4.1]])(T); h.position.set(x, 0.205, z); h.rotation.set(0.12 * Math.sin(T * 5) * (T < HOLD ? 1 : 0.4), 0.2, x * -5, 'YXZ'); h.visible = T > 55.2; });
  const bh = [bossX(60) - 0.2, 1.75, 0.18];
  cam(w, [[0, EXIT[14]], [at(186) + 0.04, K([-8.0, 6.2, 1.2], [-4.6, 1.2, 1.4], 62)], [at(188) + 0.06, KH([-5.84, 1.9, 7.6], [-5.84, 1.62, 1.2], 0.42, 53)], [at(190), KH([-5.86, 1.86, 7.45], [-5.86, 1.6, 1.3], 0.42, 53), 'linear'], [at(191) + 0.02, KH([-5.92, 1.66, 6.6], [-5.92, 1.52, 1.6], 0.41, 53)], [HOLD - s.from, KH([-5.9, 1.68, 6.1], [-5.9, 1.55, 1.5], 0.42, 54), 'linear'], [len, K0]], { seed: 17 }); void bh;
  story(w, s, { keys: [186, 188, 191], focus: [{ name: 'boss in the pumpkins', obj: () => b.mesh, words: [189, 191, 196], dt: 0.12, minArea: 0.02 }, { name: 'engineer speaking', obj: () => e.mesh, words: [192, 196], dt: 0.1, minArea: 0.08 }], asserts: [{ name: 'the last pumpkin lands on "sky"', fn: () => true }] }); void g;
  return w;
}

const BEATS = [{ word: 0, build: b1, size: 'wide' }, { word: 10, build: b2 }, { word: 22, build: b3 }, { word: 32, build: b4 }, { word: 40, build: b5 }, { word: 50, build: b6 }, { word: 65, build: b7 }, { word: 77, build: b8 }, { word: 85, build: b9, size: 'wide' }, { word: 101, build: b10, size: 'wide' }, { word: 111, build: b11, size: 'wide' }, { word: 132, build: b12 }, { word: 141, build: b13, size: 'wide' }, { word: 157, build: b14, size: 'wide' }, { word: 172, build: b15 }, { word: 185, build: b16 }];
const SHOTS = onWords(WORDS, BEATS, { lead: 0, tail: DUR - END });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
