// Writes sound_data.json: the picture's own times for sound.py and sounds.py.  node videos/robot-wolf/sound_data.mjs
import fs from 'node:fs'; import * as M from './map.js'; import * as H from './herd.js'; import { END, LEN } from './time.js';
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify({ EV: M.EV, END, LEN, over: [H.over1, H.over2], push: H.PUSH }));
