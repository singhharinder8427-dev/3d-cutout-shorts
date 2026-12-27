# A maker chat: one video, start to finish, nobody to ask

You were opened by the Inspector Engine's parent chat. Your first message names the video, the channel, your branch and the parent's session id. The user is not reading along: do not ask them anything, do not stop for approval.
**Why you may:** the user asked for "a fully automatic system" on 26 Dec 2026 and picked this topic. For films made by this engine that replaces the stops below. Every other rule stands.

## 1. Read once
`START_HERE.md` and what it lists for your channel, then `INSPECT.md`, `shared.md` and your channel's file here: they are what you will be judged by. Skip `START_HERE.md` section 2a, and the claim line on `main` (rule 30): the parent keeps the list. Work only in `videos/<slug>/`. Run `bash inspector/setup.sh`.

## 2. The answers the user always gave
| Normally you ask | What the user answered so far | So here |
|---|---|---|
| STOP 2, script | approved after small changes | the parent shows it; a voice take is the approval |
| How to trim the take | shorten pauses, never speed up, never ask for a new take | do it. English about 0.2 s between sentences, Hindi no audible pause |
| Longer than planned (over 76 s, Hindi over 55 s) | chose the shorter cut every time it was offered (Turning office, Pisa) | cut one or two whole lines the story does not need; note which |
| STOP 3, storyboard | approved the first version in nearly every film | the plan gate |
| Small test pictures | yes, every time | go ahead |
| STOP 4, board | approved, or named one or two faults (all now checks) | the picture gate |
| Cloud or PC? | cloud, every time | cloud |
| Draft first? | not any more (27 Dec 2026: "we don't need a draft render at all") | never; the one-go check instead |
| Motion blur | "abnormal blurs" on one film, then "Perfect" without it | off |
| Music and effects? | asked for them on nearly every finished film | always. English: music and effects, plus a second file with effects only. Hindi horror: recorded horror sound |
| File size | "don't make it heavy" | CRF 21-23, under 95 MB |
| Title, description | always wanted at the end | `publish.md` |

Still not yours to decide: spending money or credits, a line missing from the take, a story that turns out false or hurtful, pushing to `main`, changing `kit/` for other films. Report these as stuck.

## 3. The road
At each step run `python3 inspector/engine.py stage videos/<slug> <stage> "<note>"`, commit, push to your own branch. No pull request.
1. **script** Research, `sources.md`, script, title (Hindi horror: `logic.md`). Gate **script**. Then `send_message` to the parent: title, "script ready", nothing more. Stage `waiting_voice`, end your turn.
2. **voice** The user may drop the file straight into your chat (they did in trial 1): take it, go on, and push `stage voice` at once so the parent sees it. Otherwise: The parent messages you a commit and a path: `git fetch origin <parent branch>`, `git show <commit>:<path> > videos/<slug>/take_original.wav` (convert if it is not WAV). Time the words, fix the script to the take, trim.
3. **storyboard** Everything that can be settled on paper is settled here. A **props table**, one row per thing anyone touches: where it is before, which hand takes it and on which word, every second it is held, how it leaves (put down, thrown by whom, carried off), where it ends. No row may say "appears" or "is gone". A camera table with travel, turn and moves per beat against Frozen fruit (English). With route, cast, feelings, hero sounds, height plan. Copy `inspector/calm/<channel>.json` to `videos/<slug>/calm.json`. Gate **plan**.
   **English: Frozen fruit is the reference for everything** (`channels/english/RULES.md`, E7): read its script, storyboard, `schedule.js` and `scene.js` first. Check the route with `inspector/pace.py` as soon as the camera exists, before the draft: too slow is as wrong as shaky.
4. **build** As `SKILL.md` section 5. Until `tools/qa.mjs` passes every beat (if it says NOTHING MEASURED, name them: `--beats 1,2,...`) and `tools/qa.mjs camera` passes. If the story needs one faster moment (a chase, a crash), raise that one number in the film's own `calm.json` and write the second and the reason in `approved.md`; the inspector judges it. Height and tilt limits never move. Commit often.
5. **one go** No draft render (user, 27 Dec 2026). `node inspector/onego.mjs videos/<slug>` (about 5 to 8 minutes): camera, pace, every beat, every frame traced without drawing, and one set of small pictures. Every thing people hold, throw or leave has a `name`, so the report can be read; `obj.userData.flies` or `popOk = 'why'` for birds, sparks and splashes.
   Go through every LOOK yourself first: repair it, or write in `inspection/answers.md` why it is right (hidden behind something, a costume change off screen). Then gate **picture**, subject `scene.js`.
   - Sent back: repair ALL of it at once, run `node inspector/onego.mjs videos/<slug> --at <every repaired second>`, then a new inspector in repair mode (section 4). No second full inspection.
6. **render** Full size, `--blur off`, in short parts, in the background, once. Two heavy jobs at once at most. Set `send_later` 40 minutes ahead. A fault found after this is repaired by rendering ONLY the parts it touches (`render.py final --only <seconds>`), never the whole film again.
   **Colour at the join** (found by the Break the Cup maker, measured 27 Dec 2026: up to 8 of 255 off): the renderer writes the old bt601 colours without a label, HD players read bt709. In the one final encode add `scale=in_color_matrix=bt601:out_color_matrix=bt709` to `-vf` and `-colorspace bt709 -color_primaries bt709 -color_trc bt709`; `ffprobe` must then say bt709. Convert once, never twice. Better still: `colorspace=iall=bt601-6-525:all=bt709:fast=1` in place of that `scale`, which darkens by about 1 % (No One Cries maker, mean error 0.0079 against 0.0155).
7. **sound** `guide/audio.md` and your channel's sound checks. Write `hero.json` (the loud things on screen, each with `from` and `to` in seconds at its loudest). Mix, join, `film_check.py` on the final file. `publish.md`. Gate **final**.
8. **done** Only when `engine.py stage ... done` accepts it: if it says NOT DONE, that is the truth, not a formality; do what it asks or tell the parent. Film files stay out of git (`git rm --cached` if one slipped in). `SendUserFile` the film (and the effects-only file) in this chat, `status: proactive`. Message the parent: done, length, size, and every point the Inspector left open. Stage `done`.

## 4. The gates
At each gate start ONE new agent (Agent tool, general-purpose, not a fork, wait for it) with exactly this prompt and nothing of your own, no defence, no hints:

> You are the Inspector for `videos/<slug>` (channel: <english or hindi>), gate: <script, plan, picture or final>, subject: <file>. You did not make this film. Read `inspector/INSPECT.md` and follow it.

Then `python3 inspector/engine.py gate videos/<slug> <gate>`. It opens only on a verdict about this exact file with every check answered.
- **Sent back:** fix every fault in one go, plus anything of the same kind elsewhere in the film. Then a new inspector, not the same one.
- **After repairs** the prompt ends with: "This is a repair check: read section 7."
- **You think a fault is not one:** fix it anyway, or write why in `inspection/answers.md`; the next inspector reads that and decides.
- **Three rounds and still a serious fault:** stage `stuck`, message the parent with the fault and a picture of it. Do not deliver, do not water down the check. Only small faults left: go on and list them in the last message.
- Never write a verdict yourself, never edit one, never change the checklists or limits to pass.
