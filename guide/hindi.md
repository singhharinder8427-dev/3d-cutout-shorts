# Hindi Shorts (Hinglish captions)

For the Hindi channel, **Small Tales** (`brand/small-tales/`). Everything about the picture (worlds, characters, camera, QA, render, sound)
is the same as for English. Only the words differ. The user chose **Hinglish** captions (Hindi in English letters) on 23 Dec 2026.

## The files of a Hindi Short (`videos/<slug>/`)
| File | What it is |
|---|---|
| `lang.txt` | `hi`. Make this first: it switches the tools to Hindi. |
| `script.txt` | Hinglish, one sentence per line. **The captions show exactly this.** |
| `script_voice.txt` | The same words in Devanagari, line for line and word for word. Paste this into the voice generator. |
| `title.txt` | Hinglish. |

A number is one word in `script.txt` (`290`) and one hyphenated word in `script_voice.txt` (`दो-सौ-नब्बे`), written the way it should be
said; replace the hyphens with spaces in the copy you paste into the voice generator. Write English words the narrator says in English
normally in Hinglish (`launch pad`) and by sound in Devanagari (`लॉन्च पैड`).

## Writing the script
Write it in spoken Hindi from the start; do not translate an English script line by line. The beats of `SCRIPT_GENERATOR.md` stay.
- Everyday words a viewer says aloud. Common English words stay English (engineer, rocket, boss, pad); no heavy shuddh Hindi.
- Present tense: "bharne lagta hai", "girta hai". The mocker's line is quoted, with "tu" or "aap" to match the character.
- Stakes and fact lines start with **"Asal mein, …"**; the fact line says **"sach mein"** or has a number or year.
- The simple picture: **"Ye aisa hai jaise …"**.
- Rupees as "rupaye" (the caption font has no ₹). Big numbers the Indian way: lakh, crore.
- One spelling per word: mein, main, nahi, kyun, paani, neeche, upar, bahut, saath, paas, baad, crore, lakh, phir, wo, ye.
- Titles, 4–9 words: "… kyun …?", "… kaise …", "Wo … jo / jisne …". Never give the answer away.
- Invented stories are allowed on Small Tales; never present one as true. Anything stated as fact still needs two sources.

Check: `node tools/script-check.mjs videos/<slug> --max 60`. The length is estimated at 4.8 syllables a second (`SPS` in the tool);
**set it from the first real take.** Fix every FAIL: letters, voice script (word for word), spelling.

## Voice and word timing
1. The user makes the take with a Hindi voice from `script_voice.txt`; save it as `vo.wav`.
2. `pip install faster-whisper` (venv), then `python3 tools/asr_words.py videos/<slug>`. The first run downloads large-v3-turbo (about 1.6 GB);
   a one-minute take then takes 1–2 minutes on 4 cores. It hears the take in Devanagari, matches it by sound to the script and writes
   `words.json` / `words.js` with the Hinglish spelling.
3. Read every "differ" line: listen at that word. It is a mispronunciation (new take or fix) or only the recogniser's spelling.
4. No recogniser available: `node tools/words.mjs videos/<slug> --align` guesses from the pauses (rougher).
5. Pauses: `tools/tighten_pauses.py` as usual (it knows "।"). The limits on speeding up a take are the same.

## In the scene
- Captions need nothing: `words.js` carries `lang = 'hi'`, so small words stay with their neighbour ("rocket ke neeche", "kar di").
- Lip sync for a quoted line: `lipKeys(WORDS, first, last, { open: 'talk', shut: 'talkM', special: { 12: 'shout' } })` from `cutout`.
- Signs and labels: Hinglish or English. The fonts in the scenes have no Devanagari letters.

## Not proven yet (check on the first Hindi Short)
Tested on 23 Dec 2026 with two synthetic voices on a 180-word sample: every word was matched. **Not tested: a real take from the user,
how close the word times are by eye and ear, and Hinglish captions in a rendered frame.**
