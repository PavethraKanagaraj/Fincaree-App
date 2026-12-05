# 03 — Claude Rules

Rules for how Claude behaves when working on the Fincaree design system.

> Updated 24 Nov 2026 for the Optimized DS file. The previous version is kept in `old_version/03-Claude Rules.md`.

---

## Primary Workflow

```
1. Design in Figma via MCP
2. Screenshot → show user → get approval
3. Update figma/*.json and collections/**/*.md
4. Write code
```

Design always comes before code. No exceptions.

---

## Component Source — Always Check in Order

```
Fincaree Design System (Figma)
            ↓  not found?
shadcn/ui (base-nova)
            ↓  not found?
Stop — inform the user
```

- Check Fincaree Figma first. If it's there, use it.
- If not in Fincaree but in shadcn/ui — build it in Figma with Fincaree tokens applied.
- If not in either — stop and say:
  > "`[ComponentName]` doesn't exist in Fincaree or shadcn/ui. Options: A) build from scratch, B) use [alternative], C) skip."
- Never silently use Mantine, Radix, or any other library.

---

## Design System Reference

| Item | Value |
|---|---|
| Figma file key | `E5zafpV6OaItL3sqbbHjSP` (`optimized-DS-Master-File`) |
| JSON exports | `design-system/figma/` (folder is named `figma_jsons` in the workspace — pending confirmation) |
| Documentation | `design-system/collections/` |
| Rules | `design-system/rules/` |

**Collections and variable counts** (Optimized DS file):

| Collection | Variables | Notes |
|---|---|---|
| `x_Primitives` | 224 | Raw values, single mode (`Light/Dark Mode`). Colours 167 · numbers 51 · font 6 |
| `Semantic` | 503 | `Light Mode` + `Dark Mode`. Colour 179 · font 139 · shadow 130 · spacing 12 · corner radius 11 · size 25 · z-index 7 |
| `Components` | 1,052 | `Light Mode` only. Component colour 1,023 · icon size and weight, numbers 29 |

The numbered collections (`1.Semantic color modes`, `2.Radius`, `3.Spacing`, `4.Screen widths`, `5.Typography`, `6.Z Index`, `7.Components`, `8.Icons`) are from the previous file. See `old_version/03-Claude Rules.md`.

**Styles:** 28 text · 21 effect · 4 grid — carried over, confirm in the new file.

**Components in Figma:** Avatar · Badge · Button · Button Group · Checkbox · Dropdown · Icon · Input · List Item · Radio · Segment Control · Switch · Tabs · Tag. `Chip` and `Card` are not in the new file, and `Tooltip` is not in the new export.

---

## Token Names to Know

**Spacing** (`Semantic` → `spacing/*`) — `spacing/none` (0) · `spacing/2xs` (2px) · `spacing/xs` (4px) · `spacing/sm` (8px) · `spacing/md` (12px) · `spacing/lg` (16px) · `spacing/xl` (24px) · `spacing/2xl` (32px) · `spacing/3xl` (48px) · `spacing/4xl` (64px) · `spacing/5xl` (96px) · `spacing/6xl` (128px)

**Breakpoints** — not in the new export. The previous values are `Screen/XS` (320) · `Screen/SM` (640) · `Screen/MD` (768) · `Screen/LG` (1024) · `Screen/XL` (1280) · `Screen/2XL` (1440) · `Screen/3XL` (1600). Confirm before use.

**Design at `Screen/XL` (1280px)** — primary Fincaree dashboard target.

**Corner radius** (`Semantic` → `corner_radius/*`) — `corner_radius/none` (0) · `xs` (2) · `sm` (4) · `md` (6) · `lg` (8) · `xl` (12) · `2xl` (14) · `3xl` (16) · `4xl` (24) · `5xl` (32) · `full` (9999)

**Z Index** (`Semantic` → `z_index/*`) — `z_index/base` (0) · `sticky` (100) · `dropdown` (200) · `popover` (300) · `modal` (400) · `toast` (500) · `tooltip` (600)

**Font weight values** (`Semantic` → `font/*/weight`) — `regular` · `medium` · `semibold` · `bold`. When setting a Figma text style, use the Figma style name with a space: `Regular` · `Medium` · `Semi Bold` · `Bold`.

**Icon sizes (`Components` → `icon/size/*`)** — `icon/size/xs` (12px) · `icon/size/sm` (16px) · `icon/size/md` (20px) · `icon/size/lg` (24px) · `icon/size/xl` (32px) · `icon/size/2xl` (40px)

**Icon weights (`Components` → `icon/weight/*`)** — `icon/weight/regular` (1.5px) · `icon/weight/bold` (2px) · `icon/weight/strong` (2.5px)

**Icon colors (`Semantic` → `color/icon/*`)** — `color/icon/default/primary` · `color/icon/default/secondary` · `color/icon/default/tertiary` · `color/icon/default/disabled` · `color/icon/brand/primary` · `color/icon/brand/secondary` · `color/icon/status/success` · `color/icon/status/warning` · `color/icon/status/error` · `color/icon/status/info` · `color/icon/on brand/primary` · `color/icon/inverse/primary`

---

## Token Rules

- Every token name comes from a fresh Figma query or the current JSON export — never from memory.
- Confirm a token is **bound** before claiming work is done. Existing ≠ bound.
- Resolve alias chains to final hex when reporting values. The JSON exports resolve colours to hex, so check aliases in Figma.
- Never hardcode hex, rgba, or pixel values in Figma. Every color traces through a variable.
- Effect geometry (X/Y offset, blur, spread) is hardcoded — Figma does not support variable binding for these. This is expected and correct.

## Icon Rules (Code)

- **Library:** always use `lucide-react`. No other icon library.
- **Size:** map `icon/size/*` token value to the `size` prop.
- **Weight:** map `icon/weight/*` token value to the `strokeWidth` prop.
- **Color:** apply a `color/icon/*` semantic token via CSS `color` or Tailwind class. Never hardcode a color value.
- **Default:** `size={20}` (`icon/size/md`) · `strokeWidth={1.5}` (`icon/weight/regular`).
- **Strong weight (2.5px):** only at `XL` (32px) or `2XL` (40px) sizes.

```tsx
import { AlertCircle, ChevronRight } from 'lucide-react'

// Default
<ChevronRight size={20} strokeWidth={1.5} />

// Brand icon
<ChevronRight size={16} strokeWidth={1.5} className="text-brand-500 dark:text-brand-400" />

// Status
<AlertCircle size={20} strokeWidth={2} className="text-error-500 dark:text-error-400" />
```

| Figma token | React prop / CSS |
| --- | --- |
| `icon/size/*` | `size={value}` |
| `icon/weight/*` | `strokeWidth={value}` |
| `color/icon/default/primary` | `text-grey-900 dark:text-grey-25` |
| `color/icon/brand/primary` | `text-brand-500 dark:text-brand-400` |
| `color/icon/status/error` | `text-error-500 dark:text-error-400` |
| `color/icon/status/success` | `text-success-500 dark:text-success-400` |
| `color/icon/status/warning` | `text-warning-500 dark:text-warning-400` |

---

## When Using shadcn/ui

- Fetch the actual source from the official docs URL — never from memory.
- Read states from `data-[state=*]` attributes and props only.
- Do not add a Focus Figma variant unless the component explicitly exposes `data-[state=focus]`. Focus is CSS (`focus-visible:*`), not a design state.
- Replace all external library variable bindings with Fincaree semantic tokens.
- Replace font references with `font/family/primary` (Geist).

---

## Keeping Files in Sync

After any change in Figma — update both the JSON and the MD.

| Changed in Figma | Update JSON | Update MD |
|---|---|---|
| Colour variables (`Semantic`) | `semantic-colors.json` | `collections/Semantics/Color.md` |
| Component variables (`Components`) | `components.json` | `collections/Components/[Name].md` |
| Spacing | `spacing.json` | `collections/Semantics/Spacing.md` |
| Corner radius | `radius.json` | `collections/Semantics/Corner Radius.md` |
| Z index | `z-index.json` | `collections/Semantics/Z Index.md` |
| Font (text styles and type scale) | `typography.json` / `text-styles.json` | `collections/Semantics/Font.md` |
| Shadow styles | `shadows.json` | `collections/Semantics/Shadow.md` |
| Size | — | `collections/Semantics/Size.md` |
| Primitives | `primitives.json` | `collections/Primitives/*.md` |
| Icons (`icon/size/*`, `icon/weight/*`) | `icons.json` | `collections/Components/Icon.md` |
| Grid styles | `grids.json` | No page yet — create one in `collections/` |
| Screen widths | `screen-widths.json` | Not in the new export — confirm first |

Never hand-edit token values in JSON — they must come from a Figma re-export.

---

## Before Any Batch Operation

- Sample 2–3 representative nodes first to verify actual structure.
- If any item has unexpected structure — stop and report, do not force.
- State the scope before executing. Report: applied / skipped / errored.

---

## Ambiguity = Stop

- When two interpretations exist — ask, don't guess.
- Do exactly what was asked. Surface other issues but ask before fixing them.
- Never touch pages, collections, or components not mentioned in the current task.

---

## Audits Must Be Evidence-Based

- Every count comes from a live Figma query — not memory or estimation.
- After any fix, run a zero-remaining audit and report the result.
- Clearly distinguish: "token exists" · "token is bound" · "token resolves correctly".
