# Storyboard v2: The Office That Turned With Everyone Inside (66.8 s, one camera, 14 beats)

Voice: `vo.wav` (the user's take of 22 Dec 2026, 83.0 s; 40 pauses cut to about 0.2 s between sentences and 0.1 s inside them, a little longer after the insult and
round "But the office isn't there anymore!"; **no speed-up**, -15.8 LUFS, peak -1.6 dB). Every word matches `script.txt`. Times from `words.json`, checked with a second
recognizer (median difference 0.06 s). Last word ends 74.10 s + 0.9 s tail = 75.0 s.

**This is the approved 67-second cut** (lines 7 and 10 of the first script are gone; last word ends 65.94 s, film 66.84 s). The 75-second text is kept as `script_75s_full.txt`.
Built from this table on 22 Dec 2026; the camera numbers now come from `node tools/qa.mjs`, which measures the built scenes.

## One world, one camera (Standing Orders §4b)
One street corner in an American city, autumn 1930. About 50 m across, so no move needs more than 25 m/s.

```
                    north: downtown roofs, water towers, hazy gold sky
   3. NEW PLACE  <== slides west ==  2. TURNING SPOT  <== slides west ==  1. START        THE LOT: timber mat, rollers,
      (x -19)                        (white 0-90 degree arc)              (x +6)          jacks, site table
   ===== street: brick paving, tram line, lamp posts, parked 1930 cars =========================================
   lunch wagon          BOSS'S YARD: crane, his truck, rubble             shops with awnings, orange trees     (south)
```

**Camera route (one line):** over the boss's trembling coffee mug (frame 0) → **across the street** to the architect → **up with the swinging corner** to see the whole block turn → past the wrecking ball and
**in through an open window** to the clerk's cup → **out of that window** and over the street to the boss → half circle round him → **after the order he throws** to the roller → **along the beam** to the
model table → **up** to the boss riding his ball past the windows → **down with his spilled coffee** to the pipes → **up the new cable** into the switchboard → **out with a message slip** to the men at the
jacks → chalk marks → **up the wall and back in** as the street slides past → round the cup → **backs out** and down to the front door → round the boss as the building turns behind him → **up over the
corner** to the 90 degree mark → the switchboard windows → **down** to a bowl of soup → **past it** to the boss → **behind the ball** into the empty lot → the office further on → **back with the ball** to the truck
→ holds on the boss → sinks to his mug, matching frame 0 (loop).

**No hard cuts, fades, flashes or wipes.** The visible clock is the trees: full orange at the start, bare by "about a month". Low gold October sun turns to crisp, pale November light.

## The building (hero prop)
Red-brown brick, 8 floors, 14 x 9 m, 25.6 m tall, stone bands, deep windows with people in every one. The third floor is a full room: desks, a switchboard wall, hanging lamps, wall clock, water cooler.
One narrow side is blank brick with an old painted advert: a giant ear and **WE'RE ALL EARS** (planted in beats 1 and 8, paid off in beat 11). It rides on beams, steel rollers and a timber mat.

## Cast (costume pack)
- **Architect** (hero): grey fedora, round glasses, tan coat, tie, plans under his arm. Never once looks at the boss.
- **Wrecking boss** (mocker): bald, huge red handlebar mustache, striped shirt, suspenders, red tin mug. Shouts everything.
- **Helper:** skinny, flat cap, overalls too big for him. Feels everything the boss won't, and slowly changes sides.
- **Clerk:** centre parting, square glasses. Guards his full white cup for a month: terrified, sweating, relieved, asleep, triumphant.
- **Operators** (5, headsets), **foreman** (whistle, chalk board), **jack crew** (6 seen of 18), **3 plumbers**, **phone manager** (top hat), **doorman**, commuter, old lady, crewman with soup.
- **Gag objects:** the boss's red mug and the clerk's white cup. **No animals** except one snail. No real person is named or drawn.

## Beats

| # | Lands on (time) | Line | Prompt → action → result (what each person feels) | Camera inside the beat | Move into the next beat | Possible sound |
|---|---|---|---|---|---|---|
| 1 | 0 "In" (0.00) | In 1930, an architect turned a whole office building sideways, not to knock it down, but to save it, with 600 people still working inside. | **Frame 0: eight floors of brick are already swinging round behind a mug of coffee that shakes on a truck.** The architect waves the building in like a parking attendant on "architect" (1.22); its corner sweeps past him on "turned" (1.64); from above, the block sits crooked to the street on "sideways" (3.36). The boss pats his wrecking ball on "knock" (4.48). A banner drops down the front on "save" (5.60): OPEN DURING MOVE. Rows of people at work on "600" (6.28), and one full white cup on "inside" (8.18) (architect: enjoying himself; crew: straining; operators: chatting; clerk: terrified) | low over the mug, across the street, up 15 m with the corner, down through a window | **out of the same window** | deep rumble, whistle, then typewriters |
| 2 | 25 "Across" (8.95) | Across the street, the wrecking boss spits out his coffee. | The helper paints the last letter of WRECKING TODAY! on the truck. The boss looks up on "boss" (10.32) and sprays coffee on "spits" (10.50): it splashes over the wet paint and the letters run down in drips on "coffee" (11.28) (boss: smug, then stunned; helper: proud, then cries over his sign) | down to his face, then along the spray to the helper | **back to** his face | spit, splatter, a sob |
| 3 | 35 "11,000" (11.84) | "11,000 tons? You can't park an office like a car!" | Lip-synced. Arms wide on "11,000" (11.84), steers a huge invisible wheel on "park" (14.08), slaps the truck on "car" (14.98): its horn honks by itself and the mug jumps (boss: outraged, red; helper: flinches, then copies the steering and giggles) | half circle round him until the building looms behind him | **after the wrecking order** he crumples and throws | honk, tin rattle |
| 4 | 45 "The" (15.62) | The architect just slides another roller under the wall. | He slides a steel roller in with a long pole, like shuffleboard, on "slides" (16.36); the wall rolls onto it on "roller" (17.18) and presses the crumpled order flat as a stamp on "wall" (18.02) (architect: half-closed eyes; foreman: laughs out loud; crewman: scared, checks his toes) | low beside the roller, sinks to the paper | **along the beam** to the site table | steel ring, crunch of paper |
| 5 | 54 "You" (18.53) | You see, the phone company needs the land for a bigger office, and if the move fails, the boss gets to smash the old one. | A toy version of the lot. The phone manager plonks down a tall new tower on "bigger" (20.84) and nudges the little old office aside; it wobbles on its pencil rollers on "fails" (22.36); the boss's fist squashes it on "smash" (23.98). The architect takes a spare from his pocket on "old" (24.54) (manager: proud, then horrified; boss: gleeful; architect: unbothered) | over the table, push as the tower lands, half arc round the wobble, thrown back by the fist | **rises** to the windows as the light turns to early morning | tap, wobble, crunch |
| 6 | 79 "Every" (25.14) | Every morning, he swings his wrecking ball past the windows: "Spill one coffee, and it's mine!" | **He rides his own wrecking ball like a swing, mug in hand.** It sweeps past on "swings" (25.94): operators shriek and duck. It swings back after "windows" (27.58): now they lift their cups together without looking up. Lip-synced from "Spill" (28.11); he leans at the clerk on "mine" (29.66) and slops coffee down his own shirt (boss: gloating; operators: scared, then bored; clerk: whimpers, hugs his cup) | alongside the ball, both ways | **falls with his spilled coffee** | creak, whoosh, shrieks |
| 7 | 95 "Then" (30.27) | Then a row of men pumps the jacks, and the whole building creeps along, less than half an inch at a time. | A whistle, and six men throw their weight on the levers on "pumps" (31.20) and again on "jacks" (31.74). The lens tips up the whole wall on "whole" (32.40); it moves on "creeps" (33.20). One chalk notch on "half" (34.93), one more on "time" (35.76), and **a snail overtakes the building** (crew: one roars, one sings, one nearly faints; foreman: purple from whistling) | along the row, up the wall, down to the chalk marks | **climbs the wall** and slides in backwards through a window | whistle, grunts, one deep creak |
| 8 | 117 "Outside," (36.18) | Outside, the street slides past the windows, while inside, the coffee doesn't even ripple. | Lamp posts, shop signs, a tram and orange trees race by on "slides" (37.21) and sunbeams sweep across the floor on "windows" (38.29). Calm on "inside" (39.06). The lens circles the white cup: the street turns in its reflection and the coffee stays flat as glass on "ripple" (40.88) (clerk: nose to the cup, sweating, then a slow smile; operators: gossip; people outside: hurry, holding their hats) | rises along the wall, backs into the room, then round the cup | **backs out of the window** and down | street rushing by, then silence |
| 9 | 131 "On" (41.52) | On Monday, the boss yells at the entrance, and by Friday, he's yelling at a brick wall. | The chalk board says MONDAY. He screams at the door on "yells" (42.42); the doorman covers his ears. Eyes shut, he keeps on while the days race and **the building turns behind him**. FRIDAY on "Friday" (44.01). He opens his eyes on "brick" (45.29): bare brick, a giant painted ear, WE'RE ALL EARS (boss: furious, then baffled; helper: bites his cap so he won't laugh) | one long arc round him, the other way from the building | **up over the corner** | muffled yelling, then an echo |
| 10 | 148 "You" (46.09) | You see, they really turned that building 90 degrees in about a month, and the phones never stopped. | From above, a white arc on the ground like a giant protractor. The flag on the building's corner lands on 90 on "90" (47.73): caps fly, men hug, one cries with joy. The board flips to DAY 31 on "month" (49.01); the trees are bare. In the windows on "phones" (49.65) every operator is mid-call (architect: ticks his notebook; clerk: asleep beside his full cup) | high with the turning corner, then down to the windows | **sinks to the lunch wagon** | cheer, then a wall of ringing |
| 11 | 166 "It's" (51.15) | It's like carrying a full bowl of soup: go slow enough, and you won't spill a drop. | The architect carries a brimful bowl to his tired crew, heel to toe, on "full" (51.96). The soup bulges at the rim on "slow" (53.02) and stays in; he hands it over on "drop" (54.48). Behind him the helper sprints with the boss's soup, trips, and **empties it over the boss in the breath after the line** (architect: calm, tongue between his teeth; crewman: tearful thanks; helper: panic) | in to the rim of the bowl on "slow", out again as he hands it over; the boss small in the distance | **past the architect** to the boss | tiny steps, a gulp, then a splat |
| 12 | 183 "So" (55.03) | So the boss finally snaps and swings his wrecking ball as hard as he can. | Noodles hang from his mustache; his face goes red and **both suspenders snap on "snaps" (56.22)**. Eyes squeezed shut, he yanks the crane lever on "swings" (56.94); the ball is hauled up behind the truck and let go on "hard" (58.18). The helper sees the empty lot, pulls his sleeve, points, shouts NO (boss: rage; helper: horror) | pushes in as the suspenders snap, then turns with the rising ball | **turns with the ball** and chases it | twang, chain, a rising groan |
| 13 | 198 "But" (59.25) | But the office isn't there anymore! | Behind the ball there is nothing: a clean rectangle in the dust, the white arc, a row of rollers and a doormat on "isn't" (59.91). The lens swings left on "anymore" (60.63): the office stands further down the lot, staff cheering from every window, the clerk raising his full cup (staff: joy; architect: does not turn round) | behind the ball, then a quick turn left | **round the ball's side** | hush, one squeaky roller, cheers |
| 14 | 204 "The" (61.46) | The ball sails through empty air, swings back, and flattens his own truck, coffee and all. | The ball floats past on "sails" (61.74) and the staff behind turn their heads together, like at a tennis match. It hangs on "air" (62.66), then comes back on "swings" (63.12): the boss opens his eyes and runs, screaming. The cable slips and it drops on "flattens" (63.96): **the truck is a pancake**, springs fly, a wheel rolls off, steam hisses. His mug falls out of the sky onto his bald head on "coffee" (65.19), coffee runs down his face, and he bursts into tears on "all" (65.74) (helper: hides in his cap, then offers a handkerchief; staff: gasp, then clap) | beside the ball, backs away as it returns; boss left, flat truck right, the office between them; push to his face and **hold to the last word** | in the 0.9 s tail the mug slips off his head onto the flat hood and the lens sinks to it, matching frame 0 | whoosh, held breath, huge crunch, a small "clonk", sobbing |

## Every effect finished (Standing Orders §12)
- **Spit take:** spray → splash on wet paint → letters run → the sign stays ruined to the end. (Jet Tank has the same words; there the coffee hits two men, here it hits a sign.)
- **Spilled coffee and soup:** crown of drops, stains and noodles that stay on him. **Burst hose:** jet → splash → puddle → turned off by a hand, wet clothes afterwards.
- **Truck:** contact → glass, springs and a ring of dust → bent metal, steam, one wheel rolling to a stop. **Ball:** settles, cable coils on top. **Building:** dust and grit fall where the rollers turn.

## Checks planned before the board
- **Opening (§8):** stills at 0, 1, 2, 3 and 4 s: mug and turning building; architect waving; corner overhead; whole block turning; crooked block and ball.
- **Lip sync:** boss only, words 35-44 and 89-94. Everyone else may shout or laugh, but never mouths the narrator's words.
- **Feelings (§13):** name each visible face in every still. The kit has `scream` and `cry` since 22 Dec 2026 (built for Empty Crossroads); check them at close range before the last beat relies on them.
- **Joins:** building position, ball, banner, trees, stains and sign run on film time, so nothing pops between beats.
- **Contacts:** pole on roller, hands on levers, boss's soles on the ball, hand on the cable, bowl in both hands, rollers turning at the building's real speed.
- **Stillness:** the coffee macro is measured: no change in the cup's surface while the reflection moves.
- **Weakest area to watch:** the building must look like 11,000 tons, not a cardboard box. Build and test it first, with the room inside. Then numeric QA and locks (§10).

## What is true and what is staging
True (see `sources.md`): 1930, 11,000 tons, eight floors, 600 people at work inside, a first plan to demolish, the architect's idea to move it instead, rollers and jacks worked by a small crew, about 3/8 inch
at a time, flexible pipes and cables, the moving walkway, two slides and a quarter turn in about a month, phones never interrupted. Staging: the wrecking boss, his ball, truck, bet and coffee, every quoted
line, the clerk and his cup, the soup, the snail, the painted ear, the banner, and the order and directions of the slides (the real one went south, turned, then west).
