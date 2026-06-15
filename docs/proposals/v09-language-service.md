---
status: accepted
priority: P1
---
# v09 · Language Service (framework-agnostic editor intelligence)

## Problem

All of TeaCSS's editor intelligence lives **fused with the LSP protocol** inside
`@teacss/language-server`: completion, hover, color, references, and semantic-token
highlighting are implemented directly against `vscode-languageserver`'s
`Connection` (`src/capabilities/*.ts`), and the reusable logic (token
decomposition, the preset-driven classifier, color/CSS helpers, the context
manager) is only reachable through that package.

That means the intelligence can't be reused outside an LSP server:

- A **web playground / docs site** can't compute TeaCSS highlighting or
  completions in the browser (Monaco/CodeMirror) without pulling in the whole LSP
  server.
- Any **non-LSP host** (a formatter, a build-time inspector, a custom editor
  widget) has no clean API to ask "what are the semantic tokens / completions /
  hover for this document?".

Master CSS solved exactly this by splitting **`@master/css-language-service`**
(the framework-agnostic "brain": `inspectSyntax`, `renderSemanticTokens`,
`suggestSyntax`, `renderSyntaxColors`, … over a `TextDocument`) from
**`@master/css-language-server`** (a thin LSP adapter). TeaCSS should do the same.

## Proposed direction

Introduce **`@teacss/language-service`**: a framework-agnostic editor-intelligence
library that owns the feature logic over a document abstraction, with **no
LSP-connection dependency**, and make **`@teacss/language-server` a thin adapter**
that instantiates the service and wires its results to the LSP `Connection`.

- The service exposes feature methods over `TextDocument` (from
  `vscode-languageserver-textdocument`) returning plain, editor-agnostic data —
  semantic tokens, completion suggestions, hover, document colors, matched
  positions. It may use `vscode-languageserver-protocol`/`-textdocument` **types**
  (Position, Range, Color) the way Master's service does, but never opens or
  depends on a `Connection`.
- The reusable modules currently in the language server move into the service:
  token decomposition + preset classifier (`tokenSegments`), the semantic-tokens
  legend, color/CSS helpers, and the context/config manager.
- `@teacss/language-server` keeps `server.ts` (the stdio/IPC entry, capabilities
  registration, watchers) but each capability becomes a thin call into the
  service plus LSP-shape adaptation (e.g. `SemanticTokensBuilder`,
  `CompletionItem`).

Behavior is preserved: the existing language-server tests, the bundled-server
smoke, and the standalone-server smoke must stay green.

## Scope

**In scope**

- A new `@teacss/language-service` package: a `TeacssLanguageService` class (or
  equivalent function set) with feature methods (semantic tokens, completion,
  hover, colors, matched positions) and the moved utilities (tokenSegments +
  classifier, color, css, the context manager, the legend).
- Refactoring `@teacss/language-server` to depend on and delegate to the service;
  keep its public exports working (re-export from the service where needed).
- Tests for the service (its own behavioral suite) and keeping all language-server
  tests green; wire the package into build order, tsconfig paths, nx release.

**Out of scope**

- A concrete Monaco/CodeMirror/web-playground integration (a *future consumer*;
  this proposal only makes it possible).
- Changing the highlighting/classification or any feature's behavior — this is a
  structural extraction, not a feature change.
- Mirroring Master's exact API names or its shiki/`renderSyntaxColors`
  HTML-rendering surface; we mirror the *shape* (service-class over documents).
- Bundling/distribution changes beyond the standard package setup (the
  language-server keeps bundling the service like its other workspace deps).

## Rationale

This is the same boundary the project already draws — *core owns the mechanism,
presets own the vocabulary, tooling packages consume them*
(`docs/knowledge/language-architecture.md`) — extended to tooling: **intelligence
is mechanism; the LSP protocol is one transport.** v07 deliberately scoped the
language server to LSP; this proposal factors the transport-agnostic half back out
so other transports (web, build-time) can reuse it. Both Master CSS and UnoCSS
ship the intelligence as a separate package from the editor/LSP integration for
this reason.

## Open questions

- **API style**: a `TeacssLanguageService` class (stateful, holds the context —
  closest to Master) vs. a set of pure functions taking a context. Lean: class,
  to match Master and to own the context/cache.
- **How much of `ContextManager` moves**: the whole context manager (config
  discovery, multi-root, watching-source list) is transport-agnostic and should
  move; only the LSP `client.register` watcher wiring stays in the server.
- **Back-compat of `@teacss/language-server` exports**: keep re-exporting the moved
  symbols from the server for now, or make consumers import from the service?
- **Document abstraction**: reuse `vscode-languageserver-textdocument` (as Master
  does) vs. a minimal internal `{ getText, positionAt, offsetAt }` interface to
  avoid even that dependency for pure-web use.
