---
name: teacss
description: Complete TeaCSS project skill. Use when installing, configuring, using, documenting, testing, or modifying TeaCSS; writing colon-syntax utilities; choosing Vite, Astro, Rsbuild, Bun, PostCSS, CLI, or editor integrations; working with preset-standard rules, CSS entry directives, class merging, Storybook vocabulary pages, or repository internals.
---

# TeaCSS

TeaCSS is an LLM-friendly atomic CSS toolkit. Its first principle is
predictability over brevity: write utilities that look like CSS declarations and
make output easy to infer from the token text.

## Hard Rules

- Use colon syntax: `p:4`, `bg-color:red-500`, `m:-2`; never invent dash syntax such as `p-4`.
- Use the token shape `(property:value | keyword)[!](@cond)*`.
- Put negative values on the value side: `m:-4`, not `-m:4`.
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback. Do not use `$name,fallback`.
- Use `!` after the value for important output: `bg-color:red-500!`.
- Use `@!disabled` for condition negation; multiple `@cond` segments are AND conditions.
- Treat `{decl;decl}@cond` as local expansion only. The group itself emits no CSS.
- Keep app configuration in the CSS entry with `@preset`, `@source`, optional `@custom`, and `@teacss`. Do not introduce `teacss.config.*`.
- Use `@custom {}` for theme variables and mode overrides. TeaCSS does not provide an `@theme` at-rule.
- Document only behavior that is implemented, tested, or explicitly marked as proposal or pending.

## Start Here

1. If working inside the TeaCSS repository, read `AGENTS.md`, `README.md`, and `skills/llms.md` first.
2. Choose the smallest reference that matches the task. Do not load every reference by default.
3. Inspect nearby source, tests, and docs before changing syntax, emitted CSS, package APIs, CLI flags, config shape, or agent-facing usage.
4. Keep public behavior, docs, Storybook examples, generated vocabulary, and tests aligned.

## Reference Map

| Task | Read |
| --- | --- |
| Install TeaCSS, wire a new app, or explain the first working setup | [getting-started](references/getting-started.md) |
| Write or explain TeaCSS utility syntax, conditions, values, grouping, theme variables, or `@apply` | [syntax](references/syntax.md) |
| Choose standard preset utilities, translate Tailwind classes, or change preset vocabulary | [standard-preset](references/standard-preset.md) |
| Configure Vite, Astro, Rsbuild, Bun, PostCSS, CLI, icons, inspector, `cn`, VS Code, or language-server usage | [integrations](references/integrations.md) |
| Modify core, config loading, generators, runtime, language service, package exports, or repository architecture | [internals](references/internals.md) |
| Add or review repository changes, generated docs, Storybook demos, tests, lint, build, or release hygiene | [contributing](references/contributing.md) |

## Source Of Truth

- `docs/proposals/v00-teacss.md`: implemented language and design record.
- `docs/knowledge/usage.md`: practical implemented syntax guide.
- `docs/knowledge/vocabulary.md`: standard preset utility reference.
- `docs/knowledge/tailwind-to-teacss.md`: Tailwind v4 to TeaCSS mappings.
- `docs/memory/language-contract.md`: concise durable language contract.
- `packages-*/**/README.md`: package-level public entry points.
- `stories/`: Storybook demos and vocabulary gallery.

## Verification

- For repository changes, prefer `bun run verify` when time allows.
- Before committing, run at least `bun run test` and `bun run verify` unless the user explicitly narrows verification and you report the limitation.
- For preset behavior changes, also run targeted rule tests such as `bun run test:rules` and update or regenerate vocabulary when relevant.
- For documentation-only skill changes, validate the skill folder and inspect links, command names, import paths, and examples.
