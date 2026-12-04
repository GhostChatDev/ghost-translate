# Design direction — Ghost Translate

## Relationship to the reference

The reference photo (deep navy/black background, soft blue and cyan glow, rounded glass panels, clean white text, glowing orb, mobile-first) is inspiration for the *feeling*, not a template. The photo file itself was not delivered to this task: the description in the request is the brief. Nothing from the reference app's name, logo, avatar or branding is used. Ghost Translate's own identity is the **Ghost Orb** — a soft luminous sphere sitting above the translate card.

## Feeling

Calm, quiet, professional. Dark like a night sky, but flat: one solid accent, white headings, no neon. Text is the hero: never let glow, blur or decoration compete with the words being read.

## Colour tokens (all defined once at the top of `client/src/styles.css`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#060a16` | Page background (near-black navy) |
| `--bg-deep` | `#03050d` | Gradient stop behind the shell |
| `--surface` | `rgba(17, 26, 47, 0.72)` | Glass panel fill |
| `--surface-2` | `#16203a` | Solid panels (inputs, rows) |
| `--surface-glass` | `linear-gradient(180deg, rgba(26, 38, 66, 0.72), rgba(11, 17, 33, 0.82))` | Card fill (glass gradient) |
| `--border` | `#24314f` | Hairline borders |
| `--border-soft` | `rgba(120, 160, 255, 0.16)` | Hover / focus border |
| `--text` | `#eef3ff` | Primary text (contrast ≥ 13:1 on `--bg`) |
| `--muted` | `#9aa8c7` | Secondary text (≈ 7:1) |
| `--accent` | `#5b8cff` | Primary actions, focus ring |
| `--accent-soft` | `rgba(91, 140, 255, 0.14)` | Accent wash behind chips and panels |
| `--cyan` | `#3de0ff` | Cyan glow, orb highlight |
| `--cyan-soft` | `rgba(61, 224, 255, 0.12)` | Cyan wash on the focus ring and success card |
| `--success` | `#4ade80` | Success state |
| `--danger` | `#ff7a8a` | Errors, destructive actions |
| `--warn` | `#ffd166` | Provider / offline notices |

Glow is one blurred radial behind the orb and one soft shadow on the primary button — not on every panel. Blur on panels is `backdrop-filter: blur(14px)` at most, and panels fall back to `--surface-2` where the filter is unsupported.

## Type

- One stack: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Inter, sans-serif` (`--font`).
- Scale: body 15 px, small 12–13 px, h3 15 px, h2 20 px, hero `clamp(28px, 6vw, 34px)`.
- Weights: 500 to 600 for labels, buttons and titles, 700 for the hero only. No light weights on dark (they look thinner and fail contrast).
- Line height 1.55 for body, 1.2 for headings. Body never below 13 px on a dark card.

## Space, shape, motion

- Spacing steps: 4, 8, 12, 16, 24, 32, 48 px only.
- Radii: `--radius-xl: 28px` for cards, `--radius-lg: 22px` for panels, `--radius-md: 16px` for inputs and buttons, `--radius-pill` for pills. One card radius everywhere.
- Motion: 150–220 ms ease-out for hover/press; the orb pulses gently (3.6 s loop) only in idle; a brighter flash on success. `prefers-reduced-motion: reduce` removes the pulse, the flash and all transitions.
- Focus ring: `--focus`, a 3 px `rgba(61, 224, 255, 0.55)` ring, on every `:focus-visible`.

## Components

| Component | Decision |
|---|---|
| App shell | Single column, max-width 720 px, centred; header with wordmark and tagline |
| Ghost Orb | CSS sphere: layered radial gradients in `--accent`/`--cyan`, one blurred halo. States: idle, thinking (pulse), success (flash), error (desaturated to `--danger`) |
| Buttons | Primary: `--accent` fill, white text, full width on phones. Secondary/ghost: transparent with `--border`. Every one has hover, active, disabled and a `:focus-visible` ring (2 px `--cyan`, 2 px offset) |
| Panels | `--surface` + 1 px `--border` + `--radius-lg`; header row inside the panel for language pickers |
| Language selectors | Native `<select>` styled to look like a pill; native menus keep keyboard and phone pickers working |
| Textarea | `--surface-2`, label above, character counter under it, clear button inside the field |
| Result card | Slightly lighter surface, uppercase small label, big readable text, copy and listen buttons as icon+text |
| History row | Two-line: source text (muted, one line clamped) → target text (white); tap opens it in Translate; delete button per row; "Clear all" with a confirm step |
| Notices | Small text with an info icon; the privacy notice is always visible on Home |

## Layout rules

- Phone first (`min-width: 0` everywhere, no fixed widths), then a wider card at ≥ 640 px and a two-column language bar at ≥ 900 px.
- No horizontal scrolling at 390 px; long words and URLs wrap (`overflow-wrap: anywhere`).
- Touch targets ≥ 44 px.
- Safe-area insets respected at the bottom on phones.

## What we deliberately avoid

- Heavy blur layers, neon gradients behind text, and glow on top of body copy.
- Icon-only buttons without a text label or `aria-label`.
- Fake or "coming soon" features.
- Text inside decorative graphics.
