// "Why Four Soldiers Could Lift a Tank" (the Ghost Army, 1944–45): 16 beats on the voice's story words (storyboard.md v3).
// The reference camera: always moving; most place changes are hidden inside a fast move (a push into something that fills
// the frame, a whip, a ride on a moving thing), three are hard cuts (beats 11, 15, 16). Sets and props: props.js.
import { aimSun, Card, film, fitSun, frameShot, glow, GRIPS, HANDS, keyedCamera, onWords, wordAt, World } from 'cutout';
import * as THREE from 'three';
import {
  armyTruck, bicycle, binocularMask, binoculars, farmhouse, footPump, germanGun, hedges, indoor, land, lantern, mapTent, pontoonBridge, recordsRoom, rubberBundle,
  safetyPin, sandbags, sherman, sky, speakerTruck, sparkles, stage, tankRow, tufts, pointerArm, watchtower,
} from './props.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- cast (costume pack)
const OLIVE = '#5f6b3c';
const CAST = {
  painter: { id: 'ga-painter', body: OLIVE, pattern: ['apron', 'belt'], hat: 'beret', hatColor: '#2a2a36', mustache: 'pencil', hairColor: '#3a2a1e' },
  artist: { id: 'ga-artist', body: OLIVE, pattern: ['belt', 'collar'], hat: 'beret', hatColor: '#8a2a2a', glasses: 'round', hairColor: '#5a3a22' },
  sergeant: { id: 'ga-sergeant', body: OLIVE, pattern: ['belt', 'medals'], hat: 'helmet', mustache: 'walrus', hairColor: '#6a4a2e' },
  general: { id: 'ga-general', body: '#6a6a48', pattern: ['medals', 'epaulettes', 'belt'], hat: 'police', hatColor: '#5a5a3c', hatBand: '#c8a040', hairColor: '#9a9aa2' },
  soldier: { id: 'ga-soldier', body: OLIVE, pattern: ['belt'], hat: 'helmet' },
  soldier2: { id: 'ga-soldier2', body: OLIVE, pattern: ['belt', 'collar'], hat: 'helmet', mustache: 'chevron', hairColor: '#2a1e16' },
  french1: { id: 'ga-french1', body: '#2a4a8a', pattern: ['stripes'], hat: 'beret', hatColor: '#1e1e2a', mustache: 'handlebar', hairColor: '#2a2018' },
  french2: { id: 'ga-french2', body: '#c8402a', pattern: ['stripes', 'scarf'], accent: '#f2e6c8', hat: 'beret', hatColor: '#2a3a6a' },
  german: { id: 'ga-german', body: '#5a6458', pattern: ['belt', 'collar'], hat: 'helmet', hatColor: '#55595c' },
  officer: { id: 'ga-officer', body: '#5a6458', pattern: ['belt', 'epaulettes'], hat: 'police', hatColor: '#4a5048', hatBand: '#8a2a2a', mustache: 'pencil', hairColor: '#2a2420' },
  clerk: { id: 'ga-clerk', body: '#7a6a52', pattern: ['tie', 'collar'], tie: '#8a2a2a', glasses: 'square', hair: 'part', hairColor: '#4a3a2a' },
  magician: { id: 'ga-magician', body: '#1e1e26', pattern: ['tie', 'collar'], tie: '#d0202a', hat: 'tophat', hatColor: '#141418', mustache: 'handlebar', hairColor: '#2a2018' },
};
const TL = { turn: -0.45 }, TR = { turn: 0.45 };
const SWEAT_R = { turn: 0.45, sweat: 2 };

// ---------------------------------------------------------------- helpers
const add3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub3 = (a, b) => a.map((v, i) => v - b[i]);
const norm3 = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const K = (pos, look, fov = 60) => ({ pos, look, fov });
/** A pose `d` m from point p on the line back toward `from` (a push into p). */
const into = (from, p, d, fov) => K(add3(p, norm3(sub3(from.pos, p)), d), p, fov ?? from.fov);
/** Whip up into the sky from pose k. */
const skyward = (k, rise = 0.8) => K(add3(k.pos, [0, rise, 0]), add3(k.pos, [0, 40, -7]), k.fov);
/** A stand-in for a card at a floor point (frameShot framing of where someone will be). */
const spot = (p) => ({ group: { position: new THREE.Vector3(...p) } });
const head = (c) => { const p = c.group.position; return [p.x, p.y + 1.35, p.z]; };
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** Time keys → smooth value. */
const curve = (keys) => (t) => { let v = keys[0][1]; for (let i = 0; i < keys.length; i++) { const [tk, vk] = keys[i], nx = keys[i + 1]; if (t >= tk) { if (!nx) v = vk; else { const u = Math.min(1, (t - tk) / (nx[0] - tk)); v = vk + (nx[1] - vk) * u * u * (3 - 2 * u); } } } return v; };

/**
 * The beat's camera. `enter` (optional): the pose the camera arrives in from the previous beat's hidden move; it lands on
 * `start` in `inDur` s with an 'out' ease. `moves`: [[t0, dur, pose, ease?]] eased moves, drifting between them. `exit`
 * (optional): the pose the camera accelerates into over the last `exitDur` s ('in' ease), hiding the change of place.
 */
function shotCam(w, len, { enter, start, moves = [], exit, inDur = 0.36, exitDur = 0.32, drift = [0.03, 0, -0.02], wobble = 0.15, seed = 1 } = {}) {
  const nud = (k, dt) => ({ ...k, pos: add3(k.pos, drift, dt), look: add3(k.look, drift, dt) });
  const keys = [];
  let t = 0, cur = start;
  if (enter) { keys.push({ t: 0, ...enter }); t = inDur; keys.push({ t, ...start, ease: 'out' }); } else keys.push({ t: 0, ...start });
  for (const [t0, dur, k, e] of moves) { if (t0 > t + 0.01) keys.push({ t: t0, ...nud(cur, t0 - t), ease: 'linear' }); keys.push({ t: t0 + dur, ...k, ease: e || 'inOut' }); t = t0 + dur; cur = k; }
  const te = exit ? len - exitDur : len + 0.6;
  keys.push({ t: te, ...nud(cur, te - t), ease: 'linear' });
  if (exit) keys.push({ t: len, ...exit, ease: 'in' });
  w.cameraFn = keyedCamera(keys, { drift: exit ? [0, 0, 0] : drift, wobble, seed });
  return cur;
}
/** Sun beyond the subject (shadows run toward the lens), shadow camera fitted round [x, z]. */
function sunFor(w, k, { az = 1.0, el = 0.6, fit = [0, 0, 14] } = {}) { fitSun(w.sun, [fit[0], fit[1]], fit[2]); aimSun(w.sun, k.pos, k.look, { az, el }); }
/** A card with an optional script of [t, pose, expr, marks?] keys. */
function person(w, look, pos, { pose = 'stand', expr = 'neutral', marks = TR, name, keys, behind = false } = {}) {
  const c = w.addCard(new Card(look, { pose, expr, marks, name })).at(...pos);
  c.behind = behind;
  if (keys) w.onUpdate((t) => { let k = keys[0]; for (const q of keys) if (q[0] <= t) k = q; c.set(k[1], k[2], k[3] || marks); });
  return c;
}
/** Run every object's userData.update(t, world). Call last in a build. */
function animate(world) {
  const list = []; world.scene.traverse((o) => { if (typeof o.userData.update === 'function') list.push(o); });
  world.onUpdate((t, w) => { for (const o of list) o.userData.update(t, w); });
}
/** World position of a card-local point [x, y] (cards turn to face the lens about y). */
const _r = new THREE.Vector3();
function cardPoint(w, c, [x, y], z = 0.06) { _r.setFromMatrixColumn(w.camera.matrixWorld, 0).setY(0).normalize(); const p = c.group.position, fz = new THREE.Vector3(-_r.z, 0, _r.x); return new THREE.Vector3(p.x + _r.x * x + fz.x * z, p.y + y + c.pivot.position.y, p.z + _r.z * x + fz.z * z); }
/**
 * QA round: the exact world point of a card-local point [x, y] (z m in front of the card) at shot time t. The card is posed,
 * moved and turned to the lens first, so a prop placed here touches the drawn hand or foot in that very frame.
 */
function gripAt(w, c, t, [x, y], z = 0.06) { c.update(t); c.face(w.camera); c.group.updateMatrixWorld(true); return c.pivot.localToWorld(new THREE.Vector3(x, y, z)); }
const FOOT_R = [0.096, 0.0];                       // the screen-right foot's sole, card metres
/** A rubber tank's valve on its near hull side (it rides the inflation, so a hose stays attached). */
const valveOf = (tank, local = [-2.0, 0.85, 1.27]) => { tank.updateMatrixWorld(true); return tank.children[0].localToWorld(new THREE.Vector3(...local)); };
/** A hose rebuilt every frame between two moving points, lying on the ground between them. */
function liveHose(w, from, to, { r = 0.024 } = {}) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), hoseMat()); mesh.castShadow = true; mesh.frustumCulled = false; w.scene.add(mesh);
  w.onUpdate((t, ww) => {
    const a = from(t, ww), b = to(t, ww), g0 = Math.min(a.y, b.y);
    const p1 = a.clone().lerp(b, 0.22).setY(g0 + 0.03), p2 = a.clone().lerp(b, 0.7).setY(g0 + 0.03);
    mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, p1, p2, b]), 24, r, 6);
  });
  return mesh;
}
/** A foot pump under a card's screen-right foot (placed for the lens at time T); its pedal rides the foot as the card hops. */
function pumpUnder(w, c, T) {
  w.update(T); const f = gripAt(w, c, T, FOOT_R, 0.07), pump = footPump();
  pump.position.set(f.x, c.group.position.y, f.z); pump.rotation.y = c.group.rotation.y; w.scene.add(pump);
  w.onUpdate((t) => { c.update(t); pump.userData.press(0.045 + c.pivot.position.y); });
  pump.updateMatrixWorld(true);
  return pump;
}
const nozzleOf = (pump) => { pump.updateMatrixWorld(true); return pump.localToWorld(pump.userData.nozzle.clone()); };
/** Lift a prop's shadow side (an overhead tank seen from below), so the ink hands holding it read against it. */
const liftShadows = (o, hex = '#2c3118') => o.traverse((m) => { if (m.material?.emissive) m.material.emissive.set(hex); });
const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 6), mat);
const hoseMat = () => new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.5 });

/** A day field: sky, rolling grass, hedgerows with trees, tufts, an optional farmhouse [x, z, turn]. Returns { w, gy, P }. */
function field({ kind = 'day', lane, river, house, rows, tuftAreas = [[-12, 12, 2, 9]], seed = 1, n = 140 } = {}) {
  const w = new World(); sky(w, kind);
  const gy = land(w, { lane, river, seed });
  hedges(w, rows ?? [{ x0: -70, x1: 70, z: -14, trees: 0.25 }, { x0: -90, x1: 90, z: -34, trees: 0.35 }], { gy, seed: seed + 2 });
  tuftAreas.forEach((a, i) => tufts(w, a, n, { gy, seed: seed + 7 * i }));
  if (house) { const h = farmhouse(); h.position.set(house[0], gy(house[0], house[1]) - 0.15, house[1]); h.rotation.y = house[2] ?? 0; w.scene.add(h); }
  const P = (x, z, dy = 0) => [x, gy(x, z) + dy, z];
  return { w, gy, P };
}
/** Night riverbank: sky with moon, a river along x at `rz`, the far bank's trees. */
function nightBank({ rz = -12, width = 14, rows, seed = 4, tuftAreas = [[-14, 14, -3, 6]] } = {}) {
  return field({ kind: 'night', river: { z: rz, width }, rows: rows ?? [{ x0: -90, x1: 90, z: rz - width / 2 - 6, trees: 0.4 }], seed, tuftAreas, n: 90 });
}

// glowing rings that leave a speaker mouth and fly along `dir` (a loudspeaker blast)
function blastRings(at, dir, { t0 = 0.3, every = 0.24, speed = 9, life = 1.6, r0 = 0.45, r1 = 4.5, color = '#ffe6b0' } = {}) {
  const g = new THREE.Group(), n = Math.ceil(life / every) + 1, d = new THREE.Vector3(...dir).normalize(), rings = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 6, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.lookAt(d); g.add(m); rings.push(m);
  }
  g.userData.update = (t) => rings.forEach((m, i) => {
    const born = t0 + (Math.floor((t - t0) / every) - i) * every, age = t - born;
    if (t < t0 || born < t0 || age < 0 || age > life) { m.visible = false; return; }
    const u = age / life; m.visible = true; m.position.set(at[0] + d.x * speed * age, at[1] + d.y * speed * age, at[2] + d.z * speed * age);
    m.lookAt(m.position.clone().add(d)); m.scale.setScalar(r0 + (r1 - r0) * Math.sqrt(u)); m.material.opacity = (1 - u) * Math.min(1, age / 0.06);
  });
  return g;
}
/** Floating "Z"s over a sleeper. */
function snore(at) {
  const tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '900 110px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Z', 64, 70); return c; })());
  tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(), zs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, color: new THREE.Color('#dfe8ff').multiplyScalar(1.4) })); g.add(m); return m; });
  g.userData.update = (t, w) => zs.forEach((m, i) => { const u = ((t * 0.5 + i / 3) % 1); m.position.set(at[0] + 0.25 * u + 0.08 * Math.sin(u * 9), at[1] + 0.9 * u, at[2]); m.scale.setScalar(0.5 + 0.8 * u); m.material.opacity = Math.sin(u * Math.PI); m.quaternion.copy(w.camera.quaternion); });
  return g;
}

// ---------------------------------------------------------------- the pin's flight from the sergeant to the painter (beats 4–5)
// Beats 3–5 share one field and one layout. The pin flies on chapter time, so both beats agree where it is.
const F3 = { sergeant: [-0.9, 0.14], painter: [0.75, 0.7], real: [-3.6, -1.6], rubber: [4.4, -2.5] };   // the sergeant leans right against the real tank's track
function field3() {
  const f = field({ house: [-9, -24, 0.25], rows: [{ x0: -70, x1: 70, z: -13, trees: 0.25 }, { x0: -90, x1: 90, z: -34, trees: 0.35 }], tuftAreas: [[-12, 12, 2.2, 9], [6, 14, -8, -4]] });
  const { w, P } = f;
  const real = sherman(); real.position.set(...P(...F3.real)); w.scene.add(real);
  const rub = sherman({ rubber: true }); rub.position.set(...P(...F3.rubber)); rub.rotation.y = 0.25; w.scene.add(rub);
  return { ...f, real, rub };
}
let PIN_T = null;
function pinFlight() {
  if (PIN_T) return PIN_T;
  const b4 = SHOTS[3], b5 = SHOTS[4];
  PIN_T = { t0: b4.from + 2.62, t1: b5.from + 0.62 };
  return PIN_T;
}
function pinAt(gy, tc) {
  const { t0, t1 } = pinFlight(), u = clamp01((tc - t0) / (t1 - t0));
  const a = [F3.sergeant[0] + 0.4, gy(...F3.sergeant) + 1.2, F3.sergeant[1] + 0.15], b = [F3.painter[0] + 0.32, gy(...F3.painter) + 1.42, F3.painter[1] + 0.12];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 1.5 * 4 * u * (1 - u), lerp(a[2], b[2], u)];
}

// ================================================================ beats
// 1 · "In 1944, the US Army sent 1,100 artists to war —" French farm lane; artists hop off a truck; the general counts, stunned.
function b1(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ lane: { z: 0, width: 4.2 }, house: [17, -20, -0.4], rows: [{ x0: -70, x1: 70, z: -12, trees: 0.1 }, { x0: -90, x1: 90, z: -32, trees: 0.35 }], tuftAreas: [[-14, 6, 2.6, 9], [-14, 14, -9, -2.6]] });
  const truck = armyTruck({ tailgate: true }); truck.position.set(...P(1.2, -0.45)); w.scene.add(truck);
  const ty0 = gy(1.2, -0.45), tail = [-2.32, ty0 + 1.19, 0.15], tail2 = [-2.32, ty0 + 1.19, -1.05];   // on the tailgate step
  const LAND1 = P(-2.3, 1.7), LAND2 = P(-3.0, 1.0);
  const painter = person(w, CAST.painter, tail, { keys: [[0, 'stand', 'happy', TL], [0.85, 'cheer', 'happy', TL], [1.45, 'hips', 'smug', TL]] });
  const artist = person(w, CAST.artist, LAND2, { keys: [[0, 'wave', 'happy', TL], [1.2, 'stand', 'happy', TL]], name: 'artist' });   // already down, waving the next one off
  const jump = (c, a, b, t0, dur, h = 0.45) => w.onUpdate((t) => { const u = clamp01((t - t0) / dur); c.group.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * 4 * u * (1 - u), lerp(a[2], b[2], u)); });
  void tail2; jump(painter, tail, LAND1, 0.85, 0.5);
  const general = person(w, CAST.general, P(-3.9, 1.6), { keys: [[0, 'point', 'neutral', TR], [at(7), 'stunned', 'stunned', TR]] });
  const BUN = P(-2.75, 3.1); const bundle = rubberBundle(); bundle.position.set(...BUN); bundle.rotation.y = 0.3; w.scene.add(bundle);
  const A = frameShot([general, painter, artist], { size: 'full', angle: 'low', yaw: -0.3, x: 0.5 });
  const B = frameShot([general, spot(LAND1), spot(LAND2)], { size: 'medium', yaw: -0.2 });
  shotCam(w, len, { start: A, moves: [[1.0, 0.75, B]], exit: into(B, add3(BUN, [0, 0.28, 0]), 0.62, 56) });
  sunFor(w, A, { fit: [-2, 1, 12] });
  animate(w); return w;
}
// 2 · "not to fight, but to fake an entire army." The painter opens a valve; the rubber Sherman inflates on "fake".
function b2(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ house: [-14, -22, 0.3], rows: [{ x0: -70, x1: 70, z: -14, trees: 0.25 }, { x0: -90, x1: 90, z: -34, trees: 0.35 }], tuftAreas: [[-12, 12, 2, 9]] });
  const tank = sherman({ rubber: true }); tank.position.set(...P(1.2, -2.2)); w.scene.add(tank);
  const inf = curve([[0, 0.04], [at(15) - 0.45, 0.06], [at(15) + 0.45, 1.08], [at(15) + 0.85, 0.97], [at(15) + 1.2, 1.0]]);
  w.onUpdate((t) => tank.userData.setInflate(inf(t), t));
  const painter = person(w, CAST.painter, P(-1.55, 0.6), { keys: [[0, 'push', 'neutral', TR], [at(15) - 0.1, 'hips', 'smug', TR]] });
  const start = K([-2.3, 0.85, 4.8], [-0.2, 1.1, -1.2], 60);
  shotCam(w, len, {
    enter: K(P(0.7, -0.5, 0.65), P(1.0, -1.7, 0.02), 56), start,
    moves: [[at(15) - 0.15, 0.75, K([-2.6, 0.75, 4.5], [0.0, 1.85, -1.6], 60)]],
    exit: K(P(0.35, -1.05, 2.45), P(1.0, -2.2, 2.3), 56),
  });
  sunFor(w, start, { fit: [0, -1, 10] });
  // the gas bottle stands where his front hand is, its valve wheel under the fist
  w.update(0.5); const hnd = gripAt(w, painter, 0.5, GRIPS.push.R, 0.06), cg = gy(hnd.x, hnd.z), H = hnd.y - cg - 0.07;
  const can = new THREE.Group(); can.position.set(hnd.x, cg, hnd.z - 0.03); w.scene.add(can);
  const red = new THREE.MeshStandardMaterial({ color: '#8a2a22', roughness: 0.4, metalness: 0.3 }), steel = new THREE.MeshStandardMaterial({ color: '#c0c4c8', roughness: 0.3, metalness: 0.8 });
  can.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, H - 0.12, 18).translate(0, (H - 0.12) / 2, 0), red), new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, H - 0.12, 0), red));
  can.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8).translate(0, H - 0.02, 0), steel), new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16).rotateX(Math.PI / 2).translate(0, H + 0.03, 0), steel));
  can.children.forEach((m) => { m.castShadow = true; });
  liveHose(w, () => new THREE.Vector3(hnd.x + 0.12, cg + 0.15, hnd.z - 0.03), () => valveOf(tank));
  animate(w); return w;
}
// 3 · "In a French field, a tank sergeant watches a painter pump up a rubber Sherman." Arc round the pair; snap into his face.
function b3(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, P, rub } = field3();
  const sergeant = person(w, CAST.sergeant, P(...F3.sergeant), { keys: [[0, 'lean', 'neutral', TR], [at(25), 'lean', 'smug', TR]] });
  const painter = person(w, CAST.painter, P(...F3.painter), { keys: [[0, 'hips', 'neutral', TR], [at(28), 'hips', 'smug', TL]] });
  painter.motion.hop = { t0: 0.1, every: 0.55, dur: 0.24, h: 0.06 };
  w.onUpdate((t) => rub.userData.setInflate(0.5 + 0.05 * Math.floor((t - 0.1) / 0.55) + 0.03 * sm(0, 0.2, ((t - 0.1) % 0.55)), t));
  const A = frameShot([sergeant, painter], { size: 'medium', yaw: 0.32 }), B = frameShot([sergeant, painter], { size: 'medium', yaw: -0.12 });
  const cur = shotCam(w, len, { enter: K(P(5.9, -0.7, 2.4), P(4.4, -2.3, 2.1), 58), start: A, moves: [[1.3, 1.0, B]], exit: into(B, head(sergeant), 0.3, 50) });
  sunFor(w, A, { fit: [0, -1, 12] });
  const pump = pumpUnder(w, painter, 1.8); liveHose(w, () => nozzleOf(pump), () => valveOf(rub));
  void cur;
  animate(w); return w;
}
// 4 · "Rubber tanks? One pin, and your whole army goes pop!" Close, low; laugh, the pin, the jab on "pop"; he flips it.
function b4(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P, rub } = field3();
  const painter = person(w, CAST.painter, P(...F3.painter), { keys: [[0, 'hips', 'smug', TL]] }); painter.motion.hop = { t0: 0.1, every: 0.55, dur: 0.24, h: 0.06 };
  const sergeant = person(w, CAST.sergeant, P(...F3.sergeant), { keys: [[0, 'point', 'laugh', TR], [at(37) - 0.1, 'lift', 'laugh', TR], [at(43) - 0.05, 'point', 'shout', TR], [2.62, 'raise', 'laugh', TR]] });
  const pin = safetyPin(); let held = null;
  const flyer = safetyPin(); flyer.scale.setScalar(1.8); flyer.visible = false; w.scene.add(flyer);
  let handA = null;
  w.onUpdate((t) => {
    const want = t < at(37) - 0.1 ? null : t < at(43) - 0.05 ? 'lift' : t < 2.62 ? 'point' : null;
    if (want !== held) { if (want) sergeant.hold(pin, { hand: want, scale: 1.8 }); else if (sergeant.held) { sergeant.release(); } held = want; }
    flyer.visible = t >= 2.62; if (flyer.visible) { const k = sm(2.62, 2.8, t); flyer.position.set(...pinAt(gy, s.from + t)).lerp(handA, 1 - k); flyer.rotation.set(t * 9 * k, t * 5 * k, t * 13 * k); }
  });
  const A = frameShot([sergeant], { size: 'close', angle: 'low', yaw: 0.28, x: 0.42 }), B = frameShot([sergeant], { size: 0.38, angle: 'low', yaw: 0.28, x: 0.42, headAt: 0.42 });
  const pe = pinAt(gy, s.to);
  shotCam(w, len, { enter: K(add3(head(sergeant), [0.1, 0.0, 0.55]), head(sergeant), 50), start: A, moves: [[at(43) - 0.2, 0.3, B]], exit: K(add3(pe, [-0.35, -0.1, 1.0]), pe, 52), inDur: 0.3, exitDur: 0.3 });
  sunFor(w, A, { fit: [0, -1, 12] });
  w.update(2.6); handA = gripAt(w, sergeant, 2.6, GRIPS.point.R, 0.06);   // the pin starts its flight from his fist
  w.onUpdate((t) => rub.userData.setInflate(0.72 + 0.04 * Math.floor(t / 0.55), t));
  const pump = pumpUnder(w, painter, 1.5); liveHose(w, () => nozzleOf(pump), () => valveOf(rub));
  animate(w); return w;
}
// 5 · "He tosses the painter a safety pin, and the painter just keeps pumping." The catch without looking; the apron; pumping.
function b5(s) {
  const len = s.to - s.from;
  const { w, gy, P, rub } = field3();
  const sergeant = person(w, CAST.sergeant, P(...F3.sergeant), { keys: [[0, 'raise', 'laugh', TR], [1.9, 'lean', 'neutral', TR], [2.7, 'lean', 'worried', TR]] });
  const painter = person(w, CAST.painter, P(...F3.painter), { keys: [[0, 'hips', 'neutral', TL], [0.5, 'lift', 'smug', TL], [1.45, 'hold', 'smug', TL], [1.85, 'hips', 'smug', TL]] });
  painter.motion.hop = { t0: 1.9, every: 0.55, dur: 0.24, h: 0.06 };
  const flyer = safetyPin(); flyer.scale.setScalar(1.8); w.scene.add(flyer);
  let handB = null;
  const pin = safetyPin(), tucked = safetyPin(); tucked.scale.setScalar(1.8); tucked.position.set(0.12, 0.95, 0.075); tucked.rotation.set(0, 0, 0.5); tucked.visible = false; painter.pivot.add(tucked);
  let state = null;
  w.onUpdate((t) => {
    const st = t < 0.62 ? 'air' : t < 1.45 ? 'lift' : t < 1.85 ? 'hold' : 'apron';
    flyer.visible = st === 'air'; if (flyer.visible) { const k = sm(0.38, 0.62, t); flyer.position.set(...pinAt(gy, s.from + t)).lerp(handB, k); flyer.rotation.set(t * 9 * (1 - k), t * 5 * (1 - k), (t * 13 * (1 - k)) - 0.45 * k); }
    if (st !== state) { if (st === 'lift' || st === 'hold') painter.hold(pin, { hand: st, scale: 1.8 }); else if (painter.held) painter.release(); tucked.visible = st === 'apron'; state = st; }
  });
  const p0 = pinAt(gy, s.from);
  const A = frameShot([painter], { size: 'close', yaw: 0.2, x: 0.45 }), B = frameShot([painter, sergeant], { size: 'medium', yaw: 0.15 });
  const cur = shotCam(w, len, { enter: K(add3(p0, [-0.35, -0.1, 1.0]), p0, 52), start: A, moves: [[1.75, 0.65, B]], exit: skyward(B), inDur: 0.42 });
  sunFor(w, A, { fit: [0, -1, 12] });
  w.update(0.62); handB = gripAt(w, painter, 0.62, GRIPS.lift.R, 0.06);   // where his raised fist closes on it
  w.onUpdate((t) => rub.userData.setInflate(0.9 + 0.03 * Math.max(0, Math.floor((t - 1.9) / 0.55)), t));
  const pump = pumpUnder(w, painter, 2.4); liveHose(w, () => nozzleOf(pump), () => valveOf(rub));
  void cur;
  animate(w); return w;
}
// 6 · "You see, the real tanks must cross the Rhine," Map tent, top-down; the general's finger along the arrow to the Rhine.
const ARROW = [[-0.78, 0.45], [-0.28, 0.28], [0.16, -0.24]];
function b6(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); mapTent(w); w.dof = false;
  const general = person(w, CAST.general, [0.15, 0, -1.25], { pose: 'pointer', marks: TR, behind: true, keys: [[0, 'pointer', 'neutral', TR], [at(65), 'pointer', 'smug', TR]] });
  general.hold(new THREE.Group(), { hand: 'pointer', z: -0.065 });   // an ink fist round the stick's end, on the card (no parallax from the high lens)
  const stick = new THREE.Group(), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 1, 8).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#4a2e1a', roughness: 0.5 }));
  rod.castShadow = true; stick.add(rod, new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), new THREE.MeshStandardMaterial({ color: '#d0202a', roughness: 0.4 }))); w.scene.add(stick);
  const tip = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const u = curve([[0, 0], [0.35, 0], [at(65) + 0.05, 1]]);
  w.onUpdate((t, ww) => { const k = u(t), a = ARROW[0], b = ARROW[1], c = ARROW[2]; tip.set((1 - k) ** 2 * a[0] + 2 * k * (1 - k) * b[0] + k * k * c[0], 0.832, (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * b[1] + k * k * c[1]); const d = gripAt(ww, general, t, GRIPS.pointer.R, 0.012).sub(tip); stick.position.copy(tip); rod.scale.y = d.length(); stick.quaternion.setFromUnitVectors(UP, d.normalize()); });
  // little wooden unit blocks on the map
  [[-0.7, 0.5, '#2a5ad8'], [-0.6, 0.38, '#2a5ad8'], [-0.5, 0.55, '#2a5ad8'], [0.55, -0.4, '#c8302a'], [0.62, 0.1, '#c8302a'], [0.48, 0.5, '#c8302a']].forEach(([x, z, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.05).translate(0, 0.845, 0), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.position.set(x, 0, z); m.castShadow = true; w.scene.add(m); });
  const start = K([-0.25, 2.55, 1.6], [-0.25, 0.82, -0.3], 60);
  shotCam(w, len, {
    enter: K([-0.1, 6.0, 0.9], [-0.15, 0.82, -0.05], 60), start, inDur: 0.42, drift: [0.01, 0, 0],
    moves: [[0.6, at(65) - 0.4, K([0.15, 2.4, 1.4], [0.12, 0.82, -0.45], 56)]],
    exit: K([0.27, 0.93, -0.26], [0.27, 0.825, -0.31], 50),
  });
  animate(w); return w;
}
// 7 · "and someone has to make the Germans look away." The river becomes real; up the watchtower to the spotter; into his lens.
function b7(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ river: { z: 7, width: 10 }, rows: [{ x0: -70, x1: 70, z: -9, trees: 0.3 }, { x0: -90, x1: 90, z: -30, trees: 0.35 }], tuftAreas: [[-10, 10, -6, 0.5]], seed: 6 });
  const tower = watchtower(); const y0 = gy(0, -1.2); tower.position.set(0, y0, -1.2); w.scene.add(tower);
  const spotter = person(w, CAST.german, [0, y0 + 6.43, -1.25], { pose: 'peek', expr: 'neutral', marks: TL, behind: true, keys: [[0, 'peek', 'neutral', TL], [0.55, 'peek', 'neutral', TR], [at(73) - 0.1, 'peek', 'surprised', TR]] });
  spotter.update(0);
  const hy = spotter.headCenter().y - spotter.group.position.y;
  const bin = binoculars(); spotter.hold(bin, { hand: [0, hy - 0.075], z: 0.14, scale: 2.3, rot: [0.12, 0.4, 0] });   // tubes at the eyes, fists on the tube bottoms over the drawn hands
  const start = K([0.8, 1.7, 10.2], [0.0, 6.4, -1.2], 62);
  const B = K([0.45, 5.9, 4.4], [0.0, 7.55, -1.25], 56);
  const hp = head(spotter);
  shotCam(w, len, {
    enter: K([0.6, 0.85, 6.2], [0.6, -0.35, 5.6], 56), start, inDur: 0.45,
    moves: [[0.55, 0.75, B]],
    exit: K(add3(hp, [0, 0.03, 0.42]), add3(hp, [0, 0.03, 0]), 50), exitDur: 0.3,
  });
  sunFor(w, start, { fit: [0, 0, 14], az: 1.25, el: 0.6 });
  animate(w); return w;
}
// 8 · "Two Frenchmen on bicycles stare as four soldiers lift a 40-ton tank." Out of the binoculars onto a lane; the lift on "lift".
function b8(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ lane: { z: 0, width: 5 }, rows: [{ x0: -70, x1: 70, z: -9.5, trees: 0.2 }, { x0: -90, x1: 90, z: -30, trees: 0.35 }], tuftAreas: [[-12, 12, 2.9, 8], [2, 12, -8, -3]], seed: 8 });
  const tank = sherman({ rubber: true }); const ty = gy(-2.35, -4.4); tank.position.set(-2.35, ty, -4.4); w.scene.add(tank);
  const LIFT = gy(-2.35, -2.75) + GRIPS.heave.R[1] - 0.02 - ty;   // the track bottoms rest on the raised palms (heave: palms at 1.87 m)
  liftShadows(tank);
  const lift = curve([[0, 0], [at(83) - 0.12, 0], [at(83) + 0.16, LIFT + 0.08], [at(83) + 0.36, LIFT]]);
  w.onUpdate((t) => { tank.position.y = ty + lift(t); tank.rotation.z = 0.02 * Math.sin(t * 3) * sm(at(83), at(83) + 0.5, t); tank.userData.setInflate(1, t); });
  const lifter = (look, x, z, name, d = 0) => { const c = person(w, look, P(x, z), { name, keys: [[0, 'stand', 'neutral', x < -2.4 ? TR : TL], [at(83) - 0.14 + d * 0, 'heave', 'happy', x < -2.4 ? TR : TL]] }); c.motion.hop = { t0: at(83) - 0.14, every: 99, dur: 0.3, h: 0.08 }; return c; };
  lifter(CAST.soldier, -4.0, -2.74, 's1'); lifter(CAST.soldier2, -2.9, -2.76, 's2'); lifter(CAST.soldier, -1.8, -2.74, 's3'); lifter(CAST.soldier2, -0.7, -2.76, 's4');
  // the two Frenchmen ride in from the right and brake
  // riders sit low behind their bikes with both hands on the bars (pushL reaches screen left, where the bars are)
  const rider = (look, z, x0, x1, name) => {
    const bike = bicycle(); bike.rotation.y = Math.PI; w.scene.add(bike);
    const c = person(w, look, P(x1, z), { name, behind: true, keys: [[0, 'pushL', 'happy', TL], [at(79) - 0.2, 'stunned', 'surprised', TL], [at(83) + 0.1, 'stunned', 'stunned', TL]] });
    const xf = curve([[0, x0], [at(79) - 0.1, x1]]);
    w.onUpdate((t) => { const x = xf(t), down = sm(at(79) - 0.2, at(79), t); c.group.position.set(x - 0.02, gy(x, z) + 0.1 * (1 - down), z - 0.05); bike.position.set(x, gy(x, z), z + 0.12); bike.rotation.z = 0.04 * Math.sin(t * 20) * (1 - down); });
    return c;
  };
  rider(CAST.french1, 1.46, 9.8, 2.69, 'f1'); rider(CAST.french2, 2.26, 11.5, 1.6, 'f2');   // ±10° either side of the lifters, heads inside the frame
  const mask = binocularMask(w); mask.userData.update = (t) => mask.userData.open(sm(0, 0.5, t));
  const C = K([4.9, 2.6, 4.6], [-2.15, -0.08, -2.5], 60);   // Frenchmen ±10° in front and below, lifters between them beyond and above: no overlap
  shotCam(w, len, {
    start: K([7.6, 1.2, 6.2], [5.2, 1.3, 1.4], 58), drift: [-0.25, 0, 0],
    moves: [[0.35, 1.0, C], [at(81) - 0.3, 0.8, K(add3(C.pos, [0.15, 0, -0.15]), add3(C.look, [0, -0.3, 0]), 60)]],   // land on the lift angle as the bikes stop, then drift in a little
    exit: K([-2.2, 2.55, -1.5], [-2.35, 2.5, -4.4], 56),
  });
  sunFor(w, C, { fit: [0, -1, 14], az: 2.2, el: 0.65 });   // from over the lens's shoulder: the lifted tank's near side and the lifters lit
  w.dof = { amount: 0.35 };
  animate(w); return w;
}
// 9 · '"Americans," one soldier shrugs, "are very strong."' The tank balanced on one hand; the Frenchmen stunned behind.
function b9(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ lane: { z: 0, width: 4 }, rows: [{ x0: -70, x1: 70, z: -9.5, trees: 0.2 }, { x0: -90, x1: 90, z: -30, trees: 0.35 }], tuftAreas: [[-12, 12, 2.4, 8]], seed: 8 });
  const soldier = person(w, CAST.soldier2, P(-0.6, 0.9), { keys: [[0, 'balance', 'neutral', TR], [at(90), 'balance', 'smug', TR]] });
  w.onUpdate((t) => { soldier.motion.lean = -0.04 * sm(at(90), at(90) + 0.25, t); });
  const perch = new THREE.Group(), tank = sherman({ rubber: true }); perch.add(tank); w.scene.add(perch);
  tank.rotation.y = 0.5; tank.position.copy(new THREE.Vector3(0, 0, -1.35).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5)).setY(-0.02);   // its near track bottom on the palm
  liftShadows(tank, '#3a4020');
  w.onUpdate((t, ww) => { perch.position.copy(gripAt(ww, soldier, t, GRIPS.balance.R, 0.06)); perch.rotation.set(0.025 * Math.sin(t * 1.9 + 1), 0, 0.03 * Math.sin(t * 2.6)); tank.userData.setInflate(1, t); });
  const f1 = person(w, CAST.french1, P(0.25, -0.45), { name: 'f1', keys: [[0, 'stunned', 'stunned', TL]] });
  const f2 = person(w, CAST.french2, P(-1.45, -0.45), { name: 'f2', keys: [[0, 'stunned', 'surprised', TR], [at(93), 'stunned', 'stunned', TR]] });   // one Frenchman each side of him
  for (const [x, z] of [[0.9, -1.4], [-2.2, -1.4]]) { const b = bicycle(); b.position.set(...P(x, z)); b.rotation.set(0, Math.PI - 0.3, 0.32); w.scene.add(b); }
  const A = frameShot([soldier], { size: 'full', angle: 'low', yaw: -0.05, x: 0.5, headAt: 0.5 });
  const B = frameShot([soldier, f1, f2], { size: 'full', angle: 'low', yaw: 0.12, x: 0.5, headAt: 0.5 });
  shotCam(w, len, { enter: K(P(-0.9, 1.9, 3.4), P(-0.6, -1.0, 2.9), 56), start: A, inDur: 0.42, moves: [[0.95, 0.7, B]], exit: skyward(B) });
  sunFor(w, A, { fit: [0, 0, 12] });
  animate(w); return w;
}
// 10 · "Then, in March 1945, the artists set up 600 fake tanks by the river." Night Rhine; the row pops up to the horizon on "600".
function b10(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = nightBank({ rz: -12, width: 14, rows: [{ x0: -120, x1: 90, z: -26, trees: 0.4 }, { x0: -120, x1: 90, z: 10, trees: 0.25 }] });
  const ROWZ = -2.2, t600 = at(102);
  const near = sherman({ rubber: true }); near.position.set(...P(-5.0, ROWZ)); w.scene.add(near);
  w.onUpdate((t) => near.userData.setInflate(curve([[0, 0.3], [2.3, 0.95], [2.7, 1]])(t), t));
  const xs = []; for (let x = -11.6; x > -330; x -= 6.6) xs.push(x);
  const row = tankRow(xs, ROWZ, { gy }); w.scene.add(row);
  w.onUpdate((t) => { xs.forEach((_, i) => { const ti = t600 - 0.15 + 0.75 * (i / xs.length) ** 0.7; row.userData.set(i, i < 1 ? 1 : 0.03 + 0.97 * sm(ti, ti + 0.25, t) + 0.06 * Math.sin((t - ti) * 14) * sm(ti, ti + 0.2, t) * (1 - sm(ti + 0.2, ti + 0.6, t))); }); row.instanceMatrix.needsUpdate = true; });
  const painter = person(w, CAST.painter, P(-1.5, -0.45), { keys: [[0, 'hips', 'smug', TL], [t600 - 0.05, 'cheer', 'happy', TL]] });
  const artist = person(w, CAST.artist, P(-6.4, -0.2), { name: 'artist', keys: [[0, 'hips', 'happy', TR]] }); artist.motion.hop = { t0: 0, every: 0.5, dur: 0.22, h: 0.06 };
  for (const [x, z] of [[-3.2, -0.5], [-9.3, -0.5], [-22, -0.5], [-41, -0.5]]) { const l = lantern(); l.position.set(...P(x, z)); w.scene.add(l); }
  const glints = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc070').multiplyScalar(2.4) }), 1), 26);
  for (let i = 0; i < 26; i++) { const x = -55 - i * 11; glints.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, gy(x, -0.5) + 1.4, -0.5)); } w.scene.add(glints);
  const start = K([4.8, 2.4, 2.2], [-3.0, 1.15, -1.2], 60);
  const C = K([4.3, 1.6, 0.5], [-40, 1.2, -2.4], 60);
  shotCam(w, len, {
    enter: K([4.6, 3.4, 2.8], [4.2, 40, -4], 60), start, inDur: 0.45,
    moves: [[0.85, 1.8, K([3.6, 2.3, 1.4], [-4.0, 1.1, -1.4], 60)], [t600 - 0.3, 0.7, C]],
    drift: [-0.08, 0, 0],
  });
  sunFor(w, start, { fit: [-4, -1, 16], az: 1.1, el: 0.6 });
  const pump = pumpUnder(w, artist, 1.5); liveHose(w, () => nozzleOf(pump), () => valveOf(near, [2.0, 0.85, 1.27]));
  void painter;
  animate(w); return w;
}
// 11 · "Speakers blast tank noises that carry 15 miles," (hard cut) Low on the speaker cones; rings blast out; artists cover ears.
function b11(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = nightBank({ rz: 16, width: 14, rows: [{ x0: -90, x1: 90, z: -40, trees: 0.2 }, { x0: -90, x1: 90, z: 30, trees: 0.4 }], tuftAreas: [[-12, 12, -8, 6]] });
  const truck = speakerTruck(); const y0 = gy(0, 0); truck.position.set(0, y0, 0); w.scene.add(truck);
  const tB = at(109) - 0.05;
  const ring = { every: 0.24, speed: 7, life: 0.85, r1: 1.6, color: '#ffe0a8' };
  w.scene.add(blastRings([-1.25, y0 + 3.35, 0.7], [0, 0.03, 1], { ...ring, t0: tB }), blastRings([-1.25, y0 + 2.75, 0.4], [0, 0, 1], { ...ring, t0: tB + 0.12, r1: 1.8 }));
  truck.userData.cones.forEach((h, i) => { const base = h.scale.x; h.userData.update = (t) => { const k = t > tB ? 1 + 0.05 * Math.sin(t * 60 + i) : 1; h.scale.setScalar(base * k); }; });
  const painter = person(w, CAST.painter, P(-2.55, 1.25), { keys: [[0, 'hips', 'smug', TR], [tB + 0.1, 'peek', 'surprised', TR], [at(114), 'peek', 'worried', TR]] });
  const artist = person(w, CAST.artist, P(-3.45, 0.65), { name: 'artist', keys: [[0, 'stand', 'happy', TR], [tB + 0.15, 'peek', 'worried', TR]] });
  const l = lantern(7, 5); l.position.set(...P(-1.7, 2.3)); w.scene.add(l);
  w.dof = { amount: 0.3 };   // keep the horns readable behind the artists
  const start = frameShot([painter, artist], { size: 'full', angle: 'low', yaw: -0.45, x: 0.36 });   // the horns big against the sky, right of them
  const B = frameShot([painter, artist], { size: 'full', angle: 'low', yaw: -0.38, x: 0.36, fov: 56 });
  shotCam(w, len, { start, moves: [[0.55, 0.7, B]], exit: K(add3(B.pos, [0.4, 0.5, 0.3]), add3(B.pos, [16, 0.0, -6]), B.fov) });
  sunFor(w, start, { fit: [0, 2, 14], az: 1.0, el: 0.6 });
  animate(w); return w;
}
// 12 · "and German guns swing toward the balloons." German gun pit; the furious officer; the barrel swings; the camera runs on.
function b12(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = nightBank({ rz: -16, width: 14, rows: [{ x0: -90, x1: 90, z: -32, trees: 0.4 }, { x0: -90, x1: 90, z: 16, trees: 0.3 }], tuftAreas: [[-10, 10, -6, 3]] });
  const bags = sandbags(3.3, 26); bags.position.set(...P(0.2, -0.6)); bags.rotation.y = 1.18; w.scene.add(bags);   // the gap faces the lens
  const gun = germanGun(); gun.position.set(...P(0.4, -0.7)); w.scene.add(gun);
  const aim = curve([[0, Math.PI], [at(119) - 0.15, Math.PI], [at(122) + 0.1, 0.75]]);
  w.onUpdate((t) => gun.userData.aim(aim(t)));
  const officer = person(w, CAST.officer, P(-1.35, 1.0), { keys: [[0, 'point', 'angry', TR], [at(117), 'point', 'furious', TR]] });
  const gunner = person(w, CAST.german, P(1.55, 0.85), { name: 'gunner', keys: [[0, 'hold', 'worried', TL], [at(122), 'hold', 'surprised', TR]] });
  const shell = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: '#c8a040', roughness: 0.3, metalness: 0.85 }), grey = new THREE.MeshStandardMaterial({ color: '#4a4e48', roughness: 0.5, metalness: 0.4 });
  shell.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 16).translate(0, -0.05, 0), brass), new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.055, 0.16, 16).translate(0, 0.2, 0), grey));
  gunner.hold(shell, { hand: 'hold', z: 0.1 });
  const xs = []; for (let x = -46; x < 30; x += 6.6) xs.push(x);
  w.scene.add(tankRow(xs, -25, { gy }));
  for (const x of [-30, -12, 8]) { const l = lantern(); l.position.set(...P(x, -23.5)); w.scene.add(l); }
  const A = frameShot([officer, gunner], { size: 'medium', yaw: 0.0, height: 1.55 });
  const B = K(add3(A.pos, [0.5, 0.05, -0.2]), add3(A.pos, [3.6, -0.4, -4.4]), A.fov);
  shotCam(w, len, {
    enter: K(add3(A.pos, [-0.5, 0.1, 0.3]), add3(A.pos, [-8.5, 0.3, -2.0]), A.fov), start: A,
    moves: [[at(119) - 0.1, 0.85, B]],
    exit: K(add3(A.pos, [1.4, 0.15, -0.4]), add3(A.pos, [14, -0.2, -1.0]), A.fov),
  });
  sunFor(w, A, { fit: [0, 0, 12], az: 0.5, el: 0.55 });
  animate(w); return w;
}
// 13 · "But ten miles north, the real tanks cross the Rhine and meet almost no one." Pontoon bridge; the sleeping sentry; into his helmet.
function b13(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = nightBank({ rz: -8, width: 16, rows: [{ x0: -90, x1: 90, z: -24, trees: 0.4 }, { x0: -90, x1: 90, z: 9, trees: 0.25 }], tuftAreas: [[-10, 10, 1, 7], [-10, 10, -22, -17]] });
  const bridge = pontoonBridge(-17.5, 1.5); w.scene.add(bridge);
  const zA = (t) => 1.6 - 3.2 * t;
  const tanks = [0, 9].map((dz) => { const tk = sherman(); tk.rotation.y = Math.PI / 2; w.scene.add(tk); return { tk, dz }; });
  w.onUpdate((t) => tanks.forEach(({ tk, dz }) => { const z = zA(t) + dz; tk.position.set(0, Math.max(0.26, gy(0, z)), z); }));
  const sergeant = person(w, CAST.sergeant, [0, 0, 0], { behind: true, keys: [[0, 'wave', 'happy', TR], [at(130), 'thumb', 'happy', TR]] });
  w.onUpdate((t) => { const z = zA(t); sergeant.group.position.set(0, Math.max(0.26, gy(0, z)) + 2.15, z + 0.25); });
  const SZ = -19.8, sx = 2.4, sy = gy(sx, SZ);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.6, 8).translate(0, 0.8, 0), new THREE.MeshStandardMaterial({ color: '#5a4028', roughness: 0.9 })); post.castShadow = true; post.position.set(sx - 0.42, sy, SZ - 0.15); w.scene.add(post);
  const sentry = person(w, CAST.german, [sx, sy, SZ], { name: 'sentry', keys: [[0, 'lean', 'sleepy', TL]] }); sentry.motion.lean = 0.14; sentry.motion.rock = 0.01;
  w.scene.add(snore([sx + 0.25, sy + 1.75, SZ + 0.05]));
  const l = lantern(5, 3); l.position.set(sx + 1.2, sy, SZ - 0.2); w.scene.add(l);
  for (const z of [-1, -8, -15]) { const b = lantern(8, 5); b.position.set(2.45, 0.22, z); w.scene.add(b); }
  w.sun.intensity *= 1.5;
  const tT = at(132) + 0.35, z0 = zA(0.36), z1 = zA(tT);
  const start = K([4.4, 2.3, z0 + 2.4], [0.0, 3.2, z0 - 0.4], 56);
  const T = K([4.3, 2.35, z1 + 2.4], [0.0, 3.25, z1 - 0.4], 56);
  const S = K([sx + 2.0, sy + 1.55, SZ + 4.2], [sx, sy + 1.3, SZ], 54);
  shotCam(w, len, {
    enter: K([6.9, 1.9, 2.6], [-1.2, 1.9, 10.2], 58), start,
    moves: [[0.36, tT - 0.36, T, 'linear'], [at(135) - 0.55, 0.8, S]],
    exit: K([sx + 0.05, sy + 1.95, SZ + 0.32], [sx, sy + 1.62, SZ], 50),
  });
  sunFor(w, start, { fit: [1, -8, 16], az: 0.6, el: 0.6 });
  animate(w); return w;
}
// 14 · "You see, the Ghost Army really was that good — it stayed secret until 1985." Out of the drawer; TOP SECRET; 1945 → 1985.
function b14(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const R = recordsRoom(w);
  const tS = at(149), t85 = at(151);
  const lift = 0.94 + 0.2 - HANDS.hold[1];
  const clerk = person(w, CAST.clerk, [0.0, lift, -1.02], { behind: true, keys: [[0, 'lift', 'neutral', TR], [tS - 0.02, 'hold', 'smug', TR], [t85 + 0.05, 'hold', 'surprised', TL]] });
  R.folder.position.set(0.0, R.COUNTER + 0.004, -0.86); R.mark.position.set(0.02, R.COUNTER + 0.008, -0.84);
  const stamp = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#6a3a1a', roughness: 0.6 });
  stamp.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), wood), new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.14, 12).translate(0, -0.09, 0), wood), new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.09).translate(0, -0.18, 0), new THREE.MeshStandardMaterial({ color: '#c8202a', roughness: 0.5 })));
  let held = null;
  w.onUpdate((t) => { const want = t < tS - 0.02 ? 'lift' : 'hold'; if (want !== held) { clerk.hold(stamp, { hand: want, z: want === 'hold' ? 0.14 : 0.08 }); held = want; } R.mark.visible = t >= tS; });
  w.onUpdate((t) => { const k = sm(t85, t85 + 0.18, t); R.cal.p1.rotation.x = -k * Math.PI * 0.5; R.cal.p1.position.y = 0.31 * Math.sin(k * Math.PI * 0.5); R.cal.p1.position.z = 0.31 * (1 - Math.cos(k * Math.PI * 0.5)); R.cal.p1.visible = k < 0.99; });
  w.onUpdate((t) => { R.drawer.position.z = -0.55 + 0.42 * sm(t85 + 0.35, t85 + 0.55, t); });
  const start = K([0.55, 1.45, 2.5], [0.1, 1.2, -1.0], 55);
  const F = K([0.1, 1.5, 1.0], [0.0, 1.28, -0.95], 56);
  const C = K([0.65, 1.5, 2.3], [-0.45, 1.5, -1.7], 55);
  shotCam(w, len, {
    enter: K([1.35, 1.6, -0.48], [1.35, 1.12, -0.62], 55), start, inDur: 0.45, drift: [-0.02, 0, -0.02],
    moves: [[tS - 0.45, 0.45, F], [t85 - 0.25, 0.5, C]],
  });
  animate(w); return w;
}
// 15 · "It's like a magician waving one hand so you never watch the other." (hard cut) The glittering hand; the toy tank pocketed.
function b15(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const w = new World(); const st = stage(w);
  const mag = person(w, CAST.magician, [0, 0, -1.0], { keys: [[0, 'wave', 'smug', TR], [at(156), 'wave', 'happy', TR], [at(162), 'wave', 'smug', TL]] });
  const toy = sherman(); mag.hold(toy, { hand: 'wave', side: 'L', scale: 0.055, rot: [0.15, -0.6, 0], z: 0.1 });
  const tO = at(164);
  w.onUpdate((t) => { const k = sm(tO - 0.25, tO + 0.1, t); toy.position.set(GRIPS.wave.L[0] + 0.02 * k, GRIPS.wave.L[1] + 0.035 - 0.09 * k, 0.1); toy.scale.setScalar(0.055 * (1 - k * 0.92)); toy.visible = k < 0.97; });   // slips into the pocket under his hand
  const spark = sparkles(30, 4); w.scene.add(spark);
  w.onUpdate((t, ww) => { spark.position.copy(gripAt(ww, mag, t, GRIPS.wave.R, 0.12)); spark.scale.setScalar(0.85); });
  w.onUpdate((t) => { const k = sm(0, 0.65, t); st.left.position.x = lerp(-3.3, -5.4, k); st.right.position.x = lerp(3.3, 5.4, k); });
  const A = frameShot([mag], { size: 'medium', yaw: 0.05 });
  const B = K(add3(A.pos, [0.1, 0.12, 0.25]), add3(A.look, [0.25, 0.22, 0]), A.fov);
  const C = K(add3(A.pos, [-0.1, -0.15, -0.3]), add3(A.look, [-0.25, -0.25, 0]), A.fov - 2);
  shotCam(w, len, { start: A, moves: [[at(156) - 0.1, 0.6, B], [tO - 0.45, 0.5, C]] });
  animate(w); return w;
}
// 16 · "At the river, the sergeant salutes the painter and hands back the pin — very, very carefully." (hard cut) Dawn; the end.
function b16(s) {
  const len = s.to - s.from, at = (i) => wordAt(WORDS, s, i);
  const { w, gy, P } = field({ kind: 'dawn', river: { z: -9, width: 12 }, rows: [{ x0: -90, x1: 90, z: -22, trees: 0.4 }], tuftAreas: [[-10, 10, -3, 6]], seed: 12 });
  const tank = sherman({ rubber: true }); tank.position.set(...P(0.6, -3.0)); tank.rotation.y = -0.2; w.scene.add(tank);
  const tC = at(180);
  w.onUpdate((t) => { const k = sm(at(178), tC, t); tank.userData.setInflate(1, t); tank.rotation.z = (0.012 + 0.03 * k) * Math.sin(t * 5.5); tank.rotation.x = 0.015 * k * Math.sin(t * 4.1 + 1); });
  const sg = P(-0.72, 0.6), pg = P(0.72, 0.5), tH = len - 0.85;   // tH: the hand-over, fist to fist
  const sergeant = person(w, CAST.sergeant, sg, { keys: [[0, 'stand', 'happy', TR], [at(170) - 0.05, 'raise', 'happy', TR], [at(174) - 0.1, 'point', 'worried', SWEAT_R], [tH + 0.35, 'stand', 'happy', SWEAT_R]] });
  const painter = person(w, CAST.painter, pg, { keys: [[0, 'hips', 'smug', TL], [at(170) + 0.3, 'raise', 'happy', TL], [at(172) + 0.4, 'hips', 'smug', TL], [at(178), 'pushL', 'smug', TL], [tH + 0.35, 'hold', 'smug', TL]] });
  // the sergeant inches the pin toward the painter at arm's length, and stops at the hand-over
  w.onUpdate((t) => { const k = sm(at(176), tH, t); sergeant.group.position.set(sg[0] + 0.3 * k + 0.012 * Math.sin(t * 18) * k * (1 - sm(tH - 0.2, tH, t)), sg[1], sg[2]); });
  const A = frameShot([sergeant, painter], { size: 'medium', yaw: 0.1 });
  const E0 = frameShot([spot([-0.42, sg[1], 0.6]), spot([0.42, pg[1], 0.5])], { size: 'medium', yaw: 0.05, fov: 48, headAt: 0.36 });
  shotCam(w, len, { start: A, moves: [[at(178) - 0.2, 1.3, E0]], drift: [0.01, 0, -0.03] });
  sunFor(w, A, { fit: [0, -1, 12], az: 0.8, el: 0.35 });
  // the painter steps in so that, at tH, his reaching fist is exactly on the sergeant's fist (measured in that very frame)
  w.update(tH); const meet = gripAt(w, sergeant, tH, GRIPS.point.R, 0.06).sub(gripAt(w, painter, tH, GRIPS.pushL.L, 0.06));
  w.onUpdate((t) => { const k = sm(at(178), tH, t); painter.group.position.set(pg[0] + meet.x * k, pg[1], pg[2] + meet.z * k); });
  const pin = safetyPin(); let held = null;
  w.onUpdate((t) => {
    const who = t < at(174) - 0.1 ? null : t < tH ? 's' : t < tH + 0.35 ? 'p' : 'pc';
    if (who !== held) {
      if (sergeant.held) sergeant.release(); if (painter.held) painter.release();
      if (who === 's') sergeant.hold(pin, { hand: 'point', scale: 1.8 });
      else if (who === 'p') painter.hold(pin, { hand: GRIPS.pushL.L, scale: 1.8 });
      else if (who === 'pc') painter.hold(pin, { hand: 'hold', scale: 1.8 });
      held = who;
    }
  });
  animate(w); return w;
}

// ---------------------------------------------------------------- the film
const BEATS = [
  { word: 0, build: b1 }, { word: 10, build: b2 }, { word: 19, build: b3 }, { word: 34, build: b4 }, { word: 44, build: b5 }, { word: 57, build: b6 },
  { word: 66, build: b7 }, { word: 75, build: b8 }, { word: 87, build: b9 }, { word: 94, build: b10, size: 'wide' }, { word: 108, build: b11 },
  { word: 116, build: b12 }, { word: 123, build: b13 }, { word: 138, build: b14 }, { word: 152, build: b15 }, { word: 165, build: b16 },
];
const SHOTS = onWords(WORDS, BEATS);
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
