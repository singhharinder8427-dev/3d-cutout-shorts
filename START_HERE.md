# START HERE: read this before anything else

**Always answer the user in English, whatever language they write in (Standing Order 33).** Replies, questions, buttons and recaps too. The user has said this many times.

**Rule (user, 20 Dec 2026): before you plan, research, write a script, storyboard, build, animate, render or even answer a
question about a Short, read the instructions below.** No exceptions, every chat, every task, every revision. The point: you
know what we did last time, what the latest instructions are, and what must not be repeated.

## Inspector Engine (approved by the user, 27 Dec 2026)
Several Shorts made side by side without stops, each checked by a separate Inspector: `inspector/README.md`. Only when the user asks for it, or when your first message says you belong to it. Its own files say which parts of this page they replace.

## 0. Which channel? (user, 26 Dec 2026, Standing Order 29)
There are two channels with **separate instructions. Never mix them.** The language of the video names the channel; if it is not known yet, ask (section 2a).

| | Hindi: **Small Tales** | English: **Story Not Heard** |
|---|---|---|
| Rules for this channel only | `channels/hindi/RULES.md` | `channels/english/RULES.md` |
| Last Short, what is running | `channels/hindi/STATUS.md` | `channels/english/STATUS.md` |
| Feedback, verdicts, YouTube results | `channels/hindi/NOTES.md` | `channels/english/NOTES.md` |
| Look, name, about text | `brand/small-tales/README.md` | `brand/README.md` |

An instruction the user gives on a Hindi video is saved in `channels/hindi/`, on an English video in `channels/english/`. All other files are shared by both.
(Until 26 Dec 2026 the status and the feedback were in this file and in `DIRECTOR_NOTES.md`. If your branch still has them there, move your lines into the channel's folder when you merge.)

## 0a. One chat, one video (user, 26 Dec 2026, Standing Order 30)
Other chats may be making other videos right now. Work only on yours: claim it in the channel's `STATUS.md`, keep its progress and the user's instructions in its own folder on your own branch, and do not pull `main` again until it is finished
or the user says "get the latest rules". Never use anything from a video on the "Being made in other chats" list.

## 1. Read, in this order (all of them, in full)
1. This file (`START_HERE.md`): the channel, the latest shared rules, the don't-repeat list.
2. `STANDING_ORDERS.md`: the user's standing instructions for both channels (they override everything else, except a rule of the video's own channel).
3. **The channel's folder:** `RULES.md`, `STATUS.md`, `NOTES.md` in `channels/hindi/` or `channels/english/`. Only the one for this video. Then `DIRECTOR_NOTES.md`: approved looks and build lessons for both.
4. `RENDER_PREFERENCES.md`: the shadow and face checkpoints.
5. `SKILL.md`: the workflow and its STOP points; `SCRIPT_GENERATOR.md` when a new script is needed.
6. The newest **finished** Short's folder in `videos/` (named in the channel's `STATUS.md`): its `storyboard.md`, `approved.md` and `scene.js`.

## 2. Prove it in your first reply
Your first reply in a chat starts with three short lines before anything else:
- **Last Short:** the last one on this channel, its title and what the user said about it. (Channel not known yet: one for each.)
- **Latest rules:** the newest standing orders and this channel's newest rules (by number).
- **Won't repeat:** the items from the list below that matter for this task.
If you cannot list them, you have not read the files: go back to step 1.

## 2a. Ask which type of video (user, 1 Jan 2027, Standing Order 34)
**Whenever the user comes for a new video and has not said which type, ask this first, with buttons, in English, and wait:** "What type of video do you want to make?"
1. **Hindi horror Short** (vertical, Small Tales): `SKILL.md` + `channels/hindi/`. Ideas: `guide/story_bank_himachal.md`, or Part 2 of the Manali tent story (`videos/manali-tent-2/CHECKPOINT.md`).
2. **Hindi horror long film** (horizontal, about 15 min, Small Tales): **`channels/hindi/long/README.md`** + `channels/hindi/`.
3. **English video** (vertical Short, Story Not Heard): `SKILL.md` + `channels/english/`.
A Hindi Short that is not horror, or several Shorts at once (Inspector Engine), can be typed as another answer. The choice also answers "Hindi or English?" (Standing Order 14). If the user has already said it, do not ask again.
**Before offering any idea run `bash tools/made.sh`** (every video on every branch; user, 27 Dec 2026: ideas already made were offered again).

## 4. The latest rules for both channels (newest first; full text in `STANDING_ORDERS.md`)
- **34 (1 Jan 2027): ask which type of video first:** Hindi horror Short, Hindi horror long film, or English video (section 2a).
- **33 (31 Dec 2026): always answer the user in English,** even when they write in Hindi, Urdu, Punjabi or anything else.
- **32 (27 Dec 2026): Hindi and English never mix, and only code goes to GitHub.** Films and instructions stay on their own side; `tools/channels.py` stops a commit that breaks this.
- **30 (26 Dec 2026): one chat, one video.** Running chats never read each other; progress and new instructions stay with the video until it is finished.
- **29 (26 Dec 2026): two channels, two sets of instructions.** Hindi ones in `channels/hindi/`, English ones in `channels/english/`. Never mix them.
- **28 (26 Dec 2026): the loud thing on screen must be heard.** A machine's arrival and its wind are sound events: heard first, swelling, loudest over the lens. Passing audio numbers do not prove it.
- **27 (26 Dec 2026): the camera never bobs up and down.** One smooth continuous shot. `node tools/qa.mjs camera videos/<slug>` must pass before a board is shown and before any render.
- **26 (26 Dec 2026): rooms are lived in, and people really sit** on their chairs.
- **25 (25 Dec 2026): new setting and new people** for every Short.
- **§14 Ask "Hindi or English?" before making any video:** the first question of every new Short, before ideas or a script. Never assume.
- **§13 Characters feel things:** everyone on screen, background people too, shouts, cries, laughs or panics for a reason. No one just stands and watches.
- **§12 Finish every effect:** contact, reaction, aftermath. Water splashes, foams and runs off; fire is put out by someone and leaves smoke.
- **§11 Sound engine:** music from a tension curve + sound effects on picture cues (`guide/audio.md`). First used on Iceland (22 Dec 2026); use only when the user asks.
- **§10 QA by arithmetic + locks:** `node tools/qa.mjs`; measure with numbers, lock passing beats, never edit a locked beat.
- **§9 Read the instructions first:** this file and everything it lists, before any work, every chat.
- **§8 Action from frame 0:** the opening is already moving, with a clear action and no holds in the first 4 seconds.
  QA frames at 0, 1, 2, 3 and 4 s must each show visible action.
- **§7 Ask "render on the cloud or on your PC?"** before every video render; never start until answered.
- **§4c Sync:** voice clear to the end, captions = the exact spoken words, every beat's picture matches its words, lip sync.
- **§4b One continuous camera:** the camera travels the script's geography; no hard cuts, glides, flashes or fades.
- **§1–2 Consent and QA:** never render anything without the user's OK; full QA before showing anything.

## 5. Don't repeat (mistakes already made and flagged)
- **Giving the twist away early** (The Cradle, 26 Dec 2026, caught in the draft): mother and the baby were visible behind the boy 5 s before she answers. Before a reveal, look at every frame of the draft for the answer.
- **Judging motion and signs from small stills** (Cow magnets, 26 Dec 2026, caught before delivery): a tongue stayed out, a man jumped sideways in one frame, a poster line ran off its edges, nostrils were saw-toothed. Watch a half-size draft in motion before the full render, then read every sign and closest close-up at full size.
- **People stuck in things** (The House Is Full, 26 Dec 2026): a family in a closed car read as heads stuck in a box, and a test then found a saree in a trunk and a door swinging through a boy. `tools/qa.mjs` passed all of it. Run `stuck.mjs` (`videos/house-is-full/`) before the board.
- **People leaving backwards** (Grandmother's Plate, 26 Dec 2026): the family walked out of the gate facing the lens. Anyone who walks away is seen from behind, background people too. The only flaw the user named in that film.
- **A hero sound nobody hears** (cherry helicopter, 26 Dec 2026): the helicopter and its wind were 15 to 20 dB under the voice as it arrived. The only flaw the user named in that film.
- **Crossed animal legs** (Elephant fence, 26 Dec 2026): a walking elephant's feet were planted on the wrong side, so its legs crossed in every scene; the user saw it on the board. Look at every walking animal from the front and the back, and assert in QA that each foot is on its own side.
- **Adding steps to the workflow** (Elephant fence, 26 Dec 2026): after the script is approved, hand the script over and wait for the user's voice take. No extra tests or renders in between; follow `SKILL.md` in order.
- **Camera jitter** (The Second Lamp, 26 Dec 2026): an automatic camera placer changed height every 0.7 s. Few landings, placed by hand, one height through a scene. The user noticed it; the checks did not, because motion was judged from still pictures.
- Empty rooms; a person pushed through a chair instead of sitting on it (The Second Lamp, first board).
- **Trusting passing QA numbers at the joins** (Empty Crossroads): every beat passed while a thumb, broken glass and a car popped in or out. Render the last
  frame before and the first after every join and look at them. Turns above about 400 degrees per second read as cuts.
- **Leaving the last joke too soon:** hold the final picture about 0.4 s after the last word before swinging back to frame 0.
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
- **Pops at the joins between beats** (Iceland): flames, steam, spray, people and props that exist in one beat and not in the next vanish in one frame.
  Put anything visible at a join in both beats, on film time (`s.from + t`), and compare the last frame before and the first after every join.
- **Snap pushes** (jet tank): a push squeezed into 4-5 frames reads as a jump. Give a push 0.3 s or more and a whip 0.2 s or more; never shorten a move to get past a QA sample.
- **Something behind the subject that undoes the story** (jet tank): a far fire lined up behind the pipe made the fire look as if it had never gone out.
- **Double swings:** a whip that lands on someone, then whips past them. Give a move one direction: speed up into one via point, slow down out of it.
- **The lens through water, roofs or flying debris.** Check transit paths too, not only the held shots.
- **Half-grey faces and shadows detached from the feet:** keep the approved face lighting and shadow settings.

## 6. After every Short (keep this file current)
While a Short is being made, everything stays in its own folder on its own branch (Standing Order 30). When it is finished, ask the user which instructions to keep, then save them in **that video's channel folder**: `STATUS.md` (the last Short), `NOTES.md` (the dated feedback), `RULES.md` (a new instruction).
Craft mistakes any film could make go in section 5 here, technical build lessons in `DIRECTOR_NOTES.md`; a rule goes into `STANDING_ORDERS.md` only when the user says it is for both channels. Then commit and push
to `main`. The next agent depends on this file being current.
