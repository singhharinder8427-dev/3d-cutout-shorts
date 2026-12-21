export * from './cast.js';
export * from './world.js';
// One namespace per source world, so equal names (sky, M, V, lantern, …) never clash: library.worlds.buildCanyon(w), library.army.sherman(), …
export * as worlds from './worlds/worlds.js';        // road drive, snowy hut, canyon, beach, neon street (+ car, lantern, particles)
export * as worldProps from './worlds/props.js';
export * as army from './army/props.js';             // Ghost Army: tanks, trucks, farmhouse, bridge, tent, watchtower, records room, stage
export * as savanna from './savanna/base.js';        // Cow Eyes: savanna valley, rondavel, fences, quadruped animals, cartoon eyes, small props
export * as dutch from './dutch/props.js';           // Dutch Waterline: polder, dike, windmills, boats, cannon, flag, musket, horse
export * as jungle from './jungle/props.js';         // Jungle storm: jungle, river, rain, lightning, jetty, rod, monster, splash
export * as launch from './launch/props.js';         // NASA: launch site, shuttle, pad, control room, lounge, water tower, fence
