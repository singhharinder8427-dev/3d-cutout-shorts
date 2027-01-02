# Hindi channel (Small Tales): what is done, what is running

Only Hindi videos. Update after every Hindi Short. Moved here from `START_HERE.md` on 26 Dec 2026.

## Being made in other chats: do not touch (Standing Order 30)
Each belongs to the chat that is making it. Do not open its folder, use its notes or report on it, unless the user started this chat for that video. Its progress is in its own folder, not here.
- **No One Takes Photos in This Village** (`videos/no-photos-village/`, branch `claude/funny-curie-1vddnj`, 2 Jan 2027).

## The last long film
**"The House With One Extra Hand"** (`videos/poona-house/`, finished 1 Jan 2027, Hindi, real case, Poona 1928, 16:26, 1920x1080, 9 chapters): the Ketkar house poltergeist, an orphan of eight, and a hand nobody sees.
**Verdict: "Absolutely perfect ... a number one video".** FINISHED: change nothing. What to do better next time: **H13** (supporting people's expressions) and **H14** (things made properly, touching the ground). Title, description, tags: `publish.md`; thumbnails: `thumb/`.
The next long film starts from **`long/README.md`** (H15). The house, its people and the case are not to be used again (Standing Order 25). Closed by the user on 1 Jan 2027 ("Close the project"); Shorts cut from the film were offered and not made. YouTube results: not known, ask.

## The last Shorts
**"Come Tomorrow"** (`videos/come-tomorrow/` on branch `inspector/hindi-3/come-tomorrow`, 31 Dec 2026, Hindi horror, Small Tales, 71.1 s, 19 beats, looped; batch hindi-3): the Naale Ba legend in 1990s Bengaluru, a boy, his mother asleep beside him, and her voice at the door.
**Verdict: "It was really good, although it could be better".** FINISHED, closed as it is: change nothing. What to do better in the next Hindi horror film is **rule H7** (`RULES.md`): more dramatic sound, a lightning scene at the window, an Indian chudail with red lipstick; and **rule H8**: a person under a blanket must look natural, never stuck in it.
Sound: 65 recordings, all CC0. The place, the people, the knocking voice of mother and the writing on the door are not to be used again (Standing Order 25). The other films of batch hindi-3 have their own chats.

**"The Dance No One Could Stop"** (`videos/dance-to-death/` on branch `inspector/hindi-3/dance-to-death`, 31 Dec 2026, Hindi, a real case, Small Tales, 73.2 s, 17 beats, looped; batch hindi-3): the dancing plague of Strasbourg, 1518; you are the hired drummer.
**Verdict: "I like the video, overall concept of the video. The visuals, I like it".** FINISHED, closed: change nothing, no new render. What to do better from the next film on: **rules H9 to H12** (`RULES.md`): people who go somewhere, a real gap between day and night, solid bodies in every turn and dance, more scenes and locations.
Sound: CC0 recordings only. The town and its people are not to be used again (Standing Order 25).

## Before it: batch hindi-1, five horror films made side by side by the Inspector Engine
All Hindi, 27 Dec 2026, one whole story each, recorded CC0 sound, voices by the user. All four gates passed. Code saved on `main` at the user's request (27 Dec 2026). **No verdict from the user on the films yet: ask.** Film files are only in each film's chat, never on GitHub. Lessons: `inspector/batches/hindi-1/result.md`.
| Film | Folder | Length |
|---|---|---|
| Break the Cup | `videos/break-the-cup/` | 63.6 s |
| Don't Come Home (version 2; the user: "Fix the sound", done) | `videos/dont-come-home/` | 57.2 s |
| No One Cries in This Village | `videos/no-one-cries/` | 62.2 s |
| Everyone on the Last Boat Is Wet | `videos/last-boat/` | 63.3 s |
| Seven Children, Six Chairs | `videos/musical-chairs/` | 64.1 s |

## The Short before it
**"Who Is Rocking the Cradle?"** (`videos/the-cradle/`, 27 Dec 2026, Hindi horror, Small Tales, 57.0 s, 15 beats): a round mud house in Kutch, a curly-haired boy, his mother, grandmother and baby brother; a grey hand that comes out of the cradle. The user's own idea.
**Verdict: "The Cradle is finished".** Script, storyboard, board, picture and sound all accepted without a change; nothing singled out, so do not read more into it. FINISHED: change nothing. Film: `final/the-cradle.mp4`; title and description: `publish.md`.
**Sound:** 51 recordings, all public domain (CC0), no Epidemic Sound (`sfx_sources.md`, `sound_prep.py`, `cues.mjs`).
Reuse: thoughts shown in a mirror (`think.js`), hands keyed to where they must be (`HANDS` in `acts.js`), `route_check.mjs`, the hour as weights (`hour()` in `time.js`), a music bed made from recorded cellos and violins. The house and people are not to be used again (Standing Order 25).

## The one before
**"The House Is Full"** (`videos/house-is-full/`, 27 Dec 2026, Hindi horror, Small Tales, 69.6 s, 16 beats): an old rented house at half rent, a family of four, a landlord who never steps inside, and a line that must be shouted at seven every evening.
**Verdict:** "Approve the sound", then "Keep these sounds". Picture and sound accepted; nothing singled out as good, so do not read more into it. FINISHED: change nothing. Title and description: `publish.md`. New rules from it: H2, H3, H4.
**Sound:** 36 Epidemic Sound recordings through the user's free Higgsfield plan. The user was told a claim is possible, was offered CC0 recordings instead, and chose to keep these. For the next film offer CC0 first (`guide/audio.md`).
Known soft spot: in beat 15 Papa is partly behind Mummy (the user was told and did not ask for a change). Not answered here: whether to try 3D characters (H1); ask at the next Hindi video.
Reuse: one world for all beats (`class Beat`), the "stuck in things" test (`stuck.mjs`), `motion.js` (planted feet, footfalls that place the step sounds), `cues.mjs`. The house and the family are not to be used again (Standing Order 25).

## Before it
**"Two Knocks"** (`videos/two-knocks/`, 26 Dec 2026, Hindi horror, Small Tales, 54.8 s, 14 beats): one Mumbai chawl room at night, a boy of ten, his mother asleep on her mat, and a grey copy of him under the bed. The user's own idea.
**Verdict: "Finished"**, picture and sound both accepted without changes; nothing singled out, so do not read more into it. FINISHED: change nothing. Title and description: `publish.md`.
**Sound source settled for this film:** 39 recordings, all CC0 from freesound.org (`sfx_sources.md`), because Higgsfield's guide says its Epidemic Sound library needs a paid plan and the user's is free. The older films (Milk packet, Manali, Second Lamp) still have the open question below; the user was told.
Reuse: `time.js` + `route_check.mjs` (one camera curve checked in node before anything is drawn), named hand poses (`HANDS` in `scene.js`), solid sleeping body and heads (`people.js`, `cast.js`), `sounds.sh` + `cues.mjs`. The room and people are not to be used again (Standing Order 25).

## Before that
**"Grandmother's Plate"** (`videos/grandmothers-plate/`, 26 Dec 2026, Hindi horror, Small Tales, 55 s): an old haveli with an open yard, a curly-haired student, Dadi, a family of six, a sculpted cat, and a tall black thing seen in glimpses.
**Verdict: "absolutely perfect", "detailing is A class".** One thing missed: the family walks out of the gate backwards, still facing the lens. FINISHED: change nothing. Horror music and effects were added afterwards at the user's request (178 recorded cues; verdict: "Sound is perfect"). The user was told a copyright claim is possible (free Higgsfield plan), was offered CC0 recordings, and chose "Keep these sounds" (27 Dec 2026). Title and description: `publish.md`.
**Remind the user at the next Hindi video:** try real 3D characters (`RULES.md`, H1).
Reuse: `haveli.js` techniques (static parts merged by material and shared by all beats), `aim.mjs` and `route_test.mjs` (framing and camera checked in a second, no render), `reach()` in `scene.js` (arms that really touch things), `hourAt` (light that glides between times of day), `cat.js`.

## Earlier
**"The Second Lamp"** (`videos/second-lamp/`, 26 Dec 2026, Hindi horror, Small Tales, 52.2 s): a village house, new people, recorded horror sound. **Verdict: "rest of the video is perfect", one flaw: the camera bobs up and down.
Never again (Standing Order 27).** Finished: change nothing. Title and description: `publish.md` (short Hindi + English shape, the one the user prefers). Open: whether the Epidemic Sound recordings may be used on YouTube with the
user's free Higgsfield plan (the user was told; the same question covers Milk packet and Manali): settle the sound source before the next Short's sound.
Reuse: `furniture.js`, `village.js`, the seated pose and the 3D faint in `scene.js`. **Do not reuse** its camera (`frames()`).

**"The Fifth Name in the Echo", Manali tent Part 1** (`videos/manali-tent-1/`, 24 Dec 2026): 56 s, 14 beats, Hindi horror, first part of a 3-part series for Small Tales. Rendered on the cloud with 93 sound cues.
- **The user's verdict (25 Dec 2026):** "Great video part one". Finished: change nothing unless asked. The film is in the repository: `final/manali-tent-part-1.mp4`; title and description in `publish.md`.
- **What was new:** solid people (`people3d.js`), captions that change colour with the fear (`captions.js`), dialogue voices made from the user's own take (`voices.py`), her shadow, fingers and face in one computed tent cloth (`tent.js`), real night with one lantern, near silence before the answer.
- **What is still soft:** a head touches the picture's edge during a few quick turns; the sound was checked with numbers and speech recognition, not by ear.

## In progress and open
**"The Second Packet of Milk"** (`videos/milk-packet/`, 23 Dec 2026): the first Hindi Short and the first horror Short (Small Tales). The user's voice take is final; first video (v2) rendered and sent; the user's verdict (24 Dec): needs an Indian look, real walking, and real horror sound. **v3 APPROVED (24 Dec 2026): "mind blowing", the user posts it as it is. Its look is locked for Indian horror (Standing Order 19). Next: give people 3D depth when they fall (Standing Order 20, not built), and a long story told in parts.**

**YouTube, The Second Packet of Milk, first 22 hours (25 Dec):** 14.8K views and climbing, 85% stayed to watch, 0:47 average of 0:59, 108 likes, 0 shares. Retention graph still to come: ask for it. Details in `NOTES.md` in this folder.

**Hindi horror:** "The Second Lamp" is FINISHED (26 Dec 2026, see "The last Short"). Not Manali Part 2 yet (user, 25 Dec): ask what to make next.

**Also from the user (24 Dec): the voice was too slow for a Short. Next time get a fast read and have a sample approved first (Standing Order 21). "Long way to go": keep raising the horror.**

**Hindi horror (23 Dec 2026):** `guide/horror.md` (generator, logic table, script check, `kit/horror.js` acting and look) and `guide/horror_research.md`. The closet story (`videos/closet-guest/`) is parked.

**The 3D fall reminder** (their words, 24 Dec: "from the next horror video remind me this rule, we will build then, not now") **is done:** the next horror video was The Second Lamp, and its faint falls in real 3D. Reuse it (`RULES.md`, 20).

**Manali tent series, Part 2** (Hindi horror): not started. Everything needed is in `videos/manali-tent-2/CHECKPOINT.md`.
