// "The Second Lamp" (Hindi, horror): 14 beats on the voice's lines (storyboard.md), one camera through one village house.
import * as THREE from 'three';
import { Card, CARD_H, CARD_W, cardTextures, EXPRESSIONS, film, GEO, glow, GRIPS, onWords, PX_M, World } from 'cutout';
import { horrorLight, vignette } from '/kit/horror.js';
import { colorTex, softSprite } from '/kit/nature.js';
import { diya, ground, house, night, particles, peepal, rooms } from './village.js';
import { CHAIR, chair, furnish, yard } from './furniture.js';
import WORDS from './words.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const END = WORDS[WORDS.length - 1].end + 0.1, W = (i) => WORDS[i].start;

EXPRESSIONS.slOpen = { ...EXPRESSIONS.happy, mouth: 'o' };
EXPRESSIONS.slShut = { ...EXPRESSIONS.happy };
const BOY = { id: 'sl-boy', body: '#a8342f', trim: '#e3a92c', pattern: ['kurta'], hair: 'sidepart', hairColor: '#16100e', skin: '#c08255' };
const PAPA = { id: 'sl-papa', body: '#b9c6d6', trim: '#6d4a2c', pattern: ['dhoti', 'kurta', 'gamchha'], accent: '#7a3b22', hair: 'part', hairColor: '#3b3533', beard: 'full', mustache: 'handlebar', skin: '#a56a43' };

// ================================================================ the lens: [time, position, look] (route_check.py's landings)
// look: a person ('you', 'him', 'both') is aimed at where they are at that time; min = nearest the lens may stand to them
const R0 = [[0, [-0.35, 1.2, 2.15], [-0.62, 0.95, 0.2]], [1.0, [0.25, 1.35, 2.75], [-0.55, 0.95, 0.25]], [2.0, [-0.75, 1.4, 2.5], [-0.4, 0.95, 0.4]], [3.0, [0.2, 1.45, 3.0], [1.6, 0.8, 2.0]], [4.4, [-0.5, 1.35, 2.4], [2.6, 0.8, 2.4]],
  [6.0, [0.6, 1.25, 2.3], 'you'], [8.2, [-0.2, 1.2, 2.9], 'you'], [10.6, [-0.3, 1.15, 2.5], 'you'], [11.6, [0.12, 1.25, 0.9], [-0.3, 0.9, -0.6]], [12.4, [0.3, 1.25, -2.9], 'you'], [13.4, [0.6, 1.3, -3.2], [-0.2, 0.95, -0.4]],
  [15.2, [0.7, 1.3, -3.0], 'both'], [17.0, [0.1, 1.3, -3.2], 'both'], [19.0, [0.6, 1.35, -2.8], 'both'], [20.8, [0.4, 1.3, -3.0], 'him'], [22.6, [0.3, 1.3, -3.45], 'him'],
  [23.8, [0.8, 1.55, -3.3], [-0.1, 0.25, -1.4]], [26.0, [0.5, 1.3, -1.3], 'him'], [27.9, [-0.7, 1.15, -0.6], 'both'], [30.2, [-0.8, 1.2, -0.75], 'both'], [32.1, [0.3, 1.45, -1.3], 'you'],
  [33.4, [1.0, 1.45, -2.3], 'you'], [34.3, [0.8, 1.45, -3.5], 'you'], [36.3, [-0.4, 1.25, -4.1], 'you'], [38.0, [-1.7, 1.45, -4.3], [1.5, 0.92, -4.65]], [39.9, [-1.75, 1.35, -4.6], [1.5, 0.92, -4.6]], [41.2, [-0.9, 1.3, -4.2], 'you'],
  [43.0, [-1.0, 1.3, -4.4], 'you'], [44.9, [-1.2, 1.35, -5.0], 'him'], [47.0, [-1.3, 1.4, -5.0], 'both'], [48.3, [-1.3, 1.45, -5.2], 'both'], [48.75, [0.3, 1.5, -5.65], [0.8, 0.88, -3.5]], [49.1, [0.95, 1.5, -5.65], [0.66, 0.71, -3.0]], [49.6, [1.0, 1.55, -4.75], [0.5, 0.85, -1.6]],
  [50.6, [0.95, 1.6, -4.25], [0.3, 0.68, -1.5]], [51.15, [0.98, 1.65, -3.7], [0.0, 0.5, -1.6]], [51.38, [0.5, 1.6, -2.3], [-0.9, 1.2, 0.2]], [51.62, [-1.45, 1.46, -0.45], [-1.35, 1.35, 1.2]], [51.8, [-1.45, 1.44, 0.5], [-0.7, 1.05, 0.9]], [52.2, [-0.35, 1.2, 2.15], [-0.62, 0.95, 0.2]]];
const HEADY = 0.9;
// Each landing is re-chosen by arithmetic: heads whole in the picture, no wall between lens and face, lens clear of walls, never parked.
const seenAt = (who, T) => (who === 'you' ? true : T >= W(48) && !(T >= 41.0 && T < 42.6) && T < END - 0.6);
const headAt = (who, T) => { const q = walker(who, T), drop = who === 'you' && T > W(164) + 0.15 && T < END - 0.6 ? 0.6 * clamp((T - W(164) - 0.35) / 1.2) ** 2 : 0;
  return { at: V(q.x, who === 'you' ? 0.97 - drop : 1.1 - 0.08 * seatK(T), q.z), r: who === 'you' ? 0.27 : 0.3 }; };
/** does the line a→b pass through a wall (the front wall at z=0, the kitchen wall at z=-3.6), missing its doorway? */
const walled = (a, b) => [[0, -0.4, 0.4], [-3.6, 0.65, 1.35]].some(([z, x0, x1]) => { if ((a.z - z) * (b.z - z) >= 0) return false; const u = (z - a.z) / (b.z - a.z), x = a.x + (b.x - a.x) * u; return x < x0 || x > x1; });
const probe = new THREE.PerspectiveCamera(56, 9 / 16, 0.05, 80);
function cost(p, aim, t) {
  let c = 0; probe.position.copy(p); probe.lookAt(aim); probe.updateMatrixWorld();
  for (const dt of [-0.4, -0.2, 0, 0.2, 0.4]) {
    const T = Math.min(END, Math.max(0, t + dt)), heads = [];
    for (const who of ['you', 'him']) {
      if (!seenAt(who, T)) continue;
      const h = headAt(who, T), v = h.at.clone().project(probe), d = p.distanceTo(h.at), rx = h.r / (d * 0.299), ry = h.r / (d * 0.532), front = v.z < 1, out = Math.max(0, Math.abs(v.x) + rx - 0.94) + Math.max(0, v.y + ry - 0.9) + Math.max(0, -0.22 - (v.y - ry)), gone = !front || Math.abs(v.x) - rx > 1.05;
      if (gone) c += 120; else { c += out * 200; heads.push({ v, rx, ry, d }); if (walled(p, h.at)) c += 60; if (d < 2.2) c += (2.2 - d) * 80; if (d > 4) c += (d - 4) * 8; c += v.x * v.x * 2; }
    }
    if (heads.length === 2) { const [a, b] = heads, ox = a.rx + b.rx - Math.abs(a.v.x - b.v.x), oy = a.ry + b.ry - Math.abs(a.v.y - b.v.y); if (ox > 0 && oy > 0) c += (ox / Math.min(a.rx, b.rx)) * 90; }
  }
  return c;
}
function frames() {
  let prev = null;
  // landings every 0.7 s between the authored ones, so a walker cannot leave the picture between two of them
  const fine = R0.flatMap((r, i) => { const n = R0[i + 1]; if (!n || r[0] < 4.4 || r[0] >= 50.9) return [r]; const k = Math.max(1, Math.round((n[0] - r[0]) / 0.7)); return Array.from({ length: k }, (_, j) => { const u = j / k; return [r[0] + (n[0] - r[0]) * u, r[1].map((v, a) => lerp(v, n[1][a], u)), u < 0.5 ? r[2] : n[2]]; }); });
  return fine.map(([t, pos, look]) => {
    if (t < 4.5 || (t > 31.9 && t < 34.6) || t > 48.4) { prev = V(...pos); const q = typeof look === 'string' ? walker(look === 'him' ? 'him' : 'you', t) : null; return [t, pos, q ? [q.x, HEADY, q.z] : look]; }
    const at = (T) => { if (typeof look !== 'string') return V(...look); const a = walker('you', T), b = walker('him', T), q = look === 'you' ? a : look === 'him' ? b : { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; return V(q.x, HEADY, q.z); };
    const aim0 = at(t), home = V(...pos), inside = pos[2] < 0, kitchen = t > 34 && t < 48; let best = home, bestAim = aim0, low = 1e9, aim = aim0;
    const tryAt = (p, extra) => {
      if (inside && (Math.abs(p.x) > 1.92 || p.z > -0.35 || p.z < -5.65 || Math.abs(p.z + 3.6) < 0.4 || (kitchen && p.z > -4.0))) return;
      if (!inside && p.z < 0.9) return;
      if (p.y > 1.8) return;
      if (t > 11.7 && t < 12.8 && p.x > 0.32) return;      // keep off the open door leaf on the way in
      if (Math.hypot(p.x + 1.5, p.z + 3.0) < 0.75 || Math.hypot(p.x + 1.86, p.z + 1.72) < 0.6 || (p.x > 1.35 && p.z > -1.85 && p.z < -0.3) || (!inside && Math.hypot(p.x - 2.1, p.z - 1.25) < 0.8)) return;
      let c = extra + p.distanceTo(home) * (typeof look === 'string' ? 2 : 8);
      if (prev) { const m = p.distanceTo(prev); if (m < 0.4) c += (0.4 - m) * 150; else c += m * 2; if (walled(prev, p)) c += 80; }
      if (c >= low) return;
      c += cost(p, aim, t);
      if (c < low) { low = c; best = p; bestAim = aim; }
    };
    for (const off of [0, -0.3, 0.3, -0.6, 0.6]) {
      const side = V(aim0.z - home.z, 0, home.x - aim0.x).normalize(); aim = aim0.clone().addScaledVector(side, off);
      const extra = Math.abs(off) * 6;
      tryAt(home, extra);
      for (let a = 0; a < 48; a++) for (const d of [2.2, 2.5, 2.9, 3.3, 3.8, 4.3, 4.9]) for (const dy of [0, 0.22, 0.45]) tryAt(V(aim0.x + Math.sin((a / 48) * Math.PI * 2) * d, pos[1] + dy, aim0.z + Math.cos((a / 48) * Math.PI * 2) * d), extra);
    }
    prev = best; return [t, [best.x, best.y, best.z], [bestAim.x, bestAim.y, bestAim.z]];
  });
}

/** Monotone cubic through the landings: it never stops between them and never overshoots. */
function curve(times, vals) {
  const n = times.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((vals[i + 1] - vals[i]) / (times[i + 1] - times[i]));
  m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])); m.push(d[n - 2]);
  return (t) => { let i = 0; while (i < n - 2 && times[i + 1] <= t) i++; const h = times[i + 1] - times[i], u = clamp((t - times[i]) / h), u2 = u * u, u3 = u2 * u; return vals[i] * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + vals[i + 1] * (-2 * u3 + 3 * u2) + m[i + 1] * h * (u3 - u2); };
}
let CAMS;
const lensAt = () => (CAMS ||= (() => { const R = frames(), TT = R.map((r) => r[0]), P = [0, 1, 2].map((k) => curve(TT, R.map((r) => r[1][k]))), L = [0, 1, 2].map((k) => curve(TT, R.map((r) => r[2][k]))); return { P, L }; })());

// ================================================================ walking: [t0, t1, from, to]; planted feet never move
const SITF = [Math.sin(CHAIR.yaw), Math.cos(CHAIR.yaw)], STAND = [CHAIR.x + SITF[0] * 0.42, CHAIR.z + SITF[1] * 0.42], SEATED = [CHAIR.x + SITF[0] * 0.06, CHAIR.z + SITF[1] * 0.06];
const MOVES = {
  you: [[11.6, 13.0, [-0.45, 0.45], [-0.5, -0.95]], [20.6, 21.5, [-0.5, -0.95], [-1.0, -1.15]], [25.3, 26.7, [-1.0, -1.15], [-0.55, -2.65]], [31.6, 32.9, [-0.55, -2.65], [1.0, -3.35]], [32.9, 33.9, [1.0, -3.35], [0.95, -4.8]], [40.9, 41.9, [0.95, -4.8], [0.55, -4.4]], [48.9, 49.3, [0.55, -4.4], [1.0, -3.7]], [49.3, 50.0, [1.0, -3.7], [0.75, -2.15]]],
  him: [[20.8, 23.4, [0.0, 0.4], [-0.05, -1.55]], [23.6, 26.0, [-0.05, -1.55], STAND], [48.35, 49.95, [1.02, -3.7], [0.05, -0.55]]],
};
/** 0 standing … 1 on the seat */
const seatK = (T) => sm(26.0, 26.7, T) * (T < 41 ? 1 : 0);
const START = { you: [-0.45, 0.45], him: [0, 0.4] };
function walker(who, T) {
  let at = START[who], g = null;
  if (who === 'him' && T >= 42.6) at = [1.02, -3.7]; else if (who === 'him' && T >= 26.0) { const k = seatK(T); at = [lerp(STAND[0], SEATED[0], k), lerp(STAND[1], SEATED[1], k)]; }
  for (const [t0, t1, a, b] of MOVES[who]) {
    if (T < t0 || (who === 'him' && ((T >= 42.6 && t0 < 42) || (T >= 26.0 && t0 < 26)))) continue;
    if (T >= t1) { at = b; continue; }
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(d / 0.38)), tau = (t1 - t0) / (n + 1), k = Math.min(n, Math.floor((T - t0) / tau)), s = clamp((T - t0 - k * tau) / tau), len = d / n;
    const after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < n) u[i % 2] = len * (i + 1); else u[n % 2] = d; } return u; }, A = after(k), B = after(k + 1), dir = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    const feet = [0, 1].map((f) => { const u = A[f] === B[f] ? A[f] : lerp(A[f], B[f], sm(0.04, 0.96, s)), o = (f ? 1 : -1) * 0.07; return [a[0] + dir[0] * u - dir[1] * o, A[f] === B[f] ? 0 : 0.085 * Math.sin(Math.PI * s), a[1] + dir[1] * u + dir[0] * o]; });
    const mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s); at = [a[0] + dir[0] * mid, a[1] + dir[1] * mid]; g = { feet, dir, bob: 0.025 * (Math.sin(Math.PI * s) - 0.55) };
  }
  return { x: at[0], z: at[1], g };
}
/** Jointed legs standing in the world, each with its footwear. */
function legs(s, kind) {
  const ink = std('#14100f'), seg = new THREE.CylinderGeometry(0.0068, 0.0068, 1, 8), UP = V(0, 1, 0);
  const shoe = () => { const g = new THREE.Group(); if (kind === 'chappal') { g.add(mesh(new THREE.CapsuleGeometry(0.032, 0.085, 4, 12).rotateX(Math.PI / 2).scale(1.25, 0.35, 1), std('#1f9a8a'), 0, 0.014, 0.035)); for (const k of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 8).rotateZ(k * 0.9).rotateX(-0.5), std('#e0b030'), k * 0.022, 0.042, 0.05)); g.add(mesh(new THREE.SphereGeometry(0.026, 12, 8).scale(1, 0.75, 1.5), ink, 0, 0.034, 0.02)); } else { g.add(mesh(new THREE.CapsuleGeometry(0.036, 0.075, 6, 14).rotateX(Math.PI / 2).scale(1.1, 0.85, 1), std('#a4632a', { roughness: 0.55 }), 0, 0.032, 0.035)); g.add(mesh(new THREE.TorusGeometry(0.024, 0.008, 8, 12, Math.PI * 1.1).rotateY(Math.PI / 2), std('#a4632a'), 0, 0.055, 0.12)); } return g; };
  const L2 = [0, 1].map(() => { const o = { a: mesh(seg, ink), b: mesh(seg, ink), f: shoe() }; for (const m of Object.values(o)) s.add(m); return o; });
  const span = (m, p, q) => { const d = q.clone().sub(p), l = Math.max(1e-4, d.length()); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); m.scale.set(1, l, 1); };
  return (vis, hips, feet, fwd, len) => L2.forEach((o, i) => { for (const m of Object.values(o)) m.visible = vis; if (!vis) return; const h = hips[i], ankle = feet[i].clone().add(V(0, 0.026, 0)), d = ankle.clone().sub(h), dist = Math.min(d.length(), len * 0.999), u = d.normalize(), out = Math.sqrt(Math.max(0, (len / 2) ** 2 - (dist / 2) ** 2)), bend = fwd.clone().addScaledVector(u, -fwd.dot(u)).normalize(), knee = h.clone().addScaledVector(u, dist / 2).addScaledVector(bend, out); span(o.a, h, knee); span(o.b, knee, ankle); o.f.position.copy(feet[i]); o.f.rotation.y = Math.atan2(fwd.x, fwd.z); });
}

// ================================================================ you, solid: for the faint the flat card must not show (Standing Order 20)
function solid(s) {
  EXPRESSIONS.slFaint = { eyes: 'arc', brow: [-0.6, 14], mouth: 'o' };
  const g = new THREE.Group(); g.scale.setScalar(SY); const HR = 0.33, tex = cardTextures(BOY, 'stunned', 'slFaint', { noLegs: true }).map, cw = CARD_W, ch = CARD_H;
  const headG = new THREE.SphereGeometry(HR, 48, 36), p = headG.attributes.position, uv = headG.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / HR, y = p.getY(i) / HR, z = p.getZ(i) / HR, back = z < 0.02 && y > -0.25, k = z > 0 ? 0.93 : 0.2; uv.setXY(i, (GEO.CX + x * GEO.R * (back ? 0.3 : k)) / cw, 1 - (GEO.CY - (back ? 0.88 : y * k) * GEO.R) / ch); }
  const head = mesh(headG, std('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.32 }), 0, 1.36, 0);
  const hair = mesh(new THREE.SphereGeometry(HR * 1.02, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), std('#16100e'), 0, 1.36, 0); hair.rotation.x = -1.18;
  const body = mesh(new THREE.LatheGeometry([[0.0, 0.56], [0.2, 0.58], [0.19, 0.72], [0.13, 0.98], [0.06, 1.05], [0, 1.06]].map(([x, y]) => new THREE.Vector2(x, y)), 30), std('#b83a34', { emissive: '#a8342f', emissiveIntensity: 0.4 }));
  g.add(head, hair, body); g.add(mesh(new THREE.BoxGeometry(0.035, 0.17, 0.012), std('#e3a92c'), 0, 0.94, 0.128, false)); for (const y of [0.89, 0.94, 0.99]) g.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), std('#fff6e0'), 0, y, 0.136, false));
  const limb = (a, b) => { const d = b.clone().sub(a), m = mesh(new THREE.CapsuleGeometry(0.009, d.length(), 4, 8), std('#14100f'), 0, 0, 0); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
  for (const k of [-1, 1]) { limb(V(k * 0.13, 0.95, 0), V(k * 0.33, 0.68, 0.06)); g.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), std('#14100f'), k * 0.33, 0.68, 0.06)); limb(V(k * 0.08, 0.58, 0), V(k * 0.1, 0.04, 0)); g.add(mesh(new THREE.SphereGeometry(0.04, 12, 10).scale(1.1, 0.5, 1.7), std('#1f9a8a'), k * 0.1, 0.025, 0.03)); }
  s.add(g); return g;
}

// ================================================================ who does what
const SY = 0.72, SH = 0.82;
const F = { fear: 1 }, FF = { fear: 2 };
const YOU = [[0, 'pointer', 'worried'], [3.0, 'stand', 'worried'], [4.2, 'hold', 'puzzled'], [W(28), 'hold', 'worried'], [W(39), 'pointer', 'brave'], [11.2, 'stand', 'happy'], [W(45), 'stunned', 'surprised'], [W(48), 'stand', 'happy'], [W(57), 'peek', 'puzzled'], [W(65), 'shrug', 'happy'], [21.0, 'stand', 'happy'], [W(80) + 1.0, 'point', 'puzzled'], [W(87), 'stand', 'worried'],
  [W(94), 'tray', 'happy'], [W(100), 'mouthed', 'dread', F], [W(104), 'stand', 'worried', F], [W(109), 'hips', 'happy'], [W(114), 'stunned', 'surprised'], [W(120), 'pointer', 'dread', F], [W(124), 'hold', 'breathless', F], [W(134), 'hold', 'dread', F], [W(142), 'stand', 'glance', F], [W(148), 'stunned', 'horror', FF], [W(155), 'shield', 'horror', FF], [W(164), 'clutch', 'breathless', FF]];
const HIM = [[0, 'stand', 'happy'], [W(77), 'stand', 'slOpen'], [W(80), 'stand', 'happy'], [25.8, 'hips', 'happy'], [W(100), 'pointer', 'happy'], [31.6, 'hips', 'happy'], [42.6, 'stand', 'happy'], [W(157), 'stand', 'slOpen'], [W(163) + 0.3, 'stand', 'happy'], [W(167), 'point', 'happy']];
const pick = (list, T) => list.reduce((a, b) => (b[0] <= T ? b : a), list[0]);
const talking = (T) => [[77, 79], [157, 163]].some(([a, b]) => { for (let i = a; i <= b; i++) { const w = WORDS[i]; if (T >= w.start && T < w.end - 0.04) return Math.floor((T - w.start) / 0.11) % 2 === 0; } return false; });
const FALL0 = W(164) + 0.15, FALL1 = END - 0.75;

function build(shot) {
  const { P, L } = lensAt(), from = shot.from, w = new World({ grade: 'night' }), s = w.scene;
  night(w); ground(s); house(s); peepal(s, [-2.95, 0, 0.35]); const room = rooms(w), home = furnish(w); chair(s); yard(s); home.tv.on = (t) => { const T = from + t; return T < W(167) + 0.25 || T > END - 0.25; };
  // the lamp: it dies on "बुझ", you light it on "जला", it dies again as the bolt shuts
  const lit = (T) => T < W(4) || (T >= W(40) && T < W(167) + 0.25) || T > END - 0.25;
  diya(w, [-0.78, 1.12, 0.07], { lit: (t) => lit(from + t), bend: (t) => (from + t < W(4) ? 0.9 : 0) });
  const laneLight = new THREE.PointLight('#9fb8ff', 5, 5, 1.6); laneLight.position.set(2.1, 1.8, 2.1); s.add(laneLight);
  // the front door
  const door = new THREE.Group(); door.position.set(0.55, 0, -0.06); const leaf = mesh(new THREE.BoxGeometry(1.08, 2.08, 0.055), std('#5a3720'), -0.55, 1.04, 0); door.add(leaf); for (const y of [0.3, 1.05, 1.8]) door.add(mesh(new THREE.BoxGeometry(1.0, 0.07, 0.085), std('#2c1a0e'), -0.55, y, 0)); s.add(door);
  const bolt = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10).rotateZ(Math.PI / 2), std('#c8b890', { metalness: 0.7, roughness: 0.3 }), -0.8, 1.2, -0.05); door.add(bolt);
  const openAt = (T) => (T < 11.9 ? 1 : T < W(45) + 0.9 ? 1 - sm(12.5, 13.15, T) : T < 48 ? sm(W(48), W(48) + 0.5, T) * (1 - sm(22.6, 23.4, T)) : 0);
  // people
  const card = (look, pose, expr, light) => { const c = w.addCard(new Card(look, { pose, expr, marks: { noLegs: true }, name: look.id, contact: false })); c.motion.rock = c.motion.bob = 0; horrorLight(c, light); return c; };
  const you = card(BOY, 'stand', 'worried', { level: 1.22, tint: '#f6ece4', side: -0.35 }), him = card(PAPA, 'stand', 'happy', { level: 1.25, tint: '#f4e8de', side: 0.35 });
  you.group.scale.setScalar(SY); him.group.scale.setScalar(SH);
  // the kit measures heads at full size; these people are drawn smaller
  for (const c of [you, him]) { c.headCenter = (v = new THREE.Vector3()) => v.copy(c.group.position).add(V(0, ((CARD_H - GEO.CY) * PX_M + c.pivot.position.y) * c.group.scale.y, 0)); c.headRadius = () => GEO.R * PX_M * c.group.scale.y; }
  // over his knees the dhoti is real cloth, so he sits on the chair instead of standing through it
  const cloth = std('#d9cfb8', { side: THREE.DoubleSide }), inkM = new THREE.MeshBasicMaterial({ color: '#14100f', side: THREE.BackSide }), lined = (g, r) => { const o = new THREE.Group(), a = mesh(g, cloth), b = mesh(g, inkM, 0, 0, 0, false); g.computeBoundingBox(); const z = g.boundingBox.getSize(V(0, 0, 0)); b.scale.set(1 + 2 * r / z.x, 1 + 2 * r / z.y, 1 + 2 * r / z.z); o.add(a, b); o.visible = false; s.add(o); return o; };
  const thighs = [0, 1].map(() => lined(new THREE.CapsuleGeometry(0.058, 0.25, 8, 18), 0.009)), shins = [0, 1].map(() => lined(new THREE.LatheGeometry([[0, -0.21], [0.07, -0.21], [0.075, -0.2], [0.062, -0.04], [0.05, 0], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 18), 0.009)), SITY = CHAIR.seat - (CARD_H - GEO.BODY_BOT) * PX_M * SH + 0.02;
  const legYou = legs(s, 'chappal'), legHim = legs(s, 'jutti'), body = solid(s), hip = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M, LEN = hip * 1.04;
  // what you and he hold: the thing, with the black hand in front of it
  const held = (c, make) => { const g = new THREE.Group(); g.add(make); const fist = mesh(new THREE.SphereGeometry(0.036, 16, 12), std('#14100f'), 0, -0.035, 0.05, false); g.add(fist); c.pivot.add(g); return g; };
  const matches = held(you, mesh(new THREE.BoxGeometry(0.1, 0.065, 0.035), std('#e8b62c')));
  const scr = colorTex('sl-phone', 4, 4, () => [20, 30, 60]); void scr;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const x = cv.getContext('2d'); x.fillStyle = '#16244a'; x.fillRect(0, 0, 256, 512); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '800 92px Montserrat'; x.fillText('पापा', 128, 180); x.fillStyle = '#35c46a'; x.beginPath(); x.arc(70, 420, 42, 0, 7); x.fill(); x.fillStyle = '#e0463c'; x.beginPath(); x.arc(186, 420, 42, 0, 7); x.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const phoneMesh = new THREE.Group(); phoneMesh.add(mesh(new THREE.BoxGeometry(0.11, 0.21, 0.016), std('#0c0c10'))); phoneMesh.add(mesh(new THREE.PlaneGeometry(0.1, 0.196), glow(new THREE.MeshBasicMaterial({ map: tx }), 0.25), 0, 0, 0.0095, false));
  const phone = held(you, phoneMesh);
  const glassM = std('#c9d4dc', { metalness: 0.75, roughness: 0.25 }), glass = held(you, mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.13, 20), glassM));
  const frost = mesh(new THREE.CylinderGeometry(0.047, 0.038, 0.13, 20, 1, true), std('#eef8ff', { transparent: true, opacity: 0, emissive: '#9fc4e8', emissiveIntensity: 0.5 }), 0, 0, 0, false); glass.add(frost);
  // his wet footprints, toes pointing back to the door
  const wet = new THREE.MeshStandardMaterial({ color: '#101a2c', roughness: 0.3, metalness: 0.7, emissive: '#0a1226', transparent: true, opacity: 0.85, depthWrite: false }), prints = [];
  for (let i = 0; i < 11; i++) { const k = i / 10, a = k < 0.5 ? [lerp(0, -0.05, k * 2), lerp(0.1, -1.55, k * 2)] : [lerp(-0.05, -1.2, k * 2 - 1), lerp(-1.55, -2.7, k * 2 - 1)], side = i % 2 ? 0.08 : -0.08, yaw = k < 0.5 ? 0 : 0.75; const g = new THREE.Group(); g.add(mesh(new THREE.CircleGeometry(0.055, 20).rotateX(-Math.PI / 2).scale(0.75, 1, 1.5), wet, 0, 0, 0, false)); for (let j = -2; j <= 2; j++) g.add(mesh(new THREE.CircleGeometry(0.012, 10).rotateX(-Math.PI / 2), wet, j * 0.019, 0, 0.1 - Math.abs(j) * 0.008, false)); g.position.set(a[0] + side, 0.028, a[1]); g.rotation.y = yaw; s.add(g); prints.push({ g, t: 21.0 + k * 4.8 }); }
  // his shadow: on the wall before he knocks, and later leaning towards the light
  const shM = new THREE.MeshBasicMaterial({ color: '#000000', map: cardTextures(PAPA, 'stand', 'happy', {}).map, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), shadow = (px, py, pz, ry) => { const g = new THREE.Group(), m = mesh(new THREE.PlaneGeometry(CARD_W * PX_M, CARD_H * PX_M), shM, 0, CARD_H * PX_M / 2, 0, false); m.receiveShadow = false; g.add(m); g.position.set(px, py, pz); g.rotation.y = ry; g.scale.setScalar(0.95); s.add(g); return g; };
  const sh1 = shadow(1.25, -0.3, 0.075, 0), sh2 = shadow(-2.16, 0, -2.7, Math.PI / 2);
  // feet in the lane, and the real father's headlamp far away
  const far = legs(s, 'jutti');
  const lampM = glow(new THREE.MeshBasicMaterial({ color: '#fff2c8', fog: false }), 1), head = mesh(new THREE.SphereGeometry(0.09, 16, 12), lampM, 7.5, 0.95, -4.75, false), beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(), color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); beam.scale.setScalar(1.1); beam.position.copy(head.position); s.add(head, beam);
  // breath, frost mist and pot clatter are all functions of film time
  particles(w, 14, '#8ea2c4', 0.005, (i, t) => { const T = from + t, u = (T * 0.55 + i / 14) % 1, q = walker('you', T), on = T > 27.6 && T < 31.6 ? 1 : 0; return [q.x + 0.05 * Math.sin(i * 3) * u, 0.86 - 0.05 * u, q.z + 0.08 + 0.2 * u, on * u * (1 - u) * 1.2]; });

  w.cameraFn = (t, c) => { const T = from + t, hit = [W(45), W(148), W(153), FALL1].reduce((a, t0) => a + (T > t0 ? Math.exp(-(T - t0) * 7) : 0), 0); c.position.set(P[0](T) + 0.012 * hit * Math.sin(T * 60) + 0.004 * Math.sin(T * 1.7), P[1](T) + 0.012 * hit * Math.sin(T * 73) + 0.003 * Math.sin(T * 2.3), P[2](T)); c.lookAt(L[0](T), L[1](T), L[2](T)); c.fov = 56; c.near = 0.05; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  w.dof = { focus: 2, amount: 0.35 }; vignette(w, 0.4);

  w.onUpdate((t) => {
    const T = from + t; w.dof.focus = Math.hypot(P[0](T) - L[0](T), P[1](T) - L[1](T), P[2](T) - L[2](T));
    door.rotation.y = -1.75 * Math.max(openAt(T), sm(END - 0.6, END - 0.05, T)); bolt.position.x = lerp(-0.8, -1.02, sm(W(166), W(167), T));
    // you
    const y = pick(YOU, T), q = walker('you', T), falling = T >= FALL0, buckle = sm(FALL0, FALL0 + 0.3, T);
    you.set(y[1], y[2], { noLegs: true, ...(y[3] || {}) }); you.group.position.set(q.x, q.g ? q.g.bob : 0, q.z); you.group.visible = !falling;
    body.visible = falling && !you.group.visible;
    if (T > END - 0.6) { const k = sm(END - 0.6, END, T); you.group.visible = true; body.visible = false; you.set('pointer', 'worried', { noLegs: true }); q.x = lerp(0.55, -0.45, k); q.z = 0.45; q.g = null; you.group.position.set(q.x, 0, q.z); }
    if (!body.visible) body.position.set(0, -50, 0);      // unused: parked out of the lens's way
    if (body.visible) { const k = clamp((T - FALL0 - 0.2) / (FALL1 - FALL0 - 0.2)); body.position.set(q.x, -0.22 * buckle * (1 - k) + 0.1 * k * k, q.z); body.rotation.set(0, Math.atan2(P[0](T) - q.x, P[2](T) - q.z), 0); body.rotateZ(-1.45 * k * k); body.rotateX(0.12 * buckle); }
    // him: not there before the knock, gone from the chair, then in the doorway
    const h = pick(HIM, T), r = walker('him', T), sitK = seatK(T), sit = sitK > 0.02, seen = T >= W(48) && !(T >= 41.0 && T < 42.6);
    let expr = h[2]; if (expr === 'slOpen' && !talking(T)) expr = 'slShut';
    him.set(h[1], expr, { noLegs: true }); him.group.visible = seen && T < END - 0.6; him.group.position.set(r.x, sit ? SITY * sitK : r.g ? r.g.bob : 0, r.z); him.group.scale.setScalar(SH * (T > 42.6 ? 1.02 : 1));
    // legs under each card
    for (const [c, q2, draw, seated, fallen] of [[you, q, legYou, false, falling], [him, r, legHim, sit, false]]) {
      const on = c.group.visible && (!fallen || T > END - 0.6); c.group.updateMatrixWorld(true);
      const toCam = V(P[0](T) - q2.x, 0, P[2](T) - q2.z).normalize(), hips = [-1, 1].map((k) => c.pivot.localToWorld(V(k * 0.075, hip, -0.012)));
      let feet = [-1, 1].map((k) => V(q2.x + k * 0.085, 0.012, q2.z + 0.01)), fwd = toCam;
      if (q2.g) { fwd = V(q2.g.dir[0], 0, q2.g.dir[1]); if (c === him && T > 47) fwd.negate(); feet = q2.g.feet.map((f) => V(f[0], 0.012 + f[1], f[2])); if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0])) feet.reverse(); }
      let len = LEN * (c === you ? SY : SH);
      if (seated) { // hips on the seat, thighs out over its front edge, shins down, both feet planted where he stood
        fwd = V(SITF[0], 0, SITF[1]); const sideV = V(SITF[1], 0, -SITF[0]);
        for (let i = 0; i < 2; i++) { const k = i ? 1 : -1; hips[i] = V(SEATED[0], CHAIR.seat + 0.05, SEATED[1]).addScaledVector(sideV, k * 0.085).addScaledVector(fwd, 0.06); feet[i] = V(STAND[0], 0.012, STAND[1]).addScaledVector(sideV, k * 0.1); }
        len = 0.74;
        for (let i = 0; i < 2; i++) { const k = V(0, 0, 0).copy(hips[i]).addScaledVector(fwd, 0.3); k.y = CHAIR.seat + 0.03; const d = k.clone().sub(hips[i]), l = d.length(); thighs[i].position.copy(hips[i]).addScaledVector(d, 0.5); thighs[i].quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); shins[i].position.copy(k).y += 0.03; }
      }
      if (c === him) for (const m of [...thighs, ...shins]) m.visible = on && seated;
      draw(on, hips, feet, fwd, len);
    }
    far(T > 3.1 && T < 4.7, [V(2.0, 0.5, 2.0), V(2.18, 0.5, 2.0)], [V(1.98, 0.012, 2.0), V(2.2, 0.012, 2.0)], V(-1, 0, 0), LEN);
    // things in hands
    const inHand = (g, c, pose, show) => { g.visible = show && c.group.visible; const gp = (GRIPS[pose] || GRIPS.stand).R; g.position.set(gp[0], gp[1] + 0.045, 0.06); };
    inHand(matches, you, y[1], (T > 4.2 && T < 11.2) || (T > W(134) && T < W(142)));
    inHand(phone, you, y[1], T > W(114) && T < W(142)); phone.scale.setScalar(T < W(124) ? 1.35 : 1);
    inHand(glass, you, y[1], T > W(94) && T < W(108)); frost.material.opacity = 0.9 * sm(W(100), W(105), T);
    // footprints, shadows, headlamp, pots, roti
    for (const p2 of prints) p2.g.visible = T > p2.t && T < 52;
    const a1 = sm(W(40), W(44), T) * (1 - sm(W(48) - 0.2, W(48), T)); shM.opacity = T < 20 ? 0.62 * a1 : 0.55 * sm(26.2, 26.8, T) * (1 - sm(40.9, 41.0, T)); sh1.visible = T < 20; sh1.position.y = lerp(-0.9, 0, sm(W(40), W(45), T)); sh2.visible = T > 20; sh2.rotation.x = 0.22;
    head.visible = beam.visible = T > 33 && T < 47; lampM.color.setScalar(0.85 + 0.15 * Math.sin(T * 9)); lampM.color.multiply(new THREE.Color('#fff2c8'));
    room.pots.forEach((o, i) => { const bx = -0.8 + (i % 4) * 0.33, by = i < 4 ? 1.265 : 1.635, t0 = W(157) - 0.2 + i * 0.07, u = Math.max(0, T - t0), yy = by - 4.9 * u * u; if (i % 2 === 0 || T < t0) { o.position.set(bx, by, -5.82); o.rotation.set(0, 0, 0); return; } o.position.set(bx + 0.25 * u, Math.max(0.09, yy), -5.82 + Math.min(0.5, u * 0.9)); o.rotation.set(Math.min(1.57, u * 6), 0, u < 0.8 ? u * 5 : 4); });
    room.roti.material.color.set('#d9a860').lerp(new THREE.Color('#3a2414'), sm(W(116), W(140), T));
  });
  w.scene.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; });
  return w;
}
function b1(s) {
  return build(s);
}
function b2(s) {
  return build(s);
}
function b3(s) {
  return build(s);
}
function b4(s) {
  return build(s);
}
function b5(s) {
  return build(s);
}
function b6(s) {
  return build(s);
}
function b7(s) {
  return build(s);
}
function b8(s) {
  return build(s);
}
function b9(s) {
  return build(s);
}
function b10(s) {
  return build(s);
}
function b11(s) {
  return build(s);
}
function b12(s) {
  return build(s);
}
function b13(s) {
  return build(s);
}
function b14(s) {
  return build(s);
}
const SHOTS = onWords(WORDS, [{ word: 0, size: 'wide', build: b1 }, { word: 14, size: 'wide', build: b2 }, { word: 28, size: 'wide', build: b3 }, { word: 48, size: 'wide', build: b4 }, { word: 57, size: 'wide', build: b5 }, { word: 69, size: 'wide', build: b6 }, { word: 80, size: 'wide', build: b7 }, { word: 94, size: 'wide', build: b8 }, { word: 109, size: 'wide', build: b9 }, { word: 124, size: 'wide', build: b10 }, { word: 134, size: 'wide', build: b11 }, { word: 142, size: 'wide', build: b12 }, { word: 155, size: 'wide', build: b13 }, { word: 164, size: 'wide', build: b14 }], { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
