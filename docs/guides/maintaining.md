# Maintaining This Repository

Operational detail kept out of `AGENTS.md`: how to organize docs and verify a change before submitting.

## Documentation conventions

- `docs/**` is classified by kind: `knowledge/` (background, rationale, reference), `memory/` (durable rules), `proposals/v00-teacss.md` (the single current design/status record), `specs/` (executable behavior contracts), and `guides/` (this folder). Put new material in the matching folder.
- Filenames: ASCII lowercase kebab-case — Chinese is fine in content, not in filenames.
- **Current state**: keep only `docs/proposals/v00-teacss.md`; update it when implemented behavior changes and rely on Git for proposal history. **Specs**: use `v<NN>.<seq>-<slug>.md` as a stable identity for an approved behavior contract; after implementation, update v00 and remove the completed spec. Status/priority live in the body and the folder's `index.md`, not the filename.
- Every folder has an `index.md` (preferred over `README.md`). When adding, moving, or removing a doc, update that `index.md` in the same change and fix any links broken by the move.

## Verify before submitting

Run the narrowest useful set:

- **Release-style coverage** — `bun run verify` is the shared CI and Nx release gate. It runs the dependency audit, lint, typecheck, Rust formatting/lints/tests, dependency-ordered build, native Node/Bun and host-tarball checks, packaging checks, example builds, and the root `bun run test` command. The npm release workflow adds the all-platform native tarball gate after aggregating its four runner artifacts. The root Bun test discovery already includes standard-preset rule tests, so the gate does not run them twice.
- **Behavior changes** — start with the affected test file or `bun run test:rules` for the standard preset; add `bun run build` / `bun run typecheck` when types or build wiring change. Finish with `bun run verify`. Add targeted tests near the code with real expected output (hashes, matched positions, generated CSS), not guesses.
- **Test gate** — `bun test` first runs `scripts/check-tests.mjs`, which fails if any package has no `*.test.ts`, no assertions (no `expect(` / `assert*(`), only skipped/`todo` tests, or a committed `.only`. The `cli`/`vscode` smokes target built artifacts, so run `bun run build` first to exercise (not skip) them.
- **Docs-only changes** — every relative `.md` link resolves (resolve `./` against the file's own directory), and each `index.md` lists exactly its files.

The dependency audit temporarily ignores only `GHSA-3jxr-9vmj-r5cp` because Nx
23.1.0 pins the affected `brace-expansion` 5.0.6 release. Do not replace it
with a root `brace-expansion` override: the workspace still has legacy
Minimatch/Glob paths that require the 1.x line. Remove the audit exception as
soon as Nx no longer resolves the affected release.

If you can't run verification, say so explicitly.

## Publishing to npmjs

All versioned workspace manifests use the root manifest version. Before a
release, update them together; `bun run verify` checks that the release
configuration remains valid.

The repository's GitHub Actions settings must provide an npm granular access
token as the `NPM_TOKEN` secret. Give it read/write access to the TeaCSS scope
and enable bypass 2FA for non-interactive publishing. The npm identity must be
allowed to publish every public TeaCSS package, including all four
`@teacss/native-*` names. Keep this credential in GitHub secrets, never in the
repository. Locally, authenticate GitHub CLI once so the release command can
dispatch the protected workflow:

```bash
gh auth login
```

Preview the complete release without publishing:

```bash
bun run release --dry-run
```

Publish the current manifest version with one command:

```bash
bun run release
```

Both commands dispatch `.github/workflows/release.yml` from `master`. The
workflow builds macOS arm64/x64, Windows x64 MSVC, and Linux x64 glibc 2.17
native artifacts on matching runners. The release job runs the full `verify`
gate before downloading those artifacts into an isolated directory, then
aggregates them and runs the all-platform tarball gate. Finally, it uses Nx to
publish every public package to `https://registry.npmjs.org/` with the `latest`
tag. `--dry-run` executes the same build and verification pipeline but stops at
Nx's publish preview.

Nx follows workspace dependency order, so the four binary packages publish
before the thin `@teacss/native` loader. Bun replaces `workspace:*` with the
matching `0.3.0` version while packing. npm publication is not transactional;
if a run fails after publishing some platform packages, preserve the artifacts
and rerun the same version instead of replacing published binaries.

### Build every native release artifact locally

The formal release continues to use matching GitHub runners. For a complete
local preflight, an Apple Silicon Mac can cross-compile the same four declared
targets. Install the pinned build tools once:

```bash
brew install llvm lld
cargo install --locked cargo-zigbuild --version 0.23.0
cargo install --locked cargo-xwin --version 0.23.0
```

The command also requires Zig 0.16.0. Then run:

```bash
bun run build:native-release
```

The script removes stale native output, installs the required Rust 1.95.0
targets, builds Core, and produces:

- `packages-engine/native/index.js` and `index.d.ts` for the thin loader;
- one `.node` binary in each of the four `packages-engine/native/npm/*`
  platform packages.

It verifies the Mach-O, ELF, and PE architectures, enforces a maximum Linux
glibc requirement of 2.17, and runs the all-platform native tarball gate. Root
`.node` copies and the temporary `artifacts/` directory are removed after
staging. The first cargo-xwin build downloads Microsoft CRT and Windows SDK
files and requires accepting their license terms.

## TypeScript 7 transition

The root workspace intentionally installs two TypeScript lines side by side:

- `@typescript/native` aliases TypeScript 7 and owns `node_modules/.bin/tsc`, so
  `bun run typecheck` runs the 7.x compiler.
- `typescript` aliases TypeScript 6 for tools that still import the legacy
  JavaScript compiler API, such as `createProgram`.

Do not replace the TypeScript 6 alias with a plain 7.x `typescript` dependency
until every programmatic consumer supports the TypeScript 7 API. Keep the CLI
and library roles explicit when updating either version.

## Docs site (Cloudflare Pages)

`bun run docs:build` builds the Storybook site (`storybook-static/`). CI runs it in parallel with `verify` so gallery-only failures are caught before merging without extending the critical path; the deploy itself runs on Cloudflare Pages, configured in the dashboard, not this repo. A red Pages check that a local `docs:build` doesn't reproduce is a build-config issue, not a code regression.

`bun run docs:start` reuses a healthy TeaCSS Storybook already running on port 3000. If another service owns that port, the command exits without terminating it. When the port is free, the command first builds the workspace packages and then starts Storybook. A successful root `bun run build` also refreshes the root CSS entry after every package `dist` is available again, so an already-running Storybook recovers from the temporary missing-output window without being restarted.

## Single source of agent rules

`AGENTS.md` is the single source of agent rules; `CLAUDE.md` and other tool entry files stay thin pointers to it. Edit `AGENTS.md` to add or change rules.
