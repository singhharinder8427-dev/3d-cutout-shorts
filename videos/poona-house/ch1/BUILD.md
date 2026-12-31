# Chapter 1 build notes
- **Test (31 Dec 2026):** `scene.js` = storyboard shots 7 to 13, 30 s, 1920x1080, silent. Film second 0 = 0:15 of the chapter.
- **Files:** `base.js` room, bed, chair, light · `persons.js` `Flat` (lit card from `people/draw.js`), `Boy` (solid, for lying, rising, falling), `topMan` (Jenkins from above) · `scene.js` times, sheet, cameras. `people` is a link to `../people`.
- **16:9:** `frame.txt` holds `16:9`, `film({ wide: true })`. Opt-in: two frames of `two-knocks` were byte-identical before and after. Not done yet for 16:9: captions (`kit/caption.js`), `frameShot`, `tools/qa.mjs`, `render.mjs` (PC).
- **Solid boy:** the drawn face on a ball, his hair, kurta and limbs as inked solids. `pose()` takes the pelvis, how far he is turned to the lens, how head and legs hang from a held waist, and arms from sides to hanging. Keep his head above the floor or mattress when he is low.
- **Sheet:** one surface sliding along a path (bed, edge, floor) with a cone pulled up at the hem; no simulation.
- Stopping a render with pkill leaves its browsers alive; they break the next one on the same port. Kill those on `127.0.0.1%3A8961` too.
- **Seen in the test, still to do:** Jenkins is a still drawing with two or three faces: he needs arm and body movement; the watch should swing; the top-view Jenkins is rough; kurta should crease where he is held.

## Measured on the cloud (4 cores, no motion blur)
900 frames at 1920x1080 in 213 s: 7.1 s of rendering per second of film. At that rate 15 minutes take about 1.8 h. Half size: 83 s for the 30 s. Busier chapters (rain, crowds, the lane) will be slower. The film moved the whole time, so drawing the room only once was not needed.
Checked: 900 frames, no black frames before the fade, no jumps except his eye dart at 14.1 s. Not checked: sound (there is none), 16:9 captions.
