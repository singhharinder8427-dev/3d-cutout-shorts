// Facebook and Instagram pictures for Small Tales, drawn from the marks in brand.js.
import { avatar } from './brand.js';
const INK = '#1b1630', CREAM = '#fff6df', GOLD = '#ffd23f';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function back(x, w, h, cx, cy) {
  const g = x.createRadialGradient(cx, cy, 40, cx, cy, Math.max(w, h) * 0.7); g.addColorStop(0, '#1f9a86'); g.addColorStop(1, '#0c3f4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,230,140,.08)';
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832, R = Math.hypot(w, h); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - 0.08) * R, cy + Math.sin(a - 0.08) * R); x.lineTo(cx + Math.cos(a + 0.08) * R, cy + Math.sin(a + 0.08) * R); x.fill(); }
}
function star(x, X, Y, r) { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832, q = i % 2 ? r * 0.32 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * 0.28; x.strokeStyle = INK; x.stroke(); x.fillStyle = CREAM; x.fill(); }
function round(x, img, X, Y, n) { x.save(); x.beginPath(); x.arc(X + n / 2, Y + n / 2, n / 2, 0, 7); x.clip(); x.drawImage(img, X, Y, n, n); x.restore(); }
function word(x, s, X, Y, size, col) { x.font = `800 ${size}px B`; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = size * 0.15; x.strokeText(s, X, Y + size * 0.06); x.strokeText(s, X, Y); x.fillStyle = col; x.fillText(s, X, Y); }
/** "SMALL TALES" in two colours, centred on cx. */
function name(x, cx, Y, size) { x.font = `800 ${size}px B`; x.textAlign = 'left'; const a = x.measureText('SMALL ').width, b = x.measureText('TALES').width, X = cx - (a + b) / 2; word(x, 'SMALL ', X, Y, size, CREAM); word(x, 'TALES', X + a, Y, size, GOLD); }
function mid(x, s, cx, Y, size, col = '#ffffff') { x.textAlign = 'center'; word(x, s, cx, Y, size, col); }

/** 1640x624. Phones cut the sides, so everything sits in the middle 1080 px. */
export function cover() {
  const c = mk(1640, 624), x = c.getContext('2d'); back(x, 1640, 624, 820, 312);
  for (const [X, Y, r] of [[170, 140, 34], [1480, 180, 44], [1400, 500, 26], [230, 490, 24]]) star(x, X, Y, r);
  round(x, avatar('book', 600), 705, 46, 230); name(x, 820, 430, 142); mid(x, 'Stories, mystery & more.', 820, 526, 56);
  return c;
}
/** 1080x1350, the first post on both pages. */
export function intro() {
  const c = mk(1080, 1350), x = c.getContext('2d'); back(x, 1080, 1350, 540, 470);
  for (const [X, Y, r] of [[130, 160, 36], [950, 250, 48], [120, 780, 26], [960, 760, 30]]) star(x, X, Y, r);
  round(x, avatar('book', 1100), 265, 190, 550); name(x, 540, 925, 150); mid(x, 'Stories, mystery & more.', 540, 1030, 60);
  mid(x, 'New short stories in Hindi', 540, 1170, 56, GOLD); mid(x, 'Follow for the next one', 540, 1248, 48);
  return c;
}
/** 1080x1920 Instagram highlight covers; the circle crop takes the middle. */
export function highlight(kind) {
  const c = mk(1080, 1920), x = c.getContext('2d'); back(x, 1080, 1920, 540, 960);
  x.lineJoin = x.lineCap = 'round';
  const shape = (col, f) => { x.beginPath(); f(); x.lineWidth = 36; x.strokeStyle = INK; x.stroke(); x.fillStyle = col; x.fill(); };
  if (kind === 'horror') {                 // a lit lantern
    x.beginPath(); x.arc(540, 790, 130, Math.PI, 0); x.lineWidth = 60; x.strokeStyle = INK; x.stroke(); x.lineWidth = 28; x.strokeStyle = CREAM; x.stroke();
    shape('#e0432f', () => x.roundRect(390, 780, 300, 70, 24));
    shape(CREAM, () => x.roundRect(415, 850, 250, 260, 60));
    shape(GOLD, () => { x.moveTo(540, 890); x.bezierCurveTo(640, 990, 610, 1065, 540, 1065); x.bezierCurveTo(470, 1065, 440, 990, 540, 890); });
    shape('#e0432f', () => x.roundRect(380, 1110, 320, 80, 24));
  } else if (kind === 'mystery') { mid(x, '?', 540, 1120, 520, GOLD); }
  else { x.save(); x.beginPath(); x.arc(540, 960, 300, 0, 7); x.clip(); x.drawImage(avatar('book', 800), 240, 660, 600, 600); x.restore(); }
  return c;
}
