# Answers to the inspectors
**Plan, round 1:** all six serious faults and all small ones repaired in `map.js` and `storyboard.md` v2, except:
- *Voice trims under 0.1 s (24 of 64):* left as they are. Every one lies inside a stretch of silence measured under -39 dBFS, at least half of the kept pause stays on each side, and speech recognition still finds every word, so no consonant is touched. The rule protects consonants; undoing the 24 would only make the pauses uneven.
**Plan, round 2:** all repaired (v3). The dial now stands behind the car's tail, clear of the wing, and `route_check.mjs` has a line-of-sight test. The two voice trims at "team" and after "its" are undone; the other 22 small ones stay as the inspector allowed.
**Plan, round 3:** the can stands beside Mechanic A (-9.5, -11.35), its size is in the plan, and `route_check.mjs` measures how much of the fan is hidden. The green flag at 61.9 is dropped, the chief's hand moves to 67.6-67.9.
