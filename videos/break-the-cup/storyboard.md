# Storyboard v2: Break the Cup (one camera, 15 beats, 63.6 s)

Voice: the user's own take, 223 words, all matching the script. Only pauses were shortened (75.9 s to 63.2 s), never the speech. Longer breaths are kept on purpose: before the first sip, after the smash, and one full second after the twist sip. White captions.

## The one scary connection, in plain words
**A cup that nobody holds lifts, tips and drinks. You smash it. Then your own glass lifts, tips and drinks in exactly the same way.**
- **Before (14.8-18.2):** the clay cup stands in your window. From 14.8 to 15.9 it fills the middle of the picture: it rises, tips towards nobody, *sip*, *sip*. One dark turn on "अँधेरे में" (16.0-17.1, the words are about the dark), and from 17.1, on "कोई चाय पी", cup and sleeping face are in one picture: it drinks a third time and sinks back at 18.2.
- **Nearer (30.6-33.6):** the same picture, one step closer: now the cup rises beside your ear.
- **The held picture (47.9-51.4, large, 3.5 s):** in ONE frame: left on the floor the broken cup, in the middle your glass in the air, tipping and drinking just as the cup did, right your face on the pillow. Same place, same height, same tilt, same rhythm, same sound. The water in it goes down.
- **After (58.4-59.3):** it stands behind you on the platform, with your glass at its lips, and takes the same sip.
All three air sips use one motion (`sip()` in `time.js`), so the eye recognises it. With the sound off: cup drinks, cup broken, glass drinks.

## What nobody mentions (for people who watch twice)
- The platform round this stall is covered in shards, but ONE old cup stands whole on its own red cloth. Its tea goes down by a finger while everybody looks away.
- The rim keeps a wet lip mark, and there is dry clay dust on it.
- On the second night a stooping shadow lies on the wall over your bed. In the lamplight the shadow holds the glass that nobody holds.
- The tea seller never drinks. His own lips are cracked.

## One connected world (metres, seen from above; everything stands on one level)
```
   z -3.4  station wall: name board, clock, posters   | fence |  lane, 2.6 m deep,  |  house, upper floor
           [old cup on red cloth] [stove] (tea seller)|       |  kitchen chimney    | table  bed (your head at the
   porter      [====== stall counter ======]          |       |                     | under  window end)
                    you                               |       |              WINDOW | the window
   x -1 ........... x 1 .......... bench, sleeper ... | 4.4   |  5.55         x 6.0 |            lens for the "same
                                                      | iron bridge to the door === | door       picture" x 9
   z  3.0  platform edge, track, standing train, signal lamp in the fog
```
Small winter station (invented name on the yellow board: धुंधपुर / DHUNDHPUR). The town houses stand below the platform, so your rented upper-floor room looks straight at it over a narrow lane; an iron footbridge joins the platform to your door. The kitchen "below" is the ground floor in the lane.

**Route in one line:** the smashed cup → up to the tea seller → you and the bag → past him to the old cup → back to both of you → along the platform with your lie, over the lane → the cup in your window → in through the open window, round → you in bed with the window behind → morning at the window → out over the sill to the steaming chimney → back in to the table → close on the cup of pens while it gets dark → back to your bed → along the table to the pens and the cup → back as you throw → down to the shards → your bed, the glass → out of the same window → along the platform with you running → the stall → over your shoulder to it → past you to the old cup and his face → down to the porter's cup as it smashes = first picture.

**Paper test** (`node route_check.mjs`): no problems. 37.9 m, fastest 4.3 m/s, fastest turn 253 degrees a second once (limit 345), hardest jolt 17 (limit 105), **lens height 1.18 m from first to last frame, no climbs and no descents** (Standing Order 27), 74 sights (faces, cup, glass, shards, also through the turn at 17.25, 17.5 and 18.0) inside the narrow frame and above the captions, never nearer than 0.3 m to the window frame.

## Cast: everybody is new
| Person | Age, build, face | Hair | Clothes, shoes, jewellery | Nearest earlier person, and what is different |
|---|---|---|---|---|
| **You** | about 21, lanky, thin moustache and a small chin beard | straight, middle parting, falling to both sides of the forehead | mustard handloom kurta, bottle-green wool waistcoat outdoors, white pyjama, brown leather jutti (barefoot at night), copper kada, striped cloth jhola | Grandmother's Plate: curly, square glasses, olive half-sweater, clean-shaven. Second Lamp: side parting, blue kurta, 17 |
| **Tea seller** | about 58, tall and thin, long hollow face, sleepless dark eyes, cracked lips | short white beard, white eyebrows | blue-and-white checked gamchha wound round the head, long brown pathani kurta, grey hand-knit sweater vest, rudraksha beads, one brass ear stud, leather chappals | Milk packet's milkman (finished film): orange turban, handlebar moustache, white kurta, towel, tilak, round and jolly. House Is Full's landlord: white dhoti-kurta, black waistcoat and cap, white moustache, no beard. Ours: beard, checked gamchha, sweater vest, beads, hollow cheeks |
| **Porter** (a woman; women work as porters at several Indian stations) | about 35, broad shoulders, strong jaw, three tattoo dots on the chin | oiled, combed straight back from a high forehead, cut short at the jaw and puffed out under the head coil (no earlier woman has short hair) | the porters' red shirt with a brass badge, bottle-green salwar, mustard dupatta knotted round the waist, a coil of mustard cloth on the head for loads, gold ear hoops, nose stud, rubber sandals | The Cradle's Maa: middle parting, nose ring, maroon shawl, mustard skirt. House Is Full's Mummy: parrot-green saree, bun, bindi. No earlier woman wears a shirt, a salwar, hoops or a head coil |
| **Sleeper on the bench** | only a heap of brown blanket and a bundle | - | village blanket, steel trunk beside it | new |
| **It** | a head taller than you, thin | none | an old dusty shawl over the head; skin like cracked dry clay, black hollows for eyes, a small puckered mouth: **only the lips are wet** | Milk packet: woman in white, long hair. Two Knocks: grey boy. The Cradle: grey hand |
Checked against the finished `cast.js` / `people.js` of Milk packet, Manali, Second Lamp, Grandmother's Plate, Two Knocks, The House Is Full and The Cradle: no face, hair, colour set or costume is used again. The sister films have a village family, party children, a hostel boy with his mother, and boat passengers: none is a tea seller, a porter or a man in a mustard kurta.

**Region: a small-town station in Bihar / eastern UP in January.** **Why the window stands open in January:** the room was painted for the new tenant and has to dry: a paint tin with a brush, a splashed newspaper and a strip of still-darker wet wall under the window (also shows you have just moved in). Coal stove with a black kettle, milk pan, stacks of new clay cups in straw, biscuit jars, marigold string, lemon and chillies hung against the evil eye, aluminium kettle poured from high up, gamchha, jhola, clock with Hindi numerals, matka of drinking water. In the room: bed switch on a cord, wall calendar, small shelf with a framed Saraswati print and an incense stand, clothes on a rope line, trunk, bucket and mug, drinking glass and lota, textbooks and a table lamp that is off, stove with a pressure cooker, broom behind the door.

## Props: where each thing comes from and where it goes
| Thing | Before | Taken by, on which word | Held | How it leaves | Ends |
|---|---|---|---|---|---|
| Porter's cup | in her right hand | she already holds it | to 63.48 = 0.12 s before frame 0 | she throws it down | smashes 0.30 at her feet; shards stay all film |
| same porter, beats 1-3 | - | empty hands: dusts them 0.5-1.2, then holds them over the coal | - | no cup in her hands until the end | - |
| Porter's next cup | tea seller's counter | her right hand, while she is out of the picture (taken before 53.5) | 53.5 to 63.48: at her chest in beat 14, last swallow 62.2, then thrown on the last frames | thrown | the smash of frame 0.3 |
| Tea seller's half-filled cup | first of the stack on the counter | his right hand, on वो (11.3), off screen | 11.3 to 13.9 | he sets it on the counter by the kettle as we leave | counter, stays there |
| Kettle | stove, left of the tea seller | his left hand, before frame 0 | 0 to 1.1 pouring from high up; puts it on the counter by 1.6 | hand opens | counter corner, all film |
| **Your painted cup** | in your right hand (you have just finished) | you hold it already | 0 to 5.4 | your hand lowers it into the open jhola on बैग (5.36), hand comes out empty | jhola to 13.9 |
| same, night 1 | stands in the window (you put it there off screen, on the way in) | - | 14.5 to 18.2 in the air, three sips (15.23, 15.65, 17.42): **nobody holds it: it** | sinks back to the same place | window sill |
| same, morning | window sill | both your hands on कुल्हड़ (21.95); fingers spring open and close again on गरम, it never leaves both hands | 21.95 to 29.45: left hand from 24.2 | put on the table on रख (29.45) | table |
| same, night 2 | table | in the air 32.1 to 33.6: it | back on the table before the light | table |
| same, smash | table | your right hand on उसे (40.06), left joins | 40.06 to 40.75 lifted over the head | thrown down on पटक | hits the floor 41.05; shards stay to the end |
| Six pens | in a pen box on the table | your right hand takes the bunch (28.0) | to 28.5 | dropped into the cup on पेन (28.41) | in the cup |
| same, night 2 | in the cup | one by one through the air 30.5 to 31.9: it | laid down in a row | row on the table; stay there to the end |
| **Your drinking glass** (thick pressed glass, so the water can be seen going down) | on the table corner nearest the bed, a hand's width from the cup and well clear of the pens, full of water, in every room picture | your right hand on गिलास (44.9) | 44.9 to 46.3, two gulps | set down on the table by your hand | table |
| same | table | in the air 47.7 to 51.7: **it** | tips back down, still in the air as you flee | table, out of sight from 52.9 |
| same, last | in its long hand on the platform (58.0) | it | to the end of its picture | leaves the picture in its hand | - |
| Bed switch | hangs on its cord by the pillow | your left hand 33.95 | pressed on बत्ती (34.18) | let go, swings | pillow |
| Quilt | on the bed | both hands pull it up at 19.7; pushed off 34.5 | - | lies on the bed | bed |
| Jhola | on your shoulder | strap over the shoulder | 0 to 13.9 | carried off screen by you | hangs on the peg in the room |
| Old cup | red cloth on his shelf, full | nobody touches it. It tips once by itself 60.7 to 61.6: it | - | sinks back | shelf |

## Beats
Bold = the word an action lands on. Every person: what they feel, why, and what they do.

| # | Start | Words | People: prompt → action → feeling | What is wrong | Camera, and how it travels on | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | "कुल्हड़ **तोड़** देना, **घर मत** ले जाना", तुम चुपके से **बैग** में | **Frame 0: a clay cup is flying at the platform and bursts at 0.3 s.** The porter dusts her hands and gives one short nod (satisfied: that is how it is done here). The tea seller points at the shards on **तोड़**, wags a finger on **मत**, eyes too wide (afraid, trying to sound ordinary); his lips say the line. You nod politely, look at your cup, look left and right, slide it into the jhola (cheeky) | he looks at your hands, not at your face | from the shards up to him, then round to you | clay smash, tea pour, stove, fog horn |
| 2 | 6.2 | इतना **सुंदर** है, एक **पुराना** कुल्हड़, चाय से **भरा** | You lift the flap: white lotus and red band on the cup, a small smile (in love with it). Your eyes go to his shelf: "he has one too" (excuse found, eyebrows up) | the old cup stands alone, full and steaming; on **भरा** ripples run in it and the tea is a finger lower | down to the bag, then past him to the shelf, slow push | low drone, one very faint sip |
| 3 | 11.2 | "**तोड़ दिया** ना?" "**हाँ!**" | He leans over the counter with a new cup half filled and asks (worried). You hug the bag shut, fake a big smile, nod too often on **हाँ** (lying, sweat drop). His shoulders drop (relieved) | behind him the fog comes nearer | both in one picture; turns away with your nod, along the platform | train whistle |
| 4 | 14.3 | उसी रात, "**सुड़... सुड़...**", कोई चाय **पी** रहा है | Bench sleeper turns over. Then your dark window. You lie asleep, mouth open; on the second sip your forehead creases, on **पी** one eye opens (half asleep) | **the cup rises off the sill, tips, drinks twice** | over the lane to the window, in beside the cup, round through the room, lands facing the window | two sips, everything else still |
| 5 | 18.0 | ऊपर वाले **अंकल** होंगे, **सो** जाते हो | You roll your eyes at the ceiling, point up on **अंकल** (annoyed, sure), pull the quilt to your chin on **सो** (cosy) | behind you the cup sinks onto the sill without a sound | the "same picture": you right, window left | quilt, slippers upstairs |
| 6 | 20.3 | खाली कुल्हड़ **गरम** है, **किनारा** गीला | Sun fills the window. You come in yawning and scratching (sleepy), take the cup, nearly let go on **गरम**: "ouch!" (startled), run a finger round the rim on **किनारा**, look at the drop hanging from it (puzzled) | a wet lip mark on the rim that is not yours | slow push to you and the cup | sparrows, temple bell, a drop |
| 7 | 24.2 | शायद **नीचे** वाली रसोई की **भाप** | You lean on the sill and point down on **नीचे** (25.5); the lens looks out over your arm at the chimney (25.6-26.3), then is back with you by 26.8, when a white puff rolls in over the sill on **भाप** (26.84): you fan it away with both hands, blink, laugh and nod (relieved) | the steam never touches the place where the cup stood | with your look out over the sill, and back | pressure cooker whistle, steam |
| 8 | 27.6 | अब उसमें **पेन** भरकर **मेज़** पर | You drop the pens in on **पेन**, set it down on **रख**, turn it so the lotus shows, step back proudly (pleased) | it is now an arm's length from your pillow | to the table, then close on the cup; the light in it goes from gold to blue | pens rattle, evening call of crows |
| 9 | 30.2 | फिर **वही** आवाज़, बिल्कुल **पास** से | Night. You lie with eyes wide open, breath held, not daring to turn; eyes slide towards the sound (dread) | the pens slide out one by one; then **the cup drinks beside your ear**; a stooping shadow on the wall above you | the same picture again, one step nearer | dry clicks, heartbeat, one long sip |
| 10 | 33.8 | **बत्ती**, सारे पेन एक **लाइन** में, कुल्हड़ से **भाप** | You squeeze the bed switch: light. You twist round, see it, jaw drops (horror), creep back against the wall | pens in a perfect row, sorted by length. The pens lie at the back half of the table, the glass at the front corner, the cup between. On **भाप** the empty cup breathes steam | along the row of pens to the cup, slow | click, bulb hum, music stops then climbs |
| 11 | 39.4 | **डर** के मारे **पटक** देते हो, **टुकड़े-टुकड़े** | You grab it, jump up, both arms over your head, and smash it on **पटक** with a scream (terror turning into fury) | three stages: it hits and bursts (41.05) → shards, dust and one spinning piece of rim → pieces rock and lie still, the lotus split in two | back with your swing, then down with the cup | scream, clay smash, pieces ticking |
| 12 | 43.4 | अब कोई **आवाज़ नहीं**, दो घूँट **पानी**, **लेट** जाते हो | You hold still with a hand behind your ear on **आवाज़** (hoping), a long breath leaves you, you sink down on the bed, weak laugh (relief). Two gulps from the glass, put it back, lie down | the shadow on the wall is still there, just out of the light | back up to the "same picture", with the shards in front | silence, long breath, two gulps, glass on wood |
| 13 | 47.5 | तभी फिर, "**सुड़... सुड़...**", **तुम्हारे ही गिलास** से | Eyes closed, smiling. First sip: the smile stays, the eyes open. Second: the smile dies. On **तुम्हारे** you turn your head, see it, and shriek without a sound (terror, hair on end) | **the glass drinks beside your ear, the broken cup lies in front.** On the lit wall the shadow holds the glass that nobody holds | held, a slow push of 40 cm only | dead silence, then the very same sips, hit on **गिलास** |
| 14 | 52.6 | **भागते** हो, "एक बार उसने **पी लिया**...", अब वो तुम्हारे **पीछे** है" | Already on **आ रही है** (52.05) you throw off the quilt, are on your feet beside the bed at 52.45 and run out of the picture to the left, to the door. On **स्टेशन** (53.3) the lens turns to the window and the platform behind it; on **भागते** (53.6) you are in the window's picture, running away from us over the last metre of the bridge (4.55, 1.5), barefoot, seen from behind, on to (3.0, 0.85) at 54.2 and the stall (1.02, 0.05) at 54.8; the lens flies through the window after you. You turn and grab the counter (begging, panting). He looks at your empty hands and knows; slowly shakes his head, lips on the words (pity and old fear). On **अब वो** (57.84) his eyes leave you and go over your shoulder, he is still in the picture until 58.2; the lens follows his look; on **पीछे** (58.44) we see what he sees. Your eyes go wide; you do not dare to turn | **it comes in from outside the right edge of the picture out of the fog (57.5, gliding, no step), and by 58.4 stands behind your shoulder on the side away from him, a head taller, your glass at its lips, and sips** | out of the window, along the platform behind you, to both of you; slides over to you and it | running feet, breath, his low voice, then the sip right behind you |
| 15 | 59.3 | अपना भरा कुल्हड़ **देखता** है, "**मैंने** भी नहीं तोड़ा था, इसीलिए सबसे **कहता** हूँ," | He turns to the old cup; it tips and drinks beside him and he does not even flinch (tired, ashamed), tears standing in his eyes; then he looks up at the next customer with that too-wide smile | his cracked lips; how old the cup is | past you to him and the cup, then down to the porter's hand as she throws = **frame 0** | one more sip, his breath, the cup flying |

Background people: the porter warms her fingers over the coal in beats 2-3 (cold), as you come running (54.6-55.2) she steps out of your way with her new cup held to her chest (startled); after that she is out of the picture until 62.2; the sleeper pulls the blanket over his head.

## Glimpses, in order
a tea level that falls → a cup that drinks → a wet lip mark → a shadow → a shadow that holds a glass → itself, once (58.4-59.3).

## Light
Platform: blue fog, two warm lamps with haloes, coal glow from the stove, red signal far off. Room night 1: lamp light through the window, blue. Morning: gold sun straight through the window, dust in it. Dusk to night happens on the cup itself. From 34.2 one bare bulb: warm centre, dark corners, black window. Nothing switches between hours in one frame except the bulb, by your hand.

## Every effect finished (Standing Order 12)
- **Smash (0.3 and 41.05):** contact and ring of dust → shards fly, one rim piece spins → they rock, settle and stay for the rest of the film.
- **Pour (0-1.1):** thin stream from high up → foam and a small splash in the cup → last drops, steam.
- **Steam (26-27):** comes from the chimney with a visible lid flutter → rolls over the sill → you fan it away, drops stay on the frame.
- **Tears of the rim, water drop (23.8):** hangs, falls, dark spot on the sill.
- **Sip:** the vessel rises → tips, liquid runs to the lip, level falls → tips back, sinks, one drop runs down the outside.
- **Running (53-55.2):** fog parts round you and closes again.

## Sound: hero sounds and the gaps kept for them
Hero: **the sip** (15.2, 15.6, 17.4, 32.6, 33.0, 48.0, 48.8, 49.6, 51.0, 58.9, 60.8), always the same recording; the second hero is the clay smash (0.3, 41.05). Gaps in the voice: 13.9-14.3, 17.9, 49.1-50.0, 58.8-59.3.
CC0 recordings only. Music from first to last frame, sinking to near silence at 43.5-47.9; heartbeat from 30.6, faster to 41; stops dead before 47.98.

## Camera by beat
| Beat | Travel | Turn | Fastest turn |
|---|---|---|---|
| 1 | 2.8 m | 55° | 31°/s |
| 2 | 2.0 m | 34° | 21 |
| 3 | 3.6 m | 80° | 123 |
| 4 | 7.5 m | 240° | 253 (one continuous turn on "अँधेरे में") |
| 5 | 0.6 m | 25° | 94 |
| 6 | 1.0 m | 24° | 42 |
| 7 | 1.9 m | 30° | 19 |
| 8 | 1.7 m | 15° | 16 |
| 9 | 1.7 m | 8° | 6 |
| 10 | 2.0 m | 22° | 12 |
| 11 | 1.4 m | 47° | 32 |
| 12 | 0.4 m | 18° | 26 |
| 13 | 0.6 m | 30° | 41 |
| 14 | 8.3 m | 122° | 69 |
| 15 | 2.0 m | 38° | 24 |

## Checks planned while building
Hands on their things measured in `scene.js` (`checks()`), nobody within 0.25 m of a wall or cut by furniture (`stuck` test), the same `sip()` for cup and glass, the thing is in no frame before it comes in from the right edge at 57.5, your clothes changed only while you are out of the picture (13.9-14.6 and 61.0-62.5; from the first night to the end of the run you wear the same kurta); morning: bed and body are out of the picture from 20.4; you come in from the right edge at (7.45, -0.62) at 20.6 with real steps and stand at the sill (6.72, -0.14) at 21.35.
