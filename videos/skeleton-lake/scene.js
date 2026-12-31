// "The Lake Full of Skeletons" (Hindi, horror, Small Tales): 17 beats on the voice's lines (storyboard.md), one camera curve (route.js), one lake.
// END = 72.8 (read by tools/render-parts.sh; the value itself lives in time.js)
import * as THREE from 'three';
import { blendKeepAlpha, film, onWords, planarMirror, softSprite, World } from 'cutout';
import { vignette } from '/kit/horror.js';
import { GY, HANDS, HANDS2, imageTime, S, youAt } from './acts.js';
import { hash, M, noRay, SD, TAU, V } from './base.js';
import { bones } from './bones.js';
import { crowd, hail } from './crowd.js';
import { Person } from './folk.js';
import { CAM } from './route.js';
import { clamp01, END, EV, HOLE, lerp, RUN, sm, track, W, YOU } from './time.js';
import { lake } from './water.js';
import { BAG, SHRINE, world } from './world.js';
import WORDS from './words.js';

// ---------------------------------------------------------------- weather in film time; the first and the last value are the same
const TR = { level: track([[0, 1], [19, 1], [26, 0.88], [36, 0.82], [48, 0.78], [53, 0.76], [60, 0.72], [66, 0.7], [70.6, 0.76], [END, 1]]), pink: track([[0, 0.9], [18, 0.9], [26, 0.4], [34, 0.12], [46, 0.05], [52, 0], [70.4, 0], [END, 0.9]]), cloud: track([[0, 0.2], [18, 0.25], [27, 0.55], [46, 0.85], [53, 1], [70, 1], [END, 0.2]]),
  snow: track([[0, 0.34], [EV.snow, 0.34], [67.4, 1], [70.8, 1], [END, 0.34]]), iceSnow: track([[0, 0.3], [40, 0.05], [EV.freeze, 0.05], [68.4, 0.66], [71.2, 0.62], [END, 0.3]]), flakes: track([[EV.snow, 0], [65, 1], [69.6, 1], [71.4, 0]]), wind: track([[0, 0.5], [8.4, 0.6], [9.4, 1], [12, 0.8], [15, 0.3], [30, 0.7], [33, 0.35], [44, 0.6], [52, 0.15], [63, 0.2], [65, 0.8], [68, 0.3], [END, 0.5]]), mist: track([[0, 0.1], [25, 0.12], [50, 0.2], [60, 0.24], [68, 0.12], [END, 0.1]]),
  refl: track([[0, 0], [0.35, 0.02], [1.5, 0.7], [4, 1.0], [12.6, 1.5], [13.4, 2.6], [17, 2.6], [18, 2], [20.4, 2.9], [29.4, 3.0], [32.2, 1.6], [33.2, 0.8], [38.4, 0.9], [39.6, 2.6], [44, 2.8], [46.6, 0.6], [48.6, 0.6], [51, 3.0], [52.6, 5.6], [65.6, 5.6], [68, 1], [71, 0.3], [71.8, 0], [END, 0]]), rip: track([[0, 0.012], [9, 0.014], [13, 0.005], [22, 0.005], [25.5, 0.007], [27, 0.0035], [40, 0.005], [48, 0.006], [52, 0.0026], [64, 0.0026], [66, 0.01], [END, 0.012]]), hail: track([[EV.hail - 0.1, 0], [EV.hail + 0.3, 1], [24.6, 1], [25.6, 0]]), dark: track([[EV.angry, 1], [EV.angry + 0.7, 0.6], [24.6, 0.55], [26, 0.86], [40, 0.95], [52, 0.95], [60, 0.9], [67, 0.8], [END, 1]]), bank: track([[EV.groupA - 0.2, 0], [EV.groupA + 1.6, 0.55], [44.4, 0.55], [45.6, 0], [51.4, 0], [54, 1], [66.8, 1], [67.2, 0]]) };
const FOCUS = track([[0, 1.9], [1.6, 2.6], [2.4, 3.9], [4.3, 4.6], [6.5, 9.5], [8.4, 7.5], [9.9, 6], [11.8, 6], [13.3, 4.5], [17, 4.2], [18.2, 2.45], [19.3, 2.35], [21, 4.7], [29.4, 4.0], [30.7, 3.4], [31.9, 3.4], [33.2, 2.9], [39, 3.4], [41, 4.8], [44.4, 4.8], [47, 17], [48.6, 17], [52.2, 5.6], [56.4, 5.2], [57.7, 2.3], [59.2, 1.95], [60.8, 4.8], [63.8, 4.0], [65.6, 5], [67.4, 5], [69.2, 2], [END, 1.9]]);
const SUN = V(-0.62, 0.62, 0.52).normalize(), white = new THREE.Color('#ffffff'), C = (h) => new THREE.Color(h), mixC = (a, b, u) => C(a).lerp(C(b), u);
/** the ice: opens from HOLE at the start, grows in from the shore in winter, opens again at the same place */
const melt = track([[-1.92, -5], [-1.45, -1.1], [-0.9, -0.35], [0, 0.42], [1.2, 1.0], [3, 1.75], [6.5, 3.6], [9.5, 6.0], [12.4, 11.5], [13, 14]]);
const iceAt = (T) => (T > EV.let - 0.35 ? { mode: 0, melt: melt(T - END), grow: -9 } : T > 40 ? { mode: 1, melt: 14, grow: T < 60 ? 40 : track([[EV.freeze - 0.6, 9], [EV.freeze - 0.25, 2.7], [65.4, 1.4], [65.95, 0.35], [66.45, -1], [66.95, -9]])(T) } : { mode: 0, melt: melt(T), grow: -9 });

function build(shot) {
  const from = shot.from, to = shot.to, w = new World({ grade: 'exterior' }), s = w.scene, uSnow = { value: 0.34 };
  w.cameraFn = (t, c) => { const q = CAM(from + t); c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(q.p[0] + q.f[0], q.p[1] + q.f[1], q.p[2] + q.f[2]); c.fov = q.fov; c.near = 0.08; c.far = 420; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const mir = (w.mirror = planarMirror({ y: 0, scale: 0.8 })); mir.cam.layers.enable(1);
  s.fog = new THREE.Fog('#8ea2c0', 14, 120); const wd = world(w, uSnow), bn = bones(); s.add(bn); const water = lake(mir), wu = water.userData.u; s.add(water);
  const cr = crowd(w, from, to), ha = hail(w);
  // ---- you, and your image in the water
  const opt = { cloth: { kind: 'legs', color: '#cdb98f' }, cuff: true }, you = new Person(w, 'you', S, opt), img = new Person(w, 'image', S, { ...opt, look: 'you', ghost: true });
  img.all.forEach((o) => { o.traverse((q) => q.layers.set(1)); o.userData.flies = o.userData.popOk = 'only in the water'; }); mir.hide = [water, ...you.all];
  // the mirror draws its own shadows; the shore's are drawn afresh after it
  const kick = new THREE.Mesh(new THREE.PlaneGeometry(0.001, 0.001), new THREE.MeshBasicMaterial()); kick.layers.set(1); kick.frustumCulled = false; kick.name = 'kick'; kick.position.y = -3; kick.userData.flies = kick.userData.popOk = 'nothing'; kick.onAfterRender = (r) => { r.shadowMap.needsUpdate = true; }; s.add(noRay(kick));
  // the mirror image's lifted palm is black on black water: a pale patch of light behind it shows the open hand
  const palmGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(), color: '#b9cdec', transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false })); palmGlow.layers.set(1); palmGlow.renderOrder = 3; palmGlow.name = 'light behind the palm'; palmGlow.userData.flies = palmGlow.userData.popOk = 'only in the water'; s.add(noRay(palmGlow)); for (const h of [img.hands[1]]) h.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 4; } });
  // ---- light
  const key = new THREE.DirectionalLight('#ffffff', 2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.position.copy(SUN).multiplyScalar(15).add(V(0, 0, -3.5)); key.target.position.set(0, 0, -3.5); key.userData.dir = SUN.clone(); s.add(key, key.target); w.sun = key; const hemi = new THREE.HemisphereLight('#b8ccf0', '#4a4a52', 1); s.add(hemi);
  // ---- breath in the cold, and stones kicked as you run
  const bm = () => blendKeepAlpha(new THREE.SpriteMaterial({ map: softSprite(), color: '#e8f0fb', transparent: true, opacity: 0, depthWrite: false, fog: false })), puffs = Array.from({ length: 10 }, (_, i) => { const p = new THREE.Sprite(bm()); p.name = 'breath'; p.userData.flies = p.userData.popOk = 'breath'; p.renderOrder = 5; s.add(noRay(p)); void i; return p; });
  const OUT = [0.5, 2.1, 3.6, 5.9, 8.2, 10.75, 11.1, 13.7, 16.2, 17.3, 17.95, 18.6, 19.3, 21.6, 25.9, 28.95, 29.4, 30.2, 30.7, 31.2, 32.95, 33.25, 34.1, 37.5, 41.5, 44.8, 47.4, 51.0, 58.5, 60.3, 60.7];
  const kicks = Array.from({ length: 12 }, (_, i) => { const m = M(new THREE.IcosahedronGeometry(0.02 + 0.02 * hash(i, 3), 0), SD('#7c7a7c')); m.name = 'kicked stone'; m.userData.flies = 'kicked'; m.userData.popOk = 'kicked'; s.add(noRay(m)); return m; });
  vignette(w, 0.42); s.traverse((o) => { if (o.parent === s && !o.name && !o.isLight) { o.name = 'lens shade'; o.userData.flies = o.userData.popOk = 'rides with the lens'; } }); w.camera.traverse((o) => { o.userData.flies = 'rides with the lens'; }); w.dof = { focus: 3, amount: 0.5 };

  w.onUpdate((t) => {
    const T = from + t, L = TR.level(T), pk = TR.pink(T), cl = TR.cloud(T), dk = TR.dark(T), cam = w.camera; w.T = T; w.dof.focus = FOCUS(T); uSnow.value = TR.snow(T);
    const keyC = mixC('#cfdcf6', '#ffe6cf', pk * 0.75), lightC = mixC('#93a9cf', '#dfe9f8', L * 0.9).multiplyScalar(0.45 + 0.6 * L);
    key.color.copy(keyC); key.intensity = lerp(0.9, 2.5, sm(0.5, 1, L)) * (1 - 0.35 * cl); hemi.intensity = 0.75 + 0.75 * L; hemi.color.copy(mixC('#8fa6d4', '#b9cdf0', L)); s.fog.color.copy(mixC('#5d6d8c', '#9db1d0', L).lerp(C('#c3c0cc'), 0.25 * pk)); s.fog.near = lerp(6, 16, L); s.fog.far = lerp(70, 135, L);
    wd.mu.uPink.value = pk; wd.mu.uLit.value.copy(mixC('#7f90b2', '#dfe9f6', L)); wd.mu.uShade.value.copy(mixC('#28344f', '#415684', L)); wd.mu.uHaze.value.copy(s.fog.color); wd.mu.uHz.value = lerp(0.3, 0.72, cl); wd.su.uZen.value.copy(mixC('#2b3854', '#3c63a6', L * (1 - 0.6 * cl))); wd.su.uHor.value.copy(mixC('#6b7a96', '#c9d3e6', L).lerp(C('#f0b8a0'), 0.55 * pk)); wd.su.uCl.value = cl; wd.su.uClC.value.copy(mixC('#6a7690', '#e6ebf4', L).lerp(C('#ffc4ac'), 0.4 * pk));
    const wind = TR.wind(T), bell = (0.5 * Math.exp(-Math.max(0, T - 29.6) * 0.5) * (T > 29.2 ? sm(29.2, 29.7, T) : 0) + 0.1 * wind) * Math.sin(T * TAU * Math.round(END * 0.85) / END); wd.step(T, { wind, bell: bell * (1 - sm(65, 67, T)), camp: true, mist: TR.mist(T), flakes: TR.flakes(T) });
    // ---- the lake
    const ic = iceAt(T), rg = 0; void rg; wu.uT.value = T * (Math.round(END * 0.9) / (END * 0.9)); wu.uRefl.value = TR.refl(T); wu.uRip.value = TR.rip(T); wu.uHail.value = TR.hail(T); wu.uFlat.value = T > 50.9 && T < 67 ? 1 : 0; w.dof.amount = 0.5 - 0.4 * sm(49.6, 50.8, T) * (1 - sm(56.5, 57.4, T)) - 0.4 * sm(59.7, 60.4, T) * (1 - sm(66.6, 67.6, T)); wu.uIceMode.value = ic.mode; wu.uMelt.value = ic.melt; wu.uGrow.value = ic.grow; wu.uSnow.value = TR.iceSnow(T); wu.uRing.value = 0; wu.uLight.value.copy(lightC); wu.uTint.value.copy(mixC('#0c1c26', '#17404a', L));
    // ---- you
    const show = T < RUN[RUN.length - 1][0] - 0.05, st = youAt(T), li = (k = 1, o = {}) => ({ cast: 9, level: lerp(0.78, 1.0, L) * k, tint: `#${mixC('#c3d2f2', '#fff3e6', L * (0.55 + 0.45 * pk)).getHexString()}`, shade: '#6b7cae', shadeK: 0.72, side: -0.45, rim: 0.3 * pk + 0.1, rimTint: '#ffb49a', ...o });
    you.update(T, t, { ...st, show, extra: !!st.back, light: li(), hands: HANDS });
    const Ti = imageTime(T), si = youAt(Ti, true); img.update(Ti, t, { ...si, show: T < 67 && !si.back, light: li(dk * 0.86, { tint: `#${mixC('#a9bde2', '#dbe6f4', L).getHexString()}`, rim: 0 }), hands: T > 53.4 ? HANDS2 : HANDS, ghost: true });
    { const u = sm(EV.palm + 0.1, EV.palm + 0.8, T) * (T < 67 ? 1 : 0), at = img.hands[1].userData.at; img.hands[1].userData.h.scale.setScalar(1 + 0.75 * u); palmGlow.visible = u > 0.01; if (u > 0.01) { palmGlow.position.copy(at).add(V(0, 0.04, -0.03)); palmGlow.scale.set(0.5, 0.5, 1); palmGlow.material.opacity = 0.72 * u; } }
    cr.userData.step(T, lightC.clone().multiplyScalar(0.95 * dk + 0.1), TR.bank(T)); ha.userData.step(T);
    // ---- the hand under the ice: a dark shape that sharpens as it comes up, touches, knocks and sinks again
    { const w0 = sm(67.5, 69.75, T), up = 0.62 * sm(67.5, 68.2, T) + 0.38 * sm(69.2, EV.press + 0.02, T), go = sm(EV.let, EV.let + 0.5, T); wu.uPalm.value = up * (1 - go); wu.uRingAt.value.set(lerp(-1.25, HOLE[0], w0) + 0.05 * Math.sin(T * 3.1) * (1 - w0), lerp(-2.15, HOLE[1], w0)); wu.uTouch.value = sm(EV.press - 0.28, EV.press + 0.03, T) * (1 - sm(EV.let, EV.let + 0.3, T)) * (1 - 0.35 * sm(EV.knock - 0.2, EV.knock - 0.07, T) * (1 - sm(EV.knock - 0.05, EV.knock, T))); wu.uKnock.value = T < 40 ? 0 : sm(EV.knock - 0.01, EV.knock + 0.12, T); }
    // ---- breath
    puffs.forEach((p, i) => { p.material.opacity = 0; }); { let n = 0; for (const t0 of OUT) { const u = (T - t0) / 1.15; if (u <= 0 || u >= 1 || !show || n > 7) continue; const c = you.card.headCenter(V(0, 0, 0)), torn = T > 9.6 && T < 12.4 ? 1.7 : 0, dir = st.back ? -1 : 1, away = V(cam.position.x - c.x, 0, cam.position.z - c.z).normalize(); for (let q = 0; q < 2; q++) { const p = puffs[n++]; if (!p) break; p.position.copy(c).addScaledVector(away, 0.27 * dir + 0.22 * u * dir).add(V((0.05 + torn) * u - 0.06 * q + 0.25 * u * wind, -0.2 + 0.08 * u + 0.05 * q, 0)); const sz = (0.1 + 0.36 * u) * (1 - 0.25 * q); p.scale.set(sz, sz, 1); p.material.opacity = 0.38 * Math.min(1, u * 6) * (1 - u) ** 1.2 * L; } } }
    kicks.forEach((m, i) => { const t0 = RUN[0][0] + 0.12 + 0.11 * i, u = T - t0, on = u > 0 && T < 68; m.visible = on; if (!on) return; const k = clamp01(u / 0.7), px = lerp(0, -3, clamp01((t0 - RUN[0][0]) / 1.5)), pz = lerp(-3.4, -4.7, clamp01((t0 - RUN[0][0]) / 1.2)); const x = px + 0.55 * k * (hash(i, 1) - 0.2), z = pz + 0.75 * k * hash(i, 2) + 0.05; m.position.set(x, Math.max(0.02, GY + 0.02 + (z < -3.6 ? (-3.6 - z) * 0.36 : 0)) + 0.28 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (k < 0.8 ? 1 : 0), z); m.rotation.set(9 * k, 7 * k, 0); });
  });
  w.you = you; w.img = img; checks(w, shot); return w;
}
/** Story facts that must be true in every sample (Standing Order 10). */
function checks(w, shot) {
  const f = shot.from, A = (w.asserts = []), put = (name, [a, b], fn) => { if (f < b && shot.to > a) A.push({ name, fn: (t) => { const T = f + t; return T < a || T > b || fn(T); } }); };
  put('you stand at the edge', [0, 60], () => Math.hypot(w.you.card.group.position.x - YOU[0], w.you.card.group.position.z - YOU[1]) < 0.1); put('your image stays', [60.5, 66], () => w.img.card.group.visible && Math.abs(w.img.card.group.position.x) < 0.1); put('nobody on the shore', [62.7, END], () => !w.you.card.group.visible); put('your image looks up while you run', [61, 66], () => w.img.card.expr === 'blank');
  void BAG; void SHRINE; void white; void W;
}
function b1(s) { return build(s); } function b2(s) { return build(s); } function b3(s) { return build(s); } function b4(s) { return build(s); } function b5(s) { return build(s); } function b6(s) { return build(s); }
function b7(s) { return build(s); } function b8(s) { return build(s); } function b9(s) { return build(s); } function b10(s) { return build(s); } function b11(s) { return build(s); } function b12(s) { return build(s); }
function b13(s) { return build(s); } function b14(s) { return build(s); } function b15(s) { return build(s); } function b16(s) { return build(s); } function b17(s) { return build(s); }
const LINES = [0, 12, 28, 38, 51, 61, 79, 92, 100, 112, 127, 148, 164, 180, 196, 209, 223], B = [b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17];
const SHOTS = onWords(WORDS, LINES.map((word, i) => ({ word, size: 'wide', build: B[i] })), { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })), tech: { ao: true } });
