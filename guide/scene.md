# Part: scene

## Contract
- `videos/<slug>/scene.js` is an **ES module**. It imports only from `cutout` (the kit) and `three`. Its default export is `film({ shots, words })`.
- `shots`: `[{ from, to, build() }]` in seconds of the chapter, in order, from 0 with no gaps; the last `to` is the voice's end plus 0.5 s. `build()` returns a new `World`; the world sees **shot-local time** (t − from). Worlds are built when first needed and at most 3 stay in memory, so `build()` must make everything it uses.
- `words`: the chapter's word list from `words.json` (`[{ i, w, start, end }]`), pasted into the scene as a constant. Captions come from it automatically: one word at a time with short words paired ("the roar", "a giant"), lowercase, punctuation kept, each shown 0.08 s before its first word starts and held until the next. A shot may set its own `caption` (a string) only when the words are wrong for it.
- Everything is a pure function of time: no `Math.random()`, no clocks. Use the kit's `rng(seed)` for scatter. Any page may draw any frame.

```js
import { buildDesert, buildRoom, Card, film, fitSun, keyedCamera, makePickup, PALETTE, World } from 'cutout';

const WORDS = [{ i: 0, w: 'So', start: 0.15, end: 0.38 } /* … the whole words.json list … */];
const ANA = { id: 'ana', body: PALETTE.outfitTeal, pattern: ['buttons', 'collar'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.45 };

function truckShot() {
  const w = new World();
  const d = buildDesert(w, { clear: [[-0.4, 0.7, 0.8]] }); fitSun(d.sun, [0, -2], 16);
  const p = makePickup(); p.group.position.set(1.7, 0, -1.6); p.group.rotation.y = -0.8; w.scene.add(p.group); w.onUpdate((t) => p.update(t));
  w.addCard(new Card(ANA, { pose: 'point', expr: 'happy' }).at(-0.4, 0, 0.7)).swaps([{ t: 1.2, expr: 'surprised' }]);
  w.cameraFn = keyedCamera([
    { t: 0, pos: [0.2, 1.05, 5.4], look: [0.4, 1.2, -0.2] },
    { t: 0.6, pos: [0.25, 1.05, 5.3], look: [0.4, 1.2, -0.2], ease: 'linear' },   // drift hold
    { t: 1.15, pos: [-0.05, 1.0, 3.9], look: [0.2, 1.2, -0.2], fov: 52 },          // eased push
  ], { drift: [0.15, 0, -0.08] });
  return w;
}
function roomShot() {
  const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-0.2, -0.8] });
  w.addCard(new Card(ANA, { pose: 'shrug', expr: 'smug' }).at(-0.2, 0, -0.75));
  w.cameraFn = keyedCamera([{ t: 0, pos: [0.3, 1.5, 4.4], look: [-0.6, 1.2, -0.8] }, { t: 0.9, pos: [-0.6, 1.45, 3.6], look: [-0.3, 1.2, -0.8] }], { drift: [-0.15, 0, 0] });
  return w;
}

export default film({ words: WORDS, shots: [{ from: 0, to: 2.2, build: truckShot }, { from: 2.2, to: 4.4, build: roomShot } /* … to the voice's end + 0.5 s */] });
```

## Kit calls (all from `cutout`)
- **World**: `new World({ grade: 'exterior' | 'interior' })`; `w.scene` (three.js), `w.addCard(card)`, `w.onUpdate((t, w) => …)`, `w.cameraFn`.
- **Sets**: `buildCoastSite(w, { clear })` (a flat working site by the sea: tiled concrete plaza, roads, lawns, sheds, fuel spheres, light poles, a hangar, far lattice towers, low dunes and the sea on the horizon; the default for launch sites, factories, ports, airfields and bases; `clear: [[x, z, r]]` keeps its buildings off your own sets) → `{ sun, hemi, items }`; `contactShadow(w, d)` is a soft dark patch to put under any prop you add (cards get one by themselves). `buildDesert(w, { clear })` (sky, clouds, haze, sand, dunes, the town edge, foreground rocks, grass tufts, tyre tracks and planks; `clear: [[x, z, r]]` keeps the foreground off your cards' feet) then `fitSun(sun, [x, z], r)` around the shot, then `aimSun(sun, camPos, camLook, { az: 0.6, el: 0.55 })` with the shot's first camera key to put the sun beyond the subject so shadows run from the feet toward the lens (the Blender look; `az` turns it off the view line, + = right of frame; use `az` ≈ 2.5 to light a sign or smoke from the front); `buildRoom(w, { poolAt })` (the hot-pink room with the lamp pool and window stripes); `buildCab(w, { color, night, dice })` (inside a pickup's cab in the desert: dash, moving gauges, steering wheel, bench seat, open windows, the hood out front) → `{ driver, passenger, windshield, pov, side, setSpeed }`: seat cards with `card.at(...cab.driver)`, use `cab.windshield` / `cab.pov` / `cab.side` as camera keys. Characters stand near the origin outside, near `poolAt` inside; the camera looks toward −z.
- **Cards**: `new Card(look, { pose, expr, marks, name })`, `.at(x, y, z)`, `.swaps([{ t, expr?, pose? }])` (shot-local seconds, no in-betweens), `card.motion` (`rock`, `lean`, `hop: { t0, every, dur, h }`). Looks: `{ id, body, pattern: ['buttons'|'collar'|'tie'|'pinstripe'|'stripes'|'vest'|'belt'], tie, hat: 'cap'|'hardhat', hatColor, hair: 'part'|'tuft'|'curls', turn }`. Poses: `stand`, `point`, `raise`, `shrug`, `stunned`, `hold`, `lift`, `push`, `pushL`, `cheer`, `hips`, `run`, `runL`, `walk`, `thumb`, `wave`, `lean`, `peek` (all in `POSES`). Faces: `neutral`, `happy`, `shout`, `surprised`, `smug`, `angry`, `stunned`, `blink`. Marks: `{ soot, singed }` (cartoon damage). Give two cards of one look different `name`s.
- **Costume and face pack (20 Dec 2026)**: looks also take `hat`: `'tophat' | 'bowler' | 'fedora' | 'police' | 'captain' | 'cowboy' | 'helmet' | 'samurai' | 'pirate' | 'chef' | 'beanie' | 'crown'` (plus the old `'cap'`, `'hardhat'`), with `hatColor`, `hatBand`, `accent` (the pirate's feather, the beanie's pompom); `hair: 'spiky' | 'bob' | 'bald'` (plus `part`, `tuft`, `curls`) with `hairColor`; `mustache: 'walrus' | 'handlebar' | 'pencil' | 'chevron'`; `beard: 'full' | 'goatee'` (both in `hairColor`); `glasses: 'round' | 'square' | 'shades'`; `skin` (face colour, e.g. `'#f6dcc8'`); more `pattern` entries: `'badge'`, `'medals'`, `'apron'`, `'suspenders'`, `'armor'`, `'sash'`, `'scarf'`, `'epaulettes'` (`accent` colours the scarf, sash and suspenders). New faces: `furious` (glowing red eyes that bloom, a red flush), `worried`, `sad`, `laugh`, `sleepy`. New marks: `{ sweat: 1 | 2 }` (drops at the temple), `{ flush: 0..1 }` (red face). Dress every character for their job and period, as the reference channel does: a mine owner in a top hat and handlebar mustache, a sheriff with a badge, a captain with epaulettes. Give each look its own `id` (textures are cached by id).
- **Contact and grip (QA round, 20 Dec 2026)**: new poses `heave` (both palms above the head at 1.87 m: lifting something overhead), `balance` (one palm up above the head), `pointer` (the point arm with a closed hand for a stick). `card.hold()` puts the prop's *origin* in the hand and draws fists at `userData.grips`: build one-hand props with the origin where the hand closes, or the fist floats off the arm. For a prop that must touch a hand or foot in the world (a stick's end, a tank on a palm, a pump under a foot), measure the point in that frame (card posed, turned to the lens, then `pivot.localToWorld`). Overhead loads rest on the palms *above* the head, never on it. The framing audit now ignores rays through a card's transparent area (it reads the picture's alpha), so `hidden` means a face really is covered.
- **`roundedBox(w, h, d, r)` grows by 0.9·r past w and h** (the bevel is added outside): a table top built as `roundedBox(2.4, 0.08, 1.7, 0.02)` at y = 0.78 has its top at 0.838, not 0.82, and hides a map or paper laid at 0.825. Put the box 0.9·r lower, or lay things on its real top (Ghost Army, 20 Dec 2026).
- **Props**: `makePickup({ damaged, color, bedColor })` (`PICKUP.LEN` 4.8 m: space a row of trucks at least `PICKUP.LEN + 1` apart) → `{ group, update(t) }` (damaged: cracks, soot, smoke, debris, an impact star). Build anything else from three.js primitives with `lambert`, `roundedBox`, `merge`, `place` and the `PALETTE` tokens; repeats as `InstancedMesh`.
- **Textured sets (20 Dec 2026)**: `buildOffice(w)` (open-plan office in daylight: carpet tiles, drop ceiling with light panels, a window wall on a city, desks with glowing monitors, partitions, chairs, plants, a whiteboard), `buildMine(w, { lamps })` (gold-mine tunnel by lantern light: rock bore with gold veins, timber supports, rails, an ore cart full of gold, barrels, crates, a pickaxe), `buildShipDeck(w, { sunset })` (planked deck, bulwarks, cannons, a mast with bellied sails and rigging, the ship's wheel, open sea and clouds). Each sets `world.sun`, the grade and fog; characters stand near the origin, the camera looks toward -z. Nature helpers from the realistic pass are in the kit too (`realTree`, `realPine`, `grassTufts`, `cloudSprites`, `smokePlume`, `leafAtlas`, `barkMat`, `colorTex`, `normalTex`, `plant`): see `kit/nature.js`.
- **Depth of field (20 Dec 2026)**: on by default. The renderer focuses on the nearest card's head in frame and blurs what lies beyond it (and anything very close to the lens), as the reference channel's shots do. Blur follows a lens (strong behind a close-up, almost none in a wide focused far away). Set `w.dof = { focus: metres, strength, amount: 0..1 }` to steer it (focus on a prop the line is about, not the nearest person), or `w.dof = false` for a shot that must stay sharp throughout (a map, a sign the viewer must read).
- **Camera**: `keyedCamera(keys, { drift, wobble, seed })` with keys `{ t, pos, look, fov?, ease? }` (shot-local). Lens `FOV.default` 65°, `FOV.wide` 75°, `FOV.tight` 40°.

## Camera rhythm (measured)
- Always moving: drift 4–12 % of the frame width a second plus the handheld wobble between moves.
- 15–20 moves a minute, each 0.4–0.7 s, eased in-out; holds of 1.3–2.5 s, never under about 1.1 s; never two moves back to back.
- Pushes and arcs 25–65 % of the frame width a second; whips 100–320 %. Cuts hide place changes (push into something that fills the frame, match on an object); rare 4–6 frame dissolves.
- Camera height about 0.9–1.2 m outside so the lower third carries the foreground; heads close to the lens.

## Look values (from the spec)
- Cards are 1.75 m tall; the head is 38 % of the card.
- Faces never in the caption band (64–77 % of the frame height). The caption sits at 70 %.
- Light budgets per shot: draw calls ≤ 120, triangles ≤ 250 k, the sun plus one shadow-casting light. The sets already use most of a shot's budget: add a few props, not a new world.

## Framing, cuts and story action (fix round, 3 Dec 2026)
- **Frame with `frameShot(cards, { size, yaw, x, height, headAt, fov })`**, never by hand. Sizes (head height ÷ frame height): `close` 0.36, `medium` 0.22, `full` 0.14, `wide` 0.08. It checks every card's head and hat through a real projection and backs off until all fit. Pass a moving card's start and end as stand-ins (`{ group: { position } }`).
- **Mostly close and medium.** Heads fill 15–36 % of the frame height; at most one wide in four shots (mark it `size: 'wide'`).
- **Cut on story words** with `onWords(WORDS, [{ word, build }])`; `wordAt()` gives shot-local word times for face swaps and prop beats. A new voice re-times every cut by itself.
- **Every cut lands settled:** no camera move in the first 0.45 s of a shot, then one eased move of 0.5–0.9 s, then a slow drift (about 0.03 m/s). Moves arc and push around the subject; never sweep past foreground closer than 2.5 m.
- **Someone does the story's action in every shot.** Put props in hands with `card.hold(prop, { hand })` and poses `hold`, `lift`, `push`, `pushL`; kit props `makeRoller`, `makeBucket`, `makeGlass`, `makeNote`, `makePickup({ color, bedColor })`. Animate a prop on its word in `w.onUpdate`.
- Night: `buildDesert(w, { night: true })` (cobalt sky, moonlight, a warm street lamp).
- **Before showing frames:** `film(...)`'s `audit()` (the dev harness prints it) must report no `head-cut`, `body-cut`, `in-band` or `early-move`.

## Fix round 3 (3 Dec 2026): the critic's faults 10–17 as rules
- **Props sit in hands.** `card.hold(prop, { hand })` closes ink fists over the prop's grip: two-hand poles (`push`, `pushL`) aim from the rear hand through the front hand; `hold` takes it at the chest (a note by its edges: props name their grips in `userData.grips`); `lift` tilts the prop away from the head. `card.release()` lets go (add the returned prop to `w.scene` to drop it).
- **Subjects big and central.** Single cards `close` or `medium` with `x` 0.45–0.55; pairs `medium`; `full` only for three or more; wides at most one in four shots and still with a person in them.
- **A person in every shot.** A wide or an establishing shot still shows someone (a small figure walking, a face at a window). The audit reports `no-person`.
- **Nothing covers a face or a body.** Keep cards clear of wheels, bumpers and walls from the lens; the audit's `hidden` (face) and `body-hidden` (chest) catch it. Set `card.behind = true` only when a card is meant to stand half behind something (beyond a hood, behind a counter).
- **Space props by their real size.** Trucks in a row: at least `PICKUP.LEN + 1` m apart along the row.
- **Act on the word.** Use the line's key word to time the important action, such as a wave to call someone, a point to show a discovery, or a change in expression. Stage preparation and follow-through around that word with the [character motion guidance](#character-motion).
- **Change place and angle.** Mix `frameShot`'s `angle`: `'eye'`, `'low'` (heroes, threats, a towering truck), `'high'` (a crowd, a lonely figure), `'top'` (maps a place; cards lean back so they read). Use `buildCab` for driving, arriving and watching scenes (`cab.windshield`, `cab.pov`, `cab.side`). No two shots in a row with the same set and angle.
- **The lens stays clear.** `film()` removes rocks, tufts and planks within 2.5 m of the camera's path in every shot, so near dressing never smears; frame with real props instead.

## Character motion

- **Walk and run.** The kit's `walk`, `run`, and `runL` poses are drawings of individual moments. Build the intervening contacts and passing poses with animated cutout limbs or a sequence of drawings. Plan the footfalls along the path, match travel speed to stride length and cadence, and keep each supporting foot fixed relative to the set until it lifts. Show weight transfer with the hips and shoulders. Use quicker steps and stronger forward lean when running.
- **Start, turn, and stop.** Shift weight before the first step. Put the turning foot down before rotating the body through the turn. Ease into a final foot plant and let the head and arms settle. Author the pose and root position from shot-local time so any frame can be rendered in order or on its own.
- **Bend and reach.** Lead with the gaze. Lower the hips, bend the knees, and angle the torso as the hands approach the object. Hold the contact long enough to read, then let the character recover or transition into the next action. Animate with articulated parts or staged cutout drawings. Use `motion.lean` or `motion.rock` for accent and follow-through.
- **Pick up and strike.** Key the prop's resting pose through first grip. On the grip frame, use the same world-space anchor for the hand and handle. Carry that grip through the lift and swing. For a strike, key the windup, contact with the target, and the response of the prop, character, and target. Preserve the speed change on impact while easing into the lift and out of the recovery.
- **Measure action at delivery frame rate.** Step through every frame from preparation through recovery for pickups, strikes, and collisions. Where alignment is doubtful, compare the world-space gap between the hand and grip point or between the two intended contact surfaces on consecutive frames. Check position and rotation changes for uneven spacing, and track planted feet against fixed points on the set. Write down the grip, impact, and release or recovery frame numbers and sync the sound cue to the first visible contact.
- **Check actual movement.** Play back one example of each major action at speed, including its start and stop. If a step looks like a slide, scrub it against a fixed detail on the ground. Check that the foot stays put, the hand meets the prop, and the movement makes the scene's purpose clear.

## Fix round 4 (3 Dec 2026): from rewriting the Pink Truck
- **Paper faces and expression color.** Use `Card.paperLight` for the established Pink Truck look. For new shorts, use the [shadow checkpoint](../RENDER_PREFERENCES.md#required-shadow-checkpoint) for lighting. Key deliberate expression colors separately, such as a red flush when a character gets furious.
- **Sunset:** `buildDesert(w, { sunset: true })` (violet-pink sky, a low warm sun from the front). Use it for "by sunset", "that evening", endings. Day, sunset and night give a story three looks of the same town.
- **Earl's house:** the town shack is a home: its porch step is at about `[-6.0, 0.21, -7.4]`, the door at `[-6.1, 0, -7.0]`, the driveway pad at `[-6.5, 0, -5.6]`; face it with `yaw: 0.25`. Pass `fence: false` to a desert helper (`items.fence.visible = false`) whenever the lens looks into the yard, or the rails cut across the cards.
- **Groups stand close.** `frameShot` backs off until every head fits across the 9:16 frame, so two cards 1.1 m apart can never be bigger than a full shot. Stand pairs about 0.75 m apart and stagger them in depth (z ± 0.1); a group of three about 0.7 m apart.
- **Cab set-ups:** windshield shots sit just above the hood (`pos [-0.35, Y0 + 1.6, -1.9]`, `fov` 50–54), so the hood is a sliver, not half the frame; POV shots look down enough (`look` y about 1.0) to put the wheel and gauges in the lower third, with the person beyond the hood within 0.5 m of its nose and `card.behind = true`; side shots aim the look 0.2 m below the head so the face sits above the caption band.
- **Props change hands on the word, in any frame order.** Keep a prop's state in a small table of `[t, apply]` steps where each step sets the whole state (on the floor or in the hands); a dropped glass falls in the card's own space (`HANDS.hold`), and its fists hide when it leaves the hand.
- **Fill the frame with the person, not the ground.** `frameShot` puts heads 40–44 % down by default; only override `headAt` upward for a reason.
- **Put the story beat on screen as a thing.** A missing truck is a MISSING poster or an empty pad with an oil stain; "the town copied him" is a street of pink trucks; "ran out" is a SOLD OUT sign over empty shelves; a sheriff's car has a star on the door. `makePoster({ lines: [[text, colour, px]], w, h, post, star })`.
- **One colour story for the hero prop.** Track its state across shots (red → half pink → pink) and never show the finished state before the action.

## Lip sync and Hindi
A quoted line's mouth: `lipKeys(WORDS, first, last, { open, shut, special })` gives `[film s, face]` keys, one opening per syllable, English or Hindi. Hindi Shorts: `guide/hindi.md`.
