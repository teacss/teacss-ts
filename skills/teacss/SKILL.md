---
name: teacss
description: Work on TeaCSS syntax, packages, docs, specs, CLI behavior, and agent-facing instructions.
---

# TeaCSS Skill

Use this skill when modifying TeaCSS repository documentation, syntax behavior, package boundaries, preset vocabulary, CLI behavior, or agent-facing usage.

## Core Rules

- Read `README.md` and `AGENTS.md` before changing the repository.
- Read `skills/llms.md` for the compact TeaCSS contract.
- Read `docs/knowledge/usage.md` for implemented syntax.
- Read `docs/knowledge/vocabulary.md` before changing `@teacss/preset-standard` rules.
- Read `docs/proposals/index.md` (and `docs/proposals/v00-teacss.md`, the implemented-feature record) before changing language direction or locked behavior.
- Keep `README.md` as a short entry point; move long references to focused docs.
- Update docs and tests together when public behavior changes.

## Language Rules

- Use colon syntax: `p:4`, `bg-color:red-500`, `m:-2`.
- A token shape is `(property:value | keyword)[!](@cond)*`.
- Put negative values on the value side, such as `m:-4`.
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback, such as `m:$gap|1rem`.
- Do not use `$name,fallback`; comma is no longer the TeaCSS CSS-var fallback separator.
- Use `!` after the value for important output, such as `bg-color:red-500!`.
- Use `@!disabled` for condition negation.
- Treat multiple `@cond` segments as AND conditions.
- Treat grouping `{decl;decl}@cond` as local expansion that emits no CSS by itself.
- Preserve `()` and `[]` literal-region parsing rules.

## Package Boundaries

- `@teacss/core` owns mechanism: parsing, condition resolution, generator, layers, config, and shortcuts.
- `@teacss/preset-standard` owns vocabulary: utilities, values, palette, theme defaults, condition aliases, and preset-specific behavior.
- `@teacss/cli` owns source scanning, CSS output, watch mode, and command-line UX.
- `@teacss/postcss` owns PostCSS plugin integration and placeholder injection.
- Keep package-local changes local unless a cross-package change is required.

## Workflow

1. Identify the affected package, syntax area, or documentation layer.
2. Inspect the nearest source, tests, README, docs, and skill references.
3. Make the smallest correct change.
4. Update docs that describe the changed public behavior.
5. Run targeted verification when possible.
6. Summarize changed files, behavior impact, and verification limits.

## Verification

Use these commands when relevant:

```bash
bun run verify
bun test
bun run test:rules
bun run build
bun run typecheck
```

For documentation-only changes, inspect affected links, file paths, command names, and package names.

## Navigation

- `README.md`: workspace entry point.
- `AGENTS.md`: repository rules for AI agents.
- `docs/knowledge/usage.md`: practical implemented syntax guide.
- `docs/knowledge/vocabulary.md`: standard preset vocabulary reference.
- `docs/proposals/`: proposals, tradeoffs, and the implemented-feature record.
- `docs/knowledge/`: reusable project knowledge.
- `docs/memory/`: durable project decisions.
- `skills/llms.md`: compact TeaCSS contract.

## Project Conclusions

- Treat `docs/proposals/v00-teacss.md`, `docs/knowledge/usage.md`, and `docs/knowledge/vocabulary.md` as the current authority for implemented syntax; package READMEs are useful entry points, but verify examples against the current docs and tests before copying old shorthand.
- Prefer the public `teacss` meta package for app examples and user-facing setup: `teacss/vite`, `teacss/astro`, `teacss/postcss`, `teacss/rsbuild`, `teacss/bun`, `teacss/preset-standard`, and root `teacss` for `cn`.
- App configuration lives in the CSS entry. Use explicit `@preset`, `@source`, optional `@custom`, and `@teacss`; do not introduce `teacss.config.*` or app-local JS rules.
- Vite apps import `virtual:teacss.css`; Astro uses `teacss/astro`, which registers the Vite plugin and injects the virtual stylesheet unless configured otherwise.
- Preserve the pipeline boundary: parse -> condition resolution -> normalization -> rule matching -> generation -> tooling. Keep core vocabulary-free, preset vocabulary-rich, and integrations focused on scanning/transforming/build output.
- Runtime `cn` is a class merger, not a sorter. It preserves input order, merges by semantic conflict footprints, and relies on preset-owned keyword/overlap metadata plus merge plugins for componentized utilities.
- Performance work is measurement-first and byte-stability-first. Static rules are the fastest path, anchored `^prefix:` dynamic rules enter prefix buckets, and fallback dynamic rules are the expensive last resort.
- Storybook vocabulary pages are generated from real rules; when adding or moving preset rules, update the story vocabulary mapping and run `bun run gen:vocab` / `bun test stories/_vocab` when relevant.
