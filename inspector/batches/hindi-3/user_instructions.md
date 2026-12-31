# The user's instructions for the five films of hindi-3 (31 Dec 2026)
> "this time I want you to find out the real stories that can be covered and looped under 75 seconds. So this time we will be covering real stories. And one more thing, we need to add more expressions, more scary sounds, heartbeat sounds to make the video more realistic."
> "I want you to start all five of them parallelly ... you need to make these five videos parallelly and don't forget to loop them."

What that means here (our reading):
1. **Real stories.** Facts have two sources. A ghost, a curse or a cause nobody proved is told as what people say or believe. Invented staging (who you are, what you see that night) must not be passed off as a recorded event.
2. **Under 75 seconds,** replacing 70 for this batch, and the "over 55 s" row in `MAKER.md`. Run `node tools/script-check.mjs videos/<slug> --max 75`. The voice is still fast (rule 21).
3. **The loop is a must.** The last line runs into line 1 in words, the last picture meets frame 0 (place, camera, light, people), and music and heartbeat join without a gap. Name the loop in the storyboard and look at the last frames and the first ones side by side.
4. **More expressions.** Fear is built in steps on every face (doubt, dread, breathless or glance, one shriek), with body and hands; plan each step on its word. Tools: `kit/horror.js`.
5. **More scary sound.** The heartbeat starts slow, speeds up with the danger and stops dead just before the biggest scare. Recorded CC0 breaths, gasps, whispers, screams, knocks, creaks. They must be heard on a phone (HI-F2, HI-F5), and every word stays clear.
6. Rule H6 stands: the one scary connection is felt at once with the sound off; every person is a new character.
