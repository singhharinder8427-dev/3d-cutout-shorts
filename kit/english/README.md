# The people of Story Not Heard (rule E10). ENGLISH CHANNEL ONLY

Approved and locked by the user on 30 Dec 2026: "Use new style and lock this style merge to main". **Every new English film uses these people.** Never in a Hindi film: those people look Indian and keep the kit's cards.
Finished English films stay as they are.

## What is locked
- **Skin:** paper white (`#fdfdff`) for everyone.
- **Line:** thick and thin like a brush, soft brown-black `#51454c`, never one even line and never pure black. The heavy side follows the way the face turns (`turn`).
- **Legs:** black brush strokes (`legs: { stroke: true }`), always with real boots or shoes. Trousers only when the story needs them (pyjamas, a uniform).
- **Arms and hands:** black strokes with a round black hand (Standing Order 15), sleeves over them.
- **Faces:** our own faces and expressions from the kit (`expr`, `marks`), unchanged.
- **Shine, soft shade, stitching and folds** on every piece of cloth.

## What must change from person to person
- **Hair colour: natural American colours** from `HAIR` in `palette.js`: platinum, golden blonde, dirty blonde, strawberry, ginger, auburn, light brown, chestnut, dark brown, salt-and-pepper, silver. Not everybody ginger. No pure black. In one film no two main people share a colour. Beard and moustache match the hair.
- **Hairstyle: American styles.** Men: `part` side part, `crew` cut, `slick` back, `spiky`, `mullet`, `swept`, `curls`, `sides` (under a hat). Women: `pony` tail, `bob` with a fringe, `long` and straight, `bun`, `waves`, `braids`, `puffs`, `curls`. The style fits the person's age, job and the year of the story.
- **Shirts carry things: at least three items on every main person,** two on background people. They fit the job and the period.
- White skin makes people alike, so everyone also gets a main clothing colour, a silhouette (hat, hair or beard) and boots of their own.

## Shirt items
| Item | How |
|---|---|
| Tie | `neck: 'tie', neckCol, neckCol2` (stripes), `tiePattern: 'dots'`, `tieClip: true` |
| Bow tie, scarf, bandana, hood | `neck: 'bow' / 'scarf' / 'bandana' / 'hood'` |
| Belt with buckle | `belt: '#5a3522'` |
| Pocket with a hanky | `breast: { side: 1 or -1, hanky: '#fff', dots: '#d8392f' }` |
| Pocket with pens, or with a flap | `breast: { pens: true }`, `breast: { flap: '#6a4a26' }` |
| Sewn-on patches | `patches: [{ x, y, color, shape: 'square' / 'round' / 'heart' / 'star' / 'shield', text: 'JOE', stripes, tilt, size }]`, x and y from the top middle of the shirt |
| Suspenders | `suspenders: '#c8392f'` |
| Waistcoat, vest, jacket, robe, dungarees | `over: { type, color, collar, seam, pockets, watch }` |
| Collar, cuffs, sleeve length | `collar`, `cuff`, `sleeve`, `sleeveTo` |
| Shirt pattern | `top: { color, pattern: 'plaid' / 'stripes' / 'pin' / 'moons', p1, p2 }` |
Hats, beards, glasses and things to hold: `wear.js`. Whole people to read: `sample.js`. Copy how they are written, never the people (Standing Order 25).

## Using them in a film
```js
import { Figure, SEAT_H } from '/kit/english/figure.js';
import { HAIR } from '/kit/english/palette.js';
const boss = w.addCard(new Figure({ id: 'my-boss', ... }, { pose: 'hips', expr: 'smug' }));
boss.set('point', 'shout', { turn: 0.6, flush: 0.5 });   // exactly as on a kit card
```
A `Figure` is a kit `Card`: **every kit pose and expression works** (`set`, `swaps`, `hold`, lip sync by swapping faces, tears, flush), so scene code written for cards needs no change.
- **From behind:** expression `back`. **Sitting, facing the lens:** `marks.legs: 'seat'`; the boots stay on the floor, the seat's top is `SEAT_H` (0.41 m) above it; put a real chair there, its back behind the person (Standing Order 26). **Running:** poses `run` and `runL` in turn, or better:
- **Walking:** `walker()` in `walk.js`; its `at(T)` gives `turn` and `gait` for `redraw({ turn, gait, expr })`. Planted boots do not slide. Example: `videos/character-lab/stage.js`. The next `set()` ends the walk.
- Every person needs an `id` of their own: drawings are remembered by `id`, so two people with one `id` look the same.
- **Speed:** a new drawing takes about 0.35 s in the cloud, one already drawn nothing. So change face and pose on words, not on every frame, and give people who stay far away `res: 1` (four times faster and lighter).
- A drawing depends only on its settings, never on the frame before: always `set` or `redraw` from film time.
- `node kit/english/lock.mjs poses out.jpg` shows back views, sitting, running and a dozen kit poses.
- `videos/character-lab/` is the test bench: it puts a person into a finished film's world for a still.

## Made for one film, ready to borrow
- An arm that really reaches a thing (shoulder, sleeve, line arm, hand on the object): `api.arm` in `videos/round-ship/folk.js`. Carrying a bucket, torch or hose, a forearm in front of the face: `videos/runway-fire/`.
- Crouching legs: `crouch`, `crouch2`, `crouch3` in `videos/fan-car/scene.js`. Whether a place is in the picture, so that people change places unseen: `videos/round-ship/seen.mjs`.
- Drawn arms reach about 0.65 m to either side, the card's edge. A dark forearm across a dark shirt cannot be seen: give that pose a longer sleeve (`sleeveTo`).

## Not built yet (build when a film needs it, tell the parent chat)
- A person truly from the side, lying down or falling with real depth (Standing Order 20).
- Sweat drops and dizzy marks that sit outside the head. Costume parts of the kit's own cards (`hat: 'police'` and so on) do not exist here: hats are drawings in `wear.js`.

## The lock
`node kit/english/lock.mjs` (about 10 s) draws ten sample people and compares them with the approved drawing `lock.png`. Run it after any edit in this folder or in `kit/card.js`, and before a push to `main`.
**LOCK BROKEN: undo the edit,** or add it as a new option that leaves the ten people as they are. `node kit/english/lock.mjs save` only after the user has approved a change of the style.
