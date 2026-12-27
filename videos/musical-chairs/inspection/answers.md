# Answers, script gate
Round 1, five small faults, all taken up: line 5 now says the house had only five chairs; line 14 has the hands that hold you (so line 16 follows); line 15 says the photo is on the wall. The photo, the prize, your face at line 12 and the relieved clapping are fixed for the storyboard at the end of `logic.md`.
Round 2, three small faults, all taken up: line 3 says "आउट" so that her last line pays it off; a few words shorter; `logic.md` says why nobody knows the chair from the photo.
Storyboard: the points left at the script gate are in it: photo large at 7-9 s and 37-38.6 s, bare wrists from the first shot, a hand on the switch every time, relief in the clapping.
Plan, round 1: all 3 serious and 10 small faults taken up (storyboard v2, `time.js`, `route.js`): round 3 gives 0.9 s with only the two of you in the picture, the lap joke is yours and in front, the jump to frame 0 is tested to be out of the picture, and the route check has no open problem.
Plan, round 2: Bhaiya's face and both empty hands now stand beside the player and are tested in `route_check.mjs` (61.8-62.6 s); you wait outside the picture until Golu's hand has jumped back (tested, 24.5-25.1 s); Pinky waits behind you in round 3; the sweater is gone from the text and from `cast.js`.

# Answers, one go (picture gate)
All 16 beats pass; pops, swaps, hands and light pass. The two LOOK rows, each opened frame by frame:
- **jumps, hands** (8.50, 12.43, 17.67, 41.23, 46.27, 55.17, 57.90, 62.87 s): quick gestures over 5 to 8 frames with every frame between them (Bhaiya reaching for the switch, Golu's hand off the seat, your hands flying up when hers close, clapping, running arms). No frame is left out.
- **jumps, legs** (0.97, 25.63, 40.33, 42.40 s): running steps, and the turn from running to sitting.
- **girl appears / vanishes**: the story. She is there only while the light is off; every change is on the frame the lamp goes out or comes on (1.50, 2.43, 26.60, 27.53, 33.50, 35.03, 41.40, 52.23, 58.1, 59.07, 59.47 s ...). The photo empties and fills on the same frames.
- **flips front to back**: a flat figure running round a ring turns its back when it runs away from the lens. A turn shorter than a third of a second is now left out (Meenu 23.3 s and Jassi 24.7 s flickered; repaired).
- **jassi jumps 26.77, you jumps 33.60**: both run for a chair in the dark at full speed (about 4 m/s); the frames before and after are continuous.
- Repaired after looking: the girl's near arm stuck out like a rod at 47-53 s and 58-61 s; it now bends at the elbow.

# Picture gate, round 1: answers
- Serious (fear mouths): the black crescent is gone from every face. Fear is now an open red mouth with a tongue and teeth, or a pale row of clenched teeth (`fearK`, `gritK` in `cast.js`).
- The lens passes 0.2 m higher over you: at 6.7 s it is still mid-move over your face, from 7.2 s only a tuft of hair is left, and it is out in the dark.
- Her hands are apart: one low, one on your chest. On "आउट नहीं हुई" the upper one lets go and lifts one finger beside her cheek.
- The banner hangs lower and the back streamers sag less, so पिंकी is free. Chhotu now holds up one wrist in front of your light shirt and rings it with the other hand.
- Bhaiya calms down and grins before the last frame, so the loop is closed. The player's red light sits on the player.
- Legs come out under the hem for Pinky, Meenu, Tara and Golu while they stand or run.
- 52.2-57 s: in the light you sit in the middle of the seat, so the air between you and the cane is seen from the front.
- Left: captions brush a face for a few frames at 9.75, 58.31, 63.0 and 63.7 s while the lens or a runner passes. Captions stay in one place by the user's rule.

**Sound, HI-F5:** measured each second: the bed is 7 to 15 dB under the voice from the first to the last second. One planned near silence: 43.0-43.9 s (22 dB), just before "कुर्सी नहीं, किसी की गोद है".

# Picture gate, round 2: answers
- Serious (her lower arm): it now goes round behind your back and comes in from your other side, bangles between elbow and hand, hand flat on your belly pointing away from its own elbow. The other arm comes across from her side. Nothing passes through the shirt.
- The hand no longer flips at 59.87-60.0 s (the blend kept only one elbow; it now blends both). Her finger hand goes out to her side first and then up, so it does not cross her mouth.
- 52.24 s: the shift is now her letting go: you were held to her side, the light comes on, and you swing back upright with a small overshoot, body lean included.
- Left: captions brush a face for a few frames in four places; captions stay in one place by the user's rule.

# Final file (film_check)
No FAIL. The LOOK rows: P4, P5 and P8 (8.77-9.33 s) are the lamp going out and coming on (1.45, 2.38, 8.65, 9.3, 26.55, 27.47, 33.45, 34.98, 41.32, 52.2, 58.06, 59.02, 59.4, 61.17 s), and the girl goes with it. P7 (47.5-48 s) is you trembling in her arms close to the lens; the lens itself is calm (0.14 deg). Colours are converted once to bt709 at the join. Known and left: the three small points of picture round 3.

# Final gate, round 1: answers (sound remixed, picture untouched)
- Serious (words after 45 s): every effect from 44 to 61.8 s now bows twice as far to the voice. The hits, stabs and bangles moved off the words into the gaps before "लड़की", "वो छोड़ती" and after "हुई"; the big bangles end before "चूड़ियों"; the whisper layers are 4.5 dB lower. Voice over effects per word: 11.3 dB before 45 s, 9.5 dB after (was 10.6 and 6.3).
- First consonants, above 2 kHz, voice against effects: चू up to +26 dB, ग +11 to +14, the hiss of छ +10 to +25.
- Speech recognition, same model and cuts: "चूड़ियों" is heard as "जूडियों" from the bare take too when the cut starts at 45.3 s, "गायब" as "खायब" from the bare take in every cut: that is the recogniser, not the mix. "हुए" for "हुई" also comes from the bare take.
- Voice over the bed: 11.3 dB (was 9.7). Every second of the bed lies 7 to 15 dB under the voice except the planned near silence at 43 s.
- 61.1 s: a choked gasp now follows the open mouth, in the gap after "हुई".
- Left, small, in the picture: elbow at 46.33 s, caption on a face at 58.35 and 63.0 s, Bhaiya's eyes at 62.85 s.

Correction to the round 1 answer: that "चूड़ियों" and "गायब" are misheard only by the recogniser holds for the small model. With a larger model the bare take is right, so the mix blurs their first consonant slightly. Left as a small fault.
