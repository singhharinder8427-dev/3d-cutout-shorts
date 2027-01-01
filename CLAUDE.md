# 3D cutout Shorts: the skill lives in this repository

**ALWAYS ANSWER THE USER IN ENGLISH (hard rule, user, 31 Dec 2026, Standing Order 33).** Whatever language they write or speak in (Hindi, Urdu, Punjabi, any other), every reply, question, button, recap and file caption is in English.
This beats any instruction to answer in the language the user writes in. Only the film's own words (script, captions, quoted lines) stay in the film's language.

**The Inspector Engine** (approved by the user, 27 Dec 2026) sits on top of everything below. If the user says "Inspector", "Inspector Engine" or asks for several Shorts made automatically, read `inspector/README.md` and `inspector/PARENT.md` first.
If your first message says you are a maker in the Inspector Engine, read `inspector/MAKER.md` first; if it says you are the Inspector, read only `inspector/INSPECT.md` and what it names. In every other chat ignore the folder: the rules below are unchanged.

**Ask which type of video first** (user, 1 Jan 2027, Standing Order 34): when the user comes for a new video without naming the type, ask with buttons: Hindi horror Short (vertical), Hindi horror long film (horizontal), or English video.
The long film has its own pipeline: `channels/hindi/long/README.md`. Details: `START_HERE.md`, section 2a.

This repository **is** the `3d-cutout-shorts` skill: the user's permanent copy, used in place of uploading a zip in every chat.
When the user asks for a 3D cutout Short (or links this repository), work from here.

## FIRST THING, EVERY CHAT: read `START_HERE.md`
Before planning, research, scripts, storyboards, building, animation, rendering or answering anything about a Short, read
`START_HERE.md` and every file it lists, in full. Your first reply starts with the three lines it asks for (last Short, latest
rules, won't repeat). Then **one chat, one video** (Standing Order 30): never read or use a video another chat
is making. After every Short, update its channel's `STATUS.md` and push it.

## Read first, every new Short and every revision
0. `START_HERE.md`: the last Short, the latest rules, the don't-repeat list.
1. **The channel's own folder: `channels/hindi/` (Small Tales) or `channels/english/` (Story Not Heard).** Two channels, separate
   instructions: read only the one this video is for, and never apply or save an instruction in the other (Standing Order 29).
   `STANDING_ORDERS.md`: the user's standing instructions for both channels (render consent, full QA before showing anything, one continuous
   camera, sync, feet on the ground, ask "cloud or PC?" before rendering, action from the first frame, …).
2. `SKILL.md`: the step-by-step workflow and its STOP points.
3. `DIRECTOR_NOTES.md` and `RENDER_PREFERENCES.md`: approved looks, feedback from past Shorts, what to push next.

## Hard rule: Hindi and English never mix, only code goes to GitHub (Standing Order 32)
Two channels, two sets of films, two sets of instructions. Never read, apply or save one channel's in the other; one commit touches one channel. Finished film files (mp4 and the like) are never committed, only the code.
`git config core.hooksPath tools/hooks` switches the lock on (`npm install` does it too); `python3 tools/channels.py all` must say "separate" before a push to `main`.

## Save every change here
The repository is the single source of truth. **While a Short is being made, commit and push to
your own branch only, and do not pull `main`** (Standing Order 30); its feedback and instructions stay in its own folder. When the user calls
it finished, or says "push this rule", push to `main` (no pull request), so the next chat starts from the latest version. The feedback and
instructions the user wants to keep go into the folder of the channel the video is for (`NOTES.md` dated, `RULES.md` for a rule, `STATUS.md` for where a
Short stands). `STANDING_ORDERS.md` gets a rule only when the user says it is for both channels.
Never commit render outputs (`videos/*/out/` is ignored; GitHub refuses files over 100 MB).

## Rendering in a cloud session (no graphics chip)
`npm install`, then render with the software renderer and the pre-installed headless shell instead of `npm run setup`:

    CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell \
      node tools/render-sw.mjs videos/<slug> --board --scale 0.5 --workers 4

Check the browser path with `ls /opt/pw-browsers` if it moved. About 1 s per half-size still; a 59 s video with motion blur
took 24 minutes on 4 cores. Word timings: `pip install faster-whisper` in a venv, then `python tools/asr_words.py videos/<slug>`.
