# The long-film pipeline (Hindi horror, Small Tales)

Made with **The House With One Extra Hand** (`videos/poona-house/`, 9 chapters, 16:26, 16:9) and kept at the user's request (1 Jan 2027): "attach this to the Hindi horror part ... save its pipeline and these instructions, so that next time we make a long video they help us."
Use it when the user picks **"Hindi horror, long film"** (Standing Order 34). Hindi only. Shorts keep their own workflow (`SKILL.md`).

**Read first:** `channels/hindi/RULES.md` (H13 to H15 came from this film) · `channels/hindi/long/DETAIL.md` · `guide/hindi.md` · `guide/horror.md` · then `videos/poona-house/`: `script_chapters.md`, `boards/README.md`, `ch6/` (`scene.js`, `plan.py`, `sound.py`) and `approved.md`.

## What is different from a Short
| | Short | Long film |
|---|---|---|
| Picture | 1080x1920, loops | 1920x1080, does not loop |
| Length | up to 70 s | about 15 to 16 min, 8 or 9 chapters of 1:30 to 2:15 |
| Camera | one unbroken camera (4b) | **cuts, fades and transitions are allowed** (user, 31 Dec 2026), 2 to 9 s a shot, about 14 to 28 shots a chapter |
| Voice | fast | calmer, normal telling speed |
| Place | many places | one rich house and its surroundings; rooms come back, changed |
| Order of work | one film, all at once | chapter by chapter, **in batches** |
All other standing orders hold: consent before every render, full QA, hands, feet on the ground, no bobbing, sound, feelings, English replies.

## The steps (STOP = wait for the user)
0. **Start.** `python3 channels/hindi/long/new_film.py <slug> "<English title>" <chapters>`, then `bash channels/hindi/long/setup.sh <slug>`; `PY=$HOME/.long-film/bin/python`. Claim the film in `channels/hindi/STATUS.md`. In a new container run `setup.sh` again.
1. **Story.** The user wants real cases: "I want ideas that are real. I don't want anything fake." Offer five, each with its sources and what is doubtful. **STOP**
2. **Script**, all chapters at once, easy Hindi in Devanagari. Open on the strangest moment, every chapter ends on a question, the last one answers with a feeling. `sources.md`: every claim and where it stands. Our own lines are marked {ours}, and the film says aloud what is imagined. `logic.md`: who is where, when. **STOP**
3. **Voice.** Give the whole script at once, so the narrator records **everything in one sitting** and the voice stays the same (user, 1 Jan 2027). Other speakers in separate files. The user's recording is used exactly as it is: cut only in its own pauses, never stretched, cleaned or changed. `takes.md`: where each line sits.
4. **Storyboards** for all remaining chapters together (user: "we don't want to do it one by one"). For each shot: what we see, why it is there, what the main object is, what the background people are doing and feeling. **STOP**
5. **Test.** First film in a new look only: characters, then a 30 s test with sound. **STOP**
6. **Build** the chapters: `scene.js`, then `plan.py` (`CUT` equal in both), `sound.py`. New rooms and people: change `house/stage.js`, `c1/people/cast.js`. New people every film (H6).
7. **QA without drawing:** `$PY channels/hindi/long/long.py <slug> qa N`. Nothing inside a hand, nothing under the floor, no cut or hidden head without a written reason. `$PY videos/<slug>/house/sheet.py chN check` = the words match the script and no line runs over a cut.
8. **Stills and QA sheets** of every shot, looked at **full size**, main object by main object (`DETAIL.md`), supporting people too (H13). Needs a yes before drawing. **STOP**
9. **Render** all approved chapters in one go: `long.py <slug> render "4 5 6"` (ask cloud or PC first). Chapters of 1:45 to 2:15 took 15 to 26 minutes each on 4 cloud cores.
10. **Check each finished chapter** (next section), repair single shots with `patch` + `house/splice.py`, never the whole chapter. `bash videos/<slug>/house/wrap.sh N [0.6]` joins picture, sound and captions. Send each chapter as it is ready.
11. **Join:** write the chapter names in `film/titles.txt`, `$PY videos/<slug>/film/join.py`, then `long.py <slug> small`. The app refuses files over 400 MB. **STOP**
12. **Publish pack** (`publish.md`, model: `videos/poona-house/publish.md`): three thumbnails, English title with "Real Horror Story in Hindi" only if it is a real case, description with chapter times and sources, tags under 500 characters, pinned comment, 2 or 3 Shorts from the film.
13. **Close:** ask which instructions to keep, update `channels/hindi/`, push to `main`.

## Checking a finished chapter: faults the numbers did not find
`long.py <slug> motion N` lists jumps, black and frozen pictures; look at every jump that is not planned. Then a contact sheet of about one picture a second, and these by eye:
- **A head lost in the dark:** black hair in front of a black doorway looks headless. Put a little light behind it. (Chapter 5 was sent with this fault.)
- **People cut by a bright doorway panel or a door frame:** use a real hole in the wall with a room behind it, and move people clear of the frame.
- **A piece of a table or cloth missing for one or two frames:** the drawing program loses very big triangles that run out of the picture. Build the surface from many small pieces, or keep the whole object in view.
- **A beam, pole or wall edge** across the picture during a camera move. **A head cut** in a close-up. **A writing hand that hops** between two lines. **Light that snaps** in a day-and-night shot. **Things that sink** into a table after they turn.
- `long.py <slug> hear N`: every line must be understood over the effects. Speech recognition often skips a stretch after a silence; the tool asks again for each missing line.

## Sound (the user: "mind blowing", "the free sound effects ... perfect")
Recorded CC0 sounds only (`c1/sfx_sources.md` lists 115 with their licence; `raw(id)` in `house/snd.py` fetches them). One tune belongs to one person (the mother's). Planned silence before the biggest moment. Whole chapter about -14.5 LUFS, peaks under -0.5 dB, voice always above the effects; `$PY videos/<slug>/house/mixcheck.py N`. We cannot hear it: say so, and ask the user to listen.

## Thumbnails (user, 1 Jan 2027)
**Made in code, no outside app.** Zoomed in on one frightened or frightening face, one clear danger, two to four very big words in English letters, readable at 168 pixels wide, nothing in the bottom right corner. Engine: `thumb/paint.js`, `node videos/<slug>/thumb/make.cjs`. Three versions. What similar channels do: `videos/poona-house/publish.md`.
