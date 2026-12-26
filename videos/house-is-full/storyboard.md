# Storyboard v1: The House Is Full (one camera, 16 beats, 69.6 s)

Voice: the user's take (26 Dec 2026), 239 words, all matching the script. Pauses shortened from 75.5 s to 69.5 s, speech not sped up (`tighten_cuts.json`). Times are from `words.json`.
New place and new people (Standing Order 25); the Indian feel and detail level of the earlier horror films stay (Hindi rule 19).

## The ideas that carry it
- **Four sets of bare footprints.** First evening: everyone at the door wears chappals, the prints are bare, and Papa still says "हमारे ही होंगे". Nobody says it aloud. At the end you four have taken your chappals off at the door, run away barefoot, and leave exactly those prints.
- **Four still figures under the tree across the lane.** They are there in frame 0, behind the landlord, too far to make out. In the last beat they are in the same place, and now they are you. This is what people find on the second viewing.
- **What is inside is shown in steps:** four shadows under the door (6), a window that goes dark at seven by itself (10), a line of light with four pairs of feet (12), then **you, from behind, through the window** (13).
- **Papa's laugh:** three laughs (4, 8, 10), each louder. In 12 it stops half-way. In 15 the same laughing pose is seen in the lit window, while Papa stands outside.

## One world, one camera
```
 z=17.6   ........ camera's far side of the jam ........
 z=15.5   MAIN ROAD, jam: [truck] [ your car > ] [auto] [bikes]
 z=13     LANE     tree with the FOUR FIGURES (x=-3)
 z=9    ==wall==[ IRON GATE, "किराए के लिए" board ]==wall==
 z=4-9        garden path, bougainvillea, hand pump, tulsi
 z=1.8-3.9    SEVEN DUSTY STEPS (red cement)
 z=0-1.8      verandah, 0.98 m up, shoe corner, cane chair
 z=0    ====[ GREEN DOUBLE DOOR ]====[ barred window ]====
 z=-5         main room: wall clock, moving boxes, wooden sofa, TV, trunk, fan
```
**Route (one line):** landlord at the gate → sweeps round to the house → on round to the family → in to his whisper → Papa → the keys through the gate → backs up the steps ahead of the running family while the day goes down → in through the door → your shout →
the gap under the door → out of the door → down to the dust → back to Papa → down the path, out of the gate, up the lane → round the back of the car to its window → past Papa to the far house → back up the lane in the headlights → the lock → your face → the window →
down the path ahead of you as you run → down to the prints → back from the four of you → turns with the sunrise → the gate and the landlord: frame 0.

Paper test (`python3 route_check.py`): 47 landings, 71 m, fastest 4.6 m/s, fastest turn 138 degrees a second, no wall crossed, first and last lens the same. **Height changes direction 3 times in the whole film** (ground, up the steps, down, up, down): only because the house stands on steps.
Landings only; `node tools/qa.mjs camera` must pass on the real curve before the board.

## Cast
- **You:** a boy of about 14, curly hair, round glasses, orange half-sleeve shirt, brown trousers, blue chappals. (The narrator is a man's voice, so a boy fits "ये आवाज़ तुम्हारी है".)
- **Papa:** round belly, bald on top, thick black moustache, cream bush shirt with a pen in the pocket, brown trousers. Loud, loving, sure of himself.
- **Mummy:** parrot-green saree, bun with a flower, red bindi, steel tiffin or bag. Practical, notices things.
- **Little sister:** about 7, two plaits with red ribbons, yellow frock, never still.
- **Landlord:** thin and old, white dhoti-kurta, black waistcoat, black cap, white moustache, black umbrella, a big ring of keys. Polite. He looks past people, at the house.
- **The new family:** four people from behind, different clothes and sizes. No faces.
- **The one inside:** you, exactly. Nothing monstrous; only the wrong side of the window.

## Beats
Bold words are where a move or action lands.

| # | Start | Words | People: prompt → action → feeling | What is wrong in the picture | Camera and move into the next beat | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | **पूरा घर** आधे किराए में, **अजीब शर्त** | **Frame 0: the landlord is already swinging the iron gate open, keys flying on their ring.** Your sister shoots through it, you after her, Papa with a trunk on his shoulder. All delighted | four figures far off under the tree | swept round with the running children: the big old house on **घर**, on round to the family on **शर्त** | gate screech, keys, running feet |
| 2 | 3.8 | **सात** बजे, **ज़ोर** से बोलना, "**घर भरा हुआ है!**" | landlord lifts seven fingers (five and two) on **सात**, then cups his hands and calls it at the house, lips in sync. Family jumps, looks at each other | he calls it to the house, not to you | slow arc, him in front, family behind him | his call comes back as an echo, crows fly up |
| 3 | 8.7 | "**क्यों?**", **धीरे** से, "**बाहर** वालों को लगे, **जगह** नहीं" | you step up, palm open on **क्यों**. He bends, hand beside his mouth, whispers with lip sync; your smile goes | on **बाहर** his eyes slip to the tree across the lane, then drop | steady push to his face | garden sounds die away, one low tone |
| 4 | 15.1 | पापा **हँसते** हैं, "**चोरों** से...", "**गाना** भी गा दूँ" | Papa slaps his belly and laughs, sings into the umbrella handle like a microphone on **गाना**. Sister claps, Mummy hides a smile, you laugh too | the landlord does not laugh | opens out to all four | big laugh, clapping |
| 5 | 19.6 | चाबी **गेट** से ही, अंदर एक **कदम** तक नहीं | he drops the keys into Papa's palm across the gate line on **पकड़ा**. Sister pulls him in by the finger; he snatches it back on **कदम**, frightened | his toes stop dead at the line | to the hands, then backs up the steps ahead of the family; the sun goes down behind them, **he stays small at the gate** | keys, his gasp, evening bells far away |
| 6 | 23.8 | पहली **शाम**, **बोलते** हो, सीढ़ियों से **उतरने** की आवाज़ | clock at seven. You stand on a trunk, hands cupped, and shout; Papa conducts, sister covers her ears laughing. On **तभी** all freeze, heads to the door | **four shadows stand in the light under the door.** On **उतरने** they go, one after another, the smallest last | in past them to you, then to the gap under the door | your shout as a long echo, then bare feet going down seven steps |
| 7 | 29.3 | **दरवाज़ा** खोलते हो, **कोई नहीं**, धूल में **चार** लोगों के निशान | you pull the bolt and open in one go (brave), look both ways (puzzled), look down (uneasy); the others crowd in behind | four sets of **bare** prints come up to the door and go away again: one big, two middle, one small | out through the door, over your shoulder, down to the dust on **धूल** | bolt, hinges, crickets stop |
| 8 | 34.2 | "हम भी तो **चार** हैं, **हमारे** ही होंगे!" | Papa counts heads on **चार**, sets his foot on the biggest print: it fits; he spreads his arms, proud. Mummy lets her breath go. Sister hops into the smallest. You look at your chappal, then at the bare toes in the dust | it fits too well | back to all four faces, then away down the path | relief: small laugh, music lets go |
| 9 | 36.9 | एक **इतवार**, **जाम** में ही **सात** बज जाते हैं | your cream Padmini car, bonnet to bumper in a jam: painted truck, auto, bikes, a cow. Mummy fans herself, sister blows a pinwheel, Papa leans on the horn. You see the dashboard clock turn to **7:00** and go stiff | marigolds and a fair balloon: a happy day out | out of the gate, up the lane, round the back of the car to its window; to the clock on **सात** | horns, engines, clock click cuts through |
| 10 | 41.4 | पापा **हँसते** हैं, "**एक दिन** नहीं बोला..." | you pull his sleeve and point; he waves it off, laughing with peanuts in his hand. The others laugh. You do not | past his shoulder, down the lane: **the one lit window of the house goes out** on **क्या** | drifts past him to the far house | laugh, then all horns drop away for a moment |
| 11 | 43.9 | अंदर **अँधेरा**, **ताला** वैसे ही लगा है | the car's headlights throw **four long shadows** up the black front of the house. You four step into the picture, chappals off at the door out of habit. Papa rattles the lock on **ताला**: shut. Everyone breathes out | five shadows for a moment, then four | back up the lane, up the path, up the steps, to the lock | engine off, wind, lock rattle |
| 12 | 48.0 | **चाबी** लगाते हैं, **तभी**, "**घर भरा हुआ है!**" | key goes in; on **तभी** his hand stops. The call comes from behind the door. Papa's grin stays a second too long, then falls. Sister grabs Mummy's saree | a line of light appears under the door, and **four pairs of feet are standing in it** | slow, close, from the key to four faces | silence, then the voice through wood; one hit |
| 13 | 52.0 | वो आवाज़ **तुम्हारी** है, पर तुम तो **बाहर** खड़े हो | the others turn to you, one by one, on **तुम्हारी**. You clap both hands over your mouth and shake your head: it was not me | on **बाहर**, through the bars: **the same orange shirt, the same curls, on the trunk, hands cupped, back to us.** Its head starts to turn. One lens of the glasses catches the light | your face, then along the wall to the window, and stops | heartbeat, a breath behind glass |
| 14 | 56.4 | **नीचे** भागते हो, **पीछे** धूल में वैसे ही **चार** निशान | all four run barefoot down the steps, screaming; Papa has your sister by the hand; the umbrella stand goes over. The chappals stay at the door | prints appear under your feet as you run: **the same four sets** | backs down the path ahead of you, then past you down to the dust on **पीछे** | screams, eight bare feet, stand crashing |
| 15 | 62.1 | वो सच में **तुम्हारे** ही हैं, अब **बाहर** वाले तुम हो | you set your foot into a print on **तुम्हारे**: it fits. Sister cries, Mummy holds her, Papa stares. On **बाहर** you all look up | the window is lit and warm. **Four shapes in it, one with its arms spread, laughing: Papa's pose** | down at the foot, then back until the four of you stand small before the house | Papa's laugh, muffled, from inside; Papa is silent |
| 16 | 65.5 | कुछ **दिन** बाद, उसी **गेट** पर, **नए परिवार** से कहता है | the sun comes up as the lens turns to the gate. The landlord opens it for four strangers seen from behind, eyes down, keys in hand, and draws breath to speak | under the tree across the lane: **four figures, and one has an orange shirt** | one turn with the light, push to him: frame 0 | birds, gate screech runs into frame 0 |

## Light and time
Late-afternoon gold (1-5) → sunset while the camera climbs the steps → warm bulb inside, blue dusk outside (6-8) → jam at dusk, brake lights and headlamps (9-10) → black house, headlights the only key light (11), then the torch and the line under the door (12-13) →
moonlight with one warm window (14-15) → sunrise during the turn (16), back to the light of frame 0. Faces stay readable on a phone throughout.

## Every effect finished (Standing Order 12)
Dust: puffs up under each foot, hangs, settles, print stays. Gate: swings, bangs, trembles. Peanuts: thrown up, caught, one rolls off the dashboard. Key: in the lock, keeps swinging after the hand lets go. Umbrella stand: falls, rolls, comes to rest against the bottom step and is still there in 15.

## Rooms and places are lived in (Standing Order 26)
Room: boxes half unpacked, wooden sofa with crochet cover, small TV on a trunk, wall clock, calendar, ceiling fan, steel pots in a crate, folded quilts, school bag. Verandah: cane chair, umbrella stand, shoe corner, old letter box. Garden: bougainvillea over the wall, tulsi pot, hand pump, washing line (empty in 1, your clothes on it in 8).

## Music and sound (after the picture is locked, when the user asks; Hindi rule 17)
Tension: 1 0.2 · 2 0.3 · 3 0.55 · 4 0.2 · 5 0.4 · 6 0.35, steps 0.7 · 7 0.6 · 8 0.3 · 9 0.35, clock 0.6 · 10 0.5 · 11 0.6 · 12 silence, hit 1.0 · 13 0.95 · 14 1.0 · 15 0.8 · 16 0.3.
**Hero sounds, each given a gap in the voice:** the bare feet on the steps (6), the voice behind the door (12), Papa's laugh from inside (15).

## Captions (Hindi rule 23, for the user to decide)
White for the story; pale blue for the feet on the steps and the dust (6, 7, 14); red for "घर भरा हुआ है!" from inside in 12 only, and for "बाहर वाले तुम हो" in 15. In 2 it stays white: it is still harmless.

## Checks before the picture board
Look test first (house, steps, dust, the family) for the user's view. Then short moving clips: the run up the steps with the lens backing ahead of them, the four barefoot running down, the figure in the window. People never glide (16), hands are the cards' own (15), nobody pops at a join,
frame 0 beside the last frame, lip sync on lines 2, 3, 4, 8, 10, `qa.mjs camera`, then `qa.mjs` on every beat.

## Known risks
- Four people in most beats: heads must not cover each other. Heights differ on purpose (Papa, Mummy, you, sister) and they stand on different steps.
- The prints must read at phone size: 1.6 times life size contrast, light from the side, lens within 2.5 m.
- The jam is the heaviest set: few detailed vehicles near, simple ones behind.
