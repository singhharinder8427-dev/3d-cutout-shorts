# Inspector's checklist, both channels

Read this and **your own channel's file** (`english.md` or `hindi.md`), never the other one (Standing Order 29).
Only rules the user gave or confirmed for both channels are here, plus craft faults that any film could repeat.
Each check: what must be true, then where it comes from. **(user)** = the user said it. **(found)** = we caught it ourselves after the older tests had passed.
Gate letters: **S** script · **T** voice take · **B** storyboard · **P** picture (board and moving draft) · **F** finished film.

## S: script
**S1** Every fact told as true has two independent sources in `sources.md`, and the line does not say more than they do. (user, script generator)
**S2** `node tools/script-check.mjs videos/<slug>` has no FAIL, except rules the story's style switches off on purpose (listed in `approved.md`).
**S3** Every line names something that can be drawn. If it only works as talk, rewrite it.
**S4** Read it as a stranger, line after line: does each line follow from the one before? Nobody speaks or acts before the script has brought them in. (user, Closet guest: "the friend laughed out of nowhere")
**S5** No joke, gag object, premise or twist already used in `videos/*/script.txt`. (found: Jet tank and Turning office both had "spits out his coffee"; Cow magnets and its neighbours needed their jokes made distinct)
**S6** No real, named person says words we invented; deaths are told with care, nobody is shown dying for effect. (Airship rope, Sea hand)
**S7** The last line reads into the first line or answers it. No "subscribe".

## T: the voice take
**T1** `tools/asr_words.py` finds every script word in the take, the last line included. (found: Clasped graves came without its last line; the Dutch take had two stray lines at the end)
**T2** Where the take differs, the take wins: script and captions follow what is said ("gonna", "Wanna", "28th"). Never report it to the user as a fault. (user, Milk packet)
**T3** No speed-up. The user called 1.19x "so robotic"; 1.05x is the ceiling and no film since has needed any. (user, Ghost army)
**T4** Pauses are shortened, not the words: no consonant is clipped, cuts under 0.1 s are left alone. Never ask for a new take before trimming fully. (user, Grandmother's Plate: "we don't need any pauses")
**T5** The ending is as clear and unrushed as the rest. (user, Ghost army: the last 10 seconds ran fast)

## B: storyboard
**B1** One camera travels one connected place, and the route is written as one line in which every arrow is a real path. No cuts, fades, flashes, wipes or dissolves. (user, Ghost army; praised in Dutch waterline, Empty crossroads, Turning office)
**B2** Frame 0 is mid-action and each of the first four seconds shows something happening. (user, Cow eyes and Ghost army: "static")
**B3** Every line has a visible action, its result, and the word it lands on. Watched without sound, the story is still clear.
**B4** Every person on screen, background people too, has a feeling, its cause and what they do about it. "Watches" and "stands" are not answers. (user, Iceland)
**B5** New place, new people, new clothes, hair and shoes. Compare with the "already used" list in your channel's file. (user, Second Lamp)
**B6** Rooms and land are furnished with what their owners would have. No empty rooms, no bare ground. (user, Second Lamp: "just empty land")
**B7** Every effect is planned to its end: contact, reaction, what it leaves behind. (user, Iceland: water without a splash; a burning hat that went out by itself)
**B8** The loud things are named (hero sounds), and the script leaves a gap near their loudest moment. (user, Cherry helicopter)
**B9** The camera's height plan is a few long climbs and descents, one height through a scene. (user, Second Lamp)
**B10** The route was tested in numbers before anything is built (`route_check.mjs` or like it): speed, turns, walls, heads in frame.
**B12** The props table has a row for every thing anyone touches, from where it lies to where it ends, with a hand for every second it is off the ground. No "appears", no "is gone". (found: 7 of the 12 serious faults of trial 1's first drafts were props without a hand or without an exit)
**B11** The picture on each beat is what the voice is saying then, the last ten seconds included. (user, Ghost army)

## P: picture (one go: the traced film and its set of small pictures, before the one full render)
Nearly every film since Iceland had faults that passed all numbers and showed only in motion. The trace now follows every thing in every frame; judge each LOOK by its pictures.
**P1** `tools/qa.mjs` passes on every beat at the 0.1 s step; `tools/qa.mjs camera` passes with the channel's `calm.json`. A fault in the picture that passes the numbers is still a fault.
**P2** The camera does not bob, tremble, jolt or stop and go. No shake added "for weight". (user, Second Lamp: "jitters so much, moving up and down unnecessarily"; Elephant fence: "too much jitter and shakes")
**P3** No abnormal blur: focus does not hunt or jump, faces and subjects are sharp, no motion smear on people. (user, Elephant fence: "abnormal blurs")
**P4** Nothing pops at a join or in one frame: people, props, smoke, glass, light, shadows, colours of water. Look at the last frame before and the first after every join. (found in most films)
**P5** Light changes glide; no patch of light or shadow jumps. (found: Grandmother's Plate, Cherry helicopter, Pisa)
**P6** Everyone who changes place takes real steps with planted feet. No gliding, no pendulum swing, no floating, no sinking. (user, Ghost army, Milk packet: "stop making them glide")
**P7** Whoever walks away is seen from behind, whole families too. Nobody walks backwards. (user, Grandmother's Plate, its only flaw)
**P8** Animals are real: anatomy, fur, face, no tubes. Look at every walking animal from the front AND the back; each foot stays on its own side. (user, Cow eyes: "dummies"; Elephant fence: legs "odd and crossed")
**P9** Hands are the card's own: thin black line arm, round black hand, short line fingers, always joined to a shoulder, never missing, in front of what they hold. (user, Milk packet)
**P10** Nothing moves by itself: every lifted, thrown or pushed thing has a hand on it at the moment it moves. (found: a roti that flew in Grandmother's Plate)
**P11** Seated people sit ON the seat, knees bent. (user, Second Lamp: "stuck between the chair")
**P12** Nobody lying, falling, fainting or seen from the side, above or below looks like a flat card. (user, Milk packet)
**P13** Faces: whole, clear of the caption band, not cut, not covered by a prop, evenly lit, no half-grey side. Point at each visible face and name its feeling; two neutral people in a row is a fault. (user, 20 and 22 Dec)
**P14** Shadows start at the feet and all fall the same way; shade is soft, never black. (user)
**P15** Every effect shows all three stages: look at the contact, 0.2 s after, 1 s after. (user, Iceland)
**P16** The lens never passes through a person, wall, roof, tree, water or debris, not even in passing. Nothing fills the lens. (found: Fake toll booth, Elevator fall, Sea hand)
**P17** Every sign, board and page is spelled right, inside its edges, and at rest long enough to read (about 0.5 s). (found: Cow magnets' poster ran off both sides; Turning office)
**P18** Nothing behind the subject undoes the story, and no empty coat, bag or chair can be taken for a headless person. (found: Jet tank; user, Manali tent)
**P19** No turn faster than about 400 degrees a second, no push shorter than 0.3 s. (found: Jet tank, Sea hand, Pisa)
**P20** Nothing on screen gives a word or a twist away before it is spoken. (found: Frozen fruit's ice split before "cracks")
**P21** No nearly blank stretch: fog, wall, cloth or sky filling the frame. (found: Elevator fall, 0.3 s; Dutch waterline)
**P22** The detail level is at least the channel's best films: textured ground, real sky, plants, worn props. (user, every praise so far names "details")
**P23** Mouths of quoted people follow the words; nobody else's mouth moves as if speaking. (user, Ghost army)
**P24** Everything the approved storyboard promised is there, or the change is listed and is not worse.
**P26** No protected or real emblems by accident: the red cross on white, real logos, real uniforms' badges. (found: Buried underwear, a volunteer's badge from the kit's `cross` pattern)
**P25** The last picture is held about 0.4 s after the last word, then meets frame 0. (found: Empty crossroads)

## F: the finished film
**F1** `inspector/film_check.py` on the exact file has no FAIL, and every LOOK it names was opened and judged.
**F2** This is the first time the film is seen moving: look for shaking, flicker, soil or water cutting through things, colours that jump. Closest faces, hands and signs read clean at full size. (found: Cow magnets' nostrils)
**F3** Captions are exactly the spoken words, at the moment they are spoken. Check five places, two of them in the last ten seconds. (user)
**F4** The hero sound is heard before it is seen, swells, and is loudest over the lens; its wind is a sound of its own. (user, Cherry helicopter, its only flaw)
**F5** Every spoken word is still recognised in the full mix (run speech recognition on the film and on the bare take).
**F6** Sounds land on the picture's contact frame, not on the word. No effect sits on a key word.
**F7** The file is light and plays: 1080x1920, 30 fps, H.264, about 8 to 10 Mbit/s, under 95 MB. (user: "don't make it heavy")
**F8** `publish.md` is complete: title, description in the channel's shape, pinned comment, credits, sources.
**F9** Nothing in the film breaks a line in `approved.md` that the user said about this video.
