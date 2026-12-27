// The people: a card for head and clothes, 3D ink arms whose hands go exactly where a motion needs them, jointed legs with planted feet (Standing Orders 5, 15, 16). Written for The Cradle, here with two rooms.
import * as THREE from 'three';
import { Card, CARD_H, GEO, PX_M } from 'cutout';
import { M, noRay, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { hand, legs, pose } from './limbs.js';
import { clamp01, lerp, sm } from './time.js';

export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
/** Walks: [t0, t1, [x, z] from, to]. Between them a person stands where the last one ended; { at: t, to: [x, z] } moves somebody nobody can see. */
export function walker(moves, start) {
  const list = moves.map((m) => { if (!Array.isArray(m)) return m; const [t0, t1, a, b] = m, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 0.42)), tau = (t1 - t0) / (n + 1); return { t0, t1, a, b, d, n, tau, dir: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], L: d / n }; });
  const at = (T) => {
    let p = start, dir = null;
    for (const m of list) {
      if (m.at !== undefined) { if (T >= m.at) p = m.to; continue; }
      if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = m.b; continue; }
      const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1);
      const feet = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? 1 : -1) * 0.06; return [m.a[0] + m.dir[0] * u - m.dir[1] * o, mv ? 0.075 * Math.sin(Math.PI * s) : 0, m.a[1] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s);
      return { x: m.a[0] + m.dir[0] * mid, z: m.a[1] + m.dir[1] * mid, feet, dir: m.dir, bob: 0.02 * (Math.sin(Math.PI * s) - 0.5), walking: true };
    }
    return { x: p[0], z: p[1], feet: null, dir, bob: 0, walking: false };
  };
  at.falls = list.filter((m) => m.t0 !== undefined).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => +(m.t0 + m.tau * (k + 1)).toFixed(3))); return at;
}
/** keys: [time it arrives, seconds the move takes, spec, how closed the fingers are]. spec: [x, y, z] on the card (metres, unscaled, z = towards the lens), { w: [x, y, z] } in the room or { f: (T, ctx) => world Vector3 }. */
export const reach = (keys) => (T, ctx) => { let i = 0; while (i + 1 < keys.length && T >= keys[i + 1][0] - keys[i + 1][1]) i++; const res = (k) => { const s = k[2]; return Array.isArray(s) ? ctx.local(...s) : s.w ? ctx.at(...s.w) : s.f(T, ctx); }; const b = keys[i], q = res(b); if (!i) return { p: q, curl: b[3] ?? 0.5 }; const u = sm(b[0] - b[1], b[0], T), a = keys[i - 1]; if (u >= 1) return { p: q, curl: b[3] ?? 0.5 }; const p0 = res(a), arc = Math.min(0.09, p0.distanceTo(q) * 0.16) * Math.sin(Math.PI * u); return { p: p0.lerp(q, u).add(V(0, arc, 0)), curl: lerp(a[3] ?? 0.5, b[3] ?? 0.5, u) }; };
export const pick = (list, T) => { let k = list[0]; for (const q of list) if (q[0] <= T) k = q; else break; return k; };

export class Person {
  constructor(place, name, scale, { shoe = null, leg = '#1c1a22', handR = 1.5, hands = [{}, {}] } = {}) {
    const w = place.w; this.w = w; this.place = place; this.name = name; this.s = scale; this.want = true; const c = this.card = w.addCard(new Card(CAST[name], { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })); place.folk.add(c.group); place.people.push(this); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(scale); cardLight(c, place); c.behind = true;
    const face = c.face.bind(c); c.face = () => face(place.eyeNow);
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * scale; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [hand({ left: true, r: handR * scale * 1.05, ...hands[0] }), hand({ r: handR * scale * 1.05, ...hands[1] })]; for (const h of this.hands) { h.traverse((o) => { o.frustumCulled = false; }); h.userData.h.userData.isHand = true; h.userData.h.children[0].userData.isHand = true; place.folk.add(h); }
    this.legs = legs({ r: (leg === '#1c1a22' ? 0.0066 : 0.02) * scale / 0.8, len: HIPY * scale * 1.03, shoe, color: leg }); place.folk.add(this.legs); this.sh = new THREE.Mesh(new THREE.CircleGeometry(0.2 * scale / 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120804', transparent: true, opacity: 0.34, depthWrite: false })); place.folk.add(noRay(this.sh)); this.legs.name = `${name}'s legs`;
  }
  /** st: { show, extra, look, expr, marks, x, z, y, lean, feet, dir, seat, back, hands: [L, R] from reach(), light } in the room's own coordinates */
  update(T, t, st) {
    const c = this.card, eye = this.place.eyeNow, o = this.place.off; this.want = !!st.show; const on = this.want; for (const h of this.hands) h.visible = on; this.legs.visible = on && !st.seat; this.sh.visible = on && !st.seat; c.extra = !!st.extra; if (!on) return;
    const cfg = CAST[st.look || this.name]; if (c.cfg !== cfg) { c.cfg = cfg; c.pose = null; } c.lightNow = st.light; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}) }, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== st.expr || c.pose === null) { this.mk = mk; c.set('none', st.expr, marks); }
    c.pivot.scale.x = st.flip ?? 1; c.group.position.set(st.x + o.x, (st.y || 0) + o.y, st.z + o.z); c.update(t); c.face(eye); c.group.updateMatrixWorld(true);
    const ctx = this.ctx = { p: this, T, at: (x, y, z) => this.place.at(x, y, z), local: (x, y, z = 0.03) => c.pivot.localToWorld(V(x, y, z)), right: V(Math.cos(c.group.rotation.y), 0, -Math.sin(c.group.rotation.y)), toCam: V(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)) };
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i](T, ctx), sh = c.pivot.localToWorld(V(sd * 0.15, 0.905, st.back ? -0.02 : 0.02)), d = r.p.clone().sub(sh), len = d.length(), dir = d.normalize(), fg = dir.clone().add(V(0, r.p.y > sh.y - 0.15 * this.s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * this.s - len); pose(this.hands[i], r.p, fg, ctx.toCam.clone().multiplyScalar(-1), sh, ctx.right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - slack * 0.45, 0)).addScaledVector(ctx.toCam, st.back ? -0.03 : 0.03)); this.hands[i].userData.curl(r.curl, r.curl); }
    this.sh.position.set(st.x + o.x, 0.012 + o.y, st.z + o.z);
    if (!st.seat) { const back = ctx.toCam.clone().multiplyScalar(-0.02), hem = st.hem || HIPY * this.s, X = st.x + o.x, Z = st.z + o.z, hips = [-1, 1].map((k) => V(X, (st.y || 0) + o.y + hem, Z).addScaledVector(ctx.right, k * 0.062 * (this.s / 0.8)).add(back)); let feet, fwd = V(0.15 * ctx.right.x + ctx.toCam.x, 0, 0.15 * ctx.right.z + ctx.toCam.z).normalize(); if (st.back) fwd.negate(); if (st.feet) { fwd = V(st.dir[0], 0, st.dir[1]); feet = st.feet.map((f) => V(...f).add(o).add(back)); if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0])) feet.reverse(); } else feet = [-1, 1].map((k) => V(X, o.y, Z).addScaledVector(ctx.right, k * 0.075 * (this.s / 0.8)).add(back)); this.legs.userData.update(hips, feet, fwd, 1, hem * 1.06); }
  }
}
