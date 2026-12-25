// Small Tales channel branding (flat 2D canvas, no film render). No characters: the channel has no mascot.
const INK = '#1b1630', CREAM = '#fff6df', GOLD = '#ffd23f', ORANGE = '#ff7a2f';
await new FontFace('B', 'url(/fonts/baloo-2-latin-800-normal.woff2)', { weight: '800' }).load().then((f) => document.fonts.add(f));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const bg = (x, a, b, w, h, cx = w / 2, cy = h / 2) => { const g = x.createRadialGradient(cx, cy, 40, cx, cy, Math.max(w, h) * 0.7); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const shape = (x, col, f, line = 16) => { x.beginPath(); f(); x.lineJoin = x.lineCap = 'round'; if (line) { x.lineWidth = line * 2; x.strokeStyle = INK; x.stroke(); } x.fillStyle = col; x.fill(); };
const stroke = (x, col, w, f) => { x.beginPath(); f(); x.lineCap = 'round'; x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
function star(x, X, Y, r, col) { shape(x, col, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832, q = i % 2 ? r * 0.32 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); }, r * 0.14); }
function rays(x, X, Y, r0, r1, n, col) { x.save(); x.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; x.beginPath(); x.moveTo(X + Math.cos(a - 0.07) * r0, Y + Math.sin(a - 0.07) * r0); x.lineTo(X + Math.cos(a - 0.13) * r1, Y + Math.sin(a - 0.13) * r1); x.lineTo(X + Math.cos(a + 0.13) * r1, Y + Math.sin(a + 0.13) * r1); x.lineTo(X + Math.cos(a + 0.07) * r0, Y + Math.sin(a + 0.07) * r0); x.fill(); } x.restore(); }

// ---- the three marks, each drawn in an 800 px square
const MARKS = {
  /** A: a small open book with a big "!" bursting out of it. */
  book(x) {
    bg(x, '#1f9a86', '#0c3f4a', 800, 800, 400, 420); rays(x, 400, 430, 150, 620, 14, 'rgba(255,230,140,.13)');
    shape(x, '#e0432f', () => { x.moveTo(130, 500); x.quadraticCurveTo(270, 455, 400, 525); x.quadraticCurveTo(530, 455, 670, 500); x.lineTo(670, 640); x.quadraticCurveTo(530, 605, 400, 675); x.quadraticCurveTo(270, 605, 130, 640); x.closePath(); });
    for (const q of [-1, 1]) shape(x, CREAM, () => { x.moveTo(400, 515); x.quadraticCurveTo(400 + q * 110, 440, 400 + q * 240, 472); x.lineTo(400 + q * 240, 598); x.quadraticCurveTo(400 + q * 110, 570, 400, 635); x.closePath(); }, 10);
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) stroke(x, '#c9b99a', 9, () => { x.moveTo(400 + q * 55, 520 + i * 30 - 10); x.quadraticCurveTo(400 + q * 125, 488 + i * 30, 400 + q * 195, 500 + i * 30); });
    shape(x, GOLD, () => { x.moveTo(335, 130); x.quadraticCurveTo(400, 92, 465, 130); x.lineTo(428, 362); x.quadraticCurveTo(400, 385, 372, 362); x.closePath(); }, 18);
    shape(x, GOLD, () => x.arc(400, 442, 40, 0, 7), 18); star(x, 205, 260, 52, CREAM); star(x, 610, 215, 38, CREAM); star(x, 615, 370, 26, GOLD);
  },
  /** B: a matchbox and one lit match: a small thing, a big flame. */
  match(x) {
    bg(x, '#5b46c9', '#1c1452', 800, 800, 400, 320);
    const glow = x.createRadialGradient(400, 270, 30, 400, 270, 300); glow.addColorStop(0, 'rgba(255,190,70,.75)'); glow.addColorStop(1, 'rgba(255,190,70,0)'); x.fillStyle = glow; x.fillRect(0, 0, 800, 800);
    shape(x, '#e8b878', () => x.roundRect(381, 355, 38, 200, 12), 12); shape(x, '#b8321f', () => x.ellipse(400, 362, 36, 48, 0, 0, 7), 12);
    shape(x, ORANGE, () => { x.moveTo(400, 92); x.bezierCurveTo(430, 180, 510, 215, 490, 300); x.bezierCurveTo(470, 385, 330, 385, 310, 300); x.bezierCurveTo(295, 225, 385, 200, 400, 92); }, 16);
    shape(x, GOLD, () => { x.moveTo(402, 208); x.bezierCurveTo(420, 260, 460, 280, 447, 318); x.bezierCurveTo(430, 365, 370, 365, 355, 318); x.bezierCurveTo(345, 280, 395, 262, 402, 208); }, 0);
    shape(x, '#e0432f', () => x.roundRect(160, 505, 480, 180, 24)); shape(x, GOLD, () => x.roundRect(202, 533, 396, 124, 16), 8);
    x.fillStyle = INK; x.font = '800 62px B'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SMALL TALES', 400, 601);
  },
  /** C: the name itself on a speech bubble. */
  bubble(x) {
    bg(x, '#ffb14a', '#e0432f', 800, 800); rays(x, 400, 385, 200, 640, 16, 'rgba(255,255,255,.12)');
    shape(x, CREAM, () => { x.moveTo(190, 185); x.lineTo(610, 185); x.quadraticCurveTo(690, 185, 690, 265); x.lineTo(690, 500); x.quadraticCurveTo(690, 580, 610, 580); x.lineTo(380, 580); x.lineTo(235, 690); x.lineTo(268, 580); x.lineTo(190, 580); x.quadraticCurveTo(110, 580, 110, 500); x.lineTo(110, 265); x.quadraticCurveTo(110, 185, 190, 185); x.closePath(); }, 18);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '800 150px B'; x.fillText('SMALL', 400, 305); x.fillStyle = '#e0432f'; x.font = '800 172px B'; x.fillText('TALES', 400, 462);
  },
};
export function avatar(kind = 'book', n = 1600) { const c = mk(n, n), x = c.getContext('2d'); x.scale(n / 800, n / 800); MARKS[kind](x); return c; }
function round(x, img, X, Y, n) { x.save(); x.beginPath(); x.arc(X + n / 2, Y + n / 2, n / 2, 0, 7); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(img, X, Y, n, n); x.restore(); }
function words(x, s, X, Y, size, col) { x.font = `800 ${size}px B`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = size * 0.15; x.strokeText(s, X, Y + size * 0.06); x.strokeText(s, X, Y); x.fillStyle = col; x.fillText(s, X, Y); return x.measureText(s).width; }

/** The three logo choices side by side, each with its small round icon. */
export function options() {
  const c = mk(1800, 760), x = c.getContext('2d'); x.fillStyle = '#14121c'; x.fillRect(0, 0, 1800, 760);
  Object.keys(MARKS).forEach((k, i) => { const X = 40 + i * 590; round(x, avatar(k, 1100), X, 40, 540); round(x, avatar(k, 400), X + 222, 610, 96); x.fillStyle = '#fff'; x.font = '800 70px B'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('ABC'[i], X + 130, 660); });
  return c;
}
/** 2560x1440; everything important sits in the phone area x 507-2053, y 508-931. */
export function banner(kind = 'book') {
  const c = mk(2560, 1440), x = c.getContext('2d'); bg(x, '#1f9a86', '#0c3f4a', 2560, 1440, 760, 720); rays(x, 760, 720, 230, 2200, 22, 'rgba(255,230,140,.08)');
  for (const [X, Y, r] of [[240, 330, 46], [2300, 420, 60], [2130, 1090, 38], [380, 1120, 34], [1500, 280, 30]]) star(x, X, Y, r, CREAM);
  round(x, avatar(kind, 900), 540, 540, 360);
  const w = words(x, 'SMALL ', 950, 735, 165, CREAM); words(x, 'TALES', 950 + w, 735, 165, GOLD);
  words(x, 'Stories, mystery & more.', 958, 850, 74, '#ffffff');
  return c;
}
export function watermark(kind = 'book') { const c = mk(150, 150); round(c.getContext('2d'), avatar(kind, 600), 0, 0, 150); return c; }
/** Phone mock-up of the channel page. */
export function preview(kind = 'book') {
  const c = mk(1080, 900), x = c.getContext('2d'); x.fillStyle = '#0f0f0f'; x.fillRect(0, 0, 1080, 900);
  x.save(); x.beginPath(); x.roundRect(48, 60, 984, 269, 24); x.clip(); x.drawImage(banner(kind), 507, 508, 1546, 423, 48, 60, 984, 269); x.restore();
  round(x, avatar(kind, 600), 48, 375, 230); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#f1f1f1'; x.font = '800 72px B'; x.fillText('Small Tales', 312, 450);
  x.fillStyle = '#aaa'; x.font = '400 34px Inter, sans-serif'; x.fillText('@smalltales (not yet claimed)', 314, 512); x.fillText('Shorts', 314, 564);
  x.fillText('Small stories with big twists. Strange events,', 48, 680); x.fillText('clever people and unbelievable feats.', 48, 728);
  return c;
}
