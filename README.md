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

## Deploying on Vercel

Ghost Translate deploys on Vercel out of the box:

- **Build command:** `npm run build` (outputs the Vite client to `dist/`)
- **Output directory:** `dist`
- **Serverless API functions:** `api/index.ts`, `api/health.ts`, `api/languages.ts`, and `api/translate.ts` expose the Express API routes (`/api/health`, `/api/languages`, `/api/translate`) on the server only.

### Vercel Environment Variables

Add these environment variables in **Vercel → Project Settings → Environment Variables** (never prefix the API key with `VITE_`):

| Variable Name | Required | Default | Description |
|---|---|---|---|
| `DEEPL_API_KEY` | **Yes** (for live translation) | *(none)* | Your DeepL API key (Free keys end in `:fx`). Kept strictly server-side. |
| `TRANSLATION_PROVIDER` | No | `deepl` | `deepl` for live DeepL translations, or `stub` for deterministic test previews. |
| `DEEPL_API_URL` | No | *(auto from key)* | Optional override (`https://api-free.deepl.com` or `https://api.deepl.com`). |
| `MAX_TEXT_LENGTH` | No | `1000` | Maximum characters accepted per translation request (`10`–`5000`). |
| `TRANSLATION_TIMEOUT_MS` | No | `15000` | Provider request timeout in milliseconds (`1000`–`60000`). |

