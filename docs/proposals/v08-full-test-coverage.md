---
status: accepted
priority: P1
---
# v08 · Full Package Test Coverage

## Problem

Half the workspace ships without automated tests. An audit of the 12 packages
found 6 with **no test files at all**:

| Has tests | No tests |
| --- | --- |
| core (209), preset-standard (3506), language-server (27), shared (25), rule-helpers (11), autocomplete (5) | **cli, config, directives, postcss, preset-icons, vscode** |

This is a real risk, not a formality:

- The single verification command (`bun test`, per `AGENTS.md` §Testing And
  Verification) **passes green even when an untested package is completely
  broken** — it contributes zero assertions. We already lived this: the language
  server silently emitted no tokens for weeks because a dependency's stale build
  went undetected (fixed in #420), and that package *had* tests.
- The untested set includes **integration-critical** packages: `postcss` (the
  build-pipeline entry most users consume) and `directives` (the `@apply`/`icon()`
  transformer). A regression there ships to users with nothing to catch it.
- The docs already drifted from reality: `AGENTS.md` lists `packages/cli` as
  having "build flow, and tests" — it has none. Untested packages let claims like
  this rot.

The project has a strong test culture where it counts (core, preset-standard) —
the gap is that nothing *requires* it, so new packages launched without tests.

## Proposed direction

Make "every package is meaningfully tested and verified" an enforced property of
the repo, not a per-author choice:

1. **Every package under `packages/*` has automated tests** that exercise its
   public surface — the 6 currently-untested packages get real tests, prioritized
   by blast radius (postcss, preset-icons, directives, cli, config, vscode).
2. **A verification gate** fails when a package has no tests, so the gap cannot
   silently reappear. `bun test` (and the submit workflow) should treat "a
   package with zero test files" as a failure, not a pass.
3. **A minimum bar per package** so "has a test" means something: each package's
   test must construct its real public entry and assert real output (generated
   CSS, transformed source, CLI exit/output, emitted LSP tokens) — not a trivial
   `expect(true)`.

The end state: running the project's verification proves every package actually
works, and a reviewer can trust green.

## Scope

**In scope**

- Authored tests for `cli`, `config`, `directives`, `postcss`, `preset-icons`,
  and `vscode` (or its server-facing logic), each asserting real behavior.
- A gate that detects and fails on test-less packages, wired into the existing
  `bun test` / submit verification.
- Fixing the `AGENTS.md` package list so the "has tests" claims are accurate, and
  recording the per-package verification expectation in
  `docs/operations/maintaining.md`.

**Out of scope**

- A numeric coverage-percentage threshold or a coverage tool/CI dashboard — this
  proposal requires *that each package is tested and verified*, not a line-%
  target. (Left as an open question.)
- Choosing/standing up new CI infrastructure beyond what `bun test` already
  provides.
- A full editor-integration test harness for the VS Code extension (spawning a
  real VS Code) — a server-level/protocol smoke is enough here; richer e2e is a
  later decision.
- Rewriting the existing passing suites in core/preset-standard/etc.

## Rationale

This builds directly on the project's stated process — `AGENTS.md` §Testing And
Verification (`bun test`, `bun run test:rules`) and
`docs/operations/maintaining.md` §Verify before submitting ("add or update
targeted tests near the code; compute real expected output rather than
guessing"). Those documents already say *how* to verify; this proposal closes the
loop by making it *universal and enforced* so the verification command's green is
trustworthy.

It also matches how the ecosystem we draw from is organized: integration packages
(postcss plugin, transformers, presets) carry their own fixture-based tests rather
than relying on a downstream package to exercise them transitively.

## Open questions

- **Enforcement mechanism.** A small script in the `test` flow that scans
  `packages/*` for `*.test.ts` and fails on any with none, vs. a CI step. Where
  does the gate live so local `bun test` and the submit workflow both honor it?
- **Coverage depth.** Is "≥1 meaningful behavioral test per package" the bar, or
  do we also want a line/branch coverage floor (and which tool — `bun test
  --coverage`)?
- **`preset-icons` without bundling icon sets.** Test with a tiny inline custom
  collection, or pull a single `@iconify-json/*` dev dependency for a realistic
  case?
- **`postcss` fixture shape.** Assert injection at a `/* @teacss-placeholder */`
  and appended output on a small CSS+content fixture — what's the canonical
  minimal project setup?
- **`vscode` extension testing.** Unit-test the thin client logic, rely on the
  language-server's own suite for intelligence, and add one bundled-server
  protocol smoke? Or invest in `@vscode/test-electron`?
- **`config`/`cli` depth.** Beyond `loadConfig` resolution and `teacss --help` /
  a generate run — what behaviors are worth locking down now vs. later?
