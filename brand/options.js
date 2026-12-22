// Six logo ideas side by side for the user to choose from (no characters). Each is drawn on an 800x800 square.
import { volcano, text, flame, windmill, tower, cloud, rays, mk } from '/brand/brand.js';
const INK = '#1a1a1f';
const sh = (x, col, line, f) => { const cap = x.lineCap; x.lineCap = 'butt'; x.beginPath(); f(); x.closePath(); x.lineJoin = 'round'; if (line) { x.strokeStyle = INK; x.lineWidth = line * 2; x.stroke(); } x.fillStyle = col; x.fill(); x.lineCap = cap; };
const bg = (x, a, b) => { const g = x.createRadialGradient(400, 380, 60, 400, 400, 560); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 800, 800); };
const L = [
  // 1 pop-up book: the 3D paper worlds rise out of an open book
  (x) => { bg(x, '#6cc3ff', '#1c5fe0'); cloud(x, 235, 215, 0.85); cloud(x, 590, 185, 0.7); x.translate(400, 400); x.scale(0.9, 0.9); x.translate(-400, -405);
    sh(x, '#c8302a', 15, () => { x.moveTo(82, 520); x.quadraticCurveTo(250, 500, 400, 560); x.quadraticCurveTo(550, 500, 718, 520); x.lineTo(735, 672); x.quadraticCurveTo(550, 655, 400, 712); x.quadraticCurveTo(250, 655, 65, 672); });
    tower(x, 575, 580, 0.8); windmill(x, 215, 575, 0.82); volcano(x, 400, 590, 1.08, 1.25);
    for (const s of [-1, 1]) sh(x, s < 0 ? '#fffaf0' : '#f2e6d2', 9, () => { x.moveTo(400, 585); x.quadraticCurveTo(400 + s * 150, 520, 400 + s * 292, 540); x.lineTo(400 + s * 305, 640); x.quadraticCurveTo(400 + s * 150, 625, 400, 684); });
    x.strokeStyle = '#c9b69a'; x.lineWidth = 9; x.lineCap = 'round'; for (const s of [-1, 1]) for (const d of [0, 32]) { x.beginPath(); x.moveTo(400 + s * 60, 598 + d); x.quadraticCurveTo(400 + s * 160, 568 + d, 400 + s * 262, 570 + d); x.stroke(); } },
  // 2 the name itself
  (x) => { bg(x, '#ffd84a', '#ffb81c'); const o = { align: 'center', line: 0.17, drop: 0.06 };
    text(x, 'STORY', 400, 315, 172, '#fff', o); text(x, 'HEARD', 400, 610, 166, '#fff', o);
    x.save(); x.translate(400, 402); x.rotate(-0.06); sh(x, '#e3262b', 9, () => x.roundRect(-190, -72, 380, 144, 22)); x.fillStyle = '#fff'; x.font = '900 128px MB'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NOT', 0, 8); x.restore(); },
  // 3 top-secret file
  (x) => { bg(x, '#2fc3b4', '#0c7f7c'); x.save(); x.translate(400, 405); x.rotate(-0.07);
    sh(x, '#e0a63c', 15, () => { x.moveTo(-250, 200); x.lineTo(-250, -190); x.quadraticCurveTo(-250, -215, -225, -215); x.lineTo(-70, -215); x.lineTo(-30, -165); x.lineTo(225, -165); x.quadraticCurveTo(250, -165, 250, -140); x.lineTo(250, 200); });
    x.save(); x.rotate(0.05); sh(x, '#fffaf0', 9, () => x.rect(-205, -190, 400, 300)); x.restore();
    sh(x, '#ffcf5c', 12, () => x.roundRect(-262, -100, 524, 318, 22));
    x.rotate(-0.1); x.strokeStyle = '#d3222a'; x.lineWidth = 15; x.beginPath(); x.roundRect(-212, -44, 424, 206, 18); x.stroke(); x.fillStyle = '#d3222a'; x.textAlign = 'center'; x.font = '900 92px MB'; x.fillText('STORY', 0, 48); x.font = '900 57px MB'; x.fillText('NOT HEARD', 0, 122); x.restore(); },
  // 4 book wearing headphones
  (x) => { bg(x, '#ff8f5a', '#ee3f3a'); x.lineCap = 'round';
    for (const [w, c] of [[78, INK], [46, '#fff']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(400, 385, 252, Math.PI * 1.02, -Math.PI * 0.02); x.stroke(); }
    sh(x, '#2458d8', 15, () => x.roundRect(225, 235, 350, 420, 24)); sh(x, '#fffaf0', 0, () => x.rect(240, 602, 320, 34)); x.fillStyle = '#1a3fa6'; x.fillRect(225, 235, 48, 366);
    x.fillStyle = INK; x.fillRect(225, 592, 350, 12); x.fillStyle = '#ffd23f'; x.font = '900 270px MB'; x.textAlign = 'center'; x.fillText('?', 425, 512);
    for (const s of [-1, 1]) sh(x, '#ffd23f', 15, () => x.roundRect(400 + s * 235 - 50, 350, 100, 190, 44)); },
  // 5 quote marks, minimal
  (x) => { x.fillStyle = '#15151c'; x.fillRect(0, 0, 800, 800);
    for (const [X, c] of [[165, '#ffd23f'], [425, '#ff4a36']]) sh(x, c, 0, () => { x.moveTo(X + 210, 200); x.bezierCurveTo(X + 60, 235, X, 340, X, 480); x.arc(X + 105, 490, 105, Math.PI, Math.PI * 3 - 0.001); x.bezierCurveTo(X, 480, X + 5, 480, X + 5, 480); x.arc(X + 105, 490, 105, Math.PI, Math.PI * 1.65); x.quadraticCurveTo(X + 150, 300, X + 210, 270); }); },
  // 6 old radio telling a story nobody tuned in to
  (x) => { bg(x, '#9a6bff', '#4a1fb8'); x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 24; x.beginPath(); x.moveTo(530, 300); x.lineTo(640, 130); x.stroke(); sh(x, '#ffd23f', 11, () => x.arc(640, 130, 24, 0, 7));
    sh(x, '#e8472f', 16, () => x.roundRect(120, 285, 560, 350, 60)); sh(x, '#fff1d0', 10, () => x.arc(290, 460, 122, 0, 7)); x.fillStyle = '#7a4a2a'; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 7) { x.beginPath(); x.arc(290 + i * 40, 460 + j * 40, 13, 0, 7); x.fill(); }
    sh(x, '#fff1d0', 10, () => x.roundRect(450, 350, 185, 88, 16)); x.strokeStyle = '#7a4a2a'; x.lineWidth = 8; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(472 + i * 28, 368); x.lineTo(472 + i * 28, i % 2 ? 390 : 402); x.stroke(); } x.strokeStyle = '#e3262b'; x.lineWidth = 12; x.beginPath(); x.moveTo(570, 364); x.lineTo(570, 424); x.stroke();
    for (const X of [495, 590]) { sh(x, '#ffd23f', 10, () => x.arc(X, 530, 38, 0, 7)); x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(X, 530); x.lineTo(X + 14, 506); x.stroke(); } },
];
const NAMES = ['Pop-up book', 'The name', 'Secret file', 'Listening book', 'Quote marks', 'Old radio'];
export const option = (i, n = 800) => { const c = mk(n, n), x = c.getContext('2d'); x.scale(n / 800, n / 800); L[i](x); return c; };
export function sheet() {
  const c = mk(1200, 1240), x = c.getContext('2d'); x.fillStyle = '#0f0f0f'; x.fillRect(0, 0, 1200, 1240); x.imageSmoothingQuality = 'high';
  const circ = (im, X, Y, d) => { x.save(); x.beginPath(); x.arc(X + d / 2, Y + d / 2, d / 2, 0, 7); x.clip(); x.drawImage(im, X, Y, d, d); x.restore(); };
  L.forEach((_, i) => { const X = 40 + (i % 3) * 385, Y = 40 + Math.floor(i / 3) * 600; circ(option(i), X, Y, 350); circ(option(i, 256), X + 5, Y + 440, 72);
    x.fillStyle = '#fff'; x.font = '700 34px Inter'; x.fillText(`${i + 1}. ${NAMES[i]}`, X + 5, Y + 405); x.fillStyle = '#aaa'; x.font = '500 24px Inter'; x.fillText('@storynotheard', X + 92, Y + 485); });
  return c;
}
