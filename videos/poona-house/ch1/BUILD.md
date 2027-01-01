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

## Test 2: acting and sound (31 Dec 2026)
- **No pendulum:** nothing swings by itself. `act.js` holds every eye, brow, mouth, hand and foot as keys on film time; a key is a reason (he hears the bed, sees it, pulls his feet in). Jenkins is drawn afresh for every frame from those numbers, the boy's face too.
- **Free expressions:** `drawHead` takes numbers (open, pupil, each brow, `gape` mouth: open, width, corners, teeth) as well as names. `arm2` finds the elbow: down when the hand is out, outwards when the arm hangs, through the front between them.
- A key that belongs to the next shot goes at 0.02 s before the cut, or the last frame jumps.
- **Sound:** `sound.py` (needs scipy), recordings in `sfx_sources.md`, all CC0; `out/cues.txt` lists every sound with its second. Hero: the bed, in the same nine tugs as the picture. Two dead stops: 11.3 s and 15.0 s.
- **Voice slots:** `out/voice/l4 l5 l6a l6b l6c l6d.wav`, starts in `SAY`. Gemini speech needs the header `x-goog-api-key`; a Bearer key is refused (checked with a dummy key).

## Test 3: the voice (1 Jan 2027)
- `take_original.wav`: the user's take of all 12 lines of chapter 1, 47 s, every word matches the script (faster-whisper large-v3-turbo). Pieces and places: `TAKE` and `SAY` in `sound.py`; the rest of the take is ready for the whole chapter.
- `captions.ass`: phrases, Baloo 2, white with ink edge, low in the frame; burnt in with ffmpeg (`ass=captions.ass:fontsdir=...`, the font converted from woff2 with fonttools). So 16:9 captions need nothing from `kit/caption.js`.
- Checked: every word of the test is recognised in the finished mix. Not heard by ear.

## The whole chapter (1 Jan 2027), waiting for the user's yes to render
`scene.js` = 22 shots and the title, 90 s; `test_scene.js` = the approved 30 s as it was (now shots 7 to 13, 14 to 44 s). `sets.js` = study and passage. `plan.py` = where every piece of the voice sits (checks the words against the script and the cuts against scene.js).
`qa.html` = measured check of every shot (faces cut, faces hidden, camera speed, floor). `qa_sheet.py` = the sheet (needs 23 stills and `out/qa.json`).
Still to do after the yes: sound and captions for the 60 new seconds (`sound.py` cues + 14 s), fades and the watch dissolve in ffmpeg, full render (about 11 minutes).

## RULE (user, 1 Jan 2027): nothing passes through a hand
"In the shot 18 i think the pen is passing through hand read repo rule we cant repeat this mitake." This broke Standing Orders QA points 3 and 4 (a held prop sits in the hand; no prop cuts through a body).
What went wrong: hand and pen were placed separately, at a guess, and the QA never measured the grip. Shot 22 (watch) had the same fault.
From now on: every solid hand that holds something is built AROUND the thing, as one piece (`penHand`, `watchHand` in `persons.js`), and is listed in `w.hold`. `qa.html` counts points of the prop inside the hand and of the hand inside the prop: must be 0, and the finger ends within 1 mm. `qa_sheet.py` refuses to make the sheet otherwise. Look at each held thing enlarged before showing it. The same hand in every shot (right hand writes).
