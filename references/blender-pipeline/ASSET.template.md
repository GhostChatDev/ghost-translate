# Asset brief (template)

Copy to `assets-src/blender/<asset-name>/ASSET.md` and fill it in before any modelling. One file per asset or per matching set. Leave a prompt in place when it is still unanswered; do not guess. `PRODUCT.md` and `DESIGN.md` win over this brief.

## What it is

- **Asset name** (file-safe, e.g. `SM_Crate`):
- **What it is, in one sentence:**
- **Original work:** what it is based on, and confirmation that it copies no existing game's or brand's model, character or logo:
- **Where it appears in the app** (screen, level, scene):
- **Static or animated:** (animated means rigging and clips, and much more work)

## Size and placement

- **Real-world size** in metres (width × depth × height):
- **Units:** 1 Blender unit = 1 metre unless the app says otherwise:
- **Pivot / origin:** (e.g. bottom centre, so it sits on the ground at y = 0):
- **Forward axis and up axis in the app** (three.js: +Y up; the glTF exporter converts Blender's Z-up):
- **How it is seen:** camera distance and angle in the app (a top-down game never shows the underside):

## Look

- **Style** (from `DESIGN.md` / `ghost-skills` `art-styles`, e.g. low poly, toon, voxel):
- **Palette** (hex, with roles) or material list:
- **Textures:** none (flat colours) / baked / painted. "None" is the cheapest and the right first choice for low poly.
- **Reference images:** only ones the person owns or may use; list their source:

## Budgets (numbers, checked in QA)

- **Triangles:** (e.g. ≤ 1,500 for a mobile web prop)
- **Materials:** (e.g. ≤ 2)
- **Textures:** count and maximum size (e.g. none, or 1 × 1024²):
- **File size of the `.glb`:** (e.g. ≤ 300 KB)
- **Bones and animation clips:** (animated assets only)

## Delivery

- **Export preset:** `gltf` (plain GLB) unless the app's loader has been tested with compression:
- **Output path in the app:**
- **What the app does if the file fails to load** (fallback shape, message):

## Done means

List checkable lines, taken from [QA.md](QA.md), that apply to this asset. Every line ends as passed, failed or unverified, with the reason.

-
-
-

## Record (filled in when the asset is made)

- Upstream skills revision:
- Blender version (`blender --version` output):
- Script that made it (`build.py`) and its commit:
- Where it ran (machine or workflow run link):
- QA results (numbers, not adjectives):
