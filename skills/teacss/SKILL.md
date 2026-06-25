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

- Use colon syntax: `p:4`, `bg:red-500`, `m:-2`.
- A token shape is `(property:value | keyword)[!](@cond)*`.
- Put negative values on the value side, such as `m:-4`.
- Use `!` after the value for important output, such as `bg:red-500!`.
- Use `@!disabled` for condition negation.
- Treat multiple `@cond` segments as AND conditions.
- Treat grouping `{decl;decl}@cond` as local expansion that emits no CSS by itself.
- Preserve `()` and `[]` literal-region parsing rules.

## Package Boundaries

- `@teacss/core` owns mechanism: parsing, condition resolution, generator, layers, config, shortcuts, and recipes.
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
- `docs/knowledge/vocabulary-coverage.md`: standard preset coverage tracking.
- `docs/proposals/`: proposals, tradeoffs, and the implemented-feature record.
- `docs/knowledge/`: reusable project knowledge.
- `docs/memory/`: durable project decisions.
- `skills/llms.md`: compact TeaCSS contract.
