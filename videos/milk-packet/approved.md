# Approvals: The Second Packet of Milk

- 23 Dec 2026: Hindi (Small Tales). The user picked the milk story. "We dont need to mention it is a made up story": no label, and never claimed as true.
- 23 Dec 2026: script v1 written, awaiting approval (STOP 2).
- 23 Dec 2026: the user: "some sentences looks off". Script v2 rewritten in spoken Hindi; awaiting approval.
- 23 Dec 2026, STOP 2: the user approved script v2 (script.txt, 171 words, 14 lines, sha256 b5dd0ce5e228…). Use it word for word. Next: the user's voice take (fast, hushed, no pauses, under 55 s, last line left hanging), then the storyboard (STOP 3). Sound effects and music are wanted.
- 23 Dec 2026: voice take received (take_original.wav, 69.38 s, sha256 524434655b66...). The user: "i have added and deleted some thing ... i want you to take this audio as the final audio". **The take is final;
  script.txt now follows it word for word** (178 words, sha256 49962255ea9d...): new "आज", "एक पैकेट एक्स्ट्रा देना", "पर तुम तो घर पर अकेले रहते हो", "पता चलता है कि ... जंग लगा ताला लगा हुआ है", "था", "लिया".
  All 178 words heard and timed. vo.wav is the untouched take. Trimming only its silent gaps (`tools/tighten_pauses.py`, 24 cuts, no speed-up) makes it 58.6 s with all 178 words still heard: offered, not decided.
- 23 Dec 2026: storyboard v1 written, camera route tested with numbers for both lengths, awaiting approval (STOP 3) together with the choice of 69 s or 58.6 s. Nothing rendered.
- 23 Dec 2026, STOP 3: the user: "Build with trimmed voice". Approved: storyboard v1, the trimmed voice (vo.wav, 58.60 s, 24 pauses cut, no speed-up; words.js holds its times), and small test pictures on the cloud while building. Film 58.6 s.
- 23 Dec 2026, during the build the user: hands must be the characters' own design and never hidden (now Standing Order 15; every person's hand redone in black line style).
- 23 Dec 2026: film built (scene.js, route.js, time.js), all 14 beats pass `tools/qa.mjs`, picture board ready (STOP 4), awaiting the user's verdict. Not yet checked in motion; no video rendered; sound and music not made.
- Build notes: `route_check.mjs` tests the camera, cut heads and the first 4 seconds without rendering (run it after any route edit). `PASSING` and `HIDE` in `time.js` list the deliberate wipes and passes the QA skips.
- 24 Dec 2026, STOP 4: the user: "Approve, render on cloud" (picture board approved; consent to render the video on the cloud). Render: tools/render-parts.sh, motion blur standard.
- 24 Dec 2026: final video rendered on the cloud (58.6 s, 1080x1920, motion blur standard, about 35 min) with sound effects and horror music (`audio.json`): `out/milk-packet-v1_sound.mp4`, sent to the user. Loudness -14.5 LUFS; all 178 words recognised on the full mix. **Verdict not given yet: ask.**
- 24 Dec 2026, the user: "Fix those two moments". Fixed: the door rims with warm light as the bell rings and the camera turns faster to it (36 s); the turn from the milkman goes straight to your face (38 s). Only 34.9-39.8 s changed; parts 30-42 re-rendered; beats 9 and 10 unlocked, re-locked. Current file: `out/milk-packet-v2_sound.mp4`. **Verdict not given yet.**
