# 01 — Design Rules

Rules for how the Fincaree design system is structured and maintained in Figma.

> Updated 24 Nov 2026 for the Optimized DS file. The previous structure is kept in `old_version/01-Design Rules.md`.

---

## Design System State

| Item | Detail |
|---|---|
| Figma file | `E5zafpV6OaItL3sqbbHjSP` — `optimized-DS-Master-File` |
| Collections | 3 — `x_Primitives`, `Semantic`, `Components` |
| Variables | 1,779 — 224 primitives · 503 semantic · 1,052 component |
| Text styles | 28 (all 5 properties variable-bound) — carried over, confirm in the new file |
| Effect styles | 21 (all color properties variable-bound) — carried over, confirm in the new file |
| Grid styles | 4 — Grid/XS, Grid/LG, Grid/XL, Grid/2XL — carried over, confirm in the new file |
| Font | Geist (see Known issues: the primitive is currently spelled `Giest`) |

---

## Collections

| # | Name | Variables | Modes | Purpose |
|---|---|---|---|---|
| 1 | `x_Primitives` | 224 | `Light/Dark Mode` (single) | Raw values: colour ramps and overlays (167), number scale (51), font family and weight (6) |
| 2 | `Semantic` | 503 | `Light Mode`, `Dark Mode` | Colour (179) plus font (139), shadow (130), spacing (12), corner radius (11), size (25) and z-index (7) |
| 3 | `Components` | 1,052 | `Light Mode` (single) | Component tokens (1,023 colour) and icon size and stroke weight (`icon/size/*`, `icon/weight/*`, 29 number tokens) |

Dark values for components come from `Semantic`, not from the `Components` collection.

---

## Color Architecture

```
x_Primitives  →  Semantic  →  Components
                    ↑
               color/Icon/* tokens (sourced from here directly — no component alias needed)
```

- Raw hex lives only in `x_Primitives`. Anything raw elsewhere is a bug.
- `Semantic` owns all Light/Dark switching — primitives are always mode-agnostic.
- `Components` aliases to `Semantic` — never directly to primitives.
- `Components` owns only `icon/size/*` and `icon/weight/*` for icons. **Icon colour is never in `Components`** — always source from `color/icon/*` in `Semantic`.

---

## Spacing Scale

Source: `Semantic` → `spacing/*` (12 tokens). The use notes are carried over by value, so confirm them against the design.

| Token | Value | Use |
|---|---|---|
| `spacing/none` | 0px | No spacing |
| `spacing/2xs` | 2px | Hairline / tight adjustment |
| `spacing/xs` | 4px | Icon / text micro gap |
| `spacing/sm` | 8px | Compact gaps |
| `spacing/md` | 12px | Small component gaps |
| `spacing/lg` | 16px | Standard padding / gap |
| `spacing/xl` | 24px | Card padding / section gap |
| `spacing/2xl` | 32px | Component-to-component |
| `spacing/3xl` | 48px | Page-level spacing |
| `spacing/4xl` | 64px | Major section spacing |
| `spacing/5xl` | 96px | Page / hero-level spacing |
| `spacing/6xl` | 128px | Largest spacing step |

---

## Breakpoints

> Not in the new Optimized DS export. The `Screen/*` values below are from the previous file. Confirm where breakpoints now live before using them.

| Token | px | Purpose |
|---|---|---|
| `Screen/XS` | 320 | Small mobile |
| `Screen/SM` | 640 | Large mobile / small tablet |
| `Screen/MD` | 768 | Tablet |
| `Screen/LG` | 1024 | Small desktop |
| `Screen/XL` | 1280 | **Main desktop — design here first** |
| `Screen/2XL` | 1440 | Large desktop |
| `Screen/3XL` | 1600 | Wide desktop |

---

## Grids (4 styles)

> Carried over from the previous file. Confirm in the new file.

| Style | Breakpoint | Columns | Gutter | Margin |
|---|---|---|---|---|
| `Grid/XS` | 320px | 4 | 16px | 16px |
| `Grid/LG` | 1024px | 12 | 24px | 24px |
| `Grid/XL` | 1280px | 12 | 32px | 32px |
| `Grid/2XL` | 1440px | 12 | 32px | 32px |

> Grid styles cannot be set programmatically via the MCP plugin API. Create them manually through the Figma Styles panel.

---

## Text Styles

All 5 properties are bound to `Semantic` `font/*` variables on every style. The `font/*` tokens are named `font/<style>/<size>/<property>`, for example `font/display/xl/size`.

| Bound property | Variable path |
|---|---|
| `fontSize` | `font/<style>/<size>/size` |
| `lineHeight` | `font/<style>/<size>/line_height` |
| `letterSpacing` | `font/<style>/<size>/letter_spacing` |
| `fontFamily` | `x_Primitives` → `font/family/primary` (`Geist`) |
| `fontStyle` | `font/<style>/<size>/weight` (values `bold`, `semibold`, `medium`, `regular`) |

Style groups: **Display** (XL, LG, and compact variants) · **Heading** (H1–H6, Bold/SemiBold) · **Body** (LG–XS, Medium/Regular) · **Caption** (MD, SM) · **Label** (LG–SM, SemiBold/Medium). Confirm the group names against the new `font` group.

---

## Effect Styles

> Carried over from the previous file. The shadow variables are in `Semantic` → `shadow/*` (130 tokens).

| Group | Styles | Color bound to |
|---|---|---|
| Shadow/Light | XS · SM · MD · LG · XL · 2XL | `shadow/light/*` |
| Shadow/Dark | XS · SM · MD · LG · XL · 2XL | `shadow/dark/*` |
| Shadow/Glass | Light · Dark | `shadow/glass/*` |
| Shadow/Blur | XS · SM | `shadow/blur/*` |
| Shadow/Focus Ring | Brand · Success · Error · Error High · Warning | `shadow/focus ring/*` |

Effect color must always be bound to a variable. X/Y/blur/spread are hardcoded — Figma does not support variable binding for geometry values.

---

## Naming Rules

- Format: `Group/Subgroup/Token`. Use the names as they are in Figma.
- Token and group names are all lower case, as in the Optimized DS file (checked live in Figma). Keep new names lower case. Mode names keep their case: `Light Mode`, `Dark Mode`, `Light/Dark Mode`.
- States: `Default` · `Hover` · `Active` · `Disabled` · `Focus` · `Error` · `Success` · `Warning` · `Loading`
- Never use placeholder names (`Color`, `Frame 42`, `Style 1`)
- Never duplicate a token or style name, including names that differ only by case.

---

## Required States Per Interactive Component

Minimum: **Default · Hover · Active · Disabled**
Add `Focus` for all focusable elements.
Add `Error` / `Success` / `Warning` where validation exists.
Add `Loading` for async actions.

---

## Accessibility

- Text on background: **4.5:1** contrast (WCAG AA)
- Icons and control borders: **3:1** — always verify `color/icon/*` semantic token meets contrast against its background
- Focus rings: always two-layer — white inner (2px) + colored halo (4px)
- Use `color/text/status/*` tokens for status text. `color/foreground/status/*` is for icons only.

---

## Known Issues In The Figma File

These are issues to fix in Figma. The rules describe the file as it is today.

- **Mode name typo:** the `Components` collection has a mode called `Drak Mode`. It should be `Dark Mode`.
- **Typo:** `border/Interactive/Hover suble` should be `Hover subtle`.
- **Typo:** `font/family/primary` is `Giest`, not `Geist`.
- **Components has two modes:** `Light Mode` and `Drak Mode`. Both alias `Semantic` (1,052 of 1,052 in each mode, checked live). The JSON exports in the repo keep only one mode and flatten the aliases.
- **Aliases are flattened in exports:** the JSON exports resolve colours to hex, so the component → semantic links must be checked in Figma, not in the exports.
- **Tag duplicates:** the Tag group had case-only duplicates (`selected` and `Selected`). They are gone in the latest export. Check again after each re-export.

---

## File Structure

```
design-system/
├── figma/            ← JSON exports (folder renamed to figma_jsons in Figma workflow; path pending confirmation)
│   ├── primitives.json
│   ├── semantic-colors.json
│   ├── components.json
│   ├── text-styles.json
│   ├── shadows.json
│   ├── grids.json
│   ├── radius.json
│   ├── spacing.json
│   ├── typography.json
│   ├── screen-widths.json
│   ├── z-index.json
│   └── icons.json       ← Icon/Size/* and Icon/Weight/* tokens
├── collections/      ← Documentation (formerly docs/)
│   ├── Primitives/   ← Primary · Secondary · Overlay · Base · Numbers · Font
│   ├── Semantics/    ← Color · Corner Radius · Font · Shadow · Size · Spacing · Z Index
│   └── Components/   ← One page per component
└── rules/            ← This file and siblings (previous versions in old_version/)
```
