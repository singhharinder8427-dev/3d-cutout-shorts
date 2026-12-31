# Thumbnail: writes a throwaway copy of the scene with its own lens and places, no captions (videos/onego-thumb: *.js, *.json, vo.wav copied from here first).
# Then: node tools/render-sw.mjs videos/onego-thumb --stills 32.60   (32.60 = the laughing boss, 40.30 = the dusty one)
import re,sys
L='/home/user/3d-cutout-shorts/videos/onego-thumb/'; F='/home/user/3d-cutout-shorts/videos/fan-car/'
m=open(F+'map.js').read()
m=m.replace("export const camAt = (() => {","const camFilm = (() => {",1).replace("void mid;","""void mid;
// thumbnail views: [time, lens x y z, look at x y z, fov, boss x z]
export const VIEW = [[32.60, 0.0, 2.3, 0.4, 4.6, 1.33, 1.06, 60, 1.86, 0.38], [32.70, 0.0, 2.75, 0.4, 4.6, 1.33, 1.06, 60, 1.80, 0.36], [40.30, 0.0, 2.3, 0.4, 4.6, 1.33, 1.06, 60, 1.86, 0.38]];
export const viewAt = (T) => VIEW.find((v) => Math.abs(v[0] - T) < 0.02);
export const camAt = (T) => { const v = viewAt(T); if (!v) return camFilm(T); const [, x, y, z, a, b, c, f] = v, dx = a - x, dy = b - y, dz = c - z; return [x, y, z, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), f, Math.hypot(dx, dy, dz)]; };""",1)
m=re.sub(r"export const fanCar = ","const fanFilm = ",m,1) if "export const fanCar = " in m else m.replace("export function fanCar(","function fanFilm(",1)
m+="\nexport function fanCar(T) { return viewT(T) ? { ...fanFilm(32.2), x: 6.72, z: 2.44, a: -0.45 } : fanFilm(T); }\nfunction viewT(T) { return [32.6, 32.7, 40.3, 40.4].some((v) => Math.abs(v - T) < 0.02); }\n"
open(L+'map.js','w').write(m)
s=open(F+'scene.js').read()
s=s.replace("camAt, CAN,","camAt, viewAt, CAN,",1).replace("export default film({ words: WORDS,","export default film({ words: WORDS.map((w) => ({ ...w, word: '', w: '', text: '', t: '' })),",1)
s=s.replace("      let x = at ? at[0] : 0, z = at ? at[1] : 0;","      { const v = viewAt(T); if (v && /^boss/.test(name) && at) at = [v[8], v[9]]; }\n      let x = at ? at[0] : 0, z = at ? at[1] : 0;",1)
s=s.replace('r.visible = T > 28.55;','r.visible = T > 28.55 && !viewAt(T);',1); s=s.replace('const lidPose = (T) => {','const lidPose = (T) => { if (viewAt(T)) return null;',1).replace("if (v && /^boss/.test(name) && at)","if (v && name === 'mecA') at = null; if (v && /^boss/.test(name) && at)",1)
open(L+'scene.js','w').write(s)
