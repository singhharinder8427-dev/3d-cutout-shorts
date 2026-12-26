# Build notes: Two Knocks

- **One camera curve** (`time.js`, `KEYS`): 23.6 m, fastest 2.1 m/s, fastest turn 87 degrees a second, height changes direction 1.1 times per 10 s (max 3). Check it without drawing: `node route_check.mjs`.
- **One timeline on film time:** faces `FACE`, hands `RH` / `LH` (named poses in `HANDS`), knocks `YOU` / `ANSWER` / `BEDK`. Hands that belong to the body are placed by the lens's right and front, hands on the wall in world space.
- **A card against a wall gets cut by it** when the lens looks along the wall: `youZ` keeps you far enough out while you lean, and a QA assertion tests it.
- **Turning your back:** the card narrows to a tenth for 0.13 s each way (`flip`), so the face does not pop into a back view.
- **QA in four linked folders side by side** takes under a minute; every beat passes and is locked.
- **Changed from the storyboard:** the gallery is only seen through its light (bars and fan on the wall); its fist by the wall at the end goes by too fast to be a match on its own, the climb up the bedsheet carries it; the pale smudge on your knuckles was dropped.
- **Draft first paid off:** a body snapping at each knock (`heave` now swells before the hit), a hand and a person popping in or out were seen only in motion. Sound not started (hero sound: the knocks; times are in `time.js`).
