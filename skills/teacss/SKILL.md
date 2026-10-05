---
name: teacss
description: "Write, debug, and upgrade TeaCSS projects: utilities, CSS configuration, component recipes, presets, and build integrations."
---

# TeaCSS

Inspect the installed version, CSS entry, presets and markup. Read only relevant
references below; accepted values are prefix-specific.

## Working rules

```txt
(property:value | keyword)[!](@condition)*
```

- Write `property:value` with suffix conditions: `m-t:-2`, `p:4!@hover@md`.
  Conditions are ordered AND operations. Bare names require registered shortcuts;
  Standard supplies none.
- Default to logical properties for text-flow layout; use physical properties for fixed geometry.
  Keep `s/e/u/n` fixed to `inline-start/inline-end/block-start/block-end`.
  Use only supported suffixes; see Standard below.
- Keep complete tokens scan-visible. Use `@safelist` for dynamic candidates,
  `[CSS_value]` for arbitrary values and `$name|fallback` for supported variables.
- Start with `@presets "standard,icons,official"`; remove unused presets explicitly.
  Customize with `@custom`; there is no `teacss.config.*` or `@theme`.
  Install `teacss`, its `@teacss/*` adapter and host tool as dev dependencies.
- **Component colors:** use `primary`, `neutral`, `focused`, `success`, `warning`,
  `failure` or `general` with a step, e.g. `bg-color:primary-200`. Avoid
  background/hover/foreground aliases, component color tokens and fixed colors.
  Select palettes centrally with root `data-css-<role>`; Official owns structure.
- Set `data-css-appearance` and the seven role selections only on `<html>`; descendants inherit.
  Use `data-css-group` and `data-css-peer` for relation context.
  Use `d:none!@!lang-zh` for translations. Language conditions match complete root
  `<html lang>` tags ignoring ASCII case; local `lang` only describes text language.
- Import `cn`, `recipe` and types from application dependency `@teacss/classes`.
  Recipe base styles use `defaults`; callers and compounds retain `className`.
- Reuse CSS through Official shortcuts and Standard rules. Astro and React own
  independent recipes, variants, DOM and controllers; TeaCSS supplies no common recipe.

Debug emitted CSS with `unmatched: "error"` or CLI `--unmatched error` for
known/near-known prefixes; unrelated classes are ignored. `cn` does not validate CSS.

## Read by task

| Task | Reference |
| --- | --- |
| Upgrade to 0.6.6, numbered typography or opt-in commons | [Upgrade checklist](references/upgrading.md) |
| Install, CSS entry, global palette selection and scaling | [Setup](references/setup.md) |
| Token grammar, scanning, grouping, shortcuts, CSS helpers | [Syntax](references/syntax.md) |
| States, responsive behavior, DOM context, root language | [Conditions](references/conditions.md) |
| Directions, color roles, scales, preflight, Tailwind translation | [Standard](references/standard.md) |
| Exact prefix or accepted value | Search the [property index](references/properties/index.md), then read its page |
| Gradients, filters, shadows, transforms, animation, SVG | [Composition](references/composition.md) |
| `cn`, `recipe`, variants, types, extension | [Classes](references/classes.md) |
| Official structures, text/heading scales, icons, prose | [Presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, CLI | [Integrations](references/integrations.md) |
| Diagnostics, editor, inspector | [Tooling](references/tooling.md) |
| Build a recipe library, rule, or adapter | [Integration authors](references/integration-authors.md) |
| Choose styling and compose a component | [Design](references/design.md), then relevant [patterns](references/patterns.md) |
