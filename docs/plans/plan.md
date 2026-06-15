# Plan · Full Package Test Coverage

Source spec: [`docs/specs/v08.1-full-test-coverage.md`](../specs/v08.1-full-test-coverage.md) · Proposal: [`v08`](../proposals/v08-full-test-coverage.md).

Add a behavioral test to each of the 6 untested packages, then a gate that fails when any `packages/*` has no tests. Transient breakdown for `/build`; checklist in [`todo.md`](todo.md).

## Overview

12 packages, 6 untested: `config`, `directives`, `postcss`, `preset-icons`, `cli`, `vscode`. Each gets one real behavioral test. A `scripts/check-tests.mjs` gate then makes "a package with no tests" a `bun test` failure.

## Architecture decisions

- **Each package's test is an independent vertical slice** — there is no cross-package code dependency, so tasks are orderable by *risk* and *keeping the suite green*, not by a build graph.
- **Gate goes last.** `scripts/check-tests.mjs` fails while any package is still testless, so it lands only after all 6 tests exist — every prior task leaves `bun test` green.
- **Built-artifact smokes build-or-skip.** `cli` and `vscode` tests target `dist/` / `bin/`; when the artifact is absent they `it.skip` (never hard-fail), so a bare `bun test` stays green and a post-`bun run build` run exercises them.
- **No new dependencies.** `preset-icons` uses an inline custom collection; `postcss` drives generation via `content.inline` config; fixtures use temp dirs (like the existing `language-server` context tests).
- **Tests live beside source** as `*.test.ts` (repo convention; `bun:test`).

## Dependency graph

```
(independent test slices, any order)
  config ─┐
  directives ─┤
  preset-icons ─┤
  postcss ─┤ ──→  GATE (scripts/check-tests.mjs + root `test` script)  ──→  DOCS (AGENTS.md, maintaining.md)
  cli ─┤            (requires all 6 tests to exist, else it fails)
  vscode ─┘
```

Build-or-skip note: `cli`/`vscode` slices depend on `bun run build` only to *exercise* (not to *exist*); the gate counts them regardless.

## Phases

- **Phase 1 — Pure unit slices** (no build needed, lowest risk): config, directives.
- **Phase 2 — Fixture/API slices**: preset-icons (inline collection), postcss (`content.inline`).
- **Phase 3 — Built-artifact smokes** (build-or-skip): cli, vscode.
- **Phase 4 — Gate + docs**: `check-tests.mjs` + wire into `test`; fix AGENTS.md/maintaining.md.

Risk ordering puts the API-friction slices (preset-icons, postcss) and artifact smokes (cli, vscode) before the gate, so any surprise surfaces before enforcement is switched on.

## Risks and mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `postcss` generation needs project file scanning → nondeterministic test | Med | Drive via `config.content.inline` (no filesystem globs); assert injection at `/* @teacss-placeholder */` + append case |
| `preset-icons` inline-collection API friction | Med | Confirm `collections` option shape against `core.ts` during the slice; assert `i-<set>-<name>` emits mask/background CSS offline |
| `cli`/`vscode` smokes hard-fail when `dist/` absent | Med | `fs.existsSync` guard → `it.skip` with a clear message; document the `bun run build` precondition |
| Gate landed before all tests → `bun test` red | Low | Gate is the last code task (Phase 4), after all 6 tests |
| `vscode` server smoke flaky over stdio | Low | Reuse the proven Buffer-framed LSP harness from earlier verification; generous timeout; kill child in `finally` |

## Open questions

None blocking — the spec locked the gate mechanism (presence-only), the
preset-icons approach (inline collection), and the vscode approach (bundled-server
protocol smoke). Coverage-floor and `@vscode/test-electron` are explicitly deferred.
