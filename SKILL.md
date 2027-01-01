---
name: 3d-cutout-shorts
description: Make a vertical animated story Short (1080x1920, 30 fps) where flat 2D card characters act in a code-built 3D world under a camera that never stops, rendered with three.js in headless Chrome. Starts with a script generator (recreate the user's script, or find and validate a true idea) that writes in the house storytelling style of the reference channel, then a voice, a storyboard, the build, a per-shot check and the render. Use when asked to make, continue or fix a 3D cutout Short.
---

# 3D cutout Shorts

**FIRST, before anything else in any chat: read [START_HERE.md](START_HERE.md) and every file it lists** (what we did last
time, the latest instructions, the mistakes not to repeat). Start your first reply with its three lines.

**This page is the workflow of a Short.** If the user has not named the type of video, ask first ([Standing Orders §34](STANDING_ORDERS.md)); a long Hindi horror film follows [channels/hindi/long/README.md](channels/hindi/long/README.md).

**One chat, one video:** other chats may be making other videos; never read or use theirs, and keep this one's progress and instructions in its own folder on your own branch until it is finished ([Standing Orders §30](STANDING_ORDERS.md)).

**Two channels, separate instructions, never mixed:** Hindi (Small Tales) in `channels/hindi/`, English (Story Not Heard) in `channels/english/`. Read the one this video is for and save new instructions there ([Standing Orders §29](STANDING_ORDERS.md)).

**Read [Standing Orders](STANDING_ORDERS.md) first, before anything else, for every new Short and every revision.** They are the user's
standing instructions: never render without the user's consent; full QA before showing anything (save usage); keep the Ghost Army
detail level; camera moves land on the voice's words and are quicker; one continuous camera travels the script's geography (no hard cuts,
glides or flash/fade transitions); voice, captions, pictures and lips match exactly; feet on the ground, no swinging, real steps (no gliding).

Everything runs from this folder with Node. Each Short lives in `videos/<slug>/` (script, words, storyboard, props,
scene). When `videos/` already holds a finished Short, read its `scene.js` before writing one; `guide/scene.md` covers
the same ground when it doesn't.

Stop for the user's OK at the four stops marked **STOP** (route 1 of the script generator skips STOP 1). Between stops, keep going without asking.

Read [Director Notes](DIRECTOR_NOTES.md) and [Render Preferences](RENDER_PREFERENCES.md) at the start of every new Short and every revision. Apply the standing approvals when planning the storyboard, building the scenes, and reviewing the shots, including [the expressions, impacts, and sound-effects checkpoint](DIRECTOR_NOTES.md#the-tree-beside-the-road-checkpoint).

## 0. Set up (once per computer)
When the user asks to set the skill up, run from this folder:
```bash
npm install
npm run setup
```
Setup downloads Chrome's headless shell, checks it draws on the graphics chip and checks ffmpeg (about a minute). When it
prints "Setup done", tell the user in one line that the skill is ready and what to ask for next ("ask me for a 3D cutout
Short about a true story"). Needs Node.js 22.12 or later; if `node` is missing, point them to nodejs.org.

## 1. Story and script: the script generator
Every new Short starts with [the script generator](SCRIPT_GENERATOR.md). First ask **"Hindi or English?"** ([Standing Orders §14](STANDING_ORDERS.md)), then one question with two choices, and wait:
1. **"I already have a script"**: they paste it; you check its facts (two independent sources each) and recreate it in the house
   storytelling style, keeping their facts and must-keep lines.
2. **"Find an idea for me"**: you search for true, little-known "clever or odd act, mocked, proven right" stories, validate each (true
   with two sources, little known, visual, a contest, a real number, fits 60 s), score them, and give a numbered list of 6–8 with titles
   and sources. **STOP 1:** the user picks a number.
Then write the script to the house beats (hook, reaction, quoted mockery, calm hero, "You see" stakes, running gag, first test, the big
moment, rival fails, hero succeeds, "You see" real fact, "It's like" picture, why it matters, payoff with the gag in the last line):
190–245 words (55–70 s read fast, about 210 words a minute), one sentence per line, none over 28 words, present tense, characters as
roles, every line drawable. Write five titles in the house patterns ("Why ___", "How ___", "The ___ That/Who ___") and save the pick
as `title.txt`; save the sources as `sources.md`. Run `node tools/script-check.mjs videos/<slug>` and fix every FAIL.
**STOP 2:** show the title and alternatives, the script, the check result and the sources. When the user approves the script (or pastes
their own version as approved), save that text to `script.txt` exactly as given and use it word for word from then on.

## 3. Voice
**Hindi Short:** follow [guide/hindi.md](guide/hindi.md) for this step.
- **Free:** open Google AI Studio's speech page (aistudio.google.com, "Generate speech"), paste the script, pick a voice,
  set the style line to "excited storyteller, fast, no pauses", generate, and download the WAV. Save it as
  `videos/<slug>/vo.wav`.
- **Paid:** ElevenLabs (elevenlabs.io): paste the script into Text to Speech, choose a voice, speed 1.1–1.2, download the
  MP3 and save it as `videos/<slug>/vo.mp3`.
- When the user says the voice is in, find `vo.wav`, `vo.mp3` or `vo.m4a` in the Short's folder and time the words
  (every cut lands on a word):
  ```bash
  node tools/words.mjs videos/<slug> --align
  ```
  This writes `words.json` and `words.js` and prints every word with its index and time. **Prefer speech recognition when
  it can be installed** (`pip install faster-whisper`, then `python3 tools/asr_words.py videos/<slug>`): it times every word
  from what it hears and reports any place the take differs from `script.txt` (a re-recorded old script, a skipped line).
  `--align` guesses from pauses and fails when pauses are short or the take doesn't match the script.
- **Tightening a take** (the user wants the reference channel's energy or a shorter Short): cut pauses to a breath (about
  0.1 s between sentences, 0.05 s inside them, short fades at each cut), then speed the speech with a pitch-keeping stretch
  (ffmpeg `rubberband`) **only up to about 1.05×**: the user found 1.19–1.21× robotic. Get the pace from the voice generator instead (a faster voice, a "fast, energetic" style line, ElevenLabs speed 1.1–1.2), keep about 0.15 s of breath between sentences,, level to −14 LUFS with peaks under −1 dB,
  and time the words on the finished file. When a take reads extra lines, cut them out at the quietest point between words
  (the recognizer's word times say where) rather than asking for a new take. When whisper.cpp is on the
  computer, `whisper-cli -m <model> -ojf -f vo.wav` then `node tools/words.mjs videos/<slug> --whisper vo.wav.json` gives
  timings to the word.

## 4. Storyboard
Write `videos/<slug>/storyboard.md` as a table, one row per shot (14–18 shots for a minute): the word index it starts on,
the line, the place, who is in it and what they do, and the camera move. Rules:
- every shot cuts on a story word and makes the action on that line visible. For each scene, note what prompts the character to act, what they do, and the result or reaction that carries the story forward. See [the railroad remake checkpoint](DIRECTOR_NOTES.md#railroad-remake-checkpoint);
- places and angles change at every cut (eye, low, high, top; wide, full, medium, close);
- the camera never stops: a settled first frame, one eased move of 0.6–2 s, a slow drift on holds; 15–20 moves a minute;
- mark the reaction for each visible character and the expected sound cue for each action that needs one. Give each important impact an angle that shows contact and a visible consequence;
- the taunt object and the cartoon damage are on screen when the line says them.
**STOP 3:** the user approves the storyboard. Then build (§5) and make the board (§6) without asking.

## 5. Build
- Props and sets for the story go in `videos/<slug>/props.js`, built from three.js primitives and the kit's helpers
  (`latticeTower`, `strut`, `makePoster`, `paintedTexture`, `roundedBox`, `merge`). Effects come from `kit/fx.js`:
  `puffCloud` (steam, smoke), `soundRings`, `soundBand` (a glowing band of sound round a ringing rocket), `flame`, `falling` (tiles, sparks), `bubbles`; call `animateFx(world)` once
  per shot.
- Dress every character for their job and period with the costume pack (tall hats, mustaches, beards, glasses, badges, aprons, armour) and use the acting faces and marks (`furious` with glowing eyes and a red flush, `worried`, `laugh`, sweat drops). Prefer the textured sets (`buildOffice`, `buildMine`, `buildShipDeck`) and the nature helpers (`realTree`, `grassTufts`, `cloudSprites`) over bare primitives; depth of field is on by default. All of it is listed in `guide/scene.md`.
- `videos/<slug>/scene.js` lists the shots with `onWords(WORDS, [...])` and exports `film(...)`. Characters are `Card`s
  (`guide/scene.md` lists looks, poses, faces and props in hands); cameras come from `frameShot` and `keyedCamera`.
- Follow the [character motion guidance](guide/scene.md#character-motion) for walking, running, turning, and bending. Animate alternating footfalls with matched travel and distinct poses through the action. Use the pose, gaze, and prop contact that the situation calls for.
- Create the sound effects from the picture cues. Keep the supplied narration available as its own track, place impact transients on their contact frames, and prepare a final mix with clear narration.
- **A ready-made hero prop (a glTF model):** when the user gives you a downloaded `.glb` (from Sketchfab: filter
  "Downloadable", licence CC BY or CC0; or Poly Pizza, or another library) and names the shot, do all of this without
  asking:
  1. Move it into `models/` with a short name (`models/space-shuttle.glb`) and read it:
     `node tools/model-info.mjs models/space-shuttle.glb` prints the title, author, licence and link Sketchfab writes
     into the file, its triangles (keep under about 100k) and its bounds.
  2. Add it to `models/LICENSES.md`: title, author, link, licence, the shot it is in, and the credit line for the video
     description, e.g. `Space Shuttle by Zoe XR [CC-BY] via Poly Pizza (https://poly.pizza/m/6YCLC70Z14h)`. CC BY needs
     the credit; CC0 doesn't, credit it anyway. Tell the user the credit line in one line.
  3. Load it once at the top of `scene.js` with the kit's loader, scaled to metres (a card is 1.75 m tall) and turned to
     face the camera's side; `turn` is in radians about the vertical:
     ```js
     const SHUTTLE = await loadModel('/models/space-shuttle.glb', { height: 20, turn: Math.PI });
     ```
     In the shot's `build()`, `SHUTTLE()` gives a fresh copy standing on y = 0 that takes the kit's light and shadows;
     add it to the scene or in place of the code-built prop (`group.clear(); group.add(SHUTTLE())`). Anything placed on
     the model (flames, smoke) uses `copy.userData.toWorld([x, y, z])` to turn the model's own coordinates into metres.
  4. Check that shot with `--stills` (§6): the model faces the right way, sits on its stand and reads at a glance; turn,
     scale or thin the smoke in front of it until it does.

## 6. Check every shot against the storyboard
```bash
node tools/render.mjs videos/<slug> --board
```
This renders one frame in the middle of every shot into `out/board.jpg` and writes `out/board_checks.txt` (heads cut by
the frame edge, faces under the caption band, early camera moves). Open the sheet and compare each panel with its
storyboard row: the right place, the right person doing the right thing, the prop visible, the face clear of the
caption. Look closer at any shot with `--stills 12.5,13.0`. Fix `scene.js` and run the board again until every panel
matches its row.

**Required story and motion checkpoint.** Review the scene beats and watch representative movement in playback
before asking for board approval. Each scene should show a clear action and its result. Check for alternating steps,
planted feet, a settled stop, and knees and hips bending when a character reaches or looks down. If a character
glides, rocks in place through the action, or leaves the story beat unclear, fix that moment and review it again.
For every prop pickup, strike, and collision, step through each frame at delivery frame rate and record the grip,
contact, and release or recovery frames in the shot check. Review the frame-to-frame spacing, character expressions,
and effects timing. Play the corrected sequence with sound and check that the visible contact and its sound land together.

**Required shadow checkpoint.** Apply the [shadow checkpoint](RENDER_PREFERENCES.md#required-shadow-checkpoint)
on the delivery renderer before showing boards or stills and before starting a full video render. Verify the
character casts shadows and receives shadows from occluders, and check that the feet are grounded and each shadow
agrees with its light source. If anything fails, fix it and inspect a new frame before proceeding. Apply this check
to still-only requests as well. Then apply the [face shading checkpoint](RENDER_PREFERENCES.md#required-face-shading-checkpoint): crop every visible face at full resolution and confirm it shades as one smooth rounded head, with no crease from the chin, no flat patch, no hard split and nothing crossing it. Use the approved [environment studies checkpoint](DIRECTOR_NOTES.md#environment-studies-checkpoint)
as the quality reference for texture and realism.

**QA by arithmetic first** (Standing Orders §10): `node tools/qa.mjs videos/<slug>` until every beat passes, then `lock` them. It also traces the whole camera path (`node tools/qa.mjs camera videos/<slug>`): a camera that bobs up and down FAILS, and a film that fails is not shown or rendered (Standing Order 27).

**STOP 4:** show the user the board (`out/board.jpg`) and say in one line what each check found. Wait. When the user
asks for a change in plain words ("add a few fish swimming past the boss in the fish tank shot"), make it in `scene.js`
or `props.js`, run the board again and show it again. Render only when the user says so ("Render it").

## 6b. Sound (only when the user asks): music + sound effects
After the picture is locked: [guide/audio.md](guide/audio.md). Declare `sound()` cues and a tension curve in the scene, extract them, mix with `tools/audio/mix.py`, pass its numbers, mux onto the rendered video.

## 7. Render (after the user's OK at STOP 4)
**First ask: render on the cloud or on the user's PC?** ([Standing Orders §7](STANDING_ORDERS.md)). Wait for the answer.
```bash
node tools/render.mjs videos/<slug> --video
```
Writes `videos/<slug>/out/<slug>.mp4` (1080x1920, 30 fps, H.264, audio in AAC). Motion blur uses `--blur off`,
`standard` (the default, 4 sub-frames), or `best` (8). `--from 20 --to 26` renders a part. Mux the final narration and
sound-effects mix into the MP4 and review the whole export with sound. Confirm the dialogue stays clear and that the
effects land on their approved picture cues.
