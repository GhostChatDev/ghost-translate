# Asset QA: what "finished" means

An asset is finished when every line that applies below is **passed**, with numbers, or is reported as **failed** or **unverified** with the reason. "Looks fine" is not a result. Upstream `blender-core` asks for the same thing: numbers not adjectives, the geometry gate, and a look at the result. This file extends it through the real app.

## 1. Brief

- [ ] `ASSET.md` records size, pivot, axes, style, platform and every budget before modelling starts.
- [ ] The asset is original: no existing game's or brand's model, character or logo.

## 2. Repeatable

- [ ] The asset is made by a committed script (`build.py`), not by hand edits nobody can replay.
- [ ] The upstream revision and the exact `blender --version` output are recorded.
- [ ] Running the script twice gives the same triangle count and the same object names.

## 3. Geometry (in Blender)

- [ ] Upstream `blender-asset-qa` `qa_check.py` passes: z-fighting, floating or detached parts, inverted or inconsistent normals, non-manifold or open geometry, degenerate faces, duplicate vertices, n-gons, unapplied scale, UV problems. Any intentional exception is written down with the reason.
- [ ] `blender-game-optimization` `mesh_stats.py` numbers are inside the brief's budgets: triangles, materials, textures, and bones if animated.
- [ ] Dimensions (`ob.dimensions`) match the brief within 1 %; scale is applied (1, 1, 1); the origin is where the brief says.

## 4. Export

- [ ] The `.glb` exists, is not empty, and is under the file-size budget.
- [ ] `export_asset.py`'s parsed summary lists the expected meshes, materials, images, animations and extensions — and no unexpected extension (for example `EXT_meshopt_compression` when the plain preset was asked for).
- [ ] The file passes a glTF format validator (for example the Khronos glTF Validator). If no validator could be run, report this line as **unverified**, not passed. Check the validator's own licence before adding it to a project.

## 5. Look

- [ ] Review images show the silhouette, the materials and a wireframe from at least four angles.
- Upstream's headless path is `blender-asset-qa/scripts/review_shots.py`, which renders with Workbench. Upstream's own CI skips Workbench and EEVEE renders on GPU-less runners (`BAS_SKIP_GPU=1`). With Mesa's software OpenGL installed (`libegl1 libgl1-mesa-dri libegl-mesa0`), `ghost-blender-lab` renders them on a standard GitHub-hosted runner. Without OpenGL, Blender can **crash the whole process** instead of raising an error, so render in a separate, time-limited process and report a crash as **unverified**. Never call the look passed without an image someone looked at.

## 6. In the real app

- [ ] The app loads the `.glb` with its own loader (three.js: `GLTFLoader` from `three/addons/loaders/GLTFLoader.js` at the **same** three version as the app) with no console error.
- [ ] A browser screenshot of the app shows the asset at the brief's size, upright, facing the right way, sitting on the ground (not floating, not sunk).
- [ ] Loading time and draw calls (`renderer.info.render.calls`) are recorded before and after the asset is added.
- [ ] A missing or broken file is handled: the app shows its fallback (a placeholder shape or a message), not a blank screen or an uncaught error. Test it by pointing at a wrong path once.
- [ ] Compressed exports (meshopt, Draco, WebP) are used only if the app's loader is configured for them and this step passed with the compressed file.

## 7. Animated assets only

- [ ] Every clip named in the brief exists in the `.glb` with the expected duration.
- [ ] No unrelated clips were exported (upstream notes that glTF single-armature mode can add every armature action in the file).
- [ ] Each clip plays in the app through `AnimationMixer` without errors, and the rig deforms without visible breaks at the extreme poses.

## Report format

End every asset task with a short table: check, result (passed / failed / unverified), number or evidence, and the reason for anything not passed.
