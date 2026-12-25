# CHECKPOINT: Manali tent, Part 2 "Count Again" (saved 25 Dec 2026, nothing made yet)
Language and channel are settled: **Hindi, Small Tales, horror**. Read this, then `videos/manali-tent-1/` (approved.md, logic.md, storyboard.md, caption_plan.md, sfx_sources.md; watch `final/manali-tent-part-1.mp4`).

## What viewers know after Part 1 (must not be contradicted)
- Four friends: **Rohit** (glasses, green puffer), **Aman** (Kullu topi, blue sweater, cries), **Vicky** (curls, red puffer, shouted the names), **you** (side parting, maroon hoodie, never named).
- The echo gave a fifth name, **मुनिया**, a girl of about 7: no face, dark hood, pale arms and feet, wool dress.
- Board: "रात में कोई नाम लेकर बुलाए, तो जवाब मत देना।" Under it a child's **red glass bangle**.
- Three hours of path, snow falling, so they stay. **Five** rolled bags were thrown in; nobody noticed.
- 2 a.m.: bare feet, shadow round the tent, she calls all four names. All four hold a hand over their mouth. A sleepy, ordinary man's voice **inside the tent** says "हाँ... अंदर आ जाओ।"
- Last picture: the zip has opened, her hand holds the flap, she stands outside, two eyes light up.

## Outline (told to the user in chat, script not written or approved)
All four swear it was not them. The lamp dies. Hands press the cloth from every side. In the dark they count themselves aloud: एक, दो, तीन, चार... and a small voice says **"पाँच"**. Cliffhanger, then the question and "Part 3 के लिए फ़ॉलो करो".
Part 3: at dawn small prints lead to the tent and none away; the phone's recording; the taxi driver asks for five fares; at home, at 2 a.m., your name is called and half asleep you answer.

## Settle while writing the script
- Part 2 opens on the open zip with her outside: what happens in the first 3 seconds? She must be gone or in.
- **Two presences:** she was outside while a man's voice answered inside. Decide who spoke before writing.
- In Part 1 the fifth bag stayed **flat** (user: never show it alone, it looks like a person without a head). So Part 3's old idea "the recording shows the fifth bag was already full" no longer fits: change it.
- First line must work for someone who has not seen Part 1.

## Build
- Copy `videos/manali-tent-1/*.js` as the start: tent, night light, solid people, captions, sounds are ready. The tent draws at about 0.6 s a frame, the forest at 2 s.
- **Build the 3D fall here** (Standing Order 20): the solid people in `people3d.js` already have depth; someone should fall or be pulled back. Tell the user in the first reply.
- Voice: the user makes one full take, fast (Part 1: 5.4 syllables a second, 54 s); girl A and the tent voice come from `voices.py` (`hz` 300 / 138). Ask for a tiny gap round every dialogue.
- Horror captions as in Part 1: red only for her. Night dark from the first frame, one small light.
- Sounds: search and download again for each new video (licence); ids in Part 1's `sfx_sources.md`.

## Next step
Ask the user for Part 1's numbers and best comments if it is posted, then write the logic table and the script (STOP 2).
