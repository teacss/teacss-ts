# v10 · Codebase Health & Maintainability

Status: **Draft**

## Problem (why now)

The recent restructuring landed the package layout the project wants: a
role-grouped workspace (`packages-engine/*`, `packages-presets/*`,
`packages-integrations/*`), `@teacss/shared` dissolved into its natural homes,
`@teacss/runtime` extracted, dependency-ordered builds derived by topological
sort, and — for the first time — CI that runs `typecheck → build → test` on every
PR.

With the **boundaries** clean, the friction has moved *inside* the packages and
into the *gates*. A project-wide audit surfaced a consistent shape: the
mechanism/vocabulary split is respected at the package level but not yet inside
`@teacss/core`; the test gate proves a test file *exists* but not that behavior
is *exercised*; and a class of packaging bugs (externalized-but-undeclared deps,
wrong `types` paths, missing peer deps) keeps recurring and is only caught by
hand. None of these block work today, but each compounds as the standard
vocabulary and the integration surface grow. Now — right after the structural
churn and with CI available to enforce gates — is the cheapest time to harden
them.

## Proposed direction

A set of **focused, behavior-preserving health improvements**, each independently
shippable and independently revertable. This proposal agrees the *direction and
scope*; each item becomes its own spec + PR.

**A. Decompose `@teacss/core`'s god-objects into cohesive modules.**
`generator.ts` (~945 lines) mixes layer assembly, rule stringification, recipe
expansion, and preflight orchestration in one unit; `types.ts` (~1126 lines) is
the de-facto public API contract in a single file. The architecture note already
says "keep these responsibilities separate" — apply that *inside* core. Split
along the existing pipeline seams (parse → resolve → match → layer → emit) and
group types by concern, with the public export surface unchanged.

**B. Strengthen the test gate beyond "a test file exists".**
`scripts/check-tests.mjs` only checks for a `*.test.ts` per package. Combined with
the build-or-skip artifact smokes, a package can pass the gate while running zero
assertions. Now that CI builds before testing, raise the bar: detect packages
whose tests are entirely skipped/empty, and decide whether to add a light
coverage signal. This is the natural follow-through on v08's "green should prove
the workspace works".

**C. Make packaging correctness a checked invariant.**
The audit found (and this round fixed) several latent publish bugs of one shape:
something is externalized at runtime (a tsdown `neverBundle` entry or a bare
sibling import) but not declared in `dependencies`/`peerDependencies`; plus a
`types` path pointing at a non-emitted file. Add a CI check that verifies, per
package, that every externalized import is declared and that `types`/`exports`
targets exist — so the whole bug class fails loudly instead of shipping.

**D. Replace internal-shape access with a typed public seam.**
`@teacss/language-service` reaches into the generator's private parse cache via
`@ts-expect-error (ctx.generator.cache || ._cache)`. That couples tooling to
core's internals and silently breaks if the shape changes. Give core a small,
typed accessor for what tooling legitimately needs (matched-token / alias
lookup), keeping the mechanism boundary intact: tooling consumes a contract, not
a private field.

**E. (lighter) Curb public-surface leakage from `export *`.**
Several packages re-export wholesale (`export * from …`). Define each package's
intended public entrypoint explicitly so the surface is deliberate and
accidental leakage (or name collisions) can't creep in. Lower priority; include
only if A–D land cleanly.

## Scope

**In scope**
- Internal restructuring of `@teacss/core` (generator + types) with an unchanged
  public API.
- Tooling/CI gates: test-gate strengthening, packaging-correctness check.
- A typed core seam to replace the one `@ts-expect-error` internal access.
- Optionally, explicit per-package public entrypoints.

**Out of scope**
- Any change to TeaCSS syntax, the token shape, the `@` condition axis, emitted
  CSS, or the standard vocabulary (see the language contract — unchanged here).
- Performance optimization. There is no perf budget or measurement today;
  proposing perf work without a baseline would be premature. Tracked as an open
  question, not a deliverable.
- New runtime features, new packages, or new integrations.

## Rationale (and the knowledge it builds on)

- **Mechanism vs. vocabulary** (`docs/knowledge/language-architecture.md`): the
  split is the project's load-bearing boundary. A and D extend it *inward* — core's
  own modules should mirror the pipeline it documents, and tooling should depend on
  contracts rather than core internals.
- **v08 "green proves the workspace works"** (`docs/proposals/v08-full-test-coverage.md`):
  B finishes the job — the gate should prove tests *run*, not merely *exist*.
- **This session's audit + fixes**: C generalizes the manual packaging fixes into
  an automated invariant so the recurring bug class can't return.
- All items are behavior-preserving, which keeps them low-risk and lets the large
  existing test suite act as the safety net for the core decomposition.

## Open questions

- **Coverage signal (B):** is detecting "all tests skipped/empty" enough, or do we
  want a real coverage threshold? A threshold adds tooling and noise — worth it?
- **Core decomposition depth (A):** how far to split `generator.ts` — a few
  cohesive modules, or fully along every pipeline stage? Where does clarity stop
  and churn start?
- **Performance:** is there any felt slowness (large projects, watch mode, editor
  latency) worth measuring? If so, that's a separate, measurement-first proposal —
  not part of this one.
- **Sequencing:** A (core internals) is the largest and riskiest; do we land the
  cheap gates (B, C) first to protect the decomposition, or tackle A while the
  context is fresh?
