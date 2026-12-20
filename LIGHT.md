# The lit look: values

The kit has two looks, picked per render with `--look`: **lit** (default) and **flat** (the older paper look: emissive
cards that never take shadows, ACES tone curve). Every lit value lives in `kit/light.js` (`LIT`); this file records them.

## Cards (`LIT.card`, shader in `kit/light.js`)
| Value | Setting | What it does |
|---|---|---|
| key direction | the sun's side of the screen, depth replaced by `bias` 0.55 toward the lens (was 0.08 until 20 Dec 2026) | the key comes from the front-side, so the middle of a face is lit and only the far edge falls off |
| key colour | sun colour eased 0.5 toward cream `#fff3dc`, × `sunBoost` 1.08 | warm paper on the lit side |
| shadow colour | `#d9ddf2` at `shadowLum` 0.74 of the key's brightness (was `#c9d0ee` at 0.4) | a light lavender on the far edge; no face goes half grey |
| dome | normal map from a 160 px quarter-circle profile (`dome`), smoothed by three 15 px box passes, `domeK` 1.0 | bodies and faces go lit → shade across their whole width |
| ramp | half-Lambert `dot(n, key) × 0.5 + 0.5`, then smoothstep 0.35 → 0.8 (`rampLo`, `rampHi`) | soft terminator; the middle of a face stays lit |
| contact patch | dark ellipse 0.8 × 0.45 m at 0.5 under the feet (`contactW`, `contactD`, `contactK`) | the card sits on the ground |
| bounce rim | `#ffbe80` × 0.3 on the far edge | warm edge light off the ground |
| cast shadow | a card in a fence's or a tower's shadow goes down to its own shade colour × `cast` 1.3 and never darker | a card standing in shadow still reads |
| gain | 1.04 | overall card brightness |
| self-shadow | the card's own sun-shadow test skips occluders nearer than `selfShadow` 0.7 m | cards never darken themselves |
Interiors use key `#fff1dc` / shadow `#e6d8e6`; night uses key `#c9d6ff` / shadow `#7f8fd6` at 0.8.
Maths runs in sRGB multipliers and is raised to 2.2 in the shader.

Each card lays its whole figure on the ground as a shadow: a hidden proxy carries the card's shadow silhouette (`alphaTest` 0.5,
both sides) and turns to face the sun every frame. The silhouette is the picture's alpha grown upward and sideways by `shadowDilate` 7 px
and kept without mipmaps, so the thin ink legs and arms stay in the shadow; the proxy stands at the feet (`proxyOffset` 0), so the
shadow starts at the feet (until 20 Dec 2026 it stood 0.1 m away and the shadow floated beside the feet without its legs).

## Sets (`LIT.daylight`)
Sun × 1.45; sky fill × 0.25 with the hemisphere set to deep blue `#2a4cff` over dark `#2a1c18`; a cool fill light `#7f9cff`
at 0.2 from the far side with no shadow. Shadows come out near-black navy.

## The sun behind the subject (`aimSun`, `kit/sets.js`)
`aimSun(sun, from, to, { az, el })` puts the sun beyond the subject as seen from the shot's first camera key, `az` 0.6 rad
to the right of the view line, `el` 0.55 rad high, so cast shadows run from the feet toward the lens and lean left. With
the sun behind, the cool fill moves to the camera's side, low and stronger (`LIT.daylight.aimFillK` 1.6, `aimFillEl`
0.12 rad), so faces toward the lens read blue-grey, not black. Use `az` about 2.5 to light a sign or smoke from the front.
Smoke-heavy shots can keep the site's default sun so the clouds stay white.

## The coast site (`kit/site.js`, `buildCoastSite`)
Tiled concrete plaza `#c7a793` (0.8 m slabs; lit and graded it reads `#d39a6b`), roads with a dashed yellow line, lawns,
sheds, fuel spheres, light poles, a hangar, far lattice towers, a sand ring `#e8a868` with low dunes, and the sea
(`#1d56d0`, emissive `#0a2a8a`) from 230 m out, so the horizon is sea all round. `clear` circles keep your own sets free.
Props sit on soft contact patches (`contactShadow(w, d)` in `kit/geom.js`).

## Smoke (`puffCloud`)
White `#f4f6fa` with a cool emissive floor `shade` `#aebfe6` at 0.55, so the shaded side reads cool white, not clay.

## Sound band (`soundBand`, `kit/fx.js`)
`soundBand({ at, r, h, color, k, t0, t1, hz, grow })`: a see-through red `#ff1428` band round a stack (opacity 0.85 at
its centre, soft top and bottom, horizontal streaks that drift) inside a wider glow at 0.28, throbbing at 7 Hz. The
example's ringing dry pad (shots 8, 10 and 15) uses r 6.2, h 1.8, 10.5 m up, k 1.2, with white ripples spreading over
the deck (`soundRings` 'spread', r 3 → 17 m) and a small magenta light `#b23cff` (160, range 30 m) on the stack.

## Grade and bloom (`LIT.grades`, applied in `kit/core.js`)
Standard view (no ACES), then exposure, log contrast round 18 % grey, colour gain/lift, saturation, then bloom on every
bright pixel plus the emissive glow.
| Grade | EV | contrast | sat | bloom threshold / strength | gain / lift |
|---|---|---|---|---|---|
| exterior ("day") | −0.3 | 1.22 | 1.12 | 0.75 / 0.6 | — |
| interior | 0.0 | 1.06 | 1.04 | 0.85 / 0.45 | — |
| night | +0.45 | 1.04 | 1.06 | 0.8 / 0.5 | ×(0.95, 0.98, 1.06) / +(0, 0.004, 0.016) |

Sky (`#0336c4` zenith, `#4f8fe6` horizon) and haze (`FogExp2`, `#9cc3f0`) come from `kit/palette.js` and each set.

## Depth of field (`LIT.dof`, `kit/core.js`)
Focus: the nearest card's head inside the frame (or `world.dof.focus`). The blur follows a lens: circle of confusion = (1/focus − 1/distance) × `strength` 3.0 beyond the focus, and (1/distance − 1/focus) × `strength` × `nearK` 0.5 in front of it, each less a small in-focus allowance. With focus 2 m the background is fully soft; with focus 4 m an infinite background is at 0.75; with focus 20 m (a wide shot) it stays nearly sharp, so the subject of a wide is never lost. The circle of confusion feeds a 15-tap gather blur at half resolution (`maxPx` 1.5 tap spacing, about ±20 px at full size) weighted by each sample's own blur, so sharp people never bleed into the background; the result mixes back by smoothstep(0.04, 0.5, CoC). The glow mask passes through untouched.

## Glowing eyes (`LIT.card.emK`)
The `furious` face paints its red eyes into a second (emissive) texture; the card shader adds it × `emK` 2.4 and writes 0.6 × its brightness into the glow mask, so the eyes bloom.

## Faces (20 Dec 2026)
Heads shade as their own sphere (`HEAD_SHADE_R` = head radius + 1.8 × outline, `HEAD_SHADE_K` 0.78); the card ramp is `rampLo` 0.25 → `rampHi` 0.88. Cards carry 256 px of headroom (`PAD`) above the head for tall hats; the character's size in metres is unchanged.

## Key-light shadow (`LIT.shadow`, applied by the renderer to `world.sun`)
PCF with `radius` 2.6 texels (soft edges), `intensity` 0.86 (shade keeps 14 % of the key, so it reads deep blue-grey, not black), `mapSize` 4096.
