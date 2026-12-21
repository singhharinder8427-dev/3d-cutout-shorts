// Library check: builds every world moved into kit/library with one character in front, to prove each loads and draws.
import { aimSun, Card, film, fitSun, frameShot, keyedCamera, library as lib, World } from 'cutout';
const one = (build, pos = [0, 0, 0]) => ({ from: 0, to: 0, build() {
  const w = new World(); const r = build(w) || {};
  const gy = typeof r === 'function' ? r : r.gy;
  const c = w.addCard(new Card(lib.look('worker'), { pose: 'stand', expr: 'happy', name: 'worker' })).at(pos[0], gy ? gy(pos[0], pos[2]) : pos[1], pos[2]);
  const A = frameShot([c], { size: 'full', yaw: 0.2 }); if (w.sun) { fitSun(w.sun, [pos[0], pos[2]], 14); aimSun(w.sun, A.pos, A.look, { az: 2.4, el: 0.7 }); }
  w.cameraFn = keyedCamera([{ t: 0, ...A }], { drift: [0.02, 0, -0.02], wobble: 0.1 }); return w; } });
const list = [
  one((w) => lib.buildPark(w, 'day')),
  one((w) => lib.worlds.buildDrive(w)),
  one((w) => lib.worlds.buildSnow(w)),
  one((w) => lib.worlds.buildCanyon(w)),
  one((w) => lib.worlds.buildBeach(w)),
  one((w) => lib.worlds.buildNeon(w)),
  one((w) => { lib.dutch.sky(w); lib.dutch.polder(w); lib.dutch.horse && w.scene.add(lib.dutch.horse()); }, [3, 0, 3]),
  one((w) => { lib.savanna.valley(w); }),
  one((w) => { lib.jungle.buildStorm(w); }),
  one((w) => { lib.launch.buildSite(w); }),
  one((w) => { lib.army.sky(w, 'day'); lib.army.land(w); w.scene.add(lib.army.sherman()); }, [4, 0, 2]),
];
list.forEach((s, i) => { s.from = i * 2; s.to = i * 2 + 2; });
export default film({ caption: false, shots: list });
