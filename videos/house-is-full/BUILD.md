# Build notes: The House Is Full

**Run:** `CHROME=<headless shell> node tools/render-sw.mjs videos/house-is-full --stills 12.6 --half --workers 4`. Paper check of faces against the lens (one second, no drawing): `node videos/house-is-full/layout.mjs [from to step]`.

| File | What |
|---|---|
| `motion.js` | who is where on film time (pure numbers): standing spots `A`, moves with planted feet, the steps' heights, who each moment is about (`STARS`), footfalls for the sound |
| `camera.js` | the one lens: landings placed by hand, one shape-preserving curve |
| `layout.mjs`, `tune.mjs` | heads cut, overlapping or in the caption band, walls, speeds; `tune.mjs` searched for the standing spots once |
| `world.js` | the days (day, sunset, dusk, night, dawn), house, seven steps, garden, gate, lane, town |
| `room.js`, `props.js` | the room; car, jam, footprints, light under the door, shapes on the curtain |
| `cast.js`, `captions.js` | clothes, hair, gestures; caption colours |
| `scene.js` | acting, faces, lip sync, things in hands |

## What was learned
- **One world for all beats** (`class Beat` in `scene.js`): it is built once and every beat is a window on it. No beat can differ from the next, and a worker starts in 30 s instead of building sixteen worlds.
- **Leaves in the shadow map cost 80 % of a frame** (1.4 s of 1.7 s at half size). `castShadow` off on the foliage, a few hundred plain scraps cast the dappled shade instead: 0.42 s.
- **Turn the cards to the lens before placing anything in their hands**, or the prop's place depends on the frame drawn before (found by drawing the same stills in two orders).
- **Mark who a moment is about** (`card.extra = !star(...)`) or the framing check counts everyone who walks past the lens.
- A strip of a frame every 0.2 s (349 frames, 3 minutes) found what stills and numbers had not: an opening sweep faster than the children, two scenes that sat on one framing, people turning round in one frame.

- **Stuck in things** (`stuck.html`, run by `node videos/house-is-full/stuck.mjs 9001 'a=0&b=20&s=0.3'`, the film in four parts side by side): shoots short rays through every person's drawn shape. CUT = scenery passes through them, COVERED = scenery hides them. It found a saree in a trunk, a door through the boy and an arm in a door frame, all of which had passed `qa.mjs`. Run it on every film.
- **Big heads do not fit a closed car:** only heads show over the door, and they read as loose balls in a box. Use an open vehicle, or show shoulders and hands.

## Changed from the storyboard
- The car is an open jeep (user, 26 Dec 2026: in the closed car "the characters are stuck inside something"). Papa drives, the others sit on the far bench facing the lens; the 7:00 clock hangs on the roll bar. Beat 10 lifts over them to the house.
- The family run in from the side of the gate in beat 11, so nobody appears in one frame.
- Beat 12 goes right up to the lock, then swings to the faces as the voice answers. Papa rattles the lock only briefly.
- No peanuts thrown; he holds a paper cone of them. No shade follows for "engine off".
- The new family are seen walking up behind the landlord, not from behind.
