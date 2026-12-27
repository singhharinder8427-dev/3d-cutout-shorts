# Storyboard v1: Don't Come Home (one camera, 20 beats, 57.2 s)

Voice: the user's take, 226 words, pauses shortened only. Film **57.2 s**. Title: Don't Come Home.

## The one scary connection (HI-B6)
**The same boy is on the phone in Maa's hand and at the table right beside her, eating.**
- **Before** (0 s): one boy in a hostel room, his mother on his phone. On that small screen somebody sits behind her: the same yellow shirt.
- **Both halves in one large, held picture** (4.0 to 9.1 s): first Maa in the middle, the phone in her hand showing him, and him again at the table (2.3 s); then the camera moves in until **only the two of him fill the frame, side by side, the same size**: left, in the phone, he laughs; right, at the table, he eats without looking up (2.2 s). Same hair, face, shirt, price tag.
- **After** (55.3 to 57 s): the two of him again, now face to face: in the phone he smiles, in front of it he is terrified. Who is where has swapped.
- **The difference**, for whoever looks: he is a mirror picture. He eats with the **left** hand, his hair parts the other way, his mole is on the other cheek, the word चाय on his shirt and the price tag read backwards, the red thread is on the other wrist.

## The route: she never cuts, she flies through the glass
Two rooms, joined by the two phones. Your phone's glass is a real window into the flat, and Maa's phone's glass is a real window into the hostel (drawn live). The camera flies through it and is on the other side.

**Route in one line:** your hostel desk → **into your phone** → Maa's flat, to him behind her → back to the three → in on the two of him → Maa's face → Maa and her phone (you talk) → her smile, her shaking hand → **into her phone** → your new shirt → **into your phone** → past Maa to him → back to the three → after him to the inner door → **into her phone** → your cold hands, Papa's photo, you and Maa in the phone, her whisper, your shout → **into your phone** → Maa close, the door behind her → the phone falls with us in it → he picks us up → his face → **out of your phone, backwards** → the first picture.

**Paper test** (`node route_check.mjs`): the picture is continuous at all six crossings (0.000 m, 0.0 degrees), fastest 2.8 m/s, fastest turn 66 degrees a second, hardest jolt 63 (limit 105). 52 heads, phones and photos tested: all inside the frame and above the caption band.
**Height plan:** the lens stays at 1.12 m for the whole film. One descent and one climb: it falls with the phone (49.95) and is picked up again (51.7). The fall is the film's one fast moment.

## Two places (plans, metres)
```
HOSTEL, night, cold blue + one warm desk lamp        FLAT, night, warm bulb + pale tube
  back wall z -1.45                                      INNER ROOM, dark: Papa's photo, garland, red bulb, a small table
  window (city lights)  [PAPA'S PHOTO on a shelf]       ---[DOOR x 0.25, shut]------------- wall z -2.1
  bed, half-packed rucksack   clothes line              fridge   window, curtain   HIM on his chair (0.62,-0.85)
        YOU (-0.27,-0.6) on a chair                             MAA on her takht (-0.38,0)   dining table, thali, tea
  desk: bowl, books, lamp, YOUR PHONE (0.13,0.15)              her phone in her hand (0.06,1.06,0.5)
        lens starts at z 1.4                                  lens comes in at (-0.7, 2.8)
```
**Hostel, lived in:** iron cot with a checked sheet, rucksack with a kurta hanging out and a box of petha tied with string (a gift for home), clothes line with a towel and socks, bucket and mug, steel trunk, timetable, cricket bat, kettle, noodles bowl, textbooks, a steel glass, plug board with chargers, fairy lights, ceiling fan.
**Flat, lived in (a small north Indian town, two rooms and a kitchen):** takht with a block-printed sheet and bolsters, dining table with a plastic cloth, steel thali with dal, rice, roti, achar, water jug, pressure cooker, fridge with magnets and a cloth cover, small wall temple with a bell and diya, showcase with trophies and a doll, wall clock at nine, calendar, sewing machine under a cover, slippers in a row, tulsi pot at the window.
**No photo of Papa stands or hangs in the dining room** (`logic.md`): there is one on your desk side (hostel) and one in the inner room.

## Cast: all new (HI-B7)
| | Face, hair | Build, age | Clothes, shoes | Jewellery, marks | Not like |
|---|---|---|---|---|---|
| **You** | long oval face, **ears that stand out**, thick hair parted in the middle falling in two curtains, first thin moustache | 19, slim | **sunflower-yellow T-shirt with a navy ring collar, चाय and a steaming glass printed on it, a ₹299 tag on the sleeve**, checked pyjama, blue rubber chappals | mole on the left cheek, red thread on the right wrist | side parting (Milk packet, Manali, Second Lamp), curls (Plate, Cradle), glasses and orange shirt (House Is Full), boy of ten (Two Knocks) |
| **Him** | exactly you, mirrored | the same | the same, printed backwards | mole right, thread left | nobody |
| **Maa** | round soft face, tired eyes with lines, **grey streak in a side-parted low bun** | 48, soft | **lavender chikankari kurta with white embroidery, white dupatta with a lace edge**, white churidar, flat leather chappals | nose stud, small gold hoops, small maroon bindi, two thin gold bangles, one white earphone | sarees (Plate, House Is Full, Two Knocks), Kutchi shawl (Cradle) |
| **Papa** (photo only) | square face, thick black-framed glasses, trimmed grey beard | about 55 | white shirt, brown waistcoat | sandalwood garland | bearded turbaned farmer (Second Lamp), walrus moustaches |
Maa is a widow: no sindoor, dressed with care, never pitiful. The sister films are made in other chats (rule 30), so only their places and ideas from the brief were compared.

## Beats
Bold = the word the action lands on. Every person: cause → what they do → feeling. "In the phone" is live.

| # | From | Words | What we see | Camera | Sound |
|---|---|---|---|---|---|
| 1 | 0.0 | तुम **हॉस्टल** में हो, पर वीडियो **कॉल** पर माँ | **Frame 0: your fork is in the air, your eyes are on the phone and widen.** You lean in (puzzled). In the phone: Maa talks, and a yellow shirt moves behind her. Papa's garlanded photo hangs between you and the phone | glides from you to the phone and flies into it at 2.3 | ring tail, fan, fork on bowl; rush of air through the glass |
| 2 | 2.3 | के **पीछे** भी **तुम ही** बैठे हो | we are in the flat. Past Maa, **him**: he pushes rice into his mouth, chews, does not look up (blank, content). Maa sits stiff (afraid, smiling) | past Maa to him | spoon, wall clock |
| 3 | 4.0 | वही **चेहरा**, वही **बाल**, **टी-शर्ट** भी वही | **The three:** Maa lifts the phone in her hand beside her face; in it you look down at your own shirt, then up (baffled); on her other side he eats. On **टी-शर्ट** you pinch your shirt in the phone, and he wipes his hand on his | back to the three, held 1.5 s | clock, cloth |
| 4 | 6.3 | तुम **हँस** पड़ते हो, माँ ने पीछे **पुराना वीडियो** लगाया होगा | **The two of him, same size.** In the phone you throw your head back and laugh, pointing past the lens at him (relief). He chews on, slower. On **वीडियो** he stops for half a second, then chews again | in on the two, held 2.2 s, slow arc | your laugh, thin in the earphone; his chewing |
| 5 | 9.3 | पर माँ **मुस्कुराकर** कहती है, "**हाँ दीदी**, बेटा **आज ही** घर आया है" | Maa's face close: a wide smile, wet eyes; she touches the earphone, says the line with her lips, glances sideways towards him on **आज ही** (terror held down) | to her face, slow push | her voice, clock |
| 6 | 12.8 | तुम कहते हो, "माँ, मैं **दीदी नहीं** हूँ, मैं तो **कल** घर आऊँगा!" | Maa and the phone. In the phone you tap your chest, lips in time, then jerk a thumb at the packed bag (amused, impatient). On **कल** Maa's smile freezes and her eyes go wide: he is coming here | Maa and phone side by side | your voice small; one heartbeat |
| 7 | 15.5 | माँ **जवाब नहीं** देती, बस **मुस्कुराती** है, पर उसका **हाथ काँप** रहा है | she says nothing, shakes her head by a hair, still smiling (pleading). Down to her hand: the phone shakes, bangles tick, the wire trembles | her face, then her hand and phone; **into the phone** at 19.1 | bangles on glass, heartbeat starts |
| 8 | 19.1 | और ये **टी-शर्ट** तो तुमने **आज ही** ली है, पुराने वीडियो में **कैसे** आई? | hostel. Your left hand pulls the sleeve out, the ₹299 tag swings (proud, then your smile goes). On **पुराने** you look from the tag to the phone (cold doubt). Behind you Papa's photo, large and clear | out of the glass to you, then with your look to the phone and **in** at 22.0 | tag flick, fan slows |
| 9 | 22.0 | पीछे वाला **चुपचाप** खाना खा रहा है, वो भी **उल्टे हाथ** से | straight past Maa to him, close. Lips shut, chewing, eyes on nobody. On **उल्टे** the LEFT hand brings rice to the mouth; चाय on his shirt reads backwards | long glide to him | chewing too loud, heartbeat |
| 10 | 24.5 | तभी माँ **मुड़कर** उससे कहती है, "बेटा, **पापा को चाय** दे आना" | the three again. Maa turns her head to him, points with her free hand to the cup by his plate, lips in time (a mother's everyday voice, her other hand white on the phone). **In that phone, behind you, Papa's garlanded photo fills the corner.** You stop moving (did she say Papa?) | back to the three, held | cup steam, clock; a low note under पापा |
| 11 | 27.1 | "**ठीक है, माँ**," वो बिल्कुल **तुम्हारी आवाज़** में कहता है, और **कप लेकर** अंदर **चला** जाता है | he looks up for the first time, right at the lens, smiles, lips in time. Left hand closes on the cup, he gets up, walks round his chair with real steps, his back to us, pushes the inner door with the other hand and is gone in the dark | with him, then down to the phone in Maa's hand and **in** at 30.8 | your own voice, lower; chair scrape, bare steps, hinge |
| 12 | 30.8 | तुम्हारे **हाथ ठंडे** पड़ जाते हैं, क्योंकि **पापा** को गुज़रे **पाँच साल** हो गए | hostel. Your hands shake over the bowl, the fork rattles on its rim (dread climbing). You turn your head to the wall, and the lens goes with you: **Papa's photo, sandalwood garland, a small diya** (grief and horror) | hands, face, photo | fork rattle, breath cloud, bell-like low hit on पापा |
| 13 | 34.5 | ये बात **तुम** जानते हो, **माँ** जानती है, बस **वो नहीं** जानता | you and the phone. You look at each other: on **माँ** Maa in the phone nods once, the smile still on (understood). On **वो** the inner door behind her, ajar, lets out a moving shadow | you, then the phone, both in frame | heartbeat, a cup set down far away |
| 14 | 37.3 | माँ फ़ोन के **पास आकर फुसफुसाती** है, "बेटा, तू **घर मत आना**" | in the phone Maa gets up, comes close until her face fills it, looks over her shoulder, whispers, lips in time; a tear runs into the smile (love). You shake your head, hand to your mouth | the two faces side by side, slow breath in and out | her breath close to the microphone |
| 15 | 40.3 | तुम **चिल्लाते** हो, "**माँ, भागो!**" | you shout with your whole body, half out of the chair, free hand to the phone (panic) | back, then **into the phone** at 42.5 | your shout, music up |
| 16 | 42.5 | वो कहती है, "मैं **भागी**, तो ये तुझे **ढूँढने** निकलेगा" | Maa close, arm reaching to us: she holds the phone. She shakes her head, lips in time, calm now, tears falling (she has decided) | close on her | tender single string over the drone |
| 17 | 45.2 | तभी **पीछे** से आवाज़ आती है, "माँ, **पापा** कह रहे हैं, चाय में **चीनी** कम है" | behind her the door swings open: **he stands in it**, hands hanging, head a little to one side, smiling, lips in time. In the dark room behind him: the cup, steaming, in front of Papa's garlanded photo. Maa's smile dies; her eyes slide sideways; she does not turn (terror) | from her face back to both | **everything stops but the clock**; his voice; hit after चीनी |
| 18 | 49.0 | फ़ोन माँ के हाथ से **छूट** जाता है, और उसे **उठाता** है **वो** | her fingers open; we fall with the phone, land on the rug, look up: Maa stumbles back to the left, hands on her mouth. He comes with real steps, bends, his hand comes down over the glass; we rise and his face comes with us | falls, lies, is lifted | rush, crack on the floor, steps in the phone, breath |
| 19 | 52.6 | "माँ ने **बता दिया** ना? चलो, अब ये भी **बता दो** | his face, large, lips in time. The smile is too wide and he does not blink. Behind him Maa, small, weeping | nearly still, slow turn | near silence, his voice close and dry |
| 20 | 55.1 | **तुम** हो **कहाँ?"** | out of the glass: **the two of you face to face.** You press back into the chair, the fork held up in front of you like a weapon (frozen). On 56.7 the call ends, the glass goes black, you are alone with your reflection. Your eyes, the fork, the place: frame 0 | backwards out of the phone to the first picture | call tone cut; silence; the phone starts to ring: frame 0 |

The answer to the last line is the first line of the film: "तुम हॉस्टल में हो".

## Props table (B12)
| Thing | Before | Who takes it, when | Held | How it leaves, where it ends |
|---|---|---|---|---|
| Your fork | in your right hand at frame 0 | you | all film, never let go: over the bowl, rattling on its rim (31), held up in front of you (55.6) | frame 0 again: same hand, same height |
| Your bowl, books, lamp, glass | on the desk | nobody | - | stay |
| Your phone | leans on two textbooks and the steel glass | nobody touches it | - | stays; its picture goes black at 56.7 |
| Price tag | hangs on your right sleeve by a string | your left hand pinches it 19.5 to 20.9 | 1.4 s | let go, swings, hangs |
| Maa's phone | in her lap, in her left hand, while we look at him (2.3 to 3.9, out of frame) | her left hand, all the time | 3.9 to 31; every time we enter through your phone the lens itself is her phone, and she is seen with that arm reaching to us | slips out of that hand at 49.97, falls, lands 50.4 on the rug; **his** left hand takes it at 51.2; held to the end |
| Earphone and wire | in her right ear, plugged into the phone | - | to 49.9 | pulled out by the falling phone, falls with it |
| His rice and roti | thali on the table | his left hand, a mouthful at 0.6, 2.7, 5.2, 7.4, 22.8, 23.9 | plate to mouth | eaten; the plate stays |
| Tea cup | on its saucer by his plate, steaming | his left hand at 29.2 (**कप**) | 29.2 to about 31.3: table, round the chair, through the door | set down in front of Papa's photo in the inner room (heard at 36.5, seen from 45.5), stays, steams |
| Inner door | shut | his right hand pushes it at 30.1 | - | stays ajar with a hand's gap; his right hand pulls it wide open at 45.2 to 45.6 |
| His chair | under him | pushed back by his legs at 29.0, 0.15 m | - | stays there |
| Diya and garland at both photos | burning, hanging | nobody | - | stay |

## Camera moves per beat, measured on paper
1: 0.9 m in, 10 degrees right · 2: 1.6 m in, 12 right · 3: 0.75 m back, 14 left · 4: 0.8 m in and right · 5: 0.7 m to her · 6: 0.4 m back · 7: 0.5 m in, tilt to her hand · 8: 0.4 m in, 12 right · 9: 2.5 m in · 10: 1.5 m back · 11: 1.3 m in · 12: 0.3 m in, tilt 11 up to the photo · 13 to 15: 0.3 m in, 0.3 back, in again · 16: 0.8 m in · 17: 0.6 m back · 18: 0.95 m down and up · 19: 0.2 m · 20: 1 m back.

## Light
Hostel: blue night from the window, one warm lamp on the desk from the left; the phone's glow on your face. Flat: a warm bulb over the table, pale tube light behind; from 27 s the bulb dips a little each time he moves. Inner room: one small red bulb and a diya. Faces stay readable throughout. Nothing jumps: every change glides 0.4 s or more.

## Captions (rule 23)
White. Pale blue, barely shaking: **हाथ काँप रहा है**, **हाथ ठंडे पड़ जाते हैं**. Red, slightly larger, only for him: "ठीक है, माँ", "माँ, पापा कह रहे हैं, चाय में चीनी कम है", and the last line. Both phones sit above the caption band whenever the picture is held; only while the lens flies into a glass does the glass pass behind the words.

## Hero sounds
1 the rush through the glass (six times, each a little darker) · 2 your own voice from his mouth · 3 the stop: everything silent but the clock at 46.4 · 4 the phone's fall. The breaths left in the voice before 45.2 and 52.8 are for 3 and 4.

## Checks for the build
Nobody stuck in table, chair or takht (H3) · he walks away seen from behind (P7) · every step planted (P6) · no photo of Papa in the dining room · Maa's hand always at the phone's edge · the pictures 1/30 s before and after each crossing are the same picture.
