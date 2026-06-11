# Todo · Inline Vocabulary Table

Spec: [`v05.1`](../specs/v05.1-inline-vocab-table.md) · Plan: [`plan.md`](plan.md). Check off as `/build` lands each slice.

Per story-slice done = story `render`s demo + `VocabTable` + single leaf + `tsc` clean + renders error-free.

## Phase 1 — Remove addon-docs + MDX
- [x] **1.1 Drop addon-docs** — uninstall `@storybook/addon-docs`; remove from `.storybook/main.ts` `addons`; remove `"../stories/**/*.mdx"` from the glob.
- [x] **1.2 Delete MDX** — remove all 26 `.mdx` files (25 category pages + `Introduction.mdx`).
- [x] **Checkpoint 1 (risk gate)** — `bun run docs:build` green under bun, complete `storybook-static`; zero `type:"docs"` in `index.json`; each category a single leaf (demos only).

## Phase 2 — Pilot
- [x] **2.1 spacings inline** — story `render`s `<SpacingsDemo />` + `<VocabTable rows={tables.spacings} />`; keep `name`.
- [x] **Checkpoint 2** — `rules/spacings` one leaf with demo + full table; `tsc` clean; lock pattern.

## Phase 3 — Convert remaining 24 stories
- [x] **3.1 sizing**
- [x] **3.2 layouts**
- [x] **3.3 flexbox**
- [x] **3.4 typography**
- [x] **3.5 texts**
- [x] **3.6 fonts**
- [x] **3.7 backgrounds**
- [x] **3.8 borders**
- [x] **3.9 effects**
- [x] **3.10 shadow**
- [x] **3.11 filters**
- [x] **3.12 transforms**
- [x] **3.13 transitions**
- [x] **3.14 animations**
- [x] **3.15 background-gradients**
- [x] **3.16 mask-gradients**
- [x] **3.17 masks**
- [x] **3.18 interactivity**
- [x] **3.19 scroll**
- [x] **3.20 svg**
- [x] **3.21 tables**
- [x] **3.22 optimization**
- [x] **3.23 variable**
- [x] **3.24 accessibility** (`screen-readers.stories.tsx` / `ScreenReadersDemo`)
- [x] **Checkpoint 3** — all 25 render demo + table on one leaf; `tsc` clean; `docs:build` green.

## Phase 4 — Final pass
- [ ] **4.1** Verify zero `--docs` entries; every category a single leaf; `mask-gradients` full ~7900-row table renders.
- [ ] **4.2** `gen:vocab` deterministic; `docs:build` green + complete under bun; no `.mdx`, no addon-docs.
- [ ] **4.3** Flip spec `status: draft → implemented`; note v04.1 page model superseded.
- [ ] **Checkpoint 4 (final)** — 25 single-leaf pages (demo + table), zero docs entries, build green.

> Reuse the v04 generator/data and `VocabTable` unchanged — this is presentation only. Do not touch `categories.ts`, `tables.generated.json`, or the generator.
