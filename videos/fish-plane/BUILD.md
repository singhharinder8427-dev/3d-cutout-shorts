# Build notes: Why Utah Throws Fish Out of Planes

One world, one flight, one camera curve, one timeline per person, all on film time. Read `storyboard.md` first.
- `base.js` map, trail, `landY(x, z)`, clock. `route.js` plane flight (nose always to -x), mule walks, the camera. `cast.js` people and the mule (pure arithmetic). `world.js` land, lake, peaks, light, cloud. `plane.js`, `mule.js` (drawn cutout, 18-step walk), `fish.js` (rain, leaps, splash, ripples), `things.js`, `wear.js`, `ink.js`, `legs.js`, `scene.js`.
- Peaks, far lakes and spruces are cheap; about 1.5 s a half-size still with 4 workers. Four heavy jobs at once run out of memory: use two.

## Learned
- **Set the sun before fitting the shadow area.** Shadows used the light of the frame before wherever the light changes (7 beats): run `api.steps`, then `api.light`.
- **Transparent instanced meshes sort by a bounding sphere measured on the first frame drawn**, so overlapping clouds changed order between workers. Give every instanced mesh one fixed sphere (end of `farm()`).
- **Ambient occlusion shows through see-through clouds** as ghost outlines: turn it down while a cloud covers the ground (`w.ao.amount`).
- **Pops by arithmetic without a renderer:** `cast.js` and `route.js` run in node; compare every jump of a person with the camera's view.
- Check that a parked prop is not on the camera's way: a move that passed the numbers at 0.1 s steps still crossed the plane's cabin on a still.

## Different from storyboard v1
No log bridge, no lantern, no whistle; the driver does not kneel; the cans stay strapped to the sitting mule (no stream); the old plane becomes a modern one inside a small cloud; the "bumpy" gag is the mule at the shore.
