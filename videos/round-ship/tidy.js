// The kit's Figure, giving its canvases back. Each new drawing of a person makes six canvases (about 8 MB each time); the browser keeps them long after nobody
// uses them, so a trace or a render of a film with many walkers ran out of memory (30 Dec 2026). The drawing itself is unchanged.
import { Figure } from '/kit/english/figure.js';
export class TidyFigure extends Figure {
  redraw(o) {
    const make = document.createElement, mine = []; document.createElement = function (...a) { const c = make.apply(document, a); if (a[0] === 'canvas') mine.push(c); return c; };
    try { super.redraw(o); } finally { delete document.createElement; if (document.createElement !== make) document.createElement = make; }
    if (!mine.length || !this.live) return this;
    const used = new Set(); for (const k of ['map', 'normalMap', 'shadowMap']) { const t = this.live[k], c = t && t.image; if (c) { used.add(c); if (mine.includes(c)) t.addEventListener('dispose', () => { c.width = c.height = 0; }); } }
    for (const c of mine) if (!used.has(c)) c.width = c.height = 0; return this;
  }
}
