# Contributing

Use this reference when changing the TeaCSS repository, reviewing work, updating
docs, or preparing a commit.

## Orientation

Read in this order when the task touches repository behavior:

1. `AGENTS.md`
2. `README.md`
3. `skills/llms.md`
4. Relevant reference in `skills/teacss/references/`
5. Nearby source, tests, package README, docs, and Storybook files

Before changing preset rules, read `docs/knowledge/vocabulary.md`.
Before changing language direction or syntax, read `docs/proposals/v00-teacss.md`.

## Change Discipline

- Make the smallest correct change.
- Do not silently change public syntax, emitted CSS, package exports, CLI flags,
  config shape, or docs entry points.
- Keep package-local changes local unless a cross-package change is required.
- Do not add dependencies unless the existing platform cannot reasonably solve
  the problem.
- Keep README short; place detailed usage in `docs/knowledge`, durable rules in
  `docs/memory`, proposals in `docs/proposals`, and agent usage in `skills/`.

## Documentation Updates

Update docs when public behavior changes:

| Change | Update |
| --- | --- |
| Implemented syntax or user-facing behavior | `docs/knowledge/usage.md` |
| Standard preset utility vocabulary | `docs/knowledge/vocabulary.md` and Storybook demos |
| Language direction, accepted tradeoffs, implemented feature record | `docs/proposals/v00-teacss.md` |
| Agent-facing rules | `skills/llms.md` and `skills/teacss/` |
| Package public entry points | package README and exports/tests |

Do not invent aliases, utilities, flags, exports, or config fields in docs.

## Tests And Verification

Common commands:

```sh
bun run lint:check
bun run typecheck
bun run build
bun run test
bun run test:rules
bun run verify
```

`bun run verify` runs lint, typecheck, build, packaging checks, example builds,
the full test suite, and standard preset rule tests.

Before committing, run `bun run test` and `bun run verify` unless the user has
explicitly narrowed the verification scope and the limitation is reported.

## Generated Data

Use generated checks rather than manual edits when possible:

```sh
bun run gen:vocab
bun run gen:syntax
bun run check:generated
```

Do not hand-edit generated JSON unless the generator itself is being changed and
the generated output is intentionally updated.

## Adding Or Changing A Rule

1. Locate the rule family under `packages-presets/preset-standard/src/rules/`.
2. Add a focused `bun:test` test with exact expected CSS output.
3. Check conflict and merge behavior when the utility overlaps another property.
4. Update vocabulary docs and Storybook examples.
5. Regenerate vocabulary if generated data changed.
6. Run targeted tests, then the broader verification gate before submitting.

## Storybook Demo Work

- Keep visual demos inside or adjacent to their matching property reference.
- Preserve all defined classes when changing presentation.
- Use `_shared` components for reusable demo patterns.
- Verify rendered demo class tokens with `bun run scripts/check-demo-classes.mjs`
  or `bun run test`.

## Skill Maintenance

When editing this skill:

```sh
python /Users/billgo/.codex/skills/.system/skill-creator/scripts/quick_validate.py skills/teacss
bun run lint:check
```

Inspect Markdown links and examples manually. If a reference duplicates a project
doc too closely, keep the skill concise and point at the source-of-truth file
instead.
