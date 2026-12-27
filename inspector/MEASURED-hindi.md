# What the Hindi films measured (Small Tales only)

Made by running the same tests on all 25 finished films, so the limits do not come from a few recent ones. Camera numbers: `tools/qa.mjs camera`. Voice numbers: the final `vo.wav`.
Height and tilt = changes of direction per 10 s; wobbles = places of steady up-and-down; jolt in m/s2; tremble in degrees; stops = stop-and-go per 10 s; turn = fastest, degrees a second.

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
