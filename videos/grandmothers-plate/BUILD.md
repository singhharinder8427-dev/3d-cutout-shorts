# Build notes: Grandmother's Plate

- `base.js` helpers, word clock, the hours (night, morning, evening), where things stand · `haveli.js` the house (static parts merged and shared by all beats) · `cast.js` people's looks · `people.js` one table per person in film time, planted feet · `props.js` thali, tins, licked pots, Dadi's writing and map · `cat.js` sculpted cat · `thing.js` it · `route.js` the one camera · `scene.js` 15 beats.
- `node route_test.mjs` (speed, turns, walls) and `node aim.mjs [from] [to] [-v]` (is every head whole and clear of the captions) answer in a second, without rendering. Run them after every camera or position change, before the numeric QA.
- QA in three folders side by side (`out/q1..q3`, links to these files): all 15 beats in about 100 seconds.
- Time changes hide behind: its shadow over the plate (3.3 s), the dark gap (10.4 s), the closing gate (15.4 s), its body in front of the cat hole (54.5 s).
- Changed from storyboard v1 while building: the glimpse at the evening gate moved to the stairs (seen as the camera swings from the gate to the takht), and the shape at midnight walks behind you in the arcade instead of along the gallery, where the railing hid it. Dadi stays at the upstairs door in beat 2 only as the hand that takes the plate.
- NaN trap: a lathe profile that folds straight back on itself (A, B, A) has a zero normal and paints black squares through the depth blur.
