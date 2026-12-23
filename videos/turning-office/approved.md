# Approvals: The Office That Turned With Everyone Inside

- 22 Dec 2026, STOP 1: the user picked idea 1 (the turning office, Indiana Bell, 1930) from seven researched ideas.
- 22 Dec 2026, STOP 2: the user approved the script (script.txt, 246 words, 16 lines, sha256 a58b805443a6…) and the title "The Office That Turned With
  Everyone Inside". Use script.txt word for word from now on. Next: voice take, then storyboard (STOP 3).
- 22 Dec 2026, facts re-checked after the approval: every factual line now has two sources (sources.md); no line had to change.
- Length: the draft was shown as "about 70 s" (script-check assumes 210 words a minute). The user's last two takes ran 188 and 205 words a minute after the
  pauses were cut, so expect 72-78 s of speech. If the take is over 70 s, ask the user before the storyboard whether to cut whole lines out of the take
  (no new recording needed): without line 10 about 69-76 s, without lines 7 and 10 about 64-70 s.
- Overlap: `videos/jet-tank/script.txt` line 2 has the same "spits out his coffee". Coffee is the running gag here (lines 2, 6, 9, 16) and appears once there, so
  the change belongs in the Jet Tank script, if the user wants one. Its files are untouched.
- 22 Dec 2026: voice take received (take_original.wav, 83.0 s, every word matches the script; the user recorded all 16 lines). vo.wav = 40 pauses cut to about
  0.2 s between sentences and 0.1 s inside them, no speed-up, -15.8 LUFS, peak -1.6 dB: 74.1 s of speech, film length about 75.0 s.
  Storyboard v1 written and its camera route tested with numbers (route_check.py), awaiting approval (STOP 3).
- Open choice for the user at STOP 3: all 16 lines (75.0 s) or without lines 7 and 10 (about 67 s, cuts ready in tighten_cuts_short.json and tested). Until the
  user chooses, script.txt stays as approved.
- The Jet Tank voice is already recorded with the same "spits out his coffee", so the two spit takes are staged differently (there on two men, here on a wet sign).
- 22 Dec 2026, STOP 3: the user chose the **67-second cut** (lines 7 and 10 removed) and approved storyboard v1 for it, including small test stills. script.txt now has 14 lines, 220
  words (sha256 42dfed780074…); the full version is kept as script_75s_full.txt and tighten_cuts_75s_full.json. vo.wav 66.07 s, last word ends 65.94 s, film 66.9 s. No sound asked for.
  Beats renumbered 1-14 (old 7 and 10 are gone). Next: build, numeric QA, board (STOP 4).
- 22 Dec 2026: all 14 beats built (props.js, scene.js), every beat passes the numeric QA and is locked (lock.json); joins compared frame by frame, pops fixed. Board shown, awaiting approval
  (STOP 4) and the cloud-or-PC answer. Kit additions: pose `hang`, `card.extra` (background figures the framing audit skips), `userData.openings` (walls with real windows the lens may fly through).
  Not built from the storyboard: the tram (a street of parked cars instead).
- 22 Dec 2026, STOP 4: the user approved the board and chose to render on the cloud.
- 22 Dec 2026: rendered on the cloud in seven parts (24 min) and checked in motion: no jumps or frozen frames in 2,006 frames; the DAY 31 board flips earlier (beat 10, 1.4 s re-rendered and
  joined). Captions against the finished sound: median 0.02 s apart. Delivered voice only as turning-office.mp4 (66.9 s, 1080x1920, 30 fps, -15.8 LUFS). Waiting for the user's verdict.
- 22 Dec 2026: the user asked for music and sound effects. Added from audio.json (score music, 78 effects, -14.0 LUFS, voice 13.4 dB over the bed, every word still recognised); picture unchanged.
  Delivered as turning-office_sound.mp4. New sound in the library: `phone` (an old telephone bell).
- 22 Dec 2026: the user confirmed: "Video is finished". Final version: turning-office_sound.mp4, with music and sound effects.
- The user's verdict after finishing: "Fantastic animation and details and the storyboard i loved it and the camera movement everything on point".
