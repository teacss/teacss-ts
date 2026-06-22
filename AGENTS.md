# AGENTS.md

## Orientation

- On project start or re-orientation, read `README.md`, then `docs/knowledge/index.md` and `docs/memory/index.md` when they exist.
- Read `skills/llms.md` for the compact TeaCSS contract.
- Read `docs/knowledge/usage.md` for the implemented syntax guide.
- Read `docs/knowledge/vocabulary.md` before changing `@teacss/preset-standard` utility rules.
- Read `docs/knowledge/vocabulary-coverage.md` before updating standard preset coverage tracking.
- Read `docs/proposals/index.md` (and `docs/proposals/v00-teacss.md`, the implemented-feature record) before changing syntax, behavior, or proposal documents.
- Read `skills/teacss/SKILL.md` before changing package-facing behavior, syntax documentation, CLI documentation, or agent-facing usage.
- If syntax, package API, CLI behavior, config shape, docs entry points, or agent-facing usage changes, inspect whether `README.md`, `docs/**`, `skills/**`, or package-level READMEs should change too.

## Gotchas (read first)

- **Syntax uses a colon, not a dash.** `presetStandard` generates `p:4`, `pt:2`, `m:2` — **not** dash-style `p-4`. Rule matchers look like `/^p(...)?:([^-].*)$/`. Don't assume dash-style class names when writing rules, tests, or examples.
- **Tests run on `bun:test`, not vitest.** Import from `"bun:test"`. Use `expect().toEqual()` (the chai-style `.eql` does not exist). `toMatchSnapshot` / `toMatchInlineSnapshot` are supported.
- Anything ported from another atomic-CSS engine (configs, class names, helpers) must be adapted to TeaCSS's colon syntax and CLI behavior before it will pass.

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

Packages are grouped by role (UnoCSS-style): `packages-engine/*` (mechanism), `packages-presets/*` (vocabulary), `packages-integrations/*` (tooling).

- `packages-engine/core`: core TeaCSS implementation and tests, plus low-level utilities (markers, hash, env, source/skip-code helpers).
- `packages-engine/runtime`: build-pipeline runtime (context, content extraction, transformers, output layering).
- `packages-engine/config`: shared config loading support.
- `packages-engine/autocomplete`: suggestion engine.
- `packages-presets/preset-standard`: standard utility vocabulary and rule tests.
- `packages-presets/preset-icons`: pure-CSS icon utilities.
- `packages-presets/rule-helpers`: helpers for authoring preset rules — value/color parsing, `theme()`/`icon()` resolution, pseudo/variant matchers.
- `packages-integrations/cli`: CLI entry points, build flow, and tests.
- `packages-integrations/postcss`: PostCSS integration.
- `packages-integrations/vite`: Vite plugin (global mode).
- `packages-integrations/astro`: Astro integration (wraps `@teacss/vite`).
- `packages-integrations/directives`: source transformer support.
- `packages-integrations/language-service`: transport-agnostic editor intelligence; `packages-integrations/language-server`: LSP adapter over it; `packages-integrations/vscode`: VS Code extension.
- `stories`: Storybook stories for workspace packages.
- `examples`: small example entry points and experiments.
- `docs`: project documentation — knowledge (incl. usage, vocabulary, catalogs), memory, proposals, specs, and guides.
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
- `docs/knowledge/usage.md`: practical implemented syntax guide.
- `docs/knowledge/vocabulary.md`: detailed `presetStandard` vocabulary reference.
- `docs/knowledge/vocabulary-coverage.md`: standard preset coverage tracking.
- `docs/proposals/`: language proposals, direction, tradeoffs, and the consolidated implemented-feature record (`v00-teacss.md`).
- `docs/specs/`: executable SDD specs (requirements, behavior contracts, verification, acceptance criteria) for future behavior.
- `docs/knowledge/`: project background, architecture notes, reusable project knowledge, and design rationale.
- `docs/memory/`: durable notes explicitly requested by the user or distilled from `docs/knowledge/`.
- `docs/knowledge/catalogs/`: primers for the shared third-party dependencies in the workspace `catalog`.
- `docs/guides/`: detailed operational material (doc-editing conventions, verification workflow) kept out of this file.
- `skills/`: publishable agent-facing instructions and compact usage references.
- `skills/teacss/`: package-specific skill for TeaCSS.

Naming and indexing conventions for `docs/**` (kebab-case, `index.md`, versioned proposal/spec names) live in [`docs/guides/maintaining.md`](docs/guides/maintaining.md).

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
- `bun run docs:start` (Storybook gallery on port `3000`)
- `bun run docs:build` (static Storybook into `storybook-static/`)
- `bun run release`

Every workspace package (`packages-engine/*`, `packages-presets/*`, `packages-integrations/*`) must carry at least one `*.test.ts`: `bun test` first runs a gate (`scripts/check-tests.mjs`) that fails, naming the offenders, if any package has no tests.

For behavior changes, prefer targeted tests first and update nearby tests when needed. For documentation-only changes, at least inspect the affected links and command names. If you cannot run verification, say so explicitly. See [`docs/guides/maintaining.md`](docs/guides/maintaining.md) for the detailed verification workflow.

## Release

Release behavior is configured in `nx.json` and invoked from the root `package.json` scripts. Do not change release defaults or versioning flow unless the task is explicitly about release behavior.

## Done

A task is done when the requested change is implemented, scope stayed controlled, relevant verification was performed or its limits were stated, and the final summary explains what changed and how it was checked.
