# Approvals: Two Knocks

- 26 Dec 2026: the user's own idea (story, clue, twist, why you don't act). Hindi, Small Tales. Mumbai chawl, one room, thin walls.
- 26 Dec 2026: script v1 written, awaiting approval (STOP 2).
- 26 Dec 2026, STOP 2: the user: "Script approved" (script.txt, sha256 27b2df278bd8…). Use it word for word. Title: Two Knocks. Next: a short fast voice sample for the pace (Hindi rule 21), then the full take as `vo.wav`.
- 26 Dec 2026: the user sent the full take directly (59.32 s, all 177 words match the script). Treated as final (`guide/horror.md`, route 5). Only silent gaps trimmed to 54.74 s with `tighten_pauses.py --line 0.22 --inner 0.12 --thr 12 --hold 119:0.7,127:0.7,136:0.7,173:0.35`, levelled to -15.4 LUFS; no speed-up.
- 26 Dec 2026: storyboard v1 written, route tested on paper (`route_check.py`), awaiting approval (STOP 3). Nothing rendered.
- 26 Dec 2026, STOP 3: the user: "Approve storyboard" (v1), including captions white with red only for the final whisper, and small test pictures on the cloud while building. The full video render still needs its own OK and the cloud-or-PC question.
- 26 Dec 2026: film built; all 14 beats pass `qa.mjs` and are locked; camera check passes. Picture board (18 key moments) sent, awaiting approval (STOP 4). No video rendered.
- 26 Dec 2026, STOP 4: the user: "Approve, render on cloud". Half-size draft first for motion, then the full render.
- 26 Dec 2026: half-size draft checked frame by frame; fixed: body snapping at each knock, its hand popping in at 43.2 s, you vanishing from the bed at 50 s. All 14 beats pass again. Full render started on the cloud.
- 26 Dec 2026: full render done on the cloud in about 25 minutes (1080x1920, 1643 frames, 44 MB). Checked: no black frames, no one-frame jumps, voice offset 0 ms, last frame matches frame 0. Beats locked again. Sent to the user, awaiting the verdict. Sound not added yet.
- 26 Dec 2026: the user: "Add horror sound" (picture approved as sent).
- 26 Dec 2026: horror sound added: 115 cues, all recordings CC0 (`sfx_sources.md`), picture unchanged. -14.0 LUFS, voice 11.6 dB over the bed, 176 of 177 words read by speech recognition through the mix (one letter, चाल/जाल; it reads right on a shorter clip). Sent as two-knocks_sound.mp4, awaiting the verdict.
- 26 Dec 2026, verdict on the film with sound: the user: "Finished, write them" (title and description in `publish.md`). FINISHED: do not change this video.
- 27 Dec 2026: the user: "Make it a Hindi rule" (free CC0 recordings as the standard for Hindi horror sound). Saved as H5 in `channels/hindi/RULES.md`.
