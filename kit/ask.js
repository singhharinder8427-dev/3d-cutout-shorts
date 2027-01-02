// The ask: a small button that pops up over the picture, is pressed, and goes (like or subscribe). Opt-in per film: film({ ask }).
// Without `ask` nothing here runs and every frame is the same as before. Rules for its use are the channel's own.
// Drawn like the captions: over the finished frame, so blur, light and grade never touch it.
import * as THREE from 'three';

const FW = 1080, FH = 1920, INK = '#1a1a1f';
/** w, h: the sign in full-size pixels; x, y: its centre in the frame (0-1, y from the top); pressed: seconds after it appears. */
export const ASK = { w: 760, h: 200, x: 0.47, y: 0.17, dur: 2.4, pressed: 0.8, like: '#2458d8', subscribe: '#e5322d', idle: '#b9bfcc' };

const clamp = (u) => Math.min(1, Math.max(0, u)), back = (u) => { const k = 1.9, v = clamp(u) - 1; return 1 + (k + 1) * v ** 3 + k * v * v; };
/** Every ask with its seconds, from { kind, word | at, text, x, y, dur }: `word` is an index in the film's words. */
export function askTimes(ask, words = []) {
  const ws = Array.isArray(words) ? words : words?.words || [];
  return [ask].flat().filter(Boolean).map((a) => {
    const at = Number.isFinite(a.at) ? a.at : ws[a.word]?.start, kind = a.kind || 'like';
    if (!Number.isFinite(at)) throw new Error(`ask: "${a.text}" needs \`at\` (seconds) or \`word\` (an index in the words)`);
    if (kind !== 'like' && kind !== 'subscribe') throw new Error(`ask: kind "${kind}" (like or subscribe)`);
    if (!a.text) throw new Error('ask: no text');
    const dur = a.dur ?? ASK.dur; return { kind, text: a.text, at, to: at + dur, dur, x: a.x ?? ASK.x, y: a.y ?? ASK.y };
  }).sort((a, b) => a.at - b.at);
}
/** What the sign looks like `t` seconds into the film, or null. size 0-1.1; press 1 = button down; on = coloured in; burst 0-1. */
export function askAt(list, t) {
  const a = list.find((q) => t >= q.at && t < q.to); if (!a) return null;
  const u = t - a.at, size = Math.min(back(u / 0.3), 1 - clamp((t - (a.to - 0.2)) / 0.2) ** 2), p = u - ASK.pressed;
  return { ...a, size: Math.max(0, size), press: p < -0.12 ? 0 : p < 0 ? 1 + p / 0.12 : Math.max(0, 1 - p / 0.16), on: p >= 0, burst: p < 0 ? 0 : clamp(p / 0.45) };
}

function thumb(x, r) {                          // centred on 0, 0
  x.beginPath(); x.roundRect(-r * 0.56, -r * 0.1, r * 0.25, r * 0.62, r * 0.06); x.fill();
  x.beginPath(); x.moveTo(-r * 0.22, r * 0.46); x.lineTo(-r * 0.22, -r * 0.08); x.lineTo(r * 0.0, -r * 0.56);
  x.quadraticCurveTo(r * 0.24, -r * 0.6, r * 0.2, -r * 0.3); x.lineTo(r * 0.15, -r * 0.1); x.lineTo(r * 0.46, -r * 0.1);
  x.quadraticCurveTo(r * 0.63, -r * 0.07, r * 0.57, r * 0.12); x.lineTo(r * 0.45, r * 0.42); x.quadraticCurveTo(r * 0.41, r * 0.52, r * 0.28, r * 0.52); x.lineTo(-r * 0.06, r * 0.52); x.closePath(); x.fill();
}
function paint(x, s, font) {
  const { w, h } = ASK, r = 62; x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.scale(s.size, s.size); x.lineJoin = x.lineCap = 'round';
  let px = 50; const set = () => { x.font = `900 ${px}px "${font}"`; }; x.letterSpacing = '-1px'; set();
  const room = w - 40 - 2 * r - 74; let tw = x.measureText(s.text).width; if (tw > room) { px *= room / tw; set(); tw = x.measureText(s.text).width; }
  const full = 2 * r + tw + 66, L = -full / 2, bx = L + r + 8;
  x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.roundRect(L, -r + 1, full, 2 * r, r); x.fill();
  x.fillStyle = '#fffdf7'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.roundRect(L, -r - 8, full, 2 * r, r); x.fill(); x.stroke();
  x.save(); x.translate(bx, -8);
  if (s.burst > 0 && s.burst < 1) { x.strokeStyle = ASK[s.kind]; x.lineWidth = 7 * (1 - s.burst) + 1; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.62 + k * 0.127), q = r * (1.0 + 0.1 * s.burst), e = r * (1.05 + 0.3 * s.burst); x.beginPath(); x.moveTo(Math.cos(a) * q, Math.sin(a) * q); x.lineTo(Math.cos(a) * e, Math.sin(a) * e); x.stroke(); } }
  const k = 1 - 0.16 * s.press; x.scale(k, k); x.fillStyle = s.on ? ASK[s.kind] : ASK.idle; x.beginPath(); x.arc(0, 0, r - 13, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#ffffff';
  if (s.kind === 'like') thumb(x, r - 13); else { x.beginPath(); x.moveTo(-13, -22); x.lineTo(24, 0); x.lineTo(-13, 22); x.closePath(); x.fill(); }
  x.restore();
  x.fillStyle = INK; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s.text, bx + r + 8, -5); x.restore();
}

const FRAG = 'uniform sampler2D t; uniform vec4 rect; varying vec2 vUv; void main(){ vec2 p = (vUv - rect.xy) / (rect.zw - rect.xy); if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0) discard; gl_FragColor = texture2D(t, p); }';
/** The layer core.js lays over the finished frame: set(state) says whether there is anything to draw. */
export function askLayer({ font = 'Montserrat' } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = ASK.w; canvas.height = ASK.h; const x = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.NoColorSpace; texture.generateMipmaps = false; texture.minFilter = texture.magFilter = THREE.LinearFilter;
  const rect = new THREE.Vector4(); let key = '';
  const material = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FRAG, uniforms: { t: { value: texture }, rect: { value: rect } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  return { material, canvas, set(s) {
    if (!s || !(s.size > 0)) return false;
    const k = JSON.stringify([s.kind, s.text, s.size, s.press, s.on, s.burst]); if (k !== key) { key = k; paint(x, s, font); texture.needsUpdate = true; }
    const x0 = Math.round(s.x * FW - ASK.w / 2), y0 = Math.round(s.y * FH - ASK.h / 2); rect.set(x0 / FW, 1 - (y0 + ASK.h) / FH, (x0 + ASK.w) / FW, 1 - y0 / FH); return true;
  } };
}
/** Heads behind the sign: for the framing audit. `faces` from core.faces(world), fractions of the frame. */
export const askCovers = (s, faces) => faces.filter((f) => f.bottom > s.y - ASK.h / 2 / FH && f.top < s.y + ASK.h / 2 / FH && Math.abs(f.x - s.x) < ASK.w / 2 / FW + (f.bottom - f.top) * 0.89);
