// The picture's own moments, for the sound: node videos/lightning-mushrooms/sound_data.mjs
import fs from 'node:fs'; import { EV } from './map.js'; import { END, LEN } from './time.js';
fs.writeFileSync(new URL('./sound_data.json', import.meta.url), JSON.stringify({ EV, END, LEN }, null, 1)); console.log('sound_data.json');
