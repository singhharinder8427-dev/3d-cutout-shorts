// A plain daylight stage for testing one prop on its own (not used by the film). stage(w) -> { sun }.
import * as THREE from 'three';
import { addDaylight, fitSun, makeSky } from 'cutout';
import { M, SD } from './base.js';
export function stage(w, { at = [0, 0], r = 9 } = {}) {
  w.scene.add(makeSky({ zenith: '#3f7fd0', horizon: '#cfe4f4' })); w.scene.fog = new THREE.FogExp2('#cfe0ee', 0.006);
  const dl = addDaylight(w.scene, { dir: [0.45, 0.62, 0.64], sun: 3.4, hemi: 2.6, color: '#fff1d6' }); w.sun = dl.sun; w.grade = 'exterior'; fitSun(w.sun, at, r);
  w.scene.add(M(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), SD('#6f9a4a', { roughness: 1 }), false, true)); return dl;
}
