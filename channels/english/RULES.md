# English channel (Story Not Heard): the rules

**Only for English videos. Never apply a rule from this file to a Hindi video.** Rules for both channels are in `STANDING_ORDERS.md`; read those as well.
**New English instructions go here,** numbered E1, E2, … with the date, the user's own words and the video they were said about.

Look, name and about text: `brand/README.md`. Script: `SCRIPT_GENERATOR.md`.

## E1. True stories only (22 Dec 2026)
The channel's line is "True stories you missed." Every fact stated as true has two independent sources. No mascot, never a character in the branding.

## E2. Length: like Frozen Fruit, about 69 s (user, 26 Dec 2026)
225-240 words, not shorter. Said after Frozen Fruit's first results: "double down" on that style. Longer when the user approves it (Avalanche cannon: 79.5 s).

## E3. Skin tones: light, neutral, varied (user, 26 Dec 2026, Elephant fence). REPLACED by E10 on 30 Dec 2026
**No longer in force for new films: everyone's skin is paper white (E10).** Kept for the record:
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

## E8. No orange veil, but warm colours stay and are used wisely (user, 27 Dec 2026, corrected the same day and again 2 Jan 2027)
**First said:** "make the ambience of the videos towards the cold colors, not towards the warm colors ... they are toward the orange color ... When our thumbnail is warm, the video is getting less views. Whereas when our video and thumbnail is little towards the cold colors, our videos are getting good, great views."
**Corrected after the first five films (batch english-1):** "That doesn't mean I told you to remove the orange color from the background from the essential things like soil, like floor, like in some other places. I just wanted you to remove the excessive orange color, the hue of the video. Now the video looks like they are all shooted in winter season."
**Corrected again (2 Jan 2027, before batch english-4 was built), newest, wins over the two above:** "I just realized that you have completely removed the orange color from the warm colors. I don't mean that you need to remove all the orange color, all the warm color. Just use them wisely, or the film look oversaturated."
- **Every film has real orange, red, gold and brown in it.** Warm colours are wanted: clothes, wood, soil, lamps, leaves, fire, a low sun. Plan two or three warm accents per scene in the storyboard and let them be clearly warm, not greyed or cooled down.
- **Wisely means not everywhere and not at full strength:** one or two strong warm things per picture, the rest calmer, whites still white. What was wrong before was one orange veil making everything oversaturated.
- **What to remove is the tint over the whole picture,** the orange veil of the light and the grade. Not the orange, brown and yellow that belong to things.
- **Things keep their own colour:** soil brown, wooden floors and logs warm, brick red-brown, sand sandy, sawdust like sawdust, hay yellow, skin natural (E3), lamps and fire warm. White things look white.
- **The light is clean and natural:** daylight may have a gentle warmth on the sunny side; clear blue sky, green grass, shadows slightly blue. A warm sunrise, sunset or lamp is fine where the story has it, for that scene, not as the look of the whole film.
- **The season is the story's own.** A summer or autumn story must look like summer or autumn. Only a story really set in snow, night or storm may be blue all through. In a batch the films must not all look alike.
- **Test by eye:** cover the title and ask "which season is it?" and "what colour is the ground?" Both answers must be the story's.
- **The kit leans orange** (cream key on people, orange edge light). Take that down for the film at the top of its `scene.js` (`LIT.card.rim`, `LIT.card.cream`, the `sun` colour of `addDaylight`), gently, toward neutral. Do not repaint the ground or the props blue, and leave `LIT.grades.<grade>.mul` near 1.
- **Measure:** `/home/user/venv/bin/python inspector/cool.py <film, picture or folder>`: colour balance of a film between 0 and +10 (was -6 to +6 until 2 Jan 2027; batch english-2 measured +2 to +5 and the user then missed the warm colours). Films called too orange measured +14 to +20, films called wintry -11 to -28. The band between them is ours, to be corrected by the next verdict. A story set in snow, night or storm: add `--cold-story "why"`, and the inspector judges the reason.
- **Thumbnail:** a frame of the film with one big readable subject, a little toward cold (balance -15 to 0), natural colours in it. `thumbnail.png`; `publish.md` names its second.

## E9. Never offer or make an idea twice (user, 27 Dec 2026)
"A few of the ideas we have already made the videos on them. Please don't repeat these mistakes. Our past video won't come in any new chat." (The duck vineyard was offered again a day after it was made: it lay on another branch.)
- Before offering any idea: `bash tools/made.sh` lists every video on every branch and every topic given to a maker. `main` alone is not enough. "Other ideas" lists in old sources go stale: check them against it too.

## E10. The new people: every English film uses them. LOCKED (user, 30 Dec 2026)
"Use new style and lock this style merge to main with important instructions use american hair colors and hairstyles use more items on shirts like tie belt a ha ky pocket patches like this ok" ("a ha ky": a hanky). Said after seeing old and new side by side.
**Read `kit/english/README.md` before writing a cast.** The people are in `kit/english/`; `node kit/english/lock.mjs` must say LOCKED.
- **Same for everyone:** paper-white skin, thick-and-thin brush line in soft black, black stroke legs with real boots, black stroke arms and round hands, our own faces and expressions.
- **Hair: American colours and hairstyles.** Blondes, browns, ginger, auburn, grey and more (`HAIR` in `kit/english/palette.js`), different for each person. This replaces "orange hair for everyone" of 28 Dec 2026. No pure black hair ("Dont use black hairs", 28 Dec 2026).
- **More items on shirts:** tie, belt, a hanky in the pocket, pockets, patches, suspenders, pens, badges. At least three on every main person, two on background people (our numbers, to be corrected by the user), fitting the job and the year.
- **People must not look alike:** own hair, silhouette, clothing colour and boots. New people in every film (Standing Order 25).
- **English only.** Never in a Hindi film. Finished English films are not changed.
