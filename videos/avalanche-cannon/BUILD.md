# Build notes: Why Ski Towns Fired Cannons at Mountains

Storyboard: `storyboard.md`. Metres; x = east, z = south, y = up. Everything is a pure function of film time.
- `base.js`: helpers, word clock, map, `hillH(x, z)` (the mountain), `SLIDE` (both avalanches), `FIRE`, `HITS`.
- `snow.js`: weather (six palettes on film time), snow material (two blended scales, no seams), slopes, `slide()` avalanche, `powder()` billows, the cut-face bank, falling snow, storm clouds.
- `props.js`: howitzer, plows, snowman, lodge, town, gate, plate, small things. `wear.js` + `ink.js`: ear defenders, goggles, flap cap, fur hat, curlers.
- `route.js`: ONE camera curve. `cast.js`: one timeline per person. `scene.js`: puts it together, 17 beats.

## Learned
- **Avalanche that reads as snow:** a slab cut into jittered plates that share corners; each plate waits until the front passes it, then crumbles within 0.75 s into round lumps; a height-field body carries it; solid white billows ride the front. Plates that keep tumbling look like crystals or knives.
- **`hash(i, a)` and `hash(i, b)` with a = b by accident** put chunks on one straight line. Keep seeds apart.
- **Lumpy balls need shared normals** (`smooth()` in `snow.js`), or the sphere's seam and pole show as a crease.
- **White on white:** strong faces and clothes, blue shade, a low warm sun.
- **QA:** merged or hidden props have huge boxes ("camera inside solid"): flag them `openings`, mark height fields `terrain`, park hidden props at y = -60.
- **Checks side by side:** four linked copies of this folder on separate ports measure all 17 beats in about 80 s. Never delete a copy while its job still runs.

## Focus lesson (26 Dec 2026)
`camAt(T)` returns `[x, y, z, yaw, pitch, fov]` with no T in front (the keys in `CK` do have it). A focus helper that reads it one place off gives plausible but wrong distances: everyone goes slightly soft. Print focus against the real depth of the named person at a few times before the first render, and look at the stills large: small sheets hide soft faces.

**Locks:** lock all beats in one command on the real folder. Locking in separate groups draws the frames in another order; the gunner shot (17.6-18.9 s) then differs by at most 40 of 129,600 pixels and `verify` calls beats broken.
