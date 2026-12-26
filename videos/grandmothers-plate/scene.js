// "Grandmother's Plate" (Hindi, horror): 15 beats on the voice's lines (storyboard.md), one camera through one haveli, everything on film time.
// END = 55.06
import * as THREE from 'three';
import { CARD_H, film, GEO, GRIPS, onWords, PX_M, World } from 'cutout';
import { vignette } from '/kit/horror.js';
import { colorTex, softSprite } from '/kit/nature.js';
import { ball, box, clamp, cyl, E, END, F2, group, groundY, hour, HOURS, lerp, mesh, rnd, sm, span, STAIR, std, TAKHT, V, W, WORDS } from './base.js';
import { curve } from './curve.js';
import { camAt, R } from './route.js';
import { haveli, paint } from './haveli.js';
import { ACT, hidden, person, seatAt, whereAt } from './people.js';
import { kitchen, passing, rollingPot, roti, thali, writing } from './props.js';
import { cat } from './cat.js';
import { claw, skull, thing } from './thing.js';

const focus = curve(R.map(([t, p, l]) => [t, Math.max(0.5, Math.hypot(...l.map((v, i) => v - p[i])))])), KISSES = [W(68), W(124), 37.62, 47.55, W(167) + 0.05];
/** open / round / shut mouth on the syllables of words a..b */
const talk = (T, a, b, A, O, M) => { if (T < W(a) - 0.02 || T > E(b) + 0.05) return null; for (let i = a; i <= b; i++) if (T >= W(i) && T < E(i) - 0.03) { const k = Math.floor((T - W(i)) / 0.105); return k % 2 ? M : (i + k) % 3 ? A : O; } return M; };
// ================================================================ light on the people, by hour and place
function lightAt(T, p, key) {
  const h = HOURS[hour(T)].card; if (key === 'dadi' && (T < 3.4 || T > 54.4)) return { level: 0.98, tint: '#f7dcb8', side: 0.45, shade: '#a9857c', cast: 2.6 };
  if (hour(T) === 1) return { ...h, shade: '#b9a6c8' }; if (hour(T) === 2) return { ...h, shade: '#9a6a9c', rim: 0.5, rimTint: '#ff9a50' };
  if (T < 21.6) { const k = T < 20.8 ? 1 : 1 - sm(20.8, 21.6, T); return { level: 1.06, tint: k > 0.5 ? '#ffdcb0' : '#eadfe0', side: 0.55, shade: '#6b6fb4', rim: 0.4, rimTint: '#8fb0ff' }; }
  if (T < 29.6) return { level: 1.06, tint: '#ffe3bd', side: -0.45, shade: '#6f78a8' }; if (T < 37.6) return { level: 1.14, tint: '#d5defc', side: 0.4, shade: '#7480c0', rim: 0.5, rimTint: '#9db8ff' };
  const dark = sm(49.9, 50.6, T); return { level: 1.16 - 0.12 * dark, tint: '#d9e1fb', side: 0.4, shade: '#707cc0', rim: 0.4, rimTint: '#a8c0ff' };
}
// ================================================================ one world for a beat, on film time
function build(s) {
  const from = s.from, F = (t) => from + t, w = new World({ grade: 'night' }), sc = w.scene, on = (fn) => w.onUpdate((t) => fn(F(t))), near = (a, b) => s.from < b + 0.05 && s.to > a - 0.05;
  w.cameraFn = (t, c) => { const T = F(t), k = camAt(T), hit = KISSES.reduce((a, t0) => a + (T > t0 ? Math.exp(-(T - t0) * 8) : 0), 0) * 0.011, sway = clamp(T / 0.6) * clamp((END - T) / 0.6); c.position.set(k.pos[0] + hit * Math.sin(T * 61) + 0.006 * sway * Math.sin(T * 1.3), k.pos[1] + hit * Math.sin(T * 73), k.pos[2] + 0.006 * sway * Math.sin(T * 1.7 + 1)); c.lookAt(c.position.x + k.dir[0], c.position.y + k.dir[1], c.position.z + k.dir[2]); c.fov = k.fov; c.near = 0.035; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const H = haveli(w, F); w.H = H; w.dof = { focus: 2, amount: 0.42 }; on((T) => { w.dof.focus = focus(T)[0]; w.dof.amount = 0.42 - 0.3 * sm(34.9, 35.3, T) * (1 - sm(36.6, 37, T)) - 0.25 * sm(46.4, 46.8, T) * (1 - sm(47.6, 48, T)); }); vignette(w, 0.34);
  // ---- people of this beat
  const P = {}; for (const k of Object.keys(ACT)) { let show = false; for (let T = s.from - 0.05; T <= s.to + 0.05; T += 0.1) if (!hidden(k, T)) show = true; if (show) P[k] = person(w, F, k, lightAt); } w.P = P;
  if (P.uncle) P.uncle.talk = (T) => talk(T, 19, 23, 'jokeA', 'jokeA', 'jokeM');
  if (P.dadi) { P.dadi.talk = (T) => talk(T, 54, 56, 'warnA', 'warnO', 'warnM'); P.dadi.pitch = (T) => { const u = T > END - 0.55 ? T - END : T; return u < 4 ? 0.42 * (1 - sm(1.05, 1.7, u)) : 0.3 * sm(4.3, 4.5, T) * (1 - sm(4.6, 4.9, T)); }; }
  if (P.you) { P.you.pitch = (T) => 0.22 * sm(34.42, 34.7, T) * (1 - sm(34.75, 35.0, T)); P.you.lean = (T) => (T > 9.0 && T < 10.4 ? -0.1 * sm(9.0, 9.5, T) : 0) + (T > 36.95 && T < 37.7 ? -0.14 : 0); }
  on(() => 0); w.onUpdate((t) => { for (const k in P) P[k].update(t); });
  const hand = (c, x, y, z) => c.pivot.localToWorld(V(x, y, z)), gripOf = (pose, sd = 'R') => (GRIPS[pose] || GRIPS.stand)[sd];
  // ---- lamps
  on((T) => {
    const fl = 0.93 + 0.07 * Math.sin(T * 21) * Math.sin(T * 6.7), lit = T > 10.6 && T < 30.62 ? 1 - 0.75 * (T > 30.2 ? Math.abs(Math.sin(T * 47)) : 0) : 0; H.yardLamp.userData.flame(lit); H.yardLight.intensity = lerp(0.8, 5, sm(15.06, 15.9, T)) * lit * fl; if (T > 18.1 && T < 18.7) H.yardLight.intensity *= 0.6 + 0.4 * Math.abs(Math.sin(T * 33));
    const u = T > END - 0.55 ? T - END : T, L = H.dadiLamp, d = P.dadi; L.visible = u < 3.3; L.userData.flame(1); if (d && u >= 2.0 && u < 3.3) { const g = gripOf('stand'), q = hand(d.card, g[0], g[1] - 0.52, 0.05), k = sm(2.0, 2.35, u); L.position.set(lerp(0.98, q.x, k), lerp(F2, q.y, k), lerp(-3.78, q.z, k)); } else L.position.set(0.98, F2, -3.78);
    const G = H.dadiLight; if (u < 3.4) { G.color.set('#ffa552'); G.position.set(L.position.x + 0.25, L.position.y + 0.5, L.position.z + 0.25); G.intensity = 5.5 * fl * (1 - sm(3.0, 3.36, u)); } else if (T < 11) { G.color.set('#fff0d8'); G.position.set(0.6, F2 + 2.0, -3.2); G.intensity = 9 * (1 - sm(10.16, 10.86, T)); } else if (T < 15.4) G.intensity = 0; else { G.color.set('#8fa8ff'); if (T < 22) { G.position.set(-0.9, 1.2, -3.45); G.intensity = 1.5 * sm(15.4, 16, T); } else { const near2 = sm(36.45, 36.8, T) * (1 - sm(38.4, 39, T)); G.position.set(T < 34.4 ? -2.4 : T < 40 ? lerp(lerp(-2.4, -3.3, sm(34.4, 35, T)), 0.9, near2) : lerp(-1.9, 0.6, sm(48, 49, T)), F2 + (T > 34.4 && T < 36.5 ? 1.25 : 1.75), T < 40 ? -3.5 : -3.35); G.intensity = T < 34.4 ? 4.5 : T < 36.5 ? 1.5 : T < 40 ? 4.5 : T < 48 ? 5 : 9; } }
  });
  const smoke = Array.from({ length: 6 }, () => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(), color: '#aeb6cc', transparent: true, opacity: 0, depthWrite: false })); q.raycast = () => {}; sc.add(q); return q; }); on((T) => smoke.forEach((q, i) => { const u = (T - 30.62 - i * 0.13) / 1.6; q.visible = u > 0 && u < 1; q.position.set(0.42 + 0.05 * Math.sin(T * 2 + i), 0.72 + u * 0.7, -1.6); q.scale.setScalar(0.1 + 0.3 * u); q.material.opacity = 0.35 * (1 - u); }));
  // ---- doors, chain, gate
  on((T) => { H.doorOpen(1.42 * sm(37.42, 37.72, T) * (1 - sm(47.22, 47.52, T)) + 0.05 * Math.sin((T - 37.7) * 14) * Math.exp(-Math.max(0, T - 37.7) * 4) * (T > 37.7 && T < 47 ? 1 : 0)); const a = sm(47.7, 48.0, T), miss = Math.sin(Math.PI * clamp((T - 47.7) / 0.3)) * 0.4; H.chain(T < 47.7 ? 0 : T < 48.02 ? miss * a : sm(48.02, W(167) + 0.08, T), T); H.gateOpen(1.75 * (T > 4 && T < 10.4 ? 1 : 0) + (T >= 10.4 ? 1.75 * (1 - sm(15.02, 15.42, T)) : 0)); });
  // ---- the thali
  const pl = thali(sc), bread = pl.userData.bread, loose = roti(0.09); sc.add(loose); const Pk = V(1.76, F2, -3.45), fists = [0, 1].map(() => { const f = mesh(ball(0.032, 14), std('#14100f'), 0, 0, 0, false); sc.add(f); return f; }); w.plate = pl;
  const flat = (x, y, z, ry = 0.3) => { pl.position.set(x, y, z); pl.rotation.set(0, ry, 0); };
  on((T) => {
    const u = T > END - 0.55 ? T - END : T, U = pl.userData; pl.visible = !(T > 6.5 && T < 10.5); U.food.visible = u < 3.42; U.lick.visible = u > 3.42 && T < 50; bread.visible = T > 29.4 && T < 35.05; loose.visible = (T > 28.2 && T <= 29.4) || (T >= 35.05 && T < 36.32); fists.forEach((f) => { f.visible = false; });
    const held = (c, pose, z, tilt, drop = 0) => { const a = gripOf(pose, 'L'), b = gripOf(pose, 'R'), y = (a[1] + b[1]) / 2 + 0.03 - drop; pl.position.copy(hand(c, 0, y, z)); pl.quaternion.copy(c.group.quaternion); pl.rotateX(tilt); fists.forEach((f, i) => { f.visible = c.group.visible && !(i && T >= 29.0 && T < 29.42); f.position.copy(hand(c, (i ? 1 : -1) * 0.2, y - 0.03, z + 0.03)); }); };
    if (u < 4.38) flat(lerp(1.24, Pk.x, 1 - (1 - clamp((u + 0.6) / 2.6)) ** 2), F2 + 0.002, Pk.z, 0.3);
    else if (T < 7.7 && P.dadi) { held(P.dadi.card, 'plateHug', 0.1, 0.95); const k = sm(4.38, 4.7, T); if (k < 1) { const q = pl.position.clone(), r = pl.quaternion.clone(); flat(Pk.x, F2 + 0.002, Pk.z); pl.position.lerp(q, k); pl.quaternion.slerp(r, k); fists.forEach((f) => { f.visible = false; }); } }
    else if (T < 20.35 || !P.you) flat(TAKHT.x + 0.34, 0.425, TAKHT.z + 0.28, 0.6);
    else if (T < 35.0) { held(P.you.card, 'tray', 0.16, 0.62); const k = sm(20.3, 20.6, T); if (k < 1) { const q = pl.position.clone(), r = pl.quaternion.clone(); flat(TAKHT.x + 0.34, 0.425, TAKHT.z + 0.28, 0.6); pl.position.lerp(q, k); pl.quaternion.slerp(r, k); } }
    if (T >= 35.0 && T < 50 && P.you) { const a = V(0.72, F2 + 0.62, -3.42), v = clamp((T - 35.0) / 0.3), d = T - 35.3; pl.position.set(lerp(a.x, 1.02, clamp((T - 35) / 0.7)), Math.max(F2 + 0.003, lerp(a.y, F2 + 0.003, v * v)), lerp(a.z, -3.32, v)); const wob = d > 0 ? 0.5 * Math.exp(-d * 3.4) : 0; pl.rotation.set(d < 0 ? 0.62 + 1.2 * v : wob * Math.cos(T * 24), 0.3, d < 0 ? 0 : wob * Math.sin(T * 24)); if (d > 0) pl.position.y += 0.07 * wob; }
    else if (T >= 35.0 && T < 50) flat(0.98, F2 + 0.003, -3.32);
    U.steam.forEach((q, i) => { const v = (T * 0.55 + i / 7) % 1; q.visible = u < 3.2; q.position.set(pl.position.x + 0.05 * Math.sin(i * 2.4 + T) - 0.02, pl.position.y + 0.05 + 0.34 * v, pl.position.z + 0.05 * Math.cos(i * 3.1)); q.scale.setScalar(0.09 + 0.16 * v); q.material.opacity = 0.26 * Math.sin(Math.PI * v); });
    // the last roti: out of the basket onto the plate, then off the plate and away down the gallery
    if (T <= 29.4) { const v = sm(29.16, 29.4, T), a = V(-1.2, 1.41, 3.0); loose.position.lerpVectors(a, pl.position, v); loose.position.y += 0.1 * Math.sin(Math.PI * v); loose.quaternion.identity().slerp(pl.quaternion, v); } else { const v = T - 35.05, g = v < 0.32; loose.position.set(g ? lerp(0.72, 0.42, v / 0.32) : 0.42 - 2.5 * (1 - Math.exp(-(v - 0.32) * 1.15)), g ? lerp(F2 + 0.66, F2 + 0.092, (v / 0.32) ** 2) : F2 + 0.092, -3.36 - 0.05 * Math.sin(v * 3)); loose.rotation.set(Math.PI / 2, 0, 0); loose.rotation.order = 'YXZ'; loose.rotation.y = 0.1; loose.rotateY(-v * 13); }
  });
  if (near(2.8, 4.2)) passing(w, F, [Pk.x, Pk.z]);
  if (near(18, 36)) rollingPot(w, F);
  if (near(15.4, 31.6) || near(4.3, 7.8)) kitchen(w, F, s.from < 10);
  // ---- the lap and the shawl while you sit on the takht; the open book in front of you
  if (near(10.4, 31)) { const lap = mesh(ball(0.3, 34).scale(1.45, 0.5, 1.05), std('#ffffff', { map: quilt() }), TAKHT.x, TAKHT.h + 0.02, TAKHT.z + 0.02), bk = group(sc, TAKHT.x + 0.05, TAKHT.h + 0.03, TAKHT.z + 0.36), kn = [-1, 1].map((k) => mesh(ball(0.12, 20).scale(1, 0.8, 1.2), std('#ffffff', { map: quilt() }), TAKHT.x + k * 0.26, TAKHT.h + 0.08, TAKHT.z + 0.12)); sc.add(lap, ...kn); for (const k of [-1, 1]) { const p = mesh(box(0.15, 0.014, 0.2), std('#f2ead4'), k * 0.075, 0.012, 0); p.rotation.z = k * 0.09; bk.add(p); for (let i = 0; i < 7; i++) bk.add(mesh(box(0.11, 0.001, 0.005), std('#6a6257'), k * 0.075, 0.0205 + 0.0068 * 1, -0.075 + i * 0.024, false)); } bk.add(mesh(box(0.33, 0.008, 0.215), std('#7d2f2a'), 0, 0.002, 0)); on((T) => { const k = seatAt(T); lap.visible = kn[0].visible = kn[1].visible = T > 15.4 && T < 20.7 && k > 0.35; }); }
  // ---- a school book in your arm at the gate
  // ---- the cat: licking its lips in the yard in the morning, terrified in the kitchen at midnight
  if (near(4.8, 7.6)) { const c = cat(1.25), k = c.userData.pose('sit'); c.position.set(0.32, 0, -0.42); sc.add(c); w.cat = c; on((T) => { c.visible = T > 4.4 && T < 7.6; c.rotation.y = Math.atan2(w.camera.position.x - 0.32, w.camera.position.z + 0.42); k.userData.head.rotation.x = -0.3 + 0.07 * Math.sin(T * 7); }); }
  if (near(21.5, 30.5)) { const c = cat(1.3), k = c.userData.pose('fear'); c.position.set(-1.36, 0, 5.36); sc.add(c); w.cat = c; on((T) => { c.position.x = -1.36 + 0.0035 * Math.sin(T * 71); c.position.z = 5.36 + 0.003 * Math.sin(T * 83 + 1); c.rotation.y = -2.45; k.userData.head.rotation.set(-0.42 + 0.02 * Math.sin(T * 63), 0.1 * sm(27.9, 28.3, T), 0); }); }
  // ---- arms that really reach: a black line arm from the shoulder of the card to a point in the world
  const ink = std('#14100f'), rod = (m, p, q, r) => { span(m, p, q); m.scale.x = m.scale.z = r; }, reach = (who, sd, live, tip, { finger = false, elbow = [0.02, -0.13, 0.05] } = {}) => {
    const g = group(sc), a1 = mesh(cyl(1, 1, 1, 10), ink), a2 = mesh(cyl(1, 1, 1, 10), ink), ej = mesh(ball(0.0085, 8), ink), fist = mesh(ball(0.03, 14), ink), fs = [0, 1, 2].map(() => mesh(cyl(1, 1, 1, 8), ink)); g.add(a1, a2, ej, fist, ...fs);
    on((T) => { const vis = !!P[who] && live(T) && P[who].card.group.visible; g.visible = vis; if (!vis) return; const c = P[who].card, a = hand(c, sd * 74 * PX_M, (CARD_H - (GEO.BODY_TOP + 78)) * PX_M, 0.02), e = V(...tip(T)), d = e.clone().sub(a).normalize(), h = e.clone().addScaledVector(d, finger ? -0.075 : -0.02), rt = V(1, 0, 0).applyQuaternion(c.group.quaternion), mid = a.clone().lerp(h, 0.5).addScaledVector(rt, elbow[0]).add(V(0, elbow[1], 0)).addScaledVector(V(0, 0, 1).applyQuaternion(c.group.quaternion), elbow[2]); const q = 0.0062 * P[who].S / 0.8; rod(a1, a, mid, q); rod(a2, mid, h, q); ej.position.copy(mid); ej.scale.setScalar(0.72); fist.scale.setScalar(0.85); fist.position.copy(h); fs.forEach((f, i) => { if (finger) { f.visible = !i; if (!i) rod(f, h, e, 0.0075); } else { f.visible = true; const q = h.clone().addScaledVector(d, 0.045).add(V(0, (i - 1) * 0.024, 0)); rod(f, h, q, 0.007); } }); });
  };
  if (near(36, 48)) {
    const wr = writing(w, F); w.plan = wr.plan; w.note = wr.note; const lineY = (i) => F2 + 1.86 + 0.43 - ((140 + i * 246) / 1024) * 0.86, tip = curve([[40.1, 4.0, F2 + 1.2, -4.5], [41.2, 3.76, lineY(0), -4.77], [41.9, 3.76, lineY(0), -4.77], [42.1, 3.84, lineY(1), -4.77], [43.05, 3.84, lineY(1), -4.77], [43.26, 3.72, lineY(2), -4.77], [43.7, 3.72, lineY(2), -4.77], [43.85, 3.64, lineY(3), -4.77], [44.05, 3.64, lineY(3), -4.77], [W(152), wr.room.x + 0.03, wr.room.y, -4.77], [46.3, wr.room.x + 0.03, wr.room.y, -4.77], [46.55, 4.0, F2 + 0.9, -4.4]]);
    reach('you', -1, (T) => T > 40.15 && T < 46.55, tip, { finger: true, elbow: [-0.2, -0.06, 0.12] });
  }
  if (near(46.9, 49)) {                                                     // both hands slam the leaves, then the left one takes the chain over
    const hook = (T) => { const k = T < 47.7 ? 0 : T < 48.02 ? 0.4 * Math.sin(Math.PI * clamp((T - 47.7) / 0.3)) : sm(48.02, W(167) + 0.08, T); return [2.55 + 0.12 * Math.sin(Math.PI * k), F2 + lerp(0.92, 1.25, k), lerp(-3.4, -3.66, k)]; };
    reach('you', 1, (T) => T >= 46.98 && T < 48.92, (T) => { const a = [2.62, F2 + 1.0, -3.72]; return a.map((v, i) => lerp(v, [2.6, F2 + 0.95, -3.86][i], sm(47.55, 47.8, T))); }, { elbow: [0.06, -0.12, 0.05] });
    reach('you', -1, (T) => T >= 46.98 && T < 48.92, (T) => { const a = [2.62, F2 + 1.1, -3.3], h = hook(T), k = sm(47.5, 47.72, T); return a.map((v, i) => lerp(v, h[i], k)); }, { elbow: [-0.08, -0.12, 0.05] });
  }
  if (near(0, 1) || near(54.4, END)) for (const sd of [-1, 1]) reach('dadi', sd, (T) => { const u = T > END - 0.55 ? T - END : T; return u < 0.95; }, () => [pl.position.x - 0.11, F2 + 0.05, pl.position.z - sd * 0.13], { elbow: [sd * 0.05, 0.02, 0.04] });
  if (near(28.8, 29.6)) reach('you', 1, (T) => T >= 29.0 && T < 29.42, (T) => { const c = P.you.card, k = sm(29.0, 29.15, T), s0 = hand(c, 0.2, 0.75, 0.1); return T < 29.16 ? [lerp(s0.x, -1.24, k), lerp(s0.y, 1.44, k), lerp(s0.z, 3.02, k)] : [loose.position.x - 0.02, loose.position.y + 0.02, loose.position.z + 0.03]; }, { elbow: [0.05, -0.1, 0.05] });
  if (near(13, 15)) reach('dadi', 1, (T) => T > 13.12 && T < 14.32 && !!P.you, (T) => { const g = gripOf(T < 14.2 ? 'stand' : 'hold', 'L'), q = hand(P.you.card, g[0] + 0.02, g[1] + 0.06, 0.05), k = sm(13.12, 13.5, T), a = [0.9, 0.62, 2.36]; const pull = 0.02 * Math.sin(T * 17) * k; return [lerp(a[0], q.x, k) + pull, lerp(a[1], q.y, k), lerp(a[2], q.z, k)]; }, { elbow: [0.0, -0.06, 0.05] });
  if (near(4, 4.9)) reach('dadi', 1, (T) => T > 4.1 && T < 4.62, (T) => { const k = sm(4.12, 4.34, T), r = [pl.position.x - 0.15, pl.position.y + 0.03, pl.position.z + 0.02]; return [1.2, F2 + 0.45, -3.4].map((v, i) => lerp(v, r[i], k)); }, { elbow: [0.05, 0.1, 0.02] });
  // ---- it
  if (near(4.8, 7.7)) { const g = thing(sc), ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); g.traverse((o) => { if (o.isMesh) { o.material = ghost; o.receiveShadow = false; } }); on((T) => g.userData.pose({ at: [-1.35, 0, 0.62], yaw: 0.6, stoop: 0.35, hands: [null, { at: [-0.75, 1.5, 0.75] }], t: T })); }
  const spans = [[15.3, 16.2], [16.4, 18.6], [34.9, 37.0], [46.4, 47.7], [49.8, 54.55]];
  if (spans.some(([a, b]) => near(a, b))) {
    const g = thing(sc), hd = g.userData.parts.head, claws = g.userData.parts.hand; w.it = g; let voiceO = 0;
    const gait = (x0, x1, t0, t1, T, z, lift = 0.1, F2 = 2.7) => { const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.62)), u = clamp((T - t0) / (t1 - t0)) * n, k = Math.min(n - 1, Math.floor(u)), f = u - k, at = (j) => lerp(x0, x1, j / n), a = k % 2, feet = []; feet[a] = [lerp(at(k - 1 < 0 ? 0 : k - 1), at(k + 1), sm(0, 1, f)), F2 + lift * Math.sin(Math.PI * f), z + (a ? -0.1 : 0.1)]; feet[1 - a] = [at(k), F2, z + (a ? 0.1 : -0.1)]; return { x: lerp(at(k), at(k + 1), f) - 0.12 * Math.sign(x1 - x0) * 0, feet }; };
    on((T) => {
      g.visible = spans.some(([a, b]) => T > a && T < b); if (!g.visible) return; hd.userData.mouth(0); hd.userData.look(0, 0);
      if (T < 16.3) { const z = 0.35, y = groundY(-3.7, z, 0); g.userData.pose({ at: [-3.72, y, z], yaw: 1.57, hip: 0.42, stoop: 0.9, hands: [{ at: [-3.18, y + 0.75, 0.05], curl: 0.85 }, { at: [-3.4, y + 0.02, 0.62], curl: 0.4 }], t: T, feet: [[-3.7, y, z + 0.1], [-3.72, groundY(-3.7, -0.05, 0), -0.05]] }); }
      else if (T < 20) { const q = gait(-2.75, 0.75, 16.35, 18.25, T, -3.35, 0.1, 0); g.userData.pose({ at: [q.x, 0, -3.35], yaw: 1.57, headYaw: -1.2 * sm(16.6, 17.1, T), stoop: 0.95, hip: 1.02, feet: q.feet, hands: [{ at: [q.x + 0.62, 1.0, -3.15], curl: 0.3 }, { at: [q.x + 0.5, 0.75, -3.6], curl: 0.3 }], t: T }); }
      else if (T < 40) {                                                   // up the last steps, one hand on the post, then its head leans out into the gallery
        const st = [[34.9, -3.72, -1.55], [35.35, -3.7, -1.9], [35.8, -3.62, -2.3], [36.15, -3.0, -2.86], [36.8, -2.35, -2.98]]; let i = 0; while (i < 3 && T >= st[i + 1][0]) i++; const A = st[i], B = st[i + 1], f = clamp((T - A[0]) / (B[0] - A[0])), e = sm(0.15, 1, f), gy = (z) => groundY(-3.7, z, z < -2.6 ? 1 : 0), x = lerp(A[1], B[1], e), z = lerp(A[2], B[2], e), y = lerp(gy(A[2]), gy(B[2]), sm(0.1, 0.8, f)), od = i % 2, fA = [A[1], gy(A[2]), A[2]], fB = [lerp(A[1], B[1], e), y + 0.1 * Math.sin(Math.PI * f), z], feet = od ? [fA, fB] : [fB, fA];
        g.userData.pose({ at: [x, y, z], yaw: Math.PI * 0.53, hip: 1.1, stoop: 0.72, headTilt: 0.45 * sm(35.9, 36.35, T), feet, hands: [{ at: [-3.13, F2 + 1.24, -2.52], curl: 0.95, rot: [0.2, 1.4, -0.5] }, { at: [x + 0.45, y + 0.95, z - 0.35], curl: 0.3 }], t: T });
      }
      else if (T < 48) { const q = gait(-1.6, 1.15, 46.4, 47.7, T, -3.45); g.userData.pose({ at: [q.x, F2, -3.45], yaw: 1.57, stoop: 0.85, hip: 1.05, headTilt: 0.3, feet: q.feet, hands: [{ at: [q.x + 0.75, F2 + 1.25, -3.2], curl: 0.1 }, { at: [q.x + 0.6, F2 + 0.95, -3.72], curl: 0.15 }], t: T }); }
      else {
        const inn = sm(49.95, 50.45, T), away = sm(54.12, 54.5, T), o = T > W(178) && T < E(181) ? talkO(T) : 0; voiceO = o; const x = lerp(1.35, 1.99, inn), z = -3.45 + 0.75 * away; const hx = lerp(1.7, 2.32, inn); g.userData.pose({ at: [x, F2, z], yaw: 1.57, hip: 1.02, stoop: 0.5, headAt: [hx, F2 + 1.62 + 0.012 * Math.sin(T * 1.9), z], headTilt: 0.05 + 0.05 * Math.sin(T * 0.9), t: T, feet: [[2.17, F2 + 0.09 * Math.sin(Math.PI * clamp((T - 54.12) / 0.38)), -3.33 + 0.75 * away], [2.17, F2, -3.51 + 0.75 * sm(54.2, 54.55, T)]], hands: [{ at: [lerp(2.1, 2.43, sm(W(173), W(173) + 0.35, T) * (1 - sm(53.6, 53.9, T))), F2 + 1.12, -3.43], rot: [0, 0, -Math.PI / 2], curl: 0.25 + 0.5 * sm(W(174), W(174) + 0.5, T), elbow: [-1, -0.6, 0] }, null] });
        hd.userData.mouth(o); hd.userData.look(0.0, -0.25 + 0.0 * voiceO); void claws;
      }
    });
  }
  if (near(53.6, END)) {                                                    // its body comes down in front of the cat hole and moves aside: behind it, it is Dadi's night again
    const tx = paint('gp-body', 256, 512, (x) => { x.clearRect(0, 0, 256, 512); x.filter = 'blur(9px)'; x.fillStyle = '#060509'; x.fillRect(26, 0, 204, 512); x.filter = 'none'; }), bd = mesh(new THREE.PlaneGeometry(1.15, 2.0), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), 2.33, F2 + 0.95, -3.4, false); bd.rotation.y = Math.PI / 2; bd.renderOrder = 40; bd.raycast = () => {}; sc.add(bd); on((T) => { bd.visible = T > 53.8 && T < 54.95; bd.position.z = -3.4 + (T < 54.5 ? 1.15 * (1 - sm(53.9, 54.3, T)) : -1.2 * sm(54.56, 54.84, T)); });
  }
  if (near(27.6, 29.6)) { const C2 = [0, 1].map((i) => { const c = claw(1.25); c.traverse((o) => { o.userData.openings = true; }); sc.add(c); return { c, x: -2.05 + i * 0.46 }; }); w.claws = C2; on((T) => C2.forEach(({ c, x }, i) => { const off = sm(28.92 + 0.05 * i, 29.06 + 0.05 * i, T); c.visible = T > 27.5 && T < 29.3; c.position.set(x, 2.1 - 0.02 * off + 0.5 * sm(29.02 + 0.05 * i, 29.18 + 0.05 * i, T), 2.88 - 0.36 * off); c.rotation.set(0, Math.PI, (i ? -1 : 1) * 0.12); c.rotateX(0.05 + 0.9 * off); c.userData.curl(0.12 + 0.12 * Math.max(0, Math.sin(T * 9 + i)) * sm(28.2, 28.5, T) + 0.6 * off, T); })); }
  sc.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; });
  return w;
}
const quilt = () => colorTex('gp-quilt', 256, 256, (u, v) => { const a = (u * 10) % 1, b = (v * 6) % 1, d = Math.hypot(a - 0.5, b - 0.5); return a < 0.07 || b < 0.07 ? [222, 170, 84] : d < 0.2 ? [226, 214, 190] : (Math.floor(u * 10) + Math.floor(v * 6)) % 2 ? [122, 34, 52] : [40, 74, 104]; });
const talkO = (T) => { for (let i = 178; i <= 181; i++) if (T >= W(i) && T < E(i) - 0.02) return 0.15 + 0.6 * Math.abs(Math.sin((T - W(i)) * 15)); return 0.05; };
void skull; void rnd; void STAIR; void lerp; void whereAt;
/** What the numbers check in a beat: the words the camera answers to, and the things that must be seen. */
function beat(s, { keys = [], see = [] }) { const w = build(s); w.keyTimes = keys.map((i) => W(i) - s.from); w.focus = see.map(([name, obj, T, minArea]) => ({ name, obj: () => obj(w), times: [T - s.from], minArea })); return w; }
function b1(s) {
  return beat(s, { keys: [2, 7, 11], see: [['the plate', (w) => w.plate, 0.4, 0.02], ['the plate', (w) => w.plate, 3.0, 0.03]] });
}
function b2(s) {
  return beat(s, { keys: [17, 20], see: [['the cat', (w) => w.cat, 6.4, 0.003]] });
}
function b3(s) {
  return beat(s, { keys: [28, 31] });
}
function b4(s) {
  return beat(s, { keys: [34, 37, 42] });
}
function b5(s) {
  return beat(s, { keys: [51, 54] });
}
function b6(s) {
  return beat(s, { keys: [58, 63, 68] });
}
function b7(s) {
  return beat(s, { keys: [72, 80] });
}
function b8(s) {
  return beat(s, { keys: [83, 86, 91, 94], see: [['the cat', (w) => w.cat, 28.2, 0.01]] });
}
function b9(s) {
  return beat(s, { keys: [102, 110] });
}
function b10(s) {
  return beat(s, { keys: [114, 118, 121] });
}
function b11(s) {
  return beat(s, { keys: [129, 134, 137] });
}
function b12(s) {
  return beat(s, { keys: [], see: [['the writing', (w) => w.note, 42.5, 0.08]] });
}
function b13(s) {
  return beat(s, { keys: [161], see: [['the map', (w) => w.plan, 45.2, 0.05]] });
}
function b14(s) {
  return beat(s, { keys: [167, 171] });
}
function b15(s) {
  return beat(s, { keys: [183, 186] });
}
const SHOTS = onWords(WORDS, [0, 16, 24, 34, 49, 57, 71, 82, 101, 112, 128, 143, 151, 164, 182].map((word, i) => ({ word, size: 'wide', build: [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15][i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
