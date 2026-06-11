# Todo · Vocabulary Reference Docs (addon-docs)

Spec: [`v04.1`](../specs/v04.1-vocabulary-reference-docs.md) · Plan: [`plan.md`](plan.md). Check off as `/build` lands each slice.

Per category-slice done = `categories.ts` entry + `gen:vocab` non-empty table + `<category>.mdx` page renders full table beside the v03 demo + `tsc` clean + no console errors.

## Phase 0 — Foundation
- [x] **0.1 Enable addon-docs** — install `@storybook/addon-docs`; add to `.storybook/main.ts`; ensure `.mdx` in the stories glob.
- [x] **0.2 Generator** — `scripts/gen-vocab.mjs`: `categories.ts` × theme value sets → tokens → `presetStandard` → `stories/_vocab/tables.generated.json`; skip+log empty-CSS tokens.
- [x] **0.3 Harness** — `stories/_vocab/categories.ts` skeleton, `gen:vocab` package script, `Introduction.mdx` stub.
- [x] **Checkpoint 0 (risk gate)** — `bun run gen:vocab` writes JSON; `bun run docs:build` green under bun with addon-docs + stub MDX; `storybook-static` complete (index.html + iframe.html).

## Phase 1 — Pilot
- [x] **1.1 spacings (end-to-end)** — mapping entry (every prefix × spacing keys, +negatives/`auto`) + `spacings.mdx` table.
- [x] **Checkpoint 1** — `rules/spacings` shows demo + exhaustive table; CSS matches preset output; lock MDX/generator pattern.

## Phase 2 — Simple + visual categories
- [x] **2.1 sizing**
- [x] **2.2 layouts**
- [x] **2.3 flexbox**
- [x] **2.4 typography**
- [x] **2.5 texts**
- [x] **2.6 fonts**
- [x] **2.7 backgrounds**
- [x] **2.8 borders**
- [x] **2.9 effects**
- [x] **2.10 shadow**
- [x] **2.11 filters**
- [x] **Checkpoint 2** — all render full tables beside demos; `gen:vocab` deterministic (no-op diff on unchanged preset).

## Phase 3 — Motion + complex families
- [x] **3.1 transforms**
- [x] **3.2 transitions**
- [x] **3.3 animations**
- [x] **3.4 background-gradients**
- [x] **3.5 mask-gradients**
- [x] **3.6 masks**
- [x] **Checkpoint 3** — gradient/mask families enumerate stop/direction utilities with correct CSS.

## Phase 4 — Remainder
- [x] **4.1 interactivity**
- [x] **4.2 scroll**
- [x] **4.3 svg**
- [x] **4.4 tables**
- [x] **4.5 optimization**
- [x] **4.6 variable**
- [x] **4.7 accessibility**
- [x] **Checkpoint 4** — all 25 categories have a Docs page + table.

## Phase 5 — Final pass
- [x] **5.1** Wire `gen:vocab` into `docs:build` (regenerate before storybook build).
- [x] **5.2** Complete `Introduction.mdx` (syntax + how to read tables).
- [x] **5.3** Full bun verify; tick spec acceptance criteria.
- [x] **5.4** Flip spec frontmatter `status: draft → implemented`.
- [x] **Checkpoint 5 (final)** — `docs:build` green under bun, complete `storybook-static`, all Docs pages render, `gen:vocab` deterministic.

> Single source of truth: the emitted-CSS column is **generated** from `presetStandard` — never hand-typed. `categories.ts` (prefix→value-set mapping) is the only authored input.
