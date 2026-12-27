# English channel (Story Not Heard): the rules

**Only for English videos. Never apply a rule from this file to a Hindi video.** Rules for both channels are in `STANDING_ORDERS.md`; read those as well.
**New English instructions go here,** numbered E1, E2, … with the date, the user's own words and the video they were said about.

Look, name and about text: `brand/README.md`. Script: `SCRIPT_GENERATOR.md`.

## E1. True stories only (22 Dec 2026)
The channel's line is "True stories you missed." Every fact stated as true has two independent sources. No mascot, never a character in the branding.

## E2. Length: like Frozen Fruit, about 69 s (user, 26 Dec 2026)
225-240 words, not shorter. Said after Frozen Fruit's first results: "double down" on that style. Longer when the user approves it (Avalanche cannon: 79.5 s).

## E3. Skin tones: light, neutral, varied (user, 26 Dec 2026, Elephant fence)
"Don't make the skin colour this dark, it is too much of brown, some make neutral, make variation." The day grade darkens and saturates skin, so paint it lighter and less orange than you think. (Hindi films follow their own rule: people read as Indian at a glance.)

## E4. The voice step: just ask for the audio file (user, 26 Dec 2026, Fish plane)
"Don't throw this unnecessary comments over here." After the script is approved, hand it over and wait for the take: no voice-making instructions or options.

## E5. Styles the user asked for
- **Love stories** (22 Dec 2026): true, quiet telling, a mystery object in line 1, the reveal near the end, no mocker, no running gag. Example: `videos/clasped-graves/`.
- **"You" stories** (23 Dec 2026): true, told to "you", the real person named near the end. Example: `videos/storm-fall/`.
Unused ideas for both are in `NOTES.md` in this folder.

## E6. Outdoor scenes are colourful, with flowers in the grass (user, 26 Dec 2026, Fish plane)
"i like the colors and the scenes near the pond you make the flowers in the grass"; asked whether this should be a rule for every English outdoor video: "Keep it as a rule".
- Bright, clear colours and a light that changes with the story (morning, gold, grey, evening). Grass is thick with tufts and small flowers in two or three colours, where the place and season allow it.
- Where the story has water, show it well: reflections of the land around it, ripples, a natural shore with stones and plants.
- A new place every time (Standing Order 25): keep the richness, not the same lake. How it was made: `videos/fish-plane/world.js`.

## E7. Frozen Fruit is the reference for every English video (user, 27 Dec 2026, Buried underwear)
"The camera is too slow ... for english videos the perfect reference video is the farmer who freezes his own food, that video got 40K views, it is the perfect reference video, next time use that video for everything." (`videos/frozen-fruit/`, "Why Farmers Freeze Their Own Fruit".)
- Before a storyboard and again before the build, read its `script.txt`, `storyboard.md`, `schedule.js` and `scene.js`, and match its energy: camera, rhythm, length, humour, light that changes through the story, music and effects.
- **The camera is lively.** Measured there: 3.3 m a second of travel, 12 degrees a second of turning, 37 clear moves a minute. Buried underwear had 0.9, 3.5 and 11, the slowest of all English films.
- Duck army, second film (user, 27 Dec 2026): "camera movements are also good, but not fast enough. They are smooth." It had 2.8, 11 and 20. So: that smoothness, with Frozen fruit's speed and number of moves.
- Lively is not shaky: no bobbing (Standing Order 27), no jitter, no added shakes, no focus jumps. Bigger and more frequent smooth moves, not faster trembling.
- Its place, people and jokes are not copied (Standing Order 25).

## E8. Cold colours, not warm; the thumbnail too (user, 27 Dec 2026, batch english-1)
"I want you to make the ambience of the videos towards the cold colors, not towards the warm colors. Most of the videos that I am watching ... are toward the orange color ... When our thumbnail is warm, the video is getting less views. Whereas when our video and thumbnail is little towards the cold colors, our videos are getting good, great views."
- **Measured the same day:** Airship rope, Cherry helicopter, Elephant fence and Buried underwear are 66 to 99% warm frames, colour balance +14 to +20 (below 0 is blue). Frozen fruit, the most watched, is mostly blue midnight and green 3 a.m. (from its notes; no film file left to measure).
- **The base of every film is blue, teal, cool green, silver, white, violet.** Clear cold morning, overcast, blue hour, moonlight, snow, rain, sea light. Shadows blue. "Cold" is not grey or dull: E6 (rich colour, flowers, changing light) stands, with cool flowers and clean light.
- **Warm is an accent, small and earned:** one lamp, one coat, the payoff. Never the whole frame, never an orange dusk or a golden field as the film's look. Light may change through the story inside the cold family (steel dawn, clear noon, blue evening, moon).
- **Skin stays light and natural (E3):** do not paint faces blue.
- **The kit itself leans orange:** cream key on people, orange edge light, brown ground bounce. Change them for the film at the top of its `scene.js`, never in `kit/`: `LIT.card.rim`, `LIT.card.cream`, `LIT.interiorCard.key`, `LIT.daylight.hemiGround`, the `sun` colour of `addDaylight`, and `LIT.grades.<grade>.mul` (night uses 0.95, 0.98, 1.06). Starting points, to be judged by eye and by the meter.
- **Measure:** `/home/user/venv/bin/python inspector/cool.py <film, picture or folder>`: balance at most 0, orange-brown at most 30%, blue at least as much as orange-brown. First judged on batch english-1 (27 Dec 2026, balance -11 to -28): "Everything is perfect". Whether cold really brings more views is still to be seen in YouTube's numbers.
- **Thumbnail:** every film delivers `thumbnail.png`, a full-size frame of the film itself that is clearly cold, with one big readable subject, and `publish.md` names its second (a Short's cover is picked from its frames).

## E9. Never offer or make an idea twice (user, 27 Dec 2026)
"A few of the ideas we have already made the videos on them. Please don't repeat these mistakes. Our past video won't come in any new chat." (The duck vineyard was offered again a day after it was made: it lay on another branch.)
- Before offering any idea: `bash tools/made.sh` lists every video on every branch and every topic given to a maker. `main` alone is not enough. "Other ideas" lists in old sources go stale: check them against it too.
