// Three round mirrors in clay frames. Two show, in blue night, what the woman beside them believes; the third shows the truth nobody notices.
import * as THREE from 'three';
import { cardTextures, glow, paintedTexture } from 'cutout';
import { hash, Kit, M, SD, TAU } from './base.js';
import { CAST } from './cast.js';
import { onWall, RAD, THINK } from './room.js';
import { byHour, clamp01, EV, grip, hour, lerp, sm, swing, W } from './time.js';
const N = 512;
/** when each thought is in its mirror: [from, to] */
export const SHOW = [[W(29) + 0.08, W(34) + 0.35], [W(37) - 0.1, W(39) + 1.1]];

function night(c, T, k) {        // the same room at night, as somebody imagines it
  const g = c.createRadialGradient(N * 0.62, N * 0.24, 20, N / 2, N / 2, N * 0.75); g.addColorStop(0, '#5f86e6'); g.addColorStop(0.45, '#2c479f'); g.addColorStop(1, '#101c50'); c.fillStyle = g; c.fillRect(0, 0, N, N); c.strokeStyle = 'rgba(190,210,255,0.28)'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(40 + i * 58, 400, 22, 0, TAU); c.stroke(); } c.fillStyle = '#dfe9ff'; c.beginPath(); c.arc(N * 0.78, N * 0.2, 34, 0, TAU); c.fill(); c.fillStyle = '#3a5ab8'; c.beginPath(); c.arc(N * 0.745, N * 0.185, 30, 0, TAU); c.fill(); c.fillStyle = 'rgba(8,14,44,0.55)'; c.fillRect(0, 430, N, 90); void T; void k;
}
/** the cradle, its rope and swing; returns the point where a hand takes the rope */
function sling(c, x, a, col, bar) {
  const L = 300, px = x + Math.sin(a) * L, py = 0 + Math.cos(a) * L; c.save(); c.lineCap = 'round'; c.strokeStyle = '#d8c090'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, -10); c.lineTo(px, py - 40); c.stroke(); c.translate(px, py); c.rotate(-a); c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -42); c.lineTo(s * 72, 0); c.stroke(); } c.strokeStyle = '#8a4a2a'; c.lineWidth = 11; c.beginPath(); c.moveTo(-96, 0); c.lineTo(96, 0); c.stroke(); c.beginPath(); c.moveTo(-86, 4); c.bezierCurveTo(-70, 130, 70, 130, 86, 4); c.bezierCurveTo(54, 52, -54, 52, -86, 4); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = '#12122a'; c.stroke(); c.strokeStyle = bar; c.lineWidth = 9; c.beginPath(); c.moveTo(-80, 12); c.bezierCurveTo(-52, 62, 52, 62, 80, 12); c.stroke(); c.restore(); return [px + Math.sin(a) * -70, py - 78];
}
function who(c, cfg, x, y, h, lean, blue) {
  const im = cardTextures(cfg, 'none', 'tired', { turn: 0.42, noLegs: true }).map.image, w = (h * im.width) / im.height, b = who.b ||= Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), q = b.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, b.width, b.height); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = blue; q.fillRect(0, 0, b.width, b.height); c.save(); c.translate(x, y); c.rotate(lean); c.drawImage(b, -w / 2, -h, w, h); c.restore(); const sh = [0.09 * h, -0.42 * h]; return [x + sh[0] * Math.cos(lean) - sh[1] * Math.sin(lean), y + sh[0] * Math.sin(lean) + sh[1] * Math.cos(lean)];
}
const armLine = (c, a, b, sag) => { c.strokeStyle = '#0c0a14'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, ...b); c.stroke(); c.fillStyle = '#0c0a14'; c.beginPath(); c.arc(b[0], b[1], 13, 0, TAU); c.fill(); };

export function mirrors(w, from) {
  const g = new THREE.Group(); w.scene.add(g); const clay = SD('#f4ead6', { roughness: 0.95 }), red = SD('#a8342c'), list = THINK.map((d, i) => {
    const q = new THREE.Group(); q.position.set(...onWall(d.a, d.y, RAD - 0.03)); q.rotation.y = -d.a; g.add(q); const cv = document.createElement('canvas'); cv.width = cv.height = N; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const mt = glow(new THREE.MeshBasicMaterial({ map: tx }), 0.12), face = M(new THREE.CircleGeometry(d.r, 56), mt, false, false); face.position.z = 0.02; face.name = `mirror${i}`; q.add(face);
    const k = new Kit(); k.add(clay, new THREE.TorusGeometry(d.r + 0.018, 0.026, 12, 60), new THREE.TorusGeometry(d.r + 0.1, 0.016, 10, 60)); for (let j = 0; j < 22; j++) { const a = (j / 22) * TAU; k.add(j % 2 ? clay : red, new THREE.SphereGeometry(0.02, 10, 8).scale(1, 1, 0.6).translate(Math.cos(a) * (d.r + 0.06), Math.sin(a) * (d.r + 0.06), 0.01)); } q.add(k.build()); return { cv, c: cv.getContext('2d'), tx, mt, face, d }; });
  void paintedTexture; const lit = byHour({ night1: 0.3, morning: 0.62, dusk: 0.45, night2: 0.34, night3: 0.22 }), hue = (T) => { const h = hour(T); return h.morning > 0.5 ? ['#fff4e0', '#e8c69a', '#a47a58'] : h.dusk > 0.5 ? ['#ffc796', '#b8766a', '#4a3a60'] : ['#7f98e8', '#2c3c80', '#0e1434']; };
  const plain = (c, T) => { const [a, b, d] = hue(T), gr = c.createLinearGradient(0, 0, N, N); gr.addColorStop(0, a); gr.addColorStop(0.5, b); gr.addColorStop(1, d); c.fillStyle = gr; c.fillRect(0, 0, N, N); c.globalAlpha = 0.35; c.fillStyle = a; for (const [x, wd] of [[90, 60], [190, 26]]) { c.save(); c.translate(x, 0); c.rotate(0.5); c.fillRect(0, -200, wd, 1200); c.restore(); } c.globalAlpha = 0.5; c.strokeStyle = d; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(60 + i * 70, 330 + 12 * Math.sin(i), 26, 0, TAU); c.stroke(); } c.fillStyle = d; c.fillRect(0, 390, N, 130); c.globalAlpha = 1; };
  return { list, step(T) {
    list.forEach((m, i) => {
      const { c } = m; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; plain(c, T); let on = 0;
      if (i < 2) { on = sm(SHOW[i][0], SHOW[i][0] + 0.28, T) * (1 - sm(SHOW[i][1] - 0.25, SHOW[i][1], T)); if (on > 0.01) {
        const u = T - SHOW[i][0], ph = u * 3.6, a = 0.3 * Math.sin(ph); c.save(); c.beginPath(); c.arc(N / 2, N / 2, N * 0.72 * on, 0, TAU); c.clip(); night(c, T); const pull = 0.5 + 0.5 * Math.cos(ph), _z = (c.translate(N / 2, N * 0.52), c.scale(1.22, 1.22), c.translate(-N / 2 - 10, -N * 0.5)), grab = sling(c, 330, a, i ? '#e9d9b8' : '#e9d9b8', '#b3262f'), nod = 0.03 * Math.sin(u * 5), sh = who(c, i ? CAST.maa : CAST.dadi, 138, 560, 560, 0.1 + 0.09 * (1 - pull) + nod, 'rgba(40,70,190,0.34)'); armLine(c, sh, grab, 44 - 20 * pull); c.restore();
        c.strokeStyle = `rgba(214,228,255,${0.7 * (1 - on)})`; c.lineWidth = 14; c.beginPath(); c.arc(N / 2, N / 2, N * 0.72 * on, 0, TAU); c.stroke(); } }
      else if (T > 24 && T < 34.3) { night(c, T); const a = swing(T) * 1.2; c.fillStyle = '#5a1628'; c.beginPath(); c.moveTo(60, 90); c.quadraticCurveTo(110, 40, 160, 90); c.lineTo(200, 440); c.lineTo(30, 440); c.closePath(); c.fill(); const g2 = sling(c, 270, a, '#cdbfa0', '#8c1f2c'), k = grip(T); if (k > 0) { const px = 270 + Math.sin(a) * 300, py = Math.cos(a) * 300; c.strokeStyle = '#9fb0b4'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + 8, py + 72); c.quadraticCurveTo(px + 74, py + 10, lerp(px + 40, g2[0], k), lerp(py + 40, g2[1], k)); c.stroke(); c.fillStyle = '#9fb0b4'; c.beginPath(); c.arc(lerp(px + 40, g2[0], k), lerp(py + 40, g2[1], k), 19, 0, TAU); c.fill(); } }
      const v = i < 2 ? lerp(lit(T), 1.15, on) : lit(T) * 1.5; m.mt.color.setScalar(v); m.tx.needsUpdate = true;
    });
  } };
  void clamp01; void hash; void EV;
}
