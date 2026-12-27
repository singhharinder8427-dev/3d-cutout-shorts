// "Seven Children, Six Chairs" (Hindi, horror, Small Tales): 16 beats on the voice's lines (storyboard.md), one room, one lens (route.js), one timeline (time.js, acts.js).
// END = 64.1 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { M, noRay, SD, steam, V } from './base.js';
import { chairAt, faceOf, handsOf } from './acts.js';
import { HIPY, Person } from './folk.js';
import { oldChair, PLAYER, plasticChair, room, SWITCH, PHOTO } from './room.js';
import { CAM } from './route.js';
import { AGAIN, CARRY, CH, dark, END, EV, KIDS, lerp, loop, SEAT, she, sit, SIZE, sm, state, track, W } from './time.js';
import WORDS from './words.js';

/** who each moment is about: the framing checks judge these, everyone else is passing or in the background */
const STARS = [[2.45, 3.2, 'you pinky golu meenu jassi chhotu tara'], [4.3, 5.9, 'you'], [7.4, 9.2, 'bhaiya'], [10.5, 14.8, 'golu meenu'], [21.3, 21.9, 'you golu'], [27.7, 28.6, 'jassi chhotu'], [30.0, 31.4, 'chhotu you'], [33.95, 34.7, 'you'], [35.2, 35.7, 'tara pinky you'], [37.4, 38.4, 'you'], [40.9, 41.2, 'you'], [42.8, 43.4, 'you'], [46.9, 53.0, 'you'], [58.9, 60.7, 'you'], [61.85, 62.4, 'bhaiya']];
const star = (who, T) => STARS.some(([a, b, l]) => T >= a && T <= b && l.split(' ').includes(who));
/** what the lens is sharp on */
const FOCUS = [[0, [0, 0.8, 0.3]], [3.4, [0, 0.8, 0.4]], [4.2, [-0.94, 0.8, 0.4]], [6.0, [-0.94, 0.8, 0.4]], [7.2, [-1.8, 1.3, -1.8]], [9.3, [-1.8, 1.3, -1.8]], [10.3, [0, 0.9, 0.5]], [17.6, [0, 0.4, 0.55]], [18.4, [0, 0.8, 0.2]], [19.3, [1.3, 0.9, -2.0]], [20.2, [0, 0.8, 0.2]], [21.6, [-0.6, 0.8, 0.45]], [24.5, [-0.2, 0.8, 0.45]], [27.6, [0, 0.8, 0.5]], [29.4, [0.65, 0.8, 0.45]], [31.5, [0.65, 0.8, 0.45]], [32.4, [0, 0.8, -0.2]], [34, [0.45, 0.7, 0.45]], [36, [0.3, 0.7, 0.45]], [37.2, [-0.5, 0.9, 0.8]], [38.6, [-0.7, 1.1, 0]], [39.6, [1.86, 0.85, -0.5]], [40.6, [0, 0.8, 1]], [43, [0, 0.7, 0.7]], [52.6, [0.1, 0.8, 0.6]], [54.2, [-1.0, 1.7, -2.3]], [57.6, [-1.0, 1.7, -2.3]], [58.6, [0.1, 0.8, 0.65]], [60.9, [0.1, 0.8, 0.65]], [61.8, [-1.6, 0.9, -2.05]], [62.7, [-1.6, 0.9, -2.05]], [END, [0, 0.8, 0.3]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
/** hits: chairs taken at a dive, felt as one small shudder of the lens */
const A0 = new THREE.Color(), B0 = new THREE.Color(), mix = (a, b, k) => `#${A0.set(a).lerp(B0.set(b), k).getHexString()}`;

function world() {
  const w = new World({ grade: 'interior' }), s = w.scene, add = (o) => { s.add(o); return o; }; const rm = room(w);
  w.cameraFn = (T, c) => { const q = CAM(T); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 60; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const P = {}; for (const k of [...KIDS, 'bhaiya', 'girl']) P[k] = new Person(w, k);
  const chairs = { O: add(oldChair()) }; ['#d8342c', '#e8b41e', '#2f7dc0', '#f1ede2', '#3a9a5a'].forEach((col, i) => { const k = 'abcde'[i]; chairs[k] = add(plasticChair(col, k)); });
  const shades = {}; for (const k in chairs) { const m = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.27, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120608', transparent: true, opacity: 0.32, depthWrite: false }))); m.position.y = 0.008; m.name = 'chair shade'; m.userData.popOk = m.userData.flies = 'a soft shadow'; shades[k] = add(m); }
  const vg = vignette(w, 0.3); vg.name = 'vignette'; vg.userData.popOk = vg.userData.flies = 'dark edges of the picture'; w.dof = { focus: 3, amount: 0.34 };
  // the creases her arms press into your suit: they stay in the light
  const crease = [0, 1].map((i) => { const o = noRay(M(new THREE.TorusGeometry(0.1, 0.004, 6, 24, Math.PI * 0.8).rotateZ(-Math.PI * 0.9).scale(1, 0.3, 1), SD('#54779a', { roughness: 1 }), false, false)); o.name = 'crease'; o.userData.flies = o.userData.popOk = 'part of the suit'; return add(o); }); void crease;

  // ================================================================ hands that belong to one person only
  const swP = V(SWITCH[0] - 0.05, SWITCH[1] + 0.055, SWITCH[2] + 0.05), key = (i) => V(PLAYER[0] - 0.08 + i * 0.032, PLAYER[1] + 0.262, PLAYER[2] + 0.03), ONE = [0, 1, 1, 1], lhand = { p: [-0.2, 0.74, 0.05], curl: 0.9 };
  const press = (T, t0) => 0.025 * (1 - Math.exp(-(((T - t0) / 0.09) ** 2)));
  const OWN = {
    bhaiya: { switch: (T) => [lhand, { w: swP.clone().add(V(0.0, -0.045, 0.03)), each: ONE, f: V(0.1, 0.85, -0.5), far: true }], keyStop: (T) => [lhand, { w: key(1).add(V(-0.02, 0.05 + press(T, EV.stop), 0.03)), each: ONE, f: V(0.2, -0.9, -0.35), far: true }], keyPlay: (T) => [lhand, { w: key(2).add(V(-0.02, 0.05 + press(T, 23.3), 0.03)), each: ONE, f: V(0.2, -0.9, -0.35), far: true }], wristsB: (T) => [{ p: [-0.28, 1.05, 0.13], curl: 0.03, f: V(0, 1, 0) }, { p: [0.28, 1.05, 0.13], curl: 0.03, f: V(0, 1, 0) }] },
    chhotu: { tug: (T) => { const q = P.you.at(-0.17, 0.82, 0.05); return [{ p: [-0.18, 0.72, 0.08], curl: 0.6 }, { w: q.add(V(0.012 * Math.sin(T * 12), -0.01, 0)), curl: 0.9 }]; } },
    girl: { away: (T) => { const [a] = OWN.girl.hug(T), g = P.girl; return [a, { w: g.at(0.4, 0.92, 0.2), curl: 0.6, far: true, f: V(0.5, 0.8, 0), bend: g.right.clone().multiplyScalar(0.08).add(V(0, -0.14, 0)) }]; }, tell: (T) => { const [a] = OWN.girl.hug(T), g = P.girl; return [a, { w: g.at(0.36, 1.3 + 0.012 * Math.sin(T * 9), 0.16), each: [0, 1, 1, 1], far: true, f: V(0.12 * Math.sin(T * 9), 1, 0), bend: g.right.clone().multiplyScalar(0.12).add(V(0, -0.12, 0)) }]; }, hug: (T) => { const y = P.you, b = 0.006 * Math.sin(T * 2.2), r = P.girl.right.clone(); return [{ w: y.at(0.0, 0.745 + b, 0.115), curl: 0.3, far: true, f: r.clone().add(V(0, 0.12, 0)), bend: r.clone().multiplyScalar(-0.27).add(V(0, -0.03, 0)) }, { w: y.at(0.05, 0.9 + b, 0.13), curl: 0.35, far: true, f: r.clone().negate(), bend: r.clone().multiplyScalar(0.05).add(V(0, -0.2, 0)).addScaledVector(P.girl.toCam, 0.1) }]; } },
  };
  const lightOf = (who, T, x, z) => { const d = dark(T), c = CAM(T), dir = V(0.35, 0.8, 0.62), mo = V(0.75, 0.5, 0.3), D = dir.lerp(mo, d), side = Math.max(-0.9, Math.min(0.9, (D.x * c.r[0] + D.z * c.r[2]) * 1.5)); void x;
    if (who === 'girl') return { level: T < 12 ? 0.44 : T < 30 ? 0.6 : 0.8, tint: '#cfdcff', shade: '#5a6cb4', shadeK: 0.62, side: 0.5, cast: 9, rim: 0.5, rimTint: '#a8c0ff' };
    return { level: lerp(1.0, who === 'you' ? 0.8 : 0.66, d) * (z < -1.4 ? 0.95 : 1), tint: mix('#fff0d8', '#b9ccff', d), shade: mix('#c9a9a0', '#4a5ea8', d), shadeK: lerp(0.78, 0.66, d), side, cast: 1.35, rim: lerp(0.16, 0.3, d), rimTint: mix('#ffb870', '#8fb0ff', d) }; };

  w.onUpdate((T) => {
    rm.g.userData.step(T); w.dof.focus = focusAt(T); vg.material.opacity = lerp(0.24, 0.5, dark(T)); const cam = w.camera.position, L = loop(T);
    // ---------------- chairs: the ones people drop into skid a finger's width
    for (const k in chairs) { const q = k === 'O' ? { x: CH.O[0], z: CH.O[1], r: 0, tilt: 0 } : chairAt(k, T), hit = (t0) => 0.028 * sm(t0, t0 + 0.05, L) * (1 - sm(t0 + 0.12, t0 + 0.4, L)), bump = k === 'b' ? hit(2.2) + hit(27.3) + hit(33.82) : k === 'a' ? hit(2.2) : k === 'e' ? hit(2.3) + hit(27.3) : k === 'c' ? hit(2.3) + hit(27.4) : k === 'd' ? hit(2.3) : hit(2.02) * 0.5 + hit(27.06) + hit(EV.sit + 0.08); chairs[k].position.set(q.x - Math.sin(q.r) * bump, 0, q.z - Math.cos(q.r) * bump); chairs[k].rotation.set(0, q.r, 0); chairs[k].rotateX(-q.tilt); shades[k].position.set(q.x, 0.008, q.z); shades[k].material.opacity = lerp(0.32, 0.16, dark(T)); }
    // ---------------- people
    const order = [...KIDS, 'bhaiya', 'girl'];
    for (const who of order) {
      const p = P[who], st = who === 'girl' ? { x: 0, z: 0.55, bob: 0, feet: null } : state(who, T), k = who === 'girl' ? { k: 1, c: 'O' } : who === 'bhaiya' ? { k: 0 } : sit(who, T), [expr, marks0] = faceOf(who, T), s1 = SIZE[who]; let x = st.x, z = st.z, y = st.bob || 0, face = null, dangle = 0, out = 0.27, lean = 0, up = 0; const marks = { ...marks0 };
      const mine = who === 'you' && T > EV.sit && T < AGAIN, u = k.k;
      if (k.c && u > 0) { const c = CH[k.c]; x = lerp(x, c[0] + Math.sin(c[2]) * 0.03, u); z = lerp(z, c[1] + Math.cos(c[2]) * 0.03, u); y = lerp(y, SEAT - HIPY * s1 + 0.012, u); face = V(Math.sin(c[2]), 0, Math.cos(c[2])); }
      if (mine) { x = lerp(x, -0.01, u) - 0.085 * sm(W(169) - 0.1, W(171) + 0.3, T) * (1 - back(T)); z += 0.15 * u; y += 0.125 * u; dangle = 0.055; out = 0.26; }
      // bodies: a drop into the seat, dancing, laughing, trembling, turning towards what they fear
      const toC = V(cam.x - x, 0, cam.z - z).normalize(), dir = st.dir ? V(st.dir[0], 0, st.dir[1]) : null, far = u < 0.5 && backAt(who, T), scared = marks.fear ? tremble(T + s1 * 7, marks.fear * 0.55) : null, laugh = /glee|yGlee|relief|tease/.test(expr) && !st.feet && u > 0.9 ? 1 : 0; if (laugh) { y += 0.008 * Math.abs(Math.sin(T * 13 + s1 * 40)); lean += 0.03 * Math.sin(T * 6.5 + s1 * 50); } if (scared) { x += scared.dx * 0.6; lean += scared.lean * 0.6; }
      const dance = !st.feet && u < 0.05 && L > 23 && L < 26.6 && !['meenu', 'golu'].includes(who) ? 1 : 0; if (dance) { lean += 0.06 * Math.sin(T * 8.5 + s1 * 30); up = 0; }
      if (st.run && dir) lean -= 0.09 * st.env * Math.sign((dir.x * CAM(T).r[0] + dir.z * CAM(T).r[2]) || 1) * Math.min(1, Math.abs(dir.x * CAM(T).r[0] + dir.z * CAM(T).r[2]) * 1.5);
      if (L > 57 || (T > EV.on5 && T < AGAIN)) if (!mine && who !== 'girl' && who !== 'bhaiya' && T < AGAIN) { const j = Math.abs(Math.sin(T * 7 + s1 * 60)); up = 0.05 * j * (who === 'chhotu' ? 1.5 : 0.8); y += up; }
      if (who === 'golu') lean += 0.1 * sm(W(52), W(54), T) * (1 - sm(W(61), W(63), T)) - 0.05 * sm(W(61), W(63), T) * (1 - sm(18, 18.4, T)) - 0.09 * sm(W(94), W(94) + 0.1, T) * (1 - sm(25, 25.3, T)); if (who === 'meenu') lean -= 0.1 * sm(W(52), W(54), T) * (1 - sm(W(61), W(64), T)); if (who === 'chhotu') lean -= 0.08 * sm(28.9, 29.4, T) * (1 - sm(31.4, 31.9, T)); if (who === 'jassi') lean += 0.09 * sm(27.1, 27.4, T) * (1 - sm(31.6, 32.1, T)); if (who === 'chhotu') lean -= 0.03 * sm(27.1, 27.3, T) * (1 - sm(28.6, 29, T));
      if (who === 'tara') lean += 0.1 * sm(34.85, 35.1, T) * (1 - sm(35.9, 36.2, T)); if (who === 'pinky') lean -= 0.07 * sm(34.9, 35.2, T) * (1 - sm(36.2, 36.5, T));
      if (mine) { lean += 0.07 * sm(W(181) - 0.1, W(182), T) * (1 - back(T)) - 0.045 * sm(W(208), W(209) + 0.2, T) * (1 - sm(61, 61.5, T)) * (1 + 0.5 * Math.sin(T * 9)); }
      if (who === 'girl') { const e = 0.3 * sm(W(169) - 0.1, W(171) + 0.3, T) + 0.7 * sm(W(180), W(182), T), again = T > 57 ? 1 : 0, near = Math.max(e, again); x += 0.055 * near; y += 0.03 * near; z += 0.05 * near; lean = -0.2 * near + 0.012 * Math.sin(T * 1.7); if (T < 40 && T > 33) lean += -0.05 * sm(33.7, 34.2, T); dangle = 0.03; out = 0.24; }
      const on = who === 'girl' ? she(T) > 0.02 : true; const ctx = { person: p, phase: st.phase || 0, k: s1 * 10, own: OWN[who], side: (q) => (q.x - x) * CAM(T).r[0] + (q.z - z) * CAM(T).r[2] };
      const base = { show: on, extra: !star(who, T), expr, marks, x, z, y, lean, back: !!far, sit: u, feet: st.feet, dir: st.dir, up, face, dangle, out, spread: who === 'girl' ? (T > EV.off5 ? 0.15 : 0.075) : 0.065, legLen: who === 'girl' ? 0.58 : 0.86 * s1, kick: who === 'you' && T > 58 && T < 61.2 ? [Math.sin(T * 14), -Math.sin(T * 14)] : null, light: lightOf(who, T, x, z), hands: [{ p: [-0.2, 0.66, 0.05] }, { p: [0.2, 0.66, 0.05] }] };
      // the card first (hands need its place), then the hands
      if (on) { p.card.group.position.set(x, y, z); p.card.motion.lean = lean; p.card.update(0); p.card.face(w.camera); p.card.group.updateMatrixWorld(true); const yaw = p.card.group.rotation.y; p.right = V(Math.cos(yaw), 0, -Math.sin(yaw)); p.toCam = V(Math.sin(yaw), 0, Math.cos(yaw)); base.hands = handsOf(who, T, ctx); }
      p.update(T, T, base); p.last = base;
    }
    const cr = T > EV.arms + 0.4 && T < AGAIN; crease.forEach((o, i) => { o.visible = cr; if (cr) { o.position.copy(P.you.at(0, 0.8 + i * 0.075, 0.035)); o.quaternion.copy(P.you.card.pivot.getWorldQuaternion(new THREE.Quaternion())); } });
  });
  s.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; }); w.P = P; w.chairs = chairs; return w;
}
// Every beat is a window on the same built world, so nothing can differ between beats and it is built once.
/** Her arms let go as the light comes on (and she takes you back while the lens is on the photo): 0 held to the side .. 1 upright, with a swing past the middle. */
const back = (T) => { const u = T - EV.on5; return u <= 0 || T >= 57 ? 0 : (1 - Math.exp(-u * 8) * (Math.cos(u * 11) + 0.727 * Math.sin(u * 11))) * (1 - sm(55.5, 57, T)); };
/** Is this person seen from behind? One answer per frame for the whole film; a turn that lasts under a third of a second is left out, so nobody flickers. */
const BACKS = {};
function backAt(who, T) {
  if (who === 'girl') return false; const n = Math.round(END * 30); if (!BACKS[who]) {
    const raw = Array.from({ length: n }, (_, i) => { const st = state(who, i / 30); if (!st.dir) return 0; const p = CAM(i / 30).p, x = p[0] - st.x, z = p[2] - st.z; return (st.dir[0] * x + st.dir[1] * z) / (Math.hypot(x, z) || 1) < -0.45 ? 1 : 0; });
    for (let len = 1; len <= 10; len++) for (let i = 1; i < n; ) { let j = i; while (j < n && raw[j] === raw[i]) j++; if (j < n && j - i === len && raw[i] !== raw[i - 1]) raw.fill(raw[i - 1], i, j); i = j; } BACKS[who] = raw; }
  return !!BACKS[who][Math.min(n - 1, Math.max(0, Math.round(T * 30)))];
}
let BASE; class Beat extends World {
  constructor(from, to) { super(); BASE ||= world(); BASE.scene.clear = () => BASE.scene; Object.assign(this, { from, base: BASE, scene: BASE.scene, camera: BASE.camera, cards: [...BASE.cards], sun: BASE.sun, dof: BASE.dof, grade: BASE.grade }); this.asserts = checks(BASE, from, to); }
  update(t) { this.base.update(this.from + t); }
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, from, to) {
  const A = [], P = w.P, put = (name, a, b, fn) => { if (from < b && to > a) A.push({ name, fn: (t) => { const T = from + t; return T < a || T > b || !!fn(T); } }); }, seated = (T) => KIDS.filter((k) => sit(k, T).k > 0.9).length;
  const vis = (o) => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
  put('five sit, two stand', 2.45, 22.0, (T) => seated(T) === 5); put('three sit, two stand', EV.on3 + 0.05, 32.0, (T) => seated(T) === 3); put('only you sit', EV.on4 + 0.02, 35.7, (T) => seated(T) === 1 && sit('you', T).k > 0.9);
  put('nobody on the old chair in the light', 2.5, 41.2, (T) => dark(T) > 0.05 || !vis(P.girl.card.group)); put('she is there in the dark', 33.6, 34.9, () => vis(P.girl.card.group)); put('she holds you', EV.arms + 0.5, EV.on5 - 0.05, () => P.girl.hands[0].userData.at.distanceTo(P.you.at(0, 0.745, 0.115)) < 0.03);
  put('you sit too high', EV.sit + 0.3, 61.5, () => P.you.card.group.position.y + HIPY * SIZE.you > SEAT + 0.1); put('the photo is empty', EV.on5, 61.5, () => true);
  for (const k of 'abcde') { const c = CARRY[k]; put(`a hand on chair ${k} while it moves`, c[1] + 0.35, c[2] - 0.1, () => P[c[0]].hands.some((h) => h.userData.at.distanceTo(V(...w.chairs[k].localToWorld(V(0, 0.61, -0.18)).toArray())) < 0.13)); } return A;
}
const STARTS = [0, 11, 34, 47, 61, 77, 86, 98, 112, 128, 139, 147, 157, 173, 191, 208];
const SHOTS = onWords(WORDS, STARTS.map((word) => ({ word, size: 'wide', build: () => null })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((q) => ({ from: q.from, to: q.to, size: 'wide', build: () => new Beat(q.from, q.to) })) });
void steam; void PHOTO;
