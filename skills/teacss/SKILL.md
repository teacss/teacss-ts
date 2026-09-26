---
name: teacss
description: "Write and debug TeaCSS utilities, CSS configuration, component recipes, presets, and build integrations; migrate existing applications with version-checked upgrade steps."
---

# TeaCSS

Inspect the installed version, CSS entry, enabled presets, and target markup.
Read only the references needed below. Check unfamiliar prefixes and values in
the property reference; accepted values are prefix-specific.

**Upgrading from 0.5.2:** read the [upgrade guide](references/upgrading.md) first.
Verify the actual target artifact and exports before editing. Source history
contains different contracts labelled 0.6.0; the fixed Classes engine is a
post-0.6.0 breaking migration, not an automatic consequence of installing 0.6.0.
Do not infer npm publication or compatibility from the repository version.

## Working rules

These rules describe the current source contract. For an older installed or
exact-version target, use the upgrade guide's capability checks before adopting
new directives, role palettes, runtime imports or recipe fields.

```txt
(property:value | keyword)[!](@condition)*
```

- Write `property:value` with suffix conditions: `m-t:-2`, `p:4!@hover@md`.
  Conditions compose as ordered AND operations. Bare names belong only to
  registered shortcuts; Standard supplies none.
- Keep complete tokens visible to scanning. Use `@safelist` for dynamic
  candidates, `[CSS_value]` for arbitrary values, and `$name|fallback` for
  variables where the prefix supports them.
- Configure the CSS entry with `@presets "standard,official"` and `@custom`.
  There is no `teacss.config.*` or `@theme`. Install `teacss`, the chosen
  `@teacss/*` adapter, and its host tool as development dependencies.
- **Component colors:** use `primary`, `neutral`, `focused`, `success`, `warning`,
  `failure`, or `general` plus a palette step, such as `bg-color:primary-200`.
  Do not introduce background/hover/foreground aliases, component color tokens,
  or fixed colors. Choose palettes centrally and switch root
  `data-css-<role>` attributes; Official supplies structure without color aliases.
- Use `data-css-mode`, `data-css-group`, and `data-css-peer` for DOM context.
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
For migrations, also search retired tokens and inspect actual CSS/UI output;
a clean build or retained token in `cn` is not proof of compatibility.

## Read by task

| Task | Reference |
| --- | --- |
| Upgrade 0.5.2 to a verified 0.6.0 artifact, or distinguish current-source changes | [Upgrade guide: target checks, before/after examples, scans and verification](references/upgrading.md) |
| Install, CSS entry, palette selection, region inheritance | [Setup](references/setup.md) |
| Token grammar, scanning, grouping, shortcuts, CSS helpers | [Syntax](references/syntax.md) |
| States, responsive behavior, DOM context, root language | [Conditions](references/conditions.md) |
| Seven color roles, palette steps, scales, preflight, Tailwind translation | [Standard](references/standard.md) |
| Exact prefix or accepted value | Search the [property index](references/properties/index.md), then read its page |
| Gradients, filters, shadows, transforms, animation, SVG | [Composition](references/composition.md) |
| `cn`, `recipe`, variants, types, extension | [Classes](references/classes.md) |
| Official structures, icons, prose | [Presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, CLI | [Integrations](references/integrations.md) |
| Diagnostics, editor, inspector | [Tooling](references/tooling.md) |
| Build a recipe library, rule, or adapter | [Integration authors](references/integration-authors.md) |
| Choose styling and compose a component | [Design](references/design.md), then relevant [patterns](references/patterns.md) |
