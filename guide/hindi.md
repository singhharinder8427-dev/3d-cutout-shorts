# Hindi Shorts

For the Hindi channel, **Small Tales** (`brand/small-tales/`). The user's Hindi-only instructions are in `channels/hindi/RULES.md`: read them first. Everything about the picture (worlds, characters, camera, QA, render, sound)
is the same as for English. Only the words differ.
**Horror stories:** follow `guide/horror.md` (its own shape, rules and script check) instead of the explainer beats and titles below.

## The user's rules (23 Dec 2026)
- **Always give the script in Devanagari** (देवनागरी). The voice generator reads it far better. Captions are Devanagari too.
- **Only easy Hindi** that any Indian understands at once. **No Sanskrit or bookish words** (लेकिन, not परंतु; मदद, not सहायता; कोशिश, not प्रयास).
  Where people say the English word, write that word in Devanagari (डॉक्टर, रॉकेट, बॉस).
- **Indian units, never US ones:** लीटर (not गैलन), पेट्रोल (not गैस, for fuel), किलोमीटर (not मील), मीटर (not फ़ुट), किलो (not पाउंड), डिग्री सेल्सियस.
  Convert the number as well and round it: 1 US gallon = 3.8 litres, 1 mile = 1.6 km, 1 foot = 0.3 m, 1 pound = 0.45 kg. Signs in the picture too.
- **The title stays in English** (`title.txt`, house patterns: Why / How / The … That/Who, 4–8 words).
- Replies to the user stay in English.

## The files of a Hindi Short (`videos/<slug>/`)
`lang.txt` holding `hi` (make it first: it switches the tools), `script.txt` (Devanagari, one sentence per line; **the captions show exactly this**
and the user pastes it into the voice generator) and `title.txt` (**English**). Write numbers as words the way they are said (दो सौ नब्बे) so the
voice does not read them in English; digits also work for the timing.

## Writing the script
Write it in spoken Hindi from the start; do not translate an English script line by line. The beats of `SCRIPT_GENERATOR.md` stay.
- Present tense ("भरने लगता है", "गिरता है"). The mocker's line is quoted, with "तू" or "आप" to match the character.
- Stakes and fact lines start with **"असल में, …"**; the fact line says **"सच में"** or has a number. The simple picture: **"ये ऐसा है जैसे …"**.
- Titles are in English. Never give the answer away.
- Invented stories are allowed on Small Tales; never present one as true. Anything stated as fact still needs two sources.
- **Logic pass before showing any script** (the user caught five holes in one story, 23 Dec 2026): for every line ask who is there and how they got there (nobody speaks or acts before the script brings them in), who knows what, what time it is, and
  whether a clue would give the twist away or make people act sooner than the story lets them.
- Before showing it, read every line as a person on the street would say it, and swap any word they would not use.

Check: `node tools/script-check.mjs videos/<slug> --max 60` (up to 70 when the story needs it, `channels/hindi/RULES.md` H4). It fails English letters and a list of heavy words (the list is not complete). The length
is estimated at 4.6 syllables a second (`SPS`, from the first real take, milk packet, with its pauses trimmed; as recorded it ran 3.9).

## Voice and word timing
1. The user makes the take with a Hindi voice from `script.txt`; save it as `vo.wav`.
2. `pip install faster-whisper` (venv), then `python3 tools/asr_words.py videos/<slug>`. The first run downloads large-v3-turbo (about 1.6 GB);
   a one-minute take then takes about 1–2 minutes on 4 cores, and a second run (after correcting `script.txt`) a few seconds: what was heard is kept in `out/`. It cuts the take only at real pauses,
   hears skipped stretches and doubtful places again by itself, moves word starts out of the pauses, and writes `words.json` / `words.js` with the script's spelling.
3. Read every "differ" line and listen at that word: a mispronunciation (new take or fix) or only the recogniser's spelling.
4. No recogniser: `node tools/words.mjs videos/<slug> --align` guesses from the pauses (rougher).
5. `tools/tighten_pauses.py` as usual (it knows "।"). The limits on speeding up a take are the same.

## In the scene
- Captions need nothing: `words.js` carries `lang = 'hi'`, so small words stay with their neighbour ("रॉकेट के नीचे", "कर दी").
- Fonts: `tools/page.html` adds Baloo 2 ExtraBold as the Devanagari part of "Montserrat", so captions and signs need no font setting.
- Lip sync for a quoted line: `lipKeys(WORDS, first, last, { open: 'talk', shut: 'talkM', special: { 12: 'shout' } })` from `cutout`.

## Not proven yet (check on the first Hindi Short)
Tested with two synthetic voices on a 180-word sample. The user's first real take (milk packet) matched on all 178 words. **Not tested: how close the captions follow by eye and ear, and a full rendered frame of a Short.**
