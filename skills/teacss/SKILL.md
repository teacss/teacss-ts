---
name: teacss
description: TeaCSS usage skill. Use when installing, configuring, or using TeaCSS; writing colon-syntax utilities; looking up Standard preset properties or values; choosing Vite, Astro, Rsbuild, Bun, PostCSS, CLI, icon, inspector, runtime cn, recipe, or editor integrations; or working with CSS entry directives, conditions, responsive behavior, palettes, grouping, @apply, shortcuts, and article styling.
---

# TeaCSS

TeaCSS is an LLM-friendly atomic CSS toolkit. Its first principle is
predictability over brevity: write utilities that look like CSS declarations and
make output easy to infer from the token text.

## Stable Rules

- Use colon syntax: `p:4`, `bg-color:red-500`, `m:-2`; never invent dash syntax such as `p-4`.
- Use the token shape `(property:value | keyword)[!](@cond)*`.
- Put conditions after the utility: `p:4@hover` and `content:empty@::before`; never use property-side forms such as `hover:p:4` or `before:content:empty`.
- Put negative values on the value side: `m:-4`, not `-m:4`.
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback.
- Use `!` after the value for important output: `bg-color:red-500!`.
- Treat multiple `@cond` segments as ordered AND conditions. Negate only forms
  listed as representable in the conditions reference.
- Treat `{decl;decl}@cond` as local expansion only. The group itself emits no CSS.
- Treat preset-owned bare tokens as a closed vocabulary. Do not infer bare
  utilities from CSS keywords, values, or output layers.
- Consult the focused Standard property reference before choosing a prefix or
  value family. Value support, negative forms, percentages, arbitrary values,
  variables, and CSS-wide keywords are property- and sometimes prefix-specific.
- Use normal `teacss#cn` and `teacss#dr` for application components. `dr` is
  short for `defineRecipe`; `@teacss/classes` exports `createDefiner({ merge })`
  for integrations and does not export a pre-bound definer.
- Reserve the term recipe for the typed runtime composition created by
  `dr`. Core and preset rules remain utilities; coordinated multi-declaration
  tokens are composite utilities, not recipes.
- Keep app configuration in the CSS entry with `@preset`, `@source`, optional `@custom`, and `@teacss`. Use `@preset "standard"` for the official standard vocabulary, `@preset "articles"` for the fixed semantic-descendant utility, and `@preset "icons"` for official icons. Do not introduce `teacss.config.*`.
- Use `@custom {}` for theme variables and mode overrides. TeaCSS does not provide an `@theme` at-rule.

## Progressive Disclosure

Choose the smallest reference that matches the task. For Standard utilities,
open the Standard index, then one category index, then only the property file
needed. Do not load the complete Standard tree.

| Task | Read |
| --- | --- |
| Understand TeaCSS goals, mental model, and core concepts | [concepts](references/concepts.md) |
| Install TeaCSS and wire the first Vite app | [getting started](references/getting-started.md) |
| Write token grammar, values, grouping, directives, `@apply`, or layers | [syntax](references/syntax.md) |
| Choose or compose suffix conditions | [conditions](references/conditions.md) |
| Use viewport breakpoints, ranges, or containers | [responsive design](references/responsive.md) |
| Choose color families, steps, opacity, or theme modes | [palette](references/palette.md) |
| Check whether a W3C property is provided, planned, or unsupported | [coverage](references/coverage.md) |
| Use `cn`, `dr`, `ClassProp`, `VariantProps`, extension, or `createDefiner` | [classes](references/classes.md) |
| Configure VS Code, language tooling, settings, commands, or troubleshooting | [editor tooling](references/editor-tooling.md) |
| Configure Vite, Astro, Rsbuild, Bun, PostCSS, CLI, icons, or inspector | [integrations](references/integrations.md) |
| Understand shared Standard value grammar or translate Tailwind syntax | [Standard preset](references/standard-preset.md) |
| Find a Standard property, its prefixes, value families, generic forms, status, or browser gate | [Standard property index](references/standard/index.md) |
| Build background, border, mask, or edge gradients | [Standard gradients index](references/standard/gradients/index.md) |
| Use `hstack`, `vstack`, `center`, `inline-center`, `truncate`, or `skeleton` | [Standard shortcuts](references/standard-shortcuts.md) |
| Style semantic long-form content with `article:base` | [articles](references/articles-preset.md) |
