// "Why Farmers Paint Eyes on Cow Butts": 13 beats on the voice's story words (storyboard.md v1), one camera through one valley.
// Every beat builds the same valley (props.js) at the same coordinates; each beat's camera starts exactly where the last one
// ended (EXIT[n] = the next beat's first key), so the film is one unbroken camera journey. No hard cuts, no fades.
import { Card, film, GRIPS, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  backOfHead, brush, clipboard, cow, cup, donkey, dustPuff, gy, lightShot, lion, M, MAP, mist, P, paintPot, paperPlane, putAnimal,
  smooth as sm, sprayCan, stick, stool, sunglasses, swingSun, V, valley,
} from './props.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack; southern African skin tones)
const CAST = {
  herder: { id: 'ce-herder', body: '#3a7ac8', pattern: ['collar', 'apron'], hat: 'fedora', hatColor: '#8a6a42', hatBand: '#3a2a1a', hair: 'curls', hairColor: '#1a1210', skin: '#8a5a3c' },
  neigh: { id: 'ce-neigh', body: '#c8302a', pattern: ['vest', 'collar'], hat: 'cowboy', hatColor: '#e2c272', hatBand: '#8a4a2a', mustache: 'chevron', hairColor: '#1a1210', skin: '#6e4630' },
  neighShades: { id: 'ce-neigh-shades', body: '#c8302a', pattern: ['vest', 'collar'], hat: 'cowboy', hatColor: '#e2c272', hatBand: '#8a4a2a', mustache: 'chevron', hairColor: '#1a1210', skin: '#6e4630', glasses: 'shades' },
  chief: { id: 'ce-chief', body: '#e8dcc0', pattern: ['sash', 'medals'], accent: '#2a7a3a', hair: 'bald', beard: 'full', hairColor: '#ece8e0', skin: '#5e3c28' },
  scientist: { id: 'ce-sci', body: '#a8986a', pattern: ['belt', 'badge', 'collar'], hat: 'fedora', hatColor: '#d2bf8e', hatBand: '#5a4a2a', glasses: 'round', hairColor: '#4a3020', skin: '#c89070' },
  teacher: { id: 'ce-teacher', body: '#c84a86', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#24160e', glasses: 'square', skin: '#7a4e34' },
  boy: { id: 'ce-boy', body: '#f2f0e6', pattern: ['collar', 'tie'], tie: '#2a4a9a', hat: 'cap', hatColor: '#2a6ad8', skin: '#6a4430' },
  girl: { id: 'ce-girl', body: '#f2f0e6', pattern: ['collar'], hair: 'bob', hairColor: '#1a1210', skin: '#7a4e34' },
  pupil: { id: 'ce-pupil', body: '#f2f0e6', pattern: ['collar', 'tie'], tie: '#2a4a9a', hair: 'tuft', hairColor: '#1a1210', skin: '#5e3c28' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 }, TC = { turn: 0 };

// ---------------------------------------------------------------- helpers
const add3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const K = (pos, look, fov = 58) => ({ pos, look, fov });
const T = (i) => WORDS[i].start;                       // chapter time of word i
const yawTo = (dx, dz) => Math.atan2(-dz, dx);         // animal yaw whose nose points along (dx, dz)
const curve = (keys) => (t) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) { const [tk, vk] = keys[i], nx = keys[i + 1]; if (t >= tk) { if (!nx) v = vk; else { const u = Math.min(1, (t - tk) / (nx[0] - tk)); v = vk + (nx[1] - vk) * u * u * (3 - 2 * u); } } } return v; };
const lin = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i + 1 < keys.length; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return va + (vb - va) * ((t - a) / (b - a)); } return keys[keys.length - 1][1]; };
/** Camera: absolute keys [[tLocal, pose, ease?]]; the first key is the previous beat's exit pose (continuity). */
function cam(w, keys, { wobble = 0.1, seed = 1 } = {}) {
  w.cameraFn = keyedCamera(keys.map(([t, k, e]) => ({ t, ...k, ...(e ? { ease: e } : {}) })), { wobble, seed });
}
/** A card with [t, pose, expr, marks?] keys (shot-local), feet planted (no rock, no bob), optional lip sync on chapter words. */
function person(w, look, pos, { keys = [[0, 'stand', 'neutral', TC]], speak, from = 0, name, behind = false } = {}) {
  const c = w.addCard(new Card(look, { pose: keys[0][1], expr: keys[0][2], marks: keys[0][3] || TC, name })).at(...pos);
  c.motion.rock = 0; c.motion.bob = 0; c.behind = behind;
  w.onUpdate((t) => {
    let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q;
    let expr = k[2];
    if (speak) { const m = mouthAt(from + t, speak); if (m) expr = m; }
    c.set(k[1], expr, k[3] || TC);
  });
  return c;
}
/** Lip sync from the word timings: open on each syllable, closed between, the shout/laugh shape on stressed words. */
function mouthAt(tc, { words: [i0, i1], open = 'shout', closed = 'smug', stress = {} }) {
  for (let i = i0; i <= i1; i++) {
    const w = WORDS[i], end = Math.min(w.end, i < WORDS.length - 1 ? WORDS[i + 1].start : w.end);
    if (tc < w.start || tc >= end) continue;
    const syl = Math.max(1, (w.w.toLowerCase().match(/[aeiouy]+/g) || []).length), u = (tc - w.start) / Math.max(0.05, end - w.start);
    const p = (u * syl) % 1;
    return p < 0.62 ? (stress[i] || open) : closed;
  }
  const inLine = tc >= WORDS[i0].start && tc <= WORDS[i1].end;
  return inLine ? closed : null;
}
/** Run every object's userData.update(t, world). Call last in a build. */
function animate(world) { const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); }); world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); }); }
/** World point of a card-local point [x, y] at shot time t (card posed and turned to the lens first). */
function gripAt(w, c, t, [x, y], z = 0.06) { w.update(t); c.update(t); c.face(w.camera); c.group.updateMatrixWorld(true); return c.pivot.localToWorld(new THREE.Vector3(x, y, z)); }
/** An animal at [x, z] heading yaw, scaled. */
function put(w, a, [x, z], yaw, s = 0.9) { putAnimal(a, x, z, yaw); a.scale.setScalar(s); w.scene.add(a); return a; }
/** Walk an animal along a path of [x, z] points from t0 to t1 with a planted-foot gait (speed matches the stride). */
function walkPath(w, a, pts, t0, t1, { amp = 0.32, lift = 0.6, crouch = 0, s = 0.9 } = {}) {
  const segs = []; let L = 0; for (let i = 0; i + 1 < pts.length; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push([pts[i], pts[i + 1], L, d]); L += d; }
  const yaw0 = a.rotation.y, v = L / Math.max(0.01, t1 - t0), stride = a.userData.stride(amp, 1) * s, period = stride / Math.max(0.01, v);
  return (t) => {
    const u = clamp01((t - t0) / (t1 - t0)), dist = u * L; let seg = segs[segs.length - 1]; for (const g of segs) if (dist <= g[2] + g[3]) { seg = g; break; }
    const k = seg[3] ? (dist - seg[2]) / seg[3] : 0, x = lerp(seg[0][0], seg[1][0], k), z = lerp(seg[0][1], seg[1][1], k);
    a.position.set(x, gy(x, z), z); { const yt = yawTo(seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]); let d = yt - yaw0; d = Math.atan2(Math.sin(d), Math.cos(d)); a.rotation.y = yaw0 + d * sm(t0 - 0.05, t0 + 0.25, t) + (a.userData.yawKeep ? 0 : 0); }
    const moving = t > t0 && t < t1, ph = moving ? (t - t0) / period : 0;
    a.userData.crouch(crouch); if (moving) a.userData.gait(ph, amp, lift); else a.userData.gait(0, 0, 0); if (crouch) a.userData.crouch(crouch);
  };
}
/** Merge an animal's meshes by material into a few static meshes (background herds; keeps draw calls down). */
function bake(a) {
  a.updateMatrixWorld(true); const byMat = new Map();
  a.traverse((o) => { if (!o.isMesh || !o.visible) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(g); });
  const out = new THREE.Group(); for (const [mat, gs] of byMat) out.add(M(mergeGeometries(gs), mat)); return out;
}
/** A painted cow standing still (baked), for the far herds. */
function stillCow(w, at, yaw, { look = 'brown', painted = true, seed = 1, headYaw = 0 } = {}) { const c = cow({ look, painted, seed }); putAnimal(c, at[0], at[1], yaw); c.scale.setScalar(0.9); c.userData.look(headYaw, 0); w.scene.add(bake(c)); }
/** Blink a cartoon face now and then (deterministic). */
const blinkAt = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.1; return p > 2.95 ? 1 : 0; };
/** A sweat drop by a head (cards have marks; animals get this mesh). */
function sweatDrop() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10).scale(1, 1.5, 1), new THREE.MeshLambertMaterial({ color: '#7fd0ff', emissive: '#4aa0e0', emissiveIntensity: 0.4 })); m.position.y = 0.04; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 10).translate(0, 0.12, 0), m.material); g.add(m, tip); return g; }

// ---------------------------------------------------------------- the herds (same in every beat that sees them)
const C1 = [-3.6, 0.9], C2 = [-2.6, -1.9], C3 = [-1.45, -3.5], C4 = [-5.2, -4.6], C5 = [-6.6, -1.1], C6 = [-7.8, -3.3];
const N1 = [4.2, -3.6], N2 = [5.7, -2.0], N3 = [7.0, -4.3], N4 = [3.4, -1.0];
const DONKEY = [2.7, 0.5], NFALL = [2.05, 1.55];
const CAM0 = [-6.05, 1.15, 3.45];                                  // frame 0: the camera before C1's rump
const D1 = (() => { const dx = C1[0] - CAM0[0] + 0.3, dz = C1[1] - CAM0[2] - 0.4, l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
const RUMP1 = [C1[0] - D1[0] * 0.8, C1[1] - D1[1] * 0.8];        // the painted rump of C1 (cow scaled 0.9)
const CAM4 = [-0.15, 1.3, 1.85];
const D2 = (() => { const dx = C2[0] - CAM4[0], dz = C2[1] - CAM4[2], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
const RUMP2 = [C2[0] - D2[0] * 0.8, C2[1] - D2[1] * 0.8];
/** The hero's herd (painted). `skip` lists cows a beat animates itself. */
function heroHerd(w, skip = [], { c2painted = true } = {}) {
  const out = {};
  if (!skip.includes('C1')) { const c = put(w, cow({ look: 'brown', painted: true, seed: 1 }), C1, yawTo(...D1)); out.C1 = c; }
  if (!skip.includes('C2')) { const c = put(w, cow({ look: 'black', painted: true, seed: 2 }), C2, yawTo(...D2)); if (!c2painted) c.userData.paint(0, 0); out.C2 = c; }
  if (!skip.includes('C3')) out.C3 = put(w, cow({ look: 'red', painted: true, seed: 3 }), C3, Math.PI);
  if (!skip.includes('C4')) out.C4 = put(w, cow({ look: 'brown', painted: true, seed: 4 }), C4, -Math.PI / 2);
  if (!skip.includes('C5')) stillCow(w, C5, 2.4, { look: 'black', seed: 5 });
  if (!skip.includes('C6')) stillCow(w, C6, -2.0, { look: 'red', seed: 6, headYaw: 0.4 });
  return out;
}
function neighHerd(w, skip = []) {
  const out = {};
  if (!skip.includes('N1')) out.N1 = put(w, cow({ look: 'brown', seed: 11 }), N1, 2.6);
  if (!skip.includes('N2')) out.N2 = put(w, cow({ look: 'black', seed: 12 }), N2, -0.4);
  if (!skip.includes('N3')) out.N3 = put(w, cow({ look: 'red', seed: 13 }), N3, 1.1);
  if (!skip.includes('N4')) out.N4 = put(w, cow({ look: 'brown', seed: 14 }), N4, -2.2);
  return out;
}
/** Idle life for a live cow: chew, blink, tail swish (deterministic). */
function idleCow(w, c, seed = 0, { headYaw = 0 } = {}) { w.onUpdate((t) => { c.userData.tail(0.35 * Math.sin(t * 2.1 + seed)); c.userData.face({ lids: blinkAt(t, seed) ? 1 : 0.25 }); c.userData.look(headYaw + 0.05 * Math.sin(t * 0.8 + seed), 0.03 * Math.sin(t * 1.7 + seed)); }); }
/** The herder painting a rump: stands so the brush tip meets the eye being painted at time tP (measured in that frame). */
function painter(w, rump, rumpYaw, side, tP, keys, from) {
  const h = person(w, CAST.herder, [rump[0] - 0.9, gy(rump[0], rump[1]), rump[1] + 0.4], { keys, from });
  const b = brush(); h.hold(b, { hand: 'push' }); b.userData.base = b.position.clone();
  const pot = paintPot(); w.scene.add(pot);
  // target: the eye `side` (+1 screen right) on the rump plane, 1.02 m up
  const nose = [Math.cos(rumpYaw), -Math.sin(rumpYaw)], across = [-nose[1], nose[0]];
  const target = V(rump[0] + across[0] * 0.153 * side, gy(...rump) + 1.02, rump[1] + across[1] * 0.153 * side);
  for (let i = 0; i < 3; i++) { w.update(tP); h.update(tP); h.face(w.camera); h.group.updateMatrixWorld(true); const tip = b.localToWorld(V(0, 0.37, 0)); const d = target.clone().sub(tip); h.group.position.x += d.x; h.group.position.z += d.z; }
  const base = h.group.position.clone(); pot.position.set(base.x - 0.25, gy(base.x, base.z), base.z + 0.3);
  return { h, b, base };
}

// ================================================================ the camera route (world poses); EXIT[n] = beat n+1's first key
const SCH = MAP.school;
const EXIT = [
  K([0.9, 1.7, 4.4], [2.6, 1.35, 0.4], 56),   // 1 → 2
  K([0.6, 0.62, 3.35], [2.05, 0.95, 1.4], 54),   // 2 → 3
  K([-0.25, 1.22, 1.55], [-2.2, 1.1, -1.4], 54),   // 3 → 4
  K([-1.6, 3.6, 0.4], [-0.6, 2.2, -12], 58),   // 4 → 5
  K([2.2, 3.0, -7.4], [0.3, 1.3, -1.6], 58),   // 5 → 6
  K([-0.6, 3.4, -0.9], [-0.6, 60, 28], 62),   // 6 → 7
  K([3.9, 1.15, -13.8], [3.6, 0.6, -2.0], 60),   // 7 → 8
  K([1.6, 1.7, -6.6], [-4.8, 0.8, -6.2], 58),   // 8 → 9
  K([-7.0, 1.7, -0.8], [-10.4, 0.6, 4.2], 58),   // 9 → 10
  K([8.5, 1.56, 17.75], [8.5, 1.5, 24.0], 60),   // 10 → 11
  K([SCH.x - 0.2, 1.6, SCH.z - 3.55], [SCH.x - 0.6, 1.4, SCH.z - 12], 60),   // 11 → 12
  K([-1.2, 3.6, -15.0], [0.2, 3.6, -37], 60),   // 12 → 13
];

// 1 · "A herder paints giant eyes on his cows' backsides — not for fun, but to stop lions from eating them."
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { tuftsNear: [[-4.5, 1.5, 3]] });
  const { C1: c1 } = heroHerd(w); neighHerd(w); idleCow(w, c1, 1);
  const tE = at(4), tB = at(8), tL = at(15);
  c1.userData.paint(1, 0);
  w.onUpdate((t) => { c1.userData.paint(1, sm(tE - 0.5, tE + 0.05, t)); const look = sm(tB - 0.15, tB + 0.35, t) * (1 - sm(tL - 0.2, tL + 0.3, t)); c1.userData.look(-1.15 * look, 0.1 * look); c1.userData.face({ pupil: [0.8 * look, 0], brow: -0.4 * look, lids: look ? 0 : 0.25 }); });
  const start = K(CAM0, [RUMP1[0] - 0.4, 1.2, RUMP1[1]], 54);
  cam(w, [[0, start]]);
  const { h, b } = painter(w, RUMP1, yawTo(...D1), 1, tE - 0.25, [[0, 'push', 'neutral', TR], [tE + 0.2, 'push', 'smug', TR], [tE + 0.9, 'hips', 'smug', TL], [tL - 0.1, 'hips', 'neutral', TR]], s.from);
  // brush strokes: small loops while painting, then rests
  w.onUpdate((t) => { const k = 1 - sm(tE + 0.1, tE + 0.5, t), a = t * 9; if (h.held === b) b.position.copy(b.userData.base).add(V(0.02 * Math.cos(a) * k, 0.025 * Math.sin(a) * k, 0)); });
  const A = K(add3(CAM0, [-0.35, 0.08, 0.6]), [RUMP1[0] - 0.3, 1.2, RUMP1[1] - 0.1], 54);
  const G = K(add3(CAM0, [0.1, 0.12, 0.45]), [RUMP1[0] + 2.4, 1.1, RUMP1[1] - 6], 56);   // his glance to the tall grass
  cam(w, [[0, start], [0.5, K(add3(CAM0, [0.03, 0, 0.02]), start.look, 50), 'linear'], [tE + 0.1, K(add3(CAM0, [-0.12, 0.03, 0.15]), [RUMP1[0] - 0.25, 1.15, RUMP1[1]], 51)], [tB - 0.3, K(add3(CAM0, [-0.15, 0.04, 0.2]), [RUMP1[0] - 0.25, 1.16, RUMP1[1]], 51), 'linear'], [tB + 0.35, A], [tL - 0.35, K(add3(A.pos, [0.05, 0, -0.05]), A.look, 54), 'linear'], [tL + 0.25, G], [len - 0.4, K(add3(G.pos, [0.08, 0.02, -0.04]), G.look, 56), 'linear'], [len, EXIT[0], 'in']]);
  lightShot(w, [-2.5, 0], 14, start);
  animate(w); return w;
}
// 2 · "His neighbour falls off his donkey laughing."
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { tuftsNear: [[2.4, 1.2, 3]] }); heroHerd(w); neighHerd(w);
  const d = put(w, donkey(), DONKEY, Math.PI / 2 + 0.25, 1); const tF = at(21), tLand = at(25);
  const rider = person(w, CAST.neigh, [DONKEY[0], 0.72, DONKEY[1] + 0.02], { behind: true, keys: [[0, 'point', 'laugh', TL], [tF - 0.05, 'stunned', 'laugh', TL], [tLand, 'peek', 'laugh', TL]] });
  const p0 = V(DONKEY[0], 0.72, DONKEY[1] + 0.02), p1 = V(...P(...NFALL));
  w.onUpdate((t) => { const u = sm(tF, tLand, t), arc = 0.45 * 4 * u * (1 - u); rider.group.position.set(lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u) + arc, lerp(p0.z, p1.z, u)); rider.motion.lean = 0.9 * Math.sin(Math.PI * u) - 0.12 * sm(tLand, tLand + 0.2, t); rider.behind = u < 0.5; d.userData.look(-0.9 * sm(tF, tF + 0.5, t), -0.15); d.userData.face({ lids: 0.5 + (blinkAt(t, 3) ? 0.5 : 0) }); d.userData.tail(0.3 * Math.sin(t * 2)); });
  const puff = dustPuff(); puff.position.set(...p1); w.scene.add(puff); w.onUpdate((t) => puff.userData.at(clamp01((t - tLand + 0.05) / 0.8)));
  const A = K([1.0, 1.55, 4.3], [2.3, 1.45, 0.45], 56);
  const B = K([0.8, 1.0, 4.2], [2.1, 0.75, 1.4], 56);
  cam(w, [[0, EXIT[0]], [0.36, A, 'out'], [tF + 0.1, K([1.05, 1.5, 4.25], A.look, 54), 'linear'], [tLand + 0.1, B], [len - 0.35, K(add3(B.pos, [0.06, 0, -0.03]), B.look, 56), 'linear'], [len, EXIT[1], 'in']]);
  lightShot(w, [1.5, 1], 10, A);
  animate(w); return w;
}
// 3 · '"Eyes on a cow's butt? Now she can watch the lion eat her!"' (lip-synced)
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { tuftsNear: [[2.0, 2.0, 3]] }); heroHerd(w); neighHerd(w);
  const d = put(w, donkey(), [DONKEY[0] + 0.3, DONKEY[1] - 0.6], 2.6, 1); w.onUpdate((t) => { d.userData.look(-0.4, -0.2); d.userData.face({ lids: 0.5 }); });
  const tButt = at(30), tLion = at(36), tEat = at(37);
  const n = person(w, CAST.neigh, P(...NFALL), { from: s.from, speak: { words: [26, 38], open: 'shout', closed: 'laugh', stress: { 30: 'laugh', 36: 'shout', 37: 'laugh', 38: 'laugh' } },
    keys: [[0, 'peek', 'laugh', TL], [tButt - 0.25, 'point', 'laugh', TL], [tLion - 0.1, 'cheer', 'shout', TL], [tEat + 0.05, 'shrug', 'laugh', TL]] });
  n.motion.lean = 0.12;
  const A = K([0.75, 0.62, 3.3], [2.05, 1.0, 1.4], 54);
  const B = K([1.05, 0.72, 3.0], [2.05, 1.15, 1.45], 52);
  cam(w, [[0, EXIT[1]], [0.36, A, 'out'], [tLion - 0.35, K(add3(A.pos, [0.05, 0, -0.04]), A.look, 54), 'linear'], [tLion + 0.05, B], [len - 0.3, K(add3(B.pos, [0.03, 0, -0.02]), B.look, 50), 'linear'], [len, EXIT[2], 'in']]);
  lightShot(w, [1.5, 1], 10, A);
  animate(w); return w;
}
// 4 · "He just keeps painting."
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { tuftsNear: [[-1.5, 0, 3]] });
  const { C2: c2 } = heroHerd(w, [], { c2painted: false }); neighHerd(w); idleCow(w, c2, 2);
  const tP = at(42);
  w.onUpdate((t) => c2.userData.paint(sm(tP - 0.45, tP + 0.05, t), 0));
  const start = K(CAM4, [RUMP2[0] - 0.1, 1.22, RUMP2[1] + 0.55], 58);
  cam(w, [[0, start]]);
  const { b, h } = painter(w, RUMP2, yawTo(...D2), -1, tP - 0.2, [[0, 'push', 'smug', TR]], s.from);
  w.onUpdate((t) => { const a = t * 9, k = 1 - sm(tP + 0.1, tP + 0.4, t); if (h.held === b) b.position.copy(b.userData.base).add(V(0.02 * Math.cos(a) * k, 0.025 * Math.sin(a) * k, 0)); });
  const A = K(add3(CAM4, [0.2, 0.04, -0.3]), [RUMP2[0] - 0.05, 1.22, RUMP2[1] + 0.5], 56);
  cam(w, [[0, EXIT[2]], [0.36, start, 'out'], [0.45, start, 'linear'], [1.15, A], [len - 0.32, K(add3(A.pos, [0.03, 0, -0.03]), A.look, 52), 'linear'], [len, EXIT[3], 'in']]);
  lightShot(w, [-2, -1], 12, start);
  animate(w); return w;
}
// 5 · "You see, lions keep stealing cattle here, and the chief gives the best grass to the herd that loses fewest."
function b5(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const V0 = valley(w); heroHerd(w); neighHerd(w);
  const tL = at(45), tC = at(52), tG = at(55), tF = at(62);
  const l1 = put(w, lion({ seed: 1 }), MAP.lionHero, -Math.PI / 2, 1), l2 = put(w, lion({ seed: 2 }), MAP.lionNeigh, -Math.PI / 2, 1);
  for (const [l, k] of [[l1, 0], [l2, 0.15]]) w.onUpdate((t) => { const up = sm(tL - 0.1 + k, tL + 0.25 + k, t) * (1 - sm(tL + 1.3 + k, tL + 1.7 + k, t)); l.userData.crouch(1 - 0.55 * up); l.userData.look(0, 0.25 * up); l.userData.face({ lids: 0.45, brow: 0.3 }); });
  const chief = person(w, CAST.chief, P(...MAP.chief), { keys: [[0, 'hips', 'neutral', TL], [tF - 0.3, 'pointer', 'neutral', TL]] });
  const st = stick(); let held = null; w.onUpdate((t) => { const want = t < tF - 0.3 ? 'hips' : 'pointer'; if (want !== held) { chief.hold(st, { hand: want === 'pointer' ? 'pointer' : [GRIPS.hips.R[0], GRIPS.hips.R[1]], rot: want === 'pointer' ? [0, 0, -1.2] : [0, 0, 0.1] }); held = want; } st.rotation.z = want === 'pointer' ? -1.2 + 0.18 * Math.sin(Math.max(0, t - tF + 0.1) * 26) * (1 - sm(tF + 0.3, tF + 0.6, t)) : 0.1; });
  w.onUpdate((t) => V0.gate.userData.open(0.18 * sm(tG - 0.2, tG + 0.4, t)));
  const ch = P(...MAP.chief);
  const W1 = K([0.4, 5.2, 1.6], [0.3, 0.5, -10.4], 70);
  const A = K([ch[0] + 1.25, ch[1] + 1.55, ch[2] + 3.0], [ch[0] - 0.7, ch[1] + 1.25, ch[2] - 0.3], 56);
  const B = K([ch[0] + 0.25, ch[1] + 1.5, ch[2] + 3.1], [ch[0] - 0.55, ch[1] + 1.3, ch[2] - 0.2], 56);
  cam(w, [[0, EXIT[3]], [0.4, W1, 'out'], [tL + 0.6, K(add3(W1.pos, [0.1, -0.1, -0.4]), W1.look, 60), 'linear'], [tC + 0.05, A], [tF - 0.45, K(add3(A.pos, [-0.05, 0, -0.1]), A.look, 56), 'linear'], [tF + 0.05, B], [len - 0.38, K(add3(B.pos, [0.03, 0, -0.03]), B.look, 54), 'linear'], [len, EXIT[4], 'in']]);
  lightShot(w, [0, -20], 30, A);
  animate(w); return w;
}
// 6 · 'Every morning, his neighbour waves sunglasses over the fence, "Does she need these too?"'
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { tuftsNear: [[0, -2, 3.5]] });
  const { C3: c3 } = heroHerd(w); neighHerd(w); idleCow(w, c3, 3, { headYaw: 0.2 });
  const tS = at(68), tThese = at(75);
  const n = person(w, CAST.neigh, P(0.75, -2.5), { from: s.from, speak: { words: [72, 76], open: 'shout', closed: 'smug', stress: { 76: 'laugh' } },
    keys: [[0, 'lean', 'smug', TL], [tS - 0.25, 'lift', 'smug', TL], [tThese - 0.35, 'pushL', 'smug', TL], [len - 0.5, 'pushL', 'laugh', TL]] });
  const sg = sunglasses(); let held = null;
  w.onUpdate((t) => { const want = t < tS - 0.25 ? null : t < tThese - 0.35 ? 'lift' : 'pushL'; if (want !== held) { if (want) n.hold(sg, { hand: want === 'lift' ? 'lift' : GRIPS.pushL.L, rot: [0, 0, want === 'lift' ? 0.3 : 0] }); else if (n.held) n.release(); held = want; } if (want === 'lift') sg.rotation.z = 0.3 + 0.5 * Math.sin((t - tS) * 12); if (want === 'pushL') sg.rotation.z = 0.15 * Math.sin((t - tThese) * 6); });
  w.onUpdate((t) => c3.userData.tail(0.9 * Math.sin((t - tThese) * 9) * sm(tThese, tThese + 0.2, t) * (1 - sm(tThese + 1.0, tThese + 1.3, t))));
  // the herder in the background keeps painting C5
  const hb = person(w, CAST.herder, P(-5.6, -0.2), { keys: [[0, 'push', 'smug', TR]] }); const bb = brush(); hb.hold(bb, { hand: 'push' }); w.onUpdate((t) => { if (hb.held === bb) { bb.position.y = GRIPS.push.L[1] + 0.025 * Math.sin(t * 9); } });
  const A = K([2.7, 1.45, 0.5], [0.15, 1.3, -2.9], 54);
  const B = K([2.2, 1.45, -0.1], [0.05, 1.32, -2.9], 52);
  cam(w, [[0, EXIT[4]], [0.42, A, 'out'], [tS - 0.4, K(add3(A.pos, [-0.04, 0, -0.06]), A.look, 54), 'linear'], [tS + 0.05, K(add3(A.pos, [-0.06, -0.02, -0.18]), add3(A.look, [0.15, 0.05, 0]), 53)], [tThese - 0.3, K(add3(A.pos, [-0.08, -0.02, -0.25]), add3(A.look, [0.15, 0.05, 0]), 53), 'linear'], [at(76) + 0.05, B], [len - 0.35, B, 'linear'], [len, EXIT[5], 'in']]);
  lightShot(w, [-1, -2], 12, A);
  animate(w); return w;
}
// 7 · "Then, one afternoon, two lions crouch in the grass at the same second." (the sun swings on screen; no fade)
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { time: 'afternoon' }); heroHerd(w); neighHerd(w);
  const tA = at(79), tTwo = at(80), tSame = at(88);
  w.onUpdate((t) => swingSun(w.sun, sm(0.15, tTwo - 0.1, t)));
  const l1 = put(w, lion({ seed: 1 }), MAP.lionHero, -Math.PI / 2, 1), l2 = put(w, lion({ seed: 2 }), MAP.lionNeigh, -Math.PI / 2, 1);
  for (const [l, k] of [[l1, 0], [l2, 0.04]]) w.onUpdate((t) => { const c = 0.35 + 0.55 * sm(tTwo - 0.2 + k, tTwo + 0.2 + k, t); l.userData.crouch(c); l.userData.look(0, 0.12); const tw = sm(tSame - 0.1, tSame + 0.05, t) * (1 - sm(tSame + 0.45, tSame + 0.7, t)); l.userData.tail(0.2 + 0.9 * tw * Math.sin((t - tSame) * 30)); const lick = t > tTwo + 0.4 && t < tTwo + 1.1; l.userData.face({ lids: 0.4, brow: 0.35, mouth: lick ? 'lick' : null, lickT: t }); });
  const LOW = K([0.5, 2.5, -17.8], [0.3, 0.25, -8.6], 74);
  cam(w, [[0, EXIT[5]], [0.35, K([-0.6, 3.6, -1.1], [-0.6, 60, 28], 62), 'out'], [tA + 0.25, K([-0.6, 3.5, -1.3], [-0.4, 60, 27], 62), 'linear'], [tTwo - 0.05, LOW], [len - 0.4, K(add3(LOW.pos, [0.12, 0, 0.1]), LOW.look, 66), 'linear'], [len, EXIT[6], 'in']]);
  lightShot(w, [0, -6], 18);
  animate(w); return w;
}
// 8 · "Behind the neighbour's herd, a lion bursts out, and the plain cows scatter."
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { time: 'afternoon' }); heroHerd(w);
  const herd = neighHerd(w);
  const tB = at(96), tS = at(102);
  const l2 = put(w, lion({ seed: 2 }), MAP.lionNeigh, -Math.PI / 2, 1);
  const creep = walkPath(w, l2, [MAP.lionNeigh, [4.6, -7.2]], 0.2, tB - 0.05, { amp: 0.22, lift: 0.4, crouch: 0.7, s: 1 });
  const dash = walkPath(w, l2, [[4.6, -7.2], [5.4, -3.6], [5.8, -2.8]], tB, tB + 1.0, { amp: 0.6, lift: 1.0, s: 1 });
  w.onUpdate((t) => { if (t < tB) creep(t); else dash(t); l2.userData.face({ lids: t < tB ? 0.45 : 0, brow: 0.5, mouth: t > tB && t < tB + 0.8 ? 'lick' : null, lickT: t }); l2.userData.tail(t < tB ? 0.3 : 0.9); });
  const runs = { N1: [[4.2, -3.6], [1.2, -6.0], [0.9, -9.0]], N2: [[5.7, -2.0], [8.0, 1.0], [10.0, 3.0]], N3: [[7.0, -4.3], [10.5, -3.5], [13.0, -2.5]], N4: [[3.4, -1.0], [1.0, 1.5], [0.9, 6.0]] };
  Object.entries(runs).forEach(([k, pts], i) => { const c = herd[k], t0 = tB + 0.12 + i * 0.07, f = walkPath(w, c, pts, t0, t0 + 1.7, { amp: 0.55, lift: 1.0 }); w.onUpdate((t) => { f(t); c.userData.face({ lids: t > t0 ? 0 : 0.25, brow: t > t0 ? -0.5 : 0, pupil: [0, 0.3] }); c.userData.tail(t > t0 ? 0.9 : 0.2 * Math.sin(t * 2)); }); });
  const n = person(w, CAST.neigh, P(6.3, 1.7), { behind: true, keys: [[0, 'hold', 'smug', TL], [tB + 0.1, 'stunned', 'stunned', TL]] });
  const cp = cup(); n.hold(cp, { hand: 'hold' }); let dropped = null;
  w.onUpdate((t) => { if (t >= tB + 0.1 && n.held === cp) { dropped = n.release(); w.scene.add(dropped); dropped.userData.p0 = dropped.position.clone(); } if (dropped) { const u = t - tB - 0.1, y = Math.max(gy(dropped.userData.p0.x, dropped.userData.p0.z) + 0.03, dropped.userData.p0.y - 4.9 * u * u); dropped.position.y = y; dropped.rotation.z = Math.min(1.5, u * 6); } if (t < tB + 0.1 && !n.held) { n.hold(cp, { hand: 'hold' }); dropped = null; } });
  const st = stool(); st.position.set(...P(6.85, 1.5)); w.scene.add(st);
  const lp = () => l2.position;
  const follow = (t) => { const p = lp(); return K([p.x + 0.45, gy(p.x, p.z) + 0.85, p.z - 2.3], [p.x, gy(p.x, p.z) + 0.55, p.z + 4], 60); };
  w.update(tB - 0.4); const F0 = follow(tB - 0.4); w.update(tB + 0.5); const F1 = follow(tB + 0.5);
  const WIDE = K([10.2, 2.9, -8.6], [4.8, 0.6, -1.4], 62);
  cam(w, [[0, EXIT[6]], [0.36, K([3.9, 1.1, -13.2], [3.6, 0.6, -2.0], 60), 'out'], [tB - 0.4, F0, 'linear'], [tB + 0.5, F1, 'in'], [tS - 0.2, WIDE, 'out'], [len - 0.36, K(add3(WIDE.pos, [-0.1, 0, 0.05]), WIDE.look, 62), 'linear'], [len, EXIT[7], 'in']]);
  lightShot(w, [5, -4], 16, WIDE);
  animate(w); return w;
}
// 9 · "But behind his herd, a lion sees two giant eyes staring back, and slinks away."
const L1STOP = [-5.2, -7.95];
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { time: 'afternoon' }); const { C4: c4 } = heroHerd(w); neighHerd(w); idleCow(w, c4, 4);
  const tE = at(112), tSt = at(113), tSl = at(116);
  const l1 = put(w, lion({ seed: 1 }), [-5.0, -10.2], -Math.PI / 2, 1);
  const creep = walkPath(w, l1, [[-5.0, -10.2], L1STOP], 0.0, tE - 0.4, { amp: 0.2, lift: 0.4, crouch: 0.7, s: 1 });
  const slink = walkPath(w, l1, [L1STOP, [-7.2, -6.6], [-9.4, -2.5], [-10.2, 2.0]], tSl, len + 1.6, { amp: 0.26, lift: 0.5, crouch: 0.5, s: 1 });
  const sw = sweatDrop(); l1.userData.head.add(sw); sw.position.set(0.05, 0.36, 0.2);
  w.onUpdate((t) => {
    if (t < tSl) { creep(t); if (t > tE - 0.4) { l1.userData.crouch(0.7 - 0.2 * sm(tSt - 0.1, tSt + 0.1, t)); l1.userData.gait(0, 0, 0); l1.userData.crouch(0.7 - 0.2 * sm(tSt - 0.1, tSt + 0.1, t)); } }
    else slink(t);
    const fr = sm(tSt - 0.1, tSt + 0.1, t);
    l1.userData.face({ lids: fr ? 0 : 0.45, brow: fr ? -0.6 : 0.4, ears: fr, pupil: [0, 0], squash: 1 + 0.15 * fr });
    l1.userData.tail(fr ? -0.4 : 0.3); sw.visible = fr > 0.5; sw.position.y = 0.36 - 0.1 * clamp01((t - tSt - 0.2) / 1.2);
  });
  const rump = [C4[0], C4[1] - 0.8];
  const ENTER = K([0.6, 1.4, -6.4], [-4.8, 0.8, -6.6], 58);
  const POV = K([rump[0] + 0.55, 1.25, L1STOP[1] + 0.4], [rump[0], 1.0, rump[1] + 0.2], 48);
  const FACE = K([rump[0] + 1.0, 0.95, rump[1] - 0.45], [L1STOP[0], 0.7, L1STOP[1] + 0.5], 50);
  cam(w, [[0, EXIT[7]], [0.38, ENTER, 'out'], [tE - 0.55, K([-1.6, 1.2, -6.8], [-5.0, 0.75, -7.6], 58)], [tE + 0.0, POV], [tSt - 0.08, K(add3(POV.pos, [0, 0, 0.05]), POV.look, 47), 'linear'], [tSt + 0.22, FACE], [tSl + 0.2, K(add3(FACE.pos, [-0.05, 0, 0.02]), FACE.look, 50), 'linear'], [len - 0.45, K([-5.6, 1.4, -4.6], [-8.4, 0.6, -3.6], 56)], [len, EXIT[8], 'in']]);
  lightShot(w, [-5, -6], 12, FACE);
  animate(w); return w;
}
// 10 · "You see, scientists in Botswana really painted eyes on 683 cows, and in four years, lions and leopards killed none."
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const V0 = valley(w, { time: 'afternoon', tuftsNear: [[-6, 10, 4]] }); heroHerd(w); neighHerd(w);
  const tP = at(124), t683 = at(127), tY = at(131), tN = at(137);
  const l1 = put(w, lion({ seed: 1 }), [-10.2, 2.0], -Math.PI / 2, 1);
  const slink = walkPath(w, l1, [[-10.2, 2.0], [-11.0, 8.0], [-16, 11.0], [-28, 11.5]], 0, 5.5, { amp: 0.26, lift: 0.5, crouch: 0.5, s: 1 });
  w.onUpdate((t) => { slink(t); l1.userData.face({ lids: 0.2, brow: -0.5, ears: 1 }); l1.userData.tail(-0.4); });
  // the stencilled cow S1 and the line of painted cows along the road's north verge (rumps to the pasture)
  const S1 = [-6.9, 12.6], s1 = put(w, cow({ look: 'black', painted: true, seed: 21 }), S1, -Math.PI / 2); idleCow(w, s1, 5);
  w.onUpdate((t) => { const k = sm(tP - 0.3, tP + 0.35, t); s1.userData.paint(clamp01(k * 2), clamp01(k * 2 - 1)); });
  const looks = ['brown', 'red', 'black'];
  for (let i = 0; i < 9; i++) stillCow(w, [-9.2 - i * 1.65, 12.5 + 0.25 * Math.sin(i * 2.3)], -Math.PI / 2 + 0.12 * Math.sin(i * 1.7), { look: looks[i % 3], seed: 30 + i, headYaw: 0.25 * Math.sin(i) });
  const sci = person(w, CAST.scientist, P(-6.05, 11.45), { keys: [[0, 'pushL', 'happy', TL], [tP + 0.5, 'hold', 'happy', TR], [tN - 0.1, 'thumb', 'happy', TR]] });
  const can = sprayCan(), clip = clipboard(); let held = null; const ms = mist(); w.scene.add(ms);
  w.onUpdate((t, ww) => { const want = t < tP + 0.5 ? 'can' : t < tN - 0.1 ? 'clip' : 'thumb'; if (want !== held) { if (sci.held) sci.release(); if (want === 'can') sci.hold(can, { hand: GRIPS.pushL.L, rot: [0, 0, 1.2] }); if (want === 'clip') sci.hold(clip, { hand: 'hold' }); held = want; } const k = clamp01((t - tP + 0.3) / 0.65); ms.userData.on(want === 'can' && k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0); if (want === 'can') ms.position.copy(can.localToWorld(V(0, 0.2, 0.05))); });
  const board = V0.camp.userData.board, calen = V0.camp.userData.cal;
  w.onUpdate((t) => { board.userData.count(683 * sm(t683 - 0.35, t683 + 0.45, t)); calen.userData.flip(4 * clamp01((t - tY + 0.1) / 1.0)); board.userData.zero(sm(tN - 0.1, tN + 0.35, t)); });
  const A = K([-4.6, 1.4, 8.5], [-6.2, 1.25, 11.8], 58);
  const PULL = K([-1.4, 3.2, 4.6], [-11.0, 1.0, 12.6], 64);
  const BOARD = K([-2.9, 2.0, 13.6], [-2.9, 1.8, 18.3], 56);
  cam(w, [[0, EXIT[8]], [0.45, K([-7.4, 1.65, 0.2], [-10.6, 0.6, 5.6], 58), 'out'], [tP - 0.55, A], [t683 - 0.3, K(add3(A.pos, [0.05, 0, -0.06]), A.look, 56), 'linear'], [t683 + 0.4, PULL], [tY - 0.6, K(add3(PULL.pos, [0.15, 0, 0.1]), PULL.look, 62), 'linear'], [tY + 0.1, BOARD], [len - 0.55, K(add3(BOARD.pos, [0.04, 0, 0.04]), BOARD.look, 56), 'linear'], [len - 0.25, K([7.6, 1.6, 15.2], [8.6, 1.5, 21], 60), 'in'], [len, EXIT[9], 'linear']]);
  lightShot(w, [-6, 12], 16, A);
  animate(w); return w;
}
// 11 · "It's like a teacher with eyes in the back of her head: nobody throws a paper plane." (inside the school)
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const V0 = valley(w, { time: 'afternoon' });
  const tHead = at(149), tThrow = at(151), tPlane = at(154);
  const S = MAP.school, bz = S.z + S.d / 2 - 0.4; // (S is also module-level)
  const teacher = person(w, CAST.teacher, [S.x + 0.5, 0.02, bz], { keys: [[0, 'raise', 'neutral', TC]] });
  const mask = backOfHead(teacher); w.onUpdate((t) => mask.userData.blink(t > tHead - 0.05 && t < tHead + 0.15));
  w.onUpdate((t) => V0.school.userData.write(clamp01(0.45 + t / 2.2)));
  const boy = person(w, CAST.boy, [S.x - 1.3, 0.02, S.z - 0.9], { keys: [[0, 'stand', 'smug', TR], [tThrow - 0.35, 'raise', 'smug', TR], [tThrow + 0.25, 'raise', 'worried', { turn: 0.45, sweat: 2 }], [tPlane - 0.05, 'hold', 'worried', { turn: 0.45, sweat: 2 }]] });
  const pl = paperPlane(); let held = null;
  w.onUpdate((t) => { const want = t < tThrow - 0.35 ? 'stand' : t < tPlane - 0.05 ? 'raise' : 'hold'; if (want !== held) { boy.hold(pl, { hand: want === 'stand' ? GRIPS.stand.R : want === 'raise' ? GRIPS.raise.L : 'hold', side: want === 'raise' ? 'L' : 'R', rot: [0, 0, want === 'raise' ? 0.6 : 0] }); held = want; } });
  person(w, CAST.girl, [S.x - 2.4, -0.3, S.z + 1.85], { behind: true, keys: [[0, 'peek', 'neutral', TC], [tThrow + 0.3, 'peek', 'surprised', TL]], name: 'girl' });
  person(w, CAST.pupil, [S.x + 2.4, -0.3, S.z + 1.85], { behind: true, keys: [[0, 'peek', 'neutral', TC], [tThrow + 0.3, 'peek', 'worried', TR]], name: 'pupil' });
  w.dof = { amount: 0.6 };
  const IN = K([S.x, 1.52, S.z - 2.25], [S.x + 0.3, 1.5, bz], 60);
  const HEAD = K([S.x + 0.4, 1.6, S.z + 0.6], [S.x + 0.5, 1.2, bz], 54);
  const BOY = K([S.x + 0.45, 1.45, S.z - 2.45], [S.x - 1.3, 1.25, S.z - 0.6], 56);
  cam(w, [[0, EXIT[9]], [0.45, IN, 'out'], [tHead - 0.45, K(add3(IN.pos, [0.05, 0, 0.1]), IN.look, 60), 'linear'], [tHead + 0.05, HEAD], [tThrow - 0.5, K(add3(HEAD.pos, [0, 0, -0.05]), HEAD.look, 52), 'linear'], [tThrow + 0.05, BOY], [len - 0.4, K(add3(BOY.pos, [0.03, 0, -0.03]), BOY.look, 56), 'linear'], [len, EXIT[10], 'in']]);
  lightShot(w, [S.x, S.z], 10, IN);
  animate(w); return w;
}
// 12 · "Lions hunt by ambush, so once spotted, they usually give up."
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); valley(w, { time: 'afternoon' }); const { C4: c4 } = heroHerd(w); neighHerd(w); idleCow(w, c4, 6);
  const tA = at(158), tSp = at(161), tG = at(164);
  const LP = [-5.2, -7.95], l = put(w, lion({ seed: 3 }), LP, -Math.PI / 2, 1);
  const legs = l.userData.legs;
  w.onUpdate((t) => {
    const flop = sm(tG - 0.2, tG + 0.3, t), sp = sm(tSp - 0.1, tSp + 0.1, t);
    l.userData.gait(0, 0, 0); l.userData.crouch(0.75 + 0.25 * flop);
    legs[1].hp.rotation.z += 2.1 * sm(tG + 0.1, tG + 0.45, t); legs[1].kn.rotation.z -= 1.5 * sm(tG + 0.1, tG + 0.45, t);   // a front paw up over the face
    l.userData.look(0, -0.3 * flop + 0.1 * (1 - flop));
    l.userData.face({ lids: flop ? 0.75 : sp ? 0 : 0.45, brow: sp ? -0.55 : 0.4, ears: sp, squash: 1 + 0.12 * sp * (1 - flop) });
    l.userData.tail(0.3 - 0.6 * flop);
  });
  const rump = [C4[0], C4[1] - 0.8];
  const LAND = K([-6.9, 1.3, -10.7], [-5.15, 0.72, -6.6], 56);
  const SPOT = K([rump[0] + 0.55, 1.38, LP[1] + 0.45], [rump[0], 1.0, rump[1] + 0.2], 48);
  const GIVE = K([-2.7, 1.15, -6.4], [-5.2, 0.5, -7.75], 50);
  cam(w, [[0, EXIT[10]], [0.95, LAND, 'out'], [tSp - 0.55, K(add3(LAND.pos, [0.08, 0, 0.1]), LAND.look, 56), 'linear'], [tSp - 0.22, K([rump[0] + 1.35, 1.45, LP[1] + 0.1], [rump[0], 0.95, rump[1] + 0.2], 50)], [tSp + 0.05, SPOT], [tG - 0.5, K(add3(SPOT.pos, [0, 0, 0.04]), SPOT.look, 47), 'linear'], [tG - 0.05, GIVE], [len - 0.4, K(add3(GIVE.pos, [0.03, 0, 0.02]), GIVE.look, 52), 'linear'], [len, EXIT[11], 'in']]);
  lightShot(w, [-5, -6], 12, LAND);
  animate(w); return w;
}
// 13 · "So the herder gets the best grass, and his neighbour ends up halfway up a tree, sunglasses still in hand."
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const V0 = valley(w, { time: 'afternoon', tuftsNear: [[0, -35, 4]] });
  const tBG = at(171), tTree = at(181), tSG = at(182), tHand = at(185);
  w.onUpdate((t) => V0.gate.userData.open(sm(0.15, 1.0, t)));
  const chief = person(w, CAST.chief, P(2.15, -36.7), { keys: [[0, 'pushL', 'neutral', TL], [1.0, 'hips', 'happy', TL]] });
  // the herder walks through the gate with real steps (alternating stride drawings, the body moves only during each step)
  const H0 = [-0.3, -35.2], H1 = [0.3, -40.8], hStart = 0.25, steps = 9, stepT = 0.34;
  const herder = person(w, CAST.herder, P(...H0), { keys: [[0, 'walk', 'happy', TC]] });
  w.onUpdate((t) => { const k = Math.floor((t - hStart) / stepT), f = (t - hStart) / stepT - k, moving = t > hStart && k < steps; const n = moving ? k + sm(0.15, 0.85, f) : t <= hStart ? 0 : steps; const u = n / steps, x = lerp(H0[0], H1[0], u), z = lerp(H0[1], H1[1], u); herder.group.position.set(x, gy(x, z), z); herder.pivot.scale.x = moving && k % 2 ? -1 : 1; herder.set(moving ? 'walk' : 'wave', 'happy', TC); });
  const cA = put(w, cow({ look: 'brown', painted: true, seed: 1 }), [-0.1, -31.6], Math.PI / 2), cB = put(w, cow({ look: 'black', painted: true, seed: 2 }), [0.4, -29.6], Math.PI / 2);
  const fA = walkPath(w, cA, [[-0.1, -31.6], [0.3, -39.5]], 0.6, 3.4, { amp: 0.3 }), fB = walkPath(w, cB, [[0.4, -29.6], [0.6, -37.6]], 0.9, 3.7, { amp: 0.3 });
  w.onUpdate((t) => { fA(t); fB(t); cA.userData.face({ lids: 0.5 }); cB.userData.face({ lids: 0.5 }); cA.userData.tail(0.3 * Math.sin(t * 3)); cB.userData.tail(0.3 * Math.sin(t * 3 + 1)); });
  // the neighbour halfway up the acacia, the lion below
  const AC = MAP.acacia, ty = gy(...AC);
  const n = person(w, CAST.neigh, [AC[0] - 0.32, ty + 1.75, AC[1] + 0.95], { behind: true, keys: [[0, 'balance', 'worried', { turn: 0.45, sweat: 2 }]] });
  const n2 = person(w, CAST.neighShades, [AC[0] - 0.32, ty + 1.75, AC[1] + 0.95], { behind: true, keys: [[0, 'balance', 'worried', { turn: 0.45, sweat: 2 }]], name: 'neigh-shades' });
  const sg = sunglasses(); n.hold(sg, { hand: GRIPS.balance.L, rot: [0, 0, -0.3] });
  w.onUpdate((t) => { const on = t >= tHand; n.group.visible = !on; n2.group.visible = on; sg.rotation.z = -0.3 + 0.35 * Math.sin((t - tSG) * 7) * sm(tSG - 0.1, tSG + 0.1, t) * (1 - sm(tHand - 0.3, tHand, t)); });
  // branches: one under the raised palm, one under the feet
  const bark = new THREE.MeshStandardMaterial({ color: '#a8988a', roughness: 0.95 });
  w.update(0); n.update(0);
  const palm = gripAt(w, n, 0, GRIPS.balance.R, 0.0), feet = n.group.position.clone();
  const br1 = M(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 8).rotateZ(Math.PI / 2 - 0.15), bark); br1.position.set(palm.x + 0.4, palm.y + 0.08, palm.z - 0.05); w.scene.add(br1);
  const br2 = M(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 8).rotateZ(Math.PI / 2 + 0.1), bark); br2.position.set(feet.x + 0.35, feet.y - 0.06, feet.z - 0.05); w.scene.add(br2);
  const lz = put(w, lion({ seed: 2 }), [AC[0] + 1.1, AC[1] + 0.5], yawTo(-1.1, -0.5), 1);
  w.onUpdate((t) => { lz.userData.gait(0, 0, 0); lz.userData.crouch(0.45); lz.userData.look(0, 0.55); const yawn = sm(tTree - 0.1, tTree + 0.3, t) * (1 - sm(tTree + 0.9, tTree + 1.2, t)); lz.userData.face({ lids: 0.55 + 0.35 * yawn, brow: 0.2, mouth: yawn > 0.3 ? 'yawn' : null }); lz.userData.tail(0.3 * Math.sin(t * 1.4)); });
  const gp = P(0, -37);
  const GATE = K([gp[0] + 0.6, gp[1] + 1.6, gp[2] + 5.2], [gp[0] + 0.1, gp[1] + 1.25, gp[2] - 0.8], 60);
  const TREE = K([AC[0] - 2.0, ty + 1.15, AC[1] + 6.0], [AC[0] - 0.1, ty + 1.75, AC[1]], 58);
  const TREE2 = K([AC[0] - 1.7, ty + 1.35, AC[1] + 4.9], [AC[0] - 0.2, ty + 2.2, AC[1]], 54);
  cam(w, [[0, EXIT[11]], [0.45, GATE, 'out'], [tTree - 0.75, K(add3(GATE.pos, [0.1, 0, -0.25]), GATE.look, 60), 'linear'], [tTree - 0.05, TREE], [tSG + 0.05, K(add3(TREE.pos, [0.05, 0, -0.06]), TREE.look, 56), 'linear'], [tHand + 0.05, TREE2], [len, K(add3(TREE2.pos, [0.03, 0, -0.03]), TREE2.look, 52), 'linear']]);
  lightShot(w, [3, -33], 16, GATE);
  animate(w); return w;
}

// ---------------------------------------------------------------- the film
const BEATS = [
  { word: 0, build: b1 }, { word: 19, build: b2 }, { word: 26, build: b3 }, { word: 39, build: b4 }, { word: 43, build: b5, size: 'wide' },
  { word: 63, build: b6 }, { word: 77, build: b7, size: 'wide' }, { word: 90, build: b8, size: 'wide' }, { word: 103, build: b9 }, { word: 118, build: b10, size: 'wide' },
  { word: 138, build: b11 }, { word: 155, build: b12 }, { word: 166, build: b13 },
];
const SHOTS = onWords(WORDS, BEATS);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
