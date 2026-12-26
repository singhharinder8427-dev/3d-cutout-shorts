# Approvals: The Second Lamp

- 25 Dec 2026: Hindi (Small Tales), recipe "forbidden act". The user picked the third idea. "The Covered Mirror" was dropped because it involves a death (they want to play safe); "The Last Drawer" was not liked.
- 25 Dec 2026: script v1 written, awaiting approval (STOP 2).
- 25 Dec 2026, STOP 2: the user: "Script approved" (script.txt, sha256 2181e2f249fe…). Use it word for word. Next: a short fast voice sample for the pace (Standing Order 21), then the full take.
- 25 Dec 2026: voice take received (52.18 s, all 174 words match the script; a few recogniser differences). No speed-up or trimming.
- 25 Dec 2026: storyboard v1 written; the user asked whether it was as deep as the milk one. It was not: v2 written with floor plan, tested route (route_check.py), feelings, clues, light, effects, sound. Awaiting approval (STOP 3). Nothing rendered.
- 25 Dec 2026, STOP 3: the user: "Approve storyboard" (v2). Consent for small test pictures on the cloud while building. Full video render still needs its own OK.
- 25 Dec 2026: the user: new village setting and new characters (no milk-packet house or people), with the six techniques. Look test built (scene.js is still the test, not the film); awaiting the user's view.
- 25 Dec 2026: the user wants Indian characters: father with a beard in Indian dress, son with the milk video's side-parted hair. Done in the look test (kurta, dhoti, shoulder cloth; son in a red kurta). Awaiting the user's view.
- 25 Dec 2026: the user: "Yes, build the film" (village and characters approved).
- 26 Dec 2026: first board: house looked empty, father stuck in the chair. Fixed (Standing Order 26).
- 26 Dec 2026, STOP 4: the user: "Approve picture board". Scenes 1-6 and 8-14 locked (lock.json); scene 7 not locked (father crosses in front of the boy, over the overlap limit). White captions (Standing Order 23). Next: ask cloud or PC (Standing Order 7), render, motion check, then sound. Nothing rendered.
- 26 Dec 2026: the user: "Render on cloud". Half-size draft first (4 min) showed three motion faults, fixed; full render 19 min on 4 cores (1080x1920, 1566 frames, 40 MB). Checked: no black frames, voice offset 0 ms, loop matches. Sent to the user, awaiting the verdict. Sound not added yet. lock.json predates the motion fixes: unlock and lock again once the picture is approved.
- 26 Dec 2026: the user: "Add horror sound". 126 recorded cues (`cues.mjs` -> `audio.json`), picture unchanged. -14.7 LUFS, voice 12.2 dB over the bed, all 14 lines recognised through the mix. Sent as second-lamp_sound.mp4, awaiting the verdict.
- 26 Dec 2026: the user: "Give me title and descripton and dont do anything to the video". Video left as sent (second-lamp_sound.mp4). Title and description in `publish.md`.
- 26 Dec 2026, verdict: "rest of the video is perfect"; the camera bobs up and down, never again (Standing Order 27). FINISHED: do not change this video.
