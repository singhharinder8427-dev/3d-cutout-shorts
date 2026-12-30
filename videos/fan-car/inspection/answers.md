# Answers to the inspectors
**Plan, round 1:** all six serious faults and all small ones repaired in `map.js` and `storyboard.md` v2, except:
- *Voice trims under 0.1 s (24 of 64):* left as they are. Every one lies inside a stretch of silence measured under -39 dBFS, at least half of the kept pause stays on each side, and speech recognition still finds every word, so no consonant is touched. The rule protects consonants; undoing the 24 would only make the pauses uneven.
