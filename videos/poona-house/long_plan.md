# Long-film plan (proposed 31 Dec 2026, waiting for the user's go-ahead)
Target 15 to 16 minutes, 1920x1080. Spoken words alone: about 12 min at 4.6 syllables a second, about 13 at 4.2; the rest is silence, sound and action.

## Engine: what has to change (opt-in; every finished Short must draw exactly as before)
- `kit/core.js`, `kit/index.js` (refuses anything but 9:16), `kit/caption.js`, `kit/camera.js`, `kit/qa.js`, `tools/render.mjs`, `tools/render-sw.mjs`: frame size as a film option.
- Each chapter is its own small film (own voice, words, scene, checks, render), all sharing one house and one cast; joined at the end.
- Measured cloud speed on finished films: 22 to 52 s of rendering per second of film, so about 5.5 to 13 h for 15 min. Render chapter by chapter; commit code often, the container is temporary.

## Pace
- Voice slower than a Short (rule 21 is for Shorts). One take per chapter, no long gaps in it; silences are placed afterwards, so they can be changed without a new take.
- Something new to see at least every 8 to 10 s; no silence without something happening in it.
- Held moments: feet above the floor (3 s) · waiting for the glass to break (3 s) · everyone looks up for the eggs (5 s) · after "प्लीज़" (4 s) · the table crossing to the Major (6 to 8 s) · lightning at the window (8 to 10 s) · before "माँ को।" (3 s)
- Every chapter ends on an open question.

## Look
- One 1928 house with about ten places: closed room, study, dining room, Miss Kohn's room, Mrs Ketkar's room, passage, veranda, lane, garden side of the night window, the diary itself.
- Damodar and Ramkrishna need solid bodies when lifted (Standing Order 20, H11). Damodar is always fully dressed.
- One continuous camera inside a chapter. Dark breath between chapters: needs the user's OK (Standing Order 4b).

## Order of work
1. 16:9 in the engine + chapter 1 storyboard. 2. Chapter 1 voice. 3. Chapter 1 finished with sound = the test. 4. After approval, chapters 2 to 9. 5. Join, full watch, thumbnail, chapters, 2 or 3 Shorts cut from it.
