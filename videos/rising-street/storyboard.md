# Storyboard v1: The Street That Rose While Everyone Shopped (75.85 s, one camera, 14 beats)

Voice: `vo.wav` (the user's take of 27 Dec 2026, 91.6 s; pauses shortened, no speed-up; the cake line left out for length). Every word heard matches `script.txt`. Last word ends 74.6 s. Times from `words.json`.

## One street, one camera
Lake Street, Chicago, March 1860. Everything is built at once, about 45 m of it. The whole row really rises 1.42 m (4 feet 8 inches) in the world, on screws that really turn.
```
 NORTH   a row of tall shops, 4 and 5 floors: PIANOS | BOOKS | marble BANK | HATS | DRY GOODS | DRUGS | CHINA ...   (all on one timber frame)
         ---- hanging plank sidewalk, lamp posts, flower stall ----   <- goes up with the shops
         ==== open trench and pit under everything: crib timbers, 200 giant screws, lanterns, men ====   floor 0.95 m below the road
         ~~~~ the road: blue-grey mud, puddles full of sky, planks, a sunk wagon and its horse, gutter, a brick sewer lying in the open ~~~~
 SOUTH   open lot with bricks and lumber | low wooden shops with porches: BOOTS (giant boot sign) | FEED | BARBER
```
**Camera route (one line):** in the trench among crawling men (frame 0) → **up out of the trench** and back over the mud until the whole row stands there → **down** to one giant screw → **along the trench edge** to the policeman hugging his lamp post → **round over the mud** past a hat that is not only a hat → **across the road** to the boot seller, **round him** on his joke → **back across** to the builder and his whistle → **up over the town**: flat, wet, the lake as high as the street → **down to the gutter** where a paper boat does not move → **along the empty lot into the mouth of the new sewer**, the row rising in its brick ring, and **through it** → **along the trench and over the road** to the boot seller's table and his clay row → **round him** with the boot in his hand → **over the road** to the whistle → **down into the trench and 9 m along it** as all the screws turn → **up out of it at the far end, up the front** → **down to one coin** → **along the edge** to builder, men, whistle, turn, whistle, turn → **up and in through the open front of the hat shop** → **back out** beside the sidewalk as it carries two ladies up → **along the row and down the ramp**: the last day, people walking under a street → **between the screws** to a man on tiptoe → **past the hands on the bars** to one finger → **round** to the man everybody is looking at → **out to the measuring staff and up it** → **to the newsboy** → **up and along 14 m of windows** → **down to the road**: one step, one boot → **up** to the lady on the dry sidewalk → after the last word **down into the trench** of frame 0.

**No cuts, fades, flashes or wipes.** Five days pass inside the picture while the whistle blows (9) and in the travel to the ramp (10).
**Tested in numbers before building** (`node route_check.mjs`): hardest jolt 66 m/s2 (limit 420), fastest turn 255 deg/s (375), height changes direction 1.8 times per 10 s (3), every face named below inside the frame and above the caption band, the lens never in mud, timber, wall or pipe.
**Height plan:** -0.4 m in the trench → 2.1 → 0.4 at the screw → **1.45 held (1 to 4)** → 7.4 over the town → **1.0 at gutter and sewer** → **1.5 held (6, 7)** → -0.1 along the trench → 1.15 → 0.6 at the coin → 1.0 → 2.3 in the shop → 1.55 → **0.4 held under the street (10, 11)** → one long climb 0.75 → 6.3 (12) → **1.6 to 1.75 held (13, 14)** → -0.4.

## Camera against Frozen fruit (E7)
| | Frozen fruit | this route | limit |
|---|---|---|---|
| travel, m a second | 3.3 | 3.1 | at least 3.0 |
| turning, degrees a second | 12.1 | 26.6 | at least 11.5 |
| clear moves a minute | 37 | 34 | at least 28 |
| nearly still | 37% | 24% | at most 40% |
What is taken from it: action from frame 0; a clear move on nearly every line; the camera rides things (there the water, here the row and the screws); one long whip between the two sides of the quarrel; the light changes with the story; the gag object comes back turned round in the last line. Not taken: place, people, jokes, its bobbing.
| Beat | Travel m | Turn deg | Moves |
|---|---|---|---|
| 1 | 24 | 190 | out and up; down to the screw; along to the policeman; round to the hat |
| 2, 3 | 10 | 130 | across; arc on "bites"; arc on "street" and "pickle" |
| 4 | 5 | 180 | round; arc in on "whistle" |
| 5 | 58 | 220 | up; down; in on the boat; to the pipe; in; through |
| 6 | 22 | 240 | whip to the table; arc on "fast"; arc back on "every" |
| 7 | 7 | 60 | back; arc on "mud"; arc on "needing" |
| 8 | 32 | 330 | whip; in on the blow; down; 9 m rush; up the front; down to the coin |
| 9 | 26 | 130 | three steps on the beat of the whistle; up and in; out; arc with the ladies |
| 10 | 19 | 140 | along and down; 7 m between the screws; arc on "blows" |
| 11 | 8 | 210 | past the hands; in on the finger; round to him |
| 12 | 41 | 150 | out; two climbs on "rose" and "8 inches"; newsboy; 14 m of windows |
| 13 | 10 | 70 | down; arc on "home"; arc on "keeps" |
| 14 | 5 | 70 | up; arc on "hooks"; arc on "umbrella"; push on the last words |

## Light and colour (E8: every beat leans cold)
Base: wet slate and cobalt, blue mud with sky in it, brick painted plum-grey and blue-grey (never orange), silver-grey planks, black iron with blue edges, white marble. The kit's cream key and orange rim are changed to cool white and pale blue at the top of `scene.js`.
| Beat | Light | Main colours | Warm things (small, and why) |
|---|---|---|---|
| 1 | steel-blue dawn, first clear light from the east | slate, cobalt shop fronts, white shirts | four small lanterns in the trench (men work there) |
| 2, 3 | pale morning | teal porch, grey-green shop, violet apron | red cuff of the boots (the gag object must be found at once) |
| 4 | the same | builder's petrol-blue coat, silver whistle | none |
| 5 | clear cold day, high white clouds, blue lake | grey roofs, blue lake, green-black gutter | sewer brick in dull rose-grey |
| 6, 7 | clear cold day | violet, teal, white clay | red cuffs |
| 8 | day outside, blue shade in the trench | iron blue, white shirts | lanterns; the coin is silver |
| 9 | white noon → blue dusk → steel dawn → noon, gliding | hat shop in mint and white | one lamp in the shop |
| 10, 11 | clear morning, blue shade under the street, light falling in stripes through the planks | iron blue, violet, white | lanterns |
| 12 | brightest, coldest blue morning | glass full of sky, white marble | none |
| 13, 14 | the same morning | blue mud, teal gown, violet umbrella | red cuffs |
**Flowers (E6), cold ones:** a stall of violets, white snowdrops and blue hyacinths on the sidewalk by the hat shop, window boxes on the first floors, crocus and snowdrops in the thin grass of the lot and along the porches.
**Thumbnail:** 47.7 s, the row up in the air with two ladies on its sidewalk, a man on tiptoe still holding one hand, blue sky in the mud. One subject (the risen sidewalk), cold.

## Cast (all new people, places and clothes)
- **The builder** (hero, he/him): petrol-blue frock coat with silver buttons, grey bowler with a pale blue band, brown side whiskers and moustache, a silver whistle on a white cord. Light skin. Calm, precise, like a conductor.
- **The boot seller** (mocker, he/him): violet striped shirt, long grey-green apron, crooked bottle-green top hat, small round glasses, black goatee, very pale skin; his own boots are his goods: navy with red cuffs. Theatrical, greedy, a bad spy.
- **The lady with the umbrella** (she/her): teal crinoline gown, white collar, dark hair pinned up; from beat 9 the new hat, white with one blue feather; violet umbrella with a hooked handle. Olive skin. Amused by everything.
- **Her friend** (she/her): lilac gown, grey hair, white bonnet, rosy skin. **The hatter** (she/her): mint dress, black curls, brown skin. **The gentleman on the road** (he/him): dove-grey coat, silver top hat, big white beard.
- **Policeman** (he/him): dark blue coat, star, ginger-grey moustache. **Newsboy**: 0.75 size, blue cap, patched grey vest. **Boy at the gutter**: 0.7 size, green scarf. **Man in the mud**: only a black top hat, eyes and a red nose.
- **The 600** (in front: ten real people, then groups to the end of the pit): shirts in white, pale blue, grey, sea green; caps, braces, beards; skin tones from pale to brown, all light and clear (E3).
- **Horse:** one grey dray horse with real anatomy, harnessed to the sunk wagon, standing; it shakes its head, flicks an ear and its tail. Seen at middle distance in 1, 5 and 13.
- **Everyone's hands** follow Standing Order 15. Hands that work (bars, coin, umbrella, boots, model crank) are line arms from the shoulder that end exactly on the thing.

## Beats
| # | Time | Line | What we see, what each one feels and does | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | 600 men crawl under a row of brick shops and lift it with giant screws, not to steal it, but to save it from the mud. | **Frame 0: men crawl at the lens on hands and knees, lanterns swinging, beams just over their caps; beside them others already haul the bars round (0.15).** First crawler bumps his cap on a beam and winces (ow), the second laughs at him, the third is afraid of the ceiling. On "row of brick shops" (2.2-3.3) the lens is out and up: seven tall fronts from end to end, shoppers on the sidewalk. On "lift" (3.72, 4.05) a groan, and the whole row goes up 10 cm: shop signs swing, pigeons leave, ladies grab their hats (thrilled, scared). On "giant screws" (4.38-5.4) one screw as thick as a leg, two men heave its bars a quarter round (strain, tongue out). On "steal" (6.16) the policeman on the sidewalk hugs his lamp post with both arms and glares down at them: not this one! (suspicious); a worker looks up out of the trench with empty palms (innocent). On "mud" (7.90) a fine top hat lies on the mud by a sign NO BOTTOM HERE; it rises, and under it are two eyes (resigned); a bubble pops | round over the mud → across the road | **HERO: screws groan, timbers creak** |
| 2 | 8.52 | Across the road, a boot seller bites a boot to keep from laughing. | On the porch of BOOTS he points at the row, shaking (glee); a snort escapes, and on "bites" (10.30) he stuffs the leg of a boot between his teeth and bites; his shoulders jump, tears of laughter on "laughing" (11.84). A customer sitting on the bench with one boot on looks from him to the boot he bites (disgust) | arc round him | snort through leather |
| 3 | 12.42 | "You're opening a street like a pickle jar?" | The boot comes out of his mouth (tooth marks). Lip-synced. On "opening" (12.64) he clamps it under his arm and on "pickle jar" (13.96-14.5) twists its cuff like a lid with the other hand, round and round (mocking); the customer giggles | back across the road | squeak of a lid |
| 4 | 14.76 | The builder just puts a whistle between his teeth. | He has heard it. No word. He takes the whistle on its cord (15.60), and on "between his teeth" (16.30-17.1) sets it there, one eyebrow up (deadpan). Behind him two workers in the trench look up to him, hands on their bars, waiting (keen) | up over the town | tiny clink on teeth |
| 5 | 17.22 | You see, Chicago in 1860 is too low for sewage to drain, so downtown has to go up to fit sewers underneath. | On "Chicago" (17.9) up over the wet roofs: flat to the edge of the world, masts, and the lake lying as high as the street. On "too low" (19.3) down to a green-black gutter: a paper boat. The boy blows at it, pokes it (20.1): it does not move; on "drain" (20.72) he holds his nose (bored, then eww). On "downtown has to go up" (21.2-22.8) in the round mouth of the new brick sewer, lying in the open road, the row stands like a picture in a ring, and goes up 18 cm. On "sewers" (23.16) through the ring of bricks; a bricklayer on top lays the last one and leans in upside down to look at us (curious) | through the pipe, along the trench, over the road | wind, one lazy plop, echo in the pipe |
| 6 | 24.36 | But if one corner rises too fast, the walls crack, and the boot seller gets every customer. | His own idea of it: on a table outside the shop a clay row on four little wooden screws, with thumb-high clay shoppers. On "one corner" (24.56-25.2) he winds one screw, fast (sly); it tips; on "crack" (26.76) a zigzag runs through the clay and a chimney falls off. On "gets every customer" (28.14-29.1) the little shoppers slide down the tilted sidewalk, one after the other, straight into an open boot; he looks in and rubs his hands (greedy). The real row stands whole behind the lens: this is his wish, not the event | back a step | tiny ratchet, clay crack, plink plink plink |
| 7 | 29.12 | So he waves a boot at the shoppers: "Down in the mud, you'll be needing these!" | He pulls the boot off the table by its cuff (29.5) and swings it over his head on "waves" (29.70). Lip-synced 31.34-33.1. On "mud" (31.70) he dips it at the road, on "these" (32.72) both boots of the pair, heel to heel, clack. The customer on the bench hides the price of his own (worried). As the lens leaves, the two ladies on the far sidewalk lift their noses (offended) and the policeman hides a grin | over the road to the whistle | boots clack |
| 8 | 33.46 | The whistle blows, 6,000 screws turn just a quarter, and the whole row rises by the thickness of a coin. | On "blows" (33.82) cheeks like balloons; **the voice leaves 0.6 s free (34.2-34.8): the whistle.** On "6,000 screws" (34.84-36.0) the lens is in the trench: men on their knees as far as you can see, all look the same way, all hands on the bars; on "turn" (36.04) every bar goes round one quarter, all together, and stops dead (effort, pride). The lens rushes 9 m along them. On "row rises" (37.98-38.9) up the whole front as it lifts. On "coin" (40.08) a man in the trench, one eye shut, slides a silver half dollar into the new gap between a post and the beam: it fits exactly (delight) | along the edge | **HERO: whistle, then 6,000 screws and the groan of the row** |
| 9 | 40.80 | Whistle, turn, whistle, turn, while people upstairs keep shopping, and even the sidewalk rides up with the ladies on it. | Whistle (40.80), all turn (41.30), whistle (42.02), all turn (42.70), and the light of a whole day runs over them each time; the row climbs a hand's breadth each time (builder: a conductor; men: singing with effort). On "upstairs" (43.76) up and in through the open front of the hat shop: she takes a white hat with a blue feather from its stand and sets it on her head on "shopping" (44.58), the hatter holds the mirror (she: in love with it; hatter: relieved). Nobody in here has noticed a thing. On "sidewalk rides up" (45.80-46.9) outside: two ladies on the edge are saying goodbye to a gentleman down on the road, one still has his hand; the sidewalk goes up and up, he is on tiptoe, arm at full stretch, she does not stop talking (she: busy; friend: laughing into her fan; he: polite panic) | along the row, down the ramp | whistle, turn, whistle, turn; shop bell; chatter |
| 10 | 48.34 | On the last day, crowds walk underneath, and the boot seller sneaks in and blows his own whistle! | A sign at the ramp: WALK UNDER THE STREET. Clear morning. Families, a couple, two boys with their caps held on, all look up (awe; one lady dares only on tiptoe; a boy raps a screw with his knuckles). On "sneaks" (51.36) behind the screws comes a green top hat: tiptoe, knees high, finger on his lips (thrilled with himself). On "blows" (52.30) he pulls a fat tin whistle from the apron and on "whistle" (52.92-53.3) blows until his glasses jump. **Free gap 53.4-53.9** | past the hands on the bars | **HERO: a sour, cracked whistle** |
| 11 | 53.98 | 600 men grab their screws, but the builder raises one finger, and nobody turns. | On "grab" (54.62) hands slap on bars, and only in his corner three men already lean, dust falls from the beam above them, a lamp swings, a lady gasps (reflex, then doubt). On "one finger" (56.72) the builder, among them, without hurry: one finger up (calm). They freeze, noses at the bars. On "nobody turns" (57.78-58.3) every head goes round to the boot seller, whistle still in his mouth; it gives one last sad peep (caught, sweat) | out to the staff | slaps, one creak, silence, peep |
| 12 | 58.42 | You see, those shops really rose 4 feet 8 inches in five days, and the newspaper said not one window broke. | A white measuring staff at the trench: five little flags MON TUE WED THU FRI, each a hand higher; a brass pointer on the sidewalk's edge stands at the top. On "4 feet" (60.46) past 1, 2, 3, 4 FEET, on "8 inches" (61.56) the last mark: 4 FEET 8. On "five days" (62.22) FRI. A worker beside it measures himself against it, proud. On "newspaper" (63.38) the newsboy on the sidewalk opens his paper: NOT A PANE OF GLASS BROKEN (bursting with it). On "not one window" (64.06-65.6) up and along the front: every pane whole, clouds in it; a maid breathes on one and polishes it, a cat sits behind another (content) | down to the road | paper snap, squeak of a cloth |
| 13 | 65.96 | So the boot seller runs for home, and the muddy road keeps both his boots. | The crowd's laughter behind him, he comes up out of the pit at the causeway, looking over his shoulder (panic). On "runs" (66.86) the first big step: the boot goes in to the ankle. On "home" (67.38) the leg comes out without it. Second step: the other one (68.3). On "keeps both" (68.62-69.3) he stands in blue striped socks, sinks to the shins, turns: two boots stand in the mud by themselves (horror) | up | squelch, pop; squelch, pop |
| 14 | 70.22 | And from the dry sidewalk, a lady hooks them out with her umbrella: "You'll be needing these!" | On "dry sidewalk" (70.6) up to her: new hat, kneeling at the edge in a cloud of teal skirt. On "hooks" (71.82) the umbrella's handle goes through both loops; on "out" (72.38) they come out, pop, mud drips; she swings them over his head on "umbrella" (72.94). Lip-synced 73.66-74.6 with a wink. He looks up at his own boots and at his own words (sinks two centimetres more, lip wobbling). Friend, newsboy and policeman behind her laugh; the builder under the sidewalk lets out one short happy peep. **Holds 0.4 s after the last word** | down past her into the trench: men crawl, bars turn, as in frame 0 | pop, drips, laughter; then frame 0's groan |

## Props: where every thing comes from and where it goes (B12)
| Thing | Before | Taken by, on which word | While it is held | Leaves how | Ends |
|---|---|---|---|---|---|
| Lanterns (4) | hang on nails on the beams the whole film | nobody | swing | stay | on their nails |
| Screw bars | fixed in the screws' heads, four spokes each | near men: both hands from frame 0 | hands stay on one spoke for a quarter turn, slide back to the next spoke, which has come round | hands let go in 10, slap on again on "grab" | in the screws |
| Lamp post | bolted to the sidewalk | policeman, both arms, before the lens arrives | hugged through 1; in 7 he leans on it with one hand | he lets go in 7 | on the sidewalk |
| Black top hat | on the mud, on the head of the man below it | nobody | | he sinks back after the lens has left | in the mud |
| Boot A (bitten) | in his right hand as the lens arrives (9.6), taken from the row on the porch rail | right hand; on "bites" both hands and teeth | mouth (10.3-12.3), under the left arm, right hand twists the cuff (12.6-14.5) | set back on the rail by his right hand as the lens turns away (14.7) | porch rail |
| Builder's whistle | on a cord round his neck, lying on his chest | his right hand, "puts" (15.60) | between his teeth from 16.6; the hand stays on it only while he blows | drops back on the cord, seen on the cord whenever he does not blow | round his neck |
| Paper boat | in the gutter | boy's finger pushes it (20.1) | floats | stays | in the gutter |
| Last brick and trowel | brick in the bricklayer's left hand, trowel in his right when first seen (21.4) | he | laid on "fit" (23.0) | hand opens on it | in the sewer |
| Clay row, crank | on the table; crank in the model's corner screw | his right hand on the crank, "one" (24.56) | hand turns with it until "fast" (26.1) | hand opens | table; stays cracked to the end |
| Clay shoppers (6) | standing on the model's sidewalk | nobody: they slide down the slope he made | | fall into boot B | in boot B |
| Boot B, C (the pair) | B stands open at the low end of the model, C beside it | right hand takes B by the cuff (29.5), left hand takes C on "needing" (32.46) | B waved, dipped; B and C clack on "these" (32.8) | he puts them on: from 48 s they are on his feet (he changed off screen, bare shelf left on the table) | mud, then her umbrella |
| Silver half dollar | between the coin man's right finger and thumb as the lens arrives (39.0) | he | slid into the gap on "coin" (40.08) | finger lets go, coin stays in the gap | in the gap |
| White hat with feather | on a stand on the counter | the lady, both hands, "keep" (44.18) | to her head by "shopping" (44.7) | stays on her head | her head to the end |
| Hand mirror | in the hatter's two hands | hatter | held still | stays | her hands |
| Fan | in the friend's right hand | friend | flutters | stays | her hand |
| Tin whistle | apron pocket (only his hand goes in) | his right hand, "and" (52.08) | at his mouth 52.6-58.4 | falls on "runs" as he comes up: swings on a string round his wrist | on its string |
| Newspaper | folded under the newsboy's arm | both his hands, "the" (63.28) | open to the lens 63.4-64.4 | stays open | his hands |
| Measuring staff, flags, pointer | fixed in the trench; pointer fixed to the sidewalk | nobody | | | there |
| Umbrella | furled, in her right hand as a stick in 9 is not shown; in 14 in both hands when the lens arrives (70.8) | she | reached down, hook through both loops (71.82), up (72.38), out to him | stays | her hands, boots on the hook |
| Cloth of the maid | in her right hand | maid | rubs the pane | stays | her hand |

## Every effect finished (Standing Orders §12)
Mud: a step pushes a ring up, the hole fills with water, bubbles; a boot leaves with a pop, a string of mud and drops that fall and ring; boots drip to the last frame. The row's lift: timbers shed dust and grit that falls and settles on the pit floor, signs swing out and calm down. The clay chimney falls, breaks, its pieces stay on the table to the end. Clay shoppers stay in the boot. Breath in the cold air at every blow of the whistle. Pigeons leave the cornice in 1 and sit there again in 12.

## Hero sounds (B8)
1. **The screws and the row:** iron squeal, 6,000 small clicks as one, and the low groan of timber and brick. From frame 0; loudest on "turn" (36.0-36.6) and in the gaps 41.5-42.0 and 43.0.
2. **The builder's whistle:** a clean pea whistle. Loudest in the free gap 34.2-34.8; short in 9.
3. **The boot seller's whistle:** the same thing, sour and cracked, loudest in the free gap 53.4-53.9; one last peep 58.3.
4. The two pops of the boots (67.4, 68.9).

## Signs (spelling fixed here)
PIANOS · BOOKS · MARINE BANK · HATS · DRY GOODS · DRUGS · CHINA & GLASS · BOOTS · BARBER · FEED · NO BOTTOM HERE · WALK UNDER THE STREET · MON TUE WED THU FRI · 1 2 3 4 FEET, 4 FEET 8 · newspaper: PRESS AND TRIBUNE / NOT A PANE OF GLASS BROKEN.
(The Press and Tribune of 2 April 1860 wrote "not a pane of glass has been broken"; the Marine Bank stood in the row. Period signs on mud holes are a well known Chicago story, used here as a joke, not as a fact.)

## What is true and what is staging
True (`sources.md`): the row, its bank and shops, about 600 men with 8 to 10 screws each, quarter turns on a signal, the hung sidewalk, business as usual, the public walking among the screws on the last day, 4 feet 8 inches, five days, the unbroken glass, the sewers.
Staging: both men, their quarrel, the clay model, the false whistle, the boots, the umbrella, the policeman, the man in the mud. The screws are drawn thicker and longer than they were (three inches) and the slots of time are short. Nothing on the real row cracks, tips or breaks at any moment.

## Weakest areas, built first
Men who crawl and kneel as cut-out people; hands that stay on turning bars; the forest of screws to the end of the pit; mud that looks wet and deep.
