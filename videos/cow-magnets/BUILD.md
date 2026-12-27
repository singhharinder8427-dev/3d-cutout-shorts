# Build notes: Why Farmers Feed Their Cows Magnets

Storyboard: `storyboard.md`. Everything runs on film time T; words come from `base.js` (`W(i)`, `E(i)`).
- `sculpt.js`: distance fields -> one smooth mesh (surface nets). `cow.js`: the cow, sculpted from bones and muscles, skinned to 19 joints, with a jaw that opens on a real mouth (palate, cheek teeth, lower front teeth only, tongue), lids, ears, fur in 8 shells.
  `cow({ look, bell, bow, shells, lod })`, `userData.set({ neck, head, turn, jaw, tongue, lids, earD, arch, gulp, walk, ... })`. Looks: caramel, holstein, holstein2, red, cream. Reuse the method for any animal.
- `inside.js`: throat and honeycomb stomach (shader walls, heart behind the far wall, squeeze, wall dent, hay). Local space: the lens enters at the origin and goes along -z.
- `metal.js` magnet, wire, nail. `props.js` hand props, fridge, cart, poster, bill, mower, bales. `guard.js` the bodyguard and the two thugs. `xray.js` plate wall and live screen (the real cow drawn as X-ray on the plane of the glass).
- `world.js` valley, barns, maples, fair, light on film time. `cast.js` looks and timelines. `route.js` cow marks and the ONE camera curve. `scene.js` puts it together, 17 beats.

## Learned
- **Going into a mouth without a cut:** the inside world hangs behind the throat; from the lips on, the back of the throat is cut open (`U.hole`) so the glow is seen down the tunnel; the outside is hidden once the lens is in the throat (`INSIDE` in `route.js`). Before that there were two nearly black frames.
- **The lock caught a real mistake:** a speed-up that skipped fur on cows out of frame used the wrong index and stripped the fur everywhere. Always run `qa.mjs verify` after "harmless" optimisations.
- `qa.mjs lock --beats` in three linked folders side by side, then join the three `lock.json` files: about 65 s for the whole film.
- A costume piece on a card that gets mirrored must be drawn mirrored too (`cfg.flip`), and card textures are cached by `cfg.id`, so every variant (milk on the face) needs its own id.
- **Look at the final render at full size where the lens is closest, and read every sign edge to edge:** a poster line ran off both sides, and colours set per mesh point looked saw-toothed on the nostrils in the last frame. Paint small sharp details per pixel (`NOSTRIL` in `coat()`), and never carve anything thinner than the mesh cells.
- `tools/render-parts.sh` keeps finished parts: delete only the wrong ones and run the same command again. The parts from 0-18 s and 30-66 s of the film were rendered just before the nostril change (not visible there).
- `qa.mjs` at 0.25 s steps flags beat 11 (lens 0.19 m from a cone): it is the lens backing out past the cow's teeth and lashes, clean in the film. At the 0.1 s step it passes.
