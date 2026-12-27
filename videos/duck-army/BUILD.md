# Build notes: Why This Vineyard Hires 1,000 Ducks

One farm is built once (`world.js`); the 18 beats are windows on one film clock. One camera curve (`map.js` ROUTE). Everything is a pure function of film time.

| Step | Command (from the repository root) |
|---|---|
| Voice trim | `python videos/duck-army/trim.py`, then `tools/asr_words.py videos/duck-army` |
| Camera test, no browser | `node videos/duck-army/route_check.mjs` |
| Feet and crossings, no browser | `node videos/duck-army/flock_check.mjs` |
| Numbers per beat | `node tools/qa.mjs videos/duck-army --beats 1..18` (name the beats: without them it reports "locked") |
| Sound | `sounds.py <folder of CC0 recordings>`, `sound.py`, `tools/audio/mix.py videos/duck-army`, `hero_check.py` |
| Draft, final | `python videos/duck-army/render.py draft`, then `final` (parts of 6 s; `--only 30,36` renders parts again) |

- Motion blur is off, so the inspected draft is the same picture as the final.
- `render.py` loads the live files: do not edit a `.js` file while it runs.
- 1,000 ducks are instanced at three levels of detail; the neck bends in the vertex shader (`duck.js`). Feet are planted by distance walked (`flock.js`).
- Zero-length normals gave black squares; `Kit.add` repairs them.
