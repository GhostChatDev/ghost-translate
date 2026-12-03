# Design direction — Ghost Translate

## Relationship to the reference

The reference photo (deep navy/black background, soft blue and cyan glow, rounded glass panels, clean white text, glowing orb, mobile-first) is inspiration for the *feeling*, not a template. The photo file itself was not delivered to this task: the description in the request is the brief. Nothing from the reference app's name, logo, avatar or branding is used. Ghost Translate's own identity is the **Ghost Orb** — a soft luminous sphere sitting above the translate card.

## Feeling

Calm, quiet, premium. Dark like a night sky, glowing like a screen in a dark room. Text is the hero: never let glow, blur or decoration compete with the words being read.

## Colour tokens (`client/src/styles/tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#070b18` | Page background (near-black navy) |
| `--bg-2` | `#0b1226` | Gradient stop / app shell |
| `--surface` | `rgba(20, 30, 56, 0.72)` | Glass panel fill |
| `--surface-solid` | `#111a30` | Solid panels (inputs, rows) |
| `--border` | `rgba(148, 178, 255, 0.18)` | Hairline borders |
| `--border-strong` | `rgba(148, 178, 255, 0.34)` | Hover / focus border |
| `--text` | `#f2f6ff` | Primary text (contrast ≥ 13:1 on `--bg`) |
| `--muted` | `#a8b6d8` | Secondary text (≈ 7:1) |
| `--accent` | `#4d8dff` | Primary actions, focus ring |
| `--accent-2` | `#4fe3f0` | Cyan glow, orb highlight |
| `--success` | `#4ade9b` | Success state |
| `--danger` | `#ff6b81` | Errors, destructive actions |

Glow is one blurred radial behind the orb and one soft shadow on the primary button — not on every panel. Blur on panels is `backdrop-filter: blur(14px)` at most, and panels fall back to `--surface-solid` where the filter is unsupported.

## Type

- One stack: `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.
- Scale (rem): body 1, small 0.875, title 1.25, hero 2 to 2.5 (clamped).
- Weights: 400 body, 500 labels/buttons, 600 titles. No light weights on dark (they look thinner and fail contrast).
- Line height 1.55 for body, 1.2 for headings. Body never below 14 px.

## Space, shape, motion

- Spacing steps: 4, 8, 12, 16, 24, 32, 48 px only.
- Radii: `--radius-lg: 24px` for cards, `--radius-md: 14px` for inputs and buttons, `--radius-full` for pills. One card radius everywhere.
- Motion: 150–220 ms ease-out for hover/press; the orb pulses gently (3.6 s loop) only in idle; a brighter flash on success. `prefers-reduced-motion: reduce` removes the pulse, the flash and all transitions.

## Components

| Component | Decision |
|---|---|
| App shell | Single column, max-width 720 px, centred; header with wordmark and tagline |
| Ghost Orb | CSS sphere: layered radial gradients in `--accent`/`--accent-2`, one blurred halo. States: idle, thinking (pulse), success (flash), error (desaturated to `--danger`) |
| Buttons | Primary: `--accent` fill, white text, full width on phones. Secondary/ghost: transparent with `--border`. Every one has hover, active, disabled and a `:focus-visible` ring (2 px `--accent-2`, 2 px offset) |
| Panels | `--surface` + 1 px `--border` + `--radius-lg`; header row inside the panel for language pickers |
| Language selectors | Native `<select>` styled to look like a pill; native menus keep keyboard and phone pickers working |
| Textarea | `--surface-solid`, label above, character counter under it, clear button inside the field |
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
