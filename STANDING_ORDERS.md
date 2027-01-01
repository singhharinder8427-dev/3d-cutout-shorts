# Standing orders (from the user, 20 Dec 2026): read this first, before anything else, for every new Short and every revision

These come from the user after the Ghost Army Short. The user will not repeat them. Follow every one of them on every video.

**This file holds the rules for both channels.** Rules for one channel only are in `channels/hindi/RULES.md` (Small Tales) and `channels/english/RULES.md` (Story Not Heard). Read the one for the video you are making and never mix them (§29).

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
- Characters: dressed for their job and period with the costume pack; expressions on the key words; everyone on screen feels and reacts (§13).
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
note to its channel's `NOTES.md` (§29): what the user praised (keep it), what they flagged (rule it), and one thing to push next time.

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

## 12. Finish every effect: contact, reaction, aftermath (user, 22 Dec 2026)
The user on the Iceland Short: "go an extra mile ... then it will be 100% fine". No effect may stop at first contact or switch off by itself.
- **Water** that hits something splashes: a crown of drops thrown back, mist, foam at the foot, then water that runs off and leaves the surface wet.
  On hot surfaces it also flashes to steam. The end of a stream is never a visible cut edge.
- **Fire, sparks, dust, breakage** are ended by a visible cause (a hand pats it out, water douses it) and leave something behind: smoke, a scorch, embers, debris.
- **Characters deal with what happens to them:** a burning hat gets patted, not ignored. Hand, contact and effect land on the same frame, with a matching sound.
- **Check in QA:** for every effect, look at stills of the contact, 0.2 s after and 1 s after, and name all three stages.

## 13. Characters feel things: they shout, cry, laugh, panic (user, 22 Dec 2026)
The user: "make the character shout, cry, this way they look more alive rather than just side characters". Nobody stands and watches.
- **Every visible character has a feeling of their own in every beat**, caused by what is happening to them, and it shows in face and body together: they
  shout at each other, cry over a lost house, scream and run, laugh, argue, beg, cheer, sulk. This includes the crowd and the people in the background.
- **Plan it in the storyboard:** each beat names, for every character on screen, what they feel, what caused it and what they do about it. "Watches" or "stands" is not an answer.
- **Emotions build and change** inside a beat (calm, notices, shouts), landing on a word or an action. Different people react differently and at slightly different moments.
- **Make it big and readable on a phone:** open mouth, leaning body, arms, shaking shoulders, a red flush, tears that fall. Hold the peak at least 0.4 s.
- **Mouth against the voice:** a big shout or sob may move the mouth freely while the narrator speaks, but only the person being quoted lip-syncs to the words.
- **Sound, when the user has asked for sound on that Short:** give the big reactions a voice (a shout, a sob, a gasp), kept under the narration.
- **Faces the kit has:** shout, laugh, happy, angry, furious, surprised, stunned, worried, sad, smug, sleepy, and since the Empty Crossroads Short `cry` / `cry2` (swap ~8 times
  a second, `marks.tears` 1-3 runs the tears) and `scream`; poses `clutch` (head in hands) and `carry`. `act()` and `tearDrops()` in `videos/empty-crossroads/scene.js` shake the body and
  throw the tears. Sounds since the jet tank Short: `yell`, `scream`, `gasp`, `sob`, `laugh`, `cheer`, `cough` in `sfxlib.py`.
  `furious` paints glowing red eyes; use `angry` with a flush for ordinary people.
- **Check in QA:** in every beat's still, point at each visible face and name its feeling. If two people in a row are neutral, fix it.

## 14. Ask "Hindi or English?" before any video (user, 23 Dec 2026)
The user: "before making any video you need to ask me hindi one or english one".
- Before anything else on a new video (idea search, script, voice, storyboard, build), ask one question: **Hindi or English?** Wait for the answer. Never assume it, not even from
  the language of the chat or of the last Short.
- Skip the question only when the user already named the language for this video in this conversation.
- The channels: Hindi is for **Small Tales** (`brand/small-tales/`), English for **Story Not Heard** (`brand/`). If a video seems to belong elsewhere, ask.
- Write the answer in the Short's `approved.md`; script, title, voice, captions, signs and publish notes all follow it.
- Hindi: script, captions, title and units follow `channels/hindi/RULES.md`. English: `channels/english/RULES.md` (Standing Order 29).

## 15. Hands: the character's own design, and always seen (user, 23 Dec 2026)
"Keep in mind what is the design of hands of our character. Sometimes you build the hand and then make it invisible: don't do this."
- A person's hand is the one on their card: a thin black line arm, a round black hand, short black line fingers. **No skin-coloured hands, gloves or sleeves** on people, not even in first person.
  A ghost or creature may have its own designed hands.
- An arm always reaches the shoulder it belongs to. A hand never appears, vanishes or goes missing while its owner is in the picture.
- Every held thing has the hand **in front of it**, fingers visible. An arm that a big prop would cover bends out to the side. Check held props in stills before showing anything.

## 16. Real steps, never a glide (user, 24 Dec 2026)
"Stop making them glide: we need to feel they are walking, running." Anyone who changes place in the picture moves on jointed legs: each foot stays planted on the ground while the body passes over it, the other lifts and swings, about 0.3 s a step walking and 0.2 s running. A footstep sound lands on every plant. Check it in a short moving clip before showing anything.

## 17. Horror Shorts must sound like horror (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 18. Hindi Shorts look Indian (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 19. Indian horror keeps the Milk packet v3 look (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 20. No flat card where the flatness would show (user, 24 Dec 2026)
"We need to make our character little 3D when they fall down, so it doesn't look 2D: only on the occasions when we are going to get exposed for the 2D look."
Falling, fainting, lying down, spinning, or a camera that sees a person from the side, above or below: the person must have real depth there (a rounded head and body with the same
face, hair and clothes), and the change from card to solid must not be visible. Facing shots stay as they are. Test with a short moving clip.
Where it stands: `videos/manali-tent-1/people3d.js` (lying down) and the faint in `videos/second-lamp/scene.js`. The reminder the user asked for at the next horror video is in `channels/hindi/RULES.md`.

## 21. Shorts need a fast voice (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 22. Horror series: every part ends on a cliffhanger and asks for the next one (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 23. Horror captions change colour with the situation (user, 24 Dec 2026)
**Hindi channel only:** the full rule is in `channels/hindi/RULES.md` (same number). It does not apply to English videos.

## 24. At the start of a chat, offer what to make next (user, 25 Dec 2026)
**The choices are now those of §34 (1 Jan 2027).**
Offer the open part of a series, a new Hindi Short or a new English Short (`START_HERE.md` section 2a). After each part of a series, save a `CHECKPOINT.md` in the next part's folder: what viewers know, what is open, what to reuse.

## 25. New setting and new people for every Short (user, 25 Dec 2026)
"Don't use the same house and setting again, don't make the same character again, change dress, hairstyle, shoes; make it unique rather than a copy."

## 26. Rooms are lived in, and people really sit (user, 26 Dec 2026)
- No empty rooms or bare land. Before the first pictures are shown, every place holds the things its people would own. A village
  house: a bed, an old TV, the kitchen on the floor (mud chulha, rolling board, dough plate, pots, firewood), a trunk with quilts,
  a rug, a clock, a calendar, clothes on pegs; outside, a cycle, a hand pump, washing. (`videos/second-lamp/furniture.js`.)
- A seated person sits ON the seat: hips at seat height, thighs over the front edge, knees bent, feet on the floor, the chair's
  back behind them. Never a standing card pushed through a chair.

## 27. The camera never bobs up and down (user, 26 Dec 2026)
"This video jitters so much, like the camera is moving up and down unnecessarily. Please don't repeat this again, we need one continuous shot as we always do. It should never happen again." (The Second Lamp.)
- One continuous shot means one smooth, calm path. The lens rises or falls only when the story needs it, then holds its height. Never up, down, up, down to "keep it moving".
- **Cause that time:** a camera placer chose a new spot and height every 0.7 s (`frames()` in `videos/second-lamp/scene.js`): 37 changes of direction in 52 s. **Never copy it.** Place a few landings by hand
  (about one per spoken line), keep one height through a scene, and fix a framing problem by moving the people or one landing, not by adding landings.
- **Must pass before any board is shown and before any render:** `node tools/qa.mjs camera videos/<slug>` (under a minute; every full QA run does it too). Limits come from films the user liked: height changes
  direction at most 3 times per 10 s, tilt at most 7, and no steady wobble. A FAIL here means no render.
- Then watch the half-size draft as **motion** (consecutive frames), not only as separate stills: stills cannot show jitter.

## 28. The loud thing on screen must be heard (user, 26 Dec 2026)
"When the helicopter arrives and the wind blows I can't hear the helicopter sound and the air; the rest is perfect." (Why Farmers Blow-Dry Their Cherries.)
- When the sound comes (only when the user asks for it), first name the film's **hero sounds**: the big machine, its wind, a storm, an engine. In that film: the helicopter and its rotor wind.
- **The arrival is a sound event.** The machine is heard before it is seen, swells as it comes, and is at its loudest when it is over the lens or blows on people, trees and hair. Its wind is a second sound of its own
  (air gusts, leaves thrashing, hats and cloth flapping), not part of the engine.
- **Give it room:** place its loudest second in a gap between spoken words; between words let it rise close to the voice, under words let it duck. Do not hide it under a steady duck for the whole scene.
- **Check it on its own.** In `out/audio/sfx.wav` measure each hero moment. That film's helicopter sat at -31 to -36 dBFS, 15 to 20 dB under the voice: every number passed and the user could not hear it.
  Start about 8 dB louder, with peaks 6 to 10 dB under the voice in the gaps, then check that speech recognition still reads every word (proposed numbers, not yet judged by the user).

## 29. Two channels, two sets of instructions: never mix them (user, 26 Dec 2026)
"We are making videos for two separate channels, one is English and one is Hindi ... if I have given some instruction for my Hindi channel for the video, please save them separately, don't mix them with English channel instructions."
- **Hindi (Small Tales):** `channels/hindi/`. **English (Story Not Heard):** `channels/english/`. In each: `RULES.md` (instructions), `NOTES.md` (feedback, verdicts, YouTube results), `STATUS.md` (last Short, what is running).
- **Know the channel first.** The video's language names it (Standing Order 14; a Hindi Short's folder has `lang.txt`). Read the shared files and that channel's folder. Do not read the other folder for rules, and never apply its rules.
- **Save where it was said.** An instruction given while working on a Hindi video goes into `channels/hindi/`, on an English video into `channels/english/`, even when it sounds general. Never copy it into the other folder or into this file by yourself.
- **This file is for both channels.** Add a rule here only when the user says it is for both. If a new instruction would clearly help the other channel too, ask in one line; until they say yes, it stays with its own channel.
- **When a channel rule and a rule here disagree,** the channel rule wins for that channel.
- **Confirmed for both channels** (user, 26 Dec 2026: "Keep for both channels"): rules 15 (hands), 16 (real steps), 20 (3D falls), 25 (new place and people), 26 (furnished rooms, real sitting) and 27 (steady camera), although they were first said on Hindi videos.

## 30. One chat, one video: running chats never read each other (user, 26 Dec 2026)
"When I start making videos in multiple chats, the running chats read the instructions from one another, which is a point of confusion. We need to prevent this." The user approved these rules ("push this rule now").
- **One chat makes one video.** Work only in `videos/<your slug>/`. Never open, use, change or report on a video on the "Being made in other chats" list in a channel's `STATUS.md`. Finished videos may be read as examples.
- **Claim it first.** Once the user has named the video, add one line to that list (title, folder, your branch, date) and push only that line to `main`. If the video is already listed under another branch, ask the user before touching it.
- **Progress stays private until the video is finished.** Approvals, verdicts on boards, build notes, fixes and instructions go into your video's own folder (`approved.md`, `BUILD.md`). Commit and push them often, to your own branch, not to `main`.
  Changes to `kit/`, `tools/`, `guide/` and the shared notes wait on your branch too.
- **Rules are read once, at the start,** from the latest `main`. After that do not fetch, pull or merge `main` until the video is finished, unless the user says "get the latest rules". Then take only the rule files
  (`STANDING_ORDERS.md` and your channel's `RULES.md`) and tell the user in a line or two what is new.
- **An instruction belongs to its video first.** Write it, in the user's words, in `approved.md` and follow it at once. When the video is finished, show the user a short numbered list of what they said and ask which to keep for the whole channel
  (or for both channels). Save only those, in the place Standing Order 29 names. If the user says "this is a rule" or "push this rule" earlier, save that rule to `main` straight away.
- **Finishing:** when the user calls the video finished, merge the latest `main` into your branch, check shared kit changes, then push to `main`: the video's folder, the kept rules, the feedback in `NOTES.md`, and in `STATUS.md` the line moved from the list to the finished films.
- **A chat that is not making a video** (rules, branding, results) pushes its change to `main` directly and leaves every running video alone.

## 31. The Inspector Engine (user, 26 Dec 2026). Approved and on `main` since 27 Dec 2026
Approved in the user's words: "All five videos are finished, push them to main And also approve this inspector engine. Everything is perfect." Two trial films and five English films came before that.
"I think build a fully automatic system, don't push it to main yet, make a separate branch out of it ... if it get success then we will merge it into main and we will add this at the top level of our main engine that we will call the Inspector engine." And: "check every video that we have made so far, separate for English videos and separate for Hindi videos, based on the QAs, based on the instructions on every video that I fed you."
- **Only for films started by it** (`inspector/PARENT.md`): the user picks the topics and records the voices. Consent to render (§1), the storyboard and board stops, "cloud or PC?" (§7, always cloud) and sound (§11, always) count as answered. The claim on `main` in §30 is not made.
- **In place of the user's stops:** four gates, each judged by an Inspector that did not make the film. No gate, no next step.
- **No draft render, one go (user, 27 Dec 2026):** "From now on we need to implement this new plan. Save it for the QA checker. We don't need to draft render anything." A strict storyboard, the one-go check (`inspector/onego.mjs`), one full inspection, one full render; later repairs render only the parts they touch. This replaces the draft-first habit for this engine's films.
- Every other rule here stands, and so does every rule of the video's own channel. Films made the normal way keep all their stops.

## 32. Hindi and English never mix, and only code goes to GitHub: hard rule with a lock (user, 27 Dec 2026)
"I don't want the finished video files to be on GitHub, just their codes. So for future, we can see them and reuse the codes." And: "keep the Hindi videos separately and English videos separately, and their instructions also separately. Don't mix match anything. Just hard code this rule. Never do this."
- **Films:** a Hindi film's folder holds `lang.txt` with `hi`; every other film is English. `python3 tools/channels.py list` shows both sides. One film, one channel, for ever.
- **Instructions:** English in `channels/english/`, `inspector/english.md`, `inspector/calm/english.json`, `inspector/MEASURED-english.md`; Hindi in the files of the same names for Hindi, `guide/hindi.md` and `guide/horror*.md`. Read, apply and write only the side of the film you are making. A batch is all one language.
- **Reusing code:** start from finished films of the same channel. What both may use is the shared engine: `kit/`, `tools/`, the shared pages of `guide/` and `inspector/`.
- **Every finished film is saved on `main` as code:** script, voice, storyboard, scene files, sound lists, `publish.md`, inspections. Never the film file; the user gets that in the chat.
- **The lock:** `tools/channels.py` runs before every commit (`tools/hooks/`, switched on by `npm install` and `inspector/setup.sh`). It stops a commit that touches both channels and any new film file. Never go round it (`--no-verify`, `git add -f`); make two commits. Before a push to `main`: `python3 tools/channels.py all`.

## 33. Always answer the user in English: hard rule (user, 31 Dec 2026)
The user, in Hindi, translated: "I have already said it 100 times: whether I talk to you in Hindi, in Urdu, in any language I like, your answer must always come in English. ... Make this a rule."
- **Every word addressed to the user is in English:** replies, questions, choices and buttons, recaps, notices while working, file captions, plans. No Hindi "yes" or greeting either.
- It does not depend on the language of their message, and it beats any general instruction to answer in the user's own language.
- **What stays in the film's language:** the script, captions, signs and spoken lines of a Hindi film (Devanagari, `channels/hindi/RULES.md` 14). When a Hindi line is quoted in a reply, the sentence round it is English.
- **What went wrong:** the rule stood only in `guide/hindi.md`; the agent had read it and still answered a Hindi message in Hindi.

## 34. Ask which type of video, before anything else (user, 1 Jan 2027)
The user, in Hindi, translated: "whenever I come to make a new video, ask me which type of video I want to make: horror, Hindi, vertical video as a Short, or in the long format, or an English video. Save the pipeline of this."
- **The first question of every new video,** with buttons: Hindi horror Short (vertical) · Hindi horror long film (horizontal) · English video. Wording and where each one leads: `START_HERE.md`, section 2a.
- Not asked again when the user has already named the type. It includes the questions of §14 and §24.
- Each type has its own pipeline, and they do not mix: Shorts `SKILL.md`; the long film `channels/hindi/long/README.md` (Hindi only). A long English film does not exist yet: if it is asked for, say so and plan it with the user.
