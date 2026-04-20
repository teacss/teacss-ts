# AGENTS.md - TeaCSS

TeaCSS is a small Bun workspace for the core language package and its CLI. Keep changes minimal, correct, and consistent with the language design.

## Priorities

1. correctness
2. syntax consistency
3. predictable behavior
4. low mental overhead
5. maintainable package boundaries

Prefer explicit rules over clever shortcuts.

## Repository Shape

- `packages/core`: core TeaCSS implementation and tests
- `packages/cli`: CLI entrypoints and tests
- `examples/index.tsx`: workspace example using the core package
- root config: Bun workspace, Nx release config, Biome config, TypeScript config

Keep package-local work local unless a cross-package change is required.

## Working Rules

- Inspect the relevant files before editing.
- Make the smallest correct change.
- Avoid unrelated refactors, broad renames, and speculative redesign.
- Do not silently change public syntax or language behavior.
- Do not add dependencies unless the existing platform or repo code cannot reasonably handle the task.

If the request touches syntax or semantics, favor rules that are easy to explain and predictable from the source text.

## Architecture

Keep concerns separated where practical:

- parsing: source to structure
- normalization or transformation: language rules and canonicalization
- generation: emitted output
- tooling: CLI and workspace integration

Do not push output-specific assumptions deep into parsing unless the task clearly requires it.

## Testing And Verification

Use the repository commands when relevant:

- `bun test`
- `bun test:rules`
- `bun run build`
- `bun run start`
- `bun run release`

For behavior changes, prefer targeted tests first and update nearby tests when needed. If you cannot run verification, say so explicitly.

## Release

Release behavior is configured in `nx.json` and invoked from the root `package.json` scripts. Do not change release defaults or versioning flow unless the task is explicitly about release behavior.

## Done

A task is done when the requested change is implemented, scope stayed controlled, relevant verification was performed or its limits were stated, and the final summary explains what changed and how it was checked.