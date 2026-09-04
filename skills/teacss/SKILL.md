---
name: teacss
description: "Implement TeaCSS utilities, directives, APIs, adapters, tooling, and CSS; pair with an owning better-* skill for interface design decisions."
---

# TeaCSS

TeaCSS uses CSS-shaped classes for predictable output.

## Route interface decisions

TeaCSS owns implementation syntax, not interface judgment. When a task also
needs a product or design decision, use the narrowest owning skill alongside
TeaCSS:

| Decision needed | Owning skill |
|---|---|
| Whole screen, flow, or cross-domain review | `better-interface` |
| Semantics, keyboard, focus, ARIA, reduced motion | `better-accessibility` |
| Grouping, hierarchy, responsive layout, disclosure | `better-layout` |
| Labels, instructions, errors, empty states | `better-writing` |
| Typefaces, measure, wrapping, typographic rhythm | `better-typography` |
| Palette, contrast, color semantics | `better-colors` |
| Visual polish, component feel, motion | `better-ui` |

For one domain, load only its owner. For a holistic review, let
`better-interface` coordinate the available owners. After the owner decides
what should change, use TeaCSS to express and verify it. Reviews remain
read-only unless the user asks for implementation. If an owning skill is
unavailable, say that its domain was not reviewed.

## Work from evidence

1. Inspect the CSS entry, TeaCSS imports, existing tokens, and local shortcuts.
   Preserve them unless the user asks to change them.
2. Read only the reference rows that match the current task. Do not preload the
   whole reference tree.
3. Confirm every unfamiliar prefix and value in the exact property page.
   TeaCSS silently emits nothing for unmatched tokens.
4. Keep candidate classes complete and static for source scanning. If a class
   truly cannot appear literally, declare it with `@safelist "<tokens>"` in the
   CSS entry or an `@source`-matched `.css` file.
5. Verify the changed surface. Use `unmatched: "warn"` or `"error"`, or pass
   `--unmatched error` to the CLI during development or CI.

## Keep syntax predictable

```txt
(property:value | keyword)[!](@condition)*
```

- Use colon syntax: `p:4`, never `p-4`.
- Put negatives on the value: `m-t:-2`, never `-m-t:2`.
- Put conditions after the complete utility: `p:4@md` and
  `content:empty@::before`, never `md:p:4`.
- Put importance before conditions: `p:4!@hover`.
- Multiple conditions are AND conditions: `bg-color:red-600@hover@md`.
- Use `[CSS_value]` for arbitrary values, `_` for spaces, and `$name` or
  `$name|fallback` for CSS variable values.
- Bare Standard tokens such as `divide-x` form a closed rule-owned vocabulary.
  Do not invent aliases or assume a prefix accepts a value. Reusable bare-name
  compositions must be declared by the application with `@shortcut`.

## Preserve application contracts

- Install `teacss`, then separately install the scoped `@teacss/*` adapter and
  its host tool. Installing `teacss` alone does not install either build
  dependency.
- The CSS entry is the application configuration. TeaCSS has no
  `teacss.config.*`, no implicit preset, and no `@theme` directive. Use
  `@custom` to register theme variables.
- `cn` merges TeaCSS conflicts but does not validate values; an unsupported
  winning token can still replace a valid earlier token.
- Use `recipe` for a typed variant API owned by one component, `@shortcut` for
  a shared static fragment, and plain utilities for one-off styling.

## Load references by task

Read only the row or rows required by the current request:

| Current task | Read |
|---|---|
| First setup or CSS entry | [setup](references/setup.md) |
| Token grammar, scanning, directives, or shortcuts | [syntax](references/syntax.md) |
| States, responsive behavior, selectors, or arbitrary conditions | [conditions](references/conditions.md) |
| Standard scales, colors, named values, preflight, or Tailwind translation | [Standard preset](references/standard.md) |
| An unfamiliar utility prefix or accepted value | Exact page from the [property index](references/properties/index.md) |
| Gradients, filters, shadows, transforms, animation, overflow, or SVG | [visual composition](references/composition.md) |
| `cn`, `recipe`, variants, component types, or extension | [runtime classes](references/classes.md) |
| Icons or long-form articles | [optional presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, or CLI | [build integrations](references/integrations.md) |
| VS Code, missing CSS, diagnostics, or inspector | [tooling](references/tooling.md) |
| A custom merger, reciper, or low-level integration | [integration authors](references/integration-authors.md) |
| Translating an approved interface direction into TeaCSS | [design implementation](references/design.md), then the relevant [component pattern](references/patterns.md) |

Skip design references for syntax or build issues. Open one exact property page
instead of browsing the whole catalog.
