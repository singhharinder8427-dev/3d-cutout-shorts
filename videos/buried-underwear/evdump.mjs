// node evdump.mjs > events.json : the picture's own event times, for sound.py
import { EV, SW } from './map.js'; import { LEN } from './time.js'; import { swissAte, swissIn } from './play.js';
console.log(JSON.stringify({ EV, LEN, ate: SW.map((_, i) => swissAte(i)), into: SW.map((_, i) => swissIn(i)) }));
