// "Never Say Come Back Soon" (Hindi, horror, Small Tales): 15 beats on the voice's lines (storyboard.md), one camera curve (route.js) through a house in Malwa and a city flat.
// END = 60.0 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { burst, noRay, steam, V } from './base.js';
import { FACE, FLIP, HANDS, lips } from './acts.js';
import { CAST } from './cast.js';
import { HEADR, Person, pick, sideOf } from './folk.js';
import { placeOf, PHOTO, SEEN, SIZE, STAR } from './plan.js';
import { CAM } from './route.js';
import { pleats, quilt } from './tex.js';
import { bangles, cobweb, cover, jhola, lap, moth, packet, petals, photograph, wisp } from './things.js';
import { boltAt, byHour, doorAt, END, EV, hour, sm, track, W } from './time.js';
import WORDS from './words.js';
import { world } from './world.js';

// ================================================================ light on the faces, by the hour
const LV = byHour({ day: 1.06, grief: 0.98, city: 1.05, eve: 0.88, night: 0.76, open: 0.84, dawn: 1.06 }), TINT = { day: '#fff6e4', grief: '#f6f3ee', city: '#fff1d8', eve: '#ffd3a0', night: '#c9d0f4', open: '#c6d6ff', dawn: '#ffe0b0' }, SHADE = { day: '#a8a0b4', grief: '#9a9cac', city: '#a9a4b0', eve: '#7a5a78', night: '#46529a', open: '#465aa6', dawn: '#a98898' };
const mixC = (o) => { const c = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new THREE.Color(v)])), r = new THREE.Color(); return (T) => { const h = hour(T); r.setRGB(0, 0, 0); for (const k in h) { r.r += c[k].r * h[k]; r.g += c[k].g * h[k]; r.b += c[k].b * h[k]; } return `#${r.getHexString()}`; }; }, tintAt = mixC(TINT), shadeAt = mixC(SHADE);
const lightOf = (T, dir, k = 1) => { const h = hour(T); return { level: LV(T) * k, tint: tintAt(T), shade: shadeAt(T), side: sideOf(T, dir), shadeK: 0.7, rim: 0.1 + 0.2 * h.dawn + 0.16 * h.eve + 0.14 * h.night + 0.24 * h.open, rimTint: h.night + h.open > 0.5 ? '#8fb0ff' : '#ffc070' }; };

// ================================================================ what the lens is sharp on: [time, point]
const FOCUS = [[0, [0, 1.1, 0.7]], [4.2, [0, 1.1, 0.6]], [5.4, [-1.2, 1.2, -2.6]], [6.0, PHOTO.low], [6.8, PHOTO.low], [7.6, [0.6, 0.9, -1.5]], [9.6, [0.6, 0.9, -1.5]], [10.2, [0, 1, -1.3]], [11.2, [0, 1, -1.3]], [12.0, [1.72, 1, -1.2]], [13.1, [1.72, 1, -1.2]], [14.2, [6.3, 1, -3.5]], [16.9, [6.2, 1, -3.6]], [18.1, [-0.3, 1, -0.45]], [21.4, [-0.4, 1, -0.45]], [22.6, [0.95, 1, -1.6]], [26, [0.95, 1, -1.6]], [27, [1.72, 1, -1.2]], [29.4, [1.72, 1, -1.2]], [30.5, [0.3, 0.4, -1.2]], [32.3, [0.4, 0.6, -1.8]], [33, [0.2, 0.8, -0.8]], [35.8, [0.3, 0.6, -1.5]], [36.8, [-0.4, 0.8, -1.2]], [37.3, [1.5, 1, -0.7]], [38.4, [0.5, 1, -0.4]], [40, [0, 1, -0.2]], [45, [-0.2, 1, -0.25]], [45.6, [-1.62, 1, -1.75]], [46.8, [-1.62, 1, -1.75]], [48, [1.0, 1, -0.7]], [50.8, [1.5, 1, -0.75]], [52, [0, 1, 3]], [53.4, [1.5, 1, 1]], [54, [0, 1, 0.4]], [END, [0, 1.1, 0.7]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
const baseOf = { dadaX: 'dada', badeX: 'bade' }, extra = (n, T) => !(STAR[baseOf[n] || n] || []).some(([a, b]) => T >= a && T <= b);
const TURNX = 39.62;                              // Bade Dadaji turns from the door to us: from here on we see what he is
const SHOW = { ...SEEN, dada: (T) => SEEN.dada(T) && T < 25, dadaX: (T) => SEEN.dada(T) && T > 25, bade: (T) => T < TURNX, badeX: (T) => T >= TURNX };

// ================================================================ the whole house, at any film time
function build(shot) {
  const from = shot.from, w = new World({ grade: 'night' }), s = w.scene, add = (o) => { s.add(o); return o; };
  w.cameraFn = (t, c) => { const T = from + t, q = CAM(T); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 420; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const wd = world(w), all = {}, mk = (n, o = {}) => (all[n] = new Person(w, n, SIZE[baseOf[n] || n], o));
  mk('you', { leg: '#5a4632', legR: 3.4, shoe: '#4a2f22' }); mk('dada', { leg: '#f1ede2', legR: 3.6, shoe: '#5a3522' }); mk('dadaX', { leg: '#b6bec0', legR: 3.6, shoe: '#4a4240', ink: '#75858f', arm: 1.7, handR: 1.8 }); mk('bade', { folds: pleats('#f3eedf', 'rgba(110,84,60,0.3)'), legR: 3.7, shoe: '#5a3522' }); mk('badeX', { folds: pleats('#b4bcbd', 'rgba(40,52,66,0.32)'), legR: 3.7, shoe: '#4a4240', ink: '#75858f', arm: 1.7, handR: 1.8 });
  mk('badi', { handR: 1.9, shoe: '#a8734d' }); mk('papa', { leg: '#efece2', legR: 3.6, shoe: '#3a2a22' }); mk('mummy', { leg: '#f6f5f1', legR: 3.2, shoe: '#7a4a3a' }); mk('chacha', { leg: '#6a5a4a', legR: 3.8, shoe: '#4a2f22' }); mk('chachi'); mk('girl', { leg: '#c88d62', legR: 2.0, shoe: '#a8322a' }); mk('b1', { leg: '#ece8dc', legR: 3.6 }); mk('b2', { leg: '#f4f0e4', legR: 4.0 });
  for (const h of all.chachi.hands) bangles(h, ['#2f8f5a', '#e2b24a', '#2f8f5a', '#2f8f5a']); for (const h of all.mummy.hands) bangles(h, ['#e2b24a']);
  // ---- the two photographs and the cloth
  const ph1 = add(photograph(CAST.dada, true, 'photograph of Dadaji')), ph2 = add(photograph(CAST.bade, false, 'photograph of Bade Dadaji')), cl = add(cover()); ph1.position.set(...PHOTO.low); ph2.position.set(...PHOTO.high);
  // ---- things in hands
  const pkA = add(packet(false)), pkX = add(packet(true)), bagC = add(jhola('#c7522e', '#f2d28a', 'Chacha\'s bag')), bagD = add(jhola('#3f6a5a', '#f2d28a', 'Dadaji\'s bag'));
  const wis = add(wisp()), pet = add(petals()), web = add(cobweb()), mo = add(moth(() => { const q = all.bade, k = q.ctx; if (!k) return V(1.7, 1, -0.6); const r = HEADR * q.s; return q.card.headCenter().addScaledVector(k.right, -0.5 * r).add(V(0, -0.12 * r, 0)).addScaledVector(k.toCam, 0.035); }, V(-0.55, 2.0, -2.5)));
  const la = [['you', quilt('y', '#a83232', '#f6e6c4', '#e8b23c'), 0.74, 0.62], ['papa', quilt('p', '#24506b', '#f6e6c4', '#d79a2a'), 1.0, 0.8], ['mummy', quilt('m', '#5f6f36', '#f6e6c4', '#a83232'), 0.9, 0.72]].map(([n, m, a, b]) => { const q = add(lap(m, a, b)); q.name = `quilt of ${n}`; return [n, q]; });
  // ---- steam, dust, mist, breath
  const puff = (at, on, o) => add(noRay(steam({ at, on, n: 9, rise: 0.2, spread: 0.03, size: 0.075, life: 1.2, color: '#fff4e0', opacity: 0.2, wind: [0.01, 0], order: 6, ...o })));
  const haze = [puff(() => { const p = pkA.position; return [p.x, p.y + 0.2, p.z]; }, (T) => (T > 15.7 && T < 17.7 ? 1 : 0), { n: 14, size: 0.09, opacity: 0.32 }),
    puff((T, i) => [-0.75 + 0.1 * (i % 16), 0.05, 0.5], (T) => sm(39.15, 39.6, T) * (1 - sm(49.4, 50.6, T)), { n: 46, rise: 0.16, spread: 0.4, size: 0.5, life: 3.0, color: '#a9c0f4', opacity: 0.13, wind: [0.0, -0.42] }),
    ...[EV.knock1, EV.knock2].map((t0) => puff((T, i) => [-0.7 + 0.1 * (i % 15), 1.95, -0.16], (T) => (T > t0 && T < t0 + 0.45 ? 1 : 0), { n: 70, rise: -0.9, spread: 0.1, size: 0.34, life: 1.3, color: '#8c7a66', opacity: 0.045, wind: [0, -0.06] })),
    puff((T, i) => { const p = all.bade.card.headCenter(); return [p.x - 0.25 + 0.06 * (i % 9), p.y - 0.3, p.z - 0.05]; }, (T) => (T > 37.15 && T < 37.7 ? 1 : 0), { n: 26, rise: -0.4, spread: 0.08, size: 0.12, life: 0.9, color: '#d8ccb8', opacity: 0.28, wind: [0.02, -0.02] }),
    puff(() => { const h = all.you.card.headCenter(); return [h.x, h.y - 0.1, h.z - 0.22]; }, (T) => ((T > 35.75 && T < 36.05) || (T > 36.7 && T < 36.95) ? 1 : 0), { n: 12, rise: 0.02, spread: 0.02, size: 0.06, life: 0.8, color: '#dfe6ff', opacity: 0.2, wind: [0.04, -0.12] })];
  const grit = [EV.knock1, EV.knock2].map((t0, i) => add(noRay(burst({ at: [0, 1.98, -0.17], t0, n: 70, v: [0.05, 0.6], up: [-0.4, 0.1], size: [0.003, 0.009], color: '#8f7c64', stay: true, floor: 0.012, seed: 5 + i * 9, keepOff: 0.4 })))); for (const g of grit) g.userData.flies = true;
  const vg = vignette(w, 0.46); vg.name = 'dark edge'; vg.userData.flies = vg.userData.popOk = 'fixed to the lens'; w.dof = { focus: 2, amount: 0.3 };
  const face = (n, T) => { const f = pick(FACE[n], T); return { expr: lips(n, T) || f[1], marks: f[2] }; }, hs = Object.fromEntries(Object.keys(HANDS).map((n) => [n, HANDS[n].map((r) => (T2, c) => { c.all = all; return r(T2, c); })]));
  const LOOK = { you: (T, k) => (T > 12.9 && T < 18 ? 'youCity' : k ? 'youSit' : 'you'), dada: () => 'dada', dadaX: () => 'dadaX', bade: () => 'bade', badeX: () => 'badeX', papa: (T, k) => (k ? 'papaSit' : 'papa'), mummy: (T, k) => (k ? 'mummySit' : 'mummy'), chacha: (T) => (T < 5 ? 'chacha' : 'chachaW'), chachi: (T) => (T < 5.7 ? 'chachi' : 'chachiW'), girl: (T) => (T < 5.7 ? 'girl' : 'girlW') }, HEM = { badi: 1, chachi: 1 };
  const OLD = { dadaX: 1, bade: 1, badeX: 1 };      // they sit down and get up in the picture: jointed legs all the way, no change of drawing
  const LEAN = { badi: (T) => -0.05 * sm(1.55, 1.75, T) * (1 - sm(2.6, 2.9, T)) + 0.07 * sm(EV.pull - 0.05, EV.pull + 0.2, T) * (1 - sm(24.8, 25.2, T)), girl: (T) => 0.05 * Math.sin(T * 8) * (T < 1.6 ? 1 : 0), papa: (T) => 0.06 * sm(18, 18.2, T) * (1 - sm(21, 21.4, T)) * Math.sin(T * 7) * 0.5, chacha: (T) => (T > 15 && T < 19.2 ? 0.05 * Math.max(...[EV.bolt1, EV.bolt2, EV.bolt3].map((t) => Math.exp(-(((T - t) / 0.06) ** 2)))) : 0), you: (T) => 0.07 * sm(EV.pull - 0.05, EV.pull + 0.15, T) * (1 - sm(24.75, 25.1, T)) + (T > 40 && T < 50 ? 0.006 * Math.sin(T * 39) : 0) - 0.05 * sm(31.7, 32.0, T) * (1 - sm(33, 33.1, T)), dadaX: (T) => 0.012 * Math.sin(T * 1.1), badeX: (T) => 0.012 * Math.sin(T * 0.9 + 1), bade: (T) => -0.08 * sm(37.1, 37.3, T) * (1 - sm(37.45, 37.7, T)) };
  const bob = (n, T) => { const bd = T > 28.3 && T < 52.9 ? (n === 'badi' ? 0.082 : n === 'papa' || n === 'mummy' ? 0.075 * sm(39.3, 39.9, T) : 0) : 0; return bd + bob0(n, T); };
  const bob0 = (n, T) => { const j = (t0, k = 0.04, d = 0.09) => k * Math.exp(-(((T - t0 - 0.07) / d) ** 2)); if (n === 'you') return j(FR(0)) * 0.6 + (T > 13.4 && T < 17.3 ? 0.03 * Math.abs(Math.sin(T * 9)) * (T < 14.8 || T > 15.5 ? 1 : 0) : 0) + (T > 28.3 && T < 40 ? j(EV.knock1) + j(EV.knock2) : 0); if ((n === 'papa' || n === 'mummy') && T > 28.3 && T < 50.8) return j(EV.knock1 + 0.08) + j(EV.knock2 + 0.05) + (T > 39.1 && T < 39.8 ? 0.025 * Math.abs(Math.sin(T * 14)) : 0); if (T > 9 && T < 11) return j(FR(n.length % 3)) * 0.7; return 0; };
  function FR(i) { return EV.freeze + 0.05 * i; }

  w.onUpdate((t) => {
    const T = from + t; w.T = T; w.dof.focus = focusAt(T); w.dof.amount = 0.3 * (1 - 0.6 * (sm(42.4, 42.9, T) * (1 - sm(45, 45.5, T))) - 0.5 * sm(9.8, 10.2, T) * (1 - sm(11.2, 11.8, T))); wd.step(T); const dir = wd.key.userData.dir;
    // the living hands first, so that a hand on somebody finds them where they are
    for (const n of ['dadaX', 'dada', 'girl', 'mummy', 'you', 'badeX', 'bade', 'papa', 'chacha', 'chachi', 'badi', 'b1', 'b2']) {
      const p = placeOf(baseOf[n] || n, T), f = face(n, T), on = SHOW[n](T), quiet = (n === 'papa' || n === 'mummy') && T > 41.5 && T < 48.5, fr = f.marks?.fear ? tremble(T, f.marks.fear * 0.6) : { lean: 0, dx: 0 }, fl = (FLIP[n] || []).reduce((a, q) => a * Math.max(0.34, Math.min(1, Math.abs(T - q) / 0.05)), 1), dead = n.endsWith('X');
      all[n].update(T, t, { show: on, extra: extra(n, T), ...(quiet ? { expr: 'breathless', marks: { turn: -0.6 } } : f), look: LOOK[n] ? LOOK[n](T, p.seat) : n, hands: hs[n], light: { ...lightOf(T, dir, dead ? 0.94 : 1), ...{} }, x: p.x + fr.dx, z: p.z, y: p.y + bob(n, T), feet: p.feet, near: p.near, dir: p.dir, seat: p.seat && !OLD[n], knees: OLD[n] ? p.sit : 0, floor: n === 'badi' && T > 28.3 ? 0.082 : 0, point: (n === 'badi' && T > 1.55 && T < 2.55) || (n === 'chacha' && T > 19.35 && T < 21.3) ? 1 : -1, hem: !!HEM[n], flip: fl, lean: (LEAN[n]?.(T) || 0) + fr.lean + (p.feet ? (p.run ? -0.05 : 0) + 0.02 * Math.sin(T * 10) : 0) });
    }
    // no hard moonlight edge across a face at night
    for (const n of ['dadaX', 'badeX', 'papa', 'mummy', 'badi']) { const q = all[n], soft = T > 28.3 && T < 51.2; if (q.soft !== soft) { q.soft = soft; q.card.group.traverse((o) => { if (o.isMesh) { o.userData.rs ??= o.receiveShadow; o.receiveShadow = o.userData.rs && !soft; } }); } }
    // ---------------- things
    cl.userData.step(T); wis.userData.step(T, w.camera); pet.userData.step(T); web.userData.step(T); mo.userData.step(T, w.camera);
    const hold = (o, n, i, dx, dy, dz, on) => { const q = all[n], h = q.hands[i].userData.at; o.visible = on && q.card.group.visible && !!h; if (o.visible) { o.position.copy(h).add(V(0, dy, 0)).addScaledVector(q.ctx.right, dx).addScaledVector(q.ctx.toCam, dz); o.rotation.y = q.card.group.rotation.y; } };
    hold(pkA, 'dada', 0, 0, 0.0, -0.045, T > 14.8 && T < 18.2); hold(pkX, 'dadaX', 1, 0, 0.0, -0.045, T > 38); hold(bagC, 'chacha', 0, 0, 0.0, -0.05, T < 4); hold(bagD, 'dada', 1, 0, 0.0, -0.05, true);
    for (const [n, q] of la) { const p = placeOf(n, T); q.visible = T > 28.3 && T < 53.1; if (n === 'you' ? T < 50.85 : T < 50.8) q.userData.p = [p.x, p.z]; else q.userData.p = n === 'you' ? [-0.5, -2.05] : n === 'papa' ? [-1.22, -1.15] : [-1.6, -1.3]; q.position.set(q.userData.p[0], 0.015, q.userData.p[1] - 0.16); q.scale.y = T > 50.8 ? 0.45 : 1; }
    for (const o of [...haze, ...grit]) o.userData.step(T, w); if (T > 46) for (const g of grit) g.visible = false;
  });
  rooms(w); checks(w, shot, all, { cl, pkA, pkX, wd }); return w;
}
/** Whole walls are one mesh per material, so the lens is always "inside" their outer box: mark them as rooms with openings and use a stricter test: along any axis the nearest thing on both sides must not be the BACK of a surface. */
function rooms(w) {
  const all = [], bx = new THREE.Box3(), z = V(); w.scene.updateMatrixWorld(true);
  w.scene.traverse((o) => { if (!o.isMesh || !o.geometry || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent || o.name === 'sky' || o.name === 'white cloth') return; bx.setFromObject(o).getSize(z); if (Math.max(z.x, z.z) > 1.9) { o.userData.openings = true; if (z.y > 0.3 && o.name !== 'hills') all.push(o); } });
  const ray = new THREE.Raycaster(), n = V();
  w.insideWall = (p) => { const back = (d) => { const old = all.map((o) => o.material.side); all.forEach((o) => { o.material.side = THREE.DoubleSide; }); ray.set(p, d); ray.far = 1.2; const h = all.flatMap((o) => { const r = []; THREE.Mesh.prototype.raycast.call(o, ray, r); return r; }).sort((a, b) => a.distance - b.distance)[0]; all.forEach((o, i) => { o.material.side = old[i]; }); return !!h && n.copy(h.face.normal).transformDirection(h.object.matrixWorld).dot(d) > 0; };
    return [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].some((d) => back(d) && back(d.clone().negate())); };
  w.roomParts = all.length;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, A, o) {
  const f = shot.from, L = []; w.asserts = L; const put = (name, a, b, fn) => { if (f < b && shot.to > a) L.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || fn(T); } }); }, near = (p, q, d) => p && q && p.distanceTo(q) < d, hd = (n, i) => A[n].hands[i].userData.at;
  put('Badi Dadi holds your wrist', EV.grab + 0.06, 25.0, () => near(hd('badi', 0), hd('you', 1), 0.13)); put('Chacha\'s hand is on the bolt', 18.0, 18.86, (T) => [0, 1, 2].some((i) => near(hd('chacha', 0), V(0.16 + 0.24 * (1 - boltAt(T, i)), [1.52, 1.02, 0.6][i], -0.135), 0.3))); put('Bade Dadaji\'s hand is on the bolt', EV.un1, EV.un1 + 0.1, () => near(hd('bade', 1), V(0.25, 1.52, -0.135), 0.25));
  put('the packet has a hand in the city', 15.4, 17, () => near(o.pkA.position, hd('dada', 0), 0.12)); put('the packet has a hand at night', 40, 59.9, () => near(o.pkX.position, hd('dadaX', 1), 0.12)); put('no dead Dadaji before the door opens', 0, 38.8, () => !A.dadaX.card.group.visible); put('the brothers stand together', 41, 45, () => near(A.badeX.card.group.position, A.dadaX.card.group.position, 0.75)); put('and again in the morning', 53.9, 59.9, () => near(A.badeX.card.group.position, A.dadaX.card.group.position, 0.75));
  put('the door is shut at midnight', 29, 39, (T) => doorAt(T) === 0); put('the hand is on his brother\'s shoulder', 41.1, 45, () => near(hd('badeX', 1), A.dadaX.card.group.position.clone().setY(0.84), 0.3)); put('the lens is never inside a wall', 0, END, (T) => !w.insideWall(V(...CAM(T).p))); put('that test finds a point that is inside the wall', 0, END, () => w.roomParts > 0 && w.insideWall(V(-1.8, 1.0, -0.05)));
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); } function b7(s) { return build(s); } function b8(s) { return build(s); }
function b9(s) { return build(s); } function b10(s) { return build(s); } function b11(s) { return build(s); } function b12(s) { return build(s); } function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); }
const LINES = [0, 17, 35, 49, 66, 81, 100, 113, 126, 134, 146, 160, 173, 189, 205], B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15];
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
void W;
