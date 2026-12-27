# Answers to the inspections
Script, round 1:
- Wave test: replaced. You now think it is an old video of you as the call's background; the shirt bought today rules that out.
- Photo: the flat's only photo hangs in the inner room behind a closed door; the early photo stands on your hostel desk. `logic.md`, Checks.
- Twist at about 70%: the finding (12), the warning (13) and its answer (15, about 80%) are one climb; the end was shortened. Finished films sit at 69-72%.
- Title: the user picked this topic under this title in the parent chat, so it stays unless they change it; "Give Papa His Tea" is offered to the parent. The viewer cannot know from it who must not come home, or why.
- Line 16 now says who picks the phone up. Right hand: a storyboard duty, in `logic.md` row 8.

Plan, round 1:
- 1 faces: his place, the phone's place and the phone's own framing changed (`calls.js`); both sizes are now in `route_check.mjs`: 29-32% against 32-33%. In the picture of the three your face went from 13 to 17%.
- 2 whisper: Maa comes to z 1.2 and the call's picture closes in on her: 26-27%.
- 3 exit: the cup at 28.72, the walk 29.0 to 30.9, and the lens leaves only after he is gone (dive 30.8 to 31.5).
- 4 pick-up: he starts at 48.3 during his own line; 3.5 m in 2.7 s, seen all the way; tested against table, door posts and Maa.
- 5 the doorway is a double door 1.06 m wide; he stands right, photo and cup are left; the sight line is tested.
- Small ones: all taken in; the phone glass is turned towards her (new section), the loop rings before frame 0.

Picture, one-go check (what each LOOK is):
- 28.97 / 29.23 his legs appear, jump: he gets up behind the table; until then his legs are drawn under the table on the seated card, hidden by it.
- 29.67 him flips front to back: he turns round to walk to the door; the card swings in 0.15 s.
- 41.90 you jumps: the lens pushes past you into the phone.
- 50.00 / 51.23 legs jump: Maa stepping back, seen from the falling phone, at the picture's edge.
- The rooms change at 2.30, 19.08, 22.00, 31.50, 42.45 and 55.08: compare the two pictures of each in `joins_*.jpg`; the lens flies through the glass.
- calm.json is unchanged (hindi.json); the phone's fall stays inside it.

Picture, round 1 (sent back), every point repaired:
- 36.95 Maa sat, then stood in one frame, other clothes: the embroidery was missing on the seated drawing; both now come from one drawing. She leans, dips and rises over 0.55 s (36.45 to 37.0), the skirt falling in steps; legs same white and width.
- 39.0 your hand: on your cheek, no longer under the mouth. Maa's whispering hand is beside her mouth, her two hands at 51.1 on her cheeks.
- 51.2: the lens is moved so his whole face is in the picture; his open hand comes into the middle of the picture, then closes round us.
- 12.4 to 15.5: the lens stands further back, he is whole beside the phone.
- 29.66: the turn no longer goes below 0.6 of the width.
- 30.25 / 31.1 / table leg: the inner room is black until he opens it again at 45.2 (no photo, no lamp before Papa's death is told); he fades into that dark while walking in. The little table is now a dark cupboard without legs.
- 26.0: Maa's face and eyes are turned to him while she asks. 11.2: her hand is at the earphone (one in each ear now).
- The call's clock runs. Terror stays on both faces (yours until the call is cut). Long arms hang in a bow. The red captions still lie over the shirt's lower half: the caption's place is fixed, letters have a dark edge.

After round 2 (passed), changed again: the one-go check had hidden failing beats (tool fault, fixed in b8377b0). Measured truly, 13 beats failed; repaired:
- Lens "in a surface" (beats 2, 4, 5, 7, 8): the room that is only seen in the glass stood unseen at the same place as the one the lens is in; it now stands 60 m away. The picture is the same.
- Lens 0.16 m over the floor at 50.5 to 51.2: now 0.25 m.
- Heads cut at the edge: 0.6 s and 36 to 40 s the lens stands a little further back, so you are whole beside the phone. Where the lens passes somebody on its way to somebody else, that person counts as passing (`extra`): you 0.75 to 3.0 and 55.0 to 56.05 (into and out of your phone), Maa 3.96 to 4.62, 25.1 to 25.2, 42.4 to 42.95 (out of the glass) and 46.25 to 48.9 (past her to the door), him to 12.4 (behind her phone).
- Round 2's small ones: the hand that picks us up opens in the middle, then goes round the lower edge (51.25 to 51.6). Maa's arm to the lens bows a little more but still looks nearly straight, since it runs towards the lens. The other three stay.

Final film (`out/dont_come_home_hindi.mp4`), what each LOOK of film_check is:
- P3 54.27: his lips between two words ("अब", "ये भी").
- P5 4.33 and 25.0: the lens pulls back past Maa and her phone; 31.27: it dives into her phone; 50.0: the phone falls; 51.6: Maa's face goes from horror to crying; 56.6: the call is cut and the glass goes black.
- P7 16.5: Maa opens her eyes after shutting them; the lens itself is calm.
- Picture gate round 3 passed on this exact scene; its six small faults stay and go into the last message.

Version 2 (`out/dont_come_home_hindi_v2.mp4`), after the user said "Fix both sounds" / "Fix the sound" (27 Dec 2026). New mix and one new encode from the same rendered parts; no new pictures:
- HI-F5, `bed_check.py`: the bed lies 5 to 15 dB under the voice in every 5 s (3 to 17 s before: 20 to 23 dB). No thin window. Average 10.1 dB.
- 45.2 s: the door creak is heard as the door moves (effects track -38 dB before, -21 to -24 now) and is loudest at 46.1 to 46.4 (-14), gone when he says "माँ".
- Speech recognition: 222 of 226 words in the mix, 219 in the bare voice.
- Colours: bt601 to bt709 once, labelled bt709; closer to the engine's own still than before (mean error 2.5 against 3.5 of 255).
- film_check LOOKs: the same moments as above, and 9.37, 32.47 and 41.37, where a face changes its expression.
