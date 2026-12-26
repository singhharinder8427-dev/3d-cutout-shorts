# Build notes: Why Farmers Bury Their Underwear

One world, one camera curve, one timetable for every object. Storyboard: `storyboard.md`.
- `time.js` clock (words -> seconds), `map.js` places, events, THE camera curve. `route_check.mjs`: speed, turns, loop and 40 framings in a second, nothing drawn. `play.js`: where every object is at T; hands, objects and sound read the same numbers.
- `soil.js` the cut face with planting holes, earth that fills them. `land.js` valley, fields, brook, light on film time. `cloth.js` underwear (eaten in the shader from one "how long does this spot last" map), sock, cuff. `life.js` worms, fungus, microbes, carrot. `crow.js` sculpted crow with wings of single feathers that fold. `people.js` cards with line arms. `props.js`, `wear.js`, `scene.js`.
- `texfn.js` + `bake.mjs` -> `tex/*.png`: the heavy textures are baked once; building the scene in every browser fell from over a minute to a few seconds.
- `sound.py` (needs `node evdump.mjs > events.json`) -> `audio.json`.

## Worth keeping
- **The ground is open.** A stream-cut bank lets one camera go from a face to what lies under that person's feet, without a cut and without going through anything.
- **Arms that never pop:** every pose is a target for the same two line arms, which glide from pose to pose and can reach any point in the world (`person()` in `people.js`).
- **Start the loop already moving:** the lens turns round 0.4 s BEFORE the last frame, so frame 0 has speed.

## Learned
- Render parts read the source files live: never edit them while a render runs. A render started with `nohup ... &` inside a tool call looked dead (the process list was searched for the wrong name) and blocked the port for the next one: start renders as background tasks and look for `render-sw`.
