# Storyboard v1: Two Knocks (one camera, 14 beats, 54.7 s)

Voice: the user's own take (26 Dec 2026), 177 words, every word matches `script.txt`. Only silent gaps were trimmed (59.3 s to 54.7 s), no speed-up; the pauses round the knocks are kept long on purpose. Untouched take: `take_original.wav`.
Look: Indian horror quality of the approved films, but a new place and new people (Standing Order 25).

## The ideas that carry it
- **The knock is the clock.** Frame 0: your fist is already on its way to the wall. Last frame: the same fist, the same place. The film loops with no join.
- **Two knocks are sweet first and terrible later.** Same gesture, three times: you to Sonu, you to an empty room, *it* to you.
- **The viewer knows more than you.** While you think Sonu is holding his breath, the camera looks through the ventilator: his room is empty and packed up. You never see that.
- **The bed is the hiding place in every shot,** and nobody looks: its hanging bedsheet stirs each time an "answer" comes.
- **A match at the end:** its small grey fist low on the wall, then up the wall to your fist. Now you know who has been playing.

## One world, one camera (Standing Order 4b)
```
        SONU'S ROOM (dark, packed up): rolled mattresses, bare cot, covered TV, STILL FAN
   z=0  ======[ thin wall, chalk drawing; ventilator high up, two slats missing ]======
        kitchen end      | YOUR BED (trunks and a dark gap under it, sheet hanging) |
        stove, steel     |    you sit here, shoulder to the wall                     |  almirah, school bag
        MOTHER'S MAT, she faces away     ceiling fan, turning
   z=3  ======[ grille window: chawl gallery, washing, city lights ]====[ front door ]===
   x = -3                                0                                      +2
```
**Route (one line):** your fist → round you to see who you are → the chalk drawing → down the low part of the wall → across the room to your mother → back to your hand → your grin → your ear on the wall → up the wall to the ventilator →
through it, a look into Sonu's empty room → back out and down to you → your fist → the silence → **down the side of the bed** → the gap → your feet flying up → past you to your sleeping mother → **into the gap, its face** → up the wall to your fist: frame 0.

Paper test (`python3 route_check.py`, the real curve sampled 30 times a second): 35 landings, 18.7 m, fastest 1.4 m/s at 46.8 s, fastest turn 80 deg/s at 46.5 s, nearest your face 0.56 m at 54.7 s; height changes direction 4 times = 0.7 per 10 s (max 3); tilt 12 = 2.2 per 10 s (max 7); no problems found.
It does not test faces crossed by props or people; that needs the built scene.

## Cast (all new)
- **You:** a boy of about ten. Round face, thick oiled hair combed flat with a side parting and a cowlick, white banian, striped shorts, black thread with a small taveez. Barefoot, sweaty.
- **Mother:** mustard cotton saree, long plait, green glass bangles. Asleep on a mat with a solid 3D body (Standing Order 20). Tired, kind, not scared.
- **Sonu:** only the chalk drawing: two stick boys with a wall between them.
- **It:** not a dead child, a thing that copies one. Boy-sized, grey, far too long fingers with one joint too many, a wide still smile, chalk dust on its knuckles. No blood.

## Beats
Bold words are where a move or action lands.

| # | Start | Words | You: prompt → action → feeling | It, or what is wrong | Camera and move into the next beat | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | **दो बार खटखटाते** हो, उधर से **जवाब** | **Frame 0: your fist is flying at the wall.** It hits twice on **दो बार खटखटाते**, lime dust jumps. You wait, chin up; grin on **जवाब** (cheeky, happy) | the bedsheet's hem stirs on **जवाब** | off the fist, half round you | two dry knocks, two answers, ceiling fan |
| 2 | 4.8 | **सोनू** है, "**गुड नाइट**" | pat the chalk drawing, whisper "good night" to the wall, yawn (cosy) | low in the drawing, half behind the pillow, **a third figure in another hand** (never said) | push to the drawing on **सोनू**, back to your face | far train, a neighbour's radio |
| 3 | 8.2 | बस थोड़ा **नीचे** से, **ज़मीन** पर | you tip your head, eyes slide down the wall on **नीचे**; a shrug, then cheek on your hands to show "asleep on the floor" on **सोया** (puzzled, then sure) | dust trickles from the wall just above the mattress, **far lower than a boy sitting next door would knock** | tilts down the wall on **नीचे**, back up to you | two knocks, duller, closer |
| 4 | 12.8 | **माँ** कहती है, "**किसे** खटखटा रहा है? ... **गाँव** चले गए" | out of the picture; the bed creaks once, then nothing moves on **गाँव** (listening) | she speaks with her eyes shut, one bangled hand flaps at you on **किसे**, drops, she is asleep again (sleepy, cross); her lips say the line | swings across the room to her, slow push | her voice, bangles, radio fades out |
| 5 | 17.7 | **हाथ** ... **रुक** जाता है | your open hand still on the wall; fingers curl off it one by one; smile slides away on **रुक** (cold) | - | back to your hand on **हाथ** | low note, first heartbeat |
| 6 | 19.6 | सोनू **ज़रूर यहीं**, **डराने** में मज़ा | breath out, a laugh; wag a finger at the wall on **ज़रूर**, make claws and a ghost face on **डराने** (relieved, teasing) | behind your claws, your wall shadow has longer fingers than you for a moment | eases round, close on the ghost face | small laugh, heartbeat hides |
| 7 | 24.2 | दीवार से **कान**, **पंखा** सुनाई | shuffle up, press your ear and both palms to the wall on **कान**; eyes roll up, listening (curious) | your own fan's shadow sweeps your face | in to your ear, then up the wall on **पंखा** | your fan drops away, wall hum |
| 8 | 28.8 | इतनी **गर्मी**, आज पंखा **बंद** है | out of the picture, below | **through the ventilator:** moonlit, packed up, nobody at the wall; the fan hangs dead still on **बंद** | through the gap, a breath, back out and down | everything stops: near silence |
| 9 | 31.9 | **साँस** रोककर, **एक बार और** | puff your cheeks and hold your breath to copy him on **साँस**; smile not quite holding; knock twice on **खटखटाते** (daring, less sure) | the hem of the sheet hangs perfectly still | down to your cheeks, in to the fist | held breath, two loud knocks |
| 10 | 36.9 | दीवार से **कोई जवाब नहीं** | ear to the wall; frown; sweat runs down your temple; lips part on **नहीं** (uneasy) | nothing at all | the slowest push of the film | silence, one drip, heartbeat |
| 11 | 39.4 | **जवाब** आता है, **पलंग** के **नीचे** से | in the gap before the line **the bed jumps twice under you**; you look at the wall, then slowly down between your knees on **पलंग** (`dread`) | water in the steel glass rings; on **नीचे** the gap, black | sinks down the side of the bed, lands on the gap on **नीचे** | KNOCK KNOCK on wood, then the hit |
| 12 | 42.9 | **पहली बार** भी, **यहीं** से | above, only your toes curl over the edge (frozen) | between the trunks, low on the wall: **dozens of small chalky knuckle marks**; on **यहीं** long fingers slide back out of the light | creeps in to the marks | the first two knocks again, now clear |
| 13 | 45.5 | **पैर** ऊपर, **माँ** को, **आवाज़ नहीं** | feet fly up on **पैर**; knees to chin; arm out to her on **माँ**; mouth wide, nothing comes on **नहीं** (`shriek` shape, silent; tears) | fingers close on the air where your ankle was | up with your feet, past your shoulder: she sleeps on, back to us | cloth snap, one gasp, then no sound from you at all |
| 14 | 49.4 | **फुसफुसाता** है, "सोनू गया... मेरे साथ **खेल**," और **तब से** | above, unseen: sobbing breath | a trunk slides aside by itself; two points of light; **its face comes into the light sideways on "सोनू"**, lips say every word, smile grows on **खेल**; its fist draws back at the low wall | in to its face, then **from its fist up the wall to your fist** on **तब से** = frame 0 | trunk scrape, whisper close to the ear, music cut dead on the knock |

## Feelings, in one line
You: happy → cosy → puzzled → cold → teasing → curious → daring → uneasy → dread → terror without a voice. In the loop you are smiling again, and that is the worst part.

## Light and time
One hot night, no jumps. **Key light:** a warm bulb from the gallery through the grille window, crossed by the turning fan's shadow. A small green night bulb glows over the kitchen end. Moonlight only in Sonu's room.
Under the bed: black, lit from below by a sliver from the floor. Faces stay readable on a phone.

## Lived-in rooms (Standing Order 26)
**Yours:** stove and steel dabbas, water drum, god shelf with a tiny diya, clothes line, calendar, school bag, cricket bat, TV under a crochet cover, stacked quilts, almirah, washing in the gallery.
**Sonu's:** the same room, put away: rolled mattresses tied with rope, covered TV, upturned pots, one forgotten marble on the floor.

## Every effect finished (Standing Order 12)
Knock: lime dust jumps → drifts → a pale smudge on your knuckles, still there in beat 9. Bed jump: glass rings → water spills → drips off the ledge. Trunk: scrapes → stops → leaves a clean track in the dust.

## Sound (recorded, after the picture is locked)
**Hero sound: the knocks** (Standing Order 28), each pair in a gap between words and measured on its own. Wall knocks are thin and dry; bed knocks are deep and wooden, so an ear can tell before the eye does.
Tension: 1-2 0.2 · 3 0.35 · 4 0.5 · 5 0.6 · 6 0.35 (false calm) · 7 0.45 · 8 0.7 · 9 0.6 · 10 near silence · 11 1.0 · 12 0.8 · 13 0.95 · 14 0.9, cut dead.

## Checks before the picture board
Short tests first: its face and hands under the bed (hardest), your knees-up move, the climb through the ventilator, the last fist against frame 0. Then stills at 0-4 s, `qa.mjs camera`, every beat in `qa.mjs`, lip sync in lines 4 and 14.

## Proposal for the user
Captions white, turning red only for its whisper in beat 14.
