// "Tuition Ma'am Checked Tomorrow's Homework" (Hindi, horror, Small Tales): 17 beats on the voice's lines (storyboard.md), one camera curve (route.js) through two houses in one lane.
// END = 65 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { burst, noRay, steam, V } from './base.js';
import { BACK, COPY, DESKX, DESKZ, FACE, GO, HANDS, IRON, KIDS, lips, P, pencilTip, redTip, seatY, SEEN, SITS, SW, turned, XA, XB, ZS } from './acts.js';
import { CAST, SIZE } from './cast.js';
import { HEADR, Person, pick, sideOf } from './folk.js';
import { CAM } from './route.js';
import { copy, iron, muffler, pen, prints, rollMat, shirt, shoes, spider, web } from './things.js';
import { inkAt } from './tex.js';
import { byHour, clamp01, END, EV, lerp, sm, track } from './time.js';
import WORDS from './words.js';
import { world } from './world.js';
// ================================================================ light on the faces: the hour, and whether they stand in a lamp-lit room or in the lane
const mix = (o) => { const c = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new THREE.Color(v)])), r = new THREE.Color(); return (h) => { r.setRGB(0, 0, 0); for (const k in h) { r.r += c[k].r * h[k]; r.g += c[k].g * h[k]; r.b += c[k].b * h[k]; } return `#${r.getHexString()}`; }; };
const TINT = mix({ in: '#ffe0b0', eve: '#c6cdf0', day: '#fff0d8', dim: '#ffd2a0', nt: '#b9c8f4' }), SHADE = mix({ in: '#8a5f72', eve: '#5a639c', day: '#a48f96', dim: '#5f5078', nt: '#46568e' }), LEV = { in: 0.97, eve: 0.86, day: 1.03, dim: 0.84, nt: 0.84 };
const lightOf = (T, h, x, z, dir) => { const inside = sm(-1.9, -3.2, z), q = { in: h.eve * inside, eve: h.eve * (1 - inside), day: h.day, dim: (h.dim + h.nt * inside) * 1, nt: h.nt * (1 - inside) }; let l = 0; for (const k in q) l += q[k] * LEV[k]; return { level: l, tint: TINT(q), shade: SHADE(q), side: sideOf(T, dir), shadeK: 0.7, rim: 0.12 + 0.16 * h.nt + 0.1 * h.eve, rimTint: h.nt + h.eve > 0.5 ? '#8fa6ff' : '#ffc890' }; void x; };
// ================================================================ what the lens is sharp on
const FOCUS = [[0, [0.05, 0.34, -4.42]], [2.3, [0.05, 0.34, -4.42]], [3.2, [0.25, 0.6, -5.6]], [4.2, [0.25, 0.8, -5.6]], [5.0, [0, 1.6, -6.17]], [13.1, [0, 1.3, -6.17]], [13.6, [0.38, 0.95, -5.66]], [14.4, [0.38, 0.95, -5.66]], [15.1, [0.5, 0.8, 0.6]], [15.9, [-2.4, 0.8, 0.3]], [16.5, [0.1, 0.06, -2]], [17.9, [0.2, 0.3, -2.2]], [19.2, [0.1, 1.0, -2.7]], [22.5, [0.1, 1.0, -2.7]], [23.4, [3.4, 0.9, -0.6]], [24.6, [1.4, 0.9, -0.8]], [25.5, [0.3, 0.9, -2.3]], [26.9, [0.3, 0.7, -2.2]], [27.9, [2.6, 0.95, -1.7]], [30.8, [2.6, 0.95, -1.7]], [32, [4.0, 0.9, -1.0]], [33.1, [5, 0.1, -1.95]], [34.7, [5, 0.2, -1.95]], [35.4, [5.4, 1, -2.5]], [36.6, [5.6, 1, -2.4]], [38, [5.2, 0.6, -4.55]], [39.4, [5.3, 0.5, -4.6]], [40.1, [5.53, 0.28, -4.75]], [41.4, [5.53, 0.28, -4.75]], [42.4, [6.5, 0.4, -4.7]], [43.8, P2(P.maamB)], [45.3, P2(P.maamB)], [46.2, [6.7, 0.9, -5]], [49.7, [6.6, 0.8, -4.95]], [50.8, [6.2, 0.9, -3.6]], [51.5, [5.4, 0.4, -2.2]], [53, [5.4, 0.3, -2.1]], [54.4, [5.6, 0.08, -1.95]], [55.2, [6.4, 0.7, -4.3]], [56.1, [6.97, 0.28, -4.75]], [57, [6.97, 0.28, -4.75]], [57.6, [6.55, 0.65, -4.5]], [58.3, [6.55, 0.65, -4.5]], [59.1, [5.62, 1, -2.2]], [60.8, [5.62, 1, -2.2]], [61.6, [1.6, 0.9, -1]], [62.8, [0.2, 0.1, -2]], [63.6, [0.4, 0.6, -5.4]], [64.3, [0.05, 0.34, -4.42]], [65, [0.05, 0.34, -4.42]]];
function P2(p) { return [p[0], 1, p[1]]; }
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
// the seconds in which the framing audit looks at each person: when the beat is about them and they are meant to be whole
const STAR = { you: [[3.0, 3.6], [13.8, 14.2], [18.1, 22.2], [25.6, 26.8], [28.3, 30.5], [33.4, 34.4], [46.3, 49.4], [51.6, 53.2], [57.75, 58.15]], maam: [[19.6, 22.2], [43.9, 49.4]], press: [[28.1, 30.5]], maa: [[35.5, 36.5], [59.3, 60.6]], k2: [[38.0, 38.9]] };
const extra = (n, T) => !(STAR[n] || []).some(([a, b]) => T >= a && T <= b);

// ================================================================ the whole lane, at any film time
function build(shot) {
  const from = shot.from, w = new World({ grade: 'night' }), s = w.scene, add = (o) => { s.add(o); return o; };
  w.cameraFn = (t, c) => { const q = CAM(from + t); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 420; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const wd = world(w), m = wd.mats, all = {}, mk = (n, o = {}) => (all[n] = new Person(w, n, SIZE[n], o));
  mk('you', { leg: '#27345c', legR: 3.1, shoe: '#f4f2ea', lace: '#d8202c' }); mk('maam'); mk('maa', { shoe: '#7a4a3a' }); mk('press', { shoe: '#5a4a3a' }); for (const n of ['k1', 'k2', 'k3', 'newkid']) mk(n); mk('p1', { leg: '#39345a', legR: 3.1, shoe: '#d86a9a' }); mk('p2', { leg: '#5a4a3c', legR: 3.1, shoe: '#2a2a30' });
  // ---- copies and desks
  const cp = add(copy('your copy')), KC = { k1: { year: '5-8-1978' }, k2: { year: '13-1-1992' }, k3: { year: '9-12-2006' } }, kc = {}, kd = {}, kp = {}; cp.userData.popOk = 'a page being written';
  for (const n of ['k1', 'k2', 'k3']) { kc[n] = add(copy(`${n} copy`, { old: true, ...KC[n] })); kd[n] = wd.desk(0, 0, false); kp[n] = add(pen(`${n} pencil`, '', true)); } const d4 = wd.desk(P.mat4[0] + DESKX + 0.1, DESKZ, false), p4 = add(pen('your pencil', '', true)), rp = add(pen('red pen', '#d8141e'));
  // ---- the shoes, the cobweb, the spider, prints in the dust
  const row = ['brown', 'red', 'blue', 'white'].map((k, i) => add(shoes(k, i < 3 ? 0.42 : 0))), yoursOld = add(shoes('white', 0.38)), wA = add(web(XA[0] - 0.17, XA[2] + 0.17, ZS, XA.slice(0, 3), 1)), wB = add(web(XB[0] - 0.17, XB[2] + 0.17, ZS, XB.slice(0, 3), 1)), w4A = add(web(XA[2] - 0.08, XA[3] + 0.17, ZS, XA.slice(2), 4)), w4B = add(web(XB[2] - 0.08, XB[3] + 0.17, ZS, XB.slice(2), 4)), sp = add(spider()), pr = add(prints(XA.slice(0, 3), ZS));
  for (const o of [...row, yoursOld]) o.traverse((q) => { q.userData.popOk = 'the shoes: they change places while nobody looks'; });
  // ---- the cart: shirt, coal iron, steam; the mat; the muffler
  const ir = add(iron()), sh = add(shirt()); sh.position.set(2.94, 0.741, -1.33); const mat = add(rollMat(m.dA.map)); mat.position.set(P.mat4[0], 0, -4.68); const muf = add(muffler());
  const st = add(noRay(steam({ at: (T) => { const p = IRON(T); return [p.x, p.y + 0.04, p.z]; }, on: (T) => (T > 26 && T < 28.3 ? 1 : T > 61 && T < 62.5 ? 0.4 : 0), n: 22, rise: 0.55, spread: 0.1, size: 0.17, life: 1.2, color: '#ffffff', opacity: 0.3, wind: [0.06, 0.02] })));
  const dust = [[33.0, [4.6, 0.03, -1.7]], [25.45, [0.5, 0.03, -2.1]], [EV.mat1, [P.mat4[0], 0.03, -3.85]]].map(([t0, at]) => add(noRay(steam({ at: () => at, on: (T) => (T > t0 && T < t0 + 0.22 ? 1 : 0), n: 14, rise: 0.16, spread: 0.34, size: 0.2, life: 1.0, color: '#d8bf9c', opacity: 0.26, wind: [0.03, 0.03] }))));
  const drops = add(noRay(burst({ at: () => { const c = COPY(EV.crossE).p; return [c.x, c.y - 0.1, c.z + 0.02]; }, t0: EV.crossE, n: 7, v: [0.03, 0.12], up: [0.05, 0.2], size: [0.003, 0.006], color: '#c4101e', floor: 0.012, seed: 4, life: 1.1, keepOff: 0.1 }))); drops.userData.flies = true;
  // from the bright lane the unlit room is only dark; as we step in, the eye gets used to it
  const veil = add(noRay(new THREE.Mesh(new THREE.PlaneGeometry(1.34, 2.05), new THREE.MeshBasicMaterial({ color: '#120d18', transparent: true, opacity: 0.9, depthWrite: false, fog: false, side: THREE.DoubleSide })))); veil.position.set(5.4, 1.0, -2.93); veil.renderOrder = 3; veil.name = 'dark doorway'; veil.userData.flies = veil.userData.popOk = 'the dark of the room';
  const vg = vignette(w, 0.5); for (const q of [wA, wB, w4A, w4B, sp]) q.traverse((o) => { o.userData.openings = true; }); mat.traverse((o) => { o.userData.popOk = 'it unrolls'; }); vg.name = 'dark edge'; vg.userData.flies = vg.userData.popOk = 'fixed to the lens'; w.dof = { focus: 2, amount: 0.3 };
  const face = (n, T) => { const f = pick(FACE[n], T); return { expr: lips(n, T) || f[1], marks: f[2] }; }, hs = Object.fromEntries(Object.keys(HANDS).map((n) => [n, HANDS[n].map((r) => (T2, c) => { c.all = all; return r(T2, c); })]));
  const place = (o, p, q) => { o.position.copy(p); if (q) o.quaternion.copy(q); o.updateMatrixWorld(true); }, up = V(0, 1, 0), aim = (o, tip, grip, col = 1) => { o.position.copy(tip); const d = grip.clone().sub(tip); o.quaternion.setFromUnitVectors(up, d.lengthSq() > 1e-7 ? d.normalize() : up); void col; };
  const FL = new THREE.Quaternion().setFromEuler(new THREE.Euler(-(Math.PI / 2 - 0.32), 0, 0));

  w.onUpdate((t) => {
    const T = from + t; w.T = T; w.dof.focus = focusAt(T); const close = clamp01((1.3 - w.dof.focus) / 0.6); w.dof.amount = 0.3 * (1 - 0.55 * close); wd.step(T); const h = wd.weights(T); cp.userData.glow(0.2 - 0.17 * (h.dim + h.nt)); const dir = wd.key.userData.dir, day2 = T > EV.day2 && T < SW, end = T >= SW;
    const put = (n, st2) => { const f = face(n, T), fr = f.marks?.fear ? tremble(T, f.marks.fear * 0.7) : { lean: 0, dx: 0 }; all[n].update(T, t, { show: true, extra: extra(n, T), ...f, hands: hs[n], light: lightOf(T, h, st2.x, st2.z, dir), ...st2, x: st2.x + fr.dx, lean: (st2.lean || 0) + fr.lean }); };
    // a turn on the spot: the card narrows and widens again over two frames
    const flip = (ts) => ts.reduce((a, q) => a * Math.max(0.3, Math.min(1, Math.abs(T - q) / 0.055)), 1);
    // ---------------- copies first (hands hold on to them)
    { const c = COPY(T); place(cp, c.p, c.q); cp.userData.set(inkAt(T)); }
    for (const n of ['k1', 'k2', 'k3']) { const [x, z] = end ? BACK[n] : KIDS[n], dz = DESKZ + 4.55, s1 = end ? 1 : -1; kd[n].visible = kc[n].visible = kp[n].visible = all[n].card.group.visible = SEEN.kids(T); kd[n].position.set(x + (end ? 0.05 : DESKX), 0, z - dz * s1 * (end ? 1.6 : 1)); kd[n].rotation.y = 0; place(kc[n], V(x + (end ? 0.12 : 0.38), 0.262, z - dz * s1 * (end ? 1.6 : 1) + 0.01), FL); kc[n].userData.set(n === 'k2' ? { y: +clamp01((T - 39.75) / 1.0).toFixed(3) } : { y: 1 }); const o = all[n]; o.deskAt = [kd[n].position.x + 0.05, 0.25, kd[n].position.z]; const ph = { k1: 0.0, k2: 0, k3: 0 }[n], stop = T > 49.2 && T < 54.9; o.pageAt = (T2) => { const q = stop ? 49.2 : T2; const wr = n === 'k2' && !end ? sm(39.42, 39.74, T2) * (1 - sm(40.78, 41.1, T2)) : 0; return kc[n].userData.at(lerp(330 + 210 * Math.sin(q * 1.6 + ph), 90 + 560 * clamp01((T2 - 39.75) / 1.0), wr), lerp(860 + 24 * Math.sin(q * 15.7 + ph), 140 + 34 * Math.sin(q * 21), wr), 0.004 + 0.03 * 4 * wr * (1 - wr)); }; }
    all.you.deskAt = end ? [BACK.you[0] + 0.05, 0.25, BACK.you[1] + 0.33] : null; all.you.pageAt = end ? (T2) => V(BACK.you[0] + 0.1 + 0.04 * Math.sin(T2 * 1.6), 0.29, BACK.you[1] + 0.36) : null; d4.visible = T > EV.day2; d4.position.set(end ? BACK.you[0] + 0.05 : P.mat4[0] + DESKX + 0.1, 0, end ? BACK.you[1] + 0.33 : DESKZ);
    // ---------------- you
    { const g = GO.you(T), sit = SITS.you(T), back = turned('you', T), jolt = 0.03 * Math.exp(-(((T - 13.36) / 0.07) ** 2)) + 0.035 * Math.exp(-(((T - 19.3) / 0.07) ** 2)) + 0.03 * Math.exp(-(((T - 33.1) / 0.08) ** 2)) + 0.03 * Math.exp(-(((T - 51.45) / 0.08) ** 2)), run = 0.07 * (sm(23.1, 23.3, T) * (1 - sm(25.2, 25.5, T)) + sm(31.1, 31.35, T) * (1 - sm(32.7, 33.05, T)) + sm(50.0, 50.2, T) * (1 - sm(51.1, 51.4, T))), brake = 0.09 * Math.exp(-(((T - 33.12) / 0.14) ** 2)) + 0.08 * Math.exp(-(((T - 51.5) / 0.14) ** 2)), rattle = 0.016 * Math.sin(T * 41) * sm(25.58, 25.65, T) * (1 - sm(26.05, 26.15, T)), dusty = end || T > EV.turns - 0.5 && T < SW, seated = sit > 0.45 || end;
      put('you', { x: g.x + rattle, z: g.z, y: end ? seatY(0.14, SIZE.you) : sit > 0 ? seatY(0.14, SIZE.you) * sm(0, 1, sit) + jolt : g.bob + jolt, seat: seated, look: dusty ? 'youDust' : seated ? 'youSit' : 'you', feet: g.feet, dir: g.dir, flip: flip([4.2, 13.32, 36.35, 38.3, 54.2, EV.turns + 0.02]), lean: -run + brake + 0.012 * Math.sin(T * 1.5) + (back && T > 8 && T < 9 ? 0.02 : 0) + (T > 55.9 && T < 57.2 ? -0.05 : 0) }); void back;
      all.you.legs.userData.bare(T > 36.28); }
    // ---------------- Ma'am
    { const g = GO.maam(T), sit = SITS.maam(T), low = T < 5.6 || end, kn = !low && sit > 0; put('maam', { x: g.x, z: g.z, y: low ? seatY(0.15, SIZE.maam) + 0.004 * Math.sin(T * 9) * (T < 2.9 ? 1 : 0) : g.bob - 0.42 * sit, seat: low || kn, look: low ? 'maamSit' : 'maam', hem: true, feet: g.feet, dir: g.dir, lean: 0.03 * Math.sin(T * 0.9) + (T > 19.8 && T < 22.4 ? 0.03 : 0) - (kn ? 0.08 * sit : 0) }); }
    { const g = GO.maa(T), laugh = T > 34.9 && T < 36.8 ? 0.012 * Math.abs(Math.sin(T * 8.5)) : 0; put('maa', { show: SEEN.maa(T), x: g.x, z: g.z, y: g.bob + laugh, feet: g.feet, dir: g.dir, hem: true, lean: 0.02 * Math.sin(T * 1.7) }); }
    put('press', { show: SEEN.press(T), x: P.press[0], z: P.press[1], hem: true, lean: 0.03 * Math.sin(T * 3.1) * (T < 28.2 ? 1 : 0.2) });
    for (const n of ['k1', 'k2', 'k3']) { const [x, z] = end ? BACK[n] : KIDS[n]; put(n, { show: SEEN.kids(T), x: x - (n === 'k2' && !end ? 0.03 : 0), z, y: seatY(0.14, SIZE[n]), seat: true, hem: true, lean: 0.018 * Math.sin(T * 1.6) * (T > 49.2 && T < 54.9 ? 0 : 1) }); }
    for (const n of ['p1', 'p2']) { const g = GO[n](T), sit = SITS.p(T); put(n, { show: SEEN.pupils(T), x: g.x, z: g.z, y: sit > 0 ? seatY(0.13, SIZE[n]) * sit : g.bob, seat: sit > 0.45, look: n, feet: g.feet, dir: g.dir, lean: T < 3 ? 0.04 * Math.sin(T * 6 + (n === 'p1' ? 0 : 2)) : 0 }); }
    put('newkid', { show: SEEN.newkid(T), x: P.newkid[0], z: P.newkid[1], y: seatY(0.14, SIZE.newkid) + 0.006 * Math.abs(Math.sin(T * 5)), seat: true, lean: 0.03 * Math.sin(T * 2.4) });
    // the lintel's shadow would draw a hard line across a forehead in the doorway
    for (const [n, on] of [['maam', true], ['you', T > 16 && T < EV.day2 || T > 36 && T < SW], ['maa', true]]) all[n].card.mesh.receiveShadow = !on;
    // ---------------- pens: the tip where the ink is, the body in the fist
    const tipY = (o, hd, tilt) => { const a = hd.userData.at; if (!a) return; o.position.copy(a).add(tilt[0]); o.quaternion.setFromUnitVectors(up, tilt[1].clone().normalize()); }, mh = all.maam.hands, yh = all.you.hands;
    if (T < 3.0 || T > EV.date0 - 0.05) aim(rp, redTip(T), mh[1].userData.at.clone().add(V(0.012, 0.03, 0.02))); else if (T < 5.7 || end) tipY(rp, mh[1], [V(-0.03, -0.09, 0.03), V(0.25, 1, 0.1)]); else { const showT = sm(EV.shows - 0.3, EV.shows + 0.1, T) * (1 - sm(50.0, 50.3, T)); tipY(rp, mh[0], [V(-0.02, -0.075, 0.05).lerp(V(0.1, 0.035, 0.03), showT), V(0.2, 1, 0.12).lerp(V(-1, -0.35, 0.1), showT)]); }
    p4.visible = (T > 9.05 && T < EV.day2) || T > 50.9; if (T > 50.9 && T < 56.02) { p4.position.set(P.mat4[0] + 0.25, 0.262, DESKZ + 0.05); p4.quaternion.setFromEuler(new THREE.Euler(-1.25, 0, 0.12)); } else if (T > EV.pen0 && T < 11.25) aim(p4, pencilTip(T), yh[1].userData.at.clone().add(V(0.012, -0.004, 0.012))); else tipY(p4, yh[1], [V(-0.02, -0.06, 0.03), V(0.25, 1, 0.15)]); for (const n of ['k1', 'k2', 'k3']) if (kp[n].visible) aim(kp[n], all[n].pageAt(T), all[n].hands[1].userData.at.clone().add(V(0.012, 0.016, 0.01)));
    // ---------------- shoes and webs
    const atB = day2; row.forEach((o, i) => { const x = atB ? XB[i] : XA[i]; o.position.set(x, 0.004, ZS); o.visible = i < 3 ? true : atB && T > 36.28 && T < 50.9; }); const old4 = (T >= 50.9 && T < SW) || end; yoursOld.visible = old4; yoursOld.position.set(end ? XA[3] : XB[3], 0.004, ZS); const blow = atB ? 0.9 * Math.exp(-Math.max(0, T - 33) * 1.6) * (T > 33 ? 1 : 0) : 0; wA.visible = !atB; wB.visible = atB; w4A.visible = end; w4B.visible = T >= 50.9 && T < SW; for (const q of [wA, wB, w4A, w4B]) if (q.visible) q.userData.step(T, blow, q === w4A || q === w4B ? 0.62 : 1);
    { const X = atB ? XB : XA, a = T < 30 ? sm(16.9, 18.0, T) : sm(53.5, 54.7, T), x0 = T < 30 ? X[1] - 0.07 : X[2] + 0.02, x1 = T < 30 ? X[1] + 0.1 : X[3] - 0.05, x = lerp(x0, x1, a), moving = a > 0.01 && a < 0.99, hump = (xs) => 0.142 * Math.exp(-(((x - xs) / 0.115) ** 4)); sp.position.set(x, 0.012 + Math.max(0.062 + 0.02 * Math.sin(x * 9), ...X.map(hump)), ZS + 0.01); sp.rotation.y = Math.PI / 2; sp.userData.step(T, moving); }
    pr.visible = T > EV.day2 && T < SW;
    // ---------------- cart, mat, muffler
    ir.position.copy(IRON(T)); ir.rotation.set(0, Math.PI / 2 + 0.2, 0); veil.material.opacity = 0.9 * (T > EV.day2 ? 1 - sm(37.0, 38.1, T) : 0); veil.visible = veil.material.opacity > 0.01; const cart = T > EV.day2; ir.visible = sh.visible = cart; mat.visible = T > EV.day2 && T < SW; mat.userData.set(sm(EV.mat0, EV.mat1, T)); muf.visible = end; { const a = all.maa.hands[1].userData; if (end && a.at && a.pts) { muf.position.copy(a.pts[5]); muf.quaternion.copy(all.maa.card.group.quaternion); } }
    for (const o of [st, ...dust, drops]) o.userData.step(T, w);
  });
  rooms(w); checks(w, shot, all, { cp, rp, ir, row }); return w;
}
/** Whole houses are drawn as one mesh per material, so the lens is always "inside" their outer box. They are marked as rooms with openings; route_check.mjs tests walls and door leaves, and this test asks whether the lens is inside anything solid. */
function rooms(w) {
  const all = [], bx = new THREE.Box3(), z = V(0, 0, 0); w.scene.updateMatrixWorld(true);
  w.scene.traverse((o) => { if (!o.isMesh || !o.geometry || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent) return; bx.setFromObject(o).getSize(z); if (Math.max(z.x, z.z) > 2.5) { o.userData.openings = true; all.push(o); } });
  const ray = new THREE.Raycaster(), n = V(0, 0, 0);
  w.insideWall = (p) => { const back = (d) => { const old = all.map((o) => o.material.side); all.forEach((o) => { o.material.side = THREE.DoubleSide; }); ray.set(p, d); ray.far = 1.2; const h = all.flatMap((o) => { const r = []; THREE.Mesh.prototype.raycast.call(o, ray, r); return r; }).sort((a, b) => a.distance - b.distance)[0]; all.forEach((o, i) => { o.material.side = old[i]; }); return !!h && n.copy(h.face.normal).transformDirection(h.object.matrixWorld).dot(d) > 0; }; return [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].some((d) => back(d) && back(d.clone().negate())); };
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, A, o) {
  const f = shot.from, L = []; w.asserts = L; const put = (name, a, b, fn) => { if (f < b && shot.to > a) L.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || fn(T); } }); }, near = (p, q, d) => p.distanceTo(q) < d;
  put('her pen is on the page', 0, 2.8, () => near(o.rp.position, o.cp.position, 0.26)); put('you hold the copy', EV.take + 0.1, 5.4, () => near(A.you.hands[0].userData.at, o.cp.position, 0.26)); put('the copy is in your hand', 13.6, 47, () => near(A.you.hands[0].userData.at, o.cp.position, 0.27)); put('Ma\'am holds the copy', 47.8, 50, () => near(A.maam.hands[1].userData.at, o.cp.position, 0.27)); put('your hand is on the lock', EV.lock + 0.05, 26.1, () => near(A.you.hands[1].userData.at, V(0.07, 0.93, -2.63), 0.12)); put('his hand is on the iron', 27, 28.4, () => near(A.press.hands[1].userData.at, o.ir.position, 0.2));
  put('your shoes are not in the row before you leave them', 23.4, 36.2, () => !o.row[3].visible); put('nobody sits in your room before she has come', 0, 23, () => !A.k1.card.group.visible); put('the lens is never inside a wall', 0, END, (T) => !w.insideWall(V(...CAM(T).p))); void HEADR; void byHour; void CAST;
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); } function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); }
function b10(s) { return build(s); } function b11(s) { return build(s); } function b12(s) { return build(s); } function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); }
const LINES = [0, 15, 33, 49, 64, 69, 81, 100, 116, 128, 137, 154, 167, 184, 200, 212, 223], B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17];
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
