# Design direction — Ghost Translate

## Reference and identity

The requested layout is a khaki, aqua-teal translation screen with a Ghost logo, language pills with flags and regional subtitles, stacked conversation cards, Voice / Text / Phrasebook tabs, a central microphone dock and bottom navigation. Ghost Translate keeps its own original ghost mark and branding; no reference-app branding is copied.

## Feeling

Calm, tactile and friendly. Warm khaki surrounds cool aqua-teal controls. Text stays readable above decoration, and the microphone is the strongest action without crowding the writing area.

## Colour tokens

All values live once at the top of `client/src/styles.css`.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#d9d3ad` | Warm khaki page |
| `--bg-deep` | `#c8c298` | Background edge and subtle depth |
| `--surface` | `#eef0d9` | Pale conversation cards |
| `--surface-2` | `#f8f7e9` | Text input and raised surfaces |
| `--surface-glass` | `linear-gradient(180deg, #eff1db, #e4e8ce)` | Card fill |
| `--border` | `#a6b99d` | Hairlines and inactive controls |
| `--border-soft` | `#76bca8` | Hover and active borders |
| `--text` | `#173d37` | Primary dark-green text |
| `--muted` | `#536f61` | Secondary text |
| `--accent` | `#277f70` | Primary actions and active tabs |
| `--accent-soft` | `#c5dfbf` | Selected chips and pale green controls |
| `--cyan` | `#65bca6` | Aqua-teal microphone and wave accents |
| `--cyan-soft` | `#d2e7cb` | Quiet aqua wash |
| `--success` | `#27734f` | Success state |
| `--danger` | `#a33e43` | Errors and destructive actions |
| `--warn` | `#795b18` | Provider/offline notices |

Glow is reserved for the central microphone. Panels use thin borders and soft shadows rather than glass blur.

## Type, spacing and shape

- One system sans-serif stack (`--font`); body 15 px, small 13 px, titles 20 px, hero `clamp(28px, 6vw, 34px)`.
- Labels and buttons are 600 weight; the brand is 700.
- Spacing uses 4, 8, 12, 16, 24, 32, 48 px.
- Card radius 28 px, panel 22 px, input/button 16 px, language and mode pills fully rounded.
- Focus uses a 3 px dark-teal ring with a pale offset. Every control has hover, active and disabled states.
- Microphone waves radiate only while listening. `prefers-reduced-motion` disables waves and transitions.

## Components

| Component | Decision |
|---|---|
| Header | Original outlined Ghost logo beside “Ghost Translate”, compact on phones |
| Language bar | Two native selects styled as rounded pills, flag, language name and region/native subtitle; central labelled swap button |
| Mode tabs | Voice, Text and Phrasebook; active tab is dark teal with pale text |
| Conversation cards | Stacked source and target cards. Each has language label, readable text, Listen, Slow and Copy controls |
| Microphone dock | Large central aqua microphone, radiating wave rings while listening, Auto-Detect and Favorites/Phrasebook side actions |
| Bottom navigation | Fixed within the app column: Translate, Phrasebook, History; icon and text labels |
| History | Local two-line rows, favorite toggle, open and delete actions, clear-all confirmation |
| Phrasebook | Useful original travel phrases grouped by situation; selecting one fills Text mode, never invents a translation |
| Notices | Loading, empty, error, offline and stub-provider states in plain words |

## Layout

- Phone first, centred app column up to 720 px, with room for the fixed bottom navigation and safe-area inset.
- No horizontal scrolling at 390 px; long words wrap and native selects remain keyboard accessible.
- All touch targets are at least 44 px. At wider widths conversation cards remain stacked for easy comparison.
- The microphone never intercepts typing or sits above body text.
