# Approvals: Why Farmers Blow-Dry Their Cherries

- 26 Dec 2026, language: English (Story Not Heard).
- 26 Dec 2026, STOP 1 and 2: the user approved the idea and the script (`script.txt`, 235 words, 17 lines) with its title. Use it word for word.
- Length: like frozen fruit, about 69 s (user). Next: the voice take, a short sample first (Standing Order 21).
- 26 Dec 2026: voice take received (84.1 s). Pauses shortened to 73.9 s, no speed-up. "Want to" changed to "Wanna" to match the take. Storyboard v1 written, awaiting approval (STOP 3).
- 26 Dec 2026, STOP 3: the user approved storyboard v1, including small test pictures while building. No sound asked for yet. Next: build, numeric QA, board (STOP 4).
- 26 Dec 2026, during the build: the user asked for these techniques "wherever applicable": displacement mapping, fractal trees, alpha masking, procedural textures, soft shadows (PCSS), ambient occlusion (GTAO), planar reflection, flow map, particle system, volumetric lighting, emissive + bloom.
- 26 Dec 2026: film built (17 beats). All 17 pass `tools/qa.mjs`; joins, faces and the opening checked in stills. Picture board shown at STOP 4, awaiting approval and the "cloud or PC?" answer. No video rendered yet. No sound asked for yet.
  Differs from storyboard v1: the camera goes back over the wall instead of through the gate; the sister stands on a crate behind the wall; lightning, a swirl of leaves and three new roles for water (mirror puddles) added.
- 26 Dec 2026, before the board was shown: Standing Order 27 arrived from the other chat. The first camera FAILED it (4.2 height turns per 10 s, max 3). Fixed: one height (1.5 m) for every ground scene, no hops over the car and wall, rotor shake cut. Now 1.7. All 17 beats re-measured, all pass.
  Render estimate on the cloud: half-size draft first (about 20 min), then the full film about 2.4 s a frame, 1.5 to 2 hours. Use few workers and short parts: four heavy jobs at once ran out of memory.
- 26 Dec 2026, STOP 4: the user approved the picture board and chose the cloud. Wanted: one low-quality preview and a full-quality download link.
- 26 Dec 2026: preview sent (540x960). While the full version rendered the user asked for sound effects and a final file that is not heavy, "just enough so it looks good on YouTube". Effects made in code (`sound.py` -> `audio.json`, 86 cues, no recordings, so no licence question), no music: `mix.py --no-music`. A music track is prepared in `audio.json`, not used unless asked.
- 26 Dec 2026: final film delivered: `final/why-farmers-blow-dry-their-cherries.mp4`, 1080x1920, 30 fps, 74.5 s, 8.3 Mbit/s, 77 MB, -14 LUFS. Full render took 65 minutes on the cloud (15 parts of 5 s, 4 workers).
- 26 Dec 2026: verdict "Finished as it is". Change nothing.
- 26 Dec 2026, final verdict: "brilliant", "rest is perfect"; one flaw, the helicopter and its wind are too quiet on arrival (Standing Order 28 for the next films). **Project closed: do not re-render.**
