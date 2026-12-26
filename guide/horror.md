# Horror script generator (Hindi, Small Tales)

Built 23 Dec 2026 from `guide/horror_research.md` and the user's corrections on the closet story. **Not yet proven by one of our uploads.** Read with `guide/hindi.md` and `channels/hindi/RULES.md` (Standing Orders 17, 19, 21, 22 and 23 are written out there).

## The user's rules
- **It is happening to the viewer** from the first word. No "YOU" label or name tag on screen. तुम in the narration is fine where it sounds natural (the user's own final take says "पर तुम तो घर पर अकेले रहते हो"). A real place or case is revealed late.
- **Fast voice (Standing Order 21).** Measured on the first fast take (Manali tent Part 1): 5.4 syllables a second, which `tools/script-check.mjs` now uses for Hindi horror. About 290 syllables fill 54 s; series parts may run to 60 s (`--max 60`).
- **Under 55 seconds** (at most about 290 syllables at the fast pace; the milk packet's 271 took 58.6 s with its pauses trimmed, 69.4 s as recorded), the voice with no pauses, **one continuous shot,** and **the viewer must not notice the end:** the last line runs into the first.
- More horror: tension, suspicion, small details, sound effects and music (planned with the script, added after the picture is locked).
- **Every line must make sense** (the logic table below). Devanagari, easy Hindi, Indian units, English title.

## What a story needs
1. **One odd, exact detail.** The topic alone (mother, ghost, "don't do this") gets no views.
2. **An Indian home thing:** milk packet, roti, slippers, ration card, water tank, quilt, tuition, lift of a society.
3. **One hook type:** a rule with no reason · a count wrong by one · a loved one who is not who they seem · a forbidden act · a safe everyday place gone wrong.
4. **A reason the person does not just leave or call for help** (a sensible explanation they believe for a while). If there is none, the story is not ready.
5. **A clue** early that pays off at the twist and does not give it away.
6. **A new story.** Never retell a hit (village sindoor, two mothers, fifth roti, class 13, mother's rope, salt at night).

## Shape
| Part | When | What |
|---|---|---|
| Hook | line 1, 0-3 s | something already wrong, happening to a person. Not scenery, not a legend, not a saying |
| First scare | by 15 s | one sound or sight |
| Check | 15-35 s | the person tries an explanation or a test; each step leaves it worse |
| Twist | 75-85% | changes what the clue meant |
| End | last 5 s | an open threat or question that reads straight into line 1; no explaining, no "part 2" |

**A story in parts:** Standing Order 22 replaces the End row (cliffhanger, then a comment question and "follow for the next part").

**Story ideas:** `guide/story_bank_himachal.md` (20 picked Himachal stories with our notes, plus links to the rest).

## Route
1. **Ideas:** 3-6 new premises, each with English title, premise, hook type, clue, twist and why the person does not leave. **STOP 1:** the user picks.
2. **Logic table first,** then the script (at most about 290 syllables, roughly 180-190 words, 10-14 lines).
3. `node tools/script-check.mjs videos/<slug>`: fix every FAIL.
4. **Read it once as a stranger,** line after line. Say each line aloud as if telling a friend: if a person would not say it that way, rewrite the sentence, not the word. Check which way everyone faces ("behind" changes when they turn). **STOP 2:** show the script. Then voice (slow enough to be scary, but it must still fit), storyboard and the rest as in `SKILL.md`.
5. **The user may change lines while making the take. The take is then final:** correct `script.txt` to the spoken words, never the other way round, and read the new lines for logic.
6. **Fix a hole in the picture when the words are fixed.** Milk packet: why would you not know the house next door is locked? Unpacked boxes: you have just moved in.

## Files (`videos/<slug>/`)
`lang.txt` (`hi`), `genre.txt` (`horror`), `title.txt` (English, 2-8 words, one picture, never the twist; the Why/How patterns are not needed), `script.txt`, `logic.md`, `sound_plan.md`, `approved.md`.

`logic.md`: these lines, then one table row for **every** script line, in order:
```
Clue: line 3
First scare: line 2
Twist: line 10
Invented or real: invented

| Line | When and where | Who is there, and how they got there | What the person believes now | Why they do not leave or act yet |
|---|---|---|---|---|
| 1 | morning, front door | the person alone | ... | ... |
```
Ask for every row: does it follow from the line before? Does anyone speak or act before the script brings them in? Is the time of day right? Would a sensible person have acted sooner?
Would this clue give the twist away? Could the thing really behave like this without being noticed? Does the last line stand as a full thought and lead into line 1?

## Locked look (user, 24 Dec 2026)
Indian horror starts from `videos/milk-packet/` (v3): Standing Orders 19 and 20.

## Acting and look (`kit/horror.js`, opt-in)
A horror scene imports `'/kit/horror.js'`; ordinary Shorts never load it. Example: `videos/horror-test/scene.js`.
| What | Names |
|---|---|
| Ghost looks | `GHOSTS.sari` (white gown), `GHOSTS.churail` (feet turned backwards), `GHOSTS.pale` (almost normal). Give each changed look its own `id`. `headShape: gaunt` + `ghost.rot` = starved face, veins, cracks |
| Ghost faces | `ghost`, `ghostGrin`, `ghostMaw` (jaw hanging), `ghostStare` (stitched mouth) |
| Ghost poses and marks | `deadHang`, `ghostReach`, `broken`; `marks.veil` 0 face clear, 1 one eye, 2 covered; `marks.headTilt` (about ±0.4); `marks.legs: 'turned'` |
| The person, turned right up (use these) | faces `dread` (just understood), `horror` (clenched teeth), `shriek`, `sobbing`, `breathless` (no sound), `glance` (it is beside them); `marks.fear: 2` (drained face, hair on end, drops); big black hands (the cards' own, Standing Order 15): poses `mouthed`, `shield`, `cheeks`; knees knock. Build it up over a film: dread, then breathless or glance, then shriek once |
| The person, milder | faces `terror`, `frozen`, `sideEye`, `terrorScream`; `marks.fear: 1` (cold face, shivers), `sweat`; poses `hush`, `cower`, `clutch`, `stunned` |
| Staging that frightens | **peek** round a door or almirah with fingers over its edge; **hang** from the ceiling (`marks.hang: 1`, `card.motion.lean = Math.PI`, feet at about 3 m); **tower** over the person (`card.group.scale` 1.1-1.2); **in your face** (lens 1.2 m away, under-lit). All four are in the test scene |
| Over time | `jerk(t)` (holds, then snaps), `tremble(t)`, `flicker(t)` |
| Light and lens | `horrorLight(card, { under, level, tint, side })` (under = lit from below the chin), `vignette(world)` |

Rules: **creepy, never gory** (no blood or wounds). Show her in steps: shadow or shape, then a part (hand, one eye), then the face. A still ghost with one small wrong thing is
scarier than a busy one. Keep her dim until the reveal; keep the person warm and readable. The close grin is the peak: use it once.

**Not yet tested:** these in motion (jerks, turns, flicker), in a full Short, and the backward feet at phone size (they read weakly in wide shots; show them close).

## True or invented
Invented stories are fine; never say "सच में हुआ था" about one. They need no "made up" note in the video (user, 23 Dec 2026). For a real case, say as fact only what two sources say, and write "based on a real case" in the description.

## Improve it from results
After each upload, ask the user for YouTube Studio's "viewed against swiped away" and "average percentage viewed", and write what changed here.
