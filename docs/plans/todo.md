# Todo · Property-Level Page Split

Spec: [`v06.1`](../specs/v06.1-property-page-split.md) · Plan: [`plan.md`](plan.md). Check off as `/build` lands each slice.

Per story-slice done = `Demo` + per-property `propStory` exports matching the data keys + single demo + per-property pages + `tsc` clean + renders error-free.

## Phase 1 — Foundation (data + helpers, build stays green)
- [x] **1.1 VocabGroup + categories.ts** — add `property` to `VocabGroup`; relabel every group with its CSS property; split multi-property groups (sizing → per-property).
- [x] **1.2 Generator nested output** — `gen-vocab.mjs` emits `{ category: { property: rows[] } }`; merge groups sharing a property; deterministic.
- [x] **1.3 vocabRender flattens** — read nested data, flatten so existing pages render demo + full table unchanged.
- [x] **1.4 Helpers** — add `demoStory(Demo)` and `propStory(category, property)`.
- [x] **Checkpoint 1 (risk gate)** — nested data, all properties non-empty + deterministic; `tsc` clean; `docs:build` green; existing 25 pages unchanged.

## Phase 2 — Pilot
- [x] **2.1 sizing per-property** — `Demo` + one `propStory("sizing", …)` per property export.
- [x] **Checkpoint 2** — `rules/sizing` = `demo` + `width`/`min-width`/`max-width`/`height`/…; each property page table-only; `tsc` clean; lock pattern.

## Phase 3 — Convert remaining 24 story files
- [ ] **3.1 spacings**
- [ ] **3.2 layouts**
- [ ] **3.3 flexbox**
- [ ] **3.4 typography**
- [ ] **3.5 texts**
- [ ] **3.6 fonts**
- [ ] **3.7 backgrounds**
- [ ] **3.8 borders**
- [ ] **3.9 effects**
- [ ] **3.10 shadow**
- [ ] **3.11 filters**
- [ ] **3.12 transforms**
- [ ] **3.13 transitions**
- [ ] **3.14 animations**
- [ ] **3.15 background-gradients**
- [ ] **3.16 mask-gradients**
- [ ] **3.17 masks**
- [ ] **3.18 interactivity**
- [ ] **3.19 scroll**
- [ ] **3.20 svg**
- [ ] **3.21 tables**
- [ ] **3.22 optimization**
- [ ] **3.23 variable**
- [ ] **3.24 accessibility** (`screen-readers.stories.tsx` / `ScreenReadersDemo`)
- [ ] **Checkpoint 3** — every category a group of `demo` + per-property pages; ~120–150 stories; `tsc` clean; `docs:build` green.

## Phase 4 — Cleanup + final
- [ ] **4.1** Remove unused `vocabRender` + flat-data leftovers.
- [ ] **4.2** Final verify: nav shape, property page table-only, `background-color` renders full, `gen:vocab` deterministic, build green + complete under bun.
- [ ] **4.3** Flip spec `status: draft → implemented`.
- [ ] **Checkpoint 4 (final)** — all categories split into demo + per-property pages; build green; deterministic; no dead helpers.

> Reuse the v04 generator/value-sets and `VocabTable` unchanged. Per-property exports must be static (CSF indexer) and match the generated property keys.
