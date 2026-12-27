# Answers to the LOOKs of the one-go report (picture gate)
- **"A thing appears / vanishes" at 24.2, 25.3, 28.6, 36.9, 39.1, 40.1, 42.1, 43.6, 47.0, 48.0, 57.4 s:** the legs. Somebody starts or stops walking, and the drawn legs hand over to the jointed ones in the same place in the same frame.
- **8.47 s, a thing with the boy:** the wood chips that stick to his hat and face, in the burst as the sled hits.
- **29.53 s, snow on the bridge:** the last strips of it melt away while the summer sun comes up in fast time.
- **48.27 s, a thing with the boss:** the mud on his jacket, in the splash as his knees hit it.
- **65.17 s, arm:** the boy's arm is back at his side before the pose changes.
- **8.40 s sled; 37.30 s keeper; 56.47 s scientist:** fast things that stop or turn a corner: the sled hits the wood; she runs down the pile; he walks round the board behind it.
- **11.43, 29.1, 68.6 to 70.6 s, lever, poles:** the lens swings past them, or they move with the hand that holds them.
- **39.1 to 40.7 s shovel, 44.70 s flag:** in the hand all the time; the arm changes pose and the thing goes with it, like every pose in this style.
- **7.57 s sled:** it slides downhill with the boy on it. **68.8 to 70 s skis:** on the racers' feet.
- **25.47 s mop:** his right hand has the handle from 25.34 s and lifts it. **25.83 s mop:** the toss itself. **72.73 s mop:** he lets it slip through his hands, strings down, as he starts to cry.
- **44.63 s flag:** the coach swings it down as the start.

Changed from the storyboard: frame 0 is seen from the west with a heap of sawdust feeding the blower; the sad snowball sits beside him at the end instead of under his arm; the coach stands behind the line of racers' start; his run is 3.2 m with a slide of 1.0 m; heat at night is rose and lilac instead of gold (cold colours, E8).

# Repairs after picture round 1
- Snowman and tin cup: both now have an ordinary line arm with an elbow, joined at the shoulder; they stand closer; the loose dot is gone.
- Board: a "?" and an empty outline until the count starts on "hill like hers"; then number and drawing rise together to 74%.
- Mop: the end of its handle is in her fist until he has it.
- Snowball: a plain white lump until he skids into it; it turns round and shows its sad face on "one sad".
- 9.3-10.3 s: two blue mittens stick out of the wood and wave; the boy wears them.
- 65.4 s: he leans his head to the coat. 45.0-45.5 s: the bucket stays in the wood. 10.55 s: his face is clear of chips. 31.95 s: he wrings a twisted cloth. 57 s: the scanner line fades out with the count. The floating leaves and the grey church spire are gone. 73.9 s: longer empty gap in the swing; his side turns back to April after it has left the picture.

# After picture round 2 (passed): the small faults repaired before the render
Boss holds the cloth with his own two hands; the boy's hood arm is short and in front; her cup arm bends outwards; the mop turns inside her fist at 71.4 s and inside his at 72.7-72.9 s; the bucket bites into the wood; the white village walls behind the trees are grey-blue. Left: she leaves and comes back in the loop swing (73.85-74.0 s), which is the loop.

# Final film: film_check P6 FAILS (1.34 px, limit 1.3). Not hidden, not re-tried until it passes
- Readings: uncompressed render 1.29; three delivery encodes 1.32 (87 MB), 1.33 (92 MB), 1.34 (94 MB, the best quality, the file delivered).
- The same arithmetic on the exact camera path gives 0.44 px; `qa.mjs camera` measures 0.34 degrees of tremble (limit 1.0).
- The tool could follow the picture in 48% of the frames; it counts the others as standing still. A separate copy of its arithmetic gives 1.46 px over all calm frames, 0.81 px where the frames around were all measured, 1.97 px next to unmeasured ones.
- So the maker thinks it is the measurement, not the lens. The Inspector should look for trembling in the motion sheets and in frames in a row, and say what they see.

# Repairs after final round 1
- 67.8 s: the coach (and the racers) stand there from 67.25/67.42 s, while their places are still outside the picture; the lens finds him.
- Trembling (P6): the camera path is smoothed a little more for the whole film (Gaussian 0.11 -> 0.135 s), so every part is rendered again.
- 71.05 to 72.9 s: the two stand nearer together; the planted mop is in her left fist, tips across her chest into her right one, slides out to him and turns down in his.
- 39.03 s: the keeper is there from 38.75 s, outside the picture. 2.1-2.6 s: her face stays above the caption for longer. 52.35 s: the scanner line stops under the roof. 19.6 s: no snow flake at racer 12's nose.
- Left: the snow on the bridge melts quickly at 29.35 s (summer in fast time).
- Result on the new film file: film_check has 0 FAIL; P6 is 1.28 px (limit 1.3). The older P6 notes above are about the first render.
