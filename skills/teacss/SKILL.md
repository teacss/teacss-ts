---
name: teacss
description: "Use TeaCSS in application or integration code: install and configure build integrations, write colon-syntax utilities and suffix conditions, look up Standard prefixes and values, use cn/dr recipes, author custom definers, configure editor tooling, icons, or articles, and translate Tailwind classes. Use whenever a task reads or writes TeaCSS classes, CSS entries, or TeaCSS package APIs."
---

# TeaCSS

TeaCSS favors predictable, CSS-shaped utilities over short private aliases.

## Working Method

1. Start with the primary reference for the task from the map below, then
   follow only links required by that task.
2. For a Standard utility, confirm the exact prefix, accepted value families,
   and safe named spellings in one focused property file. From this skill
   directory, search directly:

   ```sh
   rg --files references/standard | rg '/border-radius\.md$'
   rg -l --glob '!**/index.md' --fixed-strings '`radius:`' references/standard
   ```

   Use a category index only to explore a CSS area or learn cross-property
   composition. Do not load the complete Standard tree.
3. Keep every candidate utility as a complete static token so source scanning
   can discover it.
4. Check the active CSS entry before assuming a preset, source glob, theme
   value, or mode exists.

## Core Contract

- Write `(property:value | keyword)[!](@condition)*`.
- Use colon syntax: `p:4`, `bg-color:red-500`, `m:-2`; never `p-4`.
- Put negatives on the value: `m:-4`, not `-m:4`.
- Put conditions after the complete utility: `p:4@hover`,
  `content:empty@::before`; never `hover:p:4`.
- Treat multiple conditions as ordered AND conditions.
- Put declaration importance before conditions: `bg-color:red-500!@hover`.
- Use `$name` and `$name|fallback` for value-side CSS variables.
- Treat `{decl;decl}@condition` as local expansion; the group emits no CSS.
- Treat bare tokens as a closed preset-owned vocabulary.
- Never infer that two prefixes accept the same values. Check the focused
  property reference.
- Configure applications through the CSS entry with `@preset`, `@source`,
  optional `@custom`, and `@teacss`; do not create `teacss.config.*` or use
  an unsupported `@theme` directive.
- Import `cn` and `dr` from `teacss` in normal applications. `dr` is short for
  `defineRecipe`; recipe refers only to typed runtime composition created by a
  definer.

## Reference Map

### Start and integrate

- First Vite app and CSS entry: [getting started](references/getting-started.md)
- Astro, Rsbuild, Bun, PostCSS, CLI, icons, or inspector:
  [integrations](references/integrations.md)
- VS Code and language tooling: [editor tooling](references/editor-tooling.md)

### Write utilities

- Token grammar, values, grouping, directives, `@apply`, and layers:
  [syntax](references/syntax.md)
- States, relations, selectors, media, at-rules, or negation:
  [conditions](references/conditions.md)
- Viewport and container widths: [responsive design](references/responsive.md)
- Exact Standard property or prefix: [property index](references/standard/index.md)
- Shared Standard values and Tailwind translation:
  [Standard preset](references/standard-preset.md)
- Colors and semantic steps: [palette](references/palette.md)
- Bare utilities such as `hstack`, `truncate`, and `skeleton`:
  [Standard shortcuts](references/standard-shortcuts.md)
- Gradient composition: [gradients](references/standard/gradients/index.md)
- Long-form semantic HTML: [articles](references/articles-preset.md)

### Compose runtime classes

- Application `cn`, `dr`, variants, named styles, and extension:
  [runtime classes](references/classes.md)
- Custom merger or integration-owned `createDefiner`:
  [custom definers](references/custom-definers.md)

### Explain or audit

- Design principles and public terminology: [concepts](references/concepts.md)
- Provided, planned, and unsupported W3C properties:
  [coverage](references/coverage.md)
