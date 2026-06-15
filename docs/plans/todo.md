# Todo · Full Package Test Coverage

Spec: [`v08.1`](../specs/v08.1-full-test-coverage.md) · Plan: [`plan.md`](plan.md). Check off as `/build` lands each slice.

Each test slice done = a real behavioral `*.test.ts` (imports `bun:test`, asserts real output) + `bun test <pkg>` green + `tsc` clean. Per-slice scope is **S** (1 file) unless noted.

## Phase 1 — Pure unit slices

- [x] **1.1 config** — `packages/config/src/load-config.test.ts`
  - Acceptance: writes a temp dir with `teacss.config.mjs` (`export default {}`); `loadConfig(dir)` returns a config merged with `defaults` and non-empty `sources`. Second case: `createRecoveryConfigLoader()` returns the last good config when a later load throws (broken config file).
  - Verify: `bun test packages/config` green; `bunx tsc -p tsconfig.json --noEmit`.
  - Files: `packages/config/src/load-config.test.ts`. Deps: none.

- [x] **1.2 directives** — `packages/directives/src/transform.test.ts`
  - Acceptance: `transformDirectives(new MagicString(".btn{ @apply p:4 bg:red-06; }"), gen, {}, "f.css")` yields `padding:`+`background-color:`; a `@screen md { … }` case emits `@media` with the `md` breakpoint width; a `theme()` or `icon()` function call resolves to a value. (`gen` = `createGenerator({ presets: [presetStandard()] })`.)
  - Verify: `bun test packages/directives` green; `tsc` clean.
  - Files: `packages/directives/src/transform.test.ts`. Deps: none.

### Checkpoint A (after 1.1–1.2)
- [ ] `bun test` green; new config + directives suites pass; `tsc` clean.

## Phase 2 — Fixture/API slices

- [x] **2.1 preset-icons** — `packages/preset-icons/src/preset-icons.test.ts`
  - Acceptance: `createGenerator({ presets: [presetIcons({ collections: { test: { tea: '<svg viewBox="0 0 24 24">…</svg>' } } })] })` then `generate("i-test-tea")` emits the icon utility CSS (a `mask`/`-webkit-mask` or `background-image` with the inlined SVG). Runs offline, no `@iconify-json` dep. Confirm the `collections` option shape against `core.ts` first.
  - Verify: `bun test packages/preset-icons` green offline; `tsc` clean.
  - Files: `packages/preset-icons/src/preset-icons.test.ts`. Deps: none.

- [x] **2.2 postcss** — `packages/postcss/src/postcss.test.ts`
  - Acceptance: build a generator/config with `content.inline` containing a class usage (e.g. `bg:red-06`); run `postcss([teacss({...})]).process("a{color:red}\n/* @teacss-placeholder */", { from: undefined })` and assert the generated utility CSS is injected at the placeholder. Second case: no placeholder → generated CSS appended after input.
  - Verify: `bun test packages/postcss` green; `tsc` clean.
  - Files: `packages/postcss/src/postcss.test.ts`. Deps: none. Scope: **M** (fixture wiring).

### Checkpoint B (after 2.1–2.2)
- [ ] `bun test` green; preset-icons (offline) + postcss (placeholder + append) pass; `tsc` clean.

## Phase 3 — Built-artifact smokes (build-or-skip)

- [x] **3.1 cli** — `packages/cli/src/cli.test.ts`
  - Acceptance: if `packages/cli/bin/teacss.mjs` exists, spawn `node bin/teacss.mjs --help` → exit 0 + usage text; and a generate run over a temp source file emits CSS. If the bin is missing, `it.skip` with a "run `bun run build` first" message.
  - Verify: `bun run build` then `bun test packages/cli` exercises (not skips); bare `bun test packages/cli` skips cleanly; `tsc` clean.
  - Files: `packages/cli/src/cli.test.ts`. Deps: none (build-or-skip).

- [x] **3.2 vscode** — `packages/vscode/src/server.test.ts`
  - Acceptance: if `packages/vscode/dist/server.mjs` exists, spawn it `--stdio` (Buffer-framed LSP harness): `initialize` returns `hoverProvider`/`completionProvider`/`colorProvider`/`semanticTokensProvider` with the expected legend; `didOpen` a fixture under a temp dir with `teacss.config.mjs` + `semanticTokens/full` emits ≥1 token. Missing bundle → `it.skip` with a build hint. Kill child in `finally`.
  - Verify: `bun run build` then `bun test packages/vscode` exercises; bare run skips; `tsc` clean.
  - Files: `packages/vscode/src/server.test.ts`. Deps: none (build-or-skip). Scope: **M** (LSP harness).

### Checkpoint C (after 3.1–3.2)
- [ ] After `bun run build`: cli + vscode smokes pass. Without build: they skip, suite still green. `tsc` clean.

## Phase 4 — Gate + docs

- [x] **4.1 gate** — `scripts/check-tests.mjs` + root `package.json`
  - Acceptance: scans every `packages/*` dir; exits 1 listing any package with no `*.test.ts` under `src/`/`tests/`; exits 0 when all have ≥1. Root `test` script becomes `node scripts/check-tests.mjs && bun test`.
  - Verify: `node scripts/check-tests.mjs` exits 0 now (all 12 covered); temporarily renaming one test → exit 1 naming that package; `bun test` runs gate then suite.
  - Files: `scripts/check-tests.mjs`, `package.json`. Deps: 1.1–3.2. Scope: **S** (2 files).

- [ ] **4.2 docs** — `AGENTS.md` + `docs/operations/maintaining.md`
  - Acceptance: AGENTS.md package list no longer claims cli has tests except as delivered here; maintaining.md records "every package has tests + the gate (`scripts/check-tests.mjs`)".
  - Verify: links/commands inspected; no stale "tests" claims.
  - Files: `AGENTS.md`, `docs/operations/maintaining.md`. Deps: 4.1. Scope: **S**.

### Checkpoint D — Complete
- [ ] `node scripts/check-tests.mjs` exits 0; flip any package testless → exit 1.
- [ ] `bun run build` then `bun test` green, total pass count > 3783, 0 fail.
- [ ] `bunx tsc -p tsconfig.json --noEmit` clean.
- [ ] AGENTS.md + maintaining.md accurate. Ready for review → submit.
