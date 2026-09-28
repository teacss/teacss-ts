---
name: teacss
description: "Write, debug, and upgrade TeaCSS projects: utilities, CSS configuration, component recipes, presets, and build integrations."
---

# TeaCSS

Inspect the installed version, CSS entry, enabled presets, and target markup.
Read only the references needed below. Check unfamiliar prefixes and values in
the property reference; accepted values are prefix-specific.

## Working rules

```txt
(property:value | keyword)[!](@condition)*
```

- Write `property:value` with suffix conditions: `m-t:-2`, `p:4!@hover@md`.
  Conditions compose as ordered AND operations. Bare names belong only to
  registered shortcuts; Standard supplies none.
- Default to logical properties for text-flow layout; use physical properties for fixed geometry.
  Keep `s/e/u/n` fixed to `inline-start/inline-end/block-start/block-end`.
  Use only supported suffixes; see Standard below.
- Keep complete tokens visible to scanning. Use `@safelist` for dynamic
  candidates, `[CSS_value]` for arbitrary values, and `$name|fallback` for
  variables where the prefix supports them.
- Start the CSS entry with `@presets "standard,icons,official"`. This is the
  recommended set; presets are explicit, and unused ones can be removed.
  Use `@custom` when changing theme values.
  There is no `teacss.config.*` or `@theme`. Install `teacss`, the chosen
  `@teacss/*` adapter, and its host tool as development dependencies.
- **Component colors:** use `primary`, `neutral`, `focused`, `success`, `warning`,
  `failure`, or `general` plus a palette step, such as `bg-color:primary-200`.
  Do not introduce background/hover/foreground aliases, component color tokens,
  or fixed colors. Choose palettes centrally and switch root
  `data-css-<role>` attributes; Official supplies structure without color aliases.
- Set `data-css-scheme` and the seven role selections only on `<html>`; descendants inherit.
  Use `data-css-group` and `data-css-peer` for relation context.
  For quick translations, write `d:none!@!lang-zh` directly. Language conditions
  match complete root `<html lang>` tags ignoring ASCII case; local `lang`
  describes text language and does not switch TeaCSS conditions.
- Import `cn`, `recipe`, and their types from the application dependency
  `@teacss/classes`. Recipe definitions use
  `defaults` for base styles. Caller overrides and compound outputs retain
  `className`.

To debug missing styles, inspect emitted selectors and declarations. Enable
`unmatched: "error"` or CLI `--unmatched error` for known/near-known prefixes;
unrelated classes are ignored. `cn` resolves conflicts without validating CSS.

## Read by task

| Task | Reference |
| --- | --- |
| Upgrade an existing application to 0.6.2 | [Upgrade checklist](references/upgrading.md) |
| Install, CSS entry, global palette selection and scaling | [Setup](references/setup.md) |
| Token grammar, scanning, grouping, shortcuts, CSS helpers | [Syntax](references/syntax.md) |
| States, responsive behavior, DOM context, root language | [Conditions](references/conditions.md) |
| Directions, color roles, scales, preflight, Tailwind translation | [Standard](references/standard.md) |
| Exact prefix or accepted value | Search the [property index](references/properties/index.md), then read its page |
| Gradients, filters, shadows, transforms, animation, SVG | [Composition](references/composition.md) |
| `cn`, `recipe`, variants, types, extension | [Classes](references/classes.md) |
| Official structures, icons, prose | [Presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, CLI | [Integrations](references/integrations.md) |
| Diagnostics, editor, inspector | [Tooling](references/tooling.md) |
| Build a recipe library, rule, or adapter | [Integration authors](references/integration-authors.md) |
| Choose styling and compose a component | [Design](references/design.md), then relevant [patterns](references/patterns.md) |
