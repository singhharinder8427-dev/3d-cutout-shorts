// RECORD of every character look made so far (Standing Order 12: characters are never reused; design a new, different cast for each Short).
// Use it only to check that a new character does not look like an old one.
// A look is the plain object `new Card(look, {...})` takes. Use `look('worker')`, or `look('worker', { body: '#c83' })` to change it.
// Ids inside each look are unchanged, so a look here is identical to the one in its first Short. Add new looks to the right group.
import { PALETTE } from '../palette.js';

export const CAST = {
  // ---- kitShowcase: Costume parade from the kit showcase: office, mine, ship, desert
  'kitShowcase.worker': { id: 'worker', body: '#3f7fd8', pattern: ['collar', 'tie'], tie: '#ffd23f', hair: 'spiky', hairColor: '#e8762a', glasses: 'square', turn: 0.4 },
  'kitShowcase.boss': { id: 'boss', body: '#2a2f4a', pattern: ['pinstripe', 'tie'], tie: '#c8302a', hair: 'bald', mustache: 'walrus', hairColor: '#5a4a3a', skin: '#f6dcc8', turn: -0.35 },
  'kitShowcase.colleague': { id: 'colleague', body: '#2fae8a', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#3a2418', turn: 0.3 },
  'kitShowcase.owner': { id: 'owner', body: '#f4f0e6', pattern: ['vest', 'watch chain'], hat: 'tophat', mustache: 'handlebar', hairColor: '#1a1a1f', skin: '#f6dcc8', turn: 0.4 },
  'kitShowcase.miner': { id: 'miner', body: '#6a5a8a', pattern: ['suspenders'], accent: '#c8302a', hat: 'hardhat', hatColor: '#ffd23f', beard: 'full', hairColor: '#6a4a2a', turn: -0.3 },
  'kitShowcase.pirate': { id: 'pirate', body: '#a8282a', pattern: ['sash', 'epaulettes'], accent: '#ffd23f', hat: 'pirate', beard: 'full', mustache: 'walrus', hairColor: '#1a1a1f', turn: 0.4 },
  'kitShowcase.sailor': { id: 'sailor', body: '#f4f4f0', pattern: ['stripes', 'scarf'], patternColor: 'rgba(30,60,140,0.8)', accent: '#c8302a', hat: 'beanie', hatColor: '#1f3f8a', turn: -0.3 },
  'kitShowcase.admiral': { id: 'admiral', body: '#1f2a5a', pattern: ['buttons', 'medals', 'epaulettes'], hat: 'captain', beard: 'goatee', hairColor: '#8a8a94', turn: 0.3 },
  'kitShowcase.samurai': { id: 'samurai', body: '#5a2a2a', pattern: ['armor'], hat: 'samurai', mustache: 'chevron', turn: 0.4 },
  'kitShowcase.cowboy': { id: 'cowboy', body: '#c87a3a', pattern: ['collar', 'badge'], hat: 'cowboy', mustache: 'pencil', turn: 0.3 },
  'kitShowcase.chef': { id: 'chef', body: '#f6f4ee', pattern: ['apron'], hat: 'chef', mustache: 'handlebar', turn: -0.3 },
  'kitShowcase.police': { id: 'police', body: '#22306a', pattern: ['buttons', 'badge', 'belt'], hat: 'police', glasses: 'shades', turn: 0.4 },
  'kitShowcase.king': { id: 'king', body: '#7b3fe4', pattern: ['sash'], accent: '#e8b840', hat: 'crown', beard: 'full', hairColor: '#e8e2d0', turn: 0.3 },
  'kitShowcase.soldier': { id: 'soldier', body: '#5a6a3a', pattern: ['belt', 'medals'], hat: 'helmet', turn: -0.3 },
  // ---- fiveWorlds: Five Worlds: road trip, hut, canyon, beach, neon street
  'fiveWorlds.driver': { id: 'driver', body: '#2f6fe0', pattern: ['collar', 'buttons'], hat: 'cap', hatColor: '#ffd23f', turn: 0.45 },
  'fiveWorlds.friend': { id: 'friend', body: '#ff8a1e', pattern: ['stripes'], hair: 'curls', turn: 0.3 },
  'fiveWorlds.hiker': { id: 'hiker', body: '#d63a3a', pattern: ['collar', 'stripes'], hat: 'cap', hatColor: '#2a3f8a', turn: 0.4 },
  'fiveWorlds.explorer': { id: 'explorer', body: '#3f9f4a', pattern: ['collar', 'belt'], hat: 'hardhat', hatColor: '#e0a21f', turn: 0.45 },
  'fiveWorlds.surfer': { id: 'surfer', body: '#14b8ad', pattern: ['stripes'], hair: 'tuft', turn: 0.4 },
  'fiveWorlds.walker': { id: 'walker', body: '#7b3fe4', pattern: ['collar', 'vest'], hat: 'cap', hatColor: '#ff2f92', turn: 0.4 },
  // ---- cowEyes: Cow Eyes: herders, cowboys, scientists, school kids (varied skin tones)
  'cowEyes.herder': { id: 'ce-herder', body: '#3a7ac8', pattern: ['collar', 'apron'], hat: 'fedora', hatColor: '#8a6a42', hatBand: '#3a2a1a', hair: 'curls', hairColor: '#1a1210', skin: '#8a5a3c' },
  'cowEyes.neigh': { id: 'ce-neigh', body: '#c8302a', pattern: ['vest', 'collar'], hat: 'cowboy', hatColor: '#e2c272', hatBand: '#8a4a2a', mustache: 'chevron', hairColor: '#1a1210', skin: '#6e4630' },
  'cowEyes.neighShades': { id: 'ce-neigh-shades', body: '#c8302a', pattern: ['vest', 'collar'], hat: 'cowboy', hatColor: '#e2c272', hatBand: '#8a4a2a', mustache: 'chevron', hairColor: '#1a1210', skin: '#6e4630', glasses: 'shades' },
  'cowEyes.chief': { id: 'ce-chief', body: '#e8dcc0', pattern: ['sash', 'medals'], accent: '#2a7a3a', hair: 'bald', beard: 'full', hairColor: '#ece8e0', skin: '#5e3c28' },
  'cowEyes.scientist': { id: 'ce-sci', body: '#a8986a', pattern: ['belt', 'badge', 'collar'], hat: 'fedora', hatColor: '#d2bf8e', hatBand: '#5a4a2a', glasses: 'round', hairColor: '#4a3020', skin: '#c89070' },
  'cowEyes.teacher': { id: 'ce-teacher', body: '#c84a86', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#24160e', glasses: 'square', skin: '#7a4e34' },
  'cowEyes.boy': { id: 'ce-boy', body: '#f2f0e6', pattern: ['collar', 'tie'], tie: '#2a4a9a', hat: 'cap', hatColor: '#2a6ad8', skin: '#6a4430' },
  'cowEyes.girl': { id: 'ce-girl', body: '#f2f0e6', pattern: ['collar'], hair: 'bob', hairColor: '#1a1210', skin: '#7a4e34' },
  'cowEyes.pupil': { id: 'ce-pupil', body: '#f2f0e6', pattern: ['collar', 'tie'], tie: '#2a4a9a', hair: 'tuft', hairColor: '#1a1210', skin: '#5e3c28' },
  // ---- ghostArmy: Ghost Army: WWII general, French locals, Germans, clerk, magician
  'ghostArmy.painter': { id: 'ga-painter', body: '#5f6b3c', pattern: ['apron', 'belt'], hat: 'beret', hatColor: '#2a2a36', mustache: 'pencil', hairColor: '#3a2a1e' },
  'ghostArmy.artist': { id: 'ga-artist', body: '#5f6b3c', pattern: ['belt', 'collar'], hat: 'beret', hatColor: '#8a2a2a', glasses: 'round', hairColor: '#5a3a22' },
  'ghostArmy.sergeant': { id: 'ga-sergeant', body: '#5f6b3c', pattern: ['belt', 'medals'], hat: 'helmet', mustache: 'walrus', hairColor: '#6a4a2e' },
  'ghostArmy.soldier': { id: 'ga-soldier', body: '#5f6b3c', pattern: ['belt'], hat: 'helmet' },
  'ghostArmy.soldier2': { id: 'ga-soldier2', body: '#5f6b3c', pattern: ['belt', 'collar'], hat: 'helmet', mustache: 'chevron', hairColor: '#2a1e16' },
  'ghostArmy.general': { id: 'ga-general', body: '#6a6a48', pattern: ['medals', 'epaulettes', 'belt'], hat: 'police', hatColor: '#5a5a3c', hatBand: '#c8a040', hairColor: '#9a9aa2' },
  'ghostArmy.french1': { id: 'ga-french1', body: '#2a4a8a', pattern: ['stripes'], hat: 'beret', hatColor: '#1e1e2a', mustache: 'handlebar', hairColor: '#2a2018' },
  'ghostArmy.french2': { id: 'ga-french2', body: '#c8402a', pattern: ['stripes', 'scarf'], accent: '#f2e6c8', hat: 'beret', hatColor: '#2a3a6a' },
  'ghostArmy.german': { id: 'ga-german', body: '#5a6458', pattern: ['belt', 'collar'], hat: 'helmet', hatColor: '#55595c' },
  'ghostArmy.officer': { id: 'ga-officer', body: '#5a6458', pattern: ['belt', 'epaulettes'], hat: 'police', hatColor: '#4a5048', hatBand: '#8a2a2a', mustache: 'pencil', hairColor: '#2a2420' },
  'ghostArmy.clerk': { id: 'ga-clerk', body: '#7a6a52', pattern: ['tie', 'collar'], tie: '#8a2a2a', glasses: 'square', hair: 'part', hairColor: '#4a3a2a' },
  'ghostArmy.magician': { id: 'ga-magician', body: '#1e1e26', pattern: ['tie', 'collar'], tie: '#d0202a', hat: 'tophat', hatColor: '#141418', mustache: 'handlebar', hairColor: '#2a2018' },
  // ---- dutchWaterline: Dutch Waterline: dike-keeper, general, tricorn soldiers
  'dutchWaterline.keeper': { id: 'dw-keeper', body: '#e9e1cc', pattern: ['suspenders', 'collar'], accent: '#6a4a2a', hat: 'cap', hatColor: '#3a3a40', hair: 'part', hairColor: '#6a4a2a', skin: '#d9a37a', beard: 'goatee' },
  'dutchWaterline.general': { id: 'dw-general', body: '#2a4a9a', pattern: ['sash', 'epaulettes', 'medals'], accent: '#c8302a', hat: 'pirate', skull: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', mustache: 'handlebar', hairColor: '#3a2a1a', skin: '#f0c8a8' },
  'dutchWaterline.soldier': { id: 'dw-soldier', body: '#2a4a9a', pattern: ['belt', 'collar'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', hairColor: '#4a3020', skin: '#e2b894' },
  'dutchWaterline.soldier2': { id: 'dw-soldier2', body: '#2a4a9a', pattern: ['belt', 'collar', 'buttons'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', mustache: 'chevron', hairColor: '#2a1a10', skin: '#d6a47c' },
  'dutchWaterline.soldier3': { id: 'dw-soldier3', body: '#2a4a9a', pattern: ['belt', 'collar'], accent: '#e8e0c8', hat: 'pirate', skull: false, feather: false, hatColor: '#1c1c24', hatBand: '#e8e0c8', hairColor: '#8a6a3a', skin: '#efc9a6', beard: 'goatee' },
  // ---- jungleStormCatch: Jungle Storm Catch: fisher and boy
  'jungleStormCatch.fisher': { id: 'fisher', body: '#e9b81f', pattern: ['collar', 'buttons'], hat: 'cap', hatColor: '#16263c', turn: 0.45 },
  'jungleStormCatch.boy': { id: 'boy', body: '#d8482f', pattern: ['collar'], hair: 'tuft', turn: 0.4 },
  // ---- nasaShuttle: NASA shuttle: hard-hat hero and boss
  'nasaShuttle.hero': { id: 'hero', body: '#2f6fe0', pattern: ['hivis', 'collar'], hat: 'hardhat', hatColor: PALETTE.hatYellow, hair: 'tuft', turn: 0.4 },
  'nasaShuttle.boss': { id: 'boss', body: '#34479a', pattern: ['pinstripe', 'tie'], tie: PALETTE.tieRed, hair: 'part', turn: -0.35 },
  // ---- parkScenes: friend for the park set
  'parkScenes.friend': { id: 'friend', body: '#2fae8a', pattern: ['collar', 'buttons'], hair: 'bob', hairColor: '#3a2418', turn: -0.3 },
};

/** A fresh copy of a look by key ('worker'-style short names resolve to the first group that has them). */
export function look(key, over = {}) {
  const k = CAST[key] ? key : Object.keys(CAST).find((n) => n.endsWith('.' + key));
  if (!k) throw new Error(`cast: no look called '${key}'. Keys: ${Object.keys(CAST).join(', ')}`);
  return { ...CAST[k], ...over };
}
export const castKeys = () => Object.keys(CAST);
