// The film's own seconds for the sound: node times.mjs -> out/times.json (read by sound_prep.py)
import fs from 'node:fs'; import { END, EV, MUTE } from './time.js';
fs.writeFileSync(new URL('./out/times.json', import.meta.url), JSON.stringify({ END, BEAT: END / 130, EV, MUTE }));
