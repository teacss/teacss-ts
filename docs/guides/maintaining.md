# Maintaining This Repository

Operational detail kept out of `AGENTS.md`. How to edit the docs and verify a change before submitting.

## Documentation conventions

- `docs/**` is classified by kind: `knowledge/` (background, rationale, reference), `memory/` (durable rules), `proposals/` (direction + the implemented-feature record), `specs/` (executable behavior contracts for future behavior), `guides/` (this folder). Put new material in the matching folder.
- Filenames are ASCII lowercase kebab-case. Chinese is fine inside file content; not in filenames.
- **Proposals**: `v<NN>-<slug>.md`, where `<NN>` is the proposal's stable, zero-padded identity (never renumbered). Status lives in the file body and `docs/proposals/index.md`, not the filename.
- **Specs**: `v<NN>.<seq>-<slug>.md`, tracing back to the source proposal `<NN>`. Specs must trace to a proposal.
- Every indexed subdirectory has an `index.md`; prefer `index.md` over `README.md` for indexes under `docs/**`.
- When adding, removing, moving, or renaming a doc, update that folder's `index.md` in the same change, and fix any internal links broken by the move.
- Document only real behavior, approved proposals, or clearly marked pending decisions. Do not invent aliases, utilities, CLI flags, package exports, or config fields the repository does not support.

## Verify before submitting

Run the narrowest useful set for what you touched:

- **Behavior changes:** `bun test`, then `bun run test:rules` for preset-standard rules; `bun run build` and `bun run typecheck` when types or build wiring change.
- **Every package has tests:** `bun test` first runs `scripts/check-tests.mjs`, which fails if any workspace package (`packages-engine/*`, `packages-presets/*`, `packages-integrations/*`) has no `*.test.ts`. A new package must ship with at least one behavioral test. The `cli`/`vscode` smokes target built artifacts, so run `bun run build` first to exercise (not skip) them.
- **Rule/preset changes:** add or update targeted tests near the code; compute real expected output (hashes, matched positions, generated CSS) rather than guessing.
- **Docs-only changes:** confirm every relative `.md` link resolves (resolve `./` against the file's own directory), and that each indexed folder's `index.md` lists exactly its files.

If you cannot run verification, say so explicitly.

## Docs site (Cloudflare Pages)

The docs site is built by `bun run docs:build` (Storybook → `storybook-static/`),
which is green locally. The deploy runs on **Cloudflare Pages**, configured in the
Cloudflare dashboard (build command / env / Node version) — not in this repo. A
red "Cloudflare Pages" check that isn't reproduced by a local `docs:build` is a
dashboard/build-config issue, not a code regression. Consider committing the
build command (a `wrangler`/Pages config or a GitHub Action) so the deploy is
reviewable in-repo.

## Single source of agent rules

`AGENTS.md` is the single source of agent operating rules, shared across AI tools. Tool-specific entry files such as `CLAUDE.md` stay thin pointers to `AGENTS.md` plus tool-specific settings only; never put rules in them. When adding or changing agent rules, edit `AGENTS.md`.
