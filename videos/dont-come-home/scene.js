// "Don't Come Home" (Hindi, horror, Small Tales): 20 beats on the voice's words (storyboard.md), one camera (route.js) that flies through the glass of two phones (portal.js).
// END = 57.2 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { BITES, chew, FACE, forkUp, HANDS, lips, tagAt } from './acts.js';
import { cyl, Kit, M, noRay, SD, steam, V } from './base.js';
import { caption } from './captions.js';
import { CAST, EAR, SM, SY } from './cast.js';
import { doorAt, flat, PLATE, SAUCER } from './flat.js';
import { HEADR, Person, pick } from './folk.js';
import { BOWL, hostel } from './hostel.js';
import { line } from './limbs.js';
import { GO, TWIN } from './places.js';
import { glassAt, phone, Place } from './portal.js';
import { CAM } from './route.js';
import { lathe, steel } from './sets.js';
import { clamp01, CUP2, END, EV, leg, lerp, OFF, PA, PB, PHONE, PHOTO, PHOTO2, placeAt, sm, track, W, X } from './time.js';
import WORDS from './words.js';

const GZ = PHONE.body[2] / 2 + 0.0135;      // from a phone's middle to its glass
// ================================================================ what the lens is sharp on: [time, point in the room it is in]
const FOCUS = [[0, [-0.27, 1, -0.6]], [0.5, [0.13, 1.1, 0.15]], [2.29, [0.13, 1.1, 0.15]], [2.31, [-0.38, 1, 0]], [3.0, [0.62, 1, -1.05]], [3.9, [0.62, 1, -1.05]], [4.6, [0, 1, 0.2]], [6.2, [0, 1, 0.2]], [6.9, [0.3, 1, 0.1]], [9.0, [0.3, 1, 0.1]], [9.8, [-0.38, 1, 0]], [12.4, [-0.38, 1, 0.1]], [15.4, [-0.1, 1, 0.3]], [16.4, [-0.38, 1, 0]], [17.4, [-0.38, 1, 0]], [18.0, PB.c], [19.07, PB.c], [19.09, [-0.27, 1, -0.6]], [20.8, [-0.27, 1, -0.6]], [21.5, PA.c], [21.99, PA.c], [22.01, [-0.38, 1, 0]], [22.8, [0.62, 1, -1.05]], [24.4, [0.62, 1, -1.05]], [25.2, [0, 1, 0]], [27, [0, 1, -0.1]], [27.7, [0.62, 1, -1.05]], [29, [0.5, 1, -1.2]], [30.6, [0.25, 1, -2]], [31.2, PB.c], [31.49, PB.c], [31.51, [-0.27, 1, -0.6]], [32.4, [-0.27, 1, -0.6]], [33.1, [0.2, 1.5, -1.4]], [34.3, [0.2, 1.5, -1.4]], [35.0, [-0.27, 1, -0.6]], [36, [0.0, 1, -0.1]], [42.44, PA.c], [42.46, [-0.62, 1, 1.2]], [45.2, [-0.62, 1, 1.2]], [46.2, [-0.2, 1, 0.4]], [46.7, [-0.2, 1, 0.4]], [47.4, [0.3, 1, -2.1]], [48.4, [0.3, 1, -2.1]], [49.6, [-0.3, 1, 1]], [55.07, [-0.47, 1, 1.5]], [55.09, PA.c], [56, [0, 1, -0.2]], [END, [-0.27, 1, -0.6]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).q; return [t, Math.max(0.2, Math.hypot(...p.map((v, i) => v - c[i])))]; })), both = track([[0, 0.1], [2.3, 0.1], [2.4, 0.34], [4, 0.34], [4.6, 0.12], [9.0, 0.12], [9.6, 0.3], [12.3, 0.3], [12.8, 0.14], [15.4, 0.14], [16, 0.3], [20.3, 0.3], [20.9, 0.1], [22, 0.1], [22.2, 0.3], [24.8, 0.3], [25.3, 0.12], [27.2, 0.12], [27.8, 0.3], [32.4, 0.3], [32.9, 0.14], [42.4, 0.05], [42.6, 0.3], [45.2, 0.3], [45.8, 0.16], [49, 0.16], [52, 0.3], [55, 0.3], [55.2, 0.04], [END, 0.1]]), dofAt = (T) => both(T) * Math.min(1, ...X.map((x) => sm(0.1, 0.7, Math.abs(T - x.t))));

// ================================================================ Maa's phone: where she holds it, and when it can be seen at all (seen from your phone, the lens itself is her phone)
const HOLD = [0.06, 1.06, 0.62], shake = (T) => sm(W(70), W(72), T) * (1 - sm(18.5, 18.9, T)) + 0.35 * sm(25.6, 26.2, T) * (1 - sm(30.6, 31.1, T)), LAP = [-0.27, 0.5, 0.24], ASIDE = [-0.16, 1.0, 0.6], px = (i) => track([[0, LAP[i]], [3.7, LAP[i]], [4.55, HOLD[i]], [6.2, HOLD[i]], [6.95, TWIN[i]], [8.9, TWIN[i]], [9.7, HOLD[i]], [18.3, HOLD[i]], [18.95, PB.c[i]], [19.2, PB.c[i]], [22, LAP[i]], [24.3, LAP[i]], [25.15, HOLD[i]], [27.0, HOLD[i]], [27.6, ASIDE[i]], [30.7, ASIDE[i]], [31.33, PB.c[i]]]), PX = [px(0), px(1), px(2)], turn = track([[0, -0.32], [6.2, -0.32], [6.9, -0.06], [8.9, -0.06], [9.6, -0.32], [18.2, -0.32], [18.9, 0], [22, -0.32], [30.7, -0.32], [31.35, 0]]), inHand = (T) => (T > 3.12 && T < 19.1) || (T > 22.96 && T < 31.52);

function build(shot) {
  const from = shot.from, w = new World({ grade: 'interior' }), s = w.scene, i0 = leg(from + 0.01), hereN = placeAt(from + 0.01), O = OFF[i0]; s.background = new THREE.Color('#06080f'); w.grade = 'night';
  const H = new Place(w, 'H', hereN === 'H' ? O : [0, 0, 0]), F = new Place(w, 'F', hereN === 'F' ? O : [0, 0, 0]), here = hereN === 'H' ? H : F, other = here === H ? F : H; hostel(H); flat(F); w.sun = here.sun; here.eyeNow = w.camera; other.eyeNow = other.eye;
  w.cameraFn = (t, c) => { const q = CAM(Math.min(END, from + t), i0); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 90; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const A = phone(w, H, F, PA, { name: 'माँ', timer: '00:12', back: '#24506a' }), B = phone(w, F, H, PB, { name: 'दीदी', timer: '00:12', back: '#8a3f5c' });
  { const n = V(-Math.sin(-PA.yaw), 0, Math.cos(PA.yaw)); A.g.rotation.y = PA.yaw; A.g.position.set(...PA.c).addScaledVector(n, -GZ); }
  const you = new Person(H, 'you', SY, { hands: [{ thread: '#c8202a' }, {}] }), him = new Person(F, 'him', SY, { shoe: '#2f6ab0', hands: [{ thread: '#c8202a' }, { thread: '#c8202a' }] }), maa = new Person(F, 'maa', SM, { shoe: '#7a4526', leg: '#f0ece6', hands: [{ gold: true }, { gold: true }] });
  // ---- things in hands
  const fork = noRay((() => { const k = new Kit(), m = steel(); k.add(m, new THREE.CapsuleGeometry(0.0062, 0.15, 4, 10).scale(1, 1, 0.5).translate(0, 0.0, 0), new THREE.BoxGeometry(0.03, 0.02, 0.005).translate(0, 0.098, 0)); for (let i = -1; i <= 1; i++) k.add(m, new THREE.CapsuleGeometry(0.003, 0.045, 3, 6).translate(i * 0.012, 0.13, 0)); return k.build(); })()); fork.name = 'your fork'; H.folk.add(fork);
  const cup = noRay((() => { const k = new Kit(), c = SD('#f4efe4', { roughness: 0.3 }), r = SD('#b3342c'); k.add(c, lathe([[0, 0], [0.022, 0], [0.026, 0.006], [0.04, 0.05], [0.043, 0.062], [0.039, 0.061], [0.034, 0.045], [0, 0.04]], 28), new THREE.TorusGeometry(0.018, 0.0045, 8, 18, 4.2).rotateZ(-2.1).translate(0.047, 0.035, 0)); k.add(r, new THREE.TorusGeometry(0.0425, 0.0022, 6, 30).rotateX(Math.PI / 2).translate(0, 0.055, 0)); k.add(SD('#a8622c', { roughness: 0.25 }), cyl(0.0385, 0.0385, 0.002, 0, 0.053, 0, 24)); const g = k.build(); g.scale.setScalar(1.15); return g; })()); cup.name = 'cup of tea'; F.folk.add(cup);
  const rice = noRay(M(new THREE.IcosahedronGeometry(0.02, 1).scale(1.2, 0.9, 1), SD('#fbf7ea'))); rice.name = 'mouthful of rice'; rice.userData.popOk = 'taken from the plate, eaten'; F.folk.add(rice); const wire = line({ r: 0.0036, color: '#f4f4f6' }); F.folk.add(wire);
  const puff = (P, at, on, o) => { const q = noRay(steam({ at, on, n: 12, rise: 0.26, spread: 0.035, size: 0.085, life: 1.6, color: '#fff6ea', opacity: 0.16, wind: [0.02, 0.01], order: 6, ...o })); P.folk.add(q); return [P, q]; };
  const haze = [puff(H, () => { const p = H.at(BOWL[0], BOWL[1] + 0.07, BOWL[2]); return [p.x, p.y, p.z]; }, (T) => (T < 34 ? 1 : 0.4), { spread: 0.05, n: 12, rise: 0.17, size: 0.06, opacity: 0.1 }), puff(F, () => [cup.position.x, cup.position.y + 0.07, cup.position.z], () => 1, {}), puff(H, () => { const p = H.at(PHOTO.c[0] + 0.125, PHOTO.c[1] - 0.1, -1.36); return [p.x, p.y, p.z]; }, () => 1, { n: 10, rise: 0.4, spread: 0.008, size: 0.04, life: 2.6, opacity: 0.2, color: '#dfe6f4' })];
  w.over = [vignette(w, 0.5)]; w.dof = { focus: 2, amount: 0.3 };
  const side = (P, eye) => { const r = V(1, 0, 0).applyQuaternion(eye.quaternion); return Math.max(-0.75, Math.min(0.75, P.sun.userData.dir.dot(r) * 1.3)); };

  w.onUpdate((t) => {
    const T = Math.min(END, from + t), main = here; w.T = T; w.dof.focus = focusAt(T); w.dof.amount = dofAt(T); for (const P of [H, F]) for (const f of P.steps) f(T);
    // ---------------- the phones, and what is seen in them
    const tr = shake(T); B.g.position.copy(F.at(PX[0](T) + tr * 0.006 * Math.sin(T * 57), PX[1](T) + tr * 0.007 * Math.sin(T * 71 + 1), PX[2](T) - GZ * Math.cos(turn(T)))).sub(F.off); B.g.position.x -= GZ * Math.sin(turn(T)); B.g.rotation.set(0, turn(T), tr * 0.03 * Math.sin(T * 63));
    A.g.visible = main === H || glassAt(T, PB) > 0.3; B.g.visible = main === F && inHand(T); w.camera.updateMatrixWorld(true);
    const start = X[i0 - 1] && !X[i0 - 1].back ? X[i0 - 1].t : -9, on = T > EV.hang ? 1 - sm(EV.hang, EV.hang + 0.07, T) : T < 0.25 ? sm(0, 0.2, T) : sm(start + 0.2, start + 0.55, T), ring = T < 0.3 ? 1 : sm(EV.ring, EV.ring + 0.12, T); H.screen.intensity = 0.5 * Math.max(on, ring * 0.8);
    if (main === H) A.aim(T, on, ring); else { A.u.on.value = 0; A.u.ring.value = 0; if (B.g.visible) B.aim(T); }
    const lens = (rx, uy, d) => { const c = w.camera; return c.position.clone().add(V(rx, uy, -d).applyQuaternion(c.quaternion)); }, wrap = (L, P) => L.map((r) => (T2, c) => { c.lens = lens; c.hold = () => { B.g.updateWorldMatrix(true, false); return B.g.localToWorld(V(0.085, -PHONE.body[1] / 2 + 0.035, 0.032)); }; return r(T2, c); }); void 0;
    // ---------------- you
    const lh = { cast: 5, level: 1.02, tint: '#ffe6c6', shade: '#6474b8', shadeK: 0.72, side: side(H, H.eyeNow), rim: 0.25, rimTint: '#8fb0ff' }, y = pick(FACE.you, T), sc = y[2].fear ? tremble(T, y[2].fear * 0.7) : { lean: 0, dx: 0 }, laugh = sm(6.3, 6.6, T) * (1 - sm(8.3, 8.8, T)), jump = sm(W(169), W(171), T) * (1 - sm(50, 50.1, T)), back = sm(50, 50.1, T) * (1 - sm(56.4, 57.1, T)), leanIn = 0.05 * sm(0.2, 1.2, T) * (1 - sm(4, 5, T));
    you.update(T, t, { show: true, seat: true, extra: main !== H || (T > 1.0 && T < 3) || (T > 21.35 && T < 23) || (T > 32.7 && T < 34.9) || (T > 41.5 && T < 43), expr: lips('you', T) || y[1], marks: { ...y[2], tag: Math.round(tagAt(T) * 20) / 20 }, x: -0.27 + sc.dx, z: -0.6 + 0.1 * jump - 0.05 * back, y: 0.012 * laugh * Math.abs(Math.sin(T * 13)) + 0.06 * jump, lean: sc.lean - leanIn + 0.05 * laugh * Math.sin(T * 6.5) - 0.07 * jump + 0.05 * back, hands: wrap(HANDS.you, H), light: lh });
    { const h = you.hands[0].userData, up = forkUp(T); fork.position.copy(h.at).addScaledVector(you.ctx.toCam, 0.018); fork.rotation.set(0, Math.atan2(you.ctx.toCam.x, you.ctx.toCam.z), lerp(2.75, -0.2, up), 'YXZ'); fork.position.add(V(0, lerp(-0.02, 0.03, up), 0)); }
    // ---------------- him
    const g = GO.him(T), rear = T > 29.66 && T < 33, q = pick(FACE.him, T), up = sm(EV.up, EV.up + 0.3, T), bend = sm(50.95, 51.25, T) * (1 - sm(51.35, 52.1, T)), dw = doorAt(T), far = T > 44 && T < 50 ? sm(48.6, 50.2, T) : 1, lf = { cast: 5, level: lerp(0.9, 1.04, F.dim) * lerp(0.86, 1, far), tint: T > 44 && T < 50.3 ? '#ffdcc4' : '#fff1dc', shade: '#8c7292', shadeK: 0.74, side: side(F, F.eyeNow), rim: T > 44 ? 0.5 : 0.2, rimTint: T > 44 ? '#ff5a3c' : '#ffc890' };
    him.hands[0].userData.band.visible = rear; him.hands[1].userData.band.visible = !rear;
    him.update(T, t, { show: T < 31.7 || T > 44.9, look: T < EV.up + 0.1 ? 'him' : rear ? 'himBack' : 'himUp', seat: T < EV.up + 0.1, back: rear, flip: Math.max(0.08, Math.min(1, Math.abs(T - 29.66) / 0.1)), extra: main !== F || T < 2.9 || (T > 9.05 && T < 11.4) || (T > 12.6 && T < 19.2) || (T > 22 && T < 22.9) || (T > 29.0 && T < 33) || (T > 48.9 && T < 52.1), expr: rear ? 'back' : lips('him', T) || (T < 27 ? chew(T) : null) || q[1], marks: q[2], x: g.x, z: g.z, y: 0.018 * (1 - up) + 0.035 * Math.sin(Math.PI * up) + g.bob - 0.1 * bend, lean: 0.02 * Math.sin(T * 8) * (g.walking ? 1 : 0) - 0.1 * bend + (T < 27 ? 0.012 * Math.sin(T * 1.7) : 0), feet: g.feet, dir: g.dir, hands: wrap(HANDS.him, F), light: lf });
    { const b = BITES.find((t0) => T > t0 - 0.42 && T < t0 + 0.02); rice.visible = !!b && him.want; if (rice.visible) rice.position.copy(him.hands[1].userData.at).addScaledVector(him.ctx.toCam, 0.03).add(V(-0.012, 0.03, 0)); }
    // ---------------- Maa
    const m = GO.maa(T), f = pick(FACE.maa, T), stand = T > 36.95, ms = f[2].fear || tr > 0.3 ? tremble(T, 0.6) : { lean: 0, dx: 0 }, noNo = 0.03 * Math.sin(T * 9) * (sm(15.7, 16, T) * (1 - sm(17, 17.3, T)) + 0.7 * sm(42.6, 42.9, T) * (1 - sm(44, 44.3, T))), turnTo = sm(W(102), W(104), T) * (1 - sm(27.3, 28, T));
    maa.update(T, t, { show: true, look: stand ? 'maaUp' : 'maa', seat: !stand, hem: 0.3, extra: main !== F || T < 4.45 || (T > 6.3 && T < 9.5) || (T > 17.5 && T < 25.1) || (T > 27.0 && T < 33) || T > 48.9, expr: lips('maa', T) || f[1], marks: f[2], x: m.x + ms.dx, z: m.z, y: (stand ? 0 : -0.01) + m.bob + 0.004 * Math.sin(T * 2.2), lean: ms.lean + noNo - 0.05 * turnTo + (m.walking ? 0.02 * Math.sin(T * 9) : 0) - 0.03 * sm(38.2, 38.6, T) * (1 - sm(44.8, 45.2, T)), feet: m.feet, dir: m.dir, hands: wrap(HANDS.maa, F), light: { ...lf, level: lerp(0.94, 1.04, F.dim), tint: '#fff1dc', rim: 0.2, rimTint: '#ffc890' } });
    { const ear = maa.ctx.local(EAR[0], EAR[1] - 0.09, 0.03), end = B.g.visible ? B.g.localToWorld(V(-0.02, -PHONE.body[1] / 2, 0)) : maa.hands[1].userData.at.clone(), gone = T > EV.slip + 0.1, low = ear.clone().lerp(end, 0.5).add(V(0, -0.16, 0.02)), chest = maa.ctx.local(0.12, 0.8, 0.09); wire.visible = !gone; if (!gone) wire.userData.set([ear, ear.clone().lerp(chest, 0.5).add(V(0.02, 0, 0)), chest, low, end]); }
    // ---------------- the cup: on its saucer, in his left hand, round the chair and in; then before Papa's photo
    { const h1 = him.hands[1].userData.at, h0 = him.hands[0].userData.at, sau = F.at(SAUCER[0], SAUCER[1] + 0.012, SAUCER[2]); if (T < EV.take) cup.position.copy(sau); else if (T < 33) { const a = h1.clone().add(V(-0.03, -0.04, 0)).addScaledVector(him.ctx.toCam, 0.0), b = h1.clone().lerp(h0, 0.5).add(V(0, -0.03, 0)); if (T < 30.05) cup.position.copy(a.lerp(b, sm(28.8, 29.05, T))); else cup.position.copy(h0).add(V(0.045, -0.03, 0)); } else cup.position.copy(F.at(...CUP2)).add(V(0, -0.036, 0)); }
    for (const [P, o] of haze) { const cam = w.camera; o.userData.step(T, { camera: P === main ? cam : P.eye }); }
    for (const P of [H, F]) P.show(P === main); void clamp01;
  });
  w.caption = (t) => caption(from + t); checks(w, shot, { you, him, maa, fork, cup, A, B, H, F, main: here }); return w;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, P) {
  const f = shot.from, A = (w.asserts = []), put = (name, [a, b], fn) => { if (f < b && shot.to > a) A.push({ name, fn: (t) => { const q = f + t; return q < a || q > b || fn(q); } }); };
  put('the fork is in your right hand', [0, END], () => P.fork.position.distanceTo(P.you.hands[0].userData.at) < 0.09); put("Maa's hand is on her phone", [3.4, 19.0], () => P.B.g.position.clone().add(P.F.off).distanceTo(P.maa.hands[1].userData.at) < 0.24); put("Maa's hand is on her phone again", [23.1, 31.4], () => P.B.g.position.clone().add(P.F.off).distanceTo(P.maa.hands[1].userData.at) < 0.24);
  put('the cup is in his hand', [EV.take + 0.05, 30.8], () => Math.min(...P.him.hands.map((h) => h.userData.at.distanceTo(P.cup.position))) < 0.12); put('the cup stands before the photo', [45.2, 52], () => Math.abs(P.cup.position.z - P.F.off.z - CUP2[2]) < 0.05); put('he is away while you speak alone', [32, 44.8], () => !P.him.want); void PHOTO2; void HEADR; void PLATE;
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); } function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); } function b10(s) { return build(s); }
function b11(s) { return build(s); } function b12(s) { return build(s); } function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); } function b18(s) { return build(s); } function b19(s) { return build(s); } function b20(s) { return build(s); }
const B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17, b18, b19, b20], AT = [0, 2.3, W(16), W(23), W(36), W(49), W(62), 19.08, 22.0, W(101), W(113), 31.5, W(144), W(156), W(168), 42.45, W(183), W(199), 52.6, 55.08, END];
export default film({ words: WORDS, shots: B.map((b, i) => { const s = { from: +AT[i].toFixed(4), to: +AT[i + 1].toFixed(4), size: 'wide' }; return { ...s, build: () => b(s) }; }) });
void CAST;
