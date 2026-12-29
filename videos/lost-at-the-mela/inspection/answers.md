# Answers to the plan gate, round 1
All five serious faults and all small ones are repaired in storyboard v2, `route.js`, `time.js` and `route_check.mjs`; nothing is defended.
- "you" at 20.0 s: at the last frame before the jump your head is just outside the right edge (middle at x 1.01 would be half in the picture; the jump is placed so that it is past the edge). `route_check.mjs` prints the exact number.
- Horn: the squeal belongs to the end of the loop (60.1), so in the loop it comes before line 1; at the very first play it is already sounding on frame 0.

# Answers to the plan gate, round 2 (storyboard v3)
Nothing is defended; every point is repaired and now has its own line in `route_check.mjs` (0 problems):
- Loop: first and last steps are the same walk; crowd equal at both ends; eyes, mouths, puddle outside the picture at the join.
- Yellow shirt at the gate: moved into the open, 0.7 s, tested against all three heads.
- Orange hand: closes over 0.45 s in the settled picture. Jump at 20.13: all heads outside. Bittu leaves behind the farmer from 43.4: tested.
