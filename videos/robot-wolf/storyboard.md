# Storyboard v2: Why Japan Built a Robot Wolf (76.4 s, one camera, 19 beats)

Voice: `vo.wav` (the user's take of 2 Jan 2027, 88.6 s; 62 pauses shortened to about 0.2 s between sentences and 0.1 s inside, **no speed-up**; 1.0 s of room tone kept after "howls!" so that the howl can be heard). Every script word is heard. Last word ends 75.16 s. Nothing was cut.

## One farm village, one camera
Japan, a flat farm village at the end of summer. Everything is built once, about 36 m from end to end.
```
        ditch with RED SPIDER LILIES along the whole north edge (z -10.3), golden rice, farmhouses with dark tiled roofs and lit windows, wooded hills (north)
 old cedar + SHRINE   THE LITTLE FACTORY (shed)   yard    THE WOLF | its MELON FIELD | fence | NEIGHBOUR'S MELON FIELD: scarecrow, lantern | his house
   (-16.5,-3.7)        x -12 to -6.4, z -6.6     ladder  (-2.4,-3.6)   board, rinds    x 5.1     (11.1,-3.4)        (14.4,-4.2)
        -------------------- farm road (z 2.4 to 4.2) ; golden rice (south) --------------------
```
**Camera route (one line):** from the road, rushing at the steel wolf (frame 0) → **round its head** from its left to its right, until the melon field lies behind it → **back round** as the coat is pulled on → in on the switch → **left** to the ladder at the shed → **right over the melon field to the fence**, to the laughing neighbour, in and out → **back over the field** to the comb → **east along the field's edge** to the board with two photographs → **down** to an eaten melon → **up and over the fence** to the scarecrow → **back to the fence**, both men and the leash → in on the neighbour → **down between his melons** as night falls → **up beside** the boar and the scarecrow → back and up over the feast → **west over the fence** to the wolf's field → in on its eyes → **round the head** as it swings → back with the howl → **east with the fleeing deer** to the fence and over the boars to the scarecrow → **back west** to the wolf and its sound panel → out to the tiptoeing neighbour, in with him, back with his leap → **west past the shed** to the stone wolf at sunrise → **right along the shed's front** to its sign and through its open front to a second wolf → **out into the yard**, to the tug-of-war → **into the shed**: television, then the pile of orders → **out, east over both fields** to the neighbour's own wolf → left to the scarecrow with the leash (held 0.36 s) → **west over the fence** to frame 0.

Every arrow is a path in the air over real ground. **No cuts, fades, flashes or wipes.** Time jumps (day to night, night to morning) happen as light that glides during a travel.
**Tested in numbers** (`node route_check.mjs`): hardest jolt 63 m/s2 (limit 420), fastest turn 136 deg/s (375), height changes direction 2.5 times per 10 s (3), fastest travel 25 m/s for a moment. It ends with "no problems found": 60 faces, reactions and things named below, each planned reaction among them, are whole, in the picture and above the caption band at every 0.05 s of their words; the lens stays at least 1 m from everybody (`STAND` in `map.js`), and out of fence, board, shed roof and walls.
**Height plan:** 1.0 → 1.2 to 1.5 at the wolf → **1.42 held (13 to 21 s)** → 0.5 at the rind → **1.42 held (23 to 28 s)** → 0.5 between the melons → 1.1 at the boar → 1.7 over the feast → 1.35 → 0.96 under the howl → 1.1 crash → **1.4 held (48 to 57 s)** → 1.34 stone wolf → **1.45 to 1.55 held (60 to 71 s)** → 1.65 over the fields → 1.42 → 1.0.

## Camera against Frozen fruit (E7)
| | Frozen fruit | this route | limit |
|---|---|---|---|
| travel, m a second | 3.3 | 3.03 | at least 3.0 |
| turning, degrees a second | 12.1 | 17 | at least 11.5 |
| clear moves a minute | 37 | 33 | at least 28 |
| nearly still | 37% | 7% | at most 40% |
Taken from it: action from frame 0; a move on nearly every line; two fields side by side tested in one night; night and sunrise inside the moves; a push on the joke word, a step back on the laugh; the gag object comes back turned round in the last line. Not taken: place, people, jokes, bobbing.

## Season, light, natural colours, warm colours (E8 third version, EN-B6)
**End of summer everywhere.** Soil dark brown, melon leaves deep green, melons light and dark green stripes with red flesh, rice golden, grass green with white, yellow and violet flowers, red spider lilies on the ditch's banks, in every picture that looks north, and in clumps along the fence and at the shrine, cedar wood brown, roof tiles blue-grey, sky blue with white clouds. Key light neutral; the kit's orange rim turned down.
| Beats | Light | Warm things (strong one first) |
|---|---|---|
| 1 to 5 | clear morning, sun from front left | red eyes; cedar shed; the neighbour's orange-red plaid, golden rice |
| 5 end | same | red melon flesh, brown soil |
| 6 to 7 | late sun, a little golden on leaves and straw only | the scarecrow's straw and its rust-red jacket; golden rice |
| 8 to 15 | night: clear blue moonlight, leaves still green, never black | the big paper lantern on its pole, lit windows, red melon flesh, the red eyes |
| 16 | sunrise, pink and gold low in the sky only | the shrine's red cloth bibs, cedar bark |
| 17 to 19 | clear morning, the same as frame 0 | red spider lilies behind the yard and both fields, farmers' clothes; television glow; orange plaid, straw |
White things stay white all through.
**Thumbnail:** about 16.9 s, drawn without the caption: the furry wolf with red eyes and bared steel teeth, big, and the inventor calmly combing it. One subject, daylight, blue sky. It does not say whether the wolf works.

## Cast (the locked new people, `kit/english`; all new)
| Who | Hair | Look, items on the shirt | Temper |
|---|---|---|---|
| **Inventor** (hero, he/him) | salt-and-pepper side part, round glasses | teal work shirt; 1 mustard tie, 2 pens in the pocket, 3 round patch with a cog, 4 belt; brown high boots | calm, deadpan |
| **Worker A** (she/her) | golden ponytail | coral dungarees over a white striped tee; star patch, hanky, sleeve patch; yellow wellies | quick to panic |
| **Worker B** (he/him) | dark brown curls | green tee, leather apron vest; pocket flap, square patch, bandana; tan boots | panics more |
| **Neighbour** (mocker, he/him) | ginger, swept, ginger beard | orange-red plaid shirt, blue dungarees; white towel round the neck, heart patch, hanky; brown wellies | loud, sure of himself |
| **Farmer 1** (she/her) | silver bun, glasses | plum vest over cream; bow, hanky, 2 pockets | sharp, then tender |
| **Farmer 2** (he/him) | platinum crew cut | sky-blue shirt; suspenders, square patch, tie | big laugh |
| **Farmer 3** (she/her) | strawberry braids | sunflower-yellow shirt; belt, flower patch, scarf | stubborn |
Nobody is a caricature; people are paper white like everyone on this channel. **The scarecrow** is plainly a thing: a sackcloth head with a painted polite smile, straw at the cuffs, a broom-handle arm, a rust-red jacket with a bow tie, a straw hat. It is hinged at the waist, so wind or a nudge makes it bow.
**Animals:** two sika does and a young stag (summer coat, chestnut with white spots, white rump, black nose, slim cloven legs); three wild boar (bristly grey-brown, long snout, short tusks, small ears, humped shoulders) and two striped piglets. One sculpted skin each, fur in layers, planted hooves.
**The wolf** is our own design, not the product: a grey and cream furry wolf on a low wooden sledge with four small wheels, legs of steel pipe, steel teeth, two red lamps for eyes, a brass horn in its chest, a collar of small white and blue lamps. It has the real one's features: fur, red eyes, turning head, flashing lamps, loud voice. **Only the wolf has glowing red eyes** (and animals' eyes shine white in the photographs).

## Beats
| # | Time | Line | What we see: who feels what, and does what, on which word | Camera into the next beat | Sound |
|---|---|---|---|---|---|
| 1 | 0.00 | A Japanese inventor builds a robot wolf with glowing red eyes, not for a horror movie, but to guard a field of melons. | **Frame 0: a steel wolf without skin: ribs of pipe, a toothed steel skull that snaps twice; the inventor behind it turns a ratchet on its neck, sparks jump up from Worker A's grinder at its hind leg; the lens rushes in from the path.** On "glowing" (3.1) the lamps flicker, on "red eyes" (3.6) they burn red; A, in the picture behind the wolf's back, stops grinding, jaw dropped (4.0). On "horror" (5.1) the steel jaw falls open with a creak at the lens; B, right behind it, shrieks and covers his eyes (5.1 to 5.7). On "guard" (6.1) the inventor points his wrench over the field behind him, proud: rows of fat striped melons on "melons" (7.1). | round the head, left; back round | ratchet, sparks, hum of eyes, jaw clack |
| 2 | 7.72 | He pulls fake fur over its steel bones, flips the switch, and his workers run up a ladder. | Standing behind it, he draws the grey coat forwards from tail to neck with both hands on its edge (7.8 to 9.9), the ribs vanish under it; he tugs the hood over the skull on "bones" (9.5). Meanwhile A and B come round behind its tail to look, real steps (8.3 to 9.8) (curious). On "flips" (10.06) his hand throws a big lever: eyes flare, head jerks up, a growl. A and B scream on "switch" (10.5), run to the ladder in real steps and go up it one after the other on "run up a ladder" (11.5 to 12.4), cling to it and look back (terror). He does not look up (calm). | left to the ladder; right over the field | cloth, clunk, growl, boots, rungs |
| 3 | 12.72 | "That's just a scarecrow with teeth!" laughs the farmer next door. | Lip-synced, elbows on the fence; jabs a thumb towards the wolf on "scarecrow" (13.36), bares his own teeth with two fingers as fangs on "teeth" (14.2); on "laughs" (14.72) he throws himself back and slaps the rail, the fence shakes (delighted). | in on "scarecrow", out on "laughs"; back over the field | belly laugh, slaps |
| 4 | 16.08 | The inventor just combs its fur. | From behind its shoulder he draws a big red comb through the crest between the ears, three strokes, on "combs" (16.68); a tuft stays up, he licks his thumb and flattens it on "fur" (17.18) (deadpan, tender). The wolf's eyes glow, teeth bare. | along the field's edge | comb scrape, squeaky servo |
| 5 | 17.64 | You see, deer and wild boar sneak in at night, and every melon they eat is money gone. | A wooden notice board with two big black-and-white night photographs side by side, **both whole in the picture from 18.0 to 19.9**: a doe with a melon rind on her nose stares at the flash; a boar with a full mouth, two piglets under it. The lens leans in on "wild boar" (18.9). Small text NIGHT CAMERA 02:14. The lens drops to the soil: an eaten melon, hoof prints round it, bites with red edges; on its stalk a paper price tag, 2,000 YEN. On "money" (21.8) the tag tears loose, on "gone" (22.2) the wind carries it off. A crow beside it shakes its head. | down; up and over the fence | flutter, crow |
| 6 | 22.82 | But the neighbour trusts his polite old scarecrow. | He stands before the scarecrow, hand on heart, and bows to it on "trusts" (23.4); it bows back in the breeze on "polite" (24.2), hat dipping; he beams and blows it a kiss (24.5) (love, pride). On "scarecrow" (24.9) he turns and jogs to the fence, 4 m, six real steps, chuckling; the lens runs beside him. | in on "polite"; back to the fence | straw creak, hat rustle |
| 7 | 25.56 | So he hands the inventor a dog leash: "Don't forget his walk!" | He arrives at the fence at 26.15, pulling a red leash out of his bib pocket as he comes, and holds it over the rail; the inventor takes it on "leash" (27.1) and looks at it (blank). Lip-synced on "Don't forget his walk!" (27.6 to 28.5), two fingers trotting along the rail on "walk" (mean joy). | in on the neighbour; down between the melons | snigger, clip |
| 8 | 28.54 | That night, the melons start to roll. | The sun goes and the moon comes while the lens sinks (28.3 to 29.5). Lantern light lies on the leaves. Three melons shiver on "start" (29.7), then roll by themselves on "roll" (30.1) towards us, and behind them three wet snouts push. | up and along with the boar | crickets, leaves, snuffle |
| 9 | 30.50 | A wild boar trots up to the scarecrow, sniffs it, and eats its straw hat. | The big boar trots in from the right on planted hooves (31.4 to 32.2), lifts its snout to the jacket on "sniffs" (32.7): the scarecrow bows to it, politely, and the hat slides off into the boar's mouth on "eats" (33.4). It chews; straw sticks out on both sides; a crumb falls on "hat" (34.2) (boar: pleased). | round to the front, in | trot, snort, crunch |
| 10 | 34.64 | Then his whole gang digs in. | Wide: two more boars, two piglets and a doe with their heads in melons; red flesh flies, juice runs down chins, seeds are spat on "digs in" (35.4). Under his lantern the neighbour drops his cup of tea, both hands on his head (horror). The scarecrow, hatless, still smiles. | back and up; west over the fence | munching, splat |
| 11 | 36.22 | But in the wolf's field, a deer steps too close, and two red eyes light up. | Dark and still: whole melons, the wolf a shape against the moonlit rice. A doe walks in from the right, side on, ears turning; one step on "steps" (37.6), one on "close" (38.3), her hoof breaks a twig; she stretches her neck towards its nose. **Both heads stay in one picture, nose to nose, from 38.3 to 44.9.** On "red eyes" (39.4) two dull sparks, on "light up" (40.1) full red: her face turns red, her eyes go wide, her ears flat. | in on the eyes | twig, relay click, rising hum |
| 12 | 40.76 | The head swings, the lights flash, and the wolf howls! | The head snaps left and right on "swings" (41.0), servos whining, her eyes follow it; collar lamps flash white and blue from "flash" (42.2), three soft flashes a second, she squints. On "howls" (43.4) the jaw opens to the sky, the fur stands up, rings of sound roll out through the leaves, leaves bend, dust flies; her whole coat and both ears are blown back, she leans against it, legs braced (43.6 to 44.9). No word lies over it until 45.0. | round the head; back with the howl | **the howl, loudest 43.8 to 44.9** |
| 13 | 45.16 | Deer leap the fence, boars crash into each other, and the neighbour jumps into his scarecrow's arms. | The doe and a stag that waited behind her wheel round and clear the fence on "leap" (45.6), front legs folded, landing on the far side. Two boars run head-on into each other on "crash" (46.8): a thud, both sit down, straw and juice fly, they shake and bolt. The neighbour, who was under his lantern, runs four steps on "neighbour" (48.2) and leaps on "jumps" (48.5): the scarecrow bows under his weight; he grabs its two broom arms and pulls them round himself like a blanket (49.2), knees up, howling back (to 50.3) (panic). | with the deer; over the boars; to the scarecrow | hooves, squeals, thud, scream |
| 14 | 50.52 | And the wolf has about fifty sounds, even gunshots and human voices. | A panel on a post beside the wolf's shoulder, 0.98 m up and clear of the captions, shows **SOUND** and a number that spins 1 to **50** on "fifty" (51.2), a picture beside it. Two piglets creep out from behind a melon at the wolf's feet. Picture of a bang: on "gunshots" (52.3) the horn puffs a ring of smoke: they jump straight up. Picture of a shouting face: on "human voices" (53.2) the horn shakes with "HEY!": they somersault and run, tails up. | round the sledge, in on each sound; out | clicks, two bangs, a shout |
| 15 | 54.12 | It's like a jump scare: it works best when you don't see it coming. | It is quiet. The neighbour tiptoes in from the right, straw in his hair, finger on his lips (54.1 to 55.4) (curious); the wolf is dark. He leans close and knocks on its nose; on "don't" (56.1) he turns to us, relieved, and behind him, **on "see it" (56.25), the eyes light up and it roars:** he shoots a metre into the air, arms and legs out, hair on end, and hangs there, whole in the picture to 56.95. | in with him; back with the leap; west | tiptoe, knock, roar |
| 16 | 56.78 | You see, Japan's real wolves died out over a century ago, but in 2016, a small factory built a robot one. | The sun comes up on the way. Under an old cedar with a straw rope stands a small wooden shrine and a mossy stone wolf with a red bib (57.8). On "died out" (58.5) a brown leaf falls on its paw; a small oil lamp in front of it goes out in a thread of smoke. Farmer 1 kneels at its side and lays down a flower (gentle sadness). Then along the shed: a painted sign **WOLF WORKS 2016** (60.3); through its open front **A and B, without the inventor,** rivet a second wolf on "built" (62.1), whose eyes come on at "robot one" (62.6) (busy, proud). | right along the shed; out into the yard | wind bell, birds; hammer |
| 17 | 63.40 | People laughed, until farmers tried it, and wanted to keep it. | A wolf on a hand cart. Three farmers point and roar with laughter on "laughed" (63.5). It howls once on "until" (63.9): hair and braids fly back, mouths open; "tried it" (64.4): they look at each other, amazed. On "wanted to keep it" (65.1 to 65.9) they throw their arms round it and pull, the inventor pulls the cart's handle the other way with both hands, heels in the dust, wheels squeak to and fro. | back wide; in; round | laughter, short howl, squeaks |
| 18 | 66.02 | Then in 2026, when bears wandered into towns, orders beat a whole normal year by May. | On a shelf in the shed an old television: NEWS 2026, a brown bear strolls past a drinks machine on "bears" (67.6), stops, looks at the camera. Right of it a fax machine spits paper that Worker B tears off; the pile grows beside a tall measuring board, its red line marked **NORMAL YEAR**, and covers it on "normal year" (70.1 to 70.9); a wall calendar half a metre high beside it says **MAY**: in the picture and steady from 70.9 to 71.5. Worker A sticks out of the pile to the chest, waving a sheet (drowning, thrilled). | into the shed; right; in | fax, paper, tick |
| 19 | 71.82 | So now the neighbour has a wolf too, and his scarecrow holds the leash. | Over both fields to his: a wolf of his own, and he combs it with a red comb, blissful, on "has a wolf too" (72.6 to 73.3). The lens goes left: the red leash runs from its collar into the broom hand of the scarecrow, which has a bitten hat on again; on "holds the leash" (74.3 to 75.2) the wolf turns its head to it, and the scarecrow bows, polite as ever. | held 0.36 s; west over the fence to frame 0 | comb, small servo, straw creak |

**The end and frame 0:** in the last second the lens flies back over the fence. The first wolf stands there as steel again: inventor, A, B and the wolf without its coat take their places at 75.6 s, outside the picture (it comes into view at about 75.9, far off and small). The light is the same clear morning. Read as a loop it is the next wolf being built, which is what the story says.

## Every person, every beat (13): nobody just stands
Workers on the ladder stay there, clinging, until the lens is gone. In beat 7 the inventor's slow blink is his feeling. In beat 10 the neighbour's tea falls. At night nobody is at the wolf: it works alone. In beats 16 and 18 A and B work at real tasks; they walk from the second wolf to the fax and the pile while the lens is out in the yard (63.3 to 66.3). The inventor is never in the shed: he is at the cart before the lens gets there. **Nobody is in two places in one picture** (tested: `STAND`).

## Props: where each thing is, every second
| Thing | Before | Who takes it, on which word | Held until | Leaves / ends |
|---|---|---|---|---|
| Ratchet wrench | inventor's right hand from frame 0 | 0 to 7.4; points with it 6.1 to 7.2 | 7.5 | into his belt on the left, in view 7.5; stays there |
| Grinder | Worker A's two hands from frame 0 | 0 to 6.0 | 6.0 | she lays it on the sledge's tail end 6.0 to 6.3, hands off; stays there until the lens leaves |
| Coat of fur | rolled round the wolf's rump, in sight from frame 0 | inventor, both hands, "pulls" 7.82 | 9.95 at the nose | on the wolf to the end |
| Lever | on a post at the sledge's side | inventor's right hand 10.0 to 10.5 | | stays down |
| Ladder | leans on the shed's eaves from frame 0 | A and B, hands and boots on rungs 11.5 to 13 | | stays |
| Red comb | inventor's belt (seen sticking out from frame 0) | right hand, off screen before 16.0 | 17.4 | in his hand when the lens leaves; the neighbour has one of his own in 19 |
| Two photographs, board | nailed on | nobody | | stay |
| Price tag | tied to the stalk | the wind, "money" 21.76 | | flies out of the picture to the right by 22.6 |
| Crow | on the board's top edge | | | flies off 22.5 |
| Leash | neighbour's bib pocket, its end sticks out from 22.8 | his right hand 25.5; inventor's left hand 27.1 | 28.4 | still in his hand as the lens leaves (28.4); he hangs it on the fence post while the lens is between the melons; it hangs there all night, in sight at 45.6; the neighbour takes it in the morning, off screen; from 71.9 tied to the second wolf's collar, its loop over the scarecrow's hand |
| Straw hat | on the scarecrow | the boar's mouth 33.4 | chewed, a third eaten, dropped at the scarecrow's foot 34.6 | lies there through the night; on the scarecrow again at the end, with a bite out of it |
| Tea cup | neighbour's right hand from 30.4 | dropped 35.3 | | falls, tips, lies in the soil by his boots |
| Lantern | on its pole | nobody | | lit 28.9 to 57, out by day |
| Three rolling melons | on their vines | snouts 29.7 | | roll 1 m, lie there, are eaten by the gang |
| Flower | Farmer 1's hand from before 57.4 | laid down 59.0 | | lies at the stone paw |
| Oil lamp, leaf | at the stone wolf; on the cedar | | | smoke gone by 59.8; leaf lies |
| Hammer, drill | inventor right hand, A both hands, before 60.2 | | lens leaves | in their hands |
| Cart's handle | on the cart | inventor, both hands, before 63.3 | 66.0 | in his hands |
| Orders | fax slot | Worker B's right hand tears them off; they slide on to the pile | | pile to the end |
| Hand cart with a wolf | the cart is wheeled out while the lens is at the shrine and the shed (58 to 63); its place in the yard is out of the picture until 63.3 (tested) | farmers' arms, inventor on the handle | 66.0 | wheeled off while the lens is in the shed (66.5 to 71.4); the yard is empty at 71.6 |
| Second wolf | in the shed, behind its closed sliding door until the lens has gone to the fields (from the first picture to 17 s the door is shut: painted boards, a handle) | A and B, hammers | | stays there; seen again at the side of the picture at 67 |
| Sliding door | shut in beats 1 to 4; pushed open by A at sunrise, off screen (57) | A | | open to 71.8; shut again 75.6 |
| Pile, measuring board, fax, television, calendar | inside the shed, behind the same door | | | the pile is knee-high at 66, over the line at 70.9 |
| Sound panel | not there while it is being built | the inventor screws its post to the sledge off screen (18 to 36) | | beside the wolf from 36.6 on; gone with the next wolf at 75.6, off screen |
| Order sheet | pile | Worker A's right hand from before 69 | | in her hand |

## Every effect to its end (12)
- **Sparks** bounce on the soil and die; **coat** settles with one ripple. **Melon bites:** flesh flies, juice wets the soil, rinds and seeds lie there at sunrise.
- **Howl:** rings roll out over the field, leaves bend in turn, dust lifts and sinks, the doe's fur falls back.
- **Crash:** straw and juice burst, both boars sit, shake, run; a dent stays in the soil. **Leap into the arms:** the post leans and stays a little crooked to the end.
- **Smoke ring** opens, drifts, fades. **Leap of fright:** he comes down on his boots, staggers, as the lens turns away. **Oil lamp:** flame, thread of smoke, gone.

## Hero sounds (28)
1. **The howl**, a sound of its own, starting low under "wolf" (43.1), loudest 43.8 to 44.9 in the free second after "howls!"; short echoes: 63.9 (small).
2. **Its wind and shock:** leaves and dust 43.9 to 45.0.
3. **Two gunshots** 52.35 and 52.7, just after the word's first syllable, and the roar at 56.75.
Then: stampede 45.2 to 47, boars' thud 47.1, scream 48.6, growl of the switch 10.5.

## Signs (spelling fixed here)
WOLF WORKS 2016 · NIGHT CAMERA 02:14 · 2,000 YEN · SOUND · 1 to 50 · HEY! · NEWS 2026 · NORMAL YEAR · MAY. No maker's name, no logo, no Japanese text that could be wrong.

## What is true and what is staging
True (`sources.md`): a fur-covered robot wolf of 2016 from a small factory, red eyes, turning head, flashing lamps, about 50 mixed sounds, the mockery as a scarecrow, farmers who then wanted to keep it, real wolves gone for over a century, 2026's orders and the bears in towns. Staging: the village, the melon field, the neighbour, scarecrow and leash, the one-night test, the ladder, the tug-of-war, the fax. The film does not show a bear being chased off and does not say one was.

## Weakest areas, built first
Deer and boar that look real close up; the wolf as steel and as fur; the coat being pulled on; hands on ladder rungs and coat; the leap into the scarecrow's arms; a night that is readable and not blue soup.
