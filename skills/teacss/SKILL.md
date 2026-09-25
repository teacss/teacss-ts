---
name: teacss
description: "Implement and debug TeaCSS utilities, presets, CSS entries, runtime classes, and build integrations; pair with an owning better-* skill for interface design decisions."
---

# TeaCSS

## Route interface decisions

TeaCSS owns syntax. Route design decisions below; syntax/build tasks need no design review.

| Decision needed | Owning skill |
|---|---|
| Whole screen, flow, or cross-domain review | `better-interface` |
| Semantics, keyboard, focus, ARIA, reduced motion | `better-accessibility` |
| Grouping, hierarchy, responsive layout, disclosure | `better-layout` |
| Labels, instructions, errors, empty states | `better-writing` |
| Typefaces, measure, wrapping, typographic rhythm | `better-typography` |
| Palette, contrast, color semantics | `better-colors` |
| Visual polish, component feel, motion | `better-ui` |

Reviews are read-only unless implementation is requested. If an owning skill
is unavailable, say that its domain was not reviewed; follow the user's direction.

## Work from evidence

1. Inspect installed versions, CSS entry, presets, and target markup; implement
   the missing delta from current behavior.
2. Load the matching reference. Confirm names and values before translating
   another library; state old/new mappings for renames.
3. Keep complete tokens static; use `@safelist` for dynamic candidates. Reuse
   existing structure before creating an application shortcut or recipe.
4. Use `unmatched: "error"` or CLI `--unmatched error`, then inspect emitted
   selectors and declarations. Follow the design reference for rendered checks.

## Keep syntax predictable

```txt
(property:value | keyword)[!](@condition)*
```

- Use colon syntax: `p:4`, never `p-4`.
- Put negatives on the value: `m-t:-2`.
- Put conditions after the complete utility: `p:4@md` and
  `content:empty@::before`, never `md:p:4`.
- Put importance before conditions: `p:4!@hover`.
- Conditions are ordered AND operations: `bg-color:red-600@hover@md`.
- Use `[CSS_value]` for arbitrary values, `_` for spaces, and `$name` or
  `$name|fallback` for CSS variable values.
- Reserve bare names for shortcuts such as Official `card` / `hstack` or
  application `@shortcut`. Standard registers only `property:value` utilities.
- Set theme, mode, group, and peer context with `data-css-theme`, `data-css-mode`,
  `data-css-group`, and `data-css-peer`; these values are not utility classes.
- Match root HTML language with `@lang-zh`: use 2–3 lowercase letters without subtags; local `lang` cannot override it.

## Preserve application contracts

- Install `teacss`, the scoped `@teacss/*` adapter, and its host tool separately.
- Configure through the CSS entry: no `teacss.config.*`, implicit preset or
  `@theme` directive. Register theme variables with `@custom`.
- Standard owns atomic rules and preflight; Official owns reusable structure
  and does not enable Standard. Applications supply colors and behavior.
- `cn` merges conflicts without validating values; an invalid winner can replace
  a valid token.
- Use `recipe` for component variants: `defaults` supplies base styles,
  `variants` conditional styles, and `defaultVariants` initial selections.
  Use `@shortcut` for static reuse and utilities for one-off styling.

## Load references by task

Read only the matching rows, not the whole reference tree:

| Current task | Read |
|---|---|
| First setup or CSS entry | [setup](references/setup.md) |
| Token grammar, scanning, directives, or application `@shortcut` | [syntax](references/syntax.md) |
| States, responsive behavior, selectors, or arbitrary conditions | [conditions](references/conditions.md) |
| Scales, colors, preflight, or Tailwind translation | [Standard preset](references/standard.md) |
| Unknown prefix or value | Exact page in the [property index](references/properties/index.md) |
| Gradients, filters, shadows, transforms, animation, or SVG | [visual composition](references/composition.md) |
| `cn`, `recipe`, variants, component types, or extension | [runtime classes](references/classes.md) |
| Components, `site` frames, code mockups, icons, or prose | [optional presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, or CLI | [build integrations](references/integrations.md) |
| VS Code, missing CSS, diagnostics, or inspector | [tooling](references/tooling.md) |
| A recipe library or low-level integration | [integration authors](references/integration-authors.md) |
| Implement or verify a design | [design implementation](references/design.md), then [component patterns](references/patterns.md) |

Property pages describe syntax, not component shortcuts or browser compatibility.
