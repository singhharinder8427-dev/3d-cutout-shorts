# START HERE: read this before anything else

**Rule (user, 20 Dec 2026): before you plan, research, write a script, storyboard, build, animate, render or even answer a
question about a Short, read the instructions below.** No exceptions, every chat, every task, every revision. The point: you
know what we did last time, what the latest instructions are, and what must not be repeated.

## 1. Read, in this order (all of them, in full)
1. This file (`START_HERE.md`): the last Short, the latest rules, the don't-repeat list.
2. `STANDING_ORDERS.md`: the user's standing instructions (they override everything else).
3. `DIRECTOR_NOTES.md`: approved looks, feedback from every past Short, what to push next.
4. `RENDER_PREFERENCES.md`: the shadow and face checkpoints.
5. `SKILL.md`: the workflow and its STOP points; `SCRIPT_GENERATOR.md` when a new script is needed.
6. The newest Short's folder in `videos/` (see below): its `storyboard.md`, `approved.md` and `scene.js`.

## 2. Prove it in your first reply
Your first reply in a chat starts with three short lines before anything else:
- **Last Short:** its title and what the user said about it.
- **Latest rules:** the newest standing orders (by number).
- **Won't repeat:** the items from the list below that matter for this task.
If you cannot list them, you have not read the files: go back to step 1.

## 3. The last Short
**"The Night Black Came Up 26 Times"** (`videos/monte-carlo-black/`, 21-22 Dec 2026): 57 s, 13 beats, one continuous camera in one room
(the Monte Carlo casino's roulette salon, 18 Aug 1913: a real 37-pocket wheel with a scheduled ball, a streak board as the visible clock,
the top hat's chip tower, a sculpted black cat). The first Short written with the **decoded Ricks Clips formula** (`ideas/ricksclips_decode.md`)
and the first with **music and sound effects** (46 cues, D-minor tension music; audio report all PASS). Rendered on the cloud (21 min).
On the experiment branch `claude/stoic-cori-oxasn6`, not on `main` (the user's call).
- **The user's verdict:** approved. **Flagged:** the casino needed more set dressing to read as a casino: a bar, background silhouettes of
  people, more casino things in the room (rule: Standing Orders §13).
- **Method that worked (reuse it):** `frameShot` through an `FS([...stands], { size, yaw })` helper for every shot with people (cards' heads
  are 0.67 m: a close shot needs the lens about 2 m away, a medium about 3 m); `only` cast lists per beat so extras never clip a frame edge;
  QA by arithmetic, eyeball board, fix, lock; `audio.json` `"cue_gain": "relative"` for scene sound cues.
- **What was still soft:** the table read small when seen end-on; the board in beat 3 slightly soft from depth of field; the room was bare
  apart from the one table (the user's note).

## 3b. The Short before it
**"Why the Dutch Flooded Their Own Country"** (`videos/dutch-waterline/`): "amazing", one camera carrying the story. Horses were stylised;
no sound yet.

## 4. The latest rules (newest first; full text in `STANDING_ORDERS.md`)
- **§13 Dress the place as what it is:** every set gets the signature things of its kind (a casino: a bar with bottles and a bartender, card tables, a cashier cage, smoke haze, waiters) and background people at several depths (silhouettes are cheap and never clip QA framing).
- **§12 Phenomenon-first:** every Short takes one real phenomenon and builds a story around it (subject, objective, mocker, test); `SCRIPT_GENERATOR.md` Route 3. Next Short in progress: `videos/plane-window-hole/` (script awaiting approval).
- **§11 Sound engine:** music from a tension curve + sound effects on picture cues (`guide/audio.md`). Built, not used on any Short yet; use only when the user asks.
- **§10 QA by arithmetic + locks:** `node tools/qa.mjs`; measure with numbers, lock passing beats, never edit a locked beat.
- **§9 Read the instructions first:** this file and everything it lists, before any work, every chat.
- **§8 Action from frame 0:** the opening is already moving, with a clear action and no holds in the first 4 seconds.
  QA frames at 0, 1, 2, 3 and 4 s must each show visible action.
- **§7 Ask "render on the cloud or on your PC?"** before every video render; never start until answered.
- **§4c Sync:** voice clear to the end, captions = the exact spoken words, every beat's picture matches its words, lip sync.
- **§4b One continuous camera:** the camera travels the script's geography; no hard cuts, glides, flashes or fades.
- **§1–2 Consent and QA:** never render anything without the user's OK; full QA before showing anything.

## 5. Don't repeat (mistakes already made and flagged)
- **A bare set** (Monte Carlo): one hero prop in an empty room. Dress the location with its signature things and background life (§13).
- **Cameras too close to cards:** a card's head is 0.67 m; hand-placed keys 1 m from a face overflow the frame. Use `frameShot` (`FS`).
- **Merged meshes across a room:** QA tests bounding boxes; a merged room shell "contains" the camera. One mesh per wall.
- **Absolute sound-cue gains:** a cue's `gain_db` replaces the sound's level unless `audio.json` says `"cue_gain": "relative"`.
- **Eyeballing instead of measuring.** Camera teleports, a camera inside a tree, hooves under the ground and neon horses all slipped past looking.
- **Editing shared props after beats are locked.** Make it a beat-local option (see `polder(w, { clear })`); the lock catches the rest.
- **Static openings.** A posed first frame or a slow drift in the first 4 seconds (Cow Eyes and the Short before it).
- **Dummy animals.** Tube legs, ball-cluster manes, capsule bodies. Animals need real anatomy, proportions, fur and faces.
- **Sped-up voices.** Never stretch a take past about 1.05× (1.19–1.21× sounded robotic). Shorten pauses instead.
- **Mismatched endings.** Narration running fast at the end, or the picture not matching the words (Ghost Army's last 10 s).
- **Camera inside things.** Lens-eye and POV shots must sit beside or above a body, never inside a lion, cow or tall grass.
- **Subjects out of frame.** Characters at the frame edge, heads cut, faces in the caption band, fence posts filling the lens.
- **Navy-dark 3D subjects.** With the sun straight behind the subject, 3D animals and props read navy; light from side-front.
- **Floating feet, pendulum swing, gliding walks** (Ghost Army): `motion.rock = 0`, `motion.bob = 0`, real step cycles.
- **Half-grey faces and shadows detached from the feet:** keep the approved face lighting and shadow settings.

## 6. After every Short (keep this file current)
When a Short is finished or the user gives feedback: update section 3 (the last Short), add new rules to section 4 and new
mistakes to section 5, add the dated entry to `DIRECTOR_NOTES.md` (and `STANDING_ORDERS.md` for rules), then commit and push
to `main`. The next agent depends on this file being current.
