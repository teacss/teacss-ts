# Plan · Property-Level Page Split

Source spec: [`docs/specs/v06.1-property-page-split.md`](../specs/v06.1-property-page-split.md) · Proposal: [`v06`](../proposals/v06-property-page-split.md).

Split each `rules/<category>` into a lead **demo** story + **one table page per CSS property** (teasim-style), reusing the v04 generator. Transient breakdown for `/build`; tasks in [`todo.md`](todo.md).

## Approach

The data shape changes from `{category: rows[]}` to `{category: {property: rows[]}}`, which would break every story file at once. To stay build-green throughout: in the foundation phase, make `vocabRender` **flatten** the nested data so existing single-leaf pages keep rendering demo + full table unchanged. Then migrate story files to the per-property exports one category at a time (pilot first), and only remove `vocabRender` after all are migrated.

## Dependency graph

```
Phase 1 (foundation — hard dep, build stays green)
  ├─ VocabGroup gains `property`; categories.ts groups relabeled + split per property
  ├─ gen-vocab emits nested { category: { property: rows[] } }
  ├─ vocabRender flattens nested data (existing pages unchanged)
  └─ add demoStory / propStory helpers
        │  per-property exports need nested data + helpers
        ▼
Phase 2 (pilot)  sizing.stories.tsx -> Demo + per-property exports
        ▼
Phase 3 (scale)  remaining 24 story files -> Demo + per-property exports
        ▼
Phase 4 (cleanup)  remove now-unused vocabRender; final nav/build verify
```

- **Phase 1 is the hard dependency**; it changes data + helpers while keeping the build green (existing pages flatten).
- After the pilot, the 24 story rewrites are independent.
- `VocabTable`, demo components, value sets, `docs:build` wiring are untouched.

## Phases & checkpoints

### Phase 1 — Foundation (data + helpers, build green)
- `VocabGroup` gains `property: string`. Relabel **every** `categories.ts` group with its CSS property; split multi-property groups (e.g. `sizing`'s single group → `width`/`min-width`/`max-width`/`height`/… per prefix). Groups sharing a property merge downstream.
- `gen-vocab.mjs` emits `tables.generated.json` as `{ category: { property: rows[] } }` (deterministic; every property non-empty).
- Update `vocabRender` to read nested data and flatten (`Object.values(tables[cat]).flat()`), so existing story files render demo + full table exactly as before.
- Add `demoStory(Demo)` and `propStory(category, property)` factories.

**Checkpoint 1 (risk gate):** `gen:vocab` produces nested data, all properties non-empty, deterministic; `bunx tsc` clean; `docs:build` green under bun; existing 25 pages still render demo + full table (behavior unchanged). Proves the data/helper change is non-breaking.

### Phase 2 — Pilot: sizing per-property
- Rewrite `stories/sizing/sizing.stories.tsx`: `export const Demo = demoStory(SizingDemo)` + one `propStory("sizing", "<property>")` export per property.

**Checkpoint 2:** `rules/sizing` is a group with `demo` + `width`, `min-width`, `max-width`, `height`, …; each property page shows only its table; demo page shows the demo. `tsc` clean; build green. Lock the per-category story pattern + the property-export list shape.

### Phase 3 — Convert remaining 24 story files
All other categories: rewrite each `<category>.stories.tsx` to `Demo` + per-property `propStory` exports (property keys taken from that category's `tables.generated.json` entry). `accessibility` uses `screen-readers.stories.tsx` / `ScreenReadersDemo`.

**Checkpoint 3:** every category is a group of `demo` + per-property pages; `index.json` reflects the split (~120–150 stories); `tsc` clean; `docs:build` green.

### Phase 4 — Cleanup + final
- Remove `vocabRender` (now unused) and any flat-data leftovers.
- Final verify: nav shape, a property page renders only its table, a large color property (`background-color`) renders in full, `gen:vocab` deterministic, build green + complete under bun.
- Flip spec `status: draft → implemented`.

**Checkpoint 4 (final):** all categories split into demo + per-property pages, build green, deterministic, no dead helpers.

## Per-task contract (per story, Phases 2–3)

- Rewrite `stories/<category>/<category>.stories.tsx`: `meta` literal (unchanged) + `export const Demo = demoStory(<Demo>)` + one `propStory("<category>", "<property>")` export per property key in `tables[category]`.
- Export names are valid PascalCase identifiers; the `name`/page comes from the property string.
- **Verify:** `bunx tsc --noEmit` clean; in `docs:start`, `rules/<category>` shows `demo` + the property pages, each property page table-only.

## Risks

- **Property keys vs exports drift**: each story file's `propStory` exports must match the category's property keys in the generated data — a mismatch yields an empty/missing page. Verify counts per category.
- **Group splitting completeness** (Phase 1): splitting multi-property groups (sizing) must cover every prefix; a dropped prefix loses a page. Cross-check against the old flat table's classes.
- **CSF static exports**: per-property stories must be static named exports (no dynamic loops) for the indexer.
- **Build green during transition**: Phase 1's flattening `vocabRender` must preserve current behavior until each category is migrated.

## Out of scope (from spec)

Generator value sets / table content; rule behavior/CSS; `VocabTable`; reintroducing addon-docs/MDX; sub-splitting large color properties further.
