# Storyboard v1: Why Pilots Landed Between Walls of Fire (76.2 s, one camera, 17 beats)

Voice: `vo.wav` (the user's take of 30 Dec 2026, 86.3 s; pauses shortened to 75.3 s, no speed-up, no line cut). Every word of the script is heard. Last word ends 75.02 s. Times from `words.json`. Gaps kept on purpose: 0.4 s after "shoot up" (the burners roar) and 0.8 s after "the first bomber" (it roars past).

## One airfield, one camera
A small wartime airfield in the English countryside in November, all built at once. The lens looks north nearly all the time, so faces, shadows and scenery always work.
```
 NORTH   low hills, a church tower, bare and golden trees
                      |  runway, x -7..7, z -4 to -200  |
 FIELD with oaks |hedge|  TANK  board |LEFT PIPE|        |RIGHT PIPE|  hut, windsock, parked crates
 x -50..-27       -26     -17   -11      -9.5                 9.5         14..24
 the pipes start at z 0 and run north 150 m, a burner every 1.5 m, 0.35 m off the ground on iron feet
 the working grass, z 0..6: torches in an iron rack (x -5.75), bucket place beside the left pipe (x -8.45), searchlight (x 1.9)
 SOUTH   hedge z 17.5 with a white five-bar GATE at x 1, then the lane (z 22) the fire engines use
```
**The route, every arrow a real path:** the torch on the pipe → north along the running flame → back and up under a bomber that growls over → down to her waving torch → **right**, to the chief running out of the fog, and back with him → down on the bucket → his face, both faces →
**north along the pipe** into the next grey day → the wrench → **straight up** over the airfield, a bomber above, fog sliding in below → **down beside a parachute** → the chief and his bucket → **east along the grass** to the searchlight → in on his dazzled face → **up with the falling beam, through the fog**, out under the moon → alongside the first bomber, in to the cockpit window →
**down through the fog** to the torches → on beside the jeep, left pipe, right pipe → back out of the smoke → the men in the smoke → bucket up, her hand → **down to the glowing pipe** → back between two rising walls → **up with the fog as it melts**, stars → down on two landing lights → round the first bomber → three more → **west over the pipe's end** to the chalkboard → the tank → **into the edge of the fog**, drops before the lens → **up over the hedge** into a morning field → she runs out of patience → **over the lane beside the fire engines** → the gate → **over the gate back to the torch of frame 0**.

**No cuts, fades, flashes or wipes.** Time passes inside moves (day comes while the lens runs along the pipe; the morning lies behind the hedge). The two trips through the fog take about 0.6 s each and always have something in them: the searchlight beam going up, the glow of the torches coming down.

**Tested in numbers before building** (`node route_check.mjs`): travel 5.5 m/s, 14 degrees a second, 29 clear moves a minute, 4% nearly still; hardest jolt 142 m/s2 (limit 420), fastest turn 78 deg/s (limit 375); height changes direction 2.6 times per 10 s (limit 3), tilt 3.2 (limit 7). Every face and key object listed there lands inside the frame and above the caption band while the line speaks of it; the lens stays clear of the searchlight, tank, board, rack, hedges and bombers.
**Height plan:** 1.5 m is home and is held through whole scenes (1 to 4, 6 to 7, 9 to 12, 15, 16). Five long climbs: over the airfield (21 m), above the fog (20 m), with the melting fog (5 m), over the hedge (4 m), over the lane (5 m).

### Camera against Frozen fruit, beat by beat in kind
| | Frozen fruit | This film (route test) |
|---|---|---|
| Travel, metres a second | 3.3 | 5.5 |
| Turning, degrees a second | 12 | 14 |
| Clear moves a minute | 37 | 29 |
| Nearly still | 37% | 4% |
| Opening | sprinkler beside the lens, race down the field with the jets | torch beside the lens, race along the pipe with the flame |
| Moves per line | one into the next line, one or two inside it | the same: 65 landings on 17 lines |
| Middle danger | the pump dies at 3 a.m. | the pipes only smoke, a bomber is out of fuel |
| Rides something | water, cable, a pointing arm | the flame, a parachute, the falling beam, the jeep, the fire engines |
| Light through the story | blue midnight, green 3 a.m., gold sunrise | grey night fog, clear grey day, blue dusk, moon above the clouds, black smoke, firelight, pale morning |

## Light and colour (E8: natural colours; this story is really set at night)
Fire is the one warm thing. It lights what is near it (people's fire side, wet grass, the runway) and the fog from inside; it never tints the whole picture. Skin stays paper white, brass is brass, the chief's bucket and collar are red. Ground: deep green grass with tufts, fallen brown and yellow leaves, late daisies and yellow ragwort; wet brown earth along the pipes; grey concrete with black tyre marks.
| Beats | Time | Light | Ground and main colours |
|---|---|---|---|
| 1-3 | 0-14.9 | night fog, grey-blue; small warm fire | dark green grass, brown leaves, grey pipe, rust |
| 4 | 15.1-16.9 | plain grey November daylight | green grass, golden oaks, brown earth, orange-brown rust on the pipe |
| 5 | 17-22.3 | high grey day, white fog rolls in | green and brown fields, white fog |
| 6 | 22.5-25.7 | blue dusk, thin mist | green, red bucket |
| 7 | 25.9-30.6 | night, thick fog, white beam | grey-blue, white |
| 8 | 30.9-35.9 | above the fog: moon, stars | silver cloud sea, dark green-brown bombers |
| 9 | 36.1-39.9 | night fog, torches | dark green, warm torches |
| 10-11 | 40.2-46.1 | black smoke, one lantern, dull red pipe | near black, faces white |
| 12-14 | 46.5-62.2 | two walls of fire, clear dark-blue sky above | green grass and grey runway in firelight, brown earth |
| 15 | 62.4-65.5 | grey fog in front of a warm glow | silver drops |
| 16 | 65.7-69.1 | pale gold morning, low sun, white mist | bright green field, golden oaks |
| 17 | 69.2-76.2 | night again, fire behind the gate, blue-white headlamps | red engines, white gate |
Meter: `cool.py --cold-story "a night story in fog; day in beats 4 to 6, morning in 16"`; aim for a balance between -14 and +6.
**Thumbnail (EN-B5):** about **second 53.8**: the bomber head-on, wheels just above the runway, two landing lights on, between the two walls of fire, dark blue sky. One subject.

## Cast (E10, `kit/english`; new people, new clothes)
- **The engineer** (hero, she): small and quick. **Auburn waves**, welding goggles pushed up on her forehead. **Teal dungarees** over a cream shirt with rolled sleeves, **red dotted bandana**, tool belt with buckle, pens in the pocket, a round yellow patch with a flame, a sewn-on knee-coloured patch. Brown high boots. Calm, stubborn, delighted by fire.
- **The village fire chief** (mocker, he): big. Tall **brass helmet** with a comb, silver side hair and a huge **silver walrus moustache**. **Navy tunic** with a red collar and two rows of brass buttons, wide belt with buckle, red dotted hanky in the breast pocket, two medal patches. Black high boots. Loud, sure of himself, soft inside. 1.1 times normal size.
- **The mechanic** (he): **dirty-blond mullet**, green striped shirt, brown suspenders, a "TOM" patch, hanky. Tan lace boots. Nervous, loyal, coughs a lot.
- **The chalkboard woman** (she): **chestnut bob**, grey-blue uniform jacket, black tie with clip, belt, pocket with flap. Blue lace shoes. Counts every plane, bites her lip.
- **The first pilot** (he): brown leather flying helmet and goggles, sheepskin collar, white silk scarf, golden moustache. **His flight engineer** (he): ginger crew cut, headphones, yellow life vest, taps the gauge.
- **Two gunners** who climb out (strawberry curls; dark brown side part), life vests, scarf, patches. **Three parachutists** (far, small). **Four village firemen** (salt-and-pepper, golden, light brown, platinum hair; tin helmets; each his own coat, buttons, belt and hanky).
- No insignia of real units; the roundel on the planes is a plain blue-white-red ring drawn a little differently, no squadron letters. No animals. No enemy shown. Nobody dies or crashes: every parachute opens, all four bombers land.

## Props: every thing anyone touches
| Thing | Before | Which hand, on which word | Held | How it leaves | Ends |
|---|---|---|---|---|---|
| **Torch 1** (iron handle, burning rag) | in the engineer's hand at frame 0, its flame on the first burner | engineer, left hand in the picture | 0-14.9 the whole time: touches the pipe (0-0.4), waved over her head on "bring them home" (5.9-6.6), lowered while she turns the wheel | still in her hand as the lens leaves her | her hand |
| **Valve wheel** (red, on the pipe's end) | on the pipe | engineer, free hand, turns it on "test" (7.3) | touches only | stays | the pipe |
| **Bucket** (small, red, a chalk dragon on it) | in the chief's hand as he runs out of the fog | chief, right hand; throws the water with both hands at the end of "bucket" (11.6); holds it empty through beat 3 | 8.6-14.9; then **full again** in his hand in beat 6 | he sets it on the grass beside the pipe on "parks" (23.1), pats its rim on "bucket" (23.6) | on the grass at x -8.45 until he lifts it again |
| **Bucket, second time** | on the grass in every picture from 23.2 | chief, both hands: bends and lifts it on "lifts" (43.8), high over his shoulder | 43.8-75.6, always | she stops it; he lowers it, hugs it; carries it to the gate while the lens is elsewhere; holds it up on "his bucket" (73.3) | his arm |
| **New pipe length** (3 m) | on two trestles in line with the pipe's end | mechanic, both hands: pushes it into the joint before "bolts" (15.5) | 15.0-16.9, both hands on it | bolted on | part of the pipe, for the rest of the film |
| **Wrench** (big) | in the engineer's two hands | engineer, both hands, two pulls on "bolts" (15.7) and "pipe" (16.6) | 15.0-16.9; in one hand, on her shoulder, in beat 6 | still in her hand as the lens leaves | her hand |
| **Three parachutes** | open out of the bomber's door on "jump" (22.0) | the jumpers' two hands on the lines | 22.0 on | drift down past the lens into the fog | in the fog |
| **Searchlight** (a 1.5 m drum on wheels, a tilt handle) | on the grass, dark, from beat 1 on | chief, right hand on the handle; pulls it on "fights" (26.4), the beam comes on by "giant" (27.7) | 26.0-30.5 | he staggers, grabs the handle as he falls against it, the drum tips up (30.6) and stays pointing up | in its place, lit until 47, then out |
| **Fuel needle** | on the gauge on the far cockpit wall | nobody: it sinks and touches E on "touches" (34.9); the red lamp lights on "empty" (35.4); the flight engineer taps the glass with a finger | - | - | the gauge |
| **Torch 2** | burning in the iron rack with two others | engineer, right hand, pulls it out on "grabs" (36.3) | 36.3-40.1: on the jeep she holds it out to the left pipe on "lights" (38.9), then to the right pipe on "pipes" (39.6) | she still holds it as the jeep drives into the smoke; she sticks it in the jeep's rope bracket out of the picture | the jeep, parked at the left in beat 11 |
| **Jeep** | on the grass, mechanic at the wheel, engine shaking | mechanic, both hands on the wheel | 36-41 | drives round the runway's end and back, parks behind them (seen as it rolls in, 42.6) | parked at x -2.5 for the rest of the film |
| **Lantern** | hanging on the rack | nobody | - | - | the rack |
| **Chalk** | in the chalkboard woman's hand | her right hand: draws the fourth line on "England" (57.4) | 56.5-58.8 | she holds it | her hand |
| **Watch** (on her wrist) | on her wrist all through the film | engineer lifts that wrist on "morning" (66.1), taps it with the other hand | 66.1-67.7 | arm comes down | her wrist |
| **Fire engines' hoses** | on the engines | two firemen hold a nozzle each as they jump down (71.9) | to the end | - | their hands |

## Beats
| # | Time | Line | What we see, what each one feels and does | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | A wartime engineer sets her own runway on fire, not to stop the bombers, but to bring them home. | **Frame 0: her torch is already on the first burner, sparks jump, the flame catches and she grins.** On "sets" (1.36) it runs along the pipe away from us and the lens runs with it; on "own runway" (2.1-2.6) the right-hand pipe catches too: two short low lines glowing in the fog (14 m each). On "bombers" (4.9) a huge dark bomber growls over from behind the lens, landing lights feeling through the fog, and is gone again: it cannot see the ground. On "bring them home" she waves the torch at it (hopeful, then her shoulders drop). The mechanic holds his cap on and shouts up at it | down to her | **HERO: burners catching; bomber overhead 4.6-6.2** |
| 2 | 6.72 | It's only a test, but the village fire chief charges in with one small bucket. | She turns the red wheel on "test" (7.3): the flames sink to knee height. On "fire chief" (8.3) he bursts out of the fog, real running steps, helmet jumping, water slopping (panic, heroic). On "small" (10.6) the bucket is close and tiny. At its end (11.6) he throws: water hits the first burner, splash, hiss, a ball of steam; the other nineteen burn on. He beams. (engineer: one eyebrow; mechanic behind: hands on his head) | round to his face | bell of his helmet, boots, splash, hiss |
| 3 | 11.76 | "Fire, on a runway? Who's landing here, a dragon?" | Lip-synced 11.76-14.76. The wet burner pops alight again behind his back on "runway" (12.6); he jumps. On "dragon" (14.4) he flaps his elbows like wings and laughs at his own joke (chief: outraged, then tickled; engineer: tired smile; mechanic giggles, stops when she looks) | north along the pipe | pop, laugh |
| 4 | 15.10 | She just bolts on another pipe. | The fog thins, day comes up as the lens runs along the cold pipe: wet grass, golden oaks. At its end the mechanic pushes in a new length, she swings the wrench on "bolts" (15.7), again on "pipe" (16.6), and rust jumps off (she: deadpan; he: braced, tongue out, blinks at each blow) | straight up | clank, clank |
| 5 | 17.00 | You see, her bombers can't stay up forever, and if fog hides the runway, the crews may have to jump. | Over the airfield: a bomber turns above the two thin lines of pipe. On "fog hides" (19.5-20.1) a white bank slides in from both sides and closes over the runway below. On "jump" (22.0) three parachutes snap open, the nearest one drifts past the lens (first jumper: eyes shut; second: looks down, worried; third waves for help) | down with him | engine far, wind, three silk snaps |
| 6 | 22.46 | So the chief parks his bucket by her pipes: "For your dragon!" | Dusk. He sets the full bucket down on "parks" (23.1), water rocks, and pats it (very pleased). The chalk dragon on it faces us. Lip-synced 24.98-25.70, he bows to the pipe. (engineer, wrench on her shoulder: rolls her eyes, bites back a smile) | along the grass, east | clank, slosh, chuckle |
| 7 | 25.90 | Then he fights the fog with a giant searchlight, and it bounces right back in his face. | He hauls the handle on "fights" (26.4): the big drum wakes, and by "searchlight" (28.0) a solid white beam stands in the fog. It hits a grey wall ten metres out; on "bounces" (28.9) the wall lights up white, and on "back in his face" (29.7-30.4) the glare washes over him: his shadow jumps out behind him, he screws up his eyes, his moustache blows (proud, dazzled, dizzy). He staggers against the handle and the drum tips up | up with the beam | clunk, arc-lamp hum, glare |
| 8 | 30.90 | One night, four bombers circle above the fog, and the first one's fuel needle touches empty. | Out through the top: moon, stars, a silver sea of cloud with one soft white spot where the searchlight pushes. Four bombers in a ring (31.4-32.5). In to the first one's window on "first" (33.8): pilot at the wheel, behind him the big gauge. The flight engineer taps it; the needle sinks, touches E on "touches" (34.9); red lamp on "empty" (35.4); one propeller coughs (pilot: swallows; engineer: looks from the needle to us, howls) | down through the fog | **four engines, close; needle tick, lamp buzz** |
| 9 | 36.10 | She grabs a burning torch, jumps on a jeep, and lights both pipes. | The glow of the rack comes up through the fog. She pulls a torch on "grabs" (36.3), runs two steps and leaps on the jeep on "jumps" (37.8); the mechanic floors it. She stands in the back facing us, torch out: along the left pipe on "lights" (38.9), a swerve right across the runway, along the right pipe on "pipes" (39.6). Small blue flames creep after them (she: fierce joy; mechanic: seen from behind, bent over the wheel) | on across the runway | torch whoosh, jeep engine, tyres |
| 10 | 40.18 | But out pours black smoke, and now it's even darker. | On "out pours" (40.4-40.9) fat black smoke rolls out of both pipes and swallows jeep, runway and searchlight glow. The lens backs out of it. In it, faces: the chief waving it off with his hanky, coughing; the jeep rolls in behind him, she jumps down, looks at the pipes in horror. The engines overhead stutter on "darker" (42.8) (chief: scared for the first time; she: scared; mechanic: coughs, tears) | in to the chief | **low rumble, coughs, one engine stuttering above** |
| 11 | 43.34 | The chief lifts his bucket, and she grabs his arm: "Wait!" | He bends, grips the bucket and swings it up on "lifts" (43.8) (grim). She runs in three real steps; on "grabs" (45.1) her hand closes round his raised forearm, the bucket stops, water slops out over his helmet. Lip-synced "Wait!" (45.98). Both turn their eyes to the pipe | down to the pipe | boots, slosh, breath |
| 12 | 46.50 | Then the smoke clears, and two walls of fire shoot up. | The pipe at grass height: the wet iron steams, then glows dull red, the hiss climbs, vapour shoots from the burners clean and blue: that is what clears the smoke. On "clears" (47.3) the black rolls away upward. On "two walls" (48.0-48.7) the lens backs off between the pipes and on "shoot up" (49.3-49.9) **fire runs from the near end to the far end on both sides, two and a half metres tall, 150 m long**; the grass bends, wet earth smokes. Gap to 50.34 | up | **HERO: hiss climbing, two roars 49.3-50.3** |
| 13 | 50.34 | The fog melts, and down between the flames comes the first bomber. | The fog over the runway thins from the ground up: a clear channel, its walls lit from inside, and stars at the top on "melts" (50.8-51.2). Down again: far away two landing lights drop into the channel, grow, wings level between the flames, wheels touch with two puffs on "bomber" (53.9) and it thunders towards us and stops at the runway's end in the 0.8 s gap, propellers slowing one after the other | round its nose | **HERO, loudest: four engines and their wind 53-55** |
| 14 | 55.06 | You see, four real bombers landed like this in England in 1943, and such fires could burn 100,000 gallons an hour. | The first crew tumble out of the door and hug (sob, laugh); behind them the second touches down on "landed" (56.4), the third is over the fence, the fourth a pair of lights. On "England" (57.4) the woman chalks the fourth line on the board: **HOME / four lines / NOV 1943** (cries and laughs). On "burn" (59.9) the fuel tank with **100,000 GALLONS** in white: the level in its glass tube drops while you watch; the mechanic follows it down with his whole body and clutches his head | west, into the fog's edge | engines, chalk, glugging |
| 15 | 62.42 | Fog is just tiny drops of water, and hot air makes them disappear. | Between the lens and the engineer the fog comes close and turns into hundreds of hanging glass drops, each with the fire upside down in it. She leans in amazed and touches one: it wobbles. On "hot air" (64.2) the air shivers from the pipe side; on "disappear" (65.1) the drops shrink and wink out in a wave from the warm side to the cold, and she stands there clear (wonder, then a grin) | up over the hedge | one soft glass note, tiny ticks |
| 16 | 65.68 | It's like the morning sun on a misty field, but she couldn't wait for morning. | Behind the hedge it is dawn: a low pale sun, white mist lying on bright green, golden oaks, dew. On "misty field" (67.1) the mist lifts off in strips where the light lands. She stands in it tapping her foot, wrist up, taps her watch; on "couldn't wait" (68.1) she throws up both hands and marches off out of the picture to the right (bored, then "enough!") | over the lane, night again | one bird, watch tick, boots |
| 17 | 69.22 | And when fire engines race in from miles around, the chief blocks the gate with his bucket: "Hands off my dragon!" | From above the lane: three red fire engines race along beside us, bells swinging, headlamps in the mist (70.2-71.6), and brake in a row at the gate. Firemen jump down with hoses. On "blocks" (72.2) the chief slides in front of the gate, arms wide, bucket up like a stop sign; the first firemen bump into each other. Lip-synced 74.02-75.02, then he hugs the bucket (chief: fierce, then tender; firemen: puzzled, one takes his helmet off). Behind him the two walls burn and the four bombers stand safe. **Held 0.4 s.** Then over the gate: far back she turns the wheel, the walls sink, the fog closes, and her new torch is at the first burner | over the gate = frame 0 | **bells, engines, brakes; a last roar; torch** |

## Every effect finished (Standing Order 12)
- **Fire:** two long low lines, never a column. Catches, runs, sinks at the wheel; at full height it bends in the bombers' wind. Leaves smoke, glowing pipe, wet scorched grass and steaming brown earth beside the pipes (seen from 48 on, and again at the end).
- **Bucket water:** arc, splash, hiss, steam, wet iron, puddle; the burner lights again from its neighbour. The slop over his helmet drips from the brim.
- **Black smoke:** pours, rolls, covers; thins and rises when the pipes are hot; soot stays on the chief's helmet and the jeep.
- **Fog:** slides in, lies as a sea from above, glows from inside, melts from the ground up, returns when the fire is off. **Drops:** hang, wobble, shrink, gone.
- **Beam:** grows, hits, glare back, tips up, makes a soft white spot in the cloud sea from above. **Wheels:** two puffs, tyre marks.

## Hero sounds (B8)
1. **The first bomber** (heard from 51.6, loudest 54.2-55.0, in the gap after "bomber"), its wind and tyres as sounds of their own. 2. **The burners** (hiss climbs 46.5-49, roar loudest 49.9-50.3, in the gap after "up"). 3. Bomber over the lens 4.6-6.2 (gap after "bombers," and "home."). 4. Fire engines' bells and motors 69.9-72.0.

## Checks planned
- Stills at 0, 1, 2, 3, 4 s. Signs at rest at least 0.5 s: board 57.6-58.6, tank 59.8-61.9, gauge 34.0-35.8, bucket's dragon 23.3-24.6.
- Lip sync: chief words 34-42, 78-80, 237-240; engineer word 147. Nobody else's mouth talks.
- Real steps: chief's charge 8.4-11.2, engineer's run-in 44.2-45.0, her march 68.2-69.0, firemen 71.9-72.4. Other moves happen out of the picture.
- Lens and bomber 13/14: at least 2 m from any wing tip or propeller.
- **Weakest areas, built first:** fog that is lit from inside and really opens; fire as two long lines; the bomber; drops.

## What is true and what is staging
True (`sources.md`): fuel burned along both sides of runways from 1943, lit from a jeep with a torch; black smoke first; four bombers landed in November 1943; about 100,000 gallons an hour; heat evaporates the drops; crews who could not land were told to jump. Staging: all people and what they say, the bucket, the searchlight, the needle, the fire engines at the gate (one report of brigades rushing to a test), the four landings so close together.
