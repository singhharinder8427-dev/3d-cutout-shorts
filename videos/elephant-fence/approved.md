# Approvals: Why Elephants Won't Cross This Fence

- 26 Dec 2026: idea, title, 76% figure and sources given by the user; "It needs very realistic elephants."
- Language: English (user, 26 Dec 2026, next Short is a new English one; title and brief given in English). Story Not Heard.
- Script v1 (`script.txt`) shown at STOP 2: awaiting approval.
- 26 Dec 2026, STOP 2: script approved (`script.txt`, 241 words, 18 lines). Use it word for word.
- 26 Dec 2026: the user stopped the elephant test before anything was built: follow the workflow in order. **Waiting for the voice take, which the user records.** Then word timings, storyboard (STOP 3), and the elephant in the build.
- 26 Dec 2026: voice take received (79.0 s), words match the script. Pauses shortened to 74.2 s, no speed-up. Storyboard v1 written, awaiting approval (STOP 3).
- 26 Dec 2026: the user asked about the pauses and pointed to the strawberry Short: second pass, every pause at most about 0.2 s, voice 71.7 s, film 72.5 s, no speed-up.
- 26 Dec 2026, STOP 3: the user approved the tightened voice (71.7 s) and storyboard v1. Next: build, numeric QA, picture board (STOP 4), then "cloud or PC?".
- 26 Dec 2026, during the build: the user: skin colours too dark, too much brown; make some neutral, with variation. Changed to eight lighter, more neutral tones, a different one per person (`cast.js`).
- 26 Dec 2026: film built. Numeric QA, camera test and draw-order test done; picture board (`board.jpg`) shown at STOP 4. No video rendered. No sound asked for yet.
- 26 Dec 2026, on the board: the user saw crossed elephant legs in frames 7 to 17. Fixed in `walk.js` (each foot under its own leg), QA assertion added, all beats re-measured. Board rebuilt.
- 26 Dec 2026: after the leg fix the whole film was re-measured: 18 of 18 beats pass and are locked (`lock.json`), locks verify, the camera test passes (0.4 height turns per 10 s), no elephant crosses its legs at any frame, same frames in either drawing order. New board: `board.jpg`. Waiting at STOP 4 and for "cloud or PC?". No video rendered.
- 26 Dec 2026, STOP 4: the user approved the corrected picture board and chose the cloud for the render. Plan: half-size draft first (motion check), then the full film.
- 26 Dec 2026: half-size draft rendered on the cloud (12 parts, about 15 minutes, 4 workers) and checked as motion, part by part: the elephants' walk, the turn-and-run, the herd, the joins between parts (no repeated or missing frame) and the loop. Draft sent to the user. Full-size render started (`render.py final`, then `finish.sh`). No sound asked for.
- 26 Dec 2026: the repository's rules changed while this Short was being made (Standing Orders 29 and 30, read from `main` during a merge): from here on this Short's progress stays in this folder on the branch `claude/kind-hypatia-ptmco3`; nothing more goes to `main` until the user calls the video finished. English rules now live in `channels/english/` (E3, skin tones, came from this Short).
