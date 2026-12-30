# Storyboard v4: The Race Car That Hid a Giant Fan (74.1 s, one camera, 18 beats)

Voice: `vo.wav` (the user's take of 30 Dec 2026, 83.9 s; 62 pauses shortened to about 0.2 s between sentences and 0.1 s inside, **no speed-up**; 0.35-0.40 s kept after "shoots past", "the gas" and "34 seconds" for the sounds). Longest silence measured on the waveform: 0.40 s. Every script word is heard ("percent" is spoken; the recogniser writes "%"). Last word ends 72.64 s. Nothing was cut.

## One racetrack, one camera
Sweden, 17 June 1978, a sunny summer day. Everything is built once: a small circuit in birch woods, about 110 m from end to end.
```
              birch woods, red wooden cottages with white corners, a lake glint, blue sky with white clouds
   north straight  <------------------------------------------------------------ (cars go west)
  (  WEST BEND        meadow, birches        GARAGES: bay | hut of the officials                EAST BEND )
  (  oil at its end   lupins, buttercups     ---- pit lane ---- rug ---- pit wall with flags              )
   main straight   ---------------------|finish line + clock bridge|---------> (cars go east)
        child's fence, spectators' bank, tents, flags, parked 1970s cars, ice cream stand
```
**Camera route (one line):** at the hoist behind the car (frame 0) → **round the rear wheel** to the side of the car, **down to the road** under its skirt → **back behind it** for the roar → **down beside a frog** → up to the lid → **right** to the rival boss → **left past the fan** to the chief mechanic → **along the pit lane** to the officials' rule board, left half, right half → **right** to five furious bosses → **left** to the green flag → **back along the pit lane** to the rug and the boss → **left along the pit wall** to the lap board → **out on the track**, the cars come at the lens → **swept back along the straight** by the passing car → **into the boss's face** → **along the straight to the west bend** behind the smoking car → **along the outside of the oil** past the cars that tiptoe → **back over their roofs** to the fan car, nose to nose with its driver → **round its side to the fan** → **low along the skirt** → up in front of it as it sticks → **out of the bend over the fence** to a child with a juice box → **along the straight** to the finish line and the clock → **after the winner** to where it spins and stops, the dial → **right** to the five again → **left along the car** as it goes up on the trailer, its lid → **behind the trailer** along the pit lane → the boss and his carpet → past him back to the hoist (frame 0).

Every arrow is a path in the air over real ground. **No cuts, fades, flashes or wipes.** Time jumps (from morning to race, from finish to evening) happen inside the travels.
**Tested in numbers before building** (`node route_check.mjs`): hardest jolt 106 m/s2 (limit 420), fastest turn 141 deg/s (375), height changes direction 1.8 times per 10 s (3), fastest travel 45 m/s for a moment (70). It ends with **"no problems found"**: 47 faces and things named below are whole, inside the picture and above the caption band at every 0.05 s of their words; the lens stays at least 1 m from everybody who stands in the scene (`STAND` in `map.js`, 20 people with their times), and outside every car, the pit wall, the fence, the trash can and the clock's post. A line-of-sight test shows that the parked car hides none of the dial, the official, the chief, A or B in beat 16 (0%).
**Height plan:** 1.0 at the fan → 1.5 → 0.5 at the skirt → 0.95 → 0.4 at the frog → **1.42 held (3 to 9, 13 to 38 s), 1.25 for the pass** → 1.7 → **1.4** → 1.95 over the roofs → 1.2 driver → 0.45 skirt → **1.3 child → 1.7 finish → 1.45 held (16 to 18)** → 1.0.

## Camera against Frozen fruit (E7)
| | Frozen fruit | this route | limit |
|---|---|---|---|
| travel, m a second | 3.3 | 5.2 | at least 3.0 |
| turning, degrees a second | 12.1 | 18.3 | at least 11.5 |
| clear moves a minute | 37 | 32 (the rides of 5 to 6 s count as one each) | at least 28 |
| nearly still | 37% | 20% | at most 40% |
Taken from it: action from frame 0; a move on nearly every line; the lens rides things (there the water, here the racing car); a push on the joke word and a step back on the laugh; the light changes with the story; the gag object comes back turned round in the last line. Not taken: place, people, jokes, bobbing.

## Season, light and natural colours (E8)
**Early summer everywhere.** Grass fresh green with buttercups (yellow), lupins (violet, pink) and daisies; asphalt neutral grey with darker tyre lines; pit-lane concrete light grey; earth at the verge brown; birch trunks white with black marks, leaves light green; wooden garages Falun red-brown with white corners; sky blue with white clouds; white things white. No veil: key light neutral, the kit's orange rim turned down.
| Beats | Light |
|---|---|
| 1 to 4 | fresh morning, sun from front left, long soft shadows, dew sparkle on the grass |
| 5 to 7 | clear late morning |
| 8 to 9 | bright noon, short shadows |
| 10 to 13 | a big white cloud passes: softer light on the bend, sky still blue; the sun comes back on "sticks" (50.8) |
| 14 to 16 | brightest noon, confetti-coloured flags |
| 17 | clear afternoon |
| 18 | late afternoon: longer shadows, light a little golden on the grass only |
**Thumbnail:** 3.40 s, the yellow car from behind with the giant fan in the middle, both mechanics whole at its sides, leaning away with flying hair, blue sky and birches (measured: both heads inside the picture). One subject.

## Cast (the locked new people, `kit/english`; all new)
| Who | Hair | Look, items on the shirt | Temper |
|---|---|---|---|
| **Chief mechanic** (hero, she/her) | auburn ponytail | sky-blue work shirt; 1 collar, 2 pens in the pocket, 3 round patch with a fan sign, 4 yellow sleeve patch, 5 belt; brown boots | calm, dry, a wink |
| **Mechanic A** (he/him) | dirty-blonde mullet | yellow and white striped tee; suspenders, star patch, pocket flap; tan boots | eager |
| **Mechanic B** (he/him) | dark brown curls | white shirt with blue dungarees; heart patch, hanky, square patch; red shoes | nervous |
| **Rival boss** (mocker, he/him) | silver, slicked back, huge 1970s sideburns, **no moustache** | crimson jacket over a cream shirt with a giant open collar; gold medallion, cream hanky with dots, round crest patch, wide white belt; big amber sunglasses pushed up on his hair; white shoes | loud, vain |
| **Driver of the fan car** (they/them, never named) | under a white helmet with a blue band, visor up | yellow overall, belts, patches | grim, then a grin |
| **Official** (he/him) | salt-and-pepper side parting | navy blazer; striped tie, crest patch, white hanky, armband; black-brown shoes | exact, tired of shouting |
| **Five team bosses** | platinum crew, ginger curls (she), chestnut swept with beard, golden waves (she), light brown under a flat cap | green, orange, pink, navy and white, brown plaid; two to four items each | furious, each in another way |
| **Child** (0.78 size) | strawberry spiky hair, freckles | red and white striped tee, suspenders, patch, bandana | thrilled |
| **Lap-board man, flag woman** | golden part; silver bob | orange vest with patch and pocket; white shirt with checked tie and belt | hurried; proud |
| **Spectators** (about 60, seen small) | all colours of the kit | 1978: flared collars, headbands, sunglasses, flags | cheer, point, duck, hold their ears |
No drivers of other cars are seen clearly: helmets in their car's colour. **The cars** are our own: fan car sunny yellow with a sky-blue stripe, number 7; the leader (the rival boss's car) crimson and cream, 3; oil car orange, 12; others green 15, pink 22, navy 9. No real team, name, sponsor or livery. The real car was red and white: not used.

## Beats
| # | Time | Line | What we see: who feels what, and does what, on which word | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | In 1978, a racing team bolts a giant fan onto its car, not just to cool the engine, but to suck it onto the road. | **Frame 0: a fan as big as a cartwheel swings on a hoist chain between two mechanics, blades turning lazily, the lens already flying round it;** A on the left (straining, tongue out) and B on the right (afraid of it) hold its ring and walk it home to the back of the yellow car. Both faces are whole from 0 to 3.5 s. It thuds on at "bolts" (2.12), the chain goes slack; A cranks a wrench on the ring 2.2-3.1, B wipes his brow. On "fan" (3.22) it jerks, spins and blurs; both lean away, hair and collars flying (shock, then joy). On "cool the engine" (4.9-6.0) the lens is beside the car: wavering heat over the engine is pulled into the radiator on top and gone, and behind the car the chief nods on "engine" (5.56) (satisfied). On "suck" (6.30) dry grass, dust and a paper cup race under the skirt; on "road" (7.22) the car drops 6 cm and the skirt kisses the ground. | arc round the fan; round the rear wheel; down; back behind | chain, thud, ratchet, fan starts |
| 2 | 7.70 | The engine revs, the car squats like a frog, and mechanics hide the fan under a trash can lid. | "revs" (8.12): the driver stamps, blue flame pops from the pipes, the rear shakes. "squats" (9.14): the car sinks on its springs, bounces once; "frog" (10.10): a small green frog beside the wheel looks at it, squats the same way, and hops off (offended). 10.6 the engine is cut and the fan runs down, standing still at 11.6. The lens steps back: **the whole scene is in one picture from 11.0 to 13.4**: the trash can (0.66 m wide, 0.78 m high, its lid wider than the can: 1.1 m, a cartoon lid) stands at A's left side, A takes the lid off it ("mechanics" 10.74 to 11.3) and carries it round to the fan, B spreads his arms in front of the wheel to block the view, looking round for spies; the rival boss walks in from the right (real steps, 10.5-11.3), stretches his neck and **sees the fan** ("fan" 11.72). The lens stays wide enough to keep all of them, the can included. A presses the lid on it on "lid" (13.14): it fits (panic, then relief). | down to the frog; step back wide; in on "lid" | roar, croak, fan running down, clang |
| 3 | 13.58 | "Is that a race car or a vacuum cleaner?" howls a rival boss. | Lip-synced. He pulls his sunglasses down and up again, jerks his thumb over his shoulder at the lidded fan behind him on "race car" (13.90), leans forward on "vacuum" (15.06), then throws himself back, slapping his belly on "howls" (16.14) (delighted). | push on "vacuum", back on "howls"; left past the lid | belly laugh |
| 4 | 17.44 | The chief mechanic just shrugs: "It's only for cooling." | "shrugs" (18.40): both palms up. Lip-synced, straight-faced; on "cooling" (19.80) one eye winks. A behind her bites his lip not to laugh. | push on "shrugs"; along the pit lane | creak of the lid |
| 5 | 20.34 | You see, moving parts that press a car down are banned, unless their main job is something else. | A big wooden board with two carved cars, RULE at the top. Left: a wing over the toy car goes up and down; on "press" (21.66) it pushes the toy flat on its wheels. The official swings a stamp on a long stick: a red **NO** on "banned" (22.80). Right: a toy car with a fan beside a red-hot engine; the fan turns, the engine goes from red to blue on "main job" (24.06); green **OK** on "something" (25.06) (official: exact, a little proud). | in left; back on the stamp; in right | squeak, two stamps |
| 6 | 25.94 | So five teams protest, but the officials let it race. | Five bosses at the rail shake papers with **PROTEST** on them: one shouts, one pounds, one tears his hair, one cries with rage, one points at the car (26.1-27.2). The official closes his eyes, breathes, and swings a green flag up on "race" (28.38). Papers droop. | back wide; left to him, push on "let" | shouting, flag snap |
| 7 | 28.62 | The rival boss rolls out a filthy rug behind the fan: "Do my carpet next!" | The car waits at the pit exit, its fan turning slowly, the lid off (A holds it, behind the wall). The boss kneels, holds the roll and pushes it along on "rolls out" (29.60): a brown rug with stains and crumbs unrolls to just behind the fan (30.5). He straightens, hand to his mouth like a trumpet, lip-synced, pointing at the rug on "carpet" (32.10) (mean joy). The fan's outgoing air already ruffles the rug's end. The driver in the car looks in the mirror. | wide, step in, in to his face, push on "next" | rug flop, fan hum |
| 8 | 33.18 | Then, halfway through the race, the leader makes one mistake, and the fan car shoots past. | A man at the pit wall holds up a big black board, **38 / 70** in digits 35 cm high under a small LAP, on "halfway" (33.34-34.0), ducking from the noise. Two cars come out of the bend at 34.4: crimson first, yellow glued to it. The lens has run to meet them and is 20 m away. On "mistake" (35.26) the crimson car's back steps out, tyres smoke, it runs wide over the kerb into the grass on the far side: flowers, earth and dust fly; spectators duck. The yellow car goes by the lens on "shoots past" (36.5-37.2), exhaust flame, fan howling. | on the track; swept back with it, whip right as it passes | two engines, tyre squeal, **the pass, loudest at 37.3** |
| 9 | 37.66 | The rug flaps, and the rival boss gets a face full of dust. | Its wind reaches the rug: a wave runs through it on "flaps" (37.98), the end nearest him flies up and slaps his chest; his tie stands straight up. A brown-grey cloud out of the rug swallows him on "full of dust" (39.9-40.2). When it thins he stands grey from hair to shoes, two white eye rings, and coughs out a puff (triumph, shock, disgust). | step in, push on "full" | flap, whoomp, cough |
| 10 | 40.74 | Later, another car spills oil on the track. | The orange car limps round the bend with grey smoke; on "spills" (41.52) a black, shiny ribbon runs from under it, spreads into pools and catches the sky. Its driver throws up both hands. | behind it to the bend | broken engine, glug |
| 11 | 42.90 | Everyone else tiptoes through, like cows on ice. | Three cars creep on to the oil, each one alone: noses swing left and right, wheels turn the wrong way, one goes slowly sideways; a mirror-smooth shine under them (their drivers sit bolt upright, terrified). A fourth, the crimson car, slides off so slowly that it takes three seconds, and on "cows" (44.52) it stops on the grass nose to nose with a **real brown and white cow**, who lifts her head, chews and looks at it (cow: unimpressed; driver: both hands up). A second cow grazes behind. | along the outside of the oil; to the cow | squeaks, small engines, one moo |
| 12 | 45.40 | But the fan car's driver hits the gas. | Over the roofs to the yellow car. The driver sees the oil, narrows the eyes (fear?), then grins; both hands tighten on the wheel; on "gas" (47.18) the head is thrown back, flame behind. | nose to nose; round to the side | **engine note climbs** |
| 13 | 47.80 | The fan screams, the air rushes out from under the car, and it sticks. | Behind the fan at "screams" (48.16): blades a white disc, ring trembling. "air rushes out" (49.0-49.9): low at the skirt, white streaks, dust, petals and drops of oil race under the car and shoot out of the fan in a long spinning plume. On "sticks" (50.84) the car drops on to its skirts, stops shaking and goes round as if on rails, past the three that slither; their drivers' heads turn. | back, low along the skirt, up in front | **the fan's howl, loudest 47.5-47.9 and 48.3**, suction |
| 14 | 51.52 | It's like a juice box: suck the air out, and it gets squeezed. | The lens lands on the spectators' side: **a child stands between us and the fence**, turned to us, juice box at the lips with a straw; behind the fence the yellow car whips by and the child's hair blows (awe). On "suck" (52.94) cheeks go hollow; the box's sides bend in with each pull; on "squeezed" (54.12) it crumples flat with a crack and the child stares at it, then laughs. | two pushes | slurp, crackle |
| 15 | 54.98 | The fan car wins by 34 seconds! | The yellow car comes down the straight alone; the flag woman at the pit wall slashes a chequered flag down on "wins" (55.48), whole in the picture until 55.8, it goes under the bridge. The clock on the bridge runs +0 ... **+34** by "34 seconds" (56.0-56.6) over an empty track; the flag woman leans out and looks for the next car: nobody (proud, puzzled). Streamers from the bank. | up to the clock, in on "seconds"; after the winner | fan and engine by, crowd, clock ticks |
| 16 | 57.10 | You see, about 55 percent of that fan's power really did go to cooling, so the win counts. | While the lens flies after it, the winner turns half round in tyre smoke for the crowd (56.5-57.4) and stands still, nose to the west. Straight behind its fan, in its wind, stands a big round dial on a pole (0.84 m across, its middle 1.42 m up, clear of the car), **COOLING** on it, a small windmill on top that spins in the fan's own air (nothing is hung on the car); the official has one hand on its knob. The needle climbs on "about" and stops at **55** on "55" (58.14-58.7), a blue slice fills behind it. On "cooling" (61.18) blue streaks run down into the radiator and out at the back. He reads it twice, sighs and nods (61.3); on "win counts" (61.9) the lens has swung left: the chief lifts a gold cup beside the car, A and B next to her fall into each other's arms, all three whole in the picture. | in on the dial, back, left to the cup | whirr, bell, cheer |
| 17 | 62.80 | But the rivals are so furious that the team pulls the car out, and it never races in a Grand Prix again. | The same five storm up: papers torn, a foot stamped, fists, one lies back in another's arms (63.0-64.2). A and B lean on the rear tyres and push, real steps, and the van's winch rope pulls: the yellow car rolls up a ramp on to a flat trailer (63.7-66.2) (sad, tired). On "never" (66.16) the chief takes the lid from the trailer's edge and presses it on the fan (66.5), pats it once and lets her hand rest there; head down on "again". | left along the car; in on the lid; to her face | shouting, winch, ramp rumble, soft clang |
| 18 | 68.08 | So the fan car rolls home under its trash can lid, and the rival boss vacuums his own carpet. | The van pulls away along the track on "rolls" (68.88), the lid shines at the lens; the chief lets her hand slide off the lid as it starts (67.6-67.9, sad); A and B have already gone back to the garage. In front, the boss, still grey, with sleeves pushed up, pushes a big 1970s vacuum cleaner over his rug on "vacuums" (71.42): a clean stripe grows behind it; he looks after the car, then at the thing in his hand, and understands (71.9) (beaten, then sheepish). | behind the trailer, right to him, push; held 0.4 s; past him to the hoist | van, vacuum with the fan's own note, small |

**The end and frame 0:** two such cars were built and entered, so the second one stands in the bay with its fan on the hoist. In the last second the lens goes round the boss (1.8 m from him) and stops where it began. **Who is where:** A, B and the chief take their places at the hoist at 70.2 s, while the bay is still outside the picture; it comes into view at about 70.9, far behind the boss, with everybody already at work there. The boss stays at his rug and is not in frame 0 (he only walks in at 10.5), so nobody is ever seen twice.

## Every person, every beat (13): nobody just stands
Background people while others talk: A and B wipe, whisper, giggle; at the hut the five nudge each other; spectators on the bank wave, point, duck from noise, cover ears, cheer on "wins"; nobody but the quoted person moves the mouth as if speaking the words.

## Props: where each thing is, every second
| Thing | Before | Who takes it, on which word | Held until | Leaves / ends |
|---|---|---|---|---|
| Fan | on the hoist chain, both mechanics' hands on its ring from frame 0 | A left hand, B right hand, 0-2.12 | bolted 2.12-3.1 | part of the car to the end |
| Hoist | stands over the car's tail, its feet left and right of it | nobody: the chain is unhooked by B 2.4-2.9 and hangs | | stays there all film |
| Wrench | in A's right hand from frame 0 (against the ring) | 0-3.2 | then in his belt loop | in his belt to the end |
| Trash can lid | on the trash can by the bay | A lifts it 10.74 with both hands, carries it, on the fan 13.14 | on the fan 13.14-20.4; off screen A takes it off and holds it before his chest beside the waiting car (28.6-33.4) | off screen he lays it on the trailer; it leans on the trailer's edge from 57.6; chief takes it 65.9 with both hands, on the fan 66.5 to the end |
| Trash can | beside Mechanic A, on his left, from frame 0; it never stands between the lens and the fan (measured, 0-3.5 s and 11.0-13.1 s) | nobody | | stays |
| Clock bridge | one post behind the pit wall (-4, -7.2), an arm over the near half of the track 4.6 m up | | | stays; the lens passes under or beside it, at least 0.7 m away |
| Stamp on a stick | official's right hand from before 20.7 | swings 22.8 and 25.06 | leaned on the board's edge 25.7 | stays there |
| Green flag | in the rack at the hut's rail | official's left hand 27.5, up on 28.38 | the lens leaves | in his hand |
| Five papers | in each one's hand from before 25.9 | shaken | torn in 62.8-64.2, halves stay in both hands | in their hands |
| Rug | rolled, under his arm | boss, both hands, 29.0-30.5 on the ground | lies there | flaps 37.98, lies again; stays to the end |
| Lap board | in the man's two hands from before 33 | | | in his hands |
| Juice box | child's two hands | | crushed 54.12 | in the hands |
| Chequered flag | flag woman's right hand | 55.48 | | in her hand |
| Dial on its stand | stands beside the fan before the lens comes (57.6) | official's right hand on its knob, 57.6-62.4 | | stays there |
| Gold cup | under the chief's arm from 57.4 | up on 61.9 | on the ground beside her off screen | on the trailer's floor by her feet |
| Van, trailer, ramp | drive up from the west along the track while the lens looks at the dial and the five (57.9-64.2), stand at x 5 to 17 from 60 s, ramp down | | | roll away west from 68.3 with the ramp folded up (67.5, by B, off screen), to the end |
| Winch rope | hooked to the car's nose off screen before 63.5 | winch | 66.2 | stays hooked |
| Vacuum cleaner | plugged in, at the boss's side before the lens arrives | both hands on the handle | to the end | in his hands |
| Paper cup, grass, petals | on the ground | the fan's air | | sucked under the skirt, out of the fan, fall behind the car |

## Every effect to its end (12)
- **Fan air:** in at skirt and radiator → spinning plume → grass and petals drop on the track behind and stay lying there.
- **Tyre smoke** drifts off over the grass, black marks stay on the asphalt. **Leader's slide:** clods and flowers fly, a torn track stays in the grass, dust settles.
- **Rug dust:** bursts, hangs, sinks; the boss stays grey to the end, dust lies on the ground round him; his vacuum leaves one clean stripe.
- **Oil:** drips, joins into pools with a rainbow sheen, stays; tyres carry black lines out of it.
- **Exhaust flame** ends in a puff of smoke. **Squeezed box** stays flat. **Car's squat:** down, one bounce, still.

## Hero sounds (28)
1. **Engine note**, a raw twelve-cylinder howl: revs at 8.1-8.8; heard from 34.0, loudest over the lens 37.0-37.6 (free gap 37.35-37.71); climbs at 47.2.
2. **The fan's howl**, a sound of its own: starts 3.2; runs down 10.6-11.7; on top of the pass 37.3; loudest 47.5-47.9 (free gap) and 48.2-48.9; comes back as the small vacuum cleaner at 71.4.
3. Its wind: rug flap 38.0 and the suction hiss 49.0-50.
Then: lid clang 13.1 and 66.5, stamps 22.8 and 25.1, crushed box 54.1, clock ticks 56.0-56.6.

## Signs (spelling fixed here)
RULE · NO · OK · PROTEST · LAP 38 / 70 · +34 · COOLING · 55 · START · GARAGE 7 · KIOSK · numbers 7, 3, 12, 15, 22, 9. No sponsor names anywhere: flags and boards carry stripes, checks, stars and flowers.

## What is true and what is staging
True (`sources.md`): the fan, its double job, the squat, the lid, the rule, five protests, the lead on lap 38 of 70 after a mistake, the oil, 34 seconds, 55 percent, the team's own withdrawal. Staging: the rival boss, the rug, the stamp, the dial, the green flag at the hut, the frog, the cow, the child, the trailer. The clock on the bridge is a cartoon. The track is a small invented one.

## Weakest areas, built first
Racing cars with real shapes at arm's length from the lens; the helmeted driver's face close up; hands that stay on the fan ring and on the lid; the slide in the grass; the rug as one waving cloth.
