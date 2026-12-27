// A phone's glass as a real window into the other room (storyboard.md, "She never cuts"). The other room is drawn live into the glass; as the lens comes close the glass shows exactly
// what the lens would see through it, so flying through it is one unbroken picture. Two places live in one world: only the one the lens is in is on the main picture.
import * as THREE from 'three';
import { paintedTexture } from 'cutout';
import { roundedBox } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { canonA, canonB } from './calls.js';
import { PA, PHONE, sm, X, lerp } from './time.js';

/** One of the two rooms: things that stand still hang on `root` (moved by off), people are in world coordinates in `folk`. */
export class Place {
  constructor(w, name, off) { this.name = name; this.w = w; this.off = V(...off); this.root = new THREE.Group(); this.root.position.copy(this.off); this.folk = new THREE.Group(); this.root.name = `room ${name}`; w.scene.add(this.root, this.folk); this.people = []; this.sun = null; this.eye = new THREE.PerspectiveCamera(); this.steps = []; }
  at(x, y, z) { return V(x, y, z).add(this.off); }
  show(on) { this.root.visible = this.folk.visible = on; for (const p of this.people) p.card.group.visible = on && p.want; }
}

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAG = 'uniform sampler2D t; uniform sampler2D ui; uniform float uiK; uniform float on; uniform float ring; uniform sampler2D rt; varying vec2 u; void main(){ vec4 c = texture2D(t, u); vec4 k = texture2D(ui, u); float e = max(abs(u.x - 0.5) * 2.0, abs(u.y - 0.5) * 2.0); vec3 o = c.rgb * (1.0 + 0.10 * uiK); o = mix(o, k.rgb * k.rgb, k.a * uiK); vec3 dark = vec3(0.012, 0.014, 0.02) + 0.035 * smoothstep(0.35, 0.0, abs(u.x + 0.5 * u.y - 0.62)); vec4 r = texture2D(rt, u); dark = mix(dark, r.rgb * r.rgb, ring); gl_FragColor = vec4(mix(dark, o, on), c.a * on); }';

const pic = (key, name, timer) => paintedTexture(`dc-ui-${key}-${timer}`, 380, 760, (c, w, h) => {
  c.clearRect(0, 0, w, h); let g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, 'rgba(6,10,18,0.62)'); g.addColorStop(1, 'rgba(6,10,18,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 130); g = c.createLinearGradient(0, h - 170, 0, h); g.addColorStop(0, 'rgba(6,10,18,0)'); g.addColorStop(1, 'rgba(6,10,18,0.7)'); c.fillStyle = g; c.fillRect(0, h - 170, w, 170);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 40px Montserrat'; c.fillText(name, w / 2, 58); c.font = '700 22px Montserrat'; c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillText(timer, w / 2, 90);
  [['rgba(255,255,255,0.22)', 90], ['#e23b34', w / 2], ['rgba(255,255,255,0.22)', w - 90]].forEach(([col, x], i) => { c.fillStyle = col; c.beginPath(); c.arc(x, h - 78, i === 1 ? 38 : 30, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; if (i === 1) { c.beginPath(); c.arc(x, h - 60, 22, Math.PI * 1.18, Math.PI * 1.82); c.lineWidth = 11; c.stroke(); } else if (i === 0) { c.beginPath(); c.roundRect(x - 7, h - 98, 14, 24, 7); c.fill(); c.beginPath(); c.arc(x, h - 84, 14, 0.2, Math.PI - 0.2); c.lineWidth = 4; c.stroke(); } else { c.beginPath(); c.roundRect(x - 16, h - 88, 21, 18, 4); c.fill(); c.beginPath(); c.moveTo(x + 7, h - 79); c.lineTo(x + 17, h - 88); c.lineTo(x + 17, h - 70); c.fill(); } });
}, { srgb: false });

const ringing = () => paintedTexture('dc-ringing', 380, 760, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24506a'); g.addColorStop(1, '#0c1826'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 66px Montserrat'; c.fillText('माँ', w / 2, 150); c.font = '700 26px Montserrat'; c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillText('वीडियो कॉल', w / 2, 196); c.fillStyle = '#b7a0dc'; c.beginPath(); c.arc(w / 2, 350, 92, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 92px Montserrat'; c.fillText('म', w / 2, 384); for (const [x, col] of [[100, '#e23b34'], [w - 100, '#2fae5a']]) { c.fillStyle = col; c.beginPath(); c.arc(x, h - 120, 46, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); if (x < 200) c.arc(x, h - 100, 26, Math.PI * 1.18, Math.PI * 1.82); else c.arc(x + 12, h - 132, 30, Math.PI * 0.45, Math.PI * 1.05); c.stroke(); } }, { srgb: false });
/** how far (0..1) the glass shows the true view through it at film time T; 0 = the call's own picture */
export function glassAt(T, P) { let u = 0; for (const x of X) if (x.P === P) u = Math.max(u, x.back ? (T >= x.t - 1e-6 ? 1 - sm(x.t + 0.12, x.t + 0.95, T) : 0) : (T < x.t ? sm(x.t - 0.95, x.t - 0.12, T) : 0)); return u; }

/** A phone: body, glass, camera dot. `other` = the place seen in it. The call's own picture: calls.js. */
export function phone(w, here, other, P, { name, timer, back = '#27406e' }) {
  const g = new THREE.Group(), b = PHONE.body; g.name = P === PA ? 'your phone' : "Maa's phone"; const body = M(roundedBox(b[0] - 0.02, b[1] - 0.02, b[2], 0.012), SD('#15161c', { roughness: 0.35, metalness: 0.3 })); g.add(body); const cover = M(roundedBox(b[0] - 0.012, b[1] - 0.012, 0.012, 0.012), SD(back, { roughness: 0.6 })); cover.position.z = -0.012; g.add(cover);
  const u = { t: { value: null }, ui: { value: pic(P === PA ? 'a' : 'b', name, timer) }, uiK: { value: 1 }, on: { value: 1 }, ring: { value: 0 }, rt: { value: ringing() } }, mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, fog: false, toneMapped: false }), glass = new THREE.Mesh(new THREE.PlaneGeometry(PHONE.w, PHONE.h), mat); glass.position.z = b[2] / 2 + 0.0135; glass.name = 'glass'; g.add(glass); const dot = M(new THREE.CircleGeometry(0.0038, 16), SD('#0a0c14', { roughness: 0.2 }), false, false); dot.position.set(0, PHONE.h / 2 + 0.0052, glass.position.z); g.add(dot);
  for (const m of [body, cover, glass, dot]) m.material.fog = false; here.root.add(noRay(g));
  const cam = other.eye, tiers = new Map(), win = V(...P.win), ry = P.yaw, loc = V(0, 0, 0), sz = new THREE.Vector2(), old = new THREE.Vector4(); let lit = true, px = 1;
  const me = { g, glass, u, busy: false,
    /** call after the phone is posed and the lens is set */
    aim(T, on = 1, ring = 0) { u.ui.value = pic(P === PA ? 'a' : 'b', name, `00:${String(Math.floor(T)).padStart(2, '0')}`);
      lit = on > 0.01; u.on.value = on; u.ring.value = ring; g.updateWorldMatrix(true, true); const q = glassAt(T, P), k = P.k, C = (P === PA ? canonA : canonB)(T); loc.copy(w.camera.position); glass.worldToLocal(loc); u.uiK.value = 1 - sm(0.0, 0.55, q);
      const e = [lerp(C.e[0], loc.x * k, q), lerp(C.e[1], loc.y * k, q), Math.exp(lerp(Math.log(C.e[2]), Math.log(Math.max(0.05, loc.z * k)), q))], c = [lerp(C.c[0], 0, q), lerp(C.c[1], 0, q)], hw = Math.exp(lerp(Math.log(C.hw), Math.log(PHONE.w * k / 2), q)), hh = hw * PHONE.h / PHONE.w;
      cam.position.set(e[0], e[1], e[2]).applyAxisAngle(V(0, 1, 0), ry).add(win).add(other.off); cam.rotation.set(0, ry, 0, 'YXZ'); cam.near = 0.06; cam.far = 90; const s = cam.near / e[2]; cam.projectionMatrix.makePerspective((c[0] - hw - e[0]) * s, (c[0] + hw - e[0]) * s, (c[1] + hh - e[1]) * s, (c[1] - hh - e[1]) * s, cam.near, cam.far); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); cam.fov = 2 * Math.atan(hh / e[2]) * 180 / Math.PI;
      px = PHONE.w / (2 * Math.max(0.1, loc.z) * Math.tan(w.camera.fov * Math.PI / 360) * 9 / 16);      // the glass's width as a share of the picture's
    } };
  glass.onBeforeRender = (r, scene, camera) => {
    if (camera !== w.camera || me.busy || !lit) return; me.busy = true; const rt = r.getRenderTarget(); r.getViewport(old); const full = rt ? rt.width : r.getSize(sz).x, want = Math.min(1.35, px * 1.12) * full, W0 = [0.22, 0.34, 0.5, 0.75, 1.0, 1.35].map((q) => Math.round(q * full / 2) * 2).find((q) => q >= want) || Math.round(1.35 * full / 2) * 2; let tg = tiers.get(W0); if (!tg) { tg = new THREE.WebGLRenderTarget(W0, W0 * 2, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 4, depthBuffer: true }); tiers.set(W0, tg); }
    const over = w.over || []; over.forEach((o) => { o.visible = false; }); here.show(false); other.show(true); const back = me.pair ? me.pair.g.visible : 0; if (me.pair) me.pair.g.visible = !!me.pairShown; r.shadowMap.needsUpdate = true; r.setRenderTarget(tg); r.clear(); r.render(scene, cam); if (me.pair) me.pair.g.visible = back; other.show(false); here.show(true); over.forEach((o) => { o.visible = true; }); r.setRenderTarget(rt); if (rt) r.state.viewport(old.copy(rt.viewport)); u.t.value = tg.texture; me.busy = false;
  };
  return me;
}
