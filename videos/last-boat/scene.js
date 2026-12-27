// "Everyone on the Last Boat Is Wet" (Hindi, horror, Small Tales): 17 beats on the voice's lines (storyboard.md), one camera curve (route.js), one boat on one river.
// END = 63.3 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { film, onWords, planarMirror, World } from 'cutout';
import { tremble, vignette } from '/kit/horror.js';
import { bagAt, board, CARRY, potAt, upNow, BP, coinAt, COINR, FACE, HANDS, lampAt, lips, oarAt, PALM, PATCH, plankAt, S as SC, seated, STAR, swingAt, youSit } from './acts.js';
import { burst, noRay, steam, V } from './base.js';
import { boat, FLAME, pool } from './boat.js';
import { Person, pick, seatY, sideOf } from './folk.js';
import { ghatZ, river, roll, WATER } from './river.js';
import { CAM } from './route.js';
import { bag, bird, coin, drips, hilsa, pot } from './things.js';
import { BAG, END, EV, lerp, SEAT, sm, track, W } from './time.js';
import WORDS from './words.js';

const FIVE = ['uncle', 'amma', 'girl', 'bride', 'groom'];
// what the lens is sharp on: [time, point]
const FOCUS = [[0, [0.15, 0.1, 0.4]], [3.2, [0.1, 0.1, 0.2]], [4.0, [0.2, 0.7, 0.2]], [5.0, [0.75, 0.75, 0.6]], [6.6, [2.4, 0.6, 0.2]], [8.2, [0, 0.76, -1.0]], [9.6, [0, 0.76, -1.0]], [10.8, [0, 0.05, -0.1]], [12.4, [0.5, 0.05, 0.25]], [14.2, [0.75, 0.8, 0.8]], [17.4, [0.7, 0.8, 0.8]], [18.5, [-0.75, 0.76, 0.57]], [20.4, [-0.75, 0.76, 0.57]], [21.8, [0.74, 0.8, 0.8]], [24.5, [0.74, 0.8, 0.8]], [26, [0, 0.7, -0.4]], [27.7, [0.57, 0.65, -0.34]], [29.4, [-0.4, 0.74, -0.6]], [31.3, [0.74, 0.8, 0.8]], [33.2, [0.74, 0.8, 0.8]], [35.4, [0.75, 0.6, 0.5]], [36.5, [0.6, 0.6, 0.2]], [38, [-0.55, 0.9, -0.3]], [39.2, [-0.55, 0.9, -0.3]], [40.4, [0, 0.7, 0]], [42, [0, 0.7, 0]], [43, [0.75, 0.76, 0.6]], [44.9, [0.75, 0.76, 0.6]], [46.2, [0, 0.7, 0]], [48.9, [0.66, 0.7, 0.2]], [51.6, [0.66, 0.7, 0.2]], [52.5, [0.2, 0.05, 0.2]], [54.5, [0.2, 0.05, 0.2]], [56.7, [0.72, 0.75, 0.75]], [57.8, [0.72, 0.75, 0.75]], [59.2, [0.9, 0.76, 1.0]], [61.2, [1.0, 0.8, 1.2]], [62.4, [0.4, 0.3, 0.6]], [END, [0.15, 0.1, 0.4]]];
const focusAt = track(FOCUS.map(([t, p]) => { const c = CAM(t).p; return [t, Math.hypot(...p.map((v, i) => v - c[i]))]; }));
const LAMPDIR = V(FLAME.x, FLAME.y - 0.35, FLAME.z).normalize();
const outside = (T) => T > 34.3 && T < 37.4;

function build(shot) {
  const from = shot.from, w = new World({ grade: 'night' }), s = w.scene;
  w.cameraFn = (t, c) => { const q = CAM(from + t); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.06; c.far = 420; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const mPool = planarMirror({ y: 0.004, scale: 0.42, on: () => !outside(w.T) && w.camera.position.y > 0.1 }), mRiver = planarMirror({ y: WATER, scale: 0.42 });
  const b = boat(w), pl = pool(w, mPool), rv = river(w, mRiver);
  const P = {
    you: new Person(w, 'you', SC.you, { cloth: { kind: 'legs', color: '#eadfc6' }, foot: { sandal: '#b98650' } }), uncle: new Person(w, 'uncle', SC.uncle, { cloth: { kind: 'skirt', color: '#6f86a8', stripe: '#dfe6ee' } }), amma: new Person(w, 'amma', SC.amma, { cloth: { kind: 'skirt', color: '#f1ece2', border: '#b4141f' }, foot: { ring: true }, bangles: ['#fbf8ee', '#c8202c', '#fbf8ee'] }), girl: new Person(w, 'girl', SC.girl, { cloth: { kind: 'skirt', color: '#6a3f96', border: '#e2b04a' }, foot: { anklet: true } }),
    bride: new Person(w, 'bride', SC.bride, { cloth: { kind: 'skirt', color: '#a81525', border: '#d9a236' }, foot: { alta: true, anklet: true }, bangles: ['#e8b64a', '#fbf8ee', '#c8202c', '#e8b64a'] }), groom: new Person(w, 'groom', SC.groom, { cloth: { kind: 'skirt', color: '#efe3c2', border: '#c79a3c' } }), boatman: new Person(w, 'boatman', SC.boatman), newman: new Person(w, 'newman', SC.newman, { cloth: { kind: 'legs', color: '#eadfc6' }, foot: { sandal: '#b98650' } }),
  };
  const th = { bag: bag(), coin: coin(COINR), fish: hilsa(), pot: pot(), bird: bird(), bag2: bag() }; for (const k in th) { th[k].name = k; s.add(noRay(th[k])); }
  mRiver.hide = [pl, rv.env.getObjectByName('water'), th.fish, th.pot, th.bird, ...FIVE.flatMap((n) => P[n].all)]; const youAll = [...P.you.all, th.bag]; mPool.hide = [pl, th.fish, th.pot, th.bird, ...FIVE.flatMap((n) => P[n].all)];
  // ---- light: the lantern (with shadows), its glow, the moon and the sky
  const key = new THREE.DirectionalLight('#ffb468', 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -2.4, near: 0.3, far: 9 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.position.copy(LAMPDIR).multiplyScalar(4).add(V(0, 0.3, 0.3)); key.target.position.set(0, 0.3, 0.3); s.add(key, key.target); w.sun = key; key.userData.dir = LAMPDIR.clone();
  const glowL = new THREE.PointLight('#ff9a48', 1, 7, 1.7); s.add(glowL); const hemi = new THREE.HemisphereLight('#5a78c0', '#1c1622', 1), moon = new THREE.DirectionalLight('#8fb0ff', 0.6); moon.position.set(2.5, 4, 3.2); s.add(hemi, moon);
  // ---- drops from every wet hem and toe
  const src = []; for (const n of [...FIVE, 'you']) { const q = seated(n), dx = q.fwd[0], dz = q.fwd[1], N = n === 'girl' ? 2 : 3; for (let i = 0; i < N; i++) { const f = q.feet[i % 2], side = (i - (N - 1) / 2) * 0.09, back = 0.0; src.push({ n: 38 + ((i * 7 + src.length * 5) % 21), at: (T) => { void T; return [f[0] - dx * (0.03 + back) - dz * side * (i === 2 ? 0.4 : 1), 0.115, f[2] - dz * 0.03 + dx * side * (i === 2 ? 0.4 : 1)]; }, on: (T) => (n === 'you' ? (T > BAG.pull[1] - 0.1 && T < 59.2 ? 1 : 0) : n === 'amma' ? 1 - upNow(T) : 1) }); } }
  const drop = drips(w, pl.userData.u, src);
  // ---- dust from the dry sole, smoke from the dead wick
  const dust = [EV.land, END + EV.land].map((t0, i) => burst({ at: [0.4, 0.02, 0.38], t0, n: 34, v: [0.15, 0.5], up: [0.15, 0.5], size: [0.002, 0.006], color: '#d8b98a', floor: 0.012, seed: 5 + i, life: 0.8, g: 2.2, keepOff: 0.3 })), smoke = steam({ at: () => [FLAME.x, FLAME.y + 0.1, FLAME.z], on: (T) => (T > EV.out && T < EV.out + 1.3 ? 1 : 0), n: 16, rise: 0.5, spread: 0.03, size: 0.09, life: 1.4, color: '#b9c4d8', opacity: 0.3, wind: [0.06, -0.05] }); for (const o of [...dust, smoke]) { o.userData.flies = true; s.add(noRay(o)); }
  rv.env.traverse((o) => { o.userData.popOk = 'mist and river, faded in fog'; }); vignette(w, 0.5); s.traverse((o) => { if (o.parent === s && !o.name && !o.isLight) { o.name = 'lens shade'; o.userData.flies = o.userData.popOk = 'rides with the lens'; } }); w.camera.traverse((o) => { o.userData.flies = 'rides with the lens'; }); w.dof = { focus: 2, amount: 0.3 };

  const light = (T, k = 1, dir = LAMPDIR, lampK = 1) => { const L = lampAt(T) * lampK, warm = new THREE.Color('#ffdcb0'), cold = new THREE.Color('#9db6f2'), c = cold.lerp(warm, Math.min(1, L)); return { cast: 9, level: lerp(0.72, 1.0, Math.min(1, L)) * k, tint: `#${c.getHexString()}`, shade: L > 0.4 ? '#6c6494' : '#41549c', side: L > 0.3 ? sideOf(T, dir) : 0.5, shadeK: L > 0.4 ? 0.66 : 0.7, rim: 0.22, rimTint: '#8fb0ff' }; };
  const star = (n, T) => !STAR[n].some(([a, z]) => T >= a && T <= z);

  w.onUpdate((t) => {
    const T = from + t, L = lampAt(T), rr = roll(T), up = upNow(T); w.T = T; w.dof.focus = focusAt(T); w.mirror = outside(T) || (T > 4.3 && T < 9.6) ? mRiver : mPool; (w.mirror === mRiver ? mPool : mRiver).k.value = 0; const dead = T > 42; for (const m of [mPool, mRiver]) { const base = m.hide.filter((o) => !youAll.includes(o)); m.hide = dead ? [...base, ...youAll] : base; }
    // ---- the boat's own things
    const sw = swingAt(T); b.lan.rotation.set(0.03 * Math.sin(T * 1.3), 0, sw); const on = L > 0.02; b.flame.visible = on; b.flame.scale.set(1, 0.85 + 0.2 * Math.sin(T * 19) * 0.5 + 0.15 * L, 1); b.halo.material.opacity = 0.42 * L; b.halo.visible = on; b.glass.material.opacity = 0.12 + 0.16 * L; b.wick.visible = T > EV.out && T < EV.out + 1.2; b.wick.material.color.setRGB(1.2 * (1 - sm(EV.out, EV.out + 1.2, T)), 0.25 * (1 - sm(EV.out, EV.out + 0.8, T)), 0.05); b.wick.position.y = 0.03;
    const pk = plankAt(T); b.plank.visible = !pk.gone; b.plank.position.copy(pk.p); b.plank.rotation.y = pk.ry; const og = oarAt(T), tip = V(-0.25 + 0.5 * Math.sin((T / END) * Math.PI * 48 + 1), WATER - 0.35, 6.6); b.oar.position.copy(og).add(V(0, 0.12, 0)); b.oar.quaternion.setFromUnitVectors(V(0, -1, 0), tip.clone().sub(og).normalize());
    // ---- light
    const lp = V(FLAME.x + 0.32 * Math.sin(sw), FLAME.y, FLAME.z); key.intensity = 2.1 * L; key.color.set('#ffb06a'); glowL.position.copy(lp); glowL.intensity = 3.0 * L; hemi.intensity = lerp(1.5, 0.95, L); moon.intensity = lerp(1.35, 0.55, L);
    const pu = pl.userData.u; pu.uT.value = T; pu.lamp.value = L; pu.creep.value = track([[4, 0], [9.5, 0], [12.4, 1], [40, 1], [58, 1], [61.4, 0]])(T); pu.dry.value = T < 42.3 ? 1 : T < 58 ? 0 : sm(59, 61.2, T); pu.side.value = rr > 0.05 ? rr * 1.2 : 0; rv.step(T, w.camera); drop(T); for (const o of [...dust, smoke]) o.userData.step(T, w);
    // ---- you
    { const f = pick(FACE.you, T), sit = youSit(T), bd = T < 0.95 ? board(T) : null, q = bd || { x: sit.p[0], z: sit.p[1], y: 0, fwd: sit.fwd, feet: sit.feet, seat: 1 }, fear = f[2].fear ? tremble(T, f[2].fear * 0.7) : { lean: 0, dx: 0 }, wet = sm(42.25, 42.95, T), over = sm(34.6, 35.3, T) * (1 - sm(36.0, 36.5, T)), hang = T > 39 && T < 44 ? -rr * 0.55 : 0, sigh = 0.03 * Math.exp(-(((T - W(169)) / 0.25) ** 2)), pullF = track([[11.4, 0], [11.9, 0.07], [13.4, 0.07], [14.2, 0]])(T); if (!bd && pullF) q.feet = q.feet.map((p) => [p[0] - q.fwd[0] * pullF, p[1] + 0.02 * Math.sin(Math.PI * Math.min(1, pullF / 0.07)), p[2] - q.fwd[1] * pullF]); if (!bd && T > 4.9 && T < 5.9) { const l = 0.09 * sm(5.0, 5.3, T) * (1 - sm(5.55, 5.85, T)); q.feet[1][1] += l; q.pitch = [0, -l * 3]; } if (T > 2.1 && T < 3.3) { const l = 0.18 * Math.max(0, Math.sin((T - 2.1) * 10.5)); q.pitch = [-l, -l * 0.6]; }
      if (q.pitch) q.feet = q.feet.map((p, i) => [p[0], p[1] + 0.11 * Math.abs(Math.sin(q.pitch[i] || 0)), p[2]]); P.you.update(T, t, { ...q, show: true, extra: star('you', T), expr: lips('you', T) || f[1], marks: { ...f[2], ...(wet && T < 58 ? { wetHair: 0 } : {}) }, x: q.x + fear.dx + 0.2 * over, y: (bd ? lerp(bd.y, seatY(SC.you), bd.seat) : seatY(SC.you)) + sigh + 0.1 * over, lean: fear.lean + hang - 0.12 * over + (T > 11 && T < 13 ? 0.04 * sm(11.3, 11.8, T) : 0) + (T > 21 && T < 33 ? -0.05 * sm(21.2, 21.8, T) * (1 - sm(33, 33.5, T)) : 0), wet, light: light(T), hands: HANDS.you }); }
    // ---- the five
    for (const n of FIVE) { const f = pick(FACE[n], T), q = seated(n), p = SEAT[n], dark = T > EV.out && T < EV.match, scared = T > 40 && T < 43.4, sh = scared ? tremble(T + n.length, 0.8) : { lean: 0, dx: 0 }, br = 0.004 * Math.sin(T * 2.1 + n.length * 2), idle = 0.014 * Math.sin(T * (0.9 + 0.13 * n.length) + n.length), st = { ...q, show: true, extra: star(n, T), expr: lips(n, T) || f[1], marks: f[2], x: p[0] + sh.dx, z: p[1], y: seatY(SC[n]) + br, lean: idle + sh.lean + (T > 39 && T < 44 ? -rr * 0.6 : 0), seat: 1, wet: 1, wetH: 0.42, light: light(T, dark ? 0.86 : 0.97), hands: HANDS[n] };
      if (n === 'girl') { const k = 0.05 * Math.max(0, Math.sin(T * 4.2)) * (T < 4.2 || (T > 26.5 && T < 29) ? 1 : 0.25); st.feet = q.feet.map((a, i) => [a[0], a[1] + (i ? k : 0), a[2]]); st.pitch = [0, -k * 4]; st.feet[1][1] += 0.1 * Math.abs(Math.sin(k * 4)); if (T > 48 && T < 49.2) st.lean += 0.05; st.y += 0.012 * (T > 18.6 && T < 20.8 ? Math.abs(Math.sin(T * 13)) : 0); }
      if (n === 'uncle' && T > 17.6 && T < 21) st.lean += 0.045 * Math.sin(T * 8) * sm(17.7, 18, T) * (1 - sm(20.6, 21, T)), st.y += 0.012 * Math.abs(Math.sin(T * 14)) * (T < W(66) || T > 20.6 ? 1 : 0.3);
      if (n === 'amma' && up > 0) { st.x = lerp(p[0], q.feet[0][0] * 0.5 + q.feet[1][0] * 0.5 - 0.06, up); st.z = lerp(p[1], (q.feet[0][2] + q.feet[1][2]) / 2, up); st.y = lerp(seatY(SC.amma), 0.02, up); st.seat = 1 - up; if (up > 0.55) { st.look = 'ammaUp'; st.cloth = false; } st.lean += 0.12 * Math.sin(Math.PI * Math.min(1, up)) * (up < 1 ? 1 : 0); }
      if (n === 'groom' || n === 'bride') st.lean += (n === 'groom' ? -1 : 1) * 0.04 * sm(7.8, 8.4, T) * (1 - sm(9.8, 10.4, T));
      P[n].update(T, t, st); }
    // ---- the boatman
    { const q = BP(T), f = pick(FACE.boatman, T), stoop = sm(21.0, 21.6, T) * (1 - sm(33.45, 33.7, T)), give = sm(EV.ask - 0.4, EV.ask + 0.1, T) * (1 - sm(17.3, 17.9, T)) + sm(56, 56.5, T) * (1 - sm(57.4, 57.8, T)), row = (T < 4.1 || (T > 9 && T < 11.8) || (T > 36.2 && T < 42) || (T > 46.2 && T < 54.5)) ? 1 : 0, y = -0.1 * stoop - 0.05 * give + q.bob, fw = q.feet ? q.dir : [-0.35, -0.94], ft = q.feet || [-1, 1].map((k) => [q.x + k * 0.085 * 0.94, 0, q.z - k * 0.085 * 0.35]);
      P.boatman.update(T, t, { show: true, extra: star('boatman', T), flip: [33.57, 57.95].reduce((a, q) => a * Math.max(0.74, Math.min(1, Math.abs(T - q) / 0.1)), 1), expr: lips('boatman', T) || f[1], marks: f[2], x: q.x, z: q.z, y, lean: 0.095 * stoop + 0.07 * give + row * 0.05 * Math.sin((T / END) * Math.PI * 48), seat: 0, fwd: fw, feet: ft, wet: 0, light: light(T, 0.97), hands: HANDS.boatman }); }
    // ---- the new man, on the ghat's plank; his last step is your first
    { const show = T > 58.2, q = board(T - END), gz = T < 60.7 && show ? ghatZ(T) : 0, f = pick(FACE.newman, T); if (gz) { q.z += gz; q.feet = q.feet.map((a) => [a[0], a[1], a[2] + gz]); } P.newman.update(T, t, { ...q, show, extra: star('newman', T), expr: f[1], marks: f[2], lean: q.feet && T < 62.9 ? 0.03 * Math.sin(T * 9) : 0, wet: 0, light: light(T, 0.98, LAMPDIR), hands: HANDS.newman }); th.bag2.visible = show; if (show) { th.bag2.position.copy(P.newman.ctx.local(...CARRY)); th.bag2.rotation.set(0, P.newman.card.group.rotation.y + 0.06, 0); } }
    // ---- what they carry
    { const q = bagAt(T), c = P.you.ctx, hold = (o, cx) => { o.position.copy(cx.local(...CARRY)); o.rotation.set(0, cx.p.card.group.rotation.y + 0.06, 0); }; hold(th.bag, c); if (q) { const u = T < 5 ? sm(EV.sit - 0.3, EV.sit - 0.02, T) : 1, a = th.bag.position.clone(), y0 = th.bag.rotation.y; th.bag.position.lerpVectors(a, q.p, u); th.bag.position.y += 0.1 * Math.sin(Math.PI * u); th.bag.rotation.set(0, lerp(y0, q.yaw, u), 0); } th.bag.userData.wet(sm(42.0, 42.6, T)); }
    { const q = coinAt(T, P); th.coin.visible = !!q; if (q) { th.coin.position.copy(q); th.coin.scale.setScalar(Math.max(0.05, sm(EV.coinOut - 0.12, EV.coinOut + 0.06, T) * (1 - sm(58.72, 59.0, T)))); th.coin.rotation.set(0.95, P.you.card.group.rotation.y, 0, 'YXZ'); } }
    { const h = P.uncle.hands[0].userData.at; th.fish.position.copy(h).add(V(0, -0.02, 0.01)); th.fish.rotation.set(0, P.uncle.card.group.rotation.y + 0.15, -sw * 0.8 + 0.05 * Math.sin(T * 2.3)); th.fish.scale.setScalar(1.0); }
    { const c = P.amma.ctx; th.pot.position.copy(potAt(T, c)); th.pot.rotation.set(0, 0.4, -0.05); const g = P.girl.hands[0].userData.at; th.bird.position.copy(g).add(V(0, 0.035, 0)); th.bird.rotation.set(0, P.girl.card.group.rotation.y, 0.1); th.bird.userData.nod(0.12 * Math.sin(T * 3) + 0.4 * Math.sin(T * 12) * sm(26.8, 27.1, T) * (1 - sm(28.4, 28.8, T))); }
  });
  w.people = P; w.things = th; checks(w, shot, P, th, pl); return w;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot, P, th, pl) {
  const f = shot.from, A = []; w.asserts = A; const put = (name, [a, b], fn) => { if (f < b && shot.to > a) A.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || fn(T); } }); }, near = (a, b, d) => a.distanceTo(b) < d;
  put('the coin is in a hand', [EV.coinOut, 20.3], () => Math.min(...['you', 'boatman'].map((n) => th.coin.position.distanceTo(P[n].hands[1].userData.at))) < 0.07); put('the coin comes back in a hand', [55.7, 58.9], () => Math.min(...['you', 'boatman'].map((n) => th.coin.position.distanceTo(P[n].hands[1].userData.at))) < 0.07);
  put('your place is dry', [1.0, 40], () => pl.userData.u.dry.value === 1); put('your place is wet', [42.6, 57.5], () => pl.userData.u.dry.value === 0); put('the bag lies on your feet', [42.1, 51.9], () => th.bag.position.y < 0.02 && th.bag.position.distanceTo(P.you.feet.children[0].position) < 0.42);
  put('five sit as before', [44.4, 52], () => FIVE.every((n) => P[n].card.group.position.y < 0)); put('his hand is on the plank', [EV.push, 6.95], () => near(P.boatman.hands[0].userData.at, th.bag.position, 9)); void PALM; void PATCH;
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); }
function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); } function b10(s) { return build(s); } function b11(s) { return build(s); } function b12(s) { return build(s); }
function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); }
const LINES = [0, 11, 20, 31, 46, 55, 72, 91, 104, 116, 126, 138, 155, 172, 183, 193, 202], B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17];
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
