# Shared library: reuse worlds, never characters (user, 21 Dec 2026)

**World pieces** live once in `kit/library/` and every Short imports them. **Characters are not reused:** every Short designs a new cast so nothing
looks like a copy. The list below is a record of past looks to avoid repeating, not a casting pool.


```js
import { Card, library } from 'cutout';
const hero = library.look('worker');                    // a look (plain object for new Card(...)); library.look('worker', { body: '#c83' }) to tweak
const w = new World(); const gy = library.buildPark(w, 'day');   // 'day' | 'dawn' | 'night'
```

## Past characters, for reference only (`kit/library/cast.js`, 51 looks, `library.castKeys()` lists them)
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

## Worlds and props moved from past Shorts (one namespace each, `library.<name>`)
Copied unchanged (imports repointed at the kit); the original videos keep their own files so their locks stay valid.
- **`library.worlds`:** `buildDrive` (sunny road + red convertible, scrolling trees), `buildSnow` (dusk hut with lit window, pines),
  `buildCanyon` (sandstone arch), `buildBeach` (sunset, palms, surfboard), `buildNeon` (rainy neon street), plus `makeCar`, `makeLantern`, `particles`.
- **`library.army`:** Ghost Army: `sherman`, `armyTruck`, `speakerTruck`, `germanGun`, `farmhouse`, `pontoonBridge`, `sandbags`, `bicycle`,
  `binoculars`, `mapTent`, `watchtower`, `recordsRoom`, `stage`, `lantern`, `footPump`, `safetyPin`, plus its own `sky`, `land`, `hedges`.
- **`library.savanna`:** Cow Eyes: `valley` (savanna), `rondavel` (hut), `fenceLine`, `quadruped` (animal body builder), `cartoonEyes`, small props
  (`paintPot`, `brush`, `sunglasses`, `cup`, `stool`, `clipboard`, `sprayCan`, `paperPlane`), `dustPuff`, `mist`.
- **`library.dutch`:** Dutch Waterline: `polder` (dike, sluices, farms, windmills, fort), `horse`, `cannon`, `musket`, `drum`, `frenchFlag`, `flagStaff`,
  `spade`, `riverBoat`, `merchantShip`, `toyBoat`.
- **`library.jungle`:** jungle storm: `buildStorm`, `jungle`, `river`, `rain`, `rainRipples`, `lightningBolt`, `makeJetty`, `makeRod`, `makeLine`,
  `makeBobber`, `makeMonster`, `makeSplash`, `hangingLeaves`.
- **`library.launch`:** NASA: `buildSite` (launch complex), `shuttle`, `launchPad`, `waterTower`, `chainFence`, `valveWheel`, `rubberDuck`,
  `buildControlRoom`, `buildLounge`.
Smoke test: `videos/library-check/` renders every world once (`node tools/render-sw.mjs videos/library-check --stills 1,3,5,7,9,11,13,15,17,19,21 --scale 0.3`).
Each builder lights and frames for its own Short: aim `w.sun` and the camera yourself (`fitSun`, `aimSun`, `frameShot`) when you reuse one.

## Rules
1. **Before building any place or prop, look here first** (and `kit/`). Reuse; only build what is missing. Characters: always new.
2. **After a Short, move what is new and reusable** into `kit/library/` (copy first; a locked Short's own files stay untouched, because
   `tools/qa.mjs` hashes `props.js`, `ce-base.js` and `kit/card.js` into each lock).
3. Never edit a library piece in a way that changes how an old Short looks: add an option with the old value as the default.
