# Storyboard: Never Overtake This Truck (one camera, 17 beats, 57.9 s)
Voice: the user's take, all 216 words found; 67.0 s to 57.5 s by shortening pauses only, speech untouched. Slightly longer breaths stay on purpose after the board changes ("हॉर्न मत दो!", "पापा को रोको!"), before "पर जीप रुकती ही नहीं", after the horn (line 16) and after "आवाज़ नहीं निकलती" (the silent scream). White captions.

## The one scary connection (HI-B6)
**Whoever is first screams without a sound, and the scream comes out as wet paint on the back of their own vehicle.**
- **First half (17.3-18.9 s, then 31.8-33.0 s):** the old driver in his big mirror, mouth wide open, no sound; and in one picture (32-33 s) the same mouth in the mirror on the right and the board on the left on which "बेटा, पापा को रोको!" climbs up letter by letter with his mouth.
- **Second half (55.3-57.4 s), one large held picture:** you kneel on the back seat facing the lens, mouth wide open, no sound; directly under your chin, on the jeep's own board, "पीछे रहो!" climbs up in the same yellow paint. Both lines stand whole from 56.3 to 57.45.
- **Before and after:** the jeep's board is seen empty and dry at 53.0-55.3 (black, the same red and cream border as the truck's). Then the words. With the sound off: his mouth and his board, your mouth and your board.
- **The loop is a match cut:** the last picture is the jeep's board, the first one the truck's board, same words, same border, same size and place in the frame (`route_check.mjs`: centre 0.498/0.431 and 0.498/0.429, scale 1.000). Only the board matches; round it the truck's painted crown changes to your screaming face, and that is the point: his place, then yours. In the last 0.45 s the word "रहो!" starts to run; frame 0 picks it up in exactly that state and it climbs back as the voice says it. So the first picture of the film becomes what the girl in the vehicle behind you reads.

## The paint (`paint.js`)
Yellow enamel on a black board, letters 30 to 45 cm high, two or three short lines, never under the caption. A change takes 0.6 s: every letter runs down in streaks and off the board, then streaks climb up from below and close into the new letters. Wet drips grow under the letters, drops fall from the board's lower edge onto the bumper and leave yellow spots there.

## How it is built, in one paragraph
The jeep stands still at the origin and the road, trees, stones, truck and vehicles move past it (8 km/h), so the lens can stay calm. Everyone is really seated: hips on the seat, knees bent, feet on the jeep's floor. The jeep is the open army kind, no doors, no roof, windscreen folded flat on the bonnet, so nothing stands in front of anybody (rule H3).
```
   mirror (his face)                       forward  -z
   [ cab: DRIVER at the open right side ]
   [ painted truck body ]
   [ THE BOARD ] lamps, lemon and chillies      tail 6.2 m ahead
        ~ the lens lives here ~
   [ bonnet, folded windscreen ]
      YOU (left)   PAPA (right, driving)
      steel trunk, quilt, milk can, back seat
   [ THE JEEP'S OWN BOARD, empty ]
        ~ the lens at the end ~
   [ second open jeep: GIRL (left), MOTHER driving ], then lamps, lamps, lamps in the fog
```
**Place:** a raised canal road on the northern plain, a winter night in thick fog. Patched tar, a worn edge line, mud shoulders with wet grass, mustard in flower on both sides, shisham trunks with the red and white painted bands of Indian road trees, electric poles, a kilometre stone (white, yellow head, black "12 कि.मी.", a broken corner, a red thread tied round it). No real place, company or number; number plates are bare. Truck: red, green, yellow and blue hand painting, lotuses, two peacocks, black tassels, lemon and chillies; nothing holy is mocked.
**Light:** fog lit by lamps: the jeep's yellow headlamps on the truck, the truck's two red tail lamps on your faces, a small warm bulb on the dashboard. When you are first the red is gone and your faces turn colder: nobody is in front of you any more.

**Route in one line:** at the truck's board → back over the jeep's bonnet until the whole truck is seen → round to the two faces → round to the board (words change) → round to Papa → up to the dripping paint → out past the truck's right corner, along its painted side to the mirror → back the same way to Papa's laugh → down to the left road edge, with the stone as it passes → back to two frightened faces → forward, over the bonnet: the fog thins, the jeep pulls out, board and mirror in one picture → round to your hand on Papa's arm while the painted side slides by → back along the jeep's right side to the road just behind it, across from the driver's open window: his whole cab and front wheel stand clear, the wheel stops, and the lens stays with him until his last word → fast along the road beside the jeep (looking out over the field, never at the jeep's tail) to its open right side, seen from in front: foot on the brake and front wheel turning in one picture → over the wing: empty road, no lamp ahead, held → round to the two faces → along the jeep's right side and back: a line of lamps → the nearest vehicle, a mother and a girl, horn → round to the jeep's back: you, your mouth, the empty board → down to the board = frame 0.
**Paper test** (`node route_check.mjs`): about 50 m (0.86 m/s), turning 38 deg/s on average, fastest about 8 m/s (40.5 s, back beside the jeep), quickest turn 262 deg/s (limit 345), 12 height turns in 58 s (limit 3 per 10 s), people and boards whole at the sampled moments (only Papa's head comes in from the left edge as the lens arrives at 41.2 s), never inside truck, mirror or jeep. It also samples horn, pedal, both wheels, bumper, passing truck side and empty road, and fails if the truck ever rolls backwards. Two wheels sit at the height of the caption (0.67-0.71) and are larger than it.
**Height plan:** 1.8 → one descent to 1.6 (faces) and there to 14 · one dip to 1.24 with the falling drop (15.3) · one climb to 1.95 (mirror) and back to 1.58 · 1.5 at the stone · 1.55 → one climb 1.74 (pulling out) to 1.98 (over the jeep, the driver) · one descent to 1.34 (the pedal) · one climb to 1.74 (the line) · one descent to 0.97 (your board). The slow turns between board and faces stay within 12 cm.

## Cast: everyone new (HI-B7)
| Who | Age, build | Face, hair | Clothes | Thing | Unlike anyone before because |
|---|---|---|---|---|---|
| **You** | 12, thin | round face, short black crop that stands up in front (and on end when he is afraid), big red woolly ear muffs on a yellow band | navy hand-knitted sweater with a white and mustard zigzag, brown corduroy trousers, canvas shoes | a shawl over the knees | the ear muffs (the monkey cap of the first plan was worn in Manali tent and Seven Children), the home-knitted zigzag sweater |
| **Papa** | 42, broad | heavy black moustache, thick brows, stubble; a mustard checked muffler wrapped over the head and ears and tied under the chin | olive quilted half-jacket over a cream kurta, grey pajama, brown shoes | brass bulb horn on the jeep's side | the wrapped muffler and moustache; Second Lamp's father had a full beard and shawl, House Is Full's was clean and in a shirt |
| **Truck driver** | 78, dry, kind | white hair to the shoulders, a white beard down to his lap (twenty years), sunken tired eyes, deep lines | faded khaki driver's shirt with frayed collar, a faded blue-white gamchha, a black thread with a small amulet | wheel, dried marigold garland, a yellowed calendar in the cab | the beard to the lap |
| **Mother behind** | 35 | hair parted and tied back, small green bindi, nose stud | purple woollen shawl over a pink kameez | her hand on the horn | first woman driving |
| **Girl behind** | 7 | two short bunches tied with red wool under a yellow ear-flap cap | sky-blue cardigan with big buttons | a paper windmill | cap with ear flaps |
The driver is alive and never evil: his faces are pleading, desperate, then weeping with relief.

## Props table (B12)
| Thing | Before | Hand, word | Held | Leaves | Ends |
|---|---|---|---|---|---|
| Steering wheel | on its column | both Papa's hands whenever they are free | always at least one hand (0-57.9), also on "जीप रुकती ही नहीं" | - | in his hands |
| Bulb horn (brass, rubber) | fixed in the middle of the dashboard, bell over the bonnet | Papa's left hand on "हॉर्न" (8.77): squeeze, let go | 8.45-9.1 | hand goes back to the wheel | fixed |
| Shawl on your knees | over your lap from frame 0 | your hands rest on it, pull it up at 25.6 | - | slides to the seat as you climb back, off screen (45.3-52.4) | on the front seat, seen at 53 s |
| Papa's sleeve | - | your right hand on "हाथ पकड़ते" (34.0) | 33.9-36.2 | you let go to turn to the truck | - |
| Handbrake lever | between the seats | one of Papa's hands pulls it at 41.75 ("जीप रुकती"), the other stays on the wheel | 41.6-42.9 | back to the wheel | pulled up, no use |
| Brake pedal | under the wheel | Papa's right foot, down at 41.04 as the lens arrives, again at 41.83 on "रुकती" | - | foot stays on it | pressed to the floor |
| Drops of paint | on the board's edge | nobody: that is the horror; they fall, splash, stay as spots on the truck's bumper | - | fall by gravity | spots |
| Trunk, quilt, milk can, sack | roped on the jeep's rear floor all film | nobody touches them | - | - | same place |
| Truck's wheel, door | in the cab | the driver's hands until 36.9; then he lets go, both hands on the low door, then on his face | - | - | - |
| Mother's horn button | on her wheel | her right hand on "हॉर्न देती" (50.3), twice | 50.2-51.0 | back to the wheel | - |
| Paper windmill | in the girl's left hand all film | the girl | always | - | in her hand |

## Beats
**Bold** = the word an action lands on. Everybody in the picture has a feeling and a reason.
| # | Start | Words | What is seen: cause → action → result, who feels what | Camera | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | "**पीछे रहो!**" … ये शब्द अभी **अपने आप उभर** आए हैं। | Frame 0: wet yellow streaks climb up the black board and close into "रहो!" under "पीछे", no hand, no brush. Drips run down. The lens backs off: a big painted truck rolling in fog, red lamps, swinging tassels and lemon. The stone "12" stands large at the left edge (2-3 s): first time. | at the board, backing away over the bonnet | paint: wet climbing hiss, truck engine, low drone, a hit on "उभर" |
| 2 | 4.29 | घने **कोहरे** में तुम और पापा … पीछे वाले **ठोक देंगे**। | Round to the open jeep: Papa grips the wheel and strains to see (tense), you hug the shawl and stare at the truck (uneasy, you saw it). Behind you two weak pairs of lamps rock closer. On "ठोक" you look back at them and shrink. | round to the faces, slow push | jeep engine, chain rattle, far horn behind |
| 3 | 8.54 | पापा **हॉर्न** देते हैं, तो शब्द **बदल जाते** हैं, "**हॉर्न मत दो!**" | Papa squeezes the brass horn, pon-pon (impatient). Round to the board: the letters run off it in streaks, and new ones climb: "हॉर्न" on its word, "मत दो!" on its word. First scare. In the turn (9.3-9.5) the stone "12" flits by: a glimpse, the second time. | round to the board, slight push out | the bulb horn (hero), wet run, hit on "दो" |
| 4 | 11.49 | पापा कहते हैं, "पहले से लिखा **होगा**…" | Papa waves it off with his right hand, tired and sure of himself, lips on his words. You point at the truck, mouth open: but it changed! (shocked). | round to both | heart starts low |
| 5 | 14.06 | पर रंग तो **गीला** है, अभी भी **टपक** रहा है। | The board close: thick wet drips on "मत दो!"; the lens sinks with them until letters, board edge and striped bumper are in one picture (bumper at 0.6 of the height, above the caption); on "टपक" drops fall and splash on it, yellow spots stay. | in towards the wet letters | drops, alone and clear |
| 6 | 15.91 | ट्रक के **शीशे** में बूढ़ा ड्राइवर **चिल्ला** रहा है, पर **आवाज़** बिल्कुल नहीं आती। | Out past the corner, along peacocks and lotuses to the big mirror: an old man with a beard to his lap, looking straight at us, screaming, mouth wide, pleading; and nothing is heard, even the music holds its breath. | along the truck's side to the mirror, held, then back | sound drops away on "आवाज़" |
| 7 | 19.50 | पापा **हँसते** हैं, "अरे, **गाना** गा रहा होगा!" | Papa laughs, slaps the wheel, sings along with a bobbing head (relieved to have an answer). You do not laugh: you look from him to the truck (worried). | back along the side to the faces | his laugh, engine returns |
| 8 | 21.70 | तभी वही **बारह किलोमीटर** वाला पत्थर **तीसरी बार** निकलता है। | The stone with the broken corner and the red thread comes out of the fog into the headlamp, "12 कि.मी.", passes close, the lens turns with it. You turn your head after it, counting on three fingers on "तीसरी" (cold). | down to the road edge, turns with the stone | wheel on gravel, low swell |
| 9 | 25.33 | अब पापा भी **डर** जाते हैं, "ये ट्रक हमें **गोल-गोल घुमा** रहा है!" | Papa's laugh is gone: white face, eyes on the truck, both hands tight, lips on his words. You pull the shawl to your chin and shake. | two faces, slow push | heart faster |
| 10 | 28.23 | **कोहरा** ज़रा **छँटते** ही वो आगे निकलने लगते हैं, और ट्रक पर लिखा आता है, "**बेटा, पापा को रोको!**" | The fog thins, wet road shines to the right of the truck; Papa swings the wheel, the jeep pulls out slowly, the truck slides left. The letters run off, and climb: "बेटा," "पापा को" "रोको!", each on its word. In the same picture the mirror: the old man screams the same words without a sound. | forward over the bonnet; board and mirror held together | riser, wet climbing, hit on "रोको" |
| 11 | 33.51 | तुम पापा का **हाथ पकड़ते** हो, पर जीप आगे **निकल** जाती है। | You seize Papa's sleeve, begging; he leans over the wheel, teeth clenched, and does not look. The jeep spurts; from 34.4 the truck's red lamp, then its painted side with lotus and peacock slide back right behind your head and fill the background. | round to both, rising slowly | engine strains, truck's side roars past |
| 12 | 36.45 | ट्रक वहीं **रुक** जाता है, और ड्राइवर **रो पड़ता** है, "**बीस साल** बाद ब्रेक लगा है!" | Side by side for a moment, then his tail lamps flare, his front wheel, clear and whole under the cab, stops turning (36.75-37.2), the cab dips forward and springs back, the driver is thrown forward with it, and the road line slides on under the truck.  The old man lets go of the wheel, stares at his hands, takes hold of the low door and weeps with joy, his beard blowing out of the window; lips on his words. The lens stays with him while the jeep leaves; then back to the jeep: you both stare after him, not yet understanding (startled). | from the road beside him, staying behind with him to the end of his line (40.28) | air brakes, engine dies, his sob, a hush |
| 13 | 40.41 | पापा भी **ब्रेक** दबाते हैं, पर जीप **रुकती ही नहीं**। | The jeep's open side: Papa stamps the pedal to the floor, once, twice, hauls at the handbrake (panic). The front wheel, big in the lower right of the same picture, turns and turns. You hold on to the seat, eyes on the pedal. | round the back corner to the open side | pedal thumps, ratchet, engine does not change |
| 14 | 42.64 | जो **सबसे आगे** है, वो **रुक** नहीं सकता। | Ahead: only fog and an empty road in your own headlamps, no red lamp any more, held 43.0-44.1 through "सबसे आगे है". On "रुक नहीं सकता" round to both faces, now without the red light, the stone "12" sliding away behind: they understand (horror, your hands go to your cheeks). | past the front wing, then round to the faces | heart alone, deep hit on "आगे" |
| 15 | 45.26 | और **पीछे** कोहरे में, गाड़ियों की पूरी **लाइन** अब तुम्हारे पीछे है। | Along the jeep and back: pair after pair of lamps come out of the fog, one behind the other, following your lamp. The first is another open jeep. | along the side, then towards the line | many engines swell |
| 16 | 49.15 | सबसे पास वाली **हॉर्न देती** है, उसे **आगे निकलना** है। | A mother drives, tired and impatient, presses the horn twice, her lamps flash; her small daughter leans out with a windmill to read something ahead (curious). The jeep begins to swing out to the right. | in on the two of them | electric horn twice (hero), indicator tick |
| 17 | 52.52 | तुम ज़ोर से **चिल्लाते** हो, पर **आवाज़ नहीं** निकलती, बस **जीप पर** गीले रंग से **लिखा** आता है, | You kneel on the back seat, hands round your mouth, screaming at them (desperate); nothing comes, you touch your throat (terror), grip the board's edge and scream again. Under your chin the empty board fills: "पीछे", "रहो!". Papa's back at the wheel, still stamping. The lens sinks to the words; "रहो!" begins to run = frame 0. | round to the jeep's back, held, then down to the board | total silence of voices, wet climbing, music cut on "आवाज़", swell into the loop |

## Hero sounds (B8, HI-F2)
1. **The bulb horn** (8.6-9.1; two pons at 8.6 and 9.0, the bell rings on to 9.4; the word is ducked round, not over it). 2. **The drop** (the last one rings after "है।", 15.8-15.95). 3. **The silence in the mirror** (17.99-19.3). 4. **Air brakes** (from 36.75; loudest on the wheel's last turn, ducked under "जाता है"; it is a hero sound by level, not by a gap). 5. **The horn behind** (50.65-51.3, the gap after "देती है"). 6. **The silent scream** (54.75-55.3): everything stops.

## Five half turns (3.8-20 s)
The story is a talk between two faces and a board that face each other, so the lens turns between them. Each turn takes 0.9 to 1.4 s, always the same way round the same spot in front of the bonnet, and rests 1.5 to 3.5 s on what it came for.

## Checks while building
`route_check.mjs`; stuck test for all seated people, the driver in his window and you behind the board; both boards read at half size; loop frames 0 and last side by side; the jeep's board is never seen before 52 s (it carries nothing, but its place should not be noticed early); Papa seen from behind is drawn from behind.
