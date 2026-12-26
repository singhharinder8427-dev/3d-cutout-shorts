# Approvals: Why Farmers Feed Their Cows Magnets

- 26 Dec 2026: the user brought the idea and title (number 23 on their list) and wants the camera to travel down inside the cow.
- 26 Dec 2026, language: English (Story Not Heard).
- 26 Dec 2026, STOP 2: the user approved the script (`script.txt`, 240 words, 17 lines) and the title. Use it word for word.
- 26 Dec 2026: voice take received (76.9 s, every word matches). 31 pauses shortened to 71.5 s, no speed-up. Storyboard v1 written, awaiting approval (STOP 3). Nothing built or rendered.
- 26 Dec 2026, STOP 3: the user approved storyboard v1, including small test pictures while building. No sound asked for. Next: build, numeric QA, board (STOP 4).
- 26 Dec 2026: film built (17 beats, 72 s). All 17 beats pass `tools/qa.mjs` and are locked; `qa.mjs camera` passes (1.0 height turns and 3.6 tilt turns per 10 s); all 16 joins compared; frames do not depend on draw order. Picture board shown at STOP 4, awaiting approval and the
  "cloud or PC?" answer. No video rendered. No sound asked for yet.
  Differs from storyboard v1: ten X-ray plates on a wall instead of ten cattle walking past; only her cow walks behind the live screen; the vet stands instead of kneeling; the judge walks in on fair morning; a small heart glows on her cow's chest on "heart".
  Render estimate on the cloud: about 1 s a frame in a light scene with 4 workers, more with both cows in view: roughly 1 to 2 hours for the film, about 15 minutes for a half-size draft first. Not measured on a whole beat.
- 26 Dec 2026, STOP 4: the user approved the board and chose the cloud ("Render on the cloud"). Half-size draft first, then the full render.
- 26 Dec 2026: half-size draft (12 minutes) reviewed in motion; fixed: tongue left hanging, a snap sideways, a one-frame stand-up, wrong focus on the bodyguard, the tiny magnet and the last mouth, a strap in the throat, straw across the lens. All beats re-locked. Full render started on the cloud.
- 26 Dec 2026: full film rendered on the cloud (`out/cow-magnets.mp4`, 71.96 s, 1080x1920, 89 MB, voice only; about 76 minutes). Checked in motion: no black, frozen or silent stretch, voice in line with the approved take. Two faults fixed and only 18-30 s and 66-72 s
  rendered again (about 20 minutes): "MOST MILK WINS!" ran off its poster, and the nostrils were saw-toothed in the last half second. All 17 beats re-locked. Sent to the user; verdict awaited. Sound not judged by ear. No music or effects asked for.
  Open question for the user: the channel rule E3 (lighter, less orange skin, from the Elephant fence Short) arrived on `main` after this board was approved; the vet and the woman in red are brown here, as on the approved board.
- 26 Dec 2026: the user asked for music and effects ("Add music & effects"). Made in code: `sound.py` -> `audio.json` (83 cues, 69 a minute; one country band that loops with the film, stops for jokes and goes quiet inside the cow). Ten new sounds in `tools/audio/sfxlib.py`. All audio numbers pass
  (-14.0 LUFS, voice 13.3 dB over the rest); speech recognition hears the same words as in the voice alone; picture unchanged (same video data). File: `out/cow-magnets_sound.mp4`. Not judged by ear. Verdict awaited.
- 26 Dec 2026, verdict: "Video is finished" (the version with music and sound effects). PROJECT CLOSED: do not re-render or change anything.
