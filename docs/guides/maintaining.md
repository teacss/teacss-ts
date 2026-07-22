# Maintaining This Repository

Operational detail kept out of `AGENTS.md`: how to organize docs and verify a change before submitting.

## Documentation conventions

- `docs/**` is classified by kind: `knowledge/` (background, rationale, reference), `memory/` (durable rules), `proposals/v00-teacss.md` (the single current design/status record), `specs/` (executable behavior contracts), and `guides/` (this folder). Put new material in the matching folder.
- Filenames: ASCII lowercase kebab-case — Chinese is fine in content, not in filenames.
- **Current state**: keep only `docs/proposals/v00-teacss.md`; update it when implemented behavior changes and rely on Git for proposal history. **Specs**: use `v<NN>.<seq>-<slug>.md` as a stable identity for an approved behavior contract; after implementation, update v00 and remove the completed spec. Status/priority live in the body and the folder's `index.md`, not the filename.
- Every folder has an `index.md` (preferred over `README.md`). When adding, moving, or removing a doc, update that `index.md` in the same change and fix any links broken by the move.

## Verify before submitting

Run the narrowest useful set:

- **Release-style coverage** — `bun run verify` is the shared CI and Nx release gate. It runs the dependency audit, lint, typecheck, Rust formatting/lints/tests, dependency-ordered build, addon Node/Bun and host-tarball checks, packaging checks, example builds, and the root `bun run test` command. The npm release workflow adds the nine-platform addon tarball gate after aggregating the release artifacts and requires target-environment native runtime checks plus a forced Node WASI fallback smoke. The root Bun test discovery already includes standard-preset rule tests, so the gate does not run them twice.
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
allowed to publish every public TeaCSS package, including the thin
`@teacss/addon` loader and all nine `@teacss/addon-*` platform packages. Keep
this credential in GitHub secrets, never in the repository. Locally,
authenticate GitHub CLI once so the release command can dispatch the protected
workflow:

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
workflow covers eight native targets: macOS arm64/x64, Windows x64 MSVC,
FreeBSD x64, and Linux arm64/x64 for both glibc 2.17 and musl. It also builds
the `wasm32-wasip1-threads` WASI fallback. Native runtime gates load the addon
on matching OS, architecture, and libc environments; the WASI gate uses Node
22.12 with `NAPI_RS_FORCE_WASI=error`. The release job runs the full `verify`
gate, aggregates the artifacts in an isolated directory, and checks all nine
platform tarballs before Nx publishes every public package to
`https://registry.npmjs.org/` with the `latest` tag. `--dry-run` executes the
same build and verification pipeline but stops at Nx's publish preview.

Nx follows workspace dependency order, so the nine platform packages publish
before the thin `@teacss/addon` loader. Bun replaces `workspace:*` with the
matching `0.3.0` version while packing. npm publication is not transactional;
if a run fails after publishing some platform packages, preserve the artifacts
and rerun the same version instead of replacing published binaries.

### Build every addon release artifact locally

The formal release retains target-environment runtime gates. For a complete
artifact preflight, an Apple Silicon Mac can build and stage all nine declared
platform packages. Install the pinned build tools once:

```bash
brew install llvm lld
cargo install --locked cargo-zigbuild --version 0.23.0
cargo install --locked cargo-xwin --version 0.23.0
```

The command also requires Zig 0.16.0. Then run:

```bash
bun run build:addon-release
```

The script removes stale addon output, installs the required Rust 1.95.0
targets, builds Core, and produces:

- `packages-engine/addon/index.js`, `index.d.ts`, and `browser.js` for the thin
  loader;
- one `.node` binary in each of the eight native
  `packages-engine/addon/npm/*` platform packages;
- `teacss-addon.wasm32-wasi.wasm`, `teacss-addon.wasi.cjs`,
  `teacss-addon.wasi-browser.js`, `wasi-worker.mjs`, and
  `wasi-worker-browser.mjs` in `packages-engine/addon/npm/wasm32-wasi`.

It verifies the declared artifact formats, enforces a maximum Linux glibc
requirement of 2.17, and checks all nine platform tarballs. It can load the
macOS arm64 native package locally and forces the Node WASI fallback with
`NAPI_RS_FORCE_WASI=error`; it cannot runtime-test the other cross-built native
binaries. Those matching target-environment jobs remain publication gates.
The browser-named WASI files are packaging outputs, not a claim of verified
browser runtime support. Temporary root artifact copies and the `artifacts/`
directory are removed after staging. The first cargo-xwin build downloads
Microsoft CRT and Windows SDK files and requires accepting their license terms.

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
