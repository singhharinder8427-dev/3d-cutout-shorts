// Season and light on film time. Pure arithmetic. 0 = June, 1 = July, 2 = August.
import { E, END, LEN, sm, track, W } from './time.js';
export const july = track([[W(144) - 0.2, 0], [W(145), 1], [W(146), 1], [W(147), 0]]), august = track([[W(146), 0], [W(147), 1], [W(203), 1], [W(221), 0.45], [END - 1, 0.2], [END + 0.9, 0]]);
/** How yellow the grass is. */
export const dry = track([[W(144), 0], [W(149), 0.62], [W(203), 0.62], [W(219), 0.4], [LEN - 0.1, 0]]);
/** Heat that trembles. */
export const heat = (T) => Math.max(july(T), 0.6 * sm(W(147), W(149), T) * (1 - sm(E(155), W(158), T)));
