# Storyboard v2: Why Trains in Japan Bark Like Dogs (76.0 s, one camera, 19 beats)

Voice: `vo.wav` (the user's take of 2 Jan 2027, 90.7 s; 36 pauses shortened to about 0.2 s between sentences and 0.1 s inside, **no speed-up**, cuts under 0.1 s left alone; after each snort and bark a measured gap of 0.3 to 0.5 s, where needed filled with the take's own room tone). One line cut for length. Last word ends 74.72 s.
Times and words: `words.json`. Every place, time and camera key: `map.js` (pure arithmetic, checked by `node route_check.mjs`).

## One railway line, one camera
A single track in the mountains of Japan, late autumn. Everything is built once, about 90 m of line; x runs east along the track, the forest climbs to the north, a river runs in the south.
```
      cedars, red / orange / yellow maples on a steep mossy slope, blue mountain ridges behind
  deer trail, broken fence with a gap      herd meadow with susuki grass        night meadow      deer board
  ========= STATION ================================= THE STOP ==================== NIGHT DEER ===== DAWN ====  track (z = 0)
  little wooden station | platform, bench,   leaf pile, milestone                 |               |  red footbridge over a stream
  lantern, flower tubs  | blackboard           bank with susuki, wildflowers, then the river with stones
  x -12            x 5 (nose)   x 12           x 40                                 x 57            x 66
```
**Camera route (one line):** teacher, nose and blackboard (frame 0) → **in on them** as it barks → **left along its windows** → **back right over the platform** to a doe and fawn on the line → **back** to her button and the nose → **right** to the bench, **down** with the dog → **up** to the stationmaster → **left** to her dial → **after his flying cap, over the track** to the forest edge → **round the doe** to the others → **back out with them** across the track → **down to the rail** → **along the rail** to the nose as it snorts → the hanky → **in front of the train as it leaves** → **ahead down the line** to the herd → along with them on to the rails → **to the wheel and the open door** as it brakes → **along the train** to nose and stag → **back to the door**, the laugh → **down with him** into the leaves → the dog's face → **along the line after the herd** → **back** to the scientist's face above the dog → **down** to her mixer → **along the line into the night**, the deer → **back to meet the nose** → to the heads → the nose barks → the deer leave → **beside the lit windows** of the moving train → **ahead out of it** to the deer board in the morning → **back down the whole line** to the station, the nose, the dog, the stationmaster → **left** to the blackboard (frame 0).

Every arrow is a path in the air over real ground. **No cuts, fades, flashes or wipes.** Time jumps happen inside travels, and the light glides.
**In numbers** (`route_check.mjs`: "no problems found"): hardest jolt 112 m/s2 (limit 420), fastest turn 332 deg/s (375), height changes direction 2.2 times per 10 s (3), fastest travel 40 m/s (70). About 40 faces and things are whole, inside the picture and above the captions while their words are spoken; the lens stays 1 m from everybody and out of the train, board, bench and ground; and **every change marked "out of the picture" below (people, dog, board, control box, mixer, train) is tested against the camera at its exact second.**
**Height plan:** **1.5 held (1)** → 0.9 under the bench (2) → **1.6 held (3, 4)** → 2.1 over the track → 1.7 (5) → 0.6 at the rail (6) → **1.4 held (7, 8)** → 1.55 (9) → 1.15 at the wheel → 1.22 (10) → **1.6 → 1.45 held (11 to 13)** → **1.5 held (14 to 16)** → **1.75 held (17, 18)** → 2.05 over the line → 1.4 → **1.58 held (19)** → 1.55.

## Camera against Frozen fruit (E7)
| | Frozen fruit | this route | limit |
|---|---|---|---|
| travel, m a second | 3.3 | 3.6 | at least 3.0 |
| turning, degrees a second | 12.1 | 16.6 | at least 11.5 |
| clear moves a minute | 37 | 31.6 | at least 28 |
| nearly still | 37% | 26% | at most 40% |

| Beat | Travel and moves (what carries the lens) |
|---|---|
| 1 | in on teacher, nose and board together, push on "bark", 8 m left along the windows, push on "wake", 12 m right to the deer |
| 2 | 3 m back, push on "snorts", right, drop on "dives" |
| 3 | push on "sneeze", back on "howls" |
| 4 | push on "turns it up"; then the cap pulls the lens over the track |
| 5 | arrives on "snort", arc left on "warn" |
| 6 | backs off with the walking deer, drops to the rail on "lick", runs along the rail |
| 7 | push on "giant", back on "nose", push on "Bless you" |
| 8 | rides ahead of the nose, closer on "snorts", 30 m along the line on "whole herd" |
| 9 | push on "stare", back and along on "stroll" |
| 10 | rides beside the wheel, swings to the profile, push on "nose to nose" |
| 11 | push on "so hard", back and down on "falls" |
| 12 | in on "wakes", closer on "barks", 5 m along with the herd on "runs", back to **her face** |
| 13 | down from her face to her hands on "mixes", push on "three seconds", back on "twenty" |
| 14 | 16 m along the line, slows at the deer |
| 15 | to the nose, whip to the heads, push on "pops up" |
| 16 | nose, whip back, settles on the empty rails |
| 17 | rides beside the windows, push on "looks around", left on "smell smoke" |
| 18 | 15 m ahead, push on "45 percent", back on "less often" |
| 19 | 56 m home, nose, push on the dog, push on "sobs", push on "Good boy!" |
Taken from Frozen fruit: action from frame 0, a move on nearly every line, riding things, light that changes with the story, the gag object in the last line. Not taken: place, people, jokes, bobbing.

## Season, light, natural colours, warm accents (E6, E8 third version, EN-B6)
**Late autumn in a green valley.** Gravel grey-brown, sleepers dark brown, rails steel with rusty sides, soil brown, moss and grass green, cedar trunks red-brown with dark green needles, maples in red, orange, yellow and still-green (about one in three strongly coloured, in groups, never a wall of orange), susuki grass silver-cream, river blue-green with white water, sky blue, white things white. Key light neutral; the kit's orange rim turned down.
| Beats | Light | Two or three warm things (the strong one first) |
|---|---|---|
| 1, 19 | late afternoon: low sun from the front left, gentle gold on the sunny side, blue shadows | red maple over the platform; the wooden station and its lantern; gold buttons |
| 2 to 7 | clear mid-morning | orange and yellow maple group; brown doe coats; red hanky with white dots (7, strongest) |
| 8 to 13 | dusk: violet-blue sky with one warm band low in the west | red hanky; headlights and lit doorway; orange WOOF bar (13) |
| 14 to 17 | night, blue | headlight beam on the deer; lit train windows (17, strongest), glow of the little grill |
| 18 | fresh morning after the night, thin mist in the forest | brown wooden deer and board; her mustard scarf; yellow maple |
**Dawn and dusk always glide** during a travel (at least 0.9 s).
**Thumbnail:** 3.10 s, no caption (measured: horn, her whole head and the blackboard are all inside the picture from 0 to 3.85 s): the train's surprised "face" barking at the blackboard WOOF, her between them with flying braids and a laugh. One big subject, cream and green train against green forest, red maple in a corner.

## Cast (the locked new people, `kit/english`; all new)
| Who | Hair | Look, items on the shirt | Temper |
|---|---|---|---|
| **Scientist** (hero, she/her) | light brown braids | white lab coat over a mustard roll-neck; 1 pens in the pocket, 2 round patch with a sound wave, 3 belt, 4 scarf; headphones round her neck; teal boots | calm, pleased, stubborn |
| **Stationmaster** (mocker, he/him) | silver, bald on top, big walrus moustache | navy uniform jacket, white shirt; 1 red tie with clip, 2 gold buttons, 3 watch chain, 4 shield patch with a plain wheel, 5 hanky; navy cap with a red band (flies off at 17.4); brown shoes | loud, soft inside |
| **Driver** (he/him) | dirty blonde | grey-blue jacket, tie, pens, cap; seen through the windscreen | long-suffering |
| **Passenger 1** schoolgirl (she/her) | chestnut ponytail | green sweater, white collar, bow, star patch | sleepy, excitable |
| **Passenger 2** office man (he/him) | golden side parting | blue shirt, striped tie, pens, suspenders | proper, panics most |
| **Passenger 3** grandma (she/her) | platinum bun, round glasses | plum cardigan, scarf with dots, brooch patch, hanky | unimpressed |
| **Passenger 4** hiker (he/him) | ginger curls and beard | red plaid, vest with pockets, bandana | hungry, cheerful |
**Old dog:** a big old cream and brown mongrel, grey muzzle, drooping ears, red collar with a tag. Built on the jointed dog of Penguin guard, another coat, ears and age. **Deer:** sika, all new: real anatomy, grey-brown autumn coat with faint spots, white rump with a dark edge that flares in alarm, black nose, big ears; the stag with a dark neck mane and four-point antlers, does without antlers, two fawns. **Each foot stays on its own side; planted hooves do not slide.** Herd of nine: stag, young stag, five does, two fawns.
**The train** (our own, no logo, no number of a real one): one short railcar, cream above, deep green below, thin red line; its front reads as a face: two big round headlights for eyes, a horn loudspeaker for a nose. Nothing else on it looks like a mouth. Body 11.2 m.

## Props table (where it is, who holds it, how it leaves)
| Thing | Before | Held, by which hand, which words | Leaves | Ends |
|---|---|---|---|---|
| Blackboard on an easel | stands on the platform beside the nose, 2.4 m in front of it | not held; she taps it | stands still; the writing is WOOF in 1 and 19, SNORT in 2 to 4 (changed while the lens is at the deer, 5.9 to 6.9 s) | carried away at 20.6 s, out of the picture (the lens is in the forest); back at 67.4 s, out of the picture |
| Pointer stick | in her right hand at frame 0 | right hand all of 1; taps the board on "scientist" (1.2) and "teaches" (1.55), sweeps to the nose on "train" | stays in her hand; put on the easel's ledge out of the picture (4.3 to 6.9 s) | in her hand again in 19 |
| Control box (button, big dial, on a tripod) | on the platform beside her from 6.9 s (set up out of the picture) | left hand presses the red button on "only snorts" (8.5); left hand turns the dial on "turns it up" (16.9 to 17.4) | stays | carried away at 20.6 s, out of the picture |
| His cap | on his head | nobody: blown off by the second snort at 17.7 s | flies over the track, the lens behind it, turning; lands on the stag's left antler at 18.9 s | on the antler in 5, 9, 10, 12, 14, 15; falls beside the rails as he bolts at 57.5 and stays there; on his head again in 19 (picked up by day, out of the picture) |
| Giant hanky (red, white dots, 1.3 m) | in both his hands, bunched, from 25.0 s (out of his pocket before he is in the picture) | both hands carry two corners round the horn's neck, tie on "ties" (26.6), let it fall open on "giant hanky" (27.3) | tied to the horn: blown out flat by each snort, settles | on the nose 27.3 to 62 s; in both his hands at his face in 19 (untied by day, out of the picture) |
| Dog on the bench | asleep-eyed, sitting on the bench (9.7) | nobody | jumps down and under the bench on "dives" (11.4 to 12.0) | under the bench; later aboard |
| Train door | closed at the station, open from 33.4 s (out of the picture) | one hand on the door post (36.8 to 42.2) | he lets go as he falls | open |
| Mixer (a panel with two bars) on a crate, on the ground before the open door | set down at 46.3 s, out of the picture (the lens is with the herd) | her left hand on the slider, "mixes" to "barking" | stays | carried back in at 52.6 s, out of the picture (the lens is on its way to the night deer) |
| Microphone on a cable | hangs on the mixer | her right hand takes it from the mixer on "mixes" (48.2), holds it before the dog's mouth to 52.1 | with her | with the mixer |
| Phone (office man), book (grandma), rice ball (schoolgirl) | in their hands, from 58 s (the night before they come into the picture) | one hand each, all the time | the rice ball is thrown up by her own hand on "smoke" (61.5) and falls inside | phone and book stay in their hands |
| Small grill with a fish | on a tray at window 1, inside, all night | hiker's right hand fans it with a paper fan | smoke from 61.1 | stays inside |
| Fire bell with a red lamp | fixed to the outside of the train, between windows 2 and 3 | nobody: clapper by itself | rings 58.7 to 61.9 | fixed |
| Deer board: 20 wooden deer on hinges, counter, lever | stands at x 66 all film | her right hand pulls the lever on "45" (64.6) | nine deer fall flat on their hinges one after another, 65.55 to 66.3 | eleven stand, counter at -45% |
| Two dog bowls, leaves, flowers | part of the station | nobody | | |

## Beats
Who feels what is in brackets.
| # | Time | Line | What we see, on which word | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | In Japan, a scientist teaches a train to bark like a dog, not to wake the passengers, but to save the deer. | **Frame 0: the train's horn is still shaking from a bark, rings of sound and maple leaves fly past the lens**, she stands between the nose and a blackboard that says **WOOF** and swings her stick to it. **Train, teacher and board stay in one picture to 3.85 s.** She taps it on "scientist" (1.2) and "teaches" (1.55), then points at the train (strict teacher). On "bark" (3.02) the horn swells and jumps, rings burst out, her braids fly back, leaves lift off the platform; a second bark at 3.5; she throws her arms up, delighted. "not to wake": through two windows grandma and the office man sleep, heads against the frame; on "wake" (4.7) the echo shakes the glass: she opens one eye, cross, he shoots up with a scream, his tie in the air (outrage; shock). "save the deer": a doe and her fawn stand on the rails ahead; the bark at 6.04 reaches them, ears up, and on "save" (6.1) both leap off to the forest in real bounds (fright, then safe). | over the platform to her | barks at 0.02, 3.02, 3.5, 6.04; leaves |
| 2 | 7.12 | But her first try only snorts, and the stationmaster's old dog dives under a bench. | The light is now clear morning; the board says **SNORT**. She stands at a control box, winds up and presses the red button on "only" (8.5). On "snorts" the horn shrinks, trembles and blasts a wet snort: a cone of mist, leaves and dust, the whole nose rocks; her braids fly (hope, then a satisfied nod). On the bench the old dog sits with half-shut eyes; the blast arrives, his ears stand up, eyes wide, on "dives" (11.4) he jumps down with planted paws and squeezes under the bench; on "bench" only a trembling nose and two eyes look out (panic). | up to his master | **the snort, loudest 8.6 to 9.4, its tail in the gap**; claws, bench creak |
| 3 | 13.14 | "Did your train just sneeze?" howls the stationmaster. | Lip-synced. He thumbs at the train on "train", leans in on "sneeze" (14.2), then throws himself back holding his belly on "howls" (15.2), cap wobbling (glee). Two eyes blink under the bench beside him. | left to her | belly laugh |
| 4 | 16.52 | She just turns it up. | She looks at him, calm, one eyebrow up, a small pleased smile, and turns the big dial from 3 to 11 on "turns it up" (16.9 to 17.4) (cool, sure: it is meant to snort). At 17.69 the second snort: everything on the platform blows to the right; his cap leaves his head. | after the cap, over the track | dial clicks, bigger snort, cap whirl |
| 5 | 17.82 | You see, that snort is how deer warn each other of danger. | The cap spins past the lens, over the track and into the forest edge, and drops on a stag's antler (18.9; he rolls his eyes up at it). Beside him a doe stares at us, stamps a forefoot and **snorts on "snort" (18.52)**: a puff from her nose, white rump flared. On "warn" (19.6) the lens comes round to five others in the ferns: heads shoot up one after another, ears turned the same way, one still with grass in its mouth (alarm passing from deer to deer). | back with them towards the track | her snort; ferns; five small steps |
| 6 | 21.30 | Deer keep wandering onto the tracks, maybe to lick iron dust off the rails. | Three does and a fawn walk through the gap of a broken fence and over the near rail in real steps ("wandering", 21.7) (curious, greedy). One lowers her head; on "lick" (23.7) a long pink tongue runs along the shiny rail and lifts a glitter of grey-brown dust; she smacks her lips, eyes shut (bliss). The fawn copies her and sneezes. As the lens runs along the rail to the station the train **snorts at 25.3**: the deer behind us only lift their heads (calm). | along the rail to the nose | hooves on gravel, licking, snort |
| 7 | 25.70 | So the stationmaster ties a giant hanky to the train's nose: "Bless you, choo-choo!" | The mist of that snort still hangs at the horn: **this is why**. Bareheaded now, he marches up to the nose with a bunched red cloth, slings it round the horn's neck and knots it on "ties" (26.6); on "giant" (27.2) it drops open to its full 1.3 m like a bib. He dabs the horn on "nose" (28.8). Lip-synced with a low bow on "Bless you" (29.1), pulling an invisible whistle on "choo-choo" (30.1) (mocking tenderness). The driver behind the glass covers his face. From 30.5 s he walks off the track on to the platform in real steps, **before** the train moves. | away in front of the train | cloth flap, knot |
| 8 | 30.90 | At dusk, the train snorts at a whole herd. | The train rolls off at 30.72, empty track before it, the lens flies backwards in front of it, the sky turns to dusk, the headlights come on. On "snorts" (31.8) the hanky blows out flat straight at us and sinks. The lens races ahead (behind it, out of the picture, he and the dog are on board from 33.4 s): nine deer stand in the silver grass beside the rails, two on them, heads down (peace). | on among them | engine, **snort 31.83**, rails |
| 9 | 33.56 | They look up, stare, and stroll onto the tracks anyway. | Nine heads up on "look" (33.8), one frame apart each. On "stare" the stag with the cap looks straight into the lens, chewing (bored). On "stroll" (35.0) he walks on to the track, the does after him, the fawn hops the rail, until they stand all over it (calm, nosy). Light of the headlamps grows on them. | to the train's side | grass, slow hooves, a far engine |
| 10 | 36.76 | The brakes scream, and it stops nose to nose with a stag. | Beside the train: sparks spray from the wheels on "brakes" (36.9); above them in the open door the stationmaster clings to the post with a scream while **the old dog lies asleep on his mat at his feet**, ears flapping. On "stops" (38.5) the nose halts with a bow; on "nose to nose" (38.9) the lens closes on the horn and the stag's black nose, a hand apart. The stag has not moved. The hanky swings forward and lands on his muzzle; he blinks, and sneezes. | along the train to the door | **brake squeal 36.9 to 38.3**, clunk, silence, small sneeze |
| 11 | 40.28 | The stationmaster laughs so hard, he falls into the leaves. | In the doorway he points at the stag, slaps his knee, doubles up on "so hard" (41.7), tears fly; his hand slips from the post, he totters on the step with circling arms (42.2) and drops feet first into a hip-high heap of maple leaves on "into the leaves" (42.9): a crown of leaves, they rain down; only his chest, head and arms stick out, a leaf on his bald head (glee, oops, glee). He goes down towards us, upright, never flat. The dog's ear twitches. | to the dog | laugh, whoop, big rustle |
| 12 | 43.58 | That wakes his dog, who barks just once, and the herd runs for the trees. | Leaves settle on the dog's nose; one eye opens on "wakes" (43.9), the head lifts on "dog" (44.3) (grumpy). On "once" he gives **one single bark at 45.62**, the whole body behind it, and lies down again. The lens swings: every deer has jumped round; white rumps flash, they bound over the bank up into the maples (terror). **Then the lens comes back to the door (47.9): the scientist stands there above the dog, looks after the deer with an open mouth, looks down at the dog; her eyes go wide, one finger up (idea).** The dog looks up at her: what? | along the line after them, back | **one bark**, thunder of hooves, leaves |
| 13 | 47.84 | So she mixes a new sound: three seconds of snorting, then twenty of barking. | She stays in the open door, lamp light behind her: before her on a crate a glowing panel with two empty bars, **SNORT 3 s** and **WOOF 20 s**. On "mixes" (48.2) she bends down with a microphone in her right hand before the sleepy dog and pushes a slider with her left (feverish joy). On "three seconds of snorting" (49.6) the short blue bar fills; on "twenty of barking" (51.1) the dog barks into the microphone and the long orange bar runs and runs. On "twenty" the lens steps back and shows the stationmaster, still in the leaves on the right, both hands on his ears (suffering). | along the line into the night | tape clicks, short snort, row of barks (quiet, from the panel) |
| 14 | 52.24 | The next night, the deer are back. | The sky glides to night over the line, stars, moon on the river. Seven deer stand on and beside the rails at x 57, licking, the stag with the cap in the middle (cosy). Far light begins to touch their backs. | back to meet the train | crickets, licking, rails begin to sing |
| 15 | 53.84 | The train snorts, and every head pops up. | The nose comes at us out of the dark, two bright eyes, she leans out of her window. On "snorts" (54.3) the hanky blows flat, mist in the beam. Whip to the deer: one head after another shoots up on "pops up" (55.8), ears wide, eyes shining, grass in the mouth: seven statues in the headlights (frozen). | back to the nose | **snort 54.3**, silence |
| 16 | 56.48 | It barks, and they're gone! | The horn swells: **WOOF WOOF WOOF** at 56.70, 57.10 and 57.32 (the nose is in the picture from 56.6 to 57.1, the deer from 57.3), rings race down the beam, the hanky dances. On "gone" seven white rumps bounce into the dark slope, the cap spins off and drops beside the rail; the rails are empty, one leaf sinks (panic; then nothing). The train rolls on. | beside the windows | **the barks, loudest 57.05 to 57.6 in the gap**, hooves |
| 17 | 58.06 | It's like a fire alarm: everybody just looks around, until they smell smoke. | Beside the moving train: four warm windows, a red **FIRE** bell rattling between them, its lamp turning. On "looks around" (60.0) grandma and the office man look left, look right, shrug, go back to book and phone (bored); as the lens moves on the same in the next windows. In the last window the hiker proudly fans a fish on a tiny grill; on "smell" (61.2) grey smoke rolls from window to window, noses twitch, on "smoke" (61.5) all arms fly up, mouths wide open, a rice ball in the air (panic; the hiker: who, me?). | ahead, out of the night | bell, then screams, sizzle |
| 18 | 62.12 | You see, in real tests, deer were spotted about 45 percent less often when the train barked. | The sky glides to morning. Beside the line a big wooden board, **DEER SEEN** on top, twenty little wooden deer in four rows, a counter at **0%**. She stands beside it in the grass, one hand on a lever (proud, exact). On "45" (64.56, word 202) she pulls: the counter runs to **-45%**; on "less often" (65.6 to 66.3) nine deer clap flat one after another. Eleven stay up. A real fawn looks out from behind the board and ducks. | 56 m back down the line | lever, rattle, nine claps |
| 19 | 67.34 | Now every evening, the train barks, the old dog barks back, and the stationmaster sobs into his giant hanky: "Good boy!" | Late light again. The train stands at the platform; on "barks" (69.0, 69.3) the horn jumps, rings and leaves fly, she stands by with her stick, proud. On the bench the old dog sits up, chest out, and **barks back** on "barks" (70.6) and "back" (71.1), tail beating (pride). The stationmaster, cap on again, presses the giant red hanky to his face with both hands and shakes with sobs on "sobs" (72.21), tears squirting; he lowers it, wet moustache, and lip-syncs "Good boy!" (74.2) to the dog with a wobbling smile (melting). Held 0.4 s. In the last second the train barks once more and the lens swings left to the blackboard WOOF and her raised stick: frame 0. | | **barks both ways**, sob, sniff, one last bark |

## Every effect finished (Standing Orders §12)
- **Snort:** horn shrinks and swells → cone of mist and leaves → mist hangs, leaves settle on the ground, people smooth their hair. **Bark:** horn jumps → rings → leaves and hair move, rings thin out at 5 m.
- **Sparks:** spray from both wheels → bounce on the gravel → a thread of smoke at the wheel. **Leaf heap:** crown → rain → leaves stay on him, on the dog, on the gravel. **Smoke:** thin thread → rolls along the windows → drifts out behind the train; the hiker flips the fish off the grill.
- **Iron dust:** glitter at the tongue → falls. **Deer board:** each deer claps, bounces once, lies.

## Checks planned
- Opening stills at 0, 1, 2, 3, 4 s; each shows new action (0 stick in the air and rings; 1 tap; 2 points at the nose; 3 the bark; 4 off along the train). Lip sync: him 37 to 41, 87 to 89, 229 to 230; nobody else's mouth speaks. Feelings named for every face above.
- Walking deer from the front and the back, each hoof on its own side; planted hooves within 1 cm.
- No deer is ever touched by the train: at 38.52 s the horn stops 0.25 m from the stag; at night the rails are empty for at least 0.5 s before the nose passes.
- Joins: light, leaves, train, deer and people run on film time in one shared world, so nothing pops; the changes named "out of the picture" are tested against the camera.
- Hero sounds, each with a gap in the voice: snorts 9.0, 33.2 (echo), 54.7; barks 45.62, 57.1, 69.3 and 70.6; brakes 37.8. Measured silences there: 0.28 to 0.51 s.

## True and staged
True (`sources.md`): a railway research institute made the sound, 3 s of deer alarm call and 20 s of barking, played it from a train, and saw about 45 percent fewer deer in early tests; the alarm call alone made deer look up but did not keep them off; iron dust is one explanation. Staged: the people, the dog and his bark as the idea, the cap, the hanky, the stop before the stag, autumn (the tests were in winter), "every evening". The description says so.
