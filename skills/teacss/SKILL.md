---
name: teacss
description: TeaCSS usage skill. Use when installing, configuring, or using TeaCSS; writing colon-syntax utilities; choosing Vite, Astro, Rsbuild, Bun, PostCSS, CLI, icon, inspector, runtime cn, or editor integrations; working with preset-standard utilities, CSS entry directives, class merging, conditions, values, grouping, or @apply.
---

# TeaCSS

TeaCSS is an LLM-friendly atomic CSS toolkit. Its first principle is
predictability over brevity: write utilities that look like CSS declarations and
make output easy to infer from the token text.

## Hard Rules

- Use colon syntax: `p:4`, `bg-color:red-500`, `m:-2`; never invent dash syntax such as `p-4`.
- Use the token shape `(property:value | keyword)[!](@cond)*`.
- Put conditions after the utility: `p:4@hover` and `content:empty@::before`; never use property-side forms such as `hover:p:4` or `before:content:empty`.
- Put negative values on the value side: `m:-4`, not `-m:4`.
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback.
- Use `!` after the value for important output: `bg-color:red-500!`.
- Use `@!disabled` for condition negation; multiple `@cond` segments are AND conditions.
- Treat `{decl;decl}@cond` as local expansion only. The group itself emits no CSS.
- Treat runtime `cn` as shape-driven: unsupported values can replace earlier
  tokens, while current-element heading (`reset:h1` through `reset:h6`),
  link/control (`reset:a|button|select|input-text|textarea`), and list
  (`reset:li|ol|ul|menu`) profiles form one opaque family that conflicts only
  with another `reset:*`.
- Use `className` as the only field that adds output classes from either
  `defineVariants()` caller overrides or `compoundVariants` entries. `class` is
  not an output alias. Never declare `class` or `className` as a variant name;
  both are reserved.
- Distinguish the standard preset's foundational reset preflight from
  element-local `reset:*` profiles. The preflight normalizes the universal box
  model and root environments; element profiles are explicit opt-in rules that
  remove selected browser defaults without a generic CSS `all` reset. Use
  `reset:input-text` only for text-like inputs; `reset:input` is unsupported.
  On-demand mode keeps variables referenced by either generated utilities or
  the foundational reset.
- Keep app configuration in the CSS entry with `@preset`, `@source`, optional `@custom`, and `@teacss`. Use `@preset "standard"` for the official standard vocabulary and `@preset "icons"` for official icons. Do not introduce `teacss.config.*`.
- Use `@custom {}` for theme variables and mode overrides. TeaCSS does not provide an `@theme` at-rule.

## Start Here

1. For a first setup or installation answer, read [getting-started](references/getting-started.md).
2. For utility syntax, conditions, values, grouping, theme variables, or directives, read [syntax](references/syntax.md).
3. For standard utility families or Tailwind translation, read [standard-preset](references/standard-preset.md).
4. For framework, build, CLI, icon, inspector, class merging, or editor setup, read [integrations](references/integrations.md).
5. Choose the smallest reference that matches the task. Do not load every reference by default.

## Reference Map

| Task | Read |
| --- | --- |
| Install TeaCSS, wire a new app, or explain the first working setup | [getting-started](references/getting-started.md) |
| Write or explain TeaCSS utility syntax, conditions, values, grouping, theme variables, or `@apply` | [syntax](references/syntax.md) |
| Choose standard preset utilities or translate Tailwind classes | [standard-preset](references/standard-preset.md) |
| Configure Vite, Astro, Rsbuild, Bun, PostCSS, CLI, icons, inspector, `cn`, VS Code, or language-server usage | [integrations](references/integrations.md) |
