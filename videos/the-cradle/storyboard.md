# Storyboard v1: The Cradle (one camera, 15 beats, 57.0 s)

Voice: the user's own take (26 Dec 2026), 184 words, all matching the script. Only pauses were shortened (62.2 s to 56.8 s), never the speech; a longer breath is kept before "मैं तो यहाँ हूँ". Film **57.0 s**.
Title: Who Is Rocking the Cradle? White captions.

## The ideas that carry it
- **You are never shown the baby in the first shot.** You see a cloth cradle that kicks and cries. The last shot is the same picture, and by then you know what was in it. The film loops there.
- **The window is the clock.** One camera, no cuts and no fades: night becomes morning while the lens passes the window, and evening becomes night when you close its shutter yourself.
- **The cradle hangs lower every night** (75 cm, 60 cm, 40 cm above the floor). Nobody mentions it.
- **The hand is always coming out of the cradle.** In the dark a shawl on a line hangs behind the rope, so it looks like Maa standing there. That is why you relax.
- **The baby's black thread.** Morning: it is on his wrist. Third night: his wrist is bare, and the thread is tight on the wrist of the big grey hand. Never said.
- **The thing is never shown.** Only the hand, a weight in the cloth and a cry. No blood. The baby is safe in Maa's lap.

## One world: a round mud house in Kutch
```
                       back wall (z -3)
              [mirror 1]  quilt chest      [WINDOW, shutter]
            shelf, brass pots, radio      you, by day
                                               [mirror 2]
   Maa's    your        CRADLE           grandmother's stool, tea stove
   cot      cot     hangs from the beam      grandmother's cot, lantern
   (behind you)         shawl on a line
              water pots      [carved DOOR, embroidered hanging]
                       (z +3)
```
Round white clay walls with raised patterns and many small mirrors, a cone roof of thatch on one old beam, embroidered quilts, clay floor with a painted border. **Lived in:** two cots, stove and tea things, water pots, quilt chest, radio, calendar,
clothes on pegs, toys, slippers by the door, a photo of father (away working at the salt fields). Outside the window: flat land, thorn trees, one far light. Nothing from The Second Lamp is reused.

**Route in one line:** the cradle → round it → the window (night turns to morning) → Maa and the baby → Maa's mirror → with the cup to Dadi → Dadi's mirror → back past the swaying cradle → you at the window → the rope → Dadi and the beam → the window as you shut it
(evening turns to night) → after you to your cot → your eyes → over your shoulder to the hand → you relax → under the quilt and out again (third night) → your face, Maa behind you → turn with you to Maa and the baby → back to the cradle → along the arm → round the cradle to the first picture.

**Paper test** (`python3 route_check.py`): 44 landings, no problems. Fastest move 2.9 m/s, fastest turn 185 degrees a second, **the lens stays between 1.10 and 1.15 m all film and changes up/down once** (Standing Order 27), it never enters the wall or the cradle's swing, everyone named
in a beat is inside the narrow frame, first and last picture are the same place. The built scene is measured again with `tools/qa.mjs`.

## Cast (new people)
- **You:** boy of about 11, curly hair, white gathered Kutchi tunic with a red embroidered yoke, silver chain, bare feet.
- **Maa:** about 30, centre-parted plait, nose ring, white bangles, maroon tie-dye shawl, mustard skirt. Tired and loving.
- **Dadi:** white bun, round glasses, black embroidered shawl, silver anklets, walking stick. Laughs easily.
- **Baby:** yellow cap, kajal dot on the cheek, black thread on the wrist.
- **The hand:** one long grey adult hand, wet nails, one finger joint too many.

## Beats
Bold = the word a move or action lands on.

| # | Start | Words | People: prompt → action → feeling | What is wrong | Camera, and how it travels on | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | **पालना** अपने आप **झूलने** लगता है, रोना **बंद** | **Frame 0: the rope snaps tight and the cradle lurches, kicking inside.** Behind it, each swing uncovers your wide eyes over the quilt. Nobody stands near it. On **बंद** the kicking stops; you frown, holding your breath | the cloth sinks a little after the crying stops | close, round the cradle to show empty floor; on to the window: moon out, sunrise in | crying, creak, silence |
| 2 | 3.5 | माँ **खुश** है, तुम्हारा **छोटा भाई**, **सोने** लगा | morning sun. Maa lifts the baby, laughs, touches her nose to his (joy); he yawns on **सोने**. Dadi stirs tea and beams. You rub your eyes, half smiling | black thread on his wrist | out of the window light to Maa | birds, baby gurgle, spoon |
| 3 | 6.6 | माँ को लगता है **दादी**, दादी को लगता है **माँ** | see "Beat 3, motion by motion" | see there | with the cup from Maa to Dadi | cup, bangles, one soft creak |
| 4 | 10.7 | **खिड़की** से **हवा** | you alone saw the sway; you go to the window with real steps, hold up a wet finger, the curtain blows over your face on **हवा**; you nod (relieved) | the cradle still sways after the curtain drops | past the cradle to you and the window | wind, cloth |
| 5 | 13.4 | रस्सी **चरमराती** है, बहुत **बोझ** | Maa lays the baby down for a nap, tucks him in, turns away humming. You stare up at the knot, mouth open (doubt) | the rope twists, threads snap, dust falls; on **बोझ** the cradle drops a hand's width for a tiny baby | to the rope, then down it to the cradle | long heavy creak, thread snaps |
| 6 | 17.2 | दादी **हँसती** हैं, "छत की **लकड़ी** **पुरानी** है" | Dadi laughs with her whole body, points up, knocks the beam with her stick on **पुरानी**; dust lands on her glasses, she blows it off. You laugh too, too loudly (wanting to believe). Her mouth says the line | the beam answers one creak late | from the cradle to Dadi and you | laugh, two knocks, late creak |
| 7 | 21.7 | खिड़की **बंद** करके, पालना **फिर** | dusk outside. You pull the shutter to on **बंद**, bolt it, run to your cot, quilt to the chin (brave, then not) | the lantern flame stands straight, the hangings are still, **and the cradle starts to swing** on **फिर** | over your shoulder, then after you across the room | shutter, bolt, bare feet, creak |
| 8 | 25.9 | **डरते-डरते**, रस्सी पर एक **हाथ** | your eyes rise over the quilt; you follow the rope up; a small gasp on **हाथ** (fear) | fingers close on the rope one by one, a shape like Maa behind it. **A wall mirror shows the arm from the other side: it comes out of the cradle** | your eyes, then round behind you to look with you | heartbeat, dry fingers on rope |
| 9 | 30.4 | **अच्छा**, तो **माँ**, **आराम** से | you breathe out, shoulders drop, smile, pull the quilt over your head (safe) | the hand gives one more slow pull | you and the hand in one picture, then close; the quilt covers the lens | breath out, soft creaks |
| 10 | 34.5 | **वही** आवाज़, वही **हाथ**, "**माँ**, अब सो भी जाओ" | the quilt comes down: third night. You smile with half-closed eyes, no longer afraid, and say the line sleepily, lips in time | the cradle hangs almost at the floor. **On "सो भी जाओ" the hand stops, as if listening** | same two-person picture, push to your face | slower, deeper creak, then nothing |
| 11 | 41.3 | जवाब **पीछे** से, "**मैं तो यहाँ हूँ**" | your smile stays, your eyes slide sideways on **पीछे**; it dies on **यहाँ** | behind you, out of focus, Maa sits up and answers; focus goes to her on **यहाँ** | you in front, Maa behind | near silence, her sleepy voice |
| 12 | 44.7 | **पलटते** हो, माँ **बैठी** है, उसकी **गोद** में | you turn, the camera turns with you. Maa pats the sleeping baby and looks up: what is it? (puzzled). You go cold | the baby's wrist is bare | with your turn to Maa, down to the baby on **गोद** | music gone, baby breathing |
| 13 | 48.7 | तो फिर **पालने** में **कौन** | you turn back slowly (dread); behind you Maa sees it too and pulls the baby close | the cloth shows a knee and a shoulder, far too big; on **कौन** it turns over | swings back with your head | one low note, cloth stretching |
| 14 | 50.5 | वो **हाथ** पालने के **अंदर** से | you press both hands to your mouth (breathless) | the shawl slides off its line: nobody ever stood there. The arm bends over the edge **into** the cloth on **अंदर**; the black thread on its wrist | from the hand down the arm to the cloth | hit on **अंदर** |
| 15 | 52.9 | पालना **रुक** जाता है, कोई **रोने** लगता है, और **फिर** | Maa screams without a sound, the baby held tight; you back into her | the cradle stops dead in mid-swing on **रुक**; it kicks and cries like a baby, a little too deep, on **रोने**. The shutter flies open; on **फिर** the rope snaps tight and lifts it = **frame 0** | round the cradle, which covers you both at the last moment | dead stop, cry, gust, rope snap |

## Beat 3, motion by motion (the user: "it should be clearly depicted")
The rule: with the sound off you must see **who thinks what about whom**. The room is warm morning; the thought is blue night, inside a round wall mirror beside the head of the person who is thinking.

| Time | Word | Maa | Dadi | Mirror |
|---|---|---|---|---|
| 6.6-7.4 | माँ को लगता है | baby on her left arm, tea cup in her right hand. Her eyes go to Dadi first, then her head turns; a soft, thankful smile | sits on her stool by the stove, yawns behind her hand | Maa's mirror turns from morning to blue |
| 7.5-8.0 | **दादी** | tips her head toward Dadi; her arm makes a small rocking motion | rubs her tired eyes | **Dadi, bent over at night, pulls the cradle rope** |
| 8.0-8.4 | झुलाती हैं | two real steps to Dadi, the cup steady | looks up | the cradle swings twice in the mirror |
| 8.5-8.9 | और | arm goes out with the cup | both hands rise to meet it | - |
| 8.9-9.3 | **दादी** को | lets go only when Dadi's hands have closed on the cup | takes it, breathes in the steam, looks at Maa fondly | Dadi's mirror turns blue |
| 9.4-9.8 | लगता है | yawns, shifts the baby on her hip | nods toward Maa; one hand makes the same rocking motion | - |
| 9.8-10.2 | **माँ** | bends her head for the blessing | puts the cup down, lays her hand on Maa's head and strokes it: poor girl, up all night | **Maa at night, half asleep, pulls the cradle rope** |
| 10.2-10.7 | (breath) | both smile at each other, each sure it was the other | | behind their backs the empty cradle gives **one swing by itself**; only you see it |

Every motion has a start, a contact and an end: look before reach, fingers close before the lift, feet planted at each step, hands in front of what they hold.

## Light
Night: blue moonlight through the window and one low lantern; faces stay readable on a phone. Morning: warm sun in a shaft, sparks of light from the wall mirrors. Night 2: shutter closed, lantern only. Night 3: the lantern almost out, a thin line of moon at the shutter, Maa lit softly
so that she is a relief first.

## Every effect finished (Standing Order 12)
Rope: snap → sway → settle. Dust: falls → lands on Dadi's glasses → blown off. Tea: steam → sip → cup put down. Shutter: slam → bolt → rattles still. Shawl: slips → falls → lies on the floor. Cradle: stops dead → the cloth trembles → kicks.

## Sound (after the picture is locked)
Horror music from first frame to last, recorded sounds, a heartbeat that speeds up from beat 8. **Hero sound: the rope's creak** (Standing Order 28): heard first in frame 0, deeper every night, loudest in the gaps at 13.0, 17.0, 34.3 and 40.7.
Music tension: 1 0.4 · 2-4 0.15 · 5 0.4 · 6 0.15 · 7 0.4 · 8 0.7 · 9 0.3 · 10 0.35 · 11 silence · 12 0.5 · 13 0.8 · 14 1.0 · 15 0.95.

## Checks before the picture board
Short moving clips, sound off: **beat 3**, the hand closing on the rope, your turn in beat 12, the dead stop. Then the frames at 0-4 s, the last frame beside frame 0, every hand on what it holds, lip sync in beats 6, 10 and 11, `tools/qa.mjs camera`, then `tools/qa.mjs` on every beat.
