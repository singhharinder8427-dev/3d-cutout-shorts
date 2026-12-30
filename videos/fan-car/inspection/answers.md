# Answers to the inspectors
**Plan, round 1:** all six serious faults and all small ones repaired in `map.js` and `storyboard.md` v2, except:
- *Voice trims under 0.1 s (24 of 64):* left as they are. Every one lies inside a stretch of silence measured under -39 dBFS, at least half of the kept pause stays on each side, and speech recognition still finds every word, so no consonant is touched. The rule protects consonants; undoing the 24 would only make the pauses uneven.
**Plan, round 2:** all repaired (v3). The dial now stands behind the car's tail, clear of the wing, and `route_check.mjs` has a line-of-sight test. The two voice trims at "team" and after "its" are undone; the other 22 small ones stay as the inspector allowed.
**Plan, round 3:** the can stands beside Mechanic A (-9.5, -11.35), its size is in the plan, and `route_check.mjs` measures how much of the fan is hidden. The green flag at 61.9 is dropped, the chief's hand moves to 67.6-67.9.

## Before the picture gate: every LOOK of the one-go check, opened and answered
- **2.27 s, the wrench "jumps"**: my first answer here was wrong. It did jump; repaired after round 1 (below).
- **22.60 / 22.97 s, the stamp moves while "the hand beside it stays still"**: the hand is the pivot. The long stick swings through the official's hand onto the board and back; the drawn arm follows the stick.
- **27.97 s, the green flag**: the same, the wrist turns and the cloth swings; the hand stays on the pole.
- **39.57 s, the boss vanishes and the dusty boss appears**: the change of clothes happens inside the opaque dust cloud (39.4 to 40.2 s), only the boots are below it. It is the joke of the line, "a face of dust".
- **45.00 s, the pink car**: it slides past close to the lens at the end of the oil beat; it is a fast car, not a jump.
- **11.2 to 13.1 s, the slowest stretch**: the lid goes from the can onto the fan while the boss walks in; the camera holds so that the hiding can be read.
- **Beat 13, "lens inside solid"** in the first run was the trailer van, not visible at that time but counted; it now waits far below the ground until 58.2 s and the beat passes.

## Picture gate, round 1: what was repaired
1. **The rug (29.1 to 30.9 s)**: the boss crouches low on both boots, hands on the roll, and gives it ONE shove (29.40 to 29.66 s, on the word "rolls"); the roll then opens on its own and slows down while his hands go to his knees, and he stands up at "behind". Arms keep their normal length. (The board says he kneels; the crouch is the same beat in a pose the new people have.)
2. **The wrench (2.12 to 2.60 s)**: it now swings in one move from beside the ring, in front of him, up to the bolt; hand and wrench share one path.
3. Rug and hands: see 1. 4. The clock keeps +34 until 70.95 s, out of the picture. 5. Mechanic A pushes with both hands on the rear tyre, then on the tail; the reach is limited so the arms never stretch. 6. The lap board is smaller and lower: his mouth is free and the caption does not cover the board. 7. Three of the five papers are torn in two at "so furious" (63.75, 63.95, 64.05 s), the halves fall, and two bosses stamp harder. **Dropped from the board: the fainting**, the new people cannot fall with real depth yet (kit README, "not built yet"). 8. Mechanic B cheers at the win; he cries only when the car goes. 9. A's hands hold the ring lower, the arm crosses his chest, not his throat. 10. The oil no longer mirrors the sun as a white disc.

**Contact sheets in round 1** had wrong time labels (tool fault, fixed since in `inspector/sheets.py`). The round 1 Inspector noticed it and judged from the pictures re-sorted by the time in their file names, plus 259 stills of their own, so no pass rests on a wrong picture. The maker saw each fault at the second it was reported for (the clock from the code only, it was not drawn before the repair). The repair sheets are made with the fixed tool.

## After the picture gate: small repairs, for the final Inspector (who also answers P2, P3, P4, P9, P10, P13, P16)
- **50.13 to 50.30 s, the oil**: the edge is round and fine now (`fx.js`, four times as many points, softer wiggle).
- **54.70 s, found in the film check**: a spectator's head filled the lens for two frames as the camera left the child. The spectators within 1.5 m of the lens path (54.4 to 55.1 s) are gone (`world.js`); only the part 54 to 60 s was rendered again. They stand behind the camera or far off in every other part.
- **Thumbnail**: 48.50 s in place of the planned 3.40 s, which measures +5.3 (too warm for a thumbnail).
- **Left as they are**: the sleeve over the jacket at 29.7 s and the falling paper half at 64.4 s.
- **The film check's LOOK moments** (27.27, 29.03, 31.60, 33.33, 34.17, 37.00, 37.67, 49.33, 50.90, 51.27, 51.47, 54.40, 56.93, 73.73 s) are the fast camera or the fast car; each was opened.

## Final gate, round 1: what was repaired (only the parts 48-54, 54-60 and 66-72 s were rendered again)
1. **The straw (52.0 to 54.3 s)**: shorter, bent towards the face; its tip sits at the kit's own mouth position in every expression, and it no longer sinks when the box crumples.
2. **The chief's far hand (66.3 to 67.1 s)**: it walks over the top edge of the lid to her side as the lid turns; both hands have their arms, and there is no jump at 67.0 s any more.
3. **The tyre smoke (57.0 to 57.8 s)**: each puff fades in above the asphalt, so the ground does not cut it into steps.
4. **The lid on the open track (57.2 s)**: it is not there until the car is being loaded.
- **Left as they are (small)**: the ring over part of Mechanic B's face (0.3 to 1.0 s), Mechanic A's long arm across the lid (12.8 to 13.4 s), the empty track at 64.67 s.
