// One person: a card for head and clothes, 3D ink arms whose hands go where the motion needs them, jointed legs that stand, run or bend over a seat (Standing Orders 5, 15, 16, 26).
import * as THREE from 'three';
import { cardTextures, Card, CARD_H, GEO, PX_M } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { cardLight, LOOK } from './cast.js';
import { hand, legs, pose } from './limbs.js';
import { lerp, SIZE, sm } from "./time.js";

export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
const HEMS = { maa: 1, redw: 1, bangle: 1, vendor: 1, farmer: 1, oldm: 1, blueg: 1, orangeg: 1, tiny: 1 };
const LONG = { maa: 1, redw: 1, bangle: 1, vendor: 1, farmer: 1, oldm: 1 };
const SOCK = { you: '#7a4a2a', bittu: '#c8282e', other: '#c8282e', maa: '#8a4a2a', vol: '#2a2420', vendor: '#4a3424', redw: '#8a5a2a', farmer: '#5a3a22', blueg: '#d8b050', orangeg: '#a02a4a', oldm: '#6a4a30', balloon: '#2f3a50', skym: '#2a2a30', tiny: '#f3efe6', sweet: '#3a2a22', bangle: '#6a4a30' };
/** Every face is three large pictures the kit keeps for good, and this film paints about 300 of them: only the newest 36 stay, an older one is emptied and painted again (under a new key) when it comes back. */
let CLOCK = 0; const FACES = new Map();
function painted(c, cfg, expr, marks) {
  const id = `${cfg.id}|${expr}|${JSON.stringify(marks)}`; let e = FACES.get(id); if (!e) FACES.set(id, (e = { n: 0, tex: null, used: 0 })); e.used = ++CLOCK;
  const m = { ...marks, turn: (marks.turn ?? cfg.turn ?? 0.4) + e.n * 1e-7 }; e.tex = cardTextures(cfg, 'none', expr, m); c.set('none', expr, m);
  const live = [...FACES.values()].filter((q) => q.tex).sort((p, q) => q.used - p.used); for (const q of live.slice(40)) { for (const k in q.tex) if (q.tex[k]) { q.tex[k].dispose(); if (q.tex[k].image?.getContext) q.tex[k].image.width = q.tex[k].image.height = 1; } q.tex = null; q.n++; }
  return e;
}
export class Person {
  constructor(w, name, scale) {
    this.w = w; this.name = name; const s = (this.s = scale ?? SIZE[name] ?? 0.95), girl = false, c = (this.card = w.addCard(new Card(LOOK[name], { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })));
    c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(s); cardLight(c); c.behind = true; this.look = LOOK[name];
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * s; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    const hr = 1.55 * Math.max(s, 0.66); this.hands = [-1, 1].map((k) => { const h = hand({ left: k < 0, r: hr, color: girl ? '#99a3b2' : null }); h.name = `${name} hand`; h.userData.h.userData.isHand = true; h.traverse((o) => { o.frustumCulled = false; }); w.scene.add(h); return h; });
    this.legs = legs({ r: 0.0088 * s, len: HIPY * s * 1.03, shoe: SOCK[name], color: girl ? '#99a3b2' : '#1c1a22' }); this.legs.name = `${name} legs`; w.scene.add(this.legs);
    this.sh = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.27 * s, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120608', transparent: true, opacity: 0.3, depthWrite: false }))); if (name === 'maa' || name === 'redw' || name === 'bangle') { const G = name === 'maa' ? ['#18a050', '#f0c030', '#18a050', '#e02040', '#18a050', '#f0c030'] : ['#e8b64a', '#c8202c', '#e8b64a']; this.bangles = [0, 1].map(() => { const g = new THREE.Group(); G.forEach((col, i) => { const b = M(new THREE.TorusGeometry(0.024, 0.0046, 8, 22), new THREE.MeshStandardMaterial({ color: col, roughness: 0.14, emissive: col, emissiveIntensity: 0.3 })); b.position.y = i * 0.0108; b.rotation.x = Math.PI / 2; g.add(b); }); g.name = 'bangles'; g.userData.popOk = g.userData.flies = 'on her arm'; w.scene.add(noRay(g)); return g; }); this.anklets = []; }
    this.sh.position.y = 0.012; this.sh.name = 'foot shade'; this.sh.userData.popOk = this.sh.userData.flies = 'a soft shadow'; w.scene.add(this.sh);
  }
  /** st: { show, extra, expr, marks, x, z, y, lean, back, sit 0..1, feet, dir, ground, dangle, hands: [spec, spec], light, spread } spec = { p: [x,y,z] on the card | w: Vector3, curl, each } */
  update(T, t, st) {
    const c = this.card, cam = this.w.camera, on = !!st.show; c.group.visible = on; for (const h of this.hands) h.visible = on; this.legs.visible = on; this.sh.visible = on && st.sit < 0.99; this.sh.material.opacity = 0.3 * (1 - (st.sit || 0)); if (this.bangles) for (const b of [...this.bangles, ...this.anklets]) b.visible = on; c.extra = !!st.extra; if (!on) return;
    const cfg = st.back ? this.look.back : this.look; if (c.cfg !== cfg) { c.cfg = cfg; c.pose = null; } c.lightNow = st.light; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}) }; if (st.back) delete marks.fear; const expr = st.back ? 'back' : st.expr, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== expr || c.pose === null || !this.face?.tex) { this.mk = mk; this.face = painted(c, cfg, expr, marks); } if (this.face) this.face.used = ++CLOCK;
    c.pivot.scale.x = st.turnK ?? 1; c.group.position.set(st.x, st.y || 0, st.z); c.update(t); c.face(cam); c.group.updateMatrixWorld(true); const s = this.s, yaw = c.group.rotation.y, right = V(Math.cos(yaw), 0, -Math.sin(yaw)), toCam = V(Math.sin(yaw), 0, Math.cos(yaw)); this.right = right; this.toCam = toCam;
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i], q = r.w ? r.w.clone() : this.at(r.p[0], r.p[1], r.p[2] ?? 0.05), sh = this.at(sd * 0.118, 0.965, st.back ? -0.014 : 0.014), d = q.clone().sub(sh), len = d.length(), max = 0.66 * s; if (len > max && !r.far) q.copy(sh).addScaledVector(d, max / len); const dir = q.clone().sub(sh).normalize(), fg = r.f ? r.f.clone() : dir.clone().add(V(0, q.y > sh.y - 0.12 * s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * s - len);
      pose(this.hands[i], q, fg, toCam.clone().multiplyScalar(-1), sh, (r.bend && r.bend.lengthSq() > 0.012 ? r.bend.clone() : right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - slack * 0.45, 0)).addScaledVector(toCam, st.back ? -0.03 : 0.03))); if (r.each) this.hands[i].userData.each(r.each, r.th ?? 1); else this.hands[i].userData.curl(r.curl ?? 0.5);
      if (this.bangles) { const p = this.hands[i].userData.pts, a = p[1], b = p[4], g = this.bangles[i]; g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); } }
    this.sh.position.x = st.x; this.sh.position.z = st.z;
    // legs: standing or running on planted feet; or thighs over the front edge of the seat, knees bent, feet down
    const u = st.sit || 0, b = toCam.clone().multiplyScalar(HEMS[this.name] && !u ? -0.085 : -0.02), hipY = (st.y || 0) + HIPY * s + (st.bob || 0) * 0; let hips = [-1, 1].map((k) => V(st.x, hipY, st.z).addScaledVector(right, k * 0.07 * s * (st.feet && st.dir ? lerp(1, 0.12, Math.min(1, Math.abs(st.dir[0] * right.x + st.dir[1] * right.z) * 1.3)) : 1)).add(b)), feet, fwd = right.clone().multiplyScalar(0.15).add(toCam).normalize();
    if (st.feet) { fwd = V(st.dir[0], 0, st.dir[1]); feet = st.feet.map((f) => V(...f).add(b)); if (-st.dir[1] * right.x + st.dir[0] * right.z > 0) feet.reverse(); /* each foot on its own side */ } else { if (st.back) fwd.negate(); feet = [-1, 1].map((k) => V(st.x, st.up || 0, st.z).addScaledVector(right, k * 0.09 * s).add(b)); }
    const long = LONG[this.name] && !u; if (long) hips = feet.map((q) => q.clone().add(V(0, 0.13 * s, 0)));      // under a long cloth only the feet show
    let reach = long ? 0.1 * s : HIPY * s * 1.04; if (u > 0.01) { const f = st.face || toCam, side = V(f.z, 0, -f.x), sp = st.spread ?? 0.075, sh = [-1, 1].map((k) => V(st.x, (st.y || 0) + HIPY * s + 0.025, st.z).addScaledVector(side, k * sp * 0.8).addScaledVector(f, 0.05)), kick = st.kick || [0, 0], sf = [-1, 1].map((k, i) => V(st.x, (st.dangle || 0) + kick[i] * 0.05, st.z).addScaledVector(side, k * sp).addScaledVector(f, (st.out ?? 0.27) + kick[i] * 0.05)); hips = hips.map((h, i) => h.lerp(sh[i], u)); feet = feet.map((q, i) => q.lerp(sf[i], u)); fwd = fwd.lerp(f.clone().add(V(0, 0.75, 0)).normalize(), u).normalize(); reach = lerp(reach, st.legLen || 0.56, u); }
    this.legs.userData.update(hips, feet, fwd, Math.max(0.8, s * 1.25), reach / Math.max(0.8, s * 1.25)); if (this.anklets?.length) feet.forEach((f, i) => { this.anklets[i].position.copy(f).add(V(0, 0.04, 0)); });
  }
  /** a point on the card (metres at size 1, z towards the lens) in the world */
  at(x, y, z = 0.03) { return this.card.pivot.localToWorld(V(x, y, z)); }
}
void sm;
