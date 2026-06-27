# Plan — performance + code optimization (highest standard)

Grounded in two read-only research passes: a **measured** perf baseline (the repo
had none) and an engine code-health audit. The guiding principle is the repo's own
("no perf work without a measurement baseline") — every perf change here is backed
by a number, and every code change is "real improvement, not churn" (the audit
explicitly separated the two).

## Baseline (measured — `bun run bench`, this host, Bun 1.3.14 arm64)

- Simple corpus (1062 utils): TeaCSS **17.9ms** vs Tailwind 9.9ms → **1.81×**.
- Extreme corpus (257 utils): TeaCSS 3.8ms vs 3.5ms → 1.07× (near parity).
- Output size already **beats** Tailwind (gzip 0.60–0.75×). **Not a target.**
- Hot path: **~98% of generation time is per-token rule resolution.** Sheet
  assembly / layer sort / CSS output are <2% (already memoized — leave alone).

## The one dominant, measured bottleneck

**Dynamic rules matched by a full linear regex scan** —
`packages-engine/core/src/generator.ts:564` over `config.rulesDynamic` (299 rules):
- 99% of tokens miss the O(1) static map and fall into the linear scan.
- **Avg 227 regex tests per token**; the *most common* utilities are *worst*
  (`p:4`→298 tests) because `rulesDynamic` is built with `unshift` (config.ts:145),
  pushing foundational spacing/sizing rules to the end of the scan.
- The pure scan is **~28% of the 16µs/token** floor.

## Audit headlines (code health)

- **C1 (P0, real publish bug):** core's `magic-string` is in the **public type
  surface** (`SourceCodeTransformer.transform`, `expandVariantGroup`) → `dist/
  index.d.ts` emits `import MagicString from "magic-string"`, but core declares it
  only as a **devDependency**. External installs get a `.d.ts` referencing an
  undeclared package. (Note: this devDep move was #668 on the premise it's
  "type-only erased" — the audit shows that premise was wrong.)
- **C2 (P0):** `preset-standard` declares `magic-string` but never imports it.
- **C3 (P1):** no CI gate catches C1/C2 — add packaging-correctness checks.
- **A1 (P1, scoped):** the only genuine god-method is `generate()` (206 lines, 5
  nested closures for the layer/emit stage). Extract that stage. **`types.ts` is
  NOT a god-object — drop that split (pure churn).** Don't split parse/match/
  stringify (hot path, shared state — churn + regression risk).
- **D1 (P2):** `@teacss/core` `export *` leaks `utils`; curate the entrypoint.
  Low value — opportunistic only.
- **Q1/Q2 (P2):** `setConfig` silent no-op comment; deprecation warn → `warnOnce`.

## Decisions (recommended; one contradicts a prior instruction — flagged)

- **C1 fix → move `magic-string` to core `dependencies`.** The public types
  reference it, so it must be declared. ⚠️ This reverses #668's devDep choice; the
  audit proves the "type-only erased" premise was wrong. (Alternative considered:
  remove MagicString from core's public type surface via a minimal local interface
  — rejected as fragile; MagicString's API is wide and the transformer uses many
  methods.)
- **A1 → emit-stage extraction only.** Drop the `types.ts` split entirely.
- **D1 → defer** (opportunistic, not a dedicated phase) unless you want it.

## Phases (vertical slices → one PR each)

### Phase 1 — Perf: dynamic-rule property-prefix index (headline)
Bucket `rulesDynamic` by their leading literal property (95% / 283 of 299 rules
have a clean `^prefix:` anchor); a fallback bucket holds the ~16 alternation rules
(filter/backdrop). At match time, scan only the token's prefix bucket + fallback
(scan depth ~227 → ~1–3 + 16). **Preserve rule order/priority within buckets**
(first-match-wins + `meta.__index` + the `unshift` reversal semantics). This is the
[prefer-static-rules] memory principle lifted from exact-key to prefix.

### Phase 2 — Packaging hardening (C1 + C2 + C3)
- C1: `magic-string` → core `dependencies`.
- C2: drop unused `magic-string` from `preset-standard`.
- C3: `scripts/check-packaging.mjs` (publint + are-the-types-wrong over `bun pm
  pack` outputs), wired into the test/CI gate alongside the existing `check-*.mjs`.

### Phase 3 — Code health (A1 + Q1 + Q2; D1 optional)
- A1: extract the layer/emit stage from `generate()` into a `layer-emit.ts` module
  (`getLayer`/`getLayers`/`setLayer`/sort/merge), behavior-preserving; public
  surface untouched.
- Q2: route the deprecation warning through `warnOnce`. Q1: document `setConfig`'s
  early-return.
- D1 (optional): curate `@teacss/core`'s entrypoint (drop `export * from utils`,
  add an `./internal` subpath for first-party deep imports).

## Dependency graph

Phase 1 (core hot path) ⟂ Phase 2 (manifests/CI) ⟂ Phase 3 (core structure) are
independent. Suggested order: 1 (headline + fresh measurement) → 2 (P0 bug, tiny)
→ 3. Phase 1 and Phase 3 both touch `generator.ts` — sequence them (1 then 3) to
avoid conflicts.

## Checkpoints (between phases)

After each: `bun run typecheck && bun test && bun run build && bun run lint` green.
- **Phase 1 additionally:** `bun run bench` before/after — the change is only
  accepted if the simple-corpus number improves with **no** behavior change (the
  full suite is the correctness oracle; output CSS must be byte-identical).
- **Phase 2:** the new packaging check passes and would have caught C1.
- **Phase 3:** byte-identical generated CSS across the suite (emit extraction is
  pure refactor).

## Verification commands

- Correctness: `bun test` (4176 tests — the behavior oracle), `bun run typecheck`.
- Perf: `bun run bench` (simple + extreme corpora; record tokens/sec before/after).
- Packaging: the new `scripts/check-packaging.mjs`.

## Out of scope (audit said "don't" — keep deferred)

- Splitting `types.ts`; splitting parse/match/stringify out of the generator class
  (churn on the hot path). Output-size work (already beats Tailwind). The suspected
  async/allocation perf items (#2/#3) — not measured-isolated; revisit only if
  Phase 1 doesn't close enough of the gap and after isolating them.
