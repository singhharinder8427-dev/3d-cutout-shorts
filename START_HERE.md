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

## 3. The Short in progress: "Why the Dutch Flooded Their Own Country" (`videos/dutch-waterline/`, 20 Dec 2026)
Script, title, voice (58 s) and storyboard approved; all 13 beats built, **QA-passed and locked** (`lock.json`). Not yet rendered as video
(needs the user's OK and the "cloud or PC?" answer). Known soft spots: horses are still stylised (buckskin, round limbs); lip sync, caption timing
and face/shadow crops still to check before showing the board for approval (STOP 4).

## 3b. The last finished Short
**"Why Farmers Paint Eyes on Cow Butts"** (`videos/cow-eyes/`, 20 Dec 2026): 59 s, 13 beats, one continuous camera through one
valley in Botswana, code-built cows, lions and a donkey, rendered on the cloud (24 min, software renderer).
- **The user's verdict:** video quality "improved so much"; environments good; uploaded as is. The channel is growing: the
  previous Short in this style about 4,000 views, a Short posted the same day about 1,000 views in under 30 minutes.
- **What fell short:** the animals (lions especially) looked like dummies, not realistic; the first ~4 seconds felt static.

## 4. The latest rules (newest first; full text in `STANDING_ORDERS.md`)
- **§10 QA by arithmetic + locks:** `node tools/qa.mjs`; measure with numbers, lock passing beats, never edit a locked beat.
- **§9 Read the instructions first:** this file and everything it lists, before any work, every chat.
- **§8 Action from frame 0:** the opening is already moving, with a clear action and no holds in the first 4 seconds.
  QA frames at 0, 1, 2, 3 and 4 s must each show visible action.
- **§7 Ask "render on the cloud or on your PC?"** before every video render; never start until answered.
- **§4c Sync:** voice clear to the end, captions = the exact spoken words, every beat's picture matches its words, lip sync.
- **§4b One continuous camera:** the camera travels the script's geography; no hard cuts, glides, flashes or fades.
- **§1–2 Consent and QA:** never render anything without the user's OK; full QA before showing anything.

## 5. Don't repeat (mistakes already made and flagged)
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
