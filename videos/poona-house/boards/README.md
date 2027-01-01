# Storyboards, chapters 2 and 3 (1 Jan 2027), waiting for the user's approval
`boards.js` is the shot list and the drawings; `boards.html` draws both sheets into `out/`.
Recordings: `ch2/take_original.wav` (61.3 s), `ch3/take_original.wav` (68.5 s), `ch3/take_ramkrishna.wav` (2.7 s). All words checked against the script. Play them as recorded: no pitch, pace or tone change.
Chapter 3, shot 5: the cut sits in his own pause before "रामकृष्ण है" (12.75 to 13.60 s).

**Ours, not record** (never say in the film that these happened): the hand in the family photograph, the book, the flame, the page, the empty chair, the shut front door and the smooth dust, the sparrow, the bottle turning at the end of chapter 3, the brothers playing, the parents' photographs.
From the record: 23 April 9.45, the letter, body bent forward, arms hanging away, feet off the floor, as if gripped round the waist, face bright and surprised, "just come from Karjat".

Rules for the build: no swaying people; cuts and fades allowed; nothing passes through a hand (`w.hold`, see `ch1/BUILD.md`); Ramkrishna needs a solid body (he hangs in the air); stills and QA sheet before any render.

## Built and rendered (1 Jan 2027), waiting for the user's verdict
`house/tools.js` (acting and camera in short form, `Man` = solid Ramkrishna, `pushHand`), `house/places.js` (rooms, street, props), `house/film.js`, `house/sheet.py` (voice plan check and QA sheet). `ch2/scene.js` 17 shots, 90 s; `ch3/scene.js` 20 shots, 97 s; `plan.py` in each = where the voice sits. `c1`, `house`, `qa.html` inside ch2 and ch3 are links.
After the yes: sound (ch1/sound.py is the model), captions, fade in of chapter 2, render (about 13 min each), full watch.

Rendered: `ch2/out/pune-house-chapter-2.mp4` (90 s), `ch3/out/pune-house-chapter-3.mp4` (97 s). Render speed 0.18 to 0.19 s a frame. `house/finish.sh` joins picture, sound, captions; `house/snd.py` is the sound kit for the next chapters.
Found only in the real frames, so always look for them: a pose held still for 2 s (the prank), a page sinking into a page, a limb that flips in under 0.2 s, one frame flashes (measure every frame for sudden changes outside the cuts).

## Detail like the Shorts (1 Jan 2027): three shots done, waiting for the user's decision on the rest
`house/rich.js` (old plaster over brick, earth, real leaves, tiles, signs, pots, sacks, cow, well, bicycle, diya ...), `house/rich_ch2.js` (`richStreet`, `richShelf`, `richLane`, `spine`). Contact shadows and soft shadows are on for all of chapter 2 (`tech` in `ch2/scene.js`): the other 14 shots have NOT been looked at with them yet.
Measured, full HD, 4 workers, the same 60 frames: street 0.19 -> 0.41 s a frame, shelf 0.14 -> 0.24, banyan 0.20 -> 0.36. Setting up a detailed shot takes about 20 s more.
`qa.html?shots=1,3,6` checks only those shots.

## Full detail, all three chapters (1 Jan 2027, "Detail all 3 chapters")
- `ch1/relief.js`: walls and floors with relief (plaster, brick, cracks, flower tiles). `house/spines.js`: 26 named book backs. `house/deco.js`: `dress(w, [[name, ...], ...])`, everything a room is dressed with.
- `house/rich_ch1.js`, `rich_ch2.js`, `rich_ch3.js`: each chapter's own extra detail. Contact shadows and soft shadows (`tech`) are on in all three.
- Acting, cameras, cuts, sound and voice are unchanged. The chair in ch2 shot 13 stands alone on purpose: nothing near it.
- Checks: every shot, pen/watch/book/letter inside a hand = 0, no head newly cut or hidden.
- Measured at full HD, 4 workers, 60 frames each: 0.29 (ch1), 0.21 (ch2), 0.30 (ch3) s/frame, plus set-up per shot.
- `house/stills_times.txt` + `house/stills_sheet.py` make the chapter sheets and before/after. Rendered on the user's yes, 1 Jan 2027: 12 to 13 min per chapter; every-frame check matches the plain version (`out/plain-chapter-N.mp4`).

## Chapter 4 built (1 Jan 2027), stills and QA sheet shown, not rendered: waiting for the user's yes
- `house/real.js`: the chapter's own things built like real ones: `medicine` (glass, label, cork, liquid that stays level: call `level()` after turning it), `egg3`, `eggBasket` (48 eggs in hollows), `broken` (spreading egg), `almari` (doors open, lock), `key3`, `ant3`, `fly3` (jointed legs), `boot`, `sandal`, `umbrella`, `slate3`, `newspaper`, `bucket`, `rag`, and hands built round what they hold: `handOn`, `eggHand`, `rodHand`.
- `ch4/scene.js` 20 shots, 97.5 s; `ch4/plan.py` voice; bottle in shots 5 and 6 is one movement (`FALL`).
- Ours, not record: the last shot (egg turning, shadow of a hand that is not there: the hand is drawn with colorWrite off, only its shadow shows), the egg seller, the guest's looks, the fly, the ants, the wording of the diary line.
- To do after the yes: sound (bottle clink, air, cork, liquid, egg splats, key, fly, rain), captions, render.
- Sheets pick the newest still of a second (old ones stay in `out/stills`).

## Storyboards of chapters 5 to 9 (1 Jan 2027), drawn together, waiting for the user's approval
`boards/kit.js` (short sketch helpers), `ch5.js` 21 shots 1:44, `ch6.js` 28 shots 2:11, `ch7.js` 26 shots 1:59, `ch8.js` 26 shots 1:58, `ch9.js` 27 shots 2:05; `boardsN.html` draws sheet N into `out/` (`storyboard_chN.png`). Film in all about 16 minutes.
Threads through the chapters (build them in where they start): corks with dates on the sill (5, 8, 9) · her diary in pencil from chapter 5 on · marbles (5, 6) · slipper in the passage (6) · the wooden horse goes to the boy (7), the album (8), the table (9) · the bent flame (2, 8) · the pulled out sixth chair (2, 8, 9) · the picture turned to the wall, on the wall from chapter 5 on, turns in 9 · the gentle last inch (bottle 4, polish 6, boy's head and keys 9) · chalk rings round the bed legs (7).
**Ours, not record**: gossip and the neighbour's pot, the ink on the page (5), the chair seat giving way, the coins with a hole (6), the horse, the Major's club, the boy's plate that stays, the shadow in the window (7), the cook, the half roti, who the album boy's horse was, the writing chalk, the night at the window, the floating things, faces (8), everything after "पर याद करो" except the two facts of how the boys were set down (9).
Chapters 1 to 3 are locked: chapter 9 shows their moments again from new angles and must not claim details that are not in them.
