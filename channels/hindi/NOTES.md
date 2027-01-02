# Hindi channel (Small Tales): feedback, verdicts and results

Only for Hindi videos. Never apply these to an English one. Moved here from `DIRECTOR_NOTES.md` on 26 Dec 2026, word for word; add new entries at the end, dated.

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

## Milk packet verdict, first video (24 Dec 2026): "We need to fix a lot of things"
- **Indian look:** "we need the characters that give Indian vibe, like the boy you make, change it to Indian hairstyle". For Hindi Shorts people, clothes and places must read as Indian at a glance.
- **No gliding:** "plz stop making them glide, we need to make them feel like they are walking, running or whatever". Use jointed legs with planted feet (`legs()` and `gait.js` in `videos/milk-packet/`), never a card moved while two leg drawings swap.
- **No horror vibe:** "we need heart beat sound, shouting, gasping, fainting, and a continuous bg horror music". Recorded sounds (Epidemic Sound through Higgsfield) instead of code-made ones; the person faints on screen.

- **Recorded sound worked into the mix (24 Dec 2026, Milk packet revision):** code-made sound did not read as horror to the user. `tools/audio/mix.py` now takes recorded files as cues (`"file"`, `from`, `dur`, `loop`, `duck`); `videos/milk-packet/cues.mjs` places them from the film's own timings, footsteps from `gait.js`. Keep hits ducked under the voice (about 0.68) or they swallow words. The user has not judged this sound yet.

## Verdict on Milk packet v3 (24 Dec 2026): approved, "this is the style"
- "Mind blowing... awesome, now the Indian feel is coming: the rangoli on the door, the style of house, the lock, newspaper below, the milkman, everything perfect. I'll post this one as it is."
  Do not change or re-render it. Style locked for Indian horror (Standing Order 19).
- One weakness named: the falling character looks 2D. Next films give people depth wherever flatness would show (Standing Order 20). Not built yet: the cards are flat planes.
- Next idea from the user: a long story told in parts, so the audience waits for the next one.

## After Milk packet v3 (24 Dec 2026): voice too slow
- "I loved the video... the audio is very slow and suitable for long form videos; for our Short we need fast audio so we can cover most under 60 seconds. Overall the video is really good and has that vibe of horror, but long way to go."
  Standing Order 21. The approved video stays as it is.

## Series in parts (user, 24 Dec 2026)
- Tell long horror stories in parts, each ending with "follow for the next part" and a comment question; start with Himachal. Standing Orders 22 and 23.
- Source site the user likes: mysterioushimachal.wordpress.com. Use it for ideas only, in our own words; its fiction belongs to its author.

## Manali tent Part 1, first board (user, 24 Dec 2026)
- **Night must look like night:** people asleep means dark outside and only a little light inside. "It will give more scary vibe."
- **Never let the camera rest on an empty sleeping bag, coat or chair that can be taken for a person:** it read as someone without a head.

## Manali tent Part 1 finished (user, 25 Dec 2026)
- "Great video part one." Approved with music and effects. Nothing singled out, so do not read more into it. What the user steered on the way: girl voice A, dark night with a little light inside, no empty-bag shot, coloured captions.
- **Keep for series:** plan all parts first, end on a question the picture has already made fair (all four mouths covered), leave clues nobody mentions.
- **Push next time:** build the 3D fall; quicker forest scenes (they took most of the render time).

## Milk packet v3 on YouTube, first 22 hours (screenshots from the user, 25 Dec 2026)
- The user: "it is really promising".
- 14.8K views, 7.3K engaged views, 85.0% stayed to watch / 15.0% swiped away, average view duration 0:47 of 0:59 (about 80%), 108 likes, 0 shares.
- 95.2% from the Shorts feed, 3.0% search, 1.7% other YouTube features, 0.1% channel pages.
- Views sat near 5K for some hours, then climbed steeply to 14.8K and were still rising at the time of the screenshot.
- Retention graph not ready yet (YouTube says up to two days): ask for it and match each drop to the line and picture.
- **Reading (ours, not the user's):** the opening and the hold are working; likes and especially shares are the weak numbers. Why, we cannot tell without the graph and comments.
- **The user's decision (25 Dec 2026):** no Part 2 for now (Manali Part 2 waits). First understand why the milk Short is being watched, then make a separate new Hindi video on a similar kind of topic, in the same style. They also asked whether the milk story feels finished or could have a Part 2. Ideas offered; none picked yet.

## 26 Dec 2026: The Second Lamp, first picture board
- User: "the house looks empty just a empty land put bed an old tv s kitchen on the floor and the father is not sitting on the
  chair and rather stucked between the chair". Fixed: `furniture.js`, floor kitchen in `village.js`, a real seated pose. Now Standing Order 26.
- Learned: people drawn smaller than full size must override `headCenter`/`headRadius`, or `tools/qa.mjs` measures the wrong place
  (it gave false dim-face and cut-head failures).

## Verdict on The Second Lamp (26 Dec 2026): "rest of the video is perfect", one flaw
- **The flaw:** the camera moves up and down unnecessarily, it jitters. Never again (Standing Order 27, now a test in `tools/qa.mjs`). The user keeps the video as it is: change nothing.
- **Why it slipped through:** motion was judged from separate still frames, and no check measured the camera's height over time. It was reported as fine when it was not.
- **Keep:** the furnished village house, kitchen on the floor, the father's Indian look, the real seated pose, the 3D faint, the horror sound.
- 26 Dec 2026: descriptions for Hindi horror Shorts follow `videos/milk-packet/publish.md`: one Hindi line, one English question, headphones line, hashtags. The user turned down a longer Hindi-only one.

## Verdict on Grandmother's Plate (26 Dec 2026): "absolutely perfect"
- The user (in Hindi, translated): "Great, very good video, absolutely perfect: the house you built in Indian style, the Indian-style characters, the roti in the plate, everything is perfect, the detailing is A class."
- **The one flaw:** the family leaves for the wedding walking backwards, facing into the house. The user puts it down to flat characters and wants to try 3D characters in future (`RULES.md`, H1).
- **Keep:** the furnished haveli, the Indian faces and clothes, small real details (the roti, the licked plate, Dadi's map).
- **Voice:** the user did not want to record again: "we don't need any pauses in our audio", "read the repo first". Cut every audible silence before judging a take: `tighten_pauses.py --line 0.12 --inner 0.07 --thr 32`, then restore cuts under 0.1 s (they clip consonants). 66.7 s became 55.1 s without any speed-up.
- The video was first closed with the voice only; the user then asked: "Add horror music". **Verdict on the sound: "Sound is perfect".** What was done: music from first to last frame, a heart that races and stops before it speaks, its steps placed in the gaps between words, the narrator's own line doubled low and breathy as its voice, deep sounds given overtones so a phone plays them.

## Two Knocks finished (user, 26 Dec 2026)
- The user's words: "Script approved", "Approve storyboard", "Approve, render on cloud", "Add horror sound", "Finished, write them". No change was asked for at any step, and nothing was praised or flagged.
- **What was new:** the viewer knows more than the person (an empty room next door seen through the ventilator), a silent scream, a sound that stops completely before the scare, a clue in the picture for the comments (three chalk figures).
- **Ask later:** YouTube Studio numbers and the retention graph; match drops to the lines.

## The House Is Full finished (user, 27 Dec 2026)
- **What the user steered:** script v1 "Stronger opening"; v2 "opening thodi confusing hai", explain the half rent, up to 70 s; script v3, storyboard and board approved; then the 7:00 car scene: "the characters are stuck inside something". After the open jeep: "Render on cloud", "Add horror sound", "Approve the sound", "Keep these sounds", and "Keep all three" for the rules H2 to H4.
- **What was new:** a rule of the house as the hook, a voice behind the door made from the user's own take, a hero sound that is only feet leaving, an end that hands the same line to a new family (loop).
- **Learned:** the closed car passed every number and still looked wrong to a person: only heads showed over the door. A first sound mix passed too, with its horror bed 23 to 28 dB under the voice; measure the bed under words, not only the margin.
- Speech recognition on a whole take skips sentences (100 of 239 words heard); test the mix scene by scene (237 of 239).
- **Ask later:** YouTube Studio numbers, the retention graph, and whether any sound claim came.

## The Cradle finished (user, 27 Dec 2026)
- **The user's words:** "script is approved but we have to take care of every motion during when dadi think maa kar rahi hai and ma sochti hai dadi it should be clearly depicted you know what i mean", "Approve storyboard", "Approve, use the cloud", "Add horror sound", "The Cradle is finished". No change was asked for after the script; nothing was praised or flagged.
- **What was new:** two people's thoughts shown as blue night in mirrors, a loop whose first line means something else the second time, a shawl on a line that looks like mother until it falls, a clue nobody mentions (the black thread), everything falling silent when the cradle stops.
- **Told the user:** Milk packet, Manali Part 1 and The Second Lamp carry Epidemic Sound recordings; redoing their sound with CC0 ones was offered, no answer yet.
- **Ask later:** YouTube Studio numbers and the retention graph; match drops to the lines.

## Come Tomorrow finished (user, 31 Dec 2026)
- **The user's words:** "I watched the video. It was really good, although it could be better with some more dramatic sound effects and with some altered ... scene where the ghost is visible from behind the window and lightning is striking outside, something like that, and the child and his mother is sleeping, and you could have made the ghost more dramatic, like with red lipstick, like in Indian style, the chudel, the bhutniyas, right? But we will close this project as it is, but for the next time, just feed this instruction in the repo, save everything ... because from the next video on, in the Hindi horror, we will keep those things into mind."
- Earlier the same day, asked whether the last word should be made clearer or kept (parent chat): "Keep it as it is".
- **Liked:** the film as a whole, "really good". No single thing was named, so do not read more into it.
- **Wanted next time:** more dramatic sound effects; the ghost behind the window with lightning outside while child and mother sleep; a more dramatic, Indian chudail with red lipstick. Now rule H7.
- **Closed as it is:** change nothing in this film.
- **Ask later:** YouTube Studio numbers and the retention graph.
- **Added by the user after closing it, 31 Dec 2026:** "I saw in the very first frame when the fake mother called the son his name to let me in. So then I see when he lifted the blanket, the children inside, it was like he's stuck inside that blanket. And I have noticed the similar things in past video as well, but I didn't told you. So now I told you that it shouldn't look like this. It shouldn't look this unnatural. Okay. And moreover his legs was also not missing, but I see you cover it, they were not standing, they were just sitting on the ground, right? But we need to take care of this from the next video on." Now rule H8. The film itself stays as it is.

## The Dance No One Could Stop finished (user, 31 Dec 2026)
- **The user's words:** "Good. I like the video, overall concept of the video. The visuals, I like it, but I felt the video to be more like static rather than moving. The night and day, there is no gap between them. The people, they were standing at day, at night the same place the people are standing there. You know what I mean to say. And one more thing, the when they're dancing, they felt like 2D stickers. When they move a turn around, then it feels like the torso and the lower body is separate. So and we should have also make more scenes inside it to make the scene more alive. We should take more locations in, if you know what I mean. Just save this point. We will not re-render this video. This video is closed. Just fed the instructions somewhere, so next time we don't repeat the same mistake."
- **Liked:** the video, its overall concept, the visuals.
- **Not liked, and now rules:** static rather than moving (H9); no gap between day and night, the same people on the same spots (H10); dancers like 2D stickers, chest and lower body separate in a turn (H11); too few scenes and locations (H12).
- **Not said:** nothing about the sound, the voice, the story's facts or the loop, so do not read approval or a fault into it.
- **Closed as it is:** change nothing in this film, no new render.
- **Learned:** all four gates passed. The checks measure the camera and single pictures; none asks whether people move through the scene, where they are after the hour changes, or whether a turning body holds together.
- **Ask later:** YouTube Studio numbers and the retention graph.

## The House With One Extra Hand, the first long film (finished 1 Jan 2027)
- **Verdict (in Hindi, translated):** "Absolutely perfect: the whole story you made, all the free sound effects you put in between, all the character detailing, everything is perfect ... overall you have made a number one video, there is no doubt about it."
- **For next time:** better expressions for supporting roles (H13); things made properly, with full contact to the ground (H14).
- **Said on the way:** test: "mind blowing" sound effects; chapters 1 to 3: "details are on point", yet the ant and the train were too simple, so "everything should have meaning, should look real" (`long/DETAIL.md`); a pen went through a hand in chapter 1, shot 18: "we can't repeat this mistake"; no pendulum-like movement; the narrator's recording is not to be changed; do not work one chapter at a time.
- **Thumbnails:** first wanted from ChatGPT, then "Make the thumbnail in code. Don't use any third-party app", zoomed in, bigger text. Three delivered (`videos/poona-house/thumb/`).
- **Description:** for the long film the user asked for an SEO description and tags; Shorts keep the short shape of 26 Dec 2026.

## YouTube results of the whole channel, 24 Dec 2026 to 1 Jan 2027 (report from the user, 2 Jan 2027)
The user: decode it, see what works and what does not, choose new topics by it, and make more of the horror that works.
628K views, 4,944 watch hours, 324 net subscribers. Films of 1 and 2 Jan are incomplete.

| Film (folder) | Length | Views | Stayed | Viewed | Subs |
|---|---|---|---|---|---|
| No One Cries in This Village (`no-one-cries`) | 1:03 | 453,751 | 81.2% | 78.5% | 266 |
| Seven Children, Six Chairs (`musical-chairs`) | 1:05 | 36,191 | 87.1% | 79.7% | 19 |
| Don't Come Home (`dont-come-home`) | 0:58 | 34,680 | 83.2% | 79.2% | 13 |
| Whose Hand Are You Holding? (`lost-at-the-mela`) | 1:01 | 30,803 | 81.7% | 80.0% | 24 |
| The Second Packet of Milk (`milk-packet`) | 0:59 | 30,004 | 85.4% | 82.1% | 20 |
| Who Knocked Back? (`two-knocks`) | 0:55 | 19,111 | 82.3% | 76.9% | 9 |
| Don't Forget Dadi's Plate (`grandmothers-plate`) | 0:56 | 8,198 | 77.0% | 77.0% | 1 |
| Never Stay After the Last Train (`ghost-station`) | 1:12 | 5,756 | 78.5% | 60.2% | 10 |
| Never Answer at Night, Part 1 (`manali-tent-1`) | 0:57 | 2,850 | 74.3% | 73.7% | 2 |
| Footprints That Only Came In (`footprints-in-snow`) | 1:10 | 2,260 | 77.8% | 64.0% | 3 |
| The House Is Full (`house-is-full`) | 1:10 | 1,536 | 67.9% | 59.5% | 3 |
| Never Light the Lamp Again (`second-lamp`) | 0:53 | 1,532 | 70.4% | 65.0% | 3 |
| The Lake Full of Skeletons (`skeleton-lake`) | 1:13 | 1,157 | 71.7% | 46.2% | 2 |
| The House With One Extra Hand, long (`poona-house`) | 16:27 | 318 | - | 11.4% | 1 |

**Reading (ours, not the user's; 13 Shorts, so a lead and not proof):**
- All six films above 19K are invented, set in family or childhood life, and run 0:55 to 1:05. All three real-case Shorts are 1:10 or longer and were viewed 64% or less, so topic and length cannot be separated yet.
- Short length alone does not save a film: The Second Lamp is the shortest (0:53) and lost people at once.
- The winners' first line is understood alone and is already wrong. The House Is Full needed three lines to explain its deal.
- No One Cries is not explained by its numbers: Seven Children holds people better with a twelfth of the views. Do not promise a repeat.
- Long film: 2.4% click-through on 12.1K impressions, less than a day old. Too early to judge.
