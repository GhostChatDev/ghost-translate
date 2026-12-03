# Catalog: upstream Blender skills

Reference only. Nothing here is installed, vendored or run by this template.

## Source

| Field | Value |
|---|---|
| Repository | [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) |
| Reviewed revision | `ab601e27a247c18773924188eb580f81c561b249` (2026-11-27) |
| Newer commits seen | Up to `e21818b` (2026-12-01): a Windows Git Bash path fix in `run_in_blender.py`, a Codex install path and an `npx` installer (release 1.4.0). None of them adds a subprocess timeout or changes the installer's `rm -rf` (see [SECURITY.md](SECURITY.md)). Re-review before pinning a newer revision. |
| Licence | MIT, `Copyright (c) 2026 EL4CTEO` (from `LICENSE`). Keep that notice with any copied part. |
| Reviewed on | 2026-12-01, by reading the files at the revision above. No Blender was run. |

Files read: `README.md`, `LICENSE`, `skills/*/SKILL.md` front matter, `skills/blender-core/SKILL.md`, `skills/blender-core/scripts/run_in_blender.py`, `install/install.sh`, `skills/blender-export-pipelines/scripts/export_asset.py`, `skills/blender-asset-qa/scripts/review_shots.py`, `tests/run_all.py`, `tests/test_core.py`, `.github/workflows/ci.yml`.

## Requirements, as upstream states them

- **Blender 5.2 LTS or newer**, "verified on 5.3" (`README.md`).
- Host-side wrapper: **Python 3.9+**, no `bpy` needed on the host (`run_in_blender.py` docstring).
- Blender is found from `$BLENDER_EXE`, then `PATH`, then standard install folders, newest version wins (`run_in_blender.py`). Set `BLENDER_EXE` explicitly in CI so the version is never a guess.
- A Blender MCP server is optional: "with one, agents work in your open Blender; without, they run Blender in the background" (`README.md`).
- `blender-pipeline-automation` also names the `bpy` pip module: `pip install bpy==5.3.*` (Python 3.13) "gives `import bpy` in plain Python", with "no UI and no GPU module by default". The upstream scripts' `run()` functions work from it unchanged: `ghost-blender-lab` calls `qa_check`, `mesh_stats`, `review_shots` and `export_asset` that way.

Upstream CI (`.github/workflows/ci.yml`) targets Blender **5.2.3** and **5.3.0**, downloads them from `download.blender.org` **without a checksum check**, and sets `BAS_SKIP_GPU=1`, which skips EEVEE and Workbench renders. That shows the intended test setup. It is not proof that those runs pass, and not proof that the binaries are reachable from your runner. The official download pages could not be reached from the sandbox where this was written, so the URL pattern and checksums are **unverified here**: the first project job must download from the official site, check the published SHA-256, and print `blender --version` before doing anything else.

## The 28 skills, grouped

| Group | Skills |
|---|---|
| Foundation and automation | `blender-core` (read first; routes to the others), `blender-scene-setup`, `blender-pipeline-automation`, `blender-addon-development`, `blender-workflow-recipes` |
| Modelling | `blender-hardsurface-modeling`, `blender-sculpting`, `blender-retopology-uv`, `blender-geometry-nodes`, `blender-environment-kits` |
| Surfaces | `blender-pbr-materials`, `blender-texturing`, `blender-texture-baking`, `blender-stylized-npr` |
| Characters and motion | `blender-character-rigging`, `blender-facial-shapekeys`, `blender-hair-grooming`, `blender-clothing`, `blender-animation` |
| Look and scene | `blender-lighting-lookdev`, `blender-time-of-day`, `blender-weather-fx`, `blender-simulation`, `blender-rendering`, `blender-video-editing` |
| Delivery | `blender-game-optimization`, `blender-export-pipelines`, `blender-asset-qa` |

## Starter set for a first static prop

| Skill | Why | Scripts it brings |
|---|---|---|
| `blender-core` | How to run `bpy` headless, 5.x API changes, the "verify before done" rules | `run_in_blender.py`, `env_report.py` |
| `blender-scene-setup` | Units, scale, naming (`SM_`, `M_`), origins | `scene_audit.py` |
| `blender-hardsurface-modeling` | Blockout to detail, modifier stacks, shading | `apply_stack.py` |
| `blender-pbr-materials` | Principled BSDF values that survive glTF export | `build_pbr_material.py` |
| `blender-game-optimization` | Triangle, material and texture budgets for web and mobile | `mesh_stats.py`, `make_lods.py` |
| `blender-export-pipelines` | Export presets and a parsed GLB summary | `export_asset.py` |
| `blender-asset-qa` | The mandatory geometry gate and review images | `qa_check.py`, `review_shots.py` |

Add `blender-retopology-uv`, `blender-texturing` and `blender-texture-baking` when the brief asks for textures. Add `blender-character-rigging` and `blender-animation` only for an animated asset. A toon look for a three.js game: `blender-stylized-npr`, then check the result in the app, since Blender materials do not all survive glTF export.

## Export presets worth knowing (from `export_asset.py`)

- `gltf`: plain GLB. **Use first.**
- `web`: GLB with meshopt compression and WebP textures (quality 85). Needs a loader set up for meshopt (and WebP support); adopt only after testing the app's loader.
- `--draco`: Draco mesh compression instead of meshopt. Needs a Draco decoder in the app.
- `godot`, `unity`, `unreal`, `roblox`, `usd` presets exist for other engines.

The exporter reports, per file, whether it exists, its size in KB and, for GLB, a parsed summary (meshes, materials, images, animations, skins, extensions). That is a useful first check, not full validation: see [QA.md](QA.md).

## Optional, paid: Scenario for Blender (AI generation)

[scenario-labs/blender-plugin](https://github.com/scenario-labs/blender-plugin), reviewed at `9d38f5d` (2026-11-20), release 0.13.1. A Blender extension that sends prompts, scene captures and meshes to Scenario's cloud and brings back generated images, video, 3D meshes, PBR materials, audio and 360 environments, plus a local MCP server for agents. It is a **different kind of tool** from the skills above: those build assets from code, for free, on your machine; this one generates them in a paid cloud service.

| Fact (from its README, manifest, `docs/MCP.md`, `docs/USER_GUIDE.md`, `LICENSE`, `TRADEMARKS.md`) | What it means for us |
|---|---|
| Marked **Experimental**; its known-limitations page records a past crash with no documented root cause. | Not a dependency for any build. |
| Needs **Blender 5.0+ (the app)**, an online Scenario account with API access, and Blender's *Allow Online Access*. Installed from Scenario's own extension repository, not extensions.blender.org (whose terms restrict extensions that need external accounts or payments). | Works on the person's own computer, in the Blender app. Not in the `bpy` pipeline, not in CI, not in a cloud sandbox. Scene capture and most result application need the GUI ("Only mesh export works in background mode"). |
| Every generation, and some prompt helpers, spend **Creative Units (CU)**; it asks for confirmation above 500 CU by default. | **Costs money.** Scenario's pricing and terms pages could not be read from the sandbox where this was written: check plans, CU prices and **who owns generated assets and whether they may be sold in a game** on scenario.com before using any output. |
| Prompts, cost previews (sent while typing), reference files, scene captures and exported meshes go to `api.cloud.scenario.com`; sign-in goes through `clerk.scenario.com`. API keys are stored in Blender preferences, not an OS keychain. | Never send private, client or personal material. Never put a Scenario key in a repository or a workflow. |
| The local MCP server (`127.0.0.1:9876`) **asks for no credential**: any program on that computer can read the scene and request **paid** generation. `execute_python` is a separate opt-in, off by default. | Leave *Allow connected agents to run Python* off. Stop the MCP server when not in use. Do not connect an agent to it without a spending limit the person set. |
| Code is **GPL-3.0-or-later**; "Scenario" and its logo are trademarks, and a modified build must not use the name or the extension id `scenario`. | Install it as the person's own tool. **Never copy its code into an app or this template**: GPL code in a game makes the game's code GPL too. |
| 3D results come as GLB (main), with glTF, FBX, OBJ or PLY alternates. | A generated model is an **external asset**: it goes through the same `ASSET.md` brief, budgets and [QA.md](QA.md) as a built one, plus a licence record. Generated meshes are usually far over a mobile web triangle budget: plan `blender-retopology-uv` / `blender-game-optimization` before export. |

Free equivalents of two of its ideas, rebuilt from scratch (no code copied) and tested in [GhostChatDev/ghost-blender-lab](https://github.com/GhostChatDev/ghost-blender-lab): **blockout** (a level plan in `blockout.json` becomes a greybox level with spawn, goal and prop-slot nodes) and **import** (any outside `.glb`/`.gltf`/`.fbx`/`.obj`, Scenario's included, is fitted to its real size, cut to its triangle budget, grounded and checked, with its source and licence recorded). Use those first; reach for Scenario only for what code cannot make.

When to use it: only when `PRODUCT.md` names it, the person has a Scenario account and accepts the cost, and the asset is one code cannot reasonably build (organic shapes, detailed textures). Record in `ASSET.md`: the model used, the prompt, the CU spent, the date, and the licence terms in force. A generated asset must still be original: no prompts naming an existing game, character or brand.
