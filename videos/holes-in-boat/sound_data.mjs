// The picture's own times for the sound: node videos/holes-in-boat/sound_data.mjs -> sound_data.json
import fs from 'node:fs'; import path from 'node:path'; import { EV } from './map.js'; import { END, LEN } from './time.js';
fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'sound_data.json'), JSON.stringify({ EV, END, LEN }));
