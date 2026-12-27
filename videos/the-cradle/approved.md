# Approvals: The Cradle
- 26 Dec 2026: the user brought the idea (cloth cradle rocks by itself, heavy creak, baby in mother's lap at the twist, everyone blames the wind or the family). Language: Hindi, Small Tales.
- 26 Dec 2026: script v1 written, awaiting approval (STOP 2). Proposed, not yet approved: a round mud house in Kutch, because The Second Lamp was also a village mud house (Standing Order 25).
- 26 Dec 2026, STOP 2: the user: "script is approved" (script.txt, sha256 5244f26b0154…). Use it word for word. The Kutch house was part of the same question and the user raised nothing against it: go on with it, confirm at the storyboard. Next: the user's voice take (fast read).

## The user's instructions for this video
- 26 Dec 2026: "we have to take care of every motion during when dadi think maa kar rahi hai and ma sochti hai dadi it should be clearly depicted".
  Line 3 must read with the sound off: who thinks what about whom. Plan for the storyboard (proposed to the user, not yet approved):
  1. on "दादी": mother looks across at grandmother, thankful, and holds out a cup of tea; the wall mirror beside mother shows what she imagines: grandmother rocking the cradle at night.
  2. the camera travels with the cup to grandmother; on "माँ" the mirror beside her shows what she imagines: mother rocking the cradle at night. She strokes mother's head: poor girl, up all night.
  3. each takes the other's kindness as proof. Between them the cradle sways a little by itself and nobody looks.
  Every motion finished: look, reach, grip, hand over, take, sip, stroke. Real steps, hands in front of what they hold. Check it in a short moving clip, sound off, before the board.
- 26 Dec 2026: voice take received (62.2 s, all 184 words match; the recogniser misheard two sounds only). Pauses shortened to 56.8 s (`tighten.py`), speech untouched. Slightly over the 55 s aim.
- 26 Dec 2026: storyboard v1 written, camera route tested on paper (`route_check.py`), awaiting approval (STOP 3). Nothing rendered.
- 26 Dec 2026, STOP 3: the user: "Approve storyboard" (asked together with small test pictures and clips on the cloud while building). The full video render still needs its own OK, after the board and "cloud or PC?".
- 26 Dec 2026: built; two half-size motion drafts checked and fixed; all 15 beats pass `tools/qa.mjs`, the camera check passes. Picture board and a clip of beat 3 shown to the user (STOP 4), awaiting approval. No full render yet: after approval ask "cloud or PC?". Sound not added (only when the user asks).
- 26 Dec 2026, STOP 4: the user: "Approve, use the cloud" (picture board and beat 3 clip approved; full render on the cloud).
- 26 Dec 2026: full render done on the cloud (about 35 minutes, 57.0 s, 1080x1920, 45 MB, voice only). Checked: 1710 frames, no black or repeated frames, voice offset 0 ms, parts and loop join cleanly. Sent to the user, awaiting the verdict. Sound not added; the question whether the Epidemic Sound recordings may be used on YouTube is still open.
- 26 Dec 2026: the user: "Add horror sound" (picture accepted as final). Licence of the recordings checked first.
- 26 Dec 2026, licence: Epidemic Sound's own page says using its sounds needs an active paid Epidemic plan; nothing found says a free Higgsfield plan covers it. **Not used here.** 51 public-domain (CC0) recordings instead (`sfx_sources.md`, `sound_prep.py`, `cues.mjs`): 228 cues, -14 LUFS, voice 11 dB over the bed, all words recognised through the mix. Picture stream identical. Sent, awaiting the verdict.
- 27 Dec 2026, verdict: the user: "The Cradle is finished". FINISHED: do not change this video. Beats locked (`lock.json`).
