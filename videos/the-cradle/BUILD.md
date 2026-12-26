# Build notes: The Cradle
- `time.js` events, the hour, the cradle's swing · `route.js` the one camera curve · `route_check.mjs` its arithmetic (run it after any change) · `room.js` the house · `cast.js` looks · `folk.js` cards with 3D arms and planted feet · `acts.js` every motion, hand and face by film time · `cradle.js` cloth, baby, hand, shawl · `think.js` the mirrors · `scene.js` puts it together · `board.py` the picture boards.
- Hands are keyed to where they must be (`HANDS` in `acts.js`), so cup, shutters, stick, blessing and quilt meet the hand on the contact frame; `checks()` in `scene.js` asserts it.
- `extra` in `scene.js` turns the framing check off for a person only while the beat is not about them, or while they are meant to be half hidden (beat 1, under the quilt, seen from behind).
- **Seen only in motion:** mother and the baby were in the picture 5 s before the twist; the cot was empty as the camera swung back.
- Draft, half size, no blur: about 7 minutes for the film on 4 cores.
