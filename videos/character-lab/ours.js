import { strawHat, bucketHat, rod, mug, fullBeard, cowboy, topHat, mask, handlebar, goatee, beard, roundGlasses, lariat, boot, newspaper, stetho, grapes } from '/kit/english/wear.js';
// OUR OWN people, unchanged in the face, dressed up (the user, 28 Dec 2026: "characters will remain the same ... just make changes to their appearance").
// expr = the kit expression they already act with. The old look of each is in its film's cast.js.

// 1. the muleteer of "Why Utah Throws Fish Out of Planes"
export const MULETEER = { id: 'o-muleteer', expr: 'shout', turn: 0.75, skin: '#fdfdff', hair: { type: 'sides', color: '#e8792a' }, hat: cowboy('#7a5230', '#2a1c14'), after: handlebar('#e8792a'), stance: 'relaxed', arms: ['hip', 'out'], prop: lariat,
  top: { color: '#cf3b2e', pattern: 'plaid', p1: '#8c1f1c', p2: '#f3c98a' }, over: { type: 'vest', color: '#8a5a34', open: 30, collar: true, seam: '#e8c08a', pockets: [[-98, 150, 52, 50], [46, 150, 52, 50]] }, neck: 'bandana', neckCol: '#2f6fa8', belt: '#4a2f1e', sleeveTo: 0.6, sleeve: '#cf3b2e', cuff: '#8c1f1c',
  legs: { color: '#4d74a8', pattern: 'denim', seam: '#e9b25a', patch: { leg: 0, color: '#b5763c' }, tuck: true }, boots: { type: 'high', color: '#6b3a20', lace: '#e8c08a', sole: '#2a1a12' } };
// 2. the boot seller of "The Street That Rose While Everyone Shopped"
export const SELLER = { id: 'o-seller', expr: 'happy', turn: -0.7, skin: '#fdfdff', hair: { type: 'sides', color: '#f0943a' }, hat: topHat('#1f8a5c', '#c8392f'), beard: goatee('#f0943a'), after: roundGlasses(), stance: 'stand', arms: ['hip', 'out'], prop: boot,
  top: { color: '#a99be0', pattern: 'stripes', p1: '#7a68c4' }, over: { type: 'waistcoat', color: '#e6e0f0', pattern: 'pin', p1: 'rgba(120,100,190,0.35)', collar: true, watch: true }, neck: 'bow', neckCol: '#1f8a5c', sleeveTo: 0.55, sleeve: '#a99be0', cuff: '#ffffff',
  legs: { color: '#5a5468', pattern: 'stripes', p1: '#8d87a0' }, boots: { type: 'high', color: '#7a2f22', lace: '#f3dca8', sole: '#e8d3a4' } };
// 3. the laughing neighbour of "Why This Vineyard Hires 1,000 Ducks"
export const RIVAL = { id: 'o-rival', expr: 'laugh', turn: 0.5, skin: '#fdfdff', hair: { type: 'waves', color: '#dc5f22' }, hat: mask('#f29ab2'), stance: 'relaxed', arms: ['hold', 'hold'], prop: newspaper,
  top: { color: '#a6e4d0', pattern: 'stripes', p1: '#7ccbb2' }, collar: '#f4fffb', over: { type: 'robe', color: '#f3b6c6', open: 44, long: 22, collar: true }, sleeveTo: 0.9, sleeve: '#f3b6c6', cuff: '#fff4f6',
  legs: { color: '#a6e4d0', pattern: 'stripes', p1: '#7ccbb2', wide: true, tuck: true }, boots: { type: 'high', color: '#c98a54', fur: true, lace: '#fff4e0', sole: '#f0e2c4' } };
// 4. the vet of "Why Farmers Feed Their Cows Magnets"
export const VET = { id: 'o-vet', expr: 'happy', turn: -0.75, skin: '#fdfdff', hair: { type: 'curls', color: '#f08a2c' }, after: roundGlasses(), stance: 'walk', arms: ['wave', 'pocket'], handL: 'open',
  top: { color: '#f4f1e6' }, collar: '#ffffff', over: { type: 'jacket', color: '#3f9a5e', open: 32, seam: '#bfe6c8', pockets: [[-98, 150, 52, 50], [46, 150, 52, 50]], flap: '#f3ead6' }, badge: stetho, sleeveTo: 0.6, sleeve: '#3f9a5e', cuff: '#8fd0a2',
  legs: { color: '#c2a878', cargo: true, seam: '#8a7044', cuff: '#dcc79c' }, boots: { type: 'lace', color: '#8a4a26', lace: '#ffe9c0', sole: '#3a2618' } };
// 5. the winemaker of the same vineyard
export const WINEMAKER = { id: 'o-winemaker', expr: 'happy', turn: 0.7, skin: '#fdfdff', hair: { type: 'sides', color: '#d8762c' }, hat: strawHat('#2f7a4a'), beard: beard('#d8762c'), mouthOver: '#d8762c', mouthH: 0.17, stance: 'relaxed', arms: ['hip', 'out'], prop: grapes,
  top: { color: '#f3ead8' }, collar: '#fffaf0', over: { type: 'waistcoat', color: '#9a2846', pattern: 'pin', p1: 'rgba(255,220,190,0.25)', watch: true }, neck: 'scarf', neckCol: '#3f7a5a', neckCol2: '#e8c65a', sleeveTo: 0.5, sleeve: '#f3ead8', cuff: '#9a2846', belt: '#5a3522',
  legs: { color: '#6b4a34', pattern: 'stripes', p1: '#87614a', patch: { leg: 1, color: '#3f7a5a', dots: true } }, boots: { type: 'welly', color: '#3f6b4a', sole: '#24382a' } };
export const OURS = [MULETEER, SELLER, RIVAL, VET, WINEMAKER];

// 6-7. two new people for the look test of 30 Dec 2026: a fisherman in oilskins and a grower on a frosty night
export const FISHER = { id: 'n-fisher', expr: 'happy', turn: 0.7, skin: '#fdfdff', hair: { type: 'sides', color: '#e8792a' }, beard: fullBeard('#e8792a'), mouthOver: '#e8792a', mouthH: 0.17, hat: bucketHat('#f2c230'), stance: 'relaxed', arms: ['hip', 'out'], prop: rod,
  top: { color: '#f3f1ea', pattern: 'stripes', p1: '#2f5f96' }, over: { type: 'jacket', color: '#f0be2c', open: 32, collar: true, seam: '#fff0b8', pockets: [[-98, 150, 52, 50], [46, 150, 52, 50]], flap: '#f7f3e6' }, sleeveTo: 0.6, sleeve: '#f0be2c', cuff: '#fbe08a', legs: { stroke: true }, boots: { type: 'welly', color: '#2f5f96', sole: '#1c2f4a' } };
export const GROWER = { id: 'n-grower', expr: 'surprised', turn: -0.6, skin: '#fdfdff', hair: { type: 'braids', color: '#e2702a', tie: '#d8392f' }, stance: 'stand', arms: ['hold', 'hold'], prop: mug,
  top: { color: '#f4efe2' }, over: { type: 'jacket', color: '#2f8f86', open: 34, collar: 'fur', seam: '#a8e0d2', pockets: [[-98, 150, 50, 46], [48, 150, 50, 46]], flap: '#f3ead6' }, neck: 'scarf', neckCol: '#d8392f', neckCol2: '#fff0e0', sleeveTo: 0.86, sleeve: '#2f8f86', cuff: '#8fd6c8', legs: { stroke: true }, boots: { type: 'high', color: '#8a4a26', fur: true, lace: '#ffe9c0', sole: '#e8d8b8' } };
