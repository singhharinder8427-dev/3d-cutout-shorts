// The baked pictures (tex/*.png, made by bake.mjs), loaded once before the film is built.
import * as THREE from 'three';
const NAMES = ['bu-loam', 'bu-loam-n', 'bu-clay', 'bu-clay-n', 'bu-grass', 'bu-wall'], IMG = Object.fromEntries(await Promise.all(NAMES.map(async (n) => { const i = new Image(); i.src = `/video/tex/${n}.png`; await i.decode(); return [n, i]; }))), T = {};
export const pic = (n, srgb = true) => { if (T[n]) return T[n]; const t = new THREE.Texture(IMG[n]); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return (T[n] = t); };
