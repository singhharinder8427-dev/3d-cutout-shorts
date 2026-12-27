# What every finished film measured (26 Dec 2026)

Made by running the same tests on all 25 finished films, so the limits do not come from a few recent ones. Camera numbers: `tools/qa.mjs camera`. Voice numbers: the final `vo.wav`.
Height and tilt = changes of direction per 10 s; wobbles = places of steady up-and-down; jolt in m/s2; tremble in degrees; stops = stop-and-go per 10 s; turn = fastest, degrees a second.

## English (Story Not Heard)
| Film | The user | Length s | Words a min | Longest silence s | Height | Tilt | Wobbles | Jolt | Tremble | Stops | Turn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ghost-army | loved the detail; camera and feet flagged | 58.1 | 187 | 0.15 | 5.1 | 4.4 | 4 | 16966 | 5.68 | 4.4 | 4506 |
| cow-eyes | static opening, dummy lions | 58.5 | 191 | 0.38 | 4.1 | 5.3 | 3 | 2507 | 3.52 | 5.6 | 983 |
| dutch-waterline | "amazing" | 57.7 | 207 | 0.18 | 5.7 | 5.5 | 6 | 2029 | 2.71 | 4.0 | 1092 |
| iceland-lava | "99.99 perfect" | 67.6 | 188 | 0.19 | 5.7 | 6.6 | 8 | 1478 | 2.09 | 6.0 | 654 |
| empty-crossroads | "perfect camera movement" | 57.7 | 205 | 0.35 | 3.9 | 5.9 | 2 | 686 | 2.22 | 5.3 | 502 |
| jet-tank | finished | 72.5 | 202 | 0.18 | 5.0 | 5.9 | 2 | 809 | 1.47 | 6.0 | 711 |
| turning-office | camera "on point" | 65.9 | 200 | 0.26 | 4.6 | 5.5 | 3 | 546 | 1.45 | 5.1 | 529 |
| ice-trucker | finished | 68.7 | 208 | 0.29 | 4.4 | 4.9 | 6 | 317 | 2.10 | 2.0 | 720 |
| fake-toll-booth | sound too quiet at first | 71.5 | 196 | 0.42 | 3.7 | 5.7 | 0 | 1827 | 2.49 | 4.1 | 1226 |
| frozen-fruit | results "mind blowing" | 68.3 | 198 | 0.2 | 6.8 | 3.9 | 10 | 941 | 1.03 | 7.5 | 491 |
| pisa-tower | no verdict yet | 69.7 | 194 | 0.38 | 5.2 | 3.5 | 9 | 403 | 0.86 | 5.6 | 250 |
| clasped-graves | finished | 58.3 | 180 | 0.32 | 4.9 | 4.9 | 3 | 132 | 0.81 | 4.2 | 245 |
| storm-fall | "mindblowing" | 53.2 | 186 | 0.27 | 7.0 | 5.9 | 11 | 246 | 0.68 | 3.0 | 158 |
| airship-rope | "awesome" | 48.9 | 203 | 0.18 | 5.8 | 5.0 | 5 | 312 | 1.17 | 4.0 | 389 |
| sea-hand | finished | 49.4 | 204 | 0.3 | 5.0 | 7.0 | 8 | 433 | 1.53 | 4.4 | 346 |
| elevator-fall | no verdict yet | 50.9 | 198 | 0.39 | 7.3 | 7.5 | 12 | 555 | 2.59 | 4.2 | 689 |
| cherry-helicopter | "no flaw in camera motion"; helicopter not heard | 73.6 | 191 | 0.28 | 1.7 | 4.6 | 0 | 346 | 1.00 | 4.7 | 300 |
| cow-magnets | finished | 71.1 | 203 | 0.28 | 1.0 | 3.6 | 0 | 321 | 0.79 | 5.3 | 375 |
| fish-plane | "camera movements everything perfect" | 75.2 | 191 | 0.32 | 1.3 | 3.7 | 0 | 417 | 0.55 | 2.9 | 220 |
| elephant-fence | "Perfect" (first draft: jitter) | 71.5 | 202 | 0.17 | 0.4 | 2.7 | 0 | 31 | 0.23 | 1.8 | 115 |

**What it says.** The films before 26 Dec break today's height rule and many were loved anyway, so these numbers alone do not make a film good or bad. The user's rule 27 stands all the same, and the four newest films are all inside it; three of them (Cherry helicopter, Fish plane, Elephant fence) drew clear praise for the camera or the film.
The rejected first draft of the Elephant fence measured jolt 239, tremble 0.76, stops 4.7; the "Perfect" version 31, 0.23, 1.8. The first limits were set between them (jolt 200, tremble 0.55, stops 3, turn 220). **That was too tight: it made Buried underwear crawl** (user, 27 Dec 2026: "the camera is too slow").
Now `calm/english.json` is the edge of Cherry helicopter, Cow magnets and Fish plane, whose cameras the user accepted: jolt 420, tremble 1.0, stops 5.5, turn 375. The rejected Elephant fence draft would pass these numbers; its shaking came from added shakes, vibrating people and jumping focus, which P2, P3 and `film_check.py` look for.

### How lively is the camera (`pace.py`, 27 Dec 2026)
| Film | Travel m/s | Turning deg/s | Clear moves a minute | Nearly still |
|---|---|---|---|---|
| **Frozen fruit (reference)** | 3.3 | 12.1 | 37 | 37% |
| Cherry helicopter | 4.5 | 16.7 | 31 | 27% |
| Fish plane | 5.4 | 10.7 | 20 | 16% |
| Duck army (round 3) | 2.8 | 11.1 | 20 | 31% |
| Cow magnets | 1.9 | 11.1 | 24 | 37% |
| Elephant fence | 1.6 | 13.9 | 18 | 28% |
| **Buried underwear, "too slow"** | 0.9 | 3.5 | 11 | 61% |

Limits: at least 3.0, 11.5 and 28; at most 40% nearly still (raised 27 Dec 2026: the user called Duck army's camera smooth but not fast enough). Frozen fruit itself breaks the height rule (6.8 turns per 10 s): take its pace, not its bobbing.

## Hindi (Small Tales)
| Film | The user | Length s | Words a min | Syll. a s | Longest silence s | Height | Tilt | Wobbles | Jolt | Tremble | Stops | Turn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| milk-packet | "mind blowing"; voice slow | 58.4 | 183 | 4.93 | 0.31 | 2.2 | 6.7 | 0 | 66 | 1.58 | 3.1 | 384 |
| manali-tent-1 | "great" | 55.5 | 204 | 5.22 | 0.73 | 2.0 | 3.9 | 0 | 100 | 0.80 | 2.1 | 286 |
| second-lamp | **camera bobs, "jitters so much"** | 52.1 | 200 | 5.49 | 0.76 | 7.1 | 9.4 | 12 | 123 | 2.17 | 6.7 | 1179 |
| grandmothers-plate | "absolutely perfect" | 55.0 | 204 | 5.53 | 0.19 | 1.6 | 4.5 | 0 | 22 | 1.23 | 4.2 | 343 |
| two-knocks | finished | 54.7 | 194 | 5.23 | 0.65 | 1.1 | 2.6 | 0 | 11 | 0.26 | 3.7 | 88 |

**What it says.** Second Lamp, the one film whose camera the user rejected, is the worst of the five on every camera number. `calm/hindi.json` sits just outside the praised films: jolt 105, tremble 1.25, stops 4.2, turn 345. Milk packet is a little over on tremble and turn.
Milk packet at 4.9 syllables a second was called "very slow"; nothing was said against the pace of the others (5.2 to 5.5).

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

## Batch english-1 (27 Dec 2026): the first films made with one go and with the cold rule E8
| Film | Length s | Colour balance (`cool.py`) | Thumbnail | Plan rounds | Picture rounds | Final rounds |
|---|---|---|---|---|---|---|
| stolen-sun | 75.3 | -27.8 | -27.0 | 3 | 2 | 1 |
| penguin-guard | 75.2 | -16.9 | -32.1 | 4 (extra one allowed by the user) | 2 | 1 |
| sawdust-snow | 74.5 | -10.7 | -12.0 | 4 (extra one allowed by the user) | 2 | 2 |
| rising-street | 76.3 | -16.8 | -19.5 | 2 | 3 | 1 |
| lightning-mushrooms | 72.1 | -20.2 | -32.9 | 3 | 2 | 2 |

Voices in at 07:05 UTC, films done between 09:42 and 10:49. Learned:
- The trace misses instanced crowds: a row of penguins vanished in one frame and was not listed; an inspector saw it. Not fixed in `kit/trace.js` yet.
- Sawdust snow was sent back after its full render (a coach who popped in, trembling 1.34 px); a camera change meant rendering the whole film again. Its pushed stage said "render running" for over an hour while it was repairing: look inside a chat whose stage does not move.
- **Colour, the user's verdict:** all five "like they are all shooted in winter season". So -11 to -28 is too cold as a look, +14 to +20 too orange. New band for a film: -6 to +6 (ours, not judged yet).
