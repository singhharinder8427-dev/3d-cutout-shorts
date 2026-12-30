// The boat as arithmetic: every plank, wall, hole and fish uses this one shape. Boat space: x along the boat (bow at -x), y = 0 is the water when she floats, z across. Metres.
import { clamp01, sm } from './time.js';
export const L = 3.0, WELL = 0.98, WALL = 0.11, HATCH = { x: 0.62, z: 0.46 }, DECK = 1.16, FLOOR = -0.86;      // half length; the two walls stand at x = -WELL and +WELL
export const keelY = (x) => { const u = x / L; return -1.2 + 1.25 * Math.max(0, (-u - 0.5) / 0.5) ** 2.2 + 0.4 * Math.max(0, (u - 0.6) / 0.4) ** 2; };
export const deckY = (x) => { const u = x / L; return DECK + 0.42 * Math.max(0, -u - 0.2) ** 1.8 + 0.22 * Math.max(0, u - 0.3) ** 1.8; };
export const beam = (x) => { const u = x / L; return 1.32 * (u < 0 ? Math.max(0, 1 - (-u) ** 2.7) ** 0.62 : 1 - 0.3 * u ** 2.6); };
/** Half breadth as a share of the beam at height share s (0 keel, 1 deck). */
export const swell = (s) => Math.max(0, 1 - (1 - clamp01(s)) ** 2.7) ** 0.66;
export const sideZ = (x, y) => { const k = keelY(x), s = (y - k) / (deckY(x) - k); return beam(x) * swell(s); };
/** The holes on one side: [x, y]. The drill makes them in this order: five are there in frame 0, the sixth is being drilled. */
export const HOLES = [[-0.62, -0.42], [-0.32, -0.64], [0.02, -0.42], [-0.32, -0.24], [0.02, -0.80], [0.34, -0.52], [0.66, -0.36], [0.66, -0.68], [0.34, -0.22], [-0.64, -0.76], [-0.78, -0.18], [0.80, -0.14]];
export const HR = 0.047, DIVE = [-0.02, -0.50];      // the lens goes in where nothing stands in the way: a hole of its own, twice as wide on screen as the others
void sm;
