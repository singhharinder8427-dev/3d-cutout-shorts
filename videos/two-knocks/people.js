// Your mother asleep on her mat, and the thing under the bed. Both solid (Standing Order 20), with a Card's interface so the QA measures them.
import * as THREE from 'three';
import { glow, lipKeys } from 'cutout';
import { box, cyl, hash, Kit, lerp, M, noRay, SD, sm, TAU, V } from './base.js';
import { faceOf, hairGeo, headGeo, ITC, MUMC, outlined } from './cast.js';
import { hand, longHand, pose, poseLong } from './hands.js';
import { EV, ITS, MUM, swing, W, WORDS } from './time.js';
import * as X from './tex.js';

const soft = (color, o = {}) => SD(color, { roughness: 0.95, emissive: color, emissiveIntensity: 0.12, ...o });
const basis = (up, front) => { const y = up.clone().normalize(), z = front.clone().addScaledVector(y, -front.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const pickKey = (keys, T, d) => { let e = d; for (const [t, f] of keys) { if (t <= T) e = f; else break; } return e; };

class Solid {
  constructor(name, cfg, HR) { this.name = name; this.cfg = cfg; this.HR = HR; this.group = new THREE.Group(); this.motion = { lean: 0 }; this.behind = true; this.at = V(0, 0, 0); this.faceMat = SD('#ffffff', { roughness: 0.95, emissive: '#ffffff', emissiveIntensity: 0.3 }); this.head = new THREE.Group(); this.head.add(outlined(headGeo(HR), this.faceMat)); this.group.add(this.head); }
  face(camera) { void camera; } light() {} update() {}
  set(expr) { if (expr === this.expr) return; this.expr = expr; const t = faceOf(this.cfg, expr); this.faceMat.map = this.faceMat.emissiveMap = t; this.faceMat.needsUpdate = true; }
  headCenter(v = V(0, 0, 0)) { return v.copy(this.at); } headRadius() { return this.HR; } bodyPoint(v) { return v.set(0, 0, 999); }
}

// ================================================================ your mother
export class Mother extends Solid {
  constructor() {
    super('mother', MUMC, 0.185); const g = this.group, D = this.D = V(0.72, 0, 0.69).normalize(), N = this.N = V(-D.z, 0, D.x), hm = SD('#19120f', { roughness: 0.55, emissive: '#2a1f22', emissiveIntensity: 0.5 }), saree = SD('#ffffff', { map: X.sareeTex(), roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: X.sareeTex(), emissiveIntensity: 0.1 });
    this.at.set(...MUM); this.saree = saree;
    this.head.add(outlined(hairGeo(this.HR, (x, z) => (z > 0 ? 0.42 - 0.55 * Math.abs(x) + 0.1 * (1 - Math.min(1, Math.abs(x) * 7)) : -0.5) , (x, y, z) => (Math.abs(x) < 0.03 && z > -0.2 ? -0.05 : 0.012 * Math.sin(x * 30))), hm, 0.004)); for (const k of [-1, 1]) { this.head.add(M(new THREE.TorusGeometry(0.014, 0.004, 6, 14).translate(k * this.HR * 0.97, -this.HR * 0.32, this.HR * 0.1), SD('#d9a840', { metalness: 0.7, roughness: 0.3 }))); }
    // the mat, the pillow
    const mat = M(new THREE.PlaneGeometry(0.8, 1.75, 1, 1).rotateX(-Math.PI / 2), SD('#ffffff', { map: X.matTex(), roughness: 1 }), false); mat.position.copy(this.at).setY(0.012).addScaledVector(D, 0.62); mat.rotation.y = Math.atan2(D.x, D.z); g.add(mat); const pg = new THREE.SphereGeometry(1, 28, 18), pp = pg.attributes.position, q = (v) => Math.sign(v) * Math.abs(v) ** 0.55; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); pp.setXYZ(i, q(x) * 0.25, y * 0.06 - 0.02 * Math.exp(-(x * x + z * z) * 3) * (y > 0 ? 1 : 0), q(z) * 0.16); } pg.computeVertexNormals(); const pil = outlined(pg, SD('#ffffff', { map: X.fabric('p2', '#cfd8de', '#a84a52', 8) })); pil.position.copy(this.at).setY(0.07).addScaledVector(D, -0.04); pil.rotation.y = Math.atan2(D.x, D.z); g.add(pil);
    // her body: one length of saree over shoulder, waist, hip and knees
    const nz = 60, na = 26, R0 = [[0, 0.05, 0.06], [0.06, 0.13, 0.13], [0.16, 0.165, 0.175], [0.34, 0.125, 0.125], [0.52, 0.165, 0.175], [0.72, 0.13, 0.13], [0.95, 0.09, 0.085], [1.08, 0.085, 0.06], [1.12, 0.03, 0.02]], rad = (u) => { let i = 0; while (i < R0.length - 2 && R0[i + 1][0] < u) i++; const k = sm(R0[i][0], R0[i + 1][0], u); return [lerp(R0[i][1], R0[i + 1][1], k), lerp(R0[i][2], R0[i + 1][2], k)]; }, pos = [], uv = [], idx = []; for (let j = 0; j <= nz; j++) { const u = (j / nz) * 1.12, [a, b] = rad(u); for (let i = 0; i <= na; i++) { const t = (i / na) * TAU, fold = 0.005 * Math.sin(t * 7 + u * 16) + 0.004 * Math.sin(u * 60 + t * 3); pos.push(Math.cos(t) * (a + fold), b + Math.sin(t) * (b + fold) + 0.005, u); uv.push((i / na) * 1.4, u * 1.6); } } for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals(); this.body = outlined(bg, saree); const b2 = this.body; b2.position.copy(this.at).setY(0.015).addScaledVector(D, 0.13); b2.rotation.y = Math.atan2(D.x, D.z); g.add(b2);
    this.blouse = outlined(new THREE.SphereGeometry(0.1, 20, 14).scale(1, 0.95, 0.85), soft('#1f6a46')); g.add(this.blouse);
    // plait: a rope of small knots from the neck along the pillow and down her back
    const pk = [], base = this.at.clone(); for (let i = 0; i < 17; i++) { const k = i / 16, p = base.clone().addScaledVector(N, -0.15 - 0.05 * Math.sin(k * 3)).addScaledVector(D, 0.02 + 0.52 * k); p.y = lerp(0.17, 0.035, sm(0, 0.35, k)); const r = lerp(0.034, 0.018, k); pk.push(new THREE.SphereGeometry(r, 12, 9).scale(1, 0.85, 1.15).translate(p.x + (i % 2 ? 0.006 : -0.006), p.y, p.z)); } const kt = new Kit(); kt.add(hm, ...pk); kt.add(SD('#b3202a'), new THREE.SphereGeometry(0.024, 10, 8).translate(...base.clone().addScaledVector(N, -0.16).addScaledVector(D, 0.56).setY(0.03).toArray())); g.add(kt.build());
    this.arm = hand({ r: 1.55 }); const ring = SD('#1fa05a', { roughness: 0.15, metalness: 0.2, emissive: '#0f6a3a', emissiveIntensity: 0.35 }); for (let i = 0; i < 5; i++) this.arm.userData.h.add(M(new THREE.TorusGeometry(0.024, 0.0026, 6, 20).rotateX(Math.PI / 2).translate(0, -0.045 - i * 0.008, 0), i % 2 ? SD('#d9a840', { metalness: 0.7, roughness: 0.3 }) : ring)); g.add(this.arm);
    const ink = SD('#17151c'), f = this.at.clone().addScaledVector(D, 1.29); for (const k of [-1, 1]) g.add(M(new THREE.SphereGeometry(1, 14, 10).scale(0.024, 0.046, 0.02).translate(f.x + N.x * k * 0.035, 0.05 + k * 0.012, f.z + N.z * k * 0.035), ink));
    this.lips = lipKeys(WORDS, 45, 58, { open: 'mumA', shut: 'mumM', special: { 49: 'mumO', 53: 'mumO', 55: 'mumO' } }); noRay(g);
  }
  step(T) {
    const D = this.D, N = this.N, up = V(0, 1, 0), wake = sm(12.75, 13.35, T) * (1 - sm(17.55, 18.3, T)), br = 0.004 * Math.sin(T * 1.7);
    const crown = D.clone().multiplyScalar(-0.93).addScaledVector(up, lerp(0.2, 0.42, wake)).normalize(), away = N.clone().multiplyScalar(0.92).addScaledVector(up, 0.3), toUs = V(0.72, 0.62, 0.12); const nod = 0.05 * wake * Math.sin(T * 8) * sm(14.1, 14.3, T);
    this.head.position.copy(this.at).add(V(0, 0.02 * wake + br, 0)); const qa = basis(crown, away), qb = basis(crown.clone().add(V(0, nod, 0)), toUs); this.head.quaternion.copy(qa.slerp(qb, wake)); this.headQ = wake;
    this.blouse.position.copy(this.at).addScaledVector(D, 0.2).setY(0.13 + br); this.body.scale.y = 1 + br * 3;
    const sh = this.at.clone().addScaledVector(D, 0.24).addScaledVector(N, -0.07).setY(0.31), rest = this.at.clone().addScaledVector(D, 0.6).addScaledVector(N, -0.10).setY(0.41), lift = sm(W(45) - 0.12, W(45) + 0.12, T) * (1 - sm(W(48) + 0.1, W(49) + 0.1, T)), flap = lift * 0.045 * Math.sin((T - W(45)) * 17);
    const a = rest.clone().lerp(sh.clone().add(V(0.3, 0.2, 0.2)), lift).add(V(0, flap, 0)); pose(this.arm, a, D.clone().multiplyScalar(1 - lift).add(V(0.3 * lift, 0.9 * lift, 0.1)).add(V(0, 0, flap * 6)), V(0.5 * lift, -(1 - lift), 0.3), sh, V(0.02, 0.09, 0)); this.arm.userData.curl(0.15 + 0.2 * (1 - lift), 0.2);
    this.set(T < 13.0 || T > WORDS[58].end + 0.05 ? 'mumSleep' : pickKey(this.lips, T, 'mumM'));
  }
}

// ================================================================ it
export class It extends Solid {
  constructor() {
    super('it', ITC, 0.155); const g = this.group, skin = this.skin = soft('#929a95', { emissiveIntensity: 0.16 }), wet = SD('#0c0a0d', { roughness: 0.8, metalness: 0 });
    // your own hair, wet and flat; your own vest, grey; your own thread
    this.head.add(outlined(hairGeo(this.HR, (x, z) => (z > 0 ? 0.34 + 0.1 * Math.sin(x * 3 + 1) + 0.05 * Math.sin(x * 23) : -0.62), (x, y) => 0.016 * Math.sin(x * 38 + y * 5)), wet, 0.004)); for (const k of [-1, 1]) this.head.add(M(new THREE.SphereGeometry(0.03, 12, 10).scale(0.5, 1, 0.8).translate(k * this.HR * 0.98, -0.015, -0.01), skin));
    this.torso = outlined(new THREE.CapsuleGeometry(0.085, 0.34, 10, 22).scale(1.15, 1, 0.8), soft('#6d716c')); this.neck = M(new THREE.CylinderGeometry(0.02, 0.026, 1, 14), skin); this.thread = M(new THREE.TorusGeometry(0.036, 0.004, 6, 22), SD('#0c0a0d')); g.add(this.torso, this.neck, this.thread);
    this.hands = [longHand({ left: true, r: 1.05, skin }), longHand({ r: 1.05, skin })]; g.add(...this.hands); this.glints = [-1, 1].map((k) => { const m = noRay(M(new THREE.SphereGeometry(0.0042, 10, 8), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.5) }), 1), false, false)); m.position.set(k * this.HR * 0.36 - 0.006, this.HR * 0.07, this.HR * 0.89); this.head.add(m); return m; });
    this.lips = lipKeys(WORDS, 165, 173, { open: 'itA', shut: 'itM', special: { 165: 'itO', 167: 'itO', 169: 'itO' } }); noRay(g);
  }
  step(T, cam) {
    const g = this.group; g.visible = T > 42.9 && T < 54.35; if (!g.visible) { this.head.visible = false; return; }
    const seen = T > EV.trunk[0] + 0.15; for (const o of [this.head, this.torso, this.neck, this.thread]) o.visible = seen;
    const k = sm(EV.itIn[0], EV.itIn[1], T), tw = sm(W(170) - 0.1, W(173) + 0.15, T), home = V(...ITS), jerk = 0.05 * Math.sin(Math.floor(T * 5) * 2.4) * (1 - tw) * k; this.at.set(lerp(-0.02, home.x, k), lerp(0.2, home.y, k) + 0.004 * Math.sin(T * 2.1), lerp(0.2, home.z, k)).add(V(0, 0, 0.05 * tw));
    const to = V(cam.p[0], cam.p[1], cam.p[2]).sub(this.at).normalize(), roll = lerp(1.42, 0.3, tw) + jerk, rt = new THREE.Vector3().crossVectors(V(0, 1, 0), to).normalize(), u0 = new THREE.Vector3().crossVectors(to, rt), up = u0.multiplyScalar(Math.cos(roll)).addScaledVector(rt, Math.sin(roll)); this.head.position.copy(this.at); this.head.quaternion.copy(basis(up, to));
    const neck0 = this.at.clone().addScaledVector(up, -this.HR * 0.92), sh = V(0.17, 0.14, 0.27); const d = neck0.clone().sub(sh), l = d.length(); this.neck.position.copy(sh).addScaledVector(d, 0.5); this.neck.scale.set(1, l, 1); this.neck.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); this.thread.position.copy(sh).addScaledVector(d, l * 0.3); this.thread.quaternion.setFromUnitVectors(V(0, 0, 1), d); this.torso.position.set(0.38, 0.12, 0.22); this.torso.quaternion.setFromUnitVectors(V(0, 1, 0), V(-0.95, 0.08, 0.25).normalize());
    // hands. 43-45: on the edge of the trunk, then drawn back into the dark; 45.4: one shoots up where your ankle was; from 50: flat on the floor under its face; at the end one makes a fist by the wall
    const [A, B] = this.hands, back = Math.max(1 - sm(42.98, 43.75, T), sm(W(142) - 0.02, W(142) + 0.62, T)), el = V(0.42, 0.12, 0.22), grab = sm(W(146) - 0.12, W(146) + 0.16, T) * (1 - sm(46.9, 47.7, T)), shut = sm(W(146) + 0.12, W(146) + 0.24, T);
    if (T < 49.2) { const e = V(0.09, 0.262, 0.845).lerp(V(0.42, 0.1, 0.3), back), up2 = V(0.02, 0.40, 1.06); A.visible = true; if (T < W(146) - 0.14) { poseLong(A, e, V(-0.35, -0.55, 0.3), V(0.5, -0.2, -1), el); A.userData.curl(0.55 + 0.1 * Math.sin(T * 6)); B.visible = back < 0.98; poseLong(B, V(-0.1, 0.012, 0.6).lerp(V(0.36, 0.08, 0.24), back), V(-0.6, 0.12, 0.7), V(0, -1, 0), el); B.userData.curl(0.35 + 0.3 * back); } else { const p = V(0.3, 0.12, 0.5).lerp(up2, grab); poseLong(A, p, V(-0.1, 0.55, -0.55), V(0, -0.4, -1).add(V(0, 0, 0.2)), V(0.1, 0.12, 0.62)); A.userData.curl(lerp(0.05, 0.95, shut) - 0.12 * Math.sin(T * 5) * shut); A.visible = grab > 0.02; B.visible = false; } }
    else { const f = sm(W(174) - 0.3, W(174) - 0.05, T); A.visible = k > 0.05; poseLong(A, V(-0.17, 0.016, lerp(0.35, 0.74, k)), V(-0.25, 0.06, 1), V(0, -1, 0), V(0.1, 0.13, 0.3)); A.userData.curl(0.12 + 0.12 * Math.sin(T * 3.1)); B.visible = k > 0.05; const w = swing(T, [54.02, 54.3], 0.2, 0.2), flat = V(0.2, 0.016, lerp(0.35, 0.70, k)), fist = V(-0.2, 0.36, 0.10 + 0.12 * w); poseLong(B, flat.clone().lerp(fist, f), V(0.3, 0.06, 1).lerp(V(0, 0.5, -0.8), f), V(0, -1, 0).lerp(V(0, -0.8, -0.5), f), V(0.22, 0.13, 0.28)); B.userData.curl(lerp(0.15 + 0.1 * Math.sin(T * 2.7 + 1), 1, f)); }
    this.set(T < W(165) - 0.1 ? 'itM' : T > W(173) + 0.12 ? 'itG' : pickKey(this.lips, T, 'itM'));
  }
}
void box; void cyl; void hash;
