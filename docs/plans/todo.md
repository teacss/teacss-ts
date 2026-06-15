# Todo · Language Service Extraction (v09.1)

Plan: [`plan.md`](plan.md) · Spec: [`v09.1`](../specs/v09.1-language-service.md). Behavior-preserving; keep `bun test` green per commit.

## Phase 1 — extract the transport-agnostic core
- [x] **1.1 scaffold package** — `packages/language-service/{package.json,tsdown.config.mts,tsconfig.json}`; deps (core/shared/preset-standard/autocomplete/@colordx/prettier/jiti + vscode-languageserver-textdocument + -protocol); wire tsconfig paths, nx release, build layer, README/AGENTS.
- [x] **1.2 move utils + context** — move `color.ts`, `css.ts`, `tokenSegments.ts`, `utils/position.ts`, `utils/roots.ts`, `core/cache.ts`, `core/context.ts` (logger-abstracted), `types.ts`→`settings.ts` into the service; relocate `tokenSegments`/`context`/`roots` tests. language-server imports from `@teacss/language-service` and re-exports them.
  - Verify: `bun test` green (relocated + server tests); `tsc` clean; `bun run build`.

### Checkpoint A
- [x] service builds, no `vscode-languageserver` (connection) import in it; all tests green; server smokes pass.

## Phase 2 — the service class
- [x] **2.1 TeacssLanguageService** — `service.ts` + `features/*`: `getSemanticTokens`, `getCompletions`(+`resolveCompletion`), `getHover`, `getDocumentColors`, `getMatchedPositions`, `getReferences`; export `semanticTokensLegend`. Logic extracted verbatim from the current capabilities; methods take `TextDocument`/`Position`, return plain data.
- [x] **2.2 service tests** — behavioral tests over `TextDocument.create(...)`: tokens emitted, completion suggestions, hover CSS, colors, matched positions.
  - Verify: `bun test packages/language-service` green; `tsc` clean.

### Checkpoint B
- [x] service class covers all features with tests; `tsc` clean.

## Phase 3 — thin server
- [x] **3.1 capability adapters** — rewrite `capabilities/{semanticTokens,completion,hover,colorProvider,references}.ts` to call the service and map to LSP shapes; `server.ts` constructs one `TeacssLanguageService`; custom `teacss/*` requests delegate.
  - Verify: `bun test packages/language-server` green; bundled + standalone smokes pass; `tsc` clean.

### Checkpoint C
- [x] capabilities are adapter-only (no duplicated feature logic); server tests + smokes green.

## Phase 4 — wire + verify
- [ ] **4.1 docs + final** — README package table, AGENTS package list; confirm build order; `bun run build` + `bun test` + `tsc` all green; bundled & standalone server smokes pass.

### Checkpoint D — Complete
- [ ] `grep` finds no connection import in the service; gate intact; full green.
