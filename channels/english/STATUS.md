# English channel (Story Not Heard): what is done, what is running

Only English videos. Update after every English Short. Moved here from `START_HERE.md` on 26 Dec 2026.

## The channel
**Story Not Heard**, @storynotheard, "True stories you missed." (was "Blob the Brilliant"). Logo: a blue mystery book wearing headphones on coral.
The channel has **no mascot: never put a character in the branding.** Files, colours and the about text are in `brand/README.md`. Use this name in publish notes and end cards.

**New people since 30 Dec 2026 (rule E10):** every new film uses the locked style in `kit/english/`. First used in batch english-2 (five films, below). What it can and cannot do yet: its README.

## The next 10 films: the test of the report (rule E13, 2 Jan 2027)
Every film follows the first 20 seconds of E11. **No like button: the user dropped it on 2 Jan 2027 (E12).** The subscribe button of the report's test uses the same sign: ask the user before using it. Take the first free slot, write the film's name in it, and put the slot's plan in `results.csv` with the numbers 48 hours after the upload.
| Slot | Topic | Last gag | Subscribe button | Film |
|---|---|---|---|---|
| 1 | strange trick | short | yes | |
| 2 | strange trick | usual | no | |
| 3 | strange trick | short | no | |
| 4 | other | usual | yes | |
| 5 | strange trick | usual | yes | |
| 6 | strange trick | short | no | |
| 7 | other | short | yes | |
| 8 | strange trick | usual | no | |
| 9 | strange trick | usual | yes | |
| 10 | other | short | no | |

The button has been tested by numbers only (`node kit/ask.test.mjs`); **the user has not seen it yet.** Show it on the first film's board.

## Being made in other chats: do not touch (Standing Order 30)
Each belongs to the chat that is making it. Do not open its folder, use its notes or report on it, unless the user started this chat for that video. Its progress is in its own folder, not here.
- Why Ski Towns Fired Cannons at Mountains: `videos/avalanche-cannon/`, listed 26 Dec 2026
- Why Farmers Put Glasses on Chickens: `videos/chicken-glasses/`, listed 26 Dec 2026

## Open points on finished films
**YouTube, "Why Farmers Freeze Their Own Fruit", first 16 hours (26 Dec):** 25.1K views (typical for the channel: about 1.7K), 79.6% stayed to watch, average view 1:01 of 1:10, 677 likes, 1 share, +13 subscribers. The user: "its mind blowing". Retention graph still to come: ask for it. Details in `NOTES.md` in this folder.

**New English Short (user, 26 Dec):** "double down" on the frozen fruit style. Seven ideas researched; recommended: **"Why Farmers Blow-Dry Their Cherries"** (`videos/cherry-helicopter/`, script and sources). **Length: like frozen fruit, about 69 s (user, 26 Dec).** Script APPROVED 26 Dec (STOP 2). Voice in (74.5 s film); storyboard v1 APPROVED (STOP 3, test pictures allowed). Board APPROVED (STOP 4, cloud); rendered in full (74.5 s, 77 MB) with sound effects and no music (`sound.py`); film in `videos/cherry-helicopter/final/`, title and description in `publish.md`. **Final verdict (26 Dec): "all the details everything was fine brilliant, the sound effects were also on point, I don't feel any flaw in camera motion ... the rest is perfect". One flaw: the helicopter and its wind cannot be heard when it arrives (Standing Order 28). PROJECT CLOSED: do not re-render or change anything.** Read its `BUILD.md`. Eleven render techniques asked for by the user (`DIRECTOR_NOTES.md`, `kit/gfx.js`). The user wants final files light: enough for YouTube, not heavy.

**"The Elevator That Fell 75 Floors"** (`videos/elevator-fall/`, 23 Dec 2026): 51.8 s, 13 beats, final video rendered on the cloud; music and effects added on request (`audio.json`). **Verdict not given yet: ask.** See its `approved.md`.

## The last Shorts: batch english-2, five films in the new character style (30 Dec 2026)
Made side by side by the Inspector Engine; topics picked by the user from a list of ideas shaped like a 38M-view railroad Short (something looks wrong on purpose, people laugh, it saves everyone). Voices recorded by the user. Music and sound effects.
**The user's verdict (31 Dec 2026): "All five finished". FINISHED: change nothing.** No changes asked for and nothing singled out, so do not read more into it.
| Film | Folder | Length | Place |
|---|---|---|---|
| Why Fishermen Drilled Holes in Their Own Boats | `videos/holes-in-boat/` | 75.8 s | an English harbour in 1712, a boat cut open, the open sea |
| Why Pilots Landed Between Walls of Fire | `videos/runway-fire/` | 76.2 s | a wartime airfield at night in fog |
| The Ship That Wanted to Get Stuck | `videos/round-ship/` | 76.1 s | a green fjord, Arctic pack ice, polar night |
| The Race Car That Hid a Giant Fan | `videos/fan-car/` | 74.1 s | a Swedish racetrack, June 1978 |
| Why Britain Wanted a Warship Made of Ice | `videos/ice-warship/` | 76.4 s | a lake in the Canadian Rockies, summer 1943 |
Film files are in each film's chat; title and description in each folder's `publish.md`; small points left open in `inspection/final.json`.
- **Still to come from the user:** a word on the new characters by themselves, and YouTube numbers, to compare the new people with the old ones (Frozen fruit: 25.1K views in 16 hours).
- **What is still soft:** the sound was checked with numbers and speech recognition, not by ear.

## The Shorts before them: batch english-1, five films made side by side by the Inspector Engine
All English, 27 Dec 2026, 1080x1920, music and sound effects, cold colours (rule E8), voices recorded by the user. **The user's verdict (27 Dec 2026): "All five videos are finished ... Everything is perfect." FINISHED: change nothing.** Nothing was singled out, so do not read more into it.
**Later the same day:** too cold, "like they are all shooted in winter season"; keep the natural orange of soil, floors and the like. For the next films (E8, corrected); these five stay as they are.
Film files are in each film's chat; title and description in each folder's `publish.md`, open small points in `inspection/final.json`. Numbers of the batch: `inspector/MEASURED-english.md`.
| Film | Folder | Length | Place |
|---|---|---|---|
| The Town That Stole the Sun | `videos/stolen-sun/` | 75.3 s | Rjukan, Norway: a blue valley, mirrors, a cable car |
| Why Penguins Hired a Chicken Farmer's Dog | `videos/penguin-guard/` | 75.2 s | Middle Island, Australia: dusk shore, foxes, white dogs |
| Why Ski Towns Bury Their Snow in Sawdust | `videos/sawdust-snow/` | 74.5 s | a high summer valley with two snow piles and a river |
| The Street That Rose While Everyone Shopped | `videos/rising-street/` | 76.3 s | Chicago, 1860: mud, 6,000 screws, a boot seller |
| Why Scientists Zap Mushrooms With Lightning | `videos/lightning-mushrooms/` | 72.1 s | a Japanese forest at night, a lightning machine |

- **Still to come from the user:** YouTube numbers, to see whether cold colours and thumbnails bring more views.
- **What is still soft:** the sound was checked with numbers and speech recognition; the user has not said anything about it by itself.
- Two earlier films of the same engine are here as code too (27 Dec 2026): **Buried underwear** (`videos/buried-underwear/`; "mindblowing details", "the camera is too slow") and **Duck army** (`videos/duck-army/`; "we don't need to change anything, it looks good", camera "not fast enough"). Both finished: change nothing. Their film files are in their chats.

## The Short before it
**"Why Elephants Won't Cross This Fence"** (`videos/elephant-fence/`, 26 Dec 2026, English, 73 s, 18 beats, 84 sound effects, no music; topic and title from the user, who asked for very realistic elephants). One camera along two Kenyan farms: hives on a wire, a steel fence that folds, the bees, sunrise and honey.
Film: `final/why-elephants-wont-cross-this-fence.mp4`; title and description: `publish.md`. Rendered on the cloud without motion blur.
- **The user's verdict (26 Dec 2026):** "Perfect", on the full version with sound effects. **FINISHED: change nothing.** Before that they stopped the first draft: "too much jitter and shakes moreover abnormal blurs".
- **What was new:** solid elephants with planted feet (`sculpt/`, `elephant.js`, `walk.js`), a camera curve averaged over half a second (`SMOOTH` in `map.js`), steady nearly deep focus, an opt-in calm test (`calm.json`, `node tools/qa.mjs camera`), `--width 720` previews, elephant, bee and night sounds.
- **What is still soft:** the sound was checked with numbers and speech recognition, not by ear; the wire and small bees shimmer a little.

## The Short before it
**"Why Farmers Feed Their Cows Magnets"** (`videos/cow-magnets/`, 26 Dec 2026, English, 72 s, 17 beats, music and 83 sound effects; the user's own idea). One camera over an autumn farm and a county fair, with three trips through a cow's mouth into her stomach.
Rendered on the cloud (76 min after a half-size motion draft, then 16 min for two corrected stretches). Title and description: `publish.md`. Upload file 89 MB, sent in the chat, not in the repository.
- **The user's verdict (26 Dec 2026):** "Video is finished", on the version with music and sound effects. No changes asked for, nothing singled out. **FINISHED: change nothing.**
- **What was new:** animals sculpted as one smooth skin with a real mouth and fur (`cow.js`, `sculpt.js`); a throat and a honeycomb stomach the lens flies through; a live X-ray screen; a magnet as a bodyguard; ten farm and body sounds (moo, heartbeat, mower, clang and more).
- **What is still soft:** two brown skins from before rule E3 (pointed out to the user, no change asked for); the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Utah Throws Fish Out of Planes"** (`videos/fish-plane/`, 26 Dec 2026, English, 76.1 s, 17 beats, 88 sound effects, no music; the user's own idea). One camera over one mountain: a turquoise lake on a high shelf, waterfall, zigzag trail, grass airstrip.
Rendered on the cloud (60 min, after a half-size motion draft). Title and description: `publish.md`. Upload file 65 MB, sent in the chat, not in the repository.
- **The user's verdict (26 Dec 2026):** "great perfect i like the colors and the scenes near the pond you make the flowers in the grass and camera movements everything perfect". **FINISHED: change nothing.**
- **What was new:** a landscape on two levels that all faces the camera; a drawn mule whose steps match the distance walked; a camera that truly rides with a plane or a mule (`DENSE` in `route.js`); 1,100 trout that fall like leaves; a cloud that swallows the lake; a prop plane, a bray and falling fish in the sound library.
- **What is still soft:** the fish boss's skin is quite brown (made before rule E3); the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Farmers Blow-Dry Their Cherries"** (`videos/cherry-helicopter/`, 26 Dec 2026, English, Story Not Heard, 74.5 s, 17 beats, sound effects, no music). **Verdict: "brilliant", "the rest is perfect"; one flaw:
the helicopter and its wind cannot be heard as it arrives (Standing Order 28).** Project closed (26 Dec 2026): do not re-render. **Keep this method:** `BUILD.md` in its folder, one camera curve (`route.js`), a motion draft before the full render. Next (user, 26 Dec): a new English Short.

## The Short before it
**"The Storm That Wouldn't Let You Fall"** (`videos/storm-fall/`, 23 Dec 2026): 54.2 s, 16 beats, the first **"you" story** (William Rankin, 1959), kept under 55 s as asked. One camera from a jet at the top of the sky
down through a storm to a pine wood and a road. Rendered on the cloud (draft about 21 min, then final about 50 min). Music and 61 sound effects added on request (`audio.json`). Made on the branch `claude/gracious-meitner-ell30g`, merged into `main` the same day.
- **The user's verdict:** "Video is finished" (23 Dec 2026), with music and sound effects, no changes asked for. Later the same day: "a dangger mindblowing with the details all the scenes it feels alive", "our engine is very refined now". **Keep this whole method.**
- **What was new:** one pilot followed for the whole film, a parachute that opens, folds over him and catches in a tree, shader storm clouds, `--half` renders for quick motion checks.
- **What is still soft:** the blue lightning sheet can look like a waterfall; he is small in a few wide shots; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"The Hand at the Bottom of the Sea"** (`videos/sea-hand/`, 23 Dec 2026): 50.3 s, 14 beats, Harrison Okene in the sunken tug. One camera: his eyes and hand for 20 s, then his face, up to the surface, in with the diver,
the grab, "He's alive!", flowers, the quay, the diploma. Rendered on the cloud (draft about 6 min, final about 15 min). Music and 58 sound effects added on request (`audio.json`).
- **The user's verdict:** "Video is finished" (23 Dec 2026), with music and sound effects, no changes asked for.
- **What was new:** the lens as the victim's eyes with a 3D hand (`hand()` in `props.js`, keys in camera, ship or prop space), a room that turns over and sinks, pocket water, a diver's POV that becomes third person,
  turn speeds checked from the camera curve itself before the final render.
- **What is still soft:** the loop ends on the handshake, not on the door handle of frame 0; the underwater corridor is dim and fairly empty; the mattress shot is mostly mattress; fish and splashes are simple shapes; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"The Rope You Should Have Dropped"** (`videos/airship-rope/`, 23 Dec 2026): 49.8 s, 15 beats, you are Bud Cowart hanging from the airship Akron's rope (San Diego, 1932). One camera beside one rope; the ground falls away
while the ship stays put; two real deaths told with drifting caps, nobody shown falling. Rendered on the cloud (about 17 min, 1,494 frames). Music and 51 sound effects added on request (`audio.json`), with the music hushed for the two deaths.
- **The user's verdict:** "Video is finished" (23 Dec 2026). No changes asked for (the knot that appears in one frame was offered and left as it is), nothing singled out. Then, on the version with music and effects: "Sound is good". Last words: "video is finished awesome animations and details". **Keep this method.** The finished film is in the repository at `videos/airship-rope/final/airship-rope.mp4` (the user asked).
- **What was new:** the ship's frame (the world drops and slides instead of the camera climbing), 3D sleeves and fists on card people (`armSet`), rope poses, sailor cap and collar, back-of-head view, talking faces for lip sync.
- **What is still soft:** the knot round his waist appears in one frame on "ties"; no heads in the hatch on "me", no blanket; a plain control-room wall passes near "May 11"; `qa.mjs verify` flags beat 10 (7 pixels, depends on draw order);
  the 3D arms look rounder than the flat bodies (ask what the user thinks).

## The Short before it
**"The Couple Who Beat a Graveyard Wall"** (`videos/clasped-graves/`, 23 Dec 2026): 59.2 s, 15 beats, the first **love story** (the Grave with the Hands, Roermond). One camera from a divided cemetery to a town square of
1842, through her bedroom and back to today. Quiet telling, no mocker, the reveal at 47 s. Rendered on the cloud (about 50 min, no corrections). Music and 66 sound effects added on request (new "tender" style: piano and strings, `guide/audio.md`).
- **The user's verdict:** "Video is finished" (23 Dec 2026), about the version with music and sound effects. No changes asked for, nothing singled out.
- **What was new:** one smooth camera curve for the whole film (`CURVE`), `pops()` (arithmetic check for people who appear or jump in the picture), ageing behind pillars (`passT`), one hand model as cloth and as stone,
  leaves that go cluster by cluster (`dissolve`), gowns and 19th-century costumes in the kit, `tools/render-parts.sh` (a long render ran out of memory and hung).
- **What is still soft:** her palms come close to the bricks but do not press on them; the camera is quick from 22.2 to 22.5 s and from 39.3 to 39.7 s; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Engineers Dug Under the Leaning Tower"** (`videos/pisa-tower/`, 22 Dec 2026): 70.9 s, 14 beats, one camera over one Italian square (marble tower that really tilts, open pit with a drill, souvenir
stall, 1934 paper theatre in a postcard rack, ticket booths). Rendered on the cloud (about 27 min + 6 min of corrected stretches). Music and 82 sound effects added on request.
- **The user's verdict:** not given yet. Ask, and record it here.
- **What was new:** one timeline per person in film time (`ACT` in `scene.js`), one shadow area for the whole film, a draft render without blur checked in motion before the final one,
  every beat's peak turn and speed measured frame by frame, `glide()` for one unbroken move through a via point.
- **What is still soft:** the 1934 opening hold and the wobbly-table shot (52-55 s) move little; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Farmers Freeze Their Own Fruit"** (`videos/frozen-fruit/`, 22 Dec 2026): 69 s, 16 beats, one camera over two strawberry farms in one night (blue midnight, green 3 a.m., gold sunrise).
Rendered on the cloud (about 35 min + 11 s of corrected stretches), with music and 74 sound effects added on request (`audio.json`).
- **The user's verdict:** none on the film itself; on its YouTube results (26 Dec 2026): "its mind blowing" (25.1K views in 16 hours).
- **What was new:** clear ice that goes milky, cracks and slides (`iceMaterial`), thousands of water streaks computed on the graphics side (`sprinklers`), dawn on film time, 1,000 falling jugs, all in
  `videos/frozen-fruit/props.js`; every time cue in one file (`schedule.js`); `guest()` puts people from the next beat on screen before a join.
- **What is still soft:** the last frame does not meet frame 0 (dawn, not night); the ending two-shot is held about 2 s; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Ice Truckers Never Speed"** (`videos/ice-trucker/`, 22 Dec 2026): 70 s, 15 beats, one camera over one frozen road, with music and 81 sound effects.
Rendered on the cloud (32 min + 8 min of corrected stretches). Made on the branch `claude/gallant-hamilton-11w32l`.
- **The user's verdict:** "Video is finished" (22 Dec 2026), with music and sound effects, no changes asked for.
- **What was new:** one timeline (`motion.js`: both trucks' real speeds and the ice wave) and one camera list for the whole film (`camera.js`, keys that ride with a truck),
  so every beat builds the same world and nothing can pop at a join. Bending ice, three passes through water, `bawl` and `howl` faces, wordless voices in the sound library.
- **What is still soft:** the sound was checked with numbers and speech recognition, not by ear; "bends" is subtler than the other ice shots.

## The Short before it
**"The Office That Turned With Everyone Inside"** (`videos/turning-office/`, 22 Dec 2026): 67 s, 14 beats, one continuous camera round one street corner of 1930 (an 8-floor office on
rollers with a furnished third floor, crane, wrecking ball, truck), rendered on the cloud (24 min). Music and 78 sound effects added on request.
- **The user's verdict:** "Video is finished", then "Fantastic animation and details and the storyboard i loved it and the camera movement everything on point". No changes asked for.
  **Keep this method:** a camera route planned and measured before building, key words tied to moves, joins compared frame by frame.
- **What was new:** the lens flies in and out of real windows; a room that slides while its coffee stays still; painted crowds in 100 windows (`folkMat`); a truck that is crushed flat.
- **What is still soft:** the storyboard's tram was left out; the staff do not turn their heads after the ball; the last frame meets frame 0 on the mug only.

## The Short before it
**"Why Hungary Put Jet Engines on a Tank"** (`videos/jet-tank/`, 22 Dec 2026): 73 s, 15 beats, one continuous camera over one burning desert (jet tank, crane, camp, two wells,
a ring of 20 burning wells, bulldozer), rendered on the cloud (21 min + 8 min of corrected stretches), with music and 84 sound effects asked for during the render.
- **The user's verdict:** "Video is finished" (22 Dec 2026), with music and sound effects, no changes asked for.
- **What was new:** shader fire that can be bent, torn and lifted off its pipe (`wellFire`), solid rolling smoke (`smoke`), a water-loaded jet blast (`blast`), all in
  `videos/jet-tank/base.js`; kit marks `soot: 2`, `coffee` and hair `quiff`; people and machine sounds in `sfxlib.py`.
- **What is still soft:** the wide shot of the tank (52.3-54.5 s) and the last gag (70-72 s) move little; the last frame has a blue sky and frame 0 a smoky one, so the loop
  matches in shape, not colour; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why Cars Keep Crashing at an Empty Crossroads"** (`videos/empty-crossroads/`, 22 Dec 2026): 59 s, 16 beats, one continuous camera over one flat
crossroads (hubcap fence, pumpkin field, tractor, truck cab, bent road), rendered on the cloud (25 min + 7 min of corrected stretches). Music and effects added on request (`audio.json`).
- **The user's verdict:** "Finished as it is" (22 Dec 2026), with music and sound effects, no changes asked for.
  Then: "mindblowing animation", the detailing, the characters and the expressions "everything on point", "i loved the camera movements".
  Closing words: "the perfect example of detailing, the acting, the color, the land, road, the crash, perfect camera movement and angles". **Use `videos/empty-crossroads/` as the reference for these.**
  **Keep for the next Short:** feelings that change on words (§13), finished effects (§12), one flowing camera, joins checked frame by frame, parts watched in motion.
- **What was new:** first Short under §12 and §13; the kit got `cry`, `scream`, `clutch` and `carry`; morning returns at the end so the last frame meets frame 0.
- **What is still soft:** both cars are partly cropped for about half a second (1.5-2.1 s) as the camera climbs over the first crash.

## The Short before it
**"Why Iceland Hosed Down a Volcano"** (`videos/iceland-lava/`, 22 Dec 2026): 68 s, 14 beats, one continuous camera over one harbour town
(lava wall, boats, stall, burning street, pumps, pipe over the crust, sea wall), rendered on the cloud (39 min + 17 min of corrected stretches).
- **The user's verdict:** "a danger mind blowing master piece", "99.99 perfect" (22 Dec 2026), with music and sound effects, no changes asked for.
  **This is the bar for the next Short: keep this whole method** (one connected world, scenes checked in motion part by part, joins without pops, score and effects on the picture).
- **What was new:** the finished film was checked in motion, part by part, and ten problems turned up that no still had shown (next section, "pops").
- **Sound:** the user asked for music and effects after seeing the finished video; first Short to use the audio engine (`audio.json`, score style, 79 cues).
- **What is still soft:** the crew-on-the-pipe shot (39.4-42.5 s) moves little; the sound was checked with numbers and speech recognition, not by ear.

## The Short before it
**"Why the Dutch Flooded Their Own Country"** (`videos/dutch-waterline/`, 20-21 Dec 2026): 58 s, 13 beats, one continuous camera over one
Dutch polder (dike, sluices, flood, farms, windmills, Naarden fort, army, cannon, boats, code-built horses), rendered on the cloud (28 min).
- **The user's verdict:** "amazing", "this is what one camera carrying the story means": the camera angles, shots and details "on point".
  Wrapped up as finished. **Keep this method:** a compact connected world, camera aimed with `KH`, per-beat QA by arithmetic, locks.
- **What was still soft:** horses stylised (buckskin, round limbs); no sound effects or music yet (voice only); lip sync, caption timing and
  face crops were not measured; the first render's last words showed the camera leaving the general (fixed, re-rendered and spliced).
- **Method that worked (reuse it):** `node tools/qa.mjs` (Standing Orders §10) measures framing, camera clearance and speed, feet, brightness,
  empty frames and story assertions; `lock` freezes passing beats; `story(w, s, {...})` in `scene.js` declares key words, focus objects and assertions.

## The Short before it
**"Why Farmers Paint Eyes on Cow Butts"** (`videos/cow-eyes/`): the animals (lions especially) looked like dummies; the first ~4 s felt static.
