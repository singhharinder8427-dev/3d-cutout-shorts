# Answers to the script inspection, round 1
- Line 7: now one cause (steam from the kitchen below) for warm and wet.
- Line 2: the cup is now "an old one he has kept", not merely a whole one.
- Length: lines 12, 14, 15 trimmed; the twist moves later.
- Line 14 "station": the opening picture shows the platform, its yellow name board and a standing train. Planned in the storyboard.
- Soft ending: the cost must show in the tea seller (hollow, sleepless eyes on his cup) and in the thing seen behind you. Planned in the storyboard.
- Line 12: relief is acted out (listen, long breath, sweep, drink); "चैन से" is gone.

# Answers to the plan inspection, round 1
- First scare: the lens now stays on the drinking cup until 15.9, turns only on "अँधेरे में" (16.0-17.1), and has cup and face in one picture from 17.1, before "कोई चाय पी". New sights at 17.25, 17.5 and 18.0 in route_check.mjs. Fastest turn is still 253 degrees a second.
- Porter: now a woman with a new face, hair and clothes. Cast table compared with the finished cast files.
- Props rows for the porter's cups and the tea seller's half-filled cup added; glass and pens separated on the table.
- It enters from outside the right edge; the tea seller's look comes first, on अब वो, while he is in the picture.
- You are back in the picture when the steam rolls in (26.8). Your run is given in numbers and seen through the window on भागते.
- Open window: a freshly painted room.
- The pauses in the last ten seconds are not trimmed any further.

# Answers to the one-go LOOKs (picture gate)
- 0.03 s, porter's cup "moves by itself": she has just thrown it (it leaves her hand 0.12 s before frame 0, seen at 63.4 s).
- 0.30 / 41.07 s, a cup vanishes: it bursts; its 19 pieces start in the same frame.
- 1.10 s: the end of the poured stream, thinned to a thread first.
- 20.63 / 20.70 s: a wall lamp's thing at the picture's edge while the lens moves; you come in from the right edge with real steps.
- 31.70, 34.23, 43.57 s, the shadow: it fades in and out by opacity; the counter only notices when it passes a quarter.
- 40.27, 44.27, 52.20 s, legs: they come out from under the quilt, or go under it, in mid-hop.
- 28.57 to 28.60 s, pens: dropped into the cup from the hand above it. 30.77 s: a pen taken out by the thing nobody sees.
- 40.80 s: the throw. 53.20 s: you run behind the wall, seen again through the window. 54.73 s: you spin round at the counter (the card narrows, turns, opens over six frames).
- Cup, glass and pens in the air with no hand: that is the story (`userData.flies`).
- `stuck.mjs` (the ray test for people stuck in things) was run on the whole film: nothing cuts a person by more than 3%, and that is the cup they hold or the mattress they sit on.

# Answers to the picture inspection, round 1
- 58.1-59.5 s: its mouth is redrawn as two thick dry lips, wider than high, no ring and no lashes; your glass is now tipped with its rim between them, the same sideways tipping as in the air, and the water goes down.
- 44.25-46.8 s: the pillow stands behind him; he sits cross-legged, legs and feet seen in front of him on the mattress.
- 7.7-13.9 s: the cup is out of sight once it has been pushed down into the bag.
- 21.7-22.3 s: he takes the cup with one hand, carries it round the side of his head, and the other hand joins in front.
- 43.5 s: real steps to the edge of the bed, then a short hop. 42.7 s: lens a little higher, head whole. 56.27 s: his face between words is the same tired one. 55-56.4 s: no tear streams, a trembling mouth instead.
- Steam of the empty cup ends before he grabs it. Arms no longer sag through the table; glass, pen box and he himself stand nearer to each other. The fanning hand is beside his head. Goddess print: open eyes. Waistcoat and bag on the pegs have their real shape. The cup is held higher and the lens looks lower, so the caption covers less of it.
- `tools/qa.mjs` run directly: the merged room meshes are marked as open (they are many separate things in one mesh); the opening moves more in second 2-3.

- New LOOKs after the repairs: 40.20 / 46.57 s, crossed legs: he hops out of, or slides under, the quilt. 11.43 s: the tea seller lifts his cup. 28.57 s: the pens drop. 52.67 s: the glass drops back on the table, let go. 27.63 s: a step to the table.
- 14.20 s: you and the cup used to pop into the window inside the picture; that switch now happens at 14.02 s, before the window is in the picture.
- The full one-go was run again with the corrected tool: all 15 beats pass the numbers.
- 13.95 s and 30.57 s: a hand set off for the bed a few frames before its owner, so a long arm crossed the picture; the hand now changes place with him. Every arm was measured on every frame (`stuck.mjs ... arms=0.72`): none is longer than its reach.

# Answers to the picture inspection, round 2 (all six small points repaired before the render)
- Hops at 40.2, 44.1 and 52.2 s: the legs come out over the edge of the bed. 29.2-29.7 s: he puts the cup down with one hand, the other hangs beside him. 24.0 s: the drop hangs under the hand and falls to the floor. 22.2 s: the hand stays on the cup. 45.4-45.8 s: the glass is at his lips. 46.2-46.7 s: he leans over to put the glass back and draws the hand in at once; his legs stay in view until the quilt covers them.

# Answers to the film check's LOOKs
- P4 34.23 s: the bulb is switched on ("बत्ती जलाते हो"). P5: caption words changing, faces changing with the word, fast turns of the lens; 35.20 s his fright face starts on "पेन".
- S4: the four pauses are kept on purpose (approved.md): the sip in the dark (13.8), after the smash (42.9), the sip from your own glass (49.2), the drink behind you (58.9).
- HI-F5: `bed_check.py` measures the bed against the voice in every 5 seconds: never more than 15 dB under. It is hushed only just before the first sip and before your own glass. The whisper that brings the thing in at 57.1-58.4 s was raised.
