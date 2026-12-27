# Approvals: Why Utah Throws Fish Out of Planes

- 26 Dec 2026: idea and notes from the user. Language: English (Story Not Heard).
- 26 Dec 2026, STOP 2: the user approved the script (`script.txt`, 240 words, 17 lines) and the title. Use both word for word. Next: a short fast voice sample (Standing Order 21), then the full take.
- 26 Dec 2026: voice take received (82.2 s). Pauses shortened to 75.5 s, no speed-up; it matches the script. Storyboard v1 written, awaiting approval (STOP 3).
- 26 Dec 2026, STOP 3: the user approved storyboard v1, including small test pictures while building. No sound asked for yet. Next: build, numeric QA, board (STOP 4).
- 26 Dec 2026: film built (17 beats). All 17 pass `tools/qa.mjs` and are locked; camera height check 1.3 turns per 10 s (max 3); joins, faces and draw order checked in stills. Board shown at STOP 4, awaiting approval and the "cloud or PC?" answer. No video rendered yet. No sound asked for yet.
- 26 Dec 2026, STOP 4: the user approved the board and chose the cloud. Half-size motion draft first, then the full render. No sound asked for.
- 26 Dec 2026: motion draft (half size) checked at 5 frames a second. Fixed: the lake changed colour in one frame at 62.6 s, false stripes on the lake, the lens drifting along the mule and the plane, focus jumps in four pans, a white-out in the cloud, the lever over the pilot's mouth, a second coffee splash, the followed trout out of frame. All 17 beats pass again and are locked. Full render started (cloud).
- 26 Dec 2026: full video rendered on the cloud (2,283 frames, 60 minutes) and checked frame to frame; light upload file 64 MB (CRF 23), full one 108 MB. Voice only. Sent to the user, verdict awaited.
- 26 Dec 2026: the user watched the video and asked for sound effects ("Add sound effects"). Effects only, no music. The plane is the hero sound (Standing Order 28, now on main): heard before it is seen, loudest over the lens.
- 26 Dec 2026: sound effects added (`sound.py` -> `audio.json`, 88 cues, all made in code, no recordings, no music). The plane sits 5 to 9 dB under the voice at its big moments. New library sounds: propplane, bray, bigyawn, fishflap, fishrain, slidewhistle. Checked with numbers and speech recognition, not by ear. File: `out/fish-plane-sound.mp4` (65 MB). Sent, verdict awaited.
- Rule 30 on `main`: progress stays on this video's branch until the user calls the video finished; then merge `main` and move the notes into `channels/english/`.
- 26 Dec 2026, verdict on the version with sound effects: "great perfect i like the colors and the scenes near the pond you make the flowers in the grass and camera movements everything perfect". FINISHED: change nothing.
- 26 Dec 2026: the user made the colours and the flowers in the grass a rule for English outdoor videos ("Keep it as a rule"): `channels/english/RULES.md`.
