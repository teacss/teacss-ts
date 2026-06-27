# TODO — perf + code optimization

## Phase 1 — Perf: dynamic-rule property-prefix index (headline)
- [ ] Build a prefix→rules index for `config.rulesDynamic` (leading literal of each
      regex source); fallback bucket for alternation rules (~16).
  - Acceptance: at match time only the token's prefix bucket + fallback are scanned;
    rule order/priority preserved; **generated CSS byte-identical** across the suite.
  - Verify: `bun test` (oracle) + `bun run bench` before/after (simple corpus
    tokens/sec must improve; extreme stays ≥ parity).
  - Files: `packages-engine/core/src/{generator.ts,config.ts}` (+ a focused test
    asserting bucket dispatch + a priority/order edge case)
- [ ] Checkpoint: typecheck + test + build + lint green; bench improved, no regression
- [ ] PR: perf prefix index

## Phase 2 — Packaging hardening
- [ ] C1: move `magic-string` to `@teacss/core` `dependencies` (public type surface).
- [ ] C2: remove unused `magic-string` from `@teacss/preset-standard`.
- [ ] C3: `scripts/check-packaging.mjs` (publint + attw over `bun pm pack`); wire
      into the `test` script / CI; confirm it flags a reintroduced C1.
  - Acceptance: check passes on the fixed tree; fails if `magic-string` is moved
    back to devDeps; no other package regresses.
  - Verify: `node scripts/check-packaging.mjs`; full suite.
- [ ] Checkpoint + PR: packaging hardening

## Phase 3 — Code health
- [ ] A1: extract the layer/emit stage from `generate()` → `core/src/layer-emit.ts`
      (`getLayer`/`getLayers`/`setLayer`/sort/merge); behavior-preserving.
  - Acceptance: byte-identical generated CSS across the suite; public exports
    unchanged; `generate()` materially shorter.
  - Verify: `bun test`; `bun run typecheck`.
- [ ] Q2: deprecation warn → `warnOnce`. Q1: comment `setConfig` early-return.
- [ ] D1 (optional): curate `@teacss/core` entrypoint + `./internal` subpath.
- [ ] Checkpoint + PR: code health

## Cleanup
- [ ] Remove docs/plans/ after all merged.
