# Maintaining This Repository

Operational detail kept out of `AGENTS.md`: how to organize docs and verify a change before submitting.

## Documentation conventions

- `docs/**` is classified by kind: `knowledge/` (background, rationale, reference), `memory/` (durable rules), `proposals/v00-teacss.md` (the single current design/status record), `specs/` (executable behavior contracts), and `guides/` (this folder). Put new material in the matching folder.
- Filenames: ASCII lowercase kebab-case — Chinese is fine in content, not in filenames.
- **Current state**: keep only `docs/proposals/v00-teacss.md`; update it when implemented behavior changes and rely on Git for proposal history. **Specs**: use `v<NN>.<seq>-<slug>.md` as a stable identity for an approved behavior contract; after implementation, update v00 and remove the completed spec. Status/priority live in the body and the folder's `index.md`, not the filename.
- Every folder has an `index.md` (preferred over `README.md`). When adding, moving, or removing a doc, update that `index.md` in the same change and fix any links broken by the move.

## Verify before submitting

Run the narrowest useful set:

- **Release-style coverage** — `bun run verify` is the local and Nx release gate. It runs the dependency audit, lint, typecheck, dependency-ordered build, packaging checks, example builds, and the root `bun run test` command. The root Bun test discovery already includes standard-preset rule tests, so the gate does not run them twice.
- **Behavior changes** — start with the affected test file or `bun run test:rules` for the standard preset; add `bun run build` / `bun run typecheck` when types or build wiring change. Finish with `bun run verify`. Add targeted tests near the code with real expected output (hashes, matched positions, generated CSS), not guesses.
- **Test gate** — `bun test` first runs `scripts/check-tests.mjs`, which fails if any package has no `*.test.ts`, no assertions (no `expect(` / `assert*(`), only skipped/`todo` tests, or a committed `.only`. The `cli`/`vscode` smokes target built artifacts, so run `bun run build` first to exercise (not skip) them.
- **Docs-only changes** — every relative `.md` link resolves (resolve `./` against the file's own directory), and each `index.md` lists exactly its files.
- **TeaCSS skill** — the whole `skills/` tree is an independently published
  external-user guide. Its Markdown and MDX files must not link outside that
  tree or require repository files, Storybook, source code, or maintenance
  commands to explain public usage; summarize required knowledge inside the
  published files. Keep task-oriented references aligned with public APIs.
  Standard property files are focused, hand-authored references;
  `bun run gen:skill` refreshes only their flat prefix index, and
  `bun run check:generated` rejects a stale index.

The dependency audit does not use advisory-wide `--ignore` flags. Its local
policy in `scripts/audit-dependencies.mjs` permits only the reviewed
`brace-expansion` versions and exact dependency paths for
`GHSA-3jxr-9vmj-r5cp` and `GHSA-mh99-v99m-4gvg`; a new path or vulnerable
version fails verification. Nx 23.1.0 pins the affected 5.0.6 release, while
legacy Minimatch/Glob paths require the 1.x line and the newer advisory has no
patched 1.x release. Do not replace these allowances with a root
`brace-expansion` override: Bun supports only top-level overrides, which would
force 5.x into those legacy consumers. Remove an exact allowance as soon as
its upstream path can resolve a compatible patched release.

If you can't run verification, say so explicitly.

## Continuous verification

GitHub Actions runs the same `bun run verify` gate for every pull request and
every push to `master`. The workflow uses Node.js 22.12.0, Bun 1.3.14, and
`bun install --frozen-lockfile` so its toolchain and dependency graph are
repeatable. Keep those versions aligned with the supported package engines and
the repository's Bun type dependency when updating the toolchain.

Dependabot checks the Bun workspace and GitHub Actions dependencies weekly.
Dependency pull requests must pass the complete verification workflow before
merge.

The Bun updater intentionally ignores the `typescript` and `typescript-7`
aliases. It cannot resolve the aliased TypeScript 7 package correctly and must
not replace the TypeScript 6 compiler-API dependency with TypeScript 7. Review
and update both lines manually under the transition rules below.

## Publishing to npmjs

All versioned workspace manifests use the root manifest version. Before a
release, update them together; `bun run verify` checks that the release
configuration remains valid.

Authenticate once with npmjs before publishing. Keep the credential in your
user-level npm configuration or secret manager, never in this repository:

```bash
npm login --registry=https://registry.npmjs.org/
```

Preview the complete release without publishing:

```bash
bun run release --dry-run
```

Publish the current manifest version with one command:

```bash
bun run release
```

The command verifies the npmjs identity, normalizes published executables to
mode `0755`, runs the full `verify` gate, and then uses Nx to publish every
public package to `https://registry.npmjs.org/` with the `latest` tag. Nx
follows workspace dependency order; Bun replaces `workspace:*` dependencies
with the matching package version while packing. Private workspaces such as
`@teacss/vscode` are not published.

If publishing stops after only some packages reach npm, do not rerun the full
command blindly. Follow
[Recovering a Partial npm Release](npm-release-recovery.md) to inventory the
registry and publish only the missing projects from the exact release commit.

## TypeScript 7 transition

The root workspace intentionally installs two TypeScript lines side by side:

- `typescript-7` aliases TypeScript 7; `bun run typecheck` invokes that alias's
  compiler explicitly.
- `typescript` keeps TypeScript 6 available for tools that still import the
  legacy JavaScript compiler API, such as `createProgram`.

Do not replace the TypeScript 6 alias with a plain 7.x `typescript` dependency
until every programmatic consumer supports the TypeScript 7 API. Keep the CLI
and library roles explicit when updating either version.

Every workspace package declares its internal dependencies in `package.json`,
so Nx source-file dependency analysis is disabled in `nx.json`. Keep that
setting disabled while the TypeScript 7 CLI and TypeScript 6 API share the same
Bun install; package-manifest analysis still builds the workspace graph.

## Docs site (Cloudflare Pages)

`bun run docs:build` uses the Nx workspace graph to build the Storybook integration and its dependencies, refreshes and audits the generated gallery data, then builds the Storybook site (`storybook-static/`). Run it locally for documentation or gallery changes. The deploy itself runs on Cloudflare Pages, configured in the dashboard, not this repo. A red Pages check that a local `docs:build` doesn't reproduce is a build-config issue, not a code regression.

`bun run docs:start` builds the same dependency subgraph and starts Storybook on port 3000. Storybook's exact-port mode exits instead of selecting a different port when 3000 is already occupied. Both that dependency build and a successful root `bun run build` refresh the root CSS entry after every package `dist` is available again, so an already-running Storybook recovers from the temporary missing-output window without being restarted.

## Single source of agent rules

`AGENTS.md` is the single source of agent rules; `CLAUDE.md` and other tool entry files stay thin pointers to it. Edit `AGENTS.md` to add or change rules.
