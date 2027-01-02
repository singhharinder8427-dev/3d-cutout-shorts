// Before and after: five scenes, each built twice. Even seconds = our look until now, odd seconds = the new mood. No voice, test pictures only.
import { film } from 'cutout';
import { Figure } from '/kit/english/figure.js';
import { dressLight, PALETTES } from '/kit/hindi/style.js';
import { CAST } from './cast.js';
import { bank, bridge, gate, palace, pitch } from './sets.js';
const SCENES = [[bank, 'indoor', 'manager', 'villager'], [bridge, 'dusk', 'cutter', 'officer'], [pitch, 'day', 'batsman', 'umpire'], [palace, 'night', 'nizam', 'servant'], [gate, 'night', 'police', 'langur']];
const make = ([set, m, a, b], N) => () => { const w = set(N); for (const [id, x] of [[a, -0.62], [b, 0.5]]) { const c = w.addCard(new Figure(CAST[id])); c.at(x, 0, 0.15); if (N) dressLight(c, PALETTES[m]); } return w; };
export default film({ caption: false, tech: { pcss: true, ao: true, sunSize: 0.018 }, shots: SCENES.flatMap((s, i) => [{ from: 2 * i, to: 2 * i + 1, build: make(s, false) }, { from: 2 * i + 1, to: 2 * i + 2, build: make(s, true) }]) });
