# Storyboard v1: The Elevator That Fell 75 Floors (51.8 s, one camera, 13 beats)

Voice: `vo.wav` (the user's take of 23 Dec 2026, 59.9 s; 24 gaps cut to about 0.13 s, **no speed-up**, 51.4 s, -16.0 LUFS, peak -1.7 dB). All 168 words match `script.txt` (the take says "July 28th", so the caption does too).
Last word ends 50.94 s; film 51.84 s. Voice only: no music or effects unless the user asks.

## The idea that carries it
- **You ARE the elevator girl.** Until 19 s the lens is her eyes: white gloves on the lever, people leaning over you, your own scream seen only as a blur in the brass wall.
- **Then time stops.** The car hangs in mid-air and we float out of it. On her name we come back and **see her face for the first time**. Time starts again at 32 s.
- **The gloved hand on the lever** opens the film in fog and closes it in sunshine, same framing: the film loops.

## One world, one camera (Standing Orders §4b)
```
        fog, bomber                      80th floor (y 40): lobby with window wall, two elevators side by side
   street wall z=9 |  engine hole   ->   shaft A: her own car (no. 6)   |  shaft B: the car that falls
   street y=0      |  lobby doors   ->   lobby y=0
   hospital z=24   |  freight ramp  ->   basement y=-5: spring pit, messenger boy with his bike
```
**Camera route (one line):** at the lever → **thrown out** onto the lobby floor → wheeled **into the other car**, doors shut → up through the roof hatch → **down with the car** → time stops: out of the gate, up the shaft, **out through the
engine's hole** → the tower in fog → back in to her face → out again as the smoke runs backwards → **behind the torn-off engine** through the wall and the cables → down the empty shaft beside her car → **under it**, on to the basement →
bike pump → spring pit → round a pillar → her stretcher → **up the ramp** to the street → hospital door → across with her into the lobby → car no. 6 → **all the way up** → the lever (frame 0).

**No hard cuts, fades or flashes.** Tested with `route_check.py`: 78 landings, 249 m, fastest 24.2 m/s, fastest turn under 260 degrees a second, no wall crossed, no still stretch.
**How 75 floors fit:** the set is 45 m tall. While the car falls, the shaft walls run past it on a loop, so the floor numbers and lamps really race by.

## Cast
- **Betty Lou Oliver**, 20: dark 1940s curls, burgundy uniform with brass buttons, pillbox cap, white gloves. Real person: **no invented words, no lip sync, no jokes about her.**
- **Two first-aid workers:** he is big and gentle with a mustache, she is small, bossy and quick. **Man with a coffee**, **typist**: both run clear and are seen safe later.
- **Messenger boy** with a bicycle in the basement: the one funny character. **Two rescuers** with cutters. **Nurse**, **taxi driver**, **new elevator man** in December.
- **No victims, no blood.** Fourteen people died. The pilot is not shown; the bomber is a shape in fog. Injuries are told with a collar, a back board and a strap.

## Beats

| # | Lands on (time) | Line | Prompt → action → result (what each person feels) | Camera and move into the next beat | Possible sound |
|---|---|---|---|---|---|
| 1 | "You're" (0.00) | You're running an elevator on the 80th floor when a bomber smashes into your building. | **Frame 0: your white glove is already pulling the brass lever, the needle swings to 80, the gate rattles open.** The man with the coffee steps up, smiling, and stops on "when" (2.66). Behind him two propellers grow out of the fog on "bomber" (3.16). On "smashes" (3.48) the window wall bursts, he dives aside, the typist runs, papers and glass fly at us (man: friendly, puzzled, terror) | forward to the gate, then **blown back** | engine roar, blast |
| 2 | "The" (5.14) | The impact throws you out, burned, but alive. | The car bucks and flings us out on "throws" (5.60); the lobby spins once and we land on the carpet on "out" (6.32), the empty car smoking behind us. Your sleeve is on fire on "burned" (6.84); a big hand pats it out, smoke curls up. Your fingers open and close on "alive" (7.38) (man helper: scared, then lets his breath go) | one tumble to the floor, up to the faces | thud, patting, ringing ears |
| 3 | "Rescuers" (8.08) | Rescuers rush you into another elevator, and the doors close. | Two worried faces over us. The stretcher runs on "rush" (8.42), ceiling lamps streak by; she kicks a chair out of the way. We roll in backwards on "elevator" (9.52). He tries to smile, she wipes her eyes with her cap; the doors shut on them on "close" (10.46) (he: brave face; she: crying, waves) | **backwards into car B** | wheels, doors |
| 4 | "You're" (11.12) | You're safe. | Quiet and warm. Your scorched glove sinks onto the blanket on "safe" (11.26). The needle taps down from 80 | slow push to the needle | soft hum, one ding |
| 5 | "Then" (11.62) | Then all six cables snap! | A twang: the lamp shakes. We go up through the roof hatch on "all" (11.74). Six frayed cables, glowing at the tears: they go **one by one, faster and faster, from "six" (12.04)**, the last on "snap" (13.00), and lash up into the dark | **up through the hatch**, dropped back in | five pings, one crack |
| 6 | "You" (13.94) | You drop 75 floors, yelling and pounding on the floor, and the emergency brake is gone. | The floor falls away on "drop" (14.02): cap, shoe, blanket and a coin float up. The needle spins past 75 (14.22); floor numbers streak past the gate on "floors" (15.08). In the brass wall your own blurred reflection screams on "yelling" (15.90). Both gloves hammer the floor on "pounding" (16.54). The brake jaws snap at the rail on "brake" (18.16), and the torn brake cable whips past them on "gone" (18.70) (you: pure panic) | needle, gate, brass wall, floor, brake: a move on each word | howling air, scream, fists |
| 7 | "This" (19.16) | This really happened, on July 28th, 1945, in the Empire State Building. | **Time stops.** The coin hangs turning in the air. We slide out of the gate and up the shaft on "happened" (19.84), out through the ragged hole. A calendar page drifts in the smoke: **SAT 28 JULY** on "July" (20.56), **1945** on "1945" (21.50). We fly past it, turn, and the tower stands in the fog on "Empire State" (22.76), smoke hanging from its side; far below, tiny people point up, frozen mid-shout | up, out, and **round to the tower** | everything cuts to a hush |
| 8 | "Betty" (24.10) | Betty Lou Oliver was 20, and it was her last day at work. | Back in through the hole and down to the car. **Her face at last** by "20" (25.08): mid-scream, curls floating, tears hanging beside her cheeks. Next to her a packed bag has burst open: a photo of a young sailor and a card, LAST DAY! GOOD LUCK, on "last day" (26.24) (she: terror; her eyes creep to the photo) | in to her face, slides to the photo | hush, a heartbeat |
| 9 | "You" (27.04) | You see, the bomber got lost in fog, and one of its engines tore through the elevator shafts. | Smoke pours backwards into the hole, bricks fly home and **time runs back** on "see" (27.30). The bomber, a grey shape, weaves between towers that loom out of the fog on "lost" (28.06). One engine flies free on "engines" (29.68), propeller still turning. We chase it: through brick on "tore" (30.10), through both shafts on "through" (30.50), shaving her cables to threads on "elevator shafts" (31.06) | out, turns with the engine, **follows it in**, drops down shaft A | muffled propellers, crunch, twang |
| 10 | "But" (32.04) | But her car fits so tightly that the air underneath pushes back, like a bike pump with your thumb over the end. | **Time starts again.** From the empty shaft we see the car from the side: a finger's width of gap on "fits" (32.50), sparks on "tightly" (33.10). We pass below it: dust and paper squash into a cushion on "air" (33.92), and the car slows on "pushes" (34.56). In the basement the messenger boy pumps his tire on "bike" (36.14), thumb over the end on "thumb" (36.98): the handle springs back and he falls into his basket (boy: tongue out, cross-eyed effort, shock) | alongside, **under it, down ahead of it** | wind to a whistle; pffft, boing |
| 11 | "And" (37.92) | And at the bottom, the broken cables pile up like a giant spring. | The boy looks at the shaft, jaw dropping, on "bottom" (38.18). Cables rain into the pit on "cables" (39.06), loop on loop on "pile" (39.58), until the coil stands taller than he is on "spring" (40.84). A shadow grows over it; he runs, screaming (boy: curious, stunned, panic) | low push to the coil | heavy steel slithering |
| 12 | "She" (41.64) | She hits the basement, breaks her neck, back and pelvis, and lives! | The car lands on "hits" (41.78): the coil crushes flat, throws it up once, dust rolls over us. We go round a pillar, and rescuers have already cut the side open, edges still glowing. Collar on "neck" (42.90), board on "back" (43.34), strap on "pelvis" (43.72). Her eyes open and her glove closes round the rescuer's thumb on "lives" (44.58) (rescuers: grim, then roar with joy; boy: sobs into his cap) | **round the pillar** to her face | boom, cutter, one breath, cheers |
| 13 | "Four" (45.16) | Four months later, she leaves the hospital on crutches, goes straight back, and rides the elevator all the way to the top. | We follow the ramp up into clear winter light: bare trees, first snow. HOSPITAL door on "hospital" (46.48); she swings out on "crutches" (47.00), sailor's photo in her coat. The nurse waves at a taxi; she goes past it on "straight" (47.70). Taxi passes; she comes out from behind it at the tower door on "back" (48.10). The new elevator man gapes and offers the gate. She takes **his lever** on "rides" (48.70). Floors stream down, past fresh bricks at the mended hole, on "all the way" (49.66). On "top" (50.72) the gate opens: blue sky, the whole city, her glove on the lever (she: jaw set, then the first smile; nurse: scolds, then cries; driver: takes his cap off) | up the ramp, ahead of her, into car 6, **up with her into frame 0** | street, crutches, gate, wind |

## Every effect finished (§12)
Sleeve fire: burns → patted out → smoke, scorched glove to the end. Glass: bursts → scatters → crunches under the stretcher. Cables: snap → lash → fall → become the spring. Dust: blast → rolls → settles on the boy. Hole: torn → smokes → mended bricks in December.

## Checks planned before the board
- Stills at 0, 1, 2, 3 and 4 s. Frame 51.84 beside frame 0. Every join in pairs of frames; `pops()` on every person.
- **Build and test first:** the two gloves (they carry 19 seconds), then the falling car with its running walls, then her face in stopped time. New to the kit: gloves seen from her own eyes, the brass reflection, stopped and backward time.
- Stopped time is never a still picture: the camera keeps moving and small things drift.
- Hardest stretches: 13 (six places in 5.8 s; crutches need real steps) and the turn at 26.5-27.3 s.

## What is true and what is staging
True (`sources.md`): date, floor, her age, thrown out, burned, first-aid workers, second car, six cables, no brake, yelling and pounding on the floor, air and cables as the likely reasons, injuries, about four months, crutches, the ride to the top.
**Disputed:** whether it was a second car or her own. Say so in the publish notes. **Staging:** glove on fire, the photo and card, the boy and his pump, the faces of the helpers, the street hospital, the taxi, the short distances, taking the lever herself.
