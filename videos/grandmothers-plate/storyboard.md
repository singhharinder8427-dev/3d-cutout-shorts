# Storyboard v1: Grandmother's Plate (one camera, 15 beats, 55.1 s)

Voice: the user's take with only its silent gaps cut, as on Milk packet (33 cuts, no speed-up), 187 words, `words.json`. Film **55.1 s**. Music and horror sound: planned below, made after the picture is locked.

## The ideas that carry it
- **It starts and ends at the gap under that door.** Frame 0: a steel plate is sliding straight at the lens. Last frame: we have slipped out under the door and the same plate slides in. No join.
- **Dadi never looks at the room.** She sets the plate down and looks back over her shoulder, at the house. Nobody says it.
- **It is in the house from the first minute.** The viewer gets one glimpse per scene, always outside the room (list below). You never see it before beat 14.
- **The bolt is seen three times:** a bare wooden face where a bolt should be, the bolt hanging inside, then your own hand sliding it.
- **Dadi's map.** Beside her words is a charcoal plan of the haveli. A small black figure is drawn in every place except one: this room. That is the twist, readable with the sound off.

## It, one step at a time
1 its shadow crosses the plate, coming from the stairs, not from the door · 2 eight shadows on the yard wall behind seven people · 4 a long hand on the upper railing as the family leaves · 6 a shape sliding along the gallery over your sleeping head ·
8 long fingers leaving the top of the kitchen door frame · 9 the yard lantern goes out as if someone walked past it · 10 a hand on the stair post, then the top of a head · 14 fingers in the gap, one pale eye, a mouth with rice on its lips · 15 two long feet.
**Look:** very tall, bent under the ceilings, thin as a stick, soot-black, long arms, hollow belly: hungry, not bloody. Its voice is soft and polite. New design, not the woman of Milk packet.

## One world, one camera (Standing Orders 4b, 25, 26)
```
 UPSTAIRS (floor at 2.7 m)      stair top ====== north gallery, railing, pillars ======[DOOR] closed room: mat, water pot, blanket,
                                    |                                                   |      Dadi's writing and map on the wall
 YARD, open to the sky              | stairs        tulsi, hand pump, washing line      |
                                    |               charpai, takht with your books, lantern (east side)
                                    base
 SOUTH SIDE            [KITCHEN door]  chulha, tins, pots          [MAIN GATE, studded wood]
```
Old Rajasthani-style haveli: carved arches, faded wall paintings, brass, peeling lime plaster, a neem over the wall. Lived in: papad drying, a cycle, a cooler, school bags, a calendar, slippers in a row.

**Route (one line):** gap under the door → up with Dadi → down on the plate (night becomes morning under a shadow) → over her shoulder and the railing to the family in the yard → back along the gallery to you at the door → into the dark gap (day becomes evening) →
out over the railing, down to the yard → the main gate → its closing leaves (evening becomes night) → you asleep on the takht → after you into the kitchen → tins, pots, cat → your face → out, looking up at the door → up the stairs beside you → the length of the gallery →
round to look back at the stairs → backwards through the door ahead of you → the wall, the words, the map → you at the bolt → the gap → down the door, out underneath → the plate: frame 0.

**No cuts, fades or flashes.** Three jumps in time, each behind something real: a shadow, a dark gap, a closing gate. Paper test (`python3 route_check.py`): 54 landings, 40 m, fastest 3.2 m/s, fastest turn 217 degrees a second, no wall crossed,
height changes direction at most 3 times in 10 s, loop gap 0. It tests landings only; heads, faces and the real curve are tested once the scene exists (`tools/qa.mjs camera` must pass before any board).

## Cast (all new)
- **You:** about 20, curly hair, square black glasses, olive half-sweater over a white shirt, striped pyjama, blue-and-white rubber chappals. Easy-going → curious → sleepy → startled → amused → frozen → desperate → understanding → terror.
- **Dadi:** small, bent, silver bun, round spectacles, white cotton saree with a maroon border, glass bangles, a key ring at her waist. Fond, but always listening to the house.
- **The family (6):** father (moustache, kurta, waistcoat), mother (yellow saree), uncle (bald, loud, the joker), aunt (green saree), a girl of 8 with two plaits, a boy of 6. Morning clothes, then wedding clothes.
- **The cat:** fat, ginger, real cat anatomy (sculpted like `videos/cow-magnets/cow.js`). Smug in the morning, terrified at night.

## Beats
Bold words are where a move or action lands.

| # | Start | Words | Who does what, and what they feel | It | Camera, and the move into the next beat | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | हर रात दादी… **थाली** रखती हैं, और **सुबह** वो **खाली** मिलती है | **Frame 0: the plate is sliding at the lens, steam rising, bangles swinging.** It stops on **थाली** (2.0). Dadi straightens with her lantern and looks back at the house, uneasy, not at the door. She goes. On **सुबह** (3.2) a shadow covers the plate; on **खाली** (3.7) it lifts: licked bright, gold sunlight, the fat cat sniffing it | its shadow, from the stairs side | floor level, up with her, then looking down on the plate | steel on stone, bangles, a drone; one wet lick under the shadow; morning birds |
| 2 | 4.9 | **सब हँसते** हैं, "दादी, **बिल्ली मोटी** हो जाएगी!" | Dadi lifts the empty plate to the railing and does not smile. Down in the yard the uncle shouts the line, hands showing a huge belly on **मोटी**; father snorts tea, mother hides a laugh, aunt slaps his arm, the children puff their cheeks, the cat licks a paw | eight shadows on the wall, seven people | up with the plate, over her shoulder, over the railing | laughter, cups, pressure cooker |
| 3 | 7.2 | पर उस कमरे की **कुंडी बाहर नहीं**, **अंदर** लगी है | You, tea in hand, run a finger over the bare wood where a bolt should be on **बाहर नहीं** (8.6); it slips to the gap between the leaves. You put an eye to it on **अंदर** (9.4): a heavy iron bolt hanging inside. Curious, a small frown | - | back along the gallery to you, then past your cheek into the gap: black | laughter fades, iron creak, low note |
| 4 | 10.5 | एक रात सब **शादी** में जाते हैं, और तुम पढ़ाई के लिए **रुक** जाते हो | We back out of the black into orange evening. Below, the family crosses the yard in wedding clothes on **शादी** (11.1): girl twirling, uncle dancing with the boy, father hurrying all. On **रुक** (12.6) you stand among them with a book, shrugging, jealous | a long hand on the upper railing, drawn back | over the railing and down to the yard in one crane move | far shehnai, dhol, anklets |
| 5 | 13.2 | जाते हुए दादी कहती हैं, "**थाली** मत **भूलना**।" | Dadi turns back last, grips your wrist hard, points up on **थाली** (14.3); her lips say every word. Afraid. You nod, already looking at your page. The gate's two leaves swing shut | - | close on the two of you; the closing gate fills the picture and shuts out the light | the shehnai cut off by the gate |
| 6 | 15.3 | पर **आँख लग** जाती है, और **आधी रात** को रसोई में **बर्तन गिरते** हैं | You are asleep on your books on the takht, glasses crooked, mouth open. Stars, blue moonlight, one lantern. On **बर्तन** (18.3) a crash: a steel pot rolls out of the kitchen across the yard and spins to rest. You jerk up, hair on one side | a shape slides along the gallery above you on **आधी रात** | from the gate to you, then slowly wider until the gallery is over your head | crickets stop; crash, pot spinning down |
| 7 | 19.1 | तभी **थाली** याद आती है, और लगता है, **भूखी बिल्ली** होगी | You see the clean empty plate on your books, hand to forehead on **थाली** (19.5), guilty. Then a laugh at yourself on **बिल्ली** (21.5); you take the plate and go, clicking your tongue for the cat | - | with you across the yard, from behind | plate, your chappals, "tch tch" |
| 8 | 22.3 | पर रसोई में **हर डिब्बा खुला**, **हर पतीला चाटकर साफ़**, और **बिल्ली** खुद कोने में **काँप** रही है | Every tin on the shelf open, lids on the floor on **खुला** (24.3). A big pot, licked shining in long wide stripes on **चाटकर** (25.7). The smile leaves you. The cat, ears flat, fur on end, pressed into the corner on **काँप** (28.3): looking at the door above your head | long fingers let go of the top of the door frame behind you | in over your shoulder: shelf, pot, cat, then up to your face | lid still rocking, a drip, the cat's low growl, heartbeat starts |
| 9 | 29.0 | मतलब **उस कमरे** में जो भी रहता है, आज **भूखा** है! | You back out of the kitchen and look up at the dark door on **उस कमरे** (29.7): dread. You snatch the last roti from the basket onto the plate and run for the stairs on **भूखा** (31.7) | the yard lantern dies as if someone passed it | out with you, up to the door, round to the stairs | cloth brushing past, lantern hiss |
| 10 | 32.7 | **बची हुई रोटी** लेकर कमरे तक **भागते** हो, तभी **पीछे सीढ़ियों** पर **कदम** सुनाई देते हैं | The roti jumps on the plate as you climb; along the gallery on **भागते** (34.0). You kneel to set it down. On **पीछे** (34.7) you stop dead: not in front, behind. Step. Step. The plate tips, the roti rolls away down the gallery | on **कदम** (35.6) a long hand takes the stair post, then the top of a head rises | beside you up the stairs, down the gallery, then round to look back past your face | your breath, feet on stone; then slow heavy steps, wood groaning |
| 11 | 36.5 | घबराकर **दरवाज़ा धकेलते** हो, तो कमरा **खाली** है, और **दीवार** पर दादी ने लिखा है | You throw your shoulder at the door (37.7), stumble in, arms over your head, waiting. Nothing. On **खाली** (38.9) you lower them: a mat, a water pot, a folded blanket, moonlight from a high vent. Kept ready for someone. You turn to the wall on **दीवार** (39.7) | - | backwards through the door ahead of you, to a corner that shows the whole room, then to the wall | door boom, dust, then almost silence |
| 12 | 41.3 | "जिस रात **थाली** न रखो, **यहाँ छुप जाना**।" | Her charcoal writing in the moonlight. Your finger follows it, word by word with the voice; stops at **यहाँ** (43.3) | the slow steps reach the gallery | glides along the words | charcoal dust, one step at each pause |
| 13 | 44.1 | वो **इस कमरे** में **कभी था ही नहीं**, वो तो **घर** में है | The map. The small black figure on the stairs, in the kitchen, at the railing, beside the takht where you slept. On **इस कमरे** (44.5) your finger finds this room: empty, a circle round it. On **घर** (46.5) you turn your head to the open door: now you know | - | slides on from the words to the map, slow push, then with your eyes to the door | music thins to one held note |
| 14 | 47.2 | काँपते हाथों से **कुंडी** लगाते हो, और **बाहर** से कोई **धीरे** से पूछता है, "आज **थाली** नहीं रखी?" | You slam the leaves; shaking hands miss once, then the bolt goes home on **कुंडी** (48.2). You slide down with your back to the wall beside the door, hand over your mouth, tears. On **धीरे** (50.4) you do not even breathe | the light in the gap goes dark on **कोई**; fingers curl in; a pale eye far too high; rice on its lips, moving with its words | on the bolt, back to you and the gap together, slowly in to the gap | bolt; heartbeat, then that stops too; its soft voice, dry and close |
| 15 | 53.5 | अब **समझ आता** है, **क्यों** | Your eyes go to the floor, to the place where the plate should be. You understand | two long feet, standing there; they shift aside | down the door, out through the gap underneath; on **क्यों** (54.6) the plate slides in: **frame 0** | one bass swell that becomes the drone of frame 0 |

## Light and time
Night, blue with Dadi's lantern · gold morning · orange evening · midnight blue with one lantern, then none · moonlight from the vent inside the room. Your face stays readable on a phone; it stays dark until beat 14.

## Every effect finished (Standing Order 12)
Pot: falls, rolls, spins down, still lying there in beat 7. Tins: lids on the floor, one still rocking. Roti: jumps, rolls, is gone when we pass that spot at the end. Lantern: flickers, dies, smokes. Door: bangs, dust falls, dust hangs in the moonlight. Bolt: misses, scrapes, slides home.

## For people who watch twice
Dadi's look at the house; the shadow's direction; the eighth shadow; the hand on the railing; the cat looking up; the bed already made in a room where nobody lives.

## Music and sound (after the picture is locked; recorded sounds, Standing Orders 17 and 28)
Tension by beat: 1 0.35 · 2 0.1 · 3 0.35 · 4-5 0.2, gate 0.45 · 6 0.3, crash 0.75 · 7 0.35 · 8 0.55 rising to 0.75 · 9 0.8 · 10 0.9 · 11 1.0, then 0.4 · 12 0.4 · 13 0.6 · 14 bolt 0.9, silence, then 0.95 · 15 swell into frame 0.
Hero sounds: the crash, the steps on the stairs, the bolt.

## Checks before the picture board
First as short tests: the cat (front, back, side), the climb up the stairs with planted feet, the exit under the door. Then stills at 0, 1, 2, 3 and 4 s, last frame beside frame 0, every join in pairs, hands in front of what they hold, lips on beats 2, 5 and 14, `tools/qa.mjs` on every beat and `tools/qa.mjs camera`.
Captions: white (the coloured ones belong to the Manali series). Techniques: those of The Second Lamp (displacement, procedural textures, ambient occlusion, particles, bloom).
