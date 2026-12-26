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
