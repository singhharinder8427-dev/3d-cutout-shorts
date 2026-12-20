# Approval

- 20 Dec 2026: the user approved the 16-line, 239-word script and the title "Why Four Soldiers Could Lift a Tank" (STOP 2).
  Its first voice ran 69 s after tightening; kept as `script_69s_v1.txt`, `vo_v1_69s.wav`, `words_v1_69s.*`, `take_original.wav`.
- 20 Dec 2026: the user asked for under 60 s. A 181-word version was written (`script_52s_v2_unrecorded.txt`), but the second take
  (`take2_original.wav`) read the 239-word script. The take was cut to the short version instead (the second taunt, "the real army
  creeps toward the Rhine, while", the bulldozer clause and "So the sergeant's tanks cross…" removed), tightened and sped 1.19×
  to 58.0 s. `script.txt` now matches the take word for word (192 words, checked by speech recognition: no differences);
  Kept as `script_58s_v3_cut-from-take2.txt`, `vo_v3_58s_robotic.wav`, `words_v3_58s.*`: the user found it robotic (too much speed-up).
- 20 Dec 2026: `script.txt` is back to the 181-word short version; the user is recording it fresh.
- 20 Dec 2026: the user recorded the 181-word short script (`take3_original.wav`, 66.25 s). Only the long pauses were shortened
  (0.16 s between sentences, 0.08 s inside them), no speed change: `vo.wav` runs 58.45 s at −14 LUFS. Words timed by
  `tools/asr_words.py`. Awaiting the user's listen.
- 20 Dec 2026: storyboard written with 16 hard cuts (`storyboard_cuts_v1.md`); the user asked for one camera carrying the story with
  fast moves, so `storyboard.md` is v2: the same 16 beats joined by fast motivated camera moves, each new place landing on its word.
  Awaiting approval (STOP 3).
- 20 Dec 2026: the user chose the reference-channel camera (hidden moves for most joins, a few hard cuts): `storyboard.md` v3
  (one-camera v2 kept as `storyboard_onecam_v2.md`). The user asked to make the video in this style: building.
- 20 Dec 2026: built (props.js, scene.js), full contact-and-grip QA, rendered `why-four-soldiers-could-lift-a-tank.mp4` (58.6 s,
  motion blur, voice + code-made SFX from `sfx.py`, -14 LUFS). The user praised the scene detail; their feedback became
  `STANDING_ORDERS.md` (no renders without consent, full QA first, one continuous camera, voice/caption/picture/lip sync, real
  footwork). Project closed; title and description in `publish.md`.
