# Blender asset pipeline (optional)

Optional reference kit for projects that want 3D assets (props, environment pieces, later characters) made in Blender by an agent and loaded by the app as a `.glb`. It sits next to `references/motion-stack/`, `references/design-kit/` and `references/product-recipes/` and follows the same rule: **reading this folder authorizes nothing.** No Blender, no MCP server, no scripts and no workflow are installed by it.

Upstream reference: [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), reviewed at a pinned revision. Details, versions and skill groups: [CATALOG.md](CATALOG.md).

## When to read it

1. Read `PRODUCT.md` and `DESIGN.md` first. They win over everything here.
2. Use this kit only when `PRODUCT.md` explicitly selects **Blender asset production** (for example under *Technology constraints* or *In scope now*). A request for "3D" alone is not a selection: code-built three.js shapes (see `ghost-skills` `art-styles`) need no Blender at all.
3. If `PRODUCT.md` does not select it, ignore this folder.

## Three layers — never report one as all three

| Layer | What it is | Status in Ghost Code today |
|---|---|---|
| 1. Knowledge | The agent reads the right Blender skills and writes a Blender Python script for the asset. | Available: the upstream skills are text an agent can read. |
| 2. Execution | Blender runs that script and writes the `.glb`. | **Works headless as the `bpy` module from PyPI** (Python 3.13, no Blender install, no GPU): proven on GitHub Actions in [GhostChatDev/ghost-blender-lab](https://github.com/GhostChatDev/ghost-blender-lab) (17 of 17 checks) and in a Claude Code cloud sandbox on 2026-12-01. **Not yet tried inside a Ghost Code session**: it needs Python 3.13, PyPI access and about 1 GB of disk. The Blender desktop app and live Blender MCP stay unavailable in the cloud sandbox (see `references/motion-stack/CATALOG.md` entry 14). |
| 3. Verification | Geometry and export checks, review images, and the asset loading in the real app. | Defined in [QA.md](QA.md). Each check is reported as passed, failed or **unverified**. |

If `bpy` cannot be installed where the agent runs, the honest deliverable is: the asset brief, the Blender script, and the lab's workflow to build it on GitHub Actions (or instructions to run it on the person's own machine) — with a code-built placeholder in the app until the `.glb` exists.

## Three ways Blender can run (they are different capabilities)

- **`bpy` module (recommended):** `pip install --require-hashes -r requirements-blender.txt`, then plain `python` scripts `import bpy`. No Blender install, no window. Upstream mentions it in `blender-pipeline-automation` ("no UI and no GPU module by default, and it's large (~300 MB)"; installed with dependencies it took about 1 GB). Used by `ghost-blender-lab`.
- **Headless binary:** `blender -b --factory-startup -P script.py` on a machine that has Blender installed. Same data API; needs the download and checksum rules in [SECURITY.md](SECURITY.md).
- **Live (MCP):** an MCP server drives a Blender window someone has open. Needs a desktop with Blender running; unavailable in the cloud sandbox. Do not describe it as supported.

## Files

| File | Use it for |
|---|---|
| [CATALOG.md](CATALOG.md) | Upstream source, pinned revision, licence, requirements, the 28 skills in groups, and the starter set. |
| [ASSET.template.md](ASSET.template.md) | Copy to `assets-src/blender/<asset>/ASSET.md` and fill in before any modelling. |
| [QA.md](QA.md) | What "finished" means for an asset, from geometry to the app loading it. |
| [SECURITY.md](SECURITY.md) | Isolation, installer behaviour, file handling and CI workflow rules. |

## Start small

- Load only the skills the asset needs. For a first static prop: `blender-core`, `blender-scene-setup`, `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-game-optimization`, `blender-export-pipelines`, `blender-asset-qa`. Add UV, texturing or baking only when the brief asks for textures; add rigging and animation only for an animated asset. Worked examples in `ghost-blender-lab`: `spin-gem` (object animation, one looping clip) and `scout` (a rigged character, 9 bones, Idle / Walk / Run, the player in its `play.html`); their checks cover clip length, clean loops, skin weights and the rig in the `.glb`.
- **First proof:** one original low-poly prop, exported as a **plain** `.glb` (the upstream `gltf` preset), loaded in a minimal test scene without console errors. Not a character, a simulation and a cinematic at once.
- Compression (the upstream `web` preset: meshopt + WebP, or `--draco`) comes later, and only after the app's loader has been tested with it.
- Blender is a production tool, never an app dependency. Visitors load the exported `.glb`; they never run Blender.
- AI-generated models (for example the paid Scenario for Blender extension) are optional, cost money and run only in the Blender app on the person's computer. Rules and facts: [CATALOG.md](CATALOG.md#optional-paid-scenario-for-blender-ai-generation).

## Layout in a project that opts in

Copy it from the working example, [GhostChatDev/ghost-blender-lab](https://github.com/GhostChatDev/ghost-blender-lab) (`AGENTS.md` there has the commands). These paths are not created by this template.

| Path | Purpose |
|---|---|
| `assets-src/blender/<asset>/ASSET.md` | The filled brief. |
| `assets-src/blender/<asset>/asset.json` | Size, budgets, export preset and output path, read by the checks. |
| `assets-src/blender/<asset>/build.py` | The repeatable Blender script that makes the asset. |
| `requirements-blender.txt` | `bpy` and its dependencies, pinned by SHA-256. |
| `tools/blender/make_asset.py`, `tools/blender/check_app.mjs` | The Blender-side checks and the in-app checks ([QA.md](QA.md)). |
| `tools/blender/upstream.lock.json` | Upstream commit and the SHA-256 of every vendored file. |
| `tools/blender/vendor/` | Reviewed, pinned copies of only the upstream scripts used, with the upstream `LICENSE`. |
| `.github/workflows/blender-assets.yml` | A separate, time-limited job (rules in [SECURITY.md](SECURITY.md)), apart from the screenshot workflow. |
| The app's existing public asset folder | Only the final `.glb` files the app loads. Small files are committed; temporary workflow artifacts are never used as production asset URLs. |

## Limits

- The pipeline was proven in `ghost-blender-lab` (GitHub Actions and a Claude Code sandbox), not yet inside a Ghost Code session.
- Upstream's own CI skips GPU-dependent renders, so a passing upstream run says nothing about render quality. The lab renders its review images with Mesa software OpenGL instead. See [QA.md](QA.md).
