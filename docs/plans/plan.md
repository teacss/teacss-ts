# Plan · Language Service Extraction (v09.1)

Spec: [`v09.1`](../specs/v09.1-language-service.md). Behavior-preserving extraction of `@teacss/language-service` from `@teacss/language-server`. Tasks in [`todo.md`](todo.md).

## Overview

Move the transport-agnostic intelligence into a new package, expose it as a `TeacssLanguageService` class, and reduce the language server to a thin LSP adapter. The existing tests (context/roots/tokenSegments/server smokes) are the safety net — keep them green at every commit.

## Architecture decisions

- **Class API** (`TeacssLanguageService`), holding the `ContextManager`; feature methods take `TextDocument`(+`Position`) and return plain data.
- **No `vscode-languageserver` (connection) in the service** — only `-textdocument` (document) and `-protocol` (types).
- **`ContextManager` logger-abstracted**: takes `{ log, warn }`; the server injects one backed by `connection.console`.
- **Back-compat**: `@teacss/language-server`'s `index.ts` re-exports the moved symbols.
- Each slice keeps `bun test` green (the moved tests move *with* the code).

## Dependency / order

```
service scaffold + moved utils/context (tests move too)
  → TeacssLanguageService class + feature methods (+ service tests)
    → language-server capabilities rewritten as adapters over the service
      → wiring (build/tsconfig/nx/docs) + full verify
```

## Phases

- **Phase 1 — extract the transport-agnostic core**: new package; move color/css/tokenSegments/position/roots/cache/context(+logger)/settings; relocate their tests; language-server imports + re-exports from the service. Green.
- **Phase 2 — the service class**: `TeacssLanguageService` with `getSemanticTokens`/`getCompletions`(+resolve)/`getHover`/`getDocumentColors`/`getMatchedPositions`/`getReferences` + `semanticTokensLegend`, extracting logic out of the capabilities; add service feature tests.
- **Phase 3 — thin server**: rewrite `capabilities/*.ts` as adapters; `server.ts` builds one service; custom requests delegate.
- **Phase 4 — wire + verify**: build order, tsconfig paths, nx release, README/AGENTS; full green + smokes.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Behavior drift in a capability | High | Extract logic verbatim into a feature fn; server adapter only reshapes; rely on existing smokes + add service tests |
| `ContextManager` logger coupling to `Connection` | Med | Inject `{ log, warn }`; server passes `connection.console`-backed logger |
| Build-order/dts: server needs service dist | Med | service in an earlier build layer than language-server; server externalizes+depends on it |
| jiti externalization must carry over | Med | service externalizes jiti + declares it (as shared/server already do); vscode keeps copying jiti |
| Moved tests double-run or break gate | Low | move (not copy) tests; keep ≥1 test in language-server (server smokes) |

## Open questions

Resolved in the spec (class API, full ContextManager move, server re-exports, textdocument doc type). A web/Monaco consumer remains future work (out of scope).
