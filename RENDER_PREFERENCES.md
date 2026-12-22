# Render preferences for 3D cutout shorts

## Lighting and color

- Use one clearly identifiable key light for each subject. Shadows follow the position, spread, and color of the light that illuminates the subject. Keep enough fill to read faces under hats and props.
- Give the main characters and props distinct accent colors. Use quieter, natural colors for the background so the subjects stand out.

## Required shadow checkpoint

- Identify the key and the expected cast direction for each lighting setup. If a lantern, lamp, or window is lighting the action, verify that the shadow it produces agrees with its position. A visible emitter can glow without casting a shadow, so trace the light illuminating the subject.
- Verify both directions of interaction. The character and held props should cast onto the floor or nearby surfaces where the light and geometry call for it. A canopy, hat, prop, or piece of scenery blocking the key should cast onto the character where the shadow would fall. Use a contact shadow to ground the feet and verify the directional cast shadow separately.
- Check the actual renderer and materials. Enable the relevant light's shadow map, verify the card's shadow proxy or caster and the receiving meshes, and confirm the character shader receives shadows from the selected light. Check custom materials separately. Fit the shadow camera over the cast and receiving surfaces. Tune bias and filtering against detached contact, acne, clipping, and hard or inconsistent edges.
- Inspect full-resolution output from the delivery renderer. For each distinct lighting setup, check a frame where the face and feet are visible and a wide or second key frame when the camera, light, or blocking changes. If the result is ambiguous, test the key on its own or compare an occluder on and off. The expected cast and received shadows must be visible in the completed grade where the light is blocked.
- Check each character's own cast shadow at full resolution (20 Dec 2026 fix): it must start at the feet, include both legs as thin lines running from the feet to the body and head shadow, and fall the same way as every other shadow in the shot. A head and body blob floating beside the feet, or a gap between the feet and the shadow, is a failed check. The kit draws card shadows from a silhouette grown by `LIT.card.shadowDilate` px with no mipmaps and places the caster at the feet (`LIT.card.proxyOffset` 0); keep those settings.
- Light from the side (22 Dec 2026 kit change): the card shadow keeps its feet on the drawn feet and twists toward the light above the ankles (`proxyTwist` in `kit/card.js`). Ground must sit at the characters' foot height: a floor 2 cm lower shows as a gap at the shoes.
- Anything that follows a held prop (a jet from a nozzle, steam off food) must move after the cards are posed and turned to the lens, or the frame depends on the one drawn before it. Test: draw the same stills in two opposite orders; the files must match.
- Shade must stay readable: soft edges (`LIT.shadow.radius`) and shade that keeps a little of the key (`LIT.shadow.intensity` below 1), never flat black holes or stair-stepped edges.
- If a check fails, fix the affected setup, re-render the frame, and inspect it again before sharing the stills or starting the full video render. An unresolved shadow is a failed check.

## Required face shading checkpoint

The user approved even, rounded face shading (20 Dec 2026). Every face must read as a smooth ball lit from one side.

- Shade each head, and the hat on it, as its own sphere. The kit does this in `kit/card.js` (`HEAD_SHADE_R`, `HEAD_SHADE_K`). Never shade the face from the dome of the whole character outline: that joins the head to the body at the neck and leaves a bright crease up from the chin and a flat patch in the middle of the face.
- No half-grey faces (20 Dec 2026, user): the middle of every face is lit and only the far edge falls into a light lavender shade. The card key comes from the front-side (`LIT.card.bias` 0.55 toward the lens) and the shade side is 0.74 of the key (`LIT.card.shadowLum`). Never return to a side-only key that leaves half the face grey.
- Keep the light-to-shade edge soft: the card ramp is `rampLo` 0.25 to `rampHi` 0.88 in `kit/light.js`. The dark side fades across the face instead of switching off in a line.
- Keep props and set pieces from cutting across a face from the lens: windshield frames, poles, rods, brims and leaves. If one does, move it or lower it below head height.
- Inspect a close crop of every visible face at full resolution, on the delivery renderer, before sharing stills or starting a video render. A crease, a flat patch, a hard split or an object across the face is a failed check: fix it, re-render the frame and look again.

## Action and references

- Use the final narration to time actions, reactions, prop movement, cuts, and camera moves. Give each important line a visible event or change.
- Favor detail that helps tell the story. Add small gestures, objects people handle, and background activity where they clarify the action or show a consequence.
- When a reference clip is supplied, study its framing, camera movement, color, action timing, and story buildup against the narration before planning changes.
