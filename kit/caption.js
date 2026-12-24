// Caption layer (STYLE_SPEC §7): Montserrat 900, 72 px, white, lowercase as given, tracking −3 px,
// black outline 5 px, shadow (+4, +5) blur 2 at 0.9, centred, centre at 70 % of the frame height.
// Drawn into a band texture that the grade pass lays over the finished (blurred, graded) frame.
import * as THREE from 'three';

export const CAPTION = { size: 72, weight: 900, tracking: -3, outline: 5, shadowX: 4, shadowY: 5, shadowBlur: 2, shadowAlpha: 0.9, centreY: 0.70, fill: '#ffffff', ink: '#000000' };
const FW = 1080, FH = 1920, BAND = 240;

export function captionLayer({ font = 'Montserrat' } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = FW; canvas.height = BAND;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace; texture.generateMipmaps = false;
  texture.minFilter = THREE.NearestFilter; texture.magFilter = THREE.NearestFilter;   // 1:1 pixels
  const cy = CAPTION.centreY * FH;
  const top = Math.round(cy - BAND / 2);
  // rect in uv (y up): x0, y0, x1, y1
  const rect = new THREE.Vector4(0, 1 - (top + BAND) / FH, 1, 1 - top / FH);
  let current = null;

  function draw(text) {
    ctx.clearRect(0, 0, FW, BAND);
    if (!text) return;
    ctx.font = `${CAPTION.weight} ${CAPTION.size}px "${font}"`;
    ctx.letterSpacing = `${/[\u0900-\u097F]/.test(text) ? 0 : CAPTION.tracking}px`;     // tracking breaks the line joining Hindi letters
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const x = FW / 2, y = BAND / 2 + 2;
    // shadow of the outlined word
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${CAPTION.shadowAlpha})`; ctx.shadowBlur = CAPTION.shadowBlur;
    ctx.shadowOffsetX = CAPTION.shadowX; ctx.shadowOffsetY = CAPTION.shadowY;
    ctx.strokeStyle = CAPTION.ink; ctx.lineWidth = CAPTION.outline * 2; ctx.strokeText(text, x, y);
    ctx.fillStyle = CAPTION.ink; ctx.fillText(text, x, y);
    ctx.restore();
    // outline then fill
    ctx.strokeStyle = CAPTION.ink; ctx.lineWidth = CAPTION.outline * 2; ctx.strokeText(text, x, y);
    ctx.fillStyle = CAPTION.fill; ctx.fillText(text, x, y);
  }

  /** Styled captions (horror, 24 Dec 2026, opt-in): { text, fill, glow, size, alpha, dx, dy, rot, ink, split: [colour, u] } instead of a string. Plain strings are drawn as always. */
  function drawStyled(o) {
    ctx.clearRect(0, 0, FW, BAND); ctx.save(); const size = CAPTION.size * (o.size ?? 1); let px = size; const font_ = () => { ctx.font = `${CAPTION.weight} ${px}px "${font}"`; }; font_(); ctx.letterSpacing = '0px'; const wide = ctx.measureText(o.text).width; if (wide > FW - 120) { px *= (FW - 120) / wide; font_(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.globalAlpha = o.alpha ?? 1; ctx.translate(FW / 2 + (o.dx || 0), BAND / 2 + 2 + (o.dy || 0)); ctx.rotate(o.rot || 0);
    if (o.glow) { ctx.save(); ctx.shadowColor = o.glow; ctx.shadowBlur = 34; ctx.strokeStyle = o.glow; ctx.lineWidth = CAPTION.outline * 2 + 6; ctx.strokeText(o.text, 0, 0); ctx.strokeText(o.text, 0, 0); ctx.restore(); }
    ctx.strokeStyle = o.ink || CAPTION.ink; ctx.lineWidth = CAPTION.outline * 2 + 2; ctx.strokeText(o.text, 0, 0); ctx.fillStyle = o.fill || CAPTION.fill; ctx.fillText(o.text, 0, 0); ctx.restore();
  }
  /** Set the caption text; returns true when there is something to draw. Re-uploads only on change. */
  function set(text) {
    if (text && typeof text === 'object') { const k = JSON.stringify(text); if (k !== current) { current = k; drawStyled(text); texture.needsUpdate = true; } return !!text.text; }
    if (text !== current) { current = text; draw(text); texture.needsUpdate = true; }
    return !!text;
  }
  return { texture, rect, set, canvas };
}
