// The light of this film. One sun, high in the south: it reaches only what lies above the LIGHT LINE; below it the town is in blue shade.
// And one spot light from the mirrors, cut to an ellipse on the ground: the patch. Both are done inside three's own light loop, so every
// material of the film obeys them. Import this file before any material is drawn.
import * as THREE from 'three';
import { clamp01, E, END, LEN, lerp, sm, track, V, W } from './base.js';
import { EV, landY, LIGHTPOS, lineAt, LIGHTLINE, PATCH, S, spotAt } from './map.js';

/** x = light line at z = -34, y = its slope along z, z = overcast 0..1, w = the patch's strength; PT = patch middle x, y, z and half width. Plain objects: every material reads the same one. */
export const LN = { x: 17, y: 0.25, z: 0, w: 0 }, PT = { x: 0, y: 0, z: 0, w: 1 }, SH = { x: 0.5, y: 0.66, z: 0.92 };
{
  const MASK = `vec2 dxz = uDM.xz / uDM.y; vec2 gM = (wpU.xz - dxz * (wpU.y - uPT.y) - uPT.xz) / vec2(uPT.w, uPT.w * ${(PATCH.b / PATCH.a).toFixed(3)}); float rM = length(gM), mM = uLN.w * (1.0 - smoothstep(0.94, 1.03, rM));`; const C = THREE.ShaderChunk, a = 'getDirectionalLightInfo( directionalLight, directLight );', b = 'getSpotLightInfo( spotLight, geometryPosition, directLight );';
  if (!C.lights_fragment_begin.includes('uLN')) {
    if (!C.lights_fragment_begin.includes(a) || !C.lights_fragment_begin.includes(b)) throw new Error('shade.js: three changed its light loop');
    C.lights_fragment_begin = C.lights_fragment_begin.replace('vec3 geometryNormal = normal;', 'vec3 geometryNormal = normal; vec3 wpU = cameraPosition + (vec4(geometryPosition, 0.0) * viewMatrix).xyz;')
      .replace(a, `${a}\n #if UNROLLED_LOOP_INDEX == 0\n { float ly = uLN.x + uLN.y * (wpU.z + 34.0), lk = smoothstep(ly - 0.35, ly + 0.35, wpU.y) * (1.0 - 0.86 * uLN.z); ${MASK} directLight.color *= mix(uSH * mix(vec3(1.0), vec3(0.95, 0.82, 0.55), mM), vec3(1.0), lk); }\n #endif`)
      .replace(b, `${b}\n { ${MASK} gMM = mM; float lyS = uLN.x + uLN.y * (wpU.z + 34.0), dayS = smoothstep(lyS - 0.35, lyS + 0.35, wpU.y), nearS = smoothstep(-17.0, -21.0, wpU.z); directLight.color *= mM * (1.0 - 0.72 * dayS) * (1.0 - 0.45 * nearS * (1.0 - dayS)); directLight.visible = mM > 0.001; }`);
    C.opaque_fragment = '#ifdef USE_LN\n outgoingLight *= mix(vec3(1.0), vec3(1.10, 1.04, 0.82), gMM);\n#endif\n' + C.opaque_fragment; C.lights_pars_begin = '#define USE_LN\n float gMM = 0.0; uniform vec4 uLN, uPT; uniform vec3 uSH, uDM;\n' + C.lights_pars_begin;
    for (const k of ['standard', 'lambert', 'phong', 'physical']) Object.assign(THREE.ShaderLib[k].uniforms, { uLN: { value: LN }, uPT: { value: PT }, uSH: { value: SH }, uDM: { value: null } });
  }
}
/** From the patch back up to the middle mirror. */
export const DM = { x: 0, y: 1, z: 0 }; for (const k of ['standard', 'lambert', 'phong', 'physical']) THREE.ShaderLib[k].uniforms.uDM.value = DM;
export const WX = {
  grey: track([[W(108), 0], [W(112), 0.35], [W(117), 0.45], [W(122), 1], [EV.tear, 1], [EV.tear + 1.0, 0]]),
  snow: track([[W(98), 0], [W(103), 0.5], [W(118), 0.9], [EV.tear, 1], [W(160), 0]]),
  late: track([[W(228), 0], [W(236), 1], [END + 0.5, 1], [LEN - 0.1, 0]]),
  gold: track([[EV.spot0, 0], [EV.spot0 + 0.35, 1], [END + 0.55, 1], [END + 1.05, 0]]),
};
/** Is the ground at (x, z) in the patch? 0..1 */
export const inPatch = (T, x, y, z) => { const g = WX.gold(T); if (g <= 0) return 0; const py = y - PT.y, r = Math.hypot((x - (DM.x / DM.y) * py - PT.x) / PT.w, (z - (DM.z / DM.y) * py - PT.z) / (PT.w * PATCH.b / PATCH.a)); return g * (1 - sm(0.9, 1.05, r)); };
export function stepShade(T) {
  LN.x = LIGHTLINE(T); LN.z = WX.grey(T); LN.w = WX.gold(T); const [x, z, a] = spotAt(T); PT.x = x; PT.z = z; PT.y = landY(x, z); PT.w = a;
  const d = V(LIGHTPOS[0] - x, LIGHTPOS[1] - PT.y, LIGHTPOS[2] - z).normalize(); DM.x = d.x; DM.y = d.y; DM.z = d.z; const late = WX.late(T), g = LN.z, dk = 1 - 0.34 * sm(W(56), W(61), T) * (1 - sm(W(75), W(80), T)); SH.x = lerp(1.02, 0.74, late) + 0.18 * g; SH.y = lerp(1.22, 0.94, late) + 0.12 * g; SH.z = lerp(1.46, 1.40, late) - 0.02 * g; SH.x *= dk; SH.y *= dk; SH.z *= dk;
}
/** How much of the sun a card at (x, y, z) gets, and the colour of its light: [r, g, b] multipliers in display space. */
export function cardLight(T, x, y, z) { const ly = lineAt(T, z), k = sm(ly - 0.35, ly + 0.35, y + 1.1) * (1 - 0.86 * LN.z), p = inPatch(T, x, y, z), sh = [0.86, 0.92, 1.0], out = sh.map((v) => lerp(v, 1, k)); return { k, p, c: [lerp(out[0], 1.08, p), lerp(out[1], 1.03, p), lerp(out[2], 0.90, p)] }; }
void clamp01; void E; void S;
