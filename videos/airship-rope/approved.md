# Approvals: The Rope You Should Have Dropped

- 23 Dec 2026: the user brought the idea (number 22), asked for under 55 seconds, no pauses, opening on "you" with the date later, or the reverse. Tone needs care: two sailors died.
- 23 Dec 2026: script v1 written, "you" first (script.txt), with a date-first alternative (script_date_first.txt). Awaiting approval (STOP 2).
- 23 Dec 2026, STOP 2: the user approved the "you" opening (script.txt, 166 words, 13 lines, sha256 9e7fd9464023…) with the title. Use it word for word.
- Next: the user's voice take (fast, energetic, under 55 s, no long pauses; never speed it up past 1.05x), then the storyboard (STOP 3).
- 23 Dec 2026: voice take received (take_original.wav, 52.2 s). Matches the script except "going to", spoken "gonna" (two recognisers agree): captions show "gonna", script.txt stays as approved.
  vo.wav 49.1 s, 12 pauses trimmed, no speed-up. words.json was hand-edited for "gonna" (165 words): re-running asr_words.py would undo it. Storyboard v1 written, camera route tested with numbers, awaiting approval (STOP 3). No sound asked for.
- 23 Dec 2026, STOP 3: the user approved storyboard v1, including small test stills on the cloud. Next: build, QA by arithmetic, lock, picture board (STOP 4), then ask cloud or PC.
- 23 Dec 2026: built (motion.js, props.js, scene.js). All 15 beats pass the numeric QA at 0.1 s steps and are locked; clasped-graves' locks still match after the kit additions (sailor cap and collar, rope poses, back-of-head view, talking faces).
  Not built from storyboard v1: the heads peering out of the hatch on "me" (13) and the blanket (14b); the coffee spill (10) is barely visible; no hats-off close-up of the crowd (5).
  Open: `qa.mjs verify` reports beat 10 as changed when earlier frames are drawn first (7 pixels of far ground at quarter size, t = 30.75; cause not found). Board made (out/board.jpg), awaiting approval (STOP 4), then ask: cloud or PC?
- 23 Dec 2026, STOP 4: the user approved the picture board and asked for the full-quality video. Asked: cloud or PC? (waiting for the answer).
- 23 Dec 2026: the user chose the cloud for the video render (standard blur, voice only). Render started.
- 23 Dec 2026: final video rendered on the cloud (airship-rope.mp4, 49.8 s, 1080x1920, 30 fps, 1,494 frames, voice -16.4 LUFS, peak -1.4 dB), checked in motion and delivered. Waiting for the verdict.
- 23 Dec 2026: the user: "Video is finished". Voice only, no changes asked for.
- 23 Dec 2026: after finishing, the user asked for background music and sound effects. audio.json (score, 51 cues); report all PASS (-14 LUFS, voice 13.7 dB over the bed). Delivered airship-rope_sound.mp4 (picture unchanged, 1,494 frames). Not checked by ear.
- 23 Dec 2026: the user on the version with music and effects: "Sound is good". No changes asked for.
- 23 Dec 2026: the user: "video is finished awesome animations and details save to repo". The film with sound saved to final/airship-rope.mp4 (an exception to "no render outputs", on the user's request).
