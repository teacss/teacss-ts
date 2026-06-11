# Plan · Vocabulary Reference Docs (addon-docs)

Source spec: [`docs/specs/v04.1-vocabulary-reference-docs.md`](../specs/v04.1-vocabulary-reference-docs.md) · Proposal: [`v04`](../proposals/v04-vocabulary-reference-docs.md).

Add an `@storybook/addon-docs` reference layer: one MDX Docs page per rule category, each rendering an **exhaustive, generated** class→emitted-CSS table beside its v03 demo. Single source of truth = the preset (CSS generated via `presetStandard`). English. One page per category. Transient breakdown consumed by `/build`; task list in [`todo.md`](todo.md).

## Approach

The generator + addon-docs wiring is shared infrastructure that every category page depends on, so it lands first and is **build-verified under bun before scaling** (addon-docs adds MDX compilation to the `docs:build` chain that took #401–#406 to stabilize — this is the headline risk). Then one category (`spacings`) goes end-to-end to prove the whole pipeline. After that, each remaining category is a thin vertical slice: a `categories.ts` mapping entry + a `<category>.mdx` page that renders its generated table.

## Dependency graph

```
Phase 0 (foundation — hard dep for everything)
  ├─ enable @storybook/addon-docs + .mdx glob in .storybook/main.ts
  ├─ generator: scripts/gen-vocab.mjs + stories/_vocab/categories.ts (skeleton) + gen:vocab script
  ├─ tables.generated.json (committed, deterministic)
  └─ Introduction.mdx (stub)
        │  every category Docs page needs addon-docs + the generator output
        ▼
Phase 1 (pilot)  spacings end-to-end — proves MDX renders + table generated + sits beside demo
        ▼
Phase 2–4 (scale)  remaining 24 categories — each = categories.ts entry + <category>.mdx
        ▼
Phase 5 (final)  wire gen:vocab into docs:build, finish Introduction.mdx, full bun verify
```

- **Phase 0 is a hard dependency**; nothing renders until addon-docs + generator exist.
- After the pilot, the 24 category slices are **independent** of each other.
- Phase grouping mirrors v03's category batches for familiar checkpoints.

## Phases & checkpoints

### Phase 0 — Foundation
- Install/enable `@storybook/addon-docs`; ensure `.mdx` is in the stories glob.
- `scripts/gen-vocab.mjs`: reads `stories/_vocab/categories.ts` × theme/palette value sets, expands tokens, runs each through a `presetStandard` generator, writes `stories/_vocab/tables.generated.json` (`{ [cat]: [{class, css, note?}] }`). Skip tokens that yield no CSS, logging them.
- `categories.ts` skeleton (empty/one entry), `gen:vocab` package script, `Introduction.mdx` stub.

**Checkpoint 0 (the risk gate):** `bun run gen:vocab` produces JSON; `bun run docs:build` **stays green under bun** with addon-docs enabled and a stub MDX page, producing a complete `storybook-static` (index.html + iframe.html). If addon-docs breaks the build, resolve before scaling.

### Phase 1 — Pilot: spacings
- Add `spacings` mapping to `categories.ts` (every prefix × every spacing-scale key, incl. negatives/`auto` where valid).
- `stories/spacings/spacings.mdx`: `<Meta title="rules/spacings">` + render `tables.spacings` as a class·CSS table.

**Checkpoint 1:** in `docs:start`, `rules/spacings` shows both the demo and an exhaustive table; every row has real generated CSS; numbers match `presetStandard` output. Pipeline proven; lock the MDX page pattern + generator shape here.

### Phase 2 — Simple + visual categories
`sizing`, `layouts`, `flexbox`, `typography`, `texts`, `fonts`, `backgrounds`, `borders`, `effects`, `shadow`, `filters`.

**Checkpoint 2:** all render full tables beside demos; regen is deterministic (no-op diff on unchanged preset).

### Phase 3 — Motion + complex families
`transforms`, `transitions`, `animations`, `background-gradients`, `mask-gradients`, `masks`.

**Checkpoint 3:** gradient/mask families enumerate their stop/direction utilities with correct CSS.

### Phase 4 — Remainder
`interactivity`, `scroll`, `svg`, `tables`, `optimization`, `variable`, `accessibility`.

**Checkpoint 4:** all 25 categories have a Docs page + table.

### Phase 5 — Final pass
- Wire `gen:vocab` into `docs:build` (regenerate before the storybook build) so deploys are always current.
- Complete `Introduction.mdx` (colon syntax, `@cond`, `!important`, how to read tables).
- Full verify under bun; tick spec acceptance; flip spec `status: draft → implemented`.

**Checkpoint 5 (final):** `docs:build` green under bun with complete `storybook-static`; every `rules/<category>` Docs page + table renders error-free; `gen:vocab` deterministic.

## Per-task contract (per category slice, Phases 1–4)

- Add the category's prefix→value-set entry to `stories/_vocab/categories.ts` (reference theme value sets by import; enumerate every value).
- Run `bun run gen:vocab`; confirm the category's table is non-empty with all-non-empty `css`.
- Add `stories/<category>/<category>.mdx` (`<Meta title="rules/<category>">` + table from `tables.generated.json`).
- **Verify:** `bunx tsc --noEmit` clean; `docs:start` renders the Docs page with the full table beside the demo; no console errors.

## Risks

- **addon-docs × bun/rsbuild build** (headline): MDX compilation could reintroduce the build-exit/resolution issues of #401–#406. Gate at Checkpoint 0; keep the build running under `scripts/build-docs.mjs` (bun).
- **Token mapping completeness**: a missing prefix/value-set silently drops entries. `gen:vocab` must log dropped tokens; spot-check counts against `docs/knowledge/vocabulary.md`.
- **Generated-file churn**: `tables.generated.json` must be deterministic (stable key order) so commits stay clean.
- **Invented tokens**: every generated row comes from the preset; a token with no CSS is excluded, not faked.

## Out of scope (from spec)

Rule/syntax/CSS changes; hand-typed CSS values; ArgTypes/controls tables; `shortcuts`/`recipes`/`bases` pages; replacing `vocabulary.md`; auto-deriving the token mapping from rule definitions.
