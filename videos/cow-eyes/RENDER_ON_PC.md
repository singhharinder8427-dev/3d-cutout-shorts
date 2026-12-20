# Render "Why Farmers Paint Eyes on Cow Butts" on your PC

`vo.wav` in this folder is the final mix (narration + sound effects), so the render muxes both. The narration alone is
`vo_narration.wav`; the effects alone are `sfx.wav` (rebuild both with `python3 sfx.py`, then copy mix.wav over vo.wav).

From the `3d-cutout-shorts-threejs` folder (Node.js 22.12 or later):

    npm install
    npm run setup
    node tools/render.mjs videos/cow-eyes --video

Output: `videos/cow-eyes/out/cow-eyes.mp4` (1080x1920, 30 fps, H.264 + AAC, 59 s).
