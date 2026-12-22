# Standing orders (from the user, 20 Dec 2026): read this first, before anything else, for every new Short and every revision

These come from the user after the Ghost Army Short. The user will not repeat them. Follow every one of them on every video.

## 1. Never render without the user's consent
- Do not render a single frame, still, board, clip or video unless the user has said so in this conversation for this step.
- Writing code, planning and reading files need no consent; any `render.mjs` / `render-sw.mjs` run does.
- When a render would help, ask first in one line (what will be rendered, how long it takes) and wait.

## 2. Save usage: full QA before showing anything
The usage limit is precious. Never spend it on showing the user unchecked work or on fix-render-fix loops that QA would have caught.
- Before asking the user to approve any Short (any STOP), run the full QA below yourself, fix everything it finds, and only then
  show the result. Show the user QA'd work only.
- Batch fixes: collect every problem from one QA pass, fix them all, then check once. Do not render after each small change.
- Render checks small: boards and key-moment sheets at `--scale 0.5`, full resolution only for crops of faces, hands and feet.
- QA checklist (all must pass):
  1. Framing audit: no `hidden`, `body-hidden`, `head-cut` or `in-band` except on the frames of a hidden move between shots.
  2. One frame per beat at its key word: the story action reads on screen.
  3. Contact and grip (see `guide/scene.md`, "Contact and grip"): every held prop sits in a closed fist on the arm's end; feet
     on the ground, a step or a pedal; overhead loads on palms above the head, never on the head; hoses and cables attached.
  4. Overlaps: no character covers another's face; no prop cuts through a body or a head.
  5. Faces and shadows: the face and shadow checkpoints in `RENDER_PREFERENCES.md`.
  6. Feet and motion (section 5 below): soles on the ground in every sampled frame; no swinging; walks step, never glide.
  7. Camera to the voice (section 4 below): every key word has its move or action landing on it.
  8. One continuous camera (section 4b below): the route is one unbroken journey through the world that follows the script's
     geography; no unmotivated glides, no hard cuts unless approved, no flash or fade effects.
  9. Sync (section 4c below): the voice is clear and unrushed to the end; captions are the exact spoken words; every beat's
     picture matches the words being spoken, especially in the last 10 seconds; speaking characters' mouths follow their words.

## 3. Keep the detail level of the Ghost Army Short, always
The user loved the detail: the sky and clouds, the grass, the trees and hedgerows, the tank, the characters, the river. Every
new Short keeps at least this level, and each new Short should add to it, never drop below it.
- Skies: graded sky dome, cloud sprites, fog matched to the time of day; day, night (moon, stars) and dawn looks.
- Ground: textured grass with tufts, dirt lanes, banks that slope into a river; water with a moving normal map.
- Plants: real-looking trees and hedgerows from `nature.js` (`realTree`, `plant`, leaf atlas, bark), never flat blobs.
- Props and vehicles: real sizes and real detail (the Sherman's hull, turret, tracks, road wheels, star; trucks with canvas,
  tailgates; lanterns with warm light). Build them as `videos/ghost-army/props.js` does and reuse its techniques.
- Characters: dressed for their job and period with the costume pack; expressions on the key words.
- Light: the lit look, depth of field on close shots, glow on lamps; the face and shadow checkpoints.
- Use `videos/ghost-army/` (props.js, scene.js) as the reference for quality before building a new set.

## 4. Camera moves must follow the voice, and be faster
The user noticed the camera moves are slow and not matched exactly to the voice-over. We are close; keep improving every video.
- Every sentence has at least one camera move; every stressed or story word gets its push, whip, turn or reveal landing on it
  (the move ends on the word's start time from `words.json`, not before, not long after).
- Moves are quicker: pushes 0.3–0.5 s, whips 0.2–0.35 s; holds short; the camera never feels like it is waiting.
- Character actions (a point, a jump, a face change) also land on their words.
- Check it: list each beat's key words with their times next to the camera key times before rendering anything.
- Each new Short should be sharper than the last; write down in `DIRECTOR_NOTES.md` what was improved and what to push next.

## 4b. One continuous camera carries the whole story (user, 20 Dec 2026)
The user liked how smooth the Ghost Army moves and transitions were, but the film still did not feel like one continuous camera
carrying the story. Some joins read as glides, there were hard cuts, and there were flash or fade effects. Minimise all of them.
- **Plan the Short as one unbroken camera journey.** Storyboard the path the camera travels through the world from the first word
  to the last, not a list of separate shots joined by tricks. Every beat starts where the last one physically left the camera.
- **The camera travels the script's geography.** When the story moves from one place to another, the camera really goes there
  through the world, in the direction and over the distance the script describes. For example, "ten miles north" flies north
  along the river, "across the river" crosses the water, "inside the tent" pushes in through the flap, "in the records office
  years later" goes through a door or window, or rides a prop that links the two places. Build the places so this route exists:
  put them in one connected world, or link neighbouring sets with real in-between scenery (a road, the river, the sky, a wall,
  a doorway).
- **No hard cuts by default.** Use a hard cut only when the story itself jumps (a flashback, or a comparison like "it's like a
  magician"). Say so in the storyboard, keep at most one or two per Short, and ask the user before using any.
- **No glide-like joins.** A transition must not look like the camera sliding to a stop and then sliding off somewhere unrelated.
  Each move has a motivation: following a person, a thrown object, a vehicle, a sound, a look, or a pointing hand.
- **No flash, fade, dissolve, white-out or blur-wipe effects** to cover a change of place. If a change of place needs hiding,
  the route is wrong: redesign it so the camera can really travel.
- **Check before any render:** write the camera route as one line from start to end (place → how the camera travels → next
  place). Every arrow must be a real path in the world, and must match the script's words at that moment.

## 4c. Voice, captions, scenes and lips must match exactly (user, 20 Dec 2026)
In the last ~10 seconds of the Ghost Army Short, the narration and the pictures did not match: the narration ran fast and was hard
to follow, and the scene on screen was not the one being talked about. From now on, sync is checked before anything is shown.
- **Audio first.** Before building the scenes, listen to the whole voice take with the script: every line clear and unrushed,
  including the ending. If any part is too fast or hard to follow (often the last lines), tell the user and ask for a new take
  or a cut line, before building. Never fix pace by speeding up or squeezing pauses until it sounds rushed.
- **Captions = the exact spoken words.** Align the take word by word (`tools/asr_words.py`), compare every heard word with the
  script, and fix every mismatch in `words.json` so the captions show exactly what is said, at the moment it is said.
- **Scene = the words being spoken.** For every beat, the picture on screen shows what the voice is saying at that moment, from
  the beat's first word to its last. Check each beat's start and end words and times against the storyboard. A beat must never
  run on into the next line, or start before its line. Look hardest at the last 10 seconds.
- **Lip sync.** When a character speaks a line ("Rubber tanks?", "Americans are very strong"), their mouth moves with the words:
  open on each syllable, closed in the pauses, the shout or laugh shape on stressed words, and still when someone else talks.
  Drive the mouth from the word timings in `words.json`, not a loop.
- **QA check:** make a timing sheet (each beat: first word, last word, start, end; each spoken line: the speaker and the mouth
  keys) and confirm voice, captions, picture and lips all agree before asking the user for approval.

## 5. Characters move like real people
The user noticed: feet not touching the ground, a pendulum-like swinging of the characters, and gliding. These look fake.
- Feet always on the ground (or a step, a pedal, a seat): no idle bobbing that lifts the feet off the ground. Set
  `card.motion.bob = 0` (and any vertical idle offset) unless the character is jumping or hopping on purpose.
- No pendulum swing: set `card.motion.rock = 0`. A lean is held as a pose, not swung back and forth.
- Walking is a real step cycle, never a glide: alternate the stride drawings (`walk` and its mirror) on every step, advance the
  body only during each step with a speed that matches the stride (about 0.6–0.7 m per step, 0.25–0.35 s per step), plant the
  feet between steps, shift the weight, ease into the first step and settle into the stop. Running: shorter, quicker steps and
  a forward lean. Follow "Character motion" in `guide/scene.md`.
- Bending, reaching, lifting, carrying: lead with the gaze, bend the knees, show the weight; hands meet props on the contact frame.
- Before any approval, scrub every walk, jump, lift and grab against a fixed point on the ground: if a foot slides or floats, fix it.

## 6. Keep raising the quality
Every upcoming video must be better than the last so it stays engaging and grows subscribers. After each Short, add a dated
note to `DIRECTOR_NOTES.md`: what the user praised (keep it), what they flagged (rule it), and one thing to push next time.

## 7. Ask where to render: cloud or PC (user, 20 Dec 2026)
At the render step (after the user approves the board at STOP 4, before any `--video` render), always ask the user one question:
render **on the cloud** (this session's machine, software renderer, slower) or **on their PC** (their own computer through Remote
Control, using its graphics chip, faster). Never start the video render until they have answered, every Short, every re-render.

## 8. Action and continuous motion from the first frame (user, 20 Dec 2026)
The first ~4 seconds of the last two Shorts felt static. The hook must be stronger:
- Frame 0 is already in motion: something is happening (a character mid-action, an object moving, the camera travelling).
  Never open on a settled, posed frame or a slow drift.
- The opening 4 seconds carry continuous motion and a clear action, ideally the story's most striking visual, landing on the
  hook line's key words. No holds in the first 4 seconds.
- Check it in QA: render frames at 0.0, 1.0, 2.0, 3.0 and 4.0 s; each must show visible movement and action, not a static scene.

## 9. Read the instructions before doing anything (user, 20 Dec 2026)
Before any planning, idea search, script, storyboard, build, animation or render, in every chat, read `START_HERE.md` and every
file it lists, in full, so you know what was done last time, the latest instructions and the mistakes not to repeat. Start
your first reply with its three lines (last Short, latest rules, won't repeat). After every Short, update `START_HERE.md`.


## 10. QA by arithmetic, and lock what passes (user, 20 Dec 2026)
Looking and fixing by eye missed things (a camera "whip" that was really a 450 m/s teleport, a horse hoof 9 cm under the ground, a camera
inside a tree). From now on every beat is **measured with numbers** and **locked** when it passes, so later passes only touch what is still wrong.
- **Measure:** `node tools/qa.mjs videos/<slug>` (cloud: set `CHROME=` as in CLAUDE.md; about 90 s for a whole film). `RULES` in `tools/qa.mjs` are the limits:
  framing counts (head cut, in the caption band, hidden, small), camera inside a solid or tree, nearest surface to the lens, camera still too long,
  camera speed (no teleports), the first 4 s moving, camera hand-off between beats, feet float/sink, head overlap, empty frames (dominant colour,
  detail), face brightness, animal brightness/saturation/blue, a camera move on every key word, per-beat story assertions and focus objects
  (`w.keyTimes`, `w.focus`, `w.asserts`, `w.pixelNeeds`, set with `story()` in the scene), and horse anatomy ratios (`--anatomy`).
- **A rule the numbers missed is a bug in the rules:** add a rule for it (the neon horse added the saturation rule; the empty flood added `pixelNeeds`).
- **Lock:** `node tools/qa.mjs lock videos/<slug> --beats 3,4` (refuses a beat that fails). A lock stores three frame hashes and the beat's source hash.
  `node tools/qa.mjs videos/<slug>` verifies locked beats first: **LOCK BROKEN** means an edit changed an approved beat: revert it or make it a
  beat-local option (the old value stays the default). Measure only unlocked beats; never edit a locked beat's code. `unlock` only when the user asks for a change to it.
- **Fix order:** one QA pass lists every failure with numbers; fix all of them, re-run, lock what passes, repeat. Eyeball the board once at the end.

## 11. Sound: the audio engine (user, 21 Dec 2026)
The user wants background music that follows the story's tension and sound effects that land on the picture's action (splash, gate, hooves,
cannon, drum). The engine exists (`guide/audio.md`, `kit/audio.js`, `tools/audio/`); the user decides when it is used on a Short.
- Never add music or effects to a finished or locked video unless the user asks for it for that video.
- When asked: declare cues with `sound()`, extract (`--audio-cues`), mix (`tools/audio/mix.py`), pass the audio report, then mux onto the video (no re-render).
- Sound is a separate step after the picture is locked; it never changes a locked beat.

## 12. Every Short is phenomenon-first (user, 21 Dec 2026)
The user noticed that every Ricks Clips video takes a phenomenon and builds a story around it (a character with an objective), and wants
every upcoming Short made the same way, so each one can go viral on its own idea.
- Default route for any new Short is `SCRIPT_GENERATOR.md` Route 3: pick any real phenomenon (random or similar), build subject, objective,
  mocker and test around it. Do not wait for the user to supply a topic, and do not restrict ideas to earlier research.
- When asked for ideas, bring 15–20 phenomena already wrapped as story (subject, objective, test), not just topics.
- The story is invented staging; the phenomenon and the fact line are true and sourced twice.
- "Phenomenon" is not only science: a real event, a moral, a lesson or a mind trap works too. A moral's story is staging, not claimed as true.

## 13. Dress every location as what it is (user, 22 Dec 2026)
After the Monte Carlo Short the user said the casino needed "a few more things inside to give it a proper casino look, like a bar, more
silhouettes". A beautiful room with one hero prop still reads empty.
- Give every set the signature things of its kind, as many as the budget allows, placed where the camera actually looks. A casino: a bar
  with bottles, glasses and a bartender, card and dice tables, a cashier's cage, cigar smoke haze, waiters with trays, ashtrays, a
  doorman. A ship: rigging, crates, barrels, gulls. An office: desks, files, phones, a water cooler. List them in the storyboard's set notes.
- Fill the background with people at several depths: full cards where they act, and dark silhouettes (flat cut-out shapes, a lit rim)
  further back. Silhouettes are not cards, so they never trip the framing QA, and they make the room feel alive.
- Keep the hero action clear: the dressing lives at middle and far depth and frames the story; check it in the board (Standing Orders §2).
