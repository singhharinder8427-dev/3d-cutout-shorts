# Director Notes

## Standing approval rule

Carry the user's approved creative and production rules into every future Short made with this kit until the user changes them. Record new approvals here and read them before planning, building, or reviewing a Short. Save approvals of individual scripts, shots, and edits with their project. Follow the user's latest direction about editing, generating stills, or rendering. A request to save a rule is a notes update.

## Environment studies checkpoint

The user approved the detail, texturing, and environmental realism of all five studies in [Environment Studies](guide/visual-references/environment-studies.jpg). The rain-soaked street, jungle ruin, snowy mountain hut, sandstone canyon, and moonlit fishing dock are the standing quality reference. Preserve the close-up surface detail, differences in roughness and reflection, believable depth, and lighting palettes specific to each place.

The user flagged the shadows again. Treat the [required shadow checkpoint](RENDER_PREFERENCES.md#required-shadow-checkpoint) as a condition of delivery. Pay particular attention to shadows falling onto the subject and shadows cast by the subject and props from the light that visibly drives the shot.

The studies' local point lights illuminated the set without shadow maps. In lantern and streetlamp shots, verify that the visible pool of light produces its own occlusion and that the card material responds to that light's shadows. A separate directional shadow can still appear even when the local light fails this check.

## Face shading approval (20 Dec 2026)

The user approved the fix for uneven face shading and asked to keep it as a standing rule. Apply the [face shading checkpoint](RENDER_PREFERENCES.md#required-face-shading-checkpoint) on every Short alongside the shadow checkpoint: heads shaded as their own sphere, a soft terminator, nothing crossing a face, and a full-resolution face crop checked before stills or a video render.

## Face lighting approval (20 Dec 2026)

The user approved the evenly lit faces: the middle of every face lit, only a light lavender shade at the far edge, no half-grey face (`LIT.card.bias` 0.55, `shadowLum` 0.74, shade colour `#d9ddf2`), together with the head-as-sphere shading and the character shadows that start at the feet with both legs. Keep these on every Short; see the [face shading checkpoint](RENDER_PREFERENCES.md#required-face-shading-checkpoint) and the [shadow checkpoint](RENDER_PREFERENCES.md#required-shadow-checkpoint).

## House camera style (20 Dec 2026)

The user chose the camera style measured from the reference channel's genre for every Short: the camera never stops (drift and a slight handheld wobble between 15–20 eased moves a minute); most changes of place are hidden inside a fast, motivated move (a push into something that fills the frame, a ride on a moving object, a match on a shape, a whip with motion blur) so the story feels carried by one camera; a few quick hard cuts where a hidden move would feel forced. Every new place lands on its story word. Write the storyboard with a "move into the next beat" column; the audit's `early-move` flags at hidden joins are expected.

## Voice tightening (20 Dec 2026)

The user found voice-overs sped up 1.19–1.21× after recording "so robotic". Never speed a take up by more than about 1.05×. Get the reference channel's fast energy from the voice generator itself, cut only the long pauses (keep about 0.15 s of breath between sentences), and if a take is too long for the target length, ask for a faster take or a shorter script instead of stretching it.

## Reference channel: Ricks Clips (studied 20 Dec 2026)

The user named Ricks Clips (@RicksClips3000, about 249K subscribers) as their inspiration. Its most-viewed Shorts (about 4M median, up to 36M) use this same card-in-3D-world style with one-word captions. Carry forward what it does well:
- **Titles:** 4–8 plain words in three patterns: "Why ___" (Why Sailors Carried Storm Oil), "How ___" (How Mine Salting Worked), "The ___ That/Who ___" (The Burglar Who Only Moved Furniture). Never give the answer away in the title.
- **Topics:** clever tricks and loopholes from history, odd jobs, psychology and odds, everyday "why is it like this" engineering.
- **Look:** every character dressed for their job and period; sweat drops, a red flush and glowing eyes for big reactions; detailed, warmly lit interiors with many props; soft background blur behind sharp characters; close, often low, wide-angle framing with a foreground object at the frame edge.
Make original stories and staging; never copy a video's script, shots or characters.

## Direct every narration line as a scene

For every line, decide **what the viewer sees happening, what changes during the line, and which word makes that change land.** Start with what the audience needs to understand or feel. Stage a visible action, discovery, reaction, or consequence that makes the line work even with the sound off. For exposition, find something the characters can do in the physical world to convey the idea.

In each storyboard row, record the narration cue, opening image, character or prop action, camera angle and move, and the reveal or reaction that takes us into the next beat. A shot can carry several lines when the action develops naturally. If the first idea feels generic, try a different point of view, prop interaction, or reaction and pick the one that tells the story most clearly.

- **Character and prop action.** Decide where the character is looking, what their hands are doing, and what changes in their posture or expression. Let props react to the action. On a discovery line, show the character noticing something, then reveal what caught their eye. When one character's reaction depends on another, frame both together where practical.
- **Camera and timing.** Choose the angle for what the viewer needs to notice. Start with a readable frame, then move with the action or to reveal new information. Use wide frames for geography and scale, close views for small physical changes, and holds to let a reaction register. Time those moves and gestures to the final voiceover.
- **World, color, and detail.** Give each location its own light and palette, with naturally vivid accents on the people and objects that carry the beat. Check cast shadows, foot contact, and readable faces. Place the richest texture where the camera looks closely. Give background characters purposeful activity at different depths while keeping the main action clear at phone size.
- **Story buildup.** Plant details that can matter later. Use repeated objects or angles to make a contrast easy to read. Build from setup through action to a visible consequence, and give the payoff enough screen time to register.
- **Reference study.** When the user supplies a clip, break down what happens on each spoken line, including the character's movement, prop action, camera angle and move, lighting, and what carries the viewer into the next shot. Use those observations to invent original staging for the new story.

## Railroad remake checkpoint

The user approved the finished railroad remake and called for richer storytelling inside scenes and more convincing character motion on future videos.

- **Use the railroad remake as a visual benchmark.** The user approved its textures, colors, locomotive build, sky, and canyon for making the world feel realistic and engaging. Carry forward the distinct surfaces on the steel, timber, and rock, the train's recognizable mechanical detail, and the contrast between the layered canyon and the sky. See the [approved railroad remake board](guide/visual-references/railroad-remake.jpg).
- **Build a story inside the scene.** Give the character a clear objective, show what prompts the action, and let the viewer see the response or consequence. Carry a look, prop, or decision into the next shot where it helps tell the story. For example, show a passenger read the headline, notice the other departure board, then take the first step out of the queue and turn for their companion. Stage this within the approved narration and let the decisive action read at phone size.
- **Animate the action through the pose.** Walks and runs need alternating steps, body weight moving from foot to foot, and starts and stops that land on the ground. Bends need a bend through the knees and hips, a clear reach or look, and a recovery where the situation calls for it. Standing gestures should come from the beat. Reserve whole-body rocking for a motivated reaction, such as bracing on a bumpy train.
- **Review movement in playback.** Watch travelling actions at normal speed and step through any doubtful foot plant or bend. Check against fixed set features to catch sliding, then confirm that the action and outcome read with the sound off.

## The Tree Beside the Road checkpoint

The user approved [The Tree Beside the Road](guide/visual-references/tree-beside-the-road.jpg) and its detailed tree, clouds, road surface, and gravel. Carry that detail into future outdoor sets. Add visible patches of naturally green grass or tufts where the setting supports them, such as the verge and around the tree, and let the gravel and road edges remain distinct.

- **Direct expressions for the whole cast.** Give every visible character an expression that fits their role and a readable reaction when the action affects them. Use eyes, brows, mouth, gaze, and posture together. When a character gets visibly furious, as the sheriff does after the crash, key a red flush on the face with the angry expression and carry it through the beat.
- **Show impacts and their consequences.** For a car hitting a tree, frame the bumper and trunk together. Show the approach, the actual contact, a jolt or change in the car's movement, and a visible response such as the trunk or sign shaking. Place the impact sound on the contact frame. Use the same approach for other story-critical hits.
- **Create the complete sound-effects track.** The user provides the narration. Create the effects needed for the scene, such as tires on gravel, a car impact, doors, footsteps, tool handling, and chopping. Cue them to the actual action frames and mix them under the narration, with enough presence for the action to register. Check the export for sync and clear narration.
- **Review pickups and strikes frame by frame.** For the axe pickup, make the eyes lead the reach, bend through the knees and hips, close the hand on the handle before the lift, and keep the hand and handle together until release. For the chop, show the windup, acceleration, blade contact with the trunk, recoil, and follow-through. Check every frame of these actions at delivery frame rate for slipping, clipping, sudden jumps, and uneven spacing. Review at normal speed after correcting problems. Keep the approach and recovery smooth and the strike sharp. See [character motion](guide/scene.md#character-motion).

## Examples from the railroad breakdown

- **“The boss sees the gap.”** Follow the boss's eyes and bend down with him. Get to rail height so the audience discovers the gap at the same moment. Hold enough of the two characters in frame for his anger and the engineer's composure to play against each other.
- **“Without a sound … clickety-clack.”** Put a steady cup in the quiet carriage, then show a cup jump and a passenger brace in the rough carriage. The same everyday action makes the difference immediately visible.
- **“By July, barely a sheet of paper.”** Return to the same marked joint. Let the engineer's hand slide the paper into it on the spoken cue. The familiar angle lets viewers see how much the opening has changed.
- **“The track kicks sideways.”** Set up the straight rail and approaching train, show the rail move on “sideways,” then land on a consequence or a witness's reaction.

## Ghost Army feedback (20 Dec 2026)
- **Praised, keep in every Short:** the detail of the 3D scenes: sky, clouds, grass, trees, the tank, the characters, the river.
- **Rules added** (full text in `STANDING_ORDERS.md`): never render without consent; full QA before showing anything to save usage;
  camera moves must land on the voice-over's words and be quicker; characters' feet must stay on the ground, no pendulum swinging
  (`motion.rock` and `motion.bob` off), walks must step like real people, never glide.
- **Push next time:** tighter camera-to-voice sync and real step cycles for every walk.
- **Camera continuity (20 Dec 2026, user):** the moves and transitions were smooth, but the film did not yet feel like one
  continuous camera. Minimise glide-like joins, hard cuts and flash/fade effects. The camera must travel from place to place along
  the script's geography, as one unbroken journey (`STANDING_ORDERS.md` §4b). This supersedes the "three hard cuts" allowance
  in the House camera style note above.
- **Sync (20 Dec 2026, user):** in the Ghost Army's last ~10 s the narration ran fast and the pictures did not match it. Rules added
  (`STANDING_ORDERS.md` §4c): check the voice is clear to the end before building; captions match the exact spoken words; each beat's
  picture matches its words; speaking characters lip-sync to the word timings.
- **Render location (20 Dec 2026, user):** at the render step always ask "render on the cloud or on your PC?" before rendering (`STANDING_ORDERS.md` §7).

## Cow Eyes feedback (20 Dec 2026)
- **Results:** the user reports the previous Short in this style reached about 4,000 views, and a Short posted today about 1,000
  views in under 30 minutes. This method is working; keep it.
- **Praised, keep in every Short:** the overall video quality has improved a lot; the environments are good.
- **Flagged:** the animals (the lions especially) did not look realistic: they read like dummies. Future animals need real
  anatomy, proportions and texture (fur, muscle, faces), not tube legs and ball-cluster manes. The Cow Eyes video is uploaded as is.
- **Rule added (`STANDING_ORDERS.md` §8):** the first ~4 seconds of this Short and the last one felt static. Every Short opens
  on action and continuous motion from frame 0 to make the hook stronger.
- **Push next time:** an action-packed opening that moves from the first frame, and more realistic animals.


## Dutch Waterline build notes (20 Dec 2026)
- **User rule:** measure everything with maths and lock what is fixed so only broken things are regenerated (`STANDING_ORDERS.md` §10, `tools/qa.mjs`, `kit/qa.js`).
- **Learned:** a camera route must fit the world: a 55 m world made every "whip" a 90-450 m/s teleport; compressing the east side fixed all of them.
  Aim shots with `KH(pos, headPoint, frac, fov)` (head at a set height in the frame) instead of guessing look points. Keep scenery out of camera routes
  (`polder(w, { clear })`). Soldiers: plain tricorn (`hat: 'pirate', skull: false`). Horses: measure anatomy (`--anatomy`), keep coats desaturated (the grade pushes reds to neon).
- **Push next time:** more natural horse limbs and gait; richer opening action; check lip sync and captions with numbers too.

## Dutch Waterline feedback (21 Dec 2026)
- **Praised, keep in every Short:** "one camera carrying the story": the connected world and the camera route from beat to beat, the angles and
  shots, the detail. The user called it amazing and wrapped it up.
- **Keep:** the build order that got there: script, voice, storyboard route, a world small enough for real camera moves (no move over ~25 m/s
  average), `KH` head-aimed shots, `qa.mjs` per-beat measuring, locks, one eyeball pass at the end.
- **Flagged / still soft:** horses are stylised; no SFX or music yet; the last line must show its picture (the camera left the general on the
  last words in the first render; fixed and covered by a focus rule). Add numeric checks for lip sync and caption timing next time.
- **Push next time:** a sound-effects and music mix built from the picture cues; more natural animals; an action-packed opening again.

## Iceland lava build notes (22 Dec 2026)
- **Render in 10-second parts** (`--from/--to`) and look at each part while the rest renders: a strip at 6 frames per second shows the camera and the
  story, and pairs of frames around each beat join show pops. Collect every problem, fix them in one batch, then re-render only the changed stretches
  (compare old and new stills every 0.4 s to find them) and join by frame number. `--crf` sets the quality of the patches.
- **Joins:** effects shared by two beats live in one function on film time (`stormWave`, `streetFire`, `herringSteam` in `scene.js`).
- **Pull-backs work better than spins:** boat to merchant and merchant to professor both became clearer when the camera kept facing one way and backed off.
- **Frames must not depend on draw order:** anything that follows a held prop moves after the cards are posed (`after()` in `scene.js`). Test by drawing the
  same stills in two opposite orders.
- **The voice file can end before the film:** the render tools now pad it with silence; before, the loop shot at the end was cut.
- **Sound added on request:** score-style music that loops with the film, stops for the merchant's rant, the dying lights, the lava's stop and the flop;
  79 effects tied to words and picture moments. The user accepted the version with sound as finished, without changes (22 Dec 2026).
- **Push next time:** more camera movement in long held shots.

## Iceland lava feedback (22 Dec 2026)
- **The user's words:** "the video was a danger mind blowing master piece", "it is 99.99 perfect". Said about the version with music and sound effects.
- **Keep (the method behind it, not singled out by the user):** a true story with a mocker and a running gag (the merchant, his burnt hat, his herring); action from
  frame 0; one camera through one small world; the motion check on the rendered parts; the score-style music and effects tied to picture moments.
- **Praised by name:** the camera movement, the detailing on the boats, the lava mountain.
- **The missing 0.01 (the user):** "go an extra mile" on two effects.
  1. Water has no splash: the crew's jets end in a few dots on the lava, and the big pour from the pipe is cut off in a straight edge where it meets the ground.
  2. The merchant's hat fire goes out by itself: he should pat it out with his hand, and smoke should rise from the hat afterwards.
- **Added later the same day:** "make the character shout, cry, this way they look more alive rather than just side characters" (`STANDING_ORDERS.md` §13). In Iceland the crew
  and townspeople mostly held one worried or straining face; next time they shout, cry over the lost houses and argue.

## Pisa tower build notes (22 Dec 2026)
- **One timeline per person in film time** (`ACT` in `videos/pisa-tower/scene.js`: places, walks, poses, faces, hidden spans). Every beat reads the same table, so people cannot pop at a join.
  They can still pop inside a beat when they change place: render a pair of frames 0.04 s apart at every change of place and move the change to a moment when they are out of frame.
- **Depth of field can jump at a join** when the nearest card changes: ease `w.dof.focus` through the join.
- **Marble and other pale stone** went navy on the shaded side: a sun closer to the front (`dir [-0.3, 0.7, 0.66]`) plus a soft ambient light keeps it stone-coloured.
- **A past event inside a prop:** the paper theatre in the postcard rack plays 1934 without a cut.
- **QA in three jobs side by side** (`RENDER_PORT=...`, `--beats`) takes about 50 s for the whole film.
- **One shadow area for the whole film** (`lightAt(w, [3, 1], 25)` in every beat): a shadow camera fitted to each beat makes distant shadows appear and vanish at the joins. At 4096 px it stays sharp enough close up.
- **Render a draft first** (`--blur off --crf 22`, about 7 minutes for 71 s): it showed six motion problems before the 25-minute final render.
- **Measure turns frame by frame:** `render-sw.mjs --qa --step 0.0334`, then read `cam.peakAng` and `cam.peakSpeed` in `out/qa_raw.json`. Over 400 degrees or 70 metres a second reads as a cut; the usual 0.1 s step hides it.
- **The story's big move must happen while the camera is still:** the tower first tipped back during the camera's travel and nobody would have seen it.
- **Kit fixes (audit only, pictures unchanged):** props in a hidden group no longer count as covering a face; small people (`group.scale`) and people lying down (`card.bodyPoint`) are measured at their real size.

## Empty crossroads build notes (22 Dec 2026)
- **Emotions as an arc:** sad, cross, startled, sobbing, angry, proud, screaming. Each change lands on a word or an action.
- **Moves that cross a join:** give both beats the same two keys on film time (`SPAN12`, `SPAN67` in `scene.js`) and use one hand-held sway on film time.
- **Shared debris:** `glass()` puts the same pieces in six beats, so nothing appears or vanishes.
- **Seen only in motion:** a one-second hold in the opening, a flat laugh, a "scan" that did not scan, and an ending that left the joke too early.
- **Fast runs past repeating objects** (the fence) show ghost copies at standard blur: render those stretches with `--blur best`.

## Jet tank build notes (22 Dec 2026)
- **Fire that reads as real:** one camera-facing sheet with a noise shader (`wellFire` in `videos/jet-tank/base.js`): narrow at the pipe, ragged and sooty at the top, with
  controls for `lift`, `tear` and `bend`, so a blast can rip it off. Reuse it for any big fire. Smoke is `smoke` there (solid billows sorted back to front, never soft dots).
- **Look past the subject:** a far burning well lined up behind the pipe and made the fire look as if it had never gone out. Check what stands behind the subject at the story moment.
- **Joins:** compare the last frame before and the first after every join side by side. Numbers alone missed six people popping in. A person visible at a join gets a
  stand-in card in both beats (`smallWellMen`, `endPair`).
- **Turns near 180 degrees go through the ground or the sky.** Split them: end the beat about half-way round and let the next beat finish the turn.
- **Run checks in parallel:** three copies of the video folder (links to the same files, their own `out/`) on different ports measure all beats in about 30 seconds.
- **Full-rate pop test:** compare every rendered frame with its neighbours in blocks. It found snap pushes and one-frame costume changes that a 6-per-second strip hides.
- **Costume changes need a cover:** someone who turns black with soot is swallowed by the cloud first, then the white eyes appear.
- **Patches start where the camera drift starts,** not where the visible change starts: moving a key also changes the slow drift before it.
- **Two chats, one kit:** the Crossroads chat built `cry` and `scream` on the same day. Fetch `main` before changing `kit/`, and keep the version a locked Short uses.

## Empty crossroads feedback (22 Dec 2026)
- **The user:** "Finished as it is", said about the version with music and sound effects. No changes asked for.
- **Later, in the user's words:** "mindblowing animation the detailing the character the expressions everything on point i loved the camera movements and all of the things that are present in this".
- **Praised by name:** the animation, the detailing, the characters, the expressions, the camera movements.
- **On closing the project:** "This is the perfect example of detailing the acting the color the land road the crash perfect camera movement and angles ...just mind blowing". Reference Short for acting, colour, landscape, crashes and camera angles.

## Jet tank feedback (22 Dec 2026)
- **The user's words:** "Video is finished". No changes asked for and nothing singled out, so do not read more into it than that.
- **Push next time:** more camera movement in wide establishing shots and over the last gag; plan the sound with the storyboard when the user wants it, so big hits do not sit on key words.

## Fake toll booth build notes (22 Dec 2026)
- **Never rename a character to `col-` to silence a framing fail** when their face matters: a gate pole really crossed the guard's face. Move the person or the camera. Only true background people get `col-`.
- **Check fast camera moves at 5 frames a second before the full render** (`--stills` through each move): stills at the held shots missed a lens passing through a wall edge, a truck's load and over a blank roof.
- **Merged meshes:** wires, poles, canopies and trusses go in as separate meshes, or the QA thinks the lens is inside them.
- **A camera arc round a person keeps them in frame only with a middle key aimed at their head;** two keys swing past them.
- The renderer serves only the Short's own folder: copy shared helpers in (`ce-base.js`).


## Turning office build notes (22 Dec 2026)
- **Background people:** set `extra: true` on a card the beat is not about; the framing audit skips it. Keep it off everyone the line is about.
- **Walls with real windows:** `userData.openings` lets the lens fly through; its clearance to the frame is still measured.
- **Shared scenery at joins goes in one function on film time** (`puddle`, `rollerCrew`, `toys`, `callers`, `left` in `scene.js`), called from both beats.
- **Readable signs need about half a second at rest:** a board that flipped as the camera left could not be read.
- **Length:** scripts run 188-205 words a minute on the user's takes, not 210. About 215 words fill 67 s.
- **Other chats' jokes:** two scripts written on the same day had the same spit-take. Read the newest scripts in `videos/` before writing one.

## Turning office feedback (22 Dec 2026)
- **The user's words:** "Video is finished" (22 Dec 2026, with music and sound effects), then: "Fantastic animation and details and the storyboard i loved it and the camera movement everything on point".
- **Praised, keep in every Short:** the animation, the details, the storyboard, the camera movement.
- **Push next time:** crowds that follow the action with their eyes; a last frame that matches frame 0 in more than one object.

## Ice trucker build notes (22 Dec 2026)
- **One world, one timeline, one camera list** (`videos/ice-trucker/motion.js`, `camera.js`): reuse for any story with moving vehicles. Camera keys take a frame (truck, person, world).
- **Found only by numbers:** faces behind wing mirrors, a person standing still while the ice wave passed under them. **Found only in motion:** a camera that drifts past a face and back,
  an effect whose landing happens off screen, dark hair vanishing against a dark cab. Give dark-haired people a lighter background.
- **Passing through water works** when it goes through an open hole with clear edges and lasts under 0.3 s.
- **No glowing eyes on ordinary people:** use `angry` with a flush, not `furious`.
- **Push next time:** a stronger picture for "bends"; more people reacting in the background of the wide shots.

## Frozen fruit build notes (22 Dec 2026)
- **Look at the last and first frame of every join on one sheet before the board:** people popped in or out at seven of fifteen joins although every beat passed the numeric QA. `guest()` in
  `videos/frozen-fruit/scene.js` fixes it: the next beat's people stand in the last half second of this one.
- **QA at the full 0.1 s step before calling a beat done:** a coarser step passed four beats that the lock then refused.
- **A held prop is mirrored with the card on every other step:** counter-mirror it, or it jumps from hand to hand.
- **An effect must not give the word away:** the split in the ice showed before "cracks"; keep one whole shell until the word.
- **GLSL names must not start with `gl_`:** the material silently draws nothing.
- **Push next time:** an ending that returns to frame 0, and a longer look at the payoff.

## Channel rebrand (22 Dec 2026)
- **Chosen by the user:** the name "Story Not Heard" (their own idea) and the listening-book logo (number 4 of six). Files in `brand/`.
- **Rejected:** a flaming-hair mascot ("we dont have a channel mascot"), a burning light bulb with the name "Mad But Brilliant", a speech bubble with a keyhole.
- **Learned:** for taste decisions show several clearly different pictures side by side with numbers. Rounds of single designs and long name lists took much longer.

## Love stories (22 Dec 2026)
- **The user asked for** Shorts like an Instagram reel about Winston Howes' heart-shaped meadow (about 35 lakh views): true stories of love between husband and wife, under 60 seconds.
- **Approved script style for these** (`videos/clasped-graves/script.txt`): a mystery object in line 1, quiet telling, the reveal near the end. The user dropped the closing question. No mocker or running gag.
- **Ideas not used yet**, from the same list: guitar forest (Argentina), rotating house (Bosnia), blind wife's flower garden (Japan), stranger in her old photo (China), the tsunami diver (Japan), Stan's lost voicemail (England), 39 roses (Auschwitz).

## Clasped graves build notes (23 Dec 2026)
- **One smooth camera curve for the whole film** (`CURVE` in `videos/clasped-graves/scene.js`: monotone cubic through position, heading, tilt and lens): no stop at every key, no overshoot, no joins to match. 15 of 15 beats passed within a day.
- **Pops by arithmetic:** `pops()` checks every appearance, exit and place change against the camera's view and fails the beat. Use it in every Short.
- **Ageing without a cut:** a walk behind pillars; each person changes when their own head is behind the stone (`passT`, computed from the camera).
- **A picture that comes back:** the living clasp and the stone clasp are one model in two materials with one framing.
- **Kit additions, opt-in:** patterns `gown`, `lace`, `braid`; hair `updo`; hat `bonnet`; poses `linkR`, `linkL`, `heaveWalk`. The Pisa Short's locks still match.
- **Board from stills:** take the newest file for each time; older frames with the same time stay in the folder.
- **Render in parts** (`tools/render-parts.sh`): one long render of a big world ran out of memory at frame 994 and hung for the rest of its time limit. Six-second parts, each in a fresh browser, finished without trouble.
- **Leaves and blossom:** `dissolve()` in `videos/clasped-graves/props.js` lets them go cluster by cluster; raising `alphaTest` leaves them whole and then drops them in one frame.
- **Sound for a love story:** the driving "score" style did not fit, so the engine got "tender" (piano, strings, a two-part tune). Effects stay small; nothing plays under the reveal but the two tunes.

## Airship rope build notes (23 Dec 2026)
- **A story that goes up:** keep the hero and camera still and move the ground (`alt(T)`, `over(T)` in `videos/airship-rope/motion.js`). Real height without impossible camera speeds.
- **Hands that hold things:** 3D sleeves and fists on a flat card (`armSet` in `videos/airship-rope/props.js`), with card poses that leave the drawn arms out.
- **QA in three folders:** link a Short's files into three scratch folders and run `qa.mjs` on five beats each, on separate ports: the whole film in under a minute.
- **A prop that appears on a word pops:** show it loose first, then tighten it.

## Airship rope feedback (23 Dec 2026)
- **The user's words:** "Video is finished". No changes asked for and nothing singled out, so do not read more into it than that.
- **Push next time:** an ending that loops back to frame 0 in the background too; nothing that appears on screen in one frame.

## Elevator fall build notes (23 Dec 2026)
- **First-person opening:** the lens is the heroine's eyes (3D gloves from `hand()` in `videos/elevator-fall/props.js`); her face is held back until the story names her.
- **Falling without falling far:** shaft modules repeat and scroll past the car (`scroll()` in `time.js`); stopped and backward time come from one event clock `E(T)`.
- **Order dependence:** a step that skips its work while its group is hidden (`if (!g.visible) return`) draws stale on the next frame. A lock that fails right after locking means this: compare the same stills drawn in two opposite orders.
- **QA and big enclosures:** instanced shaft walls, smoke and the player's own hands read as "camera inside solid"; set `userData.openings` on them (`kit/qa.js` now skips instanced meshes that carry it).

## Sea hand build notes (23 Dec 2026)
- **You as the camera:** a code-built 3D hand carries a POV opening. Keep hands riding in camera space while a prop is being swung, or the arm crosses the lens.
- **Seen only in motion:** turns over 400 degrees a second at five places, an arm across the lens and a floating hat that looked like a cloud. Every beat had passed the numbers. Compute turn speed from the camera curve before the draft render.
- **Order dependence again:** bubbles read a diver's `group.visible` from the frame drawn before, so they flickered between render workers. Effects must take people from the `ACT` table, and `qa.mjs verify` is worth running after the lock.
- **Underwater:** fog density 0.3 and above swallows everything on a phone; 0.1 reads. Flat shapes (fish, loose boxes) near the lens look like blocks.
- **Sound:** "Sound is good" (score-style music hushed to wind for the two deaths, 51 effects). No changes asked for.

## Sea hand feedback (23 Dec 2026)
- **The user's words:** "Video is finished", said about the version with music and sound effects. No changes asked for and nothing singled out, so do not read more into it than that.
- **Push next time:** a loop that really returns to frame 0, and more to see in dim underwater stretches.
- **Praised, keep in every Short:** "awesome animations and details" (23 Dec 2026, on the finished film). The user asked for the video itself in the repository: `videos/airship-rope/final/`.

## "You" stories (23 Dec 2026)
- **The user noticed** that many similar viral videos put the viewer inside the story ("you do this, you fall") and asked for ideas in that style.
- **Our version:** true stories only, told to "you", with the real person named near the end. First one: `videos/storm-fall/`.
- **Ideas not used yet:** elevator fall (Betty Lou Oliver), airship rope (Bud Cowart), fall without a parachute (Nicholas Alkemade), air pocket in a sunken tug (Harrison Okene), whale's mouth (Michael Packard), quicksand.

## Storm fall build notes (23 Dec 2026)
- **A draft without blur found what 16 passing beats and frame pairs did not:** a cloud billow drawn over the pilot for half a second, then gone in one frame. Fade big translucent scenery out under haze; never switch it off with a visibility flag.
- **`render-sw.mjs --half`** draws 540x960 stills, about three times faster: use it for motion strips. Numeric QA in four jobs side by side takes about 75 s.
- **A falling or flying character:** one film-time position for the chest, camera keys relative to it (`he(T)` in `videos/storm-fall/scene.js`).

## Storm fall feedback (23 Dec 2026)
- **The user's words:** "Video is finished", about the version with music and sound effects. No changes asked for and nothing singled out, so do not read more into it than that.
- **Added later the same day, the user:** "it is a dangger mindblowing with the details all the scenes it feels alive to see this kind of work our engine is very refined now". Praised: the details, every scene feeling alive. Keep for every Short.

## Merge check (23 Dec 2026)
- After merging the storm Short into `main`, `qa.mjs verify --workers 2` was run on every locked Short. The merge changed no other Short: frames of those that report LOCK BROKEN are byte-identical on `main` before the merge
  (dutch-waterline most beats; elevator-fall 2, empty-crossroads 4, fake-toll-booth 11, sea-hand 3). Those breaks were already there.
- **Storm fall beats 1, 3, 4, 5, 11 also report LOCK BROKEN** (before and after the merge). Locked with 4 workers, checked with 2: most likely frames depend on draw order. Not fixed; if a change to that Short is asked for, check this first.

## Indian channel: Small Tales (23 Dec 2026)
- **The user noticed** most viewers are from India while the voice is English, and wants a new channel with the same niche and
  topics Indians relate to, for a Hindi-speaking audience. Channel name chosen: **Small Tales** (`brand/small-tales/`).
- **Told the user:** write to them in English, not Devanagari; channel names in English or Hinglish.
- **Logo chosen:** A, the open book with a "!".
- **Captions:** Devanagari (23 Dec 2026, `guide/hindi.md`).
- **No tagline, no "true" claim** (user, 23 Dec 2026): Small Tales may tell invented stories. Never present an invented story
  as real (in title, script or description). The two-source rule still applies to anything stated as fact.
- **Tagline:** "Stories, mystery & more." The user liked the three sample invented scripts' style and progression.

## Hindi Shorts (23 Dec 2026)
- **The user wants** a Hindi pipeline in this engine, and to be asked "Hindi or English?" before every video (`STANDING_ORDERS.md` §14).
- **Chosen by the user:** Hinglish captions. **Built the same day:** `guide/hindi.md`, `kit/lang.js`, `tools/hindi.py`; English is unchanged by default.
- **Learned:** on a whole Hindi take Whisper silently skipped about a third of the words with one of two test voices (large-v3 and turbo both skipped); short pieces cut at pauses fixed it.

## Clasped graves feedback (23 Dec 2026)
- **The user's words:** "Video is finished", about the version with music and sound effects. No changes asked for and nothing singled out, so do not read more into it than that.
- **Push next time:** her palms pressing on the bricks; two camera turns (22 s, 39 s) a little calmer.
- **The user, later the same day:** "for hindi script always give the script in devnagri you have to install the font anyway because the tts can read it more easily ... never use any sanskrit words ... always a word that is easily understandable to indian natives". This replaces Hinglish.

## Hindi horror (23 Dec 2026)
- **The user wants** research on Indian horror channels first, then a horror script generator for the Hindi channel. Built: `guide/horror.md`, `guide/horror_research.md`, horror mode in `tools/script-check.mjs`.
- **Corrections on the closet story, in order:** more horror and sound; start as if it happens to the viewer, no "you" tags; under 55 s, no pauses, one shot, the end not noticeable; a friend cannot laugh
  before being brought in; she must move while the person is at work; washed dishes would give her away, the only clue is the food; a broken last line.
- **Asked (23 Dec 2026):** horror needs its own character acting style, "nasty and scary", and English videos must keep working as before. Plan: opt-in horror faces, poses, movement and light; test sheet first.
- **Built (23 Dec 2026):** `kit/horror.js`, test scene `videos/horror-test/`; test sheet and four dark-room stills shown to the user, **verdict not given yet**. An English Short (airship rope, 3 frames)
  drew pixel for pixel as before the Hindi and horror changes.
- **The user, on the first ghosts: "Push further more scary."** Done: starved face, weeping black sockets, jagged teeth, torn hair, knuckled claws, peek / ceiling / towering / in-your-face set-ups. Verdict on these not given yet.
- **The user (23 Dec 2026): "Ghost is great, the character needs more scary expression."** Keep the ghost. Done for the person: six much stronger faces, big hands, hair on end, drained face. Verdict not given yet.

## Milk packet notes (23 Dec 2026)
- **The user changes lines while making the take, on purpose.** "Take this audio as the final audio": correct the script to the take at once; do not report the differences as faults. Their own take says तुम, so "no tags like you" meant labels on screen.
- **Hindi speech recognition needs care:** pieces of up to 22 s made it skip eight words on an older test voice, and the edge of a piece made up words. `tools/asr_words.py` now cuts at real pauses, re-hears stretched words and doubtful places, and keeps what it heard.
- **Horror storyboard idea to reuse:** a ladder of glimpses (cloth, fingers, shape, face), seen by the viewer and not by the person; one gesture that means something harmless first and terrible later (one raised finger).

## Hands (user, 23 Dec 2026, during the milk packet build)
- I had built skin-coloured 3D hands with sleeves for first person and for close contact, then pouches covered them. The user stopped the render. Rule: Standing Order 15.
  Kit for this look: `hand()`, `mitt()` and `pose(..., shoulder, bend)` in `videos/milk-packet/things.js`.

## Milk packet verdict, first video (24 Dec 2026): "We need to fix a lot of things"
- **Indian look:** "we need the characters that give Indian vibe, like the boy you make, change it to Indian hairstyle". For Hindi Shorts people, clothes and places must read as Indian at a glance.
- **No gliding:** "plz stop making them glide, we need to make them feel like they are walking, running or whatever". Use jointed legs with planted feet (`legs()` and `gait.js` in `videos/milk-packet/`), never a card moved while two leg drawings swap.
- **No horror vibe:** "we need heart beat sound, shouting, gasping, fainting, and a continuous bg horror music". Recorded sounds (Epidemic Sound through Higgsfield) instead of code-made ones; the person faints on screen.

- **Recorded sound worked into the mix (24 Dec 2026, Milk packet revision):** code-made sound did not read as horror to the user. `tools/audio/mix.py` now takes recorded files as cues (`"file"`, `from`, `dur`, `loop`, `duck`); `videos/milk-packet/cues.mjs` places them from the film's own timings, footsteps from `gait.js`. Keep hits ducked under the voice (about 0.68) or they swallow words. The user has not judged this sound yet.

### Verdict on Milk packet v3 (24 Dec 2026): approved, "this is the style"
- "Mind blowing... awesome, now the Indian feel is coming: the rangoli on the door, the style of house, the lock, newspaper below, the milkman, everything perfect. I'll post this one as it is."
  Do not change or re-render it. Style locked for Indian horror (Standing Order 19).
- One weakness named: the falling character looks 2D. Next films give people depth wherever flatness would show (Standing Order 20). Not built yet: the cards are flat planes.
- Next idea from the user: a long story told in parts, so the audience waits for the next one.

### After Milk packet v3 (24 Dec 2026): voice too slow
- "I loved the video... the audio is very slow and suitable for long form videos; for our Short we need fast audio so we can cover most under 60 seconds. Overall the video is really good and has that vibe of horror, but long way to go."
  Standing Order 21. The approved video stays as it is.

### Series in parts (user, 24 Dec 2026)
- Tell long horror stories in parts, each ending with "follow for the next part" and a comment question; start with Himachal. Standing Orders 22 and 23.
- Source site the user likes: mysterioushimachal.wordpress.com. Use it for ideas only, in our own words; its fiction belongs to its author.

### Manali tent Part 1, first board (user, 24 Dec 2026)
- **Night must look like night:** people asleep means dark outside and only a little light inside. "It will give more scary vibe."
- **Never let the camera rest on an empty sleeping bag, coat or chair that can be taken for a person:** it read as someone without a head.

### Manali tent Part 1 finished (user, 25 Dec 2026)
- "Great video part one." Approved with music and effects. Nothing singled out, so do not read more into it. What the user steered on the way: girl voice A, dark night with a little light inside, no empty-bag shot, coloured captions.
- **Keep for series:** plan all parts first, end on a question the picture has already made fair (all four mouths covered), leave clues nobody mentions.
- **Push next time:** build the 3D fall; quicker forest scenes (they took most of the render time).

### Milk packet v3 on YouTube, first 22 hours (screenshots from the user, 25 Dec 2026)
- The user: "it is really promising".
- 14.8K views, 7.3K engaged views, 85.0% stayed to watch / 15.0% swiped away, average view duration 0:47 of 0:59 (about 80%), 108 likes, 0 shares.
- 95.2% from the Shorts feed, 3.0% search, 1.7% other YouTube features, 0.1% channel pages.
- Views sat near 5K for some hours, then climbed steeply to 14.8K and were still rising at the time of the screenshot.
- Retention graph not ready yet (YouTube says up to two days): ask for it and match each drop to the line and picture.
- **Reading (ours, not the user's):** the opening and the hold are working; likes and especially shares are the weak numbers. Why, we cannot tell without the graph and comments.
- **The user's decision (25 Dec 2026):** no Part 2 for now (Manali Part 2 waits). First understand why the milk Short is being watched, then make a separate new Hindi video on a similar kind of topic, in the same style. They also asked whether the milk story feels finished or could have a Part 2. Ideas offered; none picked yet.


### New setting and new people for every Short (user, 25 Dec 2026)
"Don't use the same house and setting again, don't make the same character again, change dress, hairstyle, shoes; make it unique rather than a copy." For **The Second Lamp**: a village setting, and these techniques:
displacement mapping, fractal trees, procedural textures, ambient occlusion, particle systems, emissive plus bloom. This changes how Standing Order 19 is used: keep the quality and the Indian feel, not the same sets or people.

## 26 Dec 2026: The Second Lamp, first picture board
- User: "the house looks empty just a empty land put bed an old tv s kitchen on the floor and the father is not sitting on the
  chair and rather stucked between the chair". Fixed: `furniture.js`, floor kitchen in `village.js`, a real seated pose. Now Standing Order 26.
- Learned: people drawn smaller than full size must override `headCenter`/`headRadius`, or `tools/qa.mjs` measures the wrong place
  (it gave false dim-face and cut-head failures).

## Frozen fruit on YouTube, first 16 hours (screenshot from the user, 26 Dec 2026)
- The user: "these are the results its mind blowing". Said about the results, not about any single thing in the film.
- Chart runs from 25 Dec 20:58 to 26 Dec 12:57: 25.1K views, 23.4K above the channel's typical (about 1.7K); 257.2 hours watched; 666 likes; +13 subscribers.
- 79.6% stayed to watch / 20.4% swiped away. 97% from the Shorts feed, 1% other YouTube features, 1% other.
- 5,107 views in the last 60 minutes, but the minute bars fell to about half towards the end of that hour. Slow for the first hours, then a steep climb: the same shape as the milk Short.
- **Worked out by us:** 2.7% of views liked it (milk Short 0.7%); one new subscriber per about 1,900 views.
- **Reading (ours, not the user's):** likes are strong, subscribers are the weak number. The milk Short held more people at the start (85.0%). Why, we cannot tell without the retention graph.
- Retention graph and audience were not ready: ask for both, and match each drop to the line and picture.
- **Corrected by the user (screenshot, 26 Dec):** average view duration is **1:01 of 1:10** (about 87%), 0:17 above typical; 677 likes; 1 share. An earlier note divided watch time by all views, swipes included, and got 37 s: never do that, use Studio's own number.
- **The user wants the next Short at a similar length** (about 69 s, 225-240 words), not shorter. Shares are weak here too (milk Short: 0).

- 26 Dec 2026, The Second Lamp: a half-size draft (`--video --half --blur off`, 4 minutes) before the full render caught three faults that stills had hidden. Do this before every full render.

## Cherry helicopter Short: techniques asked for (user, 26 Dec 2026)
"Displacement mapping, fractal trees, alpha masking, procedural textures, soft shadows (PCSS), ambient occlusion (GTAO), planar reflection, flow map, particle system, volumetric lighting, emissive + bloom: use these techniques wherever applicable."
Engine: `kit/gfx.js`, off by default. Turn on per film with `film({ tech: { pcss: true, ao: true, sunSize: 0.018 } })`; puddles and lakes with `planarMirror` + `waterMaterial` (first used in `videos/cherry-helicopter/world.js`).

- 26 Dec 2026: descriptions for Hindi horror Shorts follow `videos/milk-packet/publish.md`: one Hindi line, one English question, headphones line, hashtags. The user turned down a longer Hindi-only one.

## Verdict on The Second Lamp (26 Dec 2026): "rest of the video is perfect", one flaw
- **The flaw:** the camera moves up and down unnecessarily, it jitters. Never again (Standing Order 27, now a test in `tools/qa.mjs`). The user keeps the video as it is: change nothing.
- **Why it slipped through:** motion was judged from separate still frames, and no check measured the camera's height over time. It was reported as fine when it was not.
- **Keep:** the furnished village house, kitchen on the floor, the father's Indian look, the real seated pose, the 3D faint, the horror sound.

## Cherry helicopter build notes (26 Dec 2026)
- **One camera curve for the whole film** (`curve()` in `videos/cherry-helicopter/route.js`): shape-preserving, so no join can jump and no move stops at a key. Check it with arithmetic before rendering anything: peak speed, turn rate, lens in the rotor.
- **`clearLens` deletes anything near the camera path**, per beat: whole trees vanished at joins and left their fruit in the air. Mark such things `userData.dressing` handling in the prop itself and let them melt near the lens instead.
- **Everything that affects light must be on film time**, the size of the shadow map too: a beat-local shadow radius made a patch of light jump at a join.
- **People the beat is not about:** `card.extra = true` keeps the framing audit to the ones it is about (`stars` in `scene.js`).
- **Several builders at once:** three helpers built the machines, the trees and the props from one brief (`BUILD.md`, `base.js`) while the world and scenes were written. It worked because names, sizes and units were fixed first.
- **The motion draft found eight faults that 17 passing beats and a clean board had hidden:** a macro out of focus, a push that pulled back on "swell", a picker popping in, a post crossing the lens, a hill that looked like a glass dome, a face brushing the lens, a dog that changed fur, a dryer aimed past its cherry.
- **Final files should be light** (user, 26 Dec 2026): "dont make it heavy just make it enough so it looks good on youtube".
- **Joining rendered parts:** the joined file starts 0.042 s late, so a second encode repeated frame 0 and ran one frame behind the sound. Use `setpts=N/30/TB` and `-r 30`, then compare by frame number (SSIM near 1), never by seeking. Light final: crf 24, 8 Mbit/s.

## Cherry helicopter feedback (26 Dec 2026)
- **The user:** "Finished as it is" (picked from a list of answers). No changes asked for and nothing singled out, so do not read more into it than that.

## Elephant fence Short: keep to the workflow (user, 26 Dec 2026)
- After approving the script, the user was offered an elephant test and stopped it: "the next step is you give me the script and I record the voice over send it to you ... don't do this silly mistakes". Order: script, the user's voice, storyboard, build. Do not propose extra steps.

## Replies in chat (user, 26 Dec 2026, fish plane Short)
- The user did not want voice-making instructions and options after approving the script: "don't throw this unnecessary comments over here", follow the repository's workflow.
  Keep replies short: what is done and the one thing needed next. For the voice step, just ask for the audio file.
- **Skin tones (user, 26 Dec 2026, during the build):** "don't make the skin colour this dark, it is too much of brown, some make neutral, make variation". Give the people in a film clearly different tones, lighter and less orange than you think: the day grade darkens and saturates them.
- **Elephant legs (user, 26 Dec 2026, on the picture board):** "his legs are looking odd and crossed". Cause: feet planted on the wrong side in the walk code. Fixed, with a QA assertion. Animals get a front and back view check before any board is shown.

## Cow magnets build notes (26 Dec 2026)
- **Animals are sculpted now, not assembled:** `videos/cow-magnets/cow.js` makes one smooth skin over real anatomy with a working mouth and fur. Use it instead of tubes and balls. The user has not judged it yet.
- **Trips inside a body:** warm honey and rose colours, honeycomb walls, light and hay make it wondrous, not gory. See `videos/cow-magnets/BUILD.md`.

## Cherry helicopter: final verdict (user, 26 Dec 2026). Project closed
- **The user:** "very nice all the details everything was fine brilliant the sound effect were also on point i dont feel any flaw in camera motion". **Keep:** the detail level, the eleven render techniques, the one-height camera curve, code-made effects on picture cues.
- **One flaw:** "when the helicopter arrives and the wind blow i cant hear the helicopter sound and the air rest is perfect". Now Standing Order 28. Do not re-render this film.
- **Why it slipped through:** the voice-over-everything rule (13 dB) rewards quiet effects, and I judged by numbers without asking whether the loudest thing in the picture was heard. Its level was raised once, not enough.
