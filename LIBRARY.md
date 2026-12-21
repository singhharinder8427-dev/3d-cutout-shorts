# Shared library: reuse, don't rewrite (user, 21 Dec 2026)

Characters and world pieces live once in `kit/library/` and every Short imports them:

```js
import { Card, library } from 'cutout';
const hero = library.look('worker');                    // a look (plain object for new Card(...)); library.look('worker', { body: '#c83' }) to tweak
const w = new World(); const gy = library.buildPark(w, 'day');   // 'day' | 'dawn' | 'night'
```

## Characters (`kit/library/cast.js`, 52 looks, `library.castKeys()` lists them)
Keys are `group.name`; the short name works when unique (`'worker'`, `'boss'`, `'chef'`).
- **kitShowcase:** worker, boss, colleague, owner, miner, pirate, sailor, admiral, samurai, cowboy, chef, police, king, soldier
- **fiveWorlds:** driver, friend, hiker, explorer, surfer, walker
- **cowEyes:** herder, neigh, neighShades, chief, scientist, teacher, boy, girl, pupil (varied skin tones)
- **ghostArmy:** painter, artist, sergeant, general, soldier, soldier2, french1, french2, german, officer, clerk, magician
- **dutchWaterline:** keeper, general, soldier, soldier2, soldier3 (tricorn hats)
- **jungleStormCatch:** fisher, boy · **nasaShuttle:** hero, boss · **parkScenes:** friend
The ids inside each look are unchanged, so a look here is identical to the one in its first Short. Extra people: change `body`,
`hat`, `hair`, `skin` with `look(key, {...})` and give a new `id`. Add every new look to `cast.js` (right group) as part of the Short.

## World pieces
- **`kit/library/world.js`:** `sky(w, 'day'|'dawn'|'night')` (graded dome, clouds, fog, sun, moon and stars), `land(w, { river, lane })`
  (rolling textured grass, river with moving water, dirt lane), `hedges(w, rows)` (trees and bushes), `tufts(w, area, n)`,
  `bench`, `parkPath`, `lampPost`, and `buildPark(w, kind, { pathZ, lamps })`.
- **Already shared in `kit/`:** `buildDesert`, `buildRoom`, `buildOffice`, `buildMine`, `buildShipDeck`, `buildCab`, `realTree`, `realPine`,
  `cloudSprites`, `grassTufts`, `makeSky`, `addDaylight`, `makePickup`, fx (smoke, flame, sparks), the costume and face pack in `card.js`.

## Still inside single Shorts (to move here, in this order, when a Short needs them again)
`videos/five-worlds/worlds.js`: road drive (`buildDrive`, car), snow hut, canyon, beach with palms, neon street, mountains, log cabin.
`videos/ghost-army/props.js`: Sherman tank, trucks, farmhouse, bridge, lantern, tent. `videos/dutch-waterline`: polder, dike, windmill, horse.

## Rules
1. **Before building any place or character, look here first** (and `kit/`). Reuse; only build what is missing.
2. **After a Short, move what is new and reusable** into `kit/library/` (copy first; a locked Short's own files stay untouched, because
   `tools/qa.mjs` hashes `props.js`, `ce-base.js` and `kit/card.js` into each lock).
3. Never edit a library piece in a way that changes how an old Short looks: add an option with the old value as the default.
