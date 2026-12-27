# What the engine's tests can and cannot see (both channels)

The films' own numbers are kept apart: `MEASURED-english.md` and `MEASURED-hindi.md`. Never use one channel's limits for the other.

## The finished files
Only four finished films are kept in the repository as video (Airship rope, Cherry helicopter, Elephant fence, Manali tent 1), so the limits of `film_check.py` for the picture itself rest on those four and on three copies damaged on purpose.
| Test | Result |
|---|---|
| Trembling lens, 5 px | caught: 7.4 against 0.5 to 1.0 in the finished films |
| A thing there for one frame; a thing that appears in one frame | both caught, first in the list |
| Soft for 0.4 s; frozen for 0.8 s; voice 120 ms late | all three caught |
| Cherry helicopter's arrival, which the user could not hear | fails: loudest -14.3 dB, on the whole -22.0 dB against the voice |
| Fish plane and Elephant fence hero sounds, accepted | loudest -2.1 to -9.2, on the whole -7.0 to -16.4 dB |
| Elephant fence, "Perfect" | no FAIL |
| Telling voice takes apart | 6 of 6 right (3 English, 3 Hindi), and a foreign take was refused |

Not measured: how the picture of the other 21 films would score, and anything by ear.

## One go instead of drafts (27 Dec 2026)
`onego.mjs` was tried on three versions whose faults were already known from inspected drafts, without drawing a film. A trace takes under a minute, the whole check with its pictures about 6 minutes; the drafts and their inspections took 2 h 17 min on Buried underwear.
| Version | Serious faults the inspectors had found | Found by the trace | Missed |
|---|---|---|---|
| Duck army, round 1 | 9 | 5 (jar, newspaper, cap, basket in part, and the later card and hat) | dam changing colour; broken vacuum head; hero snap that misses; bucket in front of her: these need the pictures |
| Duck army, round 3 | 2 | 2 (cap at 25.6 and 26.5, newspaper at 12.17) | none |
| Buried underwear, round 1 | 3 | 3 (flag 13.93, sock 22.70, pair 70.70) | none; it also names the magnifying glass at 51.2, which two inspectors found only in the finished film |

It cannot see: colours and reflections that jump, soil or cloth cutting through each other, shapes that are badly made, contact that misses by a little, shimmer. The pictures and the inspector are for those, and what still slips through is repaired in the finished film by rendering only those seconds.
False alarms are normal (a prop changed behind something, a flip-book drawing): each is one look at one picture.

**Fault in the tool, fixed 27 Dec 2026 (found by the Break the Cup maker):** `onego.mjs` never saw the lines `- FAIL ...` of `tools/qa.mjs` and could report "all beats pass the numbers" when beats had failed. One-go reports made before this fix prove nothing about the beats: run it again. A non-zero exit without a readable line now counts as a FAIL too.
