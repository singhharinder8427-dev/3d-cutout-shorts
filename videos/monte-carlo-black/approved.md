# Approvals: The Night Black Came Up 26 Times

- 21 Dec 2026, STOP 1: the user picked idea "Monte Carlo 26 blacks" from the decoded-formula batch (ideas/phenomena.json, id monte-carlo-black).
- 21 Dec 2026, STOP 2: the user approved the script (script.txt, 214 words, 20 lines, sha256 43c84e7892f1…, about 61 s) and the title
  "The Night Black Came Up 26 Times". First Short written with the decoded Ricks Clips formula (Mode A, ideas/ricksclips_decode.md).
  The checker's 3 WARNs (hook pattern, "It's like", title pattern) were accepted: the real hits break the same rules.
  Use script.txt word for word from now on.
- 21 Dec 2026: voice take received (take_original.wav, Google AI Studio, 81.9 s, 214 words matching the script, read at about 178 wpm with
  0.3-1.2 s pauses). vo.wav = only truly silent stretches cut (under -36 dBFS, 30 ms margins kept; 0.18 s between sentences, 0.08 s inside,
  0.40 s before "He just liked black."), 1.04x pitch-keeping stretch, loudness normalized: 71.0 s. A first try that cut on recognizer word
  edges clipped "laughs", "rings" and "gamblers"; rejected. Speech recognition on the final vo.wav matches the script (number spellings only).
  71 s is just over the 55-70 s range: the user decides between this take and a faster one.
- 21 Dec 2026: the user asked for under 60 s by removing words from the script and the audio. Three whole sentences removed from both
  (v1 lines 7 "The top hat doubles his tower…", 9 "Now the whole table is shoving…", 15 "Then the wheel spins once more…"), cut in the
  middle of the pauses around them (line_cuts_v2.json). Script v2: 168 words, 17 lines; vo.wav 57.1 s; speech recognition matches
  (number spellings only). Old versions kept: script_71s_v1.txt, vo_v1_71s.wav. Approved by the user (STOP 2, v2).
- 21 Dec 2026: the user asked for background music and sound effects on this Short (Standing Orders §11): build sound cues in scene.js
  and mix after the picture is locked. Needs new library sounds: roulette wheel spin, ball rattle and drop, chip clatter.
- 21 Dec 2026, STOP 3: the user approved storyboard v1 (13 beats, one camera in the 1913 salon).
- 21 Dec 2026: build and QA. All 13 beats pass tools/qa.mjs (framing, camera clearance and speed, one continuous camera, feet, brightness,
  key words, story assertions: board counts 12/13-14/20/25/26/wiped, ball in black 15 and 26, chip on black, tower gone, money raked) and are
  locked (LOCK OK). Eyeball fixes: calendar moved clear of the drape, wheel frets thinner, tower lower, board whip framed from the front, cat
  turned to the lens. Sound: 46 cues + D-minor tension music; audio.json "cue_gain": "relative" (new opt-in in mix.py); audio report all PASS
  (-14.1 LUFS, voice 20.5 dB over the bed). Staging changes vs storyboard: the cat sits on the table (not a lap), a second croupier works the
  rake, the top hat borrows from the lady beside him and the gentleman at the table's end. Awaiting STOP 4 (board).
- 21 Dec 2026, STOP 4: the user approved the board. Next: ask cloud or PC (Standing Orders §7), then render and mux the sound mix.
- 21 Dec 2026: the user chose to render on the cloud.
- 21 Dec 2026: rendered on the cloud (1719 frames, motion blur, 4 workers, 21 min), sound mix muxed (out/monte-carlo-black_sound.mp4, 57.0 s). Checked: opening 0-4 s in motion, last 10 s picture matches words, audio report all PASS. Awaiting the user's verdict.
- 22 Dec 2026: the user approved the video. Feedback: add more casino dressing (a bar, background silhouettes) next time; recorded as Standing Orders §13.
