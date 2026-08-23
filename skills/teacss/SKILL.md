---
name: teacss
description: "Implement and debug TeaCSS syntax, utilities, conditions, configuration, runtime classes, build integrations, and tooling. Use for any TeaCSS code; pair with the owning better-* skill when interface design decisions are required."
---

# TeaCSS

TeaCSS uses explicit, CSS-shaped classes so generated code stays predictable.

## Route interface decisions

TeaCSS owns implementation syntax, not interface judgment. Use this skill for
TeaCSS classes, CSS entry directives, `virtual:teacss.css`, and TeaCSS package
APIs. When a task also requires a product or design decision, use the narrowest
owning skill first or alongside TeaCSS:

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
`better-interface` coordinate the available owners; do not restate their rules
in this router. After the owner decides what should change, use TeaCSS references
to express and verify the result. Review requests produce findings only unless
the user also asks for implementation.
If an owning skill is unavailable, say that its domain was not reviewed and do
not recreate its rules from memory.

## Write utilities

Use this grammar:

```txt
(property:value | keyword)[!](@condition)*
```

- Use colon syntax: `p:4`, never `p-4`.
- Put negatives on the value: `m-t:-2`, never `-m-t:2`.
- Put every condition after the complete utility: `p:4@md`,
  `content:empty@::before`, never `md:p:4`.
- Put importance before conditions: `p:4!@hover`.
- Multiple conditions are AND conditions: `bg-color:red-600@hover@md`.
- Use `[CSS_value]` for arbitrary values and `_` for spaces:
  `w:[calc(100%_-_1rem)]`.
- Use `$name` or `$name|fallback` for a CSS variable value.
- Keep candidate classes complete and static so source scanning can find
  them. When a class truly cannot appear literally in source (runtime
  composition, CMS content), declare it with `@safelist "<tokens>"` in the
  CSS entry or an `@source`-matched `.css` file instead.
- Bare tokens such as `hstack` form a closed preset vocabulary. Do not invent
  bare aliases or assume a prefix accepts a value without checking its
  property reference.

## Prevent silent failures

A token that matches no rule has no effect. Keep output correct:

1. Before writing an unfamiliar prefix or value, confirm it in the
   [property reference](references/properties/index.md); each file lists the
   exact accepted forms. Do not port a name from another framework — the
   [Tailwind translation table](references/standard.md#translating-tailwind-intent)
   covers common mismatches and false friends.
2. Watch for the highest-frequency traps: `d:flex` not `flex`,
   `z-index:10` not `z:10`, `i-t:0` not `top:0`, `vis:hidden` not
   `visibility:hidden`, `border-width:0` not `border:none`, gradient stops
   are `g-1-color:red-500` never `g-from:red-500`.
3. During development or CI, set `unmatched: "warn"` (`"error"` to fail), or
   pass `--unmatched error` to the CLI. Reports include near-miss suggestions.
   See [tooling](references/tooling.md#unmatched-token-diagnostics).

## Configure an application

Install `teacss`, then separately install the scoped `@teacss/*` adapter and
its host tool. Installing `teacss` alone does not install either build
dependency. Create a CSS entry:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The CSS entry is the application configuration. TeaCSS has no
`teacss.config.*`, no implicit preset, and no `@theme` directive. Use
`@custom` to register theme variables.

## Compose component classes

Normal applications import both runtime helpers from `teacss`:

```ts
import { cn, recipe } from "teacss";

cn("p:2", "p:4"); // "p:4"

const badge = recipe({
  className: "d:inline-flex p:2",
  variants: {
    tone: {
      info: "bg-color:blue-100 text-color:blue-900",
    },
  },
});
```

`cn` merges compatible TeaCSS conflicts but does not validate values.

When a static utility fragment repeats, declare an application shortcut in the
CSS entry or an `@source`-matched `.css` file:

```css
@shortcut card-surface "bg-color:gray-150 border-width:1 border-color:gray-500 rd:4x";
```

Then write the bare name (`card-surface`) wherever the fragment applies;
conditions attach to the whole shortcut (`card-surface@md`). Choose by
shape: `recipe` for a typed variant API owned by one component, `@shortcut`
for a shared static fragment used across components, plain utilities for
one-off styling. See [shortcuts](references/syntax.md#shortcuts).

## Development references

- Core: [setup](references/setup.md), [syntax](references/syntax.md),
  [conditions](references/conditions.md),
  [Standard preset](references/standard.md), and the verified
  [property reference](references/properties/index.md)
- UI implementation: [visual composition](references/composition.md),
  [runtime classes](references/classes.md),
  [optional presets](references/presets.md),
  [design translation](references/design.md), and
  [patterns](references/patterns.md)
- Tooling: [build integrations](references/integrations.md) and
  [VS Code, inspector, and troubleshooting](references/tooling.md)
- Extension authors:
  [custom mergers and reciper integrations](references/integration-authors.md)
