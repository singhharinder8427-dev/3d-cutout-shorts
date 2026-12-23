# Approvals: The Hand at the Bottom of the Sea

- 23 Dec 2026: the user brought this idea (number 1, scored 21): under 55 seconds, no pauses, opening on "You" or the date.
- 23 Dec 2026: script v1 written, "you" first (script.txt), with a date-first alternative (script_date_first.txt). Awaiting approval (STOP 2).
  True story of a real person: no mocker and no invented quotes, so script-check's mockery rule fails on purpose.
- 23 Dec 2026, STOP 2: the user approved the "you" opening (script.txt, 168 words, 14 lines, sha256 b499f1b62cb0…) with the title. Use it word for word.
- Next: the user's voice take (fast, energetic, under 55 s, no long pauses; never speed it up past 1.05x), then the storyboard (STOP 3).
- 23 Dec 2026: voice take received (take_original.wav, 59.6 s). Complete, every word matches; the speaker says "26th", so script.txt line 7 now reads "May 26th, 2013" (captions = spoken words). 25 pause cuts, no speed-up: vo.wav 49.5 s, film 50.26 s.
  tighten_cuts.json holds both passes; re-running tighten_pauses.py alone would lose the second. Storyboard v1 written, camera route tested with numbers, awaiting approval (STOP 3). No sound asked for. Nothing rendered.
- 23 Dec 2026, STOP 3: the user approved storyboard v1, including small test stills on the cloud.
- 23 Dec 2026: built (props.js, scene.js, base.js). All 14 beats pass the numeric QA at 0.1 s steps and are locked (lock.json). Stills only: no video rendered. Board made (out/board.jpg), awaiting approval (STOP 4), then ask: cloud or PC?
  Differences from storyboard v1: the loop does not turn the handshake into the door handle (the film ends on the handshake); no tide marks on the crates; the last scenes are on a quay, not a pontoon; one crane man, captain and deck hand mourn, without caps off.
  Not yet checked: motion (no draft video), so turns, pops inside a beat and lip sync have only been checked on stills and numbers.
- 23 Dec 2026, STOP 4: the user approved the picture board and chose the cloud for the video render. No sound asked for: voice only.
- 23 Dec 2026: draft of the whole film checked in motion. Fixed: camera turns slowed below 400 degrees a second (porthole exits, diver to hatch, the turn to the quay), the hands stay clear of the lens in the mattress move, the cook's hat moved and shrunk. Re-locked. Final render started on the cloud.
- 23 Dec 2026: final render checked in motion (1,508 frames, no blanks or freezes, voice -16.4 LUFS, peak -1.5 dB). Finished video delivered: sea-hand.mp4, 50.3 s, 1080x1920, 30 fps, voice only. Waiting for the user's verdict and whether to add music and sound effects.
- 23 Dec 2026: the user asked for music and sound effects. audio.json (score style, 58 cues, picture untouched): all audio numbers pass, -14.0 LUFS, peak -2.6 dB, voice 14.8 dB over the bed, speech recognition on the mix matches the voice. Delivered sea-hand_sound.mp4; not checked by ear.
- 23 Dec 2026: the user: "Video is finished" (version with music and sound effects). No changes asked for.
