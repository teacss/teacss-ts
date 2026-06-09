# AGENTS.md

## Orientation

- On project start or re-orientation, read `README.md`, then `docs/knowledge/index.md` and `docs/memory/index.md` when they exist.
- Read `skills/llms.md` for the compact TeaCSS contract.
- Read `docs/usage.md` for the implemented syntax guide.
- Read `docs/vocabulary.md` before changing `@teacss/preset-standard` utility rules.
- Read `docs/vocabulary-coverage.md` before updating standard preset coverage tracking.
- Read `docs/proposals/index.md` before changing syntax direction or proposal documents.
- Read `docs/specs/index.md` before changing behavior covered by specs.
- Read `skills/teacss/SKILL.md` before changing package-facing behavior, syntax documentation, CLI documentation, or agent-facing usage.
- If syntax, package API, CLI behavior, config shape, docs entry points, or agent-facing usage changes, inspect whether `README.md`, `docs/**`, `skills/**`, or package-level READMEs should change too.

## Repository Role

This repository is TeaCSS, a Bun workspace for a colon-syntax atomic CSS toolkit.

TeaCSS provides:

- a framework-agnostic core engine in `@teacss/core`;
- a standard utility vocabulary in `@teacss/preset-standard`;
- a CLI in `@teacss/cli`;
- integrations and tooling packages such as PostCSS, language server, autocomplete, transformers, and shared helpers.

## Priorities

1. correctness
2. syntax consistency
3. predictable behavior
4. low mental overhead
5. maintainable package boundaries

Prefer explicit rules over clever shortcuts.

## Repository Shape

- `packages/core`: core TeaCSS implementation and tests.
- `packages/preset-standard`: standard utility vocabulary and rule tests.
- `packages/cli`: CLI entry points, build flow, and tests.
- `packages/postcss`: PostCSS integration.
- `packages/config`, `packages/shared`, `packages/rule-helpers`, `packages/rule-testers`: shared infrastructure.
- `packages/language-server`, `packages/autocomplete`: language tooling.
- `packages/transformer-directives`: source transformer support.
- `stories`: Storybook stories for workspace packages.
- `examples`: small example entry points and experiments.
- `docs`: project documentation, proposals, specs, knowledge, memory, usage, and vocabulary references.
- `skills`: agent-facing TeaCSS instructions and compact contracts.
- root config: Bun workspace, Nx release config, Biome config, TypeScript config.

Keep package-local work local unless a cross-package change is required.

## Working Rules

- Inspect the relevant files before editing.
- Make the smallest correct change.
- Avoid unrelated refactors, broad renames, and speculative redesign.
- Do not silently change public syntax, emitted CSS behavior, package exports, CLI flags, or config shape.
- Do not add dependencies unless the existing platform or repo code cannot reasonably handle the task.
- Document only real behavior, approved proposals, or clearly marked pending decisions.

If the request touches syntax or semantics, favor rules that are easy to explain and predictable from the source text.

## Architecture

Keep concerns separated where practical:

- parsing: source text to token structure;
- condition resolution: token `@` segments to selectors, relations, and at-rules;
- normalization or transformation: language rules and canonicalization;
- rule matching: preset vocabulary to declarations;
- generation: layered emitted CSS;
- tooling: CLI, integrations, editor support, and workspace wiring.

Do not push output-specific assumptions deep into parsing unless the task clearly requires it.

## Documentation Map

- `README.md`: short workspace entry point for humans and AI agents.
- `docs/usage.md`: practical implemented syntax guide.
- `docs/vocabulary.md`: detailed `presetStandard` vocabulary reference.
- `docs/vocabulary-coverage.md`: standard preset coverage tracking.
- `docs/proposals/`: language proposals, direction, tradeoffs, and decisions before or during implementation.
- `docs/specs/`: executable SDD specs with requirements, behavior contracts, verification, and acceptance criteria.
- `docs/knowledge/`: project background, architecture notes, reusable project knowledge, and design rationale.
- `docs/memory/`: durable notes explicitly requested by the user or distilled from `docs/knowledge/`.
- `skills/`: publishable agent-facing instructions and compact usage references.
- `skills/teacss/`: package-specific skill for TeaCSS.

Use lowercase kebab-case filenames under `docs/**`. Under `docs/**`, prefer `index.md` for indexes instead of `README.md`.

## Skills Documentation

- Keep `skills/llms.md` thin: package contract, generation rules, and a reference map.
- Keep `skills/teacss/SKILL.md` concise: frontmatter, core rules, workflow, and navigation.
- Put detailed syntax, package, or CLI documentation in focused reference files when needed.
- Do not invent aliases, utilities, CLI flags, package exports, or config fields that the repository does not actually support.
- Clearly distinguish implemented behavior from proposed behavior.

## Submit Code Workflow

When the user says "提交代码" or asks to submit code:

1. Inspect the scoped diff.
2. Decide whether `README.md`, `docs/**`, `skills/**`, or package-level READMEs must change.
3. Run relevant verification.
4. Package the current changes into a pull request when the workflow supports it, or commit directly only when the user explicitly asks for direct updates.
5. Write all commit messages in English with real-world commit message practice: use a concise imperative subject, include a clear type or scope when useful, and add a short body when the reason or impact is not obvious from the subject.
6. Summarize the branch state and any verification limits.

Report any blocker such as missing GitHub access, CI failure, merge conflict, or unavailable remote permissions.

## Testing And Verification

Use the repository commands when relevant:

- `bun test`
- `bun run test:rules`
- `bun run build`
- `bun run typecheck`
- `bun run start`
- `bun run release`

For behavior changes, prefer targeted tests first and update nearby tests when needed. For documentation-only changes, at least inspect the affected links and command names. If you cannot run verification, say so explicitly.

## Release

Release behavior is configured in `nx.json` and invoked from the root `package.json` scripts. Do not change release defaults or versioning flow unless the task is explicitly about release behavior.

## Done

A task is done when the requested change is implemented, scope stayed controlled, relevant verification was performed or its limits were stated, and the final summary explains what changed and how it was checked.
