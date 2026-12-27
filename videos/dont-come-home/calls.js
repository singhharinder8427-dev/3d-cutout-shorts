// What each phone shows by itself: how the call's picture is framed at film time T, in the axes of that phone's window (pure numbers, tested in route_check.mjs).
import { DBL, END_HIM, MAA, MAA2, PA, PB, PHONE, PHOTO, STAND, YOU, lerp, sm } from './time.js';
/** a point of the other room in the window's axes */
export const local = (P, q) => { const a = P.yaw, d = q.map((v, i) => v - P.win[i]); return [d[0] * Math.cos(a) - d[2] * Math.sin(a), d[1], d[0] * Math.sin(a) + d[2] * Math.cos(a)]; };
const RAD = 0.26, on = (e, l) => { const s = e[2] / (e[2] - l[2]); return [e[0] + (l[0] - e[0]) * s, e[1] + (l[1] - e[1]) * s, s]; };
/** a picture in which the points `at` (each with a half width) fill `fill` of the glass from side to side; `up` = how far above the middle they sit (share of the height) */
const shot = (P, e, at, fill, up = 0.1) => { const b = at.map(([q, r]) => { const [x, y, s] = on(e, local(P, q)); return [x - r * s, x + r * s, y]; }), x0 = Math.min(...b.map((q) => q[0])), x1 = Math.max(...b.map((q) => q[1])), hw = (x1 - x0) / 2 / fill, y = b.reduce((a, q) => a + q[2], 0) / b.length; return { e, c: [(x0 + x1) / 2, y - up * 2 * hw * PHONE.h / PHONE.w], hw }; };
const mix = (a, b, u) => ({ e: a.e.map((v, i) => lerp(v, b.e[i], u)), c: a.c.map((v, i) => lerp(v, b.c[i], u)), hw: Math.exp(lerp(Math.log(a.hw), Math.log(b.hw), u)) });
const line = (keys) => (T) => { let r = keys[0][1]; for (const [t, s, d] of keys.slice(1)) r = mix(r, s, sm(t, t + d, T)); return r; };
// your phone: Maa with him behind her; Maa and the inner door; Maa's face; him, with Maa behind
const A1 = shot(PA, [0, 0, 2.8], [[MAA, RAD], [DBL, RAD]], 0.94, 0.12), A2 = shot(PA, [0, 0, 2.8], [[MAA, RAD], [[0.5, 1.07, -2.1], 0.2]], 0.94, 0.12), A3 = shot(PA, [0, 0, 1.5], [[MAA2, RAD]], 0.86, 0.12), A4 = shot(PA, [0, 0, 1.6], [[END_HIM, RAD]], 0.84, 0.11);
export const canonA = line([[0, A1], [33.5, A2, 0.6], [37.35, A3, 1.0], [50, A4, 0.5]]);
// Maa's phone: your face; your face as large as his at the table; you with Papa's photo
const eB = [0.02, 0, 2.4], B1 = shot(PB, eB, [[YOU, RAD]], 0.86, 0.1), B2 = shot(PB, eB, [[YOU, RAD]], 0.9, 0.08), B3 = shot(PB, [-0.1, 0, 3.2], [[YOU, RAD * 0.94], [PHOTO.c, 0.2]], 0.97, -0.02);
export const canonB = line([[0, B1], [5.4, B2, 0.8], [12, B1, 0.8], [15.5, B3, 0.8], [27.2, B1, 0.8]]);
/** where a head is on that glass (0..1 across, 0..1 down) and how wide it is there */
export function onGlass(T, P, q, r = RAD) { const C = (P === PA ? canonA : canonB)(T), [x, y, s] = on(C.e, local(P, q)); return { x: 0.5 + (x - C.c[0]) / (2 * C.hw), y: 0.5 - (y - C.c[1]) / (2 * C.hw * PHONE.h / PHONE.w), w: 2 * r * s / (2 * C.hw) }; }
void STAND;
