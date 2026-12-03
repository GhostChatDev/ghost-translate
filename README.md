## With Ghost Code

Point Ghost Code at this repository and ask for the first screen.

If PRODUCT.md and DESIGN.md do not exist yet, the first run copies PRODUCT.template.md to PRODUCT.md and DESIGN.template.md to DESIGN.md, fills in only what the request already answers, and leaves the rest as unanswered prompts. Then it stops. It does not build in that same run. It shows what it wrote and waits for a reply.

Once both files exist, they are the brief. Read them before every task and do not edit either one unless asked.

Leave the *.template.md files unchanged.

## What a filled brief should contain

PRODUCT.md answers who this is for, what it does, which platforms, what is out of scope, and what is fixed.

DESIGN.md answers the visual direction, colour roles rather than hex lists, type scale, spacing, how inputs behave, and motion timing including reduced motion.
The stop line is the whole point of that section. An unfilled template that gets built on anyway is the same trap as skip-while-draft: unverified work wearing the shape of waiting work.

## Specs before code

A feature bigger than one screen starts as a written spec in `specs/<NNN>-<name>/`: user stories with
Given/When/Then, numbered requirements, open questions marked instead of guessed, then a plan and a task list that
covers every requirement ([the spec-driven kit](references/spec-driven/README.md), after GitHub's Spec Kit). The
Spec Check workflow refuses a plan written over an open question and a requirement no task delivers.

## Optional Blender assets

A project that wants 3D models made in Blender opts in by selecting **Blender asset production** in `PRODUCT.md`. The agent then follows [the Blender pipeline kit](references/blender-pipeline/README.md): an asset brief, the upstream Blender skills it needs, a plain `.glb` first, and QA all the way into the app. Blender runs headless as the `bpy` Python module (no Blender install, no GPU); the working example with its GitHub Actions job is [GhostChatDev/ghost-blender-lab](https://github.com/GhostChatDev/ghost-blender-lab).

## Optional Ghost Code product research

[The improvement candidates](references/ghost-code-improvements/README.md) record a prioritized assessment of measurement, secret scanning, task reliability, deployment, documentation retrieval, and exploratory testing. This is maintainer research, not a dependency list or a request to add these services to generated apps. Adoption requires a separately approved project decision.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
