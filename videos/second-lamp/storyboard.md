# Storyboard v2: The Second Lamp (one camera, 14 beats, 52.2 s)

Voice: the user's own take (25 Dec 2026), untouched, 174 words, `words.json`. Film **52.2 s**. Look: the locked Indian horror style of `videos/milk-packet/` (Standing Orders 15-19).

## The ideas that carry it
- **The lamp is the clock.** Frame 0: its flame is being blown flat. Last frame: it goes out as the bolt slides shut. The film loops.
- **He is a copy of your father with five wrong things**, shown one step at a time and never all explained:
  1. his shadow reaches the door before the knock; 2. no scooter; 3. **his wet footprints point the wrong way** (towards the door while he walks in; never said);
  4. his shadow on the wall leans against the light (never said); 5. frost grows on the glass he holds.
- **You never see it until line 12.** The viewer sees 3 and 4 while you are busy explaining things away.
- **The real father is only a voice**, and one small headlamp stuck far down the lane, seen through the kitchen window.

## One world, one camera (Standing Orders 4b)
```
   z                LANE, fog, a street lamp ............................ the scooter headlamp, far (x = 6+)
   2         neem tree        tulsi                                        |
   0   ==[barred window]=[lamp niche]=[ FRONT DOOR, bolt ]=====            |
       |  charpai        photo of mother            bucket, lota   |       |
       |  DARK CORNER: his chair                                   |       |
  -3.6 |====================[ kitchen doorway ]====================|       |
       |        steel shelf      stove, tawa, phone        side window ----+
  -6   =============================================================
```
**Route (one line):** the flame → you → down the lane → mother's photo through the open door → back to the flame → in with you → the door opens on him → past his shoulder to the lane → backing in ahead of him →
down to his footprints → the dark corner → the two hands and the glass → ahead of you to the stove → the phone → out of the side window to the headlamp → back to the doorway, where he stands →
beside him to the front door → the bolt → your fall → **out through the window bars** → the flame: frame 0.

Paper test (`python3 route_check.py`): 32 landings, 19.8 m, fastest 1.8 m/s, fastest turn 238 degrees a second, no wall crossed, first and last frame in the same place. It checks landings only:
the real curve, cut heads and nearness to faces are tested once the scene exists.

## Cast
- **You:** a boy of about 17, side-parted hair, faded blue kurta-pyjama. Sleepy worry → practical → relieved → mild puzzle → uneasy → talking himself round → caught → frozen → terrified → faints.
- **He (not father):** cream kurta, grey-flecked moustache, gamchha on the shoulder, chappals. Warm and ordinary at first; **he hardly blinks and the smile never changes size.** No blood, no monster face.
- **Mother:** only a framed photo with a fresh flower, inside the door.
- **Real father:** not seen. His two lines are heard through the phone.

## Beats
Bold words are where a move or action lands.

| # | Start | Words | You: prompt → action → feeling | Him: what is wrong | Camera and move into the next beat | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 | दीया **बुझ** जाता है, **पापा** नहीं आए | **Frame 0: the flame is lying flat and you are already diving to cup it.** It dies on **बुझ**; smoke curls. You look down the lane on **पापा** (worried) | - | very close on the flame, back to you, swing to the empty lane | gust, flame flutter, drone begins |
| 2 | 4.2 | माँ **कह गई थी**, **मत जलाना** | matchbox in your fist; you look in at her photo, bite your lip, lower the match (torn) | far down the lane one pair of wet feet steps into the street light, and is gone | through the open door to the photo on **कह**, back to the matchbox | two bangle chimes, wind |
| 3 | 8.2 | घना **अँधेरा**, **जला** देते हो, **दस्तक** | you peer into black on **अँधेरा**, strike on **जला**, smile, step in and shut the door; jump at the knock | as the flame rises, **his shadow is already climbing the wall**, then the knock | into the flame, then in with you; stop facing the door | match, flame rush, three slow knocks |
| 4 | 14.4 | **खोलते** हो, पापा **मुस्कुरा** रहे हैं | open; shoulders drop, big grin (relief) | on the step, lit from below by the lamp, smiling, no blink | round your shoulder to him | door creak |
| 5 | 17.0 | **स्कूटर** की आवाज़ नहीं, **पेट्रोल** | lean past him to look; a small shrug (sure of an easy answer) | does not turn to look; only his eyes follow you | past his shoulder to the empty lane, no scooter | a horn that should be there is not; night insects stop |
| 6 | 20.6 | **अंदर** आते हैं, "**खाना** लगा दे" | step aside, bolt the door behind him (content) | walks in with real steps; mouth says the line | backs into the room ahead of him | wet slow footsteps, his voice |
| 7 | 23.4 | **हाथ-मुँह** धोते हैं, **अँधेरे कोने** में | point at the bucket, lota held out; brows come together (puzzled) | passes the bucket without looking, sits in the dark corner; **prints point the wrong way**; wall shadow leans toward the lamp | down to the prints on **पर**, along them to the chair | chair creak, one drip, low tone |
| 8 | 27.7 | हाथ **बर्फ़** जैसा **ठंडा**, बाहर ठंड | hand him a steel glass; jerk back on **बर्फ़**, rub fingers, nod to yourself (talking yourself round) | his black hand closes over yours; frost spreads on the glass; your breath fogs, **his does not** | very close on the hands, up to both faces | ice crackle, sting |
| 9 | 32.1 | रोटी, **फ़ोन**, "**पापा**" | flip a roti, hum; freeze on the ring; read the screen; the colour drains | behind, soft focus: **his head turns further than a neck allows** | ahead of you to the stove, push into the phone on **पापा** | tawa hiss, ringtone, heartbeat starts |
| 10 | 37.0 | "**स्कूटर** खराब, एक **घंटा**" | phone to ear, mouth open, eyes go to the window (cannot take it in) | - | out of the side window to the small headlamp far away on **स्कूटर** | phone voice, far kick-starts, heartbeat faster |
| 11 | 40.2 | "**दीया** बुझ जाए, तो **जलाना मत**" | eyes slide to your matchbox on the counter, then to the doorway (understands: you let it in) | chair behind you creaks; the dark corner is **empty** | slow push to your eyes | music drops to silence, chair creak |
| 12 | 43.0 | धीरे से **पलटते** हो, **वही आदमी** | turn slowly on **पलटते**; hair rises, `horror` | fills the doorway, head tipped, same smile, taller | turns with you; he is revealed on **आदमी** | hit, breath |
| 13 | 47.0 | "अब उसे **बाहर** ही रहने दे" | back into the steel shelf, pots crash, hands up (terror) | walks **backwards** to the front door, never looking where he goes; mouth says the line | beside him all the way to the door | pots, his voice doubled low, panting |
| 14 | 49.8 | **कुंडी** लगा देता है, और **तभी** | knees give, you fall **in real 3D** (faint) | slides the bolt on **कुंडी**, looking at you | follow the fall, then out through the window bars to the lamp: flame flattens on **तभी** = frame 0 | bolt, body thud, gust into frame 0 |

## Light and time
One night, no jumps. Blue moonlight outside, **the lamp is the warm key light** at the door (its shadows fall away from it, except his). Inside, one dim bulb and the dark corner. Kitchen: stove flame and the phone's cold light on your face.
When the lamp is out (beat 1-2) the door goes blue; when you light it the warmth comes back. Faces stay readable on a phone.

## Every effect finished (Standing Order 12)
Match: flare → steady flame → burnt stick dropped. Flame out: flat → smoke → red wick. Footprints: stamp → shine → still there in beat 13. Frost: spreads → glass stuck to your fingers → glass rolls on the floor.
Roti: puffs → starts to burn → smokes while you stare. Pots: fall → bounce → roll to rest.

## For people who watch twice
The wrong-way footprints; the shadow that leans wrong; feet in the lane in beat 2; his breath that never fogs; the chair already empty before you turn.

## Music and sound (added after the picture is locked; recorded sounds, Standing Order 17)
Tension 0-1 by beat: 1 0.3 · 2 0.25 · 3 0.4, knock 0.6 · 4-6 0.3 (false calm) · 7 0.45 · 8 0.65 · 9 0.5, ring 0.75 · 10 0.8 · 11 silence · 12 1.0, one hit · 13 0.95 · 14 0.9, thud, then the gust of frame 0.

## Checks before the picture board
Short moving clips first: **your 3D fall** (Standing Order 20, `videos/manali-tent-1/people3d.js`; hardest), him walking backwards, the exit through the window bars. Then stills at 0-4 s,
last frame beside frame 0, every hand in front of what it holds, lip sync on lines 6 and 13, `tools/qa.mjs` on every beat.

## Proposals for the user
- Captions in colour by fear: white, yellow from the knock, red from the phone call.
- The phone filter on the real father's two lines.

## Change after approval (user, 25 Dec 2026): village, all new
Story and beats stay. New: a village mud house with a clay-tile roof and painted border, a peepal (fractal), matka and charpai. **You:** mustard checked shirt, quiff, teal rubber chappals.
**He:** green kurta, side-parted hair, walrus moustache, cloth on the shoulder, tan leather juttis. (This replaces the Cast clothes and the floor plan's neem and bucket.)
Techniques: displacement on mud and ground, recursive peepal, code-made textures, ambient occlusion baked into walls and ground, fireflies, embers and stars, emissive flame, window and moon with bloom. Code: `village.js`.
