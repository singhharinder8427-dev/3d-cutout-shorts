# Experiment: the colours and clothes of the user's style report (English channel only, 2 Jan 2027)

**Only on the branch `experiment/english-visual-style`. Not for `main` until the user says so.**
The user asked for the style of a researched channel (Rick's Clips) in our engine, saved as an experiment on a separate branch. The report ("Visual style spec for the video engine") compares that channel with **Story Not Heard**.
**Correction by the user, translated from Hindi:** "I am researching the English Short channel ... where did Hindi come from in the middle? Don't mix anything ... what are we uploading on the English channel, what is the background setting? I want you to do it in that same way, on those same characters." So: English films, their own backgrounds, their own people. Nothing from the other channel.

- `mood.js`: `relight(world, 'day' | 'dusk' | 'night')` after each `world.update()`. Sets, sea and props stay; sky, lamps, grade and the light on people move. Shadows go to plum and violet; lit things keep their natural colour (rule E8: no tint over the whole picture).
- `look.py <pictures>`: red and blue above green in the darkest fifth; `--night` for brightness.
- `videos/style-test-en/`: five uploaded films, one moment each, three ways (as uploaded, new colours, new colours and clothes). `run.sh <film> <second> <mood> <port>` works in a throw-away copy; no film is edited. `clothes.js`: new hats, coats, buttons, medals, sashes.

Used: holes-in-boat 20 day, runway-fire 14 night, round-ship 58 dusk, fan-car 14 day, ice-warship 33 day.
Measured: all five uploaded frames fail the plum check, all ten new ones pass. Stills only; not seen in motion.
**Verdict of the user: waiting.**
