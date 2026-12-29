// "Your Brother Is Lost at the Mela" (Hindi, horror, Small Tales): 16 beats on the voice's lines (storyboard.md), one lane of one fair, one lens (route.js), one timeline (time.js, acts.js).
// END = 60.8 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { backNow, faceOf, handsOf, syrupSide, TF } from './acts.js';
import { burst, M, noRay, SD, V } from './base.js';
import { balloons, burstGola, fair, gola, lamps, mic, pinwheel, sack, syrup } from './fair.js';
import { Person } from './folk.js';
import { CAM } from './route.js';
import { clamp01, COUNTER, END, EV, exAt, EXTRAS, GIVE, GOLA, gold, here, joint, kneel, KNEEL, lerp, MAABEND, MEM, mem, PALM, PALM2, place, SIZE, sm, track, W } from './time.js';
import WORDS from './words.js';

/** who each moment is about: the framing checks judge these, everyone else is passing or in the background */
const STARS = [[1.0, 3.0, 'you bittu'], [9.3, 11.0, 'you bittu'], [12.4, 14.0, 'you'], [15.5, 19.6, 'bittu'], [20.5, 21.7, 'you bittu'], [30.9, 32.5, 'you bittu'], [33.3, 38.2, 'you bittu other'], [39.4, 41.2, 'you bittu'], [42.2, 42.5, 'you bittu'], [45.1, 46, 'you other'], [47.3, 49.4, 'you other'], [55.2, 55.8, 'you'], [57.4, 58.9, 'other']];
const star = (who, T) => STARS.some(([a, b, l]) => T >= a && T <= b && l.split(' ').includes(who));
/** what the lens is sharp on */
const FOCUS = [[0, [0.3, 0.5, 0]], [1, [0.3, 0.9, 0.38]], [5.1, [0.3, 0.6, 0.38]], [6.3, [-0.2, 0.7, -4.6]], [8.3, [-0.2, 0.7, -4.6]], [9.2, [0.3, 0.9, 0.38]], [11.2, [0.3, 0.9, 0.38]], [12, [0, 0.95, -0.06]], [14.6, [0, 0.95, -0.06]], [15.6, [0.6, 0.76, -0.06]], [18.6, [0.6, 0.7, -0.02]], [19.7, [0.45, 0.2, 0.05]], [20.4, [-1.7, 0.8, 1.75]], [25.1, [-1.7, 0.5, 1.8]], [25.95, [0.7, 0.9, 3.3]], [27.8, [0.64, 0.47, 3.28]], [28.7, [0.3, 0.46, -0.06]], [29.3, [0.3, 0.46, -0.06]], [30.6, [0.15, 0.8, -1.3]], [32.4, [0.05, 0.8, -3.4]], [38.2, [0, 0.8, -3.9]], [39.5, [0.05, 0.7, -3.6]], [41.3, [0.05, 0.7, -3.6]], [43.5, [0, 0.8, -3.6]], [45.4, [0.15, 0.7, -4.0]], [47.3, [0.25, 0.85, -3.3]], [49.6, [0.1, 0.9, -0.5]], [50.7, PALM], [51.9, PALM], [52.7, [0.28, 0.12, 0.05]], [54.1, [0.28, 0.12, 0.05]], [55.2, [0, 0.95, -0.45]], [56.5, [0.2, 0.9, -0.45]], [57.4, [0.58, 0.76, -0.45]], [59, [0.55, 0.7, -0.4]], [59.8, [0.3, 0.47, -0.2]], [END, [0.3, 0.5, 0]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
const A0 = new THREE.Color(), B0 = new THREE.Color(), hex = (a, b, k) => `#${A0.set(a).lerp(B0.set(b), k).getHexString()}`;
const FOUR = ['you', 'bittu', 'other', 'maa'];
/** seen from behind: whoever walks away from the lens; one answer per frame, turns shorter than a third of a second left out */
const BACKS = {};
function backAt(who, T) {
  if (who === 'you' || who === 'bittu') { if (T < 41) return backNow(who, T); if (who === 'you' || T < 46) return false; } if (who === 'other' && mem(T) !== 'gate' && T < W(128) + 0.02) return true; if (who === 'bittu' && T > 56.6) return true; if (who === 'maa' || mem(T)) return false; if (who === 'vol') return false;
  const n = Math.round(END * 30); if (!BACKS[who]) { const raw = Array.from({ length: n }, (_, i) => { const t = i / 30, st = FOUR.includes(who) ? place(who, t) : exAt(who, t); if (!st?.feet || !st.dir) return 0; const p = CAM(t).p, x = p[0] - st.x, z = p[2] - st.z; return (st.dir[0] * x + st.dir[1] * z) / (Math.hypot(x, z) || 1) < -0.5 ? 1 : 0; }); for (let len = 1; len <= 10; len++) for (let i = 1; i < n; ) { let j = i; while (j < n && raw[j] === raw[i]) j++; if (j < n && j - i === len && raw[i] !== raw[i - 1]) raw.fill(raw[i - 1], i, j); i = j; } BACKS[who] = raw; }
  return !!BACKS[who][Math.min(n - 1, Math.max(0, Math.round(T * 30)))];
}

function world() {
  const w = new World({ grade: 'night' }), s = w.scene, add = (o) => { s.add(o); return o; }, F = fair(w);
  w.cameraFn = (T, c) => { const q = CAM(T); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 260; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const P = {}; for (const k of FOUR) P[k] = new Person(w, k); const XS = { balloon: 0.93, blueg: 0.88, orangeg: 0.86, oldm: 0.9, redw: 0.9, farmer: 0.9, skym: 0.97, sweet: 0.95, bangle: 0.86, vol: 0.95, vendor: 0.95 }; for (const k of EXTRAS) P[k] = new Person(w, k, XS[k]); P.tiny = new Person(w, 'tiny', 0.5);
  const cuff = new THREE.Group(); cuff.add(M(new THREE.CylinderGeometry(0.021, 0.027, 0.062, 18), SD('#f4bd1c', { roughness: 0.7 })), M(new THREE.CylinderGeometry(0.0235, 0.0245, 0.012, 18).translate(0, -0.03, 0), SD('#17151c', { roughness: 0.7 })), M(new THREE.CylinderGeometry(0.0305, 0.0305, 0.01, 18).translate(0, 0.031, 0), SD('#17151c', { roughness: 0.7 }))); cuff.name = 'yellow cuff'; cuff.scale.setScalar(1.25); cuff.userData.popOk = 'a sleeve: it goes on while the hand is behind the farmer'; w.scene.add(noRay(cuff));
  const th = { gola: gola(), golaV: gola(), burst: burstGola(), mic: mic(), balloons: balloons(), pin: pinwheel(), sack: sack(), syB: syrup(1.55 * 0.66), syY: syrup(1.55 * SIZE.you), stick: noRay(M(new THREE.CylinderGeometry(0.012, 0.015, 0.95, 9).translate(0, -0.2, 0), SD('#6a4526'))) }; for (const k in th) { th[k].name = k; add(th[k]); } th.mic.position.set(COUNTER[0] + 0.02, 0.725, COUNTER[1] + 0.06); th.mic.rotation.y = -1.2; th.syB.userData.flies = th.syB.userData.popOk = th.syY.userData.flies = th.syY.userData.popOk = 'syrup on a hand'; th.gola.userData.popOk = 'in his hand'; th.golaV.userData.popOk = 'the memory: in the seller\'s hand';
  // orange drops: the splash, the fling, the drips from his fingers and from your palm
  const oc = '#ff7a10', FL = V(0.15, 0.6, -3.65), splash = burst({ at: [GOLA[0], 0.05, GOLA[1]], t0: EV.land, n: 46, v: [0.2, 0.75], up: [0.5, 1.5], size: [0.003, 0.009], color: oc, floor: 0.006, seed: 3, life: 0.8, g: 6, keepOff: 0.2 }), fling = burst({ at: FL.toArray(), t0: EV.fling + 0.04, n: 40, v: [0.3, 1.3], up: [0.7, 2.0], size: [0.004, 0.01], color: oc, floor: 0.006, seed: 7, life: 1.0, g: 7, keepOff: 0.3 }); for (const o of [splash, fling]) { o.userData.flies = o.userData.popOk = 'drops'; add(noRay(o)); }
  const drip = Array.from({ length: 4 }, () => { const o = noRay(M(new THREE.SphereGeometry(0.0065, 10, 8).scale(1, 1.35, 1), new THREE.MeshPhysicalMaterial({ color: oc, roughness: 0.15, clearcoat: 0.8, emissive: '#ff6000', emissiveIntensity: 0.3 }), false)); o.name = 'drop'; o.userData.flies = o.userData.popOk = 'a drop of syrup'; return add(o); });
  const vg = vignette(w, 0.3); vg.name = 'vignette'; vg.userData.popOk = vg.userData.flies = 'dark edges of the picture'; w.dof = { focus: 3, amount: 0.34 };

  const lightOf = (T, x, z, k = 1) => { const g = gold(T), d = F.DIR(T), c = CAM(T), side = Math.max(-0.9, Math.min(0.9, (d.x * c.r[0] + d.z * c.r[2]) * 1.3)), L = lamps(T); void x; void z; return { level: lerp(lerp(0.74, 1.0, L), 1.04, g) * k, tint: g > 0.5 ? '#ffe2b4' : hex('#c4cdf6', '#ffe6c4', L), shade: g > 0.5 ? '#c98a78' : hex('#4d5ab0', '#8a78b4', L), shadeK: lerp(0.72, 0.8, g), side, cast: 1.35, rim: lerp(0.3, 0.2, g), rimTint: g > 0.5 ? '#ffd080' : '#ff9a60' }; };

  /** a body that turns round is a little narrower for a moment */
  const FLIPS = {}, turnK = (who, T) => { if (!FLIPS[who]) { const l = []; for (let i = 1; i < END * 30; i++) if (backAt(who, i / 30) !== backAt(who, (i - 1) / 30) && ![EV.memA, EV.memB, EV.now].some((q) => Math.abs(q - i / 30) < 0.06)) l.push(i / 30 - 1 / 60); FLIPS[who] = l; } return FLIPS[who].reduce((a, q) => Math.min(a, Math.max(0.5, Math.min(1, 0.46 + Math.abs(T - q) * 4))), 1); };
  w.onUpdate((T) => {
    const cam = w.camera.position, m = mem(T), jv = joint(T); w.T = T; w.dof.focus = focusAt(T); w.dof.amount = lerp(0.34, 0.05, sm(50.1, 50.6, T) * (1 - sm(52.2, 52.8, T))); vg.material.opacity = lerp(0.24, 0.5, sm(33, 40, T) * (1 - sm(45, 47, T)) + sm(50, 54, T) * (1 - sm(60, 60.7, T)));
    const fx = clamp01(1) && (m === 'cart' ? [-1.7, 0, 1.8] : m === 'gate' ? [0.8, 0, 3.4] : [lerp(CAM(T).p[0] + CAM(T).f[0] * 2.2, 0.2, 0.5), 0, CAM(T).p[2] + CAM(T).f[2] * 2.2]); F.step(T, w.camera, fx);
    const kn = kneel(T);
    const draw = (who, st, o = {}) => {
      const p = P[who]; if (!st) { p.update(T, T, { show: false, hands: [], sit: 0 }); return null; }
      const [expr, marks0] = faceOf(who, T), marks = { ...marks0 }, s1 = p.s, back = o.back ?? backAt(who, T); let { x, z } = st, y = (st.bob || 0) + (o.y || 0), lean = o.lean || 0; const sc = marks.fear ? tremble(T + s1 * 7, marks.fear * 0.5) : null, laugh = /laugh|glee|cheery|relief/.test(expr) && !st.feet ? 1 : 0; if (sc) { x += sc.dx * 0.6; lean += sc.lean * 0.6; } if (laugh) { y += 0.006 * Math.abs(Math.sin(T * 13 + s1 * 40)); lean += 0.022 * Math.sin(T * 6.5 + s1 * 50); } else lean += 0.008 * Math.sin(T * (1.1 + s1) + s1 * 30);
      if (/cry|sobbing/.test(expr)) { y += 0.01 * Math.abs(Math.sin(T * 9)); lean += 0.03 * Math.sin(T * 9); }
      const r = CAM(T).r; if (st.dir && st.feet) lean -= 0.035 * Math.sign(st.dir[0] * r[0] + st.dir[1] * r[2] || 1) * Math.min(1, Math.abs(st.dir[0] * r[0] + st.dir[1] * r[2]) * 1.5);
      const tk = turnK(who === 'tiny' ? 'skym' : who, T); p.card.pivot.scale.x = tk; p.card.group.position.set(x, y, z); p.card.motion.lean = lean; if (who === 'farmer') p.card.mesh.receiveShadow = !mem(T); p.card.update(0); p.card.face(w.camera); p.card.group.updateMatrixWorld(true); const yaw = p.card.group.rotation.y; p.right = V(Math.cos(yaw), 0, -Math.sin(yaw)); p.toCam = V(Math.sin(yaw), 0, Math.cos(yaw));
      const c = { person: p, x: st.x, z: st.z, phase: st.feet ? st.phase : 0, you: P.you }, base = { show: true, extra: !star(who, T), expr, marks, x, z, y, lean, back, sit: 0, feet: o.feet || st.feet, dir: o.dir || st.dir, up: 0, light: { ...lightOf(T, x, z, o.k ?? 1), cast: (gold(T) > 0.5 && FOUR.includes(who)) || who === 'vol' || who === 'sweet' || who === 'bangle' ? 2.4 : who === 'you' ? lerp(1.35, 2.3, sm(42.3, 43, T) * (1 - sm(44.6, 45.4, T))) : 1.35 }, turnK: tk, hands: null }; base.hands = who === 'tiny' ? [{ p: [-0.2, 1.3 + 0.04 * Math.sin(T * 9), 0.08], curl: 0.1 }, { p: [0.2, 1.3 - 0.04 * Math.sin(T * 9), 0.08], curl: 0.1 }] : handsOf(who, T, c); p.update(T, T, base); return p; };
    // ---------------- the four
    { const q = { ...place('you', T) }; let lean = 0, y = 0; const dirS = (dx, dz) => dx * CAM(T).r[0] + dz * CAM(T).r[2]; if (!m) { q.x += KNEEL.x * kn; q.z += (KNEEL.z + 0.45) * kn; y = KNEEL.y * kn; lean = -0.05 * kn; const pull = sm(30.4, 31, T) * (1 - sm(32.4, 32.8, T)); lean -= 0.07 * pull * Math.sign(dirS(0, -1) || 1); lean += 0.09 * Math.sign(dirS(0, 1) || 1) * -1 * sm(EV.fling - 0.03, EV.fling + 0.15, T) * (1 - sm(42.7, 43.2, T)); lean += 0.05 * sm(55.5, 55.75, T) * (1 - sm(56.2, 56.6, T)) - 0.05 * sm(59.2, 59.5, T) * (1 - sm(60.1, 60.5, T)); lean += 0.05 * sm(EV.recoil - 0.1, EV.recoil + 0.15, T) * (1 - sm(12, 12.4, T)); if (kn > 0 && kn < 1.001) { const b = [place('you', T).x, place('you', T).z]; q.feet = [[b[0] - 0.02, 0, b[1] + 0.02], [b[0] + 0.12, 0, b[1] + 0.12]]; q.dir = [0.3, 0.95]; if (kn < 0.02) q.feet = null; } } draw('you', q, { y, lean }); }
    { const st = here('bittu', T) ? { ...place('bittu', T) } : null; let lean = 0; if (st && !m) { const r = CAM(T).r, bk = Math.sign(r[2]) || 1; lean = 0.17 * sm(30.4, 30.9, T) * (1 - sm(32.4, 32.8, T)) * bk; lean -= 0.1 * sm(42.1, 42.3, T) * (1 - sm(42.6, 43.0, T)) * bk; } draw('bittu', st, { lean }); }
    { const st = here('other', T) || (m && exAt('other', T)) ? (m ? exAt('other', T) : place('other', T)) : null; let lean = 0; if (!m && T > 59) lean = 0.05 * sm(59.1, 59.4, T) * (1 - sm(60.2, 60.6, T)); if (!m) lean -= 0.05 * sm(36.5, 36.8, T) * (1 - sm(38, 38.4, T)); draw('other', st, { lean }); }
    draw('maa', here('maa', T) ? { x: MEM.gate.maa[0], z: MEM.gate.maa[1], bob: 0 } : null, { y: MAABEND, lean: -0.05 });
    // ---------------- the crowd
    for (const k of EXTRAS) draw(k, exAt(k, T), { k: k === 'vol' || k === 'oldm' || k === 'sweet' ? 1.0 : 0.93, lean: k === 'vol' ? -0.06 * (sm(5.0, 5.3, T) * (1 - sm(8.5, 9, T)) + sm(57.8, 58.2, T)) : 0 });
    { const q = exAt('skym', T), sp = P.skym; if (q && T < 41) { const tc = sp.toCam, a = sp.at(-0.13, 0.94, 0.1), b = sp.at(0.13, 0.94, 0.1); draw('tiny', { x: sp.card.group.position.x - tc.x * 0.04, z: sp.card.group.position.z - tc.z * 0.04, bob: 0 }, { y: 1.42 + (q.bob || 0), back: backAt('skym', T), feet: [a.toArray(), b.toArray()], dir: [tc.x, tc.z], k: 0.93 }); } else draw('tiny', null); }
    // ---------------- what they hold
    { const h = P.bittu.hands[1].userData, hv = P.bittu.hands[0].userData; const inHand = !m && T < EV.land; th.gola.visible = inHand || (m === 'cart' && T >= EV.take); if (inHand) { const at = T < EV.gola ? h.at.clone().add(V(0, -0.005, 0)).addScaledVector(P.bittu.toCam, 0.022) : null; if (at) { th.gola.position.copy(at); th.gola.rotation.set(0.1, 0, -0.12); th.gola.userData.last = at.clone(); } else { const a = P.bittu.at(golaDrop.x, golaDrop.y, 0.2), u = clamp01((T - EV.gola) / (EV.land - EV.gola)); th.gola.position.set(lerp(a.x, GOLA[0], u), lerp(a.y, 0.0, u * u), lerp(a.z, GOLA[1], u)); th.gola.rotation.set(0.1 + 2.6 * u, 0, -0.12 - 1.2 * u); } } else if (m === 'cart') { th.gola.position.copy(hv.at).addScaledVector(P.bittu.toCam, 0.022); th.gola.rotation.set(0.05, 0, 0.12); }
      th.golaV.visible = m === 'cart' && T < EV.take; if (th.golaV.visible) { th.golaV.position.set(...GIVE); th.golaV.rotation.set(0, 0, 0.1); } th.burst.userData.step(T); if (T > 60.0) th.burst.visible = false; splash.userData.step(T, w); fling.userData.step(T, w); }
    { const u = P.bittu.hands[1].userData, on = m === 'cart' && T > EV.grab - 0.25 && u.pts; cuff.visible = !!on; if (on) { const a = u.pts[2], b = u.pts[4], d = b.clone().sub(a).normalize(); cuff.position.copy(a.clone().add(b).multiplyScalar(0.5)); cuff.quaternion.setFromUnitVectors(V(0, 1, 0), d); } }      // the yellow cuff that comes out beside the farmer
    { const on = here('bittu', T) && (!m || (m === 'cart' && T > EV.take + 0.4)) && !(T < EV.gola && !m && false), k = syrupSide(T), h = P.bittu.hands[k].userData; th.syB.visible = on; if (on) { th.syB.position.copy(h.h.position); th.syB.quaternion.copy(h.h.quaternion); th.syB.scale.set(k ? 1 : -1, 1, 1); } const yo = T > EV.fling + 0.02 && !m && T < 60.3, hy = P.you.hands[0].userData; th.syY.visible = yo; if (yo) { th.syY.position.copy(hy.h.position); th.syY.quaternion.copy(hy.h.quaternion); th.syY.scale.set(-1, 1, 1); }
      drip.forEach((o, i) => { const period = 0.9, ph = T / period + i / 4, u = ph - Math.floor(ph), t0 = T - u * period, wet = (t0 > 19.5 && T < 19.95) || (t0 > EV.now && T < EV.fling); o.visible = wet && !m && i < 3; if (o.visible) { const a = h.at; o.position.set(a.x + 0.012 * (i - 1), Math.max(0.006, a.y - 0.03 - 2.4 * u * u), a.z); } if (i === 3) { const t = T - 53.05; o.visible = t > 0 && t < 0.5; if (o.visible) o.position.set(PALM2[0] + 0.05, Math.max(0.012, PALM2[1] - 0.03 - 2.2 * Math.max(0, t - 0.2) ** 2), PALM2[2] + 0.03); } }); }
    { const b = P.balloon, on = b.card.group.visible; th.balloons.visible = on; if (on) { th.balloons.position.copy(b.hands[0].userData.at); th.balloons.rotation.set(0.04 * Math.sin(T * 1.1), 0, 0.06 * Math.sin(T * 0.9)); } } { const f = P.farmer; th.sack.visible = f.card.group.visible && !m; if (th.sack.visible) { const bk = backAt('farmer', T); th.sack.position.copy(f.at(0.33, 1.13, -0.27)); th.sack.rotation.set(0, f.card.group.rotation.y + Math.PI, 0.22); } } { const o = P.oldm; th.stick.visible = o.card.group.visible; if (th.stick.visible) { th.stick.position.copy(o.hands[1].userData.at); th.stick.rotation.z = 0.04; } } { const on = m === 'gate'; th.pin.visible = on; if (on) { th.pin.position.copy(P.other.hands[1].userData.at).addScaledVector(P.other.toCam, 0.05); th.pin.rotation.y = P.other.card.group.rotation.y; th.pin.scale.setScalar(1.35); th.pin.userData.spin(T * 5); } }
    void cam; void jv;
  });
  w.P = P; w.th = th; return w;
}
/** where the hand opens over the ground (card metres), so that the fall starts exactly at his fingers */
const golaDrop = { x: 0.05, y: 0.88 };
// Every beat is a window on the same built world, so nothing can differ between beats and it is built once.
let BASE; class Beat extends World {
  constructor(from, to) { super(); BASE ||= world(); BASE.scene.clear = () => BASE.scene; Object.assign(this, { from, base: BASE, scene: BASE.scene, camera: BASE.camera, cards: [...BASE.cards], sun: BASE.sun, dof: BASE.dof, grade: BASE.grade }); this.asserts = checks(BASE, from, to); }
  update(t) { this.base.update(this.from + t); }
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, from, to) {
  const A = [], P = w.P, put = (name, a, b, fn) => { if (from < b && to > a) A.push({ name, fn: (t) => { const T = from + t; return T < a || T > b || !!fn(T); } }); }, near = (a, b, d) => a.distanceTo(b) < d, jv = (T) => V(...joint(T)), hand = (who, k) => P[who].hands[k].userData.at;
  const holds = (who, T) => P[who].hands.some((h) => near(h.userData.at, jv(T), 0.13));
  put('your hand and his are joined', 0, 19.9, (T) => holds('you', T) && holds('bittu', T)); put('joined on the way to the counter', 28.3, 42.0, (T) => holds('you', T) && holds('bittu', T)); put('the other one holds your hand', 45.6, 60.7, (T) => holds('you', T) && holds('other', T));
  put('gola in his hand', 0, 19.1, () => P.bittu.hands.some((h) => near(h.userData.at, w.th.gola.position, 0.05))); put('orange palm shown', 50.3, 52, () => w.th.syY.visible && near(hand('you', 0), V(...PALM), 0.05)); put('palm over the gola', 52.85, 54.2, () => near(hand('you', 0), V(...PALM2), 0.05) && w.th.burst.visible);
  put('Maa holds both hands', 27.0, 28.1, () => P.maa.hands.every((h) => near(h.userData.at, jv(27), 0.14))); put('two of him at the counter', 33, 42, () => P.bittu.card.group.visible && P.other.card.group.visible); return A;
}
const STARTS = [0, 18, 29, 46, 56, 73, 88, 97, 109, 126, 138, 148, 160, 172, 192, 206];
const SHOTS = onWords(WORDS, STARTS.map((word) => ({ word, size: 'wide', build: () => null })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((q) => ({ from: q.from, to: q.to, size: 'wide', build: () => new Beat(q.from, q.to) })) });
void W; void TF;
