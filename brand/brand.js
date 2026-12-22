// Channel branding, drawn with the same card characters as the Shorts (flat 2D canvas, no film render).
import { drawCard, CARD_W, CARD_H, CARD_M } from '/kit/card.js';
const INK = '#1a1a1f', CX = 256, R = 0.19 * 1024, CY = 256 + 40 + R;
const HERO = { id: 'brand-hero', body: '#16a99f', pattern: ['collar', 'tie', 'buttons'], tie: '#e3262b', hair: 'bald', skin: '#ffd2a6' };
const LOOKS = {
  mechanic: { id: 'b1', body: '#2f5fa8', pattern: ['scarf', 'buttons'], accent: '#c8302a', hat: 'beret', hatColor: '#7a6448', mustache: 'walrus', hairColor: '#c4c0ba', skin: '#ecb890' },
  general: { id: 'b2', body: '#2a4a8a', pattern: ['medals', 'epaulettes', 'belt'], hat: 'pirate', skull: false, hatColor: '#23233a', accent: '#e3262b', mustache: 'handlebar', hairColor: '#4a2f1a', skin: '#f2c4a0' },
  fireman: { id: 'b3', body: '#f2b71e', pattern: ['buttons', 'belt'], hat: 'hardhat', hatColor: '#e3262b', beard: 'full', hairColor: '#3a2a1a', skin: '#c98f64' },
  tourist: { id: 'b4', body: '#e8568a', pattern: ['buttons', 'collar'], hair: 'curls', hairColor: '#5a2f1c', skin: '#a86a44' },
};
await new FontFace('MB', 'url(/fonts/montserrat-latin-900-normal.woff2)', { weight: '900' }).load().then((f) => document.fonts.add(f));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** A card at `s` px per card pixel, with the soft lavender shade the lit cards have. */
function card(look, pose, expr, marks, s) {
  const c = mk(CARD_W * s, CARD_H * s), x = c.getContext('2d'); x.scale(s, s); x.lineCap = x.lineJoin = 'round';
  drawCard(x, look, pose, expr, marks);
  x.globalCompositeOperation = 'source-atop';
  const g = x.createRadialGradient(CX - R * 0.45, CY - R * 0.5, R * 0.7, CX - R * 0.3, CY - R * 0.3, R * 1.75);
  g.addColorStop(0, 'rgba(70,50,130,0)'); g.addColorStop(1, 'rgba(70,50,130,0.38)'); x.fillStyle = g; x.fillRect(0, 0, CARD_W, CY + R);
  return c;
}
/** Cartoon flame, base centre (x, y), width w. */
function flame(x, cx, y, w, h) {
  const P = (k, col, line) => {
    const W = w * k, H = h * k, b = y - (1 - k) * h * 0.08, p = (a, c) => [cx + a * W, b - c * H];
    x.beginPath(); x.moveTo(...p(-0.36, 0));
    x.bezierCurveTo(...p(-0.66, 0.2), ...p(-0.5, 0.46), ...p(-0.44, 0.7)); x.quadraticCurveTo(...p(-0.3, 0.6), ...p(-0.25, 0.46));
    x.bezierCurveTo(...p(-0.22, 0.75), ...p(-0.08, 0.86), ...p(0.06, 1.06)); x.bezierCurveTo(...p(0.08, 0.84), ...p(0.24, 0.7), ...p(0.25, 0.5));
    x.quadraticCurveTo(...p(0.36, 0.58), ...p(0.42, 0.76)); x.bezierCurveTo(...p(0.52, 0.5), ...p(0.66, 0.2), ...p(0.36, 0)); x.closePath();
    if (line) { x.strokeStyle = INK; x.lineWidth = line; x.lineJoin = 'round'; x.stroke(); } x.fillStyle = col; x.fill();
  };
  P(1, '#f4391c', w * 0.085); P(0.76, '#ff8a1e'); P(0.48, '#ffd93b');
}
/** The mascot: his hair is on fire and he could not be happier. X, Y = head centre. */
function hero(x, X, Y, s, pose = 'stand') {
  x.drawImage(card(HERO, pose, 'happy', { turn: 0.35 }, s), X - CX * s, Y - CY * s);
  x.save(); x.translate(X, Y); x.scale(R * s, R * s); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK;
  // clean face under bigger features than the film cards have, so it still reads at 48 px
  x.fillStyle = HERO.skin; x.beginPath(); x.ellipse(0, 0.08, 0.86, 0.82, 0, 0, 7); x.fill();
  const g = x.createRadialGradient(-0.4, -0.35, 0.8, -0.3, -0.2, 1.65); g.addColorStop(0, 'rgba(110,60,130,0)'); g.addColorStop(1, 'rgba(110,60,130,.5)');
  x.beginPath(); x.ellipse(0, 0, 0.97, 0.97, 0, 0, 7); x.clip(); x.fillStyle = HERO.skin; x.fillRect(-1, -1, 2, 2); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
  x.save(); x.translate(X, Y); x.scale(R * s, R * s); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK;
  // hair: one flame, from the temples up, licking over the forehead
  const hair = () => { x.beginPath(); x.moveTo(-0.97, -0.34); x.bezierCurveTo(-1.2, -0.75, -0.98, -1.05, -0.92, -1.42); x.quadraticCurveTo(-0.62, -1.3, -0.5, -1.06);
    x.bezierCurveTo(-0.46, -1.45, -0.12, -1.62, 0.1, -2.0); x.bezierCurveTo(0.12, -1.62, 0.46, -1.45, 0.5, -1.1); x.quadraticCurveTo(0.7, -1.26, 0.86, -1.54); x.bezierCurveTo(0.94, -1.1, 1.2, -0.75, 0.97, -0.34);
    x.quadraticCurveTo(0.8, -0.44, 0.68, -0.68); x.quadraticCurveTo(0.52, -0.4, 0.3, -0.42); x.quadraticCurveTo(0.24, -0.54, 0.22, -0.66); x.quadraticCurveTo(0.02, -0.36, -0.24, -0.4); x.quadraticCurveTo(-0.32, -0.52, -0.34, -0.66); x.quadraticCurveTo(-0.52, -0.42, -0.74, -0.42); x.quadraticCurveTo(-0.86, -0.36, -0.97, -0.34); x.closePath(); };
  hair(); x.lineWidth = 0.15; x.stroke(); x.fillStyle = '#f4391c'; x.fill();
  x.save(); hair(); x.clip();
  for (const [k, c, y] of [[0.74, '#ff8a1e', -0.62], [0.42, '#ffd93b', -0.7]]) { x.save(); x.translate(0.02, y); x.scale(k, k); x.beginPath(); x.moveTo(0, 0.12); x.bezierCurveTo(-0.6, 0.12, -1.0, -0.2, -0.78, -0.92); x.quadraticCurveTo(-0.52, -0.78, -0.44, -0.52); x.bezierCurveTo(-0.38, -0.95, -0.08, -1.1, 0.1, -1.5); x.bezierCurveTo(0.12, -1.1, 0.4, -0.95, 0.46, -0.56); x.quadraticCurveTo(0.6, -0.78, 0.78, -1.0); x.bezierCurveTo(1.0, -0.2, 0.6, 0.12, 0, 0.12); x.fillStyle = c; x.fill(); x.restore(); }
  x.restore();
  // mad-scientist glasses: one eye wide, one a dot
  for (const [a, b, rr, p] of [[-0.33, -0.03, 0.335, 0.15], [0.41, -0.03, 0.285, 0.085]]) { x.beginPath(); x.arc(a, b, rr, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 0.075; x.stroke(); x.beginPath(); x.arc(a + 0.05, b + 0.02, p, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(a + 0.05 + p * 0.35, b + 0.02 - p * 0.38, p * 0.33, 0, 7); x.fillStyle = '#fff'; x.fill(); }
  x.lineWidth = 0.075; x.beginPath(); x.moveTo(0.02, -0.05); x.lineTo(0.11, -0.05); x.stroke();
  x.fillStyle = 'rgba(255,100,130,.55)'; for (const a of [-0.66, 0.7]) { x.beginPath(); x.ellipse(a, 0.4, 0.13, 0.085, 0, 0, 7); x.fill(); }
  // grin
  const mouth = () => { x.beginPath(); x.moveTo(-0.44, 0.42); x.quadraticCurveTo(0.04, 0.52, 0.54, 0.38); x.bezierCurveTo(0.5, 0.92, -0.32, 0.96, -0.44, 0.42); x.closePath(); };
  mouth(); x.fillStyle = '#7a1420'; x.fill(); x.save(); x.clip(); x.fillStyle = '#ff5a6e'; x.beginPath(); x.ellipse(0.08, 0.88, 0.26, 0.16, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-0.5, 0.3); x.lineTo(0.6, 0.3); x.lineTo(0.56, 0.54); x.quadraticCurveTo(0.04, 0.68, -0.46, 0.56); x.fill(); x.restore(); mouth(); x.lineWidth = 0.075; x.stroke();
  x.restore();
}
function rays(x, cx, cy, r, a, b, n = 14) {
  x.fillStyle = a; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.fillStyle = b;
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + 0.1; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r * 1.5, t, t + Math.PI / n); x.fill(); }
}
export function avatar(n = 1600) {
  const c = mk(n, n), x = c.getContext('2d'), k = n / 800; x.scale(k, k);
  rays(x, 400, 430, 620, '#1f62e6', '#2f7bf5');
  hero(x, 400, 505, 1.18, 'stand');
  return c;
}
function text(x, s, X, Y, size, col, { align = 'left', tilt = 0, line = 0.16, drop = 0.07 } = {}) {
  x.save(); x.translate(X, Y); x.rotate(tilt); x.font = `900 ${size}px MB`; x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.letterSpacing = `${-size * 0.025}px`;
  x.strokeStyle = INK; x.lineWidth = size * line; x.strokeText(s, 0, size * drop); x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); const w = x.measureText(s).width; x.restore(); return w;
}
/** Two-line wordmark, left edge X, top line baseline Y. */
export function wordmark(x, X, Y, s) {
  const w = text(x, 'MAD', X, Y, s * 1.12, '#ffffff');
  x.save(); x.translate(X + w + s * 0.75, Y - s * 0.36); x.rotate(-0.09); x.fillStyle = '#e3262b'; x.strokeStyle = INK; x.lineWidth = s * 0.08;
  x.beginPath(); x.roundRect(-s * 0.62, -s * 0.32, s * 1.24, s * 0.64, s * 0.12); x.stroke(); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${s * 0.5}px MB`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUT', 0, s * 0.03); x.restore();
  text(x, 'BRILLIANT', X, Y + s * 1.02, s, '#ffd23f');
}
const layer = (x, col, pts, blur = 26) => { x.save(); x.shadowColor = 'rgba(20,12,50,.45)'; x.shadowBlur = blur; x.shadowOffsetY = -6; x.fillStyle = col; x.beginPath(); x.moveTo(-60, 1500); pts.forEach((p, i) => { if (!i) x.lineTo(...p); else { const q = pts[i - 1], m = (q[0] + p[0]) / 2; x.bezierCurveTo(m, q[1], m, p[1], ...p); } }); x.lineTo(2620, 1500); x.closePath(); x.fill(); x.restore(); };
function cloud(x, X, Y, s) { x.save(); x.shadowColor = 'rgba(20,20,80,.35)'; x.shadowBlur = 24; x.shadowOffsetY = 10; x.fillStyle = '#fff'; x.beginPath(); for (const [a, b, r] of [[-90, 0, 46], [-35, -34, 62], [38, -24, 54], [95, 4, 40], [0, 8, 50]]) { x.moveTo(X + (a + r) * s, Y + b * s); x.arc(X + a * s, Y + b * s, r * s, 0, 7); } x.fill(); x.restore(); }
function paper(x, f) { x.save(); x.shadowColor = 'rgba(20,12,50,.45)'; x.shadowBlur = 20; x.shadowOffsetX = 8; x.shadowOffsetY = 4; x.lineJoin = 'round'; f(); x.restore(); }
function volcano(x, X, Y, s) {
  paper(x, () => { x.fillStyle = '#6a4a78'; x.beginPath(); x.moveTo(X - 300 * s, Y); x.quadraticCurveTo(X - 110 * s, Y - 90 * s, X - 62 * s, Y - 290 * s); x.lineTo(X + 62 * s, Y - 290 * s); x.quadraticCurveTo(X + 110 * s, Y - 90 * s, X + 300 * s, Y); x.fill(); });
  x.fillStyle = '#ff6a1a'; x.beginPath(); x.moveTo(X - 62 * s, Y - 290 * s); x.lineTo(X + 62 * s, Y - 290 * s); x.lineTo(X + 78 * s, Y - 205 * s); x.quadraticCurveTo(X + 50 * s, Y - 150 * s, X + 36 * s, Y - 215 * s); x.quadraticCurveTo(X + 16 * s, Y - 50 * s, X - 8 * s, Y - 205 * s); x.quadraticCurveTo(X - 40 * s, Y - 120 * s, X - 74 * s, Y - 215 * s); x.fill();
  flame(x, X, Y - 282 * s, 120 * s, 150 * s);
}
function tower(x, X, Y, s) {
  x.save(); x.translate(X, Y); x.rotate(0.1); x.scale(s, s);
  paper(x, () => { x.fillStyle = '#f3e8d6'; x.fillRect(-52, -330, 104, 330); x.fillRect(-38, -376, 76, 50); });
  for (let i = 0; i < 6; i++) { x.fillStyle = '#d8c4a6'; x.fillRect(-60, -330 + i * 55, 120, 9); x.fillStyle = '#8a7490'; for (let j = 0; j < 5; j++) { x.beginPath(); x.roundRect(-45 + j * 19, -312 + i * 55, 12, 32, [6, 6, 0, 0]); x.fill(); } } x.restore();
}
function jetTank(x, X, Y, s) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.strokeStyle = INK; x.lineWidth = 7;
  const b = (c, ...r) => { x.beginPath(); x.roundRect(...r); x.fillStyle = c; x.fill(); x.stroke(); };
  paper(x, () => b('#3a3a46', -170, -66, 340, 66, 33)); for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(-124 + i * 62, -33, 21, 0, 7); x.fillStyle = '#8a8f7a'; x.fill(); x.stroke(); }
  b('#c8402a', -160, -112, 320, 50, 12); b('#a8321f', -60, -146, 120, 38, 8);
  for (const y of [-200, -252]) { b('#cfd8e2', -120, y, 230, 50, 20); b('#55596a', 100, y + 5, 26, 40, 6); b('#e3262b', -84, y, 18, 50, 0); }
  x.restore();
}
export function banner() {
  const W = 2560, H = 1440, c = mk(W, H), x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#0f3fc8'); g.addColorStop(0.75, '#4f9bf5'); g.addColorStop(1, '#a5d4ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.1; x.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const t = i / 22 * 6.2832; x.beginPath(); x.moveTo(1280, 1000); x.arc(1280, 1000, 2200, t, t + 0.14); x.fill(); } x.restore();
  for (const p of [[330, 250, 1.6], [1180, 170, 1.3], [2150, 300, 1.7], [760, 390, 0.9], [1750, 420, 0.8], [90, 600, 0.9], [2480, 585, 0.8]]) cloud(x, ...p);
  volcano(x, 170, 860, 0.92); tower(x, 2385, 880, 0.98);
  layer(x, '#8a6fc0', [[-60, 850], [400, 800], [900, 875], [1500, 815], [2100, 870], [2620, 815]]);
  layer(x, '#f08a4a', [[-60, 905], [500, 880], [1200, 905], [1800, 875], [2620, 900]]);
  const put = (l, p, e, X, foot, s, m = { turn: 0.3 }) => { x.save(); x.fillStyle = 'rgba(60,20,50,.28)'; x.beginPath(); x.ellipse(X + 18 * s, foot, 150 * s, 20 * s, 0, 0, 7); x.fill(); x.drawImage(card(l, p, e, m, s), X - CX * s, foot - (CARD_H - 8) * s); x.restore(); };
  jetTank(x, 2200, 935, 0.8);
  put(LOOKS.general, 'cheer', 'shout', 345, 925, 0.32); put(LOOKS.mechanic, 'thumb', 'laugh', 1915, 925, 0.34);
  layer(x, '#f7b267', [[-60, 965], [600, 940], [1280, 960], [1900, 935], [2620, 965]]);
  // hero and name: everything important sits in the phone-safe box x 507-2053, y 508-931
  x.save(); x.beginPath(); x.rect(0, 0, W, 950); x.clip(); hero(x, 700, 772, 0.63, 'stand'); x.restore();
  layer(x, '#f7b267', [[-60, 972], [600, 946], [1280, 966], [1900, 941], [2620, 971]], 12);
  put(LOOKS.fireman, 'point', 'worried', 170, 1290, 0.42, { sweat: 2, turn: 0.4 }); put(LOOKS.tourist, 'clutch', 'scream', 2410, 1290, 0.42);
  layer(x, '#d9703c', [[-60, 1310], [700, 1240], [1700, 1270], [2620, 1310]]);
  wordmark(x, 925, 680, 148);
  text(x, 'Crazy plans. True stories.', 930, 906, 50, '#fff', { line: 0.22, drop: 0.04 });
  return c;
}
export function watermark() { const c = mk(150, 150), x = c.getContext('2d'); x.beginPath(); x.arc(75, 75, 75, 0, 7); x.clip(); x.drawImage(avatar(600), 0, 0, 150, 150); return c; }
export const small = (n) => { const c = mk(n, n), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.clip(); x.drawImage(avatar(400), 0, 0, n, n); return c; };
/** Phone mock-up of the channel page. */
export function preview() {
  const c = mk(1080, 1180), x = c.getContext('2d'); x.fillStyle = '#0f0f0f'; x.fillRect(0, 0, 1080, 1180);
  x.save(); x.beginPath(); x.roundRect(48, 60, 984, 269, 24); x.clip(); x.drawImage(banner(), 507, 508, 1546, 423, 48, 60, 984, 269); x.restore();
  x.drawImage(small(230), 48, 375); x.fillStyle = '#f1f1f1'; x.font = '700 66px Inter'; x.fillText('Mad But Brilliant', 312, 450);
  x.font = '600 34px Inter'; x.fillText('@madbutbrilliant', 314, 512); x.fillStyle = '#aaa'; x.font = '400 34px Inter'; x.fillText('40 subscribers', 314, 568);
  x.fillText('Crazy plans that sounded insane… and worked.', 48, 680); x.fillText('True stories, told in 60 seconds.', 48, 728);
  x.fillStyle = '#f1f1f1'; x.font = '600 34px Inter'; x.fillText('In the Shorts feed and comments', 48, 850); x.drawImage(small(96), 48, 890); x.drawImage(small(56), 48, 1020);
  x.font = '600 36px Inter'; x.fillText('@madbutbrilliant', 168, 950); x.font = '500 27px Inter'; x.fillStyle = '#aaa'; x.fillText('@madbutbrilliant  ·  Would you have driven it that close?', 124, 1058); return c;
}
