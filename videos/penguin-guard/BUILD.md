# Build notes: Why Penguins Hired a Chicken Farmer's Dog

One shore is built once (`world.js`, `map.js`); the 18 beats are windows on one film clock (`time.js`). One camera curve (`map.js` ROUTE). Everything is a pure function of film time.

| Step | Command (from the repository root) |
|---|---|
| Voice trim | `cut_take.py`, then `tools/asr_words.py videos/penguin-guard` |
| Camera and hands, no browser | `node videos/penguin-guard/route_check.mjs` |
| Planted paws, no browser | `node videos/penguin-guard/paw_check.mjs` |
| Numbers per beat | `node tools/qa.mjs videos/penguin-guard --beats 1,2,..18`, `node tools/qa.mjs camera ...`, `python3 inspector/pace.py ...` |
| Sound | `node sound_data.mjs`, `sounds.py <folder of CC0 recordings>`, `sound.py`, `tools/audio/mix.py videos/penguin-guard`, `hero_check.py` |
| Film | `python3 videos/penguin-guard/render.py final` (parts of 6 s; `--only 30,36` renders parts again) |

- Animals: one sculpted skin each (`sculpt.js`, `critter.js`), three-jointed legs that reach for paws planted in the world (`beasts.js`, `legs.js`), fur in shells.
- The sea is a planar mirror with a tide; the drawing in the sand is washed by its own wave (`things.js`).
- Every footstep in the sound is the picture's own footfall (`sound_data.mjs`).
- `render.py` loads the live files: do not edit a `.js` file while it runs.

## Different from the storyboard
- 17: the farmer and the mayor are in their own clothes in the storm, without oilskins; rain, wave and wind carry it.
- 18: the rearing dog's mouth is beside and above the trapper's face, not straight over it; the sardine still lands on his nose. The third dog stands at the right edge.
- 1: the last penguin stumbles in the grass where it can hardly be seen.
- 2, 14, 15: the hops are 7 cm, lower than drawn.
