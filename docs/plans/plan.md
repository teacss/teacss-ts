# Plan · Inline Vocabulary Table

Source spec: [`docs/specs/v05.1-inline-vocab-table.md`](../specs/v05.1-inline-vocab-table.md) · Proposal: [`v05`](../proposals/v05-inline-vocab-table.md).

Move the v04 class→CSS table onto each category's existing story page (via the shared `VocabTable`), remove `@storybook/addon-docs` and all MDX, and restore one clickable leaf per category. Keep v04's generator/data untouched. Transient breakdown for `/build`; tasks in [`todo.md`](todo.md).

## Approach

The addon-docs/MDX removal is global, so it lands first — that alone returns the gallery to single-leaf nav (v03 state) and is build-verified under bun. Then one story (`spacings`) is converted to render demo + table to prove the inline pattern, after which the remaining 24 are thin, identical edits. The generator and `tables.generated.json` are reused as-is — no data work.

## Dependency graph

```
Phase 1 (global removal — hard dep)
  ├─ uninstall @storybook/addon-docs; drop from .storybook/main.ts; remove .mdx from glob
  └─ delete all 26 .mdx (25 category pages + Introduction.mdx)
        │  stories must no longer rely on MDX; build must stay green
        ▼
Phase 2 (pilot)  spacings story renders <Demo /> + <VocabTable rows={tables.spacings} />
        ▼
Phase 3 (scale)  remaining 24 stories — same render edit
        ▼
Phase 4 (final)  verify single-leaf nav, mask-gradients full render, build under bun
```

- **Phase 1 is a hard dependency**: removing addon-docs/MDX is prerequisite to the inline approach and must keep the build green on its own.
- After the pilot, the 24 story edits are **independent** and identical in shape.
- `gen:vocab` / `tables.generated.json` / `VocabTable` / `categories.ts` / `docs:build` wiring are untouched throughout.

## Phases & checkpoints

### Phase 1 — Remove addon-docs + MDX
- Uninstall `@storybook/addon-docs`; remove it from `.storybook/main.ts` `addons`; remove `"../stories/**/*.mdx"` from the stories glob.
- Delete all 26 `.mdx` files.

**Checkpoint 1 (risk gate):** `bun run docs:build` green under bun, complete `storybook-static`; `index.json` has **zero `type: "docs"` entries**; each `rules/<category>` is a single leaf (demos only, no tables yet). Confirms removal didn't break the build.

### Phase 2 — Pilot: spacings inline table
- Convert `stories/spacings/spacings.stories.tsx` so its story `render`s `<SpacingsDemo />` + `<VocabTable rows={tables.spacings} />`; keep `name: "spacings"`.

**Checkpoint 2:** `rules/spacings` is one leaf showing demo + the full table; `tsc` clean; renders without console errors. Lock the story-render pattern.

### Phase 3 — Convert remaining 24 stories
All other categories: `sizing, layouts, flexbox, typography, texts, fonts, backgrounds, borders, effects, shadow, filters, transforms, transitions, animations, background-gradients, mask-gradients, masks, interactivity, scroll, svg, tables, optimization, variable, accessibility`.
- Each story `render`s its `<…Demo />` + `<VocabTable rows={tables[category]} />` (bracket access for hyphenated keys; `accessibility` uses `screen-readers.stories.tsx` / `ScreenReadersDemo`).

**Checkpoint 3:** all 25 categories render demo + table on one leaf; `tsc` clean; `docs:build` green.

### Phase 4 — Final pass
- Verify single-leaf nav for all (no `--docs` anywhere), `mask-gradients` renders its full ~7900-row table, `gen:vocab` still deterministic, `docs:build` green and complete under bun.
- Mark v04.1's page-model requirements superseded; flip spec `status: draft → implemented`.

**Checkpoint 4 (final):** 25 single-leaf pages (demo + table), zero docs entries, no `.mdx`, addon-docs absent, build green.

## Per-task contract (per story, Phases 2–3)

- Edit `stories/<category>/<category>.stories.tsx`: import `VocabTable` + `tables.generated.json`; story `render: () => (<><Demo /><VocabTable rows={tables[cat]} /></>)`; keep `name`.
- **Verify:** `bunx tsc --noEmit` clean; `docs:start` shows the category as one leaf with demo + full table, no console errors.

## Risks

- **Build after addon-docs removal** (Phase 1 gate): confirm rsbuild/storybook still builds with the addon gone and `.mdx` out of the glob.
- **Stale MDX references**: ensure no remaining import points at deleted `.mdx` or `@storybook/addon-docs`.
- **Large table on canvas**: `mask-gradients` (~7900 rows) renders in full (no pagination, per decision) — confirm the page doesn't break.

## Out of scope (from spec)

The generator, `categories.ts`, `tables.generated.json`, table content; rule behavior/CSS; story titles/`storySort`/`name`; reintroducing MDX or an intro page.
