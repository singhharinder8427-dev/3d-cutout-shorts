# 3D cutout Shorts: the skill lives in this repository

This repository **is** the `3d-cutout-shorts` skill: the user's permanent copy, used in place of uploading a zip in every chat.
When the user asks for a 3D cutout Short (or links this repository), work from here.

## FIRST THING, EVERY CHAT: read `START_HERE.md`
Before planning, research, scripts, storyboards, building, animation, rendering or answering anything about a Short, read
`START_HERE.md` and every file it lists, in full. Your first reply starts with the three lines it asks for (last Short, latest
rules, won't repeat). After every Short, update `START_HERE.md` and push it.

## Read first, every new Short and every revision
0. `START_HERE.md`: the last Short, the latest rules, the don't-repeat list.
1. `STANDING_ORDERS.md`: the user's standing instructions (render consent, full QA before showing anything, one continuous
   camera, sync, feet on the ground, ask "cloud or PC?" before rendering, action from the first frame, …).
2. `SKILL.md`: the step-by-step workflow and its STOP points.
3. `DIRECTOR_NOTES.md` and `RENDER_PREFERENCES.md`: approved looks, feedback from past Shorts, what to push next.

## Save every change here
The repository is the single source of truth. Whenever a rule, note, kit change or a Short's files change, commit and push to
`main` (no pull request), so the next chat starts from the latest version. New feedback from the user goes into
`DIRECTOR_NOTES.md` (dated) and, when it is a rule for every Short, into `STANDING_ORDERS.md`.
Never commit render outputs (`videos/*/out/` is ignored; GitHub refuses files over 100 MB).

## Rendering in a cloud session (no graphics chip)
`npm install`, then render with the software renderer and the pre-installed headless shell instead of `npm run setup`:

    CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell \
      node tools/render-sw.mjs videos/<slug> --board --scale 0.5 --workers 4

Check the browser path with `ls /opt/pw-browsers` if it moved. About 1 s per half-size still; a 59 s video with motion blur
took 24 minutes on 4 cores. Word timings: `pip install faster-whisper` in a venv, then `python tools/asr_words.py videos/<slug>`.
