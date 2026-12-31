# Answers to the Inspector

## Plan gate, round 1 (9 serious, 6 small): all repaired in storyboard v2 and `map.js`
1. No fire on "on fire": the test lines are now 44 m long, the lens stands between them; both are in the frame from 2.6/3.0 to 4.9 s (tested).
2. and 3. Lens through the chief: both paths go round him; the route test now keeps the lens 0.75 m from every person in every frame.
4. The landings: touch-down point, run and place for each bomber (`LAND` in `map.js`), 16.6 m span between pipes 19 m apart, distances tested.
5. The crew: two flyers stand at the board, in the test.
6. The jeep: 23 m/s at most (tested), reaches the right pipe at 40.0 s, in the frame all the way.
7. The gate: engines and firemen have places, the lens stands south of the lane at 7 m, both firemen whole in the frame until "bucket".
Small: rows for hanky and loop torch; no cap, no fireman's helmet; the chief has whiskers instead of a moustache and a wine-red tunic without metal buttons; his run is tested from 8.3 s; chalk after the fourth touch-down; three fog trips named; both ends of the board and of the tank's letters tested.

## Plan gate, round 2 (1 serious, 6 small): repaired in storyboard v3 and `map.js`
Serious: the convoy. All three engines now come from the left in one line and the lens looks back along the lane at them: noses of all three in the frame 69.7 to 70.6 s, two until 70.9 (now in `route_check.mjs`).
Small: 1 bombers park 12 m further north, fog of the loop described; 2 the engineer is whole in the frame through the whole insult (tested 12.6 to 14.8 s); 3 "one of the two that are left"; 4 the mechanic moved into the picture (frame 0 and beat 3, tested); 5 the jeep is no longer said to be seen rolling in; 6 the two at the board are ground crew who waited there, not the bomber's crew.

## Plan gate, round 3: PASSED. Small points, carried into the build (the storyboard file itself is not edited any more)
1. The mechanic in the smoke stands at (-8.6, -0.3), left behind the chief, inside the frame. 2. The first engine does not pass the lens: it brakes beside it; the sound is a roar that swells and brakes. 3. "Moustache blows" (beat 7) is his whiskers and hanky: he has no moustache.

## Before the picture gate: my own pass over every LOOK of `onego.mjs`
Repaired after the first go: the black smoke now rolls out on the words "black smoke"; the flames rise twice as high on "shoot up"; the jumpers leave the bomber's door instead of appearing in the sky; she no longer jumps back while she walks off (68.7); the bomber of beat 1 and the four that land fade into and out of the haze; the bucket is set down and lifted in his hands; nobody changes place in view (15.0 happens behind the chief's face, which fills the frame); the chief stays inside the frame at the searchlight; the lens climbs higher over the landings so all four planes can be counted; the end of the runway lies in haze.
What is still listed, and why it is right:
- **pops** 11.27 thrown water: it lands. 14.97 wrench and feed pipe: far away, hidden by the chief's face in that frame. 21.23, 21.47 parachutes: two folded packs leaving the bomber's door, about 1% of the picture. 35.5 to 36.0 and 56.7 to 59.1 propellers: the spinning disc and the standing blades take turns as an engine coughs or slows down, and the lens drops past the wing. 43.70 bucket: from the grass into his hands. 50.43 bomber: 190 m away in the fog, no light on yet.
- **swaps, jumps** of bucket, torch and wrench: they are in a hand, and the hand changes pose (these people act pose to pose, without in-between drawings).
- **people** 14.97: see above. 40.90 the jeep turns round, far away in the smoke. 43.77 he straightens up. 44.77 her running step.
- **hands**: the poses are this film's own (`cast.js`), which the trace does not know; the drawn round hands are now marked for it.
The first goes hung at the pictures: the browsers ran out of memory at about 280 pictures. Nothing was skipped: the last picture was drawn on its own and the check ran to its end.

## Picture gate, round 1 (4 serious spots, 11 small): repaired together
Serious: (P16, P21) the tank is taken away while the lens is among the drops, so nothing crosses the lens at 65.5 to 65.8. (P24) every flame now ends in moving tongues inside its own panel: no straight top, side or foot. (P13) the cockpit's upright post stands in front of the pilot's cheek no more; both faces are free from 33.9 to 35.9. (`also`) the runway no longer mirrors in a grid: soft broken streaks of firelight that die out towards the middle.
Small, repaired: the bell sits on the bonnet; no tree tops in the night sky; the searchlight beam has faded before the lens looks down on it; her torch goes out of sight in the smoke; the man in the nightcap has no spikes; no stars in front of the moon, and the moon is gone before the sun comes; loop: the mechanic's face, the flames and the wing lights of the last frame are those of frame 0; the chief runs in front of the rack.
Small, left as they are: the bucket lift is pose to pose (three held poses, always in his hands). The pass by the chief's face at 14.9 is on purpose: his face hides the change to the next day and place. The caption touches a face for 0.15 s at 30.5 and 36.4 while the lens dives; no word or face is lost.

## Final gate: my own look at every LOOK of `film_check.py`
P3, P4, P5, P8 (1.5, 6.2, 9.6, 11.2, 15.0, 25.9, 30.5, 36.0 to 36.5, 46.8, 62.3, 65.6 to 65.9, 69.2, 75.4): each is the lens moving fast, opened frame by frame in `04_look_here_*`; nothing appears or vanishes by itself. 15.0 is the pass by the chief's face on purpose. The soft seconds are fog the story flies through (36.2, 65.7).
P7 (74.0, 74.5): the chief shouts and shakes; the picture around him is steady. S4 (54.4, 0.62 s): the first bomber roars past; the gap is the hero sound's place.
Speech recognition hears the same words in the full mix as in the voice alone. The second file, `runway-fire_effects_only.mp4`, has the same picture without music.

## Final gate, round 1 (2 serious, 6 small): repaired together
Serious: (6.3 to 6.9, and its milder twin at 57.3) a flame close to the lens is now drawn as one: a narrow foot on its burner and long licking tongues, no flat top, side or foot. (42.5 to 43.4) the chief now holds his white, blue-dotted hanky to his mouth, with the forearm in front of his whiskers; in between he waves the smoke away with it.
Small: the thumbnail is second 56.3 (passes `cool.py`, one big bomber, both walls of fire, drawn at double size); the pose after the throw has an in-between (11.6); the burner behind the chalkboard woman no longer glows. Left on purpose: the pass by the chief's face at 15.0, the caption for 0.1 s at 36.45.
Rendered again: the parts 0-16, 40-48, 56-68 and 72-76 (every part in which a flame comes close to the lens, so the fire looks the same everywhere).
