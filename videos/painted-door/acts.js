// Who is where, and when: one table per person in film time, the arm poses made for this film, and every thing that is held.
import { CARD_H, EXPRESSIONS, EXTRA, GEO, PX_M } from 'cutout';
import * as THREE from 'three';
import { Figure, SEAT_PX, STYLES } from '/kit/english/figure.js';
import { walker } from '/kit/english/walk.js';
import { APRON, CAST } from './cast.js';
import { clamp01, COATS, E, groundY, hash, LEN, lerp, sm, W, WORDS } from './base.js';
import { canvasTex, cyl, box, M, noRay, SD, V } from './set.js';

const { CX, CY, BODY_TOP: T0, BODY_BOT: B0 } = GEO, INK = '#51454c';
// this film's own: a sleeper (eyes shut, mouth open) and small bare feet (the kit's drawings and its ten locked people are untouched)
EXPRESSIONS.pd_snore = { eyes: 'closed', brow: [0, -3], mouth: 'o' }; STYLES.pdbare = { ...STYLES.glossy, boot: 0.5 };
const SH_L = [CX - 74, T0 + 78], SH_R = [CX + 74, T0 + 80], DOWN_L = [SH_L, [CX - 134, T0 + 160], [CX - 112, T0 + 250]], mir = (a) => a.map(([x, y]) => [2 * CX - x, y]), DOWN_R = mir(DOWN_L);
// five heights of a brush stroke
const STROKE = [[[CX - 190, T0 - 30], [CX - 255, CY - 110]], [[CX - 215, T0 + 20], [CX - 300, T0 - 60]], [[CX - 220, T0 + 90], [CX - 315, T0 + 40]], [[CX - 205, T0 + 160], [CX - 305, T0 + 140]], [[CX - 180, T0 + 200], [CX - 270, T0 + 240]]];
const P = {};
STROKE.forEach(([e, h], i) => { P[`paintL${i}`] = { L: [SH_L, e, h], R: DOWN_R }; P[`paintR${i}`] = { L: DOWN_L, R: mir([SH_L, e, h]) }; });
Object.assign(P, {
  down: { L: DOWN_L, R: DOWN_R },
  belt: { L: [SH_L, [CX - 196, B0 - 100], [CX - 92, B0 - 36]], R: mir([SH_L, [CX - 196, B0 - 100], [CX - 92, B0 - 36]]) },
  belt2: { L: [SH_L, [CX - 170, B0 - 100], [CX - 36, B0 - 36]], R: mir([SH_L, [CX - 170, B0 - 100], [CX - 36, B0 - 36]]) },
  heart: { L: [SH_L, [CX - 160, T0 + 160], [CX - 20, T0 + 100]], R: mir([SH_L, [CX - 180, T0 + 20], [CX - 220, CY - 40]]) },
  pointL: { L: [SH_L, [CX - 210, T0 + 90], [CX - 320, T0 + 50]], R: [SH_R, [CX + 176, T0 + 150], [CX + 100, T0 + 214]], open: false },
  pointR: { L: DOWN_L, R: mir([SH_L, [CX - 210, T0 + 70], [CX - 320, T0 + 30]]) },
  fists: { L: [SH_L, [CX - 210, T0 + 20], [CX - 230, CY - 60]], R: mir([SH_L, [CX - 210, T0 + 20], [CX - 230, CY - 60]]) },
  carry2: { L: [SH_L, [CX - 140, T0 + 170], [CX - 70, T0 + 230]], R: mir([SH_L, [CX - 140, T0 + 170], [CX - 70, T0 + 230]]) },
  chest: { L: [SH_L, [CX - 150, T0 + 160], [CX - 62, T0 + 140]], R: mir([SH_L, [CX - 150, T0 + 160], [CX - 62, T0 + 140]]) },
  broom: { L: DOWN_L, R: [SH_R, [CX + 190, T0 + 150], [CX + 170, T0 + 60]] },
  lap: { L: [SH_L, [CX - 150, T0 + 190], [CX - 88, T0 + 262]], R: mir([SH_L, [CX - 150, T0 + 190], [CX - 88, T0 + 262]]) },
  back: { L: [SH_L, [CX - 180, T0 + 140], [CX - 60, T0 + 210]], R: DOWN_R },
  belly: { L: [SH_L, [CX - 138, T0 + 190], [CX + 26, T0 + 165]], R: mir([SH_L, [CX - 138, T0 + 200], [CX + 30, T0 + 215]]) },
  boxL: { L: [SH_L, [CX - 190, T0 + 150], [CX - 270, T0 + 190]], R: DOWN_R },
  apron: { L: [SH_L, [CX - 40, T0 + 130], [CX + 110, T0 + 20]], R: [SH_R, [CX + 220, T0 + 70], [CX + 330, T0 - 10]] },
  hamA: { L: [SH_L, [CX - 190, T0 + 80], [CX - 30, T0 + 40]], R: [SH_R, [CX + 240, T0 + 50], [CX + 320, T0 - 10]] },
  hamB: { L: [SH_L, [CX - 30, T0 + 150], [CX + 215, T0 + 60]], R: [SH_R, [CX + 240, T0 + 50], [CX + 320, T0 - 10]] },
  reach: { L: [SH_L, [CX - 150, T0 + 80], [CX - 200, T0 + 40]], R: mir([SH_L, [CX - 150, T0 + 80], [CX - 200, T0 + 40]]) },
  scratch: { L: DOWN_L, R: [SH_R, [CX + 230, T0 - 10], [CX + 120, CY - 110]] },
  shrug: { L: [SH_L, [CX - 170, T0 + 150], [CX - 240, T0 + 90]], R: mir([SH_L, [CX - 170, T0 + 150], [CX - 240, T0 + 90]]), open: 'both' },
});
for (const [k, v] of Object.entries(P)) EXTRA.arms[`pd_${k}`] = v;
/** An arm that reaches for a drawing point (kept to 24 px steps so drawings are remembered). side: the arm that follows; both = two hands, 60 px apart. */
function reachPose(x, y, both = false) {
  const q = (v) => Math.round(v / 24) * 24, X = q(Math.max(-370, Math.min(370, x - CX))), Y = q(Math.max(-240, Math.min(430, y - T0))), key = `pd_to_${X}_${Y}_${both ? 2 : 1}`;
  if (!EXTRA.arms[key]) { const s = X < 0 ? -1 : 1, sh = [CX + s * 74, T0 + 79], hand = [CX + X, T0 + Y], elbow = [(sh[0] + hand[0]) / 2 + s * 30, (sh[1] + hand[1]) / 2 + 46], other = s < 0 ? DOWN_R : DOWN_L;
    let L = s < 0 ? [sh, elbow, hand] : other, R = s < 0 ? other : [sh, elbow, hand];
    if (both) { L = [SH_L, [CX + X / 2 - 150, T0 + Y / 2 + 110], [CX + X - 55, T0 + Y + 20]]; R = [SH_R, [CX + X / 2 + 150, T0 + Y / 2 + 110], [CX + X + 55, T0 + Y + 20]]; }
    EXTRA.arms[key] = { L, R }; }
  return key.slice(3);
}

const at = (keys, T) => { let v = keys[0][1]; for (const [t, q] of keys) { if (T < t) break; v = q; } return v; };
/** Lip sync: open on each syllable, closed between. */
function mouthAt(T, i0, i1, open, closed) { for (let i = i0; i <= i1; i++) { const w = WORDS[i], end = Math.min(w.end, WORDS[i + 1].start); if (T < w.start || T >= end) continue; const syl = Math.max(1, (w.w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length), u = (T - w.start) / Math.max(0.05, end - w.start); return (u * syl) % 1 < 0.62 ? open : closed; } return null; }
/** A walk along a list of places [x, z]: real planted steps. Returns at(T) = { x, z, gait, turn, moving } or null before it starts. */
function path(t0, pts, tau = 0.26, stride = 0.5, hold = 0) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), d = seg.reduce((a, b) => a + b, 0), steps = Math.max(2, Math.round(d / stride)), dir = Math.sign(pts.at(-1)[0] - pts[0][0]) || 1, w = walker([{ t0, from: 0, to: dir * d, steps, tau }]), t1 = t0 + (steps + 1) * tau;
  return { t0, t1, at(T) { const q = w.at(T); let u = Math.abs(q.x), i = 0; while (i < seg.length - 1 && u > seg[i]) u -= seg[i++]; const k = clamp01(u / seg[i]); return { x: lerp(pts[i][0], pts[i + 1][0], k), z: lerp(pts[i][1], pts[i + 1][1], k), gait: q.gait, turn: q.turn, moving: T > t0 - 0.05 && T < t1 }; } };
}
const local = (px, py, seat) => [(px - CX) * PX_M, (CARD_H - py - (seat ? SEAT_PX : 0)) * PX_M];
const handOf = (pose, side) => { const a = EXTRA.arms[pose] || EXTRA.arms.down; return (side === 'R' ? a.R || mir(a.L) : a.L)[2]; };

// ---------------------------------------------------------------- the things
const group = (name, ...m) => { const g = new THREE.Group(); g.add(...m); g.name = name; g.traverse((o) => { o.frustumCulled = false; }); return noRay(g); };
const bread = (r) => { const g = new THREE.Group(); g.add(M(new THREE.SphereGeometry(r, 18, 12).scale(1.35, 0.85, 0.8), SD('#cf8a3c', { roughness: 0.7, emissive: '#5a2f0c', emissiveIntensity: 0.25 }))); for (const s of [-1, 0, 1]) { const c = M(box(r * 0.2, r * 0.85, r * 0.1), SD('#f6d9a0', { emissive: '#6a4a1c', emissiveIntensity: 0.3 }), false); c.position.set(s * r * 0.5, r * 0.18, r * 0.76); c.rotation.z = -0.5; c.rotation.x = -0.35; g.add(c); } return g; };
function makeProps() {
  const brush = (() => { const bristle = SD('#8a55b5', { emissive: '#000000' }); const g = group('brush', M(cyl(0.017, 0.022, 0.24, 0, 0.06, 0, 8), SD('#d8a25c')), M(box(0.085, 0.035, 0.03, 0, 0.19, 0), SD('#b9bec8', { metalness: 0.5 })), M(box(0.09, 0.09, 0.028, 0, 0.25, 0), bristle), M(box(0.115, 0.112, 0.012, 0, 0.253, -0.012), new THREE.MeshBasicMaterial({ color: INK }))); g.userData.paint = bristle; return g; })();
  const crate = (() => { const m = [M(box(0.56, 0.04, 0.24, 0, 0.02, 0), SD('#8a5a30')), M(box(0.56, 0.12, 0.025, 0, 0.09, 0.12), SD('#a8763e')), M(box(0.56, 0.12, 0.025, 0, 0.09, -0.12), SD('#a8763e')), M(box(0.025, 0.12, 0.24, -0.28, 0.09, 0), SD('#a8763e')), M(box(0.025, 0.12, 0.24, 0.28, 0.09, 0), SD('#a8763e'))]; ['#d23a2e', '#f2c22c', '#2f6fd6', '#3f9a4a', '#ee8a2b'].forEach((c, i) => { const x = -0.2 + i * 0.1; m.push(M(cyl(0.045, 0.045, 0.13, x, 0.11, (i % 2) * 0.07 - 0.035, 12), SD('#c9ced8', { metalness: 0.4 })), M(cyl(0.04, 0.04, 0.012, x, 0.18, (i % 2) * 0.07 - 0.035, 12), SD(c))); }); return group('crate of paint', ...m); })();
  const broom = (() => { const straw = [M(cyl(0.035, 0.14, 0.3, 0, -0.66, 0, 10), SD('#d8b04a')), M(cyl(0.045, 0.045, 0.04, 0, -0.5, 0, 10), SD('#7a3a2a'))]; return group('broom', M(cyl(0.018, 0.018, 1.25, 0, 0.1, 0, 8), SD('#8a5a30')), ...straw); })();
  const apron = (() => { const s = new THREE.Shape([[-0.13, 0.34], [0.13, 0.34], [0.16, 0.08], [0.3, 0.02], [0.27, -0.52], [-0.27, -0.52], [-0.3, 0.02], [-0.16, 0.08]].map(([x, y]) => new THREE.Vector2(x, y))); const blue = SD('#2f6fd6', { side: THREE.DoubleSide, emissive: '#1a4aa8', emissiveIntensity: 0.4 }); const pk = M(box(0.24, 0.17, 0.008, 0, -0.16, 0.012), SD('#3f82e8', { emissive: '#1a4aa8', emissiveIntensity: 0.4 }), false); return group('blue apron', M(new THREE.ShapeGeometry(s), blue), pk, M(box(0.03, 0.22, 0.008, -0.11, 0.43, 0), blue), M(box(0.03, 0.22, 0.008, 0.11, 0.43, 0), blue)); })();
  const nails = [-1, 1].map((s) => group(`nail ${s}`, M(new THREE.SphereGeometry(0.022, 8, 6), SD('#d9dde6', { metalness: 0.7, roughness: 0.3 }))));
  const hammer = group('hammer', M(cyl(0.016, 0.02, 0.22, 0, 0.04, 0, 8), SD('#d8a25c')), M(box(0.13, 0.055, 0.055, 0, 0.17, 0), SD('#5a606c', { metalness: 0.6, roughness: 0.4 })));
  const basket = (name) => { const t = new THREE.TorusGeometry(0.15, 0.012, 6, 20, Math.PI); return group(name, M(cyl(0.17, 0.12, 0.14, 0, -0.2, 0, 16), SD('#c9954c')), M(cyl(0.178, 0.178, 0.025, 0, -0.125, 0, 16), SD('#a8743a')), M(t.translate(0, -0.13, 0), SD('#a8743a'))); };
  const bag = group('boy bag', M(new THREE.SphereGeometry(0.13, 12, 9).scale(1, 1.15, 0.7).translate(0, -0.2, 0), SD('#d9c9a0')), M(cyl(0.02, 0.05, 0.08, 0, -0.04, 0, 8), SD('#a8926a')));
  const strap = group('belt end', M(box(1, 0.045, 0.015, 0.5, 0, 0), SD('#3a2418')), M(box(0.03, 0.05, 0.02, 1, 0, 0), SD('#f0cf62', { metalness: 0.5 })));
  const loaf = [0, 1, 2].map((i) => group(`loaf ${i + 1}`, bread(0.11))), big = group('big loaf', bread(0.22));
  return { strap, brush, crate, broom, apron, nails, hammer, basket: basket('basket'), bag, loaf, big };
}

export function people(w, api) {
  const s = w.scene, steps = api.steps, cards = {}, T_ = makeProps();
  const fistMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(INK) });
  const fist = () => { const f = noRay(M(new THREE.SphereGeometry(0.043, 12, 10), fistMat, false, false)); f.name = 'fist'; f.userData.isHand = true; f.visible = false; return f; };
  for (const [k, F] of Object.entries(CAST)) { const c = (cards[k] = w.addCard(new Figure({ expr: 'neutral', stance: 'relaxed', ...F, res: ['nosyA', 'nosyB', 'boy', 'mother', 'old'].includes(k) ? 1 : 2 }, { name: k }))); c.scale = { girl: 0.7, boy: 0.72 }[k] || 1; c.group.scale.setScalar(c.scale); c.fistL = fist(); c.fistR = fist(); c.pivot.add(c.fistL, c.fistR); }
  /** Put a person on the ground at (x, z) with a drawing. */
  function put(c, { x, z, y = null, pose = 'down', expr = 'neutral', marks = {}, turn, gait, over, vis = true, lean = 0 }) {
    c.group.visible = vis; c.vis = vis; c.behind = c === cards.her && z < -5; c.fistL.visible = c.fistR.visible = false; if (!vis) return; c.group.position.set(x, y ?? groundY(x, z), z); c.pose = `pd_${pose}`; c.seat = marks.legs === 'seat'; c.marks = marks; c.expr = expr; c.motion.lean = lean;
    c.redraw({ pose: `pd_${pose}`, expr, marks, turn: turn ?? c.F.turn, gait, ...(over !== undefined ? { over } : {}) });
  }
  /** Hang a thing on a person's hand (side 'L' / 'R') or at a drawing point; the fist closes in front of it. */
  function hold(obj, c, side, { dx = 0, dy = 0, z = 0.07, rot = 0, grip = true, at: pt, scale = 1 } = {}) {
    if (obj.parent !== c.pivot) c.pivot.add(obj); const [px, py] = pt || handOf(c.pose, side), [x, y] = local(px, py, c.seat), far = c.expr === 'back'; if (far) z = -Math.abs(z) - 0.16; obj.position.set(x + dx, y + dy, z); obj.rotation.set(0, 0, rot); obj.scale.setScalar(scale / (c.scale || 1)); obj.visible = c.vis;
    if (grip && !pt) { const f = side === 'R' ? c.fistR : c.fistL; f.visible = c.vis; f.position.set(x, y, z + 0.06); }
  }
  const drop = (obj, x, y, z, rz = 0, vis = true, ry = 0) => { if (obj.parent !== s) s.add(obj); obj.position.set(x, y, z); obj.rotation.set(0, ry, rz); obj.scale.setScalar(1); obj.visible = vis; };
  const handWorld = (c, side) => { const [px, py] = handOf(c.pose, side), [x, y] = local(px, py, c.seat); c.group.updateMatrixWorld(true); return c.pivot.localToWorld(V(x, y, 0.07)); };

  /** The drawing point of `c` that the lens sees in front of the world point p. */
  const drawPoint = (c, p) => { c.face(w.camera); c.group.updateMatrixWorld(true); const e = c.pivot.worldToLocal(w.camera.position.clone()), q = c.pivot.worldToLocal(p.clone()), k = e.z / (e.z - q.z); return [CX + (e.x + (q.x - e.x) * k) / PX_M, CARD_H - (e.y + (q.y - e.y) * k) / PX_M]; };
  /** Take the thing at world point p: the arm is drawn to it and the fist closes in front of it. both: two hands round it (half: half its width, m). */
  function armTo(c, p, { both = false, half = 0 } = {}) {
    if (!c.vis) return; const [px, py] = drawPoint(c, p), name = reachPose(px, py, both); c.pose = `pd_${name}`; c.redraw({ pose: c.pose });
    const front = w.camera.position.clone().sub(p).normalize().multiplyScalar(0.07 + half * 0.4), fists = both ? [[c.fistL, -1], [c.fistR, 1]] : [[px < CX ? c.fistL : c.fistR, 0]];
    for (const [f, s] of fists) { const q = p.clone().add(front); if (!both) { const side = px < CX ? 1 : -1; q.x += Math.cos(c.pivot.rotation.y) * side * 0.09; q.z -= Math.sin(c.pivot.rotation.y) * side * 0.09; q.y -= 0.04; } q.x += Math.cos(c.pivot.rotation.y) * s * half; q.z -= Math.sin(c.pivot.rotation.y) * s * half; f.visible = true; f.position.copy(c.pivot.worldToLocal(q)); }
  }
  const carryPoint = (c, pt) => { c.group.updateMatrixWorld(true); const [x, y] = local(pt[0], pt[1]); return c.pivot.localToWorld(V(x, y, 0.1)); };

  // ============================================================ her
  const her = cards.her, PS = [-0.52, -1.52], BOXSPOT = [-1.86, -1.56], LS = [-1.98, -1.5], WIN = [-1.2, -5.62], DOORIN = [-1.15, -2.75];
  const H = { in1: path(21.85, [PS, [-1.15, -1.7], DOORIN], 0.2), out1: path(31.15, [DOORIN, [-1.15, -1.75], PS], 0.2), box: path(37.45, [PS, BOXSPOT], 0.17), in2: path(41.62, [BOXSPOT, [-1.15, -1.8], DOORIN], 0.17), out3: path(56.45, [DOORIN, [-1.15, -1.8], BOXSPOT], 0.17), aside: path(58.0, [BOXSPOT, LS], 0.08), in3: path(60.82, [LS, [-1.2, -1.75], DOORIN], 0.17), out4: path(69.2, [DOORIN, [-1.15, -1.75], PS], 0.2) };
  // the four loaves: [lifted at, handed over at, who takes it, where they hold it, her side, the hand-over over the sill]
  const PASS = [[49.5, 50.2, 'girl', [CX, T0 + 190], -1.0, -0.66], [50.55, 51.2, 'mother', [CX, T0 + 135], -1.42, -1.72], [51.5, 52.15, 'old', [CX, T0 + 135], -1.0, -0.72], [W(195) - 0.15, W(198) + 0.3, 'hatter', [CX, T0 + 190], -1.42, -1.72]];
  /** In her hand: up from under the sill, then out to the other pair of hands. */
  function herLoaf(i, T) { const [t0, t1, , , x0, x1] = PASS[i], up = sm(t0, t0 + 0.28, T), over = sm(t0 + 0.36, t1, T); return V(lerp(x0, x1, over), (i === 3 ? 0.98 : i === 0 ? 1.02 : 1.08) - 0.5 * (1 - up) + 0.05 * Math.sin(Math.PI * over), lerp(-5.66, -6.1, sm(t0 + 0.2, t0 + 0.34, T))); }
  /** The apron's way: from her front to the door. */
  const apronAt = (T) => { const u = sm(APRON_OFF, 39.45, T); return { x: lerp(BOXSPOT[0], -1.15, u), y: lerp(0.66, 1.0, u), z: lerp(BOXSPOT[1] + 0.12, -1.9, u), r: 0.2 * Math.sin(Math.PI * u) }; };
  const coat = (T) => COATS.find((k) => T >= k[0] && T < k[1] + 0.12);
  const strokeAt = (T, side) => { const k = coat(T); if (!k) return null; return `paint${side}${Math.min(4, Math.floor(clamp01((T - k[0]) / (k[1] - k[0])) * 5))}`; };
  const rest = (T) => `paintL${[2, 3, 2, 1][Math.floor(T / 0.42) % 4]}`;
  const APRON_OFF = W(107) + 0.06, NAIL1 = W(112) + 0.05, NAIL2 = W(114) + 0.1, APRON_UP = 57.35, APRON_ON = 57.85;
  function herAt(T) {
    const apron = T < APRON_OFF || T >= APRON_ON ? APRON : {};
    const walk = (p, o) => { const q = p.at(T); return { x: q.x, z: q.z, gait: q.moving ? q.gait : undefined, turn: q.moving ? q.turn : 0.3, over: apron, ...o }; };
    const stand = (spot, pose, expr, o) => ({ x: spot[0], z: spot[1], pose, expr, over: apron, ...o });
    if (T < 21.75 || T >= LEN - 0.35 || (T >= 70.25 && T < LEN)) { const p = strokeAt(T, 'L') || (T > 70 ? (T > 72.6 ? 'paintL3' : rest(T)) : rest(T)); const expr = T > 72.45 && T < 73.3 ? 'smug' : at([[0, 'happy'], [W(16), 'laugh'], [W(16) + 0.7, 'happy'], [W(25), 'surprised'], [W(25) + 0.6, 'happy'], [W(51), 'smug'], [21.2, 'happy'], [70, 'happy']], T); return stand(PS, p, expr, { brush: 'L', turn: -0.3 }); }
    if (T < 23.1) return walk(H.in1, { pose: 'paintL4', expr: 'back', brush: 'L', vis: T < 23.05 });
    if (T < 31.1) return { x: 0, z: 0, vis: false };
    if (T < H.out1.t1) return walk(H.out1, { pose: 'paintL4', expr: 'happy', brush: 'L' });
    if (T < W(92)) return stand(PS, strokeAt(T, 'L') || rest(T), 'happy', { brush: 'L', turn: -0.3 });
    if (T < W(98)) return stand(PS, T < W(95) ? 'paintL2' : 'paintL4', T < W(95) ? 'surprised' : 'worried', { brush: 'L', turn: 0.5 });
    if (T < 35.45 && T > 34.0) return stand(PS, 'pointR', 'surprised', { brush: 'L', turn: 0.6 });
    if (T < 37.45) return stand(PS, 'paintL4', T < W(102) ? 'worried' : 'stunned', { brush: 'L', turn: T > W(103) && T < W(104) ? -0.6 : 0.15 });
    if (T < H.box.t1) return walk(H.box, { pose: 'paintL4', expr: 'worried', brush: 'L' });
    if (T < APRON_OFF) return stand(BOXSPOT, 'boxL', 'smug', { brush: T < 38.12 ? 'L' : 'box', turn: -0.3 });
    if (T < 39.7) { const q = apronAt(T), x = q.x - BOXSPOT[0]; return stand(BOXSPOT, reachPose(CX + x / PX_M, CARD_H - (q.y + 0.12) / PX_M, true), 'angry', {}); }
    // the hammer: out of the box in her left hand, across to the right, two blows on the two nails
    if (T < 39.82) return stand(BOXSPOT, T < 39.7 ? 'boxL' : 'chest', 'angry', { hammer: T < 39.7 ? 'L' : 'C', turn: 0.4 });
    if (T < 41.05) { const first = T < (NAIL1 + NAIL2) / 2, t = first ? NAIL1 : NAIL2, hit = T > t - 0.06 && T < t + 0.13, nx = -1.15 + (first ? -0.11 : 0.11) - BOXSPOT[0], hx = nx - 0.17 - (hit ? 0 : 0.14), hy = 1.5 + (hit ? 0 : 0.16); return stand(BOXSPOT, reachPose(CX + hx / PX_M, CARD_H - hy / PX_M), 'angry', { hammer: 'R', turn: 0.5 }); }
    if (T < 41.62) return stand(BOXSPOT, 'down', T < W(118) ? 'happy' : 'smug', { turn: 0.1 });
    if (T < 42.6) return walk(H.in2, { pose: 'down', expr: 'back', vis: T < 42.5 });
    if (T < 46) return { x: 0, z: 0, vis: false };
    if (T < 55.2) { const p = 'down'; return stand(WIN, p, at([[46, 'smug'], [W(138), 'happy'], [50.2, 'laugh'], [50.8, 'happy'], [52.4, 'laugh'], [53.2, 'happy']], T), { y: 0, turn: at([[46, 0], [49.6, 0.35], [50.7, -0.35], [51.6, 0.35], [52.6, 0]], T) }); }
    if (T < 56.4) return { x: 0, z: 0, vis: false };
    if (T < H.out3.t1) return walk(H.out3, { pose: 'down', expr: 'happy' });
    if (T < APRON_ON) return stand(BOXSPOT, 'down', 'happy', { turn: 0.5 });
    if (T < 58.0) return stand(BOXSPOT, T < APRON_ON + 0.08 ? 'belt2' : 'boxL', 'happy', { turn: 0.2, brush: T > 57.96 ? 'L' : undefined });
    if (T < H.aside.t1) return walk(H.aside, { pose: 'paintR2', expr: 'happy', brush: 'R' });
    if (T < 60.82) return stand(LS, strokeAt(T, 'R') || 'paintR3', T < 59.2 ? 'happy' : 'smug', { brush: 'R', turn: 0.5 });
    if (T < 61.75) return walk(H.in3, { pose: 'paintL4', expr: 'back', brush: 'L', vis: T < 61.65 });
    if (T < 69.15) { if (T < 61.9) return { x: 0, z: 0, vis: false }; const p = 'down'; return stand(WIN, p, at([[61.9, 'happy'], [W(184) + 0.1, 'surprised'], [W(189), 'neutral'], [W(193), 'smug'], [W(195), 'happy'], [68.2, 'laugh']], T), { y: 0, turn: at([[61.9, 0.1], [W(184), 0.4]], T) }); }
    if (T < H.out4.t1) return walk(H.out4, { pose: 'paintL4', expr: 'happy', brush: 'L' });
    return stand(PS, 'paintL3', 'happy', { brush: 'L', turn: -0.3 });
  }

  // ============================================================ the hatter
  const him = cards.hatter, BENCH = [0.36, -1.66], SHOP = [2.28, -2.45], FRONT = [2.2, -1.45], CRATE0 = [0.28, -1.18], TAKE = [0.66, -1.16];
  const J = { out: path(10.3, [SHOP, FRONT], 0.14), win: path(13.1, [FRONT, [2.9, -1.4]], 0.22), ret: path(16.15, [[2.9, -1.4], FRONT], 0.18), broom: path(21.9, [FRONT, [1.55, -1.5]], 0.2), bench: path(23.55, [[1.55, -1.5], [0.55, -1.4]], 0.2), crate: path(32.6, [[1.9, -1.25], TAKE], 0.22), away: path(34.35, [TAKE, [1.6, -1.2], [2.28, -1.7], SHOP], 0.17), alley: path(42.5, [[-4.1, -0.1], [-4.1, -5.4], [-3.7, -6.6], [-3.0, -6.85]], 0.2, 0.48), sneak: path(W(177) + 0.5, [[-2.15, -6.75], [-2.75, -6.9]], 0.32, 0.22), up: path(66.4, [[-2.75, -6.9], [-2.1, -6.27]], 0.22, 0.34), home: path(68.75, [[-2.1, -6.27], [-3.9, -6.5], [-4.1, -4.6]], 0.17, 0.55), back: path(69.8, [SHOP, [2.1, -1.5], TAKE], 0.15), stand: path(70.75, [TAKE, [0.75, -1.38]], 0.16) };
  function himAt(T) {
    const walk = (p, o) => { const q = p.at(T); return { x: q.x, z: q.z, gait: q.moving ? q.gait : undefined, turn: q.moving ? q.turn : -0.3, ...o }; };
    const stand = (spot, pose, expr, o) => ({ x: spot[0], z: spot[1], pose, expr, ...o });
    if (T < 10.3) return { vis: false };
    const lip = mouthAt(T, 26, 29, 'shout', 'angry');
    if (T < 12.45) return walk(J.out, { pose: T < W(28) + 0.3 ? 'fists' : 'pointL', expr: lip || 'angry', marks: { flush: 0.5 } });
    if (T < 13.1) return stand(FRONT, 'pointL', 'angry', { marks: { flush: 0.4 }, turn: -0.5 });
    if (T < 16.15) { const slap = (T > W(37) - 0.05 && T < W(37) + 0.2) || (T > W(39) - 0.05 && T < W(39) + 0.2); return walk(J.win, { pose: slap ? 'pointR' : T > J.win.t1 ? 'shrug' : 'down', expr: T < W(37) ? 'angry' : 'worried' }); }
    if (T < 16.85) return walk(J.ret, { pose: 'down', expr: 'worried' });
    if (T < 18.75) { const tug = (T > W(44) + 0.15 && T < W(46)) || (T > W(46) + 0.2 && T < W(49)); return stand(FRONT, 'down',  tug ? 'angry' : 'worried', { turn: -0.15, tug: sm(W(44), W(44) + 0.3, T) * 0.4 + sm(W(46), W(46) + 0.35, T) * 0.35 + sm(W(48) - 0.1, W(48) + 0.2, T) * 0.25, marks: tug ? { flush: 0.4, sweat: 1 } : {} }); }
    if (T < 20.35) return stand(FRONT, 'heart', T < W(52) ? 'surprised' : 'smug', { turn: -0.2 });
    if (T < 21.9) return stand(FRONT, 'pointL', 'smug', { turn: -0.6 });
    if (T < 23.4) return walk(J.broom, { pose: T > W(63) - 0.1 ? 'broom' : 'down', expr: 'angry', broom: T > W(63) - 0.05 ? 'R' : 'door' });
    if (T < 24.75) return walk(J.bench, { pose: 'broom', expr: T < W(66) ? 'angry' : 'smug', broom: 'R' });
    if (T < 31.0) { const u = sm(24.75, 25.3, T), breathe = Math.sin(T * 2.2); if (T < 25.05) { const k = sm(24.75, 25.05, T); return stand([lerp(0.55, BENCH[0], k), lerp(-1.4, BENCH[1], k)], 'broom', 'sleepy', { broom: 'R', y: -0.17 * sm(24.85, 25.05, T), lean: 0.14 * k }); } return { x: BENCH[0], z: BENCH[1], y: 0.12 * (1 - sm(25.05, 25.35, T)), pose: 'lap', expr: 'pd_snore', marks: { legs: 'seat' }, lean: u * (0.17 + 0.03 * breathe), broom: 'lap', turn: -0.15 }; }
    if (T < 32.6) return stand([1.9, -1.25], T < W(88) - 0.1 ? 'down' : 'back', T < W(88) ? 'neutral' : T < W(90) ? 'worried' : 'angry', { broom: 'door', turn: -0.4, lean: T > W(88) - 0.1 && T < W(90) ? 0.06 : 0 });
    if (T < 33.6) return walk(J.crate, { pose: 'down', expr: 'angry', broom: 'door' });
    if (T < 34.35) return stand(TAKE, T < 33.95 ? 'boxL' : 'carry2', 'angry', { broom: 'door', crate: T < 33.95 ? 'ground' : 'hands', turn: -0.5, lean: T < 33.95 ? 0.14 : 0 });
    if (T < 35.6) return walk(J.away, { pose: 'carry2', expr: J.away.at(T).z < -1.4 ? 'back' : 'smug', broom: 'door', crate: 'hands', vis: T < 35.45 });
    if (T < 43.0) return { vis: false };
    if (T < 46.9) return walk(J.alley, { pose: 'down', expr: T < J.alley.t1 - 0.3 ? 'back' : 'surprised', y: 0 });
    if (T < 55.0) return stand([-3.0, -6.85], T > W(141) && T < 53 ? 'heart' : 'down', T < W(138) ? 'smug' : T < W(145) ? 'surprised' : T < 51.6 ? 'stunned' : 'sad', { y: 0, turn: 0.45 });
    if (T < W(177) + 0.15) return stand([-2.15, -6.75], 'down', 'back', { y: 0 });
    if (T < W(184) - 0.04) return walk(J.sneak, { pose: 'shrug', expr: T < W(179) ? 'worried' : 'smug', y: 0.035 * Math.abs(Math.sin((T - W(177)) * 7)), turn: J.sneak.at(T).moving ? undefined : -0.6 });
    if (T >= 66.4 && T < 68.75) return walk(J.up, { pose: T < 67.3 ? 'down' : 'carry2', expr: T < 67.5 ? 'surprised' : T < 68.2 ? 'cry' : 'happy', y: 0, turn: J.up.at(T).moving ? undefined : 0.4, marks: T > 67.5 && T < 68.2 ? { tears: 1, flush: 0.4 } : {} });
    if (T >= 68.75 && T < 69.75) return walk(J.home, { pose: 'carry2', expr: J.home.at(T).x < -3.7 && J.home.at(T).z > -6.2 ? 'back' : 'happy', y: 0, vis: T < 69.7 });
    if (T < 66.4) { const growl = T < W(188), jump = 0.07 * Math.sin(Math.PI * clamp01((T - W(184)) / 0.35)); return stand([-2.75, -6.9], growl || T < W(193) ? 'belly' : T < 67.15 ? 'down' : 'carry2', growl ? 'stunned' : T < W(193) ? 'worried' : T < W(196) ? 'sad' : T < 67.5 ? 'surprised' : T < 68.2 ? 'cry' : 'happy', { y: jump, turn: 0.4, lean: growl ? 0.1 : 0, marks: growl ? { sweat: 2 } : T > 67.5 && T < 68.2 ? { tears: 1, flush: 0.4 } : { flush: T > W(193) && T < W(198) ? 0.6 : 0 }, over: undefined, big: T > 67.15 }); }
    if (T < 70.75) return walk(J.back, { pose: 'carry2', expr: 'worried', broom: 'door', crate: T < 70.65 ? 'hands' : 'ground' });
    return walk(J.stand, { pose: T > W(211) ? 'belly' : 'down', expr: T < W(208) + 0.2 ? 'neutral' : T < W(210) ? 'surprised' : T < W(212) ? 'worried' : T < W(214) ? 'sad' : 'cry', broom: 'door', marks: T > W(215) - 0.1 ? { flush: 0.35 } : {} });
  }

  // ============================================================ the others
  const girlWalk = path(26.55, [[-0.6, 5.6], [-0.45, 0.4], [-1.6, -0.75], [-3.6, -1.6], [-4.1, -2.9], [-4.1, -4.4]], 0.17, 0.5);
  const gSide = path(50.65, [[-0.28, -6.25], [0.9, -7.75]], 0.18, 0.4), mSide = path(51.65, [[-2.05, -6.24], [-2.6, -8.0]], 0.18, 0.4), oIn = path(50.95, [[0.35, -7.5], [-0.4, -6.25]], 0.2, 0.4), oSide = path(52.6, [[-0.45, -6.25], [0.15, -7.4]], 0.2, 0.4);
  const boyWalk = path(53.9, [[-0.3, 3.4], [-1.6, 0.2], [-2.7, -0.9], [-4.1, -2.4], [-4.1, -4.4]], 0.22, 0.42);
  const nA = path(57.8, [[2.6, 1.4], [0.0, -0.66]], 0.24, 0.52), nB = path(58.1, [[3.1, 2.0], [0.55, -0.12]], 0.24, 0.52);
  const walkS = (p, T, o) => { const q = p.at(T); return { x: q.x, z: q.z, gait: q.moving ? q.gait : undefined, turn: q.moving ? q.turn : 0, ...o }; };
  function girlAt(T) {
    if (T < 26.5) return { vis: false };
    if (T < 31.6) return walkS(girlWalk, T, { pose: 'carry2', expr: 'back', basket: true, vis: T < 31.55 });
    if (T < 46) return { vis: false };
    if (T < 50.65) return { x: -0.28, z: -6.25, y: 0, pose: 'carry2', expr: T < 50.15 ? 'surprised' : 'laugh', basket: true, loaf: T > 50.15, turn: -0.3 };
    if (T < 55) return walkS(gSide, T, { pose: 'carry2', expr: 'happy', basket: true, loaf: true, y: 0 });
    return { vis: false };
  }
  function motherAt(T) {
    if (T < 46 || T > 55) return { vis: false };
    if (T < 51.65) return { x: -2.05, z: -6.24, y: 0, pose: T < 50.6 ? 'heart' : T < 51.15 ? 'reach' : 'chest', expr: T < 50.6 ? 'worried' : T < 51.15 ? 'surprised' : 'cry', marks: T > 51.15 ? { tears: 1 } : {}, loaf: T > 51.15, turn: 0.3 };
    return walkS(mSide, T, { pose: 'chest', expr: 'happy', loaf: true, y: 0 });
  }
  function oldAt(T) {
    if (T < 46 || T > 55) return { vis: false };
    if (T < 51.9) return walkS(oIn, T, { pose: T > oIn.t1 ? 'reach' : 'down', expr: 'happy', y: 0 });
    if (T < 52.6) return { x: -0.45, z: -6.25, y: 0, pose: T < 52.0 ? 'reach' : 'chest', expr: 'laugh', loaf: T > 52.0, turn: -0.2 };
    return walkS(oSide, T, { pose: 'chest', expr: 'laugh', loaf: true, y: 0 });
  }
  function boyAt(T) {
    if (T < 53.8 || T > 58.4) return { vis: false };
    const q = walkS(boyWalk, T, { pose: 'carry2', bag: true });
    return Object.assign(q, { expr: T < W(158) ? 'surprised' : T < 56.5 ? 'happy' : T < 57.3 ? 'laugh' : 'back', vis: T < 58.3 });
  }
  const nosyAt = (p, pose, faces) => (T) => { if (T < 57.75 || T > 62) return { vis: false }; return walkS(p, T, { pose: T < W(173) ? 'down' : T < W(174) + 0.1 ? pose[0] : pose[1], expr: at(faces, T), turn: T < p.t1 ? undefined : -0.7, y: undefined }); };
  const nAat = nosyAt(nA, ['scratch', 'shrug'], [[58, 'neutral'], [58.9, 'surprised'], [W(173), 'worried'], [W(175), 'stunned']]), nBat = nosyAt(nB, ['heart', 'scratch'], [[58, 'smug'], [59.2, 'surprised'], [W(174), 'worried']]);

  // ============================================================ the cat on the barrel
  const cat = (() => { const fur = SD('#8b909c'), dk = SD('#4a4e58'), g = new THREE.Group(), body = M(new THREE.SphereGeometry(0.17, 14, 10).scale(1.4, 0.85, 0.9), fur), head = new THREE.Group(); head.add(M(new THREE.SphereGeometry(0.125, 14, 10), fur)); for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) { const wk = M(box(0.15, 0.007, 0.004, s * 0.11, -0.022 - i * 0.026, -0.118), SD('#f4f4f8'), false); wk.rotation.z = s * (0.06 - i * 0.16); head.add(wk); } } for (const s of [-1, 1]) { const e = M(new THREE.ConeGeometry(0.045, 0.115, 8), fur); e.position.set(s * 0.072, 0.125, 0); head.add(e, M(new THREE.SphereGeometry(0.014, 8, 6).translate(s * 0.046, 0.024, -0.117), SD('#2a2018'), false)); } head.add(M(new THREE.SphereGeometry(0.012, 8, 6).translate(0, -0.018, -0.124), SD('#e2808a'), false)); const tail = M(new THREE.TorusGeometry(0.14, 0.026, 8, 16, 2.4), fur); tail.position.set(0.2, 0.03, 0.04); tail.rotation.z = -0.9; for (const x of [-0.08, 0.04, 0.13]) body.add(M(box(0.028, 0.02, 0.28, x, 0.14, 0), dk, false)); g.add(body, head, tail); g.name = 'cat'; g.position.set(-4.62, 0.94, -5.6); s.add(noRay(g)); return { g, head, body, tail }; })();

  // ============================================================ everything, every frame
  steps.push((T) => {
    const a = herAt(T); put(her, a); const b = himAt(T); put(him, b);
    const g = girlAt(T); put(cards.girl, g); const mo = motherAt(T); put(cards.mother, mo); const ol = oldAt(T); put(cards.old, ol); const bo = boyAt(T); put(cards.boy, bo); put(cards.nosyA, nAat(T)); put(cards.nosyB, nBat(T));
    // --- the brush, dipped in the colour that is going on
    const pc = (COATS.findLast((k) => T >= k[0]) || COATS[0])[2]; T_.brush.userData.paint.color.set(pc);
    if (a.brush === 'box') drop(T_.brush, -2.25, 1.0, -1.72, -1.2); else if (a.brush && a.vis !== false) { const side = a.brush, k = side === 'L' ? 1 : -1; hold(T_.brush, her, side, { rot: k * 1.05, dy: 0.01 }); } else if (T >= 38.12 && T < 57.97) drop(T_.brush, -2.25, 1.0, -1.72, -1.2); else if (T >= 57.6 && T < 57.97) drop(T_.brush, -2.25, 1.0, -1.72, -1.2); else T_.brush.visible = false;
    // --- the apron: on her, in her hands, on the door, in her hands, on her
    const door = api.door.parent, onDoor = () => { if (T_.apron.parent !== door) door.add(T_.apron); T_.apron.position.set(0.5, 0.9, 0.055); T_.apron.rotation.set(0, 0, 0.025 * Math.sin((T - NAIL2) * 11) * Math.exp(-Math.max(0, T - NAIL2) * 2.2)); T_.apron.scale.setScalar(1); T_.apron.visible = true; };
    if (T >= APRON_UP - 0.2 && T < APRON_UP) armTo(her, V(-1.3, 1.25, -1.9));
    if (T < APRON_OFF || T >= APRON_ON) { T_.apron.visible = false; for (const n of T_.nails) n.visible = false; }
    else {
      if (T < 39.5) { const q = apronAt(T); drop(T_.apron, q.x, q.y, q.z, q.r); for (const side of ['L', 'R']) { const f = side === 'R' ? her.fistR : her.fistL, h = handWorld(her, side); f.visible = true; f.position.set(h.x - her.group.position.x, h.y, q.z + 0.06 - her.group.position.z); } }
      else if (T < APRON_UP) onDoor();
      else { const u = sm(APRON_UP + 0.08, APRON_ON - 0.05, T), to = V(her.group.position.x, 0.6, her.group.position.z + 0.12); const p = V(lerp(-1.15, to.x, u), lerp(1.0, to.y, u), lerp(-1.9, to.z, u)); drop(T_.apron, p.x, p.y, p.z, -0.2 * Math.sin(Math.PI * u)); armTo(her, p.clone().add(V(0, 0.22, 0.03)), { both: true, half: 0.2 }); }
      T_.nails.forEach((n, i) => { const t = i ? NAIL2 : NAIL1, sx = i ? 0.11 : -0.11; if (n.parent !== T_.apron) T_.apron.add(n); n.position.set(sx, 0.52, T < t ? 0.07 : 0.015); n.visible = true; n.scale.setScalar(1); });
    }
    if (a.hammer === 'C') hold(T_.hammer, her, 'R', { at: [CX, T0 + 140], rot: -1.25, z: 0.1 }); else if (a.hammer) { const k = a.hammer === 'R' ? 1 : -1; hold(T_.hammer, her, a.hammer, { rot: -k * 1.25, z: 0.1 }); } else drop(T_.hammer, -2.38, 1.04, -1.74, 1.5);
    // --- the belt: he drags its end out from the buckle, notch by notch
    if (b.tug !== undefined) { const h = him.group.position, y0 = (CARD_H - (B0 - 30)) * PX_M, end = V(h.x + 0.12 + 0.38 * b.tug, y0 - 0.02 - 0.04 * b.tug, h.z + 0.1), from = V(h.x + 0.04, y0, h.z + 0.06); const d = end.clone().sub(from); drop(T_.strap, from.x, from.y, from.z, Math.atan2(d.y, d.x)); T_.strap.scale.set(d.length(), 1, 1); armTo(him, end); } else T_.strap.visible = false;
    // --- the broom and the crate
    if (b.broom === 'R' && b.vis !== false) hold(T_.broom, him, 'R', { dy: -0.16, rot: 0.06 }); else if (b.broom === 'lap' && b.vis !== false) { const u = sm(25.05, 25.5, T), [px, py] = handOf('pd_broom', 'R'); hold(T_.broom, him, 'R', { at: [lerp(px, CX, u), lerp(py, T0 + 262, u)], rot: lerp(0.06, 1.45, u), z: 0.1, dy: -0.16 * (1 - u) }); if (u < 1) { const f = him.fistR, [fx, fy] = local(lerp(px, CX + 60, u), lerp(py, T0 + 262, u), true); armTo(him, him.pivot.localToWorld(V(fx, fy, 0.1))); f.position.set(fx, fy, 0.16); } } else drop(T_.broom, 1.5, 0.82, -1.9, -0.09);
    if (b.broom === 'lap') { for (const side of ['L', 'R']) { const f = side === 'R' ? him.fistR : him.fistL, [px, py] = handOf(him.pose, side), [x, y] = local(px, py, true); f.visible = true; f.position.set(x, y, 0.15); } }
    const lift = T < 40 ? sm(33.85, 34.3, T) : 1 - sm(70.4, 70.72, T), bending = (T >= 33.55 && T < 34.3) || (T >= 70.35 && T < 70.75);
    if (bending && him.vis) { const dip = 0.26 * Math.sin(Math.PI * clamp01(lift)) + 0.26 * (1 - lift) * (T < 40 ? sm(33.55, 33.85, T) : 1 - sm(70.72, 70.75, T)); him.group.position.y -= dip; const top = carryPoint(him, [CX, T0 + 250]), p = V(CRATE0[0], 0.02, CRATE0[1]).lerp(top.add(V(0, -0.1, 0)), lift); drop(T_.crate, p.x, p.y, p.z); armTo(him, p.clone().add(V(0, 0.1, 0)), { both: true, half: 0.26 }); }
    else if (b.crate === 'hands') { hold(T_.crate, him, 'R', { at: [CX, T0 + 250], z: 0.1, dy: -0.04 }); for (const side of ['L', 'R']) { const f = side === 'R' ? him.fistR : him.fistL, [px, py] = handOf(him.pose, side), [x, y] = local(px, py); f.visible = b.vis !== false && b.expr !== 'back'; f.position.set(x, y, 0.22); } if (b.vis === false) T_.crate.visible = false; }
    else if (T < 33.95 || T >= 70.65) drop(T_.crate, CRATE0[0], 0.0, CRATE0[1]); else if (T < 69.75) drop(T_.crate, 3.9, 0.83, -2.6); else T_.crate.visible = false;
    // --- the girl's basket, the boy's bag, the loaves
    if (g.vis !== false && g.basket) { hold(T_.basket, cards.girl, 'R', { at: [CX, T0 + 220], z: 0.09 }); if (g.expr !== 'back') for (const side of ['L', 'R']) { const f = side === 'R' ? cards.girl.fistR : cards.girl.fistL, [px, py] = handOf(cards.girl.pose, side), [x, y] = local(px, py); f.visible = true; f.position.set(x, y, 0.2); } } else T_.basket.visible = false;
    if (bo.vis !== false && bo.bag) hold(T_.bag, cards.boy, 'R', { z: 0.09 }); else T_.bag.visible = false;
    // the loaves: under the sill, up in her hand, into the other hand, drawn in to the chest and carried off: never in the air on its own
    [g, mo, ol, b].forEach((st, i) => { const L = i < 3 ? T_.loaf[i] : T_.big, [t0, t1, who, pt] = PASS[i], c = cards[who], gone = i < 3 ? 55 : 69.75, big = i === 3;
      if (T < t0 || T >= gone) { L.visible = false; return; }
      if (T < t1) { const p = herLoaf(i, T); drop(L, p.x, p.y, p.z); armTo(her, p, { both: big, half: big ? 0.22 : 0 }); if (T > t1 - 0.22) armTo(c, p, { both: big, half: big ? 0.24 : 0 }); return; }
      if (st.vis === false) { L.visible = false; return; }
      const u = sm(t1, t1 + 0.45, T);
      if (u < 1) { const p = herLoaf(i, t1).lerp(carryPoint(c, pt), u); drop(L, p.x, p.y, p.z); L.scale.setScalar(1); armTo(c, p, { both: i > 0, half: big ? 0.24 : i ? 0.12 : 0 }); if (T < t1 + 0.12) armTo(her, herLoaf(i, t1), { both: big, half: big ? 0.22 : 0 }); return; }
      hold(L, c, 'R', { at: pt, z: i === 0 ? 0.06 : 0.12 }); if (i && c.expr !== 'back') for (const side of ['L', 'R']) { const f = side === 'R' ? c.fistR : c.fistL, [px, py] = handOf(c.pose, side), [x, y] = local(px, py); f.visible = true; f.position.set(x, y, 0.3); } });
    // --- the cat
    const up = sm(44.0, 44.4, T) * (1 - sm(46.5, 47, T)), arch = sm(W(184), W(184) + 0.18, T) * (1 - sm(65.8, 66.3, T)); cat.head.position.set(-0.2, 0.17 + 0.1 * up + 0.1 * arch, -0.02); cat.body.scale.set(1 - 0.12 * arch, 1 + 0.4 * arch, 1); cat.tail.position.y = 0.03 + 0.12 * arch; cat.tail.rotation.z = -0.9 + 1.5 * arch + 0.15 * Math.sin(T * 2.1);
  });

  // ============================================================ Z's over the sleeper, and the drop of paint at frame 0
  { const zt = canvasTex(128, 128, (x) => { x.font = '900 100px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#3a2c2a'; x.strokeText('Z', 64, 68); x.fillStyle = '#ffffff'; x.fillText('Z', 64, 68); });
    const zs = [0, 1, 2].map(() => { const z = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, fog: false })); z.raycast = () => {}; z.name = 'Z'; z.userData.flies = 'snore letters'; z.userData.popOk = 'snore'; s.add(z); return z; });
    const drp = noRay(M(new THREE.SphereGeometry(0.035, 10, 8), SD('#8a55b5', { emissive: '#4a2a6a', emissiveIntensity: 0.5 }), false, false)); drp.name = 'paint drop'; drp.userData.flies = 'a drop of paint'; s.add(drp); const splat = noRay(M(new THREE.CircleGeometry(0.075, 14).rotateX(-Math.PI / 2), SD('#8a55b5'), false)); splat.position.set(-1.02, 0.106, -1.78); splat.userData.popOk = 'a drop lands'; s.add(splat);
    steps.push((T) => { zs.forEach((z, i) => { const u = ((T - W(71)) * 0.55 - i / 3); const on = T > W(71) && T < 30.8 && u > 0; const f = ((u % 1) + 1) % 1; z.visible = on; z.position.set(0.5 + f * 0.35 + 0.05 * Math.sin(f * 9), 1.55 + f * 0.75, -1.5); z.scale.setScalar(0.1 + 0.16 * f); z.material.opacity = Math.min(1, (1 - f) * 1.8); });
      const td = T > LEN - 0.2 ? T - LEN : T; drp.visible = td < 0.42; const y = 1.55 - 5.5 * Math.max(0, td + 0.18) ** 2 * 0.9; drp.position.set(-1.02, Math.max(0.12, y), -1.9 + 0.12 * clamp01(td * 2)); splat.visible = T > 0.42; splat.scale.setScalar(0.4 + 0.6 * sm(0.42, 0.55, T)); }); }
  return { cards, things: T_ };
}
