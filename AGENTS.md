# Shared instructions for future work

These instructions apply to apps and games built from this template. They define a way of working, not a product, technology stack, or visual style.

## Before starting

1. Read `PRODUCT.md` to understand the audience, purpose, platform, and constraints.
2. Read `DESIGN.md` to understand the visual direction and interaction or gameplay rules.
3. If either file is missing, use its corresponding `*.template.md` file to gather the missing decisions before implementation. Do not silently substitute preferences from another project.
4. Treat explicit product and design decisions as constraints. Ask before changing anything listed as must not change.

## Specs before code (features bigger than one slice)

For a new product or a feature that needs more than one slice, follow `references/spec-driven/README.md` (after
GitHub's Spec Kit): `specs/<NNN>-<name>/spec.md` (what and why, user stories with Given/When/Then, `FR-###`,
`SC-###`, open questions as `[NEEDS CLARIFICATION: ...]`), ask the person the open questions, then `plan.md`
(within PRODUCT.md, DESIGN.md and these rules), then `tasks.md` (every `FR-###` covered), then build one user story
at a time. Never guess past a `[NEEDS CLARIFICATION]`; the Spec Check workflow fails a plan or tasks written over one.

## Work in small, reviewable slices

- Work on one screen or one game system at a time.
- Finish a coherent slice—including its navigation, feedback, and relevant states—before starting another.
- Keep changes focused on the requested slice. Avoid unrelated redesigns, cleanup, or refactors.
- Reuse existing patterns and components where they fit the current project.
- Do not add dependencies, frameworks, services, assets, or workflows that were not requested. If one seems necessary, explain why and ask first.
- Do not add speculative features or placeholder screens.

## Preserve the project's direction

- Follow `DESIGN.md`; do not impose a default theme, component style, font, color palette, or motion treatment.
- For apps, support the platforms, orientations, input methods, and accessibility needs named in the project documents.
- For games, preserve the intended controls, game feel, timing, readability, and gameplay rules.
- Prefer the simplest implementation that satisfies the current slice and is consistent with the existing codebase.

## Motion stack

Before animating a screen, game, or film, read `references/motion-stack/README.md` and fill the matching brief. Do not install a listed repository unless `PRODUCT.md` asks for it. A screenshot is not proof of motion.


## Design kit

Before designing a screen, read `references/design-kit/README.md`. Put exact values in the tokens at the top of `DESIGN.md` (Google's DESIGN.md format) before writing interface code, and review each finished screen against `references/design-kit/design-floor.md` on the rendered result. Pick icons, styling, chart and data tools only from `references/design-kit/CATALOG.md` `references/design-kit/DATA.md` and `references/design-kit/MOBILE.md`, and only when `PRODUCT.md` asks for them; respect the licence notes there. `DESIGN.md` wins over the design kit.

## Games

When `PRODUCT.md` says the project is a browser game:

- Follow the golden path in `GhostChatDev/ghost-skills` `skills/INDEX.md` when that repository is available to the session: planning, genre (`game-genres`), look (`art-styles`), engine, `game-loop-contract`, the engine skill, then `web-game-testing`.
- Every game, whatever the engine, has the four screens (title, playing, paused, over), buttons named Play, Pause, Resume and Play again, a pause when the tab is hidden, a restart that resets the whole run, and a read-only `window.game` with at least `screen` and `score`. The Ghost Screenshots play test presses Start by name and reads `window.game.screen`.
- A 3D browser game with no engine chosen starts from `GhostChatDev/ghost-game-template` (then `node tools/rename.mjs "Title"`), and a 2D one from `GhostChatDev/ghost-game-template-2d` with `node tools/new-game.mjs --from <platformer|tower-defense|match3|phaser|littlejs> --name <name> --title "Title" --repo <dir>`; the starter's own `AGENTS.md` then applies. Every starter has sound, music, install and offline play, and checks (game loop, publish, quality: accessibility, keyboard, size, freezes, memory); the 2D ones also have a playtest bot.
- Videos, thumbnails and posters for the project are made in `GhostChatDev/ghost-video-lab` (looks, recipes, rendered and checked MP4/PNG), not in the app.
- Build an original game: a genre is free to use; a named game's title, characters, levels, art and music are not.

## Blender asset pipeline

Consult `references/blender-pipeline/README.md` only when `PRODUCT.md` explicitly selects Blender asset production. It authorizes nothing by itself: no Blender install, no MCP server, no vendored scripts, no new workflow. The working example is `GhostChatDev/ghost-blender-lab`: Blender runs headless as the `bpy` module from PyPI (Python 3.13), there and on GitHub Actions. The Blender desktop app and live Blender MCP are unavailable in the cloud sandbox. Never report an asset as made, checked or loaded unless that step actually ran (see `references/blender-pipeline/QA.md`).

## Product recipes

Consult a file in `references/product-recipes/` only when `PRODUCT.md` explicitly selects that recipe by name. A recipe does not authorize dependencies, services, or implementation by itself. If `PRODUCT.md` names none, ignore the folder. See `references/product-recipes/README.md`.

## Check the result

Before calling a slice complete, check what is relevant to that slice:

- **States:** loading, empty, populated, error, disabled, success, and partial or interrupted states where applicable.
- **Layout:** the supported phone, tablet, desktop, console, or other target sizes; narrow and wide layouts; long content; and safe areas where applicable.
- **Interaction:** every visible control works; keyboard, pointer, touch, and controller behavior where supported; focus and navigation remain understandable.
- **Games:** gameplay timing, input response, pause/resume, restart, win/loss, and interruption behavior where applicable.
- **Motion:** transitions and animations match the design; reduced-motion behavior is provided where needed.
- **Verification:** run the project's existing relevant build, tests, or preview. Report what was checked and what could not be checked.
- **Approved screenshots:** when the project has Playwright tests, a finished screen gets a visual check
  (`await expect(page).toHaveScreenshot()`, with animations disabled, changing content such as dates and avatars
  masked, the same pinned browser locally and in CI). Approve a new or changed screenshot (`--update-snapshots`) only
  after looking at it, and say so; never approve to make a failing check pass.

Do not mark work complete merely because it builds. Review the resulting screen or play the resulting system when the available tools allow it.

## Workflows (GitHub Actions)

A workflow you add follows the same rules as this template's own: every action pinned to a full commit SHA with its
version as a comment (`uses: actions/checkout@<sha> # v7.0.1`), `permissions: contents: read` unless a step must
write, `persist-credentials: false` on checkouts that never push, and event values passed to scripts through `env:`,
never as `${{ ... }}` inside `run:`. The Workflow Security check (zizmor) fails anything else; Dependabot moves
the pins forward weekly. Tools installed in CI are pinned to exact versions (with hashes for pip).

## Handoff

Summarize the completed slice, any assumptions, and the checks performed. Call out unresolved decisions or behavior separately. Stop for review when requested rather than continuing into another screen or system.
