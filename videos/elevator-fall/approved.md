# Approvals: The Elevator That Fell 75 Floors

- 23 Dec 2026, STOP 1: the user picked this idea (scored 23) from an earlier list.
- 23 Dec 2026: script v1 written and fact-checked, awaiting approval (STOP 2). True story of a real person: no mocker and no invented quotes, so script-check's mockery rule fails on purpose.
- 23 Dec 2026: the user asked for under 55 seconds, no pauses, and an opening full of action: either the date first, or "you" first and the date later. Script v2 written ("you" first), awaiting approval.
- 23 Dec 2026, STOP 2: the user approved script v2 with the "you" opening (script.txt, 168 words, 13 lines, sha256 42c48096651d…) and the title. Use it word for word.
- Next: the user's voice take (fast, energetic, under 55 s, no long pauses; never speed it up past 1.05x), then the storyboard (STOP 3).
- 23 Dec 2026: voice take received (take_original.wav, 59.9 s). Complete, every word matches; the speaker says "28th", so script.txt line 7 now reads "July 28th, 1945" (captions = spoken words). 24 gaps cut for "no pauses", no speed-up: vo.wav 51.4 s, film 51.84 s.
  Storyboard v1 written, camera route tested with numbers, awaiting approval (STOP 3). No sound asked for. Nothing rendered.
- 23 Dec 2026, STOP 3: the user approved storyboard v1, including small test stills on the cloud.
- 23 Dec 2026: built (time.js, props.js, scene.js, base.js). All 13 beats pass the numeric QA and are locked. Board (out/board.jpg) and key moments (out/key_moments.jpg) made, awaiting approval (STOP 4), then ask: cloud or PC?
  Changed from the storyboard: the man with the coffee and the typist come back as the people seen at the top; she is found already at the lever after a taxi hides her (not seen walking in); rescuers run in from off screen.
  Not yet checked: the film in motion (needs a draft render, which needs the user's OK), crutch steps, sound.
- 23 Dec 2026, STOP 4: the user approved the picture board and chose the cloud for the video render. No sound asked for: voice only.
- 23 Dec 2026: draft checked in motion. Fixed: gloves and sleeve flame popping in at 6.7 s, the lens passing through a girder at 35.6 s, a blank ramp at 45 s, and a flame that depended on draw order. All 13 beats locked again.
- 23 Dec 2026: final cloud render delivered (elevator-fall.mp4, 51.9 s, 1080x1920, 30 fps, voice only, -16.0 LUFS, no frame spikes). Still soft: about 0.3 s of nearly blank surface near 35.5 s and empty fog near 22.3 s. Waiting for the verdict.
- 23 Dec 2026: the user asked for music and effects. audio.json (58 cues, score-style music, hushed for "You're safe", the frozen moment and her name); no picture re-render. Numbers all pass (-14.0 LUFS, voice 15.8 dB over the bed); speech recognition hears the script on the mix. Not checked by ear. Delivered as elevator-fall_sound.mp4, waiting for the verdict.
