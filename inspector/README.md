# The Inspector Engine (experimental)

Sits on top of the Shorts engine. The user picks topics and records voices; everything between is made, checked and corrected without them.
**Status: experimental, on the branch `experimental/inspector-engine` only.** It goes to `main` when the user says it has worked (26 Dec 2026: "if it get success then we will merge it into main").

```
YOU            pick topics ───────────── record voices ─────────────────────────────────── watch the finished films
                   │                          │                                                     ▲
PARENT chat    research 5 ideas ─► opens one chat per topic ─► matches each voice to its film ─► collects the links
                                       │ (up to 5 side by side)                                     ▲
MAKER chats    script ─► [gate] ─► voice ─► storyboard ─► [gate] ─► build, one-go check ─► [gate] ─► one render, sound ─► [gate]
INSPECTOR      a fresh pair of eyes at every [gate]: did not make the film, knows every complaint the user ever made, can send it back
```

| File | For |
|---|---|
| `PARENT.md` | the chat the user talks to |
| `MAKER.md` | each video's own chat, with the answers the user always gave |
| `INSPECT.md` | the inspector, started fresh at each gate |
| `shared.md` + `english.md` or `hindi.md` | what is checked, film by film where it came from. Two channels, never mixed |
| `calm/*.json` | camera limits per channel, measured on that channel's praised films |
| `onego.mjs` | the one-go check that replaced the draft render: every frame traced without drawing (`kit/trace.js`), all numbers, one set of small pictures |
| `film_check.py` | measures the finished video file (picture and sound) and makes the sheets to look at |
| `engine.py` | topics to chats, voices to films, and the gates: no verdict on this exact file, no next step |
| `MEASURED.md` | the numbers of every finished film |

## How to use it
Start a chat on the branch `experimental/inspector-engine` and say, for example: **"Inspector Engine: 5 English ideas."**

## When it learns
When the user says anything about a finished film, the parent writes it into that channel's file (the table and, if it is new, a check) in the same turn. A fault the user finds is a fault the Inspector missed: it gets a check, and a number if one can be measured.
