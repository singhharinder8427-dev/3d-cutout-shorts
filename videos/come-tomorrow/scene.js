// "Come Tomorrow" (Hindi, horror, Small Tales): 19 beats on the voice's lines (storyboard.md), one camera curve (route.js) through a room and a lane in old Bengaluru.
// END = 71.1 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { ajjiPen, asleep, FACE, GO, HANDS, herLit, herPos, lips, mumAt, onSlate, SEEN, shake, slateAt, written, youAt } from './acts.js';
import { burst, cyl, M, noRay, SD, steam, V } from './base.js';
import { SIZE } from './cast.js';
import { HEADR, Person, pick, sideOf } from './folk.js';
import { CAM } from './route.js';
import { ajjiWords, bangles, fingers, lap, slate, sleeping, tear } from './things.js';
import { byHour, clamp01, curtainAt, END, EV, flood, hour, jolt, KNOCKS, lerp, sm, track, W } from './time.js';
import WORDS from './words.js';
import { NICHE, world } from './world.js';

// ================================================================ light on the faces
const LV = byHour({ in: 0.92, out: 0.82, day: 1.0 }), TINT = { in: '#ffd2a0', out: '#ffd9ac', day: '#fff0d6' }, SHADE = { in: '#5c4a86', out: '#4d5f96', day: '#a5939e' };
const mixC = (o) => { const c = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new THREE.Color(v)])), r = new THREE.Color(); return (T) => { const h = hour(T); r.setRGB(0, 0, 0); for (const k in h) { r.r += c[k].r * h[k]; r.g += c[k].g * h[k]; r.b += c[k].b * h[k]; } return `#${r.getHexString()}`; }; }, tintAt = mixC(TINT), shadeAt = mixC(SHADE);
const lightOf = (T, dir, k = 1) => ({ level: LV(T) * k, tint: tintAt(T), shade: shadeAt(T), side: sideOf(T, dir), shadeK: 0.7, rim: 0.12, rimTint: '#7f9cff' });

// ================================================================ what the lens is sharp on: [time, point]
const YOU = [0.02, 0.7, -0.05], FOCUS = [[0, [0.3, 0.6, 0.05]], [5.4, [0.35, 0.5, 0.05]], [7.4, [0.35, 0.5, 0.05]], [8.4, YOU], [10.3, YOU], [11, [0.27, 0.7, -0.1]], [13, [0.27, 0.7, -0.1]], [14.6, [0, 1.05, -2]], [15.4, [0, 1.05, -2]], [16, NICHE], [16.8, [-0.4, 1.9, -2]], [17.8, [0.5, 1.4, -5.8]], [21.2, [-0.7, 1.2, -5.8]], [23.2, [-0.7, 1.2, -5.8]], [24.2, [-0.3, 1.2, -5.5]], [25.2, [-0.3, 1.2, -5.5]], [26.5, [0, 1.3, -2.2]], [27.5, [0, 1.3, -2.2]], [28, [0.1, 1.1, -2.5]], [28.6, [0.1, 1.1, -2.5]], [30.2, [0.25, 0.7, -0.15]], [32.4, [0.25, 0.7, -0.15]], [33.6, [0.2, 0.9, -0.35]], [36.7, [0.3, 0.75, -0.3]], [37.6, [1.2, 1.2, -1.95]], [38.9, [1.2, 1.2, -1.95]], [39.7, [0.1, 0, -0.5]], [40.7, [0.1, 0, -0.6]], [41.7, [0, 0, -1.8]], [42.3, [0, 0, -1.8]], [43.2, [0.1, 0.55, -0.8]], [45.4, [0.1, 0.55, -0.8]], [46.3, [0.05, 1.05, -2]], [46.8, [0, 1.0, -1.7]], [47.4, [0, 1.0, -1.7]], [48.3, [0.85, 0.6, -1.1]], [50.2, [0.85, 0.6, -1.1]], [51.4, [1.0, 1, -1.65]], [54.5, [1.0, 1, -1.65]], [56, [1.2, 1.1, -1.85]], [59, [1.2, 1.1, -1.85]], [60, [1.2, 1.2, -2.1]], [65, [1.2, 1.2, -2.1]], [66.2, [0.6, 0.7, -1.25]], [67.4, [0.6, 0.7, -1.25]], [68, [0.83, 0.5, -1.1]], [69.1, [0.83, 0.5, -1.1]], [69.7, [-1.12, 1.62, -1.95]], [70.2, [-1.12, 1.62, -1.95]], [70.7, [0.3, 0.6, 0.05]], [END, [0.3, 0.6, 0.05]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
// [from, to] in which the framing audit looks at a person as the subject of the picture
const STAR = { you: [[0, 7.3], [8.3, 10.1], [11, 13], [30.8, 32.3], [33.7, 35.2], [43.4, 45.2], [48.6, 50.0], [51.6, 65], [66.3, 67.4], [68, 68.9]], mum: [[11, 13], [30.8, 32.2], [33.6, 36.2], [46.95, 47.3], [66.3, 67.2]], ajji: [[21.5, 22.5]], her: [[60.2, 64.9]] };
const extra = (n, T) => !(STAR[n] || []).some(([a, b]) => T >= a && T <= b);

function build(shot) {
  const from = shot.from, w = new World({ grade: 'night' }), s = w.scene, add = (o) => { s.add(o); return o; };
  w.cameraFn = (t, c) => { const T = from + t, q = CAM(T); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.05; c.far = 120; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const wd = world(w), all = {}, mk = (n, o = {}) => (all[n] = new Person(w, n, SIZE[n], o));
  mk('you', { leg: '#7a4c2f', legR: 1.7 }); mk('mum'); mk('her', { ink: '#15131b', handR: 2.0, arm: 1.2 }); mk('ajji');
  for (const [n, cols] of [['mum', ['#7a3a1c', '#e2b24a', '#7a3a1c', '#e2b24a']], ['her', ['#3a3430', '#55503f']], ['ajji', ['#c22a22', '#f4efe0', '#c22a22']]]) for (const h of all[n].hands) bangles(h, cols);
  const sl = add(slate()), aw = add(ajjiWords()), la = add(lap()), zz = add(sleeping()), fi = add(fingers()), te = add(tear()), te2 = add(tear()); aw.position.set(-0.61, 1.22, -5.955); la.position.set(0.02, 0.03, -0.02);
  const cord = add(noRay(M(cyl(0.002, 0.002, 1), SD('#c22a22')))); cord.name = 'cord'; cord.userData.flies = 'cord'; const chalk = add(noRay(M(cyl(0.0065, 0.0065, 0.05), SD('#fbfaf2', { emissive: '#ffffff', emissiveIntensity: 0.12 })))); chalk.name = 'chalk'; chalk.userData.flies = 'in a hand or on its cord'; const chalkA = add(noRay(M(cyl(0.007, 0.007, 0.06), SD('#fbfaf2', { emissive: '#ffffff', emissiveIntensity: 0.1 })))); chalkA.name = "Ajji's chalk"; chalkA.userData.flies = 'in her hand'; chalkA.userData.popOk = 'goes in with her';
  // white on two fingertips
  const whiteT = [1, 2].map((i) => { const m = noRay(M(new THREE.SphereGeometry(0.0105, 12, 10).scale(1, 1.7, 1), SD('#fffdf4', { emissive: '#fff8e4', emissiveIntensity: 0.35 }))); m.position.y = all.you.hands[1].userData.F[i].userData.len * 0.86; m.name = 'white fingertip'; m.userData.popOk = 'dipped in white water'; all.you.hands[1].userData.F[i].add(m); return m; });
  const B = (o) => { const b = add(noRay(burst(o))); b.userData.flies = b.userData.popOk = 'dust or drops'; return b; }, dust = (at, t0, n = 12, o = {}) => B({ at, t0, n, v: [0.03, 0.2], up: [-0.1, 0.25], size: [0.002, 0.0055], color: '#d8ccb0', floor: 0.01, life: 0.9, keepOff: 0.25, ...o });
  const bits = [...KNOCKS.filter((k) => k < 17 || (k > 42 && k < 53)).filter((_, i) => i % 2 === 0).map((k, i) => dust([(i % 5) * 0.2 - 0.4, 1.97, -1.97], k + 0.02, 10, { seed: i + 2 })), dust([1.34, 1.15, -2.0], EV.up + 0.02, 16, { color: '#ffffff', seed: 31 }), dust([1.34, 1.14, -1.99], EV.grip + 0.01, 26, { color: '#ffffff', seed: 33 }), B({ at: [0.02, 0.03, -0.42], t0: 40.02, n: 16, v: [0.15, 0.5], up: [0.4, 0.9], size: [0.004, 0.009], color: '#fffaf0', floor: 0.01, life: 0.6, seed: 8, keepOff: 0.2 }), B({ at: [0.3, 0.03, -0.98], t0: EV.touch, n: 10, v: [0.1, 0.3], up: [0.3, 0.6], size: [0.003, 0.007], color: '#fffaf0', floor: 0.01, life: 0.5, seed: 12, keepOff: 0.2 })];
  const chalkD = add(noRay(steam({ at: (T) => { const p = onSlate(T, -0.12 + 0.27 * written(T), -0.03, 0.02); return [p.x, p.y, p.z]; }, on: (T) => (T > EV.w0 && T < EV.w1 ? 1 : 0), n: 16, rise: -0.09, spread: 0.01, size: 0.018, life: 0.5, color: '#ffffff', opacity: 0.5, wind: [0, 0.01] }))); chalkD.userData.flies = true;
  const breath = (n, on, dy = -0.14) => { const m = add(noRay(steam({ at: () => { const q = all[n]; if (!q.ctx) return [0, -5, 0]; const h = q.card.headCenter().addScaledVector(q.ctx.toCam, 0.05).add(V(0, dy, 0)); return [h.x, h.y, h.z]; }, on, n: 12, rise: 0.03, spread: 0.012, size: 0.06, life: 0.9, color: '#eef2ff', opacity: 0.14, wind: [0.0, 0.0], seed: n.length }))); m.userData.flies = true; return m; }, puffs = (T) => (T % 1.5 < 0.5 ? 1 : 0), haze = [breath('mum', (T) => (T > 33 && T < 37.2 ? puffs(T) : 0)), breath('you', (T) => ((T > 52.6 && T < 58) ? puffs(T + 0.7) : 0))];
  const vg = vignette(w, 0.55); vg.name = 'dark edge'; vg.userData.flies = vg.userData.popOk = 'fixed to the lens'; w.dof = { focus: 2, amount: 0.3 };
  const face = (n, T) => { const f = pick(FACE[n], T); return { expr: lips(n, T) || f[1], marks: f[2] }; }, hs = Object.fromEntries(Object.keys(HANDS).map((n) => [n, HANDS[n].map((r) => (T2, c) => { c.all = all; return r(T2, c); })]));

  w.onUpdate((t) => {
    const T = from + t; w.dof.focus = focusAt(T); w.T = T; w.shelter = T > 17 && T < 30.5 ? [[-0.62, -5.9], [GO.her(T).x, GO.her(T).z], [0, -2.3]] : null; wd.step(T); const L = (k = 1) => lightOf(T, wd.key.userData.dir, k);
    const put = (n, st) => { const f = face(n, T), fr = f.marks?.fear ? tremble(T, f.marks.fear * 0.7) : { lean: 0, dx: 0 }; all[n].update(T, t, { show: true, extra: extra(n, T), ...f, hands: hs[n], light: L(), ...st, x: st.x + fr.dx, lean: (st.lean || 0) + fr.lean }); };
    // ---------------- you
    const y = youAt(T), z0 = T > 69.7 || T < 1 ? asleep(T) : 0, kick = 0.03 * Math.exp(-(((T - EV.grab - 0.06) / 0.09) ** 2)) + 0.03 * Math.exp(-(((T - EV.laugh - 0.12) / 0.09) ** 2)) + 0.02 * Math.exp(-(((T - EV.grip - 0.06) / 0.08) ** 2)), arms = T > EV.up && T < 65.5 ? shake(T, 0.004) : 0;
    put('you', { ...y, hem: 0.2, y: y.y + kick, x: y.x + arms, lean: 0.34 * z0 - 0.05 * sm(8.3, 9, T) * (1 - sm(10.25, 10.4, T)) + 0.07 * sm(10.25, 10.4, T) * (1 - sm(11, 11.6, T)) - 0.07 * sm(EV.w0 - 0.3, EV.w0, T) * (1 - sm(EV.w1, 50.4, T)) + 0.06 * sm(EV.laugh, EV.laugh + 0.1, T) * (1 - sm(64.9, 65.3, T)) + (y.feet ? 0.03 * Math.sin(T * 12) : 0) + 0.03 * sm(66.2, 66.5, T) * Math.sin(T * 11) * (1 - sm(66.8, 67.1, T)) - 0.05 * sm(67.5, 67.9, T) * (1 - sm(69.4, 69.6, T)) });
    // ---------------- mother
    const m = mumAt(T), run = T > 45.9 && T < 46.84; put('mum', { ...m, show: SEEN.mum(T), hem: true, lean: m.lean + 0.02 * jolt(T) * (T > 46.8 && T < 52.4 ? 1 : 0) + 0.02 * Math.sin(T * 9) * (T > 66.1 && T < 69 ? 1 : 0) + 0.035 * Math.sin((T - 34.5) * 6.5) * sm(34.5, 34.6, T) * (1 - sm(35.3, 35.5, T)) - (run ? 0.06 : 0), y: m.y + 0.012 * Math.abs(jolt(T)) * (T > 46.8 && T < 52.4 ? 1 : 0) });
    if (T > EV.hush - 0.1 && T < 13.1) all.mum.hands[1].userData.each([0, 1, 1, 1], 1);
    // ---------------- she
    all.her.card.group.scale.setScalar(T > 40 ? 0.95 : SIZE.her); const hp = herPos(T), hg = GO.her(T), hl = herLit(T); put('her', hp ? { show: SEEN.her(T), ...hp, arms: false, seat: true, light: { level: 0.7 * hl, tint: '#e8e2c4', shade: '#27365e', side: -0.45, shadeK: 0.42, rim: 0.2 * hl, rimTint: '#8fb0ff', under: true, cast: 0 } } : { show: SEEN.her(T), x: hg.x, z: hg.z, y: hg.bob, hem: true, feet: hg.feet, dir: hg.dir, upright: true, lean: 0.16 * sm(24.2, 24.5, T) * (1 - sm(24.85, 25.05, T)) - 0.1 * sm(24.0, 24.2, T) * (1 - sm(24.2, 24.5, T)), light: L(0.78) }); if (!hp && T > 24.0 && T < 25) all.her.hands[0].userData.each([0, 1, 1, 1], 1);
    fi.userData.step(T, onSlate(T, 0, 0).y - 1.02);
    // ---------------- Ajji
    const aj = GO.ajji(T); put('ajji', { show: SEEN.ajji(T), x: aj.x, z: aj.z, y: aj.bob + 0.025 * sm(20, 20.4, T) * (1 - sm(22.1, 22.4, T)), hem: true, feet: aj.feet, dir: aj.dir, lean: -0.05 * sm(19.9, 20.4, T) * (1 - sm(22.05, 22.3, T)), light: L(T > 22.7 ? lerp(1, 0.4, sm(22.7, 23.1, T)) : 1) }); aw.userData.last.userData.set(ajjiPen(T)); aw.visible = T > 16.5 && T < 30.5; { const h = all.ajji.hands[1]; chalkA.visible = SEEN.ajji(T) && !!h.userData.at; if (chalkA.visible) { chalkA.position.copy(h.userData.at).add(V(0.01, 0.03, -0.02)); chalkA.rotation.set(0.7, 0, -0.5); } }
    // ---------------- mother asleep, your quilt
    zz.visible = SEEN.asleep(T); zz.position.x = T < 20 ? 0.32 * sm(8.5, 9.4, T) : 0; if (zz.visible) zz.userData.step(T, KNOCKS.some((k) => T > k && T < k + 0.45)); const upQ = 0.36 * (T > 69.7 || T < 1.2 ? 1 - sm(-0.42, 0.7, T > 60 ? T - END : T) : 0) + 0.3 * sm(6.35, 6.75, T) * (1 - sm(7.7, 7.95, T)), off = T > 69.7 ? 0 : sm(7.72, 8.35, T); la.userData.set(upQ, off);
    // ---------------- the slate, its chalk on a red cord
    const q = slateAt(T); sl.position.copy(q.p); sl.quaternion.copy(q.q); sl.userData.words.userData.set(written(T)); sl.userData.smears.visible = T > EV.grip + 0.1 && T < 69.7; { const a = V(0.192, 0.122, 0.012).applyQuaternion(q.q).add(q.p), pen = sm(48.12, 48.3, T) * (1 - sm(50.12, 50.3, T)), h = all.you.hands[1].userData.at, sw = 0.03 * Math.sin((T - 50.3) * 6) * Math.exp(-Math.max(0, T - 50.3) * 0.8), hang = a.clone().add(V(sw, -0.2, 0.02)), tip = onSlate(T, -0.125 + 0.27 * written(T), 0.012 * Math.sin(T * 21) + 0.0, 0.012); const c = hang.clone().lerp(h ? tip.clone().lerp(h, 0.35) : hang, pen); chalk.visible = cord.visible = T > EV.slate - 0.05 && T < 69.7; chalk.position.copy(c); const dir = pen > 0.5 && h ? h.clone().sub(tip).normalize() : V(0, 1, 0); chalk.quaternion.setFromUnitVectors(V(0, 1, 0), dir); const e = c.clone().addScaledVector(dir, 0.022), d = e.distanceTo(a); cord.position.copy(a).lerp(e, 0.5); cord.quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().sub(a).normalize()); cord.scale.set(1, d, 1); }
    whiteT.forEach((o) => { o.visible = T > EV.touch && T < 47.0; });
    te.userData.set(all.you, T > 29 && T < 34 ? sm(W(117), 32.6, T) : T > 65.9 && T < 67.3 ? sm(66.0, 66.6, T) : 0); te2.userData.set(all.you, T > 65.9 && T < 67.3 ? sm(66.15, 66.8, T) : 0, -1);
    for (const o of [...bits, chalkD, ...haze]) o.userData.step(T, w);
  });
  rooms(w); checks(w, shot, all, { sl, fi, zz }); return w;
}
/** A house is drawn as one mesh per material, so the lens is always "inside" its outer box: those are marked as rooms, and a stricter test takes over (the nearest thing on both sides must not be the BACK of a surface). */
function rooms(w) {
  const all = [], bx = new THREE.Box3(), z = V(0, 0, 0); w.scene.updateMatrixWorld(true);
  w.scene.traverse((o) => { if (!o.isMesh || !o.geometry || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent) return; bx.setFromObject(o).getSize(z); if (Math.max(z.x, z.z) > 1.6) { o.userData.openings = true; if (o.raycast === THREE.Mesh.prototype.raycast) all.push(o); } });
  const ray = new THREE.Raycaster(), n = V(0, 0, 0);
  w.insideWall = (p) => { const back = (d) => { const old = all.map((o) => o.material.side); all.forEach((o) => { o.material.side = THREE.DoubleSide; }); ray.set(p, d); ray.far = 1.2; const h = all.flatMap((o) => { const r = []; THREE.Mesh.prototype.raycast.call(o, ray, r); return r; }).sort((a, b) => a.distance - b.distance)[0]; all.forEach((o, i) => { o.material.side = old[i]; }); return !!h && n.copy(h.face.normal).transformDirection(h.object.matrixWorld).dot(d) > 0; }; return [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].some((d) => back(d) && back(d.clone().negate())); }; w.roomParts = all.length;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, A, o) {
  const f = shot.from, L = []; w.asserts = L; const put = (name, a, b, fn) => { if (f < b && shot.to > a) L.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || fn(T); } }); }, near = (p, q, d) => p.distanceTo(q) < d, H = (n, i) => A[n].hands[i].userData.at;
  put('mother holds your wrist', EV.grab + 0.03, 13.2, () => near(H('mum', 0), H('you', 1), 0.09)); put('mother holds your hand', 33.4, 38.8, () => near(H('mum', 1), H('you', 0), 0.1)); put('both hands on the slate at the bars', EV.up + 0.06, 65.2, () => near(H('you', 0), o.sl.position, 0.25) && near(H('you', 1), o.sl.position, 0.2)); put('the slate is in your hand', EV.slate + 0.1, 69.5, () => near(H('you', 0), o.sl.position, 0.26)); put('her fingers are on the slate', EV.grip + 0.1, 64.6, () => o.fi.userData.tips.every((p) => near(p, o.sl.position, 0.25)));
  put('no face at the window before "slowly she reads"', 0, 59.0, (T) => !A.her.card.group.visible || T < 30.3); put('from behind she has no face', 22, 30.3, () => A.her.card.expr === 'back'); put('one mother only', 0, END, () => !(o.zz.visible && A.mum.card.group.visible)); put('the lens is never inside a wall', 0, END, (T) => !w.insideWall(V(...CAM(T).p))); put('that test finds a point that is inside the wall', 0, END, () => w.roomParts > 0 && w.insideWall(V(-1.6, 1.2, -2.13))); put('the word is on the slate before it goes up', 50.1, 69.5, (T) => written(T) === 1); put('dry floor in the first and the last second', 0, 33, (T) => flood(T) < 0.001 || T > 33);
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); } function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); } function b10(s) { return build(s); }
function b11(s) { return build(s); } function b12(s) { return build(s); } function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); } function b18(s) { return build(s); } function b19(s) { return build(s); }
const LINES = [0, 17, 26, 39, 49, 60, 83, 94, 108, 123, 134, 149, 164, 175, 181, 197, 201, 215, 231], B2 = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17, b18, b19];
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B2[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
void clamp01; void curtainAt; void HEADR; void GO;
