# Hindi channel (Small Tales): the rules

**Only for Hindi videos. Never apply a rule from this file to an English video.** Rules for both channels are in `STANDING_ORDERS.md`; read those as well.
The numbers are the ones these rules had there, because other files refer to them. **New Hindi instructions go here,** numbered H1, H2, … with the date, the user's own words and the video they were said about.

Look, name and about text: `brand/small-tales/README.md`. How to write and time Hindi: `guide/hindi.md`. Horror: `guide/horror.md`. Ideas: `guide/story_bank_himachal.md`.

## 14. Language and script (user, 23 Dec 2026)
- **Hindi: follow `guide/hindi.md`** (built 23 Dec 2026; used on Milk packet, Manali Part 1 and The Second Lamp).
- **The Hindi script is always given in Devanagari, captions too, in easy everyday Hindi: never Sanskrit or complicated words** (user, 23 Dec 2026; this replaces the earlier Hinglish choice).
- **The title stays in English** for Hindi Shorts too (user, 23 Dec 2026); only the script and captions are Devanagari.
- **Indian units in Hindi scripts, never US ones** (user, 23 Dec 2026): लीटर not गैलन, पेट्रोल not गैस (for fuel), किलोमीटर not मील, मीटर not फ़ुट, किलो not पाउंड, डिग्री सेल्सियस. **Convert the number too** (3 लाख US gallons is about 11 लाख लीटर).

## 17. Horror Shorts must sound like horror (user, 24 Dec 2026)
Continuous horror music from first frame to last, an audible heartbeat that speeds up, screams, gasps, panicked breathing, a body falling when someone faints, a hit on every scare. Use recorded sounds, not code-made ones. The voice stays clear. **Where the recordings come from: H5.**

## 18. Hindi Shorts look Indian (user, 24 Dec 2026)
Hairstyles, clothes (kurta, dhoti, saree, gamchha, turban), skin tones and props must read as Indian at a glance.

## 19. Indian horror keeps the Milk packet v3 look (user, 24 Dec 2026)
"Mind blowing... the Indian feel is coming... for the horror films Indian, please lock this type of style." Every Indian horror film starts from `videos/milk-packet/`:
rangoli, door garland and tulsi at the house, old painted walls, rusty lock and webs, newspapers on the ground, the milkman-style people (turban, kurta, towel, tilak),
side-parted hair, cool blue night against warm door light, jointed legs, recorded horror sound (§17). New places and people are built to this level of detail.

**Changed on 25 Dec 2026 by Standing Order 25** (new setting and new people for every Short). For **The Second Lamp**: a village setting, and these techniques:
displacement mapping, fractal trees, procedural textures, ambient occlusion, particle systems, emissive plus bloom. This changes how Standing Order 19 is used: keep the quality and the Indian feel, not the same sets or people.

## 21. Shorts need a fast voice (user, 24 Dec 2026)
"The audio is very slow, suitable for long videos. For our Short we need audio that is fast, so that we can cover most under 60 seconds." (Milk packet: 271 syllables in 58.6 s, 4.6 a second.)
Before the full voice take, say this and ask for a fast read: generator speed 1.1-1.2 and a "fast, urgent" style line (proposed target about 5.5 syllables a second; the user has not set a number).
Let the user hear a short sample and approve the pace before recording it all. Get the speed from the voice generator, never by stretching a finished take (SKILL.md: 1.19x sounded robotic).

## 22. Horror series: every part ends on a cliffhanger and asks for the next one (user, 24 Dec 2026)
Long stories are told in parts. The last line of each part asks the viewer to follow for the next part and to comment. This replaces "no part 2" and the seamless-loop ending in `guide/horror.md` for series only.
First series: Indian states, starting with Himachal. Plan the whole story before writing Part 1, so every cliffhanger is paid off.

## 23. Horror captions change colour with the situation (user, 24 Dec 2026)
"I want to use the horror captions in red or some color and use the color during different situation for making fear feel." Plan per state: `videos/manali-tent-1/caption_plan.md` (approved and built 24 Dec 2026: `captions.js` in that folder, `drawStyled` in `kit/caption.js`). Other Shorts keep white captions.

## 20. The 3D fall: the reminder is done (user, 24 Dec 2026)
Standing Order 20 itself is for both channels. The user (24 Dec 2026): "from the next horror video remind me this rule, we will build then, not now."
**Done:** people lying down were built on 24 Dec 2026 (`videos/manali-tent-1/people3d.js`), and a fall in real 3D was built for the faint in The Second Lamp (`solid()` in `videos/second-lamp/scene.js`, 26 Dec 2026). The user called the rest of that film perfect and did not single the fall out. Reuse it; nothing is waiting to be built.

## New Hindi rules (H1, H2, …)
### H1. Try real 3D characters (user, 26 Dec 2026, Grandmother's Plate)
Saved at the user's request, their words in Hindi, translated: when the family leaves for the wedding "they go backwards, still looking into the house; they do not turn round and go. Because our characters are not 3D yet. Once they are 3D this problem will not come ... in future we will also try 3D characters."
**At the next Hindi video, remind the user of this and ask whether to try 3D characters in that one.** A test clip comes first; the approved look of the faces, hair and Indian clothes stays.
Until then (our own working advice, not the user's words): a card that walks away from the lens is drawn from behind (`marks.back` with the `back` face, see `cast.js` and `people.js` in `videos/grandmothers-plate/`). It was used there for the student and Dadi, and wrongly not for the family at the gate.

### H2. The opening explains the strange deal clearly (user, 26 Dec 2026, The House Is Full; kept for the channel 27 Dec 2026)
On script v2: "nahi opening thodi confusing hai thodi or achi karo opening ye jo link hai rent aadhe vale isko ache se thoda explain karo." The first lines say in plain words what the unusual thing is and what it asks of the people
(here: a whole house at half rent, one strange condition, a line shouted every evening at seven). A strong opening is never bought with confusion: a mystery starts after the viewer has understood the situation.

### H3. Nobody is stuck inside things (user, 26 Dec 2026, The House Is Full; kept 27 Dec 2026)
On the car scene: "I think the characters are stuck inside something ... fix that particular frame and watch the whole video if the same mistake is repeated." No person cuts through or is swallowed by a car, door, wall, box or furniture.
Found once, the whole film is checked for it, not only that frame. How we check (our advice): the ray test `stuck.html` + `stuck.mjs` in `videos/house-is-full/`, run on every film before the picture board; `tools/qa.mjs` does not catch this. Big heads do not fit a closed car: use an open vehicle.

### H4. A Hindi Short may run up to 70 seconds (user, 26 Dec 2026, The House Is Full; kept 27 Dec 2026)
"Humari script fast hogi, tume pta hai na 70 sec tak ja sakte hai hum." Seventy seconds is the limit, not the target: rule 21 (fast voice, most Shorts under 60) still holds, and the extra time is for a story that needs it. Check with `node tools/script-check.mjs videos/<slug> --max 70`.

### H5. Free (CC0) recordings are the standard for Hindi horror sound (user, 27 Dec 2026, Two Knocks)
Asked "Should free recordings be the standard for Hindi horror from now on?", the user: "Make it a Hindi rule."
- Use recordings marked CC0 (free for any use, commercial too, no credit needed): freesound.org with its CC0 filter, or bigsoundbank.com. Check the licence on each sound's own page and list every sound in the video's `sfx_sources.md`.
- Do not use Epidemic Sound through Higgsfield for new Hindi horror films: Higgsfield's guide says that library needs a paid plan, and the user's is free. Finished films stay as they are.
- How to find, measure and cut them: `guide/audio.md`, "Free recorded sounds". Model: `videos/two-knocks/`.

### H6. The scary connection is felt at once; new Indian characters every time (user, 27 Dec 2026, batch hindi-1)
"whenever we are performing something horror ... this connection should be felt simply. Even a normal person can feel what we want to amplify there, and we need to make new characters. Don't reuse the same old characters. Use Indian attires, Indian culture based around it. I need this."
- Our reading: both halves of the one scary connection stand together in one large, held picture, with a before and an after, clear with the sound off. Full text and the five examples: `inspector/batches/hindi-1/user_instructions.md`; checks HI-B6, HI-B7, HI-P7, HI-P8.

### H7. More dramatic horror: sound, lightning at the window, an Indian chudail (user, 31 Dec 2026, Come Tomorrow)
"I watched the video. It was really good, although it could be better with some more dramatic sound effects and with some altered ... scene where the ghost is visible from behind the window and lightning is striking outside, something like that, and the child and his mother is sleeping, and you could have made the ghost more dramatic, like with red lipstick, like in Indian style, the chudel, the bhutniyas, right? But we will close this project as it is, but for the next time, just feed this instruction in the repo, save everything ... because from the next video on, in the Hindi horror, we will keep those things into mind."
**For every Hindi horror film from the next one on:**
1. **More dramatic sound effects.** Bigger than in Come Tomorrow.
2. **A lightning picture:** the ghost is seen behind the window while lightning strikes outside, and the child and mother are asleep inside and do not know. The user said "something like that": an example of the kind of scene, so find the one that fits each story.
3. **A more dramatic ghost in the Indian style:** a chudail / bhutni, with red lipstick.

Our own working advice, not the user's words:
- Sound: thunder that cracks on the flash, a sharp hit and a long tail on each scare, then real silence. Come Tomorrow had 322 cues and still felt too mild, so make the few big moments larger, do not add more small ones. Words stay clear (HI-F3).
- Lightning: dark window, flash, she is there; dark; flash, she is nearer or gone. Hold it long enough to read with the sound off (H6). Keep it to one or two flashes, not a strobe.
- Chudail: red lips, long loose black hair, big kohl eyes, a large bindi or smeared sindoor, red or white saree, bangles, long nails; feet turned backwards are part of the folklore. Red belongs to her alone in the picture (HI-P4).
- H6 still holds: a new ghost and new people each time, so vary her face, saree and age. In Come Tomorrow she was pale grey with a wide smile and no lipstick, and seen only after 59 s.
- Plan these three in the storyboard, and name in it the second where each one happens.

### H8. A person under a blanket looks natural, never stuck in it (user, 31 Dec 2026, Come Tomorrow)
"I saw in the very first frame when the fake mother called the son his name to let me in. So then I see when he lifted the blanket, the children inside, it was like he's stuck inside that blanket. And I have noticed the similar things in past video as well, but I didn't told you. So now I told you that it shouldn't look like this. It shouldn't look this unnatural. Okay. And moreover his legs was also not missing, but I see you cover it, they were not standing, they were just sitting on the ground, right? But we need to take care of this from the next video on."
**From the next film on:** when somebody sits or lies under a blanket, quilt or sheet and lifts it, the cloth lies ON the body and moves with it, and we can tell where the legs are. The user has seen the same fault in earlier films too. It widens H3 (nobody is stuck inside things) to cloth.

What went wrong in Come Tomorrow (0-8 s and the last half second): the boy is a flat card standing behind a separate heap of cloth. His hands came up THROUGH the quilt, no leg shape showed under it, and he had no legs of his own while he sat. The Inspector named the hands as a small fault and it was left; from now on this is a serious one.
How to do it (our working advice, not the user's words):
- Give a sitting person real legs (hips, knees, feet) before the cloth goes on; the cloth is draped over those legs, with two knees and the feet readable as shapes, or a foot showing at the end.
- The cloth ends at the waist or chest in a clear edge with a fold, in front of the body and round its sides; nothing of the body crosses it.
- Hands stay outside, on top of the cloth. To lift it, the fingers hold its EDGE, and the edge goes where the hand goes; when it is thrown off, the legs are seen under it.
- Simplest way out: he sits on the mat with crossed legs in full view and the blanket round his shoulders or beside him.
- Test: look at every half second of cloth and person together, large, from the film's own camera, first and last second included.

### H9. The film moves: people go somewhere, not only the camera (user, 31 Dec 2026, The Dance No One Could Stop)
"I felt the video to be more like static rather than moving." and "make the scene more alive." (the whole message: `NOTES.md`, same date)
**From the next film on:** in every scene people walk, arrive, leave, work or react, and the world round them lives. A camera that glides past people who stay on one spot still feels static.
What went wrong: the camera moved all the time and passed every check, but almost everyone danced or stood on one spot, and the onlookers were rows of people looking on. The checks measure the camera, not the life in the picture.
How to do it (our working advice, not the user's words):
- Storyboard: for every scene write who changes PLACE in it and what changes between its first and last picture. "They dance", "they watch" is not enough.
- At least one person crosses, enters or leaves in each scene; the background has its own small business (a cart, a shutter closing, a child running, smoke, an animal).
- Test: look at a scene's first and last picture side by side. If only the lens has moved, it is static.

### H10. Day and night have a gap, and people are somewhere else after it (user, 31 Dec 2026, The Dance No One Could Stop)
"The night and day, there is no gap between them. The people, they were standing at day, at night the same place the people are standing there."
**From the next film on:** when time passes, we feel that it passed, and nobody is found on the same spot in the same pose.
What went wrong: evening, night and morning went by in about three seconds of one shot (17 to 20 s), the night itself lasting under two, and later the square went from noon to night while the same people stayed where they were.
How to do it (our working advice):
- Give the change its own short moment, on the words that tell it: an empty street at night, a lamp lit and burnt down, the sky, a bell, shadows running, shutters closing and opening.
- After it the place is different: other people or fewer, new positions and poses, tired faces, changed clothes, things moved, litter, wet ground.
- In the storyboard, write the hour beside each scene and, for each person who is in two different hours, where they stand in each.
- Rule 4b still holds: the one camera can pass through a dark doorway, over a roof or across the sky while the hour changes.

### H11. A body that turns or dances is one solid body, never a sticker (user, 31 Dec 2026, The Dance No One Could Stop)
"when they're dancing, they felt like 2D stickers. When they move a turn around, then it feels like the torso and the lower body is separate."
**From the next film on:** whoever turns, whirls or dances has real depth, and head, chest, hips and legs turn together as one body.
What went wrong: the head and chest were a flat card, the skirt and legs were solid. In a whirl the card went thin and flipped to a drawn back, while the skirt stayed round and full. Making the thin moment shorter did not cure it. **This broke Standing Order 20, which already names spinning,** and the Inspector let it pass as a small fault. It is a serious one.
How to do it (our working advice):
- A film whose story IS movement (a dance, a fight, a fall) needs solid people for those shots: a rounded head and chest with the same face, hair and clothes (Standing Order 20; start from `people3d.js`).
- Shoulders and hips are joined at the waist and lean and turn together; the skirt's top ring is fixed to the waist and follows it.
- In a dance the chest bends, twists and leads, not only arms and feet.
- If a person cannot be made solid, they do not turn: they are seen from the front, or the turn happens out of the picture.
- Test before the plan is built: a two second moving clip of one full turn of one person, looked at frame by frame. No clip, no whirl in the storyboard.

### H12. More scenes, more locations (user, 31 Dec 2026, The Dance No One Could Stop)
"we should have also make more scenes inside it to make the scene more alive. We should take more locations in."
**From the next film on:** the story goes to more places, and each place gives a scene of its own.
What went wrong: 73 seconds had a lane, a square, a gate and a chapel yard, and about 65 of them were in the lane (42) and the square (23).
How to do it (our working advice, the numbers are ours):
- Plan about 7 to 10 different places or clearly different corners in 60 to 75 s, none for longer than about 10 s at a stretch. Go indoors as well as outdoors, near as well as far.
- For the dance that would have been: her kitchen where it starts, a roof seen from above, the council room, the doctor's study, the bakery, a bridge, the road to the shrine.
- A place we come back to looks different the second time (H10).
- Rule 4b still holds: one camera travels through all of them. Places made for a few seconds need less detail than the main one.

### H13. Supporting people have better expressions (user, 1 Jan 2027, The House With One Extra Hand)
The user, in Hindi, translated: "from now on I want the supporting roles to have better expressions."
**From the next film on, Shorts and long films:** everyone who is not the hero still acts. It widens Standing Order 13 for this channel.
How to do it (our working advice, not the user's words):
- In the storyboard, write for each supporting person in each shot what they feel, why, and what changes in their face during the shot. "Looks on" is not enough.
- No two people in one picture wear the same face. One is angry, one is afraid, one does not believe it; they react at different moments, the nearest first.
- Eyes go to the thing that matters, brows and mouth move with it, hands do something of their own. Blinks are never in step.
- Before stills are shown, look at every supporting face enlarged, one by one.

### H14. What we make is made properly, and everything placed really touches the ground (user, 1 Jan 2027, The House With One Extra Hand)
Translated: "if we are making a thing, it should be made properly, the detail should be proper, and there should be full contact with the ground if we are placing anything."
**From the next film on:** every object is finished, and stands, lies or hangs on something real.
How to do it (our working advice): the lowest point of a thing is on the surface, within a few millimetres, not floating and not sunk; it has a contact shadow; it is checked again after it falls, turns or is put down (a spoon in chapter 9 sank into the table after it turned over).
Objects get the detail of `channels/hindi/long/DETAIL.md`. A thing that cannot be finished is left out.

### H15. Long Hindi horror films have their own pipeline (user, 1 Jan 2027, The House With One Extra Hand)
Translated: "attach this to the Hindi horror part ... save its pipeline and save these instructions too, so that next time, when we make a long video, they will be very useful to us."
Everything is in `channels/hindi/long/README.md`, with the engine that starts a new film. In long films only, cuts, fades and transitions are allowed (user, 31 Dec 2026); Standing Order 4b holds for Shorts as before.
