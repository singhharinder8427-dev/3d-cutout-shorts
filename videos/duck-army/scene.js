// "Why This Vineyard Hires 1,000 Ducks": 18 beats on the voice's words (storyboard.md v2). ONE farm is built once and every beat is a window on it in film time
// (one camera curve, one path and two planted feet per duck, one timeline per person), so nothing can pop at a join.
import { Card, CARD_H, film, GEO, onWords, PX_M, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { clamp01, E, END, hash, LEN, lerp, noRay, rod, SD, M, sm, TAU, track, V, W, WORDS } from './base.js';
import { ACT, CAST, SIZE } from './cast.js';
import { fx } from './fx.js';
import { gait, legs } from './legs.js';
import { BANK, BOARD, BOWL, BUCKET, camAt, DAM, EV, GATE, GBOARD, HER_BET, HER_H, HIM_BET, HIM_H, NEWS, rivAt, vineZ, VRIV } from './map.js';
import { oneSnail, snails } from './snails.js';
import * as TH from './things.js';
import { PECK, troupe } from './troupe.js';
import { backHair, billCap, rainHat, sleepMask, strawHat } from './wear.js';
import { land, WX } from './world.js';

const HIPY = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, within = (T, [a, b]) => T >= a && T < b, mxA = new THREE.Matrix4(), qA = new THREE.Quaternion(), cry2 = (T, e) => (e === 'cry' && Math.floor(T * 4) % 2 ? 'cry2' : e);
/** Lip sync: open on each syllable, closed between them; null when she is not speaking. */
function mouthAt(T, i0, i1, open, closed) { for (let i = i0; i <= i1; i++) { const w = WORDS[i], end = Math.min(w.end, WORDS[i + 1].start); if (T < w.start || T >= end) continue; const syl = Math.max(1, (w.w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length), u = (T - w.start) / Math.max(0.05, end - w.start); return (u * syl) % 1 < 0.62 ? open : closed; } return T >= WORDS[i0].start && T <= WORDS[i1].end ? closed : null; }

// ================================================================ people
function folk(w) {
  const C = {}, s = w.scene;
  for (const name of Object.keys(ACT)) {
    const a = ACT[name], k0 = SIZE[name] || 1, c = new Card(CAST[name], { pose: a.keys[0][1], expr: a.keys[0][2], marks: a.keys[0][3], name }); w.cards.push(c); s.add(c.group); C[name] = c; c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(k0);
    if (k0 !== 1) { c.headCenter = (v = new THREE.Vector3()) => v.copy(c.group.position).add(V(0, (HEADY + c.pivot.position.y) * k0, 0)); c.headRadius = () => GEO.R * PX_M * k0; }
    const lg = legs(); s.add(lg); for (const q of c.group.children) q.frustumCulled = false;
    w.early.push((T) => {
      let k = a.keys[0]; for (const q of a.keys) if (q[0] <= T) k = q; let [, pose, expr, marks] = k, i = 0, g = null, lean = 0, y = 0; const vis = !(a.hide || []).some((h) => within(T, h)); while (i + 1 < a.at.length && a.at[i + 1][0] <= T) i++;
      const p = a.at[i], n = a.at[i + 1]; let x = p[1], z = p[2]; if (n && n[3]) { g = gait(T, p[0], n[0], [p[1], p[2]], [n[1], n[2]]); if (g) { x = g.x; z = g.z; y = g.bob; } }
      if (name === 'rivA') { const m = mouthAt(T, 35, 40, 'laugh', 'smug'); if (m) expr = m; } if (name === 'rivB') { const m = mouthAt(T, 92, 95, 'laugh', 'smug'); if (m) expr = m; }
      if (g) { marks = { ...marks, noLegs: true }; lean += (g.run ? -0.12 : -0.03) * Math.sign(g.dir[0] || 1); if (name === 'him' && T < W(9)) { y += 0.012; } }
      c.crying = expr === 'cry'; lean += expr === 'cry' ? 0.02 * Math.sin(T * 8) : expr === 'scream' ? 0.012 * Math.sin(T * 10) : expr === 'laugh' ? 0.022 * Math.sin(T * 9) : 0;
      if (name === 'him') { const wv = sm(EV.jump, EV.jump + 0.3, T) * (1 - sm(EV.pop, EV.pop + 0.3, T)); lean += 0.13 * wv * Math.sin(T * 10); if (T > W(132) && T < EV.pop) y += 0.065 * Math.abs(Math.sin(T * 7.5)); if (T > EV.charge && T < E(147) + 1) y += 0.065 * Math.abs(Math.sin(T * 7)); if (T > EV.grow0 && T < W(180)) lean += 0.03 * Math.sin(T * 3); if (T > W(34) && T < W(47)) lean += 0.05 * Math.max(0, Math.sin((T - W(43)) * 11)) * -1; }
      if (name === 'rivA' && T > D1 - 0.4 && T < D1 + 0.12) lean += 0.24 * Math.sin(Math.PI * clamp01((T - D1 + 0.4) / 0.52)) * -1; if (name === 'rivA' && T > W(31) && T < W(33)) lean += 0.05 * Math.sin(T * 9); if (name === 'rivB' && T > W(65) && T < W(67) + 0.2) y += 0;
      c.set(pose, cry2(T, expr), c.crying ? { ...marks, tears: 1 + (Math.floor(T * 4) % 3) } : marks); c.motion.lean = lean; c.group.visible = vis; c.group.position.set(x, y, z); c.gait = vis ? g : null; c.behind = name !== 'him' && name !== 'rivD'; if (c.contact) c.contact.visible = vis; lg.visible = vis && !!g;
    });
    w.after.push((T) => { if (!lg.visible) return; void T; c.group.updateMatrixWorld(true); const hips = [-1, 1].map((sd) => c.pivot.localToWorld(V(sd * 0.07, HIPY, -0.012))), f = c.gait, ry = c.group.rotation.y, gf = f.feet.map((v) => v.clone().setY(0.012 + v.y)), st = [-1, 1].map((sd) => { const v = c.group.localToWorld(V(sd * 0.078, 0, 0)); v.y = 0.012; return v; }); if (-f.dir[1] * Math.cos(ry) - f.dir[0] * Math.sin(ry) < 0) gf.reverse(); lg.userData.update(hips, st.map((v, i) => v.lerp(gf[i], f.blend)), V(f.dir[0], 0, f.dir[1]), k0, 0.66); });
    { const n = 12, m = noRay(new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ color: '#a6e4ff', fog: false }), n)); m.frustumCulled = false; c.pivot.add(m); w.after.push((T) => { m.visible = !!c.crying && c.group.visible; if (!m.visible) return; for (let i = 0; i < n; i++) { const u = (T / 0.62 + i / n + 0.4 * hash(i, 3)) % 1, sd = i % 2 ? 1 : -1, q = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5) * (0.7 + 0.6 * hash(i, 5)); mxA.compose(V(sd * (0.15 + u * (0.28 + 0.3 * hash(i, 4))), 1.36 + 0.95 * u - 2.5 * u * u, 0.1 + 0.05 * hash(i, 6)), qA.identity(), V(q, q, q)); m.setMatrixAt(i, mxA); } m.instanceMatrix.needsUpdate = true; }); }
  }
  return C;
}
const D1 = W(28);
/** Put a prop in someone's hand while show(T); upd(T, prop) after it is placed. */
function give(w, c, obj, opt, show, upd) { c.hold(obj, opt); const f = c.fists || []; c.held = null; c.fists = []; const r0 = obj.rotation.z, p0 = obj.position.clone(); w.early.push((T) => { const v = !!show(T); obj.visible = v; for (const q of f) q.visible = v; if (v && upd) upd(T, obj, r0, p0, f); }); return obj; }

const SHADOW = track([[0, 5.5], [W(4), 6], [W(7), 13], [W(12), 12], [W(16), 6], [W(23), 6.5], [W(43), 6], [W(50), 3.2], [W(62), 5], [W(66), 5.5], [W(95), 5.5], [W(98), 13], [W(100), 12], [W(103), 5], [W(120), 5], [W(124), 9], [W(140), 10], [W(148), 6], [W(152), 4], [W(160), 4], [W(166), 8], [W(174), 7], [W(180), 19], [W(184), 16], [W(187), 6], [W(205), 5], [W(210), 5], [W(214), 9], [W(217), 7], [W(222), 7], [END, 5], [LEN, 5.5]]), AHEAD = track([[0, 3], [W(4), 4], [W(7), 9], [W(12), 8], [W(16), 4], [W(43), 3.6], [W(50), 1.4], [W(62), 3.4], [W(66), 3.4], [W(95), 3], [W(98), 9], [W(100), 8], [W(103), 3], [W(120), 2.6], [W(124), 6], [W(140), 7], [W(148), 3], [W(160), 2], [W(166), 4.5], [W(174), 4], [W(180), 14], [W(184), 12], [W(187), 3.6], [W(210), 2.6], [W(214), 6], [W(217), 4.5], [W(222), 4], [END, 2.8], [LEN, 3]]);
// ================================================================ the whole film's world, once
let SHARED = null;
function world() {
  if (SHARED) return SHARED; const w = new World(), s = w.scene; w.early = []; w.after = []; w.T = 0; const api = (w.api = land(w)), add = (o) => { s.add(o); return o; }, on = (f) => w.early.push(f), at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return add(o); };
  const tr = (w.tr = troupe(w)); api.troupe = tr;
  const C = (w.C = folk(w)), hat = strawHat(C.him), mask = sleepMask(C.rivA), rh = rainHat(C.rivC), capB = billCap(C.rivB), capD = billCap(C.rivD); void mask; void rh; void capD; const bh = backHair(C.rivC, '#8a3a1c'); on((T) => { for (const q of bh) q.visible = T >= W(111) + 0.02; hat.visible = !(T > EV.jump + 0.28 && T < EV.charge + 0.55); });
  // ---- the hat that rides off on the ducks and comes back
  { const geo = M(new THREE.LatheGeometry([[0, 0.17], [0.1, 0.165], [0.155, 0.12], [0.165, 0.03], [0.27, 0.01], [0.275, 0], [0.16, 0.012], [0.15, 0]].map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), 30), SD('#f2cd76', { roughness: 0.9, side: THREE.DoubleSide })), bd = M(new THREE.CylinderGeometry(0.1665, 0.169, 0.045, 30, 1, true).translate(0, 0.05, 0), SD('#3f8a4e', { side: THREE.DoubleSide })), g = add(new THREE.Group()); g.add(geo, bd); noRay(g); on((T) => { const t = T - EV.jump - 0.28; g.visible = t >= 0 && T < EV.charge + 0.55; const back = sm(EV.charge + 0.12, EV.charge + 0.55, T); if (!g.visible) return; const u = Math.min(1, t / 0.9), px = lerp(BANK[0], BANK[0] - 2.4, u), py = 1.62 + 1.1 * u - 2.75 * u * u, pz = lerp(BANK[1] + 0.03, BANK[1] - 0.9, u), bob = u >= 1 ? 0.02 * Math.sin(T * 3) : 0; g.position.set(lerp(px, BANK[0], back), lerp(Math.max(-0.10, py) + bob, 1.6, back) + 0.6 * Math.sin(Math.PI * back), lerp(pz, BANK[1] + 0.03, back)); g.rotation.set(0.5 * Math.sin(t * 7) * (1 - u), t * 5 * (1 - u) + 2, 0.4 * (1 - u)); }); }
  // ---- what people hold
  { const H = C.him, A = C.rivA, B = C.rivB, F1 = TH.flag(), F2 = TH.flag(), F3 = TH.flag();
    give(w, H, F1, { hand: 'raise', side: 'R', scale: 1 }, (T) => T < W(10) || (T > W(118) && T < W(150)), (T, o, r0) => { const wv = sm(EV.jump, EV.jump + 0.3, T) * (1 - sm(EV.pop - 0.1, EV.pop + 0.3, T)), ch = sm(EV.charge, EV.charge + 0.3, T); o.rotation.z = r0 - 0.12 - 0.62 * wv * Math.sin(T * 10) - 0.2 * ch * Math.sin(T * 7); o.userData.wave(T, 0.35 + 0.65 * Math.max(wv, ch), wv > 0.5 && Math.cos(T * 10) > 0 ? 1 : 1); });
    give(w, C.girl, F3, { hand: 'raise', side: 'R', scale: 0.85 }, (T) => T < W(13), (T, o, r0) => { o.rotation.z = r0 + 0.3 * Math.sin(T * 6); o.userData.wave(T, 0.6); }); void F2;
    const pencil = () => { const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6).translate(0, 0.13, 0), SD('#ffc928')), M(new THREE.ConeGeometry(0.012, 0.035, 6).translate(0, 0.297, 0), SD('#f4dcb4')), M(new THREE.CylinderGeometry(0.0125, 0.0125, 0.03, 8).translate(0, -0.03, 0), SD('#f07a8a'))); return noRay(g); };
    give(w, H, pencil(), { hand: 'pointer', side: 'L', scale: 1.1, rot: [0, 0, 1.0] }, () => false); give(w, H, pencil(), { hand: 'pointer', side: 'R', scale: 1.15, rot: [0, 0, -2.0] }, (T) => (T > W(33) && T < W(54)) || T > W(222), (T, o, r0) => { o.rotation.z = r0 - 0.35 * Math.max(0, Math.sin((T - W(43)) * 11)); });
    give(w, A, TH.paper(), { hand: 'hold', scale: 0.92 }, (T) => T > D1 + 0.12 && T < W(33), (T, o) => { const u = sm(D1 + 0.12, D1 + 0.36, T); o.scale.set(0.92 * lerp(0.74, 1, u), 0.92 * lerp(0.19, 1, u), 0.92); }); give(w, A, TH.paper(), { hand: 'raise', side: 'R', scale: 0.62 }, (T) => T >= W(33) && T < W(35) - 0.06, (T, o, r0) => { o.rotation.z = r0 + 0.18 * Math.sin(T * 9); }); give(w, A, TH.paperRoll(), { hand: 'point', side: 'R', scale: 1, rot: [0, 0, -1.2] }, (T) => T >= W(35) - 0.06 && T < W(38));
    give(w, B, TH.jar(), { hand: 'raise', side: 'L', scale: 1.45 }, (T) => T > W(85) - 0.02 && T < EV.rain0 + 1.5, (T, o, r0, p0, f0) => { const u = sm(W(86) - 0.02, W(87) + 0.12, T), k = lerp(0.8, 1.45, u); o.scale.setScalar(k); o.position.set(lerp(0, p0.x + 0.06, u), lerp(0.74, p0.y, u) + 0.02 * u * Math.sin(T * 8) * (T < W(91) ? 1 : 0.3), lerp(-0.12, 0.1, sm(0.35, 0.8, u))); o.rotation.y = -0.12; if (f0[0]) { f0[0].visible = u > 0.8; f0[0].position.set(o.position.x + 0.02, o.position.y - 0.10, 0.27); } });
    give(w, B, TH.basket({ r: 0.31, h: 0.34 }), { hand: 'hold', scale: 1 }, (T) => T > EV.grow0 - 0.2 && T < W(180), (T, o) => { o.position.y = 0.152; o.position.z = 0.1; }); give(w, B, TH.jar(), { hand: [0.2, 0.62], scale: 0.72, fists: false }, (T) => T > EV.grow0 - 0.2 && T < W(180), (T, o) => { o.position.set(0.24, 0.56, 0.05); o.visible = false; });
    give(w, H, TH.bigBunch(), { hand: 'hold', scale: 1.0 }, (T) => T > EV.grow0 - 0.2 && T < W(180), (T, o, r0, p0) => { const k = sm(W(163), W(166) + 0.2, T); o.scale.setScalar(0.35 + 0.65 * k); o.position.y = p0.y + 0.12 + 0.015 * Math.sin(T * 9); });
    { const HP = [[W(105) - 0.5, W(106) + 0.18, 'point'], [W(106) + 0.18, W(107) + 0.08, 'raise'], [W(108) + 0.2, W(109) + 0.22, 'point'], [W(109) + 0.22, W(110) + 0.14, 'raise'], [W(112), W(114) + 0.06, 'point'], [W(114) + 0.06, W(115) - 0.02, 'raise']]; for (const pose of ['point', 'raise']) give(w, C.rivC, oneSnail(), { hand: pose, side: 'R', scale: 0.15, rot: [0, 0, 0.5] }, (T) => HP.some(([a, b, p]) => p === pose && T >= a && T < b), (T, o, r0) => { o.position.z = 0.1; o.rotation.z = r0 + 0.25 * Math.sin(T * 14); }); }
    give(w, H, TH.stalk(), { hand: 'raise', side: 'R', scale: 1.3 }, (T) => T >= W(217) && T < W(222) + 0.38, (T, o, r0) => { o.rotation.z = r0 + 0.2 * Math.sin(T * 5); });
    // the cap: ONE drawing for its whole life; it comes out from behind him, flies onto her, flies back, and stays in his hands
    { s.add(capB); give(w, H, new THREE.Group(), { hand: 'hold' }, (T) => T > W(84) + 0.02 && T < W(103)); const b = W(82) + 0.12, K = [[EV.cap - 0.58, H, 0.06, -0.80, -0.05, 0.34], [EV.cap - 0.34, H, 0.42, -0.60, 0.06, 0.55], [EV.cap, B, 0, 0, 0, 1], [b, B, 0, 0, 0, 1], [b + 0.4, H, 0, -0.80, 0.1, 0.58], [W(103), H, 0, -0.80, 0.1, 0.58]], m = [0, 1].map(() => new THREE.Matrix4()), P = [V(0, 0, 0), V(0, 0, 0)], Q = [new THREE.Quaternion(), new THREE.Quaternion()], Z = [V(1, 1, 1), V(1, 1, 1)];
      w.after.push((T) => { capB.visible = T >= K[0][0] && T < W(103); if (!capB.visible) return; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= T) i++; const u = sm(K[i][0], K[i + 1][0], T); [K[i], K[i + 1]].forEach(([, c, x, y, z, k], j) => { c.group.updateMatrixWorld(true); m[j].compose(V(x, 1.62 * (1 - k) + y, z), qA.identity(), V(k, k, k)).premultiply(c.pivot.matrixWorld).decompose(P[j], Q[j], Z[j]); }); capB.position.lerpVectors(P[0], P[1], u); capB.quaternion.slerpQuaternions(Q[0], Q[1], u); capB.scale.lerpVectors(Z[0], Z[1], u); if (i === 1 || i === 3) { const f = Math.sin(Math.PI * u); capB.position.y += 0.3 * f; capB.position.z += 0.3 * Math.sqrt(Math.max(0, f)); } }); }
    // the open jar in her arms, the duck's head in it
    const J = TH.jar({ lid: false }); give(w, C.rivD, J, { hand: [-0.1, 0.80], scale: 1.45, fists: false }, () => true, (T, o) => { o.position.set(-0.13, 0.80, 0.34); o.rotation.set(0.12, 0.15, 0.10); }); }
  // ---- things that stand on the farm
  { const cn = at(TH.milkCan(), NEWS[0] - 0.42, 0, NEWS[1] + 0.02), rl = at(TH.paperRoll(), NEWS[0] - 0.42, 0.46, NEWS[1] + 0.02); on((T) => { cn.visible = T < W(60) || T > W(225); rl.visible = T <= D1 + 0.12 || T > W(225); const u = T > W(225) ? 0 : sm(D1 - 0.16, D1 + 0.12, T), p = C.rivA.group.position; rl.position.set(lerp(NEWS[0] - 0.42, p.x + 0.12, u), lerp(0.46, 0.80, u) + 0.16 * Math.sin(Math.PI * u), lerp(NEWS[1] + 0.02, p.z + 0.09, u)); rl.rotation.z = 1.5708 * sm(0.3, 1, u); }); api.can = cn; }
  { const b = add(TH.board()), b2 = add(TH.board()); b.rotation.y = 0.08; b2.rotation.y = 0.05; on((T) => { b.visible = T < W(52); b.position.set(BOARD[0], 0, BOARD[1]); const L = [['997', '998', W(44)], ['998', '999', W(46) - 0.02], ['999', '1,000', W(47)]]; let q = ['997', '997', 1]; for (const [f, t, a] of L) if (T > a) q = [f, t, clamp01((T - a) / 0.16)]; if (T < W(20)) q = ['997', '997', 1]; b.userData.show(...q); b2.visible = T > W(214); b2.position.set(GBOARD[0], 0, GBOARD[1]); b2.userData.show('1,000', '1,001', clamp01((T - EV.click) / 0.2)); }); api.board = b; api.board2 = b2; }
  { const g = at(TH.vineSign(), 0.42, 0, -3.35, 0.18); api.sign = g; }
  { const g = at(TH.bucket(), BUCKET[0], 0, BUCKET[1], 0.4); on((T) => { g.visible = T > W(96) && T < W(150); }); g.scale.setScalar(1.3); api.bucket = g; }
  { const g = at(TH.basket({ r: 0.2, h: 0.2 }), 3.1, 0.62, -5.35), sp = add(TH.spider()); api.basket = g; on((T) => { const v = T > W(45) && T < W(98); g.visible = sp.visible = v; if (!v) return; g.rotation.set(0.05 * Math.sin(T * 2.2), 0.4 * Math.sin(T * 0.9), 0.14 * Math.sin(T * 2.6)); const u = sm(W(60), W(63), T), y = lerp(1.25, 0.92, u); sp.position.set(3.1 + 0.01 * Math.sin(T * 3), y, -5.3); sp.scale.setScalar(1.9); sp.userData.thread.scale.y = (1.48 - y) / 1.9; }); }
  { const g = at(TH.sadBunch(), 6.42, 1.24, -3.36), f = add(TH.fly()), cane = add(noRay(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(6.42, 1.42, -3.58), V(6.41, 1.47, -3.46), V(6.42, 1.42, -3.36)]), 12, 0.009, 7), SD('#7a5a34', { roughness: 0.9 })))); g.scale.setScalar(3.3); api.sad = g; on((T) => { g.visible = cane.visible = T > W(168) && T < W(180); g.rotation.z = 0.10 * Math.sin(T * 3); f.visible = g.visible; const u = sm(W(172), W(173) + 0.3, T), a = T * 6; f.position.set(6.42 + 0.012 + 0.34 * (1 - u) * Math.cos(a), 0.905 + 0.2 * (1 - u) + 0.1 * (1 - u) * Math.sin(a * 1.4), -3.30 + 0.2 * (1 - u) * Math.sin(a)); f.rotation.y = u < 0.98 ? -a : 0.3; f.scale.setScalar(2.4); }); }
  { const g = add(TH.yearsWall()); api.wall = g; const sp = at(TH.sprayer(), 23.05, 0, -1.72, 0.1); on((T) => { sp.visible = T > W(150) && T < W(214); }); api.sprayer = sp; }
  { const g = add(TH.gate(GATE)); on((T) => { const t = T > LEN - 0.8 ? 0 : T, k = T > LEN - 0.8 ? sm(LEN - 0.8, LEN, T) : 1; g.userData.swing(1.62 + 0.3 * k * Math.exp(-t * 2.4) * Math.cos(t * 9)); }); api.gate = g; }
  add(TH.duckHouse()); add(TH.damWall()).traverse((o) => (o.userData.openings = true));
  { const b = at(TH.bowl(), ...BOWL); on((T) => { b.userData.grapes.children.forEach((g, i) => (g.visible = T < PECK[[2, 1, 3, 0][i]] + 0.02 || T > W(226))); b.visible = T > W(180); }); api.bowl = b; b.scale.setScalar(1.25); }
  { const P = [['#e8443a', '#ffffff', 30.4, -8.4], ['#2f9ad0', '#fff2c8', 33.4, -9.7], ['#ffb52e', '#ffffff', 36.6, -8.7]], g = add(new THREE.Group()); for (const [a, b, x, z] of P) { const p = TH.parasol(a, b); p.position.set(x, 0, z); p.rotation.z = 0.12; g.add(p); const d = TH.deckchair(a); d.position.set(x + 0.55, 0, z + 0.35); g.add(d); const e = TH.deckchair(b === '#ffffff' ? '#f28a1e' : a); e.position.set(x - 0.5, 0, z + 0.45); g.add(e); } on((T) => { g.visible = T > W(180) && T < W(226); }); api.beach = g;
    const R = tr.holiday.filter((h) => h.sw && h.i % 3 === 0).map((h, j) => { const r = add(TH.ring(['#ff6a4a', '#2f9ad0', '#ffb52e', '#e85a9a'][j % 4])); return { r, h }; }); on((T) => { for (const { r, h } of R) { r.visible = T > W(203) && T < W(226); const b = Math.sin(T * 1.6 + h.i * 1.9); r.position.set(h.x + 0.05 * Math.sin(T * 0.5 + h.i) - 0.0, DAM.y + 0.02 + 0.012 * b, h.z); r.rotation.set(0.05 * b, 0, 0.05 * b); } }); }
  // ---- the vacuum cleaner and its line of snails
  { const xv = (T) => 20.45 - 1.3 * (T - E(205)), T0 = 26, v = add(TH.vacuum(xv, T0)), xs = Array.from({ length: 16 }, (_, i) => 22.2 - 0.2 * i), tAt = (x) => E(205) + (20.45 - 1.0 - x) / 1.3; on((T) => { v.visible = T > W(191) && T < W(208); if (!v.visible) return; let g = 0; for (const x of xs) { const u = (T - tAt(x)) / 0.34; if (u > 0 && u < 1) g = Math.max(g, 1 - u * 0.999); } v.userData.step(T, w, g); }); api.vac = v; api.vacLine = (T) => xs.map((x, i) => { const u = (T - tAt(x)) / 0.12; if (u > 1) return null; const k = Math.max(0, u); return { p: V(x + (0.10 + 1.3 * -0.12) * k, 0.012 + 0.10 * k, 0.25), f: V(-1, 1.6 * k, 0), n: V(1.2 * k, 1, 0), k: 0.1 * (1 - 0.6 * k) }; }).filter(Boolean); }
  snails(s, api); const splash = fx(s, w);
  // ---- camera, focus and shadow area
  w.run = (T, cam) => { w.camera = cam; w.T = T; const k = camAt(T); cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[4], k[3], 0, 'YXZ'); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    for (const f of w.early) f(T, w); for (const f of api.steps) f(T, w); tr.step(T, w); api.stepSnails(T, w); splash(T); const d = AHEAD(T); api.light([k[0] - Math.sin(k[3]) * d, k[2] - Math.cos(k[3]) * d], SHADOW(T));
    for (const c of w.cards) { c.update(T); c.face(cam); c.light(w.sun, w.grade); } for (const f of w.after) f(T, w); return k[6]; };
  const none = () => {}; s.traverse((o) => { o.userData.keep = true; if (o.geometry && !o.userData.live) o.geometry.dispose = none; for (const m of [o.material].flat()) if (m) m.dispose = none; if (o.isInstancedMesh || o.isLight) o.dispose = none; }); s.clear = () => s;
  return (SHARED = w);
}
/** One beat: a window on the shared world. stars: whom the beat is about, and when (everyone else is background for the framing audit). */
function beat(s, stars = {}, st = () => ({})) {
  const g = world(), w = new World(); w.scene = g.scene; w.cards = g.cards.slice(); w.sun = g.sun; w.grade = g.grade; w.C = g.C; w.api = g.api; w.mirror = g.mirror; w.len = s.to - s.from;
  w.update = (t) => { const T = s.from + t; w.T = T; for (const c of g.cards) { const q = stars[c.name]; c.extra = !(q && q.some((r) => within(T, r))); } const f = g.run(T, w.camera); w.dof = { focus: f, strength: 0.2 * f }; };
  const { keys = [], focus = [], asserts = [] } = st(g.api, g.C), at = (i) => wordAt(WORDS, s, i); w.keyTimes = keys.map(at); w.focus = focus.map(([name, obj, words, minArea = 0.02, dt = 0.2]) => ({ name, obj: typeof obj === 'function' ? obj : () => obj, minArea, times: words.map((i) => Math.min(w.len, at(i) + dt)) })); w.asserts = asserts.map(([name, fn]) => ({ name, fn: (t) => fn(s.from + t) })); return w;
}
const DUCKS = (n) => [`at least ${n} ducks in the picture`, () => world().api.troupe.shown >= n];

// ================================================================ the beats: [first word, whom it is about, checks, wide?]
const all = [[0, 99]], BEATS = [
  [0, {}, (a) => ({ keys: [3, 6, 10, 18], asserts: [DUCKS(60)], focus: [['sign', a.sign, [16], 0.003]] }), true],
  [20, { rivA: [[W(26) + 0.1, 99]] }, (a, C) => ({ keys: [24, 28, 34], focus: [['rival', C.rivA.mesh, [28, 34], 0.03]], asserts: [DUCKS(60)] })],
  [35, { rivA: [[0, E(42) - 0.15]] }, (a, C) => ({ keys: [35, 40], focus: [['rival', C.rivA.mesh, [35, 40], 0.05]] })],
  [43, { him: [[W(45) + 0.25, W(48) + 0.05]] }, (a, C) => ({ keys: [45, 47], focus: [['winemaker', C.him.mesh, [46, 47], 0.03], ['board', a.board, [46, 47], 0.03]] })],
  [48, {}, (a) => ({ keys: [51, 53, 59, 63], focus: [['basket', a.basket, [63], 0.002]] }), true],
  [64, { him: all, rivB: all }, (a, C) => ({ keys: [66, 73, 81], focus: [['him', C.him.mesh, [66, 81], 0.03], ['her', C.rivB.mesh, [73, 81], 0.03]] })],
  [84, { rivB: [[0, E(95)]] }, (a, C) => ({ keys: [88, 95], focus: [['her', C.rivB.mesh, [88, 95], 0.05]] })],
  [96, {}, () => ({ keys: [98, 102] }), true],
  [105, { rivC: [[W(106), W(111)]] }, (a, C) => ({ keys: [106, 112, 116], focus: [['her', C.rivC.mesh, [107], 0.03], ['bucket', a.bucket, [116, 118], 0.02]] })],
  [120, { him: [[W(126), 99]] }, (a, C) => ({ keys: [123, 125, 130], focus: [['pond', a.pond, [125, 130], 0.1]], asserts: [DUCKS(20)] }), true],
  [132, { him: all }, (a, C) => ({ keys: [133, 136], focus: [['him', C.him.mesh, [134], 0.02]] })],
  [138, {}, () => ({ keys: [142, 147], asserts: [DUCKS(80)] }), true],
  [148, {}, () => ({ keys: [149, 153, 158], asserts: [['the long neck is there', (T) => T < W(153) || T > EV.snap + 0.8 || world().api.troupe.solo[0]]] }), true],
  [161, { him: [[W(167) + 0.1, E(168)], [W(171) + 0.15, W(172) - 0.1]], rivB: [[W(171) + 0.15, E(174)]] }, (a, C) => ({ keys: [163, 168, 172], focus: [['him', C.him.mesh, [167, 172], 0.02], ['her', C.rivB.mesh, [172], 0.02], ['her bunch', a.sad, [172], 0.0008]] }), true],
  [175, {}, (a) => ({ keys: [181, 189, 196], focus: [['years', a.wall, [189, 190], 0.1], ['sprayer', a.sprayer, [196], 0.02]] }), true],
  [197, {}, (a) => ({ keys: [200, 205], focus: [['vacuum', a.vac, [201, 204], 0.03]] }), true],
  [206, { him: [[W(219), E(221) - 0.1]] }, (a, C) => ({ keys: [211, 216, 220], focus: [['bowl', a.bowl, [211], 0.02], ['dam', a.dam, [216], 0.05], ['him', C.him.mesh, [220], 0.03]] }), true],
  [222, { him: [[W(230), EV.click + 0.1]], rivD: [[W(234) + 0.1, END + 0.4]] }, (a, C) => ({ keys: [225, 231, 234, 238], focus: [['board', a.board2, [231, 232], 0.03], ['rival', C.rivD.mesh, [235, 238, 241], 0.06]], asserts: [DUCKS(20)] })],
].map(([word, stars, st, wide]) => ({ word, size: wide ? 'wide' : undefined, build: (s) => beat(s, stars, st) }));
const SHOTS = onWords(WORDS, BEATS); SHOTS[SHOTS.length - 1].to = LEN; void rod; void HER_H; void HIM_H; void rivAt; void vineZ; void VRIV; void WX;
export default film({ words: WORDS, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
