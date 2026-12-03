# Security and isolation

Running Blender means running Python with full access to the machine it runs on. Treat every Blender job as untrusted code execution and contain it.

## What upstream's helpers are, and are not

- `skills/blender-core/scripts/run_in_blender.py` starts Blender with `subprocess.run(...)` and `capture_output=True`. It sets **no timeout**, and it keeps **all output in memory** until Blender exits. It is a convenient wrapper, not a sandbox: a script that hangs, loops or prints without end has nothing to stop it. (Read at `ab601e2`; still true at `e21818b`.)
- By default it passes `--factory-startup` (unless `--user-prefs` is given), so the person's own add-ons and preferences are not loaded. Keep that default in CI.

Required around it:

- A disposable machine for each run (a fresh GitHub-hosted runner or container), with no production credentials, no deploy keys and no cloud logins.
- A hard time limit at the job level (`timeout-minutes`) **and** at the process level (for example `timeout 600 blender ...`), because the wrapper has none.
- Bounded logs: write Blender's output to a file and upload only its tail; cap upload sizes.
- Non-root where the runner allows it; no `sudo` after system packages are installed.

## Files from outside

- A `.blend` file can contain Python scripts. Never open a `.blend` from an untrusted source with auto-run enabled; do not pass `-y` / `--enable-autoexec`.
- Prefer building the asset from a committed script (`build.py`) over editing a `.blend` someone uploaded.
- Imported meshes and textures (`.fbx`, `.obj`, images) are data from outside: check their licence (see `ASSET.template.md`) and keep them out of the app bundle unless they are the final asset.

## The upstream installer

`install/install.sh` defaults to **user scope** (it writes into folders such as `~/.claude/skills` and `~/.agents/skills`), uses **symlinks** to the absolute path of the folder it was run from, and runs `rm -rf` on any existing skill folder with the same name before installing. That fits one person's own machine; it does not fit a shared repository.

- Do not run the installer's default global install from this template or from CI.
- If a project needs the scripts, copy the reviewed files it uses into `tools/blender/vendor/` from the pinned revision, with upstream's `LICENSE` beside them, and record the commit in `tools/blender/upstream.lock.json`. Never use symlinks in the repository.
- Upgrading means a new review of the diff, then a new pin. Never track upstream `main`.

## Getting Blender

Preferred: the `bpy` wheel from PyPI, installed with `pip install --require-hashes -r requirements-blender.txt`, where every wheel (bpy and each dependency) carries its SHA-256. pip refuses any file whose hash differs. `ghost-blender-lab` does this.

If a project uses the Blender binary instead: upstream CI downloads it with `curl | tar` and no checksum. A project workflow must instead:

1. Download a pinned version from the official Blender download site.
2. Check the file's SHA-256 against the checksum the Blender project publishes for that file, and stop on a mismatch.
3. Print `blender --version` and stop if it is not the pinned version.
4. Cache the verified archive by version and checksum.

Do not use whatever version a system package manager happens to install.

## Rules for the Blender workflow (`ghost-blender-lab/.github/workflows/blender-assets.yml` follows them)

- Separate from `ghost-screenshots.yml`; triggered only by changes under `assets-src/blender/**`, `tools/blender/**` or the workflow itself, plus `workflow_dispatch`.
- `permissions: contents: read`. It produces artifacts; a person decides what gets committed. No `pull_request_target`, no secrets, no write tokens.
- Actions pinned to a version, `timeout-minutes` set, `concurrency` set so runs do not pile up.
- Outputs go to one empty output folder; the job fails if an expected file is missing, empty, over budget, or if any QA check fails.
- Upload: the `.glb`, the review images (or a note that they could not render), the log tail, and a machine-readable `report.json` with every QA line from [QA.md](QA.md) and its result.
- Workflow artifacts expire. They are for review, never production asset URLs.

## Credentials and data

- No API keys are needed for any of this. If a step seems to need one, stop and ask.
- No personal data in asset names, metadata or reports.
