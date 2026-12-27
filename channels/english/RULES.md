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

(E7 was given on a film of the experimental Inspector Engine and is on its branch.)

## E8. Cold colours, not warm; the thumbnail too (user, 27 Dec 2026, batch english-1)
"I want you to make the ambience of the videos towards the cold colors, not towards the warm colors. Most of the videos that I am watching ... are toward the orange color ... When our thumbnail is warm, the video is getting less views. Whereas when our video and thumbnail is little towards the cold colors, our videos are getting good, great views."
- **Measured the same day:** Airship rope, Cherry helicopter, Elephant fence and Buried underwear are 66 to 99% warm frames, colour balance +14 to +20 (below 0 is blue). Frozen fruit, the most watched, is mostly blue midnight and green 3 a.m. (from its notes; no film file left to measure).
- **The base of every film is blue, teal, cool green, silver, white, violet.** Clear cold morning, overcast, blue hour, moonlight, snow, rain, sea light. Shadows blue. "Cold" is not grey or dull: E6 (rich colour, flowers, changing light) stands, with cool flowers and clean light.
- **Warm is an accent, small and earned:** one lamp, one coat, the payoff. Never the whole frame, never an orange dusk or a golden field as the film's look. Light may change through the story inside the cold family (steel dawn, clear noon, blue evening, moon).
- **Skin stays light and natural (E3):** do not paint faces blue.
- **The kit itself leans orange:** cream key on people, orange edge light, brown ground bounce. Change them for the film at the top of its `scene.js`, never in `kit/`: `LIT.card.rim`, `LIT.card.cream`, `LIT.interiorCard.key`, `LIT.daylight.hemiGround`, the `sun` colour of `addDaylight`, and `LIT.grades.<grade>.mul` (night uses 0.95, 0.98, 1.06). Starting points, to be judged by eye and by the meter.
- **Measure:** `python tools/cool.py <film, picture or folder>` (needs `pip install numpy opencv-python-headless` in a venv): balance at most 0, orange-brown at most 30%, blue at least as much as orange-brown. The limits are ours until the user judges the first films.
- **Thumbnail:** every film delivers `thumbnail.png`, a full-size frame of the film itself that is clearly cold, with one big readable subject, and `publish.md` names its second (a Short's cover is picked from its frames).

## E9. Never offer or make an idea twice (user, 27 Dec 2026)
"A few of the ideas we have already made the videos on them. Please don't repeat these mistakes. Our past video won't come in any new chat." (The duck vineyard was offered again a day after it was made: it lay on another branch.)
- Before offering any idea: `bash tools/made.sh` lists every video on every branch and every topic given to a maker. `main` alone is not enough. "Other ideas" lists in old sources go stale: check them against it too.
