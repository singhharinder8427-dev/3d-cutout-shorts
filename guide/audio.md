# Part: audio (music and sound effects), engine added 21 Dec 2026

The picture is made first and locked (Standing Orders §10); sound is made after it, from **cues** the scene declares and a **tension curve**.
Nothing plays in the renderer: the soundtrack is a separate file laid over the finished video, so adding sound never re-renders frames.

## The pipeline
```
scene.js  sound(w, s, { sfx: [...], tension: [...] })     declare cues next to the beat they belong to (kit/audio.js)
   │  node tools/render-sw.mjs videos/<slug> --audio-cues     -> out/audio_cues.json   (chapter seconds; word cues stay word-based)
   ▼
audio.json (optional, hand-written overrides)  +  words.json  +  vo.wav
   │  python3 tools/audio/mix.py videos/<slug>                 -> out/audio/{sfx,music,mix}.wav + audio_report.md (numbers)
   ▼
python3 tools/audio/mix.py videos/<slug> --mux out/<slug>.mp4 out/<slug>_sound.mp4      video copied, audio replaced (seconds, no re-render)
```
## Declaring cues in a scene
```js
import { sound } from 'cutout';
sound(w, s, {
  sfx: [{ word: 7, dt: -0.05, kind: 'splash' },            // lands on word 7's start, 50 ms early (re-timed voice => re-timed sound)
        { t: 1.78, kind: 'impact', gain_db: -6 },            // shot-local seconds
        { word: 25, kind: 'winch', dur: 1.4, duck: true }],  // duck: dip under speech
  tension: [[0, 0.5], [2.0, 0.9], [4.8, 0.3]],              // shot-local seconds, 0 calm .. 1 peak
});
```
A cue lands on the **first visible frame of the action** (contact, release, start of the move), not on the word that names it; use `dt` for the
gap. The cue's sound is chosen from the library (`tools/audio/sfxlib.py`: splash, water_rush, squelch, whoosh, thud, impact, boom, clank,
wood_scrape, creak, winch, hooves, snort, whinny, footsteps, crowd, drum_hit, drum_roll, horn, bugle, bell, chime, riser, downer, sting_dark,
sting_win, wind ...). Add a sound = one function in `sfxlib.py` + one line in `SFX` (+ a default level in `mix.py` `DB`). Per-cue options: `dur`, `pitch`, `n`, `gap`, `gain_db`, `duck`.

## Without touching locked scenes: `audio.json`
On a finished, locked Short put everything in `videos/<slug>/audio.json` (`tail`, `lufs`, `music`, `tension`, `sfx`), so no beat's code changes. Model:
`videos/iceland-lava/audio.json`. Set `tail` so voice + tail = the film's length. Needs numpy (`python3 -m venv`, `pip install numpy`).
Added 22 Dec 2026: jet, lava, fire, ignite, sizzle, engine, rock_crack, rocks, timber, grind, wave (`rise`), sea, gulls, squeak, pop, flop, clicks, counter;
`pan` per cue; the mix is stereo.
Added 22 Dec 2026 (jet tank): people: yell, scream, gasp, sob, laugh, cheer, cough (`pitch` = the voice, 150 deep .. 320 high; keep them near -20 dB, under the narration); machines: turbine
(`up`/`down` seconds, `top` whine), backfire, slam, ratchet, tracks, hairdryer; paper, rip, boing, snuffs, spit. When the voice margin fails, measure it per 2 seconds: one or two booms are usually the cause.

Added by Ice Trucker (22 Dec 2026): truckhorn, rumble (`rate`), ice_groan, ice_ping, tinkle, wobble, slurp; softer wordless voices shout, howl, weep, chuckle (`pitch` 230 man, 380 child).

Added by Empty Crossroads (22 Dec 2026): crash, glass, screech, car (`up` false = drives away), honk, sweep_broom, hubcap_roll. `--mux` can drop the last video frame
(`-shortest`): check the frame count, or join with ffmpeg without that flag. Keep gasps, engines and sobs off spoken words; compare speech recognition on the voice alone and on the mix.

Added by Frozen fruit (22 Dec 2026): sprinkler (`rate` ticks a second).

Added by Fake toll booth (22 Dec 2026): siren (`rate` wails a second), dialtone (`gap` between beeps).

Added by Cherry helicopter (26 Dec 2026): heli (`vol`, `spin`: [[s, 0..1]] by distance to the lens and rotor speed), rain, thunder, dogshake, beep (`n`, `gap`), glug. Check a hero sound's level on its own (`out/audio/sfx.wav`):
the first helicopter passed every number and could not be heard.

Added by Elephant fence (26 Dec 2026): elesteps (`hits`: [[s, 0..1]] by distance to the lens, many footfalls in one cue), bees (`vol`: [[s, 0..1]], `angry` 0..1), trumpet, elerumble, earclap, steelgroan, crickets (`vol`).

Added by Cow magnets (26 Dec 2026): moo (`pitch`, `strain` 0..1 = a groan, `open`), heartbeat (`rate`, `t0` = film time so it beats with the picture, `vol`), squeeze, twang, squirt, pail, mower (`vol`, `load`), clang, chew, cowbell.
Measure hero sounds above 180 Hz (what a phone plays): the first heartbeat and mower were almost all below 150 Hz. Put a sound that has its own word ("groans", "clang") in the pause after the word, or let only its first hit sit on it. `duck` steps a sound back only while a word is spoken.
`sound.py` in the video's folder writes `audio.json` from the words, so a changed voice re-times every sound.

Added by Fish plane (26 Dec 2026): propplane (`vol`, `rpm`: [[s, value]], `air`), bray (`n`), bigyawn, fishflap, fishrain (`rate`, `vol`), slidewhistle.

Added by Buried underwear (26 Dec 2026): caw (`n`, `gap`, `len`), wingbeat (`rate`, `phase`, `vol`), munch (a crowd of tiny mouths: `rate`, `vol`), rooster, knock (`n`).

## The music, style "score" (preferred, 22 Dec 2026)
`"music": {"style": "score", "loop": <film seconds>, "gain_db": -9.5, "chords": [one per bar], "hits": [s], "breaks": [[from, to, level]], "lead": [bar, bar]}`.
One steady beat, a chord per bar, bar length = loop / bars, so the music joins its own start when the Short loops. Tension decides how much plays. Use `breaks`
to stop the band for a punch line or a hush, `hits` for story hits, major chords for the payoff. The older style below has drums and tune on separate clocks.

## The music, style "tender" (23 Dec 2026): quiet and love stories
Felt piano, warm strings, a solo cello and violin, no drums. `"music": {"style": "tender", "seam": true, "loop": <film seconds>, "gain_db": -12.5, "chords": [[t, "Am"], ...],
"solo": [[t, "G4", seconds, "cello"|"violin"|"piano"|"glass", loudness]], "quiet": [[from, to]] (no piano pattern), "breaks": [[from, to, level]]}`. Chords start on the story's own seconds.
Give the two people one half of a tune each: together at the wedding, one half alone after the death, both again at the reveal (`videos/clasped-graves/audio.json`).
`seam` makes the dip under the voice meet across the loop. Set `tail` so voice + tail is exactly the film's length, and join sound to picture with `ffmpeg -t <seconds>`:
`--mux` uses `-shortest` and cut 3 frames here.
Village sounds added with it: birds, snow_steps, rustle, church_bell (`pitch`), whisper, clock, stone_doors, key_drop, earth.

## The music, older style (tools/audio/music.py)
Procedural, deterministic, follows the tension curve: sub drone and pad (minor third bends to major as tension falls, harsher harmonics as it rises),
heartbeat (60 to 132 bpm), arpeggio ostinato above 0.35, a riser into every steep climb, a boom on every sudden jump, a soft pluck melody when calm.
`audio.json` -> `"music": {"key": "D2", "mode": "minor", "seed": 3, "gain_db": -23}`. Write the tension curve from the story: calm setup (0.2-0.35),
rising stakes (0.5-0.7), the big moment (0.85-1.0), release at the payoff (0.2-0.3).

## The numbers (audio_report.md, all must PASS)
loudness -14 LUFS ±1.5, true peak ≤ -0.9 dBFS, voice over everything else while speaking ≥ 13 dB, clipped samples < 0.05 %, every cue inside the film,
cue density ≤ 70 per minute, mix length matches the voice. The voice is always the loudest thing: music ducks 55 % under speech.

## Rules of thumb
- **Hero sounds first (Standing Order 28):** the machine, its wind or the storm the scene is about must be clearly heard. Build it from its own cues (approach, arrival, wind on people and trees, departure), peak it in a gap between words, and measure it alone in `sfx.wav`.
  The 13 dB voice margin is an average: a hero moment may come closer between words.
- Sound supports the picture: at most one hero sound per beat plus ambience; leave the voice's key words free of loud effects (use `duck`).
- Level guide (Iceland): music 16-20 dB under the voice (at -21 dB it vanished), long beds -15 to -25 dB with `duck`, whooshes on camera whips with `duck`.
- Check clarity by running speech recognition on the full mix and comparing it with the script.
- Impacts get a pre-hit riser or silence; releases get a downer or chime. No music bed in the first 0.3 s of a hard impact.
- Never edit a locked beat's picture to fit a sound; change the cue instead.

## Free recorded sounds: CC0 (26 Dec 2026, Two Knocks)
Real recordings with no licence question, reachable from the cloud: **freesound.org** with the filter `license:"Creative Commons 0"` (each sound's own page must say CC0; the MP3 previews are good enough) and
**bigsoundbank.com** (CC0, not in Content ID). Model: `videos/two-knocks/sounds.sh`, `cues.mjs`, `sfx_sources.md`. Search with one or two words; long phrases find nothing.
You cannot hear them: measure onsets, brightness and decay first, cut single hits from them, then check hero sounds alone in `sfx.wav`. Broad hiss (a fan) under the first consonant of a line can change what the recogniser hears.

**A source made for programs (26 Dec 2026, The Cradle):** the FSD50K collection on Hugging Face (`Fhrozen/FSD50k`) holds 51,197 freesound.org recordings with each one's licence listed; 19,873 are CC0. Download the two `metadata/*_clips_info_FSD50K.json` files, keep only
`publicdomain/zero`, search titles, then fetch single clips from `clips/dev|eval/<id>.wav`. Model: `videos/the-cradle/sound_prep.py`. On 26 Dec 2026 bigsoundbank.com asked scripts and AI assistants not to fetch its audio files (the user may download them with a free account), and freesound.org's robots.txt closed its search pages: use the collection instead.
