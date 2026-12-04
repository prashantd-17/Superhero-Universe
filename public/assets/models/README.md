# Superhero Universe 3D model assets

The homepage Three.js scene expects the following locally hosted model:

- `batman.glb` — place the optimized, authorized GLB at `public/assets/models/batman.glb`.

## Suggested source model

- Model: The Batman Suit — Textured and Rigged
- Creator: Light.k
- Source: https://sketchfab.com/3d-models/the-batman-suit-textured-and-rigged-dd74b89b034148c6a44d8f3b034219f3
- Listed license: Creative Commons Attribution (CC BY)
- Attribution: Light.k — The Batman Suit (Sketchfab), source URL above.

Download the model through the creator's official Sketchfab download flow. Do not use third-party ripping tools or bypass access controls. Preserve the creator's license and attribution details alongside the asset. The model's CC license does not replace any separate rights or permissions needed for the Batman character/IP; use only under the permissions you have confirmed.

## Optimization before publishing

- Export as binary glTF (.glb), with embedded textures.
- Prefer 2K textures for desktop and 1K for mobile where practical.
- Remove unused meshes/materials and unnecessary animation clips.
- Keep the initial model download as small as practical; use Draco/Meshopt compression only if the GLTFLoader decoder is configured in the app.
- If the rig contains idle/breathing/cape clips, retain the intended clip and give it a descriptive name.

Until the GLB is present, the page renders the procedural Gotham environment without a character model. No character model is fetched from an external CDN.
