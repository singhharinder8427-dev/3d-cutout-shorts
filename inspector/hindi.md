# Inspector, Hindi channel (Small Tales)

**Only for Hindi videos.** Read with `shared.md`. Built 26 Dec 2026 from all 5 finished Hindi films, the parked Closet guest script (nine versions of feedback), their approval logs, logic tables and `channels/hindi/`.
The House Is Full and The Cradle finished later (27 Dec 2026): their verdicts are in `channels/hindi/NOTES.md`, rules H2 to H5 in `RULES.md`. Checks marked *horror* or *series* apply only to those.

## Extra checks for this channel
**HI-S1** Script and captions in Devanagari, in easy everyday Hindi. No Sanskrit or bookish word (लेकिन, मदद, कोशिश). English words people really use are written in Devanagari. (user, 23 Dec)
**HI-S2** Say every line aloud as if telling a friend. If a person on the street would not say it that way, rewrite the sentence, not the word. (user, Milk packet: "some sentences looks off")
**HI-S3** Title in English, 2-8 words, one picture, never the twist. Indian units, with the number converted. (user, 23 Dec)
**HI-S4** Never claimed as true, and no "made up" note either. (user, Milk packet)
**HI-S5** *horror* `logic.md` has a row for every line: when, where, who and how they got there, what they believe, why they do not leave or call for help. Each belief is sensible. (user, Closet guest: five holes)
**HI-S6** *horror* The clue is planted early, is the ONLY thing out of place, and does not give the twist away or make a sensible person act sooner. (user, Closet guest: washed dishes would give her away)
**HI-S7** *horror* It is happening to the viewer from the first word, something is already wrong in line 1, first scare by 15 s, twist at 75-85%. No "YOU" label or tag on screen. (user, Closet guest)
**HI-S8** *horror* No story built on a death in the family: the user dropped one to play safe. Creepy, never gory. (user, Second Lamp ideas) **Exception (27 Dec 2026):** the user picked the five topics of batch `hindi-1` with the death written in the idea. There it is allowed: long past or peaceful old age, never shown happening, no cause dwelt on, told with care.
**HI-S9** Under 70 s (user, 26 Dec 2026, H4; again 27 Dec 2026: "under 70 seconds. A full horror story in one go without pauses"); 70 is the limit, not the target, so about 55 to 65 s and at most about 340 syllables; a series part up to 60 s. A film that is not a series part tells its whole story: no "part 2". The last line is a whole thought and runs into line 1. (user, Closet guest: a broken last line)
**HI-S10** *series* The part ends on a cliffhanger the picture has made fair, then asks for a comment and "follow for the next part". The whole story is planned before Part 1. (user, 24 Dec)
**HI-T1** The read is fast: about 5.2 to 5.5 syllables a second after trimming (Manali 5.2, Two Knocks 5.2, Second Lamp 5.5, Grandmother's Plate 5.5; Milk packet's 4.9 was called "very slow"). (user, rule 21)
**HI-T2** No audible pause except those the story needs, listed in `approved.md` (a knock waiting for its answer, breath held). `tighten_pauses.py --line 0.12 --inner 0.07 --thr 32`, then restore cuts under 0.1 s. (user, Grandmother's Plate)
**HI-B1** *horror* A ladder of glimpses: shadow, part, shape, face. The viewer sees before the person does. The close face is used once. (Milk packet, Two Knocks)
**HI-B2** *horror* One gesture means something harmless first and terrible later (one raised finger; two knocks). (Milk packet, Two Knocks)
**HI-B3** *horror* A hole in the story is closed in the picture (unpacked boxes show you have just moved in). (Milk packet)
**HI-B4** The place is Indian at a glance and lived in: bed, trunk with quilts, old TV, calendar, clothes on pegs, floor kitchen with chulha, rolling board and dough plate; outside a cycle, hand pump, washing. (user, Second Lamp, Grandmother's Plate)
**HI-B6** *horror* The storyboard names the film's one scary connection in a plain sentence and shows both halves of it together in one large, held picture, with a before and an after. Someone who knows nothing about the story gets it with the sound off. (user, 27 Dec 2026, batch hindi-1): "this connection should be felt simply. Even a normal person can feel what we want to amplify there"
**HI-B7** Every person is a new character: a cast table compares face, hair, build, age, clothes, shoes and jewellery with the people of all earlier Hindi films and the sister films. Clothes, food, objects and customs are Indian and true to the region. (user, 27 Dec 2026, batch hindi-1): "Don't reuse the same old characters. Use Indian attires, Indian culture"
**HI-P1** People read as Indian at a glance: hair, clothes (kurta, dhoti, saree, gamchha), skin, jewellery. (user, Milk packet: "we need the characters that give Indian vibe")
**HI-P2** *horror* Night looks like night: dark outside, one small warm light inside, faces still readable. (user, Manali tent)
**HI-P3** *horror* The fear on faces is big: dread, then breathless or glance, then one shriek; hair on end, drained face. (user, horror test: "the character needs more scary expression")
**HI-P4** *horror* Captions change colour with the fear when the caption plan was approved; red belongs to the ghost only. Otherwise white. (user, Manali tent)
**HI-P5** Small real details that only an Indian home has are in the picture (rangoli, rusty lock, newspaper, the roti in the plate, chalk on the wall). (user praised exactly these: Milk packet, Grandmother's Plate)
**HI-P6** Camera, measured: inside `calm/hindi.json`. If one number is over, look at that second in motion and say why it is right, or fail it.
**HI-P7** *horror* Look only at the pictures of the key moment, no words: say what is wrong in one sentence. If you need the narration to understand it, it fails, and that is serious. (user, 27 Dec 2026, batch hindi-1)
**HI-P8** Nobody looks like a person from an earlier film (open their boards or cast files and compare), and Indian clothes and culture are seen in every scene. (user, 27 Dec 2026, batch hindi-1)
**HI-F1** *horror* Recorded sounds, not code-made ones, CC0 only, each with its page in `sfx_sources.md`. Continuous music from first to last frame, a heartbeat that speeds up, breaths, gasps, a hit on each scare, 90-125 cues. (user, rule 17; sources as in Two Knocks)
**HI-F2** *horror* Near silence just before the biggest scare, and the scare is louder than the bed. (Manali tent, Two Knocks)
**HI-F3** Voice 10 to 12 dB over the bed; every word still recognised, dialogue in another voice included. (Manali 10.3, Two Knocks 11.6, Second Lamp 12.2)
**HI-F5** *horror* The horror bed is heard ALL the way through, not only on average: measure it against the voice in every 5 seconds of the film. Wider than about 15 dB under the voice for longer than 3 s is a fault, unless it is a planned near silence just before a scare (HI-F2). The first real scare never plays over a nearly empty bed, and a door, a step or a breath that brings someone in is heard. (found by the Fable comparison on Don't Come Home, 27 Dec 2026: seconds 3 to 17 lay 19 to 22 dB under the voice although the average passed; the door creak at 45.2 s was drowned, found by the Opus inspector; user, rule 17: continuous horror music)
**HI-F4** Description in the user's shape: one Hindi line, one English question, the headphones line, hashtags. Not a longer Hindi-only text. (user, Second Lamp)

## Film by film: what was said, and what it taught
| Film | The user said | Faults (who saw them) | Became |
|---|---|---|---|
| Closet guest (parked) | Liked v1, wanted more tension and small details | User: friend laughs from nowhere at 2 a.m.; nobody hides a year by walking at night; washed dishes give her away; broken last line; "you" tags; over 55 s | S4 HI-S5 HI-S6 HI-S7 HI-S9 |
| Milk packet | v3: "Mind blowing... now the Indian feel is coming: the rangoli, the style of house, the lock, newspaper below, the milkman, everything perfect" | User on v2: not Indian, people glide, no horror in the sound. On v3: the falling person looks 2D; voice too slow. User during the build: hands hidden and in the wrong design | P6 P9 P12 HI-T1 HI-P1 HI-F1 |
| Manali tent 1 | "Great video part one" | User on the board: sleeping people need real night; an empty bag looked like a person without a head | P18 HI-P2 |
| Second Lamp | "Rest of the video is perfect" | **User: the camera moves up and down, jitters.** User on the board: empty house, father stuck in the chair | P2 P11 B6 B9 HI-B4 |
| Grandmother's Plate | "Absolutely perfect", "detailing is A class", the house, the Indian characters, the roti | **User: the family leaves walking backwards.** Found: light jumping between hours, a roti flying by itself, a door frame flickering | P5 P7 P10 |
| Two Knocks | "Finished" | Found: body snapping at each knock, a hand and a person popping | P4 |

**Results so far:** Milk packet 14.8K views in 22 hours, 85% stayed, 0:47 of 0:59 watched, but few likes and no shares.
**Open wish:** real 3D characters (H1). The user asked to be reminded at the next Hindi video, and a test clip comes first. The engine must not start this on its own: the parent reminds the user when Hindi topics are picked.

## Already used: do not repeat the place, the people or the device
Milk packet: town house with rangoli, milkman with a cycle, rusty lock, one raised finger · Manali tent: snowy deodar forest, tent, four friends, echo, lantern · Second Lamp: village house, bearded father, oil lamp at the door, phone call · Grandmother's Plate: haveli with a yard, Dadi, plate, bolt on the inside, cat ·
Two Knocks: Mumbai chawl room, boy of ten, knocking on the wall, thing under the bed · Closet guest (parked): food disappearing, someone in the closet. The House Is Full: old rented house at half rent, line shouted at seven, four footprints in dust, your own voice from inside · The Cradle: round mud house in Kutch, cloth cradle, hand out of it, thoughts in mirrors, mother behind you.
