# CLAUDE.md — TeaCSS

TeaCSS is a Bun-workspace atomic-CSS engine (a UnoCSS-style superset) split across small, single-purpose packages. Keep changes minimal, correct, and consistent with the language design. Prefer explicit rules over clever shortcuts.

## Gotchas (read first)

- **Syntax uses a colon, not a dash.** `presetStandard` generates `p:4`, `pt:2`, `m:2` — **not** dash-style `p-4`. Rule matchers look like `/^p(...)?:([^-].*)$/`. Don't assume dash-style class names when writing rules, tests, or examples.
- **Tests run on `bun:test`, not vitest.** Import from `"bun:test"`. Use `expect().toEqual()` (the chai-style `.eql` does not exist). `toMatchSnapshot` / `toMatchInlineSnapshot` are supported.
- Anything ported from UnoCSS (configs, class names, helpers) must be adapted to TeaCSS's syntax and CLI behavior before it will pass.

## Priorities

1. correctness
2. syntax consistency
3. predictable behavior
4. low mental overhead
5. maintainable package boundaries

## Repository shape

Bun workspace; each package lives in `packages/*` with its own `package.json`, `src/`, and (where present) `tests/`.

- `core` — engine: parsing, variants, generation, shared utils (`src/utils/`)
- `preset-standard` — the default ruleset/preset (`presetStandard()`); where utility rules are defined
- `preset-icons` — icon preset
- `shared` — cross-package helpers (hashing, content scanning, sort-rules, match-positions)
- `rule-helpers`, `rule-testers` — authoring/testing helpers for rules
- `cli` — CLI entrypoints
- `postcss`, `transformer-directives` — PostCSS plugin and `@apply`/directive transformer
- `autocomplete`, `language-server`, `config` — editor tooling and config loading

Root: `teacss.config.ts` (uses `presetStandard`, scans `stories/`), `postcss.config.ts`, Nx release (`nx.json`), Biome (`biome.json`), TypeScript (`tsconfig.json`). Example: `examples/index.tsx`.

Keep package-local work local unless a cross-package change is required. Cross-package deps use `workspace:*`; shared third-party versions use `catalog:` referencing the root `catalog` in `package.json`.

## Working rules

- Inspect the relevant files before editing.
- Make the smallest correct change. Avoid unrelated refactors, broad renames, and speculative redesign.
- Do not silently change public syntax or language behavior.
- Do not add dependencies unless the existing platform or repo code cannot reasonably handle the task. New shared deps go through the root `catalog`.
- If the request touches syntax or semantics, favor rules that are easy to explain and predictable from the source text.

## Architecture

Keep concerns separated where practical:

- **parsing**: source → structure
- **normalization / transformation**: language rules and canonicalization
- **generation**: emitted output
- **tooling**: CLI, transformers, editor integration

Do not push output-specific assumptions deep into parsing unless the task clearly requires it.

## Testing and verification

Tests live in `packages/*/tests/*.test.ts` and run with `bun:test`.

- `bun test` — run everything
- `bun test packages/<name>` — scope to one package
- `bun test:rules` — preset-standard rules
- `bun run build` / `bun run start` (Storybook on :3000) / `bun run release`

For behavior changes, add or update targeted tests near the code. When asserting non-obvious output (hashes, matched positions, generated CSS), compute the real value first rather than guessing. If you cannot run verification, say so explicitly.

## Release

Release behavior is configured in `nx.json` and invoked from root `package.json` scripts. Do not change release defaults or versioning flow unless the task is explicitly about release.

## Done

A task is done when the requested change is implemented, scope stayed controlled, relevant verification was performed (or its limits stated), and the final summary explains what changed and how it was checked.
