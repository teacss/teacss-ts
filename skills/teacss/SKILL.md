---
name: teacss
description: "Develop interfaces with TeaCSS: configure an application, write utilities and suffix conditions, use Standard values and presets, compose classes with cn and recipe, integrate build tools, and debug editor or generation issues. Use whenever code contains TeaCSS classes, CSS entry directives, virtual:teacss.css, or TeaCSS package APIs."
---

# TeaCSS

TeaCSS uses explicit, CSS-shaped classes so generated code stays predictable.

## Write utilities

Use this grammar:

```txt
(property:value | keyword)[!](@condition)*
```

```html
<button class="d:inline-flex p:4 bg-color:red-500 bg-color:red-600@hover">
  Save
</button>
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

A token that matches no rule emits no CSS and no error; the class simply has
no effect. Three habits keep output correct:

1. Before writing an unfamiliar prefix or value, confirm it in the
   [property reference](references/properties/index.md); each file lists the
   exact accepted forms. Do not port a name from another framework — the
   [Tailwind translation table](references/standard.md#translating-tailwind-intent)
   covers the common utilities whose habitual spelling does not match, and its
   false-friends list covers tokens that match with a different meaning.
2. Watch for the highest-frequency traps: `d:flex` not `flex`,
   `z-index:10` not `z:10`, `i-t:0` not `top:0`, `vis:hidden` not
   `visibility:hidden`, `border-width:0` not `border:none`, gradient stops
   are `g-1-color:red-500` never `g-from:red-500`.
3. Turn on unmatched-token diagnostics while developing or in CI: set
   `unmatched: "warn"` (or `"error"` to fail the build) in the config, or pass
   `--unmatched error` to the CLI. Each report includes near-miss suggestions.
   See [tooling](references/tooling.md#unmatched-token-diagnostics).

## Configure an application

Install `teacss`, then separately install the scoped `@teacss/*` adapter and
its host tool for the active build, and create a CSS entry.
Installing `teacss` alone does not install either build dependency.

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

`cn` merges compatible TeaCSS conflicts but does not validate values. In
TeaCSS, `recipe` creates runtime class recipes.

When the same utility fragment repeats across elements, declare it once as
an application shortcut instead of copying the string — in the CSS entry,
or in any `.css` file matched by `@source`:

```css
@shortcut card-surface "bg-color:gray-150 border-width:1 border-color:gray-500 rd:4x";
```

Then write the bare name (`card-surface`) wherever the fragment applies;
conditions attach to the whole shortcut (`card-surface@md`). Choose by
shape: `recipe` for a typed variant API owned by one component, `@shortcut`
for a shared static fragment used across components, plain utilities for
one-off styling. See [shortcuts](references/syntax.md#shortcuts).

## Development references

- Initial setup and CSS entry: [setup](references/setup.md)
- Token grammar, values, grouping, directives, and scanning:
  [syntax](references/syntax.md)
- States, selectors, media, viewport, and container queries:
  [conditions](references/conditions.md)
- Standard scales, directions, colors, shortcuts, and resets:
  [Standard preset](references/standard.md)
- Verified utility prefixes, value forms, and safe examples:
  [property reference](references/properties/index.md)
- Gradients, filters, shadows, transforms, animation, overflow, and SVG:
  [composition](references/composition.md)
- `cn`, `recipe`, variants, named classes, compounds, types, and extension:
  [runtime classes](references/classes.md)
- Icons and long-form articles: [optional presets](references/presets.md)
- Astro, Rsbuild, Bun, PostCSS, and CLI:
  [build integrations](references/integrations.md)
- VS Code, inspector, and troubleshooting: [tooling](references/tooling.md)
- Custom merger or reciper authors: [integration authors](references/integration-authors.md)
- Color roles, type, elevation, layout, motion, and accessible interaction:
  [design decisions](references/design.md)
- Button, field, card, dialog, menu, and table blueprints:
  [patterns](references/patterns.md)
