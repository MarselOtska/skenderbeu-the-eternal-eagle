# Technical architecture

## Structure

```text
architecture.json     rooms, exhibits and camera route, shared by Blender and browser
index.html            semantic shell and title
src/main.ts           scroll state, chapters, dialogs, archive, languages, fallbacks
src/content.ts        all bilingual text and exhibit records
src/World.ts          Three.js scene, loading, camera route, picking, disposal
src/Finish.ts         optional cinema pipeline
src/Atmosphere.glsl   mist
src/Film.glsl         peripheral softness and grain
src/Sound.ts          synthesised ambience
src/Era.ts            lahuta, drum, bell and fire
production/           Blender scene, generators, source images
qa/                   browser checks, measurements, screenshot tools
```

## Decisions

- **One specification.** Blender and the browser read the same rooms and route, so views line up. Blender is Z up. Three.js uses X, Z, -Y.
- **HTML for words, WebGL for place.** Text, controls and study views are ordinary elements and work without the 3D scene.
- **Progressive loading.** The page starts with a still image. The 3D code loads separately and takes over when every room and texture is ready.
- **Warm-up.** Textures are uploaded one per frame and shaders compiled before the hand-over. This removed a stall of about 336 ms at the gate.
- **Baked light.** No real-time lights or shadows. Distant rooms are hidden.
- **Render on demand.** Pixel ratio is capped at 1.5, and lower on very large windows.
- **Fallback is a mode.** The same still views serve phones, reduced motion, missing WebGL and failed downloads.

## Rebuilding the 3D world

Only needed after changing geometry, materials or light. Requires Blender 5.3 on the path and Python with Pillow and NumPy. Run from the repository root.

```sh
blender -b -P production/museum.py    # scene, renders, lightmaps, raw GLB files
python3 production/pack.py            # compress for the web, update the manifest
node production/validate.mjs          # check the compressed and decoded models
npm run build
```

`production/raw/` is generated and not in the repository. `production/plates.py` rebuilds the exhibit images, `production/plan.py` the drawings and `production/textures.mjs` the KTX2 maps. `production/concepts.py` needs [MFLUX](https://github.com/filipstrand/mflux) on Apple silicon and a local Z-Image Turbo model.

## Deployment

`npm run build` writes a static site to `dist/`. Asset paths are relative, so it runs from a domain root or a subfolder. The live site at https://marselotska.github.io/skenderbeu-the-eternal-eagle/ is served by GitHub Pages from the `gh-pages` branch, which holds a copy of `dist/` plus an empty `.nojekyll` file.
