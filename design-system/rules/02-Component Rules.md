# 02 — Component Rules

Rules for sourcing, building, and completing components in the Fincaree design system.

> Updated 24 Nov 2026 for the Optimized DS file. The previous version is kept in `old_version/02-Component Rules.md`.

---

## Components in the Design System

**In the Optimized DS `Components` collection (1,052 tokens):** Avatar · Badge · Button · Button Group · Checkbox · Dropdown · Icon · Input · List Item · Radio · Segment Control · Switch · Tabs · Tag

**Renamed or removed in the new file:**
- `Select` is now `Dropdown`.
- `Chip` and `Card` have no group in the new file. Confirm whether they were removed on purpose before building or changing them.
- `Tooltip` is not in the new export. Confirm its status before using it.

---

## 1. Component Source Hierarchy

Always check in this exact order. Never skip a step.

```
1. Fincaree Design System (Figma)
            ↓  not found?
2. shadcn/ui  (base-nova style)
            ↓  not in shadcn either?
3. Stop — inform the user
```

**If found in Fincaree:** use the existing Figma component. Apply Fincaree tokens. Done.

**If found in shadcn/ui:** build it in Figma following the shadcn/ui base-nova spec. Apply Fincaree design tokens to every property. Then add it to the design system.

**If found in neither:** stop and tell the user —
> "`[ComponentName]` doesn't exist in the Fincaree design system or shadcn/ui. Options: A) build from scratch, B) use [alternative], C) skip for now."

Never silently pull from Mantine, Headless UI, Radix, or any other source without explicit approval.

---

## 2. A Component Is "Done" When Every Property Is Variable-Bound

Every visible property on every variant × state must be bound to a `Components` token.

| Property | Required |
|---|---|
| Background fill | If present |
| Border / stroke color | If present |
| Text / label color | If present |
| Icon color | If present — must use `color/icon/*` token from `Semantic`, never a primitive or hardcoded value |
| Icon size | If icon is present — apply `icon/size/*` token from `Components` |
| Icon stroke weight | If icon is present — apply `icon/weight/*` token from `Components` |
| Placeholder color | Inputs |
| Helper text / status text | Validated fields |
| Focus Ring — Border AND Halo | All focusable elements |
| Shadow / elevation color | If present |
| Hover / active overlay | Interactive elements |
| All Disabled states | Across every property above |

- Zero hardcoded fills, strokes, or effect colors on any shipped component.
- Effect geometry (X, Y offset, blur, spread) may be hardcoded — Figma does not support variable binding for these values.
- Apply the shared effect style (`shadow/light/*`, `shadow/focus ring/*`) rather than inline effects where possible.

---

## 3. Building a Component from shadcn/ui

1. **Fetch the actual source** — use the official shadcn/ui docs URL. Never rely on memory.
2. **Read the real states** from `data-[state=*]` attributes and component props only.
3. **No Focus Figma variant** — focus is handled via CSS `focus-visible:*` at runtime. Do not add a Focus state in Figma unless the component explicitly exposes `data-[state=focus]`.
4. **Map every visual property** to the correct Fincaree Semantic token.
5. **Create component tokens** in `Components` aliasing to `Semantic`. Never alias directly to primitives.
6. **Build the Figma component set** with valid `Property=Value` variant names.
7. **Run a zero-hardcoded audit** — confirm every fill, stroke, and effect color is bound before marking done.
8. **Update** the component's page in `collections/Components/[Name].md`.

---

## 4. Component Token Naming

The Optimized DS file puts the state before the property. The format is:

```
ComponentName/Variant/State/Property
```

Examples, as they appear in the new export:
```
Button/brand/primary/Default/background
Input/Default/label text
Switch/Dimension/sm/height
Tag/Brand/icon close/background
Checkbox/Checked/Default/background
Avatar/Info/initials/background
```

- Tokens in `Components` alias to `Semantic` — never directly to `x_Primitives`.
- Never hardcode any value in a component token.
- Names in the export have mixed casing and some typos (see `01-Design Rules.md` → Known Issues). Check the live name in Figma before using it.

---

## 5. Focus Ring

Every focusable component must have a two-layer focus ring:

| Layer | Spread | Color |
|---|---|---|
| Inner (Border) | 2px | `color/background/surface/primary` (white) |
| Outer (Halo) | 4px | `focus_ring/halo/primary` or `/Error` or `/Success` or `/Warning` |

- Bind by geometry — inner spread = Border, outer spread = Halo. Never by array index.
- Do not add Focus as a Figma variant unless the spec explicitly requires it.

---

## 6. Variant Naming

- Format: `Property=Value, Property=Value`
- Common properties: `Size`, `State`, `Style`, `Type`, `Pressed`, `Placeholder`
- Common state values: `Default` · `Hover` · `Active` · `Disabled`
- Never ship variants with names starting with `=` or missing the `Property=` prefix.

---

## 7. After Completing a Component

- [ ] Zero external library variable bindings
- [ ] Zero hardcoded color values (fills, strokes, effect colors)
- [ ] All tokens in `Components` aliasing to `Semantic`
- [ ] Icons use `color/icon/*` semantic color token — not a primitive, not hardcoded
- [ ] Icon size bound to `icon/size/*` from `Components`
- [ ] Icon stroke weight bound to `icon/weight/*` from `Components`
- [ ] All Figma variant names valid
- [ ] Component description set in Figma
- [ ] `figma/components.json` updated
- [ ] `collections/Components/[Name].md` written or updated
