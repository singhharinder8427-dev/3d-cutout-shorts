# Sound plan (added after the picture is locked; the voice never changes)
What is heard in each beat is in `storyboard.md`. **Lines 1 and 14 share the same lane sounds, so the loop has no join.**

Tension curve (0-1), by first word of the beat: 1 0.15 · 3 0.25 · 5 0.35, at "लगा हुआ" 0.55 · 6 0.35 · 7 0.65 · 8 0.4 · 9 0.5, at "कोई और" 0.8 · 10 0.4 · 11 0.45, at "खड़ी" 0.85 · 12 0.7 · 13 0.85, at "जी मैडम" music out · "दूध" 1.0, one hit · 14 back to 0.15 by "उस सुबह".

| Needed | In `tools/audio/sfxlib.py` | To be made |
|---|---|---|
| cycle bell, doorbell | `bell` (higher pitch) | cycle freewheel tick |
| packet slapped into hands, drops | `flop`, `drip` | thin wet plastic |
| lock, bolt, fridge and front door | `ratchet`, `clank`, `slam`, `creak` | fridge rubber seal |
| fridge and tube light | - | hum that can stop dead; tube light start-up buzz |
| slippers, running | `footsteps` | - |
| curtain, curtain ring | `rustle`, `tick` | - |
| night | `clock`, `drip`, `creak` | slow ceiling fan |
| his laugh | the take itself; `chuckle` very low | - |
| her | `whisper`, `sting_dark` (once), `boom` (once, on "दूध") | one wet breath |
