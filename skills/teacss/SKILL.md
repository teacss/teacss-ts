---
name: teacss
description: "Write and debug TeaCSS utilities, CSS configuration, component recipes, presets, and build integrations."
---

# TeaCSS

Inspect the installed version, CSS entry, enabled presets, and target markup.
Read only the references needed for the task. Confirm unfamiliar prefixes and
values before using them; accepted values are prefix-specific.

## Core rules

```txt
(property:value | keyword)[!](@condition)*
```

- Write `p:4`, `m-t:-2`, and `p:4!@hover@md`. Conditions follow the complete
  utility and compose as ordered AND operations.
- Reserve bare names for registered shortcuts. Standard provides
  `property:value` utilities; Official and applications may define shortcuts.
- Use `[CSS_value]` for arbitrary values, `_` for spaces, and `$name` or
  `$name|fallback` for variables, where the prefix accepts them.
- Keep complete tokens visible to scanning; use `@safelist` for dynamic candidates.
- Configure in the CSS entry with `@presets "standard,official"` and `@custom` values.
  There is no `teacss.config.*` or `@theme` directive. Install `teacss`, the
  chosen `@teacss/*` adapter, and its host tool separately.
- Use seven `data-css-<role>` attributes, `data-css-mode`, `data-css-group`, and `data-css-peer`
  for DOM context. Language conditions read root `<html lang>` and compare complete
  tags ignoring ASCII case; `zh`, `zh-CN`, and `zh-Hans` match independently.
- For quick multilingual content, use direct conditions such as
  `d:none!@!lang-zh`; no language shortcut setup is needed.
- Use `cn` to merge classes and `recipe` for variants. Recipe `defaults` supplies
  base styles, `variants` conditional styles, and `defaultVariants` initial choices.

Enable `unmatched: "error"` or CLI `--unmatched error` to diagnose known or
near-known prefixes. Unrelated class names are not checked.
Inspect emitted selectors and declarations when debugging: `cn` merges conflicts
without validating values, and a matched token may target the wrong element.

## References

| Task | Read |
| --- | --- |
| Install or configure the CSS entry | [Setup](references/setup.md) |
| Tokens, scanning, directives, shortcuts | [Syntax](references/syntax.md) |
| States, responsive behavior, DOM context, multilingual content | [Conditions](references/conditions.md) |
| Scales, colors, preflight, Tailwind translation | [Standard](references/standard.md) |
| Exact prefix or accepted value | Search the [property index](references/properties/index.md) for the prefix, then read its page |
| Gradients, filters, shadows, transforms, animation, SVG | [Composition](references/composition.md) |
| `cn`, `recipe`, variants, types, extension | [Classes](references/classes.md) |
| Official components, icons, prose | [Presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, CLI | [Integrations](references/integrations.md) |
| Missing CSS, diagnostics, editor, inspector | [Tooling](references/tooling.md) |
| Build a recipe library, rule, or adapter | [Integration authors](references/integration-authors.md) |
| Apply a design with TeaCSS | [Design](references/design.md) and [component patterns](references/patterns.md) |
