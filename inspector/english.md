# Inspector, English channel (Story Not Heard)

**Only for English videos.** Read with `shared.md`. **The reference film is Frozen fruit, for everything (user, 27 Dec 2026, E7; about 40K views).** Built 26 Dec 2026 from all 20 finished English films, their approval logs, build notes and `channels/english/`.
Not read, because other chats were still making them: Avalanche cannon, Chicken glasses.

## Extra checks for this channel
**EN-S1** True stories only. Nothing invented is presented as real; invented roles (the rival, the salesman) are named as invented in the description. (user, E1)
**EN-S2** Length: 225-250 words, 65 to 78 s once trimmed, not shorter. "You" stories: under 55 s, about 165 words. (user, E2, 26 Dec 2026 and 2 Jan 2027; "you" stories 23 Dec)
**EN-S3** Hook in the shape that has worked: the odd act, then "not to ..., but to ...". (line 1 of 12 of the 20 films; Frozen fruit, 25.1K views in 16 hours)
**EN-S4** The full house beats: quoted mockery, calm hero, "You see" stakes, running gag, both sides tested, "You see" fact with a number, "It's like" picture, gag in the last line. Switched off for love stories and "you" stories: no mocker, no invented quotes.
**EN-S5** Title: "Why ___", "How ___" or "The ___ That/Who ___", 4-8 plain words, not giving the answer away.
**EN-S6** Line 1 opens with the person and the act, no year in it. Line 2 brings trouble or a second question by about 10 s, more than someone laughing; every line from 5 to 20 s brings something new. (user, E11)
**EN-S7** `ask.json` has one like button, in the story's own words, where the audience first sees the hero was right (40 to 75%), gone before the last "You see" fact. The film's slot in `STATUS.md` is followed: short gag or not, subscribe button or not. (user, E12, E13)
**EN-T1** Pauses about 0.2 s between sentences and 0.1 s inside, "like the Frozen fruit Short". Longest silence in the finished takes: 0.15 to 0.42 s. (user, Elephant fence)
**EN-B1** Outdoor scenes are colourful: thick grass with small flowers in two or three colours, light that changes with the story, water with reflections and a natural shore. (user, E6, Fish plane)
**EN-B4** The storyboard names, for every beat, the season, the light and the natural colour of the ground and the main things. No orange tint over the picture, and no blue one either: soil is brown, wood is wood, summer looks like summer. Blue all through only for a story really set in snow, night or storm. (user, E8 as corrected: "like they are all shooted in winter season")
**EN-B5** The thumbnail frame is planned: which second, one big subject, a little toward cold, natural colours. Drawn without the caption, the odd act with a face reacting, never the answer. (user, E8; the second half is ours, batch english-2)
**EN-B2** No mascot, no character in the branding. (user)
**EN-P1** The people are the locked new style in `kit/english/` (read its README): paper-white skin, brush line in soft black, stroke legs with boots, American hair colours and hairstyles that differ from person to person, at least three items on every main person's shirt (tie, belt, hanky, pocket, patches). `node kit/english/lock.mjs` says LOCKED. (user, E10, 30 Dec 2026; replaces the older rule on skin tones)
**EN-P2** No glowing red eyes (`furious`) on ordinary people. (found, Ice trucker)
**EN-B3** The storyboard was compared with Frozen fruit beat by beat (`videos/frozen-fruit/storyboard.md`): as many camera moves, the same drive, a clear move on nearly every line. (user, E7, Buried underwear: "the camera is too slow")
**EN-P4** `python inspector/pace.py videos/<slug>` passes: the camera is about as lively as Frozen fruit's. Name any stretch where the picture only drifts. (user, E7)
**EN-P5** `/home/user/venv/bin/python inspector/cool.py videos/<slug>/out/stills` passes (or `--cold-story` with a reason that is true of the story). Then by eye, in five places: which season does it look like, is it the story's? Is the soil, floor, wood, brick its own colour? No orange veil, no blue veil. (user, E8 as corrected)
**EN-P6** The like button (and the subscribe button, if the slot has one) is readable, covers no face, hand or reveal, and is gone when `ask.json` says. Frame 0 shows the odd act, big, clear without sound. (user, E11, E12)
**EN-P3** Camera, measured: inside `calm/english.json`. If one number is over, look at that second in motion and say why it is right (a chase, a crash) or fail it.
**EN-F1** Sound: score-style music that follows the tension plus 70-90 effects, voice at least 13 dB over the bed on average; hero sounds 5 to 9 dB under the voice at their peak. (accepted on Fish plane and Elephant fence)
**EN-F3** `inspector/cool.py` passes on the finished film and on `thumbnail.png`; season and ground colours still read as in EN-P5; the thumbnail is a frame of this film, reads at the size of a stamp, and `publish.md` names its second. (user, E8)
**EN-F4** The like button's pop and click are heard softly and hide no word. (ours, E12)
**EN-F2** Description: what is true, what is invented, sources, "Voice: AI generated", 5-7 hashtags, one question.

## Film by film: what was said, and what it taught
| Film | The user said | Faults (who saw them) | Became |
|---|---|---|---|
| Ghost army | Loved the detail: sky, grass, trees, tank, river | User: feet off the ground, swinging, gliding; slow camera not on the voice; cuts, glides and flashes; last 10 s fast and mismatched; 1.19x voice "robotic" | T3 T5 B1 B11 P6 P23 |
| Cow eyes | Quality "improved a lot", good environments | User: first 4 s static; lions "like dummies" | B2 P8 |
| Dutch waterline | "Amazing", "one camera carrying the story" | Found: camera teleports, hoof under the ground, neon horse, camera inside a tree; last words showed the wrong thing | B10 B11 P16 |
| Iceland lava | "Mind blowing master piece", "99.99 perfect" | User: water without splash, hat fire goes out by itself, people only look worried. Found: ten motion faults | B4 B7 P4 P15 |
| Empty crossroads | "Perfect example of detailing, the acting, the color, the land road, the crash, camera" | Found: a thumb, glass and a car popping at joins; joke left too soon | P4 P25 |
| Jet tank | "Video is finished" | Found: snap pushes, six people popping in, a far fire behind the pipe | P18 P19 |
| Turning office | "Fantastic animation and details", storyboard and camera "on point" | Found: a sign that could not be read in time | P17 |
| Ice trucker | "Video is finished" | Found: camera drifting past a face and back, faces behind mirrors, dark hair on dark cab | P13 |
| Fake toll booth | Asked twice for music and effects, second time after a mix that was too quiet | Found: eight motion faults, lens through a wall edge | F4 P16 |
| Frozen fruit | On its results: "mind blowing"; "double down" | Found: people popping at 7 of 15 joins, ice splitting before the word | P4 P20 EN-S2 |
| Pisa tower | No verdict yet | Found: far shadows popping, three turns too fast, the big move hidden by the camera | P5 P19 |
| Clasped graves | "Video is finished" | Take without its last line. Found: palms not touching the wall, leaves dropping in one frame | T1 |
| Storm fall | "Mindblowing with the details, all the scenes, it feels alive" | Found: a cloud over the hero, gone in one frame | P4 |
| Airship rope | "Awesome animations and details", "Sound is good" | Found: a knot that appears in one frame | P4 |
| Sea hand | "Video is finished" | Found: five turns over 400 deg/s, an arm across the lens, a hat that looked like a cloud | P16 P19 |
| Elevator fall | No verdict yet | Found: gloves popping in, lens through a girder, 0.3 s of blank wall | P21 |
| Cherry helicopter | "All the details, everything brilliant, no flaw in camera motion" | **User: the helicopter and its wind cannot be heard when it arrives** | B8 F4 |
| Cow magnets | "Video is finished" | Found: tongue left out, a sideways snap, poster text off its edges, saw-toothed nostrils | P17 F2 |
| Fish plane | "Great perfect", colours, the lake, flowers in the grass, camera | Found: lake changing colour in one frame, focus jumps in four pans | EN-B1 P3 |
| Elephant fence | First draft: "not good, too much jitter and shakes, abnormal blurs". Board: legs "odd and crossed". Skin "too much of brown". Final: "Perfect" | The user stopped it although every test had passed | P2 P3 P8 EN-P1 |
| Buried underwear (27 Dec, first film of this engine) | "Daang mindblowing details in one frame", "but one thing the camera is too slow" | **User: camera too slow.** The gates only had upper limits, so all inspectors praised it as "calm". Found: soil through the clean cloth in the hook, seen only at the final gate | EN-B3 EN-P4 |
| Duck army (27 Dec) | "Better than this farmer film", camera "good" and "smooth" "but not fast enough", "we don't need to change anything, it looks good" | **User: camera still not fast enough.** The user accepted it with two faults the Inspector called serious: a cap flying without a hand (25.6 s), a newspaper gone in one frame (12.2 s) | EN-P4, limits raised |
| Stolen sun, Penguin guard, Sawdust snow, Rising street, Lightning mushrooms (27 Dec, one batch) | "All five videos are finished", "Everything is perfect". **Then, the same day: "Now the video looks like they are all shooted in winter season"; soil, floors and other essential things had lost their own orange.** About two small points in Rising street: "Leave Chicago as it is" | Accepted with 5 to 11 small points each (stiff ropes, a blank paper, a mop held by nobody for two frames): `small` was the right weight for these. **The user saw what every inspector had passed: the colour limits only asked for cold, so all five went blue** | E8 rewritten, EN-B4 EN-P5 EN-F3, two-sided `cool.py` |
| Holes in boat, Runway fire, Round ship, Fan car, Ice warship (30 Dec, one batch, first in the people of E10) | "All five finished" (31 Dec). Nothing singled out | Accepted with 4 to 9 small points each (a prop or hand that changes in one frame, a caption over a face for a moment, a stiff fish). Found by the parent: caption words on two thumbnails | EN-B5 sharpened |

**Keep, because the user praised it again and again:** details (9 films), camera movement (6), colours and land (2), acting and expressions (1), storyboard (1).

## Already used: do not repeat the place, the people or the gag
Ghost army: Rhine camp, inflatable tank · Cow eyes: savanna valley, sunglasses · Dutch waterline: polder, fort · Iceland: harbour town, herring merchant, burnt hat · Empty crossroads: crossroads, pumpkins, hubcaps · Jet tank: oil desert, coffee and cake ·
Turning office: 1930 street corner, coffee mug · Ice trucker: frozen lake road · Fake toll booth: highway booth · Frozen fruit: two strawberry farms, jugs · Pisa: Italian square, postcards, gelato · Clasped graves: Dutch cemetery, 1842 town · Storm fall: jet, thunderhead, pine wood ·
Airship rope: airfield 1932 · Sea hand: sunken tug, quay · Elevator fall: skyscraper shaft 1945 · Cherry: two cherry orchards above a lake, hair dryer · Cow magnets: autumn farm, county fair, fridge magnets · Fish plane: mountain lake, mule, toy parachute · Elephant fence: two Kenyan farms, steel fence salesman.
Buried underwear: two small farms on a cut bank, Swiss village, crow, sock, landlady · Duck army: Cape vineyard, duck cap, orange sauce.
Batch english-1, all five finished 27 Dec 2026, user: "Everything is perfect": Rjukan sun mirrors, Middle Island penguins and dog, Davos snow under sawdust, Chicago street raised 1860, Japanese lightning mushrooms.
Batch english-2, all five finished 31 Dec 2026: fishing harbour of 1712 with corks and a cabin boy, wartime airfield with a fire chief's bucket and dragon, fjord and pack ice with a porridge bowl and wooden spoon, Swedish racetrack 1978 with a rug and trash can lid, Canadian lake with an admiral's empty glass and straw.
In work elsewhere: ski-town cannons, chickens with glasses.
