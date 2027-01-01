import { film, World } from 'cutout';
/** one film from a list of cuts and a list of shots; a shot is (world, second it starts) => update(chapter second, shot second) */
export const chapter = (CUT, SHOTS, { wide = [], grade = {}, tech } = {}) => film({ wide: true, caption: false, tech, shots: SHOTS.map((f, i) => ({ from: CUT[i], to: CUT[i + 1], size: wide.includes(i + 1) ? 'wide' : undefined, build: () => { const w = new World({ grade: grade[i + 1] || 'interior' }); w.dof = false; const up = f(w, CUT[i]); w.onUpdate((t) => { w._vt = t; up?.(CUT[i] + t, t); }); return w; } })) });
