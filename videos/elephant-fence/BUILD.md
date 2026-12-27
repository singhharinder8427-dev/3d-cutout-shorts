# Build notes: Why Elephants Won't Cross This Fence

Storyboard: `storyboard.md`. Everything is a pure function of film time T; metres; x = east, z = south; the hive wire runs along z = 0.

## Files
- `sculpt/elephant.py` -> `elephant.bin/json` (120k points) and `elephant_mid.*` (32k): one solid skin from a distance field, with bones, colours and ring data. `sculpt/skin.py` -> `skin.png` (cracked hide).
  Needs `pip install numpy scipy scikit-image fast-simplification pillow`; about 1 minute at `--vox 0.009`.
- `elephant.js`: skeleton, planted legs (two-bone reach; the shoulder slides on a long step), trunk shapes (`TRUNK`), ears, eyes, lashes, tusks. `walk.js`: distance walked -> four planted feet. `bulls.js`: what each elephant does and feels.
- `map.js`: every place, every elephant path, the ONE camera curve. `world.js`: sky, light, soil, corn, trees, both fences. `things.js`, `bees.js`, `wear.js`, `cast.js`, `legs.js`.
- `scene.js`: ONE world is built once and all 18 beats are windows on it, so nothing can pop at a join.

## Learned
- One shared world: set the sun's direction before the shadow area is placed, and do the "keep the lens clear" pass yourself for the whole path (`userData.keep`), or frames depend on the order they are drawn in.
  Test: draw the same stills in two opposite orders and compare the pixels.
- **Crossed legs (the user saw it on the board, 26 Dec 2026):** `walk.js` planted every foot on the opposite side from its own leg, so every walking elephant crossed its legs. No number caught it.
  Now: each foot is planted under its own shoulder or hip and stays planted; in a turn the steps get short (`L1`), as with a real animal; an elephant backs away from the wire before a wide U-turn (`uturn`);
  paths hand the step count on to the next (`chain`), so feet never jump. Checks: `userData.crossed` asserted in every beat ("no elephant crosses its legs"), and an arithmetic test of every frame
  (feet on their own side, planted feet not slipping, top speeds: keep a walk under about 3 m/s and a flight under 5).
  Check a walking animal from the FRONT and the BACK, not only from the side. Word indexes are not seconds: `W(169)` was 0.3 s after `W(166)`, and an elephant crossed 7 m in that time.
- The herd waits in the bush from nightfall and goes back there (`walkAt(..., keep)`), so no elephant appears or vanishes in the picture.
- **See-through things need a fixed drawing order** (`renderOrder`): bee wings over a hive's glow were layered by distance, and the order could flip with what had been drawn before (a few pixels; the lock check caught it).
- Trunk shapes were solved with arithmetic (tip place and direction), not by eye.
- Hives stand 4 m apart here, 10 m in the study, so one picture shows several.
- Differences from storyboard v1: the grandmother does not pray in 7 (the farmer watches the giants instead); the swatter is not on her belt later; the old neighbour is not shown hanging a hive at the end.

## Why the first draft shook and blurred (26 Dec 2026, user: "too much jitter and shakes moreover abnormal blurs")
- **Shakes added on purpose** (16 events, up to 3 cm at 10 swings a second) plus a constant hand wobble. Removed. Weight is shown by what is on the ground: the cup, the dust, the panels.
- **130 camera landings in 72 s, 90 of them reached in 0.2-0.6 s** (a push on every boast, small re-aims inside a sentence). Now one or two per spoken line, only drifting in between, and the whole curve is averaged over half a second (`SMOOTH` in `map.js`), across the loop too. Nothing can jump.
- **Focus racked and switched** between fixed distances and "nearest face" (which changes in one frame when somebody enters the picture), at full lens strength, so faces and elephants went soft. Now the distance glides with the lens and the softness behind the subject is small and constant (`strength: 0.2 * focus`).
- **People and props vibrated** at 20-90 rad/s, faster than 30 frames a second can show. Nothing is above about 13 now. While the salesman talks only his mouth moves (`laugh` / `bliss`): before, the whole face flipped several times a second.
- **Every rule had passed.** New rules in `node tools/qa.mjs camera`: no jolts, no trembling, no stop-and-go, no whips (`CALM`).
- **Judge a preview at 720 wide or more** (`--width 720`): at half size everything looks a little soft and nobody can judge the focus.
- **The ground flashed for single frames** (the first draft had dozens of these): soil patches lay 6 mm above two 520 m triangles, whose depth is rounded roughly by the software renderer, so whole patches vanished for one frame. Big ground sheets need small cells (4 m) and patches on them need `polygonOffset`. Found by measuring the ground's detail frame by frame, not by looking at stills.
