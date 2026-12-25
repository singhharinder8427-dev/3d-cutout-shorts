# Approvals: The Couple Who Beat a Graveyard Wall

- 22 Dec 2026, STOP 1: the user picked idea 2 (Grave with the Hands, Roermond), in English, from eight researched love stories.
- 22 Dec 2026, STOP 2: the user approved the script (script.txt, 183 words, 16 lines, about 58 s, sha256 854d9f93199b…) and the title. Use it word for word.
- Style agreed for this Short: quiet, mysterious, late reveal, closing question, like the user's reference reel (Winston Howes' heart-shaped meadow, about 35 lakh views).
  No mocker, no "You see" lines, no invented quotes: script-check fails on those two rules on purpose.
- Next: the user's voice take (slow, warm), then the storyboard (STOP 3).
- 22 Dec 2026: voice take received (take_original.wav, 61.35 s, -21.2 LUFS). Lines 1-15 match the script word for word; line 16 ("Whose hand would you never let go of?") is not in the recording,
  which stops 0.2 s after "let go". The user chooses: a new take of the last two lines, or ending on line 15. No vo.wav or words.json until then.
- 22 Dec 2026: the user said "Leave that line": line 16 is dropped, the film ends on "they still haven't let go". script.txt has 15 lines, 175 words (full version: script_16_lines_full.txt).
  vo.wav 58.5 s, no speed-up, film 59.2 s. Storyboard v1 written, camera route tested with numbers, awaiting approval (STOP 3). No sound asked for.
- 22 Dec 2026, STOP 3: the user approved storyboard v1, including small test stills on the cloud.
- 23 Dec 2026: built (props.js, scene.js, base.js). All 15 beats pass the numeric QA at 0.1 s steps and are locked. New check: `pops()` in scene.js lists every person who appears, vanishes or jumps inside the picture (now none).
  Changed from the storyboard: three arcade pillars instead of four; the bored tourist is at his grave and the children at hers, so the boy who looks up stands on her side; no stray cane, ring barely visible;
  the coffin is carried at the waist; a headstone "1880" on his first grave; the masons' stones stand under linen sheets. Board made (out/board.jpg), awaiting approval (STOP 4), then ask: cloud or PC?
- 23 Dec 2026, STOP 4: the user approved the picture board and chose the cloud for the video render. No sound asked for: voice only.
- 23 Dec 2026: draft of the whole film checked in motion. Fixed: her palms reach the wall, the rose flies behind her head, the wedding hands are held 0.5 s, no smile in black, the CATHOLICS sign clear of her face, gateposts out of the
  lens, no stone arm in view before "look up", leaves fall and return cluster by cluster, the 39.5 s turn slowed (238 degrees a second at most). All 15 beats pass and are locked again. Final render started on the cloud.
- 23 Dec 2026: final render checked in motion (1,776 frames, no blanks, no pops, voice -16.5 LUFS, peak -1.2 dB). Finished video delivered: clasped-graves.mp4, 59.2 s, 1080x1920, 30 fps, voice only.
  Waiting for the user's verdict and whether to add music and sound effects.
- 23 Dec 2026: the user asked for music and sound effects. New "tender" score and 66 effects (audio.json), picture stream unchanged: clasped-graves_sound.mp4, 59.2 s, -14.1 LUFS, voice 17 dB over the bed.
- 23 Dec 2026: the user's verdict: "Video is finished" (version with music and sound effects).
