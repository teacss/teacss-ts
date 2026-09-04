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

### Standard developer-experience contracts

Standard vocabulary, autocomplete, and the published property reference share
one executable contract. Keep all four directions green when changing a rule:

- `bun run gen:vocab --check` expands the authored groups in
  `stories/standard/_vocab/categories.ts` and rejects every representative token that
  emits no CSS.
- `scripts/preset-autocomplete.test.mjs` requires every published value prefix
  to return at least one autocomplete result.
- The same autocomplete test rejects every complete suggestion that emits no
  CSS.
- `scripts/teacss-skill-references.test.mjs` extracts every property-reference
  example and requires the Standard generator to match it.

Add a representative value to the authored vocabulary when a new accepted form
needs publication. Add or update rule autocomplete metadata in the same change;
do not maintain a separate allowlist for the contract test.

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

## Dependency updates

The repository does not define a GitHub CI workflow. Run the complete
`bun run verify` gate locally before merging pull requests or pushing
`master`.

Dependabot checks the Bun workspace and GitHub Actions dependencies weekly.
Dependency pull requests must pass the same local verification gate before
merge.

The Bun updater intentionally ignores the `typescript` and `typescript-7`
aliases. It cannot resolve the aliased TypeScript 7 package correctly and must
not replace the TypeScript 6 compiler-API dependency with TypeScript 7. Review
and update both lines manually under the transition rules below.

## Publishing npm packages and the VS Code extension

All versioned workspace manifests use the root manifest version. Before a
release, update them together; `bun run verify` checks that the release
configuration remains valid. The root release publishes the 20 public packages
to npm first, then publishes the private `@teacss/vscode` workspace as
`yiqilaitech.teacss` on the VS Code Marketplace.

Authenticate once with npmjs before publishing. Keep the credential in your
user-level npm configuration or secret manager, never in this repository:

```bash
npm login --registry=https://registry.npmjs.org/
```

Authenticate the Marketplace publisher with the workspace copy of `vsce`.
Use a Marketplace Personal Access Token, never an npm token or a credential
stored in this repository:

```bash
node packages-integrations/vscode/node_modules/@vscode/vsce/vsce login yiqilaitech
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
with the matching package version while packing. Only after Nx succeeds does
the command build `packages-integrations/vscode/teacss.vsix` and upload that
exact artifact to the VS Code Marketplace. `--dry-run` is applied explicitly
to both channels: npm packages and the VSIX are packed, but nothing is
uploaded.

If publishing stops after only some packages reach npm, do not rerun the full
command blindly. Follow
[Recovering a Partial npm Release](npm-release-recovery.md) to inventory the
registry, publish only the missing projects from the exact release commit, and
then publish the extension separately. The Marketplace step is not started
when Nx reports an npm failure.

If all npm packages publish but the Marketplace upload fails, do not rerun the
root release. Check whether `yiqilaitech.teacss` already contains the version,
then retry only `bun run release:vscode` when it is still missing.

## Publishing only to the VS Code Marketplace

The independent command remains available for Marketplace-only previews and
recovery. The workspace manifest keeps the package name `@teacss/vscode`; the
packaging script changes only the isolated staging copy to the unscoped name
required by VS Code.

Preview the complete local flow without authenticating or uploading:

```bash
bun run release:vscode --dry-run
```

Publish the current extension version:

```bash
bun run release:vscode
```

Run `bun run verify` before releasing when the current commit has not already
passed the repository gate. The release command itself stays focused on the
extension: it builds an isolated
`packages-integrations/vscode/teacss.vsix`, confirms that artifact exists, and
uploads that exact file. It does not repeat the full workspace audit, build,
example, and test suite.

Neither release command reads or writes a token itself; `vsce` uses its saved
login or the `VSCE_PAT` environment variable. The root orchestrator keeps
`VSCE_PAT` out of npm, preparation, verification, and Nx commands. The
Marketplace release then removes it from the local build and packaging step,
so only the final upload can receive it. Packaging explicitly accepts the
intentionally omitted repository metadata, so the flow does not pause for an
interactive confirmation. Both `vsce` operations use the workspace copy fixed
by `bun.lock`; the release does not download a different CLI version.

Marketplace versions are immutable. Update the workspace versions before a new
release; this command does not change versions, create a commit, or push Git.
Do not rerun a completed publish for the same version. If the upload fails,
check whether `yiqilaitech.teacss` already shows that version before retrying.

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
