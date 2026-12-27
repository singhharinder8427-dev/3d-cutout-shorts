# Storyboard v1: The Town That Stole the Sun (75.3 s, one camera, 17 beats)

Voice: `vo.wav` (the user's take of 27 Dec 2026, 82.2 s; pauses shortened to 74.0 s, about 0.2 s between sentences, no speed-up). Every script word is in the take; last word ends 73.88 s. One gap of about 1 s is held after "lands on the square." for the cheer. All times come from `words.json`.

## One valley, one camera
A made-up small version of Rjukan, all built at once. The town sits in blue shade; only the top of the north wall is in the sun, above a sharp **light line**.
```
 NORTH   snow wall, rock, far white peaks
         LEDGE, 20 m up: TOP STATION | mirror 1 | mirror 2 | mirror 3 (each 4.1 x 4.1 m, 17 m2)          <- in the sun
         steep snow slope, pines, rock                          cable from top station down to the west
         three wooden houses at the foot of the slope, banner between them, washing line to the station
 WEST    VALLEY STATION, booth |            THE SQUARE, 28 x 25 m             | houses, church   EAST
         coloured wooden houses, street lamps, bandstand, then the river
 SOUTH   the great dark mountain that hides the sun
```
**Camera route (one line):** in front of the middle mirror as it swings up (frame 0) → **past the artist's shoulder** to his reflection → **over the edge**, the dark town below → **down the slope** to the cable car man at his booth → **in** on the soup → his face, the lamp → **up the slope** to the artist and the next mirror → **back and up over the whole valley** → **down** to the woman on the roof → **west along the washing line** with the six months → **beside the cabin, up the cable** out of the shade into the sun → **round** to the cabin window and the artist's nose → **down the slope after the paper roll** → **along the table** → **back over the heads** of the packed square, band in front, mirrors above → **over the heads, up** to the cloud → **down west** to the bell → **with the runners** to the cabin → **up beside it** into the fog → **out of the fog** to the three mirrors → **over the ledge and down behind the patch of light**, over the roofs, to the crowd → **along the front row** → **round to the banner** → **up** to the three mirrors → **over the ledge again**: the lit square below → **round to mirror 1** and the ten rays → **down** to the girl with the watch → **back and up** until the whole spot fits → **down beside the rope ladder** → **down to the last free chair** → up the slope to frame 0.

**No cuts, fades, flashes, wipes.** Tested before building (`node route_check.mjs`): fastest 51 m/s (limit 70), hardest jolt 133 m/s2 (limit 420), fastest turn 322 deg/s (limit 375), height changes direction 2.1 times per 10 s (limit 3). Never in the ground, a house, a mirror, a station, the cabin or the banner.
**Height plan (long climbs, one height through each scene):** ledge 21.4 → 1.5 at the booth (2, 3) → ledge 21.5 → 25 over the valley → 8 at the roof → 3.7 along the line → up with the cabin to 21.4 (6, 7) → 1.7 at the table → 2.6 over the heads → 8.7 → 1.6 at the bell → up with the cabin → 19 → 22 → down with the light to 2.1 → 1.5 along the row (14) → 3.7 → 16.6 → 24.6 → 22.3 → 1.45 → 23.9 → 8 → 1.5 to the end.

## Compared with Frozen fruit (E7)
| | Frozen fruit | This route |
|---|---|---|
| Travel, m a second | 3.3 | 7.1 (the story really goes up and down a mountain) |
| Turning, degrees a second | 12 | 33 |
| Clear moves a minute | 37 | 28 (limit 28) |
| Nearly still | 37% | 26% |
| A move on nearly every line | yes | yes, 17 of 17; two or more on 12 |
Taken from it: a mocker with one object that comes back, night-to-day style light changes (here inside the cold family), a machine that dies at the worst moment, a "replay" beat that shows the science, the last line handing the object back.

## Colour, beat by beat (E8)
Base: ice blue, steel, teal, slate, white, violet. Houses are teal, navy, pale blue, mint, white, violet-grey; nothing red or orange. Skin light and natural. The kit's cream key, orange edge light and brown ground bounce are changed to white, pale blue and snow-blue at the top of `scene.js`.
**Warm things, all of them:** the patch of sunlight (from 48.1 s, pale clean gold), the ten rays (62 s). Nothing else, not one lamp: the lamp is cold white. The sun on the mountain top before that is white, not gold, so the gold is new when it comes.
| Beats | Light |
|---|---|
| 1, 4, 7 (ledge) | crisp white sun on snow, deep blue sky, blue shadows |
| 2, 3, 5, 6 | the town in clear blue shade; the light line a hard white edge above it |
| 8 | the same shade, first flakes |
| 9, 10, 11 | heavy silver-grey overcast, thin snow, fog |
| 12 | the grey tears, saturated cold blue behind it |
| 13, 14, 16 | blue shade all round, one pale gold ellipse in it |
| 15 | white sun and blue sky above, gold spot far below |
| 17 | late blue, a touch of violet on the snow, the gold spot smaller in the frame |

**Thumbnail (EN-B5):** about 61.1 s, seen from the ledge: the whole dark blue town with one shining pale gold spot in its middle; one subject, readable as a stamp. If the meter calls it warm: 47.4 s, the three giant mirrors against the blue mountain.

## Cast (all new)
- **The artist** (hero, he/him; a role, never named, never speaks): teal work jacket with paint splashes, grey beret, round glasses, short white-blond hair, pale scarf. Quiet, stubborn, a little vain once (1).
- **The cable car man** (mocker, he/him): violet conductor's coat with silver buttons, navy peaked cap, grey walrus moustache, light rosy skin, big nose. Loud, sure of himself, a bad loser who gives in with charm.
- **Two helpers** (1, 12): a woman in a silver-grey parka and white hat, a young man in navy with a mint scarf.
- **The woman on the roof** (5): lilac shawl, white bonnet hat, very pale. **The neighbour with the paper sun** (5): mint coat, three scarves.
- **Passengers** (6, 10, 11, 17): a thin man with a bowler hat, a grandmother in a blue fur hat, a boy in a white bobble hat.
- **Signers** (8): the grandmother with a giant quill, a baker in a white hat, a teacher with square glasses, a man in a slate coat.
- **Front row** (13, 14): four townspeople; **the girl with the watch** (0.7 size, white bobble hat) and **her grandfather**; **the waiter** in a white jacket and ski boots; **band** (9): trumpet and drum.
- **The town:** about 300 painted people in eight looks, each turning, cheering and hopping at a slightly different moment.
**Gag object: the sunscreen**, a big sky-blue bottle, SUN CREAM 50.

## Beats
| # | Time | Line | What we see, what each one feels and does | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | An artist puts three giant mirrors on a mountain, not to admire himself, but to steal the sun for his town. | **Frame 0: a mirror as big as a garage door is already swinging up on its hinge, blue sky and white peaks racing across it.** Two helpers lean back on the ropes (effort), the artist pushes from below. On "mirrors" (1.58-1.9) it clunks upright between the other two, snow bursts off it, the helpers fall on their seats and laugh. On "admire" (2.94) he sees himself in it, straightens his beret and grins (vain); on "himself" (3.3) he notices us in the glass and drops the grin (caught). On "steal" (4.2) he spins round and snatches at the air as if to pocket the sun; the lens goes past him over the edge; on "his town" (5.4-5.7) the town lies far below in cold blue shade, roofs smoking | over the edge, down the slope | **HERO: ropes creak, clunk**, wind |
| 2 | 6.06 | Down in the shadow, the cable car man laughs for so long that his soup freezes solid. | He points up the mountain with his spoon (6.9) and laughs with his whole body on "laughs" (7.9). The soup on his counter steams; on "so long" (8.5-8.8) the steam thins and stops, frost crawls over the bowl; on "freezes" (9.6) it goes white with a crackle; on "solid" (10.0) he digs in the spoon and **lifts the whole bowl with it** (delighted → puzzled) | in on the bowl → up to his face | belly laugh, ice crackle, tock |
| 3 | 10.88 | "Five million kroner for mirrors? Just buy a lamp!" | Lip-synced. Spreads five fingers of his free hand on "Five" (10.9), waves bowl and spoon at the mountain on "mirrors" (12.1), and on "lamp" (13.3) pulls the cord of the little lamp over his booth: click, cold white light on his triumphant face (smug) | small push, round to the lamp → up the slope | click, ping |
| 4 | 13.84 | The artist just polishes the next mirror. | Up there he does not even turn round: cloth in big circles on "polishes" (14.5-15.0), a clean bright stripe of sky follows it; on "next mirror" (15.3) he breathes on a spot, wipes it, nods (deadpan, content). His own face works beside him in the glass | slides along the mirror → back and up | squeaks |
| 5 | 16.26 | You see, this town lies so deep in a valley, the sun can't reach it for almost six months a year. | The whole valley: two walls, the town at the bottom like a toy in a box (16.9-18). The light line creeps down the north wall towards the roofs on "the sun" (18.8), and **on "can't reach it" (18.9-19.4) it stops above the highest roof: a woman on the chimney stands on tiptoe, arm stretched, fingertips half a metre too short** (longing; her hat falls off into the snow on the roof). It creeps away again (she slumps, sad). On "almost six months" (19.7-20.6) the washing line: **six frozen sheets, OCT NOV DEC JAN FEB MAR**, each with a crossed-out sun, stiff as boards (all in the picture for over 1 s). Under it the neighbour holds a paper sun to her cheek (hopeful, shivering) | along the line, west → to the station | far wind, frozen cloth knocks |
| 6 | 21.62 | So anyone who wants sunshine must ride his cable car to find it. | The cabin leaves with three pale passengers squeezed in the windows, the man among them, tearing tickets (grand). Two who missed it wave their arms (22.0, desperate). The lens rides beside it. On "ride" (22.9) they shiver, breath in clouds; on "find it" (23.9-24.1) the cabin crosses the light line: white sun wipes down their faces, **all three melt into bliss at once**, the thin man lifts his hat to the sun | with the cabin, round its front | motor hum, wheels over a pylon |
| 7 | 24.58 | He squirts sunscreen on the artist's nose: "Careful, don't get burned!" | The cabin stops at the ledge beside the artist and his mirror. The man leans out of the window with the blue bottle (24.6), label to us, squeezes on "squirts" (24.7-25.1): a white squiggle flies; **on "nose" (26.5) a fat blob sits on the artist's nose**; he looks at it cross-eyed. Lip-synced 27.0-28.0, finger wagging. On "burned" (27.8) he shoves the bottle into the artist's hands and laughs (artist: deadpan, one blink) | in a little → down the slope | squeeze, splat, laugh |
| 8 | 28.38 | And over 1,000 neighbours sign a petition against the mirrors. | From the window he hurls a roll of paper down the mountain (28.5); its tail flutters behind it, the lens races after it; it lands on a long table in the square on "neighbours" (29.2) and rolls out along it. On "sign" (29.6) five people sign at once, elbow to elbow: the grandmother with a quill as long as her arm, the baker on tiptoe, the teacher shaking her head up at the mountain (cross, busy, proud). The heading at rest: **NO TO THE MIRRORS** | along the table → back over the heads | paper whirr, pens scratching, grumbling |
| 9 | 31.96 | On opening day, the town packs the square, but a fat grey cloud sits right on the mirrors. | A trumpet and a drum play right before the lens (proud), behind them the square is full, little flags, hopping children, the banner **OPENING DAY 30 OCT 2013**, and high above the three mirrors. On "cloud" (35.2) a fat grey cloud slides in along the ridge; **on "sits" (35.5) it lowers itself onto the mirrors like a hen, bounces once and spreads.** The trumpet slides down and dies, everyone turns round and looks up, shoulders sink. The artist's beret pokes out of the cloud, waving it away (despair) | over the heads, up → down west | HERO brass band; tuba-like flop, groan |
| 10 | 37.20 | "Last car to the sun!" yells the cable car man, and fills every seat. | Lip-synced, swinging a hand bell (37.2-38.2), eyes shining with business. On "fills" (39.7) the grandmother, the thin man and the boy race to the cabin, elbowing; the boy dives in head first; on "seat" (40.4) the man hops in last and slams the half door | with the runners → up beside the cabin | bell, boots, door |
| 11 | 41.00 | But halfway up, it jerks, stops, and dangles in the fog. | They wave down like kings (41.1), grey fog closes in. **On "jerks" (41.9) a bang: the cabin kicks forward, hats jump; on "stops" (42.6) it hangs dead; on "dangles" (43.3) it swings**, all screaming: the man clutches the window frame, the grandmother clutches the man, the boy loves it (thrill). A rope squeaks. The man looks at the cable, then down (dawning horror) | drops a little below the cabin → up out of the fog | **HERO: bang, screech, long creak** |
| 12 | 44.46 | Then the cloud tears open, and high above, the mirrors turn. | The cloud splits down the middle on "tears" (45.0) and rolls away to both sides, deep blue behind it, white sun floods the ledge. On "mirrors" (47.1) all three faces turn together like heads looking up, a white glint running over them, one, two, three. The artist jumps, the helpers hug (joy) | push in → over the ledge | wind, three motor notes rising |
| 13 | 48.06 | A patch of sunlight slides down the mountain, over the rooftops, and lands on the square. | **The gold.** A small bright patch appears on the snow below the mirrors on "sunlight" (48.5), slides down on "slides down" (49.0-49.7), climbs over the blue roofs on "rooftops" (50.7), growing, and **on "square" (52.1) runs over the crowd row by row**: every face it touches lights up, eyes shut, mouths open, then a roar (52.3-53.4; one weeps with joy, one kisses her neighbour) | behind the patch all the way down → along the front row | rising shimmer; **HERO, loudest: the cheer in the held gap** |
| 14 | 53.48 | Sunglasses go on, out come the beach chairs, and somebody serves cocktails. | On "go on" (53.9-54.2) four hands lift four pairs of dark glasses onto four noses, one after another (cool at once). On "out come" (54.5-55.1) two runners swing folded striped chairs open, clack, clack, and drop into them with a sigh (bliss). On "serves" (56.2) the waiter comes in on ski boots with a tray of ice-blue drinks and bows; a hand takes one on "cocktails" (56.4) | along the row → round to the banner | clicks, wood, clink of ice |
| 15 | 56.86 | You see, in 2013, three mirrors really did light up the square in Rjukan, Norway, passing on about 80% of the sunlight they catch. | The banner at rest: **OPENING DAY 30 OCT 2013** on "2013" (57.8-58.3). Up: three shining mirrors on "three mirrors" (58.8-59.3), the artist dusting snow off one. Over the ledge: **the whole dark town with its one gold spot** on "square in Rjukan" (60.3-61.4). Then at mirror 1: **ten fat rays, like glowing beads, fly in from the sun; on "80%" (62.4) all ten hit the glass; eight bounce down into the valley; two slide down the mirror and on "catch" (63.7) fizzle out in the snow**, two small holes, steam. The artist counts them on his fingers and shrugs: not bad (content) | round → down | choir-like hum, ten plinks, two fizzes |
| 16 | 64.38 | It's like bouncing light off your watch, but the spot is as big as three tennis courts. | The girl tilts her big watch (64.7-65.3): a tiny spot of light dances over the wall, her grandfather's hat and settles on his nose on "watch" (65.7); he snaps awake and tries to catch it (she: giggles; he: baffled). On "spot" (66.5) up: the whole gold ellipse; in it, exactly, **three tennis courts side by side with nets, six players in woolly hats hitting balls** (67.7-68.8; one slips and gets up), the rest of the town round the edge | up → down west | tiny tinkle, tock of balls |
| 17 | 69.18 | So everyone climbs down, and the cable car man drops into the front chair, and asks for his sunscreen back. | The dangling cabin, a rope ladder from its door to the snow: the thin man, the grandmother and the boy climb down hand over hand on "climbs down" (69.5-70.2) (wobbly, relieved), the man already at the bottom, running for the light. In the front row one chair is free; the artist sits in the next one, sunglasses, white nose, blue bottle on his lap. He runs in; **on "drops" (71.3-71.7) he falls into the chair**, puffing. He feels the light, and his big nose turns pink (72.4). On "asks" (72.8) he holds out an open hand without looking at him (proud, embarrassed). The artist looks at the hand, at us, and **on "back" (73.6) squirts one fat blob on the man's nose**. Both lean back; two white noses, same smile. **Holds 0.4 s** | the lens lifts, up the slope to frame 0 | run, canvas creak, squeeze, splat |

## Props: every thing anyone touches (B12)
| Thing | Before | Hand and word | Held | How it leaves | Ends |
|---|---|---|---|---|---|
| Middle mirror (1) | lying back on its hinge on the ledge | two ropes, both helpers; the artist's palms on its lower edge, frame 0 | pulled 0-1.9 s | locks upright by its own frame, "mirrors" | stands there |
| Two ropes (1) | tied to the mirror's top | one in each helper's two hands from frame 0 | 0-1.9 | they let go when they fall, 2.0; rope ends drop on the snow | lie on the snow |
| Spoon (2, 3) | in his right fist from the first picture of him | right hand | 6.5-13.2 | stuck in the ice, goes with the bowl | on the counter, in the bowl, from 13.2 (he puts it down to pull the cord) |
| Soup bowl (2, 3) | on the counter | lifted by the spoon on "solid" 10.0 | 10.0-13.0, hanging from the spoon in his right hand | set down on the counter at 13.0 with that hand | stays on the counter for the film |
| Lamp cord (3) | hangs from the lamp on the booth | left hand up on "a", 13.1; pulled on "lamp" | 13.1-13.7 | let go, swings | hangs |
| Polishing cloth (4) | in his right hand | right hand, 14.0 | whole scene | goes to his pocket unseen after 16.4 | pocket |
| Her hat (5) | on the roof woman's head | falls by itself when she stretches, 19.1 (nobody holds it) | never | slides on the roof snow | lies on the roof |
| Paper sun (5) | in the neighbour's two hands | both hands | whole scene | never let go | in her hands |
| Tickets (6) | strip in the man's hand | left hand holds, right tears, 22-23 | whole ride | in his pocket when the lens turns to the bottle hand, off screen behind the window frame | pocket |
| Sunscreen bottle (7, 17) | under the window ledge inside the cabin, in his hand below the frame | right hand brings it up over the ledge, 24.7 | 24.7-27.9 | pushed into the artist's two hands on "burned", both hold it for 0.2 s | artist's hands; he takes it down with him; on his lap at 70.5; right hand squirts on "back"; stays in his hand |
| Paper roll (8) | under the man's arm at the window | right hand, thrown at 28.5 | 0.15 s | flies (thrown), lands on the table 29.2, rolls on by its own speed | flat on the table |
| Pens, quill (8) | in the signers' right hands | right hands | whole scene | never let go | hands |
| Trumpet, drum and sticks (9) | in the players' hands | both hands | whole scene | never let go; trumpet sinks on "cloud" | hands |
| Little flags (9, 13) | in people's hands | right hands | whole scenes | never let go | hands |
| Hand bell (10) | in his right hand | right hand, 37.2-39.4 | 37.2-40.2 | put on the booth counter as he runs past, 39.5 | counter |
| Half door of the cabin (10) | open | his left hand slams it, 40.4 | 0.2 s | shut | shut; opened by the ladder from 66 on, unseen |
| Sunglasses, 4 pairs (14) | in the right hand of each, at chest height as the lens arrives | right hands, to the eyes one by one 53.9-54.4 | 0.3 s each | on the nose | on the nose |
| Two folding chairs (14) | folded under the runners' arms | both hands swing them open 54.5 and 54.9 | until the feet stand | stand on the ground | under the runners |
| Tray with six glasses (14) | waiter's two hands | both palms | whole scene | never let go | hands |
| One glass (14) | on the tray | the seated woman's right hand on "cocktails" | from 56.4 | stays | her hand |
| Ten rays (15) | light: they fly by themselves, `flies` | nobody | - | eight down the valley, two in the snow | gone out with steam |
| Watch (16) | on the girl's left wrist | she tilts the arm | whole scene | never off | wrist |
| Six rackets, balls (16) | in the players' hands; balls hit by rackets | right hands | whole scene | balls fly between rackets | in play |
| Rope ladder (17) | hung from the cabin door while the lens was away (from 66) | climbers' hands and feet | whole scene | stays | hangs |
| Front chairs, two (17) | standing in the front row from 64.5 (the lens is on the mountain) | nobody moves them | - | - | stand |

## How things and people change place without being seen
The square fills while the lens looks at the table's end from 5 m (31.0-31.6), behind it. The table stays where it is, then goes while the lens is on the mountain (45-48). The courts are laid and the crowd moves to the edge while the lens is at mirror 1 (62.2-64.0). The artist goes up and down only while out of the picture. The cabin goes back down between 29.5 and 37 on its cable.

## Every effect finished (§12)
Mirror: clunk → snow burst → powder settling, a line of snow left on the ground. Soup: steam → frost → solid → ice crumbs. Sunscreen: squirt → splat → the blob stays on his nose for the rest of the film. Roll: throw → landing → paper lies there. Cloud: sits → bounces → spreads → tears → shreds drift off and thin out. Cabin: bang → kick → swing that dies away slowly, frost falling off the cable. Light: arrives → faces glow → snow on the square glitters and steams faintly. Rays: hit → bounce, two sink in, two holes, steam.

## Hero sounds (B8)
1. **The cheer** as the light lands (52.2-53.4): loudest in the held gap. 2. **The cable car's bang and creak** (41.9-44.3), heard already as a hum in 6 and 10. 3. The mirror going up (0-1.9): ropes, clunk. 4. The brass band, dying (32-35.6).

## Checks planned before the picture gate
Stills at 0, 1, 2, 3, 4 s. Every join side by side. The gold must not show before 48.4 s. The patch lies where the mirrors' middle normal sends it (test: angle in = angle out at its end position). Lip sync only for the man: words 38-46, 95-98, 127-131. Signs: six months, SUN CREAM 50, NO TO THE MIRRORS, OPENING DAY 30 OCT 2013. Seated people really sit. Walkers step on the slope and the square with planted feet; whoever walks away is seen from behind.
**Weakest areas, built first:** mirrors that look like mirrors; a crowd of 300; the patch of light on snow, roofs, cards and crowd; the cloud.

## What is true and what is staging
True (`sources.md`): an artist behind it; three mirrors of 17 m2; five million kroner; almost six months without direct sun; a cable car to the winter sun; over 1,000 signatures; a full square on 30 October 2013, a cloud in the way, sunglasses, loungers, cocktails, flags; about 80% passed on; a spot the size of about three tennis courts.
Staging: the cable car man and all he does, the sunscreen, frozen soup, roof woman, washing line, paper roll, the breakdown, the ladder, the watch, tennis on the spot (they really played volleyball), snow on the square that day, the brightness of the spot, and the small distances (in truth the mirrors stand 450 m above the town).
