// Channel branding (flat 2D canvas, no film render). No characters: the channel has no mascot (user, 22 Dec 2026).
const INK = '#1a1a1f';
await new FontFace('MB', 'url(/fonts/montserrat-latin-900-normal.woff2)', { weight: '900' }).load().then((f) => document.fonts.add(f));
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** Cartoon flame, base centre (x, y), width w. */
export function flame(x, cx, y, w, h) {
  const P = (k, col, line) => {
    const W = w * k, H = h * k, b = y - (1 - k) * h * 0.08, p = (a, c) => [cx + a * W, b - c * H];
    x.beginPath(); x.moveTo(...p(-0.36, 0));
    x.bezierCurveTo(...p(-0.66, 0.2), ...p(-0.5, 0.46), ...p(-0.44, 0.7)); x.quadraticCurveTo(...p(-0.3, 0.6), ...p(-0.25, 0.46));
    x.bezierCurveTo(...p(-0.22, 0.75), ...p(-0.08, 0.86), ...p(0.06, 1.06)); x.bezierCurveTo(...p(0.08, 0.84), ...p(0.24, 0.7), ...p(0.25, 0.5));
    x.quadraticCurveTo(...p(0.36, 0.58), ...p(0.42, 0.76)); x.bezierCurveTo(...p(0.52, 0.5), ...p(0.66, 0.2), ...p(0.36, 0)); x.quadraticCurveTo(...p(0, -0.1), ...p(-0.36, 0)); x.closePath();
    if (line) { x.strokeStyle = INK; x.lineWidth = line; x.lineJoin = 'round'; x.stroke(); } x.fillStyle = col; x.fill();
  };
  P(1, '#f4391c', w * 0.085); P(0.76, '#ff8a1e'); P(0.48, '#ffd93b');
}
/** The logo: a speech bubble (story) locked behind a keyhole (not heard), with a volcano erupting inside. (X, Y) = bubble centre, r = half width. */
function bubble(x, X, Y, r) {
  x.save(); x.translate(X, Y); x.scale(r, r); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK;
  const body = () => { x.beginPath(); x.moveTo(-0.52, 0.72); x.bezierCurveTo(-0.86, 0.66, -1, 0.42, -1, 0); x.bezierCurveTo(-1, -0.62, -0.72, -0.84, 0, -0.84); x.bezierCurveTo(0.72, -0.84, 1, -0.62, 1, 0); x.bezierCurveTo(1, 0.6, 0.72, 0.8, 0.06, 0.8);
    x.quadraticCurveTo(-0.2, 1.12, -0.68, 1.2); x.quadraticCurveTo(-0.48, 1.0, -0.52, 0.72); x.closePath(); };
  body(); x.lineWidth = 0.24; x.stroke(); const g = x.createLinearGradient(0, -0.9, 0, 1); g.addColorStop(0, '#ffe25e'); g.addColorStop(1, '#ffbe1f'); x.fillStyle = g; x.fill();
  x.save(); body(); x.clip(); x.strokeStyle = 'rgba(200,90,0,.28)'; x.lineWidth = 0.2; x.beginPath(); x.moveTo(0.9, -0.5); x.bezierCurveTo(1.04, 0.5, 0.8, 0.79, 0.0, 0.79); x.quadraticCurveTo(-0.25, 1.12, -0.7, 1.2); x.stroke(); x.restore();
  x.strokeStyle = '#fff'; x.lineWidth = 0.11; x.beginPath(); x.moveTo(-0.8, -0.16); x.bezierCurveTo(-0.77, -0.42, -0.66, -0.56, -0.46, -0.63); x.stroke(); x.beginPath(); x.moveTo(-0.27, -0.675); x.lineTo(-0.24, -0.68); x.stroke();
  const key = () => { x.beginPath(); x.arc(0, -0.2, 0.37, Math.PI * 0.7, Math.PI * 0.3); x.lineTo(0.4, 0.55); x.quadraticCurveTo(0, 0.62, -0.4, 0.55); x.closePath(); };
  key(); x.strokeStyle = INK; x.lineWidth = 0.17; x.stroke(); const n = x.createRadialGradient(0, 0.05, 0.05, 0, 0, 0.65); n.addColorStop(0, '#7a3fd0'); n.addColorStop(1, '#1b1250'); x.fillStyle = n; x.fill();
  x.save(); key(); x.clip(); volcano(x, 0, 0.62, 0.00145, 2.5); x.restore(); x.restore();
}
export function rays(x, cx, cy, r, a, b, n = 14) {
  x.fillStyle = a; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.fillStyle = b;
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + 0.1; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r * 1.5, t, t + Math.PI / n); x.fill(); }
}
export function avatar(n = 1600) {
  const c = mk(n, n), x = c.getContext('2d'), k = n / 800; x.scale(k, k);
  rays(x, 400, 375, 620, '#1f62e6', '#2f7bf5');
  bubble(x, 400, 375, 268);
  return c;
}
export function text(x, s, X, Y, size, col, { align = 'left', tilt = 0, line = 0.16, drop = 0.07 } = {}) {
  x.save(); x.translate(X, Y); x.rotate(tilt); x.font = `900 ${size}px MB`; x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.letterSpacing = `${-size * 0.025}px`;
  x.strokeStyle = INK; x.lineWidth = size * line; x.strokeText(s, 0, size * drop); x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); const w = x.measureText(s).width; x.restore(); return w;
}
/** Two-line wordmark, left edge X, top line baseline Y. */
export function wordmark(x, X, Y, s) {
  const w = text(x, 'STORY', X, Y, s * 1.04, '#ffffff');
  x.save(); x.translate(X + w + s * 0.72, Y - s * 0.36); x.rotate(-0.09); x.fillStyle = '#e3262b'; x.strokeStyle = INK; x.lineWidth = s * 0.08;
  x.beginPath(); x.roundRect(-s * 0.62, -s * 0.34, s * 1.24, s * 0.68, s * 0.12); x.stroke(); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${s * 0.47}px MB`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NOT', 0, s * 0.03); x.restore();
  text(x, 'HEARD', X, Y + s * 1.13, s * 1.3, '#ffd23f');
}
const layer = (x, col, pts, blur = 26) => { x.save(); x.shadowColor = 'rgba(20,12,50,.45)'; x.shadowBlur = blur; x.shadowOffsetY = -6; x.fillStyle = col; x.beginPath(); x.moveTo(-60, 1500); pts.forEach((p, i) => { if (!i) x.lineTo(...p); else { const q = pts[i - 1], m = (q[0] + p[0]) / 2; x.bezierCurveTo(m, q[1], m, p[1], ...p); } }); x.lineTo(2620, 1500); x.closePath(); x.fill(); x.restore(); };
export function cloud(x, X, Y, s) { x.save(); x.shadowColor = 'rgba(20,20,80,.35)'; x.shadowBlur = 24; x.shadowOffsetY = 10; x.fillStyle = '#fff'; x.beginPath(); for (const [a, b, r] of [[-90, 0, 46], [-35, -34, 62], [38, -24, 54], [95, 4, 40], [0, 8, 50]]) { x.moveTo(X + (a + r) * s, Y + b * s); x.arc(X + a * s, Y + b * s, r * s, 0, 7); } x.fill(); x.restore(); }
function paper(x, f) { x.save(); x.shadowColor = 'rgba(20,12,50,.45)'; x.shadowBlur = 20; x.shadowOffsetX = 8; x.shadowOffsetY = 4; x.lineJoin = 'round'; f(); x.restore(); }
export function volcano(x, X, Y, s, big = 1) {
  paper(x, () => { x.fillStyle = '#6a4a78'; x.beginPath(); x.moveTo(X - 300 * s, Y); x.quadraticCurveTo(X - 110 * s, Y - 90 * s, X - 62 * s, Y - 290 * s); x.lineTo(X + 62 * s, Y - 290 * s); x.quadraticCurveTo(X + 110 * s, Y - 90 * s, X + 300 * s, Y); x.fill(); });
  x.fillStyle = '#ff6a1a'; x.beginPath(); x.moveTo(X - 62 * s, Y - 290 * s); x.lineTo(X + 62 * s, Y - 290 * s); x.lineTo(X + 78 * s, Y - 205 * s); x.quadraticCurveTo(X + 50 * s, Y - 150 * s, X + 36 * s, Y - 215 * s); x.quadraticCurveTo(X + 16 * s, Y - 50 * s, X - 8 * s, Y - 205 * s); x.quadraticCurveTo(X - 40 * s, Y - 120 * s, X - 74 * s, Y - 215 * s); x.fill();
  flame(x, X, Y - 282 * s, 120 * s * big, 150 * s * big);
}
export function tower(x, X, Y, s) {
  x.save(); x.translate(X, Y); x.rotate(0.1); x.scale(s, s);
  paper(x, () => { x.fillStyle = '#f3e8d6'; x.fillRect(-52, -330, 104, 330); x.fillRect(-38, -376, 76, 50); });
  for (let i = 0; i < 6; i++) { x.fillStyle = '#d8c4a6'; x.fillRect(-60, -330 + i * 55, 120, 9); x.fillStyle = '#8a7490'; for (let j = 0; j < 5; j++) { x.beginPath(); x.roundRect(-45 + j * 19, -312 + i * 55, 12, 32, [6, 6, 0, 0]); x.fill(); } } x.restore();
}
export function jetTank(x, X, Y, s) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.strokeStyle = INK; x.lineWidth = 7;
  const b = (c, ...r) => { x.beginPath(); x.roundRect(...r); x.fillStyle = c; x.fill(); x.stroke(); };
  paper(x, () => b('#3a3a46', -170, -66, 340, 66, 33)); for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(-124 + i * 62, -33, 21, 0, 7); x.fillStyle = '#8a8f7a'; x.fill(); x.stroke(); }
  b('#c8402a', -160, -112, 320, 50, 12); b('#a8321f', -60, -146, 120, 38, 8);
  for (const y of [-200, -252]) { b('#cfd8e2', -120, y, 230, 50, 20); b('#55596a', 100, y + 5, 26, 40, 6); b('#e3262b', -84, y, 18, 50, 0); }
  x.restore();
}
export function windmill(x, X, Y, s) {
  x.save(); x.translate(X, Y); x.scale(s, s);
  paper(x, () => { x.fillStyle = '#b8472e'; x.beginPath(); x.moveTo(-74, 0); x.lineTo(-44, -210); x.lineTo(44, -210); x.lineTo(74, 0); x.fill(); x.fillStyle = '#3a2f4a'; x.beginPath(); x.moveTo(-56, -206); x.quadraticCurveTo(0, -296, 56, -206); x.fill(); });
  x.fillStyle = '#ffe08a'; for (const y of [-150, -90]) { x.beginPath(); x.roundRect(-13, y, 26, 34, 5); x.fill(); } x.fillStyle = '#4a2a24'; x.beginPath(); x.roundRect(-18, -46, 36, 46, [18, 18, 0, 0]); x.fill();
  x.translate(0, -222); x.rotate(0.42);
  for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); paper(x, () => { x.fillStyle = '#fbf3e2'; x.fillRect(4, -168, 38, 138); x.fillStyle = '#5a3a2a'; x.fillRect(-5, -176, 10, 176); }); x.fillStyle = 'rgba(90,58,42,.55)'; for (let j = 0; j < 5; j++) x.fillRect(4, -164 + j * 29, 38, 5); }
  x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); x.restore();
}
function oilWell(x, X, Y, s) {
  flame(x, X, Y - 205 * s, 150 * s, 200 * s);
  x.save(); x.translate(X, Y); x.scale(s, s); x.strokeStyle = '#4a3a52'; x.lineCap = 'round';
  paper(x, () => { x.lineWidth = 13; x.beginPath(); x.moveTo(-74, 0); x.lineTo(-22, -205); x.lineTo(22, -205); x.lineTo(74, 0); x.stroke(); });
  x.lineWidth = 7; x.beginPath(); for (const [a, b, y, z] of [[70, 53, -14, -80], [53, 37, -80, -146], [37, 23, -146, -200]]) { x.moveTo(-a, y); x.lineTo(b, z); x.moveTo(a, y); x.lineTo(-b, z); x.moveTo(-b, z); x.lineTo(b, z); } x.stroke(); x.restore();
}
export function banner() {
  const W = 2560, H = 1440, c = mk(W, H), x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#0f3fc8'); g.addColorStop(0.75, '#4f9bf5'); g.addColorStop(1, '#a5d4ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.1; x.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const t = i / 22 * 6.2832; x.beginPath(); x.moveTo(1280, 1000); x.arc(1280, 1000, 2200, t, t + 0.14); x.fill(); } x.restore();
  for (const p of [[330, 250, 1.6], [1180, 170, 1.3], [2150, 300, 1.7], [760, 390, 0.9], [1750, 420, 0.8], [90, 600, 0.9], [2480, 585, 0.8]]) cloud(x, ...p);
  volcano(x, 170, 860, 0.92); tower(x, 2385, 880, 0.98);
  layer(x, '#8a6fc0', [[-60, 850], [400, 800], [900, 875], [1500, 815], [2100, 870], [2620, 815]]);
  layer(x, '#f08a4a', [[-60, 905], [500, 880], [1200, 905], [1800, 875], [2620, 900]]);
  windmill(x, 345, 905, 0.92); oilWell(x, 2205, 915, 0.9);
  jetTank(x, 1910, 925, 0.72);
  layer(x, '#f7b267', [[-60, 965], [600, 940], [1280, 960], [1900, 935], [2620, 965]]);
  // logo and name: everything important sits in the phone-safe box x 507-2053, y 508-931
  bubble(x, 705, 700, 150);
  layer(x, '#d9703c', [[-60, 1310], [700, 1240], [1700, 1270], [2620, 1310]]);
  wordmark(x, 960, 658, 142);
  text(x, 'True stories you missed.', 965, 901, 50, '#fff', { line: 0.22, drop: 0.04 });
  return c;
}
export function watermark() { const c = mk(150, 150), x = c.getContext('2d'); x.beginPath(); x.arc(75, 75, 75, 0, 7); x.clip(); x.drawImage(avatar(600), 0, 0, 150, 150); return c; }
export const small = (n) => { const c = mk(n, n), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.clip(); x.drawImage(avatar(400), 0, 0, n, n); return c; };
/** Phone mock-up of the channel page. */
export function preview() {
  const c = mk(1080, 1180), x = c.getContext('2d'); x.fillStyle = '#0f0f0f'; x.fillRect(0, 0, 1080, 1180);
  x.save(); x.beginPath(); x.roundRect(48, 60, 984, 269, 24); x.clip(); x.drawImage(banner(), 507, 508, 1546, 423, 48, 60, 984, 269); x.restore();
  x.drawImage(small(230), 48, 375); x.fillStyle = '#f1f1f1'; x.font = '700 66px Inter'; x.fillText('Story Not Heard', 312, 450);
  x.font = '600 34px Inter'; x.fillText('@storynotheard', 314, 512); x.fillStyle = '#aaa'; x.font = '400 34px Inter'; x.fillText('40 subscribers', 314, 568);
  x.fillText('True stories you missed. Strange plans, odd', 48, 680); x.fillText('places and clever people, in about 60 seconds.', 48, 728);
  x.fillStyle = '#f1f1f1'; x.font = '600 34px Inter'; x.fillText('In the Shorts feed and comments', 48, 850); x.drawImage(small(96), 48, 890); x.drawImage(small(56), 48, 1020);
  x.font = '600 36px Inter'; x.fillText('@storynotheard', 168, 950); x.font = '500 27px Inter'; x.fillStyle = '#aaa'; x.fillText('@storynotheard  ·  Would you have driven it that close?', 124, 1058); return c;
}
