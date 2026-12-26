# Build notes: Why Farmers Blow-Dry Their Cherries

Storyboard: `storyboard.md`. Shared helpers, clock and map: `base.js` (read it first). Scene files import only `cutout`, `three` and local files.

## Conventions (every module)
- Metres. x = east, z = south, y = up. Ground flat at y = 0. The camera mostly looks north (toward -z), so "front" of a prop is its +z side.
- **Pure functions of film time T** (seconds). No `Math.random()`, no state kept between frames: any frame may be drawn alone and in any order.
  Use `hash(i, seed)` for scatter. A module's animated object exposes `obj.userData.step(T, ...)`.
- Materials: `SD()` (MeshStandardMaterial) lit by the kit's sun; `M(geo, mat)` casts and receives shadow. Merge static geometry with `Kit` (one mesh per material).
  Budget per module in a wide shot: under about 40 draw calls and 80k triangles.
- Transparent or soft things (glass, spray, drops, sprites): `noRay()` them, `blendKeepAlpha()` their material, `frustumCulled = false` on instanced meshes.
- Glowing things: `glow(material, k)`.
- Textures: `paintedTexture(key, w, h, draw)` / `colorTex(key, w, h, f)` with a key starting `ch-`.
- People are 1.75 m cards with big heads (head centre about 1.36 m up, radius 0.33 m): props they use are a little oversized and chunky, like the Ghost Army tank and the frozen fruit pump.
- Look: bright, saturated, storybook-real. Real proportions and real detail (rivets, hinges, mud, rust, labels), never bare primitives.

## Modules
- `base.js`: helpers, `W(i)` word times, `MAP`, `TREES`.
- `heli.js`: helicopter, downwash, truck, long car, tractor blower.
- `trees.js`: the orchard's cherry trees (wind, wet, spray, splitting), hero cherry, close-up branch.
- `dog.js`: the farm dog (a drawn cutout like the people), its shake spray. `things.js`: hand props and loose things. `wear.js`: bucket hat, beehive, cat-eye glasses.
- `world.js`: sky and weather on film time, ground, lake, hills, wall, buildings, rain. `scene.js`: cast, timelines, camera, beats.

## Testing one module
Make a scratch folder, link `base.js`, `words.js`, `teststage.js` and your module into it, write a small `scene.js` there, then
`CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell node tools/render-sw.mjs <folder> --stills 0.5,1,1.5 --scale 0.5 --workers 1 --port <own port>`
and look at `out/stills_sheet.jpg`. Draw the same stills in two orders when something animates: the files must match.
